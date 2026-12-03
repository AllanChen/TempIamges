using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Threading;

namespace Glance.Setup.Engine
{
    public enum InstallStep
    {
        /// <summary>Check space and the install folder.</summary>
        Check,
        /// <summary>Close the running Glance (updates only).</summary>
        CloseGlance,
        /// <summary>Copy files into a staging folder.</summary>
        Copy,
        /// <summary>Swap folders, shortcuts, registry. Cancel is no longer offered.</summary>
        Finish,
    }

    public sealed class InstallOptions
    {
        public string InstallDir { get; set; } = SetupConstants.DefaultInstallDir;
        public bool DesktopShortcut { get; set; } = true;
        public bool StartWithWindows { get; set; }
        public string Version { get; set; } = "";
        /// <summary>Set after the user chose "Force close" for a Glance that wouldn't quit.</summary>
        public bool ForceCloseGlance { get; set; }
        /// <summary>How long a running Glance gets to quit on its own (it may ask to save edits).</summary>
        public TimeSpan QuitTimeout { get; set; } = TimeSpan.FromSeconds(10);
    }

    public sealed class InstallProgress
    {
        public InstallStep Step { get; set; }
        /// <summary>0–1 over the whole install; negative while the step has no measurable progress.</summary>
        public double Fraction { get; set; }
        public int FilesDone { get; set; }
        public int FilesTotal { get; set; }
        public string? CurrentFile { get; set; }
        public bool CanCancel { get; set; } = true;
    }

    public sealed class InstallResult
    {
        public bool Succeeded { get; set; }
        public bool Cancelled { get; set; }
        public SetupFailure? Failure { get; set; }
        /// <summary>False when undoing a failed / cancelled install hit an error; the PC may keep partial changes.</summary>
        public bool RolledBack { get; set; } = true;
        public string? RollbackError { get; set; }
        public InstallStep StoppedAt { get; set; }
        public double StoppedFraction { get; set; }
        public TimeSpan Elapsed { get; set; }
        /// <summary>Glance was running before the update; it has been reopened.</summary>
        public bool ReopenedGlance { get; set; }
    }

    /// <summary>Blocks the copy loop while the "Stop installing?" dialog is open.</summary>
    public sealed class PauseGate
    {
        private readonly ManualResetEventSlim _open = new ManualResetEventSlim(true);
        public void Pause() => _open.Reset();
        public void Resume() => _open.Set();
        public void Wait(CancellationToken cancellationToken) => _open.Wait(cancellationToken);
    }

    /// <summary>
    /// Installs or updates Glance. Files are extracted to a hidden staging folder next to the target and
    /// swapped in at the end, so until the Finish step nothing on the PC has changed: cancel and most
    /// failures only delete the staging folder. A failure during Finish undoes every step in reverse
    /// (the previous version is moved back, shortcuts and registry values are restored).
    /// </summary>
    public sealed class InstallEngine
    {
        private const string StagingPrefix = ".Glance-setup-";
        private const string PreviousPrefix = ".Glance-previous-";
        private const double CheckEnd = .02;
        private const double CopyEnd = .90;

        private readonly Payload _payload;
        private readonly ISystemIntegration _system;
        private readonly IGlanceProcesses _processes;

        public InstallEngine(Payload payload, ISystemIntegration system, IGlanceProcesses processes)
        {
            _payload = payload;
            _system = system;
            _processes = processes;
        }

        public long RequiredBytes => _payload.TotalBytes + SetupConstants.SpaceMarginBytes;

        /// <summary>Checks a folder chosen on the Ready page; null when it can be used.</summary>
        public static SetupFailure? ValidateFolder(string folder)
        {
            string full;
            try
            {
                full = Path.GetFullPath(folder.Trim()).TrimEnd('\\');
            }
            catch (Exception ex) when (ex is ArgumentException || ex is NotSupportedException || ex is PathTooLongException || ex is System.Security.SecurityException)
            {
                return new SetupFailure(FailureKind.InvalidFolder, folder, ex.Message);
            }
            var root = Path.GetPathRoot(full) ?? "";
            if (root.Length != 3 || root[1] != ':' || full.Length <= 3) return new SetupFailure(FailureKind.InvalidFolder, full);
            if (File.Exists(full)) return new SetupFailure(FailureKind.InvalidFolder, full);
            if (Directory.Exists(full) && !File.Exists(Path.Combine(full, SetupConstants.ExeName))
                && Directory.EnumerateFileSystemEntries(full).Any())
                return new SetupFailure(FailureKind.FolderNotEmpty, full);
            return null;
        }

        public InstallResult Run(InstallOptions options, Action<InstallProgress> report, PauseGate gate, CancellationToken cancellationToken)
        {
            var clock = Stopwatch.StartNew();
            var installDir = Path.GetFullPath(options.InstallDir.Trim()).TrimEnd('\\');
            var parent = Path.GetDirectoryName(installDir)!;
            var undo = new Stack<Action>();
            var progress = new InstallProgress { FilesTotal = _payload.Files.Count };
            var result = new InstallResult();
            var reopen = false;
            string? previous = null;

            void Report(InstallStep step, double fraction, bool canCancel = true)
            {
                progress.Step = step;
                // The bar only moves forward; indeterminate (negative) passes through.
                progress.Fraction = fraction < 0 ? fraction : Math.Max(fraction, Math.Max(0, progress.Fraction));
                progress.CanCancel = canCancel;
                result.StoppedAt = step;
                if (fraction >= 0) result.StoppedFraction = progress.Fraction;
                report(progress);
            }

            SetupLog.Write("Install " + options.Version + " to " + installDir);
            try
            {
                // 1. Check space and the folder.
                Report(InstallStep.Check, 0);
                var invalid = ValidateFolder(installDir);
                if (invalid is not null) throw new SetupFailureException(invalid);
                Directory.CreateDirectory(parent);
                CleanLeftovers(parent);
                var free = _system.GetFreeSpace(installDir);
                if (free < RequiredBytes)
                {
                    throw new SetupFailureException(new SetupFailure(FailureKind.NotEnoughSpace, installDir)
                    {
                        Drive = Path.GetPathRoot(installDir)!.TrimEnd('\\'),
                        NeededBytes = RequiredBytes,
                        FreeBytes = free,
                    });
                }
                var staging = Path.Combine(parent, StagingPrefix + Guid.NewGuid().ToString("N").Substring(0, 8));
                Directory.CreateDirectory(staging);
                TryHide(staging);
                undo.Push(() => DeleteDirectory(staging));
                Report(InstallStep.Check, CheckEnd);

                // 2. Close the running Glance (updates).
                if (_processes.IsRunning(installDir))
                {
                    Report(InstallStep.CloseGlance, -1);
                    reopen = true;
                    if (options.ForceCloseGlance) _processes.ForceClose(installDir);
                    else _processes.RequestQuit();
                    if (!GlanceProcesses.WaitForExit(_processes, installDir, options.QuitTimeout, cancellationToken))
                        throw new SetupFailureException(new SetupFailure(FailureKind.GlanceStillOpen, installDir));
                    // From here a failure reopens the old version, so the user isn't left without Glance.
                    undo.Push(() => _processes.Launch(Path.Combine(installDir, SetupConstants.ExeName), "--background"));
                }

                // 3. Copy files into staging.
                long copied = 0;
                var total = Math.Max(1, _payload.TotalBytes);
                foreach (var file in _payload.Files)
                {
                    gate.Wait(cancellationToken);
                    cancellationToken.ThrowIfCancellationRequested();
                    progress.CurrentFile = Path.GetFileName(file.RelativePath);
                    Report(InstallStep.Copy, CheckEnd + (CopyEnd - CheckEnd) * copied / total);
                    _payload.Extract(file, Path.Combine(staging, file.RelativePath), n =>
                    {
                        copied += n;
                        gate.Wait(cancellationToken);
                        Report(InstallStep.Copy, CheckEnd + (CopyEnd - CheckEnd) * copied / total);
                    }, cancellationToken);
                    progress.FilesDone++;
                }
                progress.CurrentFile = null;
                Report(InstallStep.Copy, CopyEnd);
                gate.Wait(cancellationToken);
                cancellationToken.ThrowIfCancellationRequested();

                // 4. Finish: from here the steps are quick and Cancel is no longer offered.
                Report(InstallStep.Finish, CopyEnd, canCancel: false);
                if (Directory.Exists(installDir))
                {
                    previous = Path.Combine(parent, PreviousPrefix + Guid.NewGuid().ToString("N").Substring(0, 8));
                    Directory.Move(installDir, previous);
                    TryHide(previous);
                }
                Directory.Move(staging, installDir);
                var movedPrevious = previous;
                undo.Push(() =>
                {
                    if (Directory.Exists(installDir)) DeleteDirectory(installDir);
                    if (movedPrevious is not null) Directory.Move(movedPrevious, installDir);
                });
                Report(InstallStep.Finish, .94, canCancel: false);

                var exe = Path.Combine(installDir, SetupConstants.ExeName);
                undo.Push(_system.SetStartMenuShortcut(exe));
                undo.Push(_system.SetDesktopShortcut(exe, options.DesktopShortcut));
                undo.Push(_system.SetStartWithWindows(exe, options.StartWithWindows));
                Report(InstallStep.Finish, .97, canCancel: false);
                undo.Push(_system.WriteUninstallEntry(new UninstallEntry { InstallDir = installDir, Version = options.Version, SizeBytes = _payload.TotalBytes }));
                undo.Push(_system.RemoveLegacyInnoEntry());

                // Done. The previous version is no longer needed.
                if (previous is not null) TryDeleteDirectory(previous);
                if (reopen) _processes.Launch(exe, "--background");
                result.Succeeded = true;
                result.ReopenedGlance = reopen;
                Report(InstallStep.Finish, 1, canCancel: false);
                SetupLog.Write("Installed in " + clock.Elapsed.TotalSeconds.ToString("0.0") + " s");
            }
            catch (OperationCanceledException)
            {
                result.Cancelled = true;
                SetupLog.Write("Cancelled at " + result.StoppedAt);
                Undo(undo, result);
            }
            catch (Exception ex)
            {
                result.Failure = SetupFailure.From(ex, installDir);
                SetupLog.Write("Failed at " + result.StoppedAt + ": " + result.Failure.Kind + " " + (result.Failure.Detail ?? ex.Message));
                Undo(undo, result);
            }
            result.Elapsed = clock.Elapsed;
            return result;
        }

        private static void Undo(Stack<Action> undo, InstallResult result)
        {
            while (undo.Count > 0)
            {
                var action = undo.Pop();
                try
                {
                    action();
                }
                catch (Exception ex)
                {
                    result.RolledBack = false;
                    result.RollbackError = ex.GetType().Name + ": " + ex.Message;
                    SetupLog.Write("Undo step failed: " + result.RollbackError);
                }
            }
        }

        /// <summary>Removes staging / previous folders an interrupted Setup (power loss, killed process) left behind.</summary>
        private static void CleanLeftovers(string parent)
        {
            foreach (var prefix in new[] { StagingPrefix, PreviousPrefix })
            {
                foreach (var dir in Directory.EnumerateDirectories(parent, prefix + "*")) TryDeleteDirectory(dir);
            }
        }

        private static void TryHide(string dir)
        {
            try { new DirectoryInfo(dir).Attributes |= FileAttributes.Hidden; }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException) { }
        }

        internal static void DeleteDirectory(string dir)
        {
            if (!Directory.Exists(dir)) return;
            foreach (var file in Directory.EnumerateFiles(dir, "*", SearchOption.AllDirectories))
                File.SetAttributes(file, FileAttributes.Normal);
            Directory.Delete(dir, recursive: true);
        }

        internal static void TryDeleteDirectory(string dir)
        {
            try { DeleteDirectory(dir); }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException) { SetupLog.Write("Left behind: " + dir + " (" + ex.Message + ")"); }
        }
    }
}
