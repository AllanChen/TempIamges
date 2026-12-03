using System.Diagnostics;
using System.Net.Http;
using System.Security.Cryptography;
using System.Windows;
using Glance.App.Localization;
using Glance.App.Tray;
using Glance.Core.Logging;
using Glance.Core.Updates;

namespace Glance.App.Updates;

/// <summary>
/// Automatic update (port of macOS 1.1.6 <c>AppUpdater</c>): once per launch, check the Windows
/// feed; when a newer version exists, install it without asking. Glance downloads the installer,
/// checks its size and SHA-256, and runs it with <c>--silent</c>. Setup asks this copy to quit
/// over the single-instance pipe, replaces the files and reopens Glance (or reopens the old
/// version if the install fails). Only installed copies update: a portable copy or a development
/// build has no uninstall.exe next to Glance.exe.
/// </summary>
internal sealed class AppUpdater
{
    private static readonly TimeSpan StartDelay = TimeSpan.FromSeconds(5);
    private readonly TrayIconHost? _tray;
    private int _started;

    public AppUpdater(TrayIconHost? tray) => _tray = tray;

    /// <summary>Starts the launch check in the background (no work on the UI thread).</summary>
    public void Start()
    {
        if (Interlocked.Exchange(ref _started, 1) == 1) return;
        var folder = AppContext.BaseDirectory;
        if (!File.Exists(Path.Combine(folder, "uninstall.exe")))
        {
            Log.Info("Updater: not an installed copy, automatic updates are off");
            return;
        }
        _ = Task.Run(RunAsync);
    }

    private async Task RunAsync()
    {
        UpdateRelease? release = null;
        try
        {
            await Task.Delay(StartDelay);
            var current = typeof(AppUpdater).Assembly.GetName().Version ?? new Version(0, 0, 0);
            using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(20) };
            http.DefaultRequestHeaders.UserAgent.ParseAdd($"Glance/{current.ToString(3)} (Windows)");
            var json = await http.GetStringAsync(UpdateFeed.Url);
            release = UpdateFeed.Parse(json, out var problem);
            if (release is null)
            {
                Log.Warning($"Updater: ignoring the update feed ({problem})");
                return;
            }
            if (!UpdateFeed.IsNewer(release, current))
            {
                Log.Info($"Updater: {current.ToString(3)} is up to date (feed {release.DisplayVersion})");
                return;
            }

            Log.Info($"Updater: updating {current.ToString(3)} -> {release.DisplayVersion}");
            OnUi(() => _tray?.ShowNotification("Glance",
                L.F("Updating Glance to %@. Glance will reopen automatically.", release.DisplayVersion)));
            var setup = await DownloadAsync(release);
            RunSetup(setup, release);
        }
        catch (Exception ex) when (release is null && ex is HttpRequestException or TaskCanceledException or IOException)
        {
            // Offline or the site is unreachable: nothing was started, try again at the next launch.
            Log.Info($"Updater: update check failed: {ex.Message}");
        }
        catch (Exception ex)
        {
            Log.Error("Updater: update failed", ex);
            if (release is not null) ShowFailure(release, ex is UpdateException ? ex.Message : L.T("Check your internet connection."));
        }
    }

    /// <summary>Downloads to %TEMP%\GlanceUpdate and verifies size and SHA-256 before anything runs.</summary>
    private static async Task<string> DownloadAsync(UpdateRelease release)
    {
        var folder = Path.Combine(Path.GetTempPath(), "GlanceUpdate");
        Directory.CreateDirectory(folder);
        foreach (var old in Directory.EnumerateFiles(folder, "Glance-*-Setup.exe"))
            try { File.Delete(old); } catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }

        var target = Path.Combine(folder, $"Glance-{release.DisplayVersion}-win-x64-Setup.exe");
        var partial = target + ".download";
        using (var http = new HttpClient { Timeout = TimeSpan.FromMinutes(15) })
        using (var response = await http.GetAsync(release.SetupUrl, HttpCompletionOption.ResponseHeadersRead))
        {
            response.EnsureSuccessStatusCode();
            await using var source = await response.Content.ReadAsStreamAsync();
            await using var file = new FileStream(partial, FileMode.Create, FileAccess.Write, FileShare.None);
            using var sha = IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            var buffer = new byte[81920];
            long total = 0;
            int read;
            while ((read = await source.ReadAsync(buffer)) > 0)
            {
                total += read;
                if (total > release.Bytes) throw new UpdateException(L.T("The downloaded update is damaged."));
                sha.AppendData(buffer, 0, read);
                await file.WriteAsync(buffer.AsMemory(0, read));
            }
            var hash = Convert.ToHexString(sha.GetHashAndReset()).ToLowerInvariant();
            if (total != release.Bytes || hash != release.Sha256)
            {
                Log.Warning($"Updater: download mismatch ({total} bytes, sha256 {hash})");
                throw new UpdateException(L.T("The downloaded update is damaged."));
            }
        }
        File.Move(partial, target, overwrite: true);
        return target;
    }

    /// <summary>
    /// Runs Setup silently and watches it. Setup closes this copy when it replaces the files, so an
    /// exit code reaching us means it stopped first (1 failed, 2 Glance didn't quit, e.g. unsaved edits).
    /// </summary>
    private void RunSetup(string setup, UpdateRelease release)
    {
        var process = Process.Start(new ProcessStartInfo(setup, "--silent") { UseShellExecute = false })
                      ?? throw new UpdateException(L.T("The installer could not start."));
        _ = Task.Run(() =>
        {
            using (process)
            {
                process.WaitForExit();
                if (process.ExitCode == 0) return;
                Log.Warning($"Updater: Setup exited with {process.ExitCode}");
                ShowFailure(release, process.ExitCode == 2
                    ? L.T("Glance didn't close in time.")
                    : L.T("The installer stopped. Details are in Glance-Setup.log in your temporary folder."));
            }
        });
    }

    private static void ShowFailure(UpdateRelease release, string reason) => OnUi(() =>
        MessageBox.Show(
            L.F("Glance couldn't update to %@.", release.DisplayVersion) + "\n\n" + reason + "\n\n"
            + L.T("Glance keeps working and will try again the next time it starts. You can also download the latest version from glancepreview.com."),
            "Glance", MessageBoxButton.OK, MessageBoxImage.Warning));

    private static void OnUi(Action action) => Application.Current?.Dispatcher.BeginInvoke(action);

    private sealed class UpdateException(string message) : Exception(message);
}
