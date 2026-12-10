using Glance.Core.Logging;

namespace Glance.Core.Content;

/// <summary>
/// The beginning of a text file for Peek: when several files are found, text and Markdown show
/// their content next to the list instead of a file icon (macOS shows the document there too).
/// Plain text only — rendering and editing stay in the content viewer, which a click opens.
/// </summary>
public static class TextPreview
{
    public const int MaxBytes = 64 * 1024;
    public const int MaxLines = 400;
    public const int MaxLineLength = 400;

    /// <summary>
    /// The first lines of <paramref name="path"/>, decoded like the viewer does (BOM, UTF-8, then
    /// the ANSI code page); ends with a line holding "…" when the file goes on. Null for an
    /// empty, unreadable or binary file.
    /// </summary>
    public static string? Read(string path)
    {
        try
        {
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete);
            var buffer = new byte[(int)Math.Min(MaxBytes, stream.Length)];
            var read = stream.ReadAtLeast(buffer, buffer.Length, throwOnEndOfStream: false);
            if (read == 0) return null;
            var truncated = stream.Length > read;
            if (truncated) read = WholeUtf8Length(buffer, read);

            var text = TextFileCodec.Decode(buffer[..read]).Text;
            if (text.Contains('\0')) return null;

            var lines = text.Split('\n').ToList();
            // The last line of a cut-off buffer is incomplete.
            if (truncated && lines.Count > 1) lines.RemoveAt(lines.Count - 1);
            var more = truncated || lines.Count > MaxLines;
            var shown = lines.Take(MaxLines)
                .Select(l => l.TrimEnd('\r'))
                .Select(l => l.Length > MaxLineLength ? l[..MaxLineLength] + "…" : l);
            var preview = string.Join("\n", shown).TrimEnd();
            if (preview.Length == 0) return null;
            return more ? preview + "\n…" : preview;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or ArgumentException or NotSupportedException)
        {
            Log.Info($"TextPreview: unavailable: {ex.GetType().Name}");
            return null;
        }
    }

    /// <summary>
    /// <paramref name="length"/> without a multi-byte UTF-8 character cut in half at the end.
    /// Half a character would make the decoder take the whole file for a legacy code page.
    /// </summary>
    internal static int WholeUtf8Length(byte[] buffer, int length)
    {
        var end = length;
        var continuation = 0;
        while (end > 0 && continuation < 3 && (buffer[end - 1] & 0xC0) == 0x80)
        {
            end--;
            continuation++;
        }
        if (end == 0) return length;
        var lead = buffer[end - 1];
        var expected = lead >= 0xF0 ? 3 : lead >= 0xE0 ? 2 : lead >= 0xC0 ? 1 : 0;
        // A complete character (or plain ASCII) at the end: nothing to drop.
        if (expected == continuation) return length;
        // A lead byte still waiting for bytes: drop the partial character.
        return expected > continuation ? end - 1 : length;
    }
}
