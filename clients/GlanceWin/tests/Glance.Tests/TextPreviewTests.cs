using System.Text;
using Glance.Core.Content;
using Xunit;

namespace Glance.Tests;

public sealed class TextPreviewTests : IDisposable
{
    private readonly string _dir = Path.Combine(AppContext.BaseDirectory, "TestData", Guid.NewGuid().ToString("N"));

    public TextPreviewTests() => Directory.CreateDirectory(_dir);

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); }
        catch (IOException) { }
    }

    private string Write(string name, byte[] bytes)
    {
        var path = Path.Combine(_dir, name);
        File.WriteAllBytes(path, bytes);
        return path;
    }

    [Fact]
    public void AShortFileIsShownWhole()
    {
        var path = Write("note.md", Encoding.UTF8.GetBytes("# 标题\r\n\r\nfirst line\r\nsecond line\r\n"));
        Assert.Equal("# 标题\n\nfirst line\nsecond line", TextPreview.Read(path));
    }

    [Fact]
    public void ALongFileIsCutAtWholeLinesAndMarked()
    {
        var lines = Enumerable.Range(1, TextPreview.MaxLines + 50).Select(i => $"line {i}");
        var preview = TextPreview.Read(Write("long.txt", Encoding.UTF8.GetBytes(string.Join("\n", lines))))!;
        var shown = preview.Split('\n');
        Assert.Equal(TextPreview.MaxLines + 1, shown.Length);
        Assert.Equal($"line {TextPreview.MaxLines}", shown[^2]);
        Assert.Equal("…", shown[^1]);
    }

    [Fact]
    public void AFileLargerThanTheReadLimitKeepsItsEncodingAndDropsThePartialLine()
    {
        // Chinese text: three bytes per character, so the 64 KB cut lands inside a character.
        var line = new string('中', 40);
        var text = string.Join("\n", Enumerable.Repeat(line, 2000));
        var preview = TextPreview.Read(Write("big.md", Encoding.UTF8.GetBytes(text)))!;
        var shown = preview.Split('\n');
        Assert.Equal("…", shown[^1]);
        Assert.All(shown[..^1], l => Assert.Equal(line, l));
    }

    [Fact]
    public void LegacyCodePageAndVeryLongLinesAreHandled()
    {
        Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
        var gbk = Encoding.GetEncoding(936);
        if (TextFileCodec.AnsiEncoding().CodePage == 936)
            Assert.Equal("中文内容", TextPreview.Read(Write("gbk.txt", gbk.GetBytes("中文内容"))));

        var wide = TextPreview.Read(Write("wide.txt", Encoding.UTF8.GetBytes(new string('x', 2000))))!;
        Assert.Equal(TextPreview.MaxLineLength + 1, wide.Length);
        Assert.EndsWith("…", wide);
    }

    [Fact]
    public void EmptyBinaryAndMissingFilesHaveNoPreview()
    {
        Assert.Null(TextPreview.Read(Write("empty.txt", [])));
        Assert.Null(TextPreview.Read(Write("blank.txt", Encoding.UTF8.GetBytes("  \r\n\r\n"))));
        Assert.Null(TextPreview.Read(Write("binary.txt", [0x50, 0x4B, 0x00, 0x00, 0x01, 0x02])));
        Assert.Null(TextPreview.Read(Path.Combine(_dir, "missing.txt")));
    }

    [Theory]
    [InlineData(new byte[] { 0x61, 0x62 }, 2)]                         // ASCII
    [InlineData(new byte[] { 0x61, 0xE4, 0xB8, 0xAD }, 4)]             // complete 3-byte character
    [InlineData(new byte[] { 0x61, 0xE4, 0xB8 }, 1)]                   // 3-byte character missing its last byte
    [InlineData(new byte[] { 0x61, 0xE4 }, 1)]                         // lead byte only
    [InlineData(new byte[] { 0x61, 0xF0, 0x9F, 0x98 }, 1)]             // 4-byte character missing its last byte
    public void OnlyAHalfUtf8CharacterIsDroppedAtTheCut(byte[] bytes, int expected) =>
        Assert.Equal(expected, TextPreview.WholeUtf8Length(bytes, bytes.Length));
}
