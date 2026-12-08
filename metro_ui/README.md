# Metro UI Personal Branding Portfolio

An interactive, single-file HTML mockup for a personal branding website designed in Microsoft's authentic **Metro UI (Windows 8 / Windows Phone 8 Modern UI)** design language.

---

## Original Prompt

> Create a interactive html mockup for a personal branding website using Microsoft's Metro UI styling.

---

## Key Features & Material Translations

- **Authentic Windows 8 / WP8 Modern UI Language:** Sharp `0px` corners, zero drop shadows, deep obsidian canvas (`#111111`), ultra-light `Segoe UI` typography, and high-contrast solid flat color blocks (`#0078D7`, `#00ABA9`, `#E51400`, `#60A917`, `#F0A30A`, `#AA00FF`).
- **Panoramic Start Screen & Responsive Stacking:** Supports horizontal mouse-wheel scrolling, click-and-drag panning, and bottom hub jump links on desktop, while cleanly stacking vertically on mobile viewports.
- **Interactive Live Tiles & 3D Press Tilt:** Small (`1×1`), Medium (`2×2`), Wide (`4×2`), and Large (`4×4`) tiles arranged into five thematic hubs (**Identity & Telemetry**, **Featured Projects**, **Expertise & Stack**, **Writing & Field Notes**, and **Connect & Actions**) with automatic multi-face vertical cycling, crisp `2px` semi-transparent hover borders, and 3D perspective press tilt on click or touch.
- **Full-Screen Metro App Views:** Clicking any tile slides open a full-screen Metro detail blade with the signature circular `←` back button (`44px` diameter, `2px` white ring) and `Esc` key dismissal.
- **Windows 8 Charm Bar & Live Personalization:** Hovering the right screen edge (or clicking **Charms** in the top-right header) slides out the Charm Bar (`Search`, `Hubs`, `Start`, `Share`, `Settings`) for real-time tile filtering, hub navigation, live identity previewing, and instant accent theme switching (Cobalt, Teal, Crimson, Amber, Violet).
- **Direct Dispatch & Toast Notifications:** Includes a one-click email copy action, interactive CV/Resume preview with print support, a functional direct message form, and Windows 8 top-right slide-in toast notifications.

### Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Start Header Bar** | Identity badge, monogram avatar, #header-user-name/#header-user-role, #toggle-charms-btn and the live clock/date displays. |
| `CMP-02` | **Panorama Viewport** | main#panorama-viewport, the horizontally panned Start screen with wheel and drag support. |
| `CMP-03` | **Hub Sections** | The five section.hub-section groups with their h2 titles. |
| `CMP-04` | **Live Tile Grid** | The tile mosaic on the 74px --tile-unit grid with .tile-sm/.tile-md/.tile-lg and 8px gaps. |
| `CMP-05` | **Multi-Face Live Tiles** | Automatic tile-face cycling toggled by #toggle-live-tiles-btn with #live-tiles-status. |
| `CMP-06` | **Press Tilt Feedback** | The 3D perspective press transform and 2px hover border. |
| `CMP-07` | **Metro App Blade** | #metro-app-view with the 44px circular back button, #app-view-category/#app-view-title/#app-view-body and Esc dismissal. |
| `CMP-08` | **Charm Bar** | #metro-charm-bar, the right-edge flyout with Search, Hubs and Settings panes plus the Share copy action. |
| `CMP-09` | **Charm Search** | #charm-pane-search and #tile-search-input filtering the tiles live. |
| `CMP-10` | **Accent Theme Switchboard** | #charm-pane-settings accent swatches rebinding --accent-primary with #current-accent-label. |
| `CMP-11` | **Identity Personalization Fields** | #custom-name-input/#custom-role-input writing the header identity. |
| `CMP-12` | **Hub Jump Bar** | The fixed bottom bar linking every hub. |
| `CMP-13` | **Metro Toast** | #metro-toast with #toast-title/#toast-body. |
| `CMP-14` | **Direct Message Form** | #msg-name/#msg-email/#msg-subject/#msg-body compose fields. |
| `CMP-15` | **Resume App View** | The resume-view blade opened from the CV tile, with print support. |
| `CMP-16` | **One-Click Copy Actions** | The Copy Email tile (copyEmailAddress()) and the Share charm (copyPortfolioUrl()). |

---

## Design Language

The page is a Start screen, not a website. A fixed dark canvas, a single-line product of hubs scrolling horizontally, and one square per item. Every tile is a solid colour field; nothing sits on a card, nothing floats, and nothing is rounded. The only decoration inside a tile is a white glyph or a large thin numeral, and the only depth is the press tilt that briefly gives a tile a third dimension when you touch it. If Windows 8 did not ship that control, it is not on this page.

The palette is Microsoft's own: the dark Cobalt, Teal, Lime, Amber, Crimson, Violet and Steel accents are defined once as custom properties and reassigned to `--accent-primary` when the theme changes in the Charm Bar settings, so the whole screen re-lives in a single variable. The obsidian canvas stays black in every theme because Metro never had a light mode. Typography is Segoe UI with Open Sans as the web fallback: headings are thin at weight 200, hub titles sit at 300, and everything else is regular, because the content is supposed to do the shouting, not the type.

There is one exception to the square rule and it is deliberate: live tiles, the project view, the charm bar and the app blade use translucency and motion. Everything static stays flat, so the handful of moving things read as the system's own chrome.

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Obsidian Canvas | `#111111` | The panorama background and the fixed footer bar. |
| Surface | `#1D1D1D` | Blade panels and inset surfaces inside full-screen app views. |
| Charcoal | `#2D2D30` | Secondary chrome, dividers and neutral tiles. |
| Cobalt | `#0078D7` | The default accent: active filter pill, primary action tiles and the rebindable theme colour. |
| Teal | `#00ABA9` | Identity and telemetry hub tiles. |
| Lime | `#60A917` | Projects hub accent and success-ish tiles. |
| Amber | `#F0A30A` | Writing hub accent and highlight tiles. |
| Crimson | `#E51400` | Connect hub accent and destructive or alert tiles. |
| Violet | `#AA00FF` | Expertise hub accent and the alternative live theme. |

**Typography.** Segoe UI first, then Open Sans, then the system sans; never a display face. The hierarchy is purely weight and size (`metro-h1` at 200, hub titles at 300, body at 400) with slightly negative tracking on the large sizes, which is exactly how the Windows 8 Start screen set "Start" beside a wall of tiles.

**Density.** Dense and gridded. Tiles snap to a `--tile-unit` of 74px with an 8px gap, and every item is one, two or four units wide, so the screen reads as a mosaic. Information is small inside large tiles: a label, a glyph, and sometimes a single number, rather than paragraphs.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Windows 8 Start screen** | A horizontally panned mosaic of solid tiles under a thin "Start" title | Five `hub-section` groups inside a horizontally scrolling `#panorama-viewport` with click-drag panning and wheel support |
| **Live tiles** | A square that flips or cycles its face while it is on screen | Automatic multi-face vertical cycling controlled by `#toggle-live-tiles-btn`, with a status indicator in the header |
| **Tile sizing** | Small, medium, wide and large squares | `.tile-sm` `1x1`, `.tile-md` `2x2` and `.tile-lg` `4x4` tiles on the 74px `--tile-unit` grid with an 8px gap, plus tall and wide variants on the hub grids |
| **Press feedback** | A tile dips under the finger on touch | 3D perspective press tilt on click or touch, with a crisp 2px semi-transparent hover border |
| **Charm Bar** | A right-edge strip of five system charms | `#metro-charm-bar` revealed from the right edge or the header button, with Search, Hubs, Start, Settings panes plus Share (copy the page URL) and a Charms shortcut |
| **App activation** | A tile expands into a full-screen view with a back arrow | `#metro-app-view` blade with the 44px circular back button and Escape dismissal |
| **Personalisation** | An accent-colour chooser in PC Settings | The Settings charm pane rebinds `--accent-primary` live across Cobalt, Teal, Crimson, Amber and Violet, and edits the identity name and role |
| **Start-up notification** | A top-right Windows toast | `#metro-toast` slide-in notification for copy, send and action confirmations |

---

## Reference Material

Both references live beside this README:

![Windows 8.1 Start screen](references/metro-tiles.webp)

- `metro_ui/references/metro-tiles.webp`: the Windows 8.1 Start screen with a mixed mosaic of small, medium, wide and large tiles on a photographic backdrop. It supplies the tile grid, the colour family and the glyph-per-tile convention.
- `metro_ui/references/metrodrupal-screenshot.jpg`: the MetroDrupal theme page, a web page built from Metro tiles. It supplies the header tile bar, the circular numbered steps, the colour-blocked sections and the giant circular arrow back buttons that the app views reuse.

---

## Files

- `index.html`: the complete single-file Start screen, panorama, five hubs, live tiles, app blades, Charm Bar with search, hubs, start, share and settings, toast system and inline state script.
- `references/metro-tiles.webp`: the Start screen reference.
- `references/metrodrupal-screenshot.jpg`: the MetroDrupal reference.