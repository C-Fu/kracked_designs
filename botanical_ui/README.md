# Plant Care Companion

A single-page, interactive plant-care companion dashboard under the wordmark "Leaf & Light": an app header with a greeting, a season chip and an add-plant control; a care band with today's summary, a progress ring and a season-tip switcher; a plant collection grid whose cards open a detail panel; a care-task checklist; a watering calendar with week and month views; a light-condition meter with window-orientation controls; a species encyclopedia with search and category chips; a propagation tracker with staged cuttings; and a nursery shop with a tray counter. Every control is a real HTML control with keyboard semantics; the care model is simulated in page memory with no storage and no backend.

---

## Original Prompt

> "Generate a plant-care companion app as one self-contained HTML page: a plant collection grid, a plant detail panel, today's care tasks with a progress ring, a watering calendar, light-condition controls, a species encyclopedia, a propagation tracker and a nursery shop, in sage-green botanical paper styling with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is a botanical paper desk: a cream ground with a faint fibre texture, soft paper cards at a generous 12px radius, moss hairlines instead of heavy rules, and one terracotta accent kept for action and measurement. Fraunces carries the wordmark and section titles, Nunito Sans carries the working copy, and IBM Plex Mono carries the small tracked labels, dates, counts and measurements. Leaf illustrations are generated SVG - each plant's leaf shape and vein count come from its data - so the page ships no image at all. State is held in one small in-memory model and every panel re-renders from it, which is what lets watering a plant update its health, its next-watering date and the calendar markers in the same repaint.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#F3EFE3` | Botanical cream: page ground and the label colour on accent fills. |
| `surface` | `#FAF7EC` | Soft paper card: panels, cards, calendar days, controls. |
| `border` | `#75836A` | Moss line: hairlines, panel outlines, control borders, leaf outlines. |
| `text` | `#26351F` | Deep leaf ink: headings, prose, values, active states. |
| `textMuted` | `#55654A` | Sage-grey: captions, metadata, secondary copy, inactive segments. |
| `accent` | `#99452E` | Deepened terracotta: the one filled "Water now" button, calendar due dots, the care-progress ring fill, propagation progress fill, nursery prices and the inline propagation error rule. |
| `accentAlt` | `#5A7048` | Deepened sage: focus rings, the "Thriving" health pill, selected segment underlines, selected plant cards, chip selections and the destructive-confirm outline. |
| `radius` | `12px` | Soft paper corners on every panel, card and control. |
| `fontSans` | `"Nunito Sans", system-ui, sans-serif` | Body voice: prose, controls, task labels, form text. |
| `fontMono` | `"IBM Plex Mono", Consolas, monospace` | Micro-labels, dates, counts, measurements (cm, ml, lux), button text and tabular numerals. |

In-page non-token colours: research terracotta `#B4654A` fills the leaf-pot illustration only, and research sage `#9CAF88` fills the leaf bodies only - neither ever carries text. A `--hairline` moss alpha and a `--paper-fibre` texture alpha are local CSS details, not tokens. Colour is never the sole carrier of meaning: health carries a written label, due days carry an aria-label and a counted marker, selected segments carry `aria-pressed`, and the destructive confirmation carries a word, a 2px outline, a diagonal hatch and a warning-triangle icon.

### Type

Three Google Fonts families in exactly two weights (400 and 600): Fraunces carries the 40px wordmark and the 24px section headings; Nunito Sans carries all 16px body copy and controls; IBM Plex Mono carries the 13px uppercase tracked labels, dates, counts and measurements with tabular numerals. Exactly four sizes are used - 13px label, 16px body, 24px heading, 40px display - with line-heights of 1.4 for labels, 1.5 for body and 1.2 for headings; nothing is smaller than 13px.

### Density & Materials

Consumer density: roomy padding, one idea per panel, and a dashboard that breathes inside a max-width 1280px sheet. The materials are botanical cream paper, soft card stock, moss ink, unglazed terracotta and sage-green illustration. The theme's effect vector is `box { style: soft, corner: rounded }`, `grain { noise: 0.05, vignette: 0.08 }` and `motion { kind: roll, intensity: 0.2 }`: the hero leaf breathes slowly with the roll signature and progress fills animate over 400ms ease, both disabled under `prefers-reduced-motion`.

---

## Visual & Material Translation

| Botanical element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| A shelf of potted plants | Different leaf silhouettes and vein patterns | Collection cards whose generated SVG leaf varies by plant shape and vein count, with a health pill and a next-watering readout. |
| A plant's care tag stuck in the soil | Handwritten species, light, water, humidity | A detail panel with a fact list, notes, the one filled "Water now" action and a remove control. |
| A watering can and a to-do slate | Ticked rows, half-filled ring | A care-task checklist whose checkboxes drive the progress ring and its "N of M done" readout. |
| A wall calendar | Dots marking thirsty days | A week strip and month grid whose day buttons carry full labels, due counts and today's `aria-current="date"`. |
| A window and a light meter | Compass points, a needle | An orientation segmented control that moves the exposure bar, the lux readout and the recommendation text. |
| A field guide | Indexed species plates | An encyclopedia of species cards filtered by search and category chips, with an honest empty state. |
| Cuttings in glass jars | Roots growing week by week | A propagation tracker with stage badges, progress bars, a "Log a week" control and a staged advance that errors when premature. |
| A garden-centre bench | Prices on little tags | A nursery shop with plants, pots, soil and tools, each with a price and a tray counter. |

This is a design study, not a reproduction: the botanical vocabulary is used for atmosphere and no real-world horticultural accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // APP_HEADER` (App header)**
   - The wordmark eyebrow, the page's single `h1` greeting, the season chip that mirrors the season switcher, and the add-plant button that pulls the next nursery-tray plant into the collection.

2. **`CMP-02 // PLANT_COLLECTION_GRID` (Plant collection grid)**
   - The wall of plant cards: a generated leaf, the common and Latin names, a health pill and a next-watering readout ("Water today", "2 days overdue", "in 11 days"). Each card is a button with `aria-pressed`; every rendered card repeats the identical hook string while the grid is the only region.

3. **`CMP-03 // PLANT_DETAIL` (Plant detail)**
   - The selected plant's illustration, light, watering interval, humidity, pot size, health and notes, plus "Water now" (the only filled accent button) and "Remove plant", whose inline confirmation is identified by its word, outline, hatch and warning icon.

4. **`CMP-04 // CARE_TASKS` (Care tasks)**
   - Today's checklist (water, mist, rotate, fertilize) as native checkboxes; each toggle updates the care-band progress ring, its `aria-valuenow` and the "N of M done" text.

5. **`CMP-05 // WATERING_CALENDAR` (Watering calendar)**
   - A week strip and a month grid toggled by a segmented control; every day is a real button with a full `aria-label` ("Tue 15 Dec, 2 plants due"), a counted due marker, `aria-current="date"` on today, and a selection note below.

6. **`CMP-06 // LIGHT_CONDITIONS` (Light conditions)**
   - A window-orientation segmented control (N/E/S/W) that moves the exposure bar, the lux readout and the recommendation text, all with a visible text output.

7. **`CMP-07 // SPECIES_ENCYCLOPEDIA` (Species encyclopedia)**
   - A labelled search field by common or Latin name plus category chips (All, Foliage, Succulent, Flowering, Trailing), filtering species cards and showing "No plants match." with a recovery line when nothing does.

8. **`CMP-08 // PROPAGATION_TRACKER` (Propagation tracker)**
   - Two cuttings with stage badges (Cut, Rooting, Potted), progress bars, a "Log a week" control and an "Advance stage" control; advancing a cutting that has not rooted shows the inline error "This cutting isn't ready to pot yet." Each row also carries a discard confirmation.

9. **`CMP-09 // NURSERY_SHOP` (Nursery shop)**
   - Four products (plant, pot, soil, tool) with mono prices in accent and an "Add to tray" control feeding a live tray count.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file dashboard: markup, generated-SVG leaves, botanical CSS and the inline care-model script.

---

## Notes

- "Water now" is the only filled accent button; every other control, including the destructive confirms, is secondary.
- Eight stateful behaviours ship: plant selection (detail panel with heading focus), the signature watering cascade (last-watered to today, next water to today plus the interval, health bumped and capped at 100, the matching care task ticked, the calendar repainted, a polite toast with Undo, and the button disabled as "Watered today"), the care-task progress ring, the calendar week/month toggle and day selection, the window-orientation light meter, the encyclopedia search and category filter, the propagation stage advance with its premature-advance error, and the season tips switcher.
- The care model is in-memory only: no storage, no backend, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe. Watering dates and health are fiction and the page is not plant-care advice.
- Empty states: the encyclopedia shows "No plants match." with "Try a common name, or clear the filter."; the calendar notes a day with nothing due. The collection's empty note is a defensive fallback only - the last plant cannot be removed (the UI keeps at least one and says so in a toast).
- Watering is undoable: the toast keeps the previous last-watered date, health and task state until Undo restores them or Dismiss closes it.
- Two destructive confirmations follow the same treatment: "Remove Monstera from your collection?" with Cancel and Remove, and "Discard {cutting}?" with Cancel and Discard. Both are never colour alone (word, 2px sage outline, diagonal hatch, warning triangle), live in an `aria-live="polite"` row, move focus to the confirm on open, return it to the trigger on cancel, and cancel on Escape.
- The 320px layout and the zero-console-error check are declared for the Phase 44 audit plan; the responsive rules (one-column collection with compact horizontal cards, scroll-snap week strip, stacked detail, one-column nursery, a smaller ring and 44px targets) are implemented here.
