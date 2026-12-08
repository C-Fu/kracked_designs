# VECTRA // TREAD — CARBON & PHOSPHOR 2026

An interactive promotional landing page mockup for an industrial breakbeat / kinetic post-punk music band, engineered from the surface textures, structural layering, and color palette of technical footwear materials.

---

## Original Prompt

> These are reference images of part of a shoe. Use this reference to create an interactive html mockup for a promotional landing page of a music band.

---

## Key Features & Material Translations

1. **Material-Inspired Color & Texture System**:
   - **Translucent Outsole Rubber (`#D6E2BE` / `#B9CA99`)**: Used for raised interactive buttons, the vinyl pressing, and the full-bleed hero herringbone visualizer.
   - **Technical Knit Mesh & Fused Overlays (`#B4BAB8` / `#8D9391`)**: Procedural CSS micro-perforated mesh and diagonal TPU-ribbed panels frame the hero and EP deck.
   - **Woven Carbon-Fiber Shank Plate (`#121514` / `#1C201E`)**: 3K diagonal twill carbon panels anchor the synthesizer chassis, tour spec headers, and VIP dispatch console.

2. **Studio Daylight vs. UV Phosphor Mode Toggle**:
   - Switch between crisp daylight studio materials and bioluminescent **532nm UV Phosphor Glow (`#B8FF66`)** in the top navigation bar.

3. **Interactive Herringbone Sound-Wave Canvas**:
   - Move your cursor or touch across the hero canvas to warp and illuminate the molded herringbone tread grooves in real time.

4. **Live Web Audio API Synthesizer & 4-Track EP Player**:
   - Synthesizes real sub-bass kicks, metallic percussion, and resonant saw/square basslines directly in your browser across 4 tracks (*Herringbone*, *Carbon Shank*, *Phosphor Glow*, *Synthetic Weave*) with live EQ bars and a real-time lowpass filter slider.

5. **Sneaker Spec-Label Tour Dates & Pass Generator**:
   - Interactive tour cards open a boarding pass reservation modal with tier selection, ticket quantity controls, and serial barcode generation.

### Isolated UI Components

Each row is individually addressable: the identifier names the region of the page, not just a style.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Sticky Telemetry Header** | The sticky header: brand mark, chevron SVG, desktop nav and the phosphor-toggle slot. |
| `CMP-02` | **UV Phosphor Toggle Switch** | #phosphorToggle/#phosphorIndicator/#phosphorLabel/#phosphorBadge. |
| `CMP-03` | **Herringbone Hero Canvas** | #hero canvas warped and lit by the pointer with the #cursorTelemetry readout. |
| `CMP-04` | **Hero Centerpiece CTA** | The centrepiece title block and #heroPlayTrigger with #heroPlayIcon/#heroPlayText. |
| `CMP-05` | **Synth Deck Chassis** | #audio-lab carbon/mesh deck with #activeTrackTitle/#activeTrackSpec/#audioStatusBadge. |
| `CMP-06` | **Tread-Groove EQ Bars** | The JS-generated bars in #eqContainer. |
| `CMP-07` | **Transport Controls & Scrubber** | #prevTrackBtn/#playPauseBtn/#nextTrackBtn, #trackScrubber and #timeElapsed/#timeTotal. |
| `CMP-08` | **Filter Cutoff Slider** | #filterSlider with #filterValueLabel. |
| `CMP-09` | **EP Tracklist Rows** | #trackListContainer rows. |
| `CMP-10` | **Tour Spec Cards** | #tourGrid cards that open the reservation pass. |
| `CMP-11` | **Tread-Spec Merch Showcase** | The vinyl LP, mesh tour shell and carbon lyric monolith merchandising blocks. |
| `CMP-12` | **VIP Spec-Tag Form & Badge** | The #vipForm fields and #vipBadgeOutput/#vipBadgeTitle/#vipBadgeSub. |
| `CMP-13` | **Ticket Reservation Modal** | #ticketModal: tier buttons, #ticketQty, #ticketTotalPrice, #modalSerial barcode, #confirmTicketBtn and #closeModalBtn. |
| `CMP-14` | **Spec Toast Notification** | #specToast with #specToastMessage. |

---

## Design Language

The page is a materials board that learned to play music. The canvas is cool grey, the type is industrial and tightly set, and every section is a "spec label": a bordered plate with a technical heading, a monospace measurement and a rubber or mesh texture. Nothing is soft. Buttons are raised like molded outsole, panels are seamed like fused overlays, and the only moving art is the hero canvas, where a herringbone tread pattern responds to the cursor and a full-bleed visualiser pumps in time with the synth. The footwear vocabulary is not referenced, it is used: herringbone tread becomes an EQ, a carbon shank becomes a synthesizer chassis, and a translucent outsole becomes a vinyl record.

The palette is split between rubber and carbon. The pale translucent greens and greys of the sole dominate the light sections; the near-black carbon greens dominate the "hard" surfaces, the synth deck and the VIP console. The phosphor is a single UV-ink accent that only exists in phosphor mode, which is what makes the toggle feel like turning on a blacklight rather than switching a theme. The page has zero external images and draws every texture with CSS gradients, so the shoe appears only as texture, never as a photograph.

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Translucent Rubber | `#D6E2BE` | Raised buttons, the vinyl pressing and the herringbone visualizer ground. |
| Outsole Shadow | `#B9CA99` | The deeper tone inside the same rubber gradients and tread grooves. |
| Fused Mesh | `#B4BAB8` | Body background and the technical mesh panels that frame the hero and EP deck. |
| Fused Overlay | `#8D9391` | Secondary mesh, TPU ribbed panels and muted labels. |
| UV Phosphor | `#B8FF66` | The phosphor-mode accent: glowing strokes, active readouts and hover highlights. |
| Carbon Plate | `#121514` | The synth chassis, tour spec headers and the monolith. |
| Carbon Twill | `#1C201E` | The lighter diagonal of the 3K twill pattern across every carbon surface. |

**Typography.** Inter carries the interface and body copy, JetBrains Mono carries BPM, durations, measurements and serial numbers, and Syne supplies the blocky promotional display used for the wordmark and section headlines. The mix is deliberately the opposite of the music-poster cliché: the type is quiet and the materials are loud.

**Density.** Consumer and editorial: large hero, breathing room around the deck, then dense information in the spec tables, tour cards and merch cards. Depth comes from thin inset and outset shadows and seams, plus procedural CSS patterns (mesh dots, diagonal ribs, twill) rather than imagery.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Herringbone outsole** | Raised chevron grooves in translucent rubber | The hero canvas draws the same chevron and warps and lights it under the cursor; the motif also repeats as an `EQ` equalizer and as a subtle background pattern on cards |
| **Molded translucent rubber** | Pale green, slightly milky, with soft edges | Button and panel fills using the rubber gradient, with a top highlight and a bottom seam |
| **Woven technical mesh** | Fine grey weave with a directional grain | The `fused mesh` panels as repeated radial-gradient dots and diagonal `TPU` ribs on the hero and deck panels |
| **Glossy 3K carbon twill** | Near-black with a glossy diagonal weave | The carbon panels behind the synth and in the merch monolith, drawn as a repeating linear-gradient twill |
| **Color-shift upper** | Iridescent blue-green-red sheen on the upper | The phosphor mode's bioluminescent accent, used for glowing strokes and live readouts when the UV toggle is on |
| **Spec label and barcode** | Tiny type on a technical sticker | Every section header is a spec plate with a monospace code, and the boarding pass generates a `modalSerial` barcode |
| **Tour / sizing label** | A printed card with a title, a date code and a tier | Tour cards shaped like size labels that open a reservation pass with a `modalDateCode` and tier selector |

---

## Reference Material

All seven references live in `shoes_ui/references/`:

- `shoes_ui/references/vectra-texture.png`: a tight crop of the herringbone outsole, from which the chevron tread and the milky rubber colour are taken.
- `shoes_ui/references/vectra-detail-a.jpg`: the outsole from below, full-length, showing the herringbone bands, the black rubber inserts and the Jumpman mark.
- `shoes_ui/references/vectra-detail-b.jpg`: the woven grey mesh upper against a moulded sole wall, the source of the mesh and seamed-panel textures.
- `shoes_ui/references/jordan-triangle-pf.webp`: the full side profile of the shoe.
- `shoes_ui/references/jordan-triangle-pf-a.png`: a close crop of the iridescent colour-shift upper, the mesh quarter panel and the black lacing.
- `shoes_ui/references/jordan-triangle-pf-b.png`: another angle of the colour-shift upper with the woven mesh and the moulded midsole.
- `shoes_ui/references/jordan-triangle-pf-c.png`: the heel crop, showing the rainbow collar, the "JORDAN" heel tab and the translucent outsole edge.

---

## Files

- `index.html` — Single-file interactive HTML/CSS/JS promotional landing page mockup.
- `README.md` — Project overview, original prompt, and material design documentation.
- `shoes_ui/references/vectra-texture.png` — Herringbone outsole crop.
- `shoes_ui/references/vectra-detail-a.jpg` — Full-length outsole from below.
- `shoes_ui/references/vectra-detail-b.jpg` — Woven mesh upper and moulded sole wall.
- `shoes_ui/references/jordan-triangle-pf.webp` — Full side profile of the shoe.
- `shoes_ui/references/jordan-triangle-pf-a.png` — Iridescent upper, quarter panel and lacing crop.
- `shoes_ui/references/jordan-triangle-pf-b.png` — Colour-shift upper and midsole, second angle.
- `shoes_ui/references/jordan-triangle-pf-c.png` — Rainbow heel collar and translucent outsole edge.