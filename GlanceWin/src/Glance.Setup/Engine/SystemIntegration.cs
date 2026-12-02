using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Pipes;
using System.Linq;
using System.Text;
using System.Threading;
using Microsoft.Win32;

namespace Glance.Setup.Engine
{
    /// <summary>An install found on this PC (ours, or one an earlier Inno Setup build made).</summary>
    public sealed class ExistingInstall
    {
        public ExistingInstall(string folder, string? version, bool legacyInno)
        {
            Folder = folder;
            Version = version;
            LegacyInno = legacyInno;
        }

        public string Folder { get; }
        public string? Version { get; }
        public bool LegacyInno { get; }
    }

    /// <summary>The Apps &amp; features entry.</summary>
    public sealed class UninstallEntry
    {
        public string InstallDir { get; set; } = "";
        public string Version { get; set; } = "";
        public long SizeBytes { get; set; }
    }

    /// <summary>
    /// Everything Setup changes outside the install folder. Every write returns an undo action that
    /// restores exactly what was there before, so a failed or cancelled install leaves no trace.
    /// </summary>
    public interface ISystemIntegration
    {
        ExistingInstall? FindExistingInstall();
        bool IsStartWithWindowsEnabled();
        bool HasDesktopShortcut();
        Action SetStartMenuShortcut(string exePath);
        Action SetDesktopShortcut(string exePath, bool enabled);
        Action SetStartWithWindows(string exePath, bool enabled);
        Action WriteUninstallEntry(UninstallEntry entry);
        /// <summary>Removes the Inno Setup uninstall entry once this install has replaced it.</summary>
        Action RemoveLegacyInnoEntry();
        long GetFreeSpace(string folder);

        /// <summary>Uninstall: removes shortcuts, autostart, Explorer / glance:// keys and the Apps &amp; features entry.</summary>
        void RemoveAll(string installDir);
    }

    /// <summary>The running Glance, if any.</summary>
    public interface IGlanceProcesses
    {
        bool IsRunning(string installDir);
        /// <summary>Asks the running Glance to quit the normal way (it may first ask to save edits).</summary>
        void RequestQuit();
        void ForceClose(string installDir);
        void Launch(string exePath, string arguments);
    }

    public sealed class WindowsIntegration : ISystemIntegration
    {
        private static string StartMenuShortcut =>
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), SetupConstants.ShortcutName);

        private static string DesktopShortcut =>
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), SetupConstants.ShortcutName);

        public ExistingInstall? FindExistingInstall()
        {
            var ours = ReadInstall(SetupConstants.UninstallKey, legacy: false);
            if (ours is not null) return ours;
            var inno = ReadInstall(SetupConstants.LegacyInnoUninstallKey, legacy: true);
            if (inno is not null) return inno;
            var fallback = SetupConstants.DefaultInstallDir;
            return File.Exists(Path.Combine(fallback, SetupConstants.ExeName)) ? new ExistingInstall(fallback, null, false) : null;
        }

        private static ExistingInstall? ReadInstall(string keyPath, bool legacy)
        {
            using (var key = Registry.CurrentUser.OpenSubKey(keyPath))
            {
                if (!(key?.GetValue("InstallLocation") is string location) || location.Length == 0) return null;
                var folder = location.TrimEnd('\\');
                if (!File.Exists(Path.Combine(folder, SetupConstants.ExeName))) return null;
                return new ExistingInstall(folder, key.GetValue("DisplayVersion") as string, legacy);
            }
        }

        public bool IsStartWithWindowsEnabled()
        {
            using (var run = Registry.CurrentUser.OpenSubKey(SetupConstants.RunKey))
                return run?.GetValue(SetupConstants.RunValueName) is string;
        }

        public bool HasDesktopShortcut() => File.Exists(DesktopShortcut);

        public Action SetStartMenuShortcut(string exePath) => WriteShortcut(StartMenuShortcut, exePath);

        public Action SetDesktopShortcut(string exePath, bool enabled)
        {
            if (enabled) return WriteShortcut(DesktopShortcut, exePath);
            // Only remove a desktop shortcut that points at this install.
            var path = DesktopShortcut;
            if (!File.Exists(path) || !ShellLink.TargetsFolder(path, Path.GetDirectoryName(exePath)!)) return () => { };
            var backup = File.ReadAllBytes(path);
            File.Delete(path);
            return () => File.WriteAllBytes(path, backup);
        }

        private static Action WriteShortcut(string path, string exePath)
        {
            var backup = File.Exists(path) ? File.ReadAllBytes(path) : null;
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            ShellLink.Create(path, exePath, Path.GetDirectoryName(exePath)!, "Glance");
            return () =>
            {
                if (backup is null) File.Delete(path);
                else File.WriteAllBytes(path, backup);
            };
        }

        public Action SetStartWithWindows(string exePath, bool enabled)
        {
            var undoRun = SnapshotValue(SetupConstants.RunKey, SetupConstants.RunValueName);
            var undoApproved = SnapshotValue(SetupConstants.StartupApprovedKey, SetupConstants.RunValueName);
            using (var run = Registry.CurrentUser.CreateSubKey(SetupConstants.RunKey))
            {
                if (enabled)
                {
                    // Same value the app writes from Preferences ▸ Start with Windows (Glance.Platform.Autostart).
                    run!.SetValue(SetupConstants.RunValueName, "\"" + exePath + "\" --background");
                    using (var approved = Registry.CurrentUser.OpenSubKey(SetupConstants.StartupApprovedKey, writable: true))
                        approved?.DeleteValue(SetupConstants.RunValueName, throwOnMissingValue: false);
                }
                else if (run!.GetValue(SetupConstants.RunValueName) is string command && Mentions(command, exePath))
                {
                    run.DeleteValue(SetupConstants.RunValueName, throwOnMissingValue: false);
                }
            }
            return () =>
            {
                undoRun();
                undoApproved();
            };
        }

        public Action WriteUninstallEntry(UninstallEntry entry)
        {
            var undo = SnapshotKey(SetupConstants.UninstallKey);
            var exe = Path.Combine(entry.InstallDir, SetupConstants.ExeName);
            var uninstaller = Path.Combine(entry.InstallDir, SetupConstants.UninstallerName);
            using (var key = Registry.CurrentUser.CreateSubKey(SetupConstants.UninstallKey))
            {
                key!.SetValue("DisplayName", "Glance");
                key.SetValue("DisplayVersion", entry.Version);
                key.SetValue("Publisher", SetupConstants.Publisher);
                key.SetValue("DisplayIcon", exe);
                key.SetValue("InstallLocation", entry.InstallDir);
                key.SetValue("UninstallString", "\"" + uninstaller + "\" --uninstall");
                key.SetValue("QuietUninstallString", "\"" + uninstaller + "\" --uninstall --silent");
                key.SetValue("URLInfoAbout", SetupConstants.WebsiteUrl);
                key.SetValue("URLUpdateInfo", SetupConstants.DownloadUrl);
                key.SetValue("InstallDate", DateTime.Now.ToString("yyyyMMdd"));
                key.SetValue("EstimatedSize", (int)Math.Min(int.MaxValue, entry.SizeBytes / 1024), RegistryValueKind.DWord);
                key.SetValue("NoModify", 1, RegistryValueKind.DWord);
                key.SetValue("NoRepair", 1, RegistryValueKind.DWord);
            }
            return undo;
        }

        public Action RemoveLegacyInnoEntry()
        {
            var undo = SnapshotKey(SetupConstants.LegacyInnoUninstallKey);
            Registry.CurrentUser.DeleteSubKeyTree(SetupConstants.LegacyInnoUninstallKey, throwOnMissingSubKey: false);
            return undo;
        }

        public long GetFreeSpace(string folder) => new DriveInfo(Path.GetPathRoot(folder)!).AvailableFreeSpace;

        public void RemoveAll(string installDir)
        {
            var exe = Path.Combine(installDir, SetupConstants.ExeName);
            foreach (var shortcut in new[] { StartMenuShortcut, DesktopShortcut })
            {
                try
                {
                    if (File.Exists(shortcut) && ShellLink.TargetsFolder(shortcut, installDir)) File.Delete(shortcut);
                }
                catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException) { SetupLog.Write("Shortcut not removed: " + ex.Message); }
            }
            using (var run = Registry.CurrentUser.OpenSubKey(SetupConstants.RunKey, writable: true))
            {
                if (run?.GetValue(SetupConstants.RunValueName) is string command && Mentions(command, exe))
                {
                    run.DeleteValue(SetupConstants.RunValueName, throwOnMissingValue: false);
                    using (var approved = Registry.CurrentUser.OpenSubKey(SetupConstants.StartupApprovedKey, writable: true))
                        approved?.DeleteValue(SetupConstants.RunValueName, throwOnMissingValue: false);
                }
            }
            // Explorer "Open with Glance" and glance:// links, only where they point at this install.
            foreach (var pair in SetupConstants.AppOwnedKeys)
            {
                using (var command = Registry.CurrentUser.OpenSubKey(pair[1]))
                {
                    if (!(command?.GetValue(null) is string value) || !Mentions(value, installDir)) continue;
                }
                Registry.CurrentUser.DeleteSubKeyTree(pair[0], throwOnMissingSubKey: false);
            }
            Registry.CurrentUser.DeleteSubKeyTree(SetupConstants.UninstallKey, throwOnMissingSubKey: false);
            Registry.CurrentUser.DeleteSubKeyTree(SetupConstants.LegacyInnoUninstallKey, throwOnMissingSubKey: false);
        }

        private static bool Mentions(string command, string path) =>
            command.IndexOf(path.TrimEnd('\\'), StringComparison.OrdinalIgnoreCase) >= 0;

        /// <summary>Remembers one value; the returned action puts it back (or deletes it if it didn't exist).</summary>
        private static Action SnapshotValue(string keyPath, string name)
        {
            object? value = null;
            var kind = RegistryValueKind.String;
            using (var key = Registry.CurrentUser.OpenSubKey(keyPath))
            {
                if (key is not null && key.GetValueNames().Contains(name, StringComparer.OrdinalIgnoreCase))
                {
                    value = key.GetValue(name, null, RegistryValueOptions.DoNotExpandEnvironmentNames);
                    kind = key.GetValueKind(name);
                }
            }
            return () =>
            {
                if (value is null)
                {
                    using (var key = Registry.CurrentUser.OpenSubKey(keyPath, writable: true))
                        key?.DeleteValue(name, throwOnMissingValue: false);
                }
                else
                {
                    using (var key = Registry.CurrentUser.CreateSubKey(keyPath))
                        key!.SetValue(name, value, kind);
                }
            };
        }

        /// <summary>Remembers a whole key's values (no subkeys); the action restores it or deletes it.</summary>
        private static Action SnapshotKey(string keyPath)
        {
            List<Tuple<string, object, RegistryValueKind>>? values = null;
            using (var key = Registry.CurrentUser.OpenSubKey(keyPath))
            {
                if (key is not null)
                {
                    values = new List<Tuple<string, object, RegistryValueKind>>();
                    foreach (var name in key.GetValueNames())
                    {
                        var v = key.GetValue(name, null, RegistryValueOptions.DoNotExpandEnvironmentNames);
                        if (v is not null) values.Add(Tuple.Create(name, v, key.GetValueKind(name)));
                    }
                }
            }
            return () =>
            {
                Registry.CurrentUser.DeleteSubKeyTree(keyPath, throwOnMissingSubKey: false);
                if (values is null) return;
                using (var key = Registry.CurrentUser.CreateSubKey(keyPath))
                    foreach (var v in values) key!.SetValue(v.Item1, v.Item2, v.Item3);
            };
        }
    }

    public sealed class GlanceProcesses : IGlanceProcesses
    {
        public bool IsRunning(string installDir) => Find(installDir).Count > 0;

        public void RequestQuit()
        {
            // The running app accepts forwarded arguments on its single-instance pipe as a JSON string array.
            try
            {
                using (var client = new NamedPipeClientStream(".", SetupConstants.AppPipeName, PipeDirection.Out))
                {
                    client.Connect(2000);
                    var payload = Encoding.UTF8.GetBytes("[\"--quit\"]");
                    client.Write(payload, 0, payload.Length);
                    client.Flush();
                }
            }
            catch (Exception ex) when (ex is TimeoutException || ex is IOException || ex is UnauthorizedAccessException)
            {
                SetupLog.Write("Quit request not delivered: " + ex.Message);
            }
        }

        public void ForceClose(string installDir)
        {
            foreach (var process in Find(installDir))
            {
                try
                {
                    process.Kill();
                    process.WaitForExit(5000);
                }
                catch (Exception ex) when (ex is InvalidOperationException || ex is System.ComponentModel.Win32Exception)
                {
                    SetupLog.Write("Could not stop Glance: " + ex.Message);
                }
                finally
                {
                    process.Dispose();
                }
            }
        }

        public void Launch(string exePath, string arguments)
        {
            try
            {
                Process.Start(new ProcessStartInfo(exePath, arguments) { UseShellExecute = true, WorkingDirectory = Path.GetDirectoryName(exePath) })?.Dispose();
            }
            catch (Exception ex) when (ex is System.ComponentModel.Win32Exception || ex is InvalidOperationException)
            {
                SetupLog.Write("Could not open Glance: " + ex.Message);
            }
        }

        /// <summary>Glance processes started from <paramref name="installDir"/> (a portable copy elsewhere is left alone).</summary>
        private static List<Process> Find(string installDir)
        {
            var prefix = installDir.TrimEnd('\\') + "\\";
            var result = new List<Process>();
            foreach (var process in Process.GetProcessesByName(Path.GetFileNameWithoutExtension(SetupConstants.ExeName)))
            {
                string? path = null;
                try { path = process.MainModule?.FileName; }
                catch (Exception ex) when (ex is System.ComponentModel.Win32Exception || ex is InvalidOperationException) { }
                if (path is not null && path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)) result.Add(process);
                else process.Dispose();
            }
            return result;
        }

        /// <summary>Polls until no Glance runs from the folder, or the timeout passes.</summary>
        public static bool WaitForExit(IGlanceProcesses processes, string installDir, TimeSpan timeout, CancellationToken cancellationToken)
        {
            var clock = Stopwatch.StartNew();
            while (processes.IsRunning(installDir))
            {
                if (clock.Elapsed >= timeout) return false;
                if (cancellationToken.WaitHandle.WaitOne(200)) cancellationToken.ThrowIfCancellationRequested();
            }
            return true;
        }
    }
}
