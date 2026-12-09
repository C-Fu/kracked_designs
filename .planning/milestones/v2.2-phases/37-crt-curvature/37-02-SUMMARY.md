---
phase: 37-crt-curvature
plan: 02
subsystem: effects-engine
tags: [css, crt, curvature, theme-preview, caption, node-test]

# Dependency graph
requires:
  - phase: 37-crt-curvature
    plan: 01
    provides: crt.curvature contract, curvaturePaint, EFFECT_CAPS/EFFECT_VARS entries, multi-key capLabel
provides:
  - the crt.curvature strip row with its base var plus the three derived var names
  - the token-pure .kit-fx-curve CRT sample and the live curvature caption
  - the exported curvatureCaption formatter (UI-SPEC section 6 format)
  - the baked KD_CURVATURE display map and its textContent-only updater
  - html::after in the reduce-effects dim group
affects: [37-03, 38]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one formatter, two render sites (server caption + baked map share curvatureCaption)
    - derived var names are listed beside the base var from a local frozen table, not typed strings
    - display maps are baked per theme in manifest order and looked up by the updater

key-files:
  created: []
  modified:
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - theme-preview.html

key-decisions:
  - "The caption's radius/shade/highlight come from a second baked map KD_CURVATURE built with the engine's own curvaturePaint - not from KD_EFFECTS, which carries formatted strengths only. This resolves D-03's 'both from KD_EFFECTS' wording within its CONTEXT discretion (research A4/Q3); the switcher still updates both displays in one apply()."

patterns-established:
  - "Preview-local EFFECT_DERIVED_VARS table: a path lists its extra emitted var names so the strip row shows every name without hard-coding strings in the template."
  - "A caption that must not lie after tuning is computed at build time by the same exported formatter the server render uses, then baked as a per-theme string map."

requirements-completed: [EFFECT-07]

# Metrics
duration: 8min
completed: 2026-12-09
---

# Phase 37 Plan 02: CRT Curvature Preview Summary

**Curvature is now visible and honest on theme-preview.html: a tenth strip row listing the base and three derived var names, a token-pure curvature sample, and a caption that follows the switcher from a baked KD_CURVATURE map built by the engine's own curvaturePaint - with the reduce dim group extended to the fourth overlay.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-09T20:17:44Z
- **Completed:** 2026-12-09T20:23:13Z
- **Tasks:** 2
- **Files modified:** 3 (2 source/test files + theme-preview.html)

## Accomplishments

- The strip's tenth row (`crt.curvature`) carries `--kdfx-crt-curvature` plus `--kdfx-curvature-radius`, `--kdfx-curvature-shade` and `--kdfx-curvature-highlight`, emitted from a local frozen `EFFECT_DERIVED_VARS` table.
- `.kit-fx-curve` is a token-pure CRT sample: curvature radius as border radius, the shade as a radial-gradient rim and the highlight as an inset shadow - no colour literal, no custom property declaration, no filter/transform.
- `curvatureCaption(strength, paint)` is the one formatter: `Curvature: {strength} (radius {px}, shade {alpha}, highlight {alpha})`, used by the server-rendered caption and by the baked per-theme map.
- `updateCurvature(key)` writes `KD_CURVATURE[key] || KD_CURVATURE[def]` through `textContent`; `apply()` calls it exactly once, directly after `updateEffects(next)`.
- The reduce-effects dim rule now covers all four painted overlays (`html::before`, `body::before`, `body::after`, `html::after`); the pause rule is unchanged (curvature is static).
- `theme-preview.html` regenerated: the only artifact that moved (+24/-2 lines).

## Caption Mechanism Decision (D-03 wording)

D-03 says the switcher updates the strip and the caption "both from KD_EFFECTS". `KD_EFFECTS` holds formatted strengths only, so it cannot supply the caption's radius/shade/highlight without re-implementing the formula in the page - exactly what criterion 4 forbids. Resolution: a second baked map `KD_CURVATURE` computed at build time by the engine's `curvaturePaint` and the shared `curvatureCaption`. Both displays are still updated in the same `apply(next)` from baked data; only the map's origin differs from the literal wording. This is the research's recommended resolution (A4/Q3) inside the CONTEXT discretion on caption formatting.

## Pin Successor Table

| Pin | New invariant |
|-----|---------------|
| Strip row body | `crt.curvature` carries the base var plus all three derived `<code class="kit-effect-var">` names (per-path base-var loop unchanged) |
| Strip test name | "ten data-effect rows" - already succeeded by name in 37-01; no further rename needed |
| CRT note copy | `Scanlines, phosphor glow, bloom and curvature over one text panel.` |
| Caption list | `hard, soft, bevel, corner, curvature` |
| Demo CSS class loop | `kit-fx-box, kit-fx-crt, kit-fx-grain, kit-fx-motion, kit-fx-curve` all assert `position:relative`, `isolation:isolate`, `z-index:2` |
| Reduce dim selectors | Exactly four in source order: `::before`, `body::before`, `body::after`, `::after` (all on `:root[data-reduce-effects]`); rule count stays 2; animated-selector cross-check unchanged |
| Strip counts test | "ten token rows and ten effect rows" - already succeeded by name in 37-01 |
| Baked `KD_CURVATURE` | Equals a fresh `curvatureCaption`/`curvaturePaint` derivation for all 21 themes, in manifest order (independent engines: `themes.mjs` for the derivation, the baked line for the page) |
| Server-rendered caption | Equals the default theme's derived caption - never a literal |
| `apply` wiring | Exactly one `updateCurvature(next)`, after both `setAttribute("data-theme")` and `updateEffects(next)`; one call in the whole route body |
| Updater purity | No `innerHTML`/`insertAdjacentHTML`/`outerHTML`/`document.write`/`history.`/`addEventListener`; uses `textContent`; reads `KD_CURVATURE[key] || KD_CURVATURE[def]` |

No assertion was weakened or deleted.

## Gate Results

- `node --test scripts/lib/theme-preview.test.mjs` - 65 tests, 65 pass (task 1: 62 pass).
- Five effect suites (`themes`, `effects.safety`, `effects.data`, `theme-preview`, `page-effects`) - 172 tests, 172 pass.
- `node scripts/catalog.mjs generate --check` - 26/26 artifacts up to date.
- `node scripts/catalog.mjs validate --strict` - 0 errors, 0 warnings.
- Byte-baseline suite excluded by design (expected red until Phase 38); `KD_RECORD_BASELINE` never set.

## Task Commits

1. **Task 1: Preview surfaces - strip row content, CRT sample, reduce dim, and their pins** - `43e2d0a` (feat)
2. **Task 2: Live caption - shared formatter, baked KD_CURVATURE map, updater, regenerate** - `eee1c45` (feat)

## Files Created/Modified

- `scripts/lib/theme-preview.mjs` - `EFFECT_DERIVED_VARS`, derived-var strip emission, `.kit-fx-curve`, `curvatureCaption`, CRT sample/caption, fourth reduce selector, `KD_CURVATURE` baking and `updateCurvature`
- `scripts/lib/theme-preview.test.mjs` - five successor pins in place and three new curvature contract tests
- `theme-preview.html` - regenerated artifact (strip row, sample, caption, baked map, updater)

## Decisions Made

- KD_CURVATURE baked map for the caption instead of the literal D-03 "from KD_EFFECTS" (recorded above).
- The updater resolves the default fallback inside the function (`KD_CURVATURE[key] || KD_CURVATURE[def]`) and only writes when the result is a string - same shape as `updateEffects`.

## Deviations from Plan

None - plan executed exactly as written. The two strip-test renames the plan listed were already completed in 37-01 (both names already read "ten"), so no further rename was needed.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 37-03 (per-theme authoring + residual proof) can now see curvature live on the preview at any authored value: the strip row, the sample and the caption all follow the theme.
- The byte-baseline remains expected red until Phase 38 acceptance.

---
*Phase: 37-crt-curvature*
*Completed: 2026-12-09*

## Self-Check: PASSED
