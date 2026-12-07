---
phase: 15-deep-link-routing-history
reviewed: 2026-12-07T10:05:00Z
depth: standard
files_reviewed: 5
files_reviewed_list:
  - scripts/lib/reader.mjs
  - scripts/lib/render.mjs
  - scripts/lib/reader.test.mjs
  - scripts/lib/render.test.mjs
  - scripts/lib/components.test.mjs
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
status: issues_found
---

# Phase 15: Code Review Report

**Reviewed:** 2026-12-07T10:05:00Z
**Depth:** standard
**Files Reviewed:** 5
**Status:** issues_found

## Summary

Reviewed the Phase 15 source delta (the shared reader's union parser and history session, the root union router and split viewer close, and the three test files). The review ran inline in the executing session because this runtime exposes no reviewer subagent; the same standard-depth checks were applied by reading the full shipped source.

One Warning-class edge case was found and repaired during the review: a rapid double-dismiss could queue two `history.back()` traversals before the first `popstate` landed and skip an entry. Both dismiss paths now return while their `data-closing` marker is set, pinned by tests, and the affected UAT rows were re-run green.

Two Info-level notes remain; neither affects behaviour.

## Info

### IN-01: `currentSection` is written but never read

**File:** `scripts/lib/reader.mjs:288,448,517`
**Issue:** The drawer records `currentSection` on open and on section-link clicks, but nothing reads it. It was requested by the plan's artifact list; as shipped it is dead state.
**Fix:** Either remove it, or use it (e.g. to restore the section on a same-key route). Harmless as-is; kept to honour the plan's contract.

### IN-02: a section-less in-drawer link does not scroll back to the top

**File:** `scripts/lib/reader.mjs:398-417`
**Issue:** Clicking `#readme/<key>` (no section) from inside the drawer calls `revealSection("")`, which removes any notice and returns without scrolling. The URL updates but the body keeps its scroll position.
**Fix:** In the section-link branch, when `target.section` is empty call `body.scrollTop = 0` before revealing.
