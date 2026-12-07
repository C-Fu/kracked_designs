---
phase: 17-the-21-authored-theme-definitions
plan: 02
subsystem: testing
tags: [node-test, theme-data, spread-gate, corruption-drills, determinism]

requires:
  - phase: 17-the-21-authored-theme-definitions
    provides: themes.json (21 authored token sets + defaultTheme)
  - phase: 16-theme-engine-token-contract
    provides: scripts/lib/themes.mjs (validation, contrast, listing exports)

provides:
  - scripts/lib/themes.data.test.mjs (real-file validation, spread gate, corruption drills, byte determinism)
  - executable D-04 spread minima (SPREAD_MINIMA)

affects: [20-validation-gate]

actuals:
  tokens: 2600
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Data-acceptance suite beside the engine suite: the engine contract tests stay frozen, mutable authored data gets its own file"
    - "Frozen minima constants as executable data; every spread failure names the criterion and both numbers"
    - "Corruption drills assert ThemeError identity plus message patterns, so a vacuous pass is impossible"

key-files:
  created:
    - scripts/lib/themes.data.test.mjs
  modified: []

key-decisions:
  - "Spread minima are a frozen SPREAD_MINIMA object (D-04), measured with the engine's own colorSchemeFor boundary and leadFamily of each stack"
  - "The zero-exemption test passes { exemptions: [] } explicitly so CONTRAST_EXEMPTIONS can never mask a failure"
  - "Corruption rows mutate structuredClone(themesFile) only; the file on disk is never touched"

patterns-established:
  - "Real-file acceptance: loadThemes(root) at module scope, one assertion family per contract clause"

requirements-completed: [THEME-08]

coverage:
  - id: D1
    description: "scripts/lib/themes.data.test.mjs: real-file validation, D-04 spread gate, zero-exemption proof, corruption drills and canonical bytes"
    requirement: THEME-08
    verification:
      - kind: unit
        ref: "node --test scripts/lib/themes.data.test.mjs (9 tests pass)"
        status: pass
      - kind: integration
        ref: "node --test scripts/lib/ (327 tests, 326 pass, 1 host skip, 0 fail)"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-08
status: complete
---

# Phase 17 Plan 02: Theme Data Acceptance Suite Summary

**Executable acceptance for the authored theme data: real-manifest validation, frozen D-04 spread minima with named failures, zero-exemption contrast, five corruption drills that must fail by name, and canonical byte determinism.**

## Performance

- **Duration:** 12 min
- **Tasks:** 3
- **Files modified:** 1 (`scripts/lib/themes.data.test.mjs`, created)

## Accomplishments
- 9-test data suite over the real `themes.json` and `mockups.json`, importing all checks from the shipped engine (no re-implemented contrast or coverage logic).
- D-04 spread gate as frozen data: measured 7 light / 14 dark themes, 6 distinct radius values, 5 leading `fontSans` families, 4 leading `fontMono` families against minima 1/2/3/3/2.
- Corruption drills prove criterion 3: token removed/added, value corrupted, theme missing and the seed theme added each throw a `ThemeError` whose message names the theme and token or key.
- Canonical bytes: no CR/BOM, `JSON.stringify(JSON.parse(raw), null, 2) + '\n' === raw`, top-level key order, manifest theme order and TOKEN_KEYS token order all asserted.

## Task Commits

1. **Task 1: Real-file validation end-to-end** - `bacf995` (test)
2. **Task 2: Spread gate as data, dark default and zero-exemption proof** - `35eab03` (test)
3. **Task 3: Corruption drills, canonical bytes and full-suite gate** - `8411a55` (test)

**Plan metadata:** carried in this SUMMARY's own `docs(17-02)` commit.

## Files Created/Modified
- `scripts/lib/themes.data.test.mjs` - the data-acceptance suite.

## Decisions Made
- `SPREAD_MINIMA` is frozen and every failure message starts with `spread gate:` and quotes measured vs minimum, per D-04.
- Light/dark classification reuses `colorSchemeFor` (the engine's own luminance boundary) rather than a second definition.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Phase 17 acceptance surface is complete: the engine gate plus the data suite; visual review remains Phase 18/20 by design (D-03).
- No blockers.

---
*Phase: 17-the-21-authored-theme-definitions*
*Completed: 2026-12-08*

## Self-Check: PASSED
