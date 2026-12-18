import AppKit
import WebKit

/// One session per local document. The page can signal changes, but only a
/// native Save action can write, and only to the file opened by the host.
@MainActor
final class MarkdownEditor: NSObject, WKScriptMessageHandler {
    private weak var webView: WKWebView?
    private var session = UUID().uuidString
    private var original: Data?
    private var url: URL?
    private var revision = 0
    private var savedRevision = 0
    private var saving = false
    var isDirty: Bool { revision != savedRevision }
    var canSave: Bool { isDirty && !saving }
    var onChange: (() -> Void)?

    func reset() {
        webView?.configuration.userContentController.removeScriptMessageHandler(forName: "markdownChanged")
        webView = nil
        session = UUID().uuidString
        original = nil
        url = nil
        revision = 0
        savedRevision = 0
        saving = false
    }

    func open(_ url: URL, in view: WKWebView, ready: @escaping () -> Void) {
        self.url = url
        webView = view
        let id = session
        let folder = Bundle.main.resourceURL?.appendingPathComponent("Markdown")
        Task { [weak self, weak view] in
            do {
                let (data, script) = try await Task.detached(priority: .userInitiated) {
                    let data = try Data(contentsOf: url)
                    guard String(data: data, encoding: .utf8) != nil else {
                        throw CocoaError(.fileReadInapplicableStringEncoding)
                    }
                    guard let folder else { throw CocoaError(.fileNoSuchFile) }
                    let script = try ["markdown-it.min.js", "editor.js"].map {
                        try String(contentsOf: folder.appendingPathComponent($0), encoding: .utf8)
                    }.joined(separator: "\n")
                    return (data, script)
                }.value
                guard let self, let view, self.session == id else { return }
                self.original = data
                let html = ContentViewerWindow.wrapMarkdownInHTML("", documentTop: ContentChrome.documentTop,
                    editor: (id, data.base64EncodedString(), script))
                view.configuration.userContentController.add(self, name: "markdownChanged")
                view.loadHTMLString(html, baseURL: url)
                ready()
            } catch {
                guard let self, let view, self.session == id else { return }
                // Never let a read/decode error become a writable replacement file.
                view.load(Data(error.localizedDescription.utf8), mimeType: "text/plain",
                          characterEncodingName: "utf-8", baseURL: url)
                ready()
            }
        }
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.webView === webView,
              let body = message.body as? [String: Any], body["session"] as? String == session else { return }
        if let link = body["link"] as? String, let target = URL(string: link),
           ["https", "http"].contains(target.scheme?.lowercased() ?? "") {
            NSWorkspace.shared.open(target)
        } else if let value = body["revision"] as? Int, value > revision {
            revision = value
            onChange?()
        }
    }

    func save(in window: NSWindow, then completion: (() -> Void)? = nil) {
        guard canSave, let url, let webView, let original,
              BillingCoordinator.shared.requireLocalTool("Save".localized, over: window, source: url) else { return }
        let id = session
        saving = true
        onChange?()
        Task {
            do {
                let result = try await webView.evaluateJavaScript("window.glanceMarkdown()")
                guard let snapshot = result as? [String: Any], snapshot["session"] as? String == id,
                      let text = snapshot["source"] as? String, let version = snapshot["revision"] as? Int
                else { throw CocoaError(.fileWriteUnknown) }
                let data = try await Task.detached(priority: .userInitiated) {
                    let data = Data(text.utf8)
                    guard try Data(contentsOf: url) == original else {
                        throw CocoaError(.fileWriteFileExists, userInfo: [
                            NSLocalizedDescriptionKey: "The file changed on disk. Your edits are still open.".localized
                        ])
                    }
                    if data != original { try data.write(to: url, options: .atomic) }
                    return data
                }.value
                guard session == id else { return }
                self.original = data
                revision = max(revision, version)
                savedRevision = version
                saving = false
                onChange?()
                if !isDirty {
                    _ = try? await webView.evaluateJavaScript("window.glanceMarkdownSaved?.(\(version))")
                    if session == id && !isDirty { completion?() }
                }
            } catch {
                guard session == id else { return }
                saving = false
                onChange?()
                let alert = NSAlert(error: error)
                alert.messageText = String(format: "Couldn't save %@".localized, url.lastPathComponent)
                alert.informativeText = error.localizedDescription
                alert.beginSheetModal(for: window, completionHandler: nil)
            }
        }
    }

    /// Collect all tabs before asking, so cancelling never detaches an editor.
    static func mayLeave(_ editors: [MarkdownEditor], in window: NSWindow,
                         retry: @escaping () -> Void) -> Bool {
        let dirty = editors.filter(\.isDirty)
        guard let first = dirty.first, let url = first.url else { return true }
        guard !dirty.contains(where: { $0.saving }), window.attachedSheet == nil else { return false }
        let alert = NSAlert()
        alert.messageText = dirty.count == 1
            ? String(format: "Save changes to “%@”?".localized, url.lastPathComponent)
            : "Save changes to these files?".localized
        alert.informativeText = dirty.compactMap { $0.url?.path }.joined(separator: "\n")
        alert.addButton(withTitle: "Save".localized)
        alert.addButton(withTitle: "Cancel".localized).keyEquivalent = "\u{1b}"
        alert.addButton(withTitle: "Don’t Save".localized)
        alert.beginSheetModal(for: window) { response in
            switch response {
            case .alertFirstButtonReturn:
                @MainActor func saveNext() {
                    if let next = dirty.first(where: { $0.isDirty }) {
                        next.save(in: window, then: saveNext)
                    } else { retry() }
                }
                saveNext()
            case .alertThirdButtonReturn:
                dirty.forEach { $0.reset() }
                retry()
            default: break
            }
        }
        return false
    }
}
