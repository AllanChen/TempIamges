using System.Text.RegularExpressions;

namespace Glance.Core.Search;

/// <summary>
/// Finds the folder a terminal was showing when a name was selected in it, from the terminal's
/// own text: the shell prompt or the header of a directory listing above the selection.
/// This is how Windows learns the "current folder" for PowerShell, whose process doesn't change
/// its working directory on <c>cd</c> (the role of the macOS shell-directory lookup).
/// </summary>
public static class TerminalText
{
    private const int MaxLines = 600;
    private const int MaxDirectories = 4;
    private static readonly TimeSpan Timeout = TimeSpan.FromMilliseconds(100);

    private static readonly Regex[] Patterns =
    [
        // PowerShell and cmd prompts: "PS D:\work\app> dir", "D:\work\app>dir".
        Make(@"^(?:PS )?(?<path>[A-Za-z]:\\[^<>|""*?\r\n]*?)>"),
        Make(@"^PS (?<path>\\\\[^<>|""*?\r\n]+?)>"),
        // PowerShell "dir": "    Directory: D:\work\app" / "    目录: D:\work\app".
        Make(@"^\s*(?:Directory|目录)\s*[:：]\s*(?<path>(?:[A-Za-z]:\\|\\\\).*?)\s*$"),
        // cmd "dir": " Directory of D:\work\app" / " D:\work\app 的目录".
        Make(@"^\s*Directory of (?<path>(?:[A-Za-z]:\\|\\\\).*?)\s*$"),
        Make(@"^\s*(?<path>(?:[A-Za-z]:\\|\\\\).*?) 的目录\s*$"),
        // Git Bash: "me@pc MINGW64 /d/work/app (main)".
        Make(@"\b(?:MINGW|MSYS|UCRT|CLANG)\w*\s+(?<posix>[/~]\S*)(?:\s+\(.*\))?\s*$"),
    ];

    private static Regex Make(string pattern) => new(pattern, RegexOptions.CultureInvariant, Timeout);

    /// <summary>
    /// Folders named above <paramref name="selection"/> in <paramref name="text"/>, nearest first
    /// (the whole text when the selection isn't found in it). Paths are returned as written —
    /// the caller checks that they exist.
    /// </summary>
    /// <param name="home">The user profile, for a Git Bash "~".</param>
    public static IReadOnlyList<string> Directories(string text, string? selection, string? home = null)
    {
        if (string.IsNullOrEmpty(text)) return [];
        var end = text.Length;
        var probe = selection?.Split(['\r', '\n'], StringSplitOptions.RemoveEmptyEntries)
            .Select(l => l.Trim()).FirstOrDefault(l => l.Length > 0);
        if (!string.IsNullOrEmpty(probe))
        {
            var at = text.LastIndexOf(probe, StringComparison.Ordinal);
            // Through the end of the selection's first line: a name selected on the prompt line itself counts.
            if (at >= 0)
            {
                var lineEnd = text.IndexOfAny(['\r', '\n'], at);
                end = lineEnd < 0 ? text.Length : lineEnd;
            }
        }

        var found = new List<string>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var lines = 0;
        try
        {
            while (end > 0 && lines++ < MaxLines && found.Count < MaxDirectories)
            {
                var start = text.LastIndexOfAny(['\r', '\n'], end - 1) + 1;
                var line = text[start..end];
                end = Math.Max(0, start - 1);
                if (line.Length is < 3 or > 520) continue;
                foreach (var pattern in Patterns)
                {
                    var match = pattern.Match(line);
                    if (!match.Success) continue;
                    var path = match.Groups["path"].Success
                        ? match.Groups["path"].Value.Trim()
                        : FromPosix(match.Groups["posix"].Value, home);
                    if (!string.IsNullOrEmpty(path) && seen.Add(path.TrimEnd('\\'))) found.Add(path);
                    break;
                }
            }
        }
        catch (RegexMatchTimeoutException)
        {
            // Pathological line: keep what was found so far.
        }
        return found;
    }

    /// <summary>"/d/work/app" → "D:\work\app"; "~/x" → under <paramref name="home"/>.</summary>
    private static string? FromPosix(string path, string? home)
    {
        if (path.StartsWith('~'))
            return home is null ? null : Path.Combine(home, path[1..].TrimStart('/').Replace('/', '\\'));
        if (path.Length >= 2 && path[0] == '/' && char.IsAsciiLetter(path[1]) && (path.Length == 2 || path[2] == '/'))
            return char.ToUpperInvariant(path[1]) + ":\\" + path[2..].TrimStart('/').Replace('/', '\\');
        return null;
    }
}
