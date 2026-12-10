---
phase: 44-consumer-editorial-batch-3
fixed_at: 2026-12-10T20:48:10Z
review_path: .planning/phases/44-consumer-editorial-batch-3/44-REVIEW.md
iteration: 1
findings_in_scope: 8
fixed: 8
skipped: 0
status: all_fixed
---

# Phase 44: Code Review Fix Report

**Fixed at:** 2026-12-10T20:48:10Z
**Source review:** .planning/phases/44-consumer-editorial-batch-3/44-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 8 warnings (the 14 info findings were out of scope and left untouched)
- Fixed: 8
- Skipped: 0

## Fixed Issues

### WR-01: A second "Place order" restarts the tracker under the same order number and discards the previous order

**Files modified:** `coffee_bar_ui/index.html`
**Commit:** ba5f438
**Status:** fixed: requires human verification
**Applied fix:** `startTracker()` now increments `tracker.orderNo` when an order is already active, so a second "Place order" restarts the tracker under a fresh order number instead of silently reusing the previous one.

### WR-02: Ticket stepper, remove and undo actions drop keyboard focus

**Files modified:** `coffee_bar_ui/index.html`
**Commit:** 1a72521
**Status:** fixed: requires human verification
**Applied fix:** Quantity `+`/`−` now patch the row's qty and line total in place (new `syncRow()` + extracted `renderTotals()`) instead of re-rendering the list, so the focused button survives. Removing a line moves focus to the Undo button it reveals, and Undo restores focus to the re-added line's stepper control via the row's `data-line-key`.

### WR-03: Opening the desktop basket leaves focus on the trigger, but the panel is the last thing in the DOM

**Files modified:** `bookshop_ui/index.html`
**Commit:** 07ac265
**Status:** fixed: requires human verification
**Applied fix:** `setBasketOpen(true)` now focuses the basket Close button after rendering; `setBasketOpen(false)` returns focus to the `#basket-toggle` trigger. The now-redundant explicit focus calls in the Close handler and Escape branch were removed.

### WR-04: Escape from the detail panel can fail to restore focus

**Files modified:** `bookshop_ui/index.html`
**Commit:** 259e906
**Status:** fixed: requires human verification
**Applied fix:** `closeDetail()` keeps the book id, and only focuses the stored trigger when it is still connected; after a grid re-render it re-queries `#book-grid [data-book-id="…"]` and focuses that card (falling back to the search input if the book is filtered out).

### WR-05: Removing a saved book rebuilds the reading-list strip and drops focus

**Files modified:** `bookshop_ui/index.html`
**Commit:** cf97ff9
**Status:** fixed: requires human verification
**Applied fix:** After the reading-list re-render, focus moves to the next saved chip's Remove button, or to the reading-list heading (made programmatically focusable) when the strip becomes empty.

### WR-06: Care-task and calendar re-renders drop focus

**Files modified:** `botanical_ui/index.html`
**Commit:** 5934186
**Status:** fixed: requires human verification
**Applied fix:** The care-task change handler re-focuses the rebuilt checkbox for the same `task.id`, and the calendar day handler re-focuses the rebuilt day button for the same `data-day` after `renderCalendar()`.

### WR-07: Focus calls after "Add to tray" and the final propagation advance target disabled or removed controls

**Files modified:** `botanical_ui/index.html`
**Commit:** 8f5581d
**Status:** fixed: requires human verification
**Applied fix:** `focusProp()` now skips disabled targets and falls back to the cutting's Discard button (covers the Potted advance). "Add to tray" focuses the (now programmatically focusable) tray counter instead of the disabled "In tray" button. Confirming a discard moves focus to the next cutting's Discard button, or to the propagation section when none remain.

### WR-08: The botanical README claims a reachable empty-collection state that the code prevents

**Files modified:** `botanical_ui/README.md`, plus regenerated artifacts `index.html`, `components.html`, `botanical_ui/variants.html`
**Commit:** b657f3e
**Status:** fixed
**Applied fix:** The README notes line now describes the collection's empty note as a defensive fallback, since the last plant cannot be removed (the UI keeps one and says so in a toast). Because the README notes are baked into generated artifacts, `node scripts/catalog.mjs generate` was re-run and the three regenerated artifacts were folded into the same commit.

---

_Fixed: 2026-12-10T20:48:10Z_
_Fixer: OpenCode (gsd-code-fixer)_
_Iteration: 1_
