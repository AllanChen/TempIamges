using Glance.Core.Updates;
using Xunit;

namespace Glance.Tests;

public class UpdateFeedTests
{
    private const string Sha = "dbde1663add7fa32b9f99dd7ee153ba17e0b8f22d9d61f740aea3ba7ccbd2430";

    private static string Feed(string version = "0.1.2", string? url = null, string bytes = "97489920", string sha = Sha) =>
        "{\"version\": \"" + version + "\", \"setup\": {\"url\": \""
        + (url ?? $"https://downloads.glancepreview.com/windows/Glance-{version}-win-x64-Setup.exe")
        + "\", \"bytes\": " + bytes + ", \"sha256\": \"" + sha + "\"}}";

    [Fact]
    public void ParsesAValidFeed()
    {
        var release = UpdateFeed.Parse(Feed(), out var problem);
        Assert.Null(problem);
        Assert.NotNull(release);
        Assert.Equal(new Version(0, 1, 2), release.Version);
        Assert.Equal(97489920, release.Bytes);
        Assert.Equal(Sha, release.Sha256);
    }

    [Theory]
    [InlineData("http://downloads.glancepreview.com/windows/Glance-0.1.2-win-x64-Setup.exe")]
    [InlineData("https://evil.example.com/windows/Glance-0.1.2-win-x64-Setup.exe")]
    [InlineData("https://downloads.glancepreview.com.evil.com/windows/Glance-0.1.2-win-x64-Setup.exe")]
    [InlineData("https://downloads.glancepreview.com:8443/windows/Glance-0.1.2-win-x64-Setup.exe")]
    [InlineData("https://downloads.glancepreview.com/windows/Glance-0.1.1-win-x64-Setup.exe")]
    [InlineData("https://downloads.glancepreview.com/windows/Glance-0.1.2-win-x64.zip")]
    public void RejectsDownloadsOutsideTheGlanceHost(string url) =>
        Assert.Null(UpdateFeed.Parse(Feed(url: url), out _));

    [Theory]
    [InlineData("1.2", "1", Sha)]
    [InlineData("0.1.2", "0", Sha)]
    [InlineData("0.1.2", "-5", Sha)]
    [InlineData("0.1.2", "\"97489920\"", Sha)]
    [InlineData("0.1.2", "97489920", "DBDE1663ADD7FA32B9F99DD7EE153BA17E0B8F22D9D61F740AEA3BA7CCBD2430")]
    [InlineData("0.1.2", "97489920", "abc")]
    public void RejectsBadFields(string version, string bytes, string sha) =>
        Assert.Null(UpdateFeed.Parse(Feed(version, bytes: bytes, sha: sha), out _));

    [Theory]
    [InlineData("not json")]
    [InlineData("[]")]
    [InlineData("{\"version\": \"0.1.2\"}")]
    public void RejectsMalformedFeeds(string json) => Assert.Null(UpdateFeed.Parse(json, out _));

    [Theory]
    [InlineData("0.1.2", 0, 1, 1, true)]
    [InlineData("0.1.10", 0, 1, 9, true)]
    [InlineData("1.0.0", 0, 9, 9, true)]
    [InlineData("0.1.1", 0, 1, 1, false)]
    [InlineData("0.1.0", 0, 1, 1, false)]
    public void ComparesVersions(string feed, int major, int minor, int build, bool newer)
    {
        var release = UpdateFeed.Parse(Feed(feed), out _)!;
        // The assembly version has four parts (0.1.1.0); only the first three count.
        Assert.Equal(newer, UpdateFeed.IsNewer(release, new Version(major, minor, build, 0)));
    }
}
