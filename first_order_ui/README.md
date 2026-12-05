# Star Wars Imperial & First Order Bridge Tactical Consoles

This repository contains interactive HTML/CSS/JS mockups and a modular UI component kit inspired by the Galactic Empire (*Return of the Jedi* / *The Empire Strikes Back*) and First Order (*Star Wars: The Last Jedi* — *Supremacy* Red Alert command pit and *Finalizer* high-contrast monochrome aesthetics) bridge consoles.

## Original Prompt

> Now do a Star Wars Empire UI UX html interface mockup for web elements. Take great care in the strong colors, box design, font style, etc

Of the four prompts below, this is the one `mockups.json` records for the theme; the other three are the refinements that produced the bridge console page and the component kit.

## 1. Prompts & Architectural Translations

### 1.1 Galactic Empire Bridge Tactical Console (ROTJ / ESB Spec 77-B)

#### Prompt

> Now do a Star Wars Empire UI UX html interface mockup for web elements. Take great care in the strong colors, box design, font style, etc

#### Key Highlights & Features of the Star Wars Imperial Bridge Console

1. **Asymmetric First Order / ROTJ Housing Design**:

   * Replicates the chamfered geometric bezel (`clip-path: polygon(...)`) with angled upper-left telemetry wings, recessed panel mounts, authentic imperial bolt fixtures, and status pill arrays (`CYAN`, `CRIMSON`, `AMBER`, `WHITE`).

   * Integrated authentic graphic elements directly from the reference sheet: the `▲▼▲▼▲▼` alternating chevron status dividers, the `▷──○──◁` coordinate tracker, and dynamic military telemetry barcode streams.

2. **Imperial Vector Visuals & Color Palette**:

   * High-contrast Imperial Crimson (`#ff1e38`), Deep Obsidian (`#08090b`), Console Slate (`#12141a`), Cyan indicators (`#3fe0d0`), and Amber alert accents (`#ff9f1c`).

   * Authentic SVG wireframe schematic of an **Imperial-II Star Destroyer / Dreadnought** with a rotating tactical radar beam sweep and concentric targeting reticles.

3. **Interactive Subsystem Targeting**:

   * Clickable tactical hardpoints on the Star Destroyer: **KDM Deflector Domes**, **Command Bridge Tower**, **Ventral Launch Hangar**, **Heavy Turbolasers**, and **Ion Engine Sublight Cluster**, each updating live target telemetry and vulnerability diagnostics.

4. **Tactile Bridge Audio Engine & Modes**:

   * Synthesizer (Web Audio API) generates iconic vintage bridge terminal blips, relay switch clicks, target lock-on hums, and the classic **Red Alert Klaxon** pulse (with audio mute toggle).

   * Interactive **Red Alert / Amber / Standard** battle condition states with bridge strobe feedback.

   * Interactive 12-key targeting numeric keypad, tactical mode switcher (`INTERCEPT`, `ORBITAL`, `HYPER`, `SURVEY`), and a toggleable CRT phosphor scanline overlay.

### 1.2 First Order Dual-Screen Bridge Tactical Console (Dark Red & Light White Modes)

#### Prompt

> Now do the Last Jedi's html mockup, dark version with the big red borders, and light version with the big white borders.

#### Key Architectural & Stylistic Details Matching *The Last Jedi*

1. **Both Distinct Themes with Instant Toggle**:

   * **Dark Red Border Mode**: Recreates the *Supremacy* bridge command pit under red alert with heavy glowing crimson borders (`#ff122b`), deep obsidian insets (`#140306`), and amber/cyan status pill accents.

   * **Light White Border Mode**: Recreates the pristine First Order aesthetic featuring thick, stark white chamfered frame borders (`#f0f4f8`), high-contrast dark chassis, and monochrome vector displays.

2. **Dual-Screen Layout & Vector Schematics (Faithful to Film Stills)**:

   * **Left Display**: The octagonal radar emitter hub firing an oscillating vector radar cone sweep across polar coordinate gridlines and range rings, complete with authentic `[ r00 - r0 ]` telemetry tags.

   * **Right Display**: The dual concentric target lock-on reticles with Aurebesh center glyphs (`OK`, `77`), dual satellite sensor rings, horizontal guide tracks, and the complex right-side polygon emitter basket.

   * **Center Pillar**: Vertical dividing column housing the authentic 8-indicator LED light array (white, cyan, alert red, and amber).

3. **Interactive Control Deck**:

   * Segmented lightbar banks, live barcode telemetry ticker, and interactive controls to cycle target locks, calibrate sensor velocity, manual radar ping targeting, and toggle battle alarm klaxons with Web Audio API sound synthesis.

### 1.3 Modular First Order UI Component Library

#### Prompt

> From this html mockup that you generated earlier, create another html mockup that splits the elements into typical UI components - buttons, boxes, etc. preserve the component's interactivity

#### Key Features & Material Translations

1. **Global Design System Header & Category Filter**:

   * Includes the First Order crest, live `DARK RED BORDER` (`#ff122b`) / `LIGHT WHITE BORDER` (`#f0f4f8`) theme switcher, Web Audio API synthesizer toggle, Battle Alarm klaxon, and instant category tabs.

2. **Buttons & Tactile Switches**:

   * Showcases `.tlj-btn` (`1.5px` solid theme border, dark slate `#0d0f15` substrate, `Share Tech Mono` 700 weight, full fill inversion on hover), `.tlj-btn.active`, glyph-suffixed action buttons (`CYCLE TARGET [↻]`), stateful multi-step toggles (`SWEEP FREQ`, `AUDIO`, `BATTLE ALARM`), and segmented switcher groups.

3. **Boxes, Housings & Frame Containers**:

   * Breaks out `.heavy-tlj-housing` (`4px` structural border with deep crimson/obsidian `#140306` substrate and dual outer/inset phosphor glow), `.outer-bezel-step` (`2px` trim), `.thick-cutout-border` (`3.5px` monitor aperture surround with inner white `2px` corner reticle brackets), recessed `SEC_01` hardware slots, and an interactive `.crt-monitor` card with a live `3px` scanline and `6px` RGB aperture grille toggle.

4. **Status Indicators, LEDs & Lightbar Banks**:

   * Interactive `.lightbar-pill` illuminated acrylic bar bulbs (`box-shadow: 0 0 8px currentColor` + inner specular highlight), `BANK_01`–`BANK_04` horizontal modules, and the 8-node vertical dividing pillar with machined slotted hardware fasteners.

5. **Vector Display Widgets & Telemetry**:

   * Standalone interactive **Octagonal Radar Emitter** (click anywhere for manual coordinate pings, pause/resume, or adjust sweep speed) and **Concentric Gyro Target Reticle** (lock/unlock counter-rotating `18s` CW / `12s` CCW sunburst rings and cycle core glyph codes), plus bracketed telemetry badges, live target readouts, and an optical barcode stream.

### 1.4 Unified Design System Specification (`galactic_empire_first_order_bridge_tactical_consoles_design_system.md`)

#### Prompt

> Now generate a complete DESIGN.md design system document for both the Imperial Bridge Tactical Console and First Order Bridge Tactical Console (this one for both light and dark mode)

#### Key Design System Architecture & Material Tokens

* **Color Tokens & Substrate Hierarchy**: Formalized CSS custom property architectures (`--emp-obsidian-black`, `--emp-crimson-core`, `--fo-red-border`, `--fo-white-border`) mapping CRT phosphor dispersion, chassis bevels, and multi-color hardware bulb states.
* **Typography & Micro-Copy**: Standardized `Orbitron` (display headers & registry stamps), `Rajdhani` (tactical controls), and `Share Tech Mono` (coordinate streams, bracketed tags `[ r00 - r0 ]`, procedural pipe barcodes, and directional chevrons `▲▼▲▼▲▼`).
* **Procedural Audio & CRT Shaders**: Documented the Web Audio API synthesizer ADSR envelopes (terminal beeps, relay clicks, radar sweeps, and klaxons) alongside the `3px`/`6px` linear-gradient CRT scanline overlay.

---

## Design Language

Both pages are one console family seen in two lights. Everything is built out of four materials: a nearly black chassis, a structural border that is either crimson or white, phosphor text on a screen, and small solid bulbs. No corner is rounded beyond 2px, no surface has a gradient softer than a bevel, and every control is a bordered rectangle that inverts when you touch it. The result reads as hardware from a film bridge rather than as a web app in a sci-fi costume: labels are bracketed, numbers are fraction-like, and the only animated things are sweeps, strobes and glows.

The two modes are not a light theme and a dark theme of one palette. They are two physical sets: the *Supremacy* command pit under red alert (a `4px` glowing crimson perimeter around burgundy-black plates) and a *Finalizer* station draped in stark white baffles (the same geometry with the border turned to `#f0f4f8`). The screens stay dark in both modes, so the theme switch changes the frame, never the phosphor.

The pages define no Tailwind theme extension; every colour below is a literal hex in the page stylesheet, and the TSDS document repeats the same values as named custom properties.

| Token | Hex | Used for |
| :--- | :--- | :--- |
| Crimson Core | `#FF122B` | The theme border, active fills, alert LEDs and the pressed state of every `.tlj-btn`. |
| Obsidian Plate | `#140306` | The dark-red chassis and bay ground under the crimson bezel. |
| Screen Black | `#07070A` | The interior of both display bays behind the radar and reticle vector art. |
| White Baffle | `#F0F4F8` | The light-mode perimeter border in place of crimson. |
| Chassis Grey | `#12151B` | The light-mode chassis and the secondary control shelf. |
| Cyan Link | `#3FE0D0` | Shield, hyperspace and confirmation indicators; the radar cone's cooler accents. |
| Alert Amber | `#FF9F1C` | Sub-system warnings, reactor heat and the amber pill in every lightbar bank. |
| Muted Slate | `#8D97AB` | Secondary labels, inactive LED sockets and the lighter of the bracket tags. |

**Typography.** Orbitron is the display face: wide, geometric, squared, used for headers and registry stamps. Rajdhani carries tactical controls and body copy, and Share Tech Mono carries every coordinate, bracketed tag, barcode and readout. All type is uppercase, and the smallest sizes are tracked out as if they were stencilled on a bezel.

**Density & Materials.** The console is dense and symmetric: a stepped top hood, two display bays divided by an eight-bulb pillar, then a tiered shelf of lightbar banks and buttons. Depth comes from layered box-shadows and inset borders rather than blur or translucency, so each plate looks like a separate machined block bolted to the one behind it. The only texture is the CRT layer: a repeating linear-gradient scanline and a vertical aperture-grille pattern, both at a few pixels, which give the screens their phosphor grain.

---

## Visual & Material Translation

| Reference Element | Visual / Material Attribute | UI System Translation |
| :--- | :--- | :--- |
| **Structural border** | A heavy perimeter that frames the whole console | `--theme-border-color` as a `4px` border with a matching outer glow, wired to `.heavy-tlj-housing` and toggled between `#ff122b` and `#f0f4f8` |
| **Chamfered plates** | Angled corners on panels and bezels | `.heavy-tlj-housing`, `.outer-bezel-step` and `.thick-cutout-border` stack `2px` and `3.5px` trims with clipped corners to form stepped monitor apertures |
| **Telemetry slots** | Recessed rectangles with small lamps above the screens | The stepped top hood: two inset slots either side of a centre row of palette pills in cyan, crimson, amber and white |
| **Octagonal radar hub** | Eight-sided emitter with concentric rings and a sweeping cone | `#radarVectorSvg` polar grid, range ticks and scan volume, driven by an oscillating cone and clickable pings |
| **Gyro reticles** | Concentric target rings with a central Aurebesh code | A pair of counter-rotating rings (`18s` clockwise, `12s` counter-clockwise) around a glyph that cycles between codes |
| **Vertical light pillar** | Eight lamps between the two bays | An eight-slot LED stack whose alert lamp pulses and whose cyan lamp confirms the data link |
| **Physical push buttons** | Squared keys that sink and flash when pressed | `.tlj-btn`: `1.5px` theme border, dark slate fill, mono label, instant inversion on hover and a `0.97` scale on press |
| **Film console barks** | Klaxons and terminal blips | The Web Audio oscillator engine behind the alarm button, with a mute toggle beside it |

---

## Key Features & Isolated UI Components

`index.html` is the component kit (title `First Order UI Component Kit // Design System Showcase`) and `bridge-console.html` is the Last Jedi console (title `First Order Bridge Tactical Console // The Last Jedi`). The sections below name the classes as they are spelled in the pages.

| ID | Component | What it is |
| :--- | :--- | :--- |
| `CMP-01` | **Theme Header & Mode Switch** | The First Order crest, `#btnRedMode` and `#btnWhiteMode`, the `#audioLed` audio toggle and `#klaxonBtn` alarm, all present in both pages. |
| `CMP-02` | **Component Category Filter** | Kit only: tabs that filter the showcase between buttons, boxes, indicators, widgets and telemetry. |
| `CMP-03` | **Tactile Button Library** | `.tlj-btn` in default, `.active`, glyph-suffixed, multi-step toggle and segmented group forms; the bridge console ships them as CYCLE TARGET, SWEEP FREQ, CALIBRATE SENSORS and the alarm trigger. |
| `CMP-04` | **Housing & Bezel Containers** | `.heavy-tlj-housing`, `.outer-bezel-step`, `.thick-cutout-border` and `.crt-monitor`, the four ways the system frames a block of content. |
| `CMP-05` | **Lightbar Banks & Pill Array** | `.lightbar-pill` bulbs in four banks, the eight-lamp centre pillar, and the stepped top hood of the bridge console. |
| `CMP-06` | **Octagonal Radar Emitter** | The left bay: polar grid, range ticks, oscillating cone, intercept marker and click-to-ping markers, with pause and sweep-speed controls. |
| `CMP-07` | **Concentric Gyro Reticles** | The right bay: two guided-ring decks, satellite targets, emitter basket and an animated oscilloscope path, with lock toggle and glyph cycling. |
| `CMP-08` | **Barcode Telemetry Strip** | `#barcodeStream`, the scrolling procedural pipe-barcode ticker with bracketed range tags. |
| `CMP-09` | **Command Toast** | `#toast`, a top-layer message that reports the last action instead of using `alert()`. |

---

## Reference Material

The theme archives no external images. Its only reference artefact is the design-system document that formalises the two consoles:

- `galactic_empire_first_order_bridge_tactical_consoles_design_system.md` in this folder: the Tactical Systems Design System (TSDS), covering typography, both colour palettes, chassis geometry, the component inventory, animation keyframes, the audio engine and a compliance matrix.

---

## Files

- `index.html`: the modular UI component kit. A global header with theme, audio and alarm controls, a category filter, then five showcase sections for buttons, boxes, indicators, vector widgets and telemetry.
- `bridge-console.html`: the *The Last Jedi* bridge console. Stepped hood, dual display bays around the light pillar, tiered control shelf and the procedural audio engine.
- `galactic_empire_first_order_bridge_tactical_consoles_design_system.md`: the TSDS document described under Reference Material.

---

## Notes

- `mockups.json` records only `index.html` and `bridge-console.html` for this theme and lists no reference images, which matches the folder.
- The Imperial console described in the first prompt and in section 3 of the TSDS is not shipped as a page here; the Imperial palette survives in the TSDS document and the First Order pages inherit its mono type and glyph language.
- The kit's cards carry no `data-component` attributes: the "clear separation" is done with headings, numbered showcase sections and the category filter, not with machine-readable tokens.
- The wording "Automated 12-key targeting numeric keypad" and "clickable tactical hardpoints on a Star Destroyer" in the lists above describe the Imperial console that the TSDS specifies, not elements present in `bridge-console.html` or `index.html`; neither page contains a keypad or a ship schematic.