---
phase: 36-unified-vocabulary-migration
plan: 01
subsystem: ui
tags: [css-tokens, theme-engine, page-rendering, migration, github-pages]

# Dependency graph
requires: []
provides:
  - "renderPageThemeCss(themeFile, key) - one engine entry point returning the page's complete --kd-* token block plus the existing effect slice"
  - "Every generated page carries its page theme's full 10-token --kd-* block (root/components: :root default; variants: :root[data-theme])"
  - "variants data-theme attribute is unconditional whenever a theme file is present"
affects: [36-02, 36-03, 37, 38]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Page token block precedes the effect slice under the same selector, so callers get one CSS string from one entry point"
    - "M1 is emit-only: legacy CSS keeps working, so the artifact delta is exactly the added blocks"

key-files:
  created: [.planning/phases/36-unified-vocabulary-migration/36-01-SUMMARY.md]
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs
    - scripts/lib/render.mjs
    - scripts/lib/variants.mjs
    - scripts/lib/components.mjs
    - "23 regenerated HTML artifacts (index.html, components.html, 21 *_ui/variants.html)"

key-decisions:
  - "renderPageThemeCss appends renderPageEffectCss output verbatim after the token block so the M1 delta is attributable to one added block per page and the slice bytes are provably unchanged"
  - "The page block is the ten-token contract only - color-scheme stays on the legacy html rule until M3 deletes it (the theme-preview stylesheet keeps the engine's per-theme color-scheme)"
  - "variants data-theme becomes unconditional with a theme file because the token block is always non-empty - no extra condition was needed at the call site"

patterns-established:
  - "One engine entry point per page CSS: renderers never compose token and effect CSS themselves"

requirements-completed: [THEME-13]

# Metrics
duration: 8min
completed: 2026-12-09
---

# Phase 36 Plan 01: M1 - Page Token Blocks Everywhere Summary

**renderPageThemeCss ships every page's complete --kd-* theme block ahead of the existing effect slice, wired through all three renderers with zero legacy renames (23 artifacts, +276 lines)**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-09T07:46:57Z
- **Completed:** 2026-12-09T07:53:41Z
- **Tasks:** 2
- **Files modified:** 28 (5 source/test modules, 23 regenerated artifacts)

## Accomplishments

- `renderPageThemeCss(themeFile, key)` exported from the engine: resolves the page theme with `pageTheme`, emits the full 10-token `--kd-*` block in canonical order (`:root` for root/components, `:root[data-theme="<key>"]` for variants), then appends the existing effect slice verbatim.
- All three renderer call sites (render, components, variants) switched to it with the same arguments; `variants.html` now always carries `data-theme` when a theme file is present.
- Regenerated all artifacts: every page gained exactly its 12-line theme block; `catalogue.json`, `components.json` and `theme-preview.html` are byte-identical.

## M1

Ledger row (artifact delta, `git diff --stat 317f140 203b38e -- "*.html"`):

| Step | Artifacts moved | Delta | Byte-identical |
|---|---|---|---|
| M1 - page token blocks emitted everywhere | 23 HTML (index, components, 21 variants) | +276 lines, 0 deletions (exactly +12 per artifact: selector + 10 tokens + brace) | catalogue.json, components.json, theme-preview.html |

- `generate --check`: 26/26 up to date after regeneration.
- `git diff --exit-code -- catalogue.json components.json`: clean.
- `validate --strict`: 0 errors, 0 warnings (22 entries, 25 pages, 22 folders).
- Legacy inventory in the four modules unchanged: 186 `var(--…)` uses (render 57, reader 55, components 37, variants 37), 10 legacy declarations each - nothing renamed, nothing removed.

## Task Commits

Each task was committed atomically:

1. **Task 1: Engine - renderPageThemeCss composing the page token block with the effect slice** - `317f140` (feat)
2. **Task 2: Wire the three renderers and regenerate (M1 delta)** - `203b38e` (feat)

**Plan metadata:** this commit (docs: complete 36-01 plan)

## Files Created/Modified

- `scripts/lib/themes.mjs` - added `renderPageThemeCss`; section comment now "Page theme application"
- `scripts/lib/themes.test.mjs` - 7 new tests (default/own selection, unknown-key fallback, no legacy reference, determinism, absent theme file, slice composition)
- `scripts/lib/render.mjs`, `scripts/lib/components.mjs`, `scripts/lib/variants.mjs` - import + call-site switch to `renderPageThemeCss`
- 23 HTML artifacts - the regenerated theme blocks (generator output, never hand-edited)

## Decisions Made

- Appending the effect slice verbatim (rather than merging declarations into one block) follows the plan literally and keeps the M1 delta attributable to one added block per page.
- The page block carries exactly the ten-token contract; `color-scheme` ownership stays a M3 concern (the legacy `html{color-scheme:dark}` is M3's to delete).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- `scripts/lib/page-effects.test.mjs` is red at this step (2 pins: the neutral byte-equality pin and the single-`:root {`-line pin), exactly as the phase plan anticipates: 36-03 owns that file and updates those pins ("single :root per page successor, variants data-theme"). `byte-baseline.test.mjs` stays excluded while expected red. No interim fix was applied to avoid double churn on pins M3 re-writes anyway.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- M1 landed: every page ships its complete `--kd-*` block, no rename yet, one reviewable delta.
- Ready for 36-02 (M2: reader palette delete + rename), which inherits the page block rather than declaring its own `:root`.

---

*Phase: 36-unified-vocabulary-migration*
*Completed: 2026-12-09*

## Self-Check: PASSED
