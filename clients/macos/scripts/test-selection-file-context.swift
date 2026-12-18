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
        let a = marketing.appendingPathComponent("output/images/cover.png")
        let b = remote.appendingPathComponent("output/images/cover.png")
        let c = remote.appendingPathComponent("other/cover.png")
        let unique = remote.appendingPathComponent("notes.md")
        let labels = PeekResultLabels.folders(for: [a, b, c, unique, a, expected, other])
        precondition(labels[a] == "marketing/output/images")
        precondition(labels[b] == "ppremote/output/images")
        precondition(labels[c] == "other" && labels[unique] == nil)
        precondition(labels[expected] == "marketing" && labels[other] == "ppremote")
        precondition(PeekResultLabels.folders(for: [a, a]).isEmpty)
        for count in 1...24 {
            for index in 0..<count {
                for down in [true, false] {
                    let next = PeekResultLabels.adjacentRow(index, count: count, down: down)
                    precondition((0..<count).contains(next))
                    let row = min(max(0, index / 3 + (down ? 1 : -1)), (count - 1) / 3)
                    precondition(next == min(count - 1, 3 * row + index % 3))
                }
            }
        }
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
        for folder in [remote, marketing] {
            let file = folder.appendingPathComponent("output folder/最新 result.png")
            try fm.createDirectory(at: file.deletingLastPathComponent(), withIntermediateDirectories: true)
            try Data().write(to: file)
        }
        let relative = "output folder/最新 result.png"
        let current = marketing.appendingPathComponent(relative)
        let output = current.deletingLastPathComponent()
        for token in [relative, "./" + relative, "`" + relative + "`"] {
            precondition(detector.detectAll(token, contextDirectories: [marketing]).compactMap(\.url) == [current])
        }
        precondition(detector.detectAll(relative, contextDirectories: [marketing, remote]).count == 2)
        precondition(PeekResultLabels.preferred(current, directory: output, token: relative))
        precondition(PeekResultLabels.preferred(current, directory: output, token: current.lastPathComponent))
        precondition(!PeekResultLabels.preferred(remote.appendingPathComponent(relative), directory: output, token: relative))
        precondition(!PeekResultLabels.preferred(current, directory: nil, token: relative))
        for count in 1...100 {
            for focus in 0..<count {
                let indices = PeekResultLabels.visibleIndices(focused: focus, count: count)
                precondition(indices.first == focus && indices.count <= 6)
                precondition(Set(indices) == Set((0..<count).filter { $0 / 6 == focus / 6 }))
            }
        }
        var samples: [Double] = []
        for _ in 0..<100 {
            let start = ProcessInfo.processInfo.systemUptime
            let result = detector.detectAll(relative, contextDirectories: [marketing])
            samples.append((ProcessInfo.processInfo.systemUptime - start) * 1000)
            precondition(result.compactMap(\.url) == [current])
        }
        print("100 local detector calls, p95 ms", samples.sorted()[94])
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
