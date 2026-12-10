import AppKit
import Foundation

final class FileNameResolver {

    struct Match {
        let url: URL
        let lastModified: Date?
        let isInUserHome: Bool
    }

    private let quickSearchMaxDirectories = 20_000
    private let quickSearchTimeBudget: TimeInterval = 0.50
    private let quickSearchMaxDepth = 10

    private let deepSearchMaxDirectories = 50_000
    private let deepSearchTimeBudget: TimeInterval = 1.0
    private let deepSearchMaxDepth = 12

    private let mdfindTimeout: TimeInterval = 0.8

    private let blocklistSubstrings: [String] = [
        "/.Trash/", "/.Trashes/", "/Trash/",
        "/Library/Caches/",
        "/private/var/folders/", "/.git/", ".icloud"
    ]

    private let preferredAncestors: [String] = [
        UserHome.path + "/Desktop",
        UserHome.path + "/Downloads",
        UserHome.path + "/Documents",
    ]

    private let quickSearchBaseNames = ["Desktop", "Documents", "Downloads"]

    private let skippedDirectoryNames: Set<String> = [
        ".git", ".svn", ".hg", "node_modules", "DerivedData", "build", "dist",
        ".build", ".dart_tool", ".next", ".nuxt", ".cache", "Pods", "Carthage",
        "Library", "Applications", "Movies", "Music", "Pictures"
    ]

    private var activeResolutions: [ActiveResolution] = []
    private let resolutionLock = NSLock()

    private struct ActiveResolution {
        let id = UUID()
        let completion: ([Match]) -> Void
        let normalizedToken: String
    }

    /// Try the full filename first. Keep spaces within the remainder intact
    /// ("Read Team  Notes.md"), then try the last word for longer prose.
    static func searchTerms(for token: String) -> [String] {
        guard !token.contains("/"), !(token as NSString).pathExtension.isEmpty else { return [token] }
        let words = token.split(whereSeparator: \.isWhitespace)
        guard words.count > 1, let last = words.last else { return [token] }
        let remainder = String(token[words[1].startIndex...])
        return words.count == 2 ? [token, remainder] : [token, remainder, String(last)]
    }

    func resolveSelection(token: String, contextDirectories: [URL],
                          isCurrent: @escaping () -> Bool,
                          completion: @escaping (String, [Match]) -> Void) {
        let terms = Self.searchTerms(for: token)
        func search(at index: Int) {
            let term = terms[index]
            resolve(token: term, contextDirectories: contextDirectories) { matches in
                if matches.isEmpty, index + 1 < terms.count, isCurrent() {
                    search(at: index + 1)
                } else {
                    completion(term, matches)
                }
            }
        }
        search(at: 0)
    }

    private func resolve(token: String, contextDirectories: [URL],
                         timeout: TimeInterval = 1.5,
                         limit: Int = 24,
                         completion: @escaping ([Match]) -> Void) {
        let normalizedToken = normalizeToken(token)
        guard !normalizedToken.isEmpty else {
            completion([])
            return
        }

        // A cached bare name identifies only one of potentially many projects.
        if normalizedToken.contains("/"), let cachedURL = FilenameCache.shared.lookup(token: normalizedToken) {
            Logger.info("FileNameResolver: cache hit for '\(Logger.redact(token))'")
            completion([Match(url: cachedURL, lastModified: nil,
                              isInUserHome: cachedURL.path.hasPrefix(UserHome.path))])
            return
        }

        // Run the entire search pipeline off the main thread so the loading
        // panel (PreviewPanel) can appear immediately without being blocked
        // by synchronous filesystem traversal.
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else {
                DispatchQueue.main.async { completion([]) }
                return
            }

            if !normalizedToken.contains("/") {
                let nearby = contextDirectories.compactMap { directory in
                    self.makeMatch(url: directory.appendingPathComponent(normalizedToken))
                }
                if !nearby.isEmpty {
                    let matches = self.deduplicateAndSort(matches: nearby, limit: limit)
                    DispatchQueue.main.async { completion(matches) }
                    return
                }
            }
            let quickMatches = self.quickFilesystemMatches(token: normalizedToken, limit: limit)
            if !quickMatches.isEmpty {
                if normalizedToken.contains("/"), let best = quickMatches.first {
                    FilenameCache.shared.store(token: normalizedToken, url: best.url)
                }
                Logger.info("FileNameResolver: quick hit for '\(Logger.redact(token))' -> \(quickMatches.count)")
                DispatchQueue.main.async { completion(quickMatches) }
                return
            }

            let resolution = ActiveResolution(
                completion: completion,
                normalizedToken: normalizedToken
            )
            self.resolutionLock.lock()
            self.activeResolutions.append(resolution)
            self.resolutionLock.unlock()

            let group = DispatchGroup()
            let resultLock = NSLock()
            var allMatches: [Match] = []
            var seenPaths = Set<String>()

            func addMatches(_ matches: [Match]) {
                resultLock.lock()
                for match in matches {
                    let path = match.url.path
                    if seenPaths.insert(path).inserted {
                        allMatches.append(match)
                    }
                }
                resultLock.unlock()
            }

            func snapshot() -> [Match] {
                resultLock.lock()
                defer { resultLock.unlock() }
                return allMatches
            }

            group.enter()
            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                defer { group.leave() }
                guard let self = self else { return }
                addMatches(self.mdfindExact(basename: (normalizedToken as NSString).lastPathComponent,
                                             limit: limit))
            }

            group.enter()
            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                defer { group.leave() }
                guard let self = self else { return }
                addMatches(self.mdfindFuzzy(basename: (normalizedToken as NSString).lastPathComponent,
                                             limit: limit))
            }

            group.enter()
            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                defer { group.leave() }
                guard let self = self else { return }
                addMatches(self.deepFilesystemSearch(token: normalizedToken, limit: limit))
            }

            let timeoutWork = DispatchWorkItem { [weak self] in
                self?.finishResolution(id: resolution.id, matches: snapshot(), limit: limit,
                                       reason: "timeout", token: normalizedToken)
            }
            DispatchQueue.main.asyncAfter(deadline: .now() + timeout, execute: timeoutWork)

            group.notify(queue: .main) { [weak self] in
                timeoutWork.cancel()
                self?.finishResolution(id: resolution.id, matches: snapshot(), limit: limit,
                                       reason: "completed", token: normalizedToken)
            }
        }
    }

    func cancelAll() {
        resolutionLock.lock()
        let current = activeResolutions
        activeResolutions.removeAll()
        resolutionLock.unlock()
        for resolution in current {
            DispatchQueue.main.async { resolution.completion([]) }
        }
    }

    private func finishResolution(id: UUID, matches: [Match], limit: Int,
                                  reason: String, token: String) {
        resolutionLock.lock()
        guard let idx = activeResolutions.firstIndex(where: { $0.id == id }) else {
            resolutionLock.unlock()
            return
        }
        let resolution = activeResolutions[idx]
        activeResolutions.remove(at: idx)
        resolutionLock.unlock()

        let sorted = deduplicateAndSort(matches: matches, limit: limit)
        Logger.info("FileNameResolver: '\(Logger.redact(token))' -> \(sorted.count) [\(reason)]")

        if token.contains("/"), let best = sorted.first {
            FilenameCache.shared.store(token: token, url: best.url)
        }
        resolution.completion(sorted)
    }

    private func mdfindExact(basename: String, limit: Int) -> [Match] {
        guard !basename.isEmpty else { return [] }
        let home = UserHome.path
        #if MAS
        let output = runSpotlight("kMDItemFSName == \"*\(Self.spotlightEscaped(basename))*\"cd",
                                  in: home, limit: limit)
        #else
        let output = runMdfind(arguments: ["-name", basename, "-onlyin", home])
        #endif
        return parseMdfindOutput(output, limit: limit)
    }

    private func mdfindFuzzy(basename: String, limit: Int) -> [Match] {
        guard !basename.isEmpty else { return [] }
        let home = UserHome.path
        #if MAS
        let output = runSpotlight("kMDItemFSName == \"\(Self.spotlightEscaped(basename))\"cd",
                                  in: home, limit: limit)
        #else
        let escaped = basename.replacingOccurrences(of: "\"", with: "\\\"")
        let predicate = "kMDItemFSName == \"\(escaped)\"cd"
        let output = runMdfind(arguments: [predicate, "-onlyin", home])
        #endif
        return parseMdfindOutput(output, limit: limit)
    }

    /// Supplement ambiguous nearby matches with the name index, without traversing
    /// the home directory or caching one arbitrarily chosen result for a fragment.
    func indexedCandidates(for fragment: String) -> [URL] {
        let name = Self.spotlightEscaped(fragment)
        let predicates = [
            "kMDItemFSName == \"\(name)\"cd || kMDItemFSName == \"\(name).*\"cd",
            "kMDItemFSName == \"*\(name)*\"cd"
        ]
        var urls: [URL] = []
        for predicate in predicates {
            #if MAS
            let output = self.runSpotlight(predicate, in: UserHome.path, limit: 24)
            #else
            let output = self.runMdfind(arguments: ["-onlyin", UserHome.path, predicate])
            #endif
            urls += self.parseMdfindOutput(output, limit: 24).map(\.url)
        }
        return urls.filter { !$0.hasDirectoryPath }
    }

    /// Escapes a file name for a Spotlight query string literal.
    private static func spotlightEscaped(_ name: String) -> String {
        name.replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "\"", with: "\\\"")
            .replacingOccurrences(of: "*", with: "\\*")
    }

    /// The sandbox can't launch `/usr/bin/mdfind`, so run the same Spotlight
    /// query in-process. Returns one path per line, like mdfind.
    #if MAS
    private func runSpotlight(_ queryString: String, in scope: String, limit: Int) -> String? {
        guard let query = MDQueryCreate(kCFAllocatorDefault, queryString as CFString, nil, nil) else {
            Logger.info("FileNameResolver: Spotlight rejected the query")
            return nil
        }
        MDQuerySetSearchScope(query, [scope] as CFArray, 0)
        // Later filters (trash, caches) drop some hits, so gather extra.
        MDQuerySetMaxCount(query, limit * 4)

        let finished = DispatchSemaphore(value: 0)
        DispatchQueue.global(qos: .userInitiated).async {
            MDQueryExecute(query, CFOptionFlags(kMDQuerySynchronous.rawValue))
            finished.signal()
        }
        if finished.wait(timeout: .now() + mdfindTimeout) == .timedOut {
            MDQueryStop(query)
            Logger.info("FileNameResolver: Spotlight timed out after \(mdfindTimeout)s")
            return nil
        }

        var paths: [String] = []
        for index in 0..<MDQueryGetResultCount(query) {
            guard let raw = MDQueryGetResultAtIndex(query, index) else { continue }
            let item = Unmanaged<MDItem>.fromOpaque(raw).takeUnretainedValue()
            if let path = MDItemCopyAttribute(item, kMDItemPath) as? String { paths.append(path) }
        }
        return paths.joined(separator: "\n")
    }
    #endif

    private func runMdfind(arguments: [String]) -> String? {
        let task = Process()
        task.executableURL = URL(fileURLWithPath: "/usr/bin/mdfind")
        task.arguments = arguments

        let pipe = Pipe()
        task.standardOutput = pipe
        task.standardError = FileHandle.nullDevice

        do {
            try task.run()
        } catch {
            Logger.info("FileNameResolver: mdfind failed to start: \(error)")
            return nil
        }

        let semaphore = DispatchSemaphore(value: 0)
        var outputData: Data?
        var terminationStatus: Int32 = -1

        DispatchQueue.global(qos: .userInitiated).async {
            outputData = pipe.fileHandleForReading.readDataToEndOfFile()
            task.waitUntilExit()
            terminationStatus = task.terminationStatus
            semaphore.signal()
        }

        let waitResult = semaphore.wait(timeout: .now() + mdfindTimeout)
        if waitResult == .timedOut {
            Logger.info("FileNameResolver: mdfind timed out after \(mdfindTimeout)s")
            task.terminate()
            return nil
        }

        guard terminationStatus == 0 else {
            Logger.info("FileNameResolver: mdfind exited with status \(terminationStatus)")
            return nil
        }
        guard let data = outputData else { return nil }
        return String(data: data, encoding: .utf8)
    }

    private func parseMdfindOutput(_ output: String?, limit: Int) -> [Match] {
        guard let output = output, !output.isEmpty else { return [] }
        let home = UserHome.path
        let paths = output.components(separatedBy: .newlines).filter { !$0.isEmpty }.prefix(limit)

        var matches: [Match] = []
        for path in paths {
            if blocklistSubstrings.contains(where: { path.contains($0) }) { continue }
            guard FileManager.default.fileExists(atPath: path) else { continue }
            let url = URL(fileURLWithPath: path).resolvingSymlinksInPath()
            let values = try? url.resourceValues(forKeys: [.contentModificationDateKey])
            matches.append(Match(
                url: url,
                lastModified: values?.contentModificationDate,
                isInUserHome: path.hasPrefix(home + "/") || path == home
            ))
        }
        return matches
    }

    private func quickFilesystemMatches(token: String, limit: Int) -> [Match] {
        let basename = (token as NSString).lastPathComponent
        guard !basename.isEmpty else { return [] }

        let suffix = token.contains("/") ? "/" + token.lowercased() : nil
        var matches: [Match] = []
        var seen = Set<String>()

        func append(_ url: URL) {
            guard matches.count < limit,
                  let match = makeMatch(url: url),
                  matchesSuffix(match.url.path, suffix: suffix),
                  seen.insert(match.url.path).inserted else { return }
            matches.append(match)
        }

        for url in directCandidateURLs(for: token) { append(url) }
        if matches.count >= limit { return sortedMatches(matches, limit: limit) }

        let started = Date()
        var visitedDirectories = 0
        for root in quickSearchRoots() {
            guard Date().timeIntervalSince(started) < quickSearchTimeBudget else { break }
            searchDirectory(
                root: root, basename: basename, suffix: suffix,
                maxDepth: quickSearchMaxDepth, limit: limit,
                started: started, visitedDirectories: &visitedDirectories,
                seen: &seen, matches: &matches
            )
            if matches.count >= limit || visitedDirectories >= quickSearchMaxDirectories { break }
        }
        return sortedMatches(matches, limit: limit)
    }

    private func deepFilesystemSearch(token: String, limit: Int) -> [Match] {
        let basename = (token as NSString).lastPathComponent
        guard !basename.isEmpty else { return [] }

        let suffix = token.contains("/") ? "/" + token.lowercased() : nil
        var matches: [Match] = []
        var seen = Set<String>()

        let started = Date()
        var visitedDirectories = 0
        for root in deepSearchRoots() {
            guard Date().timeIntervalSince(started) < deepSearchTimeBudget else { break }
            searchDirectory(
                root: root, basename: basename, suffix: suffix,
                maxDepth: deepSearchMaxDepth, limit: limit,
                started: started, visitedDirectories: &visitedDirectories,
                seen: &seen, matches: &matches
            )
            if matches.count >= limit || visitedDirectories >= deepSearchMaxDirectories { break }
        }
        return sortedMatches(matches, limit: limit)
    }

    private func quickSearchRoots() -> [URL] {
        let homePath = UserHome.path
        var roots: [URL] = []
        roots.append(contentsOf: commonRoots().filter { $0.path != homePath })
        for root in commonRoots() where quickSearchBaseNames.contains(root.lastPathComponent) {
            roots.append(contentsOf: shallowDirectories(under: root, maxDepth: 1, limit: 200))
        }
        roots.append(URL(fileURLWithPath: homePath, isDirectory: true))
        return orderedUnique(roots)
    }

    private func deepSearchRoots() -> [URL] {
        let homePath = UserHome.path
        var roots: [URL] = []

        let projectDirs = ["Projects", "Workspace", "Code", "Dev", "work"]
        for dir in projectDirs {
            let url = URL(fileURLWithPath: homePath).appendingPathComponent(dir, isDirectory: true)
            if FileManager.default.fileExists(atPath: url.path) { roots.append(url) }
        }
        roots.append(contentsOf: commonRoots())
        roots.append(URL(fileURLWithPath: homePath, isDirectory: true))
        return orderedUnique(roots)
    }

    private func commonRoots() -> [URL] {
        let fm = FileManager.default
        let home = URL(fileURLWithPath: UserHome.path, isDirectory: true)
        var roots: [URL] = []

        let cwd = URL(fileURLWithPath: fm.currentDirectoryPath, isDirectory: true).standardizedFileURL
        if cwd.path != "/" {
            roots.append(cwd)
            var parent = cwd.deletingLastPathComponent()
            while parent.path != "/" && parent.path.hasPrefix(home.path) {
                roots.append(parent)
                if parent.path == home.path { break }
                parent = parent.deletingLastPathComponent()
            }
        }
        roots.append(home)
        for name in quickSearchBaseNames {
            roots.append(home.appendingPathComponent(name, isDirectory: true))
        }
        return orderedUnique(roots).filter { isSearchableDirectory($0) }
    }

    private func relativeCandidateRoots() -> [URL] {
        var roots = orderedUnique(commonRoots())
        let expandableRoots = commonRoots().filter { url in
            quickSearchBaseNames.contains(url.lastPathComponent)
                || url.path == FileManager.default.currentDirectoryPath
        }
        for root in expandableRoots {
            roots.append(contentsOf: shallowDirectories(under: root, maxDepth: 2, limit: 500))
        }
        return orderedUnique(roots)
    }

    private func directCandidateURLs(for token: String) -> [URL] {
        var candidates: [URL] = []
        if token.lowercased().hasPrefix("file://"), let url = parseFileURL(token) {
            candidates.append(url)
        } else if token.hasPrefix("~/") {
            candidates.append(URL(fileURLWithPath: UserHome.expandingTilde(token)))
        } else if token.hasPrefix("/") {
            candidates.append(URL(fileURLWithPath: token))
        } else {
            for root in relativeCandidateRoots() {
                candidates.append(appendingRelativePath(token, to: root))
            }
        }
        return candidates
    }

    private func shallowDirectories(under root: URL, maxDepth: Int, limit: Int) -> [URL] {
        guard maxDepth > 0 else { return [] }
        var result: [URL] = []
        var queue: [(URL, Int)] = [(root, 0)]
        let fm = FileManager.default
        let keys: [URLResourceKey] = [.isDirectoryKey, .isPackageKey, .contentModificationDateKey]
        let started = Date()

        while !queue.isEmpty && result.count < limit {
            guard Date().timeIntervalSince(started) < quickSearchTimeBudget else { break }
            let (dir, depth) = queue.removeFirst()
            guard depth < maxDepth,
                  let children = try? fm.contentsOfDirectory(
                    at: dir, includingPropertiesForKeys: keys,
                    options: [.skipsHiddenFiles, .skipsPackageDescendants]
                  ) else { continue }

            let dirs = children.compactMap { child -> (URL, Date)? in
                guard isSearchableDirectory(child),
                      let values = try? child.resourceValues(forKeys: Set(keys)),
                      values.isDirectory == true,
                      values.isPackage != true else { return nil }
                return (child, values.contentModificationDate ?? .distantPast)
            }.sorted { $0.1 > $1.1 }

            for (child, _) in dirs {
                result.append(child)
                if depth + 1 < maxDepth { queue.append((child, depth + 1)) }
                if result.count >= limit { break }
            }
        }
        return result
    }

    private func searchDirectory(root: URL,
                                 basename: String,
                                 suffix: String?,
                                 maxDepth: Int,
                                 limit: Int,
                                 started: Date,
                                 visitedDirectories: inout Int,
                                 seen: inout Set<String>,
                                 matches: inout [Match]) {
        var queue: [(URL, Int)] = [(root, 0)]
        let fm = FileManager.default
        let keys: [URLResourceKey] = [.isDirectoryKey, .isPackageKey, .contentModificationDateKey]

        while !queue.isEmpty,
              matches.count < limit,
              visitedDirectories < deepSearchMaxDirectories,
              Date().timeIntervalSince(started) < deepSearchTimeBudget {
            let (dir, depth) = queue.removeFirst()
            visitedDirectories += 1
            guard Date().timeIntervalSince(started) < deepSearchTimeBudget else { break }
            guard let children = try? fm.contentsOfDirectory(
                at: dir, includingPropertiesForKeys: keys,
                options: [.skipsHiddenFiles, .skipsPackageDescendants]
            ) else { continue }

            var childDirs: [(URL, Date)] = []
            for child in children {
                let values = try? child.resourceValues(forKeys: Set(keys))
                if child.lastPathComponent.compare(basename, options: [.caseInsensitive]) == .orderedSame,
                   values?.isDirectory != true,
                   let match = makeMatch(url: child),
                   matchesSuffix(match.url.path, suffix: suffix),
                   seen.insert(match.url.path).inserted {
                    matches.append(match)
                    if matches.count >= limit { break }
                }
                guard depth < maxDepth,
                      values?.isDirectory == true,
                      values?.isPackage != true,
                      isSearchableDirectory(child) else { continue }
                childDirs.append((child, values?.contentModificationDate ?? .distantPast))
            }
            childDirs.sort { $0.1 > $1.1 }
            queue.append(contentsOf: childDirs.map { ($0.0, depth + 1) })
        }
    }

    private func makeMatch(url: URL) -> Match? {
        let canonical = url.standardizedFileURL.resolvingSymlinksInPath()
        let path = canonical.path
        if blocklistSubstrings.contains(where: { path.contains($0) }) { return nil }
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(atPath: path, isDirectory: &isDirectory),
              !isDirectory.boolValue else { return nil }
        let values = try? canonical.resourceValues(forKeys: [.contentModificationDateKey])
        let home = UserHome.path
        return Match(url: canonical,
                     lastModified: values?.contentModificationDate,
                     isInUserHome: path.hasPrefix(home + "/") || path == home)
    }

    private func sortedMatches(_ matches: [Match], limit: Int) -> [Match] {
        let sorted = matches.sorted { a, b in
            let aPref = isUnderPreferred(a.url.path)
            let bPref = isUnderPreferred(b.url.path)
            if aPref != bPref { return aPref && !bPref }
            if a.isInUserHome != b.isInUserHome { return a.isInUserHome && !b.isInUserHome }
            switch (a.lastModified, b.lastModified) {
            case let (la?, lb?): return la > lb
            case (_?, nil):       return true
            case (nil, _?):       return false
            default:              return a.url.path.count < b.url.path.count
            }
        }
        return Array(sorted.prefix(limit))
    }

    private func deduplicateAndSort(matches: [Match], limit: Int) -> [Match] {
        var seen = Set<String>()
        var unique: [Match] = []
        for match in matches {
            if seen.insert(match.url.path).inserted { unique.append(match) }
        }
        return sortedMatches(unique, limit: limit)
    }

    /// `suffix` is "/" + the selected fragment. A selection that started
    /// mid-way through a folder name ("loads/Glance/x.png") still has to end
    /// the real path, just not at a slash.
    private func matchesSuffix(_ path: String, suffix: String?) -> Bool {
        guard let suffix else { return true }
        let lower = path.lowercased()
        return lower.hasSuffix(suffix) || lower.hasSuffix(String(suffix.dropFirst()))
    }

    private func appendingRelativePath(_ token: String, to root: URL) -> URL {
        URL(fileURLWithPath: (root.path as NSString).appendingPathComponent(token)).standardizedFileURL
    }

    private func isSearchableDirectory(_ url: URL) -> Bool {
        !skippedDirectoryNames.contains(url.lastPathComponent)
    }

    private func orderedUnique(_ urls: [URL]) -> [URL] {
        var seen = Set<String>()
        var result: [URL] = []
        for url in urls {
            let path = url.standardizedFileURL.path
            if seen.insert(path).inserted {
                result.append(URL(fileURLWithPath: path, isDirectory: true))
            }
        }
        return result
    }

    private func isUnderPreferred(_ path: String) -> Bool {
        preferredAncestors.contains { path.hasPrefix($0 + "/") }
    }

    private func normalizeToken(_ token: String) -> String {
        var value = token.trimmingCharacters(in: .whitespacesAndNewlines)
        value = value.trimmingCharacters(in: CharacterSet(charactersIn: "\"'`"))
        while let last = value.last, ",.;!?\"')]}\\".contains(last) { value.removeLast() }
        while value.hasPrefix("./") { value.removeFirst(2) }
        return value
    }

    /// Parse a file:// URL string, tolerating non-ASCII characters (e.g. CJK)
    /// that `URL(string:)` would otherwise reject.
    private func parseFileURL(_ s: String) -> URL? {
        if let url = URL(string: s) { return url }

        if #available(macOS 14.0, *) {
            if let url = URL(string: s, encodingInvalidCharacters: true) {
                return url
            }
        }

        let safe = CharacterSet.urlPathAllowed
            .union(.urlHostAllowed)
            .union(.urlQueryAllowed)
            .union(.urlFragmentAllowed)
            .union(CharacterSet(charactersIn: ":/?#&=%@"))
        if let encoded = s.addingPercentEncoding(withAllowedCharacters: safe),
           let url = URL(string: encoded) {
            return url
        }
        return nil
    }
}
