# Watchmaker's Atelier

A single-page, interactive watchmaker's atelier and shop: a hero watch dial with a crown-position controller and live seconds, an exploded movement you can lift layer by layer, a caliber spec sheet, a timing-regulation bench with a balance inset and trace, a parts catalogue with availability filtering, a service-ticket counter that files numbered stubs with estimates, and a four-model collection gallery that redraws the hero dial - all on warm ivory paper with brass hairlines and generous negative space. Every control is a real HTML control with keyboard semantics; the atelier is simulated and no real watch is serviced.

---

## Original Prompt

> "Generate a watchmaker's atelier shop as one self-contained HTML page: a hero watch dial with a crown-position controller, an exploded movement diagram, a caliber spec sheet, timing-regulation dials, a parts catalogue, a service-ticket form and a collection gallery, on warm ivory paper with brass hairlines and generous negative space, with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one editorial atelier spread, read like a printed catalogue: a masthead with the house name, hours and in-page jump links, then an asymmetric hero where the large dial faces the spec sheet and crown controller; a full-width movement band follows, then the regulation bench and the parts drawers side by side, and the service counter closes beside the collection window. Surfaces are warm ivory paper with engraved brass hairlines, square corners and no shadows - separation comes from rules and negative space, never from elevation. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#F4EFE6` | Warm paper and page ground; also the label colour on accent fills. |
| `surface` | `#FBF8F1` | Cards, spec table, ticket form, callout wells. |
| `border` | `#8A7A66` | Hairlines, table rules, dial ring, control outlines. |
| `text` | `#2B2118` | Ink: headings, values, prose. |
| `textMuted` | `#6B5D4F` | Captions, secondary columns, units, engraver micro-labels. |
| `accent` | `#7A5A24` | Deep brass: primary CTA, section rules, selected segments, second hand. |
| `accentAlt` | `#1F3A34` | Deep green: focus ring, date window, destructive-confirm outline, selected gallery card. |
| `radius` | `0` | Engraved-plate corners - everything is square by design. |
| `fontSans` | `"Cormorant Garamond", Georgia, serif` | Display headings, prose, the dial's serif numerals. |
| `fontMono` | `"IBM Plex Mono", ui-monospace, monospace` | Caliber specs, part codes, ticket numbers, micro-labels with tabular numerals. |

In-page non-token colours: brass hairline `#B08D57` (decorative rules only - 2.7:1 on paper, never used for text), guilloché line `rgba(122, 90, 36, 0.22)` (dial texture), ruby jewel `#9B1B30` as a 6px dot with a white spec, and blued-steel hands `#2E4057`. Colour is never the sole carrier of meaning: the date window carries a numeral, the ruby is a jewel shape, and every status is written out in words.

### Type

Cormorant Garamond carries the human voice in two weights only (400 and 600): headings, prose and the dial numerals. IBM Plex Mono carries every number that can change - caliber data, part codes, ticket numbers, hour and minute readouts - with tabular numerals so columns do not jitter. Marcellus is a display-only caps face used for engraved micro-labels: it is a single-weight typeface upstream (400 only), so no second weight is loaded and no faux-bold is fabricated. Exactly four sizes are used: a 10px engraver label at `0.14em` letter-spacing, a 12px spec data size, a 20px section title and a 32px hero wordmark. Line-height is 1.1 for display, 1.4 for tables and 1.6 for prose; nothing is smaller than 10px.

### Density & Materials

Consumer density: generous margins, one idea per plate, and hairline rules instead of boxes-within-boxes. The materials are warm ivory paper, engraved brass rules, ink, deep green enamel, a ruby jewel and blued-steel hands. The theme's effect vector is `grain { noise: 0.05, vignette: 0.05 }` - paper texture and a soft edge - one family, inside its caps. Every animated region honours `prefers-reduced-motion`: the balance wheel holds a static angle and the second hand still updates without a transition.

---

## Visual & Material Translation

| Horology element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Watch dial | Guilloché rings, chapter ring, applied numerals | One large SVG dial with a patterned basket, a dashed minute track and four switchable numeral styles. |
| Crown | Three-position stem with detents | A segmented 0/1/2 controller with `aria-pressed`; position 1 steps the date, position 2 sets the hands, position 0 resumes live time. |
| Date aperture | A framed window under the dial edge | A deep-green window with a mono numeral, stepped by the date steppers. |
| Exploded movement | Plates and wheels fanned along an axis | Five layer buttons that lift on hover/focus and fill a callout; the balance pins open an oscillating inset. |
| Timing machine | Rate, beat error and amplitude readings | Three range inputs with `aria-valuetext`, a tolerance word and a live trace polyline. |
| Balance wheel | Oscillating wheel and hairspring | A CSS-animated wheel whose speed follows the rate dial and whose swing follows the amplitude dial. |
| Parts drawers | Labelled compartments with stock cards | A filterable table with per-row selection and a detail line. |
| Service counter | Paper tickets and numbered stubs | A validated form that files numbered stubs (KD-0001...) with an estimate, plus a two-step reset. |
| Display window | Collection cards on stands | Four gallery cards whose selection redraws the hero dial without touching the crown state. |

This is a design study, not a reproduction: the horology vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // ATELIER_MASTHEAD` (Atelier masthead)**
   - The house name (the page's single `h1`), the est. line, opening hours, a monogram seal and in-page jump links to every bench below.

2. **`CMP-02 // WATCH_FACE_HERO` (Watch face hero)**
   - A large SVG dial with a guilloché basket, a dashed chapter ring, four typographic numeral styles, a date window, blued-steel hour and minute hands, a brass second hand that steps once per second from a single interval, and a crown docked at 3 o'clock. Its `aria-label` states the displayed time and date.

3. **`CMP-03 // CALIBER_SPEC_SHEET` (Caliber spec sheet)**
   - The static technical register of Caliber KD-1874: frequency, jewels, power reserve, complications and casing diameter, in a hairline-ruled definition table that scrolls with a sticky label column at narrow widths.

4. **`CMP-04 // CROWN_POSITION_CONTROLLER` (Crown position controller)**
   - Three segments (winding / date / hands) with `aria-pressed` and an `aria-live` instruction line; the date steppers move the aperture in position 1, the hour and minute steppers rotate the hands in position 2, and position 0 resumes live time and resets the offsets.

5. **`CMP-05 // MOVEMENT_EXPLODED_VIEW` (Movement exploded view)**
   - Five focusable layer buttons (barrel, gear train, escapement, balance, dial) that lift on hover or focus and fill the callout card; Enter on the balance pins it open with the balance inset, and Escape releases it. Below 640px the fifth layer sits behind a `MORE LAYERS` toggle.

6. **`CMP-06 // TIMING_REGULATION` (Timing regulation)**
   - Rate (± s/d), beat error and amplitude sliders, each a real range input with `aria-valuetext`; the tolerance word flips between `WITHIN TOLERANCE` and `OUT OF TOLERANCE`, and the balance inset speed plus the trace polyline are recomputed on every move.

7. **`CMP-07 // PARTS_CATALOGUE` (Parts catalogue)**
   - Eight parts with code, price and availability, filtered by All / In stock / On order; selecting a row marks it pressed and writes its note into a polite detail line. The table scrolls horizontally at narrow widths.

8. **`CMP-08 // SERVICE_TICKET_FORM` (Service ticket form)**
   - Customer, watch model, issue, notes and a live estimate; `BOOK SERVICE` validates and files a numbered stub (`KD-0001`...) with `aria-live` announcement, while `CLEAR TICKET` resets the draft through a two-step confirmation that is never colour alone.

9. **`CMP-09 // MODEL_GALLERY` (Model gallery)**
   - Four collection cards (Sector, Railway, Breguet, Bauhaus) as pressed-state buttons; selecting one redraws the hero dial's numeral style and updates the model line while the crown keeps its position. The cards snap-scroll horizontally at narrow widths.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file atelier: markup, dial SVG, atelier CSS and the inline state script.

---

## Notes

- `BOOK SERVICE` is the single primary call-to-action; every other control, including `CLEAR TICKET`, is secondary.
- The atelier is simulated and silent: the dial time, regulation figures, part stock and ticket numbers are all fictional and held in page memory.
- The empty state is reachable: on load the filed-tickets list reads `NO TICKETS YET` until the first ticket is booked.
- `CLEAR TICKET` goes through a two-step confirmation: `CONFIRM RESET` is identified by its words, a 2px solid green outline, a diagonal hatch background and a warning triangle, `KEEP DRAFT` cancels, Escape cancels, and focus moves to the confirm button on open and back to the trigger on cancel.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
