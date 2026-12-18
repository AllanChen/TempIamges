import AppKit
import CoreServices
import Foundation

final class FileNameResolver {

    struct Match {
        let url: URL
        let lastModified: Date?
        let isInUserHome: Bool
    }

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

    private let commonFolderNames = ["Desktop", "Documents", "Downloads", "Pictures", "Music", "Movies"]

    private static let skippedDirectoryNames: Set<String> = [
        ".git", ".svn", ".hg", "node_modules", "DerivedData", "build", "dist",
        ".build", ".dart_tool", ".next", ".nuxt", ".cache", "Pods", "Carthage",
        "Library", "Applications", "System"
    ]

    private let catalog: FileNameCatalog
    private let defaults: UserDefaults
    init(defaults: UserDefaults = .standard, catalogStore: URL? = nil) {
        self.defaults = defaults
        let directory = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent(ClientEnvironment.appName, isDirectory: true)
        catalog = FileNameCatalog(store: catalogStore ?? directory.appendingPathComponent("filename-index-v1.plist"),
                                  excluded: Self.skippedDirectoryNames)
    }

    /// Keep the literal filename first. Two or more spaces or a tab can also
    /// separate a folder column from a filename, each containing single spaces.
    static func searchTerms(for token: String) -> [String] {
        guard !token.contains("/"), !(token as NSString).pathExtension.isEmpty else { return [token] }
        let words = token.split(whereSeparator: \.isWhitespace)
        guard words.count > 1, let last = words.last else { return [token] }
        var terms = [token]
        for (left, right) in zip(words, words.dropFirst()) {
            let gap = token[left.endIndex..<right.startIndex]
            guard gap.count > 1 || gap.contains("\t") else { continue }
            let folder = token[..<left.endIndex]
            let filename = String(token[right.startIndex...])
            guard folder != ".", folder != "..", !(filename as NSString).pathExtension.isEmpty else { continue }
            terms.append("\(folder)/\(filename)")
            terms.append(filename)
            break
        }
        let remainder = String(token[words[1].startIndex...])
        for suffix in [remainder, String(last)] where !terms.contains(suffix) {
            terms.append(suffix)
        }
        return terms
    }

    func resolveSelection(token: String, contextDirectories: [URL], preferredDirectory: URL? = nil,
                          isCurrent: @escaping () -> Bool,
                          completion: @escaping (String, [Match]) -> Void) {
        let terms = Self.searchTerms(for: token)
        guard isCurrent() else { completion(token, []); return }
        let deadline = Date().addingTimeInterval(1.5)
        DispatchQueue.global(qos: .userInitiated).async {
            let names = terms.map { SearchName(token: self.normalizeToken($0)) }
            let (index, matches) = self.search(names, context: contextDirectories, preferred: preferredDirectory, deadline: deadline)
            Logger.info("FileNameResolver: \(matches.count) matches for \(Logger.redact(terms[index]))")
            DispatchQueue.main.async { completion(terms[index], isCurrent() ? matches : []) }
        }
    }

    // Declaration order is the result preference. An exact name in a skipped build
    // folder still beats a similarly named file, but cannot finish the search early.
    private enum MatchKind: CaseIterable {
        case exact, excludedExact, variant, excludedVariant, fragment, excludedFragment
    }

    private struct SearchName {
        let token: String
        let basename: String
        let stem: String
        let ext: String
        let relative: Bool
        init(token: String) {
            self.token = token
            let name = (token as NSString).lastPathComponent.lowercased()
            basename = name
            stem = (name as NSString).deletingPathExtension
            ext = (name as NSString).pathExtension
            relative = token.contains("/")
        }

        static let separators = " -_.~(（[【"
        func classify(_ name: String, excluded: @autoclosure () -> Bool) -> MatchKind? {
            if name == basename { return excluded() ? .excludedExact : .exact }
            guard !relative else { return nil }
            if ext.isEmpty {
                guard !basename.isEmpty && name.contains(basename) else { return nil }
                return excluded() ? .excludedFragment : .fragment
            }
            guard stem.count >= 2, name.hasSuffix("." + ext) else { return nil }
            let other = name.dropLast(ext.count + 1)
            let (short, long) = other.count < stem.count ? (other, stem[...]) : (stem[...], other)
            guard short.count >= 2, long.hasPrefix(short), long.count - short.count <= 24,
                  let separator = long.dropFirst(short.count).first, Self.separators.contains(separator) else { return nil }
            return excluded() ? .excludedVariant : .variant
        }
    }

    // The same walk and deadline cover the whole phrase and every shorter name.
    // A condition wakes the coordinator on the first exact hit or worker completion.
    private final class Results {
        let condition = NSCondition()
        var hits: [[MatchKind: [URL: Match]]]
        var until: Date
        var done = false
        init(count: Int, until: Date) {
            hits = Array(repeating: [:], count: count)
            self.until = until
        }
        func add(_ match: Match, index: Int, quality: MatchKind, fromCatalog: Bool = false) {
            condition.lock(); defer { condition.unlock() }
            guard !done, hits[index][quality, default: [:]].count < 128 else { return }
            hits[index][quality, default: [:]][match.url] = match
            if index == 0 && quality == .exact {
                catalogHasExact = catalogHasExact || fromCatalog
                until = min(until, Date().addingTimeInterval(0.2))
                condition.signal()
            }
        }
        var active: Bool {
            condition.lock(); defer { condition.unlock() }
            return !done && Date() < until
        }
        func finish() {
            condition.lock(); done = true; condition.broadcast(); condition.unlock()
        }
        private var catalogHasExact = false
        func catalogAnswer() -> (Int, [Match])? {
            condition.lock(); defer { condition.unlock() }
            guard catalogHasExact, let files = hits[0][.exact], !files.isEmpty else { return nil }
            done = true
            return (0, Array(files.values))
        }
        func best() -> (Int, [Match]) {
            condition.lock(); defer { condition.unlock() }
            while !done, Date() < until { _ = condition.wait(until: until) }
            done = true
            if let files = hits[0][.exact] ?? hits[0][.excludedExact], !files.isEmpty {
                return (0, Array(files.values))
            }
            for quality in MatchKind.allCases {
                for (i, byQuality) in hits.enumerated() {
                    if let found = byQuality[quality], !found.isEmpty { return (i, Array(found.values)) }
                }
            }
            return (hits.count - 1, [])
        }
    }

    private let recentLock = NSLock()
    private let recentKey = "fileSearch.recentDirectories"
    func recordOpenedFile(_ url: URL) {
        guard url.isFileURL else { return }
        let directory = url.deletingLastPathComponent().standardizedFileURL.path
        recentLock.lock(); defer { recentLock.unlock() }
        var recent = defaults.stringArray(forKey: recentKey) ?? []
        guard recent.first != directory else { return }
        recent.removeAll { $0 == directory }
        recent.insert(directory, at: 0)
        defaults.set(Array(recent.prefix(48)), forKey: recentKey)
    }

    private func recentRoots() -> [URL] {
        let directories = (defaults.stringArray(forKey: recentKey) ?? []).prefix(48)
            .map { URL(fileURLWithPath: $0, isDirectory: true) }
        var roots = directories
        for directory in directories {
            var parent = directory
            for _ in 0..<4 {
                parent.deleteLastPathComponent()
                let path = parent.path
                guard path != "/", path != UserHome.path, !UserHome.path.hasPrefix(path + "/"),
                      path != "/Volumes", parent.deletingLastPathComponent().path != "/Volumes" else { break }
                roots.append(parent)
            }
        }
        return orderedUnique(roots)
    }

    private func search(_ names: [SearchName], context: [URL], preferred: URL?, deadline: Date) -> (Int, [Match]) {
        let results = Results(count: names.count, until: deadline)
        let recent = recentRoots()
        var sessionHits: [Match] = []
        var contextFallbacks: [Int: [Match]] = [:]
        for (i, name) in names.enumerated() {
            guard !name.token.isEmpty else { continue }
            let hits = context.compactMap { makeMatch(url: $0.appendingPathComponent(name.token)) }
            if !hits.isEmpty {
                if i == 0 { return (i, deduplicateAndSort(matches: hits, limit: 24, recent: recent)) }
                // A nearby suffix is authoritative for that spelling only.
                contextFallbacks[i] = hits
                for hit in hits { results.add(hit, index: i, quality: .exact) }
            }
            // A previous window hit is a hint only. Keep searching for namesakes.
            if i == 0, let preferred {
                for root in [preferred, preferred.deletingLastPathComponent()] {
                    let url = root.appendingPathComponent(name.token).standardizedFileURL
                    if PeekResultLabels.preferred(url, directory: preferred, token: name.token),
                       let hit = makeMatch(url: url) {
                        sessionHits.append(hit)
                        results.add(hit, index: i, quality: .exact)
                    }
                }
            }
            if i == 0, name.relative, preferred == nil, context.isEmpty, let cached = FilenameCache.shared.lookup(token: name.token), let hit = makeMatch(url: cached) {
                // An old relative path is not unique across projects.
                if matchesSuffix(hit.url.path, token: name.token, inferred: false) {
                    results.add(hit, index: i, quality: .exact)
                }
            }
        }
        let volumes = searchVolumes()
        let home = URL(fileURLWithPath: UserHome.path, isDirectory: true)
        let scopes = orderedUnique(context + volumes + [home])
        #if MAS
        let catalogScopes = volumes
        #else
        let catalogScopes = [home] + volumes
        #endif
        let group = DispatchGroup()
        let workers = DispatchQueue.global(qos: .userInitiated)
        func collect(_ url: URL, fromCatalog: Bool = false) {
            let filename = url.lastPathComponent.lowercased()
            for (i, name) in names.enumerated() {
                guard let quality = name.classify(filename, excluded: !Self.skippedDirectoryNames.isDisjoint(with: url.deletingLastPathComponent().pathComponents)),
                      !name.relative || matchesSuffix(url.path, token: name.token, inferred: i > 0),
                      let match = makeMatch(url: url) else { continue }
                results.add(match, index: i, quality: quality, fromCatalog: fromCatalog)
            }
        }
        // Begin the native catalog query immediately. Searching every spelling with
        // one predicate avoids launching several Spotlight processes per selected name.
        let exact = Set(names.map(\.basename)).map { "kMDItemFSName == \"\(Self.spotlightEscaped($0))\"cd" }
        let secondary = names.filter { !$0.relative }.map { name -> String in
            if name.ext.isEmpty { return "kMDItemFSName == \"*\(Self.spotlightEscaped(name.basename))*\"cd" }
            let prefix = name.stem.prefix { !SearchName.separators.contains($0) }
            return "kMDItemFSName == \"\(Self.spotlightEscaped(prefix.isEmpty ? name.stem : String(prefix)))*.\(Self.spotlightEscaped(name.ext))\"cd"
        }
        for (i, name) in names.enumerated() {
            let known = catalog.candidates(name.basename, under: catalogScopes).compactMap { path -> Match? in
                guard !name.relative || matchesSuffix(path, token: name.token, inferred: i > 0) else { return nil }
                return makeMatch(url: URL(fileURLWithPath: path))
            }
            if !known.isEmpty {
                let nearby = recent.compactMap { makeMatch(url: $0.appendingPathComponent(name.token)) }
                if i == 0 { return (i, deduplicateAndSort(matches: sessionHits + known + nearby, limit: 24, recent: recent)) }
                for hit in known + nearby { results.add(hit, index: i, quality: .exact) }
            }
        }
        let exactQueryFinished = DispatchSemaphore(value: 0)
        for (i, clauses) in [exact, secondary].enumerated() where !clauses.isEmpty {
            workers.async(group: group) {
                defer { if i == 0 { exactQueryFinished.signal() } }
                let urls = self.spotlight(clauses.joined(separator: " || "), scopes: scopes, limit: 128)
                if i == 0 && urls.isEmpty { self.catalog.startIfNeeded(under: catalogScopes) }
                for url in urls {
                    guard results.active else { return }
                    collect(url, fromCatalog: i == 0)
                }
            }
        }
        let projects = ["Projects", "Workspace", "Code", "Dev", "work", "src", "repos"] + commonFolderNames
        let cwd = URL(fileURLWithPath: FileManager.default.currentDirectoryPath, isDirectory: true)
        let roots = orderedUnique(context + recent + (cwd.path == "/" ? [] : [cwd]) + projects.map { home.appendingPathComponent($0) } + [home])
        for root in roots where results.active {
            for (i, name) in names.enumerated() {
                let url = root.appendingPathComponent(name.token)
                if let match = makeMatch(url: url) {
                    results.add(match, index: i, quality: .exact)
                }
            }
        }
        func finish(_ answer: (Int, [Match])) -> (Int, [Match]) {
            let (index, matches) = answer
            let sorted = deduplicateAndSort(matches: contextFallbacks[index] ?? matches, limit: 24, recent: recent)
            if index == 0, names[index].relative, let first = sorted.first {
                FilenameCache.shared.store(token: names[index].token, url: first.url)
            }
            return (index, sorted)
        }
        // A warm native index can answer without starting disk walks. Slow or
        // uncovered scopes still get almost the entire shared budget to walk.
        if exactQueryFinished.wait(timeout: .now() + 0.05) == .success, let answer = results.catalogAnswer() {
            return finish(answer)
        }
        // Independent local volumes get an equal chance even when the home tree is large.
        for groupRoots in [roots] + volumes.map({ [$0] }) {
            workers.async(group: group) { self.walk(groupRoots, while: { results.active }, visit: { collect($0) }) }
        }
        group.notify(queue: workers) { results.finish() }
        return finish(results.best())
    }

    private func searchVolumes() -> [URL] {
        #if MAS
        return FolderAccess.shared.searchRoots
        #else
        let volumes = FileManager.default.mountedVolumeURLs(includingResourceValuesForKeys: [.volumeIsLocalKey], options: [.skipHiddenVolumes]) ?? []
        return volumes.filter { $0.path.hasPrefix("/Volumes/") && (try? $0.resourceValues(forKeys: [.volumeIsLocalKey]).volumeIsLocal) == true }
        #endif
    }

    func indexedCandidates(for fragment: String) -> [URL] {
        let name = Self.spotlightEscaped(fragment)
        let scopes = searchVolumes() + [URL(fileURLWithPath: UserHome.path)]
        return spotlight("kMDItemFSName == \"*\(name)*\"cd", scopes: scopes, limit: 96)
            .compactMap { makeMatch(url: $0)?.url }
    }

    /// Escapes a file name for a Spotlight query string literal.
    private static func spotlightEscaped(_ name: String) -> String {
        name.replacingOccurrences(of: "\\", with: "\\\\")
            .replacingOccurrences(of: "\"", with: "\\\"")
            .replacingOccurrences(of: "*", with: "\\*")
    }

    private func spotlight(_ predicate: String, scopes: [URL], limit: Int) -> [URL] {
        guard let query = MDQueryCreate(nil, predicate as CFString, nil, nil) else { return [] }
        MDQuerySetSearchScope(query, scopes.map(\.path) as CFArray, 0)
        MDQuerySetMaxCount(query, limit)
        let finished = DispatchSemaphore(value: 0)
        DispatchQueue.global(qos: .userInitiated).async {
            MDQueryExecute(query, CFOptionFlags(kMDQuerySynchronous.rawValue))
            finished.signal()
        }
        guard finished.wait(timeout: .now() + 0.8) == .success else { MDQueryStop(query); return [] }
        return (0..<MDQueryGetResultCount(query)).compactMap { index in
            guard let raw = MDQueryGetResultAtIndex(query, index) else { return nil }
            let item = Unmanaged<MDItem>.fromOpaque(raw).takeUnretainedValue()
            guard let path = MDItemCopyAttribute(item, kMDItemPath) as? String else { return nil }
            return URL(fileURLWithPath: path)
        }
    }

    private func walk(_ roots: [URL], while active: () -> Bool, visit: (URL) -> Void) {
        var queue = roots.map { ($0, 0) }
        var visited = Set<URL>()
        var cursor = 0
        let keys: Set<URLResourceKey> = [.isDirectoryKey, .isSymbolicLinkKey, .isPackageKey]
        while cursor < queue.count, visited.count < 50_000, active() {
            let (dir, depth) = queue[cursor]
            cursor += 1
            guard visited.insert(dir.standardizedFileURL).inserted,
                  let children = try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: Array(keys), options: [.skipsHiddenFiles]) else { continue }
            for (index, url) in children.enumerated() {
                if index % 64 == 0 && !active() { return }
                guard let values = try? url.resourceValues(forKeys: keys) else { continue }
                if values.isDirectory == true {
                    if depth < 12, values.isSymbolicLink != true, values.isPackage != true, isSearchableDirectory(url) {
                        queue.append((url, depth + 1))
                    }
                } else {
                    visit(url)
                }
            }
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

    private func sortedMatches(_ matches: [Match], limit: Int, recent: [URL]) -> [Match] {
        let recentPrefixes = recent.map { $0.path + "/" }
        let ranks = Dictionary(uniqueKeysWithValues: matches.map { match in
            (match.url, recentPrefixes.firstIndex(where: match.url.path.hasPrefix) ?? Int.max)
        })
        let sorted = matches.sorted { a, b in
            if ranks[a.url] != ranks[b.url] { return ranks[a.url, default: .max] < ranks[b.url, default: .max] }
            let aPref = isUnderPreferred(a.url.path)
            let bPref = isUnderPreferred(b.url.path)
            if aPref != bPref { return aPref && !bPref }
            if a.isInUserHome != b.isInUserHome { return a.isInUserHome && !b.isInUserHome }
            switch (a.lastModified, b.lastModified) {
            case let (la?, lb?) where la != lb: return la > lb
            case (_?, nil): return true
            case (nil, _?): return false
            default:
                if a.url.path.count != b.url.path.count { return a.url.path.count < b.url.path.count }
                return a.url.path < b.url.path
            }
        }
        return Array(sorted.prefix(limit))
    }

    private func deduplicateAndSort(matches: [Match], limit: Int, recent: [URL]) -> [Match] {
        var seen = Set<String>()
        var unique: [Match] = []
        for match in matches {
            if seen.insert(match.url.path).inserted { unique.append(match) }
        }
        return sortedMatches(unique, limit: limit, recent: recent)
    }

    /// Explicit path fragments can begin mid-folder ("loads/Glance/x.png").
    /// An inferred folder column must match the entire parent directory name.
    private func matchesSuffix(_ path: String, token: String, inferred: Bool) -> Bool {
        let lower = path.lowercased()
        let suffix = token.lowercased()
        return lower.hasSuffix(inferred ? "/" + suffix : suffix)
    }

    private func isSearchableDirectory(_ url: URL) -> Bool {
        !Self.skippedDirectoryNames.contains(url.lastPathComponent)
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

}
