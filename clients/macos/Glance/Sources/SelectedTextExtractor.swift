import AppKit
import ApplicationServices
import CoreGraphics

struct SelectionResult {
    let text: String
    let bounds: CGRect?  // AX screen coords (top-left origin, y-down). nil when unavailable.
    /// The source window's folder, or plausible shell directories if the
    /// window supplies none. Multiple shell candidates have equal authority.
    var contextDirectories: [URL] = []
    var sourceWindow: AXUIElement?

}

/// Working directories of the user's interactive shells, read from the process
/// table (the user's own processes need no permission). This covers terminals
/// that publish no window folder (VS Code, Cursor, iTerm2, Warp): shells started
/// by the source app are preferred. Shells outside that app are considered
/// only when the selection's prompt independently identifies their directory.
enum ShellDirectories {
    private static let shellNames: Set<String> = [
        "zsh", "bash", "fish", "sh", "dash", "ksh", "tcsh", "nu", "pwsh", "xonsh", "elvish"
    ]

    /// Directory field in the nearest user@host shell prompt above the selection.
    static func promptDirectory(in precedingText: String) -> String? {
        for line in precedingText.components(separatedBy: .newlines).suffix(600).reversed() {
            // PowerShell Core and recursive ls headers can identify a directory
            // even when the terminal does not expose its current directory via AX.
            let value = line.trimmingCharacters(in: .whitespaces)
            for prefix in ["Directory:", "目录:", "目录："] where value.hasPrefix(prefix) {
                let path = value.dropFirst(prefix.count).trimmingCharacters(in: .whitespaces)
                if path.hasPrefix("/") || path.hasPrefix("~/") { return path }
            }
            if value.hasPrefix("PS /"), let end = value.firstIndex(of: ">") { return String(value[value.index(value.startIndex, offsetBy: 3)..<end]) }
            if value.hasPrefix("/"), value.hasSuffix(":") { return String(value.dropLast()) }
            let fields = line.split(maxSplits: 1, whereSeparator: { $0.isWhitespace })
            guard fields.count == 2, fields[0].contains("@"),
                  let marker = fields[1].range(of: #"\s[%$#](?:\s|$)"#, options: .regularExpression) else { continue }
            return String(fields[1][..<marker.lowerBound])
        }
        return nil
    }

    static func candidates(sourcePID: pid_t?, prompt: String? = nil) -> [URL] {
        guard let sourcePID else { return [] }
        if let prompt, prompt.hasPrefix("/") || prompt == "~" || prompt.hasPrefix("~/") {
            let path = UserHome.expandingTilde(prompt)
            var directory: ObjCBool = false
            if FileManager.default.fileExists(atPath: path, isDirectory: &directory), directory.boolValue {
                return [URL(fileURLWithPath: path, isDirectory: true)]
            }
        }
        let capacity = proc_listallpids(nil, 0)
        guard capacity > 0 else { return [] }
        var pids = [pid_t](repeating: 0, count: Int(capacity) + 64)
        let filled = pids.withUnsafeMutableBufferPointer {
            proc_listallpids($0.baseAddress, Int32($0.count * MemoryLayout<pid_t>.size))
        }
        guard filled > 0 else { return [] }

        struct Process { let ppid: pid_t; let name: String; let started: UInt64; let hasTerminal: Bool }
        let uid = getuid()
        var processes: [pid_t: Process] = [:]
        for pid in pids.prefix(Int(filled)) where pid > 0 {
            var info = proc_bsdinfo()
            let size = Int32(MemoryLayout<proc_bsdinfo>.size)
            guard proc_pidinfo(pid, PROC_PIDTBSDINFO, 0, &info, size) == size, info.pbi_uid == uid else { continue }
            let name = withUnsafeBytes(of: info.pbi_comm) { String(cString: $0.bindMemory(to: CChar.self).baseAddress!) }
            processes[pid] = Process(ppid: pid_t(info.pbi_ppid), name: name, started: info.pbi_start_tvsec,
                                     hasTerminal: info.e_tdev != 0 && info.e_tdev != UInt32.max)
        }
        // Otty can insert a root-owned login between the app and our shell.
        // Full BSD info is unavailable for it. Only bridge the parent link
        // using short metadata, never query another user's working directory.
        func loginParent(_ pid: pid_t) -> pid_t? {
            var info = proc_bsdshortinfo()
            let size = Int32(MemoryLayout<proc_bsdshortinfo>.size)
            guard proc_pidinfo(pid, PROC_PIDT_SHORTBSDINFO, 0, &info, size) == size,
                  info.pbsi_uid == 0 else { return nil }
            let name = withUnsafeBytes(of: info.pbsi_comm) { String(decoding: $0.prefix { $0 != 0 }, as: UTF8.self) }
            return name == "login" ? pid_t(info.pbsi_ppid) : nil
        }
        func isDescendant(_ pid: pid_t, of ancestor: pid_t) -> Bool {
            var current = pid
            for _ in 0..<64 {
                guard let parent = processes[current]?.ppid ?? loginParent(current), parent > 1 else { return false }
                if parent == ancestor { return true }
                current = parent
            }
            return false
        }
        // Include interactive Codex (it can start in a different directory
        // from its shell), but never background Codex app servers.
        let shells = processes.filter {
            $0.value.hasTerminal && (shellNames.contains($0.value.name) || $0.value.name == "codex")
        }
            .map { entry in (pid: entry.key, process: entry.value,
                             own: isDescendant(entry.key, of: sourcePID)) }
            .sorted { $0.own != $1.own ? $0.own : $0.process.started > $1.process.started }

        let folders = shells.compactMap { shell -> (URL, Bool)? in
            guard shell.own || prompt != nil, let path = workingDirectory(of: shell.pid) else { return nil }
            return (URL(fileURLWithPath: path, isDirectory: true).standardizedFileURL, shell.own)
        }
        return matchingDirectories(folders, prompt: prompt)
    }

    static func matchingDirectories(_ folders: [(URL, Bool)], prompt: String?) -> [URL] {
        var own: [URL] = []
        var other: [URL] = []
        for (directory, belongsToSource) in folders {
            if let prompt, directory.lastPathComponent != prompt && !directory.path.hasSuffix("/" + prompt) { continue }
            if belongsToSource {
                if !own.contains(directory) { own.append(directory) }
            } else if prompt != nil, !other.contains(directory) {
                other.append(directory)
            }
        }
        return own.isEmpty ? other : own
    }

    private static func workingDirectory(of pid: pid_t) -> String? {
        var info = proc_vnodepathinfo()
        let size = Int32(MemoryLayout<proc_vnodepathinfo>.size)
        guard proc_pidinfo(pid, PROC_PIDVNODEPATHINFO, 0, &info, size) == size else { return nil }
        let path = withUnsafeBytes(of: info.pvi_cdir.vip_path) {
            String(cString: $0.bindMemory(to: CChar.self).baseAddress!)
        }
        return path.isEmpty || path == "/" ? nil : path
    }
}

class SelectedTextExtractor {
    /// A bounded AX-only read used to decide whether a visible Peek should
    /// close or be replaced. Clipboard fallback is intentionally excluded:
    /// synthesizing Copy would make the toggle slow and disturb the source app.
    func extractSelectionFast(fromPID pid: pid_t?, timeout: TimeInterval = 0.05,
                              completion: @escaping (SelectionResult?) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            let result = self?.readViaAXWithTimeout(timeout: timeout, fromPID: pid)
            DispatchQueue.main.async { completion(result) }
        }
    }

    func extractSelection(completion: @escaping (SelectionResult?) -> Void) {
        extractSelection(fromPID: nil, completion: completion)
    }

    /// `fromPID` scopes the AX read to a specific source application. This is
    /// required on repeat activations: after our own windows take focus, the
    /// system-wide focused element no longer holds the user's selection, but
    /// the source app's focused element still does.
    func extractSelection(fromPID pid: pid_t?, allowClipboardFallback: Bool = false, completion: @escaping (SelectionResult?) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else {
                DispatchQueue.main.async { completion(nil) }
                return
            }

            if let axResult = self.readViaAXWithTimeout(timeout: 1.0, fromPID: pid) {
                DispatchQueue.main.async { completion(axResult) }
                return
            }

            Logger.info("SelectedTextExtractor: AX yielded nothing or timed out, trying clipboard")

            // Both clipboard routes need the same source context as an AX selection.
            if var selection = self.readViaClipboard() ?? (allowClipboardFallback ? self.readClipboardDirectly() : nil) {
                if let pid {
                    let app = AXUIElementCreateApplication(pid)
                    AXUIElementSetMessagingTimeout(app, 0.15)
                    selection.sourceWindow = self.sourceWindow(element: app)
                    selection.contextDirectories = selection.sourceWindow.flatMap(self.readContextDirectory).map { [$0] }
                        ?? ShellDirectories.candidates(sourcePID: pid)
                }
                let clipboardResult = selection
                DispatchQueue.main.async { completion(clipboardResult) }
                return
            }

            DispatchQueue.main.async { completion(nil) }
        }
    }

    func readClipboardDirectly(completion: @escaping (SelectionResult?) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else {
                DispatchQueue.main.async { completion(nil) }
                return
            }
            let result = self.readClipboardDirectly()
            DispatchQueue.main.async { completion(result) }
        }
    }

    // MARK: - AX path (native Cocoa apps)

    private func readViaAXWithTimeout(timeout: TimeInterval, fromPID: pid_t? = nil) -> SelectionResult? {
        let semaphore = DispatchSemaphore(value: 0)
        var result: SelectionResult?
        DispatchQueue.global(qos: .userInitiated).async {
            result = self.readViaAX(fromPID: fromPID)
            semaphore.signal()
        }
        let waitResult = semaphore.wait(timeout: .now() + timeout)
        if waitResult == .timedOut {
            Logger.info("SelectedTextExtractor: AX read timed out after \(timeout)s")
            return nil
        }
        return result
    }

    private func readViaAX(fromPID: pid_t? = nil) -> SelectionResult? {
        let systemWide: AXUIElement
        if let fromPID {
            systemWide = AXUIElementCreateApplication(fromPID)
        } else {
            systemWide = AXUIElementCreateSystemWide()
        }

        var focusedElement: CFTypeRef?
        let focusResult = AXUIElementCopyAttributeValue(
            systemWide,
            kAXFocusedUIElementAttribute as CFString,
            &focusedElement
        )
        guard focusResult == .success,
              let raw = focusedElement,
              CFGetTypeID(raw) == AXUIElementGetTypeID() else {
            Logger.info("SelectedTextExtractor: No focused element (status=\(focusResult.rawValue))")
            return nil
        }
        let element = raw as! AXUIElement

        var selected: CFTypeRef?
        let selResult = AXUIElementCopyAttributeValue(
            element,
            kAXSelectedTextAttribute as CFString,
            &selected
        )
        guard selResult == .success,
              let val = selected,
              CFGetTypeID(val) == CFStringGetTypeID() else {
            Logger.info("SelectedTextExtractor: kAXSelectedText unavailable (status=\(selResult.rawValue))")
            return nil
        }

        let text = (val as! CFString) as String
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            Logger.info("SelectedTextExtractor: AX selected text empty")
            return nil
        }

        let bounds = readSelectionBounds(element: element)
        var sourcePID: pid_t = 0
        let source = sourceWindow(element: element)
        let window = source.flatMap(readContextDirectory)
        let pid = AXUIElementGetPid(element, &sourcePID) == .success ? sourcePID : fromPID
        let contexts = window.map { [$0] } ?? ShellDirectories.candidates(sourcePID: pid, prompt: promptDirectory(element: element, selected: text))
        Logger.info("SelectedTextExtractor: AX selection context=\(window == nil ? "shell" : "window") (\(contexts.count) directories)")
        return SelectionResult(text: trimmed, bounds: bounds, contextDirectories: contexts, sourceWindow: source)
    }

    private func promptDirectory(element: AXUIElement, selected: String) -> String? {
        guard let range = selectedRange(element), range.location > 0 else { return nil }
        let length = min(range.location, 4096)
        var preceding = CFRange(location: range.location - length, length: length)
        guard let parameter = AXValueCreate(.cfRange, &preceding) else { return nil }
        var raw: CFTypeRef?
        if AXUIElementCopyParameterizedAttributeValue(element, kAXStringForRangeParameterizedAttribute as CFString,
                                                     parameter, &raw) == .success, let text = raw as? String {
            return ShellDirectories.promptDirectory(in: text)
        }
        // Some terminals expose the text and selection offsets but no range
        // reader. Verify those offsets refer to this selection before using them.
        guard AXUIElementCopyAttributeValue(element, kAXValueAttribute as CFString, &raw) == .success,
              let contents = raw as? NSString, range.location <= contents.length,
              range.length <= contents.length - range.location,
              contents.substring(with: NSRange(location: range.location, length: range.length)) == selected else { return nil }
        let before = contents.substring(with: NSRange(location: preceding.location, length: preceding.length))
        return ShellDirectories.promptDirectory(in: before)
    }

    /// The selection's window `AXDocument` as a folder. Runs on the AX read queue.
    private func sourceWindow(element: AXUIElement) -> AXUIElement? {
        var window: CFTypeRef?
        if AXUIElementCopyAttributeValue(element, kAXWindowAttribute as CFString, &window) != .success {
            var pid: pid_t = 0
            guard AXUIElementGetPid(element, &pid) == .success,
                  AXUIElementCopyAttributeValue(AXUIElementCreateApplication(pid),
                                                kAXFocusedWindowAttribute as CFString, &window) == .success
            else { return nil }
        }
        guard let window, CFGetTypeID(window) == AXUIElementGetTypeID() else { return nil }
        return (window as! AXUIElement)
    }

    private func readContextDirectory(_ window: AXUIElement) -> URL? {
        var document: CFTypeRef?
        guard AXUIElementCopyAttributeValue(window, kAXDocumentAttribute as CFString,
                                            &document) == .success else { return nil }
        let url: URL?
        if let raw = document as? String {
            url = raw.hasPrefix("/") ? URL(fileURLWithPath: raw) : URL(string: raw)
        } else {
            url = document as? URL
        }
        guard let url, url.isFileURL else { return nil }
        var isDirectory: ObjCBool = false
        guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory) else { return nil }
        return (isDirectory.boolValue ? url : url.deletingLastPathComponent()).standardizedFileURL
    }

    private func selectedRange(_ element: AXUIElement) -> CFRange? {
        var rangeRef: CFTypeRef?
        let rangeResult = AXUIElementCopyAttributeValue(
            element,
            kAXSelectedTextRangeAttribute as CFString,
            &rangeRef
        )
        guard rangeResult == .success,
              let rangeVal = rangeRef,
              CFGetTypeID(rangeVal) == AXValueGetTypeID() else {
            return nil
        }
        var range = CFRange()
        guard AXValueGetValue(rangeVal as! AXValue, .cfRange, &range), range.length > 0 else {
            return nil
        }

        return range
    }

    private func readSelectionBounds(element: AXUIElement) -> CGRect? {
        guard var rangeForParam = selectedRange(element) else { return nil }
        guard let rangeAxValue = AXValueCreate(.cfRange, &rangeForParam) else {
            return nil
        }
        var boundsRef: CFTypeRef?
        let boundsResult = AXUIElementCopyParameterizedAttributeValue(
            element,
            kAXBoundsForRangeParameterizedAttribute as CFString,
            rangeAxValue,
            &boundsRef
        )
        guard boundsResult == .success,
              let boundsVal = boundsRef,
              CFGetTypeID(boundsVal) == AXValueGetTypeID() else {
            return nil
        }
        var rect = CGRect.zero
        guard AXValueGetValue(boundsVal as! AXValue, .cgRect, &rect),
              rect.width > 0, rect.height > 0 else {
            return nil
        }
        return rect
    }

    func readClipboardDirectly() -> SelectionResult? {
        let pb = NSPasteboard.general
        guard let text = selectionText(on: pb) else {
            Logger.info("SelectedTextExtractor: Clipboard contains no text")
            return nil
        }
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            Logger.info("SelectedTextExtractor: Clipboard text is empty")
            return nil
        }
        Logger.info("SelectedTextExtractor: Direct clipboard read='\(Logger.redact(trimmed))' (no bounds)")
        return SelectionResult(text: trimmed, bounds: nil)
    }

    // Finder supplies one file URL per selected item. Preserve path boundaries
    // (including encoded spaces and newlines) for the same pipeline as text selections.
    private func selectionText(on pasteboard: NSPasteboard) -> String? {
        let urls = (pasteboard.pasteboardItems ?? []).compactMap { item -> String? in
            guard let raw = item.string(forType: .fileURL),
                  let url = URL(string: raw), url.isFileURL else { return nil }
            return url.absoluteString
        }
        return urls.isEmpty ? pasteboard.string(forType: .string) : urls.joined(separator: "\n")
    }

    // MARK: - Clipboard fallback (universal, works in VSCode/Cursor/Sublime/web)

    private func readViaClipboard() -> SelectionResult? {
        let pb = NSPasteboard.general
        let oldChangeCount = pb.changeCount
        let savedItems = snapshotPasteboard(pb)
        Logger.info("SelectedTextExtractor: clipboard pre-changeCount=\(oldChangeCount)")

        // The user is holding the hotkey. We synthesize a Cmd+C key event with
        // its own flags (.maskCommand only), which overrides the physical
        // modifier state for that one event — so the target app sees a clean
        // Cmd+C, not Cmd+Shift+C.
        guard sendCmdC() else {
            Logger.info("SelectedTextExtractor: Failed to synthesize Cmd+C")
            return nil
        }

        // Poll until the target app updates the pasteboard, with a hard cap.
        var copied: String?
        let deadline = Date().addingTimeInterval(0.25)
        while Date() < deadline {
            if pb.changeCount != oldChangeCount {
                copied = selectionText(on: pb)
                break
            }
            Thread.sleep(forTimeInterval: 0.01)
        }

        let postChangeCount = pb.changeCount
        if postChangeCount != oldChangeCount {
            // Only rewrite the pasteboard when our Cmd+C actually replaced it;
            // an unconditional rewrite bumps changeCount for clipboard managers
            // and drops lazily-provided types.
            restorePasteboard(pb, items: savedItems)
        } else {
            guardAgainstLateCopy(pb, expectedChangeCount: oldChangeCount, items: savedItems)
        }

        guard let text = copied else {
            Logger.info("SelectedTextExtractor: Clipboard unchanged after Cmd+C (pre=\(oldChangeCount), post=\(postChangeCount)). Likely no selection or app didn't honour Cmd+C.")
            return nil
        }
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            Logger.info("SelectedTextExtractor: Clipboard text empty")
            return nil
        }
        Logger.info("SelectedTextExtractor: Clipboard selected='\(Logger.redact(trimmed))' (no bounds)")
        return SelectionResult(text: trimmed, bounds: nil)
    }

    private func sendCmdC() -> Bool {
        let source = CGEventSource(stateID: .combinedSessionState)
        let keyC: CGKeyCode = 0x08  // kVK_ANSI_C
        guard let keyDown = CGEvent(keyboardEventSource: source, virtualKey: keyC, keyDown: true),
              let keyUp = CGEvent(keyboardEventSource: source, virtualKey: keyC, keyDown: false) else {
            return false
        }
        keyDown.flags = .maskCommand
        keyUp.flags = .maskCommand
        keyDown.post(tap: .cghidEventTap)
        keyUp.post(tap: .cghidEventTap)
        return true
    }

    private func snapshotPasteboard(_ pb: NSPasteboard) -> [NSPasteboardItem] {
        var snapshot: [NSPasteboardItem] = []
        for item in pb.pasteboardItems ?? [] {
            let copy = NSPasteboardItem()
            for type in item.types {
                if let data = item.data(forType: type) {
                    copy.setData(data, forType: type)
                }
            }
            snapshot.append(copy)
        }
        return snapshot
    }

    /// Some apps honour Cmd+C after our 250 ms poll window. Watch briefly and
    /// put the user's clipboard back if that late write lands.
    private func guardAgainstLateCopy(_ pb: NSPasteboard, expectedChangeCount: Int, items: [NSPasteboardItem]) {
        DispatchQueue.global(qos: .utility).async { [weak self] in
            let deadline = Date().addingTimeInterval(1.0)
            while Date() < deadline {
                if pb.changeCount != expectedChangeCount {
                    Logger.info("SelectedTextExtractor: late Cmd+C write detected, restoring clipboard")
                    self?.restorePasteboard(pb, items: items)
                    return
                }
                Thread.sleep(forTimeInterval: 0.05)
            }
        }
    }

    private func restorePasteboard(_ pb: NSPasteboard, items: [NSPasteboardItem]) {
        pb.clearContents()
        if !items.isEmpty {
            pb.writeObjects(items)
        }
    }
}
