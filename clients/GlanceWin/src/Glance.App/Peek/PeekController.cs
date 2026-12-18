using Glance.App.Localization;
using Glance.App.Media;
using Glance.App.Windows;
using Glance.Core.Detection;
using Glance.Core.History;
using Glance.Core.Logging;
using Glance.Core.Peek;
using Glance.Core.Search;
using Glance.Core.Settings;
using Glance.Platform;

namespace Glance.App.Peek;

/// <summary>
/// The Peek flow (port of the macOS <c>AppDelegate</c> preview pipeline). All methods run on the
/// UI thread; blocking work (UI Automation, clipboard, file checks, search, decoding) is awaited
/// off-thread. Every request has an id; results from a superseded request are dropped.
/// </summary>
internal sealed class PeekController
{
    private readonly SettingsStore _settings;
    private readonly HotkeyService _hotkeys;
    private readonly SelectionReader _reader;
    private readonly PeekPipeline _pipeline;
    private readonly HistoryStore _history;
    private readonly ItemRouter _router;
    private readonly ImageLoader _loader = new();
    private readonly PeekWindow _window = new();
    private readonly ErrorToast _toast = new();

    private ulong _requestId;
    private CancellationTokenSource? _cts;
    private bool _isLoading;
    private bool _isTogglePending;
    private string? _activeSelection;
    private string? _sourceApp;

    private readonly RecentDirectories _recent;
    private readonly string _home;
    /// <summary>The window the selection was made in: its folders are where a selected name is looked up first.</summary>
    private IntPtr _sourceWindow;
    /// <summary>Items already on screen for the active request (results arrive in steps, see <see cref="ProceedAsync"/>).</summary>
    private int _shownCount;
    private readonly HashSet<int> _requested = [];
    private readonly System.Diagnostics.Stopwatch _elapsed = new();
    private (IntPtr Window, string Directory, long Time)? _lastOutput;
    private void Mark(string stage) =>
        Log.Info($"Peek timing request={_requestId} stage={stage} elapsedMs={_elapsed.ElapsedMilliseconds}");

    /// <summary>How long reading the source app's folders may hold up a Peek.</summary>
    private static readonly TimeSpan SourceFoldersTimeout = TimeSpan.FromMilliseconds(250);

    public PeekController(SettingsStore settings, HotkeyService hotkeys, SelectionReader reader,
        PeekPipeline pipeline, HistoryStore history, ItemRouter router, RecentDirectories recent, string home)
    {
        _router = router;
        _settings = settings;
        _hotkeys = hotkeys;
        _reader = reader;
        _pipeline = pipeline;
        _history = history;
        _recent = recent;
        _home = home;

        _window.NeedItem += index =>
        {
            if (index >= 0 && index < _window.Items.Count)
                _ = LoadItemAsync(index, _window.Items[index], _requestId, _cts!.Token);
        };
        _window.LiveRequested += info =>
        {
            if (!LiveWindow.Supports(info)) return;
            ClosePeek();
            new LiveWindow(info.Location, _settings, _router).Show();
        };
        _window.OpenRequested += info =>
        {
            // The other images of this Peek fill the Image Inspect filmstrip.
            var context = _window.Items.ToList();
            ClosePeek();
            RememberFolder(info);
            _router.Open(info, context);
        };
        _window.RevealRequested += info =>
        {
            // Close Peek first so Explorer comes forward over it, not behind it (macOS 9769fab).
            ClosePeek();
            RememberFolder(info);
            _router.Reveal(info);
        };
        _window.CloseRequested += ClosePeek;
        _hotkeys.Pressed += OnHotkey;
    }

    public bool IsPeekVisible => _window.IsVisible;

    public void ShowNotice(string message, bool isError = true) => _toast.ShowMessage(message, isError);

    /// <summary>Runs Peek on given text, skipping selection reading (debug / tests / "Peek clipboard").</summary>
    public Task PeekTextAsync(string text) => ActivateAsync(text, fromForegroundApp: false);

    /// <summary>
    /// The file the user chose to open tells where they are working: names selected next are
    /// looked up there first, and same-named files elsewhere rank behind it.
    /// </summary>
    private void RememberFolder(MediaInfo info)
    {
        if (info.IsLocal && info.Kind != MediaKind.Folder) _recent.RecordFile(info.Location);
    }

    public void ClosePeek()
    {
        Invalidate();
        _isLoading = false;
        _activeSelection = null;
        _hotkeys.Unregister(HotkeyService.EscapeId);
        _window.Dismiss();
    }

    private void OnHotkey(object? sender, int id)
    {
        if (id == HotkeyService.EscapeId)
        {
            ClosePeek();
            _toast.Dismiss();
        }
        else if (id == HotkeyService.ActivationId)
        {
            _ = OnActivationAsync();
        }
    }

    /// <summary>
    /// Hotkey while Peek is open: close it if still loading, if nothing is selected, or if the
    /// selection is unchanged; otherwise peek at the new selection.
    /// </summary>
    private async Task OnActivationAsync()
    {
        if (!_settings.Current.PeekEnabled) return;
        if (_isTogglePending) return;

        if (_window.IsVisible)
        {
            if (_isLoading)
            {
                ClosePeek();
                return;
            }
            _isTogglePending = true;
            string? text;
            try
            {
                text = await _reader.ReadViaAutomationAsync(TimeSpan.FromMilliseconds(150));
            }
            finally
            {
                _isTogglePending = false;
            }
            if (!_window.IsVisible) return;
            if (string.IsNullOrWhiteSpace(text) || PeekPipeline.NormalizeSelection(text) == _activeSelection)
            {
                ClosePeek();
                return;
            }
            await ActivateAsync(text, fromForegroundApp: true);
            return;
        }

        await ActivateAsync(null, fromForegroundApp: true);
    }

    /// <param name="fromForegroundApp">The text is (or will be) the selection in the foreground window.</param>
    private async Task ActivateAsync(string? injectedText, bool fromForegroundApp)
    {
        Invalidate();
        var id = _requestId;
        var ct = _cts!.Token;
        _elapsed.Restart();
        _requested.Clear();
        _isLoading = true;
        _sourceApp = PlatformEnvironment.ForegroundAppName();
        // Peek never takes focus, so this is still the app the selection is in.
        _sourceWindow = fromForegroundApp ? SourceDirectories.ForegroundWindow() : IntPtr.Zero;
        Log.Info("Peek: activated" + (injectedText is null ? "" : " (injected text)"));

        try
        {
            var text = injectedText;
            if (text is null)
            {
                // macOS 7f399a7: show "Searching…" at once while the selection is read. The Peek
                // window never activates, so focus stays in the source app for the Ctrl+C fallback.
                ShowWindow();
                _window.ShowLoading(null, L.T("Searching…"));
                var allowClipboard = _settings.Current.ReadClipboard;
                var result = await _reader.ReadAsync(allowClipboard);
                if (id != _requestId) return;

                // Never fall back to an earlier selection: when the current one can't be read,
                // previewing the previous file looks like a stale result (macOS parity: clipboard
                // fallback, then "No text selected").
                text = result?.Text;
                if (string.IsNullOrWhiteSpace(text))
                {
                    Log.Info($"Peek: could not read the selection in '{_sourceApp ?? "unknown app"}'");
                }
                if (string.IsNullOrWhiteSpace(text) && allowClipboard)
                {
                    text = (await _reader.ReadClipboardAsync())?.Text;
                    if (id != _requestId) return;
                    if (!string.IsNullOrWhiteSpace(text)) Log.Info("Peek: no selection — using clipboard text");
                }
            }

            if (string.IsNullOrWhiteSpace(text))
            {
                ClosePeek();
                _toast.ShowMessage(L.T("No text selected"));
                return;
            }

            await ProceedAsync(text, id, ct);
        }
        catch (OperationCanceledException)
        {
            // Superseded or closed.
        }
        catch (Exception ex)
        {
            Log.Error("Peek: failed", ex);
            if (id == _requestId)
            {
                ClosePeek();
                _toast.ShowMessage(L.T("Something went wrong. See the log for details."));
            }
        }
    }

    private async Task ProceedAsync(string text, ulong id, CancellationToken ct)
    {
        _activeSelection = PeekPipeline.NormalizeSelection(text);
        _shownCount = 0;
        Mark("selection");
        // Where the selection came from: the terminal's current folder, the folders of the
        // programs running in that window. Read off-thread, bounded, and empty when unknown.
        var context = await SourceDirectories.ReadAsync(_sourceWindow, text, _home, SourceFoldersTimeout);
        if (id != _requestId) return;
        Mark("context");
        string? preferred = null;
        if (_lastOutput is { } last && last.Window == _sourceWindow && Environment.TickCount64 - last.Time < 300000 &&
            (context.Count == 0 || context.Any(d => d.Equals(last.Directory, StringComparison.OrdinalIgnoreCase) ||
                last.Directory.StartsWith(Path.TrimEndingDirectorySeparator(d) + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))))
            preferred = last.Directory;
        else _lastOutput = null;
        // Detection checks the file system (network paths can be slow): keep it off the UI thread.
        var detection = await Task.Run(() => _pipeline.Detect(text, context), ct);
        if (id != _requestId) return;

        Mark("detection");
        if (detection.IsEmpty)
        {
            ClosePeek();
            _toast.ShowMessage(L.T("No image or video found in selection"));
            return;
        }

        IReadOnlyList<PeekItem> items;
        var loading = new List<Task>();
        if (!detection.NeedsSearch)
        {
            items = detection.Resolved.Select(p => new PeekItem(p, detection.HintFor(p))).ToList();
        }
        else
        {
            // Files named by a full path are certain: they are shown at once and stay first, and
            // whatever the name search finds is added after them.
            var certain = ToInfos(detection.Resolved.Select(p => new PeekItem(p, detection.HintFor(p))).ToList());
            if (certain.Count > 0)
            {
                loading.Add(ShowMoreAsync(certain, id, ct));
            }
            else
            {
                ShowWindow();
                _window.ShowLoading(detection.UnresolvedTokens[0]);
            }
            // Several names were selected: the ones found first are shown while the rest are
            // still being searched. Later results are only ever added after them.
            void OnProgress(IReadOnlyList<PeekItem> partial) => _window.Dispatcher.BeginInvoke(() =>
            {
                if (id != _requestId) return;
                loading.Add(ShowMoreAsync(ToInfos(partial), id, ct));
            });
            items = await _pipeline.ResolveAsync(detection, ct, context, OnProgress,
                LiveWindow.Enabled ? _settings.Current.LiveProject : null, preferred);
            if (id != _requestId) return;
            if (items.Count == 0)
            {
                _isLoading = false;
                _window.ShowFailure(L.F("No file found matching '%@'", detection.UnresolvedTokens[0]));
                return;
            }
        }

        Mark("resolved");
        _history.Record(items.Select(i => i.Path));
        var infos = ToInfos(items);
        if (infos.Count == 0)
        {
            ClosePeek();
            _toast.ShowMessage(L.T("No media to preview"));
            return;
        }

        if (_sourceWindow != IntPtr.Zero && infos.Count == 1 && Path.IsPathFullyQualified(infos[0].Location) && infos[0].IsLocal &&
            infos[0].Kind != MediaKind.Folder && text.Trim().Equals(infos[0].Location, StringComparison.OrdinalIgnoreCase)
            && Path.GetDirectoryName(infos[0].Location) is { } directory)
            _lastOutput = (_sourceWindow, directory, Environment.TickCount64);

        // Single document / web page: open straight away, like the macOS single-hit shortcut.
        if (infos.Count == 1 && infos[0].OpensInViewer)
        {
            ClosePeek();
            RememberFolder(infos[0]);
            _router.Open(infos[0]);
            return;
        }

        // One file was found and is being looked at: that is where the user is working.
        if (infos.Count == 1) RememberFolder(infos[0]);
        loading.Add(ShowMoreAsync(infos, id, ct));
        await Task.WhenAll(loading);
        if (id == _requestId) _isLoading = false;
    }

    private List<MediaInfo> ToInfos(IReadOnlyList<PeekItem> items) =>
        items
            .Select(i => MediaInfo.From(i.Path) is { } info ? info with { DisambiguationHint = i.Hint, SourceAppName = _sourceApp } : null)
            .OfType<MediaInfo>()
            .ToList();

    /// <summary>
    /// Shows <paramref name="infos"/>, whose first <see cref="_shownCount"/> entries are already on
    /// screen, and loads the previews of the new ones. Call on the UI thread.
    /// </summary>
    private async Task ShowMoreAsync(IReadOnlyList<MediaInfo> infos, ulong id, CancellationToken ct)
    {
        var first = _shownCount;
        if (infos.Count <= first) return;
        ShowWindow();
        if (first == 0) _window.ShowItems(infos);
        else _window.AppendItems(infos);
        _shownCount = infos.Count;

        var count = infos.Count > 6 && infos.All(i => i.Kind == MediaKind.Image) ? 5 : Math.Min(6, infos.Count);
        await Task.WhenAll(Enumerable.Range(0, count).Select(i => LoadItemAsync(i, infos[i], id, ct)));
    }

    private async Task LoadItemAsync(int index, MediaInfo info, ulong id, CancellationToken ct)
    {
        if (id != _requestId || !_requested.Add(index)) return;
        try
        {
            var media = await _loader.LoadAsync(info, maxPixelSide: 1200, ct);
            if (id != _requestId) return;
            _window.UpdateItem(index, media);
            if (index == 0) Mark(media.Failed ? "loadFailed" : "firstTile");
        }
        catch (OperationCanceledException)
        {
            // Superseded or closed.
        }
    }

    private void ShowWindow()
    {
        _toast.Dismiss();
        _hotkeys.RegisterEscape();
    }

    /// <summary>Cancels the active request and starts a new id.</summary>
    private void Invalidate()
    {
        _cts?.Cancel();
        _cts?.Dispose();
        _cts = new CancellationTokenSource();
        _requestId++;
    }

    /// <summary>System resumed from sleep: drop any Peek (macOS <c>systemDidWake</c>).</summary>
    public void OnSystemResumed()
    {
        Log.Info("Peek: system resumed");
        ClosePeek();
    }
}
