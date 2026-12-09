---
phase: 32-effect-declarations-base-layer-preview-surfaces
verified: 2026-12-08T20:38:50Z
status: passed
score: 17/17 must-haves verified
covered_files:
  - scripts/lib/themes.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
  - theme-preview.html
  - scripts/lib/fixtures/artifact-baseline.json
behavior_unverified: 0
overrides_applied: 0
---

# Phase 32: Effect Declarations, Base Layer & Preview Surfaces Verification Report

**Phase Goal:** The engine renders deterministic `--kdfx-*` declarations under exported safety caps plus one static `EFFECTS_CSS` layer, and `theme-preview.html` demonstrates every effect family with `data-effect` parameter rows.
**Verified:** 2026-12-08T20:38:50Z
**Status:** passed
**Re-verification:** No - initial verification

> Note: this SDK build has no `verification.fingerprint` verb, so `covered_digest` is omitted rather than hand-written; `covered_files` lists the changed implementation files. The phase's PLAN/SUMMARY files are the automatic part of that set.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Roadmap 1: one Effects section per family and `data-effect` rows derived from `EFFECT_PATHS`, updating on switch, with the 10-token and 8-contrast pins intact | ✓ VERIFIED | Browser: 20 sections, 9 strip rows, 10 token rows, 8 contrast rows; `effect sections: readout coverage...` and `effects strip: nine data-effect rows...` pass; select `gundam_ui` rewrote all 18 readouts to `KD_EFFECTS[active][path]` (0 mismatches) |
| 2 | Roadmap 2: rendered declarations pass through the exported `EFFECT_CAPS`, one cap table shared by CSS output and tests | ✓ VERIFIED | `effect css: at full strength every magnitude equals its exported cap` (0.15, 10px, 0.1, 0.08, 0.25, swing 0.05, 2s); every magnitude reads `EFFECT_CAPS[path]`; the Phase 31 cap pins still pass |
| 3 | Roadmap 3: `EFFECTS_CSS` is static, three fixed pointer-events:none overlays, leaf-only treatments, no asset/filter/backdrop-filter/transform/will-change, no animated background-position, no `*` layout selector, no authored string | ✓ VERIFIED | Four purity tests: vars-only, no declaration/literal/asset/blend, three overlay rules with `content:""; position:fixed; inset:0; z-index:1; pointer-events:none`, three opacity-only keyframes, selector parser finds no `*` selector; the code interpolates only `EFFECT_*` tables |
| 4 | Roadmap 4: per-theme blocks complete - neutral emits nothing, any theme with effects completes every block; identical under double render and shuffled keys | ✓ VERIFIED | `effect css: neutral file emits nothing, one themed theme completes every block`, `effect css completeness...` (identical count per block, `:root` equals default), `effect css determinism: double render and reversed effect key order are byte-identical` |
| 5 | Roadmap 5: `theme-preview.html` is the only artifact that changes, the baseline re-record is reviewed, `catalogue.json`/`components.json` byte-identical | ✓ VERIFIED | `generate --check` 26/26; `git status` after regeneration showed only `theme-preview.html`; fixture diff is `sourceCommit`-only (`c256479` → `09ff7af`); `git diff --exit-code -- catalogue.json components.json` clean |
| 6 | D-01: four demo sections (Box specimens, CRT phosphor panel, Grain card, Motion band) each labelled with the active theme's resolved values, driven only by `--kdfx-*`, no new colours | ✓ VERIFIED | `effect sections: copy is constant...`, the readout coverage test, and `EFFECT_DEMO_CSS is token-pure...` (only `--kd-*`/`--kdfx-*` vars, no literals); browser snapshot shows all four sections rendering |
| 7 | D-02: the strip shows resolved value, applied cap and emitted `--kdfx-*` name per path; no effect row carries `data-token` | ✓ VERIFIED | `effects strip: nine data-effect rows...`: values equal `formatEffectValue(resolved)`, caps equal an independent engine derivation, vars equal `EFFECT_VARS[path]`, no `data-token` in any row |
| 8 | D-03: overlay-only base layer with leaf treatments, opacity-only keyframes on the overlays, no containing-block maker or blend mode | ✓ VERIFIED | `html::before` scanlines, `body::before` bloom + animation, `body::after` grain + vignette; `effect css purity: exactly three shared keyframes, opacity only...`; no filter/transform/will-change/blend anywhere |
| 9 | D-04: every magnitude is strength × cap by construction; at s = 1 it equals the cap; s = 0 is honest (zero alpha, name none, duration 0s - never Infinity/NaN) | ✓ VERIFIED | Cap-equality and zero-strength tests; after review fix `c828690` the duration clamp itself derives from `maxHz`, so no second constant remains |
| 10 | The ten `--kd-*` declarations per block and the `:root[data-theme="` count stay exactly as pinned | ✓ VERIFIED | Every block has 10 `  --kd-` lines; header count equals theme count; `renderDeclarations(tokens()).split('\n').length === 10` |
| 11 | Motion is opacity-only: three shared keyframes, no animated background-position, no transition, no prefers-reduced-motion guard | ✓ VERIFIED | Keyframe bodies contain only `opacity`; absence pins for background-position, transition and prefers-reduced-motion pass in `EFFECTS_CSS` and `EFFECT_DEMO_CSS` |
| 12 | The pause contract is honoured inertly: `REDUCE_EFFECTS_SELECTOR` interpolated into exactly one `animation:none` rule, no visible control | ✓ VERIFIED | `effect css purity: the pause hook is interpolated exactly once`; no new control exists in the page (browser snapshot) |
| 13 | No authored string reaches CSS; `EFFECTS_CSS` is vars-only with no custom-property declaration, colour literal or asset | ✓ VERIFIED | `effect css purity: variables only, no literals, no assets...`; declaration names from `EFFECT_VARS`/`EFFECT_FLAG_VARS`, values from `resolveEffects`/tokens |
| 14 | `KD_EFFECTS` is baked from `resolveEffects`; one `updateEffects` call from `apply()`; `textContent` only; no new listener, history call or control | ✓ VERIFIED | Baked map equals a fresh engine run for every theme/path; one `[data-effect-value]` collection; one call in `apply` after the theme write; updater contains no `innerHTML`/history/focus/scroll; the one-change/one-popstate pins pass |
| 15 | `KIT_CSS` is literally untouched; effect styling lives only in `EFFECTS_CSS` and `EFFECT_DEMO_CSS` | ✓ VERIFIED | `KIT_CSS is token-pure` passes unchanged; `KIT_CSS` carries no `.kit-fx-`/`.kit-effect` rule; the only source diff touched `themes.mjs`, `themes.test.mjs`, `theme-preview.mjs`, `theme-preview.test.mjs` + the artifact/fixture |
| 16 | State coverage: neutral/empty renders the engine defaults, counts are fixed, no fetch or spinner exists, and an unknown theme falls back without blanking a row | ✓ VERIFIED | Neutral themes render 4 sections and 9 rows with defaults; the page is server-rendered with no fetch; `updateEffects` keeps the server text when the key/path is missing (per-path fallback) |
| 17 | UI backstops: at 320 px no horizontal scroll; at 200% zoom the longest path, variable name and cap text are not clipped | ✓ VERIFIED | Browser over plain HTTP: 320 px `scrollWidth 305 ≤ 320`, zero overflowing effect elements; at 160 CSS px (200% zoom equivalent) the effect surfaces show no horizontal/vertical clipping and the longest path/var/cap are `overflow-wrap: anywhere` |

**Score:** 17/17 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/themes.mjs` | `EFFECT_MOTION_NAMES`, `renderEffectDeclarations`, `EFFECTS_CSS`, completeness gate | ✓ EXISTS + SUBSTANTIVE + WIRED | Consumed by `theme-preview.mjs`; purity/determinism pins |
| `scripts/lib/themes.test.mjs` | declaration/completeness/cap/determinism/purity tables | ✓ EXISTS + SUBSTANTIVE | 51 → 63 tests |
| `scripts/lib/theme-preview.mjs` | 20 sections, strip, `EFFECT_DEMO_CSS`, `KD_EFFECTS`, `updateEffects` | ✓ EXISTS + SUBSTANTIVE + WIRED | Renders `theme-preview.html` |
| `scripts/lib/theme-preview.test.mjs` | strip/readout/baked/updater/demo-purity pins | ✓ EXISTS + SUBSTANTIVE | 45 → 50 tests |
| `theme-preview.html` | regenerated artifact | ✓ EXISTS + CURRENT | `generate --check` 26/26; SHA-256 `E615882D…07518F` |
| `scripts/lib/fixtures/artifact-baseline.json` | reviewed re-record | ✓ EXISTS + REVIEWED | Diff is `sourceCommit` only |

**Artifacts:** 6/6 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `renderThemeCss` | `renderEffectDeclarations` | the one completeness decision | ✓ WIRED | Gate test: neutral → 0 lines, themed → complete |
| `EFFECTS_CSS` | per-theme blocks | every `var()` a `--kdfx-*` the blocks emit | ✓ WIRED | Vars-only pin + declaration name pin |
| `theme-preview.mjs` | `themes.mjs` | imports `EFFECT_PATHS/EFFECT_VARS/EFFECT_CAPS/EFFECT_SPEC/resolveEffects/EFFECTS_CSS` | ✓ WIRED | Never re-derived; cap-label test re-derives from the engine |
| `SECTION_ORDER` | `renderSection` | 20 ids each rendering one section | ✓ WIRED | Section-order test derives from `SECTION_ORDER` |
| `KD_EFFECTS` | `updateEffects` | `apply()` call after the `data-theme` write | ✓ WIRED | Browser switch check: 18/18 readouts correct |

**Wiring:** 5/5 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `theme-preview.html` | `KD_EFFECTS` | `resolveEffects` over `themes.json` at generation time | Yes - baked from the engine, compared to a fresh run by test | ✓ FLOWING |
| `theme-preview.html` | strip/readout text | `formatEffectValue(defaultEffects)` server-side, `KD_EFFECTS` on switch | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| 320 px overflow backstop | Playwright over `http://localhost:8137/theme-preview.html`, viewport 320 | `scrollWidth 305 ≤ 320`; no overflowing effect element | ✓ PASS |
| 200% zoom long-text backstop | same page, 160 CSS px equivalent | no clipping in effect surfaces; longest path/var/cap wrap anywhere | ✓ PASS |
| Theme switch rewrites readouts | select `gundam_ui` | `data-theme` + `#theme/gundam_ui`; 18/18 readouts equal the baked map | ✓ PASS |
| Full suite | `node --test "scripts/lib/*.test.mjs"` | 549 tests, 547 pass, 0 fail, 2 host skips | ✓ PASS |
| Artifact + data gate | `generate --check`; `validate --strict`; `git diff --exit-code -- catalogue.json components.json` | 26/26; 0 errors 0 warnings; byte-identical | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| EFFECT-02 | 32-01 | Cap-mapped, deterministic `--kdfx-*` declarations in complete blocks plus one static `EFFECTS_CSS` layer | ✓ SATISFIED | Truths 2-4, 6-13 |
| EFFECT-04 | 32-02 | `theme-preview.html` demonstrates one section per family plus `data-effect` parameter rows, updating on switch | ✓ SATISFIED | Truths 1, 6-7, 14, 17 |

**Coverage:** 2/2 requirements satisfied; no orphaned requirement mapped to this phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | None | - | - |

**Anti-patterns:** 0 found (the one review warning, W-01, was fixed in `c828690`)

### Human Verification Required

None - the five UI considerations that were backstops were exercised in a real browser this session (320 px overflow, 200% zoom long-text, theme-switched readouts); the visual composition is covered by those measurements and the approved UI-SPEC.

### Gaps Summary

**No gaps found.** The engine renders the full cap-mapped declaration set with complete blocks and deterministic bytes; `EFFECTS_CSS` is a static token-only overlay layer with shared opacity-only keyframes and an inert pause hook; the preview demonstrates all four families with a nine-row `data-effect` strip that updates through the existing router; and `theme-preview.html` is the only artifact that moved, with a reviewed `sourceCommit`-only baseline re-record and byte-identical public data.

## Verification Metadata

**Verification approach:** Goal-backward (derived from phase goal)
**Must-haves source:** ROADMAP Phase 32 success criteria 1-5 + 32-01-PLAN.md and 32-02-PLAN.md frontmatter
**Automated checks:** 17 passed, 0 failed
**Human checks required:** 0
**Total verification time:** ~10 min

---
*Verified: 2026-12-08T20:38:50Z*
*Verifier: SubQ Savant (gsd-verifier equivalent, inline - no Agent tool in this runtime)*
