using System.Diagnostics;
using System.Globalization;

namespace Glance.Core.Search;

/// <summary>
/// Resolves a selected file name against files the user recently copied in Explorer and their
/// sibling files (port of the macOS <c>CopiedFilenameSearch</c>, 9769fab / d9cb5b4). A name
/// copied a moment ago is far more likely to mean that file than a namesake found on disk.
/// </summary>
public static class CopiedFilenameSearch
{
    /// <summary>Most candidates shown for one name (macOS <c>PathCompleter.limit</c>).</summary>
    public const int Limit = 12;

    private const int MaxSiblingFolders = 8;
    private const int MaxEntriesPerFolder = 1500;
    private static readonly TimeSpan SiblingBudget = TimeSpan.FromMilliseconds(100);
    private static readonly CompareInfo Compare = CultureInfo.InvariantCulture.CompareInfo;
    private const CompareOptions NameOptions = CompareOptions.IgnoreCase | CompareOptions.IgnoreNonSpace;

    /// <summary>The selection as a file name query, or <c>null</c> when it can't be one.</summary>
    public static string? Query(string selection)
    {
        var name = selection.Trim();
        if (name.Length is < 2 or > 255) return null;
        if (name.IndexOfAny(['/', '\\']) >= 0 || name.Any(char.IsControl)) return null;
        return name.Any(char.IsLetterOrDigit) ? name : null;
    }

    /// <summary>Full name 4, stem 3, prefix 2, interior substring 1, otherwise 0.</summary>
    private static int Quality(string path, string query)
    {
        var name = Path.GetFileName(path);
        if (Compare.Compare(name, query, NameOptions) == 0) return 4;
        if (Compare.Compare(Path.GetFileNameWithoutExtension(name), query, NameOptions) == 0) return 3;
        var index = Compare.IndexOf(name, query, NameOptions);
        return index < 0 ? 0 : index == 0 ? 2 : 1;
    }

    /// <summary>Best tier only for full-name / stem matches; prefix and substring matches share one list. Input order breaks ties.</summary>
    public static IReadOnlyList<string> Ranked(IEnumerable<string> paths, string query)
    {
        var tiers = Enumerable.Range(0, 5).Select(_ => new List<string>()).ToArray();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var path in paths)
        {
            var score = Quality(path, query);
            if (score == 0) continue;
            var full = Path.GetFullPath(path);
            if (seen.Add(full)) tiers[score].Add(full);
        }
        if (tiers[4].Count > 0) return tiers[4].Take(Limit).ToList();
        if (tiers[3].Count > 0) return tiers[3].Take(Limit).ToList();
        return tiers[2].Concat(tiers[1]).Take(Limit).ToList();
    }

    /// <summary>One candidate that matches the whole name or stem: no need to consult the index.</summary>
    public static bool IsClear(IReadOnlyList<string> candidates, string query) =>
        candidates.Count == 1 && Quality(candidates[0], query) >= 3;

    /// <summary>
    /// Candidates for <paramref name="query"/>: a full name in a context folder wins outright;
    /// then copied files; then the copied files' siblings (top level only, bounded in time).
    /// </summary>
    public static IReadOnlyList<string> Candidates(string query, IReadOnlyList<string> copied,
        IReadOnlyList<string> contextDirectories, Func<string, bool> accepts)
    {
        if (copied.Count == 0) return [];

        bool Usable(string path)
        {
            try
            {
                return accepts(path) && File.Exists(path)
                    && (File.GetAttributes(path) & FileAttributes.Directory) == 0;
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
            {
                return false;
            }
        }

        foreach (var directory in contextDirectories)
        {
            var exact = Path.Combine(directory, query);
            if (Usable(exact)) return [Path.GetFullPath(exact)];
        }

        var direct = copied.Where(p => Quality(p, query) > 0 && Usable(p)).ToList();
        var rankedDirect = Ranked(direct, query);
        if (IsClear(rankedDirect, query)
            && (Quality(rankedDirect[0], query) == 4 || Path.GetExtension(query).Length == 0))
            return rankedDirect;

        var visited = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var nearby = new List<string>();
        var clock = Stopwatch.StartNew();
        foreach (var file in copied)
        {
            var directory = Path.GetDirectoryName(file);
            if (directory is null || !visited.Add(directory)) continue;
            if (visited.Count > MaxSiblingFolders || clock.Elapsed > SiblingBudget) break;
            var siblings = new List<string>();
            try
            {
                var options = new EnumerationOptions
                {
                    RecurseSubdirectories = false,
                    AttributesToSkip = FileAttributes.Hidden | FileAttributes.System,
                    IgnoreInaccessible = true,
                };
                var offset = 0;
                foreach (var entry in Directory.EnumerateFiles(directory, "*", options))
                {
                    if (offset++ >= MaxEntriesPerFolder || clock.Elapsed > SiblingBudget) break;
                    if (Quality(entry, query) > 0 && Usable(entry)) siblings.Add(entry);
                }
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException)
            {
                continue;
            }
            nearby.AddRange(siblings.OrderBy(Path.GetFileName, StringComparer.Ordinal));
        }
        return Ranked(direct.Concat(nearby), query);
    }
}
