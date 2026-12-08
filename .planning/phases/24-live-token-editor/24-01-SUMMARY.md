---
phase: 24-live-token-editor
plan: "01"
subsystem: theme-engine
tags: [token-grammar, contrast-math, serialization, node-test]

# Dependency graph
requires:
  - phase: 16-theme-engine-token-contract
    provides: TOKEN_KEYS/TOKEN_SPEC/CSS_VARS, grammars, MATRIX and contrast math
  - phase: 20-validation-gate-acceptance-hardening
    provides: the strict gate the serialized text must stay honest against
provides:
  - GRAMMAR (frozen grammar data derived from TOKEN_SPEC)
  - pure checkToken/canonicalizeToken and parseHex6/channelLuminance/luminanceOfRgb/contrastOfHex
  - THEME_GRAMMAR_JS / THEME_CONTRAST_JS self-contained page source strings
  - RADIUS_CAPS export
affects: [24-02 theme-preview editor, any future theme-tooling page]

actuals:
  tokens: 22800
  tasks: 2
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Engine source as page source: pure function declarations serialized with toString() and concatenated, never re-implemented"
    - "Grammar data as one frozen GRAMMAR object; regexes are constructed from its sources"

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "Hex parsing requires a leading # (stricter than a bare strip) so hexToRgb's existing rejections are preserved exactly"
  - "checkToken inlines canonicalization over grammar.kinds so it references only parameters and locals; canonicalizeToken stays the separate shared canonicalizer"

patterns-established:
  - "Parity tables: one fixture table run through both the Node function and the evaluated serialized text, asserting verdict, code and canonical value"

requirements-completed: [THEME-14]

coverage:
  - id: D1
    description: "Token grammar lives once as GRAMMAR data, with Node and the page running the same checkToken/canonicalizeToken text (THEME_GRAMMAR_JS)"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#serialized grammar: colour parity between the Node engine and the evaluated text"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#serialized grammar: every kind matches the Node engine on boundary fixtures"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#serialized grammar: banned characters and sequences reject every kind identically"
        status: pass
    human_judgment: false
  - id: D2
    description: "Contrast core (parse, luminance, ratio, round2) lives once and ships as THEME_CONTRAST_JS, with hexToRgb/relativeLuminance/contrastRatio behaviour unchanged"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#serialized contrast: identical two-decimal ratios for every MATRIX pair"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#contrast math"
        status: pass
    human_judgment: false
  - id: D3
    description: "Serialization self-containment: no runtime references, no backtick/template opener, math constants only in the contrast text, deterministic rebuilds"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#serialized grammar text is self-contained and rebuilds identically"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#serialized contrast text is self-contained and owns the math constants"
        status: pass
    human_judgment: false

duration: 18min
completed: 2026-12-08
status: complete
---

# Phase 24 Plan 01: Engine serialization Summary

**Grammar and contrast cores made serializable: TOKEN_SPEC-derived GRAMMAR data, pure checker/math functions, THEME_GRAMMAR_JS/THEME_CONTRAST_JS source strings, and Node-vs-page parity proven over every token kind and all 8 MATRIX pairs.**

## Performance

- **Duration:** 18 min
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments

- `GRAMMAR` is now the single literal home of the hex/radius/font pattern sources, radius caps, generic-family list and banned character/sequence data; `RADIUS_CAPS` is exported for the page's error copy.
- `checkToken` and `canonicalizeToken` are pure functions serialized into `THEME_GRAMMAR_JS`; `validateTokenValue` throws the same `ThemeError` codes and messages from their verdicts.
- `parseHex6`, `channelLuminance`, `luminanceOfRgb` and `contrastOfHex` are the pure contrast core serialized into `THEME_CONTRAST_JS`; `hexToRgb`, `relativeLuminance` and `contrastRatio` keep their exact API and throws.
- Parity tables run identical fixtures through Node and the evaluated page text for every token kind, including banned characters/sequences, canonical values and two-decimal ratios; self-containment and determinism are asserted on the shipped text.

## Task Commits

1. **Task 1: One token grammar end-to-end** - `3087be9` (feat)
2. **Task 2: All grammar kinds plus the serialized contrast core** - `cac9b01` (feat)

**Plan metadata:** this SUMMARY commit (docs).

## Files Created/Modified

- `scripts/lib/themes.mjs` - GRAMMAR, RADIUS_CAPS, checkToken, canonicalizeToken, THEME_GRAMMAR_JS, parseHex6/luminance/contrast core, THEME_CONTRAST_JS
- `scripts/lib/themes.test.mjs` - parity tables, caps/family/kinds parity, self-containment and rebuild-identical tests

## Decisions Made

- `parseHex6` requires the leading `#` rather than merely stripping one when present: without that, `hexToRgb('123456')` would start accepting a value it rejects today, breaking the preserved contract.
- `checkToken` performs its own trim/lowercase on acceptance (driven by `grammar.kinds`) so it references only parameters and locals; `canonicalizeToken` remains the shared canonicalizer used by `canonicalTokenValue` and the page's `canonical` API.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Next Phase Readiness

- Plan 24-02 can import `THEME_GRAMMAR_JS`, `THEME_CONTRAST_JS` and `RADIUS_CAPS` to wire the editor without duplicating any grammar or math.

---
*Phase: 24-live-token-editor*
*Completed: 2026-12-08*
