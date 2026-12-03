using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Threading;
using Glance.Setup.Engine;
using Glance.Setup.UI;

namespace Glance.Setup
{
    /// <summary>
    /// GlanceSetup.exe
    ///   (no arguments)              install / update with the Setup window
    ///   --silent                    install / update without UI (exit code 0 ok, 1 failed, 2 Glance still open)
    ///   --payload &lt;zip&gt;            development: install from a zip instead of the embedded package
    ///   --uninstall [--silent]      the uninstaller (copied into the app folder as uninstall.exe)
    ///   --uninstall-run &lt;folder&gt;   internal: the uninstaller re-launched from %TEMP% so the folder can be deleted
    /// </summary>
    public partial class App : Application
    {
        private static readonly TimeSpan QuitTimeout = TimeSpan.FromSeconds(10);

        private static string Version
        {
            get
            {
                var info = Assembly.GetExecutingAssembly().GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion
                           ?? Assembly.GetExecutingAssembly().GetName().Version?.ToString(3) ?? "0.0.0";
                var plus = info.IndexOf('+');
                return plus >= 0 ? info.Substring(0, plus) : info;
            }
        }

        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);
            DispatcherUnhandledException += OnUnhandled;
            var args = e.Args;
            var silent = Has(args, "--silent") || Has(args, "/S") || Has(args, "/VERYSILENT");
            SetupLog.Write("GlanceSetup " + Version + " " + string.Join(" ", args));

            if (Environment.OSVersion.Version < new System.Version(10, 0, 19041))
            {
                if (!silent) Message(SetupText.OsTooOld, MessageBoxImage.Error);
                Shutdown(1);
                return;
            }

            var runFolder = ValueAfter(args, "--uninstall-run");
            if (runFolder is not null)
            {
                Shutdown(UninstallRun(runFolder, silent));
                return;
            }
            if (Has(args, "--uninstall"))
            {
                Shutdown(UninstallStart(silent));
                return;
            }
            InstallAsync(args, silent).ContinueWith(t =>
            {
                // Setup only exits when told to; never leave it running without a window.
                var ex = t.Exception!.GetBaseException();
                SetupLog.Write("Startup failed: " + ex);
                if (!silent) Message(SetupText.Unexpected(ex.GetType().Name + ": " + ex.Message), MessageBoxImage.Error);
                Shutdown(1);
            }, CancellationToken.None, TaskContinuationOptions.OnlyOnFaulted, TaskScheduler.FromCurrentSynchronizationContext());
        }

        // ---- install ----------------------------------------------------------------------------

        private async Task InstallAsync(string[] args, bool silent)
        {
            Payload? payload;
            try
            {
                var zip = ValueAfter(args, "--payload");
                payload = zip is not null ? Payload.OpenFile(zip) : Payload.OpenEmbedded();
            }
            catch (Exception ex) when (ex is InvalidDataException || ex is IOException || ex is UnauthorizedAccessException)
            {
                SetupLog.Write("Package unreadable: " + ex.Message);
                if (!silent) Message(SetupText.FailureTitle(new SetupFailure(FailureKind.PackageDamaged)) + "\n\n"
                                     + SetupText.FailureBody(new SetupFailure(FailureKind.PackageDamaged)), MessageBoxImage.Error);
                Shutdown(1);
                return;
            }

            if (payload is null)
            {
                // This exe is the uninstaller (no package inside). Opened by double-click from the app folder: offer to uninstall.
                if (File.Exists(Path.Combine(SelfFolder, SetupConstants.ExeName))) { Shutdown(UninstallStart(silent)); return; }
                if (!silent) Message(SetupText.NoPayload, MessageBoxImage.Information);
                Shutdown(1);
                return;
            }

            var system = new WindowsIntegration();
            var processes = new GlanceProcesses();
            // Registry reads off the UI thread (GlanceWin rule 22).
            var state = await Task.Run(() => new
            {
                Existing = system.FindExistingInstall(),
                StartWithWindows = system.IsStartWithWindowsEnabled(),
                Desktop = system.HasDesktopShortcut(),
            });
            var options = new InstallOptions
            {
                InstallDir = state.Existing?.Folder ?? SetupConstants.DefaultInstallDir,
                // A fresh install offers a desktop shortcut; an update keeps what the user has.
                DesktopShortcut = state.Existing is null || state.Desktop,
                StartWithWindows = state.Existing is not null && state.StartWithWindows,
                Version = Version,
            };

            if (silent)
            {
                var engine = new InstallEngine(payload, system, processes);
                var result = await Task.Run(() => engine.Run(options, _ => { }, new PauseGate(), CancellationToken.None));
                payload.Dispose();
                Shutdown(result.Succeeded ? 0 : result.Failure?.Kind == FailureKind.GlanceStillOpen ? 2 : 1);
                return;
            }

            var window = new SetupWindow(payload, system, processes, state.Existing, options, Version);
            window.Closed += (_, __) => payload.Dispose();
            window.Show();
            window.Activate();
        }

        // ---- uninstall -----------------------------------------------------------------------------

        private static string SelfPath => Process.GetCurrentProcess().MainModule!.FileName;
        private static string SelfFolder => Path.GetDirectoryName(SelfPath)!;

        /// <summary>Stage 1, from the app folder: confirm, then hand over to a copy in %TEMP% so the folder can be deleted.</summary>
        private static int UninstallStart(bool silent)
        {
            var folder = File.Exists(Path.Combine(SelfFolder, SetupConstants.ExeName)) ? SelfFolder : new WindowsIntegration().FindExistingInstall()?.Folder;
            if (folder is null)
            {
                if (!silent) Message(SetupText.NotInstalled, MessageBoxImage.Information);
                return 0;
            }
            if (!silent && !Confirm(SetupText.UninstallConfirm, MessageBoxImage.Question, MessageBoxResult.No)) return 0;

            var temp = Path.Combine(Path.GetTempPath(), "Glance-uninstall-" + Guid.NewGuid().ToString("N").Substring(0, 8) + ".exe");
            File.Copy(SelfPath, temp);
            var arguments = "--uninstall-run \"" + folder + "\"" + (silent ? " --silent" : "");
            // Don't wait: this process keeps uninstall.exe in the folder open until it exits.
            Process.Start(new ProcessStartInfo(temp, arguments) { UseShellExecute = false, WorkingDirectory = Path.GetTempPath() })?.Dispose();
            return 0;
        }

        /// <summary>Stage 2, from %TEMP%: close Glance, remove everything, optionally the user data, then delete this copy.</summary>
        private static int UninstallRun(string folder, bool silent)
        {
            try
            {
                var engine = new UninstallEngine(new WindowsIntegration(), new GlanceProcesses());
                while (!engine.CloseGlance(folder, force: silent, timeout: QuitTimeout))
                {
                    if (silent || !Confirm(SetupText.UninstallStillOpen, MessageBoxImage.Warning, MessageBoxResult.Cancel, retry: true)) return 2;
                }
                var removeData = !silent && Confirm(SetupText.RemoveUserData, MessageBoxImage.Question, MessageBoxResult.No);
                var outcome = engine.Run(folder, removeData);
                if (outcome == UninstallOutcome.GlanceStillOpen) return 2;
                if (!silent)
                {
                    if (outcome == UninstallOutcome.Removed) Message(SetupText.UninstallDone, MessageBoxImage.Information);
                    else Message(SetupText.UninstallFailed(engine.LastError ?? ""), MessageBoxImage.Warning);
                }
                return outcome == UninstallOutcome.Removed ? 0 : 1;
            }
            finally
            {
                DeleteSelfLater();
            }
        }

        /// <summary>A running exe can't delete itself: a hidden cmd removes it a few seconds after we exit.</summary>
        private static void DeleteSelfLater()
        {
            try
            {
                Process.Start(new ProcessStartInfo("cmd.exe", "/c ping 127.0.0.1 -n 4 > nul & del /f /q \"" + SelfPath + "\"")
                {
                    CreateNoWindow = true,
                    UseShellExecute = false,
                    WindowStyle = ProcessWindowStyle.Hidden,
                })?.Dispose();
            }
            catch (Exception ex) when (ex is System.ComponentModel.Win32Exception || ex is InvalidOperationException)
            {
                SetupLog.Write("Temporary uninstaller left in %TEMP%: " + ex.Message);
            }
        }

        // ---- helpers ------------------------------------------------------------------------------

        private void OnUnhandled(object sender, DispatcherUnhandledExceptionEventArgs e)
        {
            SetupLog.Write("Unhandled: " + e.Exception);
            Message(SetupText.Unexpected(e.Exception.GetType().Name + ": " + e.Exception.Message), MessageBoxImage.Error);
            e.Handled = true;
            Shutdown(1);
        }

        private static void Message(string text, MessageBoxImage image) =>
            MessageBox.Show(text, SetupText.WindowTitle, MessageBoxButton.OK, image);

        private static bool Confirm(string text, MessageBoxImage image, MessageBoxResult defaultResult, bool retry = false)
        {
            if (retry)
            {
                // WPF's MessageBox has no Retry button; the Windows Forms one does.
                return System.Windows.Forms.MessageBox.Show(text, SetupText.WindowTitle, System.Windows.Forms.MessageBoxButtons.RetryCancel,
                           System.Windows.Forms.MessageBoxIcon.Warning) == System.Windows.Forms.DialogResult.Retry;
            }
            return MessageBox.Show(text, SetupText.WindowTitle, MessageBoxButton.YesNo, image, defaultResult) == MessageBoxResult.Yes;
        }

        private static bool Has(string[] args, string flag) => args.Any(a => string.Equals(a, flag, StringComparison.OrdinalIgnoreCase));

        private static string? ValueAfter(string[] args, string flag)
        {
            for (var i = 0; i < args.Length - 1; i++)
                if (string.Equals(args[i], flag, StringComparison.OrdinalIgnoreCase)) return args[i + 1];
            return null;
        }
    }
}
