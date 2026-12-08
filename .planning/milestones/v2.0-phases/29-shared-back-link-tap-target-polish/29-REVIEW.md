---
phase: 29-shared-back-link-tap-target-polish
reviewed: 2026-12-08T05:54:25Z
depth: standard
files_reviewed: 10
files_reviewed_list:
  - scripts/lib/reader.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/components.mjs
  - scripts/lib/variants.mjs
  - scripts/lib/reader.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/variants.test.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
  necessity: 0
status: issues_found
---

# Phase 29: Code Review Report

**Reviewed:** 2026-12-08T05:54:25Z
**Depth:** standard
**Files Reviewed:** 10
**Status:** issues_found

## Summary

Reviewed the Phase 29 source changes: `SHARED_LINK_CSS` and its two consumers, the three deleted duplicate rules, six new test pins and the byte-baseline re-pin. The production diff is minimal and correct - one declaration site, no cycle (`theme-preview.mjs` already imported from `reader.mjs`), Rule B purely additive (no existing rule declares `display`, `min-height` or `padding-inline` on those selectors), and the wrapper reset's (0,2,2) specificity beats the UA `p` margin. The regenerated artifacts are generated output and were verified by `generate --check` plus the style-stripped diff rather than reviewed as source.

No Critical or Warning findings. Four Info observations, none requiring a change in this phase.

## Info

### IN-01: Rule B fixes height only; one kit-appbar link relies on the spacing exception

**File:** `scripts/lib/reader.mjs:29`
**Issue:** `.kit-appbar nav a` "Grid" measures 21.7px wide by 24px tall at 320px. WCAG 2.2 SC 2.5.8's size criterion is not met by width alone; conformance rests on the 24px-diameter spacing exception (16px gaps between links). The frozen UI-SPEC defines Rule B as a height-only fix, so this is an observation, not a contract violation.
**Fix:** None now. If a future UI-SPEC widens Rule B, add horizontal padding to the nav anchors.

### IN-02: The shared rule mixes target geometry with the back link's type role

**File:** `scripts/lib/reader.mjs:23`
**Issue:** Rule A carries `font-size/font-weight/line-height/text-decoration` beside `display/align-items/min-height/padding-inline`. For `.back` these are the declarations moved from its deleted page rule; for `.kit-back` the old rule declared only `font-size`, so it now also takes `400/1.5/no-underline` from here (the underline removal is explicitly approved by the UI-SPEC, and `KIT_CSS` already sets 400/1.5, so no visual change). One compound rule owning two concerns makes a future divergence of the two back-link roles harder to express.
**Fix:** If the roles ever diverge, split into a geometry rule and a type rule at the same single source.

### IN-03: The Rule A/Rule B pins match exact minified formatting

**File:** `scripts/lib/reader.test.mjs:783-800`
**Issue:** The regexes embed the exact declaration order and separators of `SHARED_LINK_CSS`. A semantically equivalent reformat (spaces, reordering) fails the pin. This is intentional exactness against the frozen UI-SPEC text, but it couples the test to formatting rather than meaning.
**Fix:** None - keep exactness while the UI-SPEC is the contract; revisit only if the rule becomes configurable.

### IN-04: `here` is declared at the bottom of the test file

**File:** `scripts/lib/reader.test.mjs:782`
**Issue:** `const here = dirname(fileURLToPath(import.meta.url))` sits after all pre-existing tests instead of beside the imports. Module evaluation makes it correct, but a reader scanning the top has to jump to the end to find it.
**Fix:** Move it next to the other module-level helpers.

---

_Reviewed: 2026-12-08T05:54:25Z_
_Reviewer: SubQ Savant (gsd-code-reviewer equivalent, inline - no Agent tool in this runtime)_
_Depth: standard_
