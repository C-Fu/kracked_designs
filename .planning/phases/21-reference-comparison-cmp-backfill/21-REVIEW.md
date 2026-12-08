---
phase: 21-reference-comparison-cmp-backfill
reviewed: 2026-12-08T03:35:47Z
depth: standard
files_reviewed: 11
files_reviewed_list:
  - scripts/lib/references.mjs
  - scripts/lib/references.test.mjs
  - scripts/lib/variants.mjs
  - scripts/lib/variants.test.mjs
  - scripts/lib/artifacts.mjs
  - scripts/catalog.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/byte-baseline.test.mjs
  - harry_potter_moodboard_ui/README.md
  - metro_ui/README.md
  - shoes_ui/README.md
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 1
status: issues_found
---

# Phase 21: Code Review Report

**Reviewed:** 2026-12-08T03:35:47Z
**Depth:** standard
**Files Reviewed:** 11
**Status:** issues_found

## Summary

The phase adds one pure rendering module with a single async loader, threads injected reference data through the artifact registry, and backfills 41 README component rows. The design holds up under review: every interpolated value passes `esc()`, the URL encoder is applied per segment before escaping, the header parser bounds-checks every read and returns `null` on truncation, and the optional data argument defaults to `{}` so existing callers keep their bytes. One warning (an attribute-injection foot-gun on injected size data) was fixed during the review; three informational notes are recorded below and accepted.

## Warnings

### WR-01: Injected reference dimensions were interpolated unvalidated

**File:** `scripts/lib/references.mjs:214`
**Issue:** `renderReferenceSection` accepts an injected `sizes` Map. The values come from `imageSize` in production (numbers), but the renderer trusted any Map entry and interpolated `size.width`/`size.height` straight into attributes. A caller or fixture passing a string such as `10" onload="x` would break out of the attribute.
**Fix:** Emit dimensions only when both values are finite positive numbers and interpolate `Number(...)`; a unit test feeds a hostile Map and asserts nothing escapes.
**Status:** fixed in `8ab23f2`.

## Info

### IN-01: `path.posix.basename` throws on a non-string reference

**File:** `scripts/lib/references.mjs:199`
**Issue:** A manifest-validated reference is always a string, so this is latent only; a fixture with `references: [null]` would raise `TypeError` instead of rendering.
**Fix:** Coerce with `String(refPath)` if the API is ever exposed to unvalidated input.

### IN-02: The index.html exception now pins every post-v1.3 hunk, not just the hero nav

**File:** `scripts/lib/byte-baseline.test.mjs:151`
**Issue:** The baseline was recorded from the current `index.html`, which already carries an unrelated regenerated paragraph; the test named "differs only by the hero hunk" proves the pin matches, not that only one hunk exists. This is inherent to recording a baseline in a shared checkout.
**Fix:** None required now; re-record after the shared tree settles if the paragraph's owner changes it.

### IN-03: `svgSize` is tried on every unknown binary

**File:** `scripts/lib/references.mjs:143`
**Issue:** Any unrecognised buffer is decoded as UTF-8 and scanned for an `<svg>` tag; a binary that happens to contain one could report bogus dimensions. Risk is negligible (all real formats match earlier) and the values are only width/height hints.
**Fix:** If it ever matters, require the buffer to start with `<`/BOM/XML declaration before scanning.

---

_Reviewed: 2026-12-08T03:35:47Z_
_Reviewer: SubQ Savant (gsd-code-reviewer workflow, run inline)_
_Depth: standard_
