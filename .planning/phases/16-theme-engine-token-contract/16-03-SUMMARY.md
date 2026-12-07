---
phase: 16-theme-engine-token-contract
plan: 03
subsystem: theme-engine
tags: [node, esm, css, determinism, design-tokens]

# Dependency graph
requires:
  - phase: 16-01
    provides: token contract, ThemeError, validateTheme
  - phase: 16-02
    provides: contrast math and MATRIX
provides:
  - Manifest-ordered theme listing (themeEntries)
  - Canonical token emission (canonicalTokenValue) and luminance-derived color-scheme (colorSchemeFor)
  - --kd-* declaration and full theme CSS rendering (renderDeclarations, renderThemeCss)
  - The determinism proof (repeat render, shuffled key order, CRLF/LF)
affects: [18, 19, 20]

# Actuals
actuals:
  tokens: 8100
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Validate before interpolate at the rendering boundary
    - Fixed TOKEN_KEYS and manifest iteration order for every emitted byte

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "Theme keys are re-validated against /^[a-z0-9][a-z0-9_-]*$/ before any selector interpolation, even though the manifest produced them."
  - "The :root fallback duplicates the default theme on purpose; :root[data-theme] always outranks :root by specificity."
  - "Colour tokens are lowercased on output only; the input grammar still accepts either case."

patterns-established:
  - "Byte determinism is a test contract: double render, reversed key order, LF-only, single trailing newline, increasing block order."

requirements-completed: [THEME-09]

coverage:
  - id: D1
    description: "Manifest-ordered, predicate-exact, non-mutating theme listing"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#theme entries are manifest ordered and predicate exact"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#theme entries re-order a reversed fake manifest without mutating it"
        status: pass
    human_judgment: false
  - id: D2
    description: "Full --kd-* CSS rendering with :root fallback, ordered data-theme blocks and color-scheme"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#theme css structure: :root fallback then one block per theme"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#theme css canonicalises hex and derives color-scheme"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#theme css validates before interpolating"
        status: pass
    human_judgment: false
  - id: D3
    description: "Byte determinism under repeat rendering and shuffled JSON key order"
    requirement: THEME-09
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#determinism: repeat and shuffled key order render byte-identically"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#determinism: CRLF and LF themes.json parse to the same object"
        status: pass
      - kind: integration
        ref: "node --test scripts/lib/ (318 tests, 317 pass, 1 host skip)"
        status: pass
    human_judgment: false

duration: 16min
completed: 2026-12-08
status: complete
---

# Phase 16 Plan 03: Theme Listing, CSS Rendering & Determinism Summary

**Manifest-ordered theme entries and deterministic `--kd-*` stylesheet: a `:root` fallback plus 21 ordered `:root[data-theme]` blocks with luminance-derived color-scheme**

## Performance

- **Duration:** ~16 min
- **Started:** 2026-12-07T16:06:00Z
- **Completed:** 2026-12-08T00:25:00+08:00
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- `themeEntries` filters the catalogue-visible predicate on a copy, sorts by numeric order with a bytewise folder tie-break and maps to `{ key, title, tokens }` without mutating the manifest
- `canonicalTokenValue` trims and lowercases colour tokens only; `colorSchemeFor` derives light/dark from background luminance (0.5 threshold)
- `renderThemeCss` validates every theme key and token before emitting anything, then renders 22 blocks (1 `:root` fallback + 21 themes) using only `--kd-*` names and `color-scheme`
- Determinism proven for repeat renders, reversed JSON key order per theme, LF-only output with one trailing newline and strictly increasing block order; CRLF and LF themes.json parse identically
- Full `scripts/lib` suite green: 318 tests, 317 pass, 1 host skip

## Task Commits

1. **Task 1: Manifest-ordered theme entries** - `e9c6b80` (feat)
2. **Task 2: Canonical values and full CSS rendering** - `40cea7a` (feat)
3. **Task 3: Determinism proof** - `0204206` (test)

**Plan metadata:** (docs commit that adds this SUMMARY)

## Files Created/Modified
- `scripts/lib/themes.mjs` - themeEntries, canonicalTokenValue, colorSchemeFor, renderDeclarations, renderThemeCss
- `scripts/lib/themes.test.mjs` - listing, CSS structure, canonicalisation, validation and determinism fixtures

## Decisions Made
- Theme keys are re-validated before selector interpolation even though they come from the manifest.
- The `:root` fallback duplicates the default theme deliberately; specificity keeps `:root[data-theme]` authoritative.
- Hex case is accepted on input and canonicalised to lowercase on output only.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- THEME-09's full public surface is shipped: Phase 17 can author the data, Phase 18 can render it, Phase 19 can list it, Phase 20 can wire validation.
- `generate --check` remains green with zero artifact changes (this phase ships no page).

---
*Phase: 16-theme-engine-token-contract*
*Completed: 2026-12-08*

## Self-Check: PASSED
