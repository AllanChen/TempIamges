using System.Diagnostics;
using System.Text;
using Glance.Core.Detection;
using Glance.Core.Logging;

namespace Glance.Core.Search;

/// <summary>
/// A source that already knows where every file with a given name is, so nothing has to be
/// walked: Glance's own <see cref="FileNameIndex"/>, or Everything when it is running.
/// </summary>
public interface INameCatalog
{
    /// <summary>
    /// Paths of the files named exactly <paramref name="fileName"/>, or <c>null</c> when the
    /// catalog can't answer right now (still building, not running). Must not throw.
    /// </summary>
    IReadOnlyList<string>? Find(string fileName, int limit, CancellationToken cancellationToken);
}

/// <summary>
/// Glance's own index of file names under the search roots (the user profile and the other
/// fixed drives): name → folders, kept in memory, saved between launches, built on a
/// low-priority thread and kept current by file-system change notifications.
/// It follows the same folder rules as the walk in <see cref="FileNameResolver"/> and holds
/// only names Peek can ask for — the formats in <see cref="FileKinds.AllLocal"/> and files
/// without an extension. A hit is always re-checked on disk by the resolver, and a miss still
/// falls back to the walk, so a stale or partial index can cost time but not correctness.
/// </summary>
public sealed class FileNameIndex : INameCatalog, IDisposable
{
    private const int FormatVersion = 1;
    private const int MaxFiles = 300_000;
    private const int MaxDirectories = 150_000;
    private const int MaxSubtreeDirectories = 5_000;
    private static readonly TimeSpan RebuildDelayAfterOverflow = TimeSpan.FromSeconds(30);

    private readonly IReadOnlyList<string> _roots;
    private readonly string? _storePath;
    private readonly object _gate = new();
    private readonly CancellationTokenSource _disposed = new();
    private readonly List<FileSystemWatcher> _watchers = [];

    // name → ids of the folders holding a file with that name.
    private Dictionary<string, int[]> _names = new(StringComparer.OrdinalIgnoreCase);
    private List<string> _directories = [];
    private Dictionary<string, int> _directoryIds = new(StringComparer.OrdinalIgnoreCase);
    private int _fileCount;
    private bool _ready;
    private int _started;
    private int _rebuildPending;

    /// <param name="roots">Folders to index (existing ones are used).</param>
    /// <param name="storePath">Where the index is saved between launches; <c>null</c> keeps it in memory only.</param>
    public FileNameIndex(IEnumerable<string> roots, string? storePath = null)
    {
        _roots = roots.Where(r => !string.IsNullOrEmpty(r))
            .Select(r => r.Length > 3 ? r.TrimEnd('\\') : r)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        _storePath = storePath;
    }

    /// <summary>True once a saved index was loaded or the first build finished.</summary>
    public bool IsReady
    {
        get { lock (_gate) return _ready; }
    }

    public int FileCount
    {
        get { lock (_gate) return _fileCount; }
    }

    /// <summary>
    /// Loads the saved index, then rebuilds it and starts watching for changes, all on a
    /// below-normal-priority background thread. Safe to call more than once.
    /// </summary>
    public void Start(TimeSpan delay)
    {
        if (Interlocked.Exchange(ref _started, 1) != 0) return;
        var thread = new Thread(() =>
        {
            try
            {
                Load();
                if (_disposed.Token.WaitHandle.WaitOne(delay)) return;
                StartWatching();
                Rebuild();
            }
            catch (Exception ex)
            {
                Log.Error("FileNameIndex: background build failed", ex);
            }
        })
        { IsBackground = true, Name = "Glance name index", Priority = ThreadPriority.BelowNormal };
        thread.Start();
    }

    public IReadOnlyList<string>? Find(string fileName, int limit, CancellationToken cancellationToken)
    {
        // Saving holds the lock for a moment; a lookup then reports "can't answer" instead of waiting.
        if (!Monitor.TryEnter(_gate, TimeSpan.FromMilliseconds(20))) return null;
        try
        {
            if (!_ready) return null;
            if (!_names.TryGetValue(fileName, out var ids)) return [];
            var paths = new List<string>(Math.Min(ids.Length, limit));
            foreach (var id in ids)
            {
                if (paths.Count >= limit) break;
                paths.Add(Path.Combine(_directories[id], fileName));
            }
            return paths;
        }
        finally
        {
            Monitor.Exit(_gate);
        }
    }

    /// <summary>Walks the roots and replaces the index. Runs on the caller's thread.</summary>
    public void Rebuild()
    {
        var clock = Stopwatch.StartNew();
        var builder = new Builder();
        var complete = Scan(_roots.Where(Directory.Exists).ToList(), builder, MaxDirectories, _disposed.Token);
        if (_disposed.IsCancellationRequested) return;

        lock (_gate)
        {
            _names = builder.Names;
            _directories = builder.Directories;
            _directoryIds = builder.DirectoryIds;
            _fileCount = builder.FileCount;
            _ready = true;
        }
        Log.Info($"FileNameIndex: {builder.FileCount} file(s) in {builder.Directories.Count} folder(s), " +
                 $"{clock.ElapsedMilliseconds} ms{(complete ? "" : " (partial: size limit reached)")}");
        Save();
    }

    /// <summary>Adds one file (a change notification, or a test).</summary>
    internal void AddFile(string path)
    {
        var name = Path.GetFileName(path);
        var directory = Path.GetDirectoryName(path);
        if (string.IsNullOrEmpty(name) || string.IsNullOrEmpty(directory) || !IsIndexedName(name)) return;
        lock (_gate)
        {
            if (_fileCount >= MaxFiles) return;
            if (!_directoryIds.TryGetValue(directory, out var id))
            {
                id = _directories.Count;
                _directories.Add(directory);
                _directoryIds[directory] = id;
            }
            if (Builder.Append(_names, name, id)) _fileCount++;
        }
    }

    /// <summary>Names Peek can ask for: a previewable or known format, or no extension at all.</summary>
    internal static bool IsIndexedName(string name)
    {
        var extension = FileKinds.ExtensionOf(name);
        return extension.Length == 0 ? !name.Contains('.') || name.StartsWith('.') : FileKinds.AllLocal.Contains(extension);
    }

    // ---- scanning -------------------------------------------------------------------------------

    /// <summary>
    /// Breadth-first scan with the walk's folder rules. The roots take turns one folder at a
    /// time, so when a size limit stops the scan every root has been covered near its top —
    /// a huge tree on one drive can't crowd the others out. False when a limit stopped it.
    /// </summary>
    private static bool Scan(IReadOnlyList<string> roots, Builder builder, int maxDirectories, CancellationToken ct)
    {
        var queues = roots.Select(root => new Queue<string>([root])).ToList();
        var visited = 0;
        var turn = 0;
        while (queues.Count > 0)
        {
            if (ct.IsCancellationRequested) return false;
            if (builder.FileCount >= MaxFiles || visited >= maxDirectories) return false;
            turn %= queues.Count;
            var queue = queues[turn];
            if (queue.Count == 0)
            {
                queues.RemoveAt(turn);
                continue;
            }
            turn++;
            var directory = queue.Dequeue();
            visited++;
            try
            {
                var id = -1;
                foreach (var entry in new DirectoryInfo(directory).EnumerateFileSystemInfos("*", FileNameResolver.Enumeration))
                {
                    if (entry is DirectoryInfo sub)
                    {
                        if (!FileNameResolver.SkippedDirectoryNames.Contains(sub.Name)) queue.Enqueue(sub.FullName);
                        continue;
                    }
                    if (!IsIndexedName(entry.Name) || FileNameResolver.IsBlocked(entry.FullName)) continue;
                    if (id < 0) id = builder.DirectoryId(directory);
                    builder.Add(entry.Name, id);
                }
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or System.Security.SecurityException)
            {
                // Unreadable folder: skip it.
            }
        }
        return true;
    }

    private sealed class Builder
    {
        public Dictionary<string, int[]> Names { get; } = new(StringComparer.OrdinalIgnoreCase);
        public List<string> Directories { get; } = [];
        public Dictionary<string, int> DirectoryIds { get; } = new(StringComparer.OrdinalIgnoreCase);
        public int FileCount { get; private set; }

        public int DirectoryId(string directory)
        {
            if (DirectoryIds.TryGetValue(directory, out var id)) return id;
            id = Directories.Count;
            Directories.Add(directory);
            DirectoryIds[directory] = id;
            return id;
        }

        public void Add(string name, int directoryId)
        {
            if (Append(Names, name, directoryId)) FileCount++;
        }

        /// <summary>False when that folder is already listed for the name.</summary>
        public static bool Append(Dictionary<string, int[]> names, string name, int directoryId)
        {
            if (!names.TryGetValue(name, out var ids))
            {
                names[name] = [directoryId];
                return true;
            }
            if (Array.IndexOf(ids, directoryId) >= 0) return false;
            var grown = new int[ids.Length + 1];
            ids.CopyTo(grown, 0);
            grown[^1] = directoryId;
            names[name] = grown;
            return true;
        }
    }

    // ---- change notifications -------------------------------------------------------------------

    private void StartWatching()
    {
        foreach (var root in _roots)
        {
            if (!Directory.Exists(root)) continue;
            try
            {
                var watcher = new FileSystemWatcher(root)
                {
                    IncludeSubdirectories = true,
                    NotifyFilter = NotifyFilters.FileName | NotifyFilters.DirectoryName,
                    InternalBufferSize = 64 * 1024,
                };
                watcher.Created += (_, e) => OnAppeared(root, e.FullPath);
                watcher.Renamed += (_, e) => OnAppeared(root, e.FullPath);
                // The buffer overflowed (a burst of changes): what was missed is unknown, so rebuild later.
                watcher.Error += (_, _) => ScheduleRebuild();
                watcher.EnableRaisingEvents = true;
                lock (_gate) _watchers.Add(watcher);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or PlatformNotSupportedException)
            {
                Log.Warning($"FileNameIndex: can't watch a search root: {ex.Message}");
            }
        }
    }

    /// <summary>
    /// A file or folder was created or renamed. Deletions are not tracked: the resolver checks
    /// every hit on disk, and the next rebuild drops what is gone. Kept cheap — it runs for
    /// every change on the drive.
    /// </summary>
    private void OnAppeared(string root, string path)
    {
        try
        {
            if (_disposed.IsCancellationRequested || !IsSearchablePath(root, path)) return;
            var name = Path.GetFileName(path);
            if (FileKinds.ExtensionOf(name).Length > 0)
            {
                // A known format is taken to be a file; other extensions are not indexed.
                if (IsIndexedName(name)) AddFile(path);
                return;
            }
            // No extension: a new folder (its contents may have arrived with it), or a plain file.
            if (Directory.Exists(path)) _ = Task.Run(() => AddSubtree(path));
            else AddFile(path);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            // A path that vanished or can't be read: nothing to add.
        }
    }

    /// <summary>True when no folder between <paramref name="root"/> and the item is one the walk skips.</summary>
    internal static bool IsSearchablePath(string root, string path)
    {
        if (FileNameResolver.IsBlocked(path)) return false;
        var start = root.Length;
        var end = path.LastIndexOf('\\');
        while (start < end)
        {
            while (start < end && path[start] == '\\') start++;
            var next = path.IndexOf('\\', start);
            if (next < 0 || next > end) next = end;
            if (next > start && FileNameResolver.SkippedDirectoryNames.Contains(path[start..next])) return false;
            start = next + 1;
        }
        return true;
    }

    private void AddSubtree(string directory)
    {
        var builder = new Builder();
        Scan([directory], builder, MaxSubtreeDirectories, _disposed.Token);
        foreach (var (name, ids) in builder.Names)
            foreach (var id in ids)
                AddFile(Path.Combine(builder.Directories[id], name));
    }

    private void ScheduleRebuild()
    {
        if (Interlocked.Exchange(ref _rebuildPending, 1) != 0) return;
        Log.Info("FileNameIndex: change notifications overflowed; rebuilding shortly");
        _ = Task.Run(async () =>
        {
            try
            {
                await Task.Delay(RebuildDelayAfterOverflow, _disposed.Token);
                var thread = new Thread(() =>
                {
                    try { Rebuild(); }
                    catch (Exception ex) { Log.Error("FileNameIndex: rebuild failed", ex); }
                    finally { Interlocked.Exchange(ref _rebuildPending, 0); }
                })
                { IsBackground = true, Name = "Glance name index", Priority = ThreadPriority.BelowNormal };
                thread.Start();
            }
            catch (OperationCanceledException)
            {
                // Shutting down.
            }
        });
    }

    // ---- persistence ----------------------------------------------------------------------------

    private void Load()
    {
        if (_storePath is null || !File.Exists(_storePath)) return;
        try
        {
            using var reader = new BinaryReader(File.OpenRead(_storePath), Encoding.UTF8);
            if (reader.ReadInt32() != FormatVersion) return;
            var roots = Enumerable.Range(0, reader.ReadInt32()).Select(_ => reader.ReadString()).ToList();
            // A different set of drives or a different profile: the saved index doesn't apply.
            if (!roots.SequenceEqual(_roots, StringComparer.OrdinalIgnoreCase)) return;

            var directoryCount = reader.ReadInt32();
            var directories = new List<string>(directoryCount);
            var directoryIds = new Dictionary<string, int>(directoryCount, StringComparer.OrdinalIgnoreCase);
            for (var i = 0; i < directoryCount; i++)
            {
                var directory = reader.ReadString();
                directories.Add(directory);
                directoryIds[directory] = i;
            }

            var nameCount = reader.ReadInt32();
            var names = new Dictionary<string, int[]>(nameCount, StringComparer.OrdinalIgnoreCase);
            var files = 0;
            for (var i = 0; i < nameCount; i++)
            {
                var name = reader.ReadString();
                var ids = new int[reader.ReadInt32()];
                for (var j = 0; j < ids.Length; j++)
                {
                    ids[j] = reader.ReadInt32();
                    if ((uint)ids[j] >= (uint)directoryCount) throw new InvalidDataException("folder id out of range");
                }
                names[name] = ids;
                files += ids.Length;
            }

            lock (_gate)
            {
                if (_ready) return;
                _names = names;
                _directories = directories;
                _directoryIds = directoryIds;
                _fileCount = files;
                _ready = true;
            }
            Log.Info($"FileNameIndex: loaded {files} file(s) from the saved index");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or InvalidDataException
                                       or ArgumentException or OverflowException or OutOfMemoryException)
        {
            Log.Warning($"FileNameIndex: saved index ignored: {ex.Message}");
        }
    }

    private void Save()
    {
        if (_storePath is null) return;
        try
        {
            var temp = _storePath + ".tmp";
            lock (_gate)
            {
                using var writer = new BinaryWriter(File.Create(temp), Encoding.UTF8);
                writer.Write(FormatVersion);
                writer.Write(_roots.Count);
                foreach (var root in _roots) writer.Write(root);
                writer.Write(_directories.Count);
                foreach (var directory in _directories) writer.Write(directory);
                writer.Write(_names.Count);
                foreach (var (name, ids) in _names)
                {
                    writer.Write(name);
                    writer.Write(ids.Length);
                    foreach (var id in ids) writer.Write(id);
                }
            }
            File.Move(temp, _storePath, overwrite: true);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            Log.Warning($"FileNameIndex: could not save: {ex.Message}");
        }
    }

    public void Dispose()
    {
        if (_disposed.IsCancellationRequested) return;
        _disposed.Cancel();
        lock (_gate)
        {
            foreach (var watcher in _watchers) watcher.Dispose();
            _watchers.Clear();
        }
    }
}
