---
phase: 16-theme-engine-token-contract
plan: 01
subsystem: theme-engine
tags: [node, esm, validation, design-tokens, css-injection]

# Dependency graph
requires: []
provides:
  - The fixed 10-token theme contract (TOKEN_KEYS, TOKEN_SPEC, CSS_VARS)
  - Named-failure token validation (ThemeError, validateTheme)
  - themes.json envelope and manifest-coverage validation (validateThemeShape, validateThemeFile)
  - The module's single async disk access (loadThemes)
affects: [17, 18, 19, 20]

# Actuals
actuals:
  tokens: 8700
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Pure leaf module with one async loader
    - Named failure object (ThemeError) carrying code + theme + token
    - Shared character ban before any per-token grammar

key-files:
  created:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs
  modified: []

key-decisions:
  - "TOKEN_KEYS is the only iteration order; token objects are never iterated by key order."
  - "The character ban runs before every grammar so a banned value can never be reported as a hex/font error."
  - "Theme coverage uses the catalogue-visible predicate with the same total order (order, then bytewise folder) that themeEntries will use."
  - "loadThemes validates the envelope shape only; coverage needs the manifest and stays in validateThemeFile."

patterns-established:
  - "Reject, never sanitise: grammars are anchored full-match and failures are named ThemeErrors."
  - "Table-driven node:test fixtures with one accepted and one rejected case per boundary."

requirements-completed: [THEME-09]

coverage:
  - id: D1
    description: "Token contract with injection-proof grammars and exact-set validation"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#colour grammar accepts only full 6-digit hex"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#radius grammar boundaries"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#font stack grammar boundaries"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#shared character ban rejects injection before any grammar"
        status: pass
    human_judgment: false
  - id: D2
    description: "themes.json shape, exact manifest coverage and the async loader"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#theme file coverage is exact against the real manifest"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#loadThemes round-trips a themes.json file"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-07
status: complete
---

# Phase 16 Plan 01: Theme Engine & Token Contract Summary

**Injection-proof 10-token theme contract with named-failure validation, exact manifest coverage and a single async loader**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-07T15:40:00Z
- **Completed:** 2026-12-07T15:54:00Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- Fixed 10-token contract (7 colours, radius, 2 font stacks) with `--kd-*` CSS variable names and frozen specs
- Shared character ban (control chars, `; { } < > \ @ !`, `url(`, `var(`, `expression(`) applied before every grammar; adversarial values like `Inter; } body{display:none}` and `</style><script>` are rejected, never rewritten
- Anchored radius (cap 128px / 8rem) and font-stack grammars (1-8 families, final generic required)
- Exact-set token validation reporting missing and extra tokens together
- themes.json envelope validation plus exact coverage of the manifest's 21 catalogue-visible themes with a live `defaultTheme`
- `loadThemes` as the module's only disk access, with named `theme-load` failures

## Task Commits

1. **Task 1: Token contract and colour grammar** - `6169749` (feat)
2. **Task 2: Radius and font grammars behind a shared character ban** - `2ef8320` (feat)
3. **Task 3: themes.json shape, manifest coverage and async loader** - `30a9c71` (feat)

**Plan metadata:** (docs commit that adds this SUMMARY)

## Files Created/Modified
- `scripts/lib/themes.mjs` - the theme engine leaf module
- `scripts/lib/themes.test.mjs` - table-driven fixtures for every grammar boundary, exact-set, coverage and loader

## Decisions Made
- The ban precedes every grammar so banned values are always reported as `theme-banned-character`.
- Coverage order is a single total order (numeric `order`, then bytewise folder) shared with the later `themeEntries`.
- `loadThemes` validates only the envelope shape; manifest coverage stays in `validateThemeFile` because it needs the manifest.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The validator half of THEME-09 is in place; 16-02 adds the contrast gate over the same module.

---
*Phase: 16-theme-engine-token-contract*
*Completed: 2026-12-07*

## Self-Check: PASSED