import Foundation
import CryptoKit
import Darwin

// File events cover edits, directory events cover atomic replacement and recreation.
final class LiveFile {
    struct Stamp: Equatable {
        let inode: UInt64
        let size: Int
        let seconds: Int
        let nanos: Int
        init?(_ url: URL) {
            var value = stat()
            guard lstat(url.path, &value) == 0, value.st_mode & S_IFMT == S_IFREG else { return nil }
            inode = value.st_ino
            size = Int(value.st_size)
            seconds = value.st_mtimespec.tv_sec
            nanos = value.st_mtimespec.tv_nsec
        }
    }
    let url: URL
    private let queue = DispatchQueue(label: "glance.live.events", qos: .utility)
    private var file: DispatchSourceFileSystemObject?
    private var directory: DispatchSourceFileSystemObject?
    private var pending: DispatchWorkItem?
    private var previous: Stamp?
    private var active = false
    private var generation = 0
    private let changed: (Data?) -> Void

    init(_ url: URL, changed: @escaping (Data?) -> Void) {
        self.url = url
        self.changed = changed
    }
    private func watch(_ path: URL, directory: Bool) -> DispatchSourceFileSystemObject? {
        let fd = open(path.path, O_EVTONLY | O_NOFOLLOW)
        guard fd >= 0 else { return nil }
        let source = DispatchSource.makeFileSystemObjectSource(fileDescriptor: fd,
            eventMask: [.write, .delete, .rename, .attrib, .extend, .revoke], queue: queue)
        source.setCancelHandler { close(fd) }
        source.setEventHandler { [weak self] in
            guard let self, self.active else { return }
            if directory && Stamp(self.url) == self.previous { return }
            self.schedule()
        }
        source.resume()
        return source
    }
    func start() {
        queue.async { [self] in
            active = true
            directory?.cancel()
            directory = watch(url.deletingLastPathComponent(), directory: true)
            schedule()
        }
    }
    func stop() {
        queue.async { [self] in
            active = false
            generation += 1
            pending?.cancel()
            file?.cancel()
            directory?.cancel()
            file = nil
            directory = nil
        }
    }
    private func schedule(retries: Int = 3) {
        generation += 1
        let ticket = generation
        pending?.cancel()
        file?.cancel()
        file = watch(url, directory: false)
        let stamp = Stamp(url)
        previous = stamp
        let job = DispatchWorkItem { [weak self] in
            guard let self, self.active, ticket == self.generation else { return }
            guard let stamp, stamp == Stamp(self.url), self.directory != nil, self.file != nil,
                  let data = Self.read(self.url), stamp == Stamp(self.url) else {
                if retries > 0 { self.schedule(retries: retries - 1) }
                else { self.changed(nil) }
                return
            }
            self.changed(data)
        }
        pending = job
        queue.asyncAfter(deadline: .now() + .milliseconds(300), execute: job)
    }
    static func read(_ url: URL) -> Data? {
        let limit = url.pathExtension.lowercased() == "mp4" ? 512 << 20 : 64 << 20
        guard let stamp = Stamp(url), stamp.size > 0, stamp.size <= limit else { return nil }
        let fd = open(url.path, O_RDONLY | O_NOFOLLOW | O_NONBLOCK)
        guard fd >= 0 else { return nil }
        let handle = FileHandle(fileDescriptor: fd, closeOnDealloc: true)
        guard let bytes = try? handle.read(upToCount: stamp.size + 1), bytes.count == stamp.size,
              Stamp(url) == stamp else { return nil }
        return bytes
    }
    static func key(_ data: Data) -> String {
        SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
    }
}

enum LiveArchive {
    static let queue = DispatchQueue(label: "glance.live.archive", qos: .utility)
    static let manager = FileManager.default
    #if LIVE_TEST
    static let root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    #else
    static var root: URL {
        manager.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent(Bundle.main.bundleIdentifier ?? "Glance").appendingPathComponent("Live")
    }
    #endif
    static func folder(_ url: URL) -> URL {
        root.appendingPathComponent(LiveFile.key(Data(url.standardizedFileURL.path.utf8)))
    }
    static func list(_ url: URL) -> [URL] {
        ((try? manager.contentsOfDirectory(at: url, includingPropertiesForKeys: nil, options: .skipsHiddenFiles)) ?? [])
            .sorted { $0.lastPathComponent > $1.lastPathComponent }
    }
    static func purge(now: Date = Date()) throws -> Int {
        var bytes = 0
        let cutoff = now.addingTimeInterval(-7 * 86400)
        var entries = [URL]()
        for dir in list(root) {
            guard dir.lastPathComponent.count == 64, dir.lastPathComponent.allSatisfy({ $0.isHexDigit }),
                  (try? dir.resourceValues(forKeys: [.isSymbolicLinkKey]).isSymbolicLink) == false else { continue }
            for (index, item) in list(dir).enumerated() {
                let attrs = try item.resourceValues(forKeys: [.contentModificationDateKey, .isRegularFileKey])
                guard attrs.isRegularFile == true else { continue }
                if index >= 20 || (attrs.contentModificationDate ?? .distantPast) < cutoff {
                    try manager.removeItem(at: item)
                } else { entries.append(item) }
            }
        }
        for file in entries.sorted(by: { $0.lastPathComponent > $1.lastPathComponent }) {
            let size = try file.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
            if bytes + size > 2_000_000_000 { try manager.removeItem(at: file) }
            else { bytes += size }
        }
        return bytes
    }
    static func record(_ data: Data, url: URL, key: String) throws {
        let dir = folder(url)
        try manager.createDirectory(at: dir, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
        guard try dir.resourceValues(forKeys: [.isSymbolicLinkKey]).isSymbolicLink == false else { throw CocoaError(.fileWriteNoPermission) }
        let suffix = "-\(key).\(url.pathExtension)"
        if list(dir).first?.lastPathComponent.hasSuffix(suffix) == true { return }
        let item = dir.appendingPathComponent("\(Int(Date().timeIntervalSince1970 * 1_000_000))" + suffix)
        try data.write(to: item, options: [.atomic])
        _ = try purge()
        guard manager.fileExists(atPath: item.path) else { throw CocoaError(.fileWriteOutOfSpace) }
    }
}
