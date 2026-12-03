// Standalone non-UI check of selection routing and the actual SVG thumbnail pixels.
import AppKit

@main
struct SVGPreviewTests {
    static func main() throws {
        let fm = FileManager.default
        let dir = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        try fm.createDirectory(at: dir, withIntermediateDirectories: true)
        defer { try? fm.removeItem(at: dir) }

        let file = dir.appendingPathComponent("a.SVG")
        let source = """
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20">
          <rect width="20" height="20" fill="red"/>
        </svg>
        """
        try source.write(to: file, atomically: true, encoding: .utf8)
        let detector = PathDetector()
        for selection in ["a.SVG", file.path, file.absoluteString] {
            guard case .localImage(let found) = detector.detectAll(selection, contextDirectories: [dir]).first else {
                fatalError("SVG selection was not classified as a local image")
            }
            precondition(found.standardizedFileURL == file.standardizedFileURL)
        }
        guard let preview = SVGPreview.thumbnail(at: file, maxPixelSize: 160) else { fatalError("SVG did not render") }
        precondition(preview.bitmap.width == 160 && preview.bitmap.height == 80)
        precondition(preview.size == CGSize(width: 40, height: 20))
        let pixels = NSBitmapImageRep(cgImage: preview.bitmap)
        precondition((pixels.colorAt(x: 20, y: 40)?.redComponent ?? 0) > 0.9)
        precondition((pixels.colorAt(x: 20, y: 40)?.alphaComponent ?? 0) > 0.9)
        precondition((pixels.colorAt(x: 140, y: 40)?.alphaComponent ?? 1) < 0.01)

        let logo = URL(fileURLWithPath: "design/marketing/brand-assets/logo.svg")
        guard let brand = SVGPreview.thumbnail(at: logo, maxPixelSize: 800) else { fatalError("Project logo did not render") }
        precondition(brand.bitmap.width == 800 && brand.bitmap.height == 800)
        print("SVG selection, aspect ratio, transparency and project logo checks passed")
    }
}
