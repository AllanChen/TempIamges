// Standalone non-UI regression test. Compile with RecentCopiedFiles.swift,
// PathCompleter.swift and FolderAccess.swift; no access to the user's clipboard.
import Foundation

@main
struct CopiedFilenameSearchTests {
    static func main() throws {
        let fm = FileManager.default
        let root = fm.temporaryDirectory.resolvingSymlinksInPath().appendingPathComponent(UUID().uuidString, isDirectory: true)
        try fm.createDirectory(at: root, withIntermediateDirectories: true)
        defer { try? fm.removeItem(at: root) }

        func file(_ path: String) throws -> URL {
            let url = root.appendingPathComponent(path)
            try fm.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
            try Data().write(to: url)
            return url
        }
        let original = try file("A/海报终稿.png")
        let backup = try file("B/海报终稿备份.png")
        let sibling = try file("B/海报草稿.png")
        let duplicate = try file("C/海报终稿.png")
        let space = try file("B/Café Photo.png")
        let hidden = try file("B/nested/深层图片.png")
        let unsupported = try file("B/海报草稿.exe")

        func search(_ query: String, _ copies: [URL], context: [URL] = []) -> [URL] {
            CopiedFilenameSearch.candidates(query: query, copied: copies, context: context,
                                            accepts: { $0.lowercased() == "png" })
        }
        precondition(search("海报终稿", [backup, original]) == [original])
        precondition(search("草稿", [backup]) == [sibling])
        precondition(search("海报草稿", [backup, unsupported]) == [sibling])
        precondition(search("cafe photo.PN", [backup]) == [space])
        let sameName = search("海报终稿.png", [duplicate, backup, original, duplicate])
        precondition(sameName == [duplicate, original])
        precondition(!CopiedFilenameSearch.isClear(sameName, query: "海报终稿.png"))
        precondition(search("海报终稿.png", [duplicate], context: [original.deletingLastPathComponent()]) == [original])
        precondition(search("深层", [backup]).isEmpty && fm.fileExists(atPath: hidden.path))
        precondition(CopiedFilenameSearch.ranked([backup, sibling, original], query: "海报终稿") == [original])
        precondition(CopiedFilenameSearch.query(for: "  终稿 ") == "终稿")
        precondition(CopiedFilenameSearch.query(for: "A/海报") == nil)
        precondition(CopiedFilenameSearch.query(for: "海报\n草稿") == nil)
        try fm.removeItem(at: original)
        precondition(search("海报终稿.png", [original]).isEmpty)
        print("Copied filename search checks passed")
    }
}
