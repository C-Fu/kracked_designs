# Coffee Bar

A single-page, interactive coffee-bar ordering counter: a store header with the wordmark and an open pill, a menu board whose category tabs filter drink cards beside a dark espresso chalkboard, a customization sheet with a live unit price and inline validation, a bean-origin selector filtered by tasting-note chips, and a sticky order rail holding the order ticket (quantity steppers, undoable removal, a confirmed clear-all and recomputed totals), a timed order-status tracker with pause/resume, a barista note and a six-stamp loyalty strip. Every control is a real HTML control with keyboard semantics; the order flow is simulated with no payment and no backend.

---

## Original Prompt

> "Generate a coffee bar ordering interface as one self-contained HTML page: a menu board with category tabs and drink cards, a customization sheet with a live unit price, an order ticket with quantity steppers and totals, a timed order-status tracker, bean-origin cards with tasting-note filters, a barista note and a loyalty stamp strip, in kraft-paper and espresso-brown counter styling with clear separation between UI components for AI reference."

> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.

---

## Design Language & System

The page is one warm counter spread: a kraft-paper ground with cream card stock laid on top, read top to bottom as a store header, then an asymmetric two-column counter where the menu workbench (menu board, customization sheet, bean origins) faces a sticky order rail (ticket, tracker, barista note, loyalty card). Separation comes from hairline taupe rules, soft rounded corners and generous padding rather than heavy shadows; the one dark surface is the chalkboard specials panel, built from the same espresso text token as its background with the cream background token as chalk. All state lives in page memory: the mockup never reaches outside its own document.

### Colour Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#F6EFE4` | Kraft cream: page ground, the chalk colour on the dark board, and the label colour on accent fills. |
| `surface` | `#FCF7EE` | Lighter ticket and card paper: panels, cards, fields, controls. |
| `border` | `#8A7361` | Warm taupe rules: panel outlines, hairlines, control borders, roast-dot outlines. |
| `text` | `#3B2A20` | Espresso ink: headings, values, prose - and the chalkboard panel's background. |
| `textMuted` | `#6B5344` | Weak coffee for secondary copy: captions, units, metadata, inactive tabs. |
| `accent` | `#A04426` | Deep terracotta: the two primary CTA fills, the active tab underline, the ticket total, the active status step, the roast dots and the loyalty stamp fill. |
| `accentAlt` | `#4F6B3F` | Deep sage: focus rings, the open pill, selected tasting-note chips, the destructive-confirm outline and the completed status step. |
| `radius` | `8px` | Soft counter corners on panels, cards, controls and the chalkboard. |
| `fontSans` | `"DM Sans", system-ui, sans-serif` | Body voice: prose, labels, controls, ticket rows. |
| `fontMono` | `"JetBrains Mono", Consolas, monospace` | Micro-labels, prices, totals, order number, tab and button text, with tabular numerals. |

In-page non-token colours: research terracotta `#C96F4A` fills the header seal and research sage `#7A8B63` the chalkboard saucer line - decorative illustration fills only, never carrying text. A `--hairline` taupe alpha and the `--steam-duration` timing variable are local CSS details, not tokens. Colour is never the sole carrier of meaning: roast strength carries a written label, status steps carry words plus `aria-current`, and every stamp count is stated in text.

### Type

Three Google Fonts families in exactly two weights (400 and 600): Fraunces (a serif) carries the 40px wordmark and the 24px section headings, DM Sans carries all 16px body copy and controls, and JetBrains Mono carries the 13px uppercase micro-labels, prices, totals and the order number with tabular numerals. Exactly four sizes are used - 13px label, 16px body, 24px heading, 40px display - with line-heights of 1.4 for labels, 1.5 for body and 1.2 for headings; nothing is smaller than 13px.

### Density & Materials

Consumer density: roomy padding, one idea per bay, and cards that breathe inside a max-width 1240px counter. The materials are kraft paper, cream ticket stock, espresso ink, chalk, terracotta and sage. The theme's effect vector is `box { style: soft, corner: rounded }`, `grain { noise: 0.05, vignette: 0.10 }` and `motion { kind: pulse, intensity: 0.3 }` - three families, each inside its caps. Micro-transitions run 150-200ms, the tracker bar 500ms, and the chalk steam breathes with the pulse-derived duration; every animated region honours `prefers-reduced-motion` (no steam, no progress animation, 1ms transitions).

---

## Visual & Material Translation

| Cafe element | Visual attribute | UI translation |
| :--- | :--- | :--- |
| Menu board | Chalk-written categories and card rows | Category tabs (`role="tablist"`, roving tabindex, arrow keys) filtering a grid of drink cards, each with name, tasting note, price and size chips. |
| Chalkboard specials | Dark slate with cream chalk | One dark espresso panel inside the board, built from the text token as ground and the background token as chalk, with a breathing steam wisp. |
| Customization slip | Tick-boxes and a hand-written total | Fieldset groups for size, milk, shots, temperature and extras, with a live unit price and a size-first validation message tied by `aria-describedby`. |
| Order ticket | Numbered paper docket with line items | Add items, per-item quantity steppers, single-item removal with Undo, a confirmed clear-all, and recomputed subtotal, tax and total. |
| Order rail | Tickets clipped in a row | A sticky right rail at desktop widths, collapsing to a fixed bottom summary bar ("View ticket · N · $total") that expands an inline panel below 1024px. |
| Barista call-out | Timed "queued, brewing, ready" | A three-step tracker with `aria-current="step"`, a progress bar, one interval, Pause/Resume and a reset - instant text swaps under reduced motion. |
| Bean bins | Origin cards with roast dots | Origin cards with roast-dot scales plus written roast labels, filtered by tasting-note chips with an honest empty state. |
| Loyalty card | Six punched cup stamps | Six cup stamps whose filled count and reward progress are announced in text. |
| Barista note | Hand-written card | A slightly rotated Fraunces-italic note card on the kraft ground. |

This is a design study, not a reproduction: the cafe vocabulary is used for atmosphere and no real-world accuracy is claimed.

---

## Key Features & Isolated UI Components

Every major region carries an explicit hook and a matching accessible name, so the page can be parsed section by section:

1. **`CMP-01 // STORE_HEADER` (Store header)**
   - The wordmark "Roast & Ritual" (the page's single `h1`), an eyebrow line, an open pill, the address and the opening hours, beside a decorative seal.

2. **`CMP-02 // MENU_BOARD` (Menu board)**
   - Four category tabs with roving tabindex and arrow-key navigation filter the drink-card grid; the dark chalkboard specials panel closes the section.

3. **`CMP-03 // DRINK_CARD` (Drink card)**
   - The repeated card: drink name, tasting note, price and size chips plus a "Build" button that loads the drink into the customization sheet and moves focus to its heading. Every rendered card repeats the identical hook string.

4. **`CMP-04 // CUSTOMIZATION_SHEET` (Customization sheet)**
   - Size, milk, shots, temperature and extras groups in fieldsets; each choice mutates the live unit price, and "Add to order" validates the size first, setting `aria-invalid` on the group and revealing a message tied by `aria-describedby`.

5. **`CMP-05 // ORDER_TICKET` (Order ticket)**
   - Line items with per-item quantity steppers ("Add one more Flat White" / "Remove one Flat White"), single-item removal with an Undo row, a clear-all behind an inline "Keep / Clear" confirmation, and a subtotal, 8.25% tax and total that recompute on every change.

6. **`CMP-06 // ORDER_STATUS_TRACKER` (Order status tracker)**
   - The order number `#1042`, a Queued -> Brewing -> Ready step list with `aria-current="step"` and text labels, a progress bar, one 2.5s interval, Pause/Resume and "Start a new order" to reset.

7. **`CMP-07 // BEAN_ORIGIN_SELECTOR` (Bean origin selector)**
   - Four origin cards with roast dots plus a written roast label, filtered by multi-select floral / caramel / earthy chips; a combination with no match reveals the honest empty state.

8. **`CMP-08 // BARISTA_NOTE` (Barista note)**
   - A hand-written-style note card in Fraunces italic on the kraft ground, signed by the barista.

9. **`CMP-09 // LOYALTY_STRIP` (Loyalty strip)**
   - Six cup stamps and a reward-progress line; placing an order adds a stamp, announced in a polite live region.

---

## Reference Material

There is no reference material for this theme: it was authored from the planned concept row and the phase UI-SPEC brief, with no image or media reference on disk.

---

## Files

- `index.html` — the complete single-file coffee bar: markup, inline SVG, counter CSS and the inline state script.

---

## Notes

- "Add to order" in the sheet and "Place order" in the ticket are the only filled accent buttons; every other control, including "Clear ticket", is secondary.
- The order flow is simulated and silent: prices, tax, order numbers and the status tracker are fictional and held in page memory - there is no payment and no backend.
- Empty states are reachable: the ticket reads "Your ticket is empty" on load, and a floral+earthy tasting-note combination shows "No origins match those notes."
- "Clear ticket" goes through an inline confirmation: the "Clear" control is identified by its word, a 2px solid sage outline, a diagonal hatch background and a warning triangle; "Keep" cancels, Escape cancels, and focus moves to the confirm button on open and back to the trigger on cancel. Single-item removal is undoable instead.
- All state is page memory only: no storage, no history writes and no parent-frame access, so the page is safe inside the catalogue viewer iframe.
- The 320px layout and the zero-console-error check are declared for the Phase 44 audit plan; the responsive rules (one column, scroll-snap tabs, stacked sheet fields, 44px steppers) are implemented here.
