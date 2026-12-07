---
phase: 14-baked-integration-across-23-pages
reviewed: 2026-12-07T07:53:06Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - scripts/lib/reader.mjs
  - scripts/lib/artifacts.mjs
  - scripts/catalog.mjs
  - scripts/lib/variants.mjs
  - scripts/lib/components.mjs
  - scripts/lib/render.mjs
  - scripts/lib/reader.test.mjs
  - scripts/lib/variants.test.mjs
  - scripts/lib/artifacts.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/render.test.mjs
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
  necessity: 0
status: issues_found
---

# Phase 14: Code Review Report

**Reviewed:** 2026-12-07T07:53:06Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found (Info only)

## Summary

Reviewed the Phase 14 source and test changes: one readme corpus loader and three pure helpers in `reader.mjs`, corpus threading through `expectedArtifacts`, the three page renderers (`variants`, `components`, root `render`), and the successor test suites. No Critical or Warning findings.

The security boundary holds: README text only reaches templates through the Phase 12 escaped renderer, every attribute value passes `esc()`, template keys are manifest folder names validated by `renderTemplateStore`, and `inlineScript` neutralises `</script`. The anchor/template sets are derived from one baked Set per page, so they cannot drift, and the JSON envelopes are rendered by functions that never see the corpus. The overlay ownership is single-owner by construction (reader first, viewer guarded), with the script order pinned by a test.

## Info

### IN-01: readmeTitle h1 scan is not fence-aware

**File:** `scripts/lib/reader.mjs`
**Issue:** The first-ATX-h1 regex runs over the whole text, so a `#` line inside a fenced code block could be taken as the title when the README has no real h1. It is a fallback label only (the drawer header prefers the cloned h1 and the badge always shows the key), so the impact is cosmetic.
**Suggestion:** If the title ever becomes the primary label, track fenced regions while scanning.

### IN-02: components baked list derives from object key order

**File:** `scripts/lib/components.mjs`
**Issue:** `themeKeys` is `Object.keys(index.coverage.themes)` filtered by `readmePresent`. That is manifest order only because `buildComponentIndex` inserts in sorted manifest order; a future change to that insertion order would silently reorder templates.
**Suggestion:** Pass an explicit manifest-ordered array if the renderer ever stops consuming `buildComponentIndex` output directly.

### IN-03: viewer Prompt anchor keeps stale data-readme after close

**File:** `scripts/lib/render.mjs`
**Issue:** `open()` sets `data-readme`/`data-readme-section` on `#vcode`; `close()` never removes them. The viewer is `display:none` when closed, so the anchor is not clickable, and the next `open()` overwrites both.
**Suggestion:** Optionally clear both attributes in `close()` for hygiene.

### IN-04: READER_CSS ships even on the synthetic empty-corpus branch

**File:** `scripts/lib/variants.mjs`, `scripts/lib/components.mjs`, `scripts/lib/render.mjs`
**Issue:** The reader CSS is appended unconditionally, while the store, shell and script are gated on a non-empty baked set (~4.5 KB of unreachable CSS in the synthetic empty branch). Every real page bakes at least one README, so this is dead weight only in tests.
**Suggestion:** Gate the CSS with the same `entries.length > 0` condition if the empty branch ever becomes a real surface.

## Verification Notes

- `node --test scripts/lib/`: 280 tests, 279 pass, 1 host skip.
- `node scripts/catalog.mjs generate --check`: 25/25 up to date.
- `node scripts/catalog.mjs validate --strict`: 0 errors, 0 warnings.
- `catalogue.json` and `components.json` byte-identical; `mockups.json` unchanged; no mockup HTML touched.

---
*Reviewed inline by the executing agent (no subagent runtime available).*
