using Glance.Core.Detection;
using Glance.Core.History;
using Glance.Core.Peek;
using Glance.Core.Search;
using Glance.Core.Settings;
using Xunit;

namespace Glance.Tests;

public sealed class SearchAndHistoryTests : IDisposable
{
    // Not under %TEMP%: the resolver deliberately skips AppData\Local\Temp.
    private readonly string _dir = Path.Combine(AppContext.BaseDirectory, "TestData", Guid.NewGuid().ToString("N"));

    public SearchAndHistoryTests() => Directory.CreateDirectory(_dir);

    [Theory]
    [InlineData("  \"screenshot.png\", ", "screenshot.png")]
    [InlineData("./assets/foo.png", @"assets\foo.png")]
    [InlineData(@"..\..\docs\readme.md.", @"docs\readme.md")]
    [InlineData("“报告.pdf”。", "报告.pdf")]
    public void NormalizeToken(string raw, string expected) =>
        Assert.Equal(expected, FileNameResolver.NormalizeToken(raw));

    [Theory]
    [InlineData(@"C:\Users\me\Desktop\img.png", "~\\Desktop")]
    [InlineData(@"C:\Users\me\img.png", "~")]
    [InlineData(@"C:\Users\me\Desktop\work\Project\assets\img.png", "…\\Project\\assets")]
    [InlineData(@"D:\x\img.png", @"D:\x")]
    public void DisambiguationHint(string path, string expected) =>
        Assert.Equal(expected, PeekPipeline.DisambiguationHint(path, @"C:\Users\me"));

    [Fact]
    public void FilenameCacheValidatesAndPersists()
    {
        var store = Path.Combine(_dir, "cache.json");
        var existing = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { @"C:\a\x.png" };
        var cache = new FilenameCache(store, existing.Contains);
        cache.Store("x.png", @"C:\a\x.png");
        cache.Store("gone.png", @"C:\a\gone.png");

        Assert.Equal(@"C:\a\x.png", cache.Lookup("X.PNG"));
        Assert.Null(cache.Lookup("gone.png"));
        Assert.Equal(1, cache.Count);
    }

    [Fact]
    public void FilenameCacheEvictsOldestBeyondLimit()
    {
        var cache = new FilenameCache(Path.Combine(_dir, "cache.json"), _ => true);
        for (var i = 0; i < 510; i++) cache.Store($"f{i}.png", $@"C:\f{i}.png");
        Assert.Equal(500, cache.Count);
    }

    [Fact]
    public async Task ResolverFindsFileByWalkingHome()
    {
        var home = Path.Combine(_dir, "home");
        var nested = Directory.CreateDirectory(Path.Combine(home, "Desktop", "work", "deep")).FullName;
        var target = Path.Combine(nested, "needle.png");
        await File.WriteAllBytesAsync(target, [1]);

        var env = new ResolverEnvironment(home, Path.Combine(home, "Desktop"), Path.Combine(home, "Documents"),
            Path.Combine(home, "Downloads"), []);
        var resolver = new FileNameResolver(env, new FilenameCache(Path.Combine(_dir, "c.json")), index: null);

        var matches = await resolver.ResolveAsync("needle.png");
        Assert.Equal(target, Assert.Single(matches).Path);

        var relative = await resolver.ResolveAsync(@"deep/needle.png");
        Assert.Equal(target, Assert.Single(relative).Path);
    }

    [Fact]
    public async Task ResolverReachesExtraRootBehindBusyHome()
    {
        // Regression: "城市背后01_路边大树的根.mp4" lived in D:\side_project but the sequential deep
        // walk spent its whole budget in the user profile and never reached D:\.
        var home = Path.Combine(_dir, "home");
        for (var i = 0; i < 400; i++) Directory.CreateDirectory(Path.Combine(home, "Projects", $"p{i}", "a", "b"));
        var extra = Path.Combine(_dir, "drive");
        var target = Path.Combine(Directory.CreateDirectory(Path.Combine(extra, "side_project")).FullName, "城市背后01_路边大树的根.mp4");
        await File.WriteAllBytesAsync(target, [1]);
        var videos = Path.Combine(Directory.CreateDirectory(Path.Combine(home, "Videos")).FullName, "clip.mp4");
        await File.WriteAllBytesAsync(videos, [1]);

        var env = new ResolverEnvironment(home, Path.Combine(home, "Desktop"), Path.Combine(home, "Documents"),
            Path.Combine(home, "Downloads"), [extra]);
        var resolver = new FileNameResolver(env, new FilenameCache(Path.Combine(_dir, "c.json")), index: null);

        Assert.Equal(target, Assert.Single(await resolver.ResolveAsync("城市背后01_路边大树的根.mp4")).Path);
        Assert.Equal(videos, Assert.Single(await resolver.ResolveAsync("clip.mp4")).Path);
    }

    [Fact]
    public void SearchTermsKeepSpacesInsideTheRemainder()
    {
        // macOS ec38f5c.
        Assert.Equal(["notes.md"], FileNameResolver.SearchTerms("notes.md"));
        Assert.Equal(["75481 SCRIPT.md", "SCRIPT.md"], FileNameResolver.SearchTerms("75481 SCRIPT.md"));
        Assert.Equal(["Read Team Notes.md", "Team Notes.md", "Notes.md"], FileNameResolver.SearchTerms("Read Team Notes.md"));
        // macOS b171a86: two spaces may separate a folder column from the name; that reading comes
        // right after the literal name, and the spaces inside the remainder are still kept.
        Assert.Equal(["Read Team  Notes.md", @"Read Team\Notes.md", "Notes.md", "Team  Notes.md"], FileNameResolver.SearchTerms("Read Team  Notes.md"));
        Assert.Equal([@"my docs\a b.md"], FileNameResolver.SearchTerms(@"my docs\a b.md"));
        Assert.Equal(["two words"], FileNameResolver.SearchTerms("two words"));
    }

    [Fact]
    public async Task SelectionFallsBackToShorterTermsOnlyWhenTheLongerOnesFindNothing()
    {
        var home = Path.Combine(_dir, "home");
        var desktop = Directory.CreateDirectory(Path.Combine(home, "Desktop")).FullName;
        foreach (var name in new[] { "Team Notes.md", "Notes.md", "my photo.png", "photo.png" })
            await File.WriteAllBytesAsync(Path.Combine(desktop, name), [1]);

        var env = new ResolverEnvironment(home, desktop, Path.Combine(home, "Documents"), Path.Combine(home, "Downloads"), []);
        var resolver = new FileNameResolver(env, new FilenameCache(Path.Combine(_dir, "c.json")), index: null);

        var whole = await resolver.ResolveSelectionAsync("my photo.png");
        Assert.Equal("my photo.png", whole.Term);
        Assert.Equal("my photo.png", Path.GetFileName(Assert.Single(whole.Matches).Path));

        var remainder = await resolver.ResolveSelectionAsync("Read Team Notes.md");
        Assert.Equal("Team Notes.md", remainder.Term);
        Assert.Equal("Team Notes.md", Path.GetFileName(Assert.Single(remainder.Matches).Path));

        var last = await resolver.ResolveSelectionAsync("please open photo.png");
        Assert.Equal("photo.png", last.Term);
        Assert.Equal("photo.png", Path.GetFileName(Assert.Single(last.Matches).Path));

        Assert.Empty((await resolver.ResolveSelectionAsync("no such file.png")).Matches);
    }

    [Fact]
    public async Task ResolverFallsBackToCopyVariantsOnlyWithoutExactMatch()
    {
        var home = Path.Combine(_dir, "home");
        var desktop = Directory.CreateDirectory(Path.Combine(home, "Desktop")).FullName;
        foreach (var name in new[] { "城市背后01_路边大树的根（复制的 v3）.mp4", "roots - 副本.mp4", "roots (1).mp4",
                     "roots_v3.mp4", "rootsy.mp4", "roots (1).mov", "exact.png", "exact (2).png" })
            await File.WriteAllBytesAsync(Path.Combine(desktop, name), [1]);

        var env = new ResolverEnvironment(home, desktop, Path.Combine(home, "Documents"), Path.Combine(home, "Downloads"), []);
        var resolver = new FileNameResolver(env, new FilenameCache(Path.Combine(_dir, "c.json")), index: null);

        var copy = await resolver.ResolveAsync("城市背后01_路边大树的根.mp4");
        Assert.Equal("城市背后01_路边大树的根（复制的 v3）.mp4", Path.GetFileName(Assert.Single(copy).Path));

        var roots = (await resolver.ResolveAsync("roots.mp4")).Select(m => Path.GetFileName(m.Path)).Order(StringComparer.Ordinal).ToList();
        Assert.Equal(["roots (1).mp4", "roots - 副本.mp4", "roots_v3.mp4"], roots);

        // The selection names the copy, the folder only has the original.
        var original = await resolver.ResolveAsync("exact (5).png");
        Assert.Equal("exact.png", Path.GetFileName(Assert.Single(original).Path));

        var exact = await resolver.ResolveAsync("exact.png");
        Assert.Equal("exact.png", Path.GetFileName(Assert.Single(exact).Path));
    }

    [Fact]
    public void HistoryKeepsResolvedItemsNewestFirstWithoutDuplicates()
    {
        var path = Path.Combine(_dir, "history.json");
        var history = new HistoryStore(path);
        var a = new DetectedPath(DetectedKind.LocalImage, @"C:\a.png");
        var b = new DetectedPath(DetectedKind.WebPage, "https://example.com/");
        history.Record([a, new DetectedPath(DetectedKind.UnresolvedFilename, "x.png")]);
        history.Record([b]);
        history.Record([a]);

        Assert.Equal(2, history.Records.Count);
        Assert.Equal(a.Value, history.Records[0].Items.Single().Value);
    }

    [Fact]
    public void HotkeyDisplayText()
    {
        Assert.Equal("Ctrl+Shift+K", Hotkey.Default.DisplayText);
        Assert.Equal("Ctrl+Shift+F5", new Hotkey(HotkeyModifiers.Control | HotkeyModifiers.Shift, 0x74).DisplayText);
    }

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
    }
}
