// Standalone, non-UI. From the repository root:
// swiftc -D MAS clients/macos/Glance/Sources/{FileNameResolver,FileNameCatalog,PathDetector,PathCompleter}.swift clients/macos/scripts/test-search-parity.swift -o /tmp/glance-search-parity
import Foundation

// Isolate the home folder, sandbox grants, preferences and caches from the installed client.
enum Logger { static func info(_ text: String) {}; static func redact(_ text: String) -> String { text } }
enum ClientEnvironment { static let appName = "GlanceSearchTest" }
enum UserHome {
    static let path = "/tmp/glance-search-" + UUID().uuidString
    static func expandingTilde(_ text: String) -> String { text.hasPrefix("~/") ? path + text.dropFirst() : text }
}
struct FolderAccess {
    static let shared = FolderAccess()
    let searchRoots = [URL(fileURLWithPath: UserHome.path, isDirectory: true)]
}
final class FilenameCache {
    static let shared = FilenameCache()
    func lookup(token: String) -> URL? { nil }
    func store(token: String, url: URL) {}
}

@main struct SearchParityTests {
    static func check(_ ok: Bool, _ message: String) {
        if !ok { fatalError(message) }
    }

    static func main() async throws {
        let fm = FileManager.default
        let root = URL(fileURLWithPath: UserHome.path, isDirectory: true)
        try fm.createDirectory(at: root, withIntermediateDirectories: true)
        let cwd = fm.currentDirectoryPath
        defer {
            fm.changeCurrentDirectoryPath(cwd)
            try? fm.removeItem(at: root)
        }
        check(fm.changeCurrentDirectoryPath(root.path), "isolated cwd")
        let suite = "GlanceSearchTest." + UUID().uuidString
        let defaults = UserDefaults(suiteName: suite)!
        defer { defaults.removePersistentDomain(forName: suite) }
        let resolver = FileNameResolver(defaults: defaults, catalogStore: root.appendingPathComponent(".index.plist"))
        let detector = PathDetector()
        func file(_ path: String) throws -> URL {
            let url = root.appendingPathComponent(path)
            try fm.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            try Data().write(to: url)
            return url
        }
        func search(_ token: String, in context: [URL] = [], preferred: URL? = nil) async -> [URL] {
            await withCheckedContinuation { reply in
                resolver.resolveSelection(token: token, contextDirectories: context, preferredDirectory: preferred, isCurrent: { true }) { _, matches in
                    reply.resume(returning: matches.map(\.url))
                }
            }
        }
        func tokens(_ text: String) -> [String] { detector.detectAll(text).compactMap(\.unresolvedToken) }
        check(tokens("-rw-r--r--  1 user staff  354 Dec  9 12:40 01 My Notes.md") == ["01 My Notes.md"], "ls size/date columns")
        check(tokens("2026/12/07  17:37  75,481 SCRIPT.md") == ["SCRIPT.md"], "cmd size column")
        check(tokens("-a----  2026/12/7  17:37  123 clipboar\r\n                    d-file.png\r\n-a----  2026/12/7  17:40  22 last.md") == ["clipboard-file.png", "last.md"], "wrapped filename")
        check(tokens("a.md\n  b.png") == ["a.md", "b.png"], "independent rows")
        check(tokens("Read(src/Glance.App/Peek/file.cs)") == ["src/Glance.App/Peek/file.cs"], "extension in directory")
        let fullName = "苍龙 · 龙头特写.png"
        let full = try file("Desktop/星渊 · 驭龙/" + fullName)
        let short = try file("Other/龙头特写.png")
        let shortContext = [short.deletingLastPathComponent()]
        check(tokens(fullName) == [fullName], "keep the complete middle-dot filename")
        check(tokens("assets/" + fullName) == ["assets/" + fullName], "keep the relative path and middle dot")
        check(tokens("星渊 · 驭龙/" + fullName) == ["星渊 · 驭龙/" + fullName], "keep the middle-dot directory")
        check(await search(fullName, in: shortContext) == [full], "full filename on disk beats a nearby suffix")
        check(await search("缺失 · 龙头特写.png", in: shortContext) == [short], "suffix fallback when full name is absent")
        let spacedName = "苍龙  龙头特写.png"
        let nested = try file("Desktop/苍龙/龙头特写.png")
        _ = try file("Desktop/新苍龙/龙头特写.png")
        let otherNested = try file("Other/苍老/龙头特写.png")
        check(tokens(spacedName) == [spacedName], "preserve repeated spaces for exact lookup")
        check(await search(spacedName, in: shortContext) == [nested], "folder and filename beat an unrelated nearby file")
        check(await search("苍老  龙头特写.png") == [otherNested], "use the selected folder's exact name")
        let literal = try file("Project/" + spacedName)
        check(await search(spacedName, in: [nested.deletingLastPathComponent().deletingLastPathComponent()]) == [literal],
              "literal spaces in a filename beat an inferred directory")
        let multiWord = try file("Desktop/星渊 · 驭龙/龙头 特写.png")
        for separator in ["   ", "\t"] {
            let selection = "星渊 · 驭龙" + separator + "龙头 特写.png"
            check(tokens(selection) == [selection], "preserve folder and filename columns")
            check(await search(selection, in: shortContext) == [multiWord], "spaces within both columns")
        }
        check(await search("没有这个目录  龙头特写.png", in: shortContext) == [short], "missing folder still allows filename fallback")
        let desktop = root.appendingPathComponent("Desktop", isDirectory: true)
        let folderNames = ["红火蚁林间漫步", "黄鹤楼讲解展台", "澄川制药厂", "科普视频参考", "蝴蝶破蛹", "粤看粤爱",
                           "星渊 · 驭龙", "蝴蝶破蛹 · AI原创"]
        let folders = folderNames.map { desktop.appendingPathComponent($0, isDirectory: true) }
        for folder in folders { try fm.createDirectory(at: folder, withIntermediateDirectories: true) }
        func selectedFolders(_ text: String, in context: [URL] = []) -> [URL] {
            detector.detectAll(text, contextDirectories: context).compactMap { hit in
                guard case .localFolder(let url) = hit else { return nil }
                return url
            }
        }
        for folder in folders {
            check(selectedFolders(folder.lastPathComponent) == [folder], "single Desktop folder")
        }
        let folderList = folderNames.joined(separator: "\n")
        check(selectedFolders(folderList) == folders, "Desktop folder multiselection in order")
        let otherFolder = root.appendingPathComponent(folderNames[0], isDirectory: true)
        try fm.createDirectory(at: otherFolder, withIntermediateDirectories: false)
        check(selectedFolders(folderNames[0], in: [root]) == [otherFolder], "source folder beats Desktop")
        let finderItems = [otherFolder] + folders
        check(selectedFolders(finderItems.map(\.absoluteString).joined(separator: "\n")) == finderItems,
              "Finder URLs preserve the location and order of folders with identical names")
        let mixedFile = try file("Desktop/Notes.md")
        let mixedSelection = [folders[0], mixedFile, folders[7]]
        check(detector.detectAll(mixedSelection.map(\.absoluteString).joined(separator: "\n")).compactMap(\.url)
              == mixedSelection, "mixed Finder file and folder selection")
        let odd = try file("out/thing.unknown")
        let note = try file("Project/Read Me.md")
        let paths = detector.detectAll("built \(odd.path) and wrote \"\(note.path)\"").compactMap(\.url)
        check(Set(paths) == Set([odd, note]), "known and unknown embedded paths")
        let mixed = detector.detectAll("files: `src/Glance.App/Peek/MediaPre\n  view.cs` and \(odd.path)")
        check(mixed.contains { $0.unresolvedToken == "src/Glance.App/Peek/MediaPreview.cs" } && mixed.contains { $0.url == odd }, "wrapped path beside a concrete hit")
        let first = try file("Project/docs/notes.md")
        let other = try file("Other/notes.md")
        check(await search("please open notes.md", in: [first.deletingLastPathComponent()]) == [first], "source directory and shorter term")
        check(await search("notes.md", in: [other.deletingLastPathComponent()], preferred: first.deletingLastPathComponent()) == [other], "current folder wins over session")
        let remembered = await search("notes.md", preferred: first.deletingLastPathComponent())
        check(remembered.contains(first) && remembered.contains(other), "session preserves namesakes")
        let longer = try file("Project/docs/Read notes.md")
        check(await search("Read notes.md", in: [first.deletingLastPathComponent()]) == [longer], "full filename priority")
        resolver.recordOpenedFile(other)
        let sameName = await search("notes.md")
        check(sameName.first == other && sameName.contains(first), "recent directory ranking")
        let copy = try file("Project/clip (1).mp4")
        let unrelated = try file("Project/clipart.mp4")
        let copies = await search("clip.mp4")
        check(copies.contains(copy) && !copies.contains(unrelated), "copy separator and extension")
        let original = try file("Project/clip.mp4")
        check(await search("clip.mp4") == [original], "exact file beats copy")
        check(await search("Missing/clip.mp4").isEmpty, "relative suffix restricts location")
        let start = Date()
        check(await search("please open absent.md").isEmpty, "missing file")
        check(Date().timeIntervalSince(start) < 2.5, "all terms share the timeout")
        let catalogFile = root.appendingPathComponent(".test-catalog.plist")
        let catalog = FileNameCatalog(store: catalogFile, excluded: ["node_modules"])
        let indexed = try file("Indexable/Read Me.md")
        _ = try file("Indexable/node_modules/Read Me.md")
        let scope = [indexed.deletingLastPathComponent()]
        catalog.startIfNeeded(under: scope)
        func eventually(_ predicate: () -> Bool) async -> Bool {
            for _ in 0..<60 {
                if predicate() { return true }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            return false
        }
        check(await eventually { catalog.candidates("read me.md", under: scope).count == 1 && fm.fileExists(atPath: catalogFile.path) }, "catalog build and persistence")
        check(catalog.candidates("read me.md", under: [root]).isEmpty, "catalog scoped to its roots")
        if CommandLine.arguments.contains("--events") {
            let added = try file("Indexable/Added.md")
            check(await eventually { !catalog.candidates("added.md", under: scope).isEmpty }, "catalog receives a creation")
            try fm.removeItem(at: added)
            check(await eventually { catalog.candidates("added.md", under: scope).isEmpty }, "catalog receives a deletion")
        }
        print("Search parity checks passed")
    }
}
