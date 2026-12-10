using System.Windows.Media;
using Glance.Core.Detection;
using Glance.Platform;
using Xunit;

namespace Glance.Tests;

public sealed class FileTypeArtworkTests
{
    [Fact]
    public void EveryArtworkNameDrawsWithoutLosingShapes()
    {
        // The SVGs are shared with macOS; a new icon that uses more of SVG than SvgSubset draws fails here.
        var names = FileKinds.Artwork.Values.Append(FileKinds.GenericArtwork).Distinct().ToList();
        Assert.Equal(23, names.Count);
        foreach (var name in names)
        {
            var image = Assert.IsType<DrawingImage>(FileTypeArtwork.Named(name));
            Assert.True(image.IsFrozen, name);
            Assert.Equal(32, image.Width, 3);
            Assert.Equal(32, image.Height, 3);
            // The viewBox rectangle plus at least one shape.
            Assert.True(((DrawingGroup)image.Drawing).Children.Count >= 2, name);
        }
    }

    [Fact]
    public void ArtworkIsChosenByExtensionWithAGenericFallback()
    {
        Assert.Same(FileTypeArtwork.Named("FileWord"), FileTypeArtwork.ForExtension("DOCX", genericFallback: false));
        Assert.Same(FileTypeArtwork.Named("FilePhotoshop"), FileTypeArtwork.ForExtension(".psd", genericFallback: false));
        Assert.Null(FileTypeArtwork.ForExtension("xyz", genericFallback: false));
        Assert.Same(FileTypeArtwork.Named(FileKinds.GenericArtwork), FileTypeArtwork.ForExtension("xyz", genericFallback: true));
    }

    [Theory]
    [InlineData("M7 2h12l7 7v19a2 2 0 0 1-2 2H7Z", "M 7 2 h 12 l 7 7 v 19 a 2 2 0 0 1 -2 2 H 7 Z")]
    [InlineData("a2 2 0 012 2", "a 2 2 0 0 1 2 2")]             // arc flags written without separators
    [InlineData("a1 1 0 10.5.5", "a 1 1 0 1 0 0.5 0.5")]
    [InlineData("M1.5.5-3-.25", "M 1.5 0.5 -3 -0.25")]           // "1.5.5" is two numbers
    [InlineData("m1e-2,3", "m 0.01 3")]
    public void CompactPathDataIsSeparatedForTheWpfParser(string svg, string expected)
    {
        Assert.Equal(expected, SvgSubset.NormalizePath(svg));
        // Path data starts with a move; the arc-only samples get one.
        var path = expected.StartsWith('M') || expected.StartsWith('m') ? expected : "M 0 0 " + expected;
        Assert.False(Geometry.Parse(path).Bounds.IsEmpty);
    }

    [Fact]
    public void TransformsApplyRightToLeft()
    {
        var point = SvgSubset.Transform("translate(10 0)scale(2)").Transform(new System.Windows.Point(1, 1));
        Assert.Equal(new System.Windows.Point(12, 2), point);
    }

    [Fact]
    public void UnsupportedSvgIsRejected()
    {
        Assert.Throws<FormatException>(() => SvgSubset.Render("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'><text>a</text></svg>"));
    }
}
