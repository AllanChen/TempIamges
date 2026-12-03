using System.Windows.Interop;
using Glance.Core.Logging;
using Glance.Platform.Interop;

namespace Glance.Platform;

/// <summary>
/// Files the user copied in Explorer during this session (port of macOS <c>RecentCopiedFiles</c>,
/// d9cb5b4), so a selected file name can resolve to the file just copied. Session-only, kept in
/// memory, file paths only (never text or images), at most 64 entries from the last 24 hours.
/// Event-driven via <c>WM_CLIPBOARDUPDATE</c>; the clipboard itself is read on worker threads.
/// </summary>
public sealed class RecentCopiedFiles : IDisposable
{
    private const int MaxEntries = 64;
    private static readonly TimeSpan MaxAge = TimeSpan.FromHours(24);

    private readonly object _lock = new();
    private readonly List<(string Path, DateTime Copied)> _entries = [];
    private HwndSource? _source;
    private uint _sequence;
    private bool _enabled;

    /// <summary>Starts or stops listening. Call on the UI thread; disabling forgets every entry.</summary>
    public void SetEnabled(bool enabled)
    {
        if (enabled == (_source is not null)) return;
        if (enabled)
        {
            _source = new HwndSource(new HwndSourceParameters("GlanceClipboardFiles") { ParentWindow = Native.HWND_MESSAGE, WindowStyle = 0 });
            _source.AddHook(WndProc);
            if (!Native.AddClipboardFormatListener(_source.Handle))
                Log.Warning("RecentCopiedFiles: AddClipboardFormatListener failed");
            lock (_lock) _enabled = true;
            Log.Info("RecentCopiedFiles: on");
        }
        else
        {
            Native.RemoveClipboardFormatListener(_source!.Handle);
            _source.RemoveHook(WndProc);
            _source.Dispose();
            _source = null;
            lock (_lock)
            {
                _enabled = false;
                _entries.Clear();
                _sequence = 0;
            }
            Log.Info("RecentCopiedFiles: off");
        }
    }

    /// <summary>Recently copied files, newest first. Reads a just-made copy first; call off the UI thread.</summary>
    public IReadOnlyList<string> Snapshot()
    {
        lock (_lock)
        {
            if (!_enabled) return [];
            ReadChanges();
            var cutoff = DateTime.UtcNow - MaxAge;
            _entries.RemoveAll(e => e.Copied < cutoff);
            return _entries.Select(e => e.Path).ToList();
        }
    }

    private IntPtr WndProc(IntPtr hwnd, int msg, IntPtr wParam, IntPtr lParam, ref bool handled)
    {
        if (msg == Native.WM_CLIPBOARDUPDATE)
        {
            // Never open the clipboard on the UI thread (another app may hold it).
            _ = Task.Run(() =>
            {
                lock (_lock)
                {
                    if (_enabled) ReadChanges();
                }
            });
        }
        return IntPtr.Zero;
    }

    /// <summary>Caller holds <see cref="_lock"/>.</summary>
    private void ReadChanges()
    {
        var sequence = Native.GetClipboardSequenceNumber();
        if (sequence == _sequence) return;
        _sequence = sequence;
        IReadOnlyList<string> paths;
        try
        {
            paths = ClipboardSnapshot.ReadFileDrop(IntPtr.Zero, MaxEntries);
        }
        catch (Exception ex) when (ex is System.Runtime.InteropServices.COMException or InvalidOperationException)
        {
            Log.Info($"RecentCopiedFiles: clipboard unavailable: {ex.GetType().Name}");
            return;
        }
        if (paths.Count == 0 || Native.GetClipboardSequenceNumber() != sequence) return;

        var now = DateTime.UtcNow;
        var fresh = paths
            .Where(p => Path.IsPathFullyQualified(p))
            .Select(Path.GetFullPath)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (fresh.Count == 0) return;
        var seen = new HashSet<string>(fresh, StringComparer.OrdinalIgnoreCase);
        var merged = fresh.Select(p => (p, now)).Concat(_entries.Where(e => !seen.Contains(e.Path))).Take(MaxEntries).ToList();
        _entries.Clear();
        _entries.AddRange(merged);
        Log.Info($"RecentCopiedFiles: {fresh.Count} file(s) copied");
    }

    public void Dispose()
    {
        if (_source is not null) SetEnabled(false);
    }
}
