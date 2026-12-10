using System.Collections.Concurrent;
using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Windows;
using System.Windows.Media;
using System.Xml.Linq;
using Glance.Core.Detection;
using Glance.Core.Logging;

namespace Glance.Platform;

/// <summary>
/// The file-type artwork shared with macOS (<c>Assets.xcassets/FileTypes</c>, macOS ec38f5c):
/// the same SVGs, embedded and drawn as vector images. Credits ship as <c>FileIconCredits.txt</c>.
/// </summary>
public static class FileTypeArtwork
{
    private static readonly ConcurrentDictionary<string, ImageSource?> Cache = new(StringComparer.OrdinalIgnoreCase);

    /// <summary>
    /// Artwork for a file of this extension; the generic Glance file for an unknown format when
    /// <paramref name="genericFallback"/> is set. Frozen, safe on any thread.
    /// </summary>
    public static ImageSource? ForExtension(string extension, bool genericFallback)
    {
        if (FileKinds.Artwork.TryGetValue(extension.TrimStart('.'), out var name)) return Named(name);
        return genericFallback ? Named(FileKinds.GenericArtwork) : null;
    }

    public static ImageSource? Named(string name) => Cache.GetOrAdd(name, Load);

    private static ImageSource? Load(string name)
    {
        try
        {
            // Embedded under the macOS asset-catalog path: "Glance.FileTypes.<name>.imageset\icon.svg".
            var assembly = Assembly.GetExecutingAssembly();
            var resource = assembly.GetManifestResourceNames()
                .FirstOrDefault(n => n.StartsWith($"Glance.FileTypes.{name}.imageset", StringComparison.OrdinalIgnoreCase));
            using var stream = resource is null ? null : assembly.GetManifestResourceStream(resource);
            if (stream is null)
            {
                Log.Warning($"FileTypeArtwork: '{name}' is not embedded");
                return null;
            }
            using var reader = new StreamReader(stream, Encoding.UTF8);
            return SvgSubset.Render(reader.ReadToEnd());
        }
        catch (Exception ex) when (ex is FormatException or System.Xml.XmlException or InvalidOperationException or ArgumentException or IOException)
        {
            Log.Warning($"FileTypeArtwork: could not draw '{name}': {ex.Message}");
            return null;
        }
    }
}

/// <summary>
/// Draws the part of SVG the file-type artwork uses: <c>path</c>, <c>rect</c>, <c>circle</c> and
/// <c>g</c>; solid, linear and radial fills; strokes, opacity and transforms. Anything else is a
/// <see cref="FormatException"/>, so a new icon that needs more is noticed by the tests.
/// </summary>
internal static class SvgSubset
{
    private static readonly Regex TransformPart = new(@"([a-zA-Z]+)\s*\(([^)]*)\)", RegexOptions.CultureInvariant);
    private static readonly Regex UrlReference = new(@"^url\(\s*#([^)\s]+)\s*\)$", RegexOptions.CultureInvariant);

    private sealed record Style(Brush? Fill, Brush? Stroke, double StrokeWidth);

    public static DrawingImage Render(string svg)
    {
        var root = XDocument.Parse(svg).Root ?? throw new FormatException("empty SVG");
        var box = Numbers(Attribute(root, "viewBox") ?? throw new FormatException("viewBox is required"));
        if (box.Count != 4) throw new FormatException("viewBox needs four numbers");

        var gradients = root.Descendants().Where(e => e.Name.LocalName is "linearGradient" or "radialGradient")
            .Where(e => Attribute(e, "id") is not null)
            .ToDictionary(e => Attribute(e, "id")!, StringComparer.Ordinal);

        var drawing = new DrawingGroup();
        // Pins the image to the viewBox, so artwork that doesn't reach the edges keeps its margins.
        drawing.Children.Add(new GeometryDrawing(Brushes.Transparent, null, new RectangleGeometry(new Rect(box[0], box[1], box[2], box[3]))));
        DrawChildren(root, drawing, new Style(Brushes.Black, null, 1), gradients);
        drawing.ClipGeometry = new RectangleGeometry(new Rect(box[0], box[1], box[2], box[3]));

        var image = new DrawingImage(drawing);
        image.Freeze();
        return image;
    }

    private static void DrawChildren(XElement parent, DrawingGroup target, Style inherited, Dictionary<string, XElement> gradients)
    {
        foreach (var element in parent.Elements())
        {
            var name = element.Name.LocalName;
            if (name is "defs" or "linearGradient" or "radialGradient" or "title" or "desc") continue;

            var style = new Style(
                Attribute(element, "fill") is { } fill ? Paint(fill, gradients) : inherited.Fill,
                Attribute(element, "stroke") is { } stroke ? Paint(stroke, gradients) : inherited.Stroke,
                Attribute(element, "stroke-width") is { } width ? Number(width) : inherited.StrokeWidth);

            Drawing drawing;
            if (name == "g")
            {
                var group = new DrawingGroup();
                DrawChildren(element, group, style, gradients);
                drawing = group;
            }
            else
            {
                Geometry geometry = name switch
                {
                    "path" => Geometry.Parse((Attribute(element, "fill-rule") == "evenodd" ? "F0 " : "F1 ")
                                             + NormalizePath(Attribute(element, "d") ?? "")),
                    "rect" => new RectangleGeometry(
                        new Rect(Number(Attribute(element, "x") ?? "0"), Number(Attribute(element, "y") ?? "0"),
                            Number(Attribute(element, "width") ?? "0"), Number(Attribute(element, "height") ?? "0")),
                        Number(Attribute(element, "rx") ?? Attribute(element, "ry") ?? "0"),
                        Number(Attribute(element, "ry") ?? Attribute(element, "rx") ?? "0")),
                    "circle" => new EllipseGeometry(
                        new Point(Number(Attribute(element, "cx") ?? "0"), Number(Attribute(element, "cy") ?? "0")),
                        Number(Attribute(element, "r") ?? "0"), Number(Attribute(element, "r") ?? "0")),
                    _ => throw new FormatException($"unsupported SVG element <{name}>"),
                };
                var pen = style.Stroke is null ? null : new Pen(style.Stroke, style.StrokeWidth);
                drawing = new GeometryDrawing(style.Fill, pen, geometry);
            }

            var opacity = Attribute(element, "opacity") is { } o ? Number(o) : 1;
            var transform = Attribute(element, "transform") is { } t ? Transform(t) : (Matrix?)null;
            if (opacity < 1 || transform is not null)
            {
                var wrapper = drawing as DrawingGroup ?? new DrawingGroup { Children = { drawing } };
                wrapper.Opacity = opacity;
                if (transform is { } matrix) wrapper.Transform = new MatrixTransform(matrix);
                drawing = wrapper;
            }
            target.Children.Add(drawing);
        }
    }

    private static Brush? Paint(string value, Dictionary<string, XElement> gradients)
    {
        value = value.Trim();
        if (value == "none") return null;
        var reference = UrlReference.Match(value);
        if (!reference.Success) return new SolidColorBrush((Color)ColorConverter.ConvertFromString(value));
        if (!gradients.TryGetValue(reference.Groups[1].Value, out var gradient))
            throw new FormatException($"unknown gradient '{value}'");

        // A gradient takes what it doesn't state from the one it references (href).
        var chain = new List<XElement>();
        for (var e = gradient; e is not null && chain.Count < 8;)
        {
            chain.Add(e);
            var href = Attribute(e, "href")?.TrimStart('#');
            e = href is not null && gradients.TryGetValue(href, out var next) ? next : null;
        }
        string? Inherited(string name) => chain.Select(e => Attribute(e, name)).FirstOrDefault(v => v is not null);
        double Value(string name, double fallback) => Inherited(name) is { } v ? Number(v) : fallback;

        var stops = new GradientStopCollection();
        foreach (var stop in chain.Select(e => e.Elements().Where(s => s.Name.LocalName == "stop").ToList()).FirstOrDefault(s => s.Count > 0) ?? [])
        {
            var color = (Color)ColorConverter.ConvertFromString(Attribute(stop, "stop-color") ?? "black");
            if (Attribute(stop, "stop-opacity") is { } alpha) color.A = (byte)Math.Round(255 * Math.Clamp(Number(alpha), 0, 1));
            stops.Add(new GradientStop(color, Number(Attribute(stop, "offset") ?? "0")));
        }

        var absolute = Inherited("gradientUnits") == "userSpaceOnUse";
        GradientBrush brush;
        if (gradient.Name.LocalName == "linearGradient")
        {
            brush = new LinearGradientBrush(stops,
                new Point(Value("x1", 0), Value("y1", 0)), new Point(Value("x2", 1), Value("y2", 0)));
        }
        else
        {
            var center = new Point(Value("cx", 0.5), Value("cy", 0.5));
            var radius = Value("r", 0.5);
            brush = new RadialGradientBrush(stops)
            {
                Center = center,
                GradientOrigin = new Point(Value("fx", center.X), Value("fy", center.Y)),
                RadiusX = radius,
                RadiusY = radius,
            };
        }
        brush.MappingMode = absolute ? BrushMappingMode.Absolute : BrushMappingMode.RelativeToBoundingBox;
        if (Inherited("gradientTransform") is { } transform) brush.Transform = new MatrixTransform(Transform(transform));
        return brush;
    }

    /// <summary>"translate(0 .15)scale(.98886)": the rightmost transform applies to the shape first.</summary>
    internal static Matrix Transform(string value)
    {
        var result = Matrix.Identity;
        foreach (Match part in TransformPart.Matches(value))
        {
            var n = Numbers(part.Groups[2].Value);
            var step = Matrix.Identity;
            switch (part.Groups[1].Value)
            {
                case "translate" when n.Count is 1 or 2:
                    step.Translate(n[0], n.Count > 1 ? n[1] : 0);
                    break;
                case "scale" when n.Count is 1 or 2:
                    step.Scale(n[0], n.Count > 1 ? n[1] : n[0]);
                    break;
                case "rotate" when n.Count == 1:
                    step.Rotate(n[0]);
                    break;
                case "rotate" when n.Count == 3:
                    step.RotateAt(n[0], n[1], n[2]);
                    break;
                case "matrix" when n.Count == 6:
                    step = new Matrix(n[0], n[1], n[2], n[3], n[4], n[5]);
                    break;
                default:
                    throw new FormatException($"unsupported transform '{part.Value}'");
            }
            result = Matrix.Multiply(step, result);
        }
        return result;
    }

    /// <summary>
    /// Rewrites compact SVG path data ("a2 2 0 012 2", "1.5.5", "0-1") with every number and
    /// arc flag separated, which the WPF path parser requires.
    /// </summary>
    internal static string NormalizePath(string data)
    {
        var output = new StringBuilder(data.Length + data.Length / 2);
        var command = '\0';
        var argument = 0;
        var i = 0;
        while (i < data.Length)
        {
            var c = data[i];
            if (char.IsWhiteSpace(c) || c == ',')
            {
                i++;
                continue;
            }
            if (char.IsAsciiLetter(c) && c is not ('e' or 'E'))
            {
                if ("MmLlHhVvCcSsQqTtAaZz".IndexOf(c) < 0) throw new FormatException($"unsupported path command '{c}'");
                command = c;
                argument = 0;
                output.Append(' ').Append(c);
                i++;
                continue;
            }
            if (command == '\0') throw new FormatException("path data must start with a command");

            // Arc: rx ry rotation large-arc-flag sweep-flag x y — the two flags are single digits.
            if (command is 'A' or 'a' && argument % 7 is 3 or 4)
            {
                if (c is not ('0' or '1')) throw new FormatException("arc flag must be 0 or 1");
                output.Append(' ').Append(c);
                i++;
                argument++;
                continue;
            }

            var start = i;
            if (data[i] is '+' or '-') i++;
            var digits = 0;
            while (i < data.Length && char.IsAsciiDigit(data[i])) { i++; digits++; }
            if (i < data.Length && data[i] == '.')
            {
                i++;
                while (i < data.Length && char.IsAsciiDigit(data[i])) { i++; digits++; }
            }
            if (digits == 0) throw new FormatException($"unexpected '{c}' in path data");
            if (i < data.Length && data[i] is 'e' or 'E')
            {
                var mark = i++;
                if (i < data.Length && data[i] is '+' or '-') i++;
                var exponent = 0;
                while (i < data.Length && char.IsAsciiDigit(data[i])) { i++; exponent++; }
                if (exponent == 0) i = mark;
            }
            output.Append(' ').Append(Number(data[start..i]).ToString("R", CultureInfo.InvariantCulture));
            argument++;
        }
        return output.ToString().Trim();
    }

    private static List<double> Numbers(string value) =>
        value.Split([' ', ',', '\t', '\r', '\n'], StringSplitOptions.RemoveEmptyEntries).Select(Number).ToList();

    private static double Number(string value) =>
        double.Parse(value.Trim(), NumberStyles.Float, CultureInfo.InvariantCulture);

    /// <summary>Attribute by local name, so "href" also matches "xlink:href".</summary>
    private static string? Attribute(XElement element, string name) =>
        element.Attributes().FirstOrDefault(a => a.Name.LocalName == name && !a.IsNamespaceDeclaration)?.Value;
}
