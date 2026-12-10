---
phase: 44-consumer-editorial-batch-3
reviewed: 2026-12-10T20:36:04Z
depth: standard
files_reviewed: 15
files_reviewed_list:
  - coffee_bar_ui/README.md
  - coffee_bar_ui/index.html
  - bookshop_ui/README.md
  - bookshop_ui/index.html
  - botanical_ui/README.md
  - botanical_ui/index.html
  - mockups.json
  - planned-themes.json
  - themes.json
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/manifest.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
  - scripts/lib/planned.test.mjs
  - scripts/lib/themes.data.test.mjs
findings:
  critical: 0
  warning: 8
  info: 14
  total: 22
status: issues_found
---

# Phase 44: Code Review Report

**Reviewed:** 2026-12-10T20:36:04Z
**Depth:** standard
**Files Reviewed:** 15
**Status:** issues_found

## Summary

Reviewed the three new consumer/editorial mockups (`coffee_bar_ui`, `bookshop_ui`, `botanical_ui`) with their house READMEs, the `mockups.json` / `themes.json` / `planned-themes.json` data changes and the six test files whose pins moved during the batch.

Gate evidence at review time: `node scripts/catalog.mjs validate --strict` passes (34 entries, 38 pages, 34 folders, 0 errors / 0 warnings), `node scripts/catalog.mjs generate --check` reports all 40 artifacts up to date, and `node --test "scripts/lib/**/*.test.mjs"` runs 682 tests with 678 passing, 2 skipped and only the two expected byte-baseline reds (`catalogue.json` baseline drift and the `index.html` hero-hunk reconstruction). Those baseline reds are deliberately expected until Phase 46 and are not counted below; the recorded botanical `grain.noise` 0.04→0.05 deviation is likewise already dispositioned in the phase documents and is not re-flagged.

Data consistency is sound: `mockups.json` orders 32–34 are unique and contiguous, `themes.json` covers all 34 live folders with 10 tokens each, `planned-themes.json` holds exactly the 4 remaining concepts at orders 13–16 with no renumbering, and each README's CMP list reconciles 1:1 by token with its page's `data-component` hooks (9 / 10 / 9). I re-ran the contrast engine over the three committed token sets: all 8 matrix pairs pass per theme with exactly the UI-SPEC ratios (tightest `border-on-background` 3.91 / 3.67 / 3.51) and `checkCompositedContrast` returns `[]` for all three; `CONTRAST_EXEMPTIONS` is empty.

I also loaded all three pages in Playwright Chromium over plain HTTP at 1280×800 and 320×800: 0 console errors (only the documented Tailwind Play CDN warning), no horizontal overflow at 320px (320 viewport, 305 client after the scrollbar, scrollWidth 305), no duplicate element ids, and every inline script passes `node --check`. No injection sinks were found: all dynamic text goes through `textContent` / `createTextNode`, with no `innerHTML`, `eval`, `new Function`, storage, history writes or parent-frame access in the three pages; there are no relative asset URLs and no `[hidden]`/CSS `display` collisions.

The findings below are interaction-wiring and accessibility defects that the gates do not cover, plus documentation drift. No BLOCKER was found: nothing crashes, nothing is injectable, and no state is persisted.

## Warnings

### WR-01 [WARNING]: A second "Place order" restarts the tracker under the same order number and discards the previous order

**File:** `coffee_bar_ui/index.html:1133-1141` (place-order handler), `:1094-1106` (`startTracker`), `:1120-1130` (`newOrder` increments only here)

**Issue:** as soon as a new ticket line exists, "Place order" is enabled again even while the tracker is brewing or ready. The handler calls `startTracker()`, which resets `step` to 0, restarts the interval and hides "Start a new order", but `tracker.orderNo` is only incremented by the new-order button. Verified in the browser: after order `#1042` reached Ready, placing another order silently reused `#1042` and wiped the ready state.

**Fix:** disable "Place order" while an order is active, or allocate a new number when restarting:
```js
byId('place-order').addEventListener('click', () => {
  if (lines.length === 0) return;
  if (tracker.active) tracker.orderNo += 1; // or return while tracker.active
  lines = [];
  // ...
  startTracker();
  addStamp();
});
```

### WR-02 [WARNING]: Ticket stepper, remove and undo actions drop keyboard focus

**File:** `coffee_bar_ui/index.html:900-959` (`ticketRow`), `:979-997` (`renderTicket`), `:971-977` (undo)

**Issue:** every quantity `+`/`−` and Remove handler calls `renderTicket()`, which replaces all rows; the focused button is destroyed and focus falls to `body` (verified: after clicking `+` and `−` with the button focused, `document.activeElement` was the body). The Undo button is likewise hidden by the handler that uses it, so focus is lost there too.

**Fix:** update the affected row's quantity and total in place instead of re-rendering, or restore focus after the render by remembering `{ lineKey, action }` and focusing the matching new control.

### WR-03 [WARNING]: Opening the desktop basket leaves focus on the trigger, but the panel is the last thing in the DOM

**File:** `bookshop_ui/index.html:1395-1408` (`setBasketOpen`), `:1492` (toggle wiring), `:762-787` (panel location)

**Issue:** verified: after opening the basket, `document.activeElement` is still `#basket-toggle`. Because the basket region sits after the footer, a keyboard user who opens it must tab through the hero, shelves, detail panel, events, newsletter and reading list to reach the lines they just revealed.

**Fix:** give the panel heading `tabindex="-1"` and focus it (or the Close button) on open, then return focus to the trigger on close.

### WR-04 [WARNING]: Escape from the detail panel can fail to restore focus

**File:** `bookshop_ui/index.html:1152-1193` (`openDetail` / `closeDetail`), `:1039-1096` (`renderGrid`)

**Issue:** `state.detailTrigger` stores the card element, but every search keystroke or genre change rebuilds the grid's cards. `closeDetail()` then calls `focus()` on a detached node, which is a no-op (verified: with the panel open and the grid re-rendered, Escape left focus where it was instead of returning it to a card). The README documents "focus returns to the card that opened it".

**Fix:** store the book id and re-query after close, e.g. `document.querySelector('#book-grid [data-book-id="' + id + '"]')?.focus()`, or restore focus before re-rendering.

### WR-05 [WARNING]: Removing a saved book rebuilds the reading-list strip and drops focus

**File:** `bookshop_ui/index.html:1411-1439` (`renderReadingList`), `:1515-1521` (remove handler)

**Issue:** verified: activating a saved-chip Remove button (the focused element) leaves `document.activeElement` as `body`, because `renderReadingList()` replaces the whole strip.

**Fix:** after the re-render, focus the next chip's Remove button, or the reading-list heading.

### WR-06 [WARNING]: Care-task and calendar re-renders drop focus

**File:** `botanical_ui/index.html:1067-1096` (`renderCareTasks`), `:1567-1574` (task wiring), `:1143-1174` (`renderCalendar`), `:1581-1586` (day wiring)

**Issue:** toggling a care-task checkbox or selecting a calendar day rebuilds the entire list; the focused control is removed and focus falls to `body` (verified for both). Keyboard users are thrown back to the top of the document on every tick.

**Fix:** patch the row/day in place, or after the re-render focus the equivalent new control by `task.id` / `data-day`.

### WR-07 [WARNING]: Focus calls after "Add to tray" and the final propagation advance target disabled or removed controls

**File:** `botanical_ui/index.html:1662-1669` (nursery), `:1631-1660` (propagation)

**Issue:** `renderNursery()` rebuilds the tray button disabled ("In tray") and then calls `next.focus()`; focusing a disabled button is a no-op, so focus is lost (verified: `activeElement` = body). The same happens for "Advance stage" once the stage becomes Potted (`advance.disabled = true`), and the confirm-discard branch removes the focused confirm row without moving focus anywhere.

**Fix:** keep the control focusable with `aria-disabled` and guard activation in the handler, or move focus to the tray counter, the panel heading or the next cutting's Discard button after the action.

### WR-08 [WARNING]: The botanical README claims a reachable empty-collection state that the code prevents

**File:** `botanical_ui/README.md:113`, `botanical_ui/index.html:663-666`, `:1026-1027`, `:1520-1537`

**Issue:** the README says "the collection shows its own empty note if every plant is removed", but Remove plant is disabled at one plant and `confirmRemove()` refuses the last removal ("Keep at least one plant in the collection."). `#collection-empty` can therefore never be shown (verified by removing down to one plant), so the documented behaviour and the shipped UI disagree.

**Fix:** reword the README, or allow removing the last plant and render the empty state with an Add-plant recovery path.

## Info

### IN-01 [INFO]: `btn-secondary` is used throughout but never defined

**File:** `coffee_bar_ui/index.html` (e.g. `:645, :657, :666, :738, :951`), `bookshop_ui/index.html` (e.g. `:621, :627, :650, :766, :1315`), `botanical_ui/index.html` (e.g. `:686, :696, :1332, :1393`)

**Issue:** none of the three pages has a `.btn-secondary` rule; the base `.btn` does all the work. The class is dead and implies a variant that does not exist.
**Fix:** drop the class, or add a real secondary variant.

### IN-02 [INFO]: Shot surcharge is applied but never shown

**File:** `coffee_bar_ui/index.html:834`, `:596-603`
**Issue:** each extra shot adds $0.60 to the unit price, but the stepper has no price label, so the figure changes without explanation.
**Fix:** add "+$0.60" to the shots legend, or show the per-shot delta in the stepper.

### IN-03 [INFO]: Drink size chips are cosmetic - the sheet always offers S/M/L

**File:** `coffee_bar_ui/index.html:752-758` (sizes data), `:583-585` (radios)
**Issue:** Cortado says "S · M" and Pour Over "S · M", yet Large is always selectable.
**Fix:** generate the size radios from the selected drink's `sizes`.

### IN-04 [INFO]: Menu-board count is static

**File:** `coffee_bar_ui/index.html:551`, `:767-782`
**Issue:** "7 drinks · brewed to order" does not change when a category filters the grid.
**Fix:** update the count in `renderCards()`.

### IN-05 [INFO]: No `main` landmark

**File:** `coffee_bar_ui/index.html:520-727`
**Issue:** the page is a header plus sections inside a `div`, with no `<main>`; the other two themes have one. The skip link covers the bypass requirement, so this is a landmark nicety.
**Fix:** wrap the menu/rail grid in `<main>`.

### IN-06 [INFO]: Whitespace-only search shows a `""` count and a Clear button

**File:** `bookshop_ui/index.html:939-947`, `:1025-1038`, `:1091-1092`
**Issue:** `matchesSearch()` trims, but `renderSearchCount()` and the clear-button test read the raw query, so typing spaces announces `12 books match "   ".` and shows Clear.
**Fix:** store the trimmed query, or test `state.query.trim()` in both places.

### IN-07 [INFO]: Basket removal state survives closing the basket

**File:** `bookshop_ui/index.html:1344-1361`, `:1395-1408`
**Issue:** `setBasketOpen(false)` does not reset `state.pendingRemove`, so reopening the basket shows the previous "Remove this book?" row.
**Fix:** clear `pendingRemove` on close.

### IN-08 [INFO]: Two quick "Next pick" clicks advance only one pick

**File:** `bookshop_ui/index.html:1119-1142`
**Issue:** a second click clears the pending fade timer and restarts it, so only one swap occurs for two clicks.
**Fix:** disable the button during the fade, or queue the advances.

### IN-09 [INFO]: Cover monogram can fall to 3.26:1 on one cover palette

**File:** `bookshop_ui/index.html:864-871` (palettes), `:283-288` (`.cover-mark`)
**Issue:** palette 4 (gold foil `#C7A76A` on `#5F5344`) measures 3.26:1 for the "M" mark. It is decorative cover foil and the hero/detail covers are `aria-hidden`, but it is rendered as text.
**Fix:** pick a darker foil for that palette, or mark the monogram `aria-hidden="true"`.

### IN-10 [INFO]: Dead reference to a non-existent id in `renderDetail`

**File:** `botanical_ui/index.html:996`, `:1030`
**Issue:** `$('detail-actions-placeholder')` has no matching element; `void body` silences it. (Also recorded in `44-VERIFICATION.md`.)
**Fix:** delete both lines.

### IN-11 [INFO]: `healthClass` returns classes that have no styles

**File:** `botanical_ui/index.html:897`, `:295-309`
**Issue:** only `.health-pill.is-thriving` is styled; `is-fine` and `is-attention` are dead strings.
**Fix:** style them, or return only the thriving flag.

### IN-12 [INFO]: `state.propErrorId` is used but not declared

**File:** `botanical_ui/index.html:877-890`, `:1405-1406`, `:1628-1643`
**Issue:** it is added ad hoc to `state`; the initial literal omits it, so the shape is not self-documenting.
**Fix:** add `propErrorId: null` to the literal.

### IN-13 [INFO]: Undo toast can be stranded

**File:** `botanical_ui/index.html:1489-1503`
**Issue:** if the watered plant is removed before Undo is pressed, `undoWatering()` returns without hiding the toast, leaving an Undo that appears to do nothing.
**Fix:** hide the toast (or disable Undo) when the snapshot's plant no longer exists.

### IN-14 [INFO]: Discarding both cuttings leaves the propagation section blank

**File:** `botanical_ui/index.html:1297-1416`
**Issue:** no empty state is rendered when `cuttings.length === 0`.
**Fix:** render a short empty note in the same tone as the other empty states.

---

_Reviewed: 2026-12-10T20:36:04Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
