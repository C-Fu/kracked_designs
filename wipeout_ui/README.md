# WipEout Enterprise Telemetry Console

An enterprise fleet-telemetry console built from the WipEout Omega Collection interface language, shipped as three builds: a light console, a dark console and a self-documenting component reference with a blueprint overlay.

---

## Original Prompt

> Generate a one page html mockup for an enterprise telemetry console in the AGRC / WipEout visual language, aggressive red and cyan with a dark racing-stripe aesthetic, with clear separation between UI components for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

Reference: screenshots and short clips captured from WipEout Omega Collection (2020), archived in references/ below.

---

## Design Language & System

WipEout's menus are a print designer's idea of a racing game: an almost white page, a single 2px black rule under everything, condensed black capitals in bracket-cut boxes, and exactly one alarming red that means the thing you are pointing at. This theme keeps that discipline and ports it to operations software. A fleet leaderboard becomes the race records table; a campaign event card becomes a maintenance directive; the controller legend along the bottom becomes a console user's keyboard legend. The chrome is all flat boxes with a 45-degree notch cut from one corner, so every interactive element has the same silhouette whether it is a top-level tab, a sidebar item or a table header.

The document deliberately keeps three registers. index.html is paper: white cards on a near-white canvas, black borders, red selection. dark-mode.html is the same information under a stealth skin: black panels, crimson as the only warm colour, cyan used for live telemetry and amber for secondary alarms, plus scanlines and a radar sweep. design-system-reference.html is not a dashboard at all but a catalogue, where each zone carries a data-component token and one button outlines every region when inspection mode is on.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| AGRC Red | `#FF001E` | Selection, active tabs, live-row background, progress dots and hover state. |
| Console Black | `#0B0C10` | Tab bodies, column headers, rule lines, navigation glyphs and dark panel grounds. |
| Paper Canvas | `#F7F9FB` | The light console page ground, a cool off-white rather than pure white. |
| Sub-Nav Grey | `#E4E7EB` | The second navigation bar and idle table rows. |
| Pass Green | `#0D8744` | The PASS medal, health percentages and 'encrypted' confirmations. |
| HUD Navy | `#002244` | Campaign and directive cards, the blue that grounds the bright red. |
| Vessel Yellow | `#FACC15` | The default racing hull and the amber grade in stats and event priorities. |

### Type

The console runs Rajdhani as its default body and control face, Barlow Condensed for the display headings, and Share Tech Mono for every number, port, latency and tag. Barlow Condensed set at black and extra-bold weights with tight tracking is what makes the page feel like a game menu; Share Tech Mono is what makes it feel like a telemetry tool. The reference build swaps Rajdhani out for Inter so the catalogue reads as documentation, keeping Barlow Condensed and Share Tech Mono for the WipEout identity.

### Density & Materials

Density is enterprise: three columns on desktop (2, 6 and 4 of twelve), a sticky header that holds three stacked bars, and a footer legend. Materials are paper and paint, not glass: 2px solid black borders, one chamfered corner, hard offset motion of 3 to 6px on hover and selection, and no blur except behind the notification modal. The dark build replaces paper with black at five depths and adds textures the light build does not need (scanlines, a 20px technical grid, a rotating conic radar beam and dot-matrix fills) so the neon has something to sit against, and swaps crimson #ff1e38 for cyan #00f0ff as the telemetry colour.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Race records table** | Grey pill rows, black chamfered column headers, one red highlighted row | The leaderboard grid of #fleet-table-body: rows with rounded-full and .wo-row, the selected row in .wo-row-active red, column headers as black .wo-cut-box chips each carrying a glyph |
| **VIEW / GLOBAL selector** | A red arrow-marked bar beside a second red bar | The view badge and #active-subview-label, both cut-corner boxes in the red active fill, sitting above the team filter pills |
| **Top menu bar** | Black tabs with one red active tab and an underline rule | Five .main-nav-btn tabs whose active state is .active-cut-box and whose click rewrites the screen title |
| **Screen title block** | A square micro-label above a D-shaped pill and a bold title | The 'SYSTEM CONSOLE' micro-label, the rounded-right pill glyph and the #page-title heading |
| **Controller footer** | Four dots, then confirm, back, records prompts with shoulder buttons | .footer HUD: L1 and R1 steps through nodes, buttons open the modal, keyboard arrows move the selection |
| **Campaign event card** | Navy panel with an event number, laps, class and objective and a green PASS medal | The #0b1b2d event directive panel with objective, classification, a cyan event badge and live priority, placed under the inspector |
| **Records counter** | '1477729 RECORDS' set to the right of the view bar | The data-packet counter and AUTO-SYNC 100Hz label in the sub-nav row |
| **Game options list** | Black label boxes with chevron selectors and greyed-out rows | The KPI cards and stat rows: black or red chamfered label chips, grey stat tracks, and five tally bars in place of a numeric meter |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Header & System ID** | Sticky white header with the AG mark, A-G-R-C PROTOCOL line, the mission revision, node latency, cluster chip and an audio toggle. |
| `CMP-02` | **Level-1 Navigation** | Five black .wo-cut-box tabs from Fleet Overview to Security Protocols; the active one fills with AGRC Red and updates the page title on click. |
| `CMP-03` | **View Selector & Team Filters** | A VIEW box with arrow glyphs, a red subview label, and five team filter pills that re-render the table beside the node search field. |
| `CMP-04` | **Module Sidebar** | Six numbered chamfered module buttons plus a speed-class card and a runtime-health card for the sidebar. |
| `CMP-05` | **KPI Card Row** | Three stat cards: objective speed with a dot-matrix progress bar, a PASS medal rating, and acceleration pads drawn as five tally bars. |
| `CMP-06` | **Leaderboard & Search** | The live telemetry matrix: filter input, randomise button, black headers, and rows that select a node when clicked. |
| `CMP-07` | **Vessel Telemetry HUD** | The right panel with an inline SVG hover-racer whose hull recolours to the selected team, four stat bars, and the boost and diagnostics actions. |
| `CMP-08` | **2048 Event Directive** | A navy event card stating laps, class, circuit and objective with a pulsing status dot. |
| `CMP-09` | **Console Footer Legend** | D-pad dots plus confirm, back, export and archive prompts on the left and L1, R1, L2 shoulder keys on the right. |
| `CMP-10` | **Notification Modal** | A black-bordered dialog that replaces alert(), opened by most actions and dismissable with the acknowledge button or Escape. |
| `CMP-11` | **Sound Engine** | playBeep synthesises short oscillator blips per action through the Web Audio API, with no audio files and a mute toggle. |
| `CMP-12` | **AI Blueprint Overlay** | Reference build only: toggling blueprint mode outlines every data-component zone with a dashed navy border and reveals a token badge. |

---

## Reference Material

- `wipeout_ui/references/WipeoutOmegaCollection04172020-013414.jpg` — Main menu: screen title block, five black tabs with one red active tab, white wireframe circuit art and the controller legend.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013447.jpg` — Game options: black label boxes with chevron selectors, red active row, greyed-out settings, confirm and back prompts.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013455.jpg` — Campaign select: three FURY, HD and 2048 tiles, the red FURY tile with a gold medal counter.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013503.jpg` — Campaign card: navy AGRC 2048 banner on a line-art panel with a red rank progress shield.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013510.jpg` — Event detail: navy panel of bracketed rows for event type, track, laps, speed class and weapons, with a green PASS circle.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013535.jpg` — Loading feature screen: pilot-assist art, description copy, and a red dot-matrix progression bar against grey track.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013736.jpg` — Race records for event 2: red VIEW / GLOBAL selector, five black column headers, grey rows, one red selected row.
- `wipeout_ui/references/WipeoutOmegaCollection04172020-013743.jpg` — Race records with selectors: game mode, leaderboard, track, speed class and view fields above a ten-row table.
- `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-17316.mp4` — Compressed gameplay clip of the Omega Collection interface in motion.
- `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-25143.mp4` — Compressed gameplay clip of the Omega Collection interface in motion.
- `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-25398.mp4` — Compressed gameplay clip of the Omega Collection interface in motion.
- `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-29965.mp4` — Compressed gameplay clip of the Omega Collection interface in motion.

---

## Files

- `index.html` — Light console. Rajdhani, Barlow Condensed and Share Tech Mono on a #f7f9fb ground, 2px black borders, AGRC Red selection, ten fleet nodes, Web Audio blips and a modal. The three-column page holds tabs, sub-nav, sidebar, KPIs, leaderboard, vessel HUD and footer.
- `dark-mode.html` — Dark console. Identical information architecture on a #06080c ground with a #ff1e38 crimson accent, #00f0ff cyan telemetry, amber grade, scanlines, a technical grid and a rotating radar sweep behind the vessel. Node 04 is labelled EddCoates rather than the light build's active fleet node.
- `design-system-reference.html` — Component catalogue rather than a console. Seven numbered zones (top bar, L1 menu, L2 submenu, sidebar, data grid, inspector, footer HUD) expose data-component tokens; the AI Blueprint button outlines each zone; the body uses Inter with Barlow Condensed and Share Tech Mono for a documentation voice.

---

## Notes

- The recorded prompt is reconstructed; it does not appear in the source files, so it should be swapped for the original if one is found.
- All three pages are single files with no build step. Tailwind is loaded from the v3 Play CDN and the fonts from Google Fonts, matching the rest of the catalogue.
- The live audio is synthesised on demand by an oscillator, never fetched, so the console stays silent if a browser blocks audio context creation; the realism is deliberately optional.
- index.html contains a real markup defect: the table's refresh button opens a <button ...> tag and is never closed, so the column-header grid and the close of the search row are parsed inside the button element. dark-mode.html and design-system-reference.html are well formed at the same spot. It does not stop the page working, but it breaks strict HTML parsing and will affect the button's focus and hit area.
- Only compressed clips of the WipEout footage are committed; the uncompressed originals are kept out of the repository.
