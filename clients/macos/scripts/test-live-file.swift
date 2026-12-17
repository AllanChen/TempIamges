// Run with LiveFile.swift and -D LIVE_TEST. No application or user cache access.
#if LIVE_TEST
import Foundation

@main
enum LiveTests {
    static func main() throws {
        let manager = FileManager.default
        let dir = manager.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try manager.createDirectory(at: dir, withIntermediateDirectories: true)
        defer {
            try? manager.removeItem(at: dir)
            try? manager.removeItem(at: LiveArchive.root)
        }
        let url = dir.appendingPathComponent("example.png")
        func put(_ text: String, atomic: Bool = false) throws {
            try Data(text.utf8).write(to: url, options: atomic ? .atomic : [])
        }
        let output = DispatchSemaphore(value: 0)
        var results: [Data?] = []
        let lock = NSLock()
        let live = LiveFile(url) { bytes in
            lock.lock()
            results.append(bytes)
            lock.unlock()
            output.signal()
        }
        func expect(_ value: String?) {
            precondition(output.wait(timeout: .now() + 5) == .success, "no file event")
            lock.lock()
            defer { lock.unlock() }
            precondition(results.removeFirst() == value.map { Data($0.utf8) }, "wrong file version")
        }
        try put("one")
        live.start()
        expect("one")
        try put("two", atomic: true)
        expect("two")
        try put("partial")
        try put("three")
        expect("three")
        try manager.removeItem(at: url)
        expect(nil)
        try put("four", atomic: true)
        expect("four")
        try put("")
        expect(nil)
        live.stop()
        Thread.sleep(forTimeInterval: 0.1)
        try put("stopped")
        precondition(output.wait(timeout: .now() + 0.6) == .timedOut)
        for i in 0...22 {
            let data = Data(String(i).utf8)
            for _ in 0..<2 { try LiveArchive.record(data, url: url, key: LiveFile.key(data)) }
        }
        let list = LiveArchive.list(LiveArchive.folder(url))
        precondition(list.count == 20)
        precondition(LiveFile.read(list[0]) == Data("22".utf8))
        precondition(LiveFile.read(list[19]) == Data("3".utf8))
        let remaining = try LiveArchive.purge(now: Date().addingTimeInterval(8 * 86400))
        precondition(remaining == 0)
        precondition(LiveFile.read(url) == Data("stopped".utf8))
        print("LiveFile OK: replacement, burst, removal, recreation, empty, stop, deduplication, cap, expiry, source intact")
    }
}
#endif
