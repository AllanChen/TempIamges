using System;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Shapes;

namespace Glance.Setup.UI
{
    /// <summary>
    /// Absolute-position builders for the Figma frames. Every text box has the exact Figma frame
    /// (x, y, width, height) and centers its text inside it, so font metrics never move the layout.
    /// Colors come from Tokens.xaml by key.
    /// </summary>
    internal static class Ui
    {
        public static Brush B(string key) => (Brush)Application.Current.FindResource(key);

        public static Color C(string key) => (Color)Application.Current.FindResource(key);

        /// <summary>A token color at an opacity (Figma tints such as Info 7%).</summary>
        public static Brush Tint(string colorKey, double opacity)
        {
            var brush = new SolidColorBrush(C(colorKey)) { Opacity = opacity };
            brush.Freeze();
            return brush;
        }

        public static T Place<T>(Canvas parent, T element, double x, double y) where T : UIElement
        {
            Canvas.SetLeft(element, x);
            Canvas.SetTop(element, y);
            parent.Children.Add(element);
            return element;
        }

        public static TextBlock Label(Canvas parent, string text, double x, double y, double width, double height, double size,
                                      Brush brush, FontWeight weight, TextAlignment align = TextAlignment.Left, bool wrap = false)
        {
            var block = new TextBlock
            {
                Text = text,
                FontSize = size,
                FontWeight = weight,
                Foreground = brush,
                TextAlignment = align,
                TextWrapping = wrap ? TextWrapping.Wrap : TextWrapping.NoWrap,
                TextTrimming = TextTrimming.CharacterEllipsis,
                VerticalAlignment = wrap ? VerticalAlignment.Top : VerticalAlignment.Center,
                HorizontalAlignment = HorizontalAlignment.Stretch,
            };
            var frame = new Border { Width = width, Height = height, Child = block, ClipToBounds = false };
            Place(parent, frame, x, y);
            return block;
        }

        public static Border Box(Canvas parent, double x, double y, double width, double height, Brush? fill, double radius = 0,
                                 Brush? stroke = null, double strokeThickness = 1)
        {
            var box = new Border
            {
                Width = width,
                Height = height,
                Background = fill,
                CornerRadius = new CornerRadius(radius),
                BorderBrush = stroke,
                BorderThickness = stroke is null ? new Thickness(0) : new Thickness(strokeThickness),
                SnapsToDevicePixels = true,
            };
            return Place(parent, box, x, y);
        }

        public static Button Button(Canvas parent, string label, double x, double y, double width, bool primary, RoutedEventHandler click)
        {
            var button = new Button
            {
                Content = label,
                Width = width,
                Style = (Style)Application.Current.FindResource(primary ? "SetupPrimaryButton" : "SetupSecondaryButton"),
                IsDefault = primary,
            };
            button.Click += click;
            return Place(parent, button, x, y);
        }

        public static Path Check(Canvas parent, double boxX, double boxY, double boxSize, Brush stroke, double thickness)
        {
            // Same geometry as the Figma generator: a 9 × 6 tick on a 16 grid, centered in the box.
            var k = boxSize / 16;
            var path = new Path
            {
                Data = Geometry.Parse(FormattableString.Invariant($"M0,{3.2 * k} L{3.1 * k},{6 * k} L{9 * k},0")),
                Stroke = stroke,
                StrokeThickness = thickness,
                StrokeStartLineCap = PenLineCap.Round,
                StrokeEndLineCap = PenLineCap.Round,
                StrokeLineJoin = PenLineJoin.Round,
            };
            return Place(parent, path, boxX + (boxSize - 9 * k) / 2, boxY + (boxSize - 6 * k) / 2);
        }

        public static Ellipse Circle(Canvas parent, double x, double y, double size, Brush? fill, Brush? stroke = null, double thickness = 0)
        {
            var ellipse = new Ellipse { Width = size, Height = size, Fill = fill, Stroke = stroke, StrokeThickness = thickness };
            return Place(parent, ellipse, x, y);
        }

        /// <summary>The app icon frame closest to the requested size at the current DPI.</summary>
        public static Image AppIcon(Canvas parent, double x, double y, double size, double dpiScale)
        {
            var image = new Image { Width = size, Height = size, Source = IconFrame(size * dpiScale) };
            RenderOptions.SetBitmapScalingMode(image, BitmapScalingMode.HighQuality);
            return Place(parent, image, x, y);
        }

        public static BitmapSource IconFrame(double pixels)
        {
            var decoder = BitmapDecoder.Create(new Uri("pack://application:,,,/GlanceSetup;component/Assets/Glance.ico"),
                                               BitmapCreateOptions.None, BitmapCacheOption.OnLoad);
            var frames = decoder.Frames.OrderBy(f => f.PixelWidth).ToList();
            return frames.FirstOrDefault(f => f.PixelWidth >= pixels) ?? frames.Last();
        }

        /// <summary>Binds a glyph's color to its button's Foreground so hover states recolor it.</summary>
        public static void FollowButtonForeground(Shape shape, bool fill)
        {
            var binding = new Binding("Foreground") { RelativeSource = new RelativeSource(RelativeSourceMode.FindAncestor, typeof(Button), 1) };
            shape.SetBinding(fill ? Shape.FillProperty : Shape.StrokeProperty, binding);
        }
    }
}
