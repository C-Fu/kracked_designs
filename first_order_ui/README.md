# Star Wars Imperial & First Order Bridge Tactical Consoles

This repository contains interactive HTML/CSS/JS mockups and a modular UI component kit inspired by the Galactic Empire (*Return of the Jedi* / *The Empire Strikes Back*) and First Order (*Star Wars: The Last Jedi* — *Supremacy* Red Alert command pit and *Finalizer* high-contrast monochrome aesthetics) bridge consoles.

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