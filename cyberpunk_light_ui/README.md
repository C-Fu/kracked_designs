# Cyberpunk Minimalist HUD Inventory Interface (Light Mode)

The same diegetic loot HUD rebuilt as an industrial-grey console with a single hot-magenta accent, so the cyberpunk structure can be read without the neon void.

---

## Original Prompt

> Create an interactive HTML mockup for a light-mode cyberpunk HUD inventory interface, styled as an industrial-grey console with a single hot-magenta accent on a pale bone substrate. Keep the same deployable slots, telemetry readouts and summon-the-marker interaction as the dark build, with every panel visually distinct so components can be isolated for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

Split out from `cyberpunk_ui` so each theme folder holds one palette family. The HTML structure, variant count and interaction model are the same build; the colour layer is not.

---

## Design Language & System

This is the light sibling of the dark HUD: same three deployable variants, same summon-the-marker interaction, same oscillator sound effects and toast, retuned to look like a light industrial console instead of a neon void. Where the dark build glows, this one is matte. The canvas is a cool grey (#cbced4) borrowed from office equipment and circuit-board housings, panels are metal-grey (#9da1a9) with black hairlines, and type sits in black on mid-grey rather than yellow on black.

The palette prints as two colours. Everything structural is desaturated grey with a near-black ink; the only saturated value is a hot red-magenta (#e50058), which replaces both the yellow and the violet of the dark build. That means the light version cannot say 'live' and 'hazardous' separately - every accent reads as one alarm colour, which is the honest difference between the two builds and the main thing to notice when comparing them side by side.

The composition is identical: an empty stage with a single resting marker, a header of three variant tabs plus audio and loot-cycle controls, and a fixed telemetry footer. The light build leans harder on outlined frames and solid black buttons because it has no glow to create depth, so contrast does all the work.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Console Grey | `#cbced4` | page and stage background; the substrate colour of the whole build |
| Header Grey | `#b9bcc4` | the sticky header and footer bars, one step darker than the canvas so they read as fixed hardware |
| Panel Metal | `#9da1a9` | button faces, panel slabs and the toast body; the working surface |
| Ink Black | `#0f1013` | body text, borders, the filled confirm button and the audio toggle |
| Hot Magenta | `#e50058` | selected tab, marker core, tag badges, toast edge and hover sweeps - the single accent |
| Paper White | `#ffffff` | button labels on black faces and small highlight details |

### Type

Same stack as the dark build - JetBrains Mono with Space Mono fallback - so the two folders read as one system. The difference is inversion: 800/900 weight black text on grey replaces glowing yellow text on black, and the emissive drop-shadows are gone, so tracking and weight carry the hierarchy alone. Labels stay at 11px uppercase with widest tracking; item names stay font-black.

### Density & Materials

Density is enterprise, as in the dark build: the deployed variants pack a target reticle, a connection stepper, a title bar, a three-button action grid and a glyph ornament into one compact panel, with three header control clusters above and four telemetry groups in the footer.

Materials are matte and physical rather than emissive - flat fills, 1px ink borders, solid black slabs. Depth comes from value stepping (canvas, header, panel) instead of light. The dot-and-hairline background is retained but redrawn in dark grey at low opacity so it reads as board texture rather than a starfield.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Diegetic HUD marker** | The idle loot object is still a small glowing cube | The same 16px core with a halo ring, recoloured magenta on grey; hover scales the halo 1.8x |
| **HUD deployment** | The panel arrives from the marker rather than sliding in | The same .unfold-enter keyframes (scale 0.65 plus 12px translate plus 5px blur, 0.26s, 1.25 overshoot) over a grey stage |
| **Alarm-colour accent** | A light console still needs one loud colour | Every accent that is yellow or violet in the dark build becomes #e50058: active tab, marker core, badges, button hover sweeps |
| **Inverted contrast** | Legibility on a mid-grey surface | Body copy and borders move to #0f1013; the primary confirm button is a solid black face with white label rather than an outlined neon face |
| **Terminal readout** | Machine output that never stops printing | The barcode stream is regenerated on the same timer, drawn in ink on grey instead of glowing yellow on black |
| **Pixel ornament** | Chunky low-resolution sprites used as UI ornaments | The 3x3 4px .pixel-glyph grid is kept; cells are grey, black or magenta instead of yellow, violet and off |
| **Audio feedback** | A console that clicks as it deploys | The same WebAudio oscillator set (triangle sweep on deploy, sine on collapse, square blip on hover, sawtooth on action) - identical to the dark build |
| **Status signalling** | Footer telemetry needs a 'healthy' tell | The footer LINK indicator uses a small emerald-500 dot for the OK state, a green that is not part of the documented grey-and-magenta palette |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Telemetry Header** | The sticky <header>: ink status square, the CYBER_SYS // LIGHT_HUD wordmark, and the three variant tabs (#tab-v1 to #tab-v3) styled black-on-grey with a magenta active state. |
| `CMP-02` | **Audio & Loot Controls** | The right cluster: #soundToggle (black pill with ON/OFF label) and the CYCLE LOOT button, the only magenta-outlined control in the header. |
| `CMP-03` | **Resting Loot Marker** | The idle 16px square plus halo that each variant shows before deploy; magenta core on grey in every variant. |
| `CMP-04` | **Horizontal Dock (VAR 01)** | Target box with [1] tag and crosshair ticks, pixel-glyph connection stepper, item title bar, and the grid-cols-3 ADD / SAVE / SWAP row where one button is filled black. |
| `CMP-05` | **Matrix HUD (VAR 02)** | The wide frame with a 12-column grid: stacked buttons either side of a reticle viewport, plus the barcode footer reading SYS_ENC: ACTIVE. |
| `CMP-06` | **Vertical Item Card (VAR 03)** | Compact vertical stack with a 36x36 dashed target frame, ITEM_SPEC header and three full-width action rows carrying +LINK, .DAT and <> hints. |
| `CMP-07` | **HUD Action Button** | The reusable .hud-action-btn: grey face, 1px ink border, and a ::before sweep that fills from left to right in magenta on hover. |
| `CMP-08` | **Pixel Glyph** | The 3x3 cell sprite used as corner ornament across all three variants. |
| `CMP-09` | **Barcode Ticker** | The regenerated bar, double-bar and colon string in the variant-2 footer, drawn in ink on the grey panel. |
| `CMP-10` | **Action Toast** | The fixed bottom-centre confirmation with a magenta left edge and pulsing dot, auto-dismissed after 2400ms. |
| `CMP-11` | **Data Shard List** | The variant-specific inventory rows (the first entry reads ARASAKA ICE BREAKER), each a click target that pushes its name and code into the footer and toast. |
| `CMP-12` | **Telemetry Footer** | Sticky footer with LINK: OPTIMAL and its emerald dot, FREQ, the current item name, GRID readout and CYBER_SYS_2026. |

---

## Reference Material

Built from the prompt alone; no external reference images are archived for this theme.

---

## Files

- `index.html` — The complete light HUD: header, three variant containers on one stage, toast, footer, and the script block with SFX, inventory data, variant switching and the barcode ticker.

---

## Notes

- Split out from `cyberpunk_ui` so each theme folder holds one palette family; the dark build is the original, this is the light retune.
- The light build keeps the dark build's cyan-free grey palette but the footer OK dot is Tailwind emerald-500, a green outside the documented tokens.
- Switching variants resets the chosen panel to its resting marker, same as the dark build, so a variant tab click always costs you a second click to deploy.
- The prompt recorded for this folder is shared with `cyberpunk_ui`; it describes the neon-on-void build, so treat the light palette here as the deliberate divergence.
