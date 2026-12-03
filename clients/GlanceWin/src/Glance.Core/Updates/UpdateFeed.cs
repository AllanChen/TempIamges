using System.Text.Json;

namespace Glance.Core.Updates;

/// <summary>One Windows release offered by the update feed.</summary>
public sealed record UpdateRelease(Version Version, string DisplayVersion, Uri SetupUrl, long Bytes, string Sha256);

/// <summary>
/// The Windows update feed (https://glancepreview.com/updates/windows.json, written by
/// website/static/build.py from src/windows-release.json). The macOS client reads Sparkle's signed
/// appcast instead; this feed is plain JSON over HTTPS, so every field is validated strictly and
/// the installer is only accepted from the Glance download host with a matching size and SHA-256.
/// </summary>
public static class UpdateFeed
{
    public static readonly Uri Url = new("https://glancepreview.com/updates/windows.json");
    public const string DownloadHost = "downloads.glancepreview.com";

    /// <summary>Larger than any plausible installer; protects the download from a bad feed.</summary>
    public const long MaxBytes = 1024L * 1024 * 1024;

    /// <summary>Parses and validates the feed; null (with a reason) when it can't be trusted.</summary>
    public static UpdateRelease? Parse(string json, out string? problem)
    {
        problem = null;
        try
        {
            using var document = JsonDocument.Parse(json);
            var root = document.RootElement;
            var versionText = Text(root, "version");
            if (versionText is null || !TryParseVersion(versionText, out var version))
                return Fail(out problem, "bad version");
            if (!root.TryGetProperty("setup", out var setup) || setup.ValueKind != JsonValueKind.Object)
                return Fail(out problem, "missing setup");
            if (!Uri.TryCreate(Text(setup, "url"), UriKind.Absolute, out var url)
                || url.Scheme != Uri.UriSchemeHttps
                || !string.Equals(url.Host, DownloadHost, StringComparison.OrdinalIgnoreCase)
                || !url.IsDefaultPort
                || url.AbsolutePath != $"/windows/Glance-{versionText}-win-x64-Setup.exe")
                return Fail(out problem, "setup url is not a Glance download");
            if (!setup.TryGetProperty("bytes", out var bytesElement) || bytesElement.ValueKind != JsonValueKind.Number
                || !bytesElement.TryGetInt64(out var bytes)
                || bytes <= 0 || bytes > MaxBytes)
                return Fail(out problem, "bad setup size");
            var sha = Text(setup, "sha256");
            if (sha is null || sha.Length != 64 || !sha.All(c => c is >= '0' and <= '9' or >= 'a' and <= 'f'))
                return Fail(out problem, "bad setup sha256");
            return new UpdateRelease(version, versionText, url, bytes, sha);
        }
        catch (JsonException ex)
        {
            return Fail(out problem, "not JSON: " + ex.Message);
        }
    }

    /// <summary>"1.2.3" only (the format package.ps1 and build.py enforce).</summary>
    public static bool TryParseVersion(string text, out Version version)
    {
        version = new Version(0, 0, 0);
        var parts = text.Split('.');
        if (parts.Length != 3 || parts.Any(p => p.Length == 0 || p.Length > 9 || !p.All(char.IsAsciiDigit))) return false;
        version = new Version(int.Parse(parts[0]), int.Parse(parts[1]), int.Parse(parts[2]));
        return true;
    }

    /// <summary>True when <paramref name="release"/> is newer than the running <paramref name="current"/> version.</summary>
    public static bool IsNewer(UpdateRelease release, Version current) =>
        release.Version > new Version(current.Major, current.Minor, Math.Max(0, current.Build));

    private static string? Text(JsonElement element, string name) =>
        element.ValueKind == JsonValueKind.Object && element.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;

    private static UpdateRelease? Fail(out string? problem, string reason)
    {
        problem = reason;
        return null;
    }
}
