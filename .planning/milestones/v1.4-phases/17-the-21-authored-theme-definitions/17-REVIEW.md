---
phase: 17-the-21-authored-theme-definitions
reviewed: 2026-12-07T16:56:08Z
depth: standard
files_reviewed: 2
files_reviewed_list:
  - themes.json
  - scripts/lib/themes.data.test.mjs
findings:
  critical: 0
  warning: 0
  info: 2
  total: 2
  necessity: 0
status: issues_found
---

# Phase 17: Code Review Report

**Reviewed:** 2026-12-07T16:56:08Z
**Depth:** standard
**Files Reviewed:** 2
**Status:** issues_found (Info-only)

## Summary

Reviewed the two source files Phase 17 changed: the authored `themes.json` (21 token sets + `defaultTheme`) and the data-acceptance suite `scripts/lib/themes.data.test.mjs`. The data file is canonical (LF, 2-space, manifest theme order, TOKEN_KEYS token order, lowercase hex), passes the Phase 16 grammar and the 8-pair contrast matrix with zero exemptions, and contains no duplicate token sets. The test suite imports every check from the shipped engine (no re-implemented contrast or coverage logic), mutates only clones in the corruption drills, and asserts on `ThemeError` identity plus message patterns so no drill can pass vacuously. No Critical or Warning findings; two Info notes below.

## Info

### IN-01: Seed-theme drill clones a hard-coded theme key

**File:** `scripts/lib/themes.data.test.mjs:142`
**Issue:** The "seed theme added" corruption row does `structuredClone(copy.themes.imperial_ui)`. If `imperial_ui` is ever renamed or removed from the manifest, this drill would fail with a `TypeError` (undefined clone source) instead of the intended named `ThemeError` assertion, obscuring the real cause. The drill's point is the extra key, not which valid theme it clones.
**Fix:** Clone any valid entry instead of a named one:
```js
copy.themes.abstract_brutalist_ui = structuredClone(Object.values(copy.themes)[0]);
```

### IN-02: Phosphor-green body text in telemetry_rack_ui is worth a colour-vision look

**File:** `themes.json` (`telemetry_rack_ui.text` = `#00ff66`)
**Issue:** The engine's numeric contrast passes comfortably (green on near-black), and the value is faithful to the mockup's CRT identity. However, saturated pure-green ink can be hard to read for users with deuteranopia/protanopia, whose difficulty the WCAG ratio does not measure. This is a nuance, not a defect - the mockup is a green-phosphor terminal by design.
**Fix:** No change required now. Confirm during Phase 20's browser UAT (D-03); if it reads poorly, a slightly desaturated `#9dffb8`-family ink keeps the character with better legibility.

---

_Reviewed: 2026-12-07T16:56:08Z_
_Reviewer: SubQ Savant 1.4 (inline gsd-code-reviewer fallback; no Agent tool in this runtime)_
_Depth: standard_
