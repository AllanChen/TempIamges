import CoreServices
import Foundation

/// Supplemental exact-name index for files Spotlight does not cover. Reads use an immutable
/// snapshot while the utility queue loads, scans or applies filesystem events.
final class FileNameCatalog {
    private struct Snapshot: Codable {
        let roots: [String]
        var names: [String: [String]]
    }

    private let queue = DispatchQueue(label: "Glance.file-name-catalog", qos: .utility)
    private let lock = NSLock()
    private let store: URL
    private let excluded: Set<String>
    private let capacity = 300_000
    private static let extensions = PathDetector().localSupportedExtensions
    private var requested: [String] = []
    private var snapshot = Snapshot(roots: [], names: [:])
    // Confined to queue.
    private var roots: [String] = []
    private var stream: FSEventStreamRef?
    private var count = 0
    private var pendingSave: DispatchWorkItem?
    private var pendingScan: DispatchWorkItem?

    init(store: URL, excluded: Set<String>) {
        self.store = store
        self.excluded = excluded
    }

    func startIfNeeded(under urls: [URL]) {
        let paths = Set(urls.map { $0.standardizedFileURL.path }).sorted()
        lock.lock()
        guard requested != paths else { lock.unlock(); return }
        requested = paths
        queue.async { [weak self] in self?.configure(paths) }
        lock.unlock()
    }

    func candidates(_ name: String, under urls: [URL]) -> [String] {
        let paths = Set(urls.map { $0.standardizedFileURL.path })
        lock.lock(); defer { lock.unlock() }
        guard Set(snapshot.roots) == paths else { return [] }
        return snapshot.names[name.lowercased()] ?? []
    }

    private final class Observer {
        weak var catalog: FileNameCatalog?
        init(_ catalog: FileNameCatalog) { self.catalog = catalog }
    }

    private func configure(_ paths: [String]) {
        stopStream()
        pendingScan?.cancel()
        pendingSave?.cancel()
        pendingSave = nil
        pendingScan = nil
        roots = paths
        if let data = try? Data(contentsOf: store),
           let saved = try? PropertyListDecoder().decode(Snapshot.self, from: data), saved.roots == paths {
            publish(saved.names)
        }
        guard !paths.isEmpty else { publish([:]); return }
        let observer = Observer(self)
        var context = FSEventStreamContext(version: 0, info: Unmanaged.passUnretained(observer).toOpaque(),
            retain: { pointer in
                guard let pointer else { return nil }
                return UnsafeRawPointer(Unmanaged<Observer>.fromOpaque(pointer).retain().toOpaque())
            }, release: { pointer in
                if let pointer { Unmanaged<Observer>.fromOpaque(pointer).release() }
            }, copyDescription: nil)
        stream = withExtendedLifetime(observer) { FSEventStreamCreate(nil, { _, context, n, rawPaths, flags, _ in
            guard let context, let catalog = Unmanaged<Observer>.fromOpaque(context).takeUnretainedValue().catalog else { return }
            let paths = rawPaths.assumingMemoryBound(to: UnsafePointer<CChar>.self)
            for i in 0..<n { catalog.changed(String(cString: paths[i]), flags: flags[i]) }
        }, &context, paths as CFArray, FSEventStreamEventId(kFSEventStreamEventIdSinceNow), 1,
        UInt32(kFSEventStreamCreateFlagFileEvents | kFSEventStreamCreateFlagWatchRoot)) }
        if let stream {
            FSEventStreamSetDispatchQueue(stream, queue)
            FSEventStreamStart(stream)
        }
        rebuild()
    }

    private func publish(_ names: [String: [String]]) {
        count = names.values.reduce(0) { $0 + $1.count }
        lock.lock()
        snapshot = Snapshot(roots: roots, names: names)
        lock.unlock()
    }

    private func accepts(_ url: URL) -> Bool {
        url.pathExtension.isEmpty || Self.extensions.contains(url.pathExtension.lowercased())
    }

    private func rebuild() {
        pendingScan = nil
        let fm = FileManager.default
        let keys: Set<URLResourceKey> = [.isRegularFileKey, .isDirectoryKey, .isSymbolicLinkKey, .isPackageKey]
        var folders = roots.map { URL(fileURLWithPath: $0, isDirectory: true) }
        var cursor = 0, files = 0
        var names: [String: [String]] = [:]
        var visited = Set<String>()
        while cursor < folders.count, files < capacity {
            let dir = folders[cursor]
            cursor += 1
            guard visited.insert(dir.path).inserted,
                  let children = try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: Array(keys), options: .skipsHiddenFiles) else { continue }
            for url in children {
                guard let v = try? url.resourceValues(forKeys: keys) else { continue }
                if v.isDirectory == true {
                    if v.isPackage != true, v.isSymbolicLink != true, !excluded.contains(url.lastPathComponent) { folders.append(url) }
                } else if v.isRegularFile == true, accepts(url) {
                    names[url.lastPathComponent.lowercased(), default: []].append(url.path)
                    files += 1
                    if files == capacity { break }
                }
            }
        }
        publish(names)
        save()
    }

    private func changed(_ path: String, flags: FSEventStreamEventFlags) {
        let dropped = UInt32(kFSEventStreamEventFlagMustScanSubDirs | kFSEventStreamEventFlagRootChanged)
        let url = URL(fileURLWithPath: path)
        let needsScan = flags & dropped != 0
        guard needsScan || !url.pathComponents.contains(where: { $0.hasPrefix(".") || excluded.contains($0) }) else { return }
        let directory = flags & UInt32(kFSEventStreamEventFlagItemIsDir) != 0
        if directory && !needsScan && flags & UInt32(kFSEventStreamEventFlagItemRenamed | kFSEventStreamEventFlagItemRemoved | kFSEventStreamEventFlagItemCreated) == 0 { return }
        if needsScan || directory {
            guard pendingScan == nil else { return }
            let work = DispatchWorkItem { [weak self] in self?.rebuild() }
            pendingScan = work
            queue.asyncAfter(deadline: .now() + 30, execute: work)
            return
        }
        guard accepts(url) else { return }
        let exists = (try? url.resourceValues(forKeys: [.isRegularFileKey]).isRegularFile) == true
        let name = url.lastPathComponent.lowercased()
        lock.lock()
        var paths = snapshot.names[name] ?? []
        if exists, count < capacity, !paths.contains(path) {
            paths.append(path)
            count += 1
        } else if !exists, let index = paths.firstIndex(of: path) {
            paths.remove(at: index)
            count -= 1
        } else { lock.unlock(); return }
        snapshot.names[name] = paths.isEmpty ? nil : paths
        lock.unlock()
        guard pendingSave == nil else { return }
        let work = DispatchWorkItem { [weak self] in self?.save() }
        pendingSave = work
        queue.asyncAfter(deadline: .now() + 5, execute: work)
    }

    private func save() {
        pendingSave = nil
        lock.lock(); let copy = snapshot; lock.unlock()
        let encoder = PropertyListEncoder()
        encoder.outputFormat = .binary
        do {
            try FileManager.default.createDirectory(at: store.deletingLastPathComponent(), withIntermediateDirectories: true)
            try encoder.encode(copy).write(to: store, options: .atomic)
        } catch { Logger.info("FileNameCatalog: unable to persist search index") }
    }

    private func stopStream() {
        if let stream {
            FSEventStreamStop(stream)
            FSEventStreamInvalidate(stream)
            FSEventStreamRelease(stream)
            self.stream = nil
        }
    }

    deinit { stopStream() }
}
