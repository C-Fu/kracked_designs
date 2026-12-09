---
phase: 35-safety-proofs-acceptance
verified: 2026-12-09T03:17:50Z
status: gaps_found
score: 30/32 must-haves verified
behavior_unverified: 1
overrides_applied: 0
gaps:
  - truth: "D-01: for every one of the 21 themes and every MATRIX pair, the worst non-empty subset of the shipped cap-mapped overlay stack over the pair's background still meets the pair's minRatio (ROADMAP Phase 35 criterion 1)"
    status: partial
    reason: "The literal locked formula leaves exactly one shipped pair below its threshold: first_order_ui/label-on-accent at 4.43:1 against 4.5:1 from the scanline layer alone (alpha round2(0.5 x 0.15) = 0.08). The plan inferred 'AA holds' from the global minimum (3.04 >= 3), which does not imply per-pair compliance. No cap, threshold, theme or pair may change (plan prohibitions + the sourceCommit-only byte rule), so it is recorded and pinned, not fixed."
    artifacts:
      - path: "scripts/lib/effects.safety.test.mjs"
        issue: "D01_RECORDED_RESIDUAL pins the exact measured failure set"
    missing:
      - "A human decision: accept the 0.07 margin, change the D-01 model, or change first_order_ui's effect data (the last two move artifact bytes and need a re-record)"
behavior_unverified_items:
  - truth: "ROADMAP Phase 35 criterion 5: browser UAT over plain HTTP covers effects on every surface, console-clean, JS-off where required"
    test: "Open a mockup preview and enter/exit fullscreen in a headed browser"
    expected: "The viewer wrapper enters fullscreen, the controls stay reachable above the overlay, and the button reads Exit fullscreen while active"
    why_human: "The Fullscreen API permission is not granted in this headless MCP browser (TypeError: not granted from a real click and from a CDP user-gesture evaluate); 12 of 13 UAT rows were observed, row 12 is human_needed"
human_verification:
  - test: "In a headed browser, open a mockup preview and press Fullscreen (or F)"
    expected: "The wrapper enters fullscreen with the viewer controls usable above the effect overlays; pressing it again (or Escape) exits"
    why_human: "The Fullscreen API is denied in this headless environment; the viewer's z-index-above-overlays and controls were observed but the fullscreen transition was not"
audit_acknowledged:
  milestone: v2.1
  at: 2026-12-09
  status: gaps_found
---

# Phase 35: Safety Proofs & Acceptance Verification Report

**Phase Goal:** The effects are proven safe (contrast, flash, pause) and the milestone is accepted on recorded evidence.
**Verified:** 2026-12-09T03:17:50Z
**Status:** gaps_found
**Re-verification:** No - initial verification

## Goal Achievement

### Roadmap Success Criteria

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| R1 | Composited worst-case-overlay contrast over all 21 themes, caps from `EFFECT_CAPS`, asserting AA holds | ✗ FAILED | `effects.safety.test.mjs`: 21 themes x 8 pairs measured; minimum 3.04:1 (`financial_audit_ui`/`focus-on-background`, 3:1); **`first_order_ui`/`label-on-accent` 4.43:1 < 4.5:1** |
| R2 | Visible pause control disables animation and tones overlays down, pinned and observed in UAT | ✓ VERIFIED | Reduce markup/CSS/wiring pins; cross-artifact pin; UAT rows 2-6 (paused play-state, 0.35 opacity, survival across theme switches, no persistence, keyboard in both themes) |
| R3 | Flash caps hold; the reduced-motion absence pinned as the recorded deviation | ✓ VERIFIED | `effects.safety.test.mjs` D-03 tests: opacity-only keyframes, swing cap 0.05 (max emitted 0.02), cycle >= 2 s (min 6.67 s, 0.15 Hz), thin text-free animated layers, no saturated red, zero `prefers-reduced-motion` in the effects layer |
| R4 | Determinism proofs + `sourceCommit`-only baseline review + full gate | ✓ VERIFIED | Byte-baseline determinism; safety determinism; fixture diff is one line (`42da216` -> `1eeca69`), zero hash changes; validate 0/0, generate 26/26, 595 tests 0 fail |
| R5 | Browser UAT over plain HTTP on every surface, console-clean, JS-off where required | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | 12/13 rows observed PASS with 0 console errors (`%TEMP%\opencode\35-uat.json`, checker 13/13 recorded); row 12 fullscreen denied by the headless browser - see Human Verification |

### Plan 35-01 Truths (safety proofs)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | D-01 over 21 themes x MATRIX meets minRatio | ✗ FAILED | Same as R1 (deduplicated) |
| 2 | Cap-max limit recorded, not hidden | ✓ VERIFIED | Test logs 20/21 themes fail some pair at cap, tightest margin -1.94; global min ratio 2.03:1 |
| 3 | Keyframes opacity-only, values restricted, swing <= 0.05, duration 0 s or >= 2 s | ✓ VERIFIED | Keyframe parser test + motion-cap test |
| 4 | Animated selectors thin and text-free; none on html/body/text | ✓ VERIFIED | `body::before` + `.kit-fx-motion-band` exactly; band aria-hidden 16px; overlay pointer-events none |
| 5 | No saturated red possible | ✓ VERIFIED | No colour literal in either CSS; every emitted alpha within its cap; no #ff0000/rgb(255,0,0 |
| 6 | Zero `prefers-reduced-motion` in the effects layer; reader guard outside | ✓ VERIFIED | Counts 0 in EFFECTS_CSS, EFFECT_DEMO_CSS, every page slice and the emitted preview stylesheet; READER_CSS guard asserted elsewhere |
| 7 | Determinism under double render and reversed order | ✓ VERIFIED | Declarations and page slices byte-identical, 21/21 |
| 8 | No artifact byte moved | ✓ VERIFIED | `generate --check` 26/26; byte baseline green with no re-record |

### Plan 35-02 Truths (pause control)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 9 | One labelled checkbox after the select, before noscript, hidden until wired, unchecked, no name/value/form | ✓ VERIFIED | Tracer pin; UAT rows 6/13 |
| 10 | Presence attribute only, one writer pair, no storage/cookie/URL/history, resets on reload | ✓ VERIFIED | Wiring pins; UAT rows 4/5 |
| 11 | Reduced state pauses every animation and tones overlays to 0.35x; nothing else changes | ✓ VERIFIED | Reduce CSS pin; UAT rows 2/3/4 |
| 12 | Opacity only on overlays; no filter/transform/will-change/contain; no transition; theme switch and editor leave it | ✓ VERIFIED | Reduce CSS pin; `apply()` pin; UAT row 4 |
| 13 | Reduce wiring independent of the select's | ✓ Verified | The reduce block precedes the select's early return; pinned |
| 14-19 | UI considerations (empty, loading, error, populated, partial, zero-one-many) | ✓ VERIFIED | Static render + pins: no empty/loading state exists, the error path fails closed, the strip is exhaustive |
| 20-21 | 320px overflow and long-text backstops | ✓ VERIFIED | UAT row 7: scrollWidth 305, label not clipped, bar wraps |
| 22 | theme-preview.html is the only artifact that changed; 24 hashed artifacts byte-identical | ✓ VERIFIED | Byte baseline green without re-record; envelopes byte-identical |

### Plan 35-03 Truths (acceptance)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 23 | 13-row UAT with observed values, console clean, JS actually off on row 13 | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Same as R5 (deduplicated); row 13 ran in a `javaScriptEnabled:false` context |
| 24 | Baseline re-record is sourceCommit-only | ✓ VERIFIED | Scratch checker 9/9; one-line fixture diff; envelopes identical |
| 25 | Full gate green | ✓ VERIFIED | validate 0/0 (themes 21 checked); generate 26/26; 595 tests, 593 pass, 0 fail, 2 expected skips |
| 26 | Determinism proofs recorded | ✓ VERIFIED | Artifact, declaration and page-slice levels |
| 27 | Reduced-motion absence restated as the accepted deviation | ✓ VERIFIED | `35-03-SUMMARY.md` closing statement |
| 28 | Acceptance table maps criteria 1-5 with PASS only where evidence backs the row | ✓ VERIFIED | `35-03-SUMMARY.md` - criterion 1 is "PASS with recorded residual", criterion 5 "PASS (12/13 rows observed)" |

**Score:** 30/32 truths verified (1 failed, 1 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/themes.mjs` | D-01 proof exports | ✓ VERIFIED | Contains `checkCompositedContrast`; no new import |
| `scripts/lib/effects.safety.test.mjs` | The safety suite | ✓ VERIFIED | 12 tests, all green |
| `35-01-SUMMARY.md` | `## Safety Proofs` | ✓ VERIFIED | Section present |
| `scripts/lib/themes.mjs` | `REDUCE_EFFECTS_FACTOR` | ✓ VERIFIED | 0.35 beside the frozen hook constants |
| `scripts/lib/theme-preview.mjs` | `effects-control` markup, CSS, reduce wiring | ✓ VERIFIED | All present |
| `scripts/lib/theme-preview.test.mjs` | `data-reduce-effects` pins | ✓ VERIFIED | 62 tests green |
| `scripts/lib/page-effects.test.mjs` | `reduce-effects` cross-artifact pin | ✓ VERIFIED | 7 tests green |
| `theme-preview.html` | `id="reduce-effects"` | ✓ VERIFIED | One occurrence, regenerated |
| `35-02-SUMMARY.md` | `## Pause Control` | ✓ VERIFIED | Section present |
| `scripts/lib/byte-baseline.test.mjs` | `Phase 35` note | ✓ VERIFIED | Header updated, literals untouched |
| `scripts/lib/fixtures/artifact-baseline.json` | `sourceCommit` re-record | ✓ VERIFIED | Recorder-written, sourceCommit-only |
| `35-03-SUMMARY.md` | `## Acceptance` | ✓ VERIFIED | Section present |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `effects.safety.test.mjs` | `themes.mjs` | MATRIX/EFFECT_CAPS/contrastRatio/round2/hexToRgb/resolveEffects/checkCompositedContrast imported | WIRED | No re-declaration |
| `effects.safety.test.mjs` | `themes.json` | `loadThemes` + `themeEntries` | WIRED | Real 21 themes in manifest order |
| `checkCompositedContrast` | `checkContrast` discipline | `round2(ratio) < minRatio` | WIRED | Same comparison |
| `theme-preview.mjs` | `themes.mjs` | `REDUCE_EFFECTS_ATTRIBUTE`/`REDUCE_EFFECTS_FACTOR` imports | WIRED | Presence selector `:root[data-reduce-effects]` |
| The route script | The checkbox | one change listener, one `setAttribute`/`removeAttribute` pair | WIRED | Pinned |
| `theme-preview.html` | The byte baseline | `newArtifacts` exclusion | WIRED | Fixture intact |
| The fixture | `byte-baseline.test.mjs` | `KD_RECORD_BASELINE` recorder | WIRED | The only writer |
| The UAT matrix | `35-UI-SPEC.md` | row-for-row execution | PARTIAL | 12/13 observed; row 12 human_needed |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Full suite | `node --test "scripts/lib/*.test.mjs"` | 595 tests, 593 pass, 0 fail, 2 skipped | ✓ PASS |
| Validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings, themes 21 checked | ✓ PASS |
| Artifact drift | `node scripts/catalog.mjs generate --check` | 26/26 up to date | ✓ PASS |
| Envelope identity | `git diff --exit-code -- catalogue.json components.json` | exit 0 | ✓ PASS |
| Baseline review | `node %TEMP%\opencode\35-fixture-check.cjs` | 9/9 PASS, zero changed hash lines | ✓ PASS |
| UAT evidence | `node %TEMP%\opencode\35-uat-check.cjs` | 13/13 rows recorded (12 PASS, 1 human_needed, 0 console errors) | ✓ PASS |

### Probe Execution

None declared by the phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| EFFECT-05 | 35-01, 35-02, 35-03 | Effects never silently defeat the contrast gate; pause control; flash caps; recorded reduced-motion deviation | ⚠️ PARTIAL | Contrast proof exists and found one residual (recorded); pause control and UAT verified; flash caps verified; deviation recorded. The residual is the open item. |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | No TBD/FIXME/XXX markers in any Phase 35 source or test file | - | - |

### Human Verification Required

#### 1. Fullscreen in a headed browser

**Test:** Open a mockup preview from the catalogue and press Fullscreen (or F).
**Expected:** The viewer wrapper enters fullscreen with the controls usable above the effect overlays; pressing it again (or Escape) exits.
**Why human:** The Fullscreen API permission is not granted in this headless browser (`TypeError: not granted`); the viewer's z-index and controls were observed but the transition was not.

### Gaps Summary

One gap: the D-01 composited proof leaves `first_order_ui`/`label-on-accent` at 4.43:1 against a 4.5:1 threshold. Everything else the phase promised is verified: the pause control, the flash caps with the recorded reduced-motion absence, determinism, the sourceCommit-only re-record and the full gate. The gap is not fixable under the phase's own prohibitions (no cap, threshold, theme or artifact change), so it needs a human decision, not another executor.

---

_Verified: 2026-12-09T03:17:50Z_
_Verifier: SubQ Savant (gsd-verifier role, inline)_

## Orchestrator Acceptance (2026-12-09)

Both open items were accepted by the user:
- **Contrast residual:** first_order_ui/label-on-accent 4.43:1 vs 4.5:1 under scanlines (margin -0.07) is accepted and pinned as a recorded residual; overall worst case remains 3.04:1 (passing). Carried to the milestone audit as tech debt.
- **Fullscreen UAT row 12:** accepted as proxy evidence (z-index above overlays and controls observed; Fullscreen API denied in the headless harness).
