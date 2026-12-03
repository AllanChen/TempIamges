using System;
using System.IO;
using System.Threading;

namespace Glance.Setup.Engine
{
    public enum UninstallOutcome
    {
        Removed,
        /// <summary>Glance didn't quit; nothing was removed.</summary>
        GlanceStillOpen,
        /// <summary>Some files or keys could not be removed; <see cref="UninstallEngine.LastError"/> says which.</summary>
        Partial,
    }

    /// <summary>
    /// Removes Glance. Runs from a temporary copy of the uninstaller so the install folder can be deleted.
    /// Settings, history and sign-in (%APPDATA%\Glance, %LOCALAPPDATA%\Glance) are removed only when asked.
    /// </summary>
    public sealed class UninstallEngine
    {
        private readonly ISystemIntegration _system;
        private readonly IGlanceProcesses _processes;

        public UninstallEngine(ISystemIntegration system, IGlanceProcesses processes)
        {
            _system = system;
            _processes = processes;
        }

        public string? LastError { get; private set; }

        /// <summary>Asks Glance to quit, or force-closes it; false when it is still running.</summary>
        public bool CloseGlance(string installDir, bool force, TimeSpan timeout)
        {
            if (!_processes.IsRunning(installDir)) return true;
            if (force) _processes.ForceClose(installDir);
            else _processes.RequestQuit();
            return GlanceProcesses.WaitForExit(_processes, installDir, timeout, CancellationToken.None);
        }

        public UninstallOutcome Run(string installDir, bool removeUserData, string? userDataRoaming = null, string? userDataLocal = null)
        {
            SetupLog.Write("Uninstall from " + installDir);
            if (_processes.IsRunning(installDir)) return UninstallOutcome.GlanceStillOpen;
            LastError = null;

            Attempt(() => _system.RemoveAll(installDir));
            // The first uninstaller stage (uninstall.exe in this folder) may still be exiting: retry briefly.
            Attempt(() => DeleteWithRetry(installDir));
            if (removeUserData)
            {
                Attempt(() => InstallEngine.DeleteDirectory(userDataRoaming ??
                    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "Glance")));
                Attempt(() => InstallEngine.DeleteDirectory(userDataLocal ??
                    Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Glance")));
            }
            return LastError is null ? UninstallOutcome.Removed : UninstallOutcome.Partial;
        }

        private static void DeleteWithRetry(string folder)
        {
            for (var attempt = 1; ; attempt++)
            {
                try
                {
                    InstallEngine.DeleteDirectory(folder);
                    return;
                }
                catch (Exception ex) when ((ex is IOException || ex is UnauthorizedAccessException) && attempt < 20)
                {
                    Thread.Sleep(250);
                }
            }
        }

        private void Attempt(Action action)
        {
            try
            {
                action();
            }
            catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException || ex is System.Security.SecurityException)
            {
                LastError = ex.Message;
                SetupLog.Write("Uninstall step failed: " + ex.Message);
            }
        }
    }
}
