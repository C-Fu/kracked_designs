---
phase: 18-theme-preview-page-ui-kit
plan: 01
subsystem: ui
tags: [theme-engine, ui-kit, css-tokens, node-test]

# Dependency graph
requires:
  - phase: 16-theme-engine-token-contract
    provides: TOKEN_KEYS, CSS_VARS, themeEntries, renderThemeCss, canonicalTokenValue, MATRIX
  - phase: 17-the-21-authored-theme-definitions
    provides: the 21 authored theme token sets and the defaultTheme key
provides:
  - scripts/lib/theme-preview.mjs (renderThemePreview, SECTION_ORDER, KIT_CSS)
  - scripts/lib/theme-preview.test.mjs (13 tests: determinism, structure, accessibility, purity, typography, spacing, token strip, real data)
  - the 14-section token-only UI kit DOM that the artifact registry will publish
affects: [18-02 artifact registration, 19 theme switcher, 20 validation gate & UAT]

# Actuals (#2632)
actuals:
  tokens: 10629
  tasks: 3
  commits: 3

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Pure composer module: (manifest, themeFile) -> one deterministic HTML string
    - Engine-owned vocabulary at every interpolation (CSS_VARS, themeEntries, renderThemeCss, canonicalTokenValue)
    - Token-purity enforced by test over the exported KIT_CSS string only (never the whole document)

key-files:
  created:
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
  modified: []

key-decisions:
  - "Token strip samples use swatches for the 7 colours + radius and font specimens for the 2 font tokens, matching D-03 and keeping exactly one rule per TOKEN_KEY."
  - "Purity assertions run against KIT_CSS, never the rendered document: the engine style block legitimately carries 21 themes' hex values."
  - "Section markup is a fixed id -> heading/note/sample table so identical DOM across themes is structural, not conditional."

patterns-established:
  - "Kit CSS is token-only by construction (zero custom-property declarations, every var() is --kd-*) and by test."
  - "Theme select and token values are escaped engine data, never hand-typed names."

requirements-completed: [THEME-11]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "renderThemePreview composes the complete 14-section kit, 21-option theme select and 10-row token strip from themes.json"
    requirement: THEME-11
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#real data: 21 options, 21 theme blocks, deterministic bytes"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#fourteen sections in the fixed UI-SPEC order with ids, headings and data-component hooks"
        status: pass
    human_judgment: false
  - id: D2
    description: "KIT_CSS is token-pure: --kd-* only, four sizes, two weights, 4px spacing scale, one sample rule per token"
    requirement: THEME-11
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#KIT_CSS is token-pure"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#typography is bounded to four sizes and two weights"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#spacing uses the declared 4px scale"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#every token has exactly one swatch/specimen rule"
        status: pass
    human_judgment: false
  - id: D3
    description: "Visual result at 360px and 200% zoom with the longest theme title and font stack"
    verification: []
    human_judgment: true
    rationale: "Overflow and long-text backstops are visual; node:test can only assert structure and CSS bounds. Deferred to the Phase 20 browser UAT by design (18-RESEARCH assumption A2)."

# Metrics
duration: 25min
completed: 2026-12-08
status: complete
---

# Phase 18 Plan 01 Summary

**A pure theme-preview composer that renders the 14-section token-only UI kit, the 21-option theme select and the 10-row token strip from engine data alone, pinned by 13 tests**

## Performance

- **Duration:** ~25 min
- **Tasks:** 3
- **Files modified:** 2 (both created)

## Accomplishments
- `renderThemePreview(manifest, themeFile)` returns one complete deterministic document: engine theme blocks, `:root` fallback, baked `data-theme` on `<html>`, the manifest-ordered select and all 14 labelled sections.
- `KIT_CSS` is token-pure by construction and by test: no custom-property declaration, no colour literal, no legacy name, no webfont, no literal radius, no `[data-theme]` selector, no motion.
- The token strip is engine-driven: names from `CSS_VARS`, values from `canonicalTokenValue` over the default theme, one sample rule per token.
- Accessibility locks are tests: one h1, 14 h2, skip link first, every button `type="button"`, resolved `aria-describedby`, scoped table headers, labelled navs, breadcrumb `aria-current`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Shell, select, sections scaffold, token strip** - `40f5871` (feat)
2. **Task 2: Full kit content, states and constant copy** - `23f54ca` (feat)
3. **Task 3: Complete KIT_CSS and the gate tests** - `1cffc3c` (feat)

## Files Created/Modified
- `scripts/lib/theme-preview.mjs` - the pure composer: `SECTION_ORDER`, section heading/note/sample table, `KIT_CSS`, `renderThemePreview`.
- `scripts/lib/theme-preview.test.mjs` - 13 tests: determinism, marker placement, theme blocks, select order, token strip, section structure, accessibility locks, constant copy, identical DOM, CSS purity, typography bounds, spacing scale, per-token rules, real-data determinism.

## Decisions Made
- Font tokens render a specimen (`Aa Bb Cc 0123`) instead of a swatch, so every token row demonstrates its own kind and exactly one CSS rule exists per token.
- The invalid-field help text is emitted with escaped angle brackets (`#theme/&lt;key&gt;`), preserving the exact visible contract string.
- Section samples are a frozen table keyed by the section id: no theme-conditional markup anywhere.

## Deviations from Plan
None - plan executed as written. Two test-authoring corrections during task execution (escaping the quoted font stack before comparing, importing `SECTION_ORDER` in the test) were part of the same task commits.

## Issues Encountered
None beyond the two test corrections above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The composer is ready to be registered as the 26th artifact in plan 18-02.
- The visual overflow/zoom backstops remain for the Phase 20 browser UAT.

---
*Phase: 18-theme-preview-page-ui-kit*
*Completed: 2026-12-08*
