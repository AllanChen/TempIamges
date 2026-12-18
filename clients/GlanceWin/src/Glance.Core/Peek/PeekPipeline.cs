using Glance.Core.Detection;
using Glance.Core.Logging;
using Glance.Core.Search;

namespace Glance.Core.Peek;

/// <summary>Detection result: concrete hits plus unique tokens that still need searching.</summary>
public sealed record PeekDetection(IReadOnlyList<DetectedPath> Resolved, IReadOnlyList<string> UnresolvedTokens,
    IReadOnlyDictionary<string, string>? Hints = null)
{
    public bool IsEmpty => Resolved.Count == 0 && UnresolvedTokens.Count == 0;
    public bool NeedsSearch => UnresolvedTokens.Count > 0;

    /// <summary>Location hint for a resolved hit that came from a name search (copied files).</summary>
    public string? HintFor(DetectedPath path) => Hints is not null && Hints.TryGetValue(path.Value, out var hint) ? hint : null;
}

/// <summary>One item to show, with a location hint for search hits.</summary>
public sealed record PeekItem(DetectedPath Path, string? Hint);

/// <summary>
/// Platform-neutral part of the macOS <c>AppDelegate</c> preview flow:
/// selection text → detection → search for unresolved tokens → merged, ordered items.
/// </summary>
public sealed class PeekPipeline
{
    internal static bool IsWithin(string path, string folder) =>
        path.StartsWith(Path.TrimEndingDirectorySeparator(folder) + Path.DirectorySeparatorChar,
            StringComparison.OrdinalIgnoreCase);

    public const int MaxItems = 24;

    private readonly PathDetector _detector;
    private readonly FileNameResolver _resolver;
    private readonly string _home;
    private readonly Func<IReadOnlyList<string>>? _copiedFiles;

    /// <param name="copiedFiles">Files recently copied in Explorer (empty when disabled); called off the UI thread.</param>
    public PeekPipeline(PathDetector detector, FileNameResolver resolver, string home,
        Func<IReadOnlyList<string>>? copiedFiles = null)
    {
        _detector = detector;
        _resolver = resolver;
        _home = home;
        _copiedFiles = copiedFiles;
    }

    /// <summary>Runs off the UI thread (file checks, sibling listing, index query).</summary>
    /// <param name="contextDirectories">Folders the selection came from (the terminal's current folder), likeliest first.</param>
    public PeekDetection Detect(string text, IReadOnlyList<string>? contextDirectories = null)
    {
        var context = contextDirectories ?? [];
        var hits = _detector.DetectAll(text, context);
        Dictionary<string, string>? hints = null;

        // A name with no concrete hit may be a file the user just copied in Explorer (macOS d9cb5b4).
        if (!hits.Any(h => h.IsResolved) && _copiedFiles is not null && CopiedFilenameSearch.Query(text) is { } query)
        {
            var copied = _copiedFiles();
            var matched = CopiedFilenameSearch.Candidates(query, copied, context, AcceptsFile);
            if (matched.Count > 0)
            {
                if (!CopiedFilenameSearch.IsClear(matched, query))
                {
                    var indexed = _resolver.IndexedCandidates(query).Where(AcceptsFile);
                    matched = CopiedFilenameSearch.Ranked(matched.Concat(indexed), query);
                }
                hits = matched.Select(_detector.LocalKind).ToList();
                hints = matched.Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToDictionary(p => p, p => DisambiguationHint(p, _home), StringComparer.OrdinalIgnoreCase);
                Log.Info($"PeekPipeline: {matched.Count} match(es) from recently copied files");
            }
            else if (copied.Count > 0 && hits.Count == 0 && !query.Contains(' '))
            {
                // The token detector skips short names such as "终稿"; search for it like a bare name.
                hits = [new DetectedPath(DetectedKind.UnresolvedFilename, query)];
            }
        }

        var resolved = hits.Where(h => h.IsResolved).ToList();
        if (resolved.Count > 1)
        {
            hints ??= new(StringComparer.OrdinalIgnoreCase);
            foreach (var hit in resolved.Where(h => Path.IsPathFullyQualified(h.Value)))
                hints[hit.Value] = DisambiguationHint(hit.Value, _home);
        }
        var tokens = hits.Where(h => h.IsUnresolved).Select(h => h.Value).Distinct(StringComparer.Ordinal).ToList();
        Log.Info($"PeekPipeline: {resolved.Count} resolved + {tokens.Count} unresolved");
        return new PeekDetection(resolved, tokens, hints);
    }

    private static bool AcceptsFile(string path) => FileKinds.AllLocal.Contains(FileKinds.ExtensionOf(path));

    /// <summary>
    /// Searches every token in parallel and merges results round-robin (one match per token
    /// per pass) after the already-resolved hits, capped at <see cref="MaxItems"/>.
    /// Names that are found sooner are reported through <paramref name="onProgress"/> while the
    /// others are still being searched: the list only ever grows at its end, so what is already
    /// on screen never moves. Each name first gets an equal share of the cap; what is left is
    /// filled once every search has finished.
    /// </summary>
    /// <param name="onProgress">Called (on any thread) with the items so far, before the last search finishes.</param>
    public async Task<IReadOnlyList<PeekItem>> ResolveAsync(PeekDetection detection, CancellationToken cancellationToken,
        IReadOnlyList<string>? contextDirectories = null, Action<IReadOnlyList<PeekItem>>? onProgress = null, string? project = null, string? preferredDirectory = null)
    {
        var items = detection.Resolved.Select(p => new PeekItem(p, detection.HintFor(p))).ToList();
        if (!detection.NeedsSearch) return items;

        var tokens = detection.UnresolvedTokens;
        var searches = tokens
            .Select(t => _resolver.ResolveSelectionAsync(t, cancellationToken, contextDirectories, preferredDirectory))
            .ToList();
        var results = new IReadOnlyList<FileMatch>?[tokens.Count];
        var cursors = new int[tokens.Count];
        var seen = new HashSet<string>(items.Select(i => i.Path.Key), StringComparer.Ordinal);
        var budget = Math.Max(0, MaxItems - items.Count);
        var share = Math.Max(1, (int)Math.Ceiling(budget / (double)tokens.Count));

        // One match per name per pass, from the names in `which`, each up to `cap` matches in total.
        void Take(IReadOnlyList<int> which, int cap)
        {
            var advanced = true;
            while (budget > 0 && advanced)
            {
                advanced = false;
                foreach (var i in which)
                {
                    if (budget == 0) break;
                    if (results[i] is not { } matches || cursors[i] >= matches.Count || cursors[i] >= cap) continue;
                    var match = matches[cursors[i]++];
                    advanced = true;
                    var path = _detector.LocalKind(match.Path);
                    if (!seen.Add(path.Key)) continue;
                    items.Add(new PeekItem(path, DisambiguationHint(match.Path, _home)));
                    budget--;
                }
            }
        }

        var pending = Enumerable.Range(0, tokens.Count).ToList();
        while (pending.Count > 0)
        {
            await Task.WhenAny(pending.Select(i => searches[i]));
            cancellationToken.ThrowIfCancellationRequested();
            var finished = pending.Where(i => searches[i].IsCompleted).ToList();
            foreach (var i in finished)
            {
                var matches = (await searches[i]).Matches;
                results[i] = matches.OrderByDescending(m => !string.IsNullOrEmpty(project) &&
                    m.Path.StartsWith(Path.TrimEndingDirectorySeparator(project) + Path.DirectorySeparatorChar,
                        StringComparison.OrdinalIgnoreCase))
                    .ThenByDescending(m => contextDirectories?.Any(d => IsWithin(m.Path, d)) == true)
                    .ThenByDescending(m => preferredDirectory != null && IsWithin(m.Path, preferredDirectory))
                    .ToArray(); // Preserve resolver recency and modification-time ordering within each group.
            }
            pending.RemoveAll(finished.Contains);

            var before = items.Count;
            Take(finished, share);
            if (pending.Count > 0 && items.Count > before) onProgress?.Invoke(items.ToList());
        }

        Take(Enumerable.Range(0, tokens.Count).ToList(), int.MaxValue);
        return items;
    }

    /// <summary>
    /// Short "where is it" hint: <c>C:\Users\me\Desktop\work\img.png</c> → <c>~\Desktop\work</c>;
    /// long paths keep the last two folders (<c>…\Project\assets</c>).
    /// </summary>
    public static string DisambiguationHint(string filePath, string home)
    {
        var parent = Path.GetDirectoryName(filePath) ?? filePath;
        var h = home.TrimEnd('\\');
        var display = parent.Equals(h, StringComparison.OrdinalIgnoreCase) ? "~"
            : parent.StartsWith(h + "\\", StringComparison.OrdinalIgnoreCase) ? "~" + parent[h.Length..]
            : parent;
        if (display.Length <= 24) return display;
        var parts = display.Split('\\', StringSplitOptions.RemoveEmptyEntries);
        return parts.Length >= 3 ? "…\\" + string.Join('\\', parts[^2..]) : display;
    }

    /// <summary>Selection normalization used to decide whether a repeat hotkey press means "close".</summary>
    public static string NormalizeSelection(string text) =>
        string.Join(' ', text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
}
