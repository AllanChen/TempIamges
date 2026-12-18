using Glance.Core.Detection;
using Glance.Core.Search;
using Xunit;

namespace Glance.Tests;

/// <summary>
/// The Windows form of macOS <c>scripts/test-search-parity.swift</c> (a6ce8bd, b171a86): the
/// same selections must name the same files and folders on both clients.
/// </summary>
public sealed class SelectionParityTests : IDisposable
{
    private const string Desktop = @"C:\Users\me\Desktop";

    // Not under %TEMP%: the resolver deliberately skips AppData\Local\Temp.
    private readonly string _dir = Path.Combine(AppContext.BaseDirectory, "TestData", Guid.NewGuid().ToString("N"));

    public SelectionParityTests() => Directory.CreateDirectory(_dir);

    private static IReadOnlyList<DetectedPath> Detect(string text, string[] existing, params string[] context) =>
        new PathDetector(new FakeProbe(existing)).DetectAll(text, context);

    private static List<string> Tokens(string text) =>
        Detect(text, []).Where(h => h.IsUnresolved).Select(h => h.Value).ToList();

    [Theory]
    [InlineData("output folder/最新 result.png")]
    [InlineData("./output folder/最新 result.png")]
    [InlineData(@"output folder\最新 result.png")]
    public void PeekExactRelative(string token)
    {
        var a = Path.Combine(_dir, "A");
        var b = Path.Combine(_dir, "B");
        var one = Path.Combine(a, "output folder", "最新 result.png");
        var two = Path.Combine(b, "output folder", "最新 result.png");
        Assert.Equal(one, Assert.Single(Detect(token, [one, two], a)).Value);
        Assert.Equal(2, Detect(token, [one, two], a, b).Count);
    }

    [Fact]
    public void PeekExactScript()
    {
        var script = Path.Combine(_dir, "03 burst.command");
        Assert.Equal(script, Assert.Single(Detect("`03 burst.command`", [script], _dir)).Value);
    }

    [Fact]
    public void ListingRowsKeepTheWholeName()
    {
        // "ls -l" of a recent file ends with the time, and the name may start with digits.
        Assert.Equal(["01 My Notes.md"], Tokens("-rw-r--r--  1 user staff  354 Dec  9 12:40 01 My Notes.md"));
        Assert.Equal(["old notes.md"], Tokens("-rw-r--r--  1 user staff  354 Dec  9  2024 old notes.md"));
        Assert.Equal(["SCRIPT.md"], Tokens("2026/12/07  17:37  75,481 SCRIPT.md"));
        Assert.Equal(["SCRIPT-v2-ZH.md"], Tokens("-a----         2026/12/7     17:37          75481 SCRIPT-v2-ZH.md"));
    }

    [Fact]
    public void WrappedRowsAreJoinedAndSeparateRowsAreNot()
    {
        Assert.Equal(["clipboard-file.png", "last.md"],
            Tokens("-a----  2026/12/7  17:37  123 clipboar\r\n                    d-file.png\r\n-a----  2026/12/7  17:40  22 last.md"));
        Assert.Equal(["a.md", "b.png"], Tokens("a.md\n  b.png"));
        Assert.Equal([@"src/Glance.App/Peek/file.cs"], Tokens("Read(src/Glance.App/Peek/file.cs)"));
    }

    [Fact]
    public void MiddleDotsAndColumnGapsStayInTheName()
    {
        const string full = "苍龙 · 龙头特写.png";
        Assert.Equal([full], Tokens(full));
        Assert.Equal(["assets/" + full], Tokens("assets/" + full));
        Assert.Equal(["星渊 · 驭龙/" + full], Tokens("星渊 · 驭龙/" + full));
        Assert.Equal(["苍龙  龙头特写.png"], Tokens("苍龙  龙头特写.png"));
        Assert.Equal(["星渊 · 驭龙\t龙头 特写.png"], Tokens("星渊 · 驭龙\t龙头 特写.png"));
    }

    [Fact]
    public void FolderNamesAreFoundOnTheDesktopInSelectedOrder()
    {
        string[] names = ["红火蚁林间漫步", "星渊 · 驭龙", "蝴蝶破蛹 · AI原创"];
        var existing = names.Select(n => Desktop + "\\" + n + "\\").ToArray();

        foreach (var name in names)
        {
            var hit = Assert.Single(Detect(name, existing));
            Assert.Equal(DetectedKind.LocalFolder, hit.Kind);
            Assert.Equal(Desktop + "\\" + name, hit.Value);
        }

        var all = Detect(string.Join("\r\n", names), existing);
        Assert.Equal(names.Select(n => Desktop + "\\" + n), all.Select(h => h.Value));
        Assert.All(all, h => Assert.Equal(DetectedKind.LocalFolder, h.Kind));
    }

    [Fact]
    public void TheSourceFolderBeatsTheDesktop()
    {
        string[] existing = [Desktop + @"\assets\", @"D:\work\assets\", @"D:\work\Makefile"];
        Assert.Equal(@"D:\work\assets", Assert.Single(Detect("assets", existing, @"D:\work")).Value);
        Assert.Equal(Desktop + @"\assets", Assert.Single(Detect("assets", existing, @"D:\other")).Value);

        // A file of any format, where the selection came from; quotes around it are not part of the name.
        var file = Assert.Single(Detect("'Makefile'", existing, @"D:\work"));
        Assert.Equal(DetectedKind.LocalOther, file.Kind);
        Assert.Equal(@"D:\work\Makefile", file.Value);

        // Windows ignores a trailing dot: the last word of a sentence is not that folder.
        Assert.DoesNotContain(Detect("assets.", existing, @"D:\work"), h => h.Kind == DetectedKind.LocalFolder);
    }

    [Fact]
    public void AnExplorerSelectionKeepsEveryItemInOrder()
    {
        // Ctrl+C in Explorer: one full path per line, files and folders mixed, same names in different places.
        string[] existing = [@"D:\work\assets\", Desktop + @"\assets\", Desktop + @"\Notes.md", @"D:\out\thing.unknown"];
        string[] selected = [@"D:\work\assets", Desktop + @"\Notes.md", Desktop + @"\assets", @"D:\out\thing.unknown"];

        var hits = Detect(string.Join("\n", selected), existing);
        Assert.Equal(selected, hits.Select(h => h.Value));
        Assert.Equal([DetectedKind.LocalFolder, DetectedKind.LocalMarkdown, DetectedKind.LocalFolder, DetectedKind.LocalOther],
            hits.Select(h => h.Kind));
    }

    [Fact]
    public void LinesAroundAnExactLineStillGoThroughTheTextPatterns()
    {
        string[] existing = [@"D:\work\assets\", @"D:\work\shot.png"];
        var hits = Detect("see notes.md\nassets\nbuilt D:\\work\\shot.png today", existing, @"D:\work");
        Assert.Equal(["see notes.md", @"D:\work\assets", @"D:\work\shot.png"], hits.Select(h => h.Value));
    }

    [Fact]
    public void AFolderOnTheWayToAFileIsNotAWebSite()
    {
        string[] existing = [@"D:\w\glance.app\bin\Glance.dll"];
        var hit = Assert.Single(Detect(@"glance.app -> D:\w\glance.app\bin\Glance.dll", existing));
        Assert.Equal(@"D:\w\glance.app\bin\Glance.dll", hit.Value);

        // Spelled as a URL, it is one.
        Assert.Contains(Detect(@"https://glance.app -> D:\w\glance.app\bin\Glance.dll", existing), h => h.Value == "https://glance.app/");
    }

    [Fact]
    public void SearchTermsTryAFolderColumnAfterTheLiteralName()
    {
        Assert.Equal(["苍龙  龙头特写.png", @"苍龙\龙头特写.png", "龙头特写.png"], FileNameResolver.SearchTerms("苍龙  龙头特写.png"));
        Assert.Equal(["星渊 · 驭龙\t龙头 特写.png", @"星渊 · 驭龙\龙头 特写.png", "龙头 特写.png", "· 驭龙\t龙头 特写.png", "特写.png"],
            FileNameResolver.SearchTerms("星渊 · 驭龙\t龙头 特写.png"));
        Assert.Equal(["苍龙 · 龙头特写.png", "· 龙头特写.png", "龙头特写.png"], FileNameResolver.SearchTerms("苍龙 · 龙头特写.png"));
    }

    [Fact]
    public async Task TheCompleteNameBeatsANearbyShorterOne()
    {
        var (resolver, home) = MakeResolver();
        var full = Touch(home, @"Desktop\星渊 · 驭龙\苍龙 · 龙头特写.png");
        var shortName = Touch(home, @"Other\龙头特写.png");
        string[] context = [Path.GetDirectoryName(shortName)!];

        Assert.Equal([full], await Search(resolver, "苍龙 · 龙头特写.png", context));
        Assert.Equal([shortName], await Search(resolver, "缺失 · 龙头特写.png", context));
    }

    [Fact]
    public async Task AColumnGapNamesAFolderAndAFile()
    {
        var (resolver, home) = MakeResolver();
        var shortName = Touch(home, @"Other\龙头特写.png");
        var nested = Touch(home, @"Desktop\苍龙\龙头特写.png");
        Touch(home, @"Desktop\新苍龙\龙头特写.png");
        var otherNested = Touch(home, @"Other\苍老\龙头特写.png");
        var multiWord = Touch(home, @"Desktop\星渊 · 驭龙\龙头 特写.png");
        string[] context = [Path.GetDirectoryName(shortName)!];

        // The folder's whole name must match: "新苍龙" is another folder.
        Assert.Equal([nested], await Search(resolver, "苍龙  龙头特写.png", context));
        Assert.Equal([otherNested], await Search(resolver, "苍老  龙头特写.png"));
        foreach (var gap in new[] { "   ", "\t" })
            Assert.Equal([multiWord], await Search(resolver, "星渊 · 驭龙" + gap + "龙头 特写.png", context));
        Assert.Equal([shortName], await Search(resolver, "没有这个目录  龙头特写.png", context));

        // Spaces that really are in the name win over the folder reading.
        var literal = Touch(home, @"Project\苍龙  龙头特写.png");
        Assert.Equal([literal], await Search(resolver, "苍龙  龙头特写.png", [Path.Combine(home, "Desktop")]));
    }

    private (FileNameResolver Resolver, string Home) MakeResolver()
    {
        var home = Path.Combine(_dir, "home");
        Directory.CreateDirectory(Path.Combine(home, "Desktop"));
        var env = new ResolverEnvironment(home, Path.Combine(home, "Desktop"), Path.Combine(home, "Documents"),
            Path.Combine(home, "Downloads"), []);
        return (new FileNameResolver(env, new FilenameCache(Path.Combine(_dir, "c.json")), index: null), home);
    }

    private static string Touch(string home, string relative)
    {
        var path = Path.Combine(home, relative);
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllBytes(path, [1]);
        return path;
    }

    private static async Task<List<string>> Search(FileNameResolver resolver, string token, string[]? context = null) =>
        (await resolver.ResolveSelectionAsync(token, default, context)).Matches.Select(m => m.Path).ToList();

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException) { }
    }
}
