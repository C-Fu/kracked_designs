# Phase 37: CRT Curvature - Research

**Researched:** 2026-12-09
**Domain:** CSS-only atmosphere overlay (`html::after`) + extension of the closed effect contract in a zero-dependency Node theme engine
**Confidence:** HIGH for integration points, contract mechanics and test pins (read directly from source); MEDIUM for cap numbers and the visual recipe (measured by simulation against the real 21-theme data; final look needs browser UAT)

Provenance: claims about current code cite `file:line` from a direct read in this session (`[VERIFIED]`); platform/CSS behaviour cites MDN (`[CITED]`); design proposals (cap numbers, formulas, authoring values) are `[ASSUMED]` and listed in the Assumptions Log.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Curvature recipe
- **D-01:** Oversized `html::after` (e.g. `inset: -24px`) with `border-radius: 3% / 4%` (elliptical, wider than tall), a radial-gradient edge falloff (vignette darker at the rim), and a faint inner highlight offset toward the top-left via inset box-shadow (white at low alpha). The shade is derived by darkening the theme's background RGB (never the raw background, which is invisible on light themes); all three values derive from the single capped strength.

#### Contrast model integration
- **D-02:** Curvature contributes **two max-alpha sources** (edge shade at max shadeAlpha, highlight at max highlightAlpha) to `effectOverlaySources` and `ALPHA_CAP`. The composited proof re-runs over 21 themes × 8 pairs; any failure lowers the cap (never re-thresholds); any residual needs explicit human sign-off.

#### Preview demo
- **D-03:** The CRT section shows one curvature sample at the theme's authored value with a caption of the resolved radius/shade/highlight; the effect strip gains a `crt.curvature` row (data-effect) with strength, cap and emitted var names; the switcher updates both from `KD_EFFECTS` like other rows.

#### Per-theme values
- **D-04:** Curvature is part of the CRT signature: CRT-led themes (cyberpunk, irix, plc_hmi, …) get moderate values (0.3–0.6); non-CRT themes get 0 or ≤ 0.1. G1–G8 gates extend to include it (active field, ≤0.6 cap, duplicate-vector check).

### OpenCode's Discretion
- Exact radius/shade/highlight formulas from the strength within D-01/D-02.
- Caption wording and strip row formatting within D-03.
- Exact per-theme values within D-04's ranges.
- `--kdfx-curvature-*` var naming details.

### Deferred Ideas (OUT OF SCOPE)
- True geometric warping (EFFECT-08, v2).
- Any further overlay effect (budget full).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| EFFECT-07 | `crt.curvature` validated (finite [0,1], 2dp, default 0, neutral emits nothing, complete blocks, capped by `EFFECT_CAPS`), painted solely on `html::after` via gradients + elliptical `border-radius` + inset `box-shadow`, joins `effectOverlaySources`/`ALPHA_CAP`, print/forced-colors/reduce lists, preview row + CRT demo, cap tuned at acceptance with residual sign-off | The integration inventory (§ Architecture Patterns), the one-derivation-two-consumers pattern, the measured contrast sensitivity (§ Summary / § Common Pitfalls), and the test-pin successor table |

</phase_requirements>

## Summary

Phase 37 adds one strength field to an otherwise fully-derived effect system, plus one static CSS rule on the fourth and final fixed overlay. The engine already derives every table from `EFFECT_PATHS` (`themes.mjs:416-420`), so the schema edit itself is one line in `EFFECT_SPEC.crt` (`themes.mjs:394-398`); the real work is in the hand-written literals that the derivation does **not** cover: an exact path list, a neutral-shape deep-equal, per-cap literals, an emitted-name count formula, the overlay-selector lists, the `CAP_VAR`/`ALPHA_CAP` maps, the recorded contrast residual, and the preview's cap formatting and reduce selector. These are enumerated with file:line in this document.

Curvature contributes two paint magnitudes (a rim shade and a top-left glass highlight) whose **maximum** alphas must feed the composited contrast model, because a radial gradient is position-dependent and the proof composites uniform alphas (`effectOverlaySources` `themes.mjs:874-886`, `worstCaseContrast` `themes.mjs:906-925`). The single most important engineering decision in this phase is to compute the shade colour, highlight colour and radius **once**, in one exported pure helper, and have both `renderEffectDeclarations` and `effectOverlaySources` read it - otherwise the CSS and the proof can drift and the proof stays green while the shipped rim is darker.

Measured against the real data (simulation using the engine's own `contrastRatio`/`round2`), the contrast headroom is tight: 10 of 21 themes sit within 0.3 ratio of their worst threshold (one already below it). With D-04-range values, a cap of `{ shadeAlpha: 0.1, highlightAlpha: 0.04 }` produces two failing pairs (`first_order_ui/label-on-accent` 4.14, `imperial_ui/label-on-accent` 4.37) and `{ 0.2, 0.08 }` produces four (`cyberpunk_ui/muted-on-surface` 4.27, `first_order_ui/label-on-accent` 3.86, `imperial_ui/label-on-accent` 4.15, `plc_hmi_ui/border-on-background` 2.98). A cap of roughly `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }` keeps the recorded residual set exactly unchanged **only if** `first_order_ui` gets 0 and `imperial_ui` ≤ 0.05; any D-04-range value on those two themes forces a re-recorded residual with explicit human sign-off (allowed by success criterion 5, never by re-thresholding).

**Primary recommendation:** add `crt.curvature` as the fourth `crt` field with a multi-key cap `{ radiusPx, shadeAlpha, highlightAlpha }`, one shared derivation helper consumed by both the renderer and the overlay model, a fourth `html::after` rule that reuses the existing overlay declaration shape (with `inset: -24px`), and a conservative first cap; treat the cap and per-theme values as the acceptance-tuned quantities the roadmap already declares them to be.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| `crt.curvature` grammar, default and cap | API / Backend (engine `themes.mjs`) | - | `EFFECT_SPEC` is the single vocabulary home (`themes.mjs:389-407`); validation and resolution are engine functions |
| Derived magnitudes (radius, shade, highlight) | API / Backend (engine render) | Browser / Client (consumes vars) | Must be computed where `hexToRgb`/`round2` live so the contrast model reads the same numbers |
| Painted illusion | Browser / Client (static CSS) | - | One `html::after` rule in `EFFECTS_CSS`, variables only |
| Composited contrast proof | API / Backend (engine + `node:test`) | - | `effectOverlaySources`/`worstCaseContrast`/`checkCompositedContrast` |
| Preview strip row and CRT demo | Frontend Server (build-time baked HTML/JS) | Browser / Client (switcher updates) | `renderThemePreview` bakes; the route script updates from `KD_EFFECTS` |
| Per-theme curvature values | Database / Storage (`themes.json` data) | - | Authored data under G1-G8 gates |

## Standard Stack

### Core (no new libraries - nothing to install)

| Technology | Version | Purpose | Why Standard |
|------------|---------|---------|--------------|
| CSS custom properties | Living Standard | `--kdfx-curvature-*` declarations consumed by `EFFECTS_CSS` | Already the architecture: the static layer declares no property and references only `--kdfx-*` (`themes.test.mjs:1379-1380`) |
| `radial-gradient()` | Living Standard | Edge falloff / rim shading | No asset, no filter, no containing-block side effects `[CITED: .planning/research/STACK.md:28]` |
| `box-shadow` with `inset` | Living Standard | Inner highlight; clipped to the elliptical border box | MDN: "Inset shadows are clipped to the element's padding box and appear above the background but below the content" `[CITED: developer.mozilla.org/en-US/docs/Web/CSS/box-shadow]` |
| Elliptical `border-radius` (`x / y`) | Living Standard | Wider-than-tall tube silhouette | `[CITED: .planning/research/STACK.md:30]` |
| `calc()` | Living Standard | Gradient stop from the radius var | Platform baseline |
| Node built-ins (`node:test`, `node:assert`, `node:fs/promises`, `node:path`) | Node ≥ 18; local v24.19.0 | Validation, rendering, tests | No `package.json` exists; the repo runs on stock Node |

### Supporting

| Module | Purpose | When to Use |
|--------|---------|-------------|
| `round2` (`themes.mjs:371`) | The engine's single 2-decimal serialisation | Every derived magnitude |
| `hexToRgb` (`themes.mjs:847-853`) | 6-digit hex → 0-255 channels | Shade derivation from the background |
| `resolveEffects` (`themes.mjs:591-609`) | Complete resolved shape | Renderer and overlay model |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Oversized overlay + elliptical radius + inset shadow + gradient | `mask`/`clip-path`/`overflow:hidden` on `html`/`body` | Rejected: clips fixed chrome, breaks sticky, creates stacking/containing blocks (`.planning/research/PITFALLS.md:118-137`; `.planning/research/ARCHITECTURE.md:263-269`) |
| CSS gradients + inset shadow | `filter`/`transform` perspective | Banned by pins (`themes.test.mjs:1385`) and forms a containing block for fixed UI |
| Two overlay sources in the model | One merged curvature source | Rejected by D-02: shade darkens, highlight lightens; worst-case contrast is asymmetric and both directions must be modelled (`PITFALLS.md:146`) |
| Shared derivation helper | Duplicate formula in renderer and model | The documented drift risk (`STACK.md:181`; `PITFALLS.md:404`) |

**Installation:**

```bash
# Nothing to install. Run tests with stock Node:
node --test scripts/lib/themes.test.mjs scripts/lib/effects.data.test.mjs scripts/lib/effects.safety.test.mjs scripts/lib/theme-preview.test.mjs scripts/lib/page-effects.test.mjs
```

**Version verification:** no package dependency is added, so there is no registry version to verify. Node floor is 18 (`STACK.md`); the local runtime measured this session is v24.19.0.

## Architecture Patterns

### System Architecture Diagram

Data flow for the new field (every named table is derived from `EFFECT_SPEC`):

```
themes.json  effects.crt.curvature  (authored, 0..0.6 at 2dp)
     │
     ▼
EFFECT_SPEC.crt.curvature ──► EFFECT_PATHS (9→10) ──► EFFECT_VARS / EFFECT_DEFAULTS / EFFECT_CAPS
     │                              │
     │                              ├──► validateEffects / resolveEffects (grammar, named errors)
     │                              │
     │                              ▼
     │                     renderEffectDeclarations ──► --kdfx-crt-curvature
     │                              │                    --kdfx-curvature-radius
     │                              │                    --kdfx-curvature-shade   ◄── one shared
     │                              │                    --kdfx-curvature-highlight    derivation
     │                              ▼                    (curvaturePaint)
     │                     per-theme :root blocks ──► EFFECTS_CSS  html::after rule
     │                                                   │
     │                                                   ▼
     │                                          24 generated HTML artifacts
     │
     └──► effectOverlaySources (same derivation) ──► worstCaseContrast ──► checkCompositedContrast
                                                                  │
                                                                  ▼
                                                     D01_RECORDED_RESIDUAL pin (exact set AND ratios)

theme-preview.mjs: EFFECT_PATHS ──► strip row (data-effect) + CRT readout (auto)
                   curvaturePaint display strings ──► baked caption map ──► updateCurvature on switch
                   REDUCE_EFFECTS_CSS ──► html::after added to the dimmed group
```

### Integration Points Inventory (research focus 1)

#### `scripts/lib/themes.mjs`

| # | Site | Line(s) | What changes |
|---|------|---------|--------------|
| 1 | `EFFECT_SPEC.crt` | 394-398 | Add `curvature: { kind: 'strength', default: 0, cap: {...} }` after `bloom` (EFFECT_PATHS order becomes scanlines, glow, bloom, curvature) |
| 2 | `EFFECT_DEFAULTS` | 423-432 | Derived - gains `curvature: 0` automatically; no edit |
| 3 | `EFFECT_CAPS` | 452-459 | Derived - gains `crt.curvature` cap automatically; no edit |
| 4 | `EFFECT_REBAKED_TOKENS` / rebake loop | 638-645, 674-677 | `--kdfx-background` already emitted per theme; shade derivation reads `tokens.background` |
| 5 | `renderEffectDeclarations` | 652-693 | Add curvature paint lines (3) after the existing paint/motion lines (678-691); `paint()` helper at 661-664 is local |
| 6 | `OVERLAY_DECLARATIONS` | 696-703 | Contains `inset: 0;`; curvature needs `inset: -24px`. Restructure (e.g. `overlayDeclarations(inset)`) so the three existing rules keep byte-identical output |
| 7 | `EFFECTS_CSS` html::before | 713-716 | unchanged |
| 8 | `EFFECTS_CSS` body::before | 717-724 | unchanged |
| 9 | `EFFECTS_CSS` body::after | 725-733 | unchanged |
| 10 | New `html::after` rule | inside 712-772 | Fourth overlay: `content:""; position:fixed; inset:-24px; z-index:1; pointer-events:none; user-select:none; border-radius:3% / 4%; background-image: radial-gradient(...); box-shadow: inset 2px 2px ...` |
| 11 | Print suppression | 763-765 | Add `html::after` to the `display: none` list |
| 12 | Forced-colors suppression | 766-768 | Add `html::after` |
| 13 | Reduce pause hook | 769-771 | No change (curvature is static); the dim list lives in the preview |
| 14 | `effectOverlaySources` | 874-886 | Append two sources: curvature shade (darkened background RGB, max shadeAlpha) and highlight (white, max highlightAlpha); doc comment "four painted overlay sources" (867-873) becomes six |
| 15 | `worstCaseContrast` | 906-925 | No edit - subset search grows 15 → 63 per pair automatically |
| 16 | `checkCompositedContrast` | 932-951 | No edit - findings grow automatically |

#### `scripts/lib/theme-preview.mjs`

| # | Site | Line(s) | What changes |
|---|------|---------|--------------|
| 17 | `SECTION_ORDER` | 42-63 (`effects-crt` at 57) | No edit |
| 18 | `SECTION_HEADINGS` | 65-86 (CRT at 80) | No edit |
| 19 | `SECTION_NOTES` CRT copy | 103 | Update if the demo note mentions curvature (pinned by test 411-424) |
| 20 | `EFFECT_DEMO_CSS` | 322-356 | Add `.kit-fx-curve` sample rule (token-pure, no literals) |
| 21 | `REDUCE_EFFECTS_CSS` | 366-370 | Add `:root[data-reduce-effects]::after` to the dim selector group |
| 22 | `capLabel` | 464-472 | Extend for the multi-key cap; unknown keys currently print `≤ undefined swing · undefined Hz` |
| 23 | `renderTokenStrip` | 484-522 | Row is derived from `EFFECT_PATHS` (492-502) - auto; `EFFECT_VARS[path]` text may optionally list the three derived names (D-03 discretion) |
| 24 | `EFFECT_DEMO_SAMPLES.crt` | 706-708 | Add the curvature panel + caption |
| 25 | `renderEffectReadout` | 719-728 | Auto - curvature appears in the CRT readout via `EFFECT_PATHS` |
| 26 | `updateEffects` | 980-996 | Auto - updates `[data-effect-value]` for the new row |
| 27 | `apply` | 1155-1165 | Call the caption updater after the theme write if the caption is dynamic |
| 28 | `renderThemeRouteScript` | 1211-1244 (`KD_EFFECTS` 1229, helpers 1240) | Bake a curvature display map (recommended) or serialize a caption helper; `KD_EFFECT_VARS` at 1232 is already baked but unused |
| 29 | `renderThemePreview` | 1252-1316 (css composition 1260) | No structural edit |

#### Test pins that must be succeeded (research focus 3)

Every pin below asserts a count or shape that changes; each needs an explicit successor invariant, never a loosened assertion.

| # | Pin | Line(s) | What it asserts today | Successor invariant |
|---|-----|---------|-----------------------|---------------------|
| T1 | `themes.test.mjs` effect contract | 861-867 | Neutral shape deep-equal (crt .5/0/0) and `EFFECT_PATHS.length === 9` | Add `curvature: 0` to the expected shape; count 10 |
| T2 | `themes.test.mjs` exact path list | 963-981 | `EFFECT_PATHS` deep-equals a literal 9-entry list | Append `crt.curvature` after `crt.bloom` |
| T3 | `themes.test.mjs` cap literals | 1009-1029 | Each strength cap pinned exactly, e.g. `crt.scanlines {alpha:.15}` | Add the curvature cap pin; keep the all-values-finite-and-positive loop |
| T4 | `themes.test.mjs` defaults | 1048-1055 | `EFFECT_DEFAULTS` deep-equal | Add `curvature: 0` |
| T5 | `themes.test.mjs` full strength | 1205-1219 | Every magnitude equals its cap | Add radius/shade/highlight assertions |
| T6 | `themes.test.mjs` zero strengths | 1221-1236 | Zero-alpha paints and inert motion | Curvature vars are zero/0px at neutral |
| T7 | `themes.test.mjs` emitted-name count | 1281-1299 | `names.length === EFFECT_PATHS.length + flagCount + 6 + 9` | `+ 12` paint lines (or a named constant); `+6` rebaked unchanged |
| T8 | `themes.test.mjs` overlay rules | 1391-1400 | Three overlay selectors carry shared declarations incl. `inset: 0` | Add `html::after` with its own inset assertion |
| T9 | `themes.test.mjs` allowed slice selectors | 1566-1602 | Exact allowed selector set | Add `html::after` (and any new reduce selector) |
| T10 | `effects.safety.test.mjs` sources | 63-91 | Four named sources in paint order | Six named sources; curvature alphas = round2(strength × cap) |
| T11 | `effects.safety.test.mjs` residual | 101-143 | Exact residual theme/pair/ratio/overlays | Either byte-identical (if `first_order_ui` stays 0) or deliberately re-recorded with sign-off |
| T12 | `effects.safety.test.mjs` `ALPHA_CAP` | 315-320 | Four vars bounded by their caps | Add `--kdfx-curvature-shade` and `--kdfx-curvature-highlight` |
| T13 | `effects.data.test.mjs` G7 `CAP_VAR` | 159-224 (map 161-168) | One var per strength checked against the linear cap formula | Assert all three curvature magnitudes against their cap keys |
| T14 | `effects.data.test.mjs` G1-G8 | 86-238 | Bands, signature uniqueness, ≤3 families, flat set, distinct vectors, ≥3 signature families, no clamp, neutral iff flat | Re-run over the authored curvature values; keep `metro_ui` flat; avoid G2 ties |
| T15 | `theme-preview.test.mjs` strip | 295-357 | Title says "nine"; assertions iterate `EFFECT_PATHS` | Rename to ten; no assertion weakening |
| T16 | `theme-preview.test.mjs` copy | 411-434 | Exact CRT note/sample strings | Update if the CRT note or sample copy changes |
| T17 | `theme-preview.test.mjs` reduce CSS | 858-903 | Exactly two rules; dim selectors exactly three; pause selectors exactly two | Dim group gains `:root[data-reduce-effects]::after`; pause unchanged |
| T18 | `theme-preview.test.mjs` strip counts | 1516-1522 | Title "nine effect rows" | Rename to ten |

Auto-updating pins that need **no** edit (verified by reading them): `theme-preview.test.mjs:301-302, 311, 327-330, 375-377, 398-405, 1521`; `themes.test.mjs:983-1007, 1127-1146, 1250-1279, 1506-1519`; `effects.safety.test.mjs:257-277, 375-393`; `effects.data.test.mjs` G5/G8 logic.

Non-effect count to leave alone: `theme-preview.mjs:1125` `rows.length === 8` is `MATRIX.length`, not an effect count.



Authored effects read from `themes.json` (line ranges in parentheses); "crt max" is the family maximum G2 sees. Candidate values are the A3 set (`[ASSUMED]`).

| Theme | Authored effects | crt max | Class | Candidate s |
|-------|------------------|---------|-------|-------------|
| cyberpunk_ui (4-29) | crt .25/.55/.45; grain vign .2; motion flicker .1 | .55 | CRT-led | 0.5 |
| first_order_ui (30-55) | box hard; crt .5/.3/.2; motion flicker .1 | .5 | CRT-led | 0 (residual-preserving) or 0.4 (re-record) |
| gundam_ui (56-72) | box hard | 0 | not CRT | 0 |
| harry_potter_moodboard_ui (73-93) | box bevel; grain .15/.15 | 0 | not CRT | 0 |
| metro_ui (94-106) | none (flat) | 0 | flat - G4 pins it flat | 0 |
| shoes_ui (107-131) | box bevel; grain .2/.1; motion pulse .1 | 0 | not CRT (3 families - curvature would be a 4th) | 0 |
| teenage_engineering_ui (132-149) | box bevel/rounded | 0 | not CRT | 0 |
| yumeroom_ui (150-175) | box rounded; crt .4/.25/.2; motion pulse .1 | .4 | CRT-led | 0.4 |
| tape_deck_ui (176-199) | box bevel; grain noise .1; motion roll .25 | 0 | not CRT (3 families) | 0 |
| blueprint_cad_ui (200-212) | none (flat) | 0 | flat | 0 |
| financial_audit_ui (213-225) | none (flat) | 0 | flat | 0 |
| appliance_ui (226-249) | box bevel; grain .05; motion pulse .15 | 0 | not CRT (3 families) | 0 |
| executive_briefing_ui (250-266) | grain noise .1 | 0 | not CRT | 0 |
| imperial_ui (267-292) | crt .35/.45/.3; grain vign .1; motion flicker .15 | .45 | CRT-led | 0.05 (headroom) or 0.3 (re-record) |
| telemetry_rack_ui (293-318) | crt .45/.4/.1; grain vign .2; motion pulse .15 | .45 | CRT-led | 0.5 |
| irix_ui (319-335) | box bevel | 0 | not CRT by effects; **D-04 names irix as CRT-led** (aesthetic, SGI tube) | 0.3 |
| plc_hmi_ui (336-360) | box bevel/rounded; crt scan .3; motion flicker .1 | .3 | CRT-led | 0.3 |
| stratcom_ui (361-384) | crt scan .15; grain .05; motion flicker .3 | .15 | CRT effects, motion-led signature | 0.35 (flips signature to crt) or 0.25 (keeps motion); **never 0.3** (G2 tie) |
| rackmount_ui (385-407) | box bevel; crt scan .25; grain vign .2 | .25 | CRT-led | 0.4 |
| wipeout_ui (408-428) | grain .05; motion roll .1 | 0 | not CRT | 0 |
| cyberpunk_light_ui (429-441) | none (flat) | 0 | flat | 0 |

Notes:
- The D-04 example list `(cyberpunk, irix, plc_hmi, …)` includes `irix_ui`, which has **no** `crt` effects today - so classification is aesthetic, not data-driven. Only `irix_ui` differs between the two readings.
- Flat themes stay flat (4 flat themes today: metro, blueprint, financial, cyberpunk_light; G4 needs ≥ 3 and metro).
- `stratcom_ui` motion is 0.3: curvature exactly 0.3 would tie crt and motion and fail G2.

### Pattern 1: One derivation, two consumers (the anti-drift rule)

**What:** a single exported pure function computes every curvature magnitude; the CSS renderer and the contrast model both call it.
**When to use:** always for this phase - `STACK.md:181` and `PITFALLS.md:404` both name the drift between painted values and modelled values as the key risk.
**Example (proposal, `[ASSUMED]` numbers):**

```js
// themes.mjs - exported so tests can pin it directly
const CURVATURE_DARKEN = 0.5; // fraction toward black for the shade RGB

export function curvaturePaint(tokens, strength) {
  const cap = EFFECT_CAPS['crt.curvature'];
  const bg = hexToRgb(tokens.background);
  return {
    radiusPx: round2(strength * cap.radiusPx),
    shade: {
      r: Math.round(bg.r * (1 - CURVATURE_DARKEN)),
      g: Math.round(bg.g * (1 - CURVATURE_DARKEN)),
      b: Math.round(bg.b * (1 - CURVATURE_DARKEN)),
      a: round2(strength * cap.shadeAlpha),
    },
    highlight: { r: 255, g: 255, b: 255, a: round2(strength * cap.highlightAlpha) },
  };
}
```

The renderer emits `rgba(...)` strings from it; `effectOverlaySources` pushes `{ name: 'curvature-shade', ...shade }` and `{ name: 'curvature-highlight', ...highlight }` in that order (paint order: background before inset shadow).

#### Derivation formulas (research focus 4, `[ASSUMED]`)

Let `s = resolved.crt.curvature` (already validated: finite, [0,1], 2dp) and `cap = EFFECT_CAPS['crt.curvature']`.

Alpha and radius scalars - every one in [0,1] at 2dp through the engine's `round2` (`themes.mjs:371`):

```
radiusPx       = round2(s * cap.radiusPx)        // px length
shadeAlpha     = round2(s * cap.shadeAlpha)      // 0..1
highlightAlpha = round2(s * cap.highlightAlpha)  // 0..1
```

Shade RGB - 8-bit integers, the engine's existing colour convention (`hexToRgb` returns 0-255, `compositeOver` rounds per channel with `Math.round`, `themes.mjs:780-805,893-898`). For each channel `c` of `hexToRgb(tokens.background)`:

```
c01        = c / 255
darkened01 = round2(c01 * (1 - CURVATURE_DARKEN))   // CURVATURE_DARKEN = 0.5
darkened8  = Math.round(darkened01 * 255)
```

Note on rounding: rounding `darkened01` to 2dp before re-expanding to 8-bit can differ by one from rounding the 8-bit product directly (`c=4`: 0.01*255=2.55→3 vs round(4*0.5)=2). The recommended single-rounding form is the 8-bit one - `Math.round(c * (1 - CURVATURE_DARKEN))` - with the 2dp [0,1] rule applying to the alpha scalars; whichever is chosen must be used identically by the CSS emitter and the contrast model. Edge case: `c=1` stays 1 under `Math.round` (0.5 rounds up); `Math.floor` guarantees a never-lighter shade. Highlight RGB is the constant white `(255,255,255)` (D-01).

Worked example (`imperial_ui`, background `#040507`, `s=0.5`, cap `{radiusPx:32, shadeAlpha:0.1, highlightAlpha:0.04}`):

```
shade rgb      = (round(4*.5), round(5*.5), round(7*.5)) = (2,3,4)
shadeAlpha     = round2(0.5 * 0.1)  = 0.05  ->  rgba(2,3,4,0.05)
highlightAlpha = round2(0.5 * 0.04) = 0.02  ->  rgba(255,255,255,0.02)
radiusPx       = round2(0.5 * 32)   = 16    ->  16px
```

At `s=0` every value is exactly `0`/`0px` and both paints have alpha 0, so the same static rule is visually inert (the neutral-emits-nothing criterion).

### Pattern 2: Static overlay consumes only variables

**What:** `EFFECTS_CSS` declares no custom property, contains no colour literal, and references only `--kdfx-*` (`themes.test.mjs:1378-1389`).
**When to use:** the `html::after` rule must obey the same pins. No `--kd-*`, no `rgba()`, no named colour (the pin bans `white`/`black` literally, `themes.test.mjs:1382-1383`).

### Pattern 3: Model the maximum, not the average

**What:** gradients are position-dependent; the uniform-alpha model must take the **maximum** alpha the gradient reaches anywhere text can sit (`PITFALLS.md:145`).
**When to use:** both curvature sources. The radial gradient reaches `shadeAlpha` at its 100% stop; the inset shadow reaches `highlightAlpha` at the offset edge.

### Anti-Patterns to Avoid

- **Masking or clipping the page for curvature:** never `overflow:hidden`, `mask`, `clip-path` on `html`/`body`/`.page`. Paint on the overlay pseudo-element only.
- **Duplicating the paint formula in the model:** derive once.
- **Deriving the shade from the raw background:** on `gundam_ui` (`#ffffff`) and other light themes the shade would be invisible (`STACK.md:181`); darken the RGB first (D-01).
- **Skipping `ALPHA_CAP`/`CAP_VAR`:** a curvature alpha that no test mentions is the C6/C7 warning sign.
- **Animating curvature:** it is static atmosphere; the motion family owns animation, and a full-screen animated shadow repaints the viewport.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Hex parsing for the shade | New regex/parser | `hexToRgb` (`themes.mjs:847-853`) | One parser, one error, already shared with the page |
| 2-decimal serialisation | `toFixed(2)` | `round2` (`themes.mjs:371`) | The gate and the preview agree |
| Cap display text | Typed strings in the preview | `capLabel` from `EFFECT_SPEC`/`EFFECT_CAPS` (`theme-preview.mjs:464-472`) | A typed cap would silently lie after tuning |
| Preview derived values | Client-side re-implementation of the formula | Server-baked map from `curvaturePaint` | The page ships no engine internals |
| Screen-shape illusion | Mask/clip-path/overflow tricks | Elliptical `border-radius` + inset shadow + gradient on a fixed pseudo-element | No containing block, no clipping, no new mechanism |
| Overlay geometry | New wrapper element | The existing four fixed pseudo-elements | Budget is exactly full; a wrapper restructures every renderer |

**Key insight:** in this codebase the "library" is the engine's exported tables and helpers; a new hand-written copy of any formula is the defect, not the shortcut.

## Common Pitfalls

### Pitfall 1: `capLabel` prints `undefined` for a multi-key cap
**What goes wrong:** `capLabel` falls through to `≤ ${cap.opacitySwing} swing · ${cap.maxHz} Hz` for any cap without `alpha`/`blurPx` (`theme-preview.mjs:464-472`); the strip shows `≤ undefined swing · undefined Hz`.
**Why it happens:** the formatter was written for one-key caps.
**How to avoid:** extend `capLabel` generically over cap keys (fixed order: alpha, blurPx, shadeAlpha, highlightAlpha, radiusPx, opacitySwing+maxHz) and mirror the same logic independently in `expectedCap` (`theme-preview.test.mjs:284-293`). Existing caps must keep their exact output.
**Warning signs:** strip text containing `undefined`.

### Pitfall 2: `CAP_VAR` silently stops checking curvature
**What goes wrong:** G7 iterates only the hand-written `CAP_VAR` map (`effects.data.test.mjs:161-168`); a curvature cap keyed `shadeAlpha` matches none of its branches and the linear-formula assertion is skipped.
**Why it happens:** the map is keyed by path → one var, while curvature has three magnitudes.
**How to avoid:** extend the map/loop to assert all three magnitudes against their cap keys (e.g. entries `{ path, varName, capKey, unit }`), or add dedicated assertions for `--kdfx-curvature-shade`, `--kdfx-curvature-highlight` and `--kdfx-curvature-radius`.
**Warning signs:** curvature present in `EFFECT_CAPS` but no test reads `cap.shadeAlpha`.

### Pitfall 2b (measured): thin contrast headroom
**What goes wrong:** 10 of 21 themes sit within 0.3 ratio of their worst threshold: `first_order_ui` -0.07 (recorded residual), `financial_audit_ui` 0.04, `executive_briefing_ui` 0.06, `imperial_ui` 0.11, `plc_hmi_ui` 0.13, `tape_deck_ui` 0.16, `appliance_ui` 0.18, `teenage_engineering_ui` 0.24, `cyberpunk_ui` 0.26, `rackmount_ui` 0.27 (measured this session with the shipped engine at s=0).
**How to avoid:** tune the cap against the gate, not by eye; expect the residual set to grow if D-04-range values are used on `imperial_ui` or `first_order_ui`.

### Pitfall 3: the residual pin is an exact ratio deep-equal
**What goes wrong:** `D01_RECORDED_RESIDUAL` pins theme, pair, ratio **and** overlays (`effects.safety.test.mjs:101-109,133-137`). Any nonzero curvature on `first_order_ui` changes its ratio from 4.43 and the test fails even if the failing pair set is unchanged.
**Why it happens:** the record is an alarm in both directions by design.
**How to avoid:** decide deliberately: either keep `first_order_ui` curvature at 0 (measured: the recorded residual then stays byte-identical at cap `{0.1, 0.04}`), or re-record with explicit human sign-off (success criterion 5) after the cap is final. Never re-threshold.
**Warning signs:** a residual diff nobody decided.

### Pitfall 4: print / forced-colors / reduce lists are hand-written selector lists
**What goes wrong:** `EFFECTS_CSS` suppresses exactly `html::before, body::before, body::after` (`themes.mjs:763-768`); `REDUCE_EFFECTS_CSS` dims exactly three selectors (`theme-preview.mjs:366-370`), pinned exactly (`theme-preview.test.mjs:871-875`). Curvature left out stays visible in print or under "Reduce effects".
**How to avoid:** add `html::after` / `:root[data-reduce-effects]::after` to both, and update the exact-list pin.
**Warning signs:** a dark rim in print preview or with reduce on.

### Pitfall 5: shared `OVERLAY_DECLARATIONS` carries `inset: 0`
**What goes wrong:** the shared declaration block (`themes.mjs:696-703`) hard-codes `inset: 0`, pinned for each of the three rules (`themes.test.mjs:1396`). Appending `inset: -24px` after it emits two inset declarations in one rule.
**How to avoid:** parameterise the inset (keeping the three existing rules byte-identical) or declare curvature's geometry explicitly while still sharing the rest.

### Pitfall 6: G2/G3/G4 flip on authored data
**What goes wrong:** a curvature value equal to another family's maximum creates a signature tie (G2, `effects.data.test.mjs:99-115`); authoring curvature on a theme with three non-CRT active families creates a fourth (G3, `:117-122`); activating a flat theme removes it from G4's flat list (`:124-128`).
**Why it happens:** the gates' assumptions were tuned for 9 fields (`PITFALLS.md:335`).
**How to avoid:** author curvature per theme and re-run G1-G8; avoid exact ties (`stratcom_ui` motion is 0.3 - do not author curvature 0.3); keep `metro_ui` flat; keep the flat set at ≥ 3.
**Warning signs:** G2 tie message naming crt and another family.

### Pitfall 7: `EFFECT_READER_RESET_CSS` must stay last
**What goes wrong:** appending curvature rules after the reader reset (`themes.mjs:1252-1253`) re-exposes reader content to the new treatments; pinned at `page-effects.test.mjs:276-280` and `themes.test.mjs:1583`.
**How to avoid:** curvature lives inside `EFFECTS_CSS` (which precedes the reset), never after it.

### Pitfall 8: ancestor mask/clip ban does not include `mask` or `clip-path`
**What goes wrong:** `CONTAINING_BLOCK_MAKER` (`page-effects.test.mjs:148-150`) covers filter/transform/contain but not `mask`/`clip-path`; a future mask on `html`/`body` would clip fixed chrome without a test failing (`PITFALLS.md:121`).
**How to avoid:** extend the purity/ancestor regexes with `mask`, `mask-image`, `clip-path` (and consider `overflow` on fixed-UI ancestors), while allowing them nowhere near the curvature rule's own CSS.

### Pitfall 9: byte-baseline is expected red until Phase 38
**What goes wrong:** every one of the 24 HTML artifacts changes bytes (per-theme declarations + `EFFECTS_CSS`), so the v2.1 baseline fixture mismatches (`byte-baseline.test.mjs` hashes 24 artifacts, `ARCHITECTURE.md:343`).
**How to avoid:** exclude the byte-baseline test from interim gates by design and re-record once at Phase 38 acceptance under the written attribution rule. Never run `KD_RECORD_BASELINE=1` in this phase.

### Pitfall 10: light themes
**What goes wrong:** a shade painted with the raw background is invisible on light themes (D-01). The white highlight is invisible on white too, which is acceptable, but the shade must carry the look there.
**How to avoid:** shade = darkened background RGB; UAT at least one light theme (`gundam_ui` #ffffff) and one mid-tone (`irix_ui`).

### Pitfall 11: stacking and overlay budget
**What goes wrong:** raising `html::after` above the sticky bar (`z-index: 10`, `theme-preview.mjs:281`) or the viewer (`z-index: 50`) to make curvature visible would paint over controls that must stay crisp and clickable. Each extra fixed full-screen layer also costs compositing memory (`PITFALLS.md:253-260`).
**How to avoid:** keep `z-index: 1` exactly as the UI-SPEC pins; curvature is atmosphere under chrome. Do not add a fifth overlay - the budget is exactly full (`.planning/research/SUMMARY.md:128`).
**Warning signs:** a shaded or blurred control; a new `position: fixed` full-screen pseudo-element beyond the four.

## Code Examples

All snippets below are proposals within CONTEXT discretion (`[ASSUMED]`), written against the current source.

### Contract addition (`themes.mjs`, after `bloom`)

```js
crt: {
  scanlines: { kind: 'strength', default: 0, cap: { alpha: 0.15 } },
  glow: { kind: 'strength', default: 0, cap: { blurPx: 10 } },
  bloom: { kind: 'strength', default: 0, cap: { alpha: 0.1 } },
  curvature: { kind: 'strength', default: 0, cap: { radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 } },
},
```

### Renderer lines (inside `renderEffectDeclarations`, after line 691)

```js
const curve = curvaturePaint(tokens, crt.curvature);
lines.push(`  --kdfx-curvature-radius: ${curve.radiusPx}px;`);
lines.push(`  --kdfx-curvature-shade: rgba(${curve.shade.r},${curve.shade.g},${curve.shade.b},${curve.shade.a});`);
lines.push(`  --kdfx-curvature-highlight: rgba(${curve.highlight.r},${curve.highlight.g},${curve.highlight.b},${curve.highlight.a});`);
```

### The fourth overlay (`EFFECTS_CSS`)

```css
html::after {
  content: "";
  position: fixed;
  inset: -24px;
  z-index: 1;
  pointer-events: none;
  user-select: none;
  border-radius: 3% / 4%;
  background-image: radial-gradient(ellipse at center, transparent calc(100% - var(--kdfx-curvature-radius)), var(--kdfx-curvature-shade) 100%);
  box-shadow: inset 2px 2px var(--kdfx-curvature-radius) var(--kdfx-curvature-highlight);
}
```

Positive inset offsets paint the shadow band on the top and left edges (MDN: offsets move the shadow; for inset the visible band is opposite the offset) `[CITED: developer.mozilla.org/en-US/docs/Web/CSS/box-shadow]`. The inset shadow follows the elliptical `border-radius` because "the box shadow takes on the same rounded corners".

### Overlay model extension

```js
export function effectOverlaySources(tokens) {
  const resolved = resolveEffects('overlay', tokens.effects);
  // ...existing four sources unchanged...
  const curve = curvaturePaint(tokens, resolved.crt.curvature);
  return [
    // scanlines, bloom, grain, vignette (existing)
    { name: 'curvature-shade', ...curve.shade },
    { name: 'curvature-highlight', ...curve.highlight },
  ];
}
```

### Preview demo (CRT section)

```html
<div class="kit-fx-curve">
  <span class="kit-fx-caption">curvature</span>
</div>
<p class="kit-fx-caption" id="curvature-caption" data-curvature-caption>Curvature: 0.5 (radius 16px, shade 0.05, highlight 0.02)</p>
```

The panel consumes `var(--kdfx-curvature-*)` so it repaints on theme switch with no script; the caption's numbers need either a baked per-theme display map (recommended) or a serialized helper, because `KD_EFFECTS` carries the formatted strength only (`theme-preview.mjs:1219-1224`).

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Real barrel distortion via SVG filters / WebGL | Overlay-only illusion: elliptical radius + edge falloff + faint highlight | Project research (v2.2) | Survives the no-filter/no-asset pins; MEDIUM visual confidence |
| Mask-based screen cut-out | Paint on an oversized pseudo-element | `ARCHITECTURE.md:257-269` | No clipping, no containing block, sticky chrome intact |
| Single overlay source in the contrast model | Every painted overlay source, max alpha, both directions | v2.1 (`EFFECT-05`) + this phase | The proof can only get more conservative |

**Deprecated/outdated:**
- `mask-image` on the scanline overlay: deferred, not needed (`STACK.md:142`).
- Animating curvature: rejected (`STACK.md:194`).

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Multi-key cap `{ radiusPx: 32, shadeAlpha: 0.1, highlightAlpha: 0.04 }` is a workable starting cap | Summary, Code Examples | Too subtle visually or still too strong; it is one object to tune at acceptance |
| A2 | Shade darkening factor 0.5 toward black | Code Examples | Light themes less visible; contrast damage scales with it |
| A3 | Candidate per-theme values `{ cyberpunk .5, yumeroom .4, telemetry .5, plc_hmi .3, stratcom .35, rackmount .4, irix .3, imperial .05, first_order 0 }` preserve the recorded residual | Summary | If different values are chosen, the residual set/ratios change and need sign-off |
| A4 | Curvature demo caption gets a baked per-theme display map | Architecture Patterns / Code Examples | Alternative: serialize a helper or read computed CSS vars; D-03's "updates from KD_EFFECTS" is only literally true for the strength |
| A5 | Demo panel consumes the real vars 1:1 (no scale factor) | Code Examples | If invisible in the demo, a documented demo-only scale is the discretion fallback |
| A6 | `html::after` (last child of html) paints above `body::before/after` at equal z-index | Architecture Patterns | If tree order differs in a browser, curvature could sit under grain/vignette; UAT checks |

## Open Questions (RESOLVED)

> All four are resolved by the Phase 37 plans; resolutions inline.

1. **Final cap and authoring values** - RESOLVED: cap `{radiusPx:32, shadeAlpha:0.1, highlightAlpha:0.04}`; conservative authoring (`imperial_ui` 0.05, `first_order_ui` 0) explicitly confirmed by the user so the recorded residual stays byte-identical. See 37-01/37-03.
   - What we know: at `{0.1, 0.04}` with A3, G1-G8 pass and the contrast residual stays exactly `first_order_ui/label-on-accent 4.43`. With D-04-range values on `first_order_ui`/`imperial_ui`, the residual grows to two pairs (measured `4.14` and `4.37` at `{0.1, 0.04}`).
   - What's unclear: whether the user prefers a visually stronger rim with a re-recorded residual (sign-off) or an unchanged residual with `imperial_ui`/`first_order_ui` near 0.
   - Recommendation: plan the cap as a tunable constant, land the conservative value, and include an explicit residual decision step; if D-04-range values are mandated for all CRT themes, budget for the sign-off.

2. **Cap shape vs `CAP_VAR`/`capLabel`** - RESOLVED: generic key-driven `capLabel` formatting preserving today's exact strings plus dedicated `CURVATURE_CAP_VARS` entries pinning each magnitude exactly once (37-01/37-03).
   - What we know: `capLabel` and G7's `CAP_VAR` were written for one-key caps.
   - What's unclear: whether to restructure `CAP_VAR` entries or add dedicated assertions.
   - Recommendation: generic key-driven formatting in `capLabel` (preserving today's exact strings) and a small structured `CAP_VAR` extension; pin each curvature magnitude exactly once.

3. **Caption updater mechanism** - RESOLVED: bake `KD_CURVATURE` from `curvaturePaint` and add one `updateCurvature(next)` call in `apply`; the deviation from the literal D-03 wording is recorded in 37-02.
   - What we know: `KD_EFFECTS` carries formatted strengths only.
   - What's unclear: whether D-03's "updates from KD_EFFECTS" permits a second baked map.
   - Recommendation: bake `KD_CURVATURE` from `curvaturePaint` and add one `updateCurvature(next)` call in `apply`; document the deviation from the literal D-03 wording, or ask during planning.

4. **Ancestor ban scope** - RESOLVED: extend `CONTAINING_BLOCK_MAKER` with `mask`/`clip-path` and scope the `overflow` check to fixed-UI ancestors (37-03).
   - What we know: `mask`/`clip-path` are not banned today; `overflow` is not checked.
   - Recommendation: extend the ban regexes in the same plan as the purity test; scope `overflow` to fixed-UI ancestors to avoid false positives.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | All scripts and tests | ✓ | v24.19.0 (floor 18) | - |
| git | Commits, `git mv` (not needed here) | ✓ | 2.55.0.windows.5 | - |
| Browser (Chrome/Edge) | UAT of the curvature look, 320/1280px, light/dark | ✓ (user's browser; not on PATH in this shell) | - | Manual UAT; Phase 38 acceptance owns the recorded UAT |
| Playwright | Automated screenshots (not required by this phase) | ✗ | - | `npx` ad hoc only, never a dependency |

**Missing dependencies with no fallback:** none.
**Missing dependencies with fallback:** browser automation (manual UAT instead).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | - |
| V3 Session Management | no | - |
| V4 Access Control | no | - |
| V5 Input Validation | yes | Closed effect schema + `checkStrength` (`themes.mjs:511-525`): finite number, [0,1], canonical 2dp, no `-0`, no strings/objects; rejected by name, never clamped |
| V6 Cryptography | no | - (no hashing or secrets introduced) |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| CSS injection via `themes.json` values | Tampering | Numeric-only strength; CSS text composed only from engine-owned constants and `round2` (never authored strings) - the v2.1 discipline (`PITFALLS.md:423`) |
| External fetch / tracking via asset | Information Disclosure | Gradients only; no `url()`, `@import`, `@font-face`, data URI (pinned `themes.test.mjs:1384`) |
| Pointer capture / clickjacking by overlay | Spoofing / Elevation | `pointer-events: none` on the overlay; no `cursor` tricks; no content clipping |
| Full-screen paint resource exhaustion | Denial of Service | Static layer only, no animation, no filter, no blend mode; bounded by one pseudo-element |

## Sources

### Primary (HIGH confidence)
- Repository source, read directly this session:
  - `scripts/lib/themes.mjs` (EFFECT_SPEC 389-407; EFFECT_PATHS 416-420; EFFECT_DEFAULTS 423-432; EFFECT_CAPS 452-459; rebake 638-645/674-677; renderEffectDeclarations 652-693; OVERLAY_DECLARATIONS 696-703; EFFECTS_CSS 712-772; effectOverlaySources 874-886; worstCaseContrast 906-925; checkCompositedContrast 932-951; reader reset 1252-1253; renderPageEffectCss 1265-1295)
  - `scripts/lib/theme-preview.mjs` (SECTION_ORDER 42-63; notes 88-110; EFFECT_DEMO_CSS 322-356; REDUCE_EFFECTS_CSS 366-370; capLabel 464-472; strip 484-522; demo samples 699-716; readout 719-728; updateEffects 980-996; apply 1155-1165; route data 1211-1244; render 1252-1316)
  - Test suites: `themes.test.mjs` (856-875, 963-1029, 1048-1055, 1205-1236, 1250-1299, 1378-1423, 1566-1602), `effects.data.test.mjs` (G1-G8, CAP_VAR 161-168), `effects.safety.test.mjs` (63-91, 101-143, 315-320), `theme-preview.test.mjs` (284-357, 391-434, 436-489, 825-929, 1404-1423, 1516-1522), `page-effects.test.mjs` (137-162, 261-318)
  - `themes.json` (21 theme entries with effects), `mockups.json`, `.planning/config.json` (`nyquist_validation: false`)
- Measured this session with the shipped engine (`contrastRatio`, `round2`, `compositeOver`): baseline worst margins per theme; curvature sensitivity for caps `{0.3,0.12}`, `{0.25,0.10}`, `{0.2,0.08}`, `{0.15,0.06}`, `{0.12,0.05}`, `{0.1,0.04}`, `{0.08,0.03}`, `{0.06,0.02}`; G1-G8 simulation for candidate authoring sets.
- MDN `box-shadow` (inset clipped to padding box, above background below content; offsets; shadows adopt border-radius): https://developer.mozilla.org/en-US/docs/Web/CSS/box-shadow

### Secondary (MEDIUM confidence)
- Project milestone research (v2.2): `.planning/research/SUMMARY.md`, `STACK.md` (curvature technique table 131-183), `ARCHITECTURE.md` (curvature integration 257-337), `PITFALLS.md` (C5-C7, M5-M6).

### Tertiary (LOW confidence)
- Aesthetic judgement of the final look, noticeability and cap "feel" - not user-tested; requires browser UAT in Phase 38.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - no new dependency; platform CSS already in use and cited.
- Architecture: HIGH - every integration point read from source with file:line; the one-derivation pattern is documented in the milestone research.
- Pitfalls: HIGH for test-pin mechanics; MEDIUM for cap numbers and the visual recipe (simulated with the real engine, not browser-verified).

**Research date:** 2026-12-09
**Valid until:** 2027-01-08 (30 days; stable internal codebase)
