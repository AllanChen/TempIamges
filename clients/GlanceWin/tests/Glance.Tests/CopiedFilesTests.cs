using Glance.Core.Detection;
using Glance.Core.Peek;
using Glance.Core.Search;
using Xunit;

namespace Glance.Tests;

/// <summary>Ports of the macOS d9cb5b4 / 9769fab selection fixes (copied files, bare-name cache, short names).</summary>
public sealed class CopiedFilesTests : IDisposable
{
    // Not under %TEMP%: the resolver deliberately skips AppData\Local\Temp.
    private readonly string _root = Path.Combine(AppContext.BaseDirectory, "TestData", Guid.NewGuid().ToString("N"));

    public CopiedFilesTests() => Directory.CreateDirectory(_root);

    public void Dispose()
    {
        try { Directory.Delete(_root, recursive: true); } catch (IOException) { } catch (UnauthorizedAccessException) { }
    }

    private string File(string relative)
    {
        var path = Path.Combine(_root, relative);
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        System.IO.File.WriteAllBytes(path, []);
        return path;
    }

    private static bool Png(string path) => Path.GetExtension(path).Equals(".png", StringComparison.OrdinalIgnoreCase);

    private static IReadOnlyList<string> Search(string query, params string[] copied) =>
        CopiedFilenameSearch.Candidates(query, copied, [], Png);

    [Fact]
    public void CopiedFileSearchMatchesTheMacOSCases()
    {
        var original = File(@"A\海报终稿.png");
        var backup = File(@"B\海报终稿备份.png");
        var sibling = File(@"B\海报草稿.png");
        var duplicate = File(@"C\海报终稿.png");
        var space = File(@"B\Café Photo.png");
        var hidden = File(@"B\nested\深层图片.png");
        var unsupported = File(@"B\海报草稿.exe");

        Assert.Equal([original], Search("海报终稿", backup, original));
        Assert.Equal([sibling], Search("草稿", backup));
        Assert.Equal([sibling], Search("海报草稿", backup, unsupported));
        Assert.Equal([space], Search("cafe photo.PN", backup));
        var sameName = Search("海报终稿.png", duplicate, backup, original, duplicate);
        Assert.Equal([duplicate, original], sameName);
        Assert.False(CopiedFilenameSearch.IsClear(sameName, "海报终稿.png"));
        Assert.Equal([original], CopiedFilenameSearch.Candidates("海报终稿.png", [duplicate], [Path.GetDirectoryName(original)!], Png));
        Assert.Empty(Search("深层", backup));
        Assert.True(System.IO.File.Exists(hidden));
        Assert.Equal([original], CopiedFilenameSearch.Ranked([backup, sibling, original], "海报终稿"));
        Assert.Equal("终稿", CopiedFilenameSearch.Query("  终稿 "));
        Assert.Null(CopiedFilenameSearch.Query("A/海报"));
        Assert.Null(CopiedFilenameSearch.Query(@"A\海报"));
        Assert.Null(CopiedFilenameSearch.Query("海报\n草稿"));
        System.IO.File.Delete(original);
        Assert.Empty(Search("海报终稿.png", original));
    }

    [Fact]
    public void PipelineResolvesASelectedNameToTheCopiedFile()
    {
        var copied = File(@"Work\海报终稿.png");
        File(@"Elsewhere\海报终稿.png");
        var home = Path.Combine(_root, "home");
        var env = new ResolverEnvironment(home, Path.Combine(home, "Desktop"), Path.Combine(home, "Documents"), Path.Combine(home, "Downloads"), []);
        var resolver = new FileNameResolver(env, new FilenameCache(Path.Combine(_root, "c.json")), index: null);
        var pipeline = new PeekPipeline(new PathDetector(), resolver, home, () => [copied]);

        var detection = pipeline.Detect("海报终稿.png");
        var hit = Assert.Single(detection.Resolved);
        Assert.Equal(DetectedKind.LocalImage, hit.Kind);
        Assert.Equal(copied, hit.Value);
        Assert.NotNull(detection.HintFor(hit));
        Assert.False(detection.NeedsSearch);

        // A short name the token detector skips is still searched once something was copied.
        var shortName = pipeline.Detect("终稿");
        Assert.True(shortName.Resolved.Count > 0 || shortName.UnresolvedTokens.SequenceEqual(["终稿"]));

        // Nothing copied: detection is unchanged.
        var plain = new PeekPipeline(new PathDetector(), resolver, home, () => []).Detect("海报终稿.png");
        Assert.Empty(plain.Resolved);
        Assert.Equal(["海报终稿.png"], plain.UnresolvedTokens);
    }

    [Fact]
    public async Task BareNamesAreNotServedFromTheCache()
    {
        // A cached "README.md" from another project must not replace the one the search finds now.
        var home = Path.Combine(_root, "home");
        var desktop = Directory.CreateDirectory(Path.Combine(home, "Desktop")).FullName;
        var current = Path.Combine(desktop, "shot.png");
        await System.IO.File.WriteAllBytesAsync(current, [1]);
        var cache = new FilenameCache(Path.Combine(_root, "c.json"), _ => true);
        cache.Store("shot.png", @"C:\other\project\shot.png");
        var env = new ResolverEnvironment(home, desktop, Path.Combine(home, "Documents"), Path.Combine(home, "Downloads"), []);
        var resolver = new FileNameResolver(env, cache, index: null);

        var match = Assert.Single(await resolver.ResolveAsync("shot.png"));
        Assert.Equal(current, match.Path);

        // A token with a folder part is specific enough to cache.
        Directory.CreateDirectory(Path.Combine(desktop, "sub"));
        var nested = Path.Combine(desktop, "sub", "deep.png");
        await System.IO.File.WriteAllBytesAsync(nested, [1]);
        Assert.Single(await resolver.ResolveAsync(@"sub\deep.png"));
        Assert.Equal(nested, cache.Lookup(@"sub\deep.png"));
        Assert.Equal(@"C:\other\project\shot.png", cache.Lookup("shot.png")); // Untouched, but never consulted.
    }

    [Fact]
    public void OneCharacterStemIsABareFileName()
    {
        var hit = Assert.Single(new PathDetector(new FakeProbe()).DetectAll("a.svg"));
        Assert.Equal(DetectedKind.UnresolvedFilename, hit.Kind);
        Assert.Equal("a.svg", hit.Value);
    }
}
