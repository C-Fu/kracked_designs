# System 7 Desktop

A classic Macintosh System 7 desktop simulated as a single self-contained page: a platinum menubar with working dropdown menus, a dithered desktop holding draggable Finder windows, selectable desktop icons, a destructive alert panel, a control panel and an About This Macintosh box. The visual language is the 1-bit Macintosh interface of the early 1990s - pinstriped title bars, double black outlines, Chicago-era pixel type and a 50% dither ground - rebuilt with CSS gradients and inline SVG so every pixel is authored, not sampled.

---

## Original Prompt

> "Generate a classic Macintosh System 7 desktop interface as one self-contained HTML page: a menubar with dropdown menus, a dithered desktop with draggable Finder windows (close, zoom, resize), desktop icons with selection, an alert dialog, a control panel and an About This Macintosh box, in platinum greys with 1-bit pinstripe window chrome and clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a simulated operating-system desktop, not a dashboard on a branded background: a fixed menubar sits above a dither-patterned ground, windows are absolutely positioned and z-stacked, and every control behaves like a widget from the era. The whole system is built from two ideas - the **1-bit bevel** (a black outline wrapping a white or platinum fill, with no blur and no rounded corners) and the **pinstripe** (a 1px-on/2px-off repeating gradient used for title bars and resize grips). Tailwind's Play CDN is loaded for the house convention, while the desktop itself is styled by one hand-written CSS block of System 7 primitives.

Windows are real state: one array of `{x, y, z, open, zoomed, w, h}` drives position, stacking, visibility and size, so closing, zooming, dragging and resizing all paint from the same source of truth. Menus, dialogs and the trash are likewise in-memory state - nothing is persisted and nothing touches a real file system.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Background | `#DDDDDD` | Platinum desktop ground and the base of the 50% dither pattern; inactive title bars. |
| Surface | `#FFFFFF` | Window paper, menu bar and dropdown fill, dialog panels, list wells, title plates. |
| Border | `#000000` | Every 1-bit outline, bevel, separator, scrollbar edge and text stroke. |
| Text | `#000000` | All body copy, menu titles, file names, headings and the Macintosh wordmark. |
| Text Muted | `#4A4A4A` | Inactive window titles, Finder status line, About-box captions and control hints. |
| Accent | `#3F48CC` | Selection indigo: selected icon labels, menu highlight, selected Finder row, open menu title, memory bar. |
| Accent Alt | `#8A0000` | Alert maroon: focus rings, the bomb and warning glyphs, and the destructive confirm outline. |
| Radius | `0` | Hard 1-bit corners - nothing on the page is rounded. |
| Font Sans | `Tahoma, Geneva, Verdana, sans-serif` | Window, dialog, menu-item and Finder body copy. |
| Font Mono | `Silkscreen, "Courier New", monospace` | Menu-bar titles, window titles, status lines, badges and the Macintosh wordmark. |

The dither greys (`#A8A8A8` and the black dither dots) are **pattern-only**: they fill the desktop ground and the file-row rules and never carry text.

### Type

Exactly four sizes and two weights. **12px Silkscreen 700** is the pixel-micro voice (menu titles, window titles, status lines, badges, the trash count); **14px Tahoma 400** is the body voice (Finder rows, dialog copy, control panel, menu items); **18px Tahoma 700** is the heading voice (dialog and alert titles); **28px Silkscreen 700** is the display voice, used only for the "Macintosh" wordmark in the About box. Nothing is smaller than 12px, and 1.2 / 1.4 are the only line heights apart from the 1.1 display line.

### Density & Materials

Consumer density: a 26px menubar, 22px window title bars, compact 4px-padded list rows and 13px close/zoom boxes - the visual sizes of the era - with the touch targets of today (44px hit areas on small screens, implemented as transparent padding around the era-true box). Materials are CSS only: `repeating-conic-gradient` for the 50% dither, `repeating-linear-gradient` for pinstripes, hatch fills and resize grips, `box-shadow` rings for the double window outline, and inline SVG for the Macintosh icons, the apple glyph, the bomb and the warning triangle. No images, no blur, no rounded corners.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **System 7 desktop ground** | 50% black/white dither over platinum | `.desktop.pattern-dither` draws a 2px checker with `repeating-conic-gradient`; the control panel swaps in solid grey or white. |
| **Menu bar** | One row of pixel menu titles with the Apple logo and the clock | Fixed 26px header; `role="menubar"` buttons open a single dropdown panel; the clock ticks once a second. |
| **Window chrome** | Pinstriped title bar between a close box and a zoom box, 1px black frame | `.window-titlebar` layers 1px stripes over white; `.chrome-btn` squares are real buttons named "Close window" / "Zoom window". |
| **Finder list** | Name / size / kind columns on dotted rules | `#finder-list` rows are buttons; single click selects (indigo invert), double click or Enter runs the row's action. |
| **Desktop icons** | Big pixel icons with inverted labels when selected | Right-rail buttons with inline SVG art; selection fills the label with accent, double tap opens. |
| **Alert dialogs** | Modal panel with a bomb icon and specific verbs | `#dialog-box` for generic notices (Continue only) and `#alert-panel` for destructive confirms ("Don't Empty" / "Empty Trash", "Cancel" / "Restart"). |
| **Control panel** | Radio groups and a toggle in a small window | Desktop pattern, 12/24-hour clock and a visual-only sound toggle. |
| **About This Macintosh** | Wordmark, memory figures and a usage bar | The page's only `h1`, a specs table and a `role="meter"` memory bar. |

No claim of forensic accuracy to the original system: it is an homage assembled from primary shapes, not a screenshot.

---

## Key Features & Isolated UI Components

Each entry is individually addressable - the identifier names a region of the page, not just a style.

1. **`CMP-01 // MENU_BAR` (Menu bar)**
   The fixed 26px bar: Apple menu, File, Edit, View, Special and Window titles, the Finder app name and the live clock. Two rows on narrow screens.
2. **`CMP-02 // DESKTOP_ICONS` (Desktop icons)**
   Hard Disk, Applications and Trash (with a live item count) as pixel-art buttons; a right rail on desktop, a bottom dock at 320px.
3. **`CMP-03 // WINDOW_CHROME` (Window chrome)**
   The shared title bar: pinstripe fill, close box, zoom box, title plate, drag surface, keyboard move affordance and the inactive-window treatment.
4. **`CMP-04 // DIALOG_BOX` (Dialog box)**
   The generic modal notice with a bomb glyph, a title, a message and one Continue button; focus is trapped and restored, Escape closes.
5. **`CMP-05 // FINDER_WINDOW` (Finder window)**
   The list view of mockup "files" with name/size/kind columns, a toolbar and a status line; rows select, open on double click and drop the size column at 320px.
6. **`CMP-06 // ALERT_PANEL` (Alert panel)**
   The destructive confirmation: warning triangle, hatched 2px maroon-outlined confirm, specific verbs, Escape to cancel and an `aria-live` outcome line.
7. **`CMP-07 // CONTROL_PANEL` (Control panel)**
   Desktop pattern radios, 12/24-hour clock radios and a visual-only sound toggle in a small draggable window.
8. **`CMP-08 // ABOUT_THIS_MACINTOSH` (About This Macintosh)**
   The specs box with the page's only `h1` wordmark, a model/memory table and a memory-used meter.
9. **`CMP-09 // MENU_DROPDOWN` (Menu dropdown)**
   The single opened menu panel - rebuilt per menu, keyboard navigable (arrows, Home/End, Enter, Escape) and hover-switchable while open.

Six stateful behaviours ship: window management (drag with pointer capture, raise, close, zoom, resize, keyboard move, Window menu), menu dropdowns, desktop icon selection, the alert dialog with focus trap, the control panel, and the About box's memory meter.

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme. The visual research is the System 7 interface itself as described in the planned concept row and the phase UI-SPEC brief.

---

## Files

- `index.html` — The full desktop: Tailwind Play CDN + Silkscreen from Google Fonts, the hand-written System 7 CSS block, the menubar, three windows, desktop icons, two modal layers, and the in-memory window/menu/dialog/trash engines in vanilla JS.

---

## Notes

- The desktop is a **simulation**: there is no file system access, no download, no upload and no persistence. Window positions, the trash count and the clock format live in page memory and reset on reload.
- Reachable empty states: the Trash after emptying ("The Trash is empty."), the Window menu with no open windows ("No Windows Open"), and the Finder's error dialog for the deliberately damaged archive row.
- Drag is never the only path: a focused title bar moves with the arrow keys (8px), Enter toggles zoom, Delete closes, and the Window menu opens and raises every window by name. Menu items are reachable from the keyboard, and every close/zoom control is a named button.
- Iframe-safe: the page never reads `window.parent`/`window.top`/`frameElement`, never touches storage, never writes history and makes no network calls beyond the Tailwind CDN and Google Fonts links. All state is page memory.
- The dither pattern, pinstripes, hatch and grip are CSS gradients; the Macintosh icons, apple glyph, bomb and warning triangle are inline SVG. No image files are referenced.
