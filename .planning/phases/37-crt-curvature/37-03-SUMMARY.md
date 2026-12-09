---
phase: 37-crt-curvature
plan: 03
subsystem: effects-engine
tags: [css, crt, curvature, per-theme-authoring, contrast-model, node-test]

# Dependency graph
requires:
  - phase: 37-crt-curvature
    plan: 01
    provides: crt.curvature contract, curvaturePaint, cap, fourth overlay, six-source contrast model
  - phase: 37-crt-curvature
    plan: 02
    provides: curvature preview surfaces (strip row, sample, live caption)
provides:
  - the authored per-theme curvature values under the D-04 signature policy (8 themes, 0 elsewhere)
  - the G7 curvature successor pinning radius/shade/highlight each against its cap key
  - the extended ancestor ban (mask, mask-image, clip-path, overflow) and slice purity ban
  - the recorded residual confirmed byte-identical over the authored values
affects: [38]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one cap table entry per emitted curvature magnitude, each asserted exactly once
    - containing-block ban shared by the slice and the ancestor loop; clipping ban ancestor-only

key-files:
  created: []
  modified:
    - themes.json
    - scripts/lib/effects.data.test.mjs
    - scripts/lib/page-effects.test.mjs
    - scripts/lib/themes.test.mjs
    - index.html, components.html, theme-preview.html, 8 *_ui/variants.html (regenerated)

key-decisions:
  - "Authoring set exactly as the plan's decision record: CRT-led 0.3-0.5, stratcom 0.35 (never 0.3: G2 tie with motion), imperial 0.05, first_order omitted."
  - "The recorded D-01 residual stays first_order_ui/label-on-accent 4.43 over [scanlines] with D01_RECORDED_RESIDUAL byte-identical to HEAD - no re-record, no human sign-off needed."
  - "CURVATURE_CAP_VARS lives beside CAP_VAR at the top of G7; the per-theme loop asserts each magnitude against round2(strength x cap) and the cap itself."

patterns-established:
  - "Multi-key cap validation: a frozen var/capKey/unit table drives one parse-and-assert block, so a new cap key cannot be silently unchecked."
  - "Ancestor bans split by mechanism: containing-block makers apply to the slice too; clipping makers (overflow) only to the ancestor loop."

requirements-completed: [EFFECT-07]

# Metrics
duration: 5min
completed: 2026-12-09
---

# Phase 37 Plan 03: CRT Curvature Authoring Summary

**Eight themes now carry authored curvature (CRT-led 0.3-0.5, stratcom 0.35, imperial 0.05), G7 pins all three magnitudes against the multi-key cap, the ancestor ban covers mask/clip-path/overflow, and the recorded D-01 residual is byte-identical at 4.43 - the phase closes on a fully green gate.**

## Performance

- **Duration:** 5 min
- **Completed:** 2026-12-09
- **Tasks:** 3
- **Files modified:** 15 (themes.json + 11 regenerated artifacts + 3 test files)

## Accomplishments

- Curvature authored per theme exactly per the decision record: cyberpunk 0.5, yumeroom 0.4, telemetry_rack 0.5, plc_hmi 0.3, stratcom 0.35, rackmount 0.4, imperial 0.05; irix gains a new `crt` family object at 0.3. first_order and every other theme stay neutral by omission - no `crt.curvature: 0` is authored anywhere.
- `D01_RECORDED_RESIDUAL` is untouched (`git diff --exit-code` clean) and its test passes: exactly one finding, `first_order_ui/label-on-accent 4.43` (min 4.5, overlays `[scanlines]`).
- G7 gains `CURVATURE_CAP_VARS`: radius (`px`), shade alpha and highlight alpha are each parsed from the emitted declaration, asserted equal to `round2(resolved.crt.curvature x cap)` and `<=` the cap - one entry per magnitude, the existing six `CAP_VAR` entries untouched.
- `CONTAINING_BLOCK_MAKER` now includes `mask|mask-image|clip-path` (applied to the slice and to ancestors of fixed UI); the new `ANCESTOR_CLIP_MAKER` rejects `overflow|overflow-x|overflow-y` on those ancestors only. The page-slice purity test bans the same three properties in the slice.
- G1-G8 pass over the authored data: no G2 tie (stratcom 0.35 > motion 0.3), metro_ui still flat, all non-flat vectors distinct, at least three signature families.

## Cap and Authoring Table

Cap: `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }` (`EFFECT_CAPS['crt.curvature']`, unchanged from 37-01).

| Theme | Authored | Class | Painted (radius / shade a / highlight a) |
|-------|----------|-------|------------------------------------------|
| cyberpunk_ui | 0.5 | CRT-led | 16px / 0.05 / 0.02 |
| yumeroom_ui | 0.4 | CRT-led | 12.8px / 0.04 / 0.02 |
| telemetry_rack_ui | 0.5 | CRT-led | 16px / 0.05 / 0.02 |
| plc_hmi_ui | 0.3 | CRT-led | 9.6px / 0.03 / 0.01 |
| stratcom_ui | 0.35 | CRT effects (never 0.3: G2 tie with motion) | 11.2px / 0.03 / 0.01 |
| rackmount_ui | 0.4 | CRT-led | 12.8px / 0.04 / 0.02 |
| irix_ui | 0.3 | D-04 names it; new crt family object | 9.6px / 0.03 / 0.01 |
| imperial_ui | 0.05 | residual-preserving band | 1.6px / 0.01 / 0 |
| first_order_ui | omitted (= 0) | residual-preserving | 0px / 0 / 0 |
| all others (incl. metro_ui) | omitted (= 0) | non-CRT | 0px / 0 / 0 |

The imperial 0.05 and first_order omission are the acknowledged residual-preserving path (user-confirmed 2026-12-09); any D-04-band value on those two would need a re-recorded residual with explicit sign-off - never a silent re-record.

## Residual Confirmation

`D01_RECORDED_RESIDUAL` unchanged and passing: one entry, `first_order_ui / label-on-accent / 4.43 / min 4.5 / overlays ['scanlines']`. `scripts/lib/effects.safety.test.mjs` is byte-identical to HEAD (`git diff --exit-code` clean).

## D-01 Minimum

`D-01 minimum worst-case: 3.04:1 on financial_audit_ui/focus-on-background (threshold 3:1, overlays scanlines)` - measured and logged by the test, not asserted.

Cap-max limit line (recorded fact, unchanged in nature): `D-01 cap-max limit: 21/21 themes fail some pair; tightest 2.25:1 on first_order_ui/label-on-accent against 4.5:1 (margin -2.25)`.

## Final Gate Transcript

- `node --test scripts/lib/themes.test.mjs scripts/lib/effects.safety.test.mjs scripts/lib/effects.data.test.mjs scripts/lib/theme-preview.test.mjs scripts/lib/page-effects.test.mjs` - **172 tests, 172 pass, 0 fail**.
- `node scripts/catalog.mjs generate --check` - **26/26 artifacts up to date**.
- `node scripts/catalog.mjs validate --strict` - **0 errors, 0 warnings** (22 entries, 25 pages, 22 folders).
- `git diff --exit-code -- catalogue.json components.json` - **exit 0, byte-identical**.
- `git diff --exit-code -- scripts/lib/effects.safety.test.mjs` - **exit 0, residual record untouched**.
- Byte-baseline suite excluded by design (expected red until Phase 38 acceptance); `KD_RECORD_BASELINE` was never set.

## Task Commits

1. **Task 1: Author the per-theme curvature values and confirm the residual is untouched** - `bc36e90` (feat)
2. **Task 2: G7 successor: pin the three curvature magnitudes against their cap keys** - `04535d7` (test)
3. **Task 3: Harden the ancestor bans (mask/clip-path/overflow) and run the final gate** - `3fef67b` (test)

## Files Created/Modified

- `themes.json` - curvature under 8 themes' effects (7 inside existing crt objects, 1 new crt family on irix_ui)
- `scripts/lib/effects.data.test.mjs` - `CURVATURE_CAP_VARS` and the G7 curvature assertion block
- `scripts/lib/page-effects.test.mjs` - extended `CONTAINING_BLOCK_MAKER`, new `ANCESTOR_CLIP_MAKER`, ancestor-loop assertion
- `scripts/lib/themes.test.mjs` - page-slice purity regex gains mask/mask-image/clip-path
- 11 regenerated artifacts: `index.html`, `components.html`, `theme-preview.html`, and the variants pages of the 8 authored themes

## Decisions Made

- None beyond the plan's recorded authoring set; the values, the cap and the residual path were executed exactly as decided.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- EFFECT-07 is complete: contract, preview, authored data, cap pins and ancestor bans are all in place; Phase 38 acceptance can tune the cap or sign off a stronger residual-bearing value if wanted.
- The byte-baseline remains expected red until Phase 38; a re-baseline there is the only pending movement.

---
*Phase: 37-crt-curvature*
*Completed: 2026-12-09*

## Self-Check: PASSED
