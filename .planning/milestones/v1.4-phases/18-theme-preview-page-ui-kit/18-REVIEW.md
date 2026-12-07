---
phase: 18-theme-preview-page-ui-kit
reviewed: 2026-12-08T10:20:00Z
depth: standard
files_reviewed: 12
files_reviewed_list:
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/artifacts.mjs
  - scripts/catalog.mjs
  - scripts/lib/render.mjs
  - scripts/lib/artifacts.test.mjs
  - scripts/lib/variants.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/render.test.mjs
  - scripts/lib/authoring.test.mjs
  - theme-preview.html
  - index.html
findings:
  critical: 0
  warning: 1
  info: 3
  total: 4
  necessity: 0
status: issues_found
---

# Phase 18: Code Review Report

**Reviewed:** 2026-12-08
**Depth:** standard
**Files Reviewed:** 12
**Status:** issues_found (1 Warning fixed, Info-only remainder)

## Summary

Reviewed the phase's source changes: the new composer and its 13-test suite, the artifact-registry flip, the CLI threading, the hero-nav anchor, and the four repinned test files (plus the authoring dogfood fixture the plan did not enumerate). The composer is a pure function over engine data - no disk, clock, DOM or script - and every interpolated manifest/token string crosses `esc()` at the HTML boundary. Token values never reach a selector or a declaration name; `KIT_CSS` is proven literal-free, legacy-name-free, webfont-free and bounded to four sizes, two weights and the 4px spacing scale by test. The registry change is covered from both sides (expected set and root-name orphan scan) and the byte gate proves the committed artifact matches. One Warning was found and fixed; three Info notes follow.

## Warnings

### W-01: Invalid-field accent border never applied (specificity)

**File:** `scripts/lib/theme-preview.mjs` (`KIT_CSS`)
**Issue:** `.kit-field [aria-invalid="true"]{border-color:var(--kd-accent)}` has specificity (0,2,0), but the earlier `.kit-field input[type=text]{...}` rule is (0,2,1). The invalid input kept the neutral border, so the UI-SPEC's "invalid border + message via accent" rendered as message-only.
**Fix:** Narrowed the rule to `.kit-field input[aria-invalid="true"]` (equal specificity, later in source). Verified by the unchanged purity/typography/spacing gates.
**Disposition:** fixed in `163cedf`.

## Info

### IN-01: Native control accents were UA-default; switch knob was off-centre

**File:** `scripts/lib/theme-preview.mjs` (`KIT_CSS`)
**Issue:** Checkbox/radio accents came from the browser default (a non-token colour), and the checked switch knob sat at 24px where the geometry implies 26px.
**Fix:** Added `accent-color: var(--kd-accent)` for native checks and moved the checked knob to 26px. Both are token-derived and gate-clean.
**Disposition:** fixed opportunistically in `163cedf`.

### IN-02: The theme select is deliberately un-wired

**File:** `theme-preview.html` / `scripts/lib/theme-preview.mjs`
**Issue:** The native select changes its own value and nothing reacts. A reader could mistake this for a broken control.
**Disposition:** deferred by design - D-05/UI-SPEC assign switching, `#theme/<key>` routing and history to Phase 19; adding a partial handler here would violate the phase contract.

### IN-03: Two trailing optional positionals invite a silent swap

**File:** `scripts/lib/artifacts.mjs`
**Issue:** `expectedArtifacts(manifest, componentsIndex, readmes = {}, themeFile)` - a caller passing `themeFile` third would silently be treated as the README corpus and only fail later at render.
**Disposition:** deferred; the signature is the plan's locked contract and every call site in the tree passes arguments positionally and correctly.

---

_Reviewed: 2026-12-08_
_Reviewer: SubQ Savant 1.4 (inline gsd-code-reviewer fallback; no Agent tool in this runtime)_
_Depth: standard_
