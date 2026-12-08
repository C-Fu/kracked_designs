---
phase: 22-component-extras
plan: 02
subsystem: theme-preview
tags: [contrast-matrix, theme-engine, data-attributes, accessibility, no-client-math]

requires:
  - phase: 16-20
    provides: "MATRIX, contrastRatio, round2, themeEntries, the theme switcher route and the token-pure KIT_CSS"
provides:
  - "round2 exported from themes.mjs as the engine's single 2-decimal serialisation"
  - "renderContrastSection: 8 MATRIX-ordered badge rows with engine-baked per-theme ratios"
  - "updateBadges(key) riding apply(): text/class rewrite from baked data, no second router"
  - "The regenerated theme-preview.html carrying the Contrast matrix section"
affects: [theme-preview, themes, phase-24-live-token-editor]

actuals:
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns: ["Engine bakes ratios into data-ratios; the browser only parses and compares baked strings"]

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - theme-preview.html

key-decisions:
  - "round2 is exported rather than re-implemented, so baked ratios equal the gate's rounding by construction"
  - "Rows and thresholds come from MATRIX only; there is no second pair list"
  - "updateBadges is called after the single data-theme write in apply(), so cold hash, change and popstate share one path"

patterns-established:
  - "Baked-data UI: server computes engine values, client parses strings and compares against baked thresholds"

requirements-completed: [THEME-15]

coverage:
  - id: D1
    description: "Contrast matrix section: 15th and last section, 8 MATRIX-ordered rows with pair id, role ≥ threshold, default-theme ratio and PASS/FAIL badge"
    requirement: THEME-15
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#contrast matrix: one row per MATRIX pair"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#contrast matrix: thresholds and roles come from MATRIX"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#contrast matrix: baked ratios equal a fresh engine run"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#contrast matrix: default render matches the gate verdict"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#contrast matrix is the last section after the token strip"
        status: pass
    human_judgment: false
  - id: D2
    description: "Badge updates on theme switch from baked data through apply(): no client math, no innerHTML, no second listener or history write"
    requirement: THEME-15
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#badge updates ride apply"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#rows are collected once"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#updateBadges duplicates no engine math and injects no markup"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#updateBadges reads baked segments and falls back to the default theme"
        status: pass
    human_judgment: false
  - id: D3
    description: "Acceptance: badge legibility for every theme x pair x treatment, ledger-only colour tokens, regenerated artifact as the only artifact change, full gate green"
    requirement: THEME-15
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#badge treatments stay legible"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#contrast CSS uses only MATRIX-ledger tokens"
        status: pass
      - kind: automated_ui
        ref: "playwright over http://127.0.0.1:8788/theme-preview.html at 320px with harry_potter_moodboard_ui selected: innerWidth 320, documentElement.scrollWidth 305, 0 overflowing contrast elements"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs generate --check (26 artifacts up to date); validate --strict (0 errors, 0 warnings); node --test (382 tests, 380 pass, 2 expected skips)"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 22 Plan 02 Summary

**MATRIX-driven Contrast matrix on theme-preview.html: 8 engine-baked badge rows, switcher updates through the existing apply(), zero client-side contrast math**

## Performance

- **Duration:** ~20 min
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- `round2` exported from `themes.mjs`; the preview bakes `round2(contrastRatio(fg, bg)).toFixed(2)` per theme per MATRIX pair into `data-ratios` and never recomputes in the browser.
- 15th section `contrast` (heading/note/`kit-contrast` markup, token-pure CSS, 640px stacking) with the default theme's ratio and verdict server-rendered.
- `updateBadges(key)` called once by `apply()` after the single `data-theme` write: textContent + classList only, default-theme fallback, no new listener/history/reload.
- `theme-preview.html` regenerated; it is the only changed artifact.

## Task Commits

1. **Task 1: Contrast section from MATRIX with baked ratios** - `ee12e20` (feat)
2. **Task 2: Badge updates ride apply()** - `66d190c` (feat)
3. **Task 3: Acceptance + regenerated artifact** - `d9ab459` (feat)

**Plan metadata:** docs commit (this SUMMARY + STATE/ROADMAP/REQUIREMENTS)

## Files Created/Modified
- `scripts/lib/themes.mjs` - `round2` exported
- `scripts/lib/theme-preview.mjs` - contrast section, KIT_CSS rules, `updateBadges` in the route script
- `scripts/lib/theme-preview.test.mjs` - 11 new invariants plus the section-heading/copy map updates
- `theme-preview.html` - regenerated artifact

## Decisions Made
- The existing DOM-identity normaliser was extended to mask `data-ratios` and the server-rendered ratio text, because both are default-theme-derived data exactly like the token values it already masks. The assertion (identical structure across themes) is unchanged in strength.
- Browser backstops were measured with the Playwright tooling over a local HTTP server rather than skipped.

## Deviations from Plan

None - plan executed as written. (The normaliser extension above is the required consequence of the plan's own "identical DOM across themes" must-have, not a scope change.)

## Issues Encountered
- `git` warns that `.mjs`/`.txt` working copies may be CRLF on Windows; committed blobs are LF as the repo's `.gitattributes` intends.

## Backstop Evidence (browser)

- **320 px** (viewport 320x800, `harry_potter_moodboard_ui` selected - the longest theme key): `document.documentElement.scrollWidth` = **305** <= `window.innerWidth` = **320**; zero contrast-section elements with `scrollWidth > clientWidth + 1`; 8 rows; first row 21 ratio segments; longest `data-ratios` 429 chars; badge text and ratio read from the active theme's baked segment (14.72:1, PASS).
- **200% zoom**: browser zoom halves the CSS layout viewport, so 200% on a 640 px window is the 320 px layout measured above; a separate 640 px run also showed `scrollWidth` 625 <= 640 and zero overflowing contrast elements. Pure text-only zoom was not separately exercised.
- **popstate**: after Back, the hash cleared, the select returned to the default (`imperial_ui`) and the badges showed that theme's baked segment (17.00:1) - the same apply() path.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 24's live token editor can call the same badge path once it re-renders ratios; the section is additive and the gate is green.

## Self-Check: PASSED
