using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.IO;
using Path = System.IO.Path;
using ShapePath = System.Windows.Shapes.Path;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Media.Effects;
using System.Windows.Shapes;
using System.Windows.Shell;
using System.Windows.Threading;
using Glance.Setup.Engine;

namespace Glance.Setup.UI
{
    /// <summary>
    /// The custom Setup window, 1:1 with Figma "Windows Installer / Install Progress"
    /// (560 × 392; title bar 32; header icon 56 at 40,56; content from y 136; footer 64).
    /// States: Ready → Running (installing / updating, with the Stop dialog) → Done or Failed.
    /// </summary>
    internal sealed class SetupWindow : Window
    {
        private const double W = 560, H = 392, TitleBarH = 32, FooterH = 64, Pad = 40, BarW = 480, ContentY = 136;

        private enum Mode { Ready, Running, Done, Failed }

        private readonly Payload _payload;
        private readonly ISystemIntegration _system;
        private readonly IGlanceProcesses _processes;
        private readonly ExistingInstall? _existing;
        private readonly InstallOptions _options;
        private readonly InstallEngine _engine;
        private readonly string _version;

        private readonly Canvas _root = new Canvas { Width = W, Height = H };
        private readonly Canvas _layers = new Canvas { Width = W, Height = H };
        private readonly Canvas _footer = new Canvas { Width = W, Height = FooterH };
        private readonly List<UIElement> _footerButtons = new List<UIElement>();
        private TextBlock _title = null!, _subtitle = null!, _footerNote = null!;
        private Canvas _doneBadge = null!;
        private Button _closeCaption = null!;

        private Mode _mode;
        private CancellationTokenSource? _cts;
        private PauseGate? _gate;
        private bool _stopping, _dialogOpen;
        private InstallResult? _result;
        private InstallProgress _shown = new InstallProgress();
        private InstallProgress? _pending;
        private int _updateQueued;
        private double _dpi = 1;

        // Ready inputs (kept across failures so Retry and Choose folder… never lose them).
        private CheckBox? _desktopBox, _startBox, _openNowBox;

        public SetupWindow(Payload payload, ISystemIntegration system, IGlanceProcesses processes, ExistingInstall? existing,
                           InstallOptions options, string version)
        {
            _payload = payload;
            _system = system;
            _processes = processes;
            _existing = existing;
            _options = options;
            _version = version;
            _engine = new InstallEngine(payload, system, processes);

            Title = SetupText.WindowTitle;
            Icon = Ui.IconFrame(32);
            ResizeMode = ResizeMode.CanMinimize;
            WindowStyle = WindowStyle.SingleBorderWindow;
            // Fixed size, not SizeToContent: with WindowChrome, SizeToContent sizes the window for the
            // content plus the standard frame that the chrome then removes, leaving black strips on the
            // right and bottom. Under WindowChrome the client area is the whole window, so W×H is exact.
            Width = W;
            Height = H;
            WindowStartupLocation = WindowStartupLocation.CenterScreen;
            UseLayoutRounding = true;
            Background = Ui.B("SurfaceBrush");
            WindowChrome.SetWindowChrome(this, new WindowChrome
            {
                CaptionHeight = TitleBarH,
                ResizeBorderThickness = new Thickness(0),
                GlassFrameThickness = new Thickness(0),
                CornerRadius = new CornerRadius(0),
                UseAeroCaptionButtons = false,
            });
            TextElement_SetFont(_root);
            _root.Background = Ui.B("SurfaceBrush");
            Content = _root;
            SourceInitialized += (_, __) => RoundCorners();
            Closing += OnClosing;
            PreviewKeyDown += OnKeyDown;

            _dpi = VisualTreeHelper.GetDpi(this).DpiScaleX;
            BuildChrome();
            ShowReady();
        }

        private bool IsUpdate => _existing is not null;

        private static void TextElement_SetFont(Canvas canvas)
        {
            TextBlock.SetFontFamily(canvas, (FontFamily)Application.Current.FindResource("SetupFont"));
            TextOptions.SetTextFormattingMode(canvas, TextFormattingMode.Ideal);
        }

        // ---- chrome: title bar, header, footer -------------------------------------------------

        private void BuildChrome()
        {
            _root.Children.Add(_layers);

            var bar = Ui.Place(_root, new Canvas { Width = W, Height = TitleBarH, Background = Ui.B("SurfaceBrush") }, 0, 0);
            Ui.AppIcon(bar, 12, 8, 16, _dpi);
            Ui.Label(bar, SetupText.WindowTitle, 36, 0, 200, TitleBarH, 12, Ui.B("TextSecondaryBrush"), FontWeights.Normal);
            var minimizeGlyph = new Rectangle { Width = 10, Height = 1 };
            Ui.FollowButtonForeground(minimizeGlyph, fill: true);
            var minimize = Ui.Place(bar, new Button { Content = minimizeGlyph, Style = (Style)FindResource("SetupCaptionButton") }, W - 92, 0);
            minimize.Click += (_, __) => WindowState = WindowState.Minimized;
            var closeGlyph = new ShapePath { Data = Geometry.Parse("M0,0 L10,10 M10,0 L0,10"), StrokeThickness = 1, Width = 10, Height = 10 };
            Ui.FollowButtonForeground(closeGlyph, fill: false);
            _closeCaption = Ui.Place(bar, new Button { Content = closeGlyph, Style = (Style)FindResource("SetupCloseCaptionButton") }, W - 46, 0);
            _closeCaption.Click += (_, __) => RequestClose();
            WindowChrome.SetIsHitTestVisibleInChrome(minimize, true);
            WindowChrome.SetIsHitTestVisibleInChrome(_closeCaption, true);

            Ui.AppIcon(_root, Pad, 56, 56, _dpi);
            _doneBadge = Ui.Place(_root, new Canvas { Width = 20, Height = 20, Visibility = Visibility.Collapsed }, Pad + 40, 96);
            Ui.Circle(_doneBadge, 0, 0, 20, Ui.B("SuccessBrush"), Ui.B("SurfaceBrush"), 2);
            Ui.Check(_doneBadge, 0, 0, 20, Ui.B("OnImageTextBrush"), 2);
            _title = Ui.Label(_root, "", 112, 58, W - 112 - Pad, 26, 20, Ui.B("TextPrimaryBrush"), FontWeights.SemiBold);
            _subtitle = Ui.Label(_root, "", 112, 86, W - 112 - Pad, 20, 13, Ui.B("TextSecondaryBrush"), FontWeights.Normal);

            _footer.Background = Ui.B("ChromeBrush");
            Ui.Place(_root, _footer, 0, H - FooterH);
            Ui.Box(_footer, 0, 0, W, 1, Ui.B("InspectLineBrush"));
            _footerNote = Ui.Label(_footer, "", 24, 16, 260, 32, 12, Ui.B("TextTertiaryBrush"), FontWeights.Normal);
        }

        private void SetHeader(string title, string subtitle, Brush? subtitleBrush = null)
        {
            _title.Text = title;
            _subtitle.Text = subtitle;
            _subtitle.Foreground = subtitleBrush ?? Ui.B("TextSecondaryBrush");
        }

        /// <summary>Right-aligned footer buttons, 8 apart, 24 from the edge; the last one is rightmost.</summary>
        private void SetFooter(string note, Brush? noteBrush, params FooterButton[] buttons)
        {
            _footerNote.Text = note;
            _footerNote.Foreground = noteBrush ?? Ui.B("TextTertiaryBrush");
            foreach (var old in _footerButtons) _footer.Children.Remove(old);
            _footerButtons.Clear();
            var right = W - 24;
            for (var i = buttons.Length - 1; i >= 0; i--)
            {
                var spec = buttons[i];
                right -= spec.Width;
                var button = Ui.Button(_footer, spec.Label, right, 16, spec.Width, spec.Primary, (_, __) => spec.Click?.Invoke());
                button.IsEnabled = spec.Click is not null;
                _footerButtons.Add(button);
                right -= 8;
            }
        }

        private sealed class FooterButton
        {
            public FooterButton(string label, double width, bool primary, Action? click)
            {
                Label = label;
                Width = width;
                Primary = primary;
                Click = click;
            }

            public string Label { get; }
            public double Width { get; }
            public bool Primary { get; }
            /// <summary>Null = shown disabled.</summary>
            public Action? Click { get; }
        }

        private Canvas NewLayer()
        {
            _layers.Children.Clear();
            var layer = new Canvas { Width = W, Height = H };
            _layers.Children.Add(layer);
            return layer;
        }

        // ---- 01 Ready ---------------------------------------------------------------------------

        private void ShowReady()
        {
            _mode = Mode.Ready;
            _doneBadge.Visibility = Visibility.Collapsed;
            _closeCaption.IsEnabled = true;
            var sameVersion = IsUpdate && string.Equals(_existing!.Version, _version, StringComparison.OrdinalIgnoreCase);
            SetHeader(!IsUpdate ? SetupText.TitleInstall(_version) : sameVersion ? SetupText.TitleReinstall(_version) : SetupText.TitleUpdate(_version),
                      IsUpdate ? SetupText.SubtitleKept : SetupText.SubtitleInstall);

            var layer = NewLayer();
            Ui.Label(layer, SetupText.InstallTo, Pad, ContentY, 200, 18, 12, Ui.B("TextSecondaryBrush"), FontWeights.Medium);
            Ui.Box(layer, Pad, ContentY + 24, BarW - 104, 32, IsUpdate ? Ui.B("ChromeBrush") : Ui.B("OverlayBrush"), 6, Ui.B("InspectLineStrongBrush"));
            var path = Ui.Label(layer, _options.InstallDir, Pad + 10, ContentY + 24, BarW - 104 - 20, 32, 12,
                                IsUpdate ? Ui.B("TextSecondaryBrush") : Ui.B("TextPrimaryBrush"), FontWeights.Normal);
            path.ToolTip = _options.InstallDir;
            // An update stays where the current Glance is installed.
            var change = Ui.Button(layer, SetupText.Change, Pad + BarW - 96, ContentY + 24, 96, false, (_, __) => ChooseFolder(startAfter: false));
            change.IsEnabled = !IsUpdate;

            _desktopBox = CheckRow(layer, SetupText.DesktopShortcut, ContentY + 76, _options.DesktopShortcut);
            _startBox = CheckRow(layer, SetupText.StartWithWindows, ContentY + 104, _options.StartWithWindows);
            Ui.Label(layer, SetupText.NoAdmin, Pad, ContentY + 140, BarW, 16, 11, Ui.B("TextTertiaryBrush"), FontWeights.Normal);

            SetFooter("", null,
                new FooterButton(SetupText.Cancel, 88, false, Close),
                new FooterButton(!IsUpdate ? SetupText.Install : sameVersion ? SetupText.Reinstall : SetupText.Update, 104, true, StartInstall));
            UpdateSpaceNote();
        }

        private CheckBox CheckRow(Canvas layer, string label, double y, bool isChecked)
        {
            var box = new CheckBox
            {
                Content = label,
                IsChecked = isChecked,
                Width = BarW,
                Height = 20,
                Style = (Style)FindResource("SetupCheckBox"),
            };
            return Ui.Place(layer, box, Pad, y);
        }

        /// <summary>"Needs 182 MB · 24.6 GB free on C:", read off the UI thread.</summary>
        private void UpdateSpaceNote()
        {
            var folder = _options.InstallDir;
            var needed = _engine.RequiredBytes;
            Task.Run(() =>
            {
                try { return (long?)_system.GetFreeSpace(folder); }
                catch (Exception ex) when (ex is IOException || ex is ArgumentException || ex is UnauthorizedAccessException) { return null; }
            }).ContinueWith(t =>
            {
                if (_mode != Mode.Ready || folder != _options.InstallDir) return;
                var drive = (Path.GetPathRoot(folder) ?? "").TrimEnd('\\');
                if (t.Result is not long free) _footerNote.Text = "";
                else if (free < needed)
                {
                    _footerNote.Text = SetupText.SpaceShort(SetupText.Size(needed), SetupText.Size(free), drive);
                    _footerNote.Foreground = Ui.B("FailureBrush");
                }
                else
                {
                    _footerNote.Text = SetupText.SpaceNote(SetupText.Size(needed), SetupText.Size(free), drive);
                    _footerNote.Foreground = Ui.B("TextTertiaryBrush");
                }
            }, TaskScheduler.FromCurrentSynchronizationContext());
        }

        private void ChooseFolder(bool startAfter)
        {
            using (var dialog = new System.Windows.Forms.FolderBrowserDialog
            {
                Description = SetupText.ChooseFolderPrompt,
                ShowNewFolderButton = true,
                SelectedPath = Path.GetDirectoryName(_options.InstallDir) ?? "",
            })
            {
                if (dialog.ShowDialog(new Win32Owner(this)) != System.Windows.Forms.DialogResult.OK) return;
                var picked = dialog.SelectedPath.TrimEnd('\\');
                // Always install into a "Glance" folder so another folder's files are never mixed in or removed.
                _options.InstallDir = string.Equals(Path.GetFileName(picked), "Glance", StringComparison.OrdinalIgnoreCase)
                    ? picked
                    : Path.Combine(picked, "Glance");
            }
            CaptureReadyInputs();
            ShowReady();
            if (startAfter) StartInstall();
        }

        private void CaptureReadyInputs()
        {
            if (_desktopBox is not null) _options.DesktopShortcut = _desktopBox.IsChecked == true;
            if (_startBox is not null) _options.StartWithWindows = _startBox.IsChecked == true;
        }

        // ---- 02 Installing / 03 Updating / 04 Cancel ---------------------------------------------

        private void StartInstall()
        {
            if (_mode == Mode.Ready) CaptureReadyInputs();
            _options.Version = _version;
            _mode = Mode.Running;
            _stopping = false;
            _result = null;
            _shown = new InstallProgress { FilesTotal = _payload.Files.Count };
            _cts = new CancellationTokenSource();
            _gate = new PauseGate();
            RenderRunning();

            var cts = _cts;
            var gate = _gate;
            Task.Run(() => _engine.Run(_options, OnProgress, gate, cts.Token))
                .ContinueWith(t => OnFinished(t), TaskScheduler.FromCurrentSynchronizationContext());
        }

        /// <summary>Called on the install thread: keep the latest snapshot and repaint at most once per frame.</summary>
        private void OnProgress(InstallProgress p)
        {
            Volatile.Write(ref _pending, new InstallProgress
            {
                Step = p.Step,
                Fraction = p.Fraction,
                FilesDone = p.FilesDone,
                FilesTotal = p.FilesTotal,
                CurrentFile = p.CurrentFile,
                CanCancel = p.CanCancel,
            });
            if (Interlocked.Exchange(ref _updateQueued, 1) == 0)
            {
                Dispatcher.BeginInvoke(DispatcherPriority.Render, new Action(() =>
                {
                    Interlocked.Exchange(ref _updateQueued, 0);
                    var latest = Volatile.Read(ref _pending);
                    if (latest is null || _mode != Mode.Running) return;
                    var layoutChanged = (latest.Step == InstallStep.CloseGlance) != (_shown.Step == InstallStep.CloseGlance)
                                        || latest.Step != _shown.Step || latest.CanCancel != _shown.CanCancel;
                    _shown = latest;
                    if (layoutChanged) RenderRunning();
                    else UpdateProgress();
                }));
            }
        }

        // Live elements of the running layout.
        private TextBlock? _stepLabel, _percent, _detail;
        private Border? _barFill;
        private Canvas? _barTrack;

        private void RenderRunning()
        {
            _doneBadge.Visibility = Visibility.Collapsed;
            if (IsUpdate) SetHeader(SetupText.TitleUpdating(_version), SetupText.SubtitleKept);
            else SetHeader(SetupText.TitleInstalling, SetupText.SubtitleInstalling);

            var layer = NewLayer();
            var closing = _shown.Step == InstallStep.CloseGlance;
            if (closing)
            {
                Notice(layer, ContentY, 64, "InfoColor", Ui.B("TextPrimaryBrush"), SetupText.NoticeOpenTitle, SetupText.NoticeOpenBody);
                BuildProgress(layer, ContentY + 80, showPercent: false);
            }
            else
            {
                BuildProgress(layer, ContentY + 4, showPercent: true);
                BuildSteps(layer, ContentY + 76);
            }
            UpdateProgress();
            RemoveDialogVisuals();
            if (_dialogOpen) BuildStopDialog();

            var canCancel = _shown.CanCancel && !_stopping && !_dialogOpen;
            _closeCaption.IsEnabled = canCancel;
            SetFooter(IsUpdate ? "" : SetupText.CancelNote, null,
                new FooterButton(SetupText.Cancel, 88, false, canCancel ? AskStop : (Action?)null),
                new FooterButton(IsUpdate ? SetupText.Update : SetupText.Install, 104, true, null));
        }

        private void BuildProgress(Canvas layer, double y, bool showPercent)
        {
            _stepLabel = Ui.Label(layer, "", Pad, y, BarW - 60, 18, 13, Ui.B("TextPrimaryBrush"), FontWeights.Medium);
            _percent = showPercent ? Ui.Label(layer, "", Pad + BarW - 60, y, 60, 18, 13, Ui.B("TextPrimaryBrush"), FontWeights.SemiBold, TextAlignment.Right) : null;
            _barTrack = Bar(layer, Pad, y + 26, out _barFill);
            _detail = Ui.Label(layer, "", Pad, y + 38, BarW, 14, 11, Ui.B("TextTertiaryBrush"), FontWeights.Normal);
        }

        /// <summary>6 pt track (InspectInk3, radius 3) with a fill; returns the track canvas.</summary>
        private static Canvas Bar(Canvas layer, double x, double y, out Border fill)
        {
            var track = new Canvas { Width = BarW, Height = 6, Background = Ui.B("InspectInk3Brush"), ClipToBounds = true };
            track.Clip = new RectangleGeometry(new Rect(0, 0, BarW, 6), 3, 3);
            Ui.Place(layer, track, x, y);
            fill = Ui.Box(track, 0, 0, 0, 6, Ui.B("AccentBrush"), 3);
            return track;
        }

        private void UpdateProgress()
        {
            if (_stepLabel is null || _barFill is null || _barTrack is null || _detail is null) return;
            var p = _shown;
            string label;
            switch (p.Step)
            {
                case InstallStep.Check: label = SetupText.ProgressCheck; break;
                case InstallStep.CloseGlance: label = SetupText.ProgressClosing; break;
                case InstallStep.Copy: label = SetupText.ProgressCopy; break;
                default: label = SetupText.ProgressFinish; break;
            }
            if (_stopping) label = SetupText.ProgressUndo;
            else if (_dialogOpen) label = SetupText.Paused(label);
            _stepLabel.Text = label;

            var indeterminate = p.Fraction < 0 || _stopping;
            if (indeterminate) StartIndeterminate();
            else
            {
                StopIndeterminate();
                _barFill.Width = Math.Max(p.Fraction > 0 ? 6 : 0, Math.Round(BarW * p.Fraction));
                if (_percent is not null) _percent.Text = (int)Math.Floor(p.Fraction * 100) + "%";
            }
            if (_percent is not null && indeterminate) _percent.Text = "";
            _detail.Text = p.Step == InstallStep.CloseGlance ? SetupText.WaitingForQuit
                         : p.Step == InstallStep.Copy && !_stopping ? SetupText.FilesDetail(p.FilesDone, p.FilesTotal, p.CurrentFile)
                         : "";
        }

        private void StartIndeterminate()
        {
            if (_barFill is null || _barFill.Tag as string == "indeterminate") return;
            _barFill.Tag = "indeterminate";
            _barFill.Width = Math.Round(BarW * .28);
            var sweep = new DoubleAnimation(-_barFill.Width, BarW, TimeSpan.FromSeconds(1.4)) { RepeatBehavior = RepeatBehavior.Forever };
            _barFill.BeginAnimation(Canvas.LeftProperty, sweep);
        }

        private void StopIndeterminate()
        {
            if (_barFill is null || _barFill.Tag as string != "indeterminate") return;
            _barFill.Tag = null;
            _barFill.BeginAnimation(Canvas.LeftProperty, null);
            Canvas.SetLeft(_barFill, 0);
        }

        private void BuildSteps(Canvas layer, double y)
        {
            var step = _shown.Step;
            var states = step == InstallStep.Copy ? new[] { 2, 1, 0 } : step == InstallStep.Finish ? new[] { 2, 2, 1 } : new[] { 1, 0, 0 };
            var labels = new[] { SetupText.StepCheck, SetupText.StepCopy, SetupText.StepFinish };
            for (var i = 0; i < 3; i++)
            {
                var rowY = y + i * 24;
                if (states[i] == 2)
                {
                    Ui.Circle(layer, Pad + 2, rowY + 3, 14, Ui.B("SuccessBrush"));
                    Ui.Check(layer, Pad + 2, rowY + 3, 14, Ui.B("OnImageTextBrush"), 1.6);
                }
                else if (states[i] == 1)
                {
                    Ui.Circle(layer, Pad + 2, rowY + 3, 14, Ui.B("OverlayBrush"), Ui.B("AccentBrush"), 2);
                    Ui.Circle(layer, Pad + 6, rowY + 7, 6, Ui.B("AccentBrush"));
                }
                else
                {
                    Ui.Circle(layer, Pad + 2, rowY + 3, 14, Ui.B("OverlayBrush"), Ui.B("InspectLineStrongBrush"), 1.5);
                }
                Ui.Label(layer, labels[i], Pad + 26, rowY, BarW - 26, 20, 13, states[i] == 0 ? Ui.B("TextTertiaryBrush") : Ui.B("TextPrimaryBrush"),
                         states[i] == 1 ? FontWeights.Medium : FontWeights.Normal);
            }
        }

        /// <summary>Tinted card with a 3 pt tone bar on the left, clipped to radius 8 (Figma clipsContent).</summary>
        private static void Notice(Canvas layer, double y, double height, string toneColorKey, Brush titleBrush, string title, string body)
        {
            var card = Ui.Place(layer, new Canvas { Width = BarW, Height = height, Clip = new RectangleGeometry(new Rect(0, 0, BarW, height), 8, 8) }, Pad, y);
            Ui.Box(card, 0, 0, BarW, height, Ui.Tint(toneColorKey, .07));
            Ui.Box(card, 0, 0, 3, height, new SolidColorBrush(Ui.C(toneColorKey)));
            Ui.Box(layer, Pad, y, BarW, height, null, 8, Ui.Tint(toneColorKey, .28));
            Ui.Label(layer, title, Pad + 16, y + 10, BarW - 32, 18, 13, titleBrush, FontWeights.SemiBold);
            Ui.Label(layer, body, Pad + 16, y + 32, BarW - 32, height - 42, 12, Ui.B("TextSecondaryBrush"), FontWeights.Normal, wrap: true);
        }

        private void AskStop()
        {
            if (_mode != Mode.Running || !_shown.CanCancel || _stopping) return;
            _gate?.Pause();
            _dialogOpen = true;
            RenderRunning();
        }

        private void BuildStopDialog()
        {
            // The scrim covers the whole window, title bar included (Figma 04).
            var scrim = new Rectangle { Width = W, Height = H, Fill = Ui.B("InspectScrimBrush") };
            Panel.SetZIndex(scrim, 10);
            var overlay = new Canvas { Width = W, Height = H };
            Panel.SetZIndex(overlay, 10);
            _root.Children.Add(scrim);
            _root.Children.Add(overlay);
            _dialogParts = new UIElement[] { scrim, overlay };

            const double dx = 80, dy = 96, dw = W - 160, dh = 184;
            var dialog = Ui.Box(overlay, dx, dy, dw, dh, Ui.B("OverlayBrush"), 12, Ui.B("HairlineBrush"));
            dialog.Effect = new DropShadowEffect { Color = Ui.C("TextPrimaryColor"), Opacity = .18, BlurRadius = 40, ShadowDepth = 12, Direction = 270 };
            Ui.Label(overlay, SetupText.StopTitle, dx + 24, dy + 22, dw - 48, 22, 15, Ui.B("TextPrimaryBrush"), FontWeights.SemiBold);
            Ui.Label(overlay, IsUpdate ? SetupText.StopBodyUpdate : SetupText.StopBody, dx + 24, dy + 52, dw - 48, 52, 12,
                     Ui.B("TextSecondaryBrush"), FontWeights.Normal, wrap: true);
            Ui.Button(overlay, SetupText.StopAndUndo, dx + dw - 24 - 136 - 8 - 120, dy + 128, 120, false, (_, __) => Stop());
            var keep = Ui.Button(overlay, SetupText.KeepInstalling, dx + dw - 24 - 136, dy + 128, 136, true, (_, __) => KeepInstalling());
            keep.Loaded += (_, __) => keep.Focus();
        }

        private UIElement[]? _dialogParts;

        private void CloseDialog()
        {
            _dialogOpen = false;
            RemoveDialogVisuals();
        }

        private void RemoveDialogVisuals()
        {
            if (_dialogParts is null) return;
            foreach (var part in _dialogParts) _root.Children.Remove(part);
            _dialogParts = null;
        }

        private void KeepInstalling()
        {
            CloseDialog();
            _gate?.Resume();
            RenderRunning();
        }

        private void Stop()
        {
            CloseDialog();
            _stopping = true;
            _cts?.Cancel();
            _gate?.Resume();
            RenderRunning();
        }

        private void OnFinished(Task<InstallResult> task)
        {
            CloseDialog();
            if (task.IsFaulted)
            {
                var ex = task.Exception!.GetBaseException();
                SetupLog.Write("Engine crashed: " + ex);
                _result = new InstallResult { Failure = SetupFailure.From(ex, _options.InstallDir), StoppedAt = _shown.Step, StoppedFraction = Math.Max(0, _shown.Fraction) };
            }
            else
            {
                _result = task.Result;
            }

            if (_result.Cancelled)
            {
                // Undo is complete; there is nothing left to show.
                _mode = Mode.Done;
                Close();
                return;
            }
            if (_result.Succeeded) ShowDone(_result);
            else ShowFailed(_result);
        }

        // ---- 05 Done ------------------------------------------------------------------------------

        private void ShowDone(InstallResult result)
        {
            _mode = Mode.Done;
            _closeCaption.IsEnabled = true;
            _doneBadge.Visibility = Visibility.Visible;
            var seconds = Math.Max(1, (int)Math.Round(result.Elapsed.TotalSeconds));
            SetHeader(SetupText.DoneTitle,
                      !IsUpdate ? SetupText.DoneSubtitle(seconds)
                      : result.ReopenedGlance ? SetupText.DoneSubtitleReopened(_version) : SetupText.DoneSubtitleUpdated(_version));

            var layer = NewLayer();
            Bar(layer, Pad, ContentY, out var fill);
            fill.Width = BarW;
            fill.Background = Ui.B("SuccessBrush");

            var tip = Ui.Place(layer, new Canvas { Width = BarW, Height = 72 }, Pad, ContentY + 22);
            Ui.Box(tip, 0, 0, BarW, 72, Ui.B("OverlayBrush"), 8, Ui.B("InspectLineBrush"));
            Keycap(tip, "Alt", 16, 23, 40);
            Ui.Label(tip, "+", 56, 23, 20, 26, 13, Ui.B("TextTertiaryBrush"), FontWeights.Normal, TextAlignment.Center);
            Keycap(tip, "Q", 76, 23, 28);
            Ui.Label(tip, SetupText.TipTitle, 124, 16, BarW - 140, 20, 13, Ui.B("TextPrimaryBrush"), FontWeights.SemiBold);
            Ui.Label(tip, SetupText.TipBody, 124, 38, BarW - 140, 18, 12, Ui.B("TextSecondaryBrush"), FontWeights.Normal);

            // Glance reopened after an update is already open; don't offer to open it again.
            _openNowBox = result.ReopenedGlance ? null : CheckRow(layer, SetupText.OpenNow, ContentY + 114, true);
            SetFooter("", null, new FooterButton(SetupText.Finish, 104, true, FinishAndClose));
        }

        private static void Keycap(Canvas parent, string label, double x, double y, double width)
        {
            var key = Ui.Box(parent, x, y, width, 26, Ui.B("OverlayBrush"), 5, Ui.B("InspectLineStrongBrush"));
            key.Effect = new DropShadowEffect { Color = Ui.C("TextPrimaryColor"), Opacity = .12, BlurRadius = 0, ShadowDepth = 1, Direction = 270 };
            Ui.Label(parent, label, x, y, width, 26, 12, Ui.B("TextPrimaryBrush"), FontWeights.SemiBold, TextAlignment.Center);
        }

        private void FinishAndClose()
        {
            if (_openNowBox?.IsChecked == true) _processes.Launch(Path.Combine(_options.InstallDir, SetupConstants.ExeName), "");
            Close();
        }

        // ---- 06 Failed ----------------------------------------------------------------------------

        private void ShowFailed(InstallResult result)
        {
            _mode = Mode.Failed;
            _closeCaption.IsEnabled = true;
            _doneBadge.Visibility = Visibility.Collapsed;
            var failure = result.Failure!;
            var subtitle = !result.RolledBack ? SetupText.RollbackIncomplete
                         : IsUpdate ? SetupText.KeptPrevious(_existing!.Version) : SetupText.NothingChanged;
            SetHeader(IsUpdate ? SetupText.FailedTitleUpdate : SetupText.FailedTitleInstall, subtitle,
                      result.RolledBack ? null : Ui.B("FailureBrush"));

            var layer = NewLayer();
            var y = ContentY - 4;
            Ui.Label(layer, SetupText.StoppedWhile(result.StoppedAt), Pad, y, BarW - 60, 18, 13, Ui.B("FailureBrush"), FontWeights.Medium);
            Ui.Label(layer, (int)Math.Floor(result.StoppedFraction * 100) + "%", Pad + BarW - 60, y, 60, 18, 13, Ui.B("FailureBrush"),
                     FontWeights.SemiBold, TextAlignment.Right);
            Bar(layer, Pad, y + 26, out var fill);
            fill.Width = result.StoppedFraction > 0 ? Math.Max(6, Math.Round(BarW * result.StoppedFraction)) : 0;
            fill.Background = Ui.B("FailureBrush");

            Notice(layer, ContentY + 38, 100, "FailureColor", Ui.B("FailureBrush"), SetupText.FailureTitle(failure), SetupText.FailureBody(failure));

            var copy = new Button { Content = SetupText.CopyDetails, Width = 160, Height = 18, Style = (Style)FindResource("SetupLinkButton") };
            copy.Click += (_, __) => CopyDetails(copy, result);
            Ui.Place(layer, copy, Pad, ContentY + 148);

            var buttons = new List<FooterButton> { new FooterButton(SetupText.Close, 80, false, Close) };
            if (failure.Kind == FailureKind.PackageDamaged)
            {
                buttons.Add(new FooterButton(SetupText.OpenDownloadPage, 168, true, () => _processes.Launch(SetupConstants.DownloadUrl, "")));
            }
            else
            {
                if (failure.OffersOtherFolder && !IsUpdate) buttons.Add(new FooterButton(SetupText.ChooseFolder, 128, false, () => ChooseFolder(startAfter: false)));
                if (failure.OffersForceClose) buttons.Add(new FooterButton(SetupText.ForceClose, 112, false, () =>
                {
                    _options.ForceCloseGlance = true;
                    StartInstall();
                }));
                buttons.Add(new FooterButton(SetupText.Retry, 88, true, () =>
                {
                    _options.ForceCloseGlance = false;
                    StartInstall();
                }));
            }
            SetFooter("", null, buttons.ToArray());
        }

        private void CopyDetails(Button link, InstallResult result)
        {
            var f = result.Failure!;
            var text = new StringBuilder()
                .AppendLine("Glance Setup " + _version + (IsUpdate ? " (update from " + (_existing!.Version ?? "unknown") + ")" : ""))
                .AppendLine("Windows " + Environment.OSVersion.Version)
                .AppendLine("Failure: " + f.Kind + " while " + result.StoppedAt + " at " + (int)Math.Floor(result.StoppedFraction * 100) + "%")
                .AppendLine("Folder: " + (f.Folder ?? _options.InstallDir))
                .AppendLine("Detail: " + (f.Detail ?? "-"))
                .AppendLine("Undo: " + (result.RolledBack ? "complete" : "incomplete: " + result.RollbackError))
                .AppendLine("Log: " + SetupLog.FilePath)
                .ToString();
            try
            {
                Clipboard.SetText(text);
                link.Content = SetupText.Copied;
                var timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(2) };
                timer.Tick += (_, __) =>
                {
                    timer.Stop();
                    link.Content = SetupText.CopyDetails;
                };
                timer.Start();
            }
            catch (COMException ex)
            {
                SetupLog.Write("Clipboard busy: " + ex.Message);
            }
        }

        // ---- closing --------------------------------------------------------------------------------

        /// <summary>Title-bar close, Esc, Alt+F4: while installing this is Cancel (it asks first).</summary>
        private void RequestClose()
        {
            if (_mode == Mode.Running)
            {
                if (_dialogOpen) KeepInstalling();
                else AskStop();
                return;
            }
            Close();
        }

        private void OnClosing(object? sender, CancelEventArgs e)
        {
            if (_mode != Mode.Running) return;
            e.Cancel = true;
            RequestClose();
        }

        private void OnKeyDown(object sender, KeyEventArgs e)
        {
            if (e.Key != Key.Escape) return;
            e.Handled = true;
            RequestClose();
        }

        protected override void OnClosed(EventArgs e)
        {
            base.OnClosed(e);
            Application.Current.Shutdown(_result?.Succeeded == true ? 0 : _result?.Failure is not null ? 1 : 0);
        }

        // ---- Win32 -----------------------------------------------------------------------------------

        private void RoundCorners()
        {
            // Windows 11: rounded corners and the system shadow for the custom-chrome window.
            try
            {
                var hwnd = new WindowInteropHelper(this).Handle;
                var preference = 2; // DWMWCP_ROUND
                DwmSetWindowAttribute(hwnd, 33, ref preference, sizeof(int));
            }
            catch (Exception ex) when (ex is DllNotFoundException || ex is EntryPointNotFoundException)
            {
            }
        }

        [DllImport("dwmapi.dll")]
        private static extern int DwmSetWindowAttribute(IntPtr hwnd, int attribute, ref int value, int size);

        private sealed class Win32Owner : System.Windows.Forms.IWin32Window
        {
            public Win32Owner(Window window) => Handle = new WindowInteropHelper(window).Handle;
            public IntPtr Handle { get; }
        }
    }
}
