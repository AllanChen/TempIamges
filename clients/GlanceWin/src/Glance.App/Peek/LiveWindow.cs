using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using Glance.App.Localization;
using Glance.App.Theme;
using Glance.App.Windows;
using Glance.Core;
using Glance.Core.Detection;
using Glance.Core.Inspect;
using Glance.Core.Settings;
using Glance.Platform;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;

namespace Glance.App.Peek;

// No Windows Pro entitlement verifier yet. Keep the prototype out of retail builds.
internal sealed class LiveWindow : Window
{
#if DEBUG && GLANCE_LIVE_EXPERIMENT
    public static bool Enabled => ClientEnvironment.IsDevelopmentApp;
#else
    public static bool Enabled => false;
#endif
    public static bool Supports(MediaInfo info) => Enabled && info.IsLocal &&
        Path.GetExtension(info.Location).ToLowerInvariant() is
            ".png" or ".jpg" or ".jpeg" or ".webp" or ".svg" or ".md" or ".markdown" or
            ".htm" or ".html" or ".csv" or ".json" or ".pdf" or ".mp4";

    private readonly string _path;
    private readonly WebView2 _web = new();
    private readonly TextBlock _status = Ui.Text("", "CaptionText");
    private readonly SettingsStore _settings;
    private readonly ItemRouter _router;
    private FileSystemWatcher? _watcher;
    private CancellationTokenSource? _pending;
    private bool _paused, _recording, _closed, _stopped, _watchStarting, _ready;
    private byte[]? _latest;
    private string? _lastHash;
    private readonly string _directory;
    private static readonly object ArchiveLock = new();
    private static string Root => Path.Combine(AppPaths.Default.CacheDirectory, "Live");
    private static string Key(byte[] bytes) => Convert.ToHexString(SHA256.HashData(bytes));

    public LiveWindow(string file, SettingsStore settings, ItemRouter router)
    {
        _path = file;
        _settings = settings;
        _router = router;
        _directory = Path.Combine(Root, Key(Encoding.UTF8.GetBytes(file)));
        Title = "Live · " + Path.GetFileName(file);
        Width = 760;
        Height = 510;
        ShowActivated = false;
        Topmost = true;
        Background = Ui.Brush("SurfaceBrush");
        var root = new DockPanel();
        var bar = new WrapPanel();
        DockPanel.SetDock(bar, Dock.Bottom);
        root.Children.Add(bar);
        root.Children.Add(_web);
        Content = root;
        void Button(string title, Action<Button> action)
        {
            var button = new Button { Content = title, Margin = new Thickness(4), FontFamily = Ui.UiFont };
            button.Click += (_, _) => action(button);
            bar.Children.Add(button);
        }
        Button(L.T("Stop"), button =>
        {
            _stopped = !_stopped;
            button.Content = _stopped ? "Live" : L.T("Stop");
            if (_stopped)
            {
                _pending?.Cancel();
                _watcher?.Dispose();
                _watcher = null;
                _status.Text = L.T("Stopped");
            }
            else if (_ready) Watch();
        });
        Button(L.T("Pause"), button =>
        {
            if (_stopped) return;
            _paused = !_paused;
            button.Content = L.T(_paused ? "Resume" : "Pause");
            _pending?.Cancel();
            if (!_paused) Schedule();
            else _status.Text = L.T("Paused");
        });
        Button(L.T("Refresh"), _ => Schedule(true));
        Button(L.T("Choose project…"), _ => ChooseProject());
        Button("× " + L.T("Project"), _ => ChangeProject(null));
        if (Path.GetExtension(file).ToLowerInvariant() is ".png" or ".jpg" or ".jpeg" or ".webp")
        {
            Button(L.T("Record versions"), button =>
            {
                _recording = !_recording;
                button.Content = L.T(_recording ? "Stop recording" : "Record versions");
                if (_recording && _latest != null) Save(_latest);
            });
            Button(L.T("History"), button => History(button));
        }
        bar.Children.Add(_status);
        SourceInitialized += (_, _) => ScreenManager.Place(this,
            ScreenManager.CenterFrame(new Size(Width, Height), ScreenGeometry.MonitorAtCursor()));
        Loaded += async (_, _) =>
        {
            try
            {
                var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(AppPaths.Default.CacheDirectory, "LiveWeb"));
                if (_closed) return;
                await _web.EnsureCoreWebView2Async(env);
                if (_closed) return;
                var core = _web.CoreWebView2;
                core.Settings.IsScriptEnabled = false;
                core.Settings.IsWebMessageEnabled = false;
                core.Settings.AreHostObjectsAllowed = false;
                core.Settings.AreDefaultContextMenusEnabled = false;
                core.Settings.AreDevToolsEnabled = false;
                core.NewWindowRequested += (_, e) => e.Handled = true;
                core.DownloadStarting += (_, e) => e.Cancel = true;
                core.NavigationStarting += (_, e) => e.Cancel = e.Uri != "about:blank";
                core.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All);
                core.WebResourceRequested += (_, e) =>
                {
                    if (!e.Request.Uri.StartsWith("data:", StringComparison.OrdinalIgnoreCase) && e.Request.Uri != "about:blank")
                        e.Response = env.CreateWebResourceResponse(null, 403, "Blocked", "");
                };
                core.NavigationCompleted += (_, e) => { if (e.IsSuccess && !_closed && !_ready) { _ready = true; Watch(); } };
                core.NavigateToString("<meta http-equiv='Content-Security-Policy' content=\"default-src 'none'; img-src data:; media-src data:; style-src 'unsafe-inline'; frame-src data:; base-uri 'none'; form-action 'none'\"><body></body>");
            }
            catch { _status.Text = L.T("Cannot load file · retry"); }
        };
        Closed += (_, _) =>
        {
            _closed = true;
            _pending?.Cancel();
            _watcher?.Dispose();
            _web.Dispose();
            _latest = null;
        };
    }

    private void ChooseProject()
    {
        var dialog = new Microsoft.Win32.OpenFolderDialog();
        if (dialog.ShowDialog(this) == true) ChangeProject(dialog.FolderName);
    }
    private async void ChangeProject(string? path)
    {
        try
        {
            await Task.Run(() => _settings.Update(old => old with { LiveProject = path }));
            _status.Text = path == null ? "✓" : Path.GetFileName(path);
        }
        catch { _status.Text = L.T("Cannot save settings"); }
    }
    private async void Watch()
    {
        if (_watchStarting || _stopped || _closed) return;
        _watchStarting = true;
        try
        {
            var watcher = await Task.Run(() =>
            {
                var listener = new FileSystemWatcher(Path.GetDirectoryName(_path)!, Path.GetFileName(_path));
                FileSystemEventHandler changed = (_, _) => Dispatcher.InvokeAsync(() => Schedule());
                listener.Changed += changed;
                listener.Deleted += changed;
                listener.Created += changed;
                listener.Renamed += (_, _) => Dispatcher.InvokeAsync(() => Schedule());
                listener.Error += (_, _) => Dispatcher.InvokeAsync(() => Schedule());
                listener.EnableRaisingEvents = true;
                return listener;
            });
            if (_closed || _stopped) { watcher.Dispose(); return; }
            _watcher = watcher;
            Schedule();
        }
        catch { _status.Text = L.T("Cannot load file · retry"); }
        finally { _watchStarting = false; }
    }

    private async void Schedule(bool manual = false)
    {
        if (_closed || !_ready || (_stopped && !manual)) return;
        _pending?.Cancel();
        if (_paused && !manual) { _status.Text = L.T("Paused · file changed"); return; }
        var token = (_pending = new CancellationTokenSource()).Token;
        try
        {
            await Task.Delay(320, token);
            var (bytes, hash, html) = await Task.Run(async () =>
            {
                var stamp = new FileInfo(_path);
                if (stamp.Length is <= 0 or > 48 * 1024 * 1024 || stamp.LinkTarget != null) throw new IOException();
                var time = stamp.LastWriteTimeUtc;
                var data = new byte[checked((int)stamp.Length)];
                using var input = new FileStream(_path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
                await input.ReadExactlyAsync(data.AsMemory(), token);
                if (input.Length != stamp.Length) throw new IOException();
                if (data.Length != stamp.Length || File.GetLastWriteTimeUtc(_path) != time) throw new IOException();
                var ext = stamp.Extension.ToLowerInvariant();
                string Data(string mime) => "data:" + mime + ";base64," + Convert.ToBase64String(data);
                string Text() => new UTF8Encoding(false, true).GetString(data);
                if (ext is ".jpg" or ".jpeg" or ".png" or ".webp")
                {
                    using var stream = new MemoryStream(data);
                    var decoder = await global::Windows.Graphics.Imaging.BitmapDecoder.CreateAsync(stream.AsRandomAccessStream());
                    if ((long)decoder.PixelWidth * decoder.PixelHeight > 64_000_000) throw new IOException();
                    await decoder.GetPixelDataAsync();
                }
                if (ext == ".svg" && System.Xml.Linq.XDocument.Parse(Text()).Root?.Name.LocalName != "svg") throw new IOException();
                string result;
                if (ext is ".html" or ".htm") result = "<iframe sandbox style='width:100%;height:95vh' srcdoc='" + System.Net.WebUtility.HtmlEncode(Text()) + "'></iframe>";
                else if (ext is ".md" or ".markdown") result = Markdig.Markdown.ToHtml(Text());
                else if (ext is ".csv" or ".json")
                {
                    if (ext == ".json") JsonDocument.Parse(data).Dispose();
                    result = "<pre>" + System.Net.WebUtility.HtmlEncode(Text()) + "</pre>";
                }
                else if (ext == ".mp4") result = $"<video controls style='max-width:100%' src='{Data("video/mp4")}'></video>";
                else if (ext == ".pdf") result = $"<iframe style='width:100%;height:95vh' src='{Data("application/pdf")}'></iframe>";
                else result = $"<img style='max-width:100%' src='{Data(ext == ".svg" ? "image/svg+xml" : ext is ".jpg" or ".jpeg" ? "image/jpeg" : "image/" + ext[1..])}'>";
                return (data, Key(data), JsonSerializer.Serialize(result));
            }, token);
            token.ThrowIfCancellationRequested();
            if (_lastHash != hash)
            {
                // User content is a JSON string. No user scripts, links, forms or remote subresources.
                var result = await _web.ExecuteScriptAsync("(()=>{const y=scrollY;const t=document.createElement('template');t.innerHTML=" + html +
                    ";t.content.querySelectorAll('script,meta,base,link,form,object,embed,a').forEach(e=>e.replaceWith(...e.childNodes));document.body.replaceChildren(t.content);scrollTo(0,y);return true})()");
                token.ThrowIfCancellationRequested();
                if (result != "true") throw new IOException();
                _lastHash = hash;
                _latest = bytes;
                if (_recording && !_stopped) Save(bytes);
            }
            _status.Text = "✓ " + DateTime.Now.ToLongTimeString();
        }
        catch (OperationCanceledException) { }
        catch { if (!token.IsCancellationRequested) _status.Text = L.T(_latest == null ? "Cannot load file · retry" : "Showing previous version · retry"); }
    }

    private async void Save(byte[] bytes)
    {
        try
        {
            await Task.Run(() =>
            {
                lock (ArchiveLock)
                {
                    Directory.CreateDirectory(_directory);
                    if (new DirectoryInfo(_directory).LinkTarget != null || new DirectoryInfo(Root).LinkTarget != null)
                        throw new IOException();
                    var suffix = "-" + Key(bytes) + Path.GetExtension(_path);
                    if (Directory.GetFiles(_directory).OrderDescending().FirstOrDefault()?.EndsWith(suffix) != true)
                    {
                        var target = Path.Combine(_directory, DateTime.UtcNow.Ticks + suffix);
                        var temporary = target + ".tmp";
                        File.WriteAllBytes(temporary, bytes);
                        File.Move(temporary, target);
                    }
                    long size = 0;
                    var counts = new Dictionary<string, int>();
                    foreach (var item in new DirectoryInfo(Root).EnumerateDirectories()
                        .Where(dir => dir.LinkTarget == null && dir.Name.Length == 64 && dir.Name.All(Uri.IsHexDigit))
                        .SelectMany(dir => dir.EnumerateFiles().Where(f => f.LinkTarget == null))
                        .OrderByDescending(f => f.Name))
                    {
                        var key = item.DirectoryName!;
                        if (item.LastWriteTimeUtc < DateTime.UtcNow.AddDays(-7) || counts.GetValueOrDefault(key) >= 20 || size + item.Length > 2_000_000_000)
                            item.Delete();
                        else { size += item.Length; counts[key] = counts.GetValueOrDefault(key) + 1; }
                    }
                }
            });
        }
        catch { _status.Text = L.T("Version not saved"); }
    }

    private async void History(Button button)
    {
        try
        {
            var files = await Task.Run(() => Directory.Exists(_directory) ? Directory.GetFiles(_directory)
                .Where(f => !f.EndsWith(".tmp") && File.GetLastWriteTimeUtc(f) >= DateTime.UtcNow.AddDays(-7)).OrderDescending().ToArray() : Array.Empty<string>());
            var menu = new ContextMenu { PlacementTarget = button };
            foreach (var file in files)
            {
                var item = new MenuItem { Header = "V" + (files.Length - Array.IndexOf(files, file)) + " · " + new DateTime(long.Parse(Path.GetFileName(file).Split('-')[0]), DateTimeKind.Utc).ToLocalTime().ToString("G") };
                var save = new MenuItem { Header = L.T("Save As…") };
                save.Click += async (_, _) =>
                {
                    var picker = new Microsoft.Win32.SaveFileDialog { FileName = "copy-" + Path.GetFileName(_path) };
                    if (picker.ShowDialog(this) != true) return;
                    try { await Task.Run(() => File.Copy(file, picker.FileName, false)); }
                    catch { _status.Text = L.T("Choose a new filename"); }
                };
                item.Items.Add(save);
                foreach (var other in files.Where(f => f != file))
                {
                    var index = Array.IndexOf(files, other);
                    var compare = new MenuItem { Header = L.T("Compare") + " · V" + (files.Length - index) };
                    compare.Click += (_, _) => _router.OpenImages([new(file,true,MediaKind.Image),new(other,true,MediaKind.Image)],0,InspectMode.Compare);
                    item.Items.Add(compare);
                }
                menu.Items.Add(item);
            }
            if (files.Length > 0) menu.IsOpen = true;
            else _status.Text = L.T("No history");
        }
        catch { _status.Text = L.T("Cannot load history"); }
    }
}
