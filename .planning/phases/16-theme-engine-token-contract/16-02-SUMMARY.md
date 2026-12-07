---
phase: 16-theme-engine-token-contract
plan: 02
subsystem: theme-engine
tags: [node, esm, wcag, contrast, design-tokens]

# Dependency graph
requires:
  - phase: 16-01
    provides: ThemeError, token contract and grammars
provides:
  - WCAG relative luminance, contrast ratio and hex parsing (hexToRgb, relativeLuminance, contrastRatio)
  - The eight-pair MATRIX with per-role thresholds (ROLE_THRESHOLDS)
  - Named measured exemptions (CONTRAST_EXEMPTIONS) and checkContrast findings
  - The bidirectional kit contract (KIT_SECTIONS, KIT_USAGE)
  - Contrast aggregation into validateThemeFile
affects: [17, 18, 20]

# Actuals
actuals:
  tokens: 9600
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Role-derived thresholds (minRatio comes from ROLE_THRESHOLDS[role])
    - Shrinking exemption budget matched at 2 decimals

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "Pass/fail compares the 2-decimal measured ratio to minRatio, matching exemption matching semantics."
  - "Exemption processing is ordered: duplicate, unknown pair, invalid ratio, ratio mismatch, stale, then suppression."
  - "KIT_USAGE is the bridge that keeps D-01 bidirectional until the Phase 18 kit CSS exists."

patterns-established:
  - "Contrast findings are plain objects with code/theme/pair/role/ratio/minRatio/message, ordered MATRIX then exemption order."

requirements-completed: [THEME-09]

coverage:
  - id: D1
    description: "WCAG contrast math with golden values and the eight-pair MATRIX"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#contrast math"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#contrast check reports a failing pair with theme, pair, ratio and threshold"
        status: pass
    human_judgment: false
  - id: D2
    description: "Measured exemptions, per-role thresholds and aggregation into validateThemeFile"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#role thresholds: one pass and one fail case per role"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#exemptions are honoured only on exact measured matches"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#validateThemeFile aggregates contrast findings into one ThemeError"
        status: pass
    human_judgment: false
  - id: D3
    description: "Bidirectional kit usage contract against MATRIX"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#kit matrix is bidirectional"
        status: pass
    human_judgment: false

duration: 18min
completed: 2026-12-07
status: complete
---

# Phase 16 Plan 02: Contrast Gate Summary

**Eight-pair contrast matrix with role-derived WCAG thresholds, a shrinking measured exemption budget and a bidirectional kit contract**

## Performance

- **Duration:** ~18 min
- **Started:** 2026-12-07T15:55:00Z
- **Completed:** 2026-12-07T16:05:00Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- WCAG sRGB linearisation and contrast ratio pinned by golden values (`#000000`/`#ffffff` = 21, white luminance exactly 1, `#777777` on white 4.48)
- `MATRIX` of exactly the eight D-01 pairs, each `minRatio` taken from `ROLE_THRESHOLDS[role]` (D-02), proven by a per-role pass/fail test
- `CONTRAST_EXEMPTIONS` as a shrinking budget (D-03): exact theme+pair+2-decimal-ratio matches suppress a failing pair; duplicate, unknown-pair, invalid, ratio-mismatch and stale entries are findings
- `validateThemeFile` aggregates every theme's contrast findings into one `theme-contrast` ThemeError in manifest order
- `KIT_SECTIONS`/`KIT_USAGE` keep the matrix honest in both directions until the Phase 18 kit exists

## Task Commits

1. **Task 1: Contrast math and the MATRIX** - `4bea6e5` (feat)
2. **Task 2: Measured exemptions and role thresholds** - `8fc4bca` (feat)
3. **Task 3: Bidirectional kit usage contract** - `72963da` (feat)

**Plan metadata:** (docs commit that adds this SUMMARY)

## Files Created/Modified
- `scripts/lib/themes.mjs` - contrast constants, math, checkContrast, kit contract, validateThemeFile aggregation
- `scripts/lib/themes.test.mjs` - golden values, per-role, exemption and kit-matrix fixtures

## Decisions Made
- Pass/fail and exemption matching both use the 2-decimal measured ratio, so displayed numbers and decisions agree.
- Exemption checks run in a fixed order (duplicate → unknown → invalid → ratio → stale → suppress).
- The default test token set uses a border that passes its UI-component threshold so complete-theme fixtures exercise only the intended failure.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The contrast gate is settled; Phase 17 can author the 21 theme definitions against it.
- 16-03 completes the public surface (ordered entries, CSS rendering, determinism).

---
*Phase: 16-theme-engine-token-contract*
*Completed: 2026-12-07*

## Self-Check: PASSED
