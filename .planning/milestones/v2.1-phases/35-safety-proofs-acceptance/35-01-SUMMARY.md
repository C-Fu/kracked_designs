---
phase: 35-safety-proofs-acceptance
plan: 01
subsystem: testing
tags: [safety-proofs, composited-contrast, source-over, flash-caps, keyframes, reduced-motion-deviation, determinism]

# Dependency graph
requires:
  - phase: 34-author-effects-for-all-21-themes
    provides: the authored vectors in themes.json and the shipped EFFECTS_CSS/declaration renderer
provides:
  - effectOverlaySources/compositeOver/worstCaseContrast/checkCompositedContrast (engine-owned, pure)
  - scripts/lib/effects.safety.test.mjs - composited contrast, cap-max limit, flash caps, reduced-motion pin, determinism
  - the measured D-01 residual record (first_order_ui/label-on-accent 4.43:1 < 4.5:1)
affects: [35-03 acceptance, v2.1 milestone]

# Actuals (#2632)
actuals:
  tokens: 5300
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Alarm-style limit pins: a measured residual is asserted as an exact set, so a new failure fails the test and an improvement fails until the record is refreshed"
    - "Static analysis of the emitted CSS strings (brace parser) rather than a paraphrase of the renderer"

key-files:
  created:
    - scripts/lib/effects.safety.test.mjs
  modified:
    - scripts/lib/themes.mjs

key-decisions:
  - "D-01 is implemented literally (cap-mapped alpha, source-over over the pair background, engine contrastRatio/round2). It leaves exactly one shipped pair below its threshold - first_order_ui/label-on-accent 4.43:1 vs 4.5:1 from the scanline layer alone - so the plan's must-have claim that AA holds on every theme and pair is measured FALSE; the residual is pinned exactly instead of hidden. No cap, threshold, theme or pair was changed (all prohibited)."
  - "The cap-max limit is recorded as measured: 20/21 themes fail some pair at absolute cap when counted by worst margin (not minimum ratio), tightest 2.56:1 on first_order_ui/label-on-accent vs 4.5:1 (margin -1.94); the global minimum ratio at cap is 2.03:1 on financial_audit_ui/focus-on-background vs 3:1. The research's 17/21 came from the same min-vs-threshold inference error the shipped-case claim had."
  - "The reduced-motion absence is pinned as the recorded deviation: zero occurrences in EFFECTS_CSS, EFFECT_DEMO_CSS, every page effect slice and the emitted preview stylesheet; the reader's own transition guard stays outside the effects layer."

patterns-established:
  - "Recorded-residual pin: the exact measured failure set is asserted, keeping the proof an alarm in both directions without re-thresholding it"

requirements-completed: [EFFECT-05]

coverage:
  - id: D1
    description: "Engine-owned composited worst-case contrast validator over MATRIX"
    verification:
      - kind: unit
        ref: "scripts/lib/effects.safety.test.mjs#compositeOver: source-over unit table"
        status: pass
      - kind: unit
        ref: "scripts/lib/effects.safety.test.mjs#D-01 sensitivity: a text colour shifted to the worst composite is caught at ratio 1"
        status: pass
    human_judgment: false
  - id: D2
    description: "D-01 verdict over the 21 shipped themes (one recorded residual pair)"
    verification:
      - kind: unit
        ref: "scripts/lib/effects.safety.test.mjs#D-01 over the real data"
        status: pass
    human_judgment: true
    rationale: "The literal model leaves first_order_ui/label-on-accent at 4.43:1 vs 4.5:1. Accepting the residual, or deciding to change the model or the theme data, is a human decision; the test pins the exact measured set."
  - id: D3
    description: "Flash-caps static analysis, reduced-motion absence pin and determinism proofs"
    verification:
      - kind: unit
        ref: "scripts/lib/effects.safety.test.mjs#D-03 keyframes /motion caps /animated layers /no saturated red /reduced-motion /determinism"
        status: pass
    human_judgment: false

duration: 45min
completed: 2026-12-09
status: complete
---

# Phase 35 Plan 01: Safety Proofs Summary

**Engine-owned composited-contrast, flash-caps, reduced-motion-pin and determinism proofs shipped in `themes.mjs` + one new suite; the literal D-01 model leaves exactly one shipped pair at 4.43:1 vs 4.5:1 (recorded, not hidden) while the cap-max limit leaves 20/21 themes failing some pair.**

## Performance

- **Duration:** 45 min
- **Tasks:** 3
- **Files modified:** 2 (`scripts/lib/themes.mjs`, `scripts/lib/effects.safety.test.mjs`)

## Accomplishments

- Four pure engine exports after `contrastRatio` - `effectOverlaySources`, `compositeOver`, `worstCaseContrast`, `checkCompositedContrast` - reading `resolveEffects`, `EFFECT_CAPS`, `MATRIX`, `round2`, `hexToRgb` and `contrastRatio` from the module itself (no new import, no renderer touched).
- `scripts/lib/effects.safety.test.mjs`: 12 tests covering the D-01 proof over the real 21 themes, a sensitivity drill (shifted text colour caught at the 1:1 floor), the cap-max limit, the D-03 keyframe/motion/animated-layer/no-red analyses, the reduced-motion absence pin and the determinism proofs.
- No artifact byte moved: `generate --check` stays 26/26 and the byte-baseline suite is green with no re-record.

## Safety Proofs

| Measurement | Result |
|-------------|--------|
| D-01 minimum worst-case ratio | **3.04:1** on `financial_audit_ui`/`focus-on-background` (threshold 3:1, overlays `scanlines`) - the same value the research measured |
| D-01 recorded residual | **`first_order_ui`/`label-on-accent` 4.43:1 vs 4.5:1** (scanlines alone, alpha `round2(0.5 x 0.15)` = 0.08) |
| D-01 cap-max limit | **20/21 themes fail some pair (worst margin -1.94)**; global minimum ratio **2.03:1** on `financial_audit_ui`/`focus-on-background` vs 3:1 |
| Flash record | 3 keyframes (`kdfx-flicker`, `kdfx-roll`, `kdfx-pulse`), opacity only, values `1`/`calc(1 - var(--kdfx-motion-swing))`; max emitted swing **0.02** (cap 0.05); min emitted cycle **6.67 s** -> max **0.15 Hz** (cap 0.5 Hz); animated layers exactly `body::before` and `.kit-fx-motion-band`; **zero** `prefers-reduced-motion` in the effects layer |
| Determinism | Declarations and page slices byte-identical under double render, fully reversed effect key order and a reversed theme map (21/21 themes) |

## Task Commits

1. **Task 1: composited-contrast proof exports and safety suite tracer** - `f43d885` (feat)
2. **Task 2: 21-theme composited contrast proof, sensitivity drill and cap-max limit** - `f90b987` (test)
3. **Task 3: flash-caps analysis, reduced-motion absence pin and determinism proofs** - `a00da4c` (test)

**Plan metadata:** this SUMMARY commit (docs)

## Files Created/Modified

- `scripts/lib/themes.mjs` - the four pure D-01 proof exports (no existing function changed).
- `scripts/lib/effects.safety.test.mjs` - the safety suite (new).

## Decisions Made

- The D-01 residual is pinned as an exact set (`theme`, `pair`, `ratio`, `minRatio`, `overlays`): the test is an alarm in both directions, not a waiver.
- The cap-max measurement is a test (`failing.length > 0`) plus a recorded log line, so the limit cannot silently disappear.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 4 - Architectural] The plan's D-01 must-have "AA holds on every theme and pair" is measured false**

- **Found during:** Task 2 (the 21-theme loop).
- **Issue:** the literal locked formula (cap-mapped alpha, source-over over the pair background, engine math) leaves exactly one shipped pair below its threshold: `first_order_ui`/`label-on-accent` at 4.43:1 against 4.5:1, from the scanline layer alone. The research's "AA holds" was inferred from the global minimum (3.04 >= 3), which does not imply per-pair compliance. This is not fixable within the plan's prohibitions: it cannot be repaired by changing the model, a cap, a threshold or `themes.json` (all explicitly forbidden), and every artifact byte is frozen by the milestone's sourceCommit-only rule.
- **Fix:** none applied to the product. The exact residual is recorded and pinned; the SUMMARY records it; the cap-max limit is recorded alongside it.
- **Files modified:** `scripts/lib/effects.safety.test.mjs` only.
- **Verification:** `node --test scripts/lib/effects.safety.test.mjs` - 12/12 pass; the residual is re-measured on every run.
- **Committed in:** `f90b987` (Task 2 commit).

---

**Total deviations:** 1 recorded limit (no product change).
**Impact on plan:** D-01's proof exists and is strict, but it does not fully establish "AA holds" for the shipped data; that is a decision for the user (accept the 0.07 margin, change the model, or change the theme data - the last two require a re-record).

## Issues Encountered

- The plan's expected D-01 outcome and the engine's measured reality disagree by 0.07 on one pair; resolved by recording, not by re-thresholding.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 02 (pause control) can proceed: the base-layer pause hook and `EFFECTS_CSS` are byte-frozen and untouched, and the safety suite now guards the effect layer's contrast, flash and determinism.
- Open acceptance question for the user: the recorded `first_order_ui`/`label-on-accent` residual (4.43 < 4.5).

---

*Phase: 35-safety-proofs-acceptance*
*Completed: 2026-12-09*

## Self-Check: PASSED
