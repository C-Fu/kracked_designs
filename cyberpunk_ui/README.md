# Cyberpunk HUD Inventory Interface (Dark Mode)

A neon-on-void loot inventory HUD in three deployable layouts, translating the in-game diegetic pop-up from the archived motion clips into a set of isolatable panels.

---

## Original Prompt

> Generate a cyberpunk HUD inventory interface for a game or film-grade product, using a neon yellow and violet palette on a near-black void. Pack the screen with telemetry and slot detail, and keep every panel visually distinct so components can be isolated for AI reference.

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

Built from three short screen-capture clips of a game's loot HUD, archived under references/. The clips show the HUD arriving on demand rather than sitting in a fixed layout.

---

## Design Language & System

The build borrows the diegetic game HUD tradition: the interface is an object inside the world, not a website chrome around content. Nothing is permanently on screen. The page opens on an empty stage with a single glowing square (the 'loot entity node'); clicking it deploys one of three tactical panels with a springy blur-out unfold, and the close button folds it back into the square. That is the governing idea - the inventory is a summoned instrument that collapses to a marker when idle.

The visual grammar is terminal-pixel cyberpunk rather than glossy sci-fi. Panels are flat slabs of #1f1b2b with one-pixel #332d47 borders, lit from nowhere by yellow and violet glows, and seeded with a 16px/32px grid of hairlines and a violet radial vignette. Accents are deliberately binary: yellow (#ffee00) means 'live, selected, confirmable' and violet (#b026ff) means 'slot, frame, hazardous'. The same two colours carry the whole page, so a single swap of --neon-yellow and --neon-purple would reskin the entire mockup.

### Colour Tokens

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Void | `#0a0910` | body background (--bg-dark) and the inner viewport boxes in variants 2 and 3; the darkest value on the page |
| Deployed Surface | `#14121d` | the deployed variant-2 frame, the 24x24 target boxes and the toast body (--bg-surface) |
| Panel Slate | `#1f1b2b` | title bars, the ADD/SAVE/SWAP button faces and the sound toggle (--panel-slate) |
| Panel Border | `#332d47` | every 1px structural border, plus the header and footer hairlines (--panel-slate-border) |
| Neon Yellow | `#ffee00` | selected tab, the pulsing core square, tag badges, the barcode ticker, the active footer dot (--neon-yellow) |
| Neon Violet | `#b026ff` | target frames, connection stepper, the [ULTRAVIOLET_V2] badge, hover-sweep gradient start (--neon-purple) |
| Muted Text | `#8b85a1` | unselected tabs, metadata labels, the disabled audio icon, footer telemetry (--text-muted) |

### Type

JetBrains Mono 400/600/700/800 is the body face, falling back to Space Mono; both are loaded from Google Fonts and nothing else is used. The character is set by extreme weight contrast and tracking rather than by size: labels are 11px with tracking-wider to tracking-widest, item names are font-black, and the footer sits at 11px. Two display tricks carry the identity - the barcode ticker (font-size 11px, font-weight 900, letter-spacing -1px, line-height 0.8) which reads as machine output, and drop-shadow glows on yellow text (drop-shadow-[0_0_6px_rgba(255,238,0,0.4)]) that make the type look emissive rather than inked.

### Density & Materials

Density is enterprise: three variant layouts pack a target viewport, a two-pixel connection stepper, a title bar, a three-column action grid and an accent glyph into the deployable area, and the header carries three separate control clusters (variant tabs, audio toggle, loot cycle). Negative space exists only in the empty resting stage, and that is the point - the void is where the cube sits.

The material cues are digital rather than physical: no rounded corners anywhere, no shadows except coloured glow (0 0 14px var(--neon-purple-glow)), and no texture except the procedural background. The tech-bg combines a violet radial gradient, a 32px dot lattice in yellow at 12% and a 16px hairline grid at 2.5% white. Where the interface wants to feel physical it uses a 3x3 grid of 4px squares (the .pixel-glyph), the nearest thing this theme has to a material.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Diegetic HUD marker** | The loot object exists in the world as a small glowing cube with a soft halo | The resting state is a 16px #ffee00 square with box-shadow 0 0 12px, inside a 40px .resting-halo border that scales 1.8x and turns yellow on hover |
| **HUD deployment** | The panel appears from the object rather than sliding in from a screen edge | toggleDeploy() runs the .unfold-enter keyframes: scale(0.65) translateY(12px) blur(5px) to scale(1.02) then scale(1), in 0.26s with a 1.25 overshoot cubic-bezier |
| **Target acquisition reticle** | The item slot is framed by corner marks and crosshair lines | 24x24 and 36x36 boxes with border-2 border-[#b026ff] and four 8px L-shaped yellow corner ticks; variant 2 adds a full-width and full-height violet hairline plus a .spin-slow 44px square rotating once every 10s |
| **Sci-fi terminal readout** | Machine output that never stops printing | The footer of variant 2 holds #barcodeStream, a string of ||| and : characters rewritten every 350ms by setInterval from a fixed character set, styled at -1px letter-spacing and 900 weight |
| **Pixel-art iconography** | Chunky low-resolution sprites used as UI ornaments | .pixel-glyph is an inline-grid of 3x3 cells at 4px with a 1.5px gap; individual cells can be yellow, .purple or .off, so a single component draws any 3x3 sprite from markup |
| **Neon tube lighting** | Emissive accent colours bleeding onto the surface | Accents are always paired with a same-hue box-shadow (0 0 8px var(--neon-yellow)) or text-shadow, and the action buttons gain 0 0 14px violet plus a 6px white inset glow on hover |
| **Game menu mode switch** | Top-level screens are selected, not navigated to | Three tabs (VAR 01 HORIZONTAL, VAR 02 MATRIX, VAR 03 VERTICAL) swap sibling containers via .hidden and restyle themselves in JS; switching always resets the chosen variant to its resting cube |
| **Analog audio feedback** | A HUD that clicks and chirps as it deploys | playSfx() builds oscillators per event: deploy is a triangle sweep 320Hz to 1750Hz, collapse a sine 1100Hz to 220Hz, hover a 35ms square blip, action a sawtooth sweep 680Hz to 1450Hz |

---

## Key Features & Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Telemetry Header** | The <header> with backdrop-blur: a yellow status square, the CYBER_SYS // DARK_HUD wordmark and a violet [ULTRAVIOLET_V2] badge, then the three variant tabs (#tab-v1 to #tab-v3). |
| `CMP-02` | **Audio & Loot Controls** | The right-hand cluster of the header: #soundToggle (toggles soundEnabled and swaps the label between ON and OFF) and the violet CYCLE LOOT [<->] button that calls cycleItemData(). |
| `CMP-03` | **Resting Loot Marker** | The .resting-marker cube every variant starts on. Variant 1 uses a violet halo with a yellow core, variant 2 a yellow halo with a violet core, variant 3 a small yellow halo. |
| `CMP-04` | **Horizontal Dock (VAR 01)** | A 24x24 target box with a [1] tag and crosshairs, a two-block .pixel-glyph connection stepper, an item title bar and a grid-cols-3 ADD / SAVE / SWAP button row. |
| `CMP-05` | **Matrix HUD (VAR 02)** | A 440px-wide frame around a 12-column grid: two stacked buttons left, a 122px viewport centre with the rotating reticle, two buttons right, and a barcode footer reading SYS_ENC: ACTIVE. |
| `CMP-06` | **Vertical Item Card (VAR 03)** | A 60-parameter-wide vertical stack: 36x36 target frame with dashed inner square, ITEM_SPEC header, and three full-width buttons that each carry a right-aligned hint (+LINK, .DAT, <>). |
| `CMP-07` | **HUD Action Button (.hud-action-btn)** | The reusable button: a slot-coloured face with a 1px border, a ::before pseudo-element that grows from 0% to 100% width on hover in 0.16s, draining a violet (or .btn-yellow gold) gradient behind the label. |
| `CMP-08` | **Pixel Glyph (.pixel-glyph)** | The 3x3 4px-cell sprite used as corner ornament in all three variants; cells are toggled by the span classes (plain, .purple, .off). |
| `CMP-09` | **Barcode Ticker (#barcodeStream)** | The procedural barcode line in variant 2, regenerated every 350ms from the characters |, ||, |||, space, : and ! and set in glowing yellow. |
| `CMP-10` | **Action Toast (#toastMessage)** | A fixed bottom-centre toast with a 4px yellow left border, a pulsing dot and an opacity/translate-y transition, dismissed after 2400ms; every action, deploy and loot cycle reports through it. |
| `CMP-11` | **Telemetry Footer** | The sticky footer: LINK: OPTIMAL with a pulsing dot, FREQ: 894.15 GHz, the current item name in #footerItemName, the violet GRID: 0x8F // ULTRAVIOLET readout and CYBER_SYS_2026. |

---

## Reference Material

- `cyberpunk_ui/references/threadsdownloader.com_4dd462_1.mp4` — Motion clip of the HUD being summoned over a game world; source of the horizontal dock layout.
- `cyberpunk_ui/references/threadsdownloader.com_4dd462 (1)_1.mp4` — Motion clip matching the wide matrix variant with the reticle viewport and barcode footer.
- `cyberpunk_ui/references/threadsdownloader.com_4dd462 (2)_1.mp4` — Motion clip matching the compact vertical item card.

---

## Files

- `index.html` — The full dark HUD: header, one stage holding all three variant containers, toast, footer, and a script block with the oscillator SFX, the four-item inventory array, variant switching and the barcode ticker.

---

## Notes

- The light build of the same HUD lives in `cyberpunk_light_ui`; it is a separate theme with its own magenta accent, not a toggle inside this page.
- The three reference clips are video, not stills. Viewers that cannot play MP4 in GitHub's file preview will need to download them.
- The 'AUDIO: ON' state is the default but no AudioContext exists until the first hover or click, because browsers block autoplay; the first sound on moving the mouse over any button is expected.
- Sample telemetry (FREQ: 894.15 GHz, GRID: 0x8F) is decorative and frozen; only the item name, code and footer name change on CYCLE LOOT.
