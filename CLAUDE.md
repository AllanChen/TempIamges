# Glance — Project Rules

Engineering rules for this codebase. These are hard constraints — do not violate them.

## Product principles: task success, user trust, and credits

18. **Help users successfully complete their tasks.** Judge task quality by
    whether users can consistently rely on Glance to accomplish their intended
    work. A request being accepted, a model returning, or a progress bar reaching
    100% is not success by itself: the expected result must be valid and
    accessible to the user. Prioritize reliable outcomes and recovery paths in
    every feature, Widget, and service integration. Never silently fail or
    present an incomplete or unusable result as a completed task.
19. **Make failures understandable and recoverable.** When a task cannot be
    completed, explain what failed, the confirmed reason (or clearly state when
    it is unknown), and the concrete steps the user can take next. This also
    applies to invalid input, missing permissions, login requirements, or other
    user-side issues: describe the exact requirement and how to correct it
    without blaming the user. Preserve inputs where possible, offer an
    appropriate retry or alternative, and explain when retrying will not help.
    Show the task's actual credit/refund status. Do not leave users with only a
    generic error, raw error code, endless loading state, or an unresponsive UI.
20. **Failed tasks must not cost the user credits. This is non-negotiable.**
    Apply this rule regardless of whether the failure originates in Glance,
    an external provider, the network, or the user's input or configuration.
    Release any reserved credits; if credits were already deducted, refund the
    full amount automatically. Enforce this in authoritative server-side billing,
    not only in client messages. Settlement and refunds must be idempotent so
    retries, duplicate callbacks, or app restarts cannot cause duplicate charges
    or refunds. A timeout or interruption is not proof of success: reconcile
    uncertain outcomes and do not finalize a charge without confirmed success.
    Never claim a refund has completed until billing confirms it; unresolved
    refunds must remain recoverable and visible to the user.

## Global keyboard event tap (CGEventTap)

Glance installs an **active global `CGEventTap`** to detect the activation hotkey
(`clients/macos/Glance/Sources/KeyboardMonitor.swift`). An active head-insert session tap makes
the WindowServer **block delivery of every keystroke system-wide until the
callback returns**. Getting this wrong freezes the whole Mac and "intercepts" all
keyboard input. Rules:

1. **Service the tap on a dedicated thread** with its own run loop. NEVER add its
   run-loop source to the main run loop (`CFRunLoopGetCurrent()` from the main
   thread).
2. **Keep the callback trivial and non-blocking.** Update cheap state and return
   immediately. Post notifications / build UI with `DispatchQueue.main.async` —
   never run panel building or any synchronous/heavy work inside the callback.
3. **Handle `tapDisabledByTimeout` and `tapDisabledByUserInput`** by re-enabling
   the tap (`CGEvent.tapEnable(tap:enable:true)`).
4. **Pass events through with `Unmanaged.passUnretained(event)`**, not
   `passRetained` (the latter leaks a `CGEvent` on every keystroke).
5. **Guard shared state with a lock** — the callback runs on the tap thread while
   preference/wake handlers touch the same state on the main thread.

## Main-thread responsiveness

6. **Prefer event-driven over polling on hot paths.** E.g. keep panels docked via
   `NSWindow.didMoveNotification`, not a recurring `Timer`. Never do synchronous
   network/file I/O or `semaphore.wait()` on the main thread.

## Window placement

7. Panels open **centered on the cursor's screen and fully on-screen**. Use
   `ScreenManager` (`centerFrame` / `contentFrame` / `centeredFrame` /
   `clampedToVisible`), which shrink-to-fit and clamp to `visibleFrame`. Do not
   reintroduce mouse-anchored placement that can land a window off-screen.

## Design language

8. All panels share the frosted-dark-glass chrome via `PanelStyle.swift`
   (`makeBarBlur`, `makeFrostedBase`, `makeIconButton`, color/type tokens). Reuse
   these instead of rolling per-view colors/fonts.
   For any new scrolling surface, use `PanelStyle.styleScrollers(in:)` after
   enabling its scroll directions. The matching Figma components are in
   `Glance / Scrollbar System`; use `GlanceScrollIndicator` for scroll surfaces
   with manually managed offsets, and `styleWebScrollbars(in:)` for WebKit.

## Figma design compliance

For new Shizuka macOS features, start with **Shizuka · macOS 新功能设计规范** on the [Washi · Light page](https://www.figma.com/design/3oIkv5jBJpRUORxliJZdHl/?node-id=30-2346). Design and deliver every new Shizuka feature in both [Sumi · Dark](https://www.figma.com/design/3oIkv5jBJpRUORxliJZdHl/?node-id=8-386) and [Washi · Light](https://www.figma.com/design/3oIkv5jBJpRUORxliJZdHl/?node-id=30-3049). Share layout, components and interactions, and match each appearance’s colors and states to its reference frame. Selection previews use [Peek · Mini](https://www.figma.com/design/3oIkv5jBJpRUORxliJZdHl/?node-id=71-1148).

12. When a panel or screen has a corresponding Figma reference frame, match that
    Figma design exactly: dimensions, colors, typography, spacing, corner radii,
    shadows, dividers, and component structure. Do not change UI styles
    arbitrarily or invent alternate layouts. Inspect the reference frame with the
    Figma Desktop MCP (`get_metadata` / `get_design_context` /
    `get_screenshot`) before implementing or refactoring the UI. If a design
    detail is ambiguous, ask the user rather than guessing.
13. For Figma-matched AppKit UI, implement positions from the reference node
    coordinates and convert top-origin Figma coordinates to AppKit bottom-origin
    frames explicitly. Button labels must be optically and mathematically
    centered both horizontally and vertically; do not rely on `NSButton`'s
    default title baseline when it does not match the reference. Preserve every
    visual state separately (installed, install, uninstall/delete, selected,
    disabled, hover) with the exact Figma fill, border, text color, typography,
    dimensions, and spacing. Do not approximate these states or merge them into
    a shared style without verifying the Figma reference.
14. For Figma text nodes, the font family may use the closest available project
    font, but the text frame itself must remain 1:1 with Figma: exact x/y
    position, width, height, alignment, and wrapping behavior. Convert the
    Figma top-origin text frame to an AppKit bottom-origin frame explicitly.
    Never let intrinsic content size, default cell padding, or font baseline
    determine the final text frame when matching Figma.

## Widget credit configuration

17. Every newly created Widget directory must contain a `widget.json` with an
    explicit top-level `creditCost` integer from `0` to `1000000`. Default to `1`
    unless the user specifies a price; `0` means free. Use this same field for
    Admin pricing, client display, and server task billing. When updating an
    existing Widget, preserve its configured price unless asked to change it.
    Do not publish Widgets or deploy the service unless the current request
    explicitly includes it.

## Building

9. The user builds and runs Glance themselves. Do not run the build or offer to.

## UI testing

15. After code changes, the user performs UI testing by default. Do not launch
    Glance or operate its interface to verify changes unless the user explicitly
    requests UI testing. This includes AppleScript, screen capture, simulated
    mouse or keyboard input, and computer-use tools. Non-UI code checks remain
    available when appropriate.
16. Image Inspect filmstrip thumbnails keep their existing shared size and
    spacing in every state, including Widget results. Result indicators are
    overlays; do not add a result-specific thumbnail geometry branch.

## Figma plugin (design/app/layout/GlanceFigmaPlugin)

10. The user imports and runs the Figma plugin themselves. Do NOT try to trigger
    it via AppleScript / GUI automation / `screencapture` / CGEvent clicks — this
    wastes time and is unreliable. When a Figma generation change is ready, just:
    (a) `node --check code.js` and run `test-generation.cjs`, then
    (b) tell the user exactly which button to click in Figma **Design Mode**
    (Shift+D first — Dev Mode cannot create layers). Nothing else.
11. Figma Desktop MCP is **read-only** (`get_metadata` / `get_design_context` /
    `get_screenshot` for verification only). All canvas writes go through the
    plugin the user runs.

## Windows client (GlanceWin)

The Windows port lives in `clients/GlanceWin/` (C# / .NET 10 / WPF). Plan and phase
status: `clients/GlanceWin/PLAN.md`. Scope is the client only — do not change
`server/` (GlanceService, glance-cli, widgets) or `clients/macos` for
Windows work.

21. **Hotkey:** use `RegisterHotKey` (default `Ctrl+Shift+K`). If a low-level keyboard
    hook (`WH_KEYBOARD_LL`) is ever added, the rules above apply in Windows
    form: install it on a dedicated thread with its own message loop, keep the
    callback trivial (`PostMessage`/`Dispatcher.BeginInvoke` the work out), and
    re-install it if Windows drops it after exceeding `LowLevelHooksTimeout`.
22. **UI thread:** no synchronous I/O, network, UI Automation or clipboard
    polling on the WPF dispatcher thread. Selection reading and file search run
    off-thread with the same timeouts as macOS.
23. **Floating panels** (Peek, tooltips, toasts) must not steal focus:
    `WS_EX_NOACTIVATE | WS_EX_TOOLWINDOW`, `ShowActivated=false`. Placement goes
    through the `ScreenManager` port (cursor's monitor, clamped to the work
    area, per-monitor DPI).
24. **Theme:** light only. Colors, fonts, radii and spacing come from
    `clients/GlanceWin/src/Glance.App/Theme/Tokens.xaml` / `Controls.xaml`; never
    hard-code them in views. Figma frames stay the source of truth for layout
    and geometry (rules 12–14); only the palette differs.
25. **Logging:** selected text, clipboard contents, paths and URLs go through
    `Log.Redact`.
26. The user builds, tests and runs GlanceWin themselves (rules 9 and 15 apply).
