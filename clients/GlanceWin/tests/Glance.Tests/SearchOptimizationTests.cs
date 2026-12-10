using System.Diagnostics;
using System.Text;
using Glance.Core.Detection;
using Glance.Core.Peek;
using Glance.Core.Search;
using Glance.Platform;
using Xunit;

namespace Glance.Tests;

/// <summary>docs/architecture/SEARCH_OPTIMIZATION.md items 1–6 (Windows).</summary>
public sealed class SearchOptimizationTests : IDisposable
{
    // Not under %TEMP%: the resolver deliberately skips AppData\Local\Temp.
    private readonly string _dir = Path.Combine(AppContext.BaseDirectory, "TestData", Guid.NewGuid().ToString("N"));
    private readonly string _home;
    private readonly string _desktop;

    public SearchOptimizationTests()
    {
        _home = Directory.CreateDirectory(Path.Combine(_dir, "home")).FullName;
        _desktop = Directory.CreateDirectory(Path.Combine(_home, "Desktop")).FullName;
    }

    public void Dispose()
    {
        try { Directory.Delete(_dir, recursive: true); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    private string File(params string[] parts)
    {
        var path = Path.Combine([_dir, .. parts]);
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        System.IO.File.WriteAllBytes(path, [1]);
        return path;
    }

    private FileNameResolver Resolver(IReadOnlyList<INameCatalog>? catalogs = null, RecentDirectories? recent = null,
        params string[] extraRoots) =>
        new(new ResolverEnvironment(_home, _desktop, Path.Combine(_home, "Documents"), Path.Combine(_home, "Downloads"), extraRoots),
            new FilenameCache(Path.Combine(_dir, Guid.NewGuid().ToString("N") + ".json")), index: null, catalogs, recent);

    private sealed class FakeCatalog(Func<string, IReadOnlyList<string>?> find) : INameCatalog
    {
        public int Calls;

        public IReadOnlyList<string>? Find(string fileName, int limit, CancellationToken cancellationToken)
        {
            Interlocked.Increment(ref Calls);
            return find(fileName);
        }
    }

    // ---- 1. return as soon as the name is found -------------------------------------------------

    [Fact]
    public async Task AnExactMatchDoesNotWaitForTheOtherSearchesToFinish()
    {
        // The file is near the top of one root; another root is large enough to keep its walker busy.
        var drive = Directory.CreateDirectory(Path.Combine(_dir, "drive")).FullName;
        var target = File("drive", "project", "needle.md");
        var busy = Directory.CreateDirectory(Path.Combine(_dir, "busy")).FullName;
        for (var i = 0; i < 1500; i++) Directory.CreateDirectory(Path.Combine(busy, $"d{i}", "a", "b", "c"));

        var clock = Stopwatch.StartNew();
        var matches = await Resolver(extraRoots: [drive, busy]).ResolveAsync("needle.md", timeout: TimeSpan.FromSeconds(20));
        Assert.Equal(target, Assert.Single(matches).Path);
        // Far below the 20 s the search was allowed: found, plus the short grace period.
        Assert.True(clock.Elapsed < TimeSpan.FromSeconds(8), $"took {clock.ElapsedMilliseconds} ms");
    }

    // ---- 2. recent folders ----------------------------------------------------------------------

    [Fact]
    public void RecentFoldersAreNewestFirstWithoutDuplicatesAndSurviveARestart()
    {
        var store = Path.Combine(_dir, "recent.json");
        var recent = new RecentDirectories(store);
        recent.RecordFile(@"D:\work\a\one.md");
        recent.RecordFile(@"D:\work\b\two.md");
        recent.RecordFile(@"D:\work\a\three.md");
        Assert.Equal([@"D:\work\a", @"D:\work\b"], recent.Snapshot());

        for (var i = 0; i < RecentDirectories.Capacity + 10; i++) recent.RecordFile($@"D:\many\{i}\x.md");
        Assert.Equal(RecentDirectories.Capacity, recent.Snapshot().Count);

        // The save runs off-thread.
        for (var wait = 0; wait < 100 && !System.IO.File.Exists(store); wait++) Thread.Sleep(20);
        Thread.Sleep(100);
        Assert.Equal(recent.Snapshot()[0], new RecentDirectories(store).Snapshot()[0]);
    }

    [Fact]
    public void RecentSearchFoldersIncludeTheFoldersAboveButNotTheProfileOrADriveRoot()
    {
        var recent = new RecentDirectories();
        recent.RecordFile(@"C:\Users\me\code\app\docs\guide\intro.md");
        Assert.Equal(
            [@"C:\Users\me\code\app\docs\guide", @"C:\Users\me\code\app\docs", @"C:\Users\me\code\app", @"C:\Users\me\code"],
            recent.SearchFolders(@"C:\Users\me"));

        var onDrive = new RecentDirectories();
        onDrive.RecordFile(@"D:\app\a.md");
        Assert.Equal([@"D:\app"], onDrive.SearchFolders(@"C:\Users\me"));
    }

    [Fact]
    public async Task ANameIsFoundInARecentFolderAndTheFoldersAboveIt()
    {
        var notes = File("home", "code", "app", "docs", "notes.md");
        var readme = File("home", "code", "app", "README.md");
        var recent = new RecentDirectories();
        recent.RecordFile(notes);
        var resolver = Resolver(recent: recent);

        Assert.Equal(readme, (await resolver.ResolveAsync("README.md"))[0].Path);
        Assert.Equal(notes, (await resolver.ResolveAsync(@"docs\notes.md"))[0].Path);
    }

    [Fact]
    public async Task SameNamedFilesRankTheRecentProjectFirst()
    {
        var older = File("home", "Desktop", "alpha", "README.md");
        var newer = File("home", "Desktop", "beta", "README.md");
        System.IO.File.SetLastWriteTimeUtc(older, DateTime.UtcNow.AddDays(-30));

        // Without history the more recently modified file leads.
        Assert.Equal(newer, (await Resolver().ResolveAsync("README.md"))[0].Path);

        var recent = new RecentDirectories();
        recent.RecordFile(Path.Combine(Path.GetDirectoryName(older)!, "other.md"));
        var catalog = new FakeCatalog(_ => [newer, older]);
        var ranked = await Resolver([catalog], recent).ResolveAsync("README.md");
        Assert.Equal([older, newer], ranked.Select(m => m.Path));
    }

    // ---- 3. results shown as they arrive --------------------------------------------------------

    [Fact]
    public async Task NamesFoundSoonerAreReportedBeforeTheSlowOnes()
    {
        var fast = File("home", "Desktop", "fast.png");
        var slow = File("home", "Desktop", "slow.png");
        var release = new ManualResetEventSlim();
        var catalog = new FakeCatalog(name =>
        {
            if (name == "slow.png") release.Wait(TimeSpan.FromSeconds(10));
            return name == "fast.png" ? [fast] : name == "slow.png" ? [slow] : [];
        });
        var pipeline = new PeekPipeline(new PathDetector(new FakeProbe()), Resolver([catalog]), _home);
        var detection = pipeline.Detect("fast.png, slow.png");
        Assert.Equal(["fast.png", "slow.png"], detection.UnresolvedTokens);

        var progress = new List<IReadOnlyList<PeekItem>>();
        var reported = new SemaphoreSlim(0);
        var resolving = pipeline.ResolveAsync(detection, CancellationToken.None, onProgress: partial =>
        {
            lock (progress) progress.Add(partial);
            reported.Release();
        });
        Assert.True(await reported.WaitAsync(TimeSpan.FromSeconds(10)), "the fast name was not reported on its own");
        Assert.False(resolving.IsCompleted);
        release.Set();

        var items = await resolving;
        Assert.Equal([fast], progress[0].Select(i => i.Path.Value));
        // What was shown first stays first.
        Assert.Equal([fast, slow], items.Select(i => i.Path.Value));
    }

    [Fact]
    public async Task ASingleNameReportsNoIntermediateResult()
    {
        var only = File("home", "Desktop", "only.png");
        var pipeline = new PeekPipeline(new PathDetector(new FakeProbe()), Resolver(), _home);
        var calls = 0;
        var items = await pipeline.ResolveAsync(pipeline.Detect("only.png"), CancellationToken.None, onProgress: _ => calls++);
        Assert.Equal(only, Assert.Single(items).Path.Value);
        Assert.Equal(0, calls);
    }

    // ---- 4. the folder the selection came from --------------------------------------------------

    [Theory]
    [InlineData("PS D:\\work\\app> dir\r\n\r\n    Directory: D:\\work\\app\\docs\r\n\r\n-a----  2026/12/7  17:37  75481 notes.md", "notes.md", @"D:\work\app\docs|D:\work\app")]
    [InlineData("PS D:\\work\\app> dir\r\n\r\n    目录: D:\\work\\app\\docs\r\n\r\n-a----  2026/12/7  17:37  75481 notes.md", "notes.md", @"D:\work\app\docs|D:\work\app")]
    [InlineData("C:\\Users\\me>cd /d D:\\work\r\n\r\nD:\\work>dir /b\r\nnotes.md\r\n", "notes.md", @"D:\work|C:\Users\me")]
    [InlineData(" Directory of D:\\work\\app\r\n\r\n2026/12/07  17:37    75,481 notes.md", "notes.md", @"D:\work\app")]
    [InlineData(" D:\\work\\app 的目录\r\n\r\n2026/12/07  17:37    75,481 notes.md", "notes.md", @"D:\work\app")]
    [InlineData("me@pc MINGW64 /d/work/app (main)\n$ ls\nnotes.md", "notes.md", @"D:\work\app")]
    [InlineData("me@pc MINGW64 ~/code\n$ ls\nnotes.md", "notes.md", @"C:\Users\me\code")]
    [InlineData("PS D:\\one> type notes.md\r\nhello\r\nPS D:\\two> ", "notes.md", @"D:\one")]
    [InlineData("just some prose, no prompt here", "prose", "")]
    public void TerminalTextNamesTheFolderAboveTheSelection(string text, string selection, string expected)
    {
        var folders = TerminalText.Directories(text, selection, @"C:\Users\me");
        Assert.Equal(expected.Length == 0 ? [] : expected.Split('|'), folders);
    }

    [Fact]
    public void TerminalTextWithoutTheSelectionUsesTheLatestPrompt()
    {
        Assert.Equal([@"D:\two", @"D:\one"], TerminalText.Directories("PS D:\\one> dir\r\nPS D:\\two> ", "not on screen"));
    }

    [Fact]
    public async Task ANameInTheSourceFolderWinsOverSameNamedFilesElsewhere()
    {
        var elsewhere = File("home", "Desktop", "README.md");
        var here = File("drive", "project", "README.md");
        var catalog = new FakeCatalog(_ => [elsewhere, here]);
        var resolver = Resolver([catalog]);

        var matches = await resolver.ResolveAsync("README.md", contextDirectories: [Path.GetDirectoryName(here)!]);
        Assert.Equal(here, Assert.Single(matches).Path);
        Assert.Equal(0, catalog.Calls);

        // Not directly in the source folder, but below it: found by the catalog, ranked first.
        var deeper = File("drive", "project", "docs", "guide.md");
        var other = File("home", "Desktop", "guide.md");
        var ranked = await Resolver([new FakeCatalog(_ => [other, deeper])])
            .ResolveAsync("guide.md", contextDirectories: [Path.Combine(_dir, "drive", "project")]);
        Assert.Equal([deeper, other], ranked.Select(m => m.Path));
    }

    [Fact]
    public void ABareNameOfUnknownFormatIsRecognizedOnlyInTheSourceFolder()
    {
        var detector = new PathDetector(new FakeProbe(@"D:\work\app\Makefile"));
        Assert.Equal(new DetectedPath(DetectedKind.LocalOther, @"D:\work\app\Makefile"),
            Assert.Single(detector.DetectAll("Makefile", [@"D:\other", @"D:\work\app"])));
        Assert.DoesNotContain(detector.DetectAll("Makefile"), h => h.IsResolved);
        Assert.DoesNotContain(detector.DetectAll("Makefile", [@"D:\other"]), h => h.IsResolved);
    }

    [Fact]
    public void WorkingDirectoriesOfThisProcessTreeAreReadable()
    {
        // The test host is a child of this process's parent chain; reading our own parent must work.
        using var self = Process.GetCurrentProcess();
        var child = Process.Start(new ProcessStartInfo("cmd.exe", "/c ping -n 6 127.0.0.1 >nul")
        {
            WorkingDirectory = _home,
            UseShellExecute = false,
            CreateNoWindow = true,
        })!;
        try
        {
            IReadOnlyList<string> folders = [];
            for (var attempt = 0; attempt < 50 && !folders.Any(f => f.TrimEnd('\\').Equals(_home, StringComparison.OrdinalIgnoreCase)); attempt++)
            {
                Thread.Sleep(50);
                folders = SourceDirectories.WorkingDirectories(child.Id);
            }
            Assert.Contains(folders, f => f.TrimEnd('\\').Equals(_home, StringComparison.OrdinalIgnoreCase));
        }
        finally
        {
            try { child.Kill(entireProcessTree: true); }
            catch (InvalidOperationException) { }
            child.Dispose();
        }
    }

    // ---- 5. Everything --------------------------------------------------------------------------

    [Fact]
    public void EverythingRepliesAreParsedIntoFullPaths()
    {
        var reply = EverythingList((0u, "notes.md", @"D:\work\app"), (1u, "notes.md", @"D:\folders"), (0u, "root.md", "D:"));
        Assert.Equal([@"D:\work\app\notes.md", @"D:\root.md"], EverythingSearch.ParseList(reply, filesOnly: true));
        Assert.Equal(3, EverythingSearch.ParseList(reply, filesOnly: false)!.Count);
    }

    [Fact]
    public void MalformedEverythingRepliesAreRejected()
    {
        var reply = EverythingList((0u, "notes.md", @"D:\work"));
        Assert.Null(EverythingSearch.ParseList(reply[..20], filesOnly: true));
        // Claims more items than fit.
        var tooMany = (byte[])reply.Clone();
        BitConverter.GetBytes(1000u).CopyTo(tooMany, 20);
        Assert.Null(EverythingSearch.ParseList(tooMany, filesOnly: true));
        // A string offset outside the block.
        var badOffset = (byte[])reply.Clone();
        BitConverter.GetBytes(0x7FFFFFFFu).CopyTo(badOffset, 28 + 4);
        Assert.Null(EverythingSearch.ParseList(badOffset, filesOnly: true));
        // A string that never ends.
        var unterminated = reply[..^2];
        Assert.Null(EverythingSearch.ParseList(unterminated, filesOnly: true));
    }

    /// <summary>An EVERYTHING_IPC_LISTW block: 28-byte header, 12-byte items, then the strings.</summary>
    private static byte[] EverythingList(params (uint Flags, string Name, string Folder)[] items)
    {
        using var stream = new MemoryStream();
        using var writer = new BinaryWriter(stream, Encoding.Unicode);
        var count = (uint)items.Length;
        foreach (var value in new[] { 0u, count, count, 0u, count, count, 0u }) writer.Write(value);
        var offset = 28 + 12 * items.Length;
        var strings = new List<byte[]>();
        foreach (var (flags, name, folder) in items)
        {
            var nameBytes = Encoding.Unicode.GetBytes(name + "\0");
            var folderBytes = Encoding.Unicode.GetBytes(folder + "\0");
            writer.Write(flags);
            writer.Write((uint)offset);
            writer.Write((uint)(offset + nameBytes.Length));
            offset += nameBytes.Length + folderBytes.Length;
            strings.Add(nameBytes);
            strings.Add(folderBytes);
        }
        foreach (var bytes in strings) writer.Write(bytes);
        writer.Flush();
        return stream.ToArray();
    }

    [Fact]
    public async Task ACatalogAnswersWithoutWalkingAndSkipsBuildFoldersUnlessNothingElseMatches()
    {
        var real = File("home", "code", "app", "index.js");
        var built = File("home", "code", "app", "dist", "index.js");
        var vendored = File("home", "code", "app", "node_modules", "lib", "index.js");
        var gone = Path.Combine(_home, "code", "deleted", "index.js");
        var onlyBuilt = File("home", "code", "app", "dist", "only.js");
        var catalog = new FakeCatalog(name => name == "index.js" ? [built, vendored, gone, real] : name == "only.js" ? [onlyBuilt] : []);
        var resolver = Resolver([catalog]);

        // Build output, a blocked folder and a file that no longer exists are all left out.
        Assert.Equal(real, Assert.Single(await resolver.ResolveAsync("index.js")).Path);
        // Only inside a skipped folder: still better than "not found".
        Assert.Equal(onlyBuilt, Assert.Single(await resolver.ResolveAsync("only.js")).Path);
        // A catalog that can't answer (null) or doesn't know the name falls through to the walk.
        var walked = File("home", "Desktop", "walked.png");
        Assert.Equal(walked, Assert.Single(await Resolver([new FakeCatalog(_ => null), catalog]).ResolveAsync("walked.png")).Path);
    }

    [Fact]
    public async Task ACatalogHitIsReportedWithTheNameAsItIsOnDisk()
    {
        var actual = File("home", "Desktop", "SCRIPT-v2-ZH.md");
        var catalog = new FakeCatalog(_ => [Path.Combine(_desktop, "script-v2-zh.md")]);
        Assert.Equal(actual, Assert.Single(await Resolver([catalog]).ResolveAsync("script-v2-zh.md")).Path);
    }

    // ---- 6. Glance's own index ------------------------------------------------------------------

    [Fact]
    public void TheIndexFindsNamesUnderItsRootsWithTheWalkRules()
    {
        var a = File("home", "code", "app", "README.md");
        var b = File("home", "Desktop", "readme.md");
        File("home", "code", "app", "node_modules", "pkg", "README.md");
        File("home", "code", "app", "bin", "README.md");
        File("home", "code", "app", "app.dll");
        var makefile = File("home", "code", "app", "Makefile");

        using var index = new FileNameIndex([_home]);
        Assert.Null(index.Find("README.md", 10, CancellationToken.None)); // Not built yet: can't answer.
        index.Rebuild();
        Assert.True(index.IsReady);

        var found = index.Find("readme.MD", 10, CancellationToken.None)!;
        Assert.Equal(new[] { a, b }.Order(StringComparer.OrdinalIgnoreCase), found.Select(Path.GetFullPath).Order(StringComparer.OrdinalIgnoreCase),
            StringComparer.OrdinalIgnoreCase);
        Assert.Equal(makefile, Assert.Single(index.Find("Makefile", 10, CancellationToken.None)!));
        Assert.Empty(index.Find("app.dll", 10, CancellationToken.None)!);
        Assert.Empty(index.Find("nothing.md", 10, CancellationToken.None)!);
        Assert.Single(index.Find("README.md", 1, CancellationToken.None)!);
    }

    [Fact]
    public void TheIndexIsSavedAndLoadedForTheSameRootsOnly()
    {
        File("home", "code", "notes.md");
        var store = Path.Combine(_dir, "index.bin");
        using (var built = new FileNameIndex([_home], store)) built.Rebuild();
        Assert.True(System.IO.File.Exists(store));

        using var loaded = new FileNameIndex([_home], store);
        loaded.Start(TimeSpan.FromMinutes(10)); // Loads at once; the rebuild is far off.
        for (var wait = 0; wait < 100 && !loaded.IsReady; wait++) Thread.Sleep(20);
        Assert.Single(loaded.Find("notes.md", 10, CancellationToken.None)!);

        using var otherRoots = new FileNameIndex([_desktop], store);
        otherRoots.Start(TimeSpan.FromMinutes(10));
        Thread.Sleep(200);
        Assert.False(otherRoots.IsReady);
    }

    [Fact]
    public void NewFilesAreAddedToTheIndexAndDuplicatesAreNot()
    {
        using var index = new FileNameIndex([_home]);
        index.Rebuild();
        var path = Path.Combine(_home, "code", "new.md");
        index.AddFile(path);
        index.AddFile(path);
        index.AddFile(Path.Combine(_home, "code", "tool.dll"));
        Assert.Equal(path, Assert.Single(index.Find("new.md", 10, CancellationToken.None)!));
        Assert.Equal(1, index.FileCount);
    }

    [Fact]
    public void AFileCreatedAfterTheBuildIsFoundThroughChangeNotifications()
    {
        using var index = new FileNameIndex([_home]);
        index.Start(TimeSpan.Zero);
        for (var wait = 0; wait < 250 && !index.IsReady; wait++) Thread.Sleep(20);
        Assert.True(index.IsReady);

        var created = File("home", "code", "fresh", "just-written.md");
        IReadOnlyList<string>? found = [];
        for (var wait = 0; wait < 250 && (found = index.Find("just-written.md", 10, CancellationToken.None)) is not { Count: > 0 }; wait++)
            Thread.Sleep(20);
        Assert.Equal(created, Assert.Single(found!));
    }

    [Theory]
    [InlineData(@"D:\work\app\docs\a.md", true)]
    [InlineData(@"D:\work\app\node_modules\x\a.md", false)]
    [InlineData(@"D:\work\AppData\Local\a.md", false)]
    [InlineData(@"D:\work\.git\a.md", false)]
    [InlineData(@"D:\work\bin", true)] // The item itself may have any name; only the folders above it count.
    public void SearchablePathsHaveNoSkippedFolderOnTheWay(string path, bool expected) =>
        Assert.Equal(expected, FileNameIndex.IsSearchablePath(@"D:\work", path));

    [Theory]
    [InlineData("notes.md", true)]
    [InlineData("photo.PNG", true)]
    [InlineData("Makefile", true)]
    [InlineData(".gitignore", true)]
    [InlineData("app.dll", false)]
    [InlineData("data.unknownext", false)]
    public void OnlyNamesPeekCanAskForAreIndexed(string name, bool expected) =>
        Assert.Equal(expected, FileNameIndex.IsIndexedName(name));
}
