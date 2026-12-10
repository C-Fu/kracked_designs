# Phase 44 — UI Review

**Audited:** 2026-12-11
**Baseline:** `44-UI-SPEC.md` — note the contract is still `status: draft` with the checker sign-off unchecked, so every finding here is advisory and non-blocking.
**Screenshots:** captured — `.planning/ui-reviews/44-audit/{coffee_bar_ui,bookshop_ui,botanical_ui}-{desktop,mobile}.png` (1440×900 and 375×812, full page, gitignored by `.planning/ui-reviews/.gitignore`). Runtime evidence was gathered in headless Chromium against a temporary local static server, which was stopped after the run; zero console errors on all three pages (only the documented Tailwind Play CDN production warning).

---

## Pillar Scores

### `coffee_bar_ui`

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Contract copy shipped verbatim (both CTAs, empty ticket, size error, clear-all confirm, undoable removal); specific, warm microcopy throughout. |
| 2. Visuals | 4/4 | Clear counter hierarchy; the chalkboard is the single dark focal point; all icons are hand-drawn inline SVG, `aria-hidden`. |
| 3. Color | 4/4 | 60/30/10 held; accent only on declared elements; accentAlt for focus/open pill/chips; research hexes confined to illustration fills. |
| 4. Typography | 3/4 | Runtime shows exactly the four sizes (13/16/24/40) and two weights (400/600), but the display role uses line-height 1.2 instead of the contract's 1.1 (`coffee_bar_ui/index.html:90-95`). |
| 5. Spacing | 3/4 | Layout rhythm is 4/8/16/24, but non-scale micro values appear outside the stated exceptions: 6px, 2px, 10px (`coffee_bar_ui/index.html:129-136, 343, 447-449`). |
| 6. Experience Design | 3/4 | Five stateful flows verified live; 44px targets, live regions and reduced motion are handled. Focus drops to `<body>` when "Place order" disables itself and is not moved to the tracker (`coffee_bar_ui/index.html:1008, 1148-1156`). |

**Overall: 21/24**

### `bookshop_ui`

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Contract empty/error/destructive copy present; the shelf empty state adds honest recovery copy; no generic labels. |
| 2. Visuals | 4/4 | Editorial wall reads as intended; typographic covers are deterministic; 320px stacks cleanly with no overflow. |
| 3. Color | 4/4 | Accent exactly on the declared elements (staff-pick badge, shelf underline, basket badge, add button, price, event dates); accentAlt on focus/stock/saved; gold stays decorative. |
| 4. Typography | 4/4 | Runtime exactly 13/16/24/40 at weight 400 (serif display at 400 is allowed); line-heights 1.4/1.5/1.2/1.1 match the contract. |
| 5. Spacing | 3/4 | Micro values off-scale (5px badge padding, 6px pill/tab gaps), and the masthead "Reading list" link measures 114×34 at 320px — under the 44px target (`bookshop_ui/index.html:176, 211-224`). |
| 6. Experience Design | 3/4 | Six flows verified; detail-heading focus, Escape restore and reading-list focus all work. In the mobile `<dialog>`, decrementing the last copy tries to focus the desktop Close button that is `display:none`, leaving focus on `<body>` (`bookshop_ui/index.html:1383-1394`). |

**Overall: 22/24**

### `botanical_ui`

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Watering/undo/empty/error/discard copy matches the contract; toast and inline error are specific and human. |
| 2. Visuals | 4/4 | Generated leaves vary by shape and vein count; ring, health pills and calendar markers form a clear task-first hierarchy. |
| 3. Color | 4/4 | Accent confined to declared actions/measurement/progress; accentAlt for focus, Thriving, selections and confirm outlines; decorative pot/leaf fills never carry text. |
| 4. Typography | 4/4 | Runtime exactly 13/16/24/40 and 400/600; heading 600, display 40/400 at line-height 1.1. |
| 5. Spacing | 3/4 | The N/E/S/W orientation buttons are 29×44 at 320px (width below the 44px floor), plus 2/6/10px micro values outside the scale (`botanical_ui/index.html:368-381, 450-462`). |
| 6. Experience Design | 3/4 | Eight behaviours verified; ring/progressbar semantics and calendar labels are solid. Toast Undo/Dismiss hides the toast without restoring focus (`botanical_ui/index.html:1466-1469, 1712-1713`); the last-plant Remove button is disabled with no visible explanation, making the "keep at least one" toast unreachable (`:1026-1027, 1528-1531`). |

**Overall: 22/24**

**Batch total: 65/72** (coffee 21 + bookshop 22 + botanical 22)

---

## Top 3 Priority Fixes

1. **Botanical orientation control is 29px wide at 320px** (`botanical_ui/index.html:368-381`) — hard to hit on touch, below the UI-SPEC's "every control ≥44px" rule. Give each N/E/S/W button `min-width: 44px` (or switch the segmented group to a 2×2 grid on narrow widths).
2. **Bookshop "Reading list" link is 34px tall at 320px** (`bookshop_ui/index.html:176`) — the smallest interactive target in the batch. Raise its padding/min-height to 44px without changing the visual weight.
3. **Focus is dropped after terminal actions** — coffee "Place order" disables the focused button (`coffee_bar_ui/index.html:1008, 1148-1156`), botanical toast Undo/Dismiss hides itself (`botanical_ui/index.html:1466-1469`), and the bookshop mobile basket's decrement-to-zero has no visible fallback (`bookshop_ui/index.html:1383-1394`). Move focus to a stable target (tracker status, detail heading, dialog Close) in each case.

---

## Detailed Findings

### Pillar 1: Copywriting

All three themes are 4/4. The contract strings appear verbatim where specified:

- Coffee: "Add to order", "Place order", "Your ticket is empty" + "Tap a drink on the board to start your order.", "Pick a size first. Choose Small, Medium or Large, then add it to your order.", "Clear all N items?" with Keep/Clear, and the undoable single-item removal.
- Bookshop: "No books found." + recovery line, "Your basket is empty." + "Add a book from the shelves to see it here.", "That email looks off. Check the address and try again.", inline "Remove this book? [Cancel] [Remove]".
- Botanical: "Water now", "No plants match." + "Try a common name, or clear the filter.", "This cutting isn't ready to pot yet." + "Advance it to Rooting first.", "Remove Monstera from your collection?" and "Discard {cutting}?".

No exclamation marks, no fake urgency, sentence case, and every static spec label is specific ("7 drinks · brewed to order", "Two jars on the sill", "Free · doors 6:45pm"). Nothing generic was found to flag.

### Pillar 2: Visuals

All three 4/4. Each page has one unmistakable focal point (coffee chalkboard/wordmark; bookshop staff-pick hero; botanical care band + ring), a consistent panel system, and only hand-authored inline SVG (seal, steam, cup stamps, leaves, shelf marks, arrows, warning triangles). Icon-only controls are paired with text or `aria-label`. Covers and leaves are generated from data, not images, matching the contract.

### Pillar 3: Color

All three 4/4. Verified from source and screenshots:

- 60/30/10 is respected: background dominates, surface carries cards/rails/tickets, accent is restricted to the elements the UI-SPEC enumerates (CTAs, active markers, totals/prices, progress, due dots, badges).
- accentAlt is used as specified (focus rings, open/stock/Thriving pills, selected chips/segments/cards, confirm outlines).
- Decorative-only hexes (`#C96F4A`, `#7A8B63`, `#C7A76A`, `#B4654A`, `#9CAF88`) appear only as illustration/fill colours, never as text colour.
- Contrast-critical text pairs in dynamic states (error text in accent, success text in accentAlt, chips in accentAlt) stay on background/surface, never muted-on-accent.

### Pillar 4: Typography

- Coffee 3/4: `.t-display` is `line-height: 1.2` (`coffee_bar_ui/index.html:90-95`); the contract specifies 1.1 for the display role. Everything else matches: exactly 13/16/24/40 and 400/600 at runtime, label tracking +0.08em, 1.4/1.5/1.2 for label/body/heading.
- Bookshop 4/4: 40/24/16/13 at 400 (allowed serif display), line-heights 1.1/1.2/1.5/1.4, mono micro-labels tracked.
- Botanical 4/4: 40/24/16/13, 400/600, correct line-heights; nothing below 13px.

Runtime measurement (computed styles of all visible text nodes) returned exactly `["13px","16px","24px","40px"]` for all three pages, and weights `["400","600"]` (bookshop shows only 400 above the fold; 600 exists in basket/total styles).

### Pillar 5: Spacing

All three 3/4. The macro rhythm follows the scale (4/8/16/24/32 page gaps; 16px card padding; 24px grid gaps; 44px controls), and the 320px layouts have no horizontal overflow (measured `scrollWidth` 305 ≤ `innerWidth` 320). The deductions:

- Non-scale micro values outside the allowed 1px-hairline/2px-focus-ring exceptions: `6px` and `2px` pill padding/dot gaps and `10px` row-remove padding in coffee (`:129-136, 343, 447-449`); `5px` badge padding and `6px` pill/tab gaps in bookshop (`:211-224`); `2px` segmented padding/gap, `6px` chip padding and `10px` season-chip padding in botanical (`:368-381, 450-462`). 12px is used pervasively though it is not a listed token (it is a multiple of 4, so only noted).
- Touch-target exceptions: the botanical orientation buttons at 29×44 (`:368-381`) and the bookshop reading-list link at 34px tall (`:176`). Coffee's 18px radios/checkboxes are visually small but sit inside 44px `.choice` labels, so they pass.
- Bookshop book cards use 8px padding where the scale assigns 16px to card padding (`:337`) — a deliberate tight frame for covers, but a usage deviation.

### Pillar 6: Experience Design

All three 3/4. Live evidence gathered by driving the real pages:

- Coffee: size validation sets `aria-invalid` and reveals the error; choosing a size reprices to `$4.50`; adding creates a ticket row; placing an order starts the tracker with `aria-current="step"` on "Queued". Tabs (roving tabindex/arrows), qty steppers, undo, clear confirm, origin filters and reduced motion are all implemented.
- Bookshop: opening a card populates the panel and focuses `detail-title`; a garbage search shows "No books found."; basket inline confirm, reading-list sync and staff-pick rotation are wired; Escape layering is handled.
- Botanical: selecting a card updates the detail to "Snake Plant"; "Water now" shows the toast, disables the button as "Watered today"; Undo restores state and hides the toast. Ring `aria-valuenow/valuetext`, calendar `aria-label`/`aria-current="date"` and the propagation error (`role="alert"`) are correct.

Deductions are the three focus-management gaps listed in Top 3, plus:
- Botanical: the README says the last plant "cannot be removed (the UI keeps one and says so in a toast)", but the Remove button is simply disabled when one plant remains (`:1026-1027`) and the toast path in `confirmRemove` (`:1528-1531`) is unreachable from it. An explanatory hint beside the disabled button would reconcile the claim.
- Botanical: `renderDetail` still contains the silenced dead reference `detail-actions-placeholder` (`:996, 1030`) noted in `44-VERIFICATION.md` — no runtime effect.
- All three: the skip link targets a non-focusable section/main (`#menu-board`, `#shelf`, `#main`); adding `tabindex="-1"` to the target makes the skip actually move keyboard focus.
- Coffee: `.btn-secondary` is referenced in markup (`:645, 657, 665-666, ...`) but never defined in CSS; harmless, but it is dead class noise.
- Post-review fixes from `44-REVIEW-FIX.md` were confirmed present in source: fresh order number on re-place (`:1109`), in-place ticket row sync + focus return (`:950-954, 968-988`), basket open/close focus (`bookshop_ui:1405-1421`), detail Escape restore (`:1182-1203`), reading-list focus (`:1524-1539`), botanical re-render focus (`:1580-1581, 1595-1596`), propagation/tray focus fallbacks (`:1293-1301, 1684-1694`) and the README correction for the collection fallback.

---

## Registry Safety

Registry audit: 0 third-party blocks checked, no flags. `components.json` exists at the repo root, but it is the catalogue's generated component inventory, not a shadcn config, and `44-UI-SPEC.md` lists no shadcn or third-party registry blocks. No network/eval/env-access patterns apply to this vanilla-HTML phase.

---

## Files Audited

- `.planning/phases/44-consumer-editorial-batch-3/44-UI-SPEC.md`
- `.planning/phases/44-consumer-editorial-batch-3/44-CONTEXT.md`
- `.planning/phases/44-consumer-editorial-batch-3/44-VERIFICATION.md`
- `.planning/phases/44-consumer-editorial-batch-3/44-REVIEW-FIX.md`
- `coffee_bar_ui/index.html`, `coffee_bar_ui/README.md`
- `bookshop_ui/index.html`, `bookshop_ui/README.md`
- `botanical_ui/index.html`, `botanical_ui/README.md`
- Screenshots: `.planning/ui-reviews/44-audit/*.png` (6 captures, desktop + mobile per theme)
