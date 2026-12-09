---
phase: 35-safety-proofs-acceptance
plan: 03
subsystem: testing
tags: [acceptance, baseline-re-record, sourceCommit-only, browser-uat, full-gate, milestone-v2.1]

# Dependency graph
requires:
  - phase: 35-safety-proofs-acceptance
    provides: the safety proofs (35-01) and the Reduce effects pause control (35-02)
provides:
  - the reviewed sourceCommit-only baseline re-record
  - the full green gate at the v2.1 acceptance head
  - the 13-row browser UAT record over plain HTTP
  - the acceptance record mapping ROADMAP Phase 35 criteria 1-5 to evidence
affects: [v2.1 milestone acceptance]

# Actuals (#2632)
actuals:
  tokens: 4200
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Reviewed re-record: the documented recorder writes, then a scratch checker asserts the diff is sourceCommit-only"
    - "UAT evidence as machine-checked JSON: every row carries an observed value, a checker rejects a row without one"

key-files:
  created: []
  modified:
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - theme-preview.html

key-decisions:
  - "The baseline re-record is sourceCommit-only (42da216 -> 1eeca69): 24/24 artifact hashes unchanged, the index.html exception intact, catalogue.json and components.json byte-identical."
  - "UAT row 7 exposed a real geometry miss: at 320px the bar is 147px (the Theme label wraps above the select), so the UI-SPEC's 128px scroll padding left an anchored section 19px under the bar; raised to 160px (preview-only artifact) and recorded as a UI-SPEC deviation."
  - "UAT row 12 is human_needed, never passed: the Fullscreen API permission is not granted in this headless MCP browser (TypeError: not granted from both a real click and a CDP user-gesture evaluate). The viewer's z-index-above-overlays and its controls were observed."

patterns-established:
  - "Recorded limits are pinned exactly: the D-01 residual and the cap-max limit are asserted, so a regression and an improvement both surface"

requirements-completed: [EFFECT-05]

coverage:
  - id: D1
    description: "sourceCommit-only baseline re-record with a reviewed diff"
    verification:
      - kind: command
        ref: "node %TEMP%\\opencode\\35-fixture-check.cjs <repo root> -> 9/9 PASS (zero changed hash lines)"
        status: pass
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs"
        status: pass
    human_judgment: false
  - id: D2
    description: "13-row browser UAT over plain HTTP"
    verification:
      - kind: command
        ref: "node %TEMP%\\opencode\\35-uat-check.cjs %TEMP%\\opencode -> 13/13 rows (12 PASS, 1 human_needed, 0 console errors)"
        status: pass
      - kind: browser
        ref: "%TEMP%\\opencode\\35-uat.json + .playwright-mcp/35-row*.png (Playwright Chromium over http://127.0.0.1:8135)"
        status: pass
    human_judgment: true
    rationale: "Row 12 (fullscreen) cannot be observed in this headless browser; a human must confirm it in a headed browser."
  - id: D3
    description: "full gate and the acceptance record"
    verification:
      - kind: command
        ref: "node scripts/catalog.mjs validate --strict -> 0/0, themes 21 checked"
        status: pass
      - kind: command
        ref: "node scripts/catalog.mjs generate --check -> 26/26 up to date"
        status: pass
      - kind: command
        ref: "node --test \"scripts/lib/*.test.mjs\" -> 595 tests, 593 pass, 0 fail, 2 skipped"
        status: pass
    human_judgment: false

duration: 90min
completed: 2026-12-09
status: complete
---

# Phase 35 Plan 03: Acceptance Summary

**Milestone v2.1 accepted on recorded evidence: the baseline re-record is sourceCommit-only (24/24 hashes unchanged), the full gate is green (595 tests, 593 pass, 0 fail, 2 expected skips; 26/26 artifacts; 0/0 validation), the 13-row browser UAT is recorded over plain HTTP (12 PASS, 1 human_needed for fullscreen), and the one D-01 residual is pinned rather than hidden.**

## Performance

- **Duration:** 90 min
- **Tasks:** 3
- **Files modified:** 5 (byte-baseline test + fixture, the preview module + its test, the preview artifact)

## Acceptance

| # | ROADMAP Phase 35 criterion | Result | Evidence pointer |
|---|---------------------------|--------|------------------|
| 1 | Composited worst-case contrast over all 21 themes with caps from `EFFECT_CAPS` | **PASS with recorded residual** | `effects.safety.test.mjs` D-01 tests; minimum worst case 3.04:1 (`financial_audit_ui`/`focus-on-background`, 3:1); one residual `first_order_ui`/`label-on-accent` 4.43:1 vs 4.5:1, pinned exactly |
| 2 | Visible pause control, behaviour pinned and observed in UAT | **PASS** | `theme-preview.test.mjs` reduce markup/CSS/wiring pins; `page-effects.test.mjs` cross-artifact pin; UAT rows 2-6 |
| 3 | Flash caps hold; reduced-motion absence pinned as the recorded deviation | **PASS** | `effects.safety.test.mjs` D-03 tests; flash record below |
| 4 | Determinism proofs + sourceCommit-only baseline review + full gate | **PASS** | `byte-baseline.test.mjs` + safety determinism test; fixture review below; gate table below |
| 5 | Browser UAT over plain HTTP on every surface, console-clean, JS-off where required | **PASS (12/13 rows observed)** | 13-row table below; row 12 `human_needed` (fullscreen permission unavailable in this headless browser) |

## 21-Theme Composited Contrast Table

Measured by `%TEMP%\opencode\35-contrast-table.mjs` (scratch, never committed) importing `worstCaseContrast` over the real themes. Per theme, the pair with the smallest margin (`ratio - threshold`) decides the verdict.

| Theme | Ratio | Pair | Threshold | Margin | Verdict |
|-------|-------|------|-----------|--------|---------|
| `cyberpunk_ui` | 4.76:1 | muted-on-surface | 4.5:1 | +0.26 | PASS |
| `first_order_ui` | 4.43:1 | label-on-accent | 4.5:1 | **-0.07** | **FAIL (recorded residual)** |
| `gundam_ui` | 6.45:1 | accent-on-background | 4.5:1 | +1.95 | PASS |
| `harry_potter_moodboard_ui` | 4.32:1 | focus-on-background | 3:1 | +1.32 | PASS |
| `metro_ui` | 3.70:1 | border-on-background | 3:1 | +0.70 | PASS |
| `shoes_ui` | 6.06:1 | muted-on-surface | 4.5:1 | +1.56 | PASS |
| `teenage_engineering_ui` | 4.74:1 | muted-on-surface | 4.5:1 | +0.24 | PASS |
| `yumeroom_ui` | 4.93:1 | label-on-accent | 4.5:1 | +0.43 | PASS |
| `tape_deck_ui` | 3.16:1 | border-on-background | 3:1 | +0.16 | PASS |
| `blueprint_cad_ui` | 5.24:1 | border-on-background | 3:1 | +2.24 | PASS |
| `financial_audit_ui` | 3.04:1 | focus-on-background | 3:1 | +0.04 | PASS |
| `appliance_ui` | 3.18:1 | border-on-background | 3:1 | +0.18 | PASS |
| `executive_briefing_ui` | 3.06:1 | border-on-background | 3:1 | +0.06 | PASS |
| `imperial_ui` | 4.61:1 | label-on-accent | 4.5:1 | +0.11 | PASS |
| `telemetry_rack_ui` | 4.41:1 | border-on-background | 3:1 | +1.41 | PASS |
| `irix_ui` | 4.82:1 | muted-on-surface | 4.5:1 | +0.32 | PASS |
| `plc_hmi_ui` | 3.13:1 | border-on-background | 3:1 | +0.13 | PASS |
| `stratcom_ui` | 3.37:1 | border-on-background | 3:1 | +0.37 | PASS |
| `rackmount_ui` | 3.27:1 | border-on-background | 3:1 | +0.27 | PASS |
| `wipeout_ui` | 5.34:1 | accent-on-background | 4.5:1 | +0.84 | PASS |
| `cyberpunk_light_ui` | 5.06:1 | accent-on-background | 4.5:1 | +0.56 | PASS |

Overall minimum worst-case ratio: **3.04:1** on `financial_audit_ui`/`focus-on-background`. Tightest margin overall: **-0.07** on `first_order_ui`/`label-on-accent` (scanline layer alone). The absolute-cap limit leaves **20/21 themes failing some pair** (worst margin -1.94; global minimum ratio 2.03:1) - the proof's guarantee is over the shipped data, never arbitrary future data.

## Flash Record

- Keyframes: exactly `kdfx-flicker`, `kdfx-roll`, `kdfx-pulse`; every declaration is `opacity`; every value is `1` or `calc(1 - var(--kdfx-motion-swing))`.
- Swing cap 0.05; **max emitted swing 0.02**. Cycle cap 0.5 Hz (>= 2 s); **min emitted cycle 6.67 s -> max 0.15 Hz**.
- Animated layers exactly `body::before` (fixed, `pointer-events:none`, no text) and `.kit-fx-motion-band` (16px, `aria-hidden="true"`, no text). No animation on `html`, `body` or any text-bearing element.
- No colour literal in the effect CSS; every emitted overlay alpha is within its cap; no saturated red is possible.
- `prefers-reduced-motion` occurs **zero** times in `EFFECTS_CSS`, `EFFECT_DEMO_CSS`, `REDUCE_EFFECTS_CSS`, every page effect slice and the emitted preview stylesheet. The reader's transition guard (`reader.mjs`, pinned at `reader.test.mjs:136`) is outside the effects layer and stays.

## Baseline Review

- Recorder only: `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` (never hand-edited).
- `sourceCommit` **42da216 -> 1eeca69**; the fixture diff is exactly that one line.
- Scratch checker `%TEMP%\opencode\35-fixture-check.cjs`: **9/9 PASS** - 24 = 24 artifact keys identical, algorithm/newArtifacts/exceptionHunk identical, `indexHtml.baselineSha256` unchanged, sourceCommit changed, **zero changed 64-hex hash lines**, `catalogue.json` and `components.json` hashes unchanged.
- `git diff --exit-code -- catalogue.json components.json` -> clean (exit 0).

## Determinism Proofs

- Artifact level: `node --test scripts/lib/byte-baseline.test.mjs` - double render, reversed theme/token/manifest key order, LF-only output.
- Effect-declaration level and page-slice level: `node --test scripts/lib/effects.safety.test.mjs` - `renderEffectDeclarations` byte-identical under double render and a fully reversed effects key order; `renderPageEffectCss` byte-identical under double render and a reversed theme map, for every theme.

## Browser UAT (13 rows, plain HTTP)

Recorded in `%TEMP%\opencode\35-uat.json`, machine-checked by `%TEMP%\opencode\35-uat-check.cjs` (13/13 rows with observed values; 0 console errors). Served by `%TEMP%\opencode\35-serve.cjs` on `http://127.0.0.1:8135` (stopped after the run).

| # | Surface | Result | Observed |
|---|---------|--------|----------|
| 1 | Preview sections | PASS | 4 family sections, 9 `[data-effect]` rows, three fixed pointer-events-none overlays, 0 console errors |
| 2 | Pause works | PASS | `animation-play-state: paused` on `body::before` and `.kit-fx-motion-band`; `getAnimations()` paused; currentTime identical 1 s apart; two captures SHA-256 identical |
| 3 | Tone-down works | PASS | Overlay opacity 0.35 vs 1 (exactly 0.35x); every rect, colour, font size and the scroll size identical |
| 4 | Theme-independent | PASS | After imperial_ui -> cyberpunk_ui: attribute + checkbox survive, B reduced; unchecking resumes |
| 5 | No persistence | PASS | After leaving and returning to the identical URL: unchecked, no attribute, both storages empty |
| 6 | Keyboard & focus | PASS | Tab -> checkbox, Space toggles; 2px ring at 2px offset in dark (rgb(255,238,0)) and light (rgb(163,0,64)) |
| 7 | Sticky chrome & 320px | PASS | Bar sticky at top 0; 320px: scrollWidth 305, bar 147px wrapped, label 114x48 not clipped; anchor jump clears the bar at 160px scroll padding |
| 8 | Variants page | PASS | `imperial_ui/variants.html`: theme baked, scanline rgba(4,5,7,0.05), flicker motion, no reduce control, 0 console errors |
| 9 | Root | PASS | Default-theme effects, no control, 21 cards, hero `#grid` scrolls, 0 console errors |
| 10 | Components | PASS | Effects render, no control, filter 244 -> 7 rows on "gundam" + `?q=gundam`, 0 console errors |
| 11 | Reader drawer | PASS | Top-layer modal, text-shadow/box-shadow/animation none, readable colours, scrolled, Escape closes, 0 console errors |
| 12 | Viewer / fullscreen | **human_needed** | Viewer z-index 50 above overlays, all controls visible/clickable; `requestFullscreen` rejected `TypeError: not granted` (headless browser permission), fallback tab closed; 0 console errors |
| 13 | JS off | PASS | `javaScriptEnabled:false` context: route script never ran, reduce control absent, select hidden, noscript note shown, effects still render (pure CSS) |

## Gate

| Gate | Result |
|------|--------|
| `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings - `✓ validate passed — 22 entries, 25 pages, 22 folders`; `themes 21 checked` |
| `node scripts/catalog.mjs generate --check` | 26/26 artifacts up to date |
| `node --test "scripts/lib/*.test.mjs"` | **595 tests, 593 pass, 0 fail, 2 skipped** (the host symlink skip + the guarded recorder skip) |
| `git diff --exit-code -- catalogue.json components.json` | clean (exit 0) |

Baseline diff: 578 -> 595 tests (+17: 12 safety, 3 preview reduce pins, 1 cross-artifact pin, 1 successor split), 0 failures before and after, the same 2 expected skips.

## Task Commits

1. **Task 1: the reviewed sourceCommit-only baseline re-record** - `4078ba9` (chore)
2. **Task 2: browser UAT over plain HTTP (row 7 repair)** - `50789e3` (fix) plus this SUMMARY
3. **Task 3: the full gate and the acceptance record** - this SUMMARY commit (docs)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] The 128px mobile scroll padding did not clear the wrapped bar**

- **Found during:** Task 2 (UAT row 7).
- **Issue:** at 320px the bar measures 147px (the Theme label wraps above the 48px select), so an anchored jump landed 19px under the bar - the UI-SPEC's 121px worst-case assumption missed the label row.
- **Fix:** raised the mobile `scroll-padding-top` to 160px (preview-only CSS), re-pinned the test, regenerated `theme-preview.html`.
- **Files modified:** `scripts/lib/theme-preview.mjs`, `scripts/lib/theme-preview.test.mjs`, `theme-preview.html`.
- **Verification:** anchor jump sectionTop 160 >= bar bottom 147; preview suite 62/62.
- **Committed in:** `50789e3`.
- **Deviation from the approved UI-SPEC:** yes - the spec locked 128px; the measured geometry required 160px.

### Recorded limits (not fixed)

- **D-01 residual** (from plan 01): `first_order_ui`/`label-on-accent` 4.43:1 vs 4.5:1. No cap, threshold, theme or pair may change under this phase's prohibitions, so it is pinned exactly in the safety suite and recorded here.
- **UAT row 12**: fullscreen cannot be entered in this headless browser; recorded `human_needed` with its partial observations.

---

**Total deviations:** 1 auto-fixed (1 bug), 2 recorded limits.
**Impact on plan:** The gate is green and the milestone evidence is complete; accepting the D-01 residual and confirming fullscreen in a headed browser remain human decisions.

## Issues Encountered

- Navigating to the exact same URL did not reload the page, so no-persistence was proven the stronger way: navigating away and back to the identical URL.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- v2.1 is accepted on recorded evidence with the two recorded limits above. EFFECT-05 is delivered: the composited proof, the pause control, the flash caps and the explicitly recorded reduced-motion deviation, mitigated by the caps and the pause control.
- The reduced-motion deviation remains recorded and accepted - never re-opened, never silently unguarded.

---

*Phase: 35-safety-proofs-acceptance*
*Completed: 2026-12-09*

## Self-Check: PASSED
