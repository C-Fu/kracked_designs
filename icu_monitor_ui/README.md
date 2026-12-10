# ICU Patient Monitor

A single-page, interactive bedside ICU multiparameter monitor: an ECG lead-II trace with rhythm, sweep-speed and gain controls, a SpO2 plethysmograph and a respiration waveform, a large-numeric vitals grid, editable alarm limits, a sticky alarm status bar with a 120-second silence countdown and acknowledge, a 30-minute min/max trend graph and an infusion pump panel with a rate stepper and a two-step stop confirm, all on a clinical navy surface with a faint monitor glow.

---

## Original Prompt

> "Generate a bedside ICU patient monitor as one self-contained HTML page: ECG, SpO2 pleth and respiration waveforms with large numerics, editable alarm limits, an alarm status bar with a silence countdown, a trend graph and an infusion pump panel on a clinical navy surface, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a bedside monitor bezel: a clinical navy screen ground, slate-grey instrument panels rounded like a modern patient monitor, monospaced numerics in phosphor green and pulse-oximetry blue, and a thin waveform graph paper behind every trace. Each major region is an explicit instrument panel with a stencilled title, so the page reads as one device assembled from nine separable modules rather than a web app. Everything is simulated in page memory; the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#06090C` | Screen ground, waveform wells, page background. |
| `surface` | `#14181C` | Monitor bezel, numeric tiles, pump table, alarm bar fill. |
| `border` | `#5A6B78` | Panel outlines, tile borders, grid rules, table rules. |
| `text` | `#F2F6F8` | Numeric values, labels, headings. |
| `textMuted` | `#A3B1BC` | Units, scale ticks, timestamps, captions. |
| `accent` | `#35E06A` | ECG trace, HR numeric, primary call-to-action, selected state. |
| `accentAlt` | `#38BDF8` | SpO2 trace and numeric, focus rings, secondary selected state. |
| `radius` | `12px` | Monitor bezel and tile corner rounding. |
| `fontSans` | `Inter, "Segoe UI", sans-serif` | Labels, patient header, prose. |
| `fontMono` | `"JetBrains Mono", Consolas, monospace` | Every numeric, waveform annotation, table cell. |

In-page non-token colours (documented, never theme tokens): EtCO2 yellow `#FACC15`, respiration white `#E8EEF2` and alarm red `#FF3B30`. Alarm red is reserved for active alarm fills and text that always carries a written severity label.

### Type

Inter carries the human voice of the interface (patient header, panel titles, labels, prose) in two weights only: 400 and 600. JetBrains Mono carries every number that can change - heart rate, saturations, pressures, table cells, slider readouts - in 400 and 700 with tabular numerals, so columns do not jitter as values update. Exactly four sizes ship: 10px micro-label (uppercase, `0.08em`), 12px unit/caption, 16px waveform and panel titles, and a 40px numeric display that scales to 28px below 640px. Nothing goes below 10px.

### Density & Materials

Enterprise density: nine instruments packed into one bedside column, separated by hairlines and 10px gutters rather than whitespace. The materials are flat clinical glass: matte navy panels, one-pixel slate rules, a faint green screen glow, and soft glows only on live indicators (the beat dot, alarm dots, waveform traces). The alarm bar is a sticky footer with a two-pixel border that turns alarm red only while an unacknowledged alarm is active.

---

## Visual & Material Translation

| Bedside monitor element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| ECG lead-II trace | Green continuous line over a faint graph-paper grid | Inline SVG path animated by one rAF loop via `stroke-dashoffset`; rhythm, speed and gain rebuild the trace. |
| Plethysmograph and respiration traces | Blue pulsatile curve; white slow wave | Separate fixed-width SVG viewBoxes in the same loop, each with its numeric docked at the well edge. |
| Large parameter numerics | High-contrast digits with units and colour roles | Monospace 40px display values (28px narrow), tabular numerals, limit flags in text, never colour alone. |
| Alarm limit dials | Per-parameter high/low mechanical stops | Native range sliders with `aria-valuetext`, a refusal message when high ≤ low, and breach flags on the tiles. |
| Alarm annunciator bar | Red bar with listed alarm text and silence/acknowledge keys | Sticky footer, `role="alert"` only while active, a 120-second silence countdown label and an acknowledge that clears the list but keeps the breach indicators. |
| Strip-chart trend | Compressed min/max history over a paper grid | SVG band plus median line per parameter with HR/SpO2/RR switches. |
| Infusion pump rack | Four-column pump table with rate steppers | Table with a sticky drug column on narrow screens, a ± rate stepper and a two-step stop confirmation. |
| Patient header plate | Name, bed, MRN, age, category, monitor id | Wrapping identity strip with a live clock and a simulated-physiology chip. |

This is a design study, not a reproduction: the clinical terminology is used for atmosphere and no real-world accuracy is claimed. It is not a medical device and gives no clinical advice.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // PATIENT_HEADER` (Patient header)**
   - Patient name, bed, MRN, age, category, monitor id, a simulated-physiology chip and a ticking clock.

2. **`CMP-02 // ECG_WAVEFORM` (ECG waveform)**
   - Lead-II trace with NORMAL/BRADY/AFIB/VFIB rhythm buttons, 12.5/25/50 mm/s speed and ×0.5/×1/×2 gain, plus the docked HR numeric.

3. **`CMP-03 // SPO2_PLETH_WAVEFORM` (SpO2 pleth waveform)**
   - Pulsatile plethysmograph that follows the rhythm's pulse rate, with the docked SpO2 numeric.

4. **`CMP-04 // RESPIRATION_WAVEFORM` (Respiration waveform)**
   - Slow impedance respiration trace with the docked respiratory-rate numeric.

5. **`CMP-05 // VITAL_NUMERICS` (Vital numerics)**
   - Six tiles (HR, SpO2, RR, NIBP, Temp, EtCO2) with units and colour roles; a breached parameter flips to alarm red with a HIGH/LOW text flag.

6. **`CMP-06 // ALARM_LIMITS_PANEL` (Alarm limits panel)**
   - High/low sliders per parameter with live summaries; a high limit at or below the low limit is refused with a named message; below 900px the groups become an accordion with one parameter expanded.

7. **`CMP-07 // ALARM_STATUS_BAR` (Alarm status bar)**
   - Active alarm list, the `SILENCE ALARM` primary action with a 120-second countdown, and `ACKNOWLEDGE`, which clears the list while leaving the breach indicators.

8. **`CMP-08 // TREND_GRAPH` (Trend graph)**
   - Thirty-minute min/max band plus median line, one parameter at a time (HR/SpO2/RR), with a scrollable tab row on narrow screens.

9. **`CMP-09 // INFUSION_PUMP_PANEL` (Infusion pump panel)**
   - Three-pump table with drug, rate, volume remaining and status; the pump-2 rate stepper updates volume remaining over accelerated simulated minutes, and `STOP` requires the two-step confirmation.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file ICU monitor: markup, instrument CSS and the inline waveform/state script.

---

## Notes

- `SILENCE ALARM` is the single primary call-to-action; every other control is a secondary instrument control.
- All physiology is simulated and labelled as such: the waveforms, numerics and infusion volumes are fiction for demonstration, and the page is a design study, not a medical device.
- The empty state is reachable: with no limit breached the alarm bar reads `NO ACTIVE ALARMS` with its body copy, and it returns whenever breaches clear or values recover.
- The waveform loop pauses when the document is hidden and under `prefers-reduced-motion` (the traces stay fully drawn as a static frame); the alarm bar still changes state by colour and text.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
