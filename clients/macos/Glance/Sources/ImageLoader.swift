import AppKit
import AVFoundation
import CryptoKit
import ImageIO
import QuickLookThumbnailing
import UniformTypeIdentifiers

/// A successful HTTP status may still contain a login or error page.
enum RemoteImageResponse {
    static func isHTML(_ data: Data, mimeType: String? = nil) -> Bool {
        let mime = mimeType?.split(separator: ";", maxSplits: 1).first?
            .trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if mime == "text/html" || mime == "application/xhtml+xml" { return true }
        let prefix = Data(data.prefix(1024))
        let encoding: String.Encoding = prefix.starts(with: [0xff, 0xfe]) || prefix.starts(with: [0xfe, 0xff])
            ? .utf16 : .utf8
        guard let text = String(data: prefix, encoding: encoding)
            ?? String(data: prefix, encoding: .isoLatin1) else { return false }
        let start = text.trimmingCharacters(in: .whitespacesAndNewlines.union(CharacterSet(charactersIn: "\u{feff}")))
            .lowercased()
        return start.hasPrefix("<!doctype html") || start.hasPrefix("<html>")
            || start.hasPrefix("<html ") || start.hasPrefix("<html\n") || start.hasPrefix("<html\r")
    }

    static func isHTMLFile(_ url: URL) -> Bool {
        guard let file = try? FileHandle(forReadingFrom: url) else { return false }
        defer { try? file.close() }
        guard let prefix = try? file.read(upToCount: 1024) else { return false }
        return isHTML(prefix)
    }
}

/// Saves a pasted or typed image link into ~/Downloads/Glance, next to Widget
/// results, so the image can be found in Finder. Work runs off the main thread;
/// the completion is called on main with the saved file, or nil.
enum PastedImageDownloader {
    static var folder: URL {
        (FileManager.default.urls(for: .downloadsDirectory, in: .userDomainMask).first
            ?? URL(fileURLWithPath: NSHomeDirectory()).appendingPathComponent("Downloads"))
            .appendingPathComponent("Glance", isDirectory: true)
    }

    static func save(_ remoteURL: URL, completion: @escaping (URL?) -> Void) {
        var request = URLRequest(url: remoteURL)
        request.setValue("Glance/1.0", forHTTPHeaderField: "User-Agent")
        request.setValue("image/avif,image/webp,image/apng,image/png,image/*;q=0.8,*/*;q=0.5", forHTTPHeaderField: "Accept")
        URLSession.shared.downloadTask(with: request) { temporary, response, error in
            let finish = { (url: URL?) in DispatchQueue.main.async { completion(url) } }
            guard let temporary, error == nil,
                  (response as? HTTPURLResponse).map({ $0.statusCode < 400 }) ?? true,
                  !RemoteImageResponse.isHTMLFile(temporary) else {
                Logger.warning("PastedImageDownloader: could not download \(remoteURL.host ?? "link")")
                finish(nil); return
            }
            do {
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                let destination = uniqueDestination(for: remoteURL, response: response)
                try FileManager.default.moveItem(at: temporary, to: destination)
                finish(destination)
            } catch {
                Logger.warning("PastedImageDownloader: save failed: \(error.localizedDescription)")
                finish(nil)
            }
        }.resume()
    }

    private static func uniqueDestination(for url: URL, response: URLResponse?) -> URL {
        let suggested = response?.suggestedFilename.map { ($0 as NSString).deletingPathExtension } ?? ""
        let stem = url.deletingPathExtension().lastPathComponent
        var base = (stem.isEmpty || stem == "/" ? suggested : stem)
            .replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-")
        if base.isEmpty { base = "image" }
        let mimeExtension = response?.mimeType.flatMap { UTType(mimeType: $0)?.preferredFilenameExtension }
        let ext = url.pathExtension.isEmpty ? (mimeExtension ?? "jpg") : url.pathExtension.lowercased()
        var destination = folder.appendingPathComponent("\(base).\(ext)")
        var suffix = 2
        while FileManager.default.fileExists(atPath: destination.path) {
            destination = folder.appendingPathComponent("\(base) \(suffix).\(ext)")
            suffix += 1
        }
        return destination
    }
}

/// Persistent cache shared by remote images and videos. All filesystem and
/// download work stays off the main thread.
final class RemoteMediaDiskCache {
    static let shared = RemoteMediaDiskCache()

    private let queue = DispatchQueue(label: "com.glance.remote-media-cache", qos: .utility)
    private let directory: URL
    private let session: URLSession

    private init() {
        let base = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
        directory = base.appendingPathComponent(ClientEnvironment.appName).appendingPathComponent("RemoteMedia", isDirectory: true)
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 30
        config.timeoutIntervalForResource = 120
        session = URLSession(configuration: config)
    }

    func cachedURL(for remoteURL: URL, completion: @escaping (URL?) -> Void) {
        queue.async {
            let url = self.cacheURL(for: remoteURL)
            let exists = FileManager.default.fileExists(atPath: url.path)
            let invalid = exists && RemoteImageResponse.isHTMLFile(url)
            if invalid { try? FileManager.default.removeItem(at: url) }
            DispatchQueue.main.async { completion(exists && !invalid ? url : nil) }
        }
    }

    func store(_ data: Data, for remoteURL: URL, completion: ((URL?) -> Void)? = nil) {
        queue.async {
            guard !RemoteImageResponse.isHTML(data) else { completion?(nil); return }
            do {
                try FileManager.default.createDirectory(at: self.directory,
                                                        withIntermediateDirectories: true)
                let target = self.cacheURL(for: remoteURL)
                try data.write(to: target, options: .atomic)
                completion?(target)
            } catch {
                Logger.warning("Remote cache write failed: \(error.localizedDescription)")
                completion?(nil)
            }
        }
    }

    func downloadIfNeeded(_ remoteURL: URL, completion: ((URL?) -> Void)? = nil) {
        cachedURL(for: remoteURL) { [weak self] cached in
            if let cached {
                completion?(cached)
                return
            }
            guard let self else { completion?(nil); return }
            // Stream large videos to a temporary file instead of holding the
            // entire response in memory.
                var request = URLRequest(url: remoteURL)
                request.setValue("Glance/1.0", forHTTPHeaderField: "User-Agent")
                request.setValue("image/avif,image/webp,image/apng,image/png,image/*;q=0.8,*/*;q=0.5", forHTTPHeaderField: "Accept")
                self.session.downloadTask(with: request) { temporaryURL, response, error in
                guard let temporaryURL, error == nil,
                      (response as? HTTPURLResponse).map({ $0.statusCode < 400 }) ?? true else {
                    DispatchQueue.main.async { completion?(nil) }
                    return
                }
                do {
                    try FileManager.default.createDirectory(at: self.directory,
                                                            withIntermediateDirectories: true)
                    let target = self.cacheURL(for: remoteURL)
                    try? FileManager.default.removeItem(at: target)
                    try FileManager.default.moveItem(at: temporaryURL, to: target)
                    DispatchQueue.main.async { completion?(target) }
                } catch {
                    Logger.warning("Remote download cache failed: \(error.localizedDescription)")
                    DispatchQueue.main.async { completion?(nil) }
                }
            }.resume()
        }
    }

    func clear() {
        queue.async { try? FileManager.default.removeItem(at: self.directory) }
    }

    private func cacheURL(for remoteURL: URL) -> URL {
        let digest = SHA256.hash(data: Data(remoteURL.absoluteString.utf8))
            .map { String(format: "%02x", $0) }.joined()
        let ext = Self.inferredExtension(for: remoteURL)
        return directory.appendingPathComponent(ext.isEmpty ? digest : "\(digest).\(ext)")
    }

    private static func inferredExtension(for url: URL) -> String {
        let pathExtension = url.pathExtension.lowercased()
        if !pathExtension.isEmpty { return pathExtension }
        let query = url.query?.lowercased() ?? ""
        let patterns = [
            #"(?:^|[&/])(?:format|fm|ext)[=/]([a-z0-9]+)"#,
            #"(?:^|[&/])(?:format|fm|ext)=([a-z0-9]+)"#,
        ]
        for pattern in patterns {
            guard let regex = try? NSRegularExpression(pattern: pattern),
                  let match = regex.firstMatch(in: query, range: NSRange(query.startIndex..., in: query)),
                  let range = Range(match.range(at: 1), in: query) else { continue }
            return String(query[range])
        }
        return PathDetector.extensionFromBangSuffix(of: url.path)
    }
}

struct MediaInfo {
    let url: URL
    let isLocal: Bool
    let kind: Kind
    var dimensions: CGSize?
    var fileSize: Int64?       // bytes, only set for local
    var duration: TimeInterval? // seconds, only set for video
    /// Short human-readable hint about WHERE the file lives — used to
    /// disambiguate when multiple Spotlight matches share a filename.
    /// e.g. "~/Desktop/work". Rendered in the tile's metadata overlay.
    var disambiguationHint: String? = nil
    /// The raw search token (e.g. bare filename) that led to this tile.
    /// Used by the loading/failure UI so the user knows what is being
    /// searched for.
    var searchToken: String? = nil
    var sourceAppName: String? = nil
    var applicationIcon: NSImage? = nil

    enum Kind { case image, video, markdown, text, pdf, webPage, other, folder }

    /// Search placeholders and in-memory previews have no original file to select.
    var revealURL: URL? {
        isLocal && url.isFileURL && searchToken == nil ? url : nil
    }

    var filename: String { url.lastPathComponent }
    var formatName: String { (filename as NSString).pathExtension.uppercased() }
    var isVideo: Bool    { kind == .video }
    var isMarkdown: Bool { kind == .markdown }
    var isText: Bool     { kind == .text }
    var isPDF: Bool      { kind == .pdf }
    var isWebPage: Bool  { kind == .webPage }
    var isOther: Bool    { kind == .other }
    var isFolder: Bool   { kind == .folder }
    /// True for kinds that have no inline preview — clicking the tile opens
    /// them in a separate viewer window instead.
    var opensInViewer: Bool {
        kind == .markdown || kind == .text || kind == .webPage || kind == .pdf
    }
    var hasIconContent: Bool {
        opensInViewer || kind == .other || kind == .folder
    }

    static func from(_ path: DetectedPath) -> MediaInfo? {
        switch path {
        case .localImage(let url):     return MediaInfo(url: url, isLocal: true,  kind: .image)
        case .remoteImage(let url):    return MediaInfo(url: url, isLocal: false, kind: .image)
        case .localVideo(let url):     return MediaInfo(url: url, isLocal: true,  kind: .video)
        case .remoteVideo(let url):    return MediaInfo(url: url, isLocal: false, kind: .video)
        case .localMarkdown(let url):  return MediaInfo(url: url, isLocal: true,  kind: .markdown)
        case .remoteMarkdown(let url): return MediaInfo(url: url, isLocal: false, kind: .markdown)
        case .localText(let url):      return MediaInfo(url: url, isLocal: true,  kind: .text)
        case .remoteText(let url):     return MediaInfo(url: url, isLocal: false, kind: .text)
        case .localPDF(let url):       return MediaInfo(url: url, isLocal: true,  kind: .pdf)
        case .remotePDF(let url):      return MediaInfo(url: url, isLocal: false, kind: .pdf)
        case .webPage(let url):        return MediaInfo(url: url, isLocal: false, kind: .webPage)
        case .localOther(let url):     return MediaInfo(url: url, isLocal: true,  kind: .other)
        case .remoteOther(let url):    return MediaInfo(url: url, isLocal: false, kind: .other)
        case .localFolder(let url):    return MediaInfo(url: url, isLocal: true,  kind: .folder)
        case .unresolvedFilename, .unresolvedRelativePath, .invalid: return nil
        }
    }
}

struct ImageTechnicalMetadata {
    var colorSpace: String?
    var bitDepth: Int?
    var hasAlpha: Bool?
}

enum LoadedMedia {
    case image(NSImage, MediaInfo)
    case video(URL, naturalSize: CGSize, MediaInfo)
    /// Markdown/webpage tiles don't load inline content; the placeholder is
    /// rendered in the tile, and clicking opens the viewer window.
    case openable(MediaInfo)

    var info: MediaInfo {
        switch self {
        case .image(_, let i): return i
        case .video(_, _, let i): return i
        case .openable(let i): return i
        }
    }

    var naturalSize: CGSize {
        switch self {
        case .image(let img, _): return img.size
        case .video(_, let size, _): return size
        case .openable: return CGSize(width: 320, height: 200)
        }
    }
}

// Capture the target (including symlink replacements) with nanosecond precision.
// ctime also changes when a writer restores the old modification time.
private struct LocalImageRevision: Equatable {
    private let device: dev_t
    private let inode: ino_t
    private let size: off_t
    private let modified, changed: timespec

    init?(_ url: URL) {
        var value = stat()
        guard url.withUnsafeFileSystemRepresentation({ path in
            guard let path else { return false }
            return stat(path, &value) == 0
        }) else { return nil }
        device = value.st_dev
        inode = value.st_ino
        size = value.st_size
        modified = value.st_mtimespec
        changed = value.st_ctimespec
    }

    static func == (a: Self, b: Self) -> Bool {
        a.device == b.device && a.inode == b.inode && a.size == b.size &&
        a.modified.tv_sec == b.modified.tv_sec && a.modified.tv_nsec == b.modified.tv_nsec &&
        a.changed.tv_sec == b.changed.tv_sec && a.changed.tv_nsec == b.changed.tv_nsec
    }
}

private final class ImageCacheEntry {
    let image: NSImage
    let revision: LocalImageRevision?
    init(_ image: NSImage, revision: LocalImageRevision? = nil) {
        self.image = image
        self.revision = revision
    }
}

class ImageLoader {
    private let imageCache = NSCache<NSString, ImageCacheEntry>()
    private let folderThumbnailCache = NSCache<NSString, ImageCacheEntry>()
    private let videoThumbnailCache = NSCache<NSString, NSImage>()
    private let originalImageCache = NSCache<NSString, ImageCacheEntry>()
    private let maxCacheSize: Int = 50 * 1024 * 1024
    private let maxOriginalCacheSize: Int = 300 * 1024 * 1024
    private let loadSemaphore = DispatchSemaphore(value: 2)
    private let remoteLoadLock = NSLock()
    private var remoteLoads: [String: [(NSImage?) -> Void]] = [:]
    private lazy var remoteSession: URLSession = {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 10
        config.timeoutIntervalForResource = 10
        config.httpCookieAcceptPolicy = .never
        config.httpShouldSetCookies = false
        return URLSession(configuration: config)
    }()

    init() {
        imageCache.totalCostLimit = maxCacheSize
        folderThumbnailCache.totalCostLimit = 16 * 1024 * 1024
        originalImageCache.totalCostLimit = maxOriginalCacheSize
        videoThumbnailCache.totalCostLimit = 24 * 1024 * 1024
    }

    /// Streams results back as each item finishes. `onProgress(i, nil)` means
    /// item `i` failed to load. `onComplete` fires once all items are done.
    func loadMedia(
        from paths: [DetectedPath],
        onProgress: @escaping (_ index: Int, _ loaded: LoadedMedia?) -> Void,
        onComplete: @escaping () -> Void
    ) {
        guard !paths.isEmpty else {
            onComplete()
            return
        }
        let group = DispatchGroup()

        for (i, path) in paths.enumerated() {
            guard var info = MediaInfo.from(path) else { continue }
            group.enter()
            let url = info.url
            let beginLoad: (MediaInfo) -> Void = { info in
            switch path {
            case .localImage, .remoteImage:
                self.loadImage(from: url) { image in
                    guard let img = image else {
                        DispatchQueue.main.async {
                            onProgress(i, nil); group.leave()
                        }
                        return
                    }
                    var i2 = info
                    i2.dimensions = url.isFileURL ? img.size : (self.originalImageCache.object(forKey: url.absoluteString as NSString)?.image.size ?? img.size)
                    DispatchQueue.main.async {
                        onProgress(i, .image(img, i2)); group.leave()
                    }
                }
            case .localVideo, .remoteVideo:
                self.probeVideo(url: url) { size, duration in
                    guard let s = size else {
                        DispatchQueue.main.async {
                            onProgress(i, nil); group.leave()
                        }
                        return
                    }
                    var i2 = info
                    i2.dimensions = s
                    i2.duration = duration
                    DispatchQueue.main.async {
                        onProgress(i, .video(url, naturalSize: s, i2)); group.leave()
                    }
                }
            case .localMarkdown, .remoteMarkdown,
                 .localText, .remoteText,
                 .localPDF, .remotePDF,
                 .localOther, .remoteOther,
                 .localFolder,
                 .webPage:
                // No async work — the tile shows a placeholder icon and the
                // content is fetched only when the user clicks to open it
                // (or, for .other, when they reveal it in Finder).
                DispatchQueue.main.async {
                    onProgress(i, .openable(info)); group.leave()
                }
            case .unresolvedFilename, .unresolvedRelativePath, .invalid:
                // These should be filtered out by AppDelegate before reaching
                // the loader (unresolved cases go through FileNameResolver
                // first, and .invalid never has a usable URL).
                group.leave()
            }
            }
            if info.isLocal {
                DispatchQueue.global(qos: .utility).async { [weak self] in
                    info.fileSize = self?.fileSize(at: url.path)
                    if info.isOther && url.pathExtension.lowercased() == "app" {
                        info.applicationIcon = NSWorkspace.shared.icon(forFile: url.path)
                    }
                    beginLoad(info)
                }
            } else {
                beginLoad(info)
            }
        }
        group.notify(queue: .main) { onComplete() }
    }

    private func fileSize(at path: String) -> Int64? {
        guard let attrs = try? FileManager.default.attributesOfItem(atPath: path) else {
            return nil
        }
        return (attrs[.size] as? NSNumber)?.int64Value
    }

    private func probeVideo(url: URL, completion: @escaping (CGSize?, TimeInterval?) -> Void) {
        let asset = AVURLAsset(url: url)
        asset.loadValuesAsynchronously(forKeys: ["tracks", "duration"]) {
            var error: NSError?
            guard asset.statusOfValue(forKey: "tracks", error: &error) == .loaded,
                  let track = asset.tracks(withMediaType: .video).first else {
                DispatchQueue.main.async { completion(nil, nil) }
                return
            }
            let raw = track.naturalSize.applying(track.preferredTransform)
            let size = CGSize(width: abs(raw.width), height: abs(raw.height))
            let dur = CMTimeGetSeconds(asset.duration)
            DispatchQueue.main.async {
                completion(size, dur.isFinite && dur > 0 ? dur : nil)
            }
        }
    }

    /// A local export may replace an image that this loader has already decoded.
    func invalidateImage(at url: URL) {
        for candidate in [url, url.standardizedFileURL] {
            let key = candidate.absoluteString as NSString
            imageCache.removeObject(forKey: key)
            originalImageCache.removeObject(forKey: key)
            folderThumbnailCache.removeObject(forKey: key)
        }
    }

    func loadImage(from url: URL, completion: @escaping (NSImage?) -> Void) {
        let cacheKey = url.absoluteString as NSString

        if url.isFileURL {
            loadLocalImage(from: url, cache: imageCache, dimension: 1600, maxPixel: 800, completion: completion)
        } else if let cached = imageCache.object(forKey: cacheKey) {
            completion(cached.image)
        } else {
            loadRemoteCachedImage(from: url, cacheKey: cacheKey, fullResolution: false,
                                  completion: completion)
        }
    }

    /// Home's 84-point folder tiles need only a Retina-sized decode. Keep
    /// these separate from the 800-pixel preview cache used by Image Inspect.
    func loadThumbnail(from url: URL, completion: @escaping (NSImage?) -> Void) {
        loadLocalImage(from: url, cache: folderThumbnailCache, dimension: 192, maxPixel: 192, completion: completion)
    }

    /// Produce a small poster for Recent and Preview History without decoding
    /// video on the main thread. WebM needs the same ffmpeg path as Video Inspect.
    func loadVideoThumbnail(from url: URL, completion: @escaping (NSImage?) -> Void) {
        let key = url.absoluteString as NSString
        if let cached = videoThumbnailCache.object(forKey: key) {
            DispatchQueue.main.async { completion(cached) }
            return
        }

        func finish(_ image: NSImage?) {
            if let image {
                videoThumbnailCache.setObject(image, forKey: key, cost: 320 * 240 * 4)
            }
            DispatchQueue.main.async { completion(image) }
        }

        func generateNative(from source: URL, fallback: @escaping () -> Void) {
            let generator = AVAssetImageGenerator(asset: AVURLAsset(url: source))
            generator.appliesPreferredTrackTransform = true
            generator.maximumSize = CGSize(width: 320, height: 240)
            let time = CMTime(seconds: 0.5, preferredTimescale: 600)
            generator.generateCGImagesAsynchronously(forTimes: [NSValue(time: time)]) { [generator] _, cgImage, _, _, _ in
                _ = generator // Keep the image generator alive until its callback.
                guard let cgImage else { fallback(); return }
                finish(NSImage(cgImage: cgImage,
                               size: NSSize(width: cgImage.width, height: cgImage.height)))
            }
        }

        func generateWithFFmpeg(from source: URL, fallback: @escaping () -> Void) {
            WebMVideoView.generateThumbnail(from: source) { image in
                if let image { finish(image) } else { fallback() }
            }
        }

        if url.isFileURL {
            if ["webm", "mkv", "avi"].contains(url.pathExtension.lowercased()) {
                generateWithFFmpeg(from: url) {
                    generateNative(from: url) { finish(nil) }
                }
            } else {
                generateNative(from: url) {
                    generateWithFFmpeg(from: url) { finish(nil) }
                }
            }
        } else {
            // Remote MP4/MOV assets can provide a frame through range requests.
            // If that fails, use a copy that Video Inspect already cached.
            generateNative(from: url) {
                RemoteMediaDiskCache.shared.cachedURL(for: url) { cached in
                    guard let cached else { finish(nil); return }
                    generateWithFFmpeg(from: cached) {
                        generateNative(from: cached) { finish(nil) }
                    }
                }
            }
        }
    }

    /// Inspect must validate its own full-resolution entry, independently of Peek.
    func loadFullResolutionImage(from url: URL, completion: @escaping (NSImage?) -> Void) {
        let cacheKey = url.absoluteString as NSString
        if url.isFileURL {
            loadLocalImage(from: url, cache: originalImageCache, dimension: 4096, maxPixel: nil, completion: completion)
        } else if let cached = originalImageCache.object(forKey: cacheKey) {
            completion(cached.image)
        } else {
            loadRemoteCachedImage(from: url, cacheKey: cacheKey, fullResolution: true) { [weak self] image in
                guard let self = self, let image = image else {
                    completion(nil)
                    return
                }
                DispatchQueue.global(qos: .userInitiated).async {
                    let preview = self.resizeImage(image, maxDimension: 800)
                    self.imageCache.setObject(ImageCacheEntry(preview), forKey: cacheKey, cost: self.cost(of: preview))
                    DispatchQueue.main.async { completion(image) }
                }
            }
        }
    }

    func loadTechnicalMetadata(from url: URL,
                               completion: @escaping (ImageTechnicalMetadata) -> Void) {
        DispatchQueue.global(qos: .utility).async {
            var metadata = ImageTechnicalMetadata()
            if let source = CGImageSourceCreateWithURL(url as CFURL, nil),
               let props = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any] {
                metadata.colorSpace = props[kCGImagePropertyColorModel] as? String
                metadata.bitDepth = props[kCGImagePropertyDepth] as? Int
                metadata.hasAlpha = props[kCGImagePropertyHasAlpha] as? Bool
            }
            DispatchQueue.main.async { completion(metadata) }
        }
    }

    func loadFileSize(from url: URL, completion: @escaping (Int64?) -> Void) {
        guard url.isFileURL else {
            completion(nil)
            return
        }
        DispatchQueue.global(qos: .utility).async { [weak self] in
            let size = self?.fileSize(at: url.path)
            DispatchQueue.main.async { completion(size) }
        }
    }

    private func loadLocalImage(from url: URL, cache: NSCache<NSString, ImageCacheEntry>,
                                dimension: CGFloat, maxPixel: Int?, retry: Bool = true,
                                completion: @escaping (NSImage?) -> Void) {
        let queue = DispatchQueue.global(qos: .userInitiated)
        queue.async {
            let key = url.absoluteString as NSString
            guard let before = LocalImageRevision(url) else {
                DispatchQueue.main.async { completion(nil) }
                return
            }
            if let hit = cache.object(forKey: key), hit.revision == before {
                DispatchQueue.main.async { completion(hit.image) }
                return
            }
            self.decodeLocalImage(from: url, quickLookMaxDimension: dimension, maxPixel: maxPixel) { image in
                queue.async {
                    let output = image.map { maxPixel == 800 ? self.resizeImage($0, maxDimension: 800) : $0 }
                    guard LocalImageRevision(url) == before else {
                        if retry {
                            self.loadLocalImage(from: url, cache: cache, dimension: dimension,
                                                maxPixel: maxPixel, retry: false, completion: completion)
                        } else {
                            DispatchQueue.main.async { completion(nil) }
                        }
                        return
                    }
                    if let output {
                        cache.setObject(ImageCacheEntry(output, revision: before), forKey: key, cost: self.cost(of: output))
                    }
                    DispatchQueue.main.async { completion(output) }
                }
            }
        }
    }

    private static func decodeFileImage(at url: URL, maxPixel: Int?) -> NSImage? {
        if let maxPixel, let svg = SVGPreview.thumbnail(at: url, maxPixelSize: maxPixel) {
            return NSImage(cgImage: svg.bitmap, size: svg.size)
        }
        return decodeWithImageIO(from: url, maxPixel: maxPixel) ?? NSImage(contentsOf: url)
    }

    /// Decodes an image with ImageIO on the calling thread, which must not be the
    /// main thread. `NSImage(contentsOf:)` is lazy: it returns at once and the
    /// real decode happens the first time the image is drawn — on the main
    /// thread — so a large HEIC, TIFF or PNG froze the whole app when opened.
    /// ShouldCacheImmediately forces the decode here instead. `maxPixel` caps
    /// the longest side (nil = full size). Animations retain their encoded frames;
    /// unsupported multi-image files fall back to NSImage.
    static func decodeWithImageIO(from url: URL, maxPixel: Int?) -> NSImage? {
        guard let source = CGImageSourceCreateWithURL(url as CFURL, [kCGImageSourceShouldCache: false] as CFDictionary) else { return nil }
        if CGImageSourceGetCount(source) > 1, let data = try? Data(contentsOf: url, options: .mappedIfSafe),
           let animated = AnimatedImage.decode(data: data) { return animated }
        return decodeWithImageIO(source: source, maxPixel: maxPixel)
    }

    static func decodeWithImageIO(data: Data, maxPixel: Int?) -> NSImage? {
        guard let source = CGImageSourceCreateWithData(data as CFData, [kCGImageSourceShouldCache: false] as CFDictionary) else { return nil }
        if CGImageSourceGetCount(source) > 1, let animated = AnimatedImage.decode(data: data) { return animated }
        return decodeWithImageIO(source: source, maxPixel: maxPixel)
    }

    private static func decodeWithImageIO(source: CGImageSource, maxPixel: Int?) -> NSImage? {
        guard CGImageSourceGetCount(source) == 1,
              let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
              let width = properties[kCGImagePropertyPixelWidth] as? Int,
              let height = properties[kCGImagePropertyPixelHeight] as? Int,
              width > 0, height > 0 else { return nil }
        let longest = max(width, height)
        let target = min(maxPixel ?? longest, longest)
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,   // EXIF orientation, as NSImage applies it
            kCGImageSourceShouldCacheImmediately: true,          // decode now, on this thread
            kCGImageSourceThumbnailMaxPixelSize: target
        ]
        guard let cgImage = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary) else { return nil }
        // Keep NSImage's logical size: a 144 dpi Retina screenshot is half as many
        // points as pixels, and window fitting depends on that.
        let dpi = (properties[kCGImagePropertyDPIWidth] as? Double) ?? 72
        let scale = dpi > 0 ? 72 / dpi : 1
        let size = maxPixel == nil || target == longest
            ? NSSize(width: CGFloat(cgImage.width) * scale, height: CGFloat(cgImage.height) * scale)
            : NSSize(width: cgImage.width, height: cgImage.height)
        return NSImage(cgImage: cgImage, size: size)
    }

    private func decodeLocalImage(from url: URL, quickLookMaxDimension: CGFloat, maxPixel: Int? = nil,
                                  completion: @escaping (NSImage?) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self else { completion(nil); return }
            guard FileManager.default.fileExists(atPath: url.path) else {
                completion(nil)
                return
            }
            self.loadSemaphore.wait()
            let image = Self.decodeFileImage(at: url, maxPixel: maxPixel)
            self.loadSemaphore.signal()
            if let image {
                completion(image)
                return
            }

            let request = QLThumbnailGenerator.Request(
                fileAt: url,
                size: CGSize(width: quickLookMaxDimension, height: quickLookMaxDimension),
                scale: 1,
                // Never accept the generic file icon as a successful image
                // preview when no decoder is available.
                representationTypes: .thumbnail
            )
            QLThumbnailGenerator.shared.generateBestRepresentation(for: request) { thumbnail, error in
                if let error {
                    Logger.info("Quick Look image fallback failed for \(Logger.redact(url.lastPathComponent)): \(error.localizedDescription)")
                }
                completion(thumbnail?.nsImage)
            }
        }
    }

    private func loadRemoteImage(from url: URL, cacheKey: NSString, completion: @escaping (NSImage?) -> Void) {
        loadRemoteOriginal(from: url, cacheKey: cacheKey) { [weak self] image in
            guard let self = self, let image = image else {
                completion(nil)
                return
            }
            DispatchQueue.global(qos: .userInitiated).async {
                let resized = self.resizeImage(image, maxDimension: 800)
                self.imageCache.setObject(ImageCacheEntry(resized), forKey: cacheKey, cost: self.cost(of: resized))
                DispatchQueue.main.async { completion(resized) }
            }
        }
    }

    /// Prefer persistent cache. On first use, fetch from the network and show
    /// immediately; loadRemoteOriginal stores the bytes asynchronously for
    /// future sessions.
    private func loadRemoteCachedImage(from url: URL, cacheKey: NSString,
                                       fullResolution: Bool,
                                       completion: @escaping (NSImage?) -> Void) {
        RemoteMediaDiskCache.shared.cachedURL(for: url) { [weak self] cachedURL in
            guard let self else { completion(nil); return }
            if let cachedURL {
                DispatchQueue.global(qos: .userInitiated).async {
                    guard let image = Self.decodeFileImage(at: cachedURL, maxPixel: fullResolution ? nil : 800) else {
                        DispatchQueue.main.async {
                            fullResolution
                                ? self.loadRemoteOriginal(from: url, cacheKey: cacheKey, completion: completion)
                                : self.loadRemoteImage(from: url, cacheKey: cacheKey, completion: completion)
                        }
                        return
                    }
                    if fullResolution { self.cacheOriginal(image, key: cacheKey) }
                    let output = fullResolution ? image : self.resizeImage(image, maxDimension: 800)
                    if !fullResolution {
                        self.imageCache.setObject(ImageCacheEntry(output), forKey: cacheKey, cost: self.cost(of: output))
                    }
                    DispatchQueue.main.async { completion(output) }
                }
            } else if fullResolution {
                self.loadRemoteOriginal(from: url, cacheKey: cacheKey, completion: completion)
            } else {
                self.loadRemoteImage(from: url, cacheKey: cacheKey, completion: completion)
            }
        }
    }

    private func loadRemoteOriginal(from url: URL, cacheKey: NSString,
                                    completion: @escaping (NSImage?) -> Void) {
        if let cached = originalImageCache.object(forKey: cacheKey) {
            completion(cached.image)
            return
        }

        let key = url.absoluteString
        remoteLoadLock.lock()
        if remoteLoads[key] != nil {
            remoteLoads[key]?.append(completion)
            remoteLoadLock.unlock()
            return
        }
        remoteLoads[key] = [completion]
        remoteLoadLock.unlock()

        func finish(_ image: NSImage?) {
            self.remoteLoadLock.lock()
            let callbacks = self.remoteLoads.removeValue(forKey: key) ?? []
            self.remoteLoadLock.unlock()
            DispatchQueue.main.async {
                callbacks.forEach { $0(image) }
            }
        }

        var request = URLRequest(url: url)
        request.timeoutInterval = 10
        // A number of image hosts reject the default URLSession client or
        // return an HTML challenge page without an Accept header. Use a
        // normal browser-like request so terminal/clipboard image URLs load
        // consistently with dragged files.
        request.setValue("Glance/1.0", forHTTPHeaderField: "User-Agent")
        request.setValue("image/avif,image/webp,image/apng,image/png,image/*;q=0.8,*/*;q=0.5", forHTTPHeaderField: "Accept")

        let task = remoteSession.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self, let data = data, error == nil else {
                Logger.warning("Remote image request failed: \(Logger.redact(url.absoluteString)) — \(error?.localizedDescription ?? "no data")")
                finish(nil)
                return
            }
            if let httpResponse = response as? HTTPURLResponse, httpResponse.statusCode >= 400 {
                Logger.warning("Remote image HTTP \(httpResponse.statusCode): \(Logger.redact(url.absoluteString))")
                finish(nil)
                return
            }
            guard data.count <= 50 * 1024 * 1024 else {
                finish(nil)
                return
            }
            guard !RemoteImageResponse.isHTML(data, mimeType: response?.mimeType) else {
                Logger.warning("Remote image returned an HTML page: \(Logger.redact(url.absoluteString))")
                finish(nil)
                return
            }
            guard let image = Self.decodeWithImageIO(data: data, maxPixel: nil) ?? NSImage(data: data) else {
                // Some decoders are exposed through Quick Look rather than
                // NSImage. Materialize the response in the persistent cache
                // and let the same local fallback pipeline try it.
                RemoteMediaDiskCache.shared.store(data, for: url) { cachedURL in
                    guard let cachedURL else { finish(nil); return }
                    self.decodeLocalImage(from: cachedURL, quickLookMaxDimension: 4096) { image in
                        if let image { self.cacheOriginal(image, key: cacheKey) }
                        finish(image)
                    }
                }
                return
            }
            RemoteMediaDiskCache.shared.store(data, for: url)
            self.cacheOriginal(image, key: cacheKey)
            finish(image)
        }
        task.resume()
    }

    private func resizeImage(_ image: NSImage, maxDimension: CGFloat) -> NSImage {
        // Resizing by drawing into a new NSImage would discard animation frames.
        if image.glanceAnimation != nil { return image }
        let originalSize = image.size
        guard originalSize.width > maxDimension || originalSize.height > maxDimension else {
            return image
        }
        let ratio: CGFloat = originalSize.width > originalSize.height
            ? maxDimension / originalSize.width
            : maxDimension / originalSize.height
        let newSize = NSSize(width: originalSize.width * ratio, height: originalSize.height * ratio)

        let newImage = NSImage(size: newSize)
        newImage.lockFocus()
        NSGraphicsContext.current?.imageInterpolation = .high
        image.draw(in: NSRect(origin: .zero, size: newSize),
                   from: NSRect(origin: .zero, size: originalSize),
                   operation: .copy,
                   fraction: 1.0)
        newImage.unlockFocus()
        return newImage
    }

    private func cacheOriginal(_ image: NSImage, key: NSString) {
        originalImageCache.setObject(ImageCacheEntry(image), forKey: key, cost: cost(of: image))
    }

    private func cost(of image: NSImage) -> Int {
        Int(image.size.width * image.size.height * 4) + (image.glanceAnimation?.data.count ?? 0)
    }

    func clearCache() {
        imageCache.removeAllObjects()
        folderThumbnailCache.removeAllObjects()
        videoThumbnailCache.removeAllObjects()
        originalImageCache.removeAllObjects()
        URLCache.shared.removeAllCachedResponses()
        RemoteMediaDiskCache.shared.clear()
    }
}
