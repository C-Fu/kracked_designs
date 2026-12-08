---
phase: 32-effect-declarations-base-layer-preview-surfaces
plan: "01"
subsystem: ui
tags: [theme-engine, css, effects, determinism, purity-pins, node-test]

# Dependency graph
requires:
  - phase: 31-effect-vocabulary-validation
    provides: EFFECT_SPEC/EFFECT_PATHS/EFFECT_VARS/EFFECT_FLAG_VARS/EFFECT_DEFAULTS/EFFECT_CAPS, resolveEffects, isNeutralEffects, the pause contract
provides:
  - renderEffectDeclarations() - the complete deterministic --kdfx-* set under the frozen caps
  - EFFECT_MOTION_NAMES - the frozen enum->keyframe literal table
  - EFFECTS_CSS - the static base layer (three fixed overlays, three opacity-only keyframes, bounded leaf treatments, print/forced-colours guards, inert pause hook)
  - the completeness gate inside renderThemeCss (any theme has effects -> every block complete, :root fallback included)
  - executable purity/completeness/cap/determinism pins for both the declarations and the base layer
affects: [33-page-application-wiring, 34-author-effects-for-all-21-themes, 35-safety-proofs-acceptance]

actuals:
  tokens: 5717
  tasks: 3
  commits: 3
  plan_head_before: e8798e45e10405fca421b554bd62fad138aa0c4a

tech-stack:
  added: []
  patterns:
    - "Cap mapping by construction: every rendered magnitude is strength x the one frozen EFFECT_CAPS entry"
    - "One completeness decision in renderThemeCss; every block complete or no block emits anything"
    - "Two constants, two owners: EFFECTS_CSS in the engine, KIT_CSS untouched"

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "Scanline alpha rides EFFECT_CAPS['crt.scanlines'].alpha on the theme's own background hex via hexToRgb - no second constant, no colour literal"
  - "Motion duration is emitted as 0s (never Infinity/NaN) when intensity is 0, and the motion name collapses to none"
  - "The pause hook is one rule interpolating REDUCE_EFFECTS_SELECTOR exactly once, set on body::before (the only animated overlay)"
  - "Box-treatment shadow layers are always declared and multiplied by one-hot flag vars through color-mix, so an inactive flag yields transparent - never a stale layer"

patterns-established:
  - "Effect CSS purity is proven by brace-walking rules, not substring greps, so calc() multiplication is never mistaken for a universal selector"

requirements-completed: [EFFECT-02]

coverage:
  - id: D1
    description: "renderEffectDeclarations emits the complete --kdfx-* set (base paths, enum flags, six rebaked tokens, cap-mapped paint/motion) in fixed order"
    requirement: EFFECT-02
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect declarations: every emitted name is a unique --kdfx- name"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css: at full strength every magnitude equals its exported cap"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css: zero strengths are honest - zero-alpha paints and inert motion"
        status: pass
    human_judgment: false
  - id: D2
    description: "The completeness gate: a neutral-only theme file emits nothing; one themed theme makes every block complete, the :root fallback included"
    requirement: EFFECT-02
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css: neutral file emits nothing, one themed theme completes every block"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css completeness: every block carries the identical complete set"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css structure: :root headers, ten --kd- lines and separate --kdfx- lines per block"
        status: pass
    human_judgment: false
  - id: D3
    description: "EFFECTS_CSS: three fixed pointer-events:none overlays, three shared opacity-only keyframes, bounded :where() leaf treatments, print/forced-colours guards, exactly one inert pause hook"
    requirement: EFFECT-02
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css purity: variables only, no literals, no assets, no containing-block makers"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css purity: the three overlay rules carry the shared declarations"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css purity: exactly three shared keyframes, opacity only, no motion escape hatches"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css purity: the pause hook is interpolated exactly once"
        status: pass
    human_judgment: false
  - id: D4
    description: "Determinism: double render and reversed effects key order are byte-identical; LF only, single trailing newline"
    requirement: EFFECT-02
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css determinism: double render and reversed effect key order are byte-identical"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#effect css motion: name maps through the frozen table and duration is the clamped formula"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-12-09
status: complete
---

# Phase 32 Plan 01: Effect Declarations & Base Layer Summary

**One static token-only `EFFECTS_CSS` layer (three fixed overlays, three shared opacity-only keyframes, bounded leaf treatments, an inert pause hook) fed by a deterministic, cap-mapped, completeness-gated `--kdfx-*` declaration renderer - no artifact byte moved.**

## Performance

- **Duration:** ~10 min
- **Started:** 2026-12-09T04:00:00+08:00 (approx.)
- **Completed:** 2026-12-09T04:11:19+08:00
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments
- `renderEffectDeclarations(themeKey, effects, tokens)` emits 32 declarations in fixed order: the nine base path vars, the scanline paint (background hex x cap alpha), eight one-hot enum flags, six rebaked tokens (`--kdfx-background/border/text/accent/accent-alt/radius` via `canonicalTokenValue`) and the remaining cap-mapped paint/motion vars.
- `renderThemeCss` computes `anyEffects` once; a neutral-only file is byte-for-byte today's stylesheet (0 `--kdfx-` lines), while one themed theme makes every block complete - the `:root` fallback included - so nothing bleeds across switches.
- `EFFECTS_CSS` ships the static base layer: `html::before` scanlines, `body::before` bloom + the single motion animation, `body::after` grain + vignette, all fixed at `z-index:1` with `pointer-events:none`; `kdfx-flicker/roll/pulse` animate opacity only; `@media print` and forced-colours hide the overlays; the reserved pause selector is interpolated exactly once.
- Twelve executable pins added (themes.test.mjs 51 -> 63): cap equality at s = 1, zero-strength honesty, block completeness, unique names, the motion name/duration table, byte determinism under reversed effects keys, and the full `EFFECTS_CSS` purity table.

## Task Commits

Each task was committed atomically:

1. **Task 1: Scanlines end-to-end through the completeness gate** - `eff75f7` (feat)
2. **Task 2: Complete declaration set and EFFECTS_CSS base layer** - `12c77ab` (feat)
3. **Task 3: Purity, completeness and determinism proofs** - `090f077` (test)

**Plan metadata:** this SUMMARY commit (docs: complete effect declarations and base layer plan)

## Files Created/Modified
- `scripts/lib/themes.mjs` - `EFFECT_MOTION_NAMES`, `renderEffectDeclarations`, `EFFECTS_CSS`, the completeness gate in `renderThemeCss`
- `scripts/lib/themes.test.mjs` - declaration/completeness/cap/zero-strength/motion/determinism tables and the `EFFECTS_CSS` purity pins

## Decisions Made
- Scanline paint derives from the theme's own `background` hex through `hexToRgb` and the exported `EFFECT_CAPS` alpha - no literal colour, no second cap constant.
- `--kdfx-motion-duration` is `0s` and `--kdfx-motion-name` is `none` at zero intensity, so no `Infinity`/`NaN` can reach the stylesheet.
- The pause hook targets `body::before` (the only animated overlay) with `animation:none`, interpolating the reserved selector exactly once.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None. `generate --check` stayed green at every task boundary (26/26); the full suite measured 544 tests (542 pass, 0 fail, 2 host skips) at plan close.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 32-02 consumes `EFFECTS_CSS`, `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_CAPS`, `EFFECT_SPEC` and `resolveEffects` for the preview surfaces; nothing else in the engine needs to change.
- `themes.json` still carries no effects, so the shipped preview remains visually neutral until the Phase 34 authoring pass - by design.

---
*Phase: 32-effect-declarations-base-layer-preview-surfaces*
*Completed: 2026-12-09*

## Self-Check: PASSED

- `scripts/lib/themes.mjs` and `scripts/lib/themes.test.mjs` exist with the documented changes
- Commits `eff75f7`, `12c77ab`, `090f077` are ancestors of HEAD
