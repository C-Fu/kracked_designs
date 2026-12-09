---
phase: 37-crt-curvature
verified: 2026-12-09T12:46:49Z
status: passed
score: 5/5 must-haves verified
overrides_applied: 0
deferred:
  - truth: "Browser UAT of the curvature visual: high and low strength at 320px and 1280px on a dark and a light theme, plus the Reduce effects control"
    addressed_in: "Phase 38"
    evidence: "Phase 38 success criterion 4: 'Browser UAT over plain HTTP passes on the real surfaces: ... curvature at high and low strength at 320px and 1280px on a dark and a light theme, the Reduce effects control, and a clean console'"
  - truth: "The byte-baseline test is green (currently expected red: one hash mismatch, no other suite red)"
    addressed_in: "Phase 38"
    evidence: "Phase 38 success criterion 2: 'Exactly one KD_RECORD_BASELINE=1 re-record is made under the written attribution rule'; the milestone ordering rationale keeps the byte-baseline excluded while expected red until acceptance"
  - truth: "Any stronger cap or D-04-band value on imperial_ui/first_order_ui, if wanted, is tuned at acceptance and any moved residual carries explicit human sign-off"
    addressed_in: "Phase 38"
    evidence: "37-01-PLAN objective: 'A stronger cap is an acceptance-time tuning decision (Phase 38), never a re-threshold here'; the current cap is recorded and gate-passing, so nothing is unmet"
---

# Phase 37: CRT Curvature Verification Report

**Phase Goal:** `crt.curvature` is a validated, capped engine parameter painted as a CSS-only CRT curvature illusion on the fourth fixed overlay, covered by the composited contrast proof and demonstrated live on the theme preview.
**Verified:** 2026-12-09T12:46:49Z
**Status:** passed
**Re-verification:** No - initial verification (no previous 37-VERIFICATION.md existed)

## Goal Achievement

### Observable Truths

| # | Truth (roadmap success criterion) | Status | Evidence |
|---|-----------------------------------|--------|----------|
| 1 | `crt.curvature` is a closed-set engine parameter: finite [0,1] at 2dp with default 0; neutral emits nothing, malformed/out-of-range/non-finite values fail by name, every per-theme block stays complete | ✓ VERIFIED | `EFFECT_SPEC.crt.curvature` exists with `default: 0` and cap (themes.mjs:398) and is in `EFFECT_PATHS` (10 entries: `...crt.bloom,crt.curvature,grain.noise...`). Rejection is generic per path: `INVALID_EFFECT_VALUES` = [-1, 1.01, 2, NaN, ±Infinity, '0.5', true, null, [0.5], {}, 0.555, 0.30000000000000004, -0, 1e-7] with an injection-canary test on every field (themes.test.mjs:910-926). Neutral paint spot-checked: `curvaturePaint({background:'#808080'},0)` → `radiusPx 0, shade a 0, highlight a 0` while all three declarations still exist (`--kdfx-curvature-radius: 0px` pinned at themes.test.mjs:1237-1243). Emitted-name count pin `EFFECT_PATHS.length + flagCount + 6 + 12` (themes.test.mjs:1328) keeps blocks complete. |
| 2 | Curvature painted solely on `html::after` (fourth fixed `pointer-events:none` overlay) with gradients, elliptical `border-radius`, inset `box-shadow` only: no filter/transform/mask/clip-path on ancestors, no image assets, no content clipping, no pointer capture (pinned by scanning tests and grep) | ✓ VERIFIED | `html::after` rule (themes.mjs:770-775): `overlayDeclarations('-24px')` (content "", position fixed, inset -24px, z-index 1, pointer-events none, user-select none), `border-radius: 3% / 4%`, radial-gradient shade, inset box-shadow highlight - no colour literal, no custom property, no filter/transform/mask/clip-path. Asset ban `!/url\(|@import|@font-face|image-set\(|element\(|paint\(/` on `EFFECTS_CSS` (themes.test.mjs:1416). Ancestor bans: `CONTAINING_BLOCK_MAKER` now includes `mask|mask-image|clip-path` and `ANCESTOR_CLIP_MAKER` rejects `overflow(-x/-y)` on fixed-UI ancestors (page-effects.test.mjs:149-161, 319-327); the page-slice purity regex bans the same three properties (themes.test.mjs:1610). |
| 3 | Joins `effectOverlaySources`/`ALPHA_CAP` with its maximum alpha, appears in print/forced-colors suppression and `data-reduce-effects` lists, composited worst-case proof covers it; every fixed-count consumer succeeded (EFFECT_PATHS 9→10, name counts, CAP_VAR, capLabel, neutral shape, G1–G8) | ✓ VERIFIED | `effectOverlaySources` returns six named sources ending `curvature-shade`, `curvature-highlight`, both from the same `curvaturePaint` (themes.mjs:918-933); `worstCaseContrast` composites every non-empty subset of those sources (themes.mjs:953-972), so curvature is in the proof. `ALPHA_CAP` carries both curvature vars (effects.safety.test.mjs:317-324) and the six-source pin asserts `alpha = round2(strength × cap)` for each (63-93). Print and forced-colors lists include `html::after` (themes.mjs:805-810); the reduce dim rule lists exactly four painted selectors including `:root[...]::after` (theme-preview.mjs:368-371). Fixed-count successors verified in tests: `EFFECT_PATHS.length === 10` (themes.test.mjs:869), exact path list (972), cap literal deep-equal (1025), neutral shape/defaults (865, 1055), full/zero strength (1211-1243), direct `curvaturePaint` unit test (1249), `G7 CURVATURE_CAP_VARS` pins radius/shade/highlight each once against its cap key (effects.data.test.mjs:170-240), capLabel multi-key (`≤ 0.1 shade · 0.04 highlight · 32px`). G1 iterates `EFFECT_PATHS` so curvature is in the [0, 0.60] band and 0.05 floor (effects.data.test.mjs:86-97); G2/G5 include it via family strength and canonical vector. |
| 4 | `theme-preview.html` gets a curvature row in the `data-effect` strip and a demo in the CRT section, updating on theme switch, with the Reduce effects control dimming it like the other overlays | ✓ VERIFIED | Strip row renders from `EFFECT_PATHS` with `EFFECT_DERIVED_VARS` emitting the three derived names (theme-preview.mjs:507-536); the generated theme-preview.html contains `<div class="kit-effect" data-effect="crt.curvature">` (line 1847). CRT section: `.kit-fx-curve` sample (theme-preview.mjs:344, generated line 1396/1709) + `data-curvature-caption` (1710). Live update: `KD_CURVATURE` baked per theme from `curvatureCaption(resolved.crt.curvature, curvaturePaint(...))` (theme-preview.mjs:1266-1287; generated line 2056 has all 21 themes with the authored values, e.g. cyberpunk 0.5 → radius 16px, shade 0.05, highlight 0.02) and `updateCurvature(next)` called exactly once in `apply` after `setAttribute("data-theme")` and `updateEffects(next)` (1206-1211), writing via `textContent` only (1039-1047). Reduce dim: fourth selector present (368-371). All pinned in theme-preview.test.mjs (308-329, 437-446, 485, 1535, 1546-1598). |
| 5 | The cap is tuned against the gate at acceptance and recorded: any remaining contrast residual is pinned with explicit human sign-off, never re-thresholded | ✓ VERIFIED | Cap `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }` is recorded in `EFFECT_SPEC` (themes.mjs:398), the plan and the summaries. The D-01 composited proof passes with `D01_RECORDED_RESIDUAL` byte-identical (`first_order_ui/label-on-accent 4.43`, min 4.5, overlays `['scanlines']`; the last commit touching that constant is f90b987 from Phase 35, confirmed with `git log -L 103,111`), so no new residual was introduced and no re-record or new sign-off is needed; the cap-max sensitivity drill still runs. The user confirmed the conservative authoring values (imperial 0.05, first_order 0) on 2026-12-09. Nothing was re-thresholded. Any stronger cap or value remains an acceptance-time (Phase 38) sign-off decision, recorded as deferred. |

**Score:** 5/5 truths verified

### Deferred Items

Items not yet met but explicitly addressed in later milestone phases (do not affect the status).

| # | Item | Addressed In | Evidence |
|---|------|--------------|----------|
| 1 | Browser UAT of the curvature visual (high/low strength, 320/1280px, dark/light) + Reduce effects control | Phase 38 | SC4 names curvature UAT explicitly |
| 2 | Byte-baseline re-record (currently expected red: only a hash mismatch, confirmed) | Phase 38 | SC2: exactly one attributed `KD_RECORD_BASELINE=1` re-record |
| 3 | Optional stronger cap / D-04-band values with residual sign-off | Phase 38 | 37-01-PLAN objective: acceptance-time tuning, never a re-threshold |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/themes.mjs` | Curvature contract, single paint derivation, fourth overlay | ✓ VERIFIED | `curvaturePaint` (660), `CURVATURE_DARKEN` (652), three derived lines (720-725), `overlayDeclarations(inset)` (730), `html::after` (770-775), media guards (805-810), six sources (918-933) |
| `scripts/lib/themes.test.mjs` | Engine pins succeeded for the tenth path | ✓ VERIFIED | 13 successor pins + direct `curvaturePaint` unit test (1249-1263); no `>=` where `===` was, no deleted pin observed |
| `scripts/lib/effects.safety.test.mjs` | Six named sources, two curvature alpha caps | ✓ VERIFIED | 63-93, 317-324; `D01_RECORDED_RESIDUAL` unchanged |
| `scripts/lib/theme-preview.mjs` | Multi-key cap display, strip row, demo, caption map + updater | ✓ VERIFIED | capLabel, `EFFECT_DERIVED_VARS` (507), `.kit-fx-curve` (344), `curvatureCaption` (489), `KD_CURVATURE` (1287), `updateCurvature` (1039-1047, wired 1211) |
| `scripts/lib/theme-preview.test.mjs` | Successor invariants for every preview pin | ✓ VERIFIED | Strip (308-329), copy (437-446), demo class loop (485), counts (1535), KD_CURVATURE agreement for 21 themes (1546), caption derivation (1563), apply wiring + text-only updater (1576-1598) |
| `themes.json` | Authored values under the D-04 policy | ✓ VERIFIED | Exactly 8: cyberpunk 0.5, yumeroom 0.4, imperial 0.05, telemetry_rack 0.5, irix 0.3, plc_hmi 0.3, stratcom 0.35, rackmount 0.4; no authored 0; first_order omitted (multiset matches the decision record exactly) |
| `scripts/lib/effects.data.test.mjs` | G7 curvature successor | ✓ VERIFIED | `CURVATURE_CAP_VARS` (170-173) + per-theme parse/assert/≤ cap loop (229-240); existing six `CAP_VAR` entries untouched |
| `scripts/lib/page-effects.test.mjs` | Extended ancestor bans | ✓ VERIFIED | `CONTAINING_BLOCK_MAKER` with mask/mask-image/clip-path (153-154); `ANCESTOR_CLIP_MAKER` overflow (161); both asserted (319-327) |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `renderEffectDeclarations` | `curvaturePaint` | three derived `--kdfx-curvature-*` lines | ✓ WIRED | themes.mjs:720-725 |
| `effectOverlaySources` | `curvaturePaint` | shade + highlight sources | ✓ WIRED | themes.mjs:924-931 |
| `EFFECTS_CSS` | per-theme derived vars | `html::after` consumes only `var(--kdfx-curvature-*)` | ✓ WIRED | themes.mjs:773-774; no literal |
| `worstCaseContrast` | `effectOverlaySources` | every subset composite | ✓ WIRED | themes.mjs:954-959 |
| `apply` | `updateCurvature(next)` | one call after the theme write | ✓ WIRED | theme-preview.mjs:1208-1211 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|-------------------|--------|
| `.kit-fx-curve` demo | `--kdfx-curvature-radius/shade/highlight` | `curvaturePaint` from authored themes.json values via per-theme block | Yes - e.g. cyberpunk 0.5 → 16px / 0.05 / 0.02 in generated CSS | ✓ FLOWING |
| `data-curvature-caption` | `KD_CURVATURE[key]` | baked at build from the same engine derivation, 21/21 themes | Yes - map verified equal to a fresh derivation by test (theme-preview.test.mjs:1546) | ✓ FLOWING |
| `html::after` overlay | three curvature vars | per-theme `--kdfx-*` block | Yes - index.html:133/173-182 shows real values and the rule | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Five effect suites | `node --test themes effects.safety effects.data theme-preview page-effects` | 172 tests, 172 pass, 0 fail | ✓ PASS |
| Artifacts current | `node scripts/catalog.mjs generate --check` | 26/26 up to date, exit 0 | ✓ PASS |
| Manifest valid | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings (22 entries, 25 pages, 22 folders), exit 0 | ✓ PASS |
| JSON envelopes unchanged | `git diff --exit-code -- catalogue.json components.json` | exit 0 | ✓ PASS |
| Residual record untouched | `git diff --exit-code -- scripts/lib/effects.safety.test.mjs` | exit 0 | ✓ PASS |
| Engine derivation | `curvaturePaint({background:'#808080'}, s)` at s = 0 / 0.5 / 1 | `0/0/0`; `16px/0.05/0.02`; `32px/0.1/0.04` | ✓ PASS |
| Contract size | `EFFECT_PATHS.length` | 10, `crt.curvature` sixth after `crt.bloom` | ✓ PASS |
| Byte baseline | `node --test scripts/lib/byte-baseline.test.mjs` | 1 hash mismatch (a8660bd… vs ee176d3…), exit 1 | ? EXPECTED RED (Phase 38 re-record; excluded by the phase's own criteria) |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| EFFECT-07 | 37-01, 37-02, 37-03 | Validated capped `crt.curvature` on `html::after`, contrast-proof integration, preview row + demo, cap recorded, residual sign-off policy | ✓ SATISFIED | All five roadmap criteria verified above; no other requirement is mapped to Phase 37 (0 orphans) |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | None found in the curvature surfaces: no TODO/FIXME/placeholder, no empty returns, no hardcoded-empty props, no stub handlers; the derivation is real arithmetic and the demo/caption consume real emitted values | ℹ️ Info | - |

### Human Verification Required

None required for this phase's five criteria - all are mechanically pinned and verified. The visual quality of the curvature illusion is explicitly a Phase 38 UAT item (SC4) and is listed under Deferred Items.

### Gaps Summary

No gaps. All 5 roadmap success criteria and all plan-level must-haves are verified in the codebase with green gates: 172/172 effect tests, `generate --check` 26/26, `validate --strict` 0/0, byte-identical JSON envelopes, and an untouched D-01 residual record. The only red suite is the byte-baseline, which is expected red until Phase 38's single attributed re-record - confirmed to be a plain hash mismatch and nothing else.

---

_Verified: 2026-12-09T12:46:49Z_
_Verifier: OpenCode (gsd-verifier)_
