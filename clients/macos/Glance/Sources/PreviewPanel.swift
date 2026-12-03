import AppKit
import AVKit
import AVFoundation
import WebKit

class PreviewPanel: NSPanel {
    var onInspectImages: (([MediaInfo], [LoadedMedia?], Int) -> Void)?
    var onInspectVideos: (([MediaInfo], Int) -> Void)?
    var onDismiss: (() -> Void)?
    // MARK: - Layout constants
    private let panelCornerRadius: CGFloat = PanelStyle.Radius.window
    /// Title bar for the multi-item and document layouts. The single image
    /// Peek has no title bar: its identity and actions live in the tile footer.
    private var headerHeight: CGFloat { currentMode == .singleCard ? 0 : PanelStyle.titlebarHeight }
    /// Fixed width for single-card view; height follows a 9:16 portrait ratio.
    private let singleCardWidth: CGFloat = 320
    private var singleCardImageHeight: CGFloat { singleCardWidth * 16 / 9 }
    private let bottomBarHeight: CGFloat = 72

    // Single-card middle area (around the dark inset)
    private let middlePadding: CGFloat = 20
    private let insetCornerRadius: CGFloat = 20
    private let insetTopArea: CGFloat = 52        // space above the image for anchor + filename pill
    private let metaPillArea: CGFloat = 56        // filename/meta pill below image
    private let filmstripHeight: CGFloat = 56
    private let dotsHeight: CGFloat = 18
    private let insetHorizontalPad: CGFloat = 16  // space between image and dark inset sides
    private let insetBottomPad: CGFloat = 10

    private let splitTotalWidth: CGFloat = 652
    private let splitMaxHeight: CGFloat = 939
    private let splitItemHeight: CGFloat = 64
    private let splitItemSpacing: CGFloat = 2
    private let splitSidebarPad: CGFloat = 8
    private let splitSelectionIndicatorWidth: CGFloat = 3
    private let splitSidebarMinWidth: CGFloat = 120
    private let splitSidebarMaxWidth: CGFloat = 400
    private let splitterWidth: CGFloat = 4
    /// Height of the identity toolbar pinned above the split-view content area.
    private let splitToolbarHeight: CGFloat = PanelStyle.toolbarHeight
    private var userSidebarWidth: CGFloat {
        get {
            let saved = UserDefaults.standard.double(forKey: "PreviewPanelSidebarWidth")
            return saved > 0 ? saved : 180
        }
        set {
            UserDefaults.standard.set(newValue, forKey: "PreviewPanelSidebarWidth")
        }
    }

    // Local aliases keep the layout code readable while all actual colour
    // decisions live in PanelStyle's Quiet Darkroom palette.
    fileprivate static let panelBackground   = NSColor.clear
    fileprivate static let middleBackground  = NSColor.clear
    /// Always-dark image canvas — the image needs a neutral dark frame to read
    /// against, even on the frosted base.
    fileprivate static let darkInset         = PanelStyle.canvas
    fileprivate static let bottomBar         = PanelStyle.barFill
    fileprivate static let separator         = PanelStyle.hairline
    fileprivate static let pillBackground    = PanelStyle.controlFill
    fileprivate static let pillBackgroundLight = PanelStyle.controlFillHi
    fileprivate static let textDark          = PanelStyle.textPrimary
    fileprivate static let textSecondary     = PanelStyle.textSecondary
    fileprivate static let textOnDark        = PanelStyle.textPrimary
    fileprivate static let textOnDarkSecondary = PanelStyle.textSecondary
    fileprivate static let thumbPlaceholder  = PanelStyle.overlay
    fileprivate static let filmstripBorder   = PanelStyle.warmCue
    fileprivate static let accentBlue        = PanelStyle.warmCue
    /// Hairline that defines the panel edge against any wallpaper.
    fileprivate static let hairline          = Peek.lineStrong
    /// Translucent card fill for tiles / grouped controls on the frost.
    fileprivate static let glassCard         = PanelStyle.glassCard

    /// Resolve a (possibly dynamic) NSColor to a CGColor against the app's
    /// current effective appearance. We need this because `layer.background`
    /// stores a snapshot CGColor — without forcing the right appearance on
    /// resolution, a semantic NSColor (`.windowBackgroundColor` etc.) reads
    /// `NSAppearance.currentDrawing` at the call site, which is usually the
    /// default Aqua appearance during view construction, completely ignoring
    /// our `NSApp.appearance` theme override.
    fileprivate static var isDarkAppearance: Bool {
        var result = false
        NSApp.effectiveAppearance.performAsCurrentDrawingAppearance {
            result = NSApp.effectiveAppearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua
        }
        return result
    }

    fileprivate static func resolvedCG(_ color: NSColor) -> CGColor {
        var resolved: CGColor!
        NSApp.effectiveAppearance.performAsCurrentDrawingAppearance {
            resolved = color.cgColor
        }
        return resolved
    }

    /// A dark, semi-transparent frosted base. `.hudWindow` + vibrant-dark gives
    /// the translucent black "磨砂" material; a black tint sublayer biases the
    /// frost toward black so it reads consistently over bright wallpapers.
    fileprivate static func makeFrostedBase(cornerRadius: CGFloat) -> NSVisualEffectView {
        let blur = NSVisualEffectView()
        blur.material = .hudWindow
        blur.blendingMode = .behindWindow
        blur.state = .active
        blur.appearance = PanelStyle.vibrantAppearance
        blur.wantsLayer = true
        blur.layer?.cornerRadius = cornerRadius
        blur.layer?.masksToBounds = true

        let tint = CALayer()
        tint.backgroundColor = PanelStyle.surface.withAlphaComponent(0.94).cgColor
        tint.cornerRadius = cornerRadius
        tint.frame = blur.bounds
        tint.autoresizingMask = [.layerWidthSizable, .layerHeightSizable]
        blur.layer?.addSublayer(tint)
        return blur
    }

    /// 📌 emoji rendered into a fixed-size NSImage — looks identical across
    /// macOS versions because Apple Color Emoji ships with every Mac.
    fileprivate static let pinEmojiImage: NSImage = {
        let canvasSide: CGFloat = 16
        let fontSize: CGFloat = 13
        // Explicitly select Apple Color Emoji so the glyph never falls back
        // to a font that lacks emoji coverage.
        let font = NSFont(name: "Apple Color Emoji", size: fontSize)
            ?? NSFont.systemFont(ofSize: fontSize)
        let attrs: [NSAttributedString.Key: Any] = [.font: font]
        let text = "📌" as NSString
        let textSize = text.size(withAttributes: attrs)

        let img = NSImage(size: NSSize(width: canvasSide, height: canvasSide))
        img.lockFocus()
        text.draw(
            at: NSPoint(x: (canvasSide - textSize.width) / 2,
                        y: (canvasSide - textSize.height) / 2),
            withAttributes: attrs
        )
        img.unlockFocus()
        img.isTemplate = false  // keep the color glyph; don't let the button tint it
        return img
    }()

    private var tiles: [MediaTileView] = []
    private var anchorPoint: CGPoint = .zero
    private var currentMode: Mode = .singleCard
    private var currentInfos: [MediaInfo] = []
    private var selectedIndex: Int = 0
    private var loadedMediaByIndex: [Int: LoadedMedia] = [:]

    // Single-card view references (used to update labels once load completes).
    private weak var singleHeaderTitle: NSTextField?
    private weak var bottomFilenameLabel: NSTextField?
    private weak var bottomDimsLabel: NSTextField?
    private weak var bottomSizeLabel: NSTextField?
    private weak var topPillLabel: NSTextField?
    private weak var metaPillFilename: NSTextField?
    private weak var metaPillMeta: NSTextField?
    private weak var singleCloseBtn: NSButton?
    private weak var singlePinBtn: NSButton?
    private weak var loginButton: NSButton?
    private weak var navBarView: NSView?
    private weak var splitSidebarScrollView: NSScrollView?
    private weak var splitSidebarDocView: NSView?
    private weak var splitContentView: NSView?
    private weak var splitSidebarContainer: NSView?
    private var splitSidebarItems: [SplitSidebarItem] = []
    private weak var contentWebView: WKWebView?
    private weak var splitterView: NSView?
    /// Identity toolbar pinned above the split-view content area, plus its
    /// child labels. Mirrors ContentViewerWindow's chrome.
    private weak var splitToolbar: NSView?
    private weak var splitToolbarTitle: NSTextField?
    private weak var splitToolbarSubtitle: NSTextField?
    /// Media/webview area below the toolbar. Its subviews are cleared and
    /// rebuilt on every selection change (the toolbar, a sibling, survives).
    private weak var splitContentBody: NSView?
    /// Folder button in the split-view toolbar. Reveals the currently-selected
    /// file in Finder.
    private weak var splitFolderBtn: NSButton?
    private weak var splitCompareBtn: NSButton?

    /// When pinned, hidePanel() is ignored and the close (X) button shows.
    /// New previews via showLoading() reset this to false.
    private var isPinned: Bool = false
    /// Frame saved after the user manually drags the panel.  Used so the
    /// next preview opens in the same spot rather than re-snapping to the
    /// mouse cursor.
    private var savedPosition: NSRect?

    /// True while a preview is showing, so the didMove observer keeps ContentPanel
    /// docked. Replaces the old 50ms polling follow timer.
    private var isFollowingContentPanel: Bool = false
    private var contentPanelOpenedByTileClick: Bool = false
    private var hasUserResized: Bool = false
    private var isApplyingProgrammaticFrame = false
    private var userSetSize: NSSize? {
        get {
            guard let dict = UserDefaults.standard.dictionary(forKey: "PreviewPanelUserSize") as? [String: CGFloat],
                  let w = dict["w"], let h = dict["h"] else { return nil }
            return NSSize(width: w, height: h)
        }
        set {
            if let size = newValue {
                UserDefaults.standard.set(["w": size.width, "h": size.height], forKey: "PreviewPanelUserSize")
            } else {
                UserDefaults.standard.removeObject(forKey: "PreviewPanelUserSize")
            }
        }
    }

    private enum Mode { case singleCard, imageGrid, splitView, contentOnly }

    init() {
        super.init(
            contentRect: NSRect(x: 0, y: 0, width: 400, height: 400),
            styleMask: [.borderless, .nonactivatingPanel, .resizable],
            backing: .buffered,
            defer: false
        )
        contentMinSize = NSSize(width: 400, height: 320)
        isFloatingPanel = true
        level = .floating
        collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        isMovableByWindowBackground = true
        backgroundColor = .clear
        hasShadow = true
        isOpaque = false
        contentView = NSView(frame: NSRect(x: 0, y: 0, width: 400, height: 400))

        NotificationCenter.default.addObserver(
            forName: NSWindow.didMoveNotification,
            object: self,
            queue: .main
        ) { [weak self] _ in
            guard let self = self else { return }
            if !self.isApplyingProgrammaticFrame, NSEvent.pressedMouseButtons != 0 {
                self.savedPosition = self.frame
            }
            // Drive ContentPanel following from the move event itself (fires
            // continuously during a live drag) instead of a polling timer.
            if self.isFollowingContentPanel, ContentPanel.shared.isVisible {
                ContentPanel.shared.syncPosition(to: self.frame)
            }
        }
        NotificationCenter.default.addObserver(
            forName: .init("ContentPanelDidClose"),
            object: nil,
            queue: .main
        ) { [weak self] _ in
            guard let self = self, !self.contentPanelOpenedByTileClick else { return }
            self.forceHidePanel()
        }
        NotificationCenter.default.addObserver(
            forName: .authDidChange,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.updateLoginButtonState()
        }
        NotificationCenter.default.addObserver(
            forName: NSWindow.didResizeNotification,
            object: self,
            queue: .main
        ) { [weak self] _ in
            guard let self = self else { return }
            guard self.inLiveResize else { return }
            self.hasUserResized = true
            self.userSetSize = self.frame.size
            self.updateSplitView()
        }
    }

    override func orderFront(_ sender: Any?) {
        super.orderFront(sender)
        applyShadowToContent()
    }

    private func applyShadowToContent() {
        guard let root = contentView else { return }
        root.wantsLayer = true
        root.layer?.shadowOpacity = 0.5
        root.layer?.shadowRadius = 30
        root.layer?.shadowOffset = NSSize(width: 0, height: -24)
        root.layer?.shadowColor = NSColor.black.cgColor
    }

    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }

    override func cancelOperation(_ sender: Any?) {
        closePanel()
    }

    private func determineMode(for infos: [MediaInfo]) -> Mode {
        if infos.count == 1 {
            switch infos[0].kind {
            case .image, .video:
                return .singleCard
            default:
                return .contentOnly
            }
        }
        if infos.allSatisfy({ $0.kind == .image }) {
            return .imageGrid
        }
        return .splitView
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    override func setFrame(_ frameRect: NSRect, display flag: Bool) {
        super.setFrame(frameRect, display: flag)
        let content = ContentPanel.shared
        if content.isVisible {
            content.syncPosition(to: frameRect)
        }
    }

    func startFollowingContentPanel() {
        // Event-driven now: the didMove observer syncs ContentPanel while this
        // flag is set, so there is no polling timer to start.
        isFollowingContentPanel = true
    }

    func stopFollowingContentPanel() {
        isFollowingContentPanel = false
    }

    // MARK: - Public API

    func showLoading(infos: [MediaInfo], at mouseLocation: NSPoint) {
        guard !infos.isEmpty else {
            forceHidePanel()
            return
        }
        contentPanelOpenedByTileClick = false
        ContentPanel.shared.resetFollowState()
        startFollowingContentPanel()
        teardownTiles()
        anchorPoint = mouseLocation
        currentMode = determineMode(for: infos)
        currentInfos = infos
        selectedIndex = 0

        let mainContent = buildContainer(infos: infos)
        let root = buildRootView(mainContent: mainContent)

        relayoutPanel(contentSize: root.frame.size)
        contentView = root

        let isFirstShow = alphaValue == 0
        alphaValue = 0
        if isFirstShow {
            setFrame(NSRect(x: frame.origin.x, y: frame.origin.y,
                           width: frame.width, height: frame.height),
                    display: true)
        }
        orderFrontRegardless()
        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.22
            ctx.timingFunction = CAMediaTimingFunction(name: .easeOut)
            self.animator().alphaValue = 1
        }
    }

    private func buildRootView(mainContent: NSView) -> NSView {
        let navBar = buildNavigationBar(width: mainContent.frame.width)

        let rootWidth: CGFloat
        let rootHeight: CGFloat
        if hasUserResized, let saved = userSetSize {
            rootWidth = saved.width
            rootHeight = saved.height
        } else {
            rootWidth = mainContent.frame.width
            rootHeight = headerHeight + mainContent.frame.height
        }

        let root = NSView(frame: NSRect(x: 0, y: 0, width: rootWidth, height: rootHeight))
        root.wantsLayer = true
        root.layer?.cornerRadius = panelCornerRadius
        root.layer?.masksToBounds = true
        root.layer?.backgroundColor = NSColor.clear.cgColor
        root.layer?.borderColor = Self.resolvedCG(Self.hairline)
        root.layer?.borderWidth = 1

        let frost = Self.makeFrostedBase(cornerRadius: panelCornerRadius)
        frost.frame = root.bounds
        frost.autoresizingMask = [.width, .height]
        root.addSubview(frost)

        navBar.frame = NSRect(x: 0, y: rootHeight - headerHeight,
                              width: rootWidth, height: headerHeight)
        mainContent.frame = NSRect(x: 0, y: 0,
                                   width: rootWidth, height: rootHeight - headerHeight)

        navBar.autoresizingMask = [.width, .minYMargin]
        mainContent.autoresizingMask = [.width, .height]

        root.addSubview(mainContent)
        if headerHeight > 0 {
            root.addSubview(navBar)
            navBarView = navBar
        } else {
            navBarView = nil
        }

        return root
    }

    func updateTile(at index: Int, with media: LoadedMedia?, failedMessage: String? = nil) {
        switch currentMode {
        case .singleCard:
            guard tiles.indices.contains(index) else { return }
            let tile = tiles[index]
            if let m = media {
                loadedMediaByIndex[index] = m
                tile.setLoaded(m)
                if index < currentInfos.count {
                    var updatedInfo = currentInfos[index]
                    updatedInfo.dimensions = m.naturalSize
                    currentInfos[index] = updatedInfo
                    tile.updateInfo(updatedInfo)
                }
            } else {
                tile.setFailed(message: failedMessage)
            }
            if tiles.count == 1, let m = media {
                relayoutSingleCard(with: m)
            }

        case .imageGrid:
            guard currentInfos.indices.contains(index) else { return }
            if let media {
                loadedMediaByIndex[index] = media
                currentInfos[index].dimensions = media.info.dimensions
                currentInfos[index].fileSize = media.info.fileSize
                if tiles.indices.contains(index) {
                    tiles[index].updateInfo(currentInfos[index])
                    tiles[index].setLoaded(media)
                }
            } else {
                if tiles.indices.contains(index) { tiles[index].setFailed(message: failedMessage) }
            }

        case .splitView, .contentOnly:
            guard index < currentInfos.count else { return }

            if let m = media {
                loadedMediaByIndex[index] = m
                var updatedInfo = currentInfos[index]
                updatedInfo.dimensions = m.info.dimensions
                updatedInfo.fileSize = m.info.fileSize
                updatedInfo.duration = m.info.duration
                currentInfos[index] = updatedInfo
                if currentMode == .splitView, index < splitSidebarItems.count {
                    splitSidebarItems[index].updateInfo(currentInfos[index])
                    if case .image(let img, _) = m {
                        splitSidebarItems[index].setThumbnail(img)
                    }
                }
                if index == selectedIndex, let contentTile = tiles.first {
                    contentTile.setLoaded(m)
                }
            } else {
                loadedMediaByIndex.removeValue(forKey: index)
                if index == selectedIndex, let contentTile = tiles.first {
                    contentTile.setFailed(message: failedMessage)
                }
            }

            updateSplitView()
        }
    }

    /// Push a disambiguation hint (e.g. "~/Desktop") onto the tile at `index`.
    /// Safe to call before or after the tile's media has loaded.
    func applyHint(at index: Int, hint: String?) {
        guard index < currentInfos.count else { return }
        var info = currentInfos[index]
        info.disambiguationHint = hint
        currentInfos[index] = info

        switch currentMode {
        case .singleCard:
            guard tiles.indices.contains(index) else { return }
            tiles[index].updateInfo(info)
        case .imageGrid:
            if tiles.indices.contains(index) { tiles[index].updateInfo(info) }
        case .splitView:
            if index < splitSidebarItems.count {
                splitSidebarItems[index].updateInfo(info)
            }
            if index == selectedIndex, let contentTile = tiles.first {
                contentTile.updateInfo(info)
            }
        case .contentOnly:
            if index == selectedIndex, let contentTile = tiles.first {
                contentTile.updateInfo(info)
            }
        }
    }

    func showImage(_ image: NSImage, at point: NSPoint) {
        let info = MediaInfo(url: URL(fileURLWithPath: "/dev/null"), isLocal: false, kind: .image,
                             dimensions: image.size, fileSize: nil, duration: nil)
        showLoading(infos: [info], at: point)
        updateTile(at: 0, with: .image(image, info))
    }

    func showImages(_ images: [NSImage], at point: NSPoint) {
        let infos = images.map {
            MediaInfo(url: URL(fileURLWithPath: "/dev/null"), isLocal: false, kind: .image,
                      dimensions: $0.size, fileSize: nil, duration: nil)
        }
        showLoading(infos: infos, at: point)
        for (i, img) in images.enumerated() {
            updateTile(at: i, with: .image(img, infos[i]))
        }
    }

    func showMedia(_ items: [LoadedMedia], at point: NSPoint) {
        let infos = items.map { $0.info }
        showLoading(infos: infos, at: point)
        for (i, m) in items.enumerated() {
            updateTile(at: i, with: m)
        }
    }

    /// Auto-hide path. With the pin button removed the panel is always
    /// sticky, so this becomes a no-op.  Only explicit close (X button or
    /// re-pressing the hotkey) actually dismisses the panel.
    func hidePanel() {
        // Panel stays visible until the user presses the hotkey again or
        // clicks the close button.
    }

    /// Public close entry-point used by AppDelegate when the user re-presses
    /// the hotkey while a preview is already visible (toggle behaviour).
    /// Also dismisses ContentPanel so both panels close together.
    func closePanel() {
        onDismiss?()
        forceHidePanel(dismissContent: !contentPanelOpenedByTileClick)
    }

    /// Hide PreviewPanel but leave ContentPanel open.
    /// Used by the "single-hit shortcut" path where we open ContentPanel
    /// directly and only want PreviewPanel to go away.
    func closeWithoutAffectingContent() {
        forceHidePanel(dismissContent: false)
    }

    /// Always hide, regardless of pinned state.
    private func forceHidePanel(dismissContent: Bool = true) {
        stopFollowingContentPanel()
        NSAnimationContext.runAnimationGroup({ ctx in
            ctx.duration = 0.18
            ctx.timingFunction = CAMediaTimingFunction(name: .easeIn)
            self.animator().alphaValue = 0
        }, completionHandler: { [weak self] in
            self?.isPinned = false
            self?.orderOut(nil)
            self?.teardownTiles()
            if dismissContent {
                ContentPanel.shared.dismiss()
            }
        })
    }

    func clearImage() {
        teardownTiles()
        contentView = NSView(frame: contentView?.frame ?? .zero)
    }



    // MARK: - Container building

    private func buildContainer(infos: [MediaInfo]) -> NSView {
        switch currentMode {
        case .singleCard:  return buildSingleCard(info: infos[0])
        case .imageGrid:   return buildImageGrid(infos: infos)
        case .splitView:   return buildSplitView(infos: infos)
        case .contentOnly: return buildContentOnlyView(info: infos[0])
        }
    }

    func buildPreviewContainer(infos: [MediaInfo]) -> NSView {
        teardownTiles()
        currentMode = determineMode(for: infos)
        currentInfos = infos
        selectedIndex = currentMode == .splitView ? -1 : 0
        return buildContainer(infos: infos)
    }

    #if DEBUG
    /// Full panel chrome (frosted base + nav bar + content) for SwiftUI previews.
    func buildPreviewRoot(infos: [MediaInfo]) -> NSView {
        let content = buildPreviewContainer(infos: infos)
        return buildRootView(mainContent: content)
    }
    #endif

    // MARK: - Single-card layout

    private func buildSingleCard(info: MediaInfo) -> NSView {
        // `16 · Peek / Image`: the 9:16 media area keeps its size and the
        // identity footer sits below it, in place of the old title bar.
        let view = NSView(frame: NSRect(x: 0, y: 0,
                                        width: singleCardWidth,
                                        height: singleCardImageHeight + Peek.footerHeight))
        view.wantsLayer = true
        view.layer?.backgroundColor = NSColor.clear.cgColor
        view.autoresizingMask = [.width, .height]

        let tile = MediaTileView(info: info, style: .singleCard, frame: view.bounds)
        tile.autoresizingMask = [.width, .height]
        tile.showsCloseButton = true
        tile.showsRevealButton = true
        tile.onClose = { [weak self] in self?.closePanel() }
        tile.onOpenExternally = { [weak self] in self?.closePanel() }
        let infoURL = info.url
        tile.onAction = { NSWorkspace.shared.open(infoURL) }
        tile.onDownload = { [weak self, weak tile] in
            guard let tile = tile else { return }
            self?.downloadRemote(url: infoURL, tile: tile)
        }
        tile.onTileTap = { [weak self] in
            guard let self = self, !self.currentInfos.isEmpty else { return }
            self.openInViewer(info: self.currentInfos[0], index: 0)
        }
        view.addSubview(tile)

        tiles = [tile]
        return view
    }

    private func buildSplitView(infos: [MediaInfo]) -> NSView {
        let sidebarW = userSidebarWidth
        let splitterW = splitterWidth
        let contentW = splitTotalWidth - sidebarW - splitterW
        let totalW = splitTotalWidth

        let itemH = splitItemHeight
        let spacing = splitItemSpacing
        let sidebarTotalH = CGFloat(infos.count) * (itemH + spacing) + splitSidebarPad * 2
        let sidebarH = min(sidebarTotalH, splitMaxHeight)
        let contentH = sidebarH

        let container = NSView(frame: NSRect(x: 0, y: 0, width: totalW, height: contentH))
        container.wantsLayer = true
        container.layer?.backgroundColor = NSColor.clear.cgColor
        container.autoresizingMask = [.width, .height]

        let sidebarContainer = NSView(frame: NSRect(x: 0, y: 0, width: sidebarW, height: contentH))
        sidebarContainer.wantsLayer = true
        sidebarContainer.layer?.backgroundColor = NSColor.clear.cgColor
        sidebarContainer.layer?.masksToBounds = true
        sidebarContainer.autoresizingMask = [.height]

        let scrollView = NSScrollView(frame: sidebarContainer.bounds)
        scrollView.autoresizingMask = [.width, .height]
        scrollView.hasVerticalScroller = true
        scrollView.hasHorizontalScroller = false
        PanelStyle.styleScrollers(in: scrollView)
        scrollView.drawsBackground = false
        scrollView.borderType = .noBorder
        scrollView.autohidesScrollers = true
        sidebarContainer.addSubview(scrollView)
        splitSidebarScrollView = scrollView

        let docView = FlippedDocView(frame: NSRect(x: 0, y: 0, width: sidebarW, height: sidebarTotalH))
        splitSidebarDocView = docView

        var newItems: [SplitSidebarItem] = []
        for (i, info) in infos.enumerated() {
            let y = splitSidebarPad + CGFloat(i) * (itemH + spacing)
            let item = SplitSidebarItem(info: info, frame: NSRect(x: splitSidebarPad, y: y,
                                                                   width: sidebarW - splitSidebarPad * 2,
                                                                   height: itemH))
            item.onSelect = { [weak self] in
                self?.selectSplitItem(at: i)
            }
            docView.addSubview(item)
            newItems.append(item)
        }
        scrollView.documentView = docView
        docView.scroll(NSPoint(x: 0, y: 0))

        let splitter = SplitterView(frame: NSRect(x: sidebarW, y: 0, width: splitterW, height: contentH))
        splitter.autoresizingMask = [.minXMargin, .height]
        splitter.onDrag = { [weak self] delta in
            self?.handleSplitterDrag(delta: delta)
        }
        container.addSubview(splitter)
        splitterView = splitter

        let contentView = NSView(frame: NSRect(x: sidebarW + splitterW, y: 0, width: contentW, height: contentH))
        contentView.wantsLayer = true
        contentView.layer?.backgroundColor = Self.darkInset.cgColor
        contentView.layer?.masksToBounds = true
        contentView.autoresizingMask = [.width, .height]
        splitContentView = contentView

        // Identity toolbar pinned to the top of the content panel: filename
        // over a mono path·modified line on the left, Reveal-in-Finder on the
        // right — the Peek footer's identity row. Sits as a sibling of the
        // media body so it survives the per-selection rebuild.
        let toolbar = NSView(frame: NSRect(x: 0, y: contentH - splitToolbarHeight,
                                           width: contentW, height: splitToolbarHeight))
        toolbar.wantsLayer = true
        toolbar.layer?.backgroundColor = Self.resolvedCG(PanelStyle.surface)
        toolbar.autoresizingMask = [.width, .minYMargin]
        Peek.addRule(to: toolbar, edge: .minY)

        let titleLbl = Peek.label("", font: PanelStyle.inspectFont(ofSize: 13, weight: .medium),
                                  color: PanelStyle.textPrimary)
        titleLbl.lineBreakMode = .byTruncatingMiddle
        titleLbl.autoresizingMask = [.width]
        toolbar.addSubview(titleLbl)
        splitToolbarTitle = titleLbl

        let subtitleLbl = Peek.label("", font: PanelStyle.monoFont(ofSize: 11), color: PanelStyle.textTertiary)
        subtitleLbl.lineBreakMode = .byTruncatingHead   // keep the path tail
        subtitleLbl.autoresizingMask = [.width]
        toolbar.addSubview(subtitleLbl)
        splitToolbarSubtitle = subtitleLbl

        let folderBtn = PeekIconButton(symbol: "folder", tooltip: "Reveal in Finder".localized,
                                       target: self, action: #selector(splitFolderTapped))
        folderBtn.acceptsFirstClick = false
        folderBtn.autoresizingMask = [.minXMargin]
        toolbar.addSubview(folderBtn)
        splitFolderBtn = folderBtn

        let compareBtn = PeekIconButton(symbol: "rectangle.split.2x1", tooltip: "Compare videos".localized,
                                        target: self, action: #selector(splitCompareTapped))
        compareBtn.acceptsFirstClick = false
        compareBtn.autoresizingMask = [.minXMargin]
        compareBtn.isHidden = infos.count != 2 || !infos.allSatisfy({ $0.kind == .video })
        toolbar.addSubview(compareBtn)
        splitCompareBtn = compareBtn

        contentView.addSubview(toolbar)
        splitToolbar = toolbar

        // Media/webview body fills the area below the toolbar.
        let body = NSView(frame: NSRect(x: 0, y: 0, width: contentW,
                                        height: contentH - splitToolbarHeight))
        body.autoresizingMask = [.width, .height]
        contentView.addSubview(body)
        splitContentBody = body

        container.addSubview(sidebarContainer)
        container.addSubview(contentView)

        layoutSplitToolbar()

        splitSidebarContainer = sidebarContainer
        splitSidebarItems = newItems
        if !splitSidebarItems.isEmpty {
            selectSplitItem(at: 0)
        }

        return container
    }

    private func buildImageGrid(infos: [MediaInfo]) -> NSView {
        let shownCount = min(infos.count, 6)
        let mediaCount = infos.count > 6 ? 5 : shownCount
        let columns = shownCount <= 2 ? shownCount : (shownCount <= 4 ? 2 : 3)
        let rows = Int(ceil(Double(shownCount) / Double(max(columns, 1))))
        let tileWidth: CGFloat = columns == 3 ? 220 : 300
        let tileHeight: CGFloat = 240
        // `14 · Quick Preview` grid rhythm: wide gutters, captions under images.
        let gap: CGFloat = PanelStyle.Space.l
        let padding: CGFloat = PanelStyle.Space.xl
        let width = CGFloat(columns) * tileWidth + CGFloat(max(0, columns - 1)) * gap + padding * 2
        let height = CGFloat(rows) * tileHeight + CGFloat(max(0, rows - 1)) * gap + padding * 2
        let container = NSView(frame: NSRect(x: 0, y: 0, width: width, height: height))
        container.wantsLayer = true
        container.layer?.backgroundColor = NSColor.clear.cgColor

        var gridTiles: [MediaTileView] = []
        for index in 0..<mediaCount {
            let info = infos[index]
            let row = index / columns
            let column = index % columns
            let x = padding + CGFloat(column) * (tileWidth + gap)
            let y = height - padding - CGFloat(row + 1) * tileHeight - CGFloat(row) * gap
            let tile = MediaTileView(info: info, style: .masonry,
                                     frame: NSRect(x: x, y: y, width: tileWidth, height: tileHeight))
            tile.onTileTap = { [weak self] in
                guard let self else { return }
                let loaded = self.currentInfos.indices.map { self.loadedMediaByIndex[$0] }
                self.onInspectImages?(self.currentInfos, loaded, index)
            }
            container.addSubview(tile)
            gridTiles.append(tile)
        }
        if infos.count > 6 {
            let index = 5
            let row = index / columns
            let column = index % columns
            let x = padding + CGFloat(column) * (tileWidth + gap)
            let y = height - padding - CGFloat(row + 1) * tileHeight - CGFloat(row) * gap
            // Occupies the image slot of a tile; the caption band stays empty.
            let caption = MediaTileView.masonryCaptionHeight
            let more = PeekCenteredButton(title: "+\(infos.count - 5)",
                                          font: PanelStyle.inspectFont(ofSize: 22, weight: .medium),
                                          color: PanelStyle.textSecondary,
                                          target: self, action: #selector(openEntireImageGroup))
            more.frame = NSRect(x: x, y: y + caption, width: tileWidth, height: tileHeight - caption)
            more.fill = PanelStyle.overlay
            more.hoverFill = PanelStyle.hoverTinted(PanelStyle.overlay)
            container.addSubview(more)
        }
        tiles = gridTiles
        return container
    }

    @objc private func openEntireImageGroup() {
        let loaded = currentInfos.indices.map { loadedMediaByIndex[$0] }
        onInspectImages?(currentInfos, loaded, 0)
    }

    private func buildContentOnlyView(info: MediaInfo) -> NSView {
        let contentW = splitTotalWidth
        let contentH: CGFloat = splitMaxHeight

        let container = NSView(frame: NSRect(x: 0, y: 0, width: contentW, height: contentH))
        container.wantsLayer = true
        container.layer?.backgroundColor = Self.resolvedCG(Self.darkInset)
        container.layer?.masksToBounds = true
        container.autoresizingMask = [.width, .height]

        let contentView = NSView(frame: container.bounds)
        contentView.autoresizingMask = [.width, .height]
        container.addSubview(contentView)
        splitContentView = contentView

        loadContent(for: info, into: contentView)

        return container
    }

    private func selectSplitItem(at index: Int) {
        guard index < currentInfos.count else { return }
        selectedIndex = index

        for (i, item) in splitSidebarItems.enumerated() {
            item.isSelected = (i == index)
        }

        guard let body = splitContentBody else { return }

        for subview in body.subviews {
            subview.removeFromSuperview()
        }
        tiles.removeAll()
        contentWebView = nil

        let info = currentInfos[index]
        loadContent(for: info, into: body)

        updateSplitToolbar(for: info)

        if ContentPanel.shared.isVisible {
            ContentPanel.shared.load(info: info)
        }

        if let docView = splitSidebarDocView,
           index < splitSidebarItems.count {
            docView.scrollToVisible(splitSidebarItems[index].frame)
        }
    }

    /// Refresh the split-view toolbar's identity (filename + path·modified)
    /// for the given selection, and hide the folder button for remote items.
    private func updateSplitToolbar(for info: MediaInfo) {
        splitToolbarTitle?.stringValue = info.filename
        splitToolbarSubtitle?.stringValue = ContentViewerWindow.subtitleString(for: info.url)
        splitToolbarSubtitle?.toolTip = info.isLocal ? info.url.path : info.url.absoluteString
        // The folder button only makes sense for files that exist on disk.
        splitFolderBtn?.isHidden = !info.isLocal
        layoutSplitToolbar()
    }

    /// Position the toolbar's identity labels (filename over subtitle) and the
    /// right-aligned folder button within the current toolbar width.
    private func layoutSplitToolbar() {
        guard let toolbar = splitToolbar else { return }
        let barW = toolbar.bounds.width
        let barH = toolbar.bounds.height
        let leftMargin: CGFloat = PanelStyle.Space.l
        let rightMargin: CGFloat = PanelStyle.Space.s
        let folderSize: CGFloat = Peek.iconButtonSide
        let labelGap: CGFloat = 10

        let folderHidden = splitFolderBtn?.isHidden ?? true
        let folderX = barW - rightMargin - folderSize
        splitFolderBtn?.frame = NSRect(x: folderX, y: (barH - folderSize) / 2,
                                       width: folderSize, height: folderSize)

        let compareHidden = splitCompareBtn?.isHidden ?? true
        let compareX = folderX - (compareHidden ? 0 : folderSize + labelGap)
        splitCompareBtn?.frame = NSRect(x: compareX, y: (barH - folderSize) / 2,
                                        width: folderSize, height: folderSize)

        let identityRight: CGFloat
        if !compareHidden {
            identityRight = compareX - labelGap
        } else if !folderHidden {
            identityRight = folderX - labelGap
        } else {
            identityRight = barW - rightMargin
        }
        let identityWidth = max(60, identityRight - leftMargin)
        // Figma footer identity block: 13pt name (16) + 3 + 11pt mono line (14).
        let titleY = floor(barH - (barH - 33) / 2 - 16)
        splitToolbarTitle?.frame    = NSRect(x: leftMargin, y: titleY, width: identityWidth, height: 16)
        splitToolbarSubtitle?.frame = NSRect(x: leftMargin, y: titleY - 3 - 14, width: identityWidth, height: 14)
    }

    @objc private func splitFolderTapped() {
        guard selectedIndex >= 0, selectedIndex < currentInfos.count else { return }
        let info = currentInfos[selectedIndex]
        guard info.isLocal else { return }
        closePanel()
        NSWorkspace.shared.revealFromPeek(info.url)
    }

    @objc private func splitCompareTapped() {
        guard currentInfos.count == 2,
              currentInfos.allSatisfy({ $0.kind == .video }) else { return }
        onInspectVideos?(currentInfos, selectedIndex)
    }

    private func loadContent(for info: MediaInfo, into container: NSView) {
        switch info.kind {
        case .image, .video:
            let tile = MediaTileView(info: info, style: .singleCard, frame: container.bounds)
            tile.autoresizingMask = [.width, .height]
            tile.onClose = { [weak self] in self?.closePanel() }
            let infoURL = info.url
            tile.onAction = { NSWorkspace.shared.open(infoURL) }
            tile.onDownload = { [weak self, weak tile] in
                guard let tile = tile else { return }
                self?.downloadRemote(url: infoURL, tile: tile)
            }
            tile.onTileTap = { [weak self] in
                guard let self = self, !self.currentInfos.isEmpty else { return }
                self.openInViewer(info: self.currentInfos[self.selectedIndex], index: self.selectedIndex)
            }
            container.addSubview(tile)
            tiles = [tile]

            if let media = loadedMediaByIndex[selectedIndex] {
                tile.setLoaded(media)
            }

        case .markdown, .text, .pdf, .webPage:
            let config = WKWebViewConfiguration()
            PanelStyle.styleWebScrollbars(in: config)
            let webView = WKWebView(frame: container.bounds, configuration: config)
            webView.autoresizingMask = [.width, .height]
            container.addSubview(webView)
            contentWebView = webView

            switch info.kind {
            case .markdown:
                renderMarkdownView(url: info.url, webView: webView)
            case .text:
                renderHighlightedCode(url: info.url, webView: webView)
            case .pdf:
                if info.url.isFileURL {
                    webView.loadFileURL(info.url, allowingReadAccessTo: info.url.deletingLastPathComponent())
                } else {
                    webView.load(URLRequest(url: info.url))
                }
            case .webPage:
                webView.load(URLRequest(url: info.url))
            default:
                break
            }

        default:
            let tile = MediaTileView(info: info, style: .singleCard, frame: container.bounds)
            tile.autoresizingMask = [.width, .height]
            tile.onClose = { [weak self] in self?.closePanel() }
            tile.onOpenExternally = { [weak self] in self?.closePanel() }
            container.addSubview(tile)
            tiles = [tile]
        }
    }

    private func renderMarkdownView(url: URL, webView: WKWebView) {
        Task.detached { [weak webView] in
            let raw = await ContentViewerWindow.fetchTextContent(from: url)
            let html = ContentViewerWindow.wrapMarkdownInHTML(raw)
            await MainActor.run {
                webView?.loadHTMLString(html, baseURL: url)
            }
        }
    }

    private func renderHighlightedCode(url: URL, webView: WKWebView) {
        Task.detached { [weak webView] in
            let raw = await ContentViewerWindow.fetchTextContent(from: url)
            let lang = ContentViewerWindow.languageIdentifier(for: url)
            let html = ContentViewerWindow.wrapCodeInHTML(raw, language: lang)
            await MainActor.run {
                webView?.loadHTMLString(html, baseURL: url)
            }
        }
    }

    private func updateSplitView() {
        switch currentMode {
        case .imageGrid:
            break
        case .splitView:
            updateSplitViewLayout()
        case .contentOnly:
            updateContentOnlyLayout()
        default:
            break
        }
    }

    private func updateSplitViewLayout() {
        guard !splitSidebarItems.isEmpty else { return }

        guard let root = contentView else { return }
        let totalW = root.frame.width
        let totalH = root.frame.height
        let contentH = totalH - headerHeight

        let sidebarW = userSidebarWidth
        let splitterW = splitterWidth
        let contentW = totalW - sidebarW - splitterW

        let itemH = splitItemHeight
        let spacing = splitItemSpacing
        let sidebarTotalH = CGFloat(currentInfos.count) * (itemH + spacing) + splitSidebarPad * 2

        navBarView?.frame = NSRect(x: 0, y: totalH - headerHeight,
                                   width: totalW, height: headerHeight)

        splitSidebarContainer?.frame = NSRect(x: 0, y: 0, width: sidebarW, height: contentH)
        splitSidebarScrollView?.frame = NSRect(x: 0, y: 0, width: sidebarW, height: contentH)
        splitSidebarDocView?.frame = NSRect(x: 0, y: 0, width: sidebarW, height: sidebarTotalH)
        splitterView?.frame = NSRect(x: sidebarW, y: 0, width: splitterW, height: contentH)
        splitContentView?.frame = NSRect(x: sidebarW + splitterW, y: 0, width: contentW, height: contentH)
        // Toolbar/body follow via autoresizing; re-flow the labels for the new width.
        layoutSplitToolbar()

        for (i, item) in splitSidebarItems.enumerated() where i < currentInfos.count {
            let y = splitSidebarPad + CGFloat(i) * (itemH + spacing)
            item.frame = NSRect(x: splitSidebarPad, y: y,
                                width: sidebarW - splitSidebarPad * 2, height: itemH)
            item.updateInfo(currentInfos[i])
        }
    }

    private func updateContentOnlyLayout() {
        guard let root = contentView else { return }
        let totalW = root.frame.width
        let totalH = root.frame.height
        let contentH = totalH - headerHeight

        navBarView?.frame = NSRect(x: 0, y: totalH - headerHeight,
                                   width: totalW, height: headerHeight)

        splitContentView?.frame = NSRect(x: 0, y: 0, width: totalW, height: contentH)
    }

    // MARK: - Navigation bar (fixed at top)

    private func buildNavigationBar(width: CGFloat) -> NSView {
        // `14 · Quick Preview` title bar: panel ink, hairline below, centered
        // Inter 13 title in text/2. The close control takes the traffic-light slot.
        let barHeight = max(headerHeight, 1)
        let bar = NSView(frame: NSRect(x: 0, y: 0, width: width, height: barHeight))
        bar.wantsLayer = true
        bar.layer?.backgroundColor = NSColor.clear.cgColor
        Peek.addRule(to: bar, edge: .minY)

        let closeBtn = makeIconButton(symbol: "xmark", action: #selector(closeButtonTapped), tint: Self.textSecondary)
        closeBtn.toolTip = "Close".localized
        closeBtn.setAccessibilityLabel("Close".localized)
        closeBtn.frame = NSRect(x: PanelStyle.Space.m, y: (barHeight - Peek.iconButtonSide) / 2,
                                width: Peek.iconButtonSide, height: Peek.iconButtonSide)
        closeBtn.tag = 1
        bar.addSubview(closeBtn)
        singleCloseBtn = closeBtn

        let title: String
        if currentInfos.count == 1,
           let searchToken = currentInfos[0].searchToken,
           !searchToken.isEmpty {
            title = "Loading…".localized
        } else {
            title = currentInfos.count == 1
                ? currentInfos[0].filename
                : String(format: "%d files".localized, currentInfos.count)
        }
        let titleLbl = Peek.label(title, font: PanelStyle.inspectFont(ofSize: 13, weight: .medium),
                                  color: Self.textSecondary)
        titleLbl.alignment = .center
        titleLbl.lineBreakMode = .byTruncatingMiddle
        titleLbl.frame = NSRect(x: 52, y: floor((barHeight - 16) / 2), width: max(0, width - 104), height: 16)
        titleLbl.autoresizingMask = [.width]
        titleLbl.tag = 3
        bar.addSubview(titleLbl)
        singleHeaderTitle = titleLbl

        return bar
    }

    // MARK: - Header builder (legacy, used by buildSingleCard / buildList)

    private func makeHeaderBar(width: CGFloat, title: String,
                               leftSymbol: String, leftAction: Selector,
                               rightSymbol: String, rightAction: Selector,
                               captureTitleForSingle: Bool) -> NSView {
        let bar = NSView(frame: NSRect(x: 0, y: 0, width: width, height: headerHeight))
        bar.wantsLayer = true
        bar.layer?.backgroundColor = Self.resolvedCG(Self.panelBackground)
        Peek.addRule(to: bar, edge: .minY)

        let leftBtn = makeIconButton(symbol: leftSymbol, action: leftAction, tint: Self.textDark)
        leftBtn.frame = NSRect(x: 12, y: (headerHeight - 24) / 2, width: 24, height: 24)
        leftBtn.tag = 1
        bar.addSubview(leftBtn)

        let rightBtn = makeIconButton(symbol: rightSymbol, action: rightAction, tint: Self.textDark)
        rightBtn.frame = NSRect(x: width - 36, y: (headerHeight - 24) / 2, width: 24, height: 24)
        rightBtn.tag = 2
        bar.addSubview(rightBtn)

        if captureTitleForSingle {
            rightBtn.isHidden = true
            singlePinBtn = nil
            singleCloseBtn = leftBtn
            leftBtn.isHidden = false
        }

        let titleLbl = NSTextField(labelWithString: title)
        titleLbl.textColor = Self.textSecondary
        titleLbl.font = PanelStyle.inspectFont(ofSize: 13, weight: .medium)
        titleLbl.alignment = .center
        titleLbl.lineBreakMode = .byTruncatingMiddle
        titleLbl.maximumNumberOfLines = 1
        titleLbl.frame = NSRect(x: 48, y: (headerHeight - 18) / 2, width: width - 96, height: 18)
        titleLbl.tag = 3
        bar.addSubview(titleLbl)
        if captureTitleForSingle {
            singleHeaderTitle = titleLbl
        }

        return bar
    }

    private func makeIconButton(symbol: String, action: Selector, tint: NSColor) -> NSButton {
        let btn = PeekIconButton(symbol: symbol, tooltip: nil, target: self, action: action)
        btn.contentTintColor = tint
        return btn
    }

    // MARK: - Pills (inside dark inset)

    /// Small rounded badge with white text on a translucent dark fill.
    private func makePill(text: String, light: Bool) -> NSView {
        let lbl = NSTextField(labelWithString: text)
        lbl.textColor = PanelStyle.contrast
        lbl.font = PanelStyle.inspectFont(ofSize: 11, weight: .medium)
        lbl.lineBreakMode = .byTruncatingMiddle
        lbl.maximumNumberOfLines = 1
        lbl.tag = 99

        let textSize = lbl.intrinsicContentSize
        let padding: CGFloat = 10
        let pill = NSView(frame: NSRect(x: 0, y: 0,
                                        width: min(textSize.width + padding * 2, 200),
                                        height: 22))
        pill.wantsLayer = true
        pill.layer?.cornerRadius = PanelStyle.Radius.thumb
        pill.layer?.masksToBounds = true
        pill.layer?.backgroundColor = (light ? Self.pillBackgroundLight : Self.pillBackground).cgColor

        lbl.frame = NSRect(x: padding, y: 3, width: pill.bounds.width - padding * 2, height: 16)
        pill.addSubview(lbl)
        return pill
    }

    /// Multi-line metadata pill shown below the image inside the dark inset.
    private func makeMetaPill(info: MediaInfo) -> NSView {
        let pill = NSView(frame: .zero)
        pill.wantsLayer = true
        pill.layer?.cornerRadius = PanelStyle.Radius.control
        pill.layer?.masksToBounds = true
        pill.layer?.backgroundColor = Self.pillBackground.cgColor

        let name = NSTextField(labelWithString: info.filename)
        name.textColor = PanelStyle.contrast
        name.font = PanelStyle.inspectFont(ofSize: 11, weight: .medium)
        name.alignment = .center
        name.lineBreakMode = .byTruncatingMiddle
        name.maximumNumberOfLines = 1
        pill.addSubview(name)
        metaPillFilename = name

        let meta = NSTextField(labelWithString: metaLineString(for: info))
        meta.textColor = PanelStyle.textTertiary
        meta.font = PanelStyle.monoFont(ofSize: 10)
        meta.alignment = .center
        meta.lineBreakMode = .byTruncatingTail
        meta.maximumNumberOfLines = 3
        meta.usesSingleLineMode = false
        pill.addSubview(meta)
        metaPillMeta = meta

        // Frame children once the pill has its frame set:
        DispatchQueue.main.async { [weak pill, weak name, weak meta] in
            guard let pill = pill else { return }
            let w = pill.bounds.width
            let h = pill.bounds.height
            name?.frame = NSRect(x: 8, y: h - 18, width: w - 16, height: 14)
            meta?.frame = NSRect(x: 8, y: 4, width: w - 16, height: h - 22)
        }
        return pill
    }

    // MARK: - Filmstrip & dots

    private func makeFilmstrip(width: CGFloat, count: Int, selected: Int) -> NSView {
        let strip = NSView(frame: NSRect(x: 0, y: 0, width: width, height: filmstripHeight))

        let visibleCount = min(5, max(count, 1))
        let thumbH: CGFloat = 44
        let thumbW: CGFloat = 44
        let gap: CGFloat = 6
        let totalW = CGFloat(visibleCount) * thumbW + CGFloat(visibleCount - 1) * gap
        var x = (width - totalW) / 2
        let y = (filmstripHeight - thumbH) / 2

        for i in 0..<visibleCount {
            let thumb = NSView(frame: NSRect(x: x, y: y, width: thumbW, height: thumbH))
            thumb.wantsLayer = true
            thumb.layer?.cornerRadius = PanelStyle.Radius.thumb
            thumb.layer?.masksToBounds = true
            thumb.layer?.backgroundColor = Self.resolvedCG(Self.thumbPlaceholder)
            if i == selected {
                thumb.layer?.borderColor = Self.resolvedCG(PanelStyle.textPrimary)
                thumb.layer?.borderWidth = 1
            }
            strip.addSubview(thumb)
            x += thumbW + gap
        }
        return strip
    }

    private func makeDots(width: CGFloat, count: Int, selected: Int) -> NSView {
        let dotsView = NSView(frame: NSRect(x: 0, y: 0, width: width, height: dotsHeight))
        let visibleCount = min(5, max(count, 1))
        let dotSize: CGFloat = 5
        let gap: CGFloat = 5
        let totalW = CGFloat(visibleCount) * dotSize + CGFloat(visibleCount - 1) * gap
        var x = (width - totalW) / 2
        let y = (dotsHeight - dotSize) / 2

        for i in 0..<visibleCount {
            let dot = NSView(frame: NSRect(x: x, y: y, width: dotSize, height: dotSize))
            dot.wantsLayer = true
            dot.layer?.cornerRadius = dotSize / 2
            dot.layer?.backgroundColor = Self.resolvedCG(i == selected
                ? PanelStyle.textPrimary
                : Peek.text4)
            dotsView.addSubview(dot)
            x += dotSize + gap
        }
        return dotsView
    }

    // MARK: - Bottom info bar

    private func makeBottomInfoBar(width: CGFloat, info: MediaInfo) -> NSView {
        let bar = NSView(frame: NSRect(x: 0, y: 0, width: width, height: bottomBarHeight))
        bar.wantsLayer = true
        bar.layer?.backgroundColor = Self.resolvedCG(PanelStyle.surface)
        Peek.addRule(to: bar, edge: .maxY)

        let nameLbl = NSTextField(labelWithString: info.filename)
        nameLbl.textColor = Self.textOnDark
        nameLbl.font = PanelStyle.inspectFont(ofSize: 13, weight: .medium)
        nameLbl.lineBreakMode = .byTruncatingMiddle
        nameLbl.maximumNumberOfLines = 1
        nameLbl.frame = NSRect(x: 16, y: bottomBarHeight - 26, width: width - 32, height: 16)
        nameLbl.autoresizingMask = [.width]
        bar.addSubview(nameLbl)
        bottomFilenameLabel = nameLbl

        let dimsLbl = NSTextField(labelWithString: dimsString(for: info))
        dimsLbl.textColor = PanelStyle.textTertiary
        dimsLbl.font = PanelStyle.monoFont(ofSize: 11)
        dimsLbl.lineBreakMode = .byTruncatingTail
        dimsLbl.maximumNumberOfLines = 1
        dimsLbl.frame = NSRect(x: 16, y: bottomBarHeight - 44, width: width - 32, height: 14)
        dimsLbl.autoresizingMask = [.width]
        bar.addSubview(dimsLbl)
        bottomDimsLabel = dimsLbl

        let sizeLbl = NSTextField(labelWithString: sizeFormatString(for: info))
        sizeLbl.textColor = PanelStyle.textTertiary
        sizeLbl.font = PanelStyle.monoFont(ofSize: 11)
        sizeLbl.lineBreakMode = .byTruncatingTail
        sizeLbl.maximumNumberOfLines = 1
        sizeLbl.frame = NSRect(x: 16, y: 10, width: width - 32, height: 14)
        sizeLbl.autoresizingMask = [.width]
        bar.addSubview(sizeLbl)
        bottomSizeLabel = sizeLbl

        return bar
    }

    private func updateSingleCardLabels(info: MediaInfo) {
        singleHeaderTitle?.stringValue = info.filename
        topPillLabel?.stringValue = info.filename
        metaPillFilename?.stringValue = info.filename
        metaPillMeta?.stringValue = metaLineString(for: info)
        bottomFilenameLabel?.stringValue = info.filename
        bottomDimsLabel?.stringValue = dimsString(for: info)
        bottomSizeLabel?.stringValue = sizeFormatString(for: info)
    }

    // MARK: - Strings

    private func dimsString(for info: MediaInfo) -> String {
        if let dim = info.dimensions, dim.width > 0, dim.height > 0 {
            return "\(Int(dim.width)) × \(Int(dim.height))"
        }
        return info.isLocal ? "—" : ""
    }

    private func sizeFormatString(for info: MediaInfo) -> String {
        var parts: [String] = []
        if let bytes = info.fileSize {
            let f = ByteCountFormatter()
            f.countStyle = .file
            parts.append(f.string(fromByteCount: bytes))
        }
        if info.formatName.isDisplayableValue {
            parts.append(info.formatName)
        }
        if info.isVideo, let dur = info.duration {
            let total = Int(dur.rounded())
            parts.append(String(format: "%d:%02d", total / 60, total % 60))
        }
        return parts.joined(separator: " • ")
    }

    private func metaLineString(for info: MediaInfo) -> String {
        var parts: [String] = []
        if let dim = info.dimensions, dim.width > 0, dim.height > 0 {
            parts.append("\(Int(dim.width)) × \(Int(dim.height))")
        }
        if let bytes = info.fileSize {
            let f = ByteCountFormatter()
            f.countStyle = .file
            parts.append(f.string(fromByteCount: bytes))
        }
        if info.formatName.isDisplayableValue {
            parts.append(info.formatName)
        }
        return parts.joined(separator: " • ")
    }

    @objc private func closeButtonTapped() {
        closePanel()
    }

    @objc private func actionButtonTapped() {
        togglePin()
    }

    @objc private func loginButtonTapped() {
        BillingCoordinator.shared.showAccount(over: self)
    }

    private func updateLoginButtonState() {
        guard let button = loginButton else { return }
        let signedIn = AuthManager.shared.isSignedIn
        let symbol = signedIn ? "person.crop.circle.fill" : "person.circle"
        button.image = NSImage(systemSymbolName: symbol, accessibilityDescription: signedIn ? "Account".localized : "Sign In".localized)
        button.contentTintColor = signedIn ? PanelStyle.warmCue : Self.textDark
        button.toolTip = signedIn ? "Account".localized : "Sign In".localized
    }

    /// Downloads a remote URL to ~/Downloads. Drives the tile's progress UI;
    /// after success the tile's icon flips to the "locate" glyph and subsequent
    /// clicks open the saved file. The progress animation is held for at least
    /// `minDownloadAnimationDuration` so the user always sees the spinner.
    private func downloadRemote(url: URL, tile: MediaTileView) {
        tile.setDownloadState(.downloading)
        let started = Date()
        let minDuration: TimeInterval = 0.5

        let downloads = FileManager.default.urls(for: .downloadsDirectory,
                                                  in: .userDomainMask).first
            ?? URL(fileURLWithPath: NSHomeDirectory()).appendingPathComponent("Downloads")
        let dest = uniqueDestination(in: downloads, filename: url.lastPathComponent)

        let task = URLSession.shared.downloadTask(with: url) { [weak tile] tempURL, _, _ in
            let elapsed = Date().timeIntervalSince(started)
            let delay = max(0, minDuration - elapsed)

            let apply: (DownloadOutcome) -> Void = { outcome in
                DispatchQueue.main.asyncAfter(deadline: .now() + delay) {
                    switch outcome {
                    case .ok(let url):  tile?.setDownloadState(.downloaded, fileURL: url)
                    case .failed:       tile?.setDownloadState(.failed)
                    }
                }
            }

            guard let tempURL = tempURL else { apply(.failed); return }
            do {
                try FileManager.default.moveItem(at: tempURL, to: dest)
                apply(.ok(dest))
            } catch {
                apply(.failed)
            }
        }
        task.resume()
    }

    private enum DownloadOutcome {
        case ok(URL)
        case failed
    }

    private func openInViewer(info: MediaInfo, index: Int) {
        if info.kind == .image {
            let loaded = currentInfos.indices.map { loadedMediaByIndex[$0] }
            onInspectImages?(currentInfos, loaded, index)
            return
        }
        if info.kind == .video {
            let videos = currentInfos.filter { $0.kind == .video }
            let selectedVideoIndex = videos.firstIndex { $0.url == info.url } ?? 0
            onInspectVideos?(videos.isEmpty ? [info] : videos, selectedVideoIndex)
            return
        }
        contentPanelOpenedByTileClick = true
        let panel = ContentPanel.shared
        panel.load(info: info)
        panel.orderFrontRegardless()
        panel.makeKey()
    }

    private func uniqueDestination(in dir: URL, filename: String) -> URL {
        let base = (filename as NSString).deletingPathExtension
        let ext = (filename as NSString).pathExtension
        var candidate = dir.appendingPathComponent(filename)
        var idx = 1
        while FileManager.default.fileExists(atPath: candidate.path) {
            let name = ext.isEmpty ? "\(base) (\(idx))" : "\(base) (\(idx)).\(ext)"
            candidate = dir.appendingPathComponent(name)
            idx += 1
        }
        return candidate
    }

    private func togglePin() {
        isPinned.toggle()
        animatePinTransition()
        singleCloseBtn?.isHidden = !isPinned
    }

    private func animatePinTransition() {
        guard let btn = singlePinBtn, let lyr = btn.layer else { return }

        // Rotate around the button's center.
        if lyr.anchorPoint != CGPoint(x: 0.5, y: 0.5) {
            lyr.anchorPoint = CGPoint(x: 0.5, y: 0.5)
            lyr.position = CGPoint(x: btn.frame.midX, y: btn.frame.midY)
        }

        let angle: CGFloat = isPinned ? (.pi / 4) : 0   // +45° = counter-clockwise (left)
        let rot = CABasicAnimation(keyPath: "transform.rotation.z")
        rot.fromValue = lyr.value(forKeyPath: "transform.rotation.z")
        rot.toValue = angle
        rot.duration = 0.22
        rot.timingFunction = CAMediaTimingFunction(name: .easeOut)
        rot.fillMode = .forwards
        rot.isRemovedOnCompletion = false
        lyr.add(rot, forKey: "rotate")
        lyr.setValue(angle, forKeyPath: "transform.rotation.z")

        NSAnimationContext.runAnimationGroup { ctx in
            ctx.duration = 0.22
            btn.animator().alphaValue = isPinned ? 1.0 : 0.45
        }
    }

    // MARK: - Relayout

    private func relayoutSingleCard(with media: LoadedMedia) {
        guard let tile = tiles.first else { return }
        // Keep the fixed 9:16 portrait frame; only refresh the tile's internal layers.
        tile.relayoutChildren()
    }

    private func relayoutHeaderBar(_ bar: NSView, width: CGFloat) {
        for sv in bar.subviews {
            switch sv.tag {
            case 1: sv.frame = NSRect(x: 12, y: (headerHeight - 24) / 2, width: 24, height: 24)
            case 2:
                let pinSize: CGFloat = 18
                sv.frame = NSRect(x: width - pinSize - 10,
                                  y: (headerHeight - pinSize) / 2,
                                  width: pinSize, height: pinSize)
            case 3: sv.frame = NSRect(x: 48, y: (headerHeight - 18) / 2,
                                       width: width - 96, height: 18)
            default: sv.frame = NSRect(x: 0, y: 0, width: width, height: 1)
            }
        }
    }

    private func relayoutPanel(contentSize: NSSize) {
        // Default placement is centered on the cursor's screen (clamped fully
        // on-screen). A position the user deliberately dragged to is honored
        // instead — still clamped so it can't end up off a smaller display.
        isApplyingProgrammaticFrame = true
        defer { isApplyingProgrammaticFrame = false }
        let location = savedPosition.map { CGPoint(x: $0.midX, y: $0.midY) } ?? anchorPoint
        let maximum = ScreenManager.shared.screenForMouseLocation(location)?.visibleFrame.size
            ?? NSSize(width: 400, height: 320)
        contentMinSize = NSSize(width: min(400, maximum.width), height: min(320, maximum.height))
        func usableSize(_ size: NSSize) -> NSSize {
            ScreenManager.mediaWindowSize(preferred: size, minimum: contentMinSize, maximum: maximum)
        }
        if hasUserResized, let savedSize = userSetSize {
            if let saved = savedPosition {
                var frame = saved
                frame.size = usableSize(savedSize)
                setFrame(ScreenManager.shared.clampedToVisible(frame), display: true)
            } else {
                let frame = ScreenManager.shared.centeredFrame(for: usableSize(savedSize), near: anchorPoint)
                setFrame(frame, display: true)
            }
        } else if let saved = savedPosition {
            var frame = saved
            frame.size = usableSize(contentSize)
            setFrame(ScreenManager.shared.clampedToVisible(frame), display: true)
        } else {
            let frame = ScreenManager.shared.centeredFrame(for: usableSize(contentSize), near: anchorPoint)
            setFrame(frame, display: true)
        }
    }

    private func teardownTiles() {
        for tile in tiles { tile.teardown() }
        tiles.removeAll()
        currentInfos.removeAll()
        loadedMediaByIndex.removeAll()
        singleHeaderTitle = nil
        singleCloseBtn = nil
        singlePinBtn = nil
        splitSidebarScrollView = nil
        splitSidebarDocView = nil
        splitContentView = nil
        splitSidebarContainer = nil
        splitterView = nil
        splitToolbar = nil
        splitContentBody = nil
        splitToolbarTitle = nil
        splitToolbarSubtitle = nil
        splitFolderBtn = nil
        contentWebView = nil
        splitSidebarItems.removeAll()
        bottomFilenameLabel = nil
        bottomDimsLabel = nil
        bottomSizeLabel = nil
        topPillLabel = nil
        metaPillFilename = nil
        metaPillMeta = nil
    }

    private func handleSplitterDrag(delta: CGFloat) {
        let newWidth = userSidebarWidth + delta
        let clamped = max(splitSidebarMinWidth, min(splitSidebarMaxWidth, newWidth))
        guard clamped != userSidebarWidth else { return }
        userSidebarWidth = clamped
        updateSplitViewLayout()
    }
}

final class SplitterView: NSView {
    var onDrag: ((CGFloat) -> Void)?
    private var lastX: CGFloat = 0
    /// 1px divider between the list and the detail — Figma `line/hair`.
    private let rule = NSView()

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        layer?.backgroundColor = NSColor.clear.cgColor
        rule.wantsLayer = true
        rule.layer?.backgroundColor = PanelStyle.resolvedCG(Peek.lineHair)
        rule.frame = NSRect(x: floor((frameRect.width - 1) / 2), y: 0, width: 1, height: frameRect.height)
        rule.autoresizingMask = [.height]
        addSubview(rule)
        addCursorRect(bounds, cursor: .resizeLeftRight)
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    override func mouseEntered(with event: NSEvent) {
        NSCursor.resizeLeftRight.set()
    }

    override func mouseExited(with event: NSEvent) {
        NSCursor.arrow.set()
    }

    override func mouseDown(with event: NSEvent) {
        lastX = event.locationInWindow.x
    }

    override func mouseDragged(with event: NSEvent) {
        let currentX = event.locationInWindow.x
        let delta = currentX - lastX
        lastX = currentX
        onDrag?(delta)
    }

    override func resetCursorRects() {
        super.resetCursorRects()
        addCursorRect(bounds, cursor: .resizeLeftRight)
    }
}

/// One row of the split-view list, styled after the `17 · Peek / States`
/// "Several matches" rows: the selected row sits on ink/3, names are Inter
/// and metadata is mono.
final class SplitSidebarItem: NSView {
    var info: MediaInfo
    var isSelected: Bool = false {
        didSet { updateAppearance() }
    }
    var onSelect: (() -> Void)?

    private let thumbnailLayer = CALayer()
    private let nameLabel = NSTextField()
    private let metaLabel = NSTextField()
    private var hovering = false {
        didSet { updateAppearance() }
    }
    private var hoverArea: NSTrackingArea?

    init(info: MediaInfo, frame: NSRect) {
        self.info = info
        super.init(frame: frame)
        wantsLayer = true
        layer?.cornerRadius = PanelStyle.Radius.control
        layer?.masksToBounds = true

        thumbnailLayer.contentsGravity = .resizeAspectFill
        thumbnailLayer.masksToBounds = true
        thumbnailLayer.cornerRadius = PanelStyle.Radius.thumb
        thumbnailLayer.backgroundColor = PanelStyle.resolvedCG(PanelStyle.overlay)
        layer?.addSublayer(thumbnailLayer)

        if info.kind != .image && info.kind != .video {
            let icon = FileTypeIcon.makeImage(for: info, size: CGSize(width: 48, height: 48))
            thumbnailLayer.contents = icon
            thumbnailLayer.contentsGravity = .resizeAspect
            thumbnailLayer.backgroundColor = NSColor.clear.cgColor
        }

        nameLabel.stringValue = info.filename
        nameLabel.font = PanelStyle.inspectFont(ofSize: 12)
        nameLabel.lineBreakMode = .byTruncatingMiddle
        nameLabel.maximumNumberOfLines = 1
        nameLabel.isEditable = false
        nameLabel.isSelectable = false
        nameLabel.isBordered = false
        nameLabel.drawsBackground = false
        nameLabel.backgroundColor = .clear
        addSubview(nameLabel)

        metaLabel.textColor = PanelStyle.textTertiary
        metaLabel.font = PanelStyle.monoFont(ofSize: 10)
        metaLabel.lineBreakMode = .byTruncatingTail
        metaLabel.maximumNumberOfLines = 1
        metaLabel.isEditable = false
        metaLabel.isSelectable = false
        metaLabel.isBordered = false
        metaLabel.drawsBackground = false
        metaLabel.backgroundColor = .clear
        addSubview(metaLabel)

        updateMeta()
        updateAppearance()
        relayout()
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    func updateInfo(_ newInfo: MediaInfo) {
        self.info = newInfo
        nameLabel.stringValue = newInfo.filename
        updateMeta()
    }

    private func updateMeta() {
        var parts: [String] = []
        if let dim = info.dimensions, dim.width > 0, dim.height > 0 {
            parts.append("\(Int(dim.width)) × \(Int(dim.height))")
        }
        if let bytes = info.fileSize {
            let f = ByteCountFormatter()
            f.countStyle = .file
            parts.append(f.string(fromByteCount: bytes))
        }
        metaLabel.stringValue = parts.joined(separator: " · ")
    }

    func setThumbnail(_ image: NSImage) {
        thumbnailLayer.contents = image
    }

    private func updateAppearance() {
        let fill: NSColor
        if isSelected {
            fill = Peek.raised
        } else if hovering {
            fill = PanelStyle.rowHover
        } else {
            fill = .clear
        }
        layer?.backgroundColor = PanelStyle.resolvedCG(fill)
        nameLabel.textColor = isSelected ? PanelStyle.textPrimary : PanelStyle.textSecondary
        setAccessibilitySelected(isSelected)
    }

    private func relayout() {
        // Rows keep their thumbnail; spacing follows the Figma row (10pt inset, 10pt gap).
        let thumbSize: CGFloat = 40
        let pad: CGFloat = 10
        let textX = pad + thumbSize + pad
        let textW = max(0, bounds.width - textX - pad)

        thumbnailLayer.frame = NSRect(x: pad, y: floor((bounds.height - thumbSize) / 2),
                                      width: thumbSize, height: thumbSize)
        // Name (15) over mono meta (13), 2pt apart, centred as a block.
        let blockTop = floor((bounds.height - 30) / 2)
        nameLabel.frame = NSRect(x: textX, y: bounds.height - blockTop - 15, width: textW, height: 15)
        metaLabel.frame = NSRect(x: textX, y: blockTop, width: textW, height: 13)
    }

    override func layout() {
        super.layout()
        relayout()
    }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let hoverArea { removeTrackingArea(hoverArea) }
        let area = NSTrackingArea(rect: .zero,
                                  options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect],
                                  owner: self, userInfo: nil)
        addTrackingArea(area)
        hoverArea = area
    }

    override func mouseEntered(with event: NSEvent) { hovering = true }
    override func mouseExited(with event: NSEvent) { hovering = false }

    override func mouseDown(with event: NSEvent) {
        onSelect?()
    }

    override func acceptsFirstMouse(for event: NSEvent?) -> Bool {
        return true
    }
}

final class FlippedDocView: NSView {
    override var isFlipped: Bool { true }
}

final class PassthroughView: NSView {
    override func hitTest(_ point: NSPoint) -> NSView? {
        return nil
    }
}

final class FirstMouseButton: NSButton {
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

// MARK: - Shizuka Peek components

/// Peek-local tokens from the `Glance · Shizuka` Figma (`16 · Peek / Image`,
/// `17 · Peek / States`). Colours resolve through PanelStyle so Sumi and
/// Washi stay in step.
enum Peek {
    /// `line/hair` — dividers inside the panel.
    static let lineHair = PanelStyle.themed(PanelStyle.Sumi.line, PanelStyle.Washi.line)
    /// `line/strong` — the panel edge and quiet-button borders.
    static let lineStrong = PanelStyle.themed(PanelStyle.Sumi.lineStrong, PanelStyle.Washi.lineStrong)
    /// `ink/3` — the selected row and the Inspect button.
    static let raised = PanelStyle.themed(PanelStyle.Sumi.ink3, PanelStyle.Washi.ink3)
    /// `ink/4` — loading-bar track.
    static let track = PanelStyle.themed(PanelStyle.Sumi.ink4, PanelStyle.Washi.ink4)
    static let text4 = PanelStyle.themed(PanelStyle.Sumi.text4, PanelStyle.Washi.text4)

    /// Footer under the media: 8pt vertical padding around a 33pt identity block.
    static let footerHeight: CGFloat = 49
    static let iconButtonSide: CGFloat = 28

    static func label(_ text: String, font: NSFont, color: NSColor) -> NSTextField {
        let label = NSTextField(labelWithString: text)
        label.font = font
        label.textColor = color
        label.maximumNumberOfLines = 1
        label.lineBreakMode = .byTruncatingTail
        return label
    }

    /// 1px `line/hair` rule along one edge of `view`.
    @discardableResult
    static func addRule(to view: NSView, edge: NSRectEdge) -> NSView {
        let rule = PanelStyle.addHairline(to: view, edge: edge)
        rule.layer?.backgroundColor = PanelStyle.resolvedCG(lineHair)
        return rule
    }
}

/// Label that never takes clicks, so a button or tile underneath receives them.
final class PassthroughLabel: NSTextField {
    override func hitTest(_ point: NSPoint) -> NSView? { nil }
}

/// Figma `IconButton`: 28×28, 6pt corners, 16pt glyph in text/2, quiet fill on hover.
final class PeekIconButton: NSButton {
    /// Mirrors `acceptsFirstMouse` so each control keeps its original click behaviour.
    var acceptsFirstClick = true
    private var hovering = false {
        didSet { updateFill() }
    }
    private var hoverArea: NSTrackingArea?

    init(symbol: String, tooltip: String?, target: AnyObject?, action: Selector?) {
        super.init(frame: NSRect(x: 0, y: 0, width: Peek.iconButtonSide, height: Peek.iconButtonSide))
        bezelStyle = .regularSquare
        isBordered = false
        title = ""
        imagePosition = .imageOnly
        imageScaling = .scaleNone
        contentTintColor = PanelStyle.textSecondary
        wantsLayer = true
        layer?.cornerRadius = PanelStyle.Radius.control
        setSymbol(symbol, description: tooltip)
        toolTip = tooltip
        if let tooltip { setAccessibilityLabel(tooltip) }
        self.target = target
        self.action = action
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    func setSymbol(_ name: String, description: String?) {
        let config = NSImage.SymbolConfiguration(pointSize: 13, weight: .regular)
        image = NSImage(systemSymbolName: name, accessibilityDescription: description)?
            .withSymbolConfiguration(config)
    }

    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { acceptsFirstClick }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let hoverArea { removeTrackingArea(hoverArea) }
        let area = NSTrackingArea(rect: .zero,
                                  options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect],
                                  owner: self, userInfo: nil)
        addTrackingArea(area)
        hoverArea = area
    }

    override func mouseEntered(with event: NSEvent) { hovering = true }
    override func mouseExited(with event: NSEvent) { hovering = false }

    override var isHidden: Bool {
        didSet { if isHidden { hovering = false } }
    }

    private func updateFill() {
        layer?.backgroundColor = PanelStyle.resolvedCG(hovering ? PanelStyle.controlFill : .clear)
    }
}

/// Filled text button whose label is centred by explicit frame, not by the
/// NSButton cell baseline. Used for the footer `Inspect` action and the grid
/// overflow tile.
final class PeekCenteredButton: NSButton {
    var fill: NSColor = Peek.raised { didSet { updateFill() } }
    var hoverFill: NSColor = PanelStyle.hoverTinted(Peek.raised) { didSet { updateFill() } }
    var horizontalPadding: CGFloat = 10
    private let label = PassthroughLabel(labelWithString: "")
    private var hovering = false {
        didSet { updateFill() }
    }
    private var hoverArea: NSTrackingArea?

    init(title: String, font: NSFont, color: NSColor, target: AnyObject?, action: Selector?) {
        super.init(frame: .zero)
        bezelStyle = .regularSquare
        isBordered = false
        self.title = ""
        imagePosition = .noImage
        wantsLayer = true
        layer?.cornerRadius = PanelStyle.Radius.control
        layer?.masksToBounds = true
        label.stringValue = title
        label.font = font
        label.textColor = color
        label.alignment = .center
        label.maximumNumberOfLines = 1
        label.lineBreakMode = .byTruncatingTail
        addSubview(label)
        setAccessibilityLabel(title)
        self.target = target
        self.action = action
        updateFill()
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    /// Width for the title plus horizontal padding on both sides.
    var fittingWidth: CGFloat {
        ceil(label.attributedStringValue.size().width) + 4 + horizontalPadding * 2
    }

    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }

    override func layout() {
        super.layout()
        // Line box from the font metrics, centred in the button.
        let font = label.font ?? PanelStyle.inspectFont(ofSize: 12)
        let lineHeight = ceil(font.ascender - font.descender + font.leading)
        label.frame = NSRect(x: 0, y: floor((bounds.height - lineHeight) / 2),
                             width: bounds.width, height: lineHeight)
    }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        if let hoverArea { removeTrackingArea(hoverArea) }
        let area = NSTrackingArea(rect: .zero,
                                  options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect],
                                  owner: self, userInfo: nil)
        addTrackingArea(area)
        hoverArea = area
    }

    override func mouseEntered(with event: NSEvent) { hovering = true }
    override func mouseExited(with event: NSEvent) { hovering = false }

    private func updateFill() {
        layer?.backgroundColor = PanelStyle.resolvedCG(hovering ? hoverFill : fill)
    }
}

/// `17 · Peek / States` loading: a 120×2 indeterminate bar on ink/4, then an
/// Inter caption in text/2 and the source in mono text/3.
final class PeekLoadingView: NSView {
    private let trackView = NSView()
    private let segment = CALayer()
    private let captionLabel = Peek.label("", font: PanelStyle.inspectFont(ofSize: 13),
                                          color: PanelStyle.textSecondary)
    private let detailLabel = Peek.label("", font: PanelStyle.monoFont(ofSize: 11),
                                         color: PanelStyle.textTertiary)
    private(set) var isLoading = false

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        wantsLayer = true
        trackView.wantsLayer = true
        trackView.layer?.backgroundColor = PanelStyle.resolvedCG(Peek.track)
        trackView.layer?.cornerRadius = 1
        trackView.layer?.masksToBounds = true
        segment.backgroundColor = PanelStyle.resolvedCG(PanelStyle.textSecondary)
        segment.frame = NSRect(x: 30, y: 0, width: 44, height: 2)
        trackView.layer?.addSublayer(segment)
        addSubview(trackView)
        for label in [captionLabel, detailLabel] {
            label.alignment = .center
            addSubview(label)
        }
        detailLabel.lineBreakMode = .byTruncatingMiddle
        setAccessibilityElement(true)
        setAccessibilityRole(.progressIndicator)
        isHidden = true
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    override func hitTest(_ point: NSPoint) -> NSView? { nil }

    func configure(caption: String, detail: String?) {
        captionLabel.stringValue = caption
        detailLabel.stringValue = detail ?? ""
        detailLabel.isHidden = detail?.isEmpty ?? true
        setAccessibilityLabel(caption)
        needsLayout = true
    }

    func setLoading(_ loading: Bool) {
        guard loading != isLoading else { return }
        isLoading = loading
        isHidden = !loading
        segment.removeAllAnimations()
        guard loading, !NSWorkspace.shared.accessibilityDisplayShouldReduceMotion else { return }
        let slide = CABasicAnimation(keyPath: "position.x")
        slide.fromValue = -22
        slide.toValue = 142
        slide.duration = 1.4
        slide.repeatCount = .infinity
        slide.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
        segment.add(slide, forKey: "slide")
    }

    override func layout() {
        super.layout()
        // Column: bar 2 · 24 · caption 16 · 8 · detail 14 (Figma gap 8 + 8pt spacer).
        let showsDetail = !detailLabel.isHidden
        let blockH: CGFloat = 2 + 24 + 16 + (showsDetail ? 8 + 14 : 0)
        let top = floor((bounds.height - blockH) / 2)
        let textW = max(0, bounds.width - 64)
        trackView.frame = NSRect(x: floor((bounds.width - 120) / 2), y: bounds.height - top - 2,
                                 width: 120, height: 2)
        let captionY = bounds.height - top - 2 - 24 - 16
        captionLabel.frame = NSRect(x: 32, y: captionY, width: textW, height: 16)
        detailLabel.frame = NSRect(x: 32, y: captionY - 8 - 14, width: textW, height: 14)
    }
}

/// `17 · Peek / States` failure message: a mark (vermilion dot or search
/// glyph), an Inter 13 title in text/1 and an optional 12/19 body in text/3.
final class PeekMessageView: NSView {
    enum Mark { case dot, search }

    private let dot = NSView()
    private let glyph = NSImageView()
    private let titleLabel = Peek.label("", font: PanelStyle.inspectFont(ofSize: 13),
                                        color: PanelStyle.textPrimary)
    private let bodyLabel = NSTextField(wrappingLabelWithString: "")
    private var mark: Mark = .dot

    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        dot.wantsLayer = true
        dot.layer?.cornerRadius = 3
        dot.layer?.backgroundColor = PanelStyle.resolvedCG(PanelStyle.failure)
        addSubview(dot)
        glyph.image = NSImage(systemSymbolName: "magnifyingglass", accessibilityDescription: nil)?
            .withSymbolConfiguration(NSImage.SymbolConfiguration(pointSize: 16, weight: .regular))
        glyph.contentTintColor = PanelStyle.textSecondary
        glyph.imageScaling = .scaleNone
        addSubview(glyph)
        titleLabel.alignment = .center
        titleLabel.lineBreakMode = .byTruncatingMiddle
        addSubview(titleLabel)
        bodyLabel.font = PanelStyle.inspectFont(ofSize: 12)
        bodyLabel.textColor = PanelStyle.textTertiary
        bodyLabel.alignment = .center
        bodyLabel.maximumNumberOfLines = 4
        bodyLabel.lineBreakMode = .byTruncatingTail
        bodyLabel.isSelectable = false
        addSubview(bodyLabel)
        setAccessibilityElement(true)
        setAccessibilityRole(.staticText)
        isHidden = true
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    override func hitTest(_ point: NSPoint) -> NSView? { nil }

    func configure(mark: Mark, title: String, body: String?) {
        self.mark = mark
        dot.isHidden = mark != .dot
        glyph.isHidden = mark != .search
        titleLabel.stringValue = title
        let paragraph = NSMutableParagraphStyle()
        paragraph.alignment = .center
        paragraph.minimumLineHeight = 19
        paragraph.maximumLineHeight = 19
        paragraph.lineBreakMode = .byWordWrapping
        bodyLabel.attributedStringValue = NSAttributedString(string: body ?? "", attributes: [
            .font: PanelStyle.inspectFont(ofSize: 12),
            .foregroundColor: PanelStyle.textTertiary,
            .paragraphStyle: paragraph
        ])
        bodyLabel.isHidden = body?.isEmpty ?? true
        setAccessibilityLabel([title, body].compactMap { $0 }.joined(separator: ". "))
        needsLayout = true
    }

    override func layout() {
        super.layout()
        let markH: CGFloat = mark == .dot ? 6 : 20
        let textW = min(352, max(0, bounds.width - 62))
        var bodyH: CGFloat = 0
        if !bodyLabel.isHidden {
            let rect = bodyLabel.attributedStringValue.boundingRect(
                with: NSSize(width: textW, height: 19 * 4),
                options: [.usesLineFragmentOrigin, .usesFontLeading])
            bodyH = min(19 * 4, ceil(rect.height / 19) * 19)
        }
        // mark · 8 · 6pt spacer · 8 · title 16 · 8 · body (Figma column).
        let blockH = markH + 22 + 16 + (bodyH > 0 ? 8 + bodyH : 0)
        var y = bounds.height - floor((bounds.height - blockH) / 2)
        y -= markH
        dot.frame = NSRect(x: floor(bounds.midX - 3), y: y, width: 6, height: 6)
        glyph.frame = NSRect(x: floor(bounds.midX - 10), y: y, width: 20, height: 20)
        y -= 22 + 16
        titleLabel.frame = NSRect(x: floor((bounds.width - textW) / 2), y: y, width: textW, height: 16)
        y -= 8 + bodyH
        bodyLabel.frame = NSRect(x: floor((bounds.width - textW) / 2), y: y, width: textW, height: bodyH)
    }
}

// MARK: - Tile view

final class MediaTileView: NSView {
    enum Style { case singleCard, masonry }

    /// Caption band under a grid tile's image: 8 gap, name row 15, 2, path row 13.
    static let masonryCaptionHeight: CGFloat = 38

    var info: MediaInfo
    let style: Style

    private var mediaContainer: NSView!
    private let imageLayer = CALayer()
    private lazy var animationPlayer = ImageAnimationPlayer(view: self, layer: imageLayer)
    private let loadingView = PeekLoadingView(frame: .zero)
    private let messageView = PeekMessageView(frame: .zero)
    private var downloadBtn: PeekIconButton?
    private let downloadLoadingIndicator = NSProgressIndicator()
    private var downloadState: DownloadState = .idle
    private var downloadedFileURL: URL?

    enum DownloadState { case idle, downloading, downloaded, failed }

    /// singleCard: identity footer below the media (`16 · Peek / Image`).
    private var footerView: NSView?
    private var footerRule: NSView?
    private var closeBtn: PeekIconButton?
    private var inspectBtn: PeekCenteredButton?
    private var revealBtn: PeekIconButton?
    private var filenameLabel: NSTextField?
    private var dimsLabel: NSTextField?
    private var sizeLabel: NSTextField?
    /// masonry: mono path row under the caption.
    private var pathLabel: NSTextField?
    private var hintText: String?
    private var pathText = ""
    private var showsMediaCanvas = false
    private var hovering = false {
        didSet { updateHover() }
    }
    private var hoverArea: NSTrackingArea?

    private var playerView: AVPlayerView?
    private var webMPlayerView: WebMVideoView?
    private var player: AVPlayer?
    private var endObserver: NSObjectProtocol?

    var onClose: (() -> Void)?
    var onAction: (() -> Void)?
    var onDownload: (() -> Void)?
    /// Called when the user clicks anywhere on the tile body (used to open
    /// markdown/webpage tiles in the viewer window).
    var onTileTap: (() -> Void)? {
        didSet { refreshFooterControls() }
    }
    /// Called after the tile hands its content off to an external app
    /// (e.g. revealing a folder in Finder) so the panel can dismiss itself.
    var onOpenExternally: (() -> Void)?
    /// The single-image Peek has no title bar, so its footer carries close.
    var showsCloseButton = false {
        didSet { refreshFooterControls() }
    }
    /// Reveal-in-Finder for local media on the standalone Peek card (the
    /// split view already offers it in its toolbar).
    var showsRevealButton = false {
        didSet { refreshFooterControls() }
    }

    private var openableIconView: NSImageView?
    /// Type-specific SF Symbol shown behind the spinner while the tile is
    /// still loading. Hidden once `setLoaded` runs.
    private var placeholderIconView: NSImageView?
    /// "Reveal in Finder" control shown on local markdown / text / folder
    /// tiles — gives the user a one-click jump to the file's folder without
    /// triggering the tile's openable-viewer click.
    private var locateBtn: NSButton?

    init(info: MediaInfo, style: Style, frame: NSRect) {
        self.info = info
        self.style = style
        super.init(frame: frame)
        wantsLayer = true

        mediaContainer = PassthroughView()
        mediaContainer.wantsLayer = true
        mediaContainer.layer?.masksToBounds = true
        addSubview(mediaContainer)

        switch style {
        case .singleCard:
            layer?.backgroundColor = PanelStyle.resolvedCG(PanelStyle.surface)
            imageLayer.contentsGravity = .resizeAspect
            imageLayer.masksToBounds = true
            mediaContainer.layer?.addSublayer(imageLayer)

            let footer = NSView()
            footer.wantsLayer = true
            footer.layer?.backgroundColor = PanelStyle.resolvedCG(PanelStyle.surface)
            addSubview(footer)
            footerView = footer
            let rule = NSView()
            rule.wantsLayer = true
            rule.layer?.backgroundColor = PanelStyle.resolvedCG(Peek.lineHair)
            footer.addSubview(rule)
            footerRule = rule

            let nameLbl = Peek.label(info.filename, font: PanelStyle.inspectFont(ofSize: 13, weight: .medium),
                                     color: PanelStyle.textPrimary)
            nameLbl.lineBreakMode = .byTruncatingMiddle
            // Before the media resolves the footer already names what is
            // being previewed — the file, or the token a search is looking for.
            if let token = info.searchToken, !token.isEmpty {
                nameLbl.stringValue = token
            }
            footer.addSubview(nameLbl)
            filenameLabel = nameLbl

            let dimsLbl = Peek.label("", font: PanelStyle.monoFont(ofSize: 11), color: PanelStyle.textTertiary)
            dimsLbl.isHidden = true
            footer.addSubview(dimsLbl)
            dimsLabel = dimsLbl

            let sizeLbl = NSTextField(labelWithString: "")
            sizeLbl.isHidden = true
            footer.addSubview(sizeLbl)
            sizeLabel = sizeLbl

        case .masonry:
            // `14 · Quick Preview` grid item: a 6pt-rounded image with the
            // name and mono metadata set underneath, no card chrome.
            layer?.backgroundColor = NSColor.clear.cgColor
            mediaContainer.layer?.cornerRadius = PanelStyle.Radius.control
            mediaContainer.layer?.borderColor = PanelStyle.resolvedCG(PanelStyle.textPrimary)
            mediaContainer.layer?.borderWidth = 0

            imageLayer.contentsGravity = .resizeAspectFill
            imageLayer.masksToBounds = true
            mediaContainer.layer?.addSublayer(imageLayer)

            let nameLbl = Peek.label(info.filename, font: PanelStyle.inspectFont(ofSize: 12),
                                     color: PanelStyle.textSecondary)
            nameLbl.lineBreakMode = .byTruncatingMiddle
            nameLbl.isHidden = true
            addSubview(nameLbl)
            filenameLabel = nameLbl

            let dimsLbl = Peek.label("", font: PanelStyle.monoFont(ofSize: 10), color: PanelStyle.textTertiary)
            dimsLbl.alignment = .right
            dimsLbl.isHidden = true
            addSubview(dimsLbl)
            dimsLabel = dimsLbl

            let sizeLbl = NSTextField(labelWithString: "")
            sizeLbl.isHidden = true
            addSubview(sizeLbl)
            sizeLabel = sizeLbl

            let pathLbl = Peek.label("", font: PanelStyle.monoFont(ofSize: 10), color: Peek.text4)
            pathLbl.lineBreakMode = .byTruncatingMiddle
            pathLbl.isHidden = true
            addSubview(pathLbl)
            pathLabel = pathLbl
        }
        setMediaCanvas(false)

        messageView.isHidden = true
        addSubview(messageView)
        loadingView.configure(caption: Self.loadingCaption(for: info), detail: Self.loadingDetail(for: info))
        loadingView.setLoading(true)
        addSubview(loadingView)

        // Action button + companion spinner. Remote items start in .idle
        // (click → download). Local items start in .downloaded with the
        // existing path (click → open).
        let btn = PeekIconButton(symbol: "arrow.down.circle", tooltip: nil,
                                 target: self, action: #selector(downloadTapped))
        btn.acceptsFirstClick = false
        controlHost.addSubview(btn)
        downloadBtn = btn

        downloadLoadingIndicator.style = .spinning
        downloadLoadingIndicator.controlSize = .small
        downloadLoadingIndicator.isDisplayedWhenStopped = false
        downloadLoadingIndicator.appearance = PanelStyle.windowAppearance
        downloadLoadingIndicator.setAccessibilityLabel("Loading…".localized)
        downloadLoadingIndicator.isHidden = true
        controlHost.addSubview(downloadLoadingIndicator)

        if info.hasIconContent {
            // Tile body is the action target — no download/open button.
            // Covers markdown/text/webpage (open in viewer) and .other
            // (reveal in Finder).
            downloadBtn?.isHidden = true
            setDownloadSpinner(false)
        } else if info.kind == .image || info.kind == .video {
            downloadBtn?.isHidden = true
            setDownloadSpinner(false)
        } else if info.isLocal {
            setDownloadState(.downloaded, fileURL: info.url)
        } else {
            setDownloadState(.idle)
        }

        installLocateButtonIfNeeded(for: info)
        refreshFooterControls()

        relayoutChildren()
    }

    /// Parent for the tile's controls: the footer on the Peek card, the tile
    /// itself (over the image) in the grid.
    private var controlHost: NSView { footerView ?? self }

    private static func loadingCaption(for info: MediaInfo) -> String {
        info.searchToken?.isEmpty == false ? "Searching…".localized : "Preparing preview".localized
    }

    private static func loadingDetail(for info: MediaInfo) -> String? {
        if let token = info.searchToken, !token.isEmpty { return token }
        if info.isLocal { return (info.url.path as NSString).abbreviatingWithTildeInPath }
        let host = info.url.host ?? ""
        return host.isEmpty ? info.url.absoluteString : host + info.url.path
    }

    /// For local markdown / text files (the tile-clicks-into-viewer kinds),
    /// add a folder control. Clicking it jumps to Finder with the file
    /// pre-selected, instead of opening the in-app viewer.
    private func installLocateButtonIfNeeded(for info: MediaInfo) {
        guard info.isLocal,
              info.kind == .markdown || info.kind == .text || info.kind == .folder else { return }

        let btn = PeekIconButton(symbol: "folder", tooltip: "Reveal in Finder".localized,
                                 target: self, action: #selector(locateTapped))
        btn.acceptsFirstClick = false
        controlHost.addSubview(btn)
        locateBtn = btn
    }

    @objc private func locateTapped() {
        let url = info.url
        onOpenExternally?()
        NSWorkspace.shared.revealFromPeek(url)
    }

    /// Footer actions from `16 · Peek / Image`: reveal for local media,
    /// Inspect where a click on the tile opens Inspect, and close.
    private func refreshFooterControls() {
        guard let footer = footerView else { return }
        let tapOpensInspect: Bool
        switch info.kind {
        case .image, .webPage, .markdown, .text, .pdf: tapOpensInspect = onTileTap != nil
        default: tapOpensInspect = false
        }
        if tapOpensInspect, inspectBtn == nil {
            let btn = PeekCenteredButton(title: "Inspect".localized,
                                         font: PanelStyle.inspectFont(ofSize: 12, weight: .medium),
                                         color: PanelStyle.textPrimary,
                                         target: self, action: #selector(inspectTapped))
            btn.toolTip = "Open in Inspect".localized
            footer.addSubview(btn)
            inspectBtn = btn
        }
        inspectBtn?.isHidden = !tapOpensInspect

        let revealsMedia = showsRevealButton && info.isLocal && (info.kind == .image || info.kind == .video)
        if revealsMedia, revealBtn == nil {
            let btn = PeekIconButton(symbol: "folder", tooltip: "Reveal in Finder".localized,
                                     target: self, action: #selector(locateTapped))
            footer.addSubview(btn)
            revealBtn = btn
        }
        revealBtn?.isHidden = !revealsMedia

        if showsCloseButton, closeBtn == nil {
            let btn = PeekIconButton(symbol: "xmark", tooltip: "Close".localized,
                                     target: self, action: #selector(closeTapped))
            footer.addSubview(btn)
            closeBtn = btn
        }
        closeBtn?.isHidden = !showsCloseButton
        relayoutChildren()
    }

    @objc private func inspectTapped() {
        onTileTap?()
    }

    @objc private func closeTapped() {
        onClose?()
    }

    /// Install a kind-specific colored icon behind the spinner so each tile
    /// is recognisable before its content loads. For image / video tiles the
    /// thumbnail or video frame replaces the icon on success; for openable
    /// kinds (markdown / text / webpage) the icon stays as the tile's content.
    private func installPlaceholderIcon(for info: MediaInfo) {
        let canvas = CGSize(width: 220, height: 220)
        let icon = NSImageView()
        icon.image = FileTypeIcon.makeImage(for: info, size: canvas)
        icon.imageScaling = .scaleProportionallyUpOrDown
        // Dim slightly while loading — the real content takes over on success.
        icon.alphaValue = info.opensInViewer ? 1.0 : 0.85
        mediaContainer.addSubview(icon)
        placeholderIconView = icon
    }

    @objc private func downloadTapped() {
        switch downloadState {
        case .idle, .failed:
            onDownload?()
        case .downloading:
            break  // already in flight
        case .downloaded:
            // Now that the file is on disk (either it was local, or the
            // remote download finished), this button reveals it in Finder
            // rather than opening it. Tile body click is the "open" path.
            if let url = downloadedFileURL {
                onOpenExternally?()
                NSWorkspace.shared.revealFromPeek(url)
            }
        }
    }

    func setDownloadState(_ state: DownloadState, fileURL: URL? = nil) {
        downloadState = state
        downloadedFileURL = fileURL
        switch state {
        case .idle:
            downloadBtn?.setSymbol("arrow.down.circle", description: "Download".localized)
            downloadBtn?.contentTintColor = PanelStyle.textSecondary
            downloadBtn?.toolTip = "Download".localized
            downloadBtn?.setAccessibilityLabel("Download".localized)
            downloadBtn?.isHidden = false
            setDownloadSpinner(false)
        case .downloading:
            downloadBtn?.isHidden = true
            setDownloadSpinner(true)
        case .downloaded:
            // Folder control — clicking reveals the file in Finder.
            downloadBtn?.setSymbol("folder", description: "Reveal in Finder".localized)
            downloadBtn?.contentTintColor = PanelStyle.textSecondary
            downloadBtn?.toolTip = "Reveal in Finder".localized
            downloadBtn?.setAccessibilityLabel("Reveal in Finder".localized)
            downloadBtn?.isHidden = false
            setDownloadSpinner(false)
        case .failed:
            downloadBtn?.setSymbol("exclamationmark.circle", description: "Download failed".localized)
            downloadBtn?.contentTintColor = PanelStyle.failure
            downloadBtn?.toolTip = "Download failed".localized
            downloadBtn?.setAccessibilityLabel("Download failed".localized)
            downloadBtn?.isHidden = false
            setDownloadSpinner(false)
        }
        relayoutChildren()
    }

    private func setDownloadSpinner(_ spinning: Bool) {
        downloadLoadingIndicator.isHidden = !spinning
        if spinning {
            downloadLoadingIndicator.startAnimation(nil)
        } else {
            downloadLoadingIndicator.stopAnimation(nil)
        }
    }

    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }

    /// Media on ink/0 once something is showing; panel ink (with a hairline
    /// over the footer) for loading, failure and icon states.
    private func setMediaCanvas(_ showsMedia: Bool) {
        showsMediaCanvas = showsMedia
        let empty = style == .singleCard ? PanelStyle.surface : PanelStyle.overlay
        mediaContainer.layer?.backgroundColor = PanelStyle.resolvedCG(showsMedia ? PanelStyle.canvas : empty)
        footerRule?.isHidden = showsMedia
    }

    func relayoutChildren() {
        let mediaFrame: NSRect
        switch style {
        case .singleCard:
            mediaFrame = NSRect(x: 0, y: Peek.footerHeight,
                                width: bounds.width, height: max(0, bounds.height - Peek.footerHeight))
        case .masonry:
            let caption = Self.masonryCaptionHeight
            mediaFrame = NSRect(x: 0, y: caption, width: bounds.width, height: max(0, bounds.height - caption))
        }
        mediaContainer.frame = mediaFrame
        let media = mediaContainer.bounds
        CATransaction.begin()
        CATransaction.setDisableActions(true)
        imageLayer.frame = media
        CATransaction.commit()
        playerView?.frame = media
        webMPlayerView?.frame = media
        loadingView.frame = mediaFrame
        messageView.frame = mediaFrame

        if let placeholder = placeholderIconView {
            let side = min(media.width, media.height) * 0.42
            placeholder.frame = NSRect(x: (media.width - side) / 2, y: (media.height - side) / 2,
                                       width: side, height: side)
        }
        if let openable = openableIconView {
            let side = min(media.width, media.height) * 0.68
            openable.frame = NSRect(x: (media.width - side) / 2, y: (media.height - side) / 2,
                                    width: side, height: side)
        }

        switch style {
        case .singleCard:
            layoutFooter()
        case .masonry:
            layoutCaption(mediaFrame: mediaFrame)
        }
    }

    /// Footer (Figma node `footer`): 16pt leading, 8pt trailing, 10pt gaps,
    /// name 13/16 over mono meta 11/14, 28pt icon buttons, 27pt Inspect.
    private func layoutFooter() {
        guard let footer = footerView else { return }
        let w = bounds.width
        let h = Peek.footerHeight
        footer.frame = NSRect(x: 0, y: 0, width: w, height: h)
        footerRule?.frame = NSRect(x: 0, y: h - 1, width: w, height: 1)

        let side = Peek.iconButtonSide
        let iconY = (h - side) / 2
        var right = w - PanelStyle.Space.s
        func place(_ view: NSView?, width: CGFloat, height: CGFloat) {
            guard let view, !view.isHidden else { return }
            right -= width
            view.frame = NSRect(x: right, y: floor((h - height) / 2), width: width, height: height)
            right -= 10
        }
        place(closeBtn, width: side, height: side)
        if let inspectBtn, !inspectBtn.isHidden {
            place(inspectBtn, width: inspectBtn.fittingWidth, height: 27)
        }
        place(revealBtn, width: side, height: side)
        place(locateBtn, width: side, height: side)
        if let downloadBtn, !downloadBtn.isHidden {
            place(downloadBtn, width: side, height: side)
        } else if !downloadLoadingIndicator.isHidden {
            right -= side
            downloadLoadingIndicator.frame = NSRect(x: right + 6, y: iconY + 6, width: 16, height: 16)
            right -= 10
        }

        let textX = PanelStyle.Space.l
        let textW = max(0, right + 10 - 10 - textX)
        let metaShown = dimsLabel?.isHidden == false && dimsLabel?.stringValue.isEmpty == false
        if metaShown {
            filenameLabel?.frame = NSRect(x: textX, y: h - 8 - 16, width: textW, height: 16)
            dimsLabel?.frame = NSRect(x: textX, y: h - 8 - 16 - 3 - 14, width: textW, height: 14)
        } else {
            filenameLabel?.frame = NSRect(x: textX, y: floor((h - 16) / 2), width: textW, height: 16)
            dimsLabel?.frame = .zero
        }
        sizeLabel?.frame = .zero
    }

    /// Caption under a grid image: name (Inter 12) left, mono meta right on
    /// one row; the mono path row below. Controls float over the image corner.
    private func layoutCaption(mediaFrame: NSRect) {
        let w = bounds.width
        let rowY: CGFloat = Self.masonryCaptionHeight - 8 - 15
        let metaText = dimsLabel?.stringValue ?? ""
        let metaW = metaText.isEmpty ? 0 : min(ceil(dimsLabel?.attributedStringValue.size().width ?? 0) + 4,
                                              floor(w * 0.55))
        dimsLabel?.frame = NSRect(x: w - metaW, y: rowY + 2, width: metaW, height: 13)
        filenameLabel?.frame = NSRect(x: 0, y: rowY, width: max(0, w - metaW - (metaW > 0 ? 10 : 0)), height: 15)
        pathLabel?.frame = NSRect(x: 0, y: 0, width: w, height: 13)
        sizeLabel?.frame = .zero

        let side = Peek.iconButtonSide
        let x = mediaFrame.maxX - side - 6
        let y = mediaFrame.minY + 6
        let buttons: [NSButton?] = [downloadBtn, locateBtn]
        for button in buttons {
            button?.frame = NSRect(x: x, y: y, width: side, height: side)
        }
        downloadLoadingIndicator.frame = NSRect(x: x + 6, y: y + 6, width: 16, height: 16)
    }

    private func updateHover() {
        guard style == .masonry else { return }
        mediaContainer.layer?.borderWidth = hovering ? 1 : 0
        if dimsLabel?.textColor != PanelStyle.failure {
            filenameLabel?.textColor = hovering ? PanelStyle.textPrimary : PanelStyle.textSecondary
        }
    }

    override func updateTrackingAreas() {
        super.updateTrackingAreas()
        guard style == .masonry else { return }
        if let hoverArea { removeTrackingArea(hoverArea) }
        let area = NSTrackingArea(rect: .zero,
                                  options: [.mouseEnteredAndExited, .activeAlways, .inVisibleRect],
                                  owner: self, userInfo: nil)
        addTrackingArea(area)
        hoverArea = area
    }

    override func mouseEntered(with event: NSEvent) { hovering = true }
    override func mouseExited(with event: NSEvent) { hovering = false }

    override func viewDidMoveToWindow() {
        super.viewDidMoveToWindow()
        animationPlayer.refreshVisibility()
    }
    override func viewDidHide() {
        super.viewDidHide()
        animationPlayer.refreshVisibility()
    }
    override func viewDidUnhide() {
        super.viewDidUnhide()
        animationPlayer.refreshVisibility()
    }

    func setLoaded(_ media: LoadedMedia) {
        loadingView.setLoading(false)
        messageView.isHidden = true
        filenameLabel?.isHidden = false
        dimsLabel?.isHidden = false
        pathLabel?.isHidden = false

        switch media {
        case .image(let img, let info):
            animationPlayer.setImage(img)
            placeholderIconView?.removeFromSuperview()
            placeholderIconView = nil
            setMediaCanvas(true)
            updateText(with: info)
        case .video(let url, _, let info):
            attachPlayer(url: url)
            placeholderIconView?.removeFromSuperview()
            placeholderIconView = nil
            setMediaCanvas(true)
            updateText(with: info)
        case .openable(let info):
            // Markdown / text / webpage tile — promote the loading placeholder
            // icon to the final content glyph (larger, fully opaque).
            showOpenablePlaceholder(for: info)
            setMediaCanvas(false)
            updateText(with: info)
        }
        relayoutChildren()
    }

    func setFailed(message: String? = nil) {
        loadingView.setLoading(false)
        placeholderIconView?.isHidden = true
        animationPlayer.setImage(nil)
        setMediaCanvas(false)
        placeholderIconView?.alphaValue = 0.35

        if let token = info.searchToken, !token.isEmpty {
            // Spotlight search failure — show the token we were looking for.
            let detail = message ?? "No matching file found".localized
            filenameLabel?.stringValue = token
            filenameLabel?.isHidden = false
            if style == .masonry {
                messageView.configure(mark: .search, title: "File not found".localized, body: nil)
                dimsLabel?.stringValue = detail
                dimsLabel?.isHidden = false
                dimsLabel?.textColor = PanelStyle.failure
                pathLabel?.stringValue = info.url.path
                pathLabel?.isHidden = false
            } else {
                messageView.configure(mark: .search, title: "File not found".localized, body: detail)
                dimsLabel?.stringValue = ""
                dimsLabel?.isHidden = true
            }
        } else {
            // Normal media load failure.
            filenameLabel?.isHidden = false
            dimsLabel?.isHidden = false
            if style == .masonry {
                messageView.configure(mark: .dot, title: "Failed to load".localized, body: nil)
                dimsLabel?.stringValue = message ?? "Failed to load".localized
                dimsLabel?.textColor = PanelStyle.failure
                pathLabel?.stringValue = info.url.path
                pathLabel?.isHidden = false
            } else {
                messageView.configure(mark: .dot, title: "Failed to load".localized, body: message)
            }
        }
        dimsLabel?.toolTip = dimsLabel?.stringValue
        messageView.isHidden = false
        relayoutChildren()
    }

    func updateInfo(_ newInfo: MediaInfo) {
        self.info = newInfo
        updateText(with: newInfo)
        relayoutChildren()
    }

    func teardown() {
        animationPlayer.stop()
        loadingView.setLoading(false)
        setDownloadSpinner(false)
        player?.pause()
        webMPlayerView?.pauseVideo()
        webMPlayerView?.stopLoading()
        if let obs = endObserver {
            NotificationCenter.default.removeObserver(obs)
            endObserver = nil
        }
        player = nil
        playerView?.player = nil
        webMPlayerView = nil
    }

    private func showOpenablePlaceholder(for info: MediaInfo) {
        // Drop the loading-state placeholder before installing the final glyph
        // so they don't stack.
        placeholderIconView?.removeFromSuperview()
        placeholderIconView = nil

        let canvas = CGSize(width: 220, height: 220)
        let icon = openableIconView ?? NSImageView()
        icon.image = FileTypeIcon.makeImage(for: info, size: canvas)
        icon.imageScaling = .scaleProportionallyUpOrDown
        if icon.superview == nil {
            mediaContainer.addSubview(icon)
            openableIconView = icon
        }
        // Larger than the loading-state placeholder — this is the final
        // content for openable tiles, so let it dominate the card.
        let media = mediaContainer.bounds
        let side = min(media.width, media.height) * 0.68
        icon.frame = NSRect(x: (media.width - side) / 2,
                            y: (media.height - side) / 2,
                            width: side, height: side)
    }

    override func acceptsFirstMouse(for event: NSEvent?) -> Bool {
        return true
    }

    override func mouseDown(with event: NSEvent) {
        switch info.kind {
        case .image, .webPage, .markdown, .text, .pdf:
            onTileTap?()
        case .other, .folder:
            if info.isLocal {
                if info.url.pathExtension.lowercased() == "app" {
                    NSWorkspace.shared.open(info.url)
                } else {
                    NSWorkspace.shared.activateFileViewerSelecting([info.url])
                }
            } else {
                NSWorkspace.shared.open(info.url)
            }
            if info.kind == .folder {
                onOpenExternally?()
            }
        default:
            NSWorkspace.shared.open(info.url)
        }
    }

    override func scrollWheel(with event: NSEvent) {
        if info.isVideo {
            enclosingScrollView?.scrollWheel(with: event)
            return
        }
        super.scrollWheel(with: event)
    }

    private func attachPlayer(url: URL) {
        if url.pathExtension.lowercased() == "webm" {
            let webView = WebMVideoView(url: url)
            webView.frame = mediaContainer.bounds
            webView.onReady = { [weak webView] _, _ in webView?.playVideo() }
            mediaContainer.addSubview(webView)
            webMPlayerView = webView
            return
        }
        let pv = PassthroughPlayerView(frame: mediaContainer.bounds)
        pv.controlsStyle = .none
        pv.videoGravity = (style == .singleCard) ? .resizeAspect : .resizeAspectFill
        let p = AVPlayer(url: url)
        p.isMuted = true
        pv.player = p
        mediaContainer.addSubview(pv)
        playerView = pv
        player = p

        endObserver = NotificationCenter.default.addObserver(
            forName: .AVPlayerItemDidPlayToEndTime,
            object: p.currentItem,
            queue: .main
        ) { [weak p] _ in
            p?.seek(to: .zero); p?.play()
        }
        p.play()
    }

    private func updateText(with info: MediaInfo) {
        let byteString = info.fileSize.map { bytes -> String in
            let f = ByteCountFormatter()
            f.countStyle = .file
            return f.string(fromByteCount: bytes)
        }
        let hint = info.disambiguationHint.flatMap { $0.isDisplayableValue ? $0 : nil }
        var pieces: [String] = []
        let title: String
        var metaLine: String
        var usesHint = true
        let path: String

        switch info.kind {
        case .image, .video:
            title = info.filename
            if let dim = info.dimensions, dim.width > 0, dim.height > 0 {
                pieces.append("\(Int(dim.width)) × \(Int(dim.height))")
            }
            if let byteString { pieces.append(byteString) }
            if info.formatName.isDisplayableValue { pieces.append(info.formatName) }
            metaLine = pieces.joined(separator: " · ")
            path = info.url.isFileURL ? info.url.path : info.url.absoluteString
        case .markdown, .text, .pdf, .other:
            title = info.filename
            if info.formatName.isDisplayableValue { pieces.append(info.formatName) }
            if let byteString { pieces.append(byteString) }
            metaLine = pieces.joined(separator: " · ")
            path = info.url.path
        case .webPage:
            title = info.url.host ?? info.filename
            metaLine = info.url.absoluteString
            usesHint = false
            path = info.url.absoluteString
        case .folder:
            title = info.filename
            if let byteString { pieces.append(byteString) }
            metaLine = pieces.joined(separator: " · ")
            if pieces.isEmpty && hint == nil { metaLine = "Folder".localized }
            path = info.url.path
        }

        filenameLabel?.stringValue = title
        hintText = usesHint ? hint.map { String(format: "in %@".localized, $0) } : nil
        pathText = path
        switch style {
        case .singleCard:
            // One mono line in the footer: metadata, then where the file lives.
            dimsLabel?.stringValue = [metaLine, hintText ?? ""]
                .filter { !$0.isEmpty }
                .joined(separator: "  ·  ")
        case .masonry:
            dimsLabel?.stringValue = metaLine
            pathLabel?.stringValue = [hintText ?? "", path].filter { !$0.isEmpty }.joined(separator: "  ·  ")
            pathLabel?.isHidden = false
        }
        dimsLabel?.toolTip = dimsLabel?.stringValue
        sizeLabel?.stringValue = ""
    }
}

final class PassthroughPlayerView: AVPlayerView {
    private var frameObservation: NSKeyValueObservation?
    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        frameObservation = observe(\.isReadyForDisplay, options: [.new]) { [weak self] _, _ in
            DispatchQueue.main.async { [weak self] in self?.recordVisibleFrame() }
        }
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) has not been implemented") }
    override func viewDidMoveToWindow() { super.viewDidMoveToWindow(); recordVisibleFrame() }
    override func layout() { super.layout(); recordVisibleFrame() }
    private func recordVisibleFrame() {
        guard isReadyForDisplay, window?.isVisible == true, !isHiddenOrHasHiddenAncestor,
              bounds.width > 0, bounds.height > 0 else { return }
        BillingManager.shared.recordSuccessfulPreview("video")
    }
    override func hitTest(_ point: NSPoint) -> NSView? {
        return nil
    }
}
