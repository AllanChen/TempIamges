"""Exercise the production cache paths with single-frame local PNGs. No app or window."""
import subprocess
import sys
import tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
path = root / "Glance/Sources/ImageLoader.swift"
source = path.read_text()
if "--baseline" in sys.argv:
    source = subprocess.check_output(["git", "show", "0fc515e:clients/macos/Glance/Sources/ImageLoader.swift"], cwd=root, text=True)

def section(a, b):
    i = source.index(a)
    return source[i:source.index(b, i)]

swift = """import AppKit
import ImageIO
import CryptoKit
enum AnimatedImage { static func decode(data: Data) -> NSImage? { nil } }
"""
swift += section("private struct LocalImageRevision" if "struct LocalImageRevision" in source else "class ImageLoader {", "    private let remoteLoadLock")
swift += section("    func invalidateImage(", "    /// Produce a small poster")
swift += section("    func loadFullResolutionImage(", "    func loadTechnicalMetadata(")
swift += section("    private func loadLocalImage(", "    private static func decodeFileImage")
swift += section("    static func decodeWithImageIO(from url:", "    private func decodeLocalImage")
swift += section("    private func cacheOriginal(", "    private func cost(")
swift += r'''
    // Exercise ImageIO and cache lookup, excluding network, UI scaling and Quick Look.
    private func decodeLocalImage(from url: URL, quickLookMaxDimension: CGFloat, maxPixel: Int? = nil,
                                  completion: @escaping (NSImage?) -> Void) {
        DispatchQueue.global().async { completion(Self.decodeWithImageIO(from: url, maxPixel: maxPixel)) }
    }
    private func loadRemoteCachedImage(from url: URL, cacheKey: NSString, fullResolution: Bool, completion: @escaping (NSImage?) -> Void) { fatalError() }
    private func resizeImage(_ image: NSImage, maxDimension: CGFloat) -> NSImage { image }
    private func cost(of image: NSImage) -> Int { 1 }
}
func digest(_ image: NSImage?) -> String {
    guard let cg = image?.cgImage(forProposedRect: nil, context: nil, hints: nil),
          let data = cg.dataProvider?.data else { return "missing" }
    return SHA256.hash(data: data as Data).description
}
let loader = ImageLoader()
let url = URL(fileURLWithPath: CommandLine.arguments[1])
let files = (0..<3).map { channel -> Data in
    let bitmap = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: 1024, pixelsHigh: 1024,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 4096, bitsPerPixel: 32)!
    let bytes = bitmap.bitmapData!
    memset(bytes, 0, 4096 * 1024)
    for offset in stride(from: 0, to: 4096 * 1024, by: 4) {
        bytes[offset + channel] = 255
        bytes[offset + 3] = 255
    }
    return bitmap.representation(using: .png, properties: [:])!
}
let length = files.map(\.count).max()!
let fixed = files.map { $0 + Data(count: length - $0.count) }
let date = Date(timeIntervalSince1970: 1700000000)
let loads = [loader.loadImage, loader.loadFullResolutionImage, loader.loadThumbnail]
let modes = ["peek","inspect","thumbnail"]
let limits: [Int?] = [800,nil,192]
let expected = limits.map { limit in fixed.map { digest(ImageLoader.decodeWithImageIO(data:$0,maxPixel:limit)) } }
precondition(expected.allSatisfy { Set($0).count == 3 && !$0.contains("missing") })
var failures = 0
func step(_ n: Int) {
    if n == 15 { print("failures \(failures)/15"); exit(failures == 0 ? 0 : 1) }
    let stage = n / 3, mode = n % 3
    let version = [0,1,2,0,1][stage]
    if mode == 0 {
        if stage == 3 { try! FileManager.default.removeItem(at: url) }
        else if stage != 1 {
            try! fixed[version].write(to:url)
            try! FileManager.default.setAttributes([.modificationDate:date],ofItemAtPath:url.path)
        } else {
            try! fixed[version].write(to:url, options:.atomic)
            try! FileManager.default.setAttributes([.modificationDate:date],ofItemAtPath:url.path)
        }
    }
    loads[mode](url) { image in
        let want = stage == 3 ? "missing" : expected[mode][version]
        let ok = digest(image) == want
        if !ok { failures += 1 }
        print(modes[mode], ["initial","atomic","same-size","deleted","recreated"][stage], ok ? "pass" : "FAIL")
        DispatchQueue.main.async { step(n+1) }
    }
}
step(0)
dispatchMain()
'''
with tempfile.TemporaryDirectory() as tmp:
    src = Path(tmp) / "probe.swift"
    src.write_text(swift)
    subprocess.run(["swift", str(src), str(Path(tmp) / "sample.png")], check=True, timeout=60)
