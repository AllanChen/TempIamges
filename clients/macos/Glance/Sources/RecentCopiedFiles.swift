import AppKit

/// Session-only history. Only file URLs are read, and only after the pasteboard changes.
final class RecentCopiedFiles {
    private let queue = DispatchQueue(label: "Glance.RecentCopiedFiles", qos: .utility)
    private var timer: DispatchSourceTimer?
    private var changeCount: Int?
    private var entries: [(url: URL, copied: Date)] = []

    func setEnabled(_ enabled: Bool) {
        queue.async { [self] in
            guard enabled != (self.timer != nil) else { return }
            if enabled {
                let timer = DispatchSource.makeTimerSource(queue: self.queue)
                timer.schedule(deadline: .now(), repeating: .seconds(1), leeway: .milliseconds(200))
                timer.setEventHandler { [weak self] in self?.readChanges() }
                self.timer = timer
                timer.resume()
            } else {
                self.timer?.cancel()
                self.timer = nil
                self.changeCount = nil
                self.entries.removeAll()
            }
        }
    }

    /// Called from the background search queue so an immediate Peek also sees a fresh copy.
    func snapshot() -> [URL] {
        queue.sync {
            guard timer != nil else { return [] }
            readChanges()
            let cutoff = Date().addingTimeInterval(-24 * 60 * 60)
            entries.removeAll { $0.copied < cutoff }
            return entries.map(\.url)
        }
    }

    private func readChanges() {
        let board = NSPasteboard.general
        let count = board.changeCount
        guard changeCount != count else { return }
        changeCount = count
        guard board.types?.contains(.fileURL) == true else { return }
        let items = board.pasteboardItems ?? []
        let now = Date()
        var seen = Set<URL>()
        let fresh = items.prefix(64).compactMap { item -> (url: URL, copied: Date)? in
            guard let value = item.string(forType: .fileURL), let url = URL(string: value),
                  url.isFileURL, url.host == nil || url.host == "" || url.host == "localhost",
                  seen.insert(url.standardizedFileURL).inserted else { return nil }
            return (url.standardizedFileURL, now)
        }
        guard !fresh.isEmpty, board.changeCount == count else { return }
        entries = Array((fresh + entries.filter { !seen.contains($0.url) }).prefix(64))
    }
}

enum CopiedFilenameSearch {
    static func query(for selection: String) -> String? {
        let name = selection.trimmingCharacters(in: .whitespacesAndNewlines)
        guard (2...255).contains(name.count), !name.contains("/"),
              name.rangeOfCharacter(from: .controlCharacters) == nil,
              name.rangeOfCharacter(from: .alphanumerics) != nil else { return nil }
        return name
    }

    // Full name, stem, prefix, then interior substring. Input order breaks ties.
    private static func quality(_ url: URL, query: String) -> Int {
        let name = url.lastPathComponent
        let options: String.CompareOptions = [.caseInsensitive, .diacriticInsensitive]
        if name.compare(query, options: options) == .orderedSame { return 4 }
        if url.deletingPathExtension().lastPathComponent.compare(query, options: options) == .orderedSame { return 3 }
        guard let range = name.range(of: query, options: options) else { return 0 }
        return range.lowerBound == name.startIndex ? 2 : 1
    }

    static func ranked(_ urls: [URL], query: String) -> [URL] {
        var tiers = Array(repeating: [URL](), count: 5)
        var seen = Set<String>()
        for url in urls {
            let score = quality(url, query: query)
            guard score > 0, seen.insert(url.resolvingSymlinksInPath().path).inserted else { continue }
            tiers[score].append(url.standardizedFileURL)
        }
        if !tiers[4].isEmpty { return Array(tiers[4].prefix(PathCompleter.limit)) }
        if !tiers[3].isEmpty { return Array(tiers[3].prefix(PathCompleter.limit)) }
        return Array((tiers[2] + tiers[1]).prefix(PathCompleter.limit))
    }

    static func isClear(_ candidates: [URL], query: String) -> Bool {
        candidates.count == 1 && quality(candidates[0], query: query) >= 3
    }

    static func candidates(query: String, copied: [URL], context: [URL],
                           accepts: (String) -> Bool) -> [URL] {
        guard !copied.isEmpty else { return [] }
        let fm = FileManager.default
        func usable(_ url: URL) -> Bool {
            var directory: ObjCBool = false
            return accepts(url.pathExtension) && fm.fileExists(atPath: url.path, isDirectory: &directory)
                && !directory.boolValue && fm.isReadableFile(atPath: url.path)
        }

        // A complete name in the source terminal's working directory is authoritative.
        for directory in context {
            let exact = directory.appendingPathComponent(query)
            if usable(exact) { return [exact] }
        }
        let direct = copied.filter { quality($0, query: query) > 0 && usable($0) }
        let rankedDirect = ranked(direct, query: query)
        if isClear(rankedDirect, query: query),
           quality(rankedDirect[0], query: query) == 4 || (query as NSString).pathExtension.isEmpty {
            return rankedDirect
        }

        var visited = Set<URL>()
        var nearby: [URL] = []
        let deadline = ProcessInfo.processInfo.systemUptime + 0.10
        for file in copied {
            let directory = file.deletingLastPathComponent()
            guard visited.insert(directory).inserted else { continue }
            guard visited.count <= 8, ProcessInfo.processInfo.systemUptime < deadline else { break }
            guard let entries = fm.enumerator(at: directory, includingPropertiesForKeys: nil,
                                               options: [.skipsHiddenFiles, .skipsSubdirectoryDescendants]) else { continue }
            var siblings: [URL] = []
            for (offset, item) in entries.enumerated() {
                guard offset < 1500, ProcessInfo.processInfo.systemUptime < deadline else { break }
                guard let url = item as? URL else { continue }
                if quality(url, query: query) > 0, usable(url) { siblings.append(url) }
            }
            nearby += siblings.sorted { $0.lastPathComponent < $1.lastPathComponent }
        }
        return ranked(direct + nearby, query: query)
    }
}
