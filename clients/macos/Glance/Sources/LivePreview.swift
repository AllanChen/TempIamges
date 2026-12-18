import AppKit
import WebKit
import PDFKit
import AVKit
import ImageIO

private enum LiveContent {
    case image(NSImage), text(NSAttributedString), html(String), pdf(PDFDocument), movie(URL)

    static func decode(_ data: Data, ext: String) -> LiveContent? {
        switch ext {
        case "png","jpg","jpeg","webp":
            guard let src = CGImageSourceCreateWithData(data as CFData, nil),
                  CGImageSourceGetStatus(src) == .statusComplete,
                  let cg = CGImageSourceCreateThumbnailAtIndex(src, 0, [
                    kCGImageSourceCreateThumbnailFromImageAlways: true,
                    kCGImageSourceCreateThumbnailWithTransform: true,
                    kCGImageSourceShouldCacheImmediately: true,
                    kCGImageSourceThumbnailMaxPixelSize: 8192
                  ] as CFDictionary), CGImageSourceGetStatusAtIndex(src, 0) == .statusComplete else { return nil }
            return .image(NSImage(cgImage: cg, size: .zero))
        case "svg":
            // AppKit's static vector renderer only. Never send SVG to a web view.
            guard let xml = String(data: data, encoding: .utf8),
                  xml.range(of: #"(?i)<!doctype|<!entity|<script|<foreignObject|@import|url\(\s*[^#]|href\s*=\s*["'][^#]"#, options: .regularExpression) == nil,
                  let image = NSImage(data: data), image.isValid else { return nil }
            return .image(image)
        case "pdf":
            guard let doc = PDFDocument(data: data), !doc.isLocked, doc.pageCount > 0 else { return nil }
            return .pdf(doc)
        case "mp4":
            let temp = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString + ".mp4")
            do { try data.write(to: temp, options: .withoutOverwriting) } catch { return nil }
            let asset = AVURLAsset(url: temp)
            guard asset.isPlayable, !asset.tracks(withMediaType: .video).isEmpty else {
                try? FileManager.default.removeItem(at: temp)
                return nil
            }
            return .movie(temp)
        default:
            guard data.count <= 8 << 20, let text = String(data: data, encoding: .utf8) else { return nil }
            if ext == "html" || ext == "htm" { return .html(text) }
            if ext == "json", (try? JSONSerialization.jsonObject(with: data, options: .fragmentsAllowed)) == nil { return nil }
            if ext == "md" || ext == "markdown" {
                let options = AttributedString.MarkdownParsingOptions(interpretedSyntax: .inlineOnlyPreservingWhitespace)
                if let formatted = try? AttributedString(markdown: text, options: options) {
                    let result = NSMutableAttributedString(attributedString: NSAttributedString(formatted))
                    result.removeAttribute(.link, range: NSRange(location: 0, length: result.length))
                    return .text(result)
                }
            }
            return .text(NSAttributedString(string: text))
        }
    }
    func discard() {
        if case .movie(let url) = self {
            LiveArchive.queue.async { try? FileManager.default.removeItem(at: url) }
        }
    }
}

@MainActor
final class LivePreview: NSObject, NSWindowDelegate, WKNavigationDelegate {
    // Keep the experiment dormant without deleting existing snapshots or preferences.
    nonisolated static let enabled = false
    private static var windows = [URL: LivePreview]()
    nonisolated(unsafe) static var compare: (([URL]) -> Void)?
    nonisolated static var project: URL? {
        guard enabled, BillingManager.shared.localToolsAllowed else { return nil }
        return UserDefaults.standard.url(forKey: "live.project")
    }
    static func supports(_ url: URL?) -> Bool {
        guard enabled, let url, url.isFileURL else { return false }
        return ["png","jpg","jpeg","webp","svg","md","markdown","htm","html","json","csv","pdf","mp4"].contains(url.pathExtension.lowercased())
    }
    private static var recent: [URL: [(Date, String)]] = [:]
    private(set) static var suggested: URL?
    private static var lastHint = Date.distantPast
    static func notePeek(_ url: URL, hint: (() -> Void)? = nil) {
        guard supports(url), windows[url] == nil, url.pathExtension.lowercased() != "mp4" else { return }
        BillingManager.shared.track("feature_click", feature: "live_peek")
        let now = Date()
        recent = recent.compactMapValues { values in
            let active = values.filter { now.timeIntervalSince($0.0) < 300 }
            return active.isEmpty ? nil : active
        }
        if recent.count >= 64 { recent.removeAll() }
        LiveArchive.queue.async {
            guard let bytes = LiveFile.read(url) else { return }
            let hash = LiveFile.key(bytes)
            DispatchQueue.main.async {
                let visits = Array(((recent[url] ?? []) + [(now,hash)]).suffix(3))
                recent[url] = visits
                guard visits.count == 3, Set(visits.map { $0.1 }).count > 1 else { return }
                BillingManager.shared.track("feature_click", feature: "live_repeat")
                guard hint != nil, now.timeIntervalSince(lastHint) > 86400,
                      !UserDefaults.standard.bool(forKey: "live.noHints") else { return }
                lastHint = now
                suggested = url
                hint?()
            }
        }
    }
    static func open(_ url: URL) {
        guard supports(url) else { return }
        let view = windows[url] ?? LivePreview(url)
        windows[url] = view
        view.panel.orderFront(nil)
        if !view.running { view.start() }
        suggested = nil
    }

    private let panel = NSPanel(contentRect: .zero, styleMask: [.titled,.closable,.resizable,.nonactivatingPanel],
                                backing: .buffered, defer: false)
    private let canvas = NSView()
    private let scroll = NSScrollView()
    private let status = NSTextField(labelWithString: "")
    private let toggle = NSButton()
    private let pause = NSButton()
    private let options = NSPopUpButton(frame: .zero, pullsDown: true)
    private let url: URL
    private var watcher: LiveFile?
    private var running = false
    private var paused = false
    private var manualRefresh = false
    private var recording = false
    private var ticket = 0
    private var current: LiveContent?
    private var digest = ""
    private var bytes: Data?
    private var versions = [URL]()
    private var thumbnails = [URL: NSImage]()
    private var baseline: URL?
    private var usage = 0
    private var imageFile: Bool { ["jpg","jpeg","webp","png"].contains(url.pathExtension.lowercased()) }
    private var allowed: Bool { BillingManager.shared.localToolsAllowed }

    private init(_ url: URL) {
        self.url = url
        super.init()
        panel.isReleasedWhenClosed = false
        panel.delegate = self
        panel.hidesOnDeactivate = false
        panel.level = .floating
        panel.appearance = PanelStyle.windowAppearance
        panel.title = "Live · " + url.lastPathComponent
        let frame = ScreenManager.shared.centeredFrame(for: NSSize(width: 680, height: 500), near: NSEvent.mouseLocation)
        panel.setFrame(frame, display: false)
        panel.contentMinSize = NSSize(width: 380, height: 200)
        let base = PanelStyle.makeFrostedBase(cornerRadius: 0)
        base.frame = panel.contentView!.bounds
        panel.contentView = base
        let bar = PanelStyle.makeBarBlur()
        bar.frame = NSRect(x: 0, y: 0, width: base.bounds.width, height: 40)
        bar.autoresizingMask = [.width]
        base.addSubview(bar)
        canvas.frame = NSRect(x: 0, y: 40, width: base.bounds.width, height: base.bounds.height - 40)
        canvas.autoresizingMask = [.width,.height]
        base.addSubview(canvas)
        for (button, x, action) in [(toggle, 8, #selector(changeLive)), (pause, 90, #selector(changePause))] {
            button.frame = NSRect(x: x, y: 6, width: 80, height: 28)
            button.bezelStyle = .rounded
            button.target = self
            button.action = action
            bar.addSubview(button)
        }
        status.frame = NSRect(x: 178, y: 11, width: bar.bounds.width - 244, height: 18)
        status.autoresizingMask = [.width]
        status.font = PanelStyle.label
        status.lineBreakMode = .byTruncatingTail
        bar.addSubview(status)
        options.frame = NSRect(x: bar.bounds.width - 62, y: 6, width: 54, height: 28)
        options.autoresizingMask = [.minXMargin]
        bar.addSubview(options)
        scroll.hasVerticalScroller = true
        scroll.hasHorizontalScroller = true
        scroll.drawsBackground = false
        PanelStyle.styleScrollers(in: scroll)
        updateHistory()
        controls()
    }
    private func message(_ text: String) {
        status.stringValue = text
        status.toolTip = text
    }
    private func controls() {
        toggle.title = running ? "Stop".localized : "Live"
        pause.isEnabled = running
        pause.title = paused ? "Resume".localized : "Pause".localized
        options.removeAllItems()
        options.addItem(withTitle: "•••")
        func add(_ title: String, _ action: Selector, _ item: URL? = nil) {
            let entry = NSMenuItem(title: title, action: action, keyEquivalent: "")
            entry.target = self
            entry.representedObject = item
            options.menu?.addItem(entry)
        }
        add(UserDefaults.standard.bool(forKey: "live.noHints") ? "Show Live tips".localized : "Hide Live tips".localized, #selector(hideTips))
        add("Refresh".localized, #selector(refresh))
        add("Reveal in Finder".localized, #selector(reveal))
        add("Choose file…".localized, #selector(choose))
        add("Choose project…".localized, #selector(chooseProject))
        if let project = Self.project { add("× " + project.path, #selector(clearProject)) }
        if imageFile {
            options.menu?.addItem(.separator())
            if running { add(recording ? "Stop recording".localized : "Record versions".localized, #selector(record)) }
            for (index,file) in versions.enumerated() {
                let time = Double(file.lastPathComponent.split(separator: "-").first ?? "0") ?? 0
                let title = DateFormatter.localizedString(from: Date(timeIntervalSince1970: time / 1e6), dateStyle: .short, timeStyle: .medium)
                let entry = NSMenuItem(title: (baseline == file ? "✓ " : "") + "V\(versions.count - index) · " + title, action: nil, keyEquivalent: "")
                entry.image = thumbnails[file]
                let sub = NSMenu()
                entry.submenu = sub
                options.menu?.addItem(entry)
                for (name, action) in [("Save As…".localized, #selector(exportVersion(_:))),
                                       ("Select for comparison".localized, #selector(selectVersion(_:))),
                                       ("Compare with selection".localized, #selector(compareVersion(_:)))] {
                    if action == #selector(compareVersion(_:)) && (baseline == nil || baseline == file) { continue }
                    let command = sub.addItem(withTitle: name, action: action, keyEquivalent: "")
                    command.target = self
                    command.representedObject = file
                }
            }
            if !versions.isEmpty { add("Clear versions".localized + " (\(versions.count) · \(usage / 1_000_000) MB)", #selector(clear)) }
        }
    }
    @objc private func hideTips() {
        UserDefaults.standard.set(!UserDefaults.standard.bool(forKey: "live.noHints"), forKey: "live.noHints")
        controls()
        Self.suggested = nil
    }
    private func authorize() -> Bool {
        guard allowed else {
            BillingCoordinator.shared.showPro(over: panel, source: Self.suggested == url ? "live_hint" : "live_panel")
            return false
        }
        return true
    }
    private func start() {
        guard authorize() else { refresh(); return }
        manualRefresh = false
        running = true
        paused = false
        controls()
        BillingManager.shared.track("feature_click", feature: "live_start")
        listen()
    }
    private func listen() {
        ticket += 1
        let id = ticket
        watcher?.stop()
        let source = url
        let ext = url.pathExtension.lowercased()
        watcher = LiveFile(url) { [weak self] data in
            let stamp = LiveFile.Stamp(source)
            let content = data.flatMap { LiveContent.decode($0, ext: ext) }
            let key = data.map(LiveFile.key) ?? ""
            guard stamp == LiveFile.Stamp(source) else { content?.discard(); return }
            DispatchQueue.main.async {
                guard let self, self.ticket == id else { content?.discard(); return }
                self.receive(content, data: data, key: key)
            }
        }
        message("Loading…".localized)
        watcher?.start()
    }
    private func stop() {
        ticket += 1
        watcher?.stop()
        watcher = nil
        running = false
        paused = false
        recording = false
        controls()
        message("Stopped".localized)
    }
    @objc private func changeLive() { if running { stop() } else { start() } }
    @objc private func changePause() {
        paused.toggle()
        controls()
        if paused { message("Paused".localized) } else { listen() }
    }
    @objc private func refresh() {
        manualRefresh = true
        paused = false
        controls()
        listen()
    }
    private func receive(_ content: LiveContent?, data: Data?, key: String) {
        if !running {
            watcher?.stop()
            watcher = nil
            ticket += 1
        }
        if running && !allowed { content?.discard(); stop(); return }
        if paused {
            content?.discard()
            message(digest != key ? "Paused · file changed".localized : "Paused".localized)
            return
        }
        guard let content, let data else {
            message(current == nil ? "Cannot load file · retry".localized : "Showing previous version · retry".localized)
            return
        }
        let changed = !digest.isEmpty && digest != key && running && !manualRefresh
        manualRefresh = false
        if digest != key {
            show(content)
            current?.discard()
            current = content
            digest = key
            bytes = imageFile ? data : nil
            if recording { save(data, key) }
            if changed && running { BillingManager.shared.track("feature_click", feature: "live_refresh") }
        } else { content.discard() }
        let label = ["html","htm"].contains(url.pathExtension.lowercased()) ? "Static HTML".localized : (recording ? "REC" : "✓")
        message(label + " · " + DateFormatter.localizedString(from: Date(), dateStyle: .none, timeStyle: .medium))
    }
    private func mount(_ view: NSView) {
        if canvas.subviews.first === view { return }
        (canvas.subviews.first as? AVPlayerView)?.player?.pause()
        canvas.subviews.forEach { $0.removeFromSuperview() }
        view.frame = canvas.bounds
        view.autoresizingMask = [.width,.height]
        canvas.addSubview(view)
    }
    private func show(_ content: LiveContent) {
        let origin = scroll.contentView.bounds.origin
        switch content {
        case .image(let image):
            mount(scroll)
            let picture = (scroll.documentView as? NSImageView) ?? NSImageView()
            picture.frame = NSRect(origin: .zero, size: image.size)
            picture.image = image
            picture.imageScaling = .scaleProportionallyUpOrDown
            scroll.documentView = picture
            scroll.allowsMagnification = true
            scroll.minMagnification = 0.01
            scroll.maxMagnification = 16
            if current == nil { scroll.magnification = min(1, scroll.bounds.width / max(1,image.size.width), scroll.bounds.height / max(1,image.size.height)) }
        case .text(let string):
            mount(scroll)
            let text = (scroll.documentView as? NSTextView) ?? NSTextView(frame: scroll.bounds)
            text.isEditable = false
            text.drawsBackground = false
            text.isVerticallyResizable = true
            text.autoresizingMask = [.width]
            text.textContainer?.widthTracksTextView = true
            text.textContainerInset = NSSize(width: 16, height: 16)
            text.textStorage?.setAttributedString(string)
            text.textColor = PanelStyle.textPrimary
            scroll.documentView = text
            if let container = text.textContainer { text.layoutManager?.ensureLayout(for: container) }
        case .pdf(let doc):
            let pdf = (canvas.subviews.first as? PDFView) ?? PDFView()
            let page = pdf.currentPage.flatMap { pdf.document?.index(for: $0) } ?? 0
            mount(pdf)
            pdf.document = doc
            if let target = doc.page(at: min(page, doc.pageCount - 1)) { pdf.go(to: target) }
            return
        case .movie(let file):
            let player = AVPlayerView()
            mount(player)
            player.player = AVPlayer(url: file)
            return
        case .html(let html):
            let config = WKWebViewConfiguration()
            config.websiteDataStore = .nonPersistent()
            config.defaultWebpagePreferences.allowsContentJavaScript = false
            PanelStyle.styleWebScrollbars(in: config)
            let web = WKWebView(frame: canvas.bounds, configuration: config)
            web.navigationDelegate = self
            mount(web)
            web.loadHTMLString("<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'\">" + html, baseURL: nil)
            return
        }
        if current != nil { scroll.contentView.scroll(to: scroll.contentView.constrainBoundsRect(NSRect(origin: origin, size: scroll.contentView.bounds.size)).origin) }
        scroll.reflectScrolledClipView(scroll.contentView)
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(navigationAction.request.url?.absoluteString == "about:blank" && navigationAction.navigationType == .other ? .allow : .cancel)
    }
    func windowWillClose(_ notification: Notification) {
        stop()
        current?.discard()
        (canvas.subviews.first as? AVPlayerView)?.player?.pause()
        Self.windows[url] = nil
    }
    @objc private func reveal() { NSWorkspace.shared.activateFileViewerSelecting([url]) }
    @objc private func choose() {
        let picker = NSOpenPanel()
        picker.beginSheetModal(for: panel) { [weak self] result in
            guard result == .OK, let file = picker.url else { return }
            guard Self.supports(file) else { self?.message("Unsupported file".localized); return }
            Self.open(file)
        }
    }
    @objc private func chooseProject() {
        guard authorize() else { return }
        let picker = NSOpenPanel()
        picker.canChooseDirectories = true
        picker.canChooseFiles = false
        picker.directoryURL = url.deletingLastPathComponent()
        picker.beginSheetModal(for: panel) { [weak self] result in
            guard result == .OK, let folder = picker.url else { return }
            UserDefaults.standard.set(folder, forKey: "live.project")
            self?.controls()
        }
    }
    @objc private func clearProject() {
        UserDefaults.standard.removeObject(forKey: "live.project")
        controls()
    }
    @objc private func record() {
        guard running, authorize() else { return }
        recording.toggle()
        if recording, let bytes { save(bytes, digest) }
        message(recording ? "REC · 7d / 20 / 2 GB" : "Stopped".localized)
        controls()
    }
    private func save(_ data: Data, _ key: String) {
        let source = url
        LiveArchive.queue.async { [weak self] in
            do {
                try LiveArchive.record(data, url: source, key: key)
                DispatchQueue.main.async { self?.updateHistory() }
            } catch {
                DispatchQueue.main.async { self?.message("Version not saved".localized) }
            }
        }
    }
    private func updateHistory() {
        guard imageFile else { return }
        let source = url
        LiveArchive.queue.async { [weak self] in
            do {
                let total = try LiveArchive.purge()
                let list = LiveArchive.list(LiveArchive.folder(source))
                let icons = Dictionary(uniqueKeysWithValues: list.compactMap { file -> (URL, NSImage)? in
                    guard let src = CGImageSourceCreateWithURL(file as CFURL, nil),
                          let image = CGImageSourceCreateThumbnailAtIndex(src, 0, [
                            kCGImageSourceCreateThumbnailFromImageAlways: true,
                            kCGImageSourceCreateThumbnailWithTransform: true,
                            kCGImageSourceThumbnailMaxPixelSize: 64
                          ] as CFDictionary) else { return nil }
                    return (file, NSImage(cgImage: image, size: NSSize(width: CGFloat(image.width)/2, height: CGFloat(image.height)/2)))
                })
                DispatchQueue.main.async {
                    guard let self else { return }
                    self.usage = total
                    self.thumbnails = icons
                    self.versions = list
                    if let baseline = self.baseline, !list.contains(baseline) { self.baseline = nil }
                    self.controls()
                }
            } catch { DispatchQueue.main.async { self?.message("Cannot load history".localized) } }
        }
    }
    @objc private func selectVersion(_ sender: NSMenuItem) {
        guard authorize() else { return }
        baseline = sender.representedObject as? URL
        controls()
    }
    @objc private func compareVersion(_ sender: NSMenuItem) {
        guard authorize(), let baseline, let file = sender.representedObject as? URL else { return }
        Self.compare?([baseline,file])
    }
    @objc private func exportVersion(_ sender: NSMenuItem) {
        guard let file = sender.representedObject as? URL else { return }
        let picker = NSSavePanel()
        picker.nameFieldStringValue = "copy-" + url.lastPathComponent
        picker.beginSheetModal(for: panel) { [weak self] result in
            guard result == .OK, let destination = picker.url else { return }
            LiveArchive.queue.async {
                do {
                    guard let data = LiveFile.read(file) else { throw CocoaError(.fileReadUnknown) }
                    try data.write(to: destination, options: .withoutOverwriting)
                } catch { DispatchQueue.main.async { self?.message("Choose a new filename".localized) } }
            }
        }
    }
    @objc private func clear() {
        let alert = NSAlert()
        alert.messageText = "Clear versions".localized + " · " + url.lastPathComponent + "?"
        alert.addButton(withTitle: "Cancel".localized)
        alert.addButton(withTitle: "Clear versions".localized)
        alert.beginSheetModal(for: panel) { [weak self] result in
            guard result == .alertSecondButtonReturn, let self else { return }
            self.recording = false
            let source = self.url
            LiveArchive.queue.async {
                do {
                    try FileManager.default.removeItem(at: LiveArchive.folder(source))
                    DispatchQueue.main.async { self.updateHistory() }
                } catch { DispatchQueue.main.async { self.message("Cannot clear history".localized) } }
            }
        }
    }
}
