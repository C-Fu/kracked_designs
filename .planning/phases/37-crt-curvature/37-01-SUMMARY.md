---
phase: 37-crt-curvature
plan: 01
subsystem: effects-engine
tags: [css, crt, curvature, contrast-model, theme-preview, node-test]

# Dependency graph
requires:
  - phase: 36-unified-vocabulary-migration
    provides: the single effect vocabulary (EFFECT_SPEC/EFFECT_PATHS/EFFECT_CAPS) every count derives from
provides:
  - crt.curvature as a validated, capped strength field in the closed effect contract
  - curvaturePaint - the one derivation of radius, darkened shade and white highlight read by both the CSS renderer and the contrast model
  - the three --kdfx-curvature-* declarations per theme block
  - html::after as the fourth fixed pointer-events:none overlay (inset -24px, elliptical radius, radial-gradient shade, inset box-shadow highlight)
  - the composited-contrast model with six named sources (four atmosphere paints + curvature shade + highlight)
  - multi-key cap label rendering in the preview strip
affects: [37-02, 37-03, 38]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one derivation, two consumers (curvaturePaint feeds CSS text and the contrast model)
    - fixed-count pins succeed by named invariant, never by loosening
    - overlayDeclarations(inset) shares the six-line declaration block across four pseudo-elements

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs
    - scripts/lib/effects.safety.test.mjs
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs

key-decisions:
  - "Cap { radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }: measured against the shipped engine, it keeps the recorded D-01 residual exactly first_order_ui/label-on-accent 4.43 over scanlines with zero per-theme curvature, and G1-G8 pass."
  - "The shade RGB is the theme background darkened 50% toward black (CURVATURE_DARKEN), 8-bit single rounding - never the raw background, which would be invisible on light themes."
  - "The curvature pair in the contrast model reuses curvaturePaint, so painted and modelled values cannot drift."
  - "No per-theme curvature is authored in this plan (that is 37-03): every curvature alpha is 0, so D01_RECORDED_RESIDUAL stays byte-identical."

patterns-established:
  - "Multi-key cap display: capLabel/expectedCap iterate cap keys in the fixed order alpha, blurPx, shadeAlpha, highlightAlpha, radiusPx, opacitySwing+maxHz, joined by ' · ' after one leading '≤ '."
  - "Overlay rules share overlayDeclarations(inset); the three existing rules call overlayDeclarations('0') and stay byte-identical."

requirements-completed: [EFFECT-07]

# Metrics
duration: 6min
completed: 2026-12-09
---

# Phase 37 Plan 01: CRT Curvature Engine Contract Summary

**`crt.curvature` landed as the tenth effect path: one shared `curvaturePaint` derivation feeding both the `--kdfx-curvature-*` CSS text and the six-source contrast model, plus `html::after` as the fourth fixed overlay - every fixed-count pin succeeded and all 26 artifacts regenerated with an unchanged D-01 residual.**

## Performance

- **Duration:** 6 min
- **Started:** 2026-12-09T19:55Z (first task read)
- **Completed:** 2026-12-09T20:01Z
- **Tasks:** 2
- **Files modified:** 29 (5 source/test files + 24 regenerated artifacts)

## Accomplishments

- `EFFECT_SPEC.crt.curvature` added after `bloom` with cap `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }`; the contract is now 4 families, 10 fields and `EFFECT_PATHS.length === 10`.
- `curvaturePaint(tokens, strength)` is the single derivation: `radiusPx = round2(s × 32)`, shade = background darkened 50% per 8-bit channel with `a = round2(s × 0.1)`, highlight = white with `a = round2(s × 0.04)`.
- `renderEffectDeclarations` emits exactly three new lines (`--kdfx-curvature-radius`, `--kdfx-curvature-shade`, `--kdfx-curvature-highlight`) - 12 paint/motion lines total.
- `html::after` is the fourth overlay: `inset: -24px`, `z-index: 1`, `pointer-events: none`, `border-radius: 3% / 4%`, radial-gradient shade, inset box-shadow highlight; suppressed in `@media print` and `@media (forced-colors: active)`.
- `effectOverlaySources` returns six named sources in paint order; `ALPHA_CAP` in the safety suite bounds both curvature alphas.
- `capLabel`/`expectedCap` render multi-key caps: curvature reads `≤ 0.1 shade · 0.04 highlight · 32px`; existing strings stay exactly `≤ 0.15`, `≤ 10px`, `≤ 0.05 swing · 0.5 Hz`.
- 24 artifacts regenerated: `generate --check` 26/26, `validate --strict` 0 errors / 0 warnings, `catalogue.json` and `components.json` byte-identical.

## Cap Decision and Measured Rationale

Cap: `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }` (D-01 measured this planning session; see 37-RESEARCH.md).

- With zero per-theme curvature authored, the shipped D-01 findings are exactly the recorded residual: `first_order_ui/label-on-accent 4.43` (min 4.5, overlays `scanlines`). The pin passed unchanged.
- Measured minimum worst-case this run: **3.04:1 on `financial_audit_ui/focus-on-background`** (threshold 3:1, overlays `scanlines`) - logged by the D-01 test, not asserted.
- A stronger cap is an acceptance-time tuning decision (Phase 38), never a re-threshold here.

## Successor-Invariant Table

| Pin | New invariant |
|-----|---------------|
| Neutral resolved shape | `crt: { scanlines: 0.5, glow: 0, bloom: 0, curvature: 0 }` |
| `EFFECT_PATHS.length` | `10` |
| Exact path list | `crt.curvature` appended after `crt.bloom` |
| Cap literals | `EFFECT_CAPS['crt.curvature']` deep-equals `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }` (finite/positive loop unchanged) |
| `EFFECT_DEFAULTS` | `crt` gains `curvature: 0` |
| Full-strength magnitudes | radius `${cap.radiusPx}px`; shade alpha `cap.shadeAlpha`; highlight alpha `cap.highlightAlpha` via `paintAlpha` |
| Zero strengths | `--kdfx-curvature-radius` is `'0px'`; both curvature alphas are 0 |
| Emitted-name count | `EFFECT_PATHS.length + flagCount + 6 + 12` ("base + flags + rebaked + paint/motion (9 existing + 3 curvature lines)") |
| Overlay rules | selector/inset table: `html::before`, `body::before`, `body::after` assert `inset: 0;`; `html::after` asserts `inset: -24px;` - all four assert the same shared pins |
| Allowed slice selectors | `html::after` added |
| `effectOverlaySources` | six named sources `['scanlines', 'bloom', 'grain', 'vignette', 'curvature-shade', 'curvature-highlight']`, each alpha `round2(strength × cap)` |
| `ALPHA_CAP` | `--kdfx-curvature-shade` and `--kdfx-curvature-highlight` bounded by their cap in every theme |
| `capLabel` / `expectedCap` | Multi-key fixed-order rendering; existing strings preserved exactly; no "undefined" |
| Direct derivation unit test | `curvaturePaint` at 0.5 pins radius, darkened channels, both alphas; at 0 pins radius 0 and both alphas 0 |

No assertion was loosened (`===` kept, no pin deleted, no `>=` introduced where `===` was).

## Artifact Delta

- `git diff --stat` for the regeneration commit: **24 generated files, 505 insertions(+), 52 deletions(-)** (the deletions are the replaced print/forced-colors selector lines and per-block count changes).
- Per theme block: **+1** base declaration (`--kdfx-crt-curvature: 0;`), **+3** derived declarations, **+11** lines for the `html::after` rule, **±1** on each of the two media-guard selector lines.
- `index.html`: +17/-2. `theme-preview.html`: +114/-6 (the strip gains the tenth row). `components.html` and the 21 `*_ui/variants.html`: the same per-block shape.
- `catalogue.json` and `components.json`: **0 bytes changed** (`git diff --exit-code` clean).

## Residual Confirmation

`D01_RECORDED_RESIDUAL` is untouched: still one entry, `first_order_ui / label-on-accent / 4.43 / min 4.5 / overlays ['scanlines']`. Every curvature alpha is 0 in this plan, so the six-source composite cannot change the finding set; the D-01 deepEqual pin passed before and after regeneration.

## Task Commits

1. **Task 1: Engine contract, shared derivation, fourth overlay, themes.test.mjs successors** - `dfb30ec` (feat)
2. **Task 2: Downstream pins, multi-key cap label, regenerate** - `e668f47` (feat)

## Files Created/Modified

- `scripts/lib/themes.mjs` - curvature field, `CURVATURE_DARKEN`, `curvaturePaint`, three derived lines, `overlayDeclarations(inset)`, `html::after`, media guards, six overlay sources
- `scripts/lib/themes.test.mjs` - 13 pin successors plus the direct `curvaturePaint` unit test
- `scripts/lib/effects.safety.test.mjs` - six-source pin and the two curvature `ALPHA_CAP` entries
- `scripts/lib/theme-preview.mjs` - generalized multi-key `capLabel`
- `scripts/lib/theme-preview.test.mjs` - independent `expectedCap` mirror and count-accurate test names
- 24 regenerated artifacts (`index.html`, `components.html`, `theme-preview.html`, 21 `*_ui/variants.html`)

## Decisions Made

- Cap, darkening and single-derivation choices as recorded in the frontmatter and the cap section above; all within 37-CONTEXT D-01/D-02 discretion.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. The `G7 CAP_VAR` map in `effects.data.test.mjs` does not yet read the curvature cap (noted in 37-RESEARCH as a pitfall); the plan did not assign that file to this plan, so it was left untouched and G7 still passes.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 37-02 (preview demo) and 37-03 (per-theme authoring + residual proof) can build on the contract, the shared derivation and the fourth overlay.
- The byte-baseline suite stays expected red until Phase 38 acceptance; `KD_RECORD_BASELINE` was never set.

---
*Phase: 37-crt-curvature*
*Completed: 2026-12-09*

## Self-Check: PASSED
