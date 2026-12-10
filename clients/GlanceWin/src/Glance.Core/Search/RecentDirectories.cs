using System.Text.Json;
using Glance.Core.Logging;

namespace Glance.Core.Search;

/// <summary>
/// The folders of the files the user opened most recently, newest first. A name selected again
/// is looked up there (and in the folders above them) before anything is walked, and same-named
/// files elsewhere rank behind the one in the project being worked on.
/// Only folder paths are stored — never a file name mapped to one path, which would keep
/// opening that file after the same name is selected in another project.
/// </summary>
public sealed class RecentDirectories
{
    public const int Capacity = 48;
    /// <summary>Folders above a recent one that are also tried: a file in the project root, or "docs\a.md" from it.</summary>
    private const int AncestorLevels = 4;

    private readonly string? _storePath;
    private readonly object _lock = new();
    private readonly object _saveLock = new();
    private readonly List<string> _directories = [];

    /// <param name="storePath">Where the list is kept between launches; <c>null</c> keeps it in memory only.</param>
    public RecentDirectories(string? storePath = null)
    {
        _storePath = storePath;
        Load();
    }

    /// <summary>Notes that the user opened <paramref name="filePath"/>. Cheap; the save runs off-thread.</summary>
    public void RecordFile(string filePath)
    {
        string? directory;
        try
        {
            directory = Path.GetDirectoryName(Path.GetFullPath(filePath));
        }
        catch (Exception ex) when (ex is ArgumentException or NotSupportedException or PathTooLongException)
        {
            return;
        }
        if (string.IsNullOrEmpty(directory)) return;

        lock (_lock)
        {
            if (_directories.Count > 0 && Same(_directories[0], directory)) return;
            _directories.RemoveAll(d => Same(d, directory));
            _directories.Insert(0, directory);
            if (_directories.Count > Capacity) _directories.RemoveRange(Capacity, _directories.Count - Capacity);
        }
        if (_storePath is not null) _ = Task.Run(Save);
    }

    /// <summary>Recent folders, newest first.</summary>
    public IReadOnlyList<string> Snapshot()
    {
        lock (_lock) return _directories.ToArray();
    }

    /// <summary>
    /// Folders to try a name in directly: each recent folder, then the folders above it (not a
    /// drive root, and not <paramref name="stopAt"/> — the user profile — or anything above it).
    /// </summary>
    public IReadOnlyList<string> SearchFolders(string? stopAt = null)
    {
        var result = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var recent = Snapshot();
        foreach (var directory in recent)
            if (seen.Add(directory)) result.Add(directory);

        var stop = stopAt?.TrimEnd('\\');
        foreach (var directory in recent)
        {
            var current = directory;
            for (var level = 0; level < AncestorLevels; level++)
            {
                current = Path.GetDirectoryName(current);
                if (string.IsNullOrEmpty(current) || Path.GetPathRoot(current) == current) break;
                if (stop is not null && (Same(current, stop) || stop.StartsWith(current.TrimEnd('\\') + "\\", StringComparison.OrdinalIgnoreCase))) break;
                if (seen.Add(current)) result.Add(current);
            }
        }
        return result;
    }

    /// <summary>
    /// How strongly <paramref name="filePath"/> belongs to recent work: the position of the most
    /// recent folder it is in or under, then (weaker) of the most recent folder it shares a
    /// parent with; <see cref="int.MaxValue"/> when unrelated. Lower is better.
    /// </summary>
    public int Rank(string filePath)
    {
        var recent = Snapshot();
        for (var i = 0; i < recent.Count; i++)
            if (FileNameResolver.IsUnder(filePath, recent[i])) return i;

        var folder = Path.GetDirectoryName(filePath);
        for (var i = 0; i < recent.Count; i++)
        {
            var parent = Path.GetDirectoryName(recent[i]);
            if (string.IsNullOrEmpty(parent) || Path.GetPathRoot(parent) == parent) continue;
            if (folder is not null && FileNameResolver.IsUnder(folder, parent)) return Capacity + i;
        }
        return int.MaxValue;
    }

    private static bool Same(string a, string b) =>
        string.Equals(a.TrimEnd('\\'), b.TrimEnd('\\'), StringComparison.OrdinalIgnoreCase);

    private void Load()
    {
        if (_storePath is null) return;
        try
        {
            if (!File.Exists(_storePath)) return;
            var stored = JsonSerializer.Deserialize<List<string>>(File.ReadAllText(_storePath)) ?? [];
            lock (_lock)
            {
                _directories.Clear();
                _directories.AddRange(stored.Where(d => !string.IsNullOrWhiteSpace(d)).Take(Capacity));
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or JsonException)
        {
            Log.Warning($"RecentDirectories: could not load: {ex.Message}");
        }
    }

    private void Save()
    {
        try
        {
            // One writer at a time, and each writes the list as it is now: saves queued out of
            // order can't put an older list on disk last.
            lock (_saveLock)
            {
                var temp = _storePath + ".tmp";
                File.WriteAllText(temp, JsonSerializer.Serialize(Snapshot()));
                File.Move(temp, _storePath!, overwrite: true);
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            Log.Warning($"RecentDirectories: could not save: {ex.Message}");
        }
    }
}
