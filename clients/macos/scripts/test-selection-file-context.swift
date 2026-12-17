// Non-UI regression for a selected README.md with namesakes in other projects.
import Foundation

@main
struct SelectionFileContextTests {
    static func main() throws {
        let fm = FileManager.default
        let root = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        defer { try? fm.removeItem(at: root) }
        let marketing = root.appendingPathComponent("design/marketing", isDirectory: true)
        let remote = root.appendingPathComponent("ppremote", isDirectory: true)
        for dir in [marketing, remote] {
            try fm.createDirectory(at: dir, withIntermediateDirectories: true)
            try Data().write(to: dir.appendingPathComponent("README.md"))
        }
        let detector = PathDetector()
        func readmes(in directories: [URL]) -> [URL] {
            detector.detectAll("README.md", contextDirectories: directories).compactMap { $0.url?.standardizedFileURL }
        }
        let expected = marketing.appendingPathComponent("README.md").standardizedFileURL
        let other = remote.appendingPathComponent("README.md").standardizedFileURL
        precondition(readmes(in: [marketing]) == [expected])
        precondition(readmes(in: [remote]) == [other])
        precondition(Set(readmes(in: [remote, marketing])) == Set([other, expected]))
        precondition(detector.detectAll("README.md").first?.unresolvedToken == "README.md")
        // A spaced script name must never degrade into an extensionless
        // "burst" search, even when a terminal provides no directory.
        let script = "03 burst.command"
        let target = marketing.appendingPathComponent(script)
        try Data("echo example".utf8).write(to: target)
        try Data().write(to: remote.appendingPathComponent("burst.png"))
        let unresolved = detector.detectAll(script)
        precondition(unresolved.count == 1 && unresolved.first?.unresolvedToken == script)
        for selection in [script, "03\\ burst.command", "`03 burst.command`", target.path] {
            let hits = detector.detectAll(selection, contextDirectories: [remote, marketing])
            guard hits.count == 1, case .localText(let url) = hits.first, url == target else {
                fatalError("Expected a single script text preview for " + selection)
            }
        }
        let preceding = "loker@host ppremote % ls\nREADME.md\nloker@host marketing % ls\n"
        let hint = ShellDirectories.promptDirectory(in: preceding)
        precondition(hint == "marketing")
        let shells = [(remote, true), (marketing, true)]
        precondition(readmes(in: ShellDirectories.matchingDirectories(shells, prompt: hint)) == [expected])
        precondition(ShellDirectories.matchingDirectories([(remote, false)], prompt: nil).isEmpty)
        precondition(ShellDirectories.promptDirectory(in: "plain output\n") == nil)
        let dirs = ShellDirectories.candidates(sourcePID: getpid(), prompt: marketing.path)
        precondition(readmes(in: dirs) == [expected])
        print("Selection directory and duplicate README checks passed")
    }
}
