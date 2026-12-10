# Steampunk Instrument Console

A single-page, interactive Victorian instrument cabinet: four needle gauges fed by one lever model, a gear train whose speed follows the levers, a roman-numeral chronometer with a pendulum brake, a steam-valve slider with a pressure alert, a Morse telegraph key that writes its decoded words onto paper tape, a pipe network with two flow valves, and engraved plaques that spotlight their instruments - all in aged ledger paper, brass rules and sepia ink. Every control is a real HTML control with keyboard semantics; the machinery is simulated and nothing is actually pressurised.

---

## Original Prompt

> "Generate a Victorian steampunk instrument cabinet as one self-contained HTML page: needle gauge clusters, a lever bank driving the gauges and a gear train, a roman-numeral chronometer, a steam valve slider, a Morse telegraph key with paper tape, a pipe network with flow valves and engraved plaque navigation, in aged ledger paper and brass with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one engraved control desk, read top to bottom: a dark leather masthead plaque, then an asymmetric cabinet grid whose left column holds the gauges, the lever bank and the gear train while the right column holds the chronometer, the steam valve, the telegraph and the plaque legend, and a pipe-network strip across the foot. Surfaces are aged ledger paper with brass hairline rules and slightly eased plate corners; ornament is always subordinate to the readouts - brass appears only on frames and dial bezels, and every number is sepia ink on paper. All state lives in one page-memory model: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#E9DCC3` | Aged ledger paper: the page ground, the tape well and the alert well; also the engraved label colour on the dark leather masthead. |
| `surface` | `#F5EBD7` | Fresh card stock: the instrument bays, dial faces and the confirmation card. |
| `border` | `#6B4A2F` | Leather brown: engraving outlines, bay rules, dial ticks, pipe runs and control outlines. |
| `text` | `#2B1D12` | Sepia ink: headings, prose, values and lever labels; also the ground of the one dark leather masthead panel. |
| `textMuted` | `#5A3F26` | Faded ink: captions, helper lines, units and resting lever handles. |
| `accent` | `#6E3F1F` | Copper: gauge needles, active lever handles, valve thumb, gear teeth, the single primary CTA fill and the dial hubs. |
| `accentAlt` | `#2F5D5A` | Patina: the focus ring, the alert and destructive role (alert heading and control outlines), flowing pipes, the chronometer second hand and the release-confirm outline. |
| `radius` | `3px` | Slightly eased plate corners on bays, buttons and wells. |
| `fontSans` | `"IM Fell English", Georgia, serif` | Ledger prose, readouts, tape and control labels. |
| `fontMono` | `Cinzel, Georgia, serif` | Engraved plate labels, numerals, headings and the masthead. |

In-page non-token colours: the brass gradient stops `#B08D57 → #E0C48A → #7A4B2A` (decorative frames, dial bezels and engraved rules only - never text), oxide red `#8A2B1D` (the gauge red-line band: an ornament fill, never text), and translucent white for the steam puff.

The destructive/alert role is resolved deliberately: `accentAlt` (patina) carries it for alert text and control outlines - 5.47:1 on the background, the engine-measured focus pair - while alert body copy stays `text` on paper (12.03:1 on background, 13.79:1 on surface). The gauge red-line band is decorative only and carries no text. The `Emergency Release` confirmation is text-led: its word, a 2px `accentAlt` outline, a diagonal hatch and a warning glyph identify the `Release` control, and `Cancel` is the plain alternative.

### Type

Two families in two weights only (400 and 600). Cinzel carries everything engraved - plate labels, gauge captions, section headings and the masthead - while IM Fell English carries the human voice: prose, tape text and readouts. Exactly four sizes are used: a 13px plate label (Cinzel 600), a 16px ledger body (IM Fell English 400), a 22px section engraving (Cinzel 600) and a 34px masthead (Cinzel 600, dropping to 22px at 320px). Line-heights are 1.3 for labels, 1.5 for body, 1.2 for engravings and 1.15 for the masthead; nothing renders below 13px.

### Density & Materials

Consumer density: generous bay padding, one instrument per plate, and hairline rules instead of nested boxes. The materials are aged paper, brass, copper, patina and one dark leather panel. The theme's effect vector is `box { bevel, rounded } + grain { noise: 0.05, vignette: 0.10 }` - a bevelled plate edge and a light paper grain, both inside their caps. Every animated region honours `prefers-reduced-motion`: the gears stop, the steam fades instantly and transitions collapse.

---

## Visual & Material Translation

| Victorian instrument element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Pressure gauge | Brass bezel, paper dial, red-line band, sweeping needle | A `role="meter"` dial whose needle angle is `-120° + value% × 240°`, with the value always written out in text under it. |
| Lever bank | Polished handles on slotted quadrants | Three buttons that cycle positions 0-3, each exposing `aria-pressed` and its position in words. |
| Gear train | Interlocking toothed wheels | An inline SVG pair that spins with a duration derived from RPM, and rests when the levers are down. |
| Chronometer | Roman numerals, three hands | A live SVG clock with a `<time>` text equivalent and a pendulum brake that stops and restarts the one interval. |
| Steam valve | Needle valve with a graduated wheel | A real labelled range input that raises pressure; past 80 a puff animates and the hiss indicator lights. |
| Telegraph | Brass key and paper tape | A hold-to-key button that records dots and dashes, decodes `SOS`, `CQ` and `OK` after a pause, and writes them to a capped tape. |
| Pipe network | Riveted pipes and stopcocks | Two valve-wheel buttons that toggle flow classes, glowing the pipes and raising the pressure dial by five. |
| Engraved plaques | Screwed nameplates | Buttons with `aria-controls` that spotlight and scroll to their instrument. |

This is a design study, not a reproduction: the Victorian vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // GAUGE_CLUSTER` (Gauge cluster)**
   - Four brass-bezelled dials - pressure, temperature, vacuum and revolutions - each a `role="meter"` with `aria-valuemin/max/now` and a visible text readout; needles ease to their angle over 400ms.

2. **`CMP-02 // LEVER_BANK` (Lever bank)**
   - Three lever buttons that cycle 0-3 with `aria-pressed` and spoken position, driving every gauge and the gear speed from one state model; the `Emergency Release` trigger opens a text-led confirmation.

3. **`CMP-03 // GEAR_MECHANISM` (Gear mechanism)**
   - An inline SVG gear pair whose rotation duration follows RPM and stops at rest; it is `aria-hidden` ornament, with the speed written out beside it.

4. **`CMP-04 // CHRONOMETER` (Chronometer)**
   - A roman-numeral clock at the live time with hour, minute and patina second hands, a `<time>` text equivalent, and a pendulum button that freezes and resumes the single interval.

5. **`CMP-05 // PIPE_NETWORK` (Pipe network)**
   - Two valve-wheel buttons with `aria-pressed`; an open valve glows its pipe patina with a 3s dash flow and adds five to the pressure dial, and the strip reports the combined state in words.

6. **`CMP-06 // TELEGRAPH_KEY` (Telegraph key)**
   - A hold-to-key button (pointer, Enter or Space) that records a dash over 250ms or a dot on release; after 900ms of quiet a small table decodes `SOS`, `CQ` or `OK` onto a 40-character tape, unknown sequences become `?`, and the tape is an `aria-live` region with a clear control.

7. **`CMP-07 // ENGRAVED_PLAQUES` (Engraved plaques)**
   - Seven nameplate buttons with `aria-controls` that scroll to and spotlight their instrument, flashing its frame once - the page's legend.

8. **`CMP-08 // STEAM_VALVE` (Steam valve)**
   - A labelled range input that raises pressure with a text readout; above 80 the steam puff animates and the hiss indicator lights, `Release Steam` is the one primary CTA, and past the red line a patina-outlined alert explains the state.

9. **`CMP-09 // MASTHEAD_PLAQUE` (Masthead plaque)**
   - The cabinet's single `h1` on the one dark leather panel: the title, the console number and the roman date, framed by a brass rule with the engraved label in paper on ink.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file console: markup, dial and gear SVG, cabinet CSS and the inline state script.

---

## Notes

- The instruments are simulated: gauge readings, pressure, gear speed, clock hands and tape decodes are fictional, held in page memory and driven only by the controls; the page never claims real machinery.
- The empty state is reachable: the tape reads `The tape is blank. Key a message.` until the first word is decoded, and returns to it when cleared.
- `Emergency Release` is confirmed, never immediate: `All levers drop to zero. Proceed?` with `Cancel` and a hatched `Release` control; Escape cancels, focus moves to the confirm on open and back to the trigger on close.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
