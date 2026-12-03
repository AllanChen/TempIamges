# Glance UI Builder (Figma Plugin)

This local development plugin creates a fully editable Glance Image Inspect design without Dev Mode or MCP.

## Import

1. Open Figma Desktop in normal Design mode.
2. Open any Figma Design file.
3. Choose `Plugins > Development > Import plugin from manifest...`.
4. Select `design/app/layout/GlanceFigmaPlugin/manifest.json`.
5. Run `Plugins > Development > Glance UI Builder v2`.

The manifest allows import from both Figma Design and Dev Mode. Creation still
requires **Design Mode** because Dev Mode plugins cannot edit canvas contents.
If the plugin reports `Switch to Design Mode`, use the toolbar mode toggle or
`Shift+D`, then run the generator in Design Mode.

## Generate

### Design the Windows install progress

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Windows Install Progress**. It adds the light board `Windows Installer / Install Progress` (GlanceWin
palette from `Tokens.xaml`), with the custom Setup window (560 × 392) in six states:

- **01 Ready**: install folder with Change…, desktop shortcut / start with Windows options, space needed vs. free.
- **02 Installing**: step name and percentage, the bar, a detail line (files copied), and three steps
  (check space, copy files, create shortcuts) with done / active / waiting markers. Cancel only.
- **03 Updating**: an info notice that Setup is closing the running Glance and reopens it; settings, history and
  sign-in are kept; an indeterminate bar while Glance quits.
- **04 Cancel Confirm**: Cancel asks first; stopping undoes the files already copied.
- **05 Done**: the bar turns green, a check joins the icon, the Alt + Q tip, and "Open Glance now".
- **06 Failed**: what failed (not enough space on C:), why (needs 182 MB, 41 MB free), what to do next, "Nothing was
  changed on your PC", Retry, Choose folder… and Copy error details.

Below them: every progress bar state (indeterminate, 0%, 42%, done, failed) and a spec. Implemented by the custom
installer `clients/GlanceWin/src/Glance.Setup` (same coordinates). Rerunning selects the existing board.

### Choose where the Pro entry goes on the Home window

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Pro Entry Layout Options (A–E)**, the first button. It adds the board `Home / Pro Entry / Layout Options`
with the same 1080 × 720 Home window five times, each with the Pro entry in a different place:

- **A · Card in the content column**: aligned with the 40 pt content edges and the drop zone; PRO badge, caption,
  price (flame, "from", "$9.99") and an Upgrade button.
- **B · In the action row**: the button right-aligned to the drop zone, on the same row as Open Files and Open Folder.
- **C · Pill in the titlebar**: a small "Pro · from $9.99" pill at the right; nothing is added to the body.
- **D · Card in the Recent column**: at the bottom of the right column, as wide as the tiles.
- **E · Footer bar**: a slim bar above the status bar across the open surface.

The centered block under the actions lined up with nothing (the actions are left-aligned, the Recent column is on the
right), which is why it looked odd. Each option lines up with something already there. A spec compares them. Design
study only; the Glance client keeps the centered block until one is chosen.

### Review the Pro upgrade entry on the Home window

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Pro Upgrade Button (Home, centered)**, the first button. It adds the board
`Home / Pro Upgrade Entry / Redesign`, to the right of the existing artwork:

- **Before / After** cuts of the Home open surface. Before: a left-aligned 36 pt button with a 13 pt label and a gray
  hint far to its right (hidden below 460 pt). After: one block centered horizontally: a 44 pt button
  "Upgrade to Pro" (15 pt semibold, dark ink on the accent, 8.9:1) with the price in its own dark **price pill**
  (a **flame**, "from" at 11 pt, "$9.99" at 17 pt semibold in the accent) so the price is seen at once, and the caption
  "One-time purchase · Lifetime updates" centered under it.
- The four button states: default, hover (lighter fill, 120 ms ease-out), pressed (darker fill, scale 0.97, 160 ms
  ease-out) and keyboard focus (a 2 pt accent ring).
- The narrow window (420 pt), where the caption now stays.
- A variant **with a launch price**: a small "Launch price" tag with a flame over the button, shown only while a
  launch price is active.
- **Flame: vector or system emoji**: the same button both ways. The vector flame (#FF8A4C) looks the same on every
  system; the emoji version (🔥 in the price pill, ✨ before the label) is drawn by macOS, so it differs between versions
  and cannot take the accent color.
- A short spec.

This is a design study; the Glance client is unchanged until it is approved. Rerunning selects the existing board.

### Review the draw-only mask input

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Mask Input (Draw Only + Brush Only)**, the first button. It adds three pages, to the right of the
existing artwork; your earlier mask pages are not changed:

- `Widget Input / 03 / Image + Text + Mask / Draw Only`: a Widget with a prompt. The mask field offers only **Draw mask**
  (no Upload mask).
- `Widget Input / 03B / Image + Mask Only / Draw Only`: a Widget without a prompt. **No prompt field at all** (not even
  a disabled one); the mask takes the right column and offers only Draw mask.
- `Widget Input / Draw Mask / Brush Only`: the editor has a single **Brush** tool, selected by default and
  filling the tools panel, no eraser (Undo and Clear mask remain), Glance's accent color (`#E8A87C`) for the brush
  strokes, and a **circle** brush cursor the size of the brush instead of a crosshair.

The image is a real photo. This is a design study; the Glance client is unchanged until it is approved.
Rerunning selects the existing pages and preserves manual edits.

### Compare top bar heights

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Top Bar Height Study (56 / 44 / 36 / 28)**, the first button. It adds the board
`Window Placement / Top Bar Height Study` with the same Image Inspect window four times, side by side:

- 56, 44, 36 and 28 pt, each with just the filename centered. 28 pt was chosen (the standard macOS title bar height).

The media area is identical in all four (760 × 384), so each window is exactly the bar's height taller, as in the
app. The toolbar floats 24 pt below the bar. 28 pt was chosen and is what the Glance client uses.
Rerunning selects the existing board and preserves manual edits.

### Review the Image / Video Inspect window placement

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Inspect Window Placement (Image + Video)**, the first button. It adds twelve
editable desktop scenes plus a `Window Placement / Spec` card:

- **A · Floating window controls (current)**: image and video, landscape and portrait.
- **B · With top bar** (`... / Top Bar`): the same four with the chosen solid **28 pt** title bar (the standard macOS
  height): window controls on the left (12 pt dots at x 24 / 44 / 64), just the filename, centered (12 pt, no "Image Inspect" prefix), a hairline below. The photo starts directly under it and the toolbar floats 24 pt below the bar.
  In the app the window grows by 28 pt so the media keeps its aspect ratio.
- **B states** for the image window, landscape and portrait: `... / Top Bar / Toolbar hidden` (when the pointer leaves
  or after 3 s without movement only the toolbar fades out; the top bar is always shown and does not follow the
  toolbar, and the photo stays full-bleed under it) and `... / Top Bar / Task running` (the running indicator takes the
  toolbar row's right end, the toolbar slides left, and the breathing border and the task chip appear).

Each scene is a macOS desktop with the menu bar and the Dock, and every window shows a real
photo (a landscape lake and a portrait photo, built into the plugin from `design/marketing/brand-assets`;
choosing a **Reference image** first uses that photo instead). The landscape image window in A is a
clone of your current Image Focus frame with its fill replaced by the photo.

- The proposal: the window is at most 88% of the usable screen (below the menu bar, above the
  Dock) and centered, so the top and bottom gaps are equal (about 6%, 69 pt in the mock).
  Portrait media is limited by height, so its window stays narrow (570 pt) with the same gaps.
- Orange measures show those gaps; red dashes show today's 96% ceiling, which leaves about 2%.
- This is a design study. The Glance client is unchanged until the numbers and the style are approved.

Rerunning selects the existing frames and preserves manual edits. If earlier scenes exist, only the
missing ones are added, below the existing ones; nothing is moved. An earlier run may have created
`... / Floating Top Bar` scenes (a floating pill instead of a solid bar) or `... / Top Bar` scenes at 56 pt; they are
superseded. Delete them and run the button again to get the 28 pt scenes.

### Review the permanent Pro purchase entry

In Figma **Design Mode** (`Shift+D`), open **Glance UI Builder** and click
**Generate Pro Purchase Entry**. This adds the separate editable board
`Glance Pro / Discover & Purchase / Review`:

- Home with a permanent Upgrade Pro entry; application-menu and account-entry specifications.
- Personal ¥29.90 and Team ¥79.90 purchase screens, explicitly separating AI credits.
- Signed-out login continuation, personal/team checkout summaries, and an owned state.
- Clickable navigation for review; authentication and payment are illustrative, not real requests.

Rerunning selects the existing board and preserves manual edits. This generator
does not change the macOS app or live pricing. Older billing boards contain historical prices;
use this new board for the current purchase-entry review.

### Review software pricing and credit flows

In Figma **Design Mode** (`Shift+D`), run **Glance UI Builder v2.1** and click
**Generate Pricing + Credits Flow**, the first button in the plugin.

It adds the editable `Pricing & Credits / Purchase + Usage Flow / Refined` board to the
right of existing artwork. The overview has clickable steps for four journeys:
software purchase, credit top-up, Widget charging/refunds, and resuming a task
after insufficient balance. Seven labeled screen groups cover:

- Free access, Google/email login, 14-day trial and trial expiry.
- Pro purchase: ¥99 launch price, ¥149 regular price, two Macs and a one-time
  100-point gift. Unauthenticated buyers return to their purchase after login.
- License/device management and optional ¥59 yearly feature-update renewal;
  the purchased version keeps working after update access expires.
- ¥10 / 100, ¥30 / 300 and ¥100 / 1,000-point top-ups, matching checkout,
  arrival confirmation, wallet and transaction specimens. Free accounts can
  top up without purchasing Pro.
- An illustrative 8-point Widget task: fee confirmation, execution, successful
  result, system-failure refund, and cancellation after processing begins.
- Insufficient balance: preserve input, top up, return to the original task,
  reconfirm, and only then submit and charge.
- Payment pending, failed and cancelled, with recovery paths.

The redesign preserves Glance's Inter typography, dark solid surfaces, apricot
accent, ordinary 640 × 600 windows and all existing pricing/flow decisions.
Following the context-appropriate parts of `design-taste-frontend`, it uses
`DESIGN_VARIANCE: 4`, `MOTION_INTENSITY: 2`, `VISUAL_DENSITY: 3`:

- Welcome, trial, email confirmation and payment/task results have centered
  headings, a compact semantic status mark, a narrow central content column,
  one centered primary action and a quiet secondary link.
- Pricing isolates ¥99 as the main visual anchor. The wallet similarly gives
  the balance space, without putting every paragraph inside a raised card.
- Recharge has centered option labels/prices in a genuinely centered grid.
  Totals retain left/right alignment for quick verification.
- Account management, task confirmation and transaction history keep a clear
  left reading edge and right-aligned values. Native form actions put the
  primary decision on the right.
- Login uses a centered 360px form, Google sign-in above the email field, a
  separate left-aligned field label, and the email action below the input.
- Browser receipts use a centered composition with readable aligned order
  details. Numbered section labels and repeated footer rules are removed from
  the product windows; prototype annotations remain outside them.

Browser checkout/return screens are
explicitly marked. Provider-hosted payment UI is a design placeholder until a
payment channel is selected. State-switch links are outside the product windows;
the primary flows are clickable and terminal balance specimens remain editable.
The board is a storyboard, not a stateful payment simulator. It never sends
email, logs in, charges money, changes Widget prices or modifies the Glance app.

The original `Pricing & Credits / Purchase + Usage Flow` board is preserved for
comparison. Running the button again selects the Refined board without
duplicating it or overwriting manual edits. No reference image is needed.

### Generate Image Inspect

1. Optionally select `design/app/layout/image-inspect-ui.png` in the plugin window.
2. Click **Create editable design**.
3. The plugin creates:
   - a locked 1554 × 1012 reference frame when the PNG is supplied;
   - a pixel-perfect frame backed by the source PNG, with a same-size editable overlay that is hidden by default;
   - a separate clean editable 1554 × 1012 Image Inspect frame;
   - named titlebar, toolbar, canvas, inspector, task tray, filmstrip, and statusbar layers;
   - reusable Glance paint styles.

To calibrate positions, open `Image Inspect / Pixel Match` and toggle the
visibility of `Editable Overlay / toggle visibility`. The clean frame also
contains a hidden 35% `Calibration Overlay` for visual difference checks.

The plugin uses SF Pro Text when available and falls back to Inter.

## Generate the simplified operation view

1. In Figma, open **Plugins → Development → Glance UI Builder v2**.
2. Manually select the image to preview in the existing **Reference image**
   field. If no image is selected, the plugin uses its built-in warm landscape
   artwork.
3. Click **Generate Simple Image Viewer**.
3. The plugin creates one idempotent `Image Viewer / Simple Operation` frame
   on the `Glance Production UI` page. With a selected image, the frame adopts
   that image's native pixel dimensions, so the image and window are exactly
   the same size with no black background. The only overlay is a light floating
   toolbar containing Focus, Compare, Slider, Widget, and Information.

Running the action again with a selected image updates only the frame's image
fill and preserves its generated layers and manual edits. Running it without
an image simply selects the existing frame. The frame remains part of the
normal plugin-generated page and is included the next time
`figma-page-metadata.xml` is captured.

## Generate the 13-screen Dark Refresh review set

1. In Figma, open **Plugins → Development → Glance UI Builder v2**.
2. Optionally choose the Image Viewer reference image yourself in
   **Reference image**. The plugin never imports a file automatically.
3. Click **Generate Dark Refresh v2 (13 Screens)**.

The action preserves all existing frames and adds a separate comparison grid:

- Image Viewer / Simple Operation
- Video Inspect
- Task Center
- Widget Market / Install
- Quick Preview
- Home / Launcher
- Content Viewer
- Widget Web / States
- Base64 Toolkit
- Preview History
- Preferences
- Onboarding / Permissions
- Tray Popover

Every generated frame is prefixed `Dark Refresh v2 /`, leaving the first
`Dark Refresh /` review set intact for side-by-side comparison. The Image Viewer keeps the
image at its native size with no page background and uses a `#161719` 90%
opaque floating toolbar with background blur, a subtle white border, light
icons, and the existing warm-orange active state. Its separate system control
group contains Close, Minimize, and Fullscreen, so these window actions do not
count against the five-button product toolbar. Video Inspect uses the same
full-bleed viewer shell and adds only a bottom floating playback controller.
The other screens retain their product-specific content while their titlebars,
toolbars, and action chrome use the same dark treatment. Running the action
again selects the existing review set instead of duplicating it.

## Generate the borderless window-control study

Click **Generate Viewer Chrome Study** to add
`Dark Refresh v3 / Image Viewer / Simple Operation`. It reuses the image and
native dimensions from the newest existing Simple Operation frame when
available. The study keeps a transparent 44px drag region, removes the dark
capsule around the macOS controls, and places bare Close, Minimize, and
Fullscreen dots at the top-left with only a subtle per-dot shadow. The centered
five-button product toolbar is unchanged. Existing frames are preserved.

Click **Generate Image Inspect Chrome Study** to add
`Dark Refresh v3 / Image Inspect / Clean Editable`. It applies the same bare
window controls and transparent drag region to Image Inspect, keeps the image
as the full canvas, and demonstrates the Information state as a dark floating
panel instead of a permanently attached inspector. The five-button toolbar and
the processing toast remain above the image as separate glass layers.

Click **Generate Image Filmstrip Scroll Study** to add an isolated review frame
for the Image Inspect filmstrip. It keeps six 96 × 96 thumbnails visible, puts
additional images in a clipped horizontal content row, and replaces the native
macOS scroller with a 3px dark Glance track and warm-apricot draggable thumb.

Click **Generate Home Folder Scroll Study** to add one editable 1080 × 720 Home
review frame. It shows a 12-image folder in the current two-column Home layout,
with a clipped thumbnail row, a 3px inset track, an apricot draggable thumb,
and a compact next-images control. The original Home frame is preserved.

Click **Generate Glance Scrollbar System** to add four reusable Figma components:
vertical and horizontal scrollbars in idle and active states. The board specifies
the shared track, thumb, interaction lane, overflow behavior, and an Account
example. Run it in Design Mode. Re-running selects the existing board without
overwriting edits. In AppKit, apply the matching `PanelStyle.styleScrollers(in:)`
after enabling a scroll view's scrollers.

To replace the two portrait photos in the Image Viewer marketing frames, choose
`design/marketing/brand-assets/glance-alpine-before.png` for **Landscape A · natural
morning** and `design/marketing/brand-assets/glance-alpine-after.png` for **Landscape B ·
warm sunrise**, then click **Replace Two Viewer Photos** in Design Mode. The
plugin updates the two source image assets across Focus, Compare, and any reused
layers while preserving each layer's crop, size, and effects. It does not alter
other artwork.

## Generate the Image Compression Flow

Click **Generate Image Compression Flow** to add a single `Image Compression
Flow` frame containing three scenes placed side by side:

1. **01 / Image Inspect + More menu** — the floating toolbar with the More
   menu open and "Compress Image" highlighted.
2. **02 / Compression Dialog** — the same viewer dimmed, with a centered
   compression dialog (quality slider + keep-original-dimensions checkbox +
   live compressed size + Cancel/Compress).
3. **03 / Compare Result** — the bordered Compare Mode with original (A) on
   the left and compressed (B) on the right, plus the bottom filmstrip showing
   both source and compressed thumbnails.

The flow matches the current Swift implementation and reuses the existing
Glance color palette, floating toolbar, compare chrome, and typography. Running
the action again selects the existing frame instead of duplicating it.

## Review the Widget input and output pages

For the revised plain-text result, click **Generate Widget Text Result Side
Window** in Figma Design Mode. It creates the current full-size main image
window plus a separate 456 × 720 result window docked 16 px to its right. The
source image is not resized. The right window starts with a 128 × 96 input-image
preview and its filename/format metadata, followed by the returned text rendered
directly in the content area with no inner preview card. A compact Copy action
sits in the title bar and mint green is limited to the text-result status cue.
You may choose a **Reference image** for the source photo. Running the action
again upgrades an older generated result window with the input preview, then
selects the existing two windows while preserving edited result text.

For the running-state design, click **Generate Widget Task Running Study** in
Figma Design Mode. It creates two editable 1554 × 1012 frames:
`Image Inspect / Widget Task Running / Focused Source` shows the warm apricot
breathing border and persistent **Task running** label while the filmstrip is
hidden; `Image Inspect / Widget Task Running / Browsing Another Image` shows
the source thumbnail breathing while another image is selected. The thumbnail
size remains the current Image Inspect size of 61.44 pt at the design scale.
You may choose a **Reference image** for the source photo. Running the action
again selects the existing frames and preserves manual edits.

For the Widget that returns an OSS image URL, click **Refine OSS Result Page** in
Figma Design Mode. The action updates an existing `Widget Output / Image URL /
OSS Result / Refined` frame, or copies the user's edited `Widget Output / Image
URL / OSS Result` frame when the refined one does not exist. The result has a
plain **OSS RESULT** label and a compact **Copy URL** button. The image and
bottom filmstrip are left unchanged. Running the button again selects the
refined frame without replacing later edits. If the edited source frame is
absent, the plugin builds the same minimal layout; the optional Reference image
fills its generated image preview.

Open the plugin in Figma **Design Mode** and click
**Generate Revised Widget Pages (7 Screens)** at the top of the plugin
window. The optional **Reference image** supplies preview artwork; otherwise
the plugin uses Glance gradients.

The action creates seven separate editable frames: image + text input,
image + text + mask input, image + mask input with the prompt disabled, a draw
mask editor, direct text output alongside the source image, a video URL preview,
and an audio URL player. Video and audio results show a **Copy URL** action.
The inputs form one row and the outputs form another. The existing plain image
and video input flows and plain image result flow remain the reference for
those cases.

For the multi-image input study, click **Generate Multi-Image Widget Input (4 Max)**
in Figma Design Mode. It adds two editable 1554 × 1012 frames: `Widget Input / 04 /
Multi Image + Text / Add Image` shows three selected images and a fourth add slot;
`Widget Input / 04 / Multi Image + Text / Four Images` shows the four-image limit.
Both include the prompt field, image order, individual remove controls and the
Run Widget action. The optional Reference image fills the first image preview.
Running the action again selects the existing frames without replacing edits.
This is a design study; the Glance client is unchanged.

The older one-page overview, five-screen study, and eight-page draft are hidden and archived,
preserving any edits. Running the button again selects the first input page
without duplicating the others. These are design review pages; the Glance
client is unchanged.

## Generate the remaining production screens

Run `Glance UI Builder v2` and click:

**Generate Video + Tasks + Widget Market**

The plugin adds three editable 1554 × 1012 frames to the current page:

- `Video Inspect / Clean Editable`
- `Task Center / Clean Editable`
- `Widget Market / Install / Clean Editable`

They reuse the Image Inspect palette, Inter typography, titlebar, icon-only
toolbar, statusbar, radii, and spacing. Existing Image Inspect frames are not
modified or replaced.

## Complete the Figma file

Click **Generate Remaining 7 Screens** to add:

- `Quick Preview / Clean Editable`
- `Content Viewer / Clean Editable`
- `Widget Web / States / Clean Editable` (loading, success, error)
- `Base64 Toolkit / Clean Editable`
- `Preview History / Clean Editable`
- `Preferences / Clean Editable`
- `Onboarding / Permissions / Clean Editable`

The screens are placed to the right of existing frames. Running this action
again skips any frame with the same name, so edited pages remain untouched.

## Update Widget Market for a 50-widget catalog

Click **Update Widget Market (50 widgets)** in the current Figma file.
The plugin keeps the existing `Widget Market / Install / Clean Editable` as
`Widget Market / Install / Previous` and replaces it at the same position
with a VS Code-inspired marketplace built for a 50-widget catalog. The new
editable frame contains:

- search plus Marketplace, Installed, and Updates filters;
- a dense scroll viewport backed by 50 editable Widget rows, including
  publisher, usage, rating, update state, and Install/Installed actions;
- a persistent selected-Widget detail view with Overview, Commands,
  Changelog, and Permissions tabs;
- a thin scrollbar sized to communicate the full catalog without making
  every row visible at once.

The existing WebView and Widget installation flow in the macOS app are not
modified by this Figma-only design update.

## Compact right-click Widget menu

In **Design Mode** (`Shift+D`), click **Generate Compact Widget Menu**. It adds
`Widget Context Menu / Compact Credits`, preserving all previous frames and
manual edits. This is a design study; it does not modify the Glance client.

The three scenes show the full right-click cascade, long names with a full-name
hint, and price/hover/disabled states. The 280 pt submenu uses 28 pt rows with
the Widget name on the left and a separate right-aligned price badge. “点/次”
(“pts/task” in English) appears once in the header. Paid badges contain only
the number; zero-cost examples say “免费” / “Free”. Names truncate to one line;
prices remain complete, including the maximum 1000000. Full names are available
in a hover/focus hint, and the Widget Market entry remains at the bottom.
Example prices in this study do not change actual Widget pricing.

## Widget Market details and loading

To remove the publisher/version/command-count line from existing Widget Market
designs, click **Remove Widget Version Info** in Design Mode. This updates both
`Widget Market Redesign` and `Widget Market / Details + Loading` on the current
page, preserving other manual edits. Newly generated designs omit this metadata
as well; the Widget's actual command descriptions remain in its details page.

In Figma **Design Mode** (`Shift+D`), run **Glance UI Builder v2** and click
**Generate Widget Details + Loading**. It adds the separate
`Widget Market / Details + Loading` board without replacing existing designs.
The six 448 × 824 scenes show the browse list, installed details, uninstalled
details, update available, free pricing, and loading. The first card opens the
detail page in the prototype; Back returns to the list, and Install/Remove
switch the installed state. Remove appears only on an installed detail page.

Details use the same colors, typography, row actions, and 24 pt margins as the
current market. The content lists the Widget description, `creditCost` per
task (`0` is Free), commands, inputs/outputs, and privacy notice. It scrolls
while Back and the bottom actions remain available. Loading shows a spinner
and “Loading…” instead of reporting that no Widgets are available.

## Export your edited frame for AppKit implementation

1. Select exactly one frame, normally `Image Inspect / Clean Editable`.
2. Run `Glance UI Builder` again.
3. Click **Export selected frame (JSON + PNG)**.
4. Move the two downloaded files into `design/app/layout/figma-export/`:
   - `image-inspect-clean-editable.json`
   - `image-inspect-clean-editable.png`

The JSON contains the full node tree, relative and absolute coordinates,
fills, strokes, effects, corner radii, text styles, and auto-layout values.
The 1x PNG is the visual regression reference for the production AppKit view.
