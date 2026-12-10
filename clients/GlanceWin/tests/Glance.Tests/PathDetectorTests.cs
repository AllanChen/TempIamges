using Glance.Core.Detection;
using Xunit;

namespace Glance.Tests;

/// <summary>In-memory file system so detection tests don't depend on the machine.</summary>
internal sealed class FakeProbe : IFileProbe
{
    private readonly HashSet<string> _files = new(StringComparer.OrdinalIgnoreCase);
    private readonly HashSet<string> _dirs = new(StringComparer.OrdinalIgnoreCase);

    public FakeProbe(params string[] paths)
    {
        foreach (var p in paths)
        {
            if (p.EndsWith('\\')) _dirs.Add(p.TrimEnd('\\'));
            else _files.Add(p);
        }
    }

    public string HomeDirectory => @"C:\Users\me";
    public bool FileExists(string path) => _files.Contains(path);
    public bool DirectoryExists(string path) => _dirs.Contains(path.TrimEnd('\\')) || (path.Length == 3 && path[1] == ':');
    public string ExpandEnvironmentVariables(string value) =>
        value.Replace("%USERPROFILE%", HomeDirectory, StringComparison.OrdinalIgnoreCase)
             .Replace("%APPDATA%", HomeDirectory + @"\AppData\Roaming", StringComparison.OrdinalIgnoreCase);
}

public sealed class PathDetectorTests
{
    private static IReadOnlyList<DetectedPath> Detect(string text, params string[] existing) =>
        new PathDetector(new FakeProbe(existing)).DetectAll(text);

    [Fact]
    public void LinkTextAndTargetCountOnce()
    {
        // macOS 7f399a7: "name.gif (folder/name.gif)" and "[name.gif](folder/name.gif)" resolve only the target.
        var target = System.IO.Path.Combine(@"C:" + System.IO.Path.DirectorySeparatorChar + "Users", "me", "assets", "demo.gif");
        Assert.Single(Detect("demo.gif (assets/demo.gif)", target));
        Assert.Single(Detect("[demo.gif](assets/demo.gif)", target));
        Assert.Equal(target, Detect("[demo.gif](assets/demo.gif)", target)[0].Value);
    }

    [Fact]
    public void DotInNameBeforeSpacedExtension()
    {
        // ".R" (R script) inside the name must not cut the path short; spaces before the real extension.
        const string file = @"D:\TempIamges\design\marketing\brand-assets\clipboard-DA224852-373C-472B-A405-9260B85880B6.Remove Objects.png";
        var quoted = Assert.Single(Detect($"PS D:\\> \"{file}\"", file));
        Assert.Equal(DetectedKind.LocalImage, quoted.Kind);
        Assert.Equal(file, quoted.Value);
        Assert.Equal(file, Assert.Single(Detect(file, file)).Value);
    }

    [Fact]
    public void RemoteImageUrl()
    {
        var hit = Assert.Single(Detect("look https://example.com/a/cat.png please"));
        Assert.Equal(DetectedKind.RemoteImage, hit.Kind);
        Assert.Equal("https://example.com/a/cat.png", hit.Value);
    }

    [Fact]
    public void UrlWithoutExtensionIsWebPage()
    {
        var hit = Assert.Single(Detect("see https://github.com/anthropics"));
        Assert.Equal(DetectedKind.WebPage, hit.Kind);
    }

    [Fact]
    public void RepairsMissingColonInScheme()
    {
        var hit = Assert.Single(Detect("https//example.com/x.jpg"));
        Assert.Equal(DetectedKind.RemoteImage, hit.Kind);
        Assert.StartsWith("https://", hit.Value);
    }

    [Fact]
    public void CdnQueryFormatAndBangSuffix()
    {
        Assert.Equal(DetectedKind.RemoteImage, Assert.Single(Detect("https://pbs.twimg.com/media/abc?format=jpg&name=large")).Kind);
        Assert.Equal(DetectedKind.RemoteImage, Assert.Single(Detect("https://sns-img.xhscdn.com/abc!nc_n_webp_mw_1")).Kind);
    }

    [Fact]
    public void BareDomainBecomesHttps()
    {
        var hit = Assert.Single(Detect("go to github.com/user/repo/readme.md now"));
        Assert.Equal(DetectedKind.RemoteMarkdown, hit.Kind);
        Assert.Equal("https://github.com/user/repo/readme.md", hit.Value);
    }

    [Fact]
    public void WindowsDrivePathWithSpacesAndParentheses()
    {
        const string path = @"C:\Users\me\Pictures\Trip 2024\photo (1).png";
        var hit = Assert.Single(Detect($"saved to {path}.", path));
        Assert.Equal(DetectedKind.LocalImage, hit.Kind);
        Assert.Equal(path, hit.Value);
    }

    [Fact]
    public void ForwardSlashDrivePathIsNormalized()
    {
        var hit = Assert.Single(Detect("C:/Users/me/notes.md", @"C:\Users\me\notes.md"));
        Assert.Equal(DetectedKind.LocalMarkdown, hit.Kind);
        Assert.Equal(@"C:\Users\me\notes.md", hit.Value);
    }

    [Fact]
    public void HomeAndEnvironmentPaths()
    {
        Assert.Equal(@"C:\Users\me\Desktop\a.pdf",
            Assert.Single(Detect(@"~\Desktop\a.pdf", @"C:\Users\me\Desktop\a.pdf")).Value);
        Assert.Equal(@"C:\Users\me\AppData\Roaming\x\log.txt",
            Assert.Single(Detect(@"%APPDATA%\x\log.txt", @"C:\Users\me\AppData\Roaming\x\log.txt")).Value);
    }

    [Fact]
    public void WslAndGitBashPathsMapToDrives()
    {
        Assert.Equal(@"D:\work\clip.mp4", Assert.Single(Detect("/mnt/d/work/clip.mp4", @"D:\work\clip.mp4")).Value);
        Assert.Equal(@"D:\work\clip.mp4", Assert.Single(Detect("/d/work/clip.mp4", @"D:\work\clip.mp4")).Value);
    }

    [Fact]
    public void FileUrl()
    {
        var hit = Assert.Single(Detect("file:///C:/Users/me/a%20b.png", @"C:\Users\me\a b.png"));
        Assert.Equal(DetectedKind.LocalImage, hit.Kind);
        Assert.Equal(@"C:\Users\me\a b.png", hit.Value);
    }

    [Fact]
    public void MissingAbsoluteFileIsNotAHit()
    {
        Assert.DoesNotContain(Detect(@"C:\nope\gone.png"), h => h.Kind == DetectedKind.LocalImage);
    }

    [Fact]
    public void LazyMatchExtendsPastDotFolders()
    {
        const string path = @"C:\Users\me\.config\settings.json";
        Assert.Equal(path, Assert.Single(Detect(path, path)).Value);
    }

    [Fact]
    public void RelativePathUnderHomeResolvesDirectly()
    {
        var hit = Assert.Single(Detect(@"Desktop\work\Guide.pdf", @"C:\Users\me\Desktop\work\Guide.pdf"));
        Assert.Equal(DetectedKind.LocalPdf, hit.Kind);
    }

    [Fact]
    public void UnknownRelativePathIsUnresolved()
    {
        var hit = Assert.Single(Detect("assets/img/logo.svg"));
        Assert.Equal(DetectedKind.UnresolvedRelativePath, hit.Kind);
        Assert.Equal("assets/img/logo.svg", hit.Value);
    }

    [Fact]
    public void DottedFolderNameIsRelativePathNotDomain()
    {
        var hit = Assert.Single(Detect("Glance.App/App.xaml"));
        Assert.Equal(DetectedKind.UnresolvedRelativePath, hit.Kind);
    }

    [Theory]
    [InlineData(@"● Update(src\Glance.App\Peek\MediaPreview.cs)", @"src\Glance.App\Peek\MediaPreview.cs")]
    [InlineData("Read(src/Glance.App/Peek/MediaPreview.cs)", "src/Glance.App/Peek/MediaPreview.cs")]
    public void AFolderNamedLikeAFormatDoesNotEndARelativePath(string text, string expected)
    {
        // ".App" is a known format, but here it is a folder on the way to the file.
        var hit = Assert.Single(Detect(text));
        Assert.Equal(new DetectedPath(DetectedKind.UnresolvedRelativePath, expected), hit);
    }

    [Fact]
    public void ARootedPathThroughAFolderNamedLikeAFormatReachesTheFile()
    {
        // A build output line: the folder "Glance.App" is not the hit, and not a name to search for either.
        const string dll = @"D:\repo\src\Glance.App\bin\Debug\net10.0-windows10.0.19041.0\win-x64\Glance.dll";
        Assert.Equal([new DetectedPath(DetectedKind.LocalOther, dll)], Detect(@"  Glance.App -> " + dll, dll, @"D:\repo\src\Glance.App\"));

        // The same for a file of a known format.
        const string cs = @"D:\repo\src\Glance.App\Peek\MediaPreview.cs";
        Assert.Equal(new DetectedPath(DetectedKind.LocalText, cs), Assert.Single(Detect("edited " + cs + " just now", cs)));
    }

    [Fact]
    public void AnExistingFileOfUnknownFormatIsFoundInsideOtherText()
    {
        const string dll = @"D:\repo\out\tool.dll";
        const string png = @"D:\repo\out\shot.png";
        var hits = Detect($"built {dll} and wrote {png}", dll, png);
        Assert.Equal([new DetectedPath(DetectedKind.LocalImage, png), new DetectedPath(DetectedKind.LocalOther, dll)], hits);
        // Not on disk: no guess.
        Assert.DoesNotContain(Detect($"built {dll}"), h => h.IsResolved);
        // A folder is still only offered when nothing else was found.
        Assert.Equal([new DetectedPath(DetectedKind.LocalImage, png)], Detect($@"in D:\repo\out see {png}", png, @"D:\repo\out\"));
    }

    [Fact]
    public void ANameWrappedOntoAnIndentedLineIsRejoined()
    {
        // PowerShell wraps a long name inside its column and indents the rest.
        const string row = "-a----         2026/12/3     20:19        2014736 clipboard-DA224852-373C-472B-A405-9260B85880B6.Remo\r\n"
                           + "                                                  ve Objects.png";
        Assert.Equal([new DetectedPath(DetectedKind.UnresolvedFilename, "clipboard-DA224852-373C-472B-A405-9260B85880B6.Remove Objects.png")],
            Detect(row));

        // Other rows of the same selection are untouched.
        var rows = Detect("-a----  2026/12/3  20:19  100 first.png\r\n" + row + "\r\n-a----  2026/12/3  20:19  200 last.md");
        Assert.Equal(["first.png", "clipboard-DA224852-373C-472B-A405-9260B85880B6.Remove Objects.png", "last.md"], rows.Select(r => r.Value));
    }

    [Fact]
    public void APathWrappedOntoAnIndentedLineIsRejoinedNextToPathsThatWereFound()
    {
        const string found = @"D:\tmp\resolver_head.txt";
        var hits = Detect("files: `clients\\GlanceWin\\src\\Glance.Core\\Search\\res\n  olver_mid.txt`, `" + found + "`", found);
        Assert.Equal(
            [new DetectedPath(DetectedKind.LocalText, found),
             new DetectedPath(DetectedKind.UnresolvedRelativePath, @"clients\GlanceWin\src\Glance.Core\Search\resolver_mid.txt")],
            hits);
    }

    [Fact]
    public void SeparateLinesAreNotJoinedIntoOneName()
    {
        // Not indented: two lines of a list, not one wrapped name.
        Assert.Equal(["notes.md"], Detect("my\nnotes.md").Select(r => r.Value));
        Assert.Equal(["a.png", "b.png"], Detect("a.png\n  b.png").Select(r => r.Value));
        // Indented, but the line before ends with a space: a new word, not the rest of one.
        Assert.Equal(["notes.md"], Detect("see \n  notes.md").Select(r => r.Value));
    }

    [Fact]
    public void BareFilenamePhraseStaysWhole()
    {
        // The shorter forms ("my photo.png", "photo.png") are FileNameResolver.SearchTerms' job (macOS ec38f5c).
        var hit = Assert.Single(Detect("please open my photo.png"));
        Assert.Equal(new DetectedPath(DetectedKind.UnresolvedFilename, "please open my photo.png"), hit);
    }

    [Theory]
    [InlineData(@"C:\work\notes.xyz", @"C:\work\notes.xyz")]
    [InlineData("\"C:\\work\\Makefile\"", @"C:\work\Makefile")]
    [InlineData(@"~\notes.xyz", @"C:\Users\me\notes.xyz")]
    [InlineData("file:///C:/work/notes.xyz", @"C:\work\notes.xyz")]
    public void ExactExistingFileOfUnknownFormatIsDetected(string selection, string path)
    {
        // macOS ec38f5c: a fully selected existing file is identified even if its format is unknown.
        var hit = Assert.Single(Detect(selection, path));
        Assert.Equal(new DetectedPath(DetectedKind.LocalOther, path), hit);
    }

    [Fact]
    public void UnknownFormatNeedsAnExistingFileAtAFullPath()
    {
        Assert.DoesNotContain(Detect(@"C:\work\notes.xyz"), h => h.IsResolved);
        // A full path inside other text says exactly which file is meant, so it counts too.
        Assert.Equal([new DetectedPath(DetectedKind.LocalOther, @"C:\work\notes.xyz")], Detect(@"see C:\work\notes.xyz", @"C:\work\notes.xyz"));
        // A bare name of unknown format in prose is still only a guess.
        Assert.DoesNotContain(Detect("see notes.qqq", @"C:\work\notes.qqq"), h => h.IsResolved);
    }

    [Theory]
    [InlineData("report.docm")]
    [InlineData("scene.blend")]
    [InlineData("layout.idml")]
    [InlineData("backup.xz")]
    public void FormatsWithArtworkAreRecognized(string name)
    {
        Assert.Equal(DetectedKind.LocalOther, Assert.Single(Detect(@"C:\work\" + name, @"C:\work\" + name)).Kind);
    }

    [Theory]
    [InlineData("-a----         2026/12/7     17:37          75481 SCRIPT-v2-ZH.md")]   // PowerShell dir
    [InlineData("-a----         12/7/2026   5:37 PM          75481 SCRIPT-v2-ZH.md")]
    [InlineData("2026/12/07  17:37            75,481 SCRIPT-v2-ZH.md")]                 // cmd dir
    [InlineData("-rw-r--r-- 1 yun 197615 75481 Dec  7  2025 SCRIPT-v2-ZH.md")]          // ls -l, older file
    [InlineData("-rw-r--r-- 1 yun 197615 75481 2026-12-07 17:37 SCRIPT-v2-ZH.md")]      // ls -l --time-style=long-iso
    public void DirectoryListingRowYieldsOnlyTheFileName(string row)
    {
        var hit = Assert.Single(Detect(row));
        Assert.Equal(new DetectedPath(DetectedKind.UnresolvedFilename, "SCRIPT-v2-ZH.md"), hit);
    }

    [Fact]
    public void DirectoryListingRowsKeepNamesWithSpacesAndDigits()
    {
        var hits = Detect("-a----  2026/12/7  17:37  75481 01 My Script.md\r\n-a----  2026/12/7  17:20  28741 SCRIPT-ZH.md");
        Assert.Equal(["01 My Script.md", "SCRIPT-ZH.md"], hits.Select(h => h.Value));
    }

    [Fact]
    public void LeadingNumberOutsideListingStaysInTheName()
    {
        Assert.Equal("01 Intro.mp4", Detect("01 Intro.mp4")[0].Value);
        // A PowerShell folder row has no size column to drop.
        Assert.Equal("01 Intro.mp4", Detect("d-----  2026/12/7  17:20  01 Intro.mp4")[0].Value);
    }

    [Fact]
    public void BareNameInsideResolvedPathIsNotDuplicated()
    {
        const string path = @"C:\Users\me\My Docs\a b.png";
        var hits = Detect(path, path);
        Assert.Single(hits);
    }

    [Fact]
    public void CommaSeparatedListSplits()
    {
        var hits = Detect(@"C:\a\x.png,C:\a\y.png", @"C:\a\x.png", @"C:\a\y.png");
        Assert.Equal(2, hits.Count);
    }

    [Fact]
    public void FolderFallbackTrimsTrailingWords()
    {
        var hit = Assert.Single(Detect(@"open C:\Users\me\Project Files now", @"C:\Users\me\Project Files\"));
        Assert.Equal(DetectedKind.LocalFolder, hit.Kind);
        Assert.Equal(@"C:\Users\me\Project Files", hit.Value);
    }

    [Fact]
    public void TypeScriptIsTextNotVideo()
    {
        Assert.Equal(DetectedKind.LocalText, Assert.Single(Detect(@"C:\src\app.ts", @"C:\src\app.ts")).Kind);
    }

    [Fact]
    public void EmptyAndPlainProse()
    {
        Assert.Empty(Detect("   "));
        // Like macOS, plain words become at most three extension-less search tokens.
        var prose = Detect("hello there, how are you");
        Assert.InRange(prose.Count, 1, 3);
        Assert.All(prose, h => Assert.Equal(DetectedKind.UnresolvedFilename, h.Kind));
    }

    [Theory]
    [InlineData(@"C:\a\photo.PNG", "png")]
    [InlineData("https://x.com/a/b.tar.gz", "gz")]
    [InlineData(@"C:\a\.gitignore", "")]
    [InlineData(@"C:\a\folder\", "")]
    [InlineData("noext", "")]
    public void ExtensionOf(string path, string expected) => Assert.Equal(expected, FileKinds.ExtensionOf(path));
}
