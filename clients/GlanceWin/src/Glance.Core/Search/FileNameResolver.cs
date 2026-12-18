using System.Diagnostics;
using Glance.Core.Logging;

namespace Glance.Core.Search;

public sealed record FileMatch(string Path, DateTime? LastModified, bool IsInUserHome);

/// <summary>Folders the resolver searches. Built by the platform layer from Windows known folders.</summary>
public sealed record ResolverEnvironment(
    string Home,
    string Desktop,
    string Documents,
    string Downloads,
    IReadOnlyList<string> ExtraDeepRoots)
{
    public static ResolverEnvironment FromSpecialFolders()
    {
        var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        return new ResolverEnvironment(
            home,
            Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
            Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
            Path.Combine(home, "Downloads"),
            []);
    }
}

/// <summary>Indexed filename search (Windows Search on Windows; Spotlight's role on macOS).</summary>
public interface IIndexSearch
{
    IReadOnlyList<string> FindByFileName(string fileName, int limit, CancellationToken cancellationToken);

    /// <summary>Files named "<paramref name="stem"/>…<paramref name="extension"/>" (copy / version variants).</summary>
    IReadOnlyList<string> FindByFileNamePrefix(string stem, string extension, int limit, CancellationToken cancellationToken) => [];

    /// <summary>Files named exactly <paramref name="name"/> or "<paramref name="name"/>.*".</summary>
    IReadOnlyList<string> FindByFileNameOrStem(string name, int limit, CancellationToken cancellationToken) => [];

    /// <summary>Files whose name contains <paramref name="fragment"/>.</summary>
    IReadOnlyList<string> FindByFileNameContaining(string fragment, int limit, CancellationToken cancellationToken) => [];
}

/// <summary>
/// Resolves bare filenames / relative paths to files (port of macOS <c>FileNameResolver</c>).
/// Cascade: cache → quick bounded walk of likely folders (0.5 s) → in parallel, the search
/// index and a deep bounded walk (1.0 s), cut off at the overall timeout (1.5 s).
/// The deep walk runs one walker per drive in parallel; each walker takes turns between its
/// roots, shallowest folders first, so a large user profile can't starve <c>D:\</c>.
/// Exact names win; when none exist, copy / version variants of the same file
/// ("clip (1).mp4", "clip - 副本.mp4", "clip_v3.mp4") are returned instead.
/// Everything runs off the calling thread.
/// </summary>
public sealed class FileNameResolver
{
    private const int QuickMaxDirectories = 20_000;
    private static readonly TimeSpan QuickBudget = TimeSpan.FromMilliseconds(500);
    private const int QuickMaxDepth = 10;

    private const int DeepMaxDirectories = 50_000;
    private static readonly TimeSpan DeepBudget = TimeSpan.FromSeconds(1.0);
    private const int DeepMaxDepth = 12;

    private static readonly string[] BlocklistSubstrings =
    [
        @"\$Recycle.Bin\", @"\AppData\Local\Temp\", @"\AppData\Local\Microsoft\Windows\INetCache\",
        @"\.git\", @"\node_modules\", @"\System Volume Information\",
    ];

    /// <summary>Folder names no search looks inside (build output, package caches, system folders).</summary>
    public static IReadOnlyCollection<string> SkippedFolderNames => SkippedDirectoryNames;

    internal static readonly HashSet<string> SkippedDirectoryNames = new(StringComparer.OrdinalIgnoreCase)
    {
        ".git", ".svn", ".hg", "node_modules", "DerivedData", "build", "dist", ".build", ".dart_tool",
        ".next", ".nuxt", ".cache", "Pods", "bin", "obj", ".vs", ".idea", "packages",
        "AppData", "$Recycle.Bin", "System Volume Information", "Windows", "Program Files",
        "Program Files (x86)", "ProgramData",
    };

    /// <summary>Characters that may start the suffix of a copy / version variant ("clip (1)", "clip_v3").</summary>
    private const string VariantSeparators = " -_.~(（[【";
    private const int MaxVariantSuffixLength = 24;

    private static readonly string[] ProjectDirectoryNames =
        ["Projects", "Workspace", "Code", "Dev", "work", "src", "repos", @"source\repos"];

    internal static readonly EnumerationOptions Enumeration = new()
    {
        IgnoreInaccessible = true,
        RecurseSubdirectories = false,
        // Profile junctions ("My Documents", "Application Data") are Hidden|System: skipping
        // them also prevents junction loops. OneDrive placeholders are reparse points but
        // not hidden, so they stay searchable.
        AttributesToSkip = FileAttributes.Hidden | FileAttributes.System,
    };

    private readonly ResolverEnvironment _env;
    private readonly FilenameCache _cache;
    private readonly IIndexSearch? _index;
    private readonly IReadOnlyList<INameCatalog> _catalogs;
    private readonly RecentDirectories? _recent;

    /// <summary>Once a walk finds a file with the exact name, how long the other searches may still add to it.</summary>
    private static readonly TimeSpan ExactMatchGrace = TimeSpan.FromMilliseconds(200);

    /// <param name="catalogs">Name catalogs asked before anything is walked, in order (Everything, Glance's own index).</param>
    /// <param name="recent">Folders of recently opened files: tried first, and ranked first among same-named files.</param>
    public FileNameResolver(ResolverEnvironment env, FilenameCache cache, IIndexSearch? index,
        IReadOnlyList<INameCatalog>? catalogs = null, RecentDirectories? recent = null)
    {
        _env = env;
        _cache = cache;
        _index = index;
        _catalogs = catalogs ?? [];
        _recent = recent;
    }

    /// <summary>
    /// What to search for a selected name, best first (macOS <c>searchTerms</c>, ec38f5c, b171a86):
    /// the whole name as it is; then, when two or more spaces or a tab split it into a folder
    /// column and a name ("苍龙  龙头特写.png"), that folder with the name and the name alone; then
    /// the name without its first word, and the last word for longer prose.
    /// </summary>
    public static IReadOnlyList<string> SearchTerms(string token)
    {
        if (token.IndexOfAny(['/', '\\']) >= 0 || Path.GetExtension(token).Length <= 1) return [token];
        var words = token.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        if (words.Length < 2) return [token];
        var trimmed = token.Trim();
        var terms = new List<string> { token };
        for (var gap = ColumnGap.Match(trimmed); gap.Success; gap = gap.NextMatch())
        {
            var folder = trimmed[..gap.Index];
            if (folder is "." or "..") continue;
            var name = trimmed[(gap.Index + gap.Length)..];
            terms.Add(folder + "\\" + name);
            terms.Add(name);
            break;
        }
        foreach (var shorter in new[] { trimmed[words[0].Length..].TrimStart(), words[^1] })
            if (!terms.Contains(shorter)) terms.Add(shorter);
        return terms;
    }

    private static readonly System.Text.RegularExpressions.Regex ColumnGap =
        new(@"\s{2,}|\t", System.Text.RegularExpressions.RegexOptions.CultureInvariant);

    /// <summary>
    /// Resolves a selected name through its <see cref="SearchTerms"/>: the first term with any
    /// match wins, and the term that matched is returned with its matches.
    /// What can be answered without walking is asked for every term first — the source folders,
    /// the name catalogs, the recently used folders — so "please open notes.md" is answered by
    /// its last word at once instead of after the whole phrase has been searched for in vain.
    /// Only when no term is known that way are the terms walked, all at the same time.
    /// A shorter term never hides a longer one that exists (macOS b171a86): when a catalog has
    /// answered for the longer terms, their absence is taken as settled; without a catalog they
    /// are walked for an exact name before the shorter term's file is shown.
    /// </summary>
    public async Task<(string Term, IReadOnlyList<FileMatch> Matches)> ResolveSelectionAsync(string token,
        CancellationToken cancellationToken = default, IReadOnlyList<string>? contextDirectories = null, string? preferredDirectory = null)
    {
        var terms = SearchTerms(token);
        // Only the name as selected may be remembered: the other terms are guesses.
        var requests = terms.Select((term, i) => Prepare(term, 24, contextDirectories, cacheable: i == 0)).ToList();
        var known = await Task.WhenAll(requests.Select((r, i) => KnownMatchesAsync(r, cancellationToken, i == 0 ? preferredDirectory : null)));
        for (var i = 0; i < terms.Count; i++)
        {
            if (known[i].Final is null && known[i].Recent.Count == 0) continue;
            if (i > 0 && !known.Take(i).All(k => k.CatalogAnswered))
            {
                var longer = requests.Take(i).Select(r => r is null
                    ? Task.FromResult<IReadOnlyList<FileMatch>>([])
                    : WalkAsync(r, [], null, cancellationToken, allowVariants: false)).ToList();
                for (var j = 0; j < i; j++)
                {
                    var exact = await longer[j];
                    if (exact.Count == 0) continue;
                    if (j > 0) Log.Info($"FileNameResolver: '{Log.Redact(token)}' matched by fallback term {j + 1} of {terms.Count}");
                    return (terms[j], exact);
                }
            }
            if (i > 0) Log.Info($"FileNameResolver: '{Log.Redact(token)}' matched by fallback term {i + 1} of {terms.Count}");
            return (terms[i], known[i].Final ?? await WalkAsync(requests[i]!, known[i].Recent, null, cancellationToken));
        }

        var walks = requests.Select(r => r is null
            ? Task.FromResult<IReadOnlyList<FileMatch>>([])
            : WalkAsync(r, [], null, cancellationToken)).ToList();
        for (var i = 0; i < terms.Count; i++)
        {
            var matches = await walks[i];
            if (matches.Count == 0 && i + 1 < terms.Count) continue;
            if (i > 0) Log.Info($"FileNameResolver: '{Log.Redact(token)}' matched by fallback term {i + 1} of {terms.Count}");
            return (terms[i], matches);
        }
        return (token, []);
    }

    /// <summary>
    /// Resolves one name or relative path. In order, stopping at the first step that finds it:
    /// the source app's folders (<paramref name="contextDirectories"/>), the cache, the name
    /// catalogs, the folders of recently opened files, a quick walk, then the search index and a
    /// deep walk in parallel. Once the exact name is found the rest get
    /// <see cref="ExactMatchGrace"/> to add other files with that name, instead of the full timeout.
    /// </summary>
    public async Task<IReadOnlyList<FileMatch>> ResolveAsync(string token, int limit = 24,
        TimeSpan? timeout = null, CancellationToken cancellationToken = default,
        IReadOnlyList<string>? contextDirectories = null)
    {
        if (Prepare(token, limit, contextDirectories) is not { } request) return [];
        var known = await KnownMatchesAsync(request, cancellationToken);
        return known.Final ?? await WalkAsync(request, known.Recent, timeout, cancellationToken);
    }

    /// <summary>One name or relative path, ready to be searched for.</summary>
    /// <param name="Token">The name as selected (for the log, redacted).</param>
    /// <param name="Normalized">Trimmed, with back slashes.</param>
    /// <param name="Suffix">"\folder\name" for a relative path: a match must end with it.</param>
    /// <param name="Cacheable">Has a folder part, so one location can be remembered for it.</param>
    /// <param name="SourceFolders">Where the selection came from: the name is tried there directly.</param>
    /// <param name="RankingFolders">The source folders that say something about which project is meant.</param>
    private sealed record Request(string Token, string Normalized, string Basename, string? Suffix, bool Cacheable,
        IReadOnlyList<string> SourceFolders, IReadOnlyList<string> RankingFolders, int Limit);

    private Request? Prepare(string token, int limit, IReadOnlyList<string>? contextDirectories, bool cacheable = true)
    {
        var normalized = NormalizeToken(token);
        if (normalized.Length == 0) return null;
        var basename = Path.GetFileName(normalized);
        if (basename.Length == 0) return null;

        var source = contextDirectories ?? [];
        // Among same-named files, those under the source app's folders come first. The user
        // profile and drive roots hold nearly everything, so they don't count for ranking.
        var ranking = source
            .Where(d => !string.IsNullOrEmpty(d) && Path.GetPathRoot(d) != d && !SamePath(d, _env.Home))
            .ToList();
        // A bare name ("README.md") can name a file in many projects: caching one of them would
        // keep showing that file after the user selects the same name elsewhere (macOS 9769fab).
        // Only tokens with a folder part are specific enough to cache.
        var hasFolder = normalized.Contains('\\');
        return new Request(token, normalized, basename, hasFolder ? "\\" + normalized : null, hasFolder && cacheable, source, ranking, limit);
    }

    /// <summary>
    /// What is known without walking. <c>Final</c> is the answer when the source folders, the
    /// cache or a catalog have the name; otherwise <c>Recent</c> holds the hits in recently used
    /// folders (possibly none), which the walk then completes.
    /// </summary>
    /// <remarks><c>CatalogAnswered</c>: a catalog was asked and could answer, so a miss means the name doesn't exist.</remarks>
    private async Task<(IReadOnlyList<FileMatch>? Final, IReadOnlyList<FileMatch> Recent, bool CatalogAnswered)> KnownMatchesAsync(
        Request? request, CancellationToken cancellationToken, string? preferredDirectory = null)
    {
        if (request is null) return ([], [], true);

        // The file in the folder the selection came from is the one meant (macOS ec38f5c).
        if (request.SourceFolders.Count > 0)
        {
            var nearby = await Task.Run(() => DirectMatches(request.SourceFolders, request.Normalized, request.Limit), cancellationToken);
            if (nearby.Count > 0)
            {
                Log.Info($"FileNameResolver: '{Log.Redact(request.Token)}' found in the source folder");
                return (Sort(nearby, request.Limit, request.RankingFolders), [], true);
            }
        }

        // Neither a cached relative path nor the previous output folder proves uniqueness.
        var hints = await Task.Run(() =>
        {
            var matches = new List<FileMatch>();
            if (preferredDirectory is not null)
            {
                var roots = new List<string> { preferredDirectory };
                if (Path.GetDirectoryName(preferredDirectory) is { } parent && parent != Path.GetPathRoot(parent))
                    roots.Add(parent);
                matches.AddRange(DirectMatches(roots, request.Normalized, request.Limit));
            }
            if (request.Cacheable && _cache.Lookup(request.Normalized) is { } cached &&
                cached.EndsWith(request.Suffix!, StringComparison.OrdinalIgnoreCase))
                matches.Add(new FileMatch(cached, null, IsUnder(cached, _env.Home)));
            return matches;
        }, cancellationToken);

        // Where the user has been working is the likeliest place: a handful of direct checks.
        IReadOnlyList<FileMatch> recent = _recent is null
            ? []
            : await Task.Run(() => DirectMatches(_recent.SearchFolders(_env.Home), request.Normalized, request.Limit), cancellationToken);

        recent = hints.Concat(recent).DistinctBy(m => m.Path, StringComparer.OrdinalIgnoreCase).ToList();

        // Every file with this name, from a catalog: nothing to walk and nothing left to wait for.
        // A very common name can have more files than the catalog returns, so the recent hits are added.
        var (known, answered) = await Task.Run(() => CatalogMatches(request.Basename, request.Suffix, request.Limit, request.RankingFolders, cancellationToken), cancellationToken);
        if (known.Count == 0) return (null, recent, answered);

        var sorted = Sort(recent.Concat(known).DistinctBy(m => m.Path, StringComparer.OrdinalIgnoreCase), request.Limit, request.RankingFolders);
        if (request.Cacheable) _cache.Store(request.Normalized, sorted[0].Path);
        Log.Info($"FileNameResolver: catalog hit for '{Log.Redact(request.Token)}' -> {sorted.Count}");
        return (sorted, [], true);
    }

    /// <summary>
    /// The search that walks folders: a quick walk of the likely ones, then the search index and
    /// a deep walk per drive in parallel. <paramref name="recent"/> — hits already found in
    /// recently used folders — start the grace period at once, and the walks only add other
    /// files with the same name.
    /// </summary>
    private async Task<IReadOnlyList<FileMatch>> WalkAsync(Request request, IReadOnlyList<FileMatch> recent,
        TimeSpan? timeout, CancellationToken cancellationToken, bool allowVariants = true)
    {
        var (token, normalized, suffix, limit) = (request.Token, request.Normalized, request.Suffix, request.Limit);
        // Variants only for bare names: a relative path pins the exact location.
        var query = new NameQuery(request.Basename, allowVariants: allowVariants && suffix is null);

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        var found = new WalkResult();
        foreach (var match in recent) found.Add(match, exact: true);

        if (found.ExactCount == 0)
        {
            var quick = await Task.Run(() => QuickMatches(normalized, query, suffix, limit, cancellationToken), cancellationToken);
            if (quick.ExactCount > 0)
            {
                var sortedQuick = Sort(quick.Snapshot().Exact, limit, request.RankingFolders);
                if (request.Cacheable) _cache.Store(normalized, sortedQuick[0].Path);
                Log.Info($"FileNameResolver: quick hit for '{Log.Redact(token)}' -> {sortedQuick.Count}");
                return sortedQuick;
            }
            found.Merge(quick);
        }

        var tasks = DeepRootGroups()
            .Select(group => Task.Run(() => found.Merge(DeepMatches(group, query, suffix, limit, cts.Token)), cts.Token))
            .ToList();
        if (_index is not null)
        {
            tasks.Add(Task.Run(() => found.Merge(IndexMatches(query, suffix, limit, cts.Token)), cts.Token));
        }

        var all = Task.WhenAll(tasks);
        // Searches abandoned at the timeout may still fault later; observe them so they don't surface as unobserved.
        _ = all.ContinueWith(t => _ = t.Exception, TaskContinuationOptions.OnlyOnFaulted);
        var deadline = Task.Delay(timeout ?? TimeSpan.FromSeconds(1.5), cancellationToken);
        var finished = await Task.WhenAny(all, deadline, found.FirstExact);
        var state = finished == all ? "completed" : finished == deadline ? "timeout" : "found";
        if (finished == found.FirstExact)
        {
            // The name exists: give the other searches a moment to add more files with it, no longer.
            finished = await Task.WhenAny(all, deadline, Task.Delay(ExactMatchGrace, cancellationToken));
        }
        cts.Cancel();
        if (finished == all && all.IsFaulted) Log.Warning($"FileNameResolver: search failed: {all.Exception?.GetBaseException().Message}");
        cancellationToken.ThrowIfCancellationRequested();

        var (exact, variants) = found.Snapshot();
        if (exact.Count > 0)
        {
            var sorted = Sort(exact, limit, request.RankingFolders);
            Log.Info($"FileNameResolver: '{Log.Redact(token)}' -> {sorted.Count} [{state}]");
            if (request.Cacheable) _cache.Store(normalized, sorted[0].Path);
            return sorted;
        }

        // Variants aren't cached: an exact file with this name, found later, must still win.
        var similar = Sort(variants, limit, request.RankingFolders);
        Log.Info($"FileNameResolver: '{Log.Redact(token)}' -> 0 exact, {similar.Count} variant(s) [{state}]");
        return similar;
    }

    /// <summary>The file at <paramref name="token"/> under each folder, where it exists.</summary>
    private List<FileMatch> DirectMatches(IReadOnlyList<string> folders, string token, int limit)
    {
        var matches = new List<FileMatch>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        if (token.Contains("..")) return matches;
        foreach (var folder in folders)
        {
            if (matches.Count >= limit) break;
            if (string.IsNullOrEmpty(folder)) continue;
            if (MakeMatch(Path.Combine(folder, token)) is { } match && seen.Add(match.Path)) matches.Add(match);
        }
        return matches;
    }

    /// <summary>
    /// Exact-name hits from the first catalog that can answer and knows the name. Files in folders
    /// the walk skips (node_modules, AppData, Program Files…) only count when nothing else matches.
    /// </summary>
    private (List<FileMatch> Matches, bool Answered) CatalogMatches(string basename, string? suffix, int limit, IReadOnlyList<string> context, CancellationToken ct)
    {
        var answered = false;
        foreach (var catalog in _catalogs)
        {
            if (ct.IsCancellationRequested) break;
            // Ask for more than needed: skipped folders and stale entries are filtered out below.
            var paths = catalog.Find(basename, limit * 8, ct);
            answered |= paths is not null;
            if (paths is null || paths.Count == 0) continue;

            var searchable = new List<FileMatch>();
            var elsewhere = new List<FileMatch>();
            foreach (var path in paths)
            {
                if (!string.Equals(Path.GetFileName(path), basename, StringComparison.OrdinalIgnoreCase)) continue;
                if (MakeMatch(path) is not { } match || !MatchesSuffix(match.Path, suffix)) continue;
                // A file under the source app's folders is in scope wherever those are.
                var inScope = IsInSearchScope(match.Path) || context.Any(folder => IsUnder(match.Path, TrimDir(folder)));
                (inScope ? searchable : elsewhere).Add(match);
            }
            if (searchable.Count > 0) return (searchable, true);
            if (elsewhere.Count > 0) return (elsewhere, true);
        }
        return ([], answered);
    }

    /// <summary>Under a search root, with no folder on the way that the walk would skip.</summary>
    private bool IsInSearchScope(string path)
    {
        foreach (var root in Unique([_env.Home, .. _env.ExtraDeepRoots]))
        {
            if (IsUnder(path, root)) return FileNameIndex.IsSearchablePath(TrimDir(root), path);
        }
        return false;
    }

    /// <summary>
    /// Index hits for a name fragment, used to supplement ambiguous copied-file matches: the
    /// full name or stem first, then names containing it. Files under the user's home only;
    /// nothing is cached (macOS <c>indexedCandidates</c>).
    /// </summary>
    public IReadOnlyList<string> IndexedCandidates(string fragment, CancellationToken cancellationToken = default)
    {
        if (_index is null || string.IsNullOrWhiteSpace(fragment)) return [];
        using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        cts.CancelAfter(TimeSpan.FromSeconds(1));
        var paths = _index.FindByFileNameOrStem(fragment, 24, cts.Token)
            .Concat(cts.IsCancellationRequested ? [] : _index.FindByFileNameContaining(fragment, 24, cts.Token));
        return paths
            .Where(p => IsUnder(p, _env.Home) && File.Exists(p))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }

    /// <summary>Trims quotes/whitespace/trailing punctuation, unifies separators, drops leading ".\".</summary>
    internal static string NormalizeToken(string token)
    {
        // Repeat until stable: "\"shot.png\"," needs comma, then quote, removed in turn.
        var t = token;
        string previous;
        do
        {
            previous = t;
            t = t.Trim().Trim('"', '\'', '`', '“', '”', '‘', '’')
                 .TrimEnd(',', '.', ';', ':', '!', '?', ')', ']', '}', '，', '。', '；', '：');
        } while (t != previous);
        t = t.Replace('/', '\\');
        while (t.StartsWith(@".\") || t.StartsWith(@"..\")) t = t[(t.IndexOf('\\') + 1)..];
        return t.Trim('\\');
    }

    // ---- quick / deep walks -------------------------------------------------------------

    private WalkResult QuickMatches(string token, NameQuery query, string? suffix, int limit, CancellationToken ct)
    {
        var result = new WalkResult();
        foreach (var candidate in DirectCandidates(token))
        {
            if (result.ExactCount >= limit) break;
            if (MakeMatch(candidate) is { } m && MatchesSuffix(m.Path, suffix)) result.Add(m, exact: true);
        }
        if (result.ExactCount > 0) return result;

        Walk(QuickRoots().ToList(), query, suffix, QuickMaxDepth, limit, QuickBudget, QuickMaxDirectories, result, ct);
        return result;
    }

    private static WalkResult DeepMatches(IReadOnlyList<string> roots, NameQuery query, string? suffix, int limit, CancellationToken ct)
    {
        var result = new WalkResult();
        Walk(roots, query, suffix, DeepMaxDepth, limit, DeepBudget, DeepMaxDirectories, result, ct);
        return result;
    }

    private WalkResult IndexMatches(NameQuery query, string? suffix, int limit, CancellationToken ct)
    {
        var result = new WalkResult();
        foreach (var path in _index!.FindByFileName(query.Name, limit, ct))
            if (MakeMatch(path) is { } m && MatchesSuffix(m.Path, suffix))
                result.Add(m, exact: true);

        if (result.ExactCount == 0 && query.AllowVariants && !ct.IsCancellationRequested)
        {
            foreach (var path in _index.FindByFileNamePrefix(query.Stem, query.Extension, limit, ct))
                if (query.Classify(Path.GetFileName(path)) == NameMatch.Variant && MakeMatch(path) is { } m)
                    result.Add(m, exact: false);
        }
        return result;
    }

    /// <summary>
    /// Breadth-first, newest directories first, bounded by depth, count and time. The roots take
    /// turns one directory at a time, so every root is searched near the surface before any root
    /// is searched deep. A directory reachable from several roots is visited once.
    /// </summary>
    private static void Walk(IReadOnlyList<string> roots, NameQuery query, string? suffix, int maxDepth, int limit,
        TimeSpan budget, int maxDirectories, WalkResult result, CancellationToken ct)
    {
        var queues = new List<Queue<(string Dir, int Depth)>>();
        foreach (var root in roots)
        {
            var q = new Queue<(string Dir, int Depth)>();
            q.Enqueue((root, 0));
            queues.Add(q);
        }

        var visitedDirs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var clock = Stopwatch.StartNew();
        var visited = 0;
        var turn = 0;
        while (queues.Count > 0 && result.ExactCount < limit && visited < maxDirectories
               && clock.Elapsed < budget && !ct.IsCancellationRequested)
        {
            turn %= queues.Count;
            var queue = queues[turn];
            if (queue.Count == 0)
            {
                queues.RemoveAt(turn);
                continue;
            }
            turn++;

            var (dir, depth) = queue.Dequeue();
            if (!visitedDirs.Add(TrimDir(dir))) continue;
            visited++;
            var childDirs = new List<(string Path, DateTime Modified)>();
            try
            {
                foreach (var entry in new DirectoryInfo(dir).EnumerateFileSystemInfos("*", Enumeration))
                {
                    if (entry is DirectoryInfo sub)
                    {
                        if (depth < maxDepth && !SkippedDirectoryNames.Contains(sub.Name) && !visitedDirs.Contains(sub.FullName))
                            childDirs.Add((sub.FullName, sub.LastWriteTimeUtc));
                        continue;
                    }
                    var kind = query.Classify(entry.Name);
                    if (kind == NameMatch.None || !MatchesSuffix(entry.FullName, suffix) || IsBlocked(entry.FullName)) continue;
                    result.Add(new FileMatch(entry.FullName, entry.LastWriteTimeUtc, false), kind == NameMatch.Exact);
                    if (result.ExactCount >= limit) break;
                }
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or System.Security.SecurityException)
            {
                continue;
            }
            foreach (var child in childDirs.OrderByDescending(c => c.Modified)) queue.Enqueue((child.Path, depth + 1));
        }
    }

    private static string TrimDir(string dir) => dir.Length > 3 ? dir.TrimEnd('\\') : dir;

    // ---- roots ----------------------------------------------------------------------------

    private IEnumerable<string> CommonRoots() =>
        Unique([_env.Home, _env.Desktop, _env.Documents, _env.Downloads]).Where(Directory.Exists);

    private IEnumerable<string> PreferredRoots() => Unique([_env.Desktop, _env.Downloads, _env.Documents]);

    private IEnumerable<string> QuickRoots()
    {
        var roots = new List<string>();
        roots.AddRange(CommonRoots().Where(r => !SamePath(r, _env.Home)));
        foreach (var root in PreferredRoots().Where(Directory.Exists))
            roots.AddRange(ShallowDirectories(root, maxDepth: 1, limit: 200));
        roots.Add(_env.Home);
        return Unique(roots);
    }

    /// <summary>Deep roots grouped by drive: one walker per drive, run in parallel.</summary>
    private List<List<string>> DeepRootGroups() =>
        DeepRoots()
            .GroupBy(r => Path.GetPathRoot(r) ?? r, StringComparer.OrdinalIgnoreCase)
            .Select(g => g.ToList())
            .ToList();

    private IEnumerable<string> DeepRoots()
    {
        var roots = new List<string>();
        foreach (var name in ProjectDirectoryNames)
        {
            var dir = Path.Combine(_env.Home, name);
            if (Directory.Exists(dir)) roots.Add(dir);
        }
        roots.AddRange(CommonRoots());
        roots.AddRange(_env.ExtraDeepRoots.Where(Directory.Exists));
        return Unique(roots);
    }

    /// <summary>For a relative token, try it under the common roots and their recent subfolders.</summary>
    private IEnumerable<string> DirectCandidates(string token)
    {
        if (!token.Contains('\\')) yield break;
        var roots = CommonRoots().ToList();
        foreach (var root in PreferredRoots().Where(Directory.Exists))
            roots.AddRange(ShallowDirectories(root, maxDepth: 2, limit: 500));
        foreach (var root in Unique(roots))
            yield return Path.Combine(root, token);
    }

    private static List<string> ShallowDirectories(string root, int maxDepth, int limit)
    {
        var result = new List<string>();
        var queue = new Queue<(string Dir, int Depth)>();
        queue.Enqueue((root, 0));
        var clock = Stopwatch.StartNew();
        while (queue.Count > 0 && result.Count < limit && clock.Elapsed < QuickBudget)
        {
            var (dir, depth) = queue.Dequeue();
            if (depth >= maxDepth) continue;
            List<DirectoryInfo> children;
            try
            {
                children = new DirectoryInfo(dir).EnumerateDirectories("*", Enumeration)
                    .Where(d => !SkippedDirectoryNames.Contains(d.Name))
                    .OrderByDescending(d => d.LastWriteTimeUtc)
                    .ToList();
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                continue;
            }
            foreach (var child in children)
            {
                result.Add(child.FullName);
                if (depth + 1 < maxDepth) queue.Enqueue((child.FullName, depth + 1));
                if (result.Count >= limit) break;
            }
        }
        return result;
    }

    // ---- matching / ranking -----------------------------------------------------------------

    private FileMatch? MakeMatch(string path)
    {
        try
        {
            var full = Path.GetFullPath(path);
            if (IsBlocked(full)) return null;
            var info = new FileInfo(full);
            if (!info.Exists) return null;
            // The name as it is on disk: a selection or a catalog may spell it in another case.
            var actual = info.Directory?.EnumerateFiles(info.Name).FirstOrDefault() ?? info;
            return new FileMatch(actual.FullName, actual.LastWriteTimeUtc, IsUnder(actual.FullName, _env.Home));
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            return null;
        }
    }

    private List<FileMatch> Sort(IEnumerable<FileMatch> matches, int limit, IReadOnlyList<string>? context = null)
    {
        var preferred = PreferredRoots().ToList();
        int ContextRank(string path)
        {
            for (var i = 0; i < (context?.Count ?? 0); i++)
                if (IsUnder(path, context![i].TrimEnd('\\'))) return i;
            return int.MaxValue;
        }
        return matches
            .Select(m => m with { IsInUserHome = IsUnder(m.Path, _env.Home) })
            // Same-named files: under the source app's folders first, then in the project being worked on.
            .OrderBy(m => ContextRank(m.Path))
            .ThenBy(m => _recent?.Rank(m.Path) ?? int.MaxValue)
            .ThenByDescending(m => preferred.Any(p => IsUnder(m.Path, p)))
            .ThenByDescending(m => m.IsInUserHome)
            .ThenByDescending(m => m.LastModified.HasValue)
            .ThenByDescending(m => m.LastModified ?? DateTime.MinValue)
            .ThenBy(m => m.Path.Length)
            .Take(limit)
            .ToList();
    }

    private static bool MatchesSuffix(string path, string? suffix) =>
        suffix is null || path.EndsWith(suffix, StringComparison.OrdinalIgnoreCase);

    internal static bool IsBlocked(string path) =>
        BlocklistSubstrings.Any(b => path.Contains(b, StringComparison.OrdinalIgnoreCase));

    public static bool IsUnder(string path, string root)
    {
        if (string.IsNullOrEmpty(root)) return false;
        var r = root.TrimEnd('\\');
        return path.Equals(r, StringComparison.OrdinalIgnoreCase)
               || path.StartsWith(r + "\\", StringComparison.OrdinalIgnoreCase);
    }

    private static bool SamePath(string a, string b) =>
        string.Equals(a.TrimEnd('\\'), b.TrimEnd('\\'), StringComparison.OrdinalIgnoreCase);

    private static IEnumerable<string> Unique(IEnumerable<string> paths) =>
        paths.Where(p => !string.IsNullOrEmpty(p)).Distinct(StringComparer.OrdinalIgnoreCase);

    // ---- name matching / result collection ----------------------------------------------------

    private enum NameMatch { None, Exact, Variant }

    /// <summary>
    /// The searched filename split into stem and extension. A variant has the same extension and
    /// a stem that extends the searched one (or is extended by it) after a separator:
    /// "clip.mp4" ↔ "clip (1).mp4", "clip - 副本.mp4", "clip（复制的 v3）.mp4", "clip_v3.mp4".
    /// </summary>
    private sealed class NameQuery
    {
        public NameQuery(string name, bool allowVariants)
        {
            Name = name;
            Extension = Path.GetExtension(name);
            Stem = Extension.Length > 0 ? name[..^Extension.Length] : name;
            AllowVariants = allowVariants && Extension.Length > 1 && Stem.Trim().Length >= 2;
        }

        public string Name { get; }
        public string Stem { get; }
        public string Extension { get; }
        public bool AllowVariants { get; }

        public NameMatch Classify(string candidate)
        {
            if (string.Equals(candidate, Name, StringComparison.OrdinalIgnoreCase)) return NameMatch.Exact;
            if (!AllowVariants || !candidate.EndsWith(Extension, StringComparison.OrdinalIgnoreCase)) return NameMatch.None;
            var stem = candidate[..^Extension.Length];
            return IsVariantOf(stem, Stem) || IsVariantOf(Stem, stem) ? NameMatch.Variant : NameMatch.None;
        }

        /// <summary>True when <paramref name="longer"/> is <paramref name="shorter"/> plus a short separated suffix.</summary>
        private static bool IsVariantOf(string longer, string shorter) =>
            shorter.Trim().Length >= 2
            && longer.Length > shorter.Length
            && longer.Length - shorter.Length <= MaxVariantSuffixLength
            && longer.StartsWith(shorter, StringComparison.OrdinalIgnoreCase)
            && VariantSeparators.Contains(longer[shorter.Length]);
    }

    /// <summary>Thread-safe exact / variant match sets, de-duplicated by path.</summary>
    private sealed class WalkResult
    {
        private const int MaxVariants = 64;
        private readonly object _lock = new();
        private readonly Dictionary<string, FileMatch> _exact = new(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<string, FileMatch> _variants = new(StringComparer.OrdinalIgnoreCase);
        private readonly TaskCompletionSource _firstExact = new(TaskCreationOptions.RunContinuationsAsynchronously);

        /// <summary>Completes when the first exact match is added.</summary>
        public Task FirstExact => _firstExact.Task;

        public int ExactCount
        {
            get { lock (_lock) return _exact.Count; }
        }

        public void Add(FileMatch match, bool exact)
        {
            lock (_lock)
            {
                if (exact)
                {
                    _variants.Remove(match.Path);
                    _exact.TryAdd(match.Path, match);
                    _firstExact.TrySetResult();
                }
                else if (_variants.Count < MaxVariants && !_exact.ContainsKey(match.Path))
                {
                    _variants.TryAdd(match.Path, match);
                }
            }
        }

        public void Merge(WalkResult other)
        {
            var (exact, variants) = other.Snapshot();
            foreach (var m in exact) Add(m, exact: true);
            foreach (var m in variants) Add(m, exact: false);
        }

        public (List<FileMatch> Exact, List<FileMatch> Variants) Snapshot()
        {
            lock (_lock) return (_exact.Values.ToList(), _variants.Values.ToList());
        }
    }
}
