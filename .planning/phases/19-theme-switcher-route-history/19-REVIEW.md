---
phase: 19-theme-switcher-route-history
reviewed: 2026-12-08T10:45:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
  - scripts/lib/artifacts.test.mjs
  - theme-preview.html
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
  necessity: 0
status: clean
---

# Phase 19: Code Review Report

**Reviewed:** 2026-12-08
**Depth:** standard
**Files Reviewed:** 4
**Status:** clean (0 critical, 0 warning, 4 info)

## Summary

Reviewed the phase's source changes: the sticky-bar markup and locked UI-SPEC geometry in `KIT_CSS`, the render-blocking head script, the body route IIFE (`parseThemeHash`, null-prototype allowlist, `apply`, `change` writer, `popstate` reader, cold canonicalisation, `safeHistory`), the 21-test invariant suite and the one succeeded cross-page count pin, plus the regenerated artifact. The hash is never interpolated anywhere: it is decoded, used only as a property lookup, and the only value that reaches `setAttribute` is an allowlisted baked option value or `data-default`. Both history call sites are one-line guarded inside `safeHistory`, `apply()` always runs first, and `popstate` contains no history use. No storage, no `hashchange`, no `innerHTML`, no selector built from the hash. No Critical or Warning findings; four Info notes follow.

## Warnings

None.

## Info

### IN-01: The head script re-implements the hash grammar the body parser owns

**File:** `scripts/lib/theme-preview.mjs` (`renderThemeHeadScript` vs `parseThemeHash`)
**Issue:** Two grammar readers exist: the inline head script (must run before the body script exists) and `parseThemeHash` in `THEME_ROUTE_JS`. They could drift.
**Disposition:** accepted by design (D-01 requires the pre-paint apply with no dependencies). Drift is bounded by the test that the head allowlist equals the option values and by the cold-load UAT rows 1-2, which drive the head grammar over HTTP and `file://`.

### IN-02: `var keys` in the head script is a page-global

**File:** `scripts/lib/theme-preview.mjs` (`renderThemeHeadScript`)
**Issue:** The head script is not wrapped in an IIFE, so `keys` lands on `window`. The plan specifies this exact shape and no other page script uses the name.
**Disposition:** accepted; no action.

### IN-03: A wiring failure with JS on renders an empty bar

**File:** `scripts/lib/theme-preview.mjs` (`THEME_ROUTE_JS`)
**Issue:** When the wiring check fails, the control stays hidden and `<noscript>` renders nothing under JS, so the bar is empty. The UI-SPEC's error state explicitly asks for no error UI or retry affordance, and the page stays readable in the baked default theme.
**Disposition:** accepted by contract; no action.

### IN-04: `file://` did not throw for `pushState` in Chromium 158

**File:** `theme-preview.html` (UAT row 6)
**Issue:** The `safeHistory` guard is unexercised on `file://` in this browser because `pushState` succeeded (origin `file://`); the guard stays required for browsers/origins that do throw.
**Disposition:** recorded in the UAT matrix; the guard is pinned structurally by unit tests. No action.

---

_Reviewed: 2026-12-08_
_Reviewer: SubQ Savant 1.4 (inline gsd-code-reviewer fallback; no Agent tool in this runtime)_
_Depth: standard_
