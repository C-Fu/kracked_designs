# Phase 35: Safety Proofs & Acceptance - Research

**Researched:** 2026-12-09
**Domain:** Composited-contrast proofs, flash-safety static analysis, a WCAG 2.2.2 pause control, determinism proofs and milestone acceptance in a zero-dependency static catalogue
**Confidence:** HIGH for the engine math, the pins and the byte constraints (every file read this session, probes measured); HIGH for the browser UAT surface (the same harness as Phase 34); MEDIUM for the exact worst-case contrast model, where the locked decision's formula and the absolute cap bound pull apart (measured below)

## Summary

Phase 35 is the safety conscience of milestone v2.1 and the milestone's acceptance gate. The effect vocabulary, the declaration renderer, the base layer, the complete page wiring and the 21 authored theme vectors already ship; this phase adds no effect family and changes no cap. It proves three things and records a fourth: (1) the decorative overlay stack cannot silently defeat the contrast gate, proven by compositing the overlays with the engine's own source-over and re-running `contrastRatio` over every `MATRIX` pair on all 21 themes; (2) the motion layer is flash-safe by static analysis of the emitted CSS (opacity-only keyframes, swing ≤ 0.05, cycle ≥ 2 s, thin text-free animated layers, no saturated red) with the deliberate absence of a `prefers-reduced-motion` guard pinned as the recorded deviation; (3) a visible `Reduce effects` checkbox on `theme-preview.html` pauses every animated effect layer and tones every decorative overlay to 0.35× (WCAG 2.2.2), proven at the string level and in a browser; and (4) determinism proofs plus a `sourceCommit`-only baseline re-record are reviewed, the full gate is green, and the 13-row UAT matrix is observed over plain HTTP.

Two measured facts dominate the design, both discovered this session:

1. **The byte baseline is the hidden constraint.** `EFFECTS_CSS` is embedded in every generated page's effect slice, so any edit to it moves all 24 hashed HTML artifacts and makes the baseline diff more than `sourceCommit`-only - which the milestone's acceptance rule (PROJECT.md; RETROSPECTIVE: "`sourceCommit`-only, no artifact hash changed") forbids. `theme-preview.html` is the one artifact excluded from the hashed set (`newArtifacts`), so **every byte this phase adds must land in preview-only CSS/JS/markup**: `EFFECT_DEMO_CSS` (or a sibling preview constant), `KIT_CSS`, the route script and `theme-preview.mjs` markup. `EFFECTS_CSS`, `renderEffectDeclarations` and every other renderer stay byte-stable.

2. **The absolute cap worst case does not hold AA; the shipped stack does.** Measured over the real 21 themes and all 8 `MATRIX` pairs with the shipped source-over and `contrastRatio`: forcing every overlay to its `EFFECT_CAPS` maximum (strength 1) drops the worst pair to **2.03:1 against a 3:1 threshold** (17/21 themes fail some pair); even a single overlay at cap fails 12/21 themes, mostly `border-on-background` and `label-on-accent`. At the **actually shipped** cap-mapped alphas (strength × cap, exactly what `renderEffectDeclarations` paints), the full non-empty subset worst case is **3.04:1 on `financial_audit_ui`/`focus-on-background` against its 3:1 threshold - AA holds on every theme and every pair**. D-01's literal formula (composite the overlay over the pair's *background*, then `contrastRatio(text, compositedBackground)`) is therefore implemented over the shipped cap-mapped alphas, with caps still read from `EFFECT_CAPS`. The cap-max measurement is recorded as an explicit limit, not hidden: the per-theme data is the guarantee's subject, and the test over the real file is the alarm that fires the moment authored data would defeat AA.

**Primary recommendation:** three plans in three waves - (01) the safety proofs in `themes.mjs` + a new `scripts/lib/effects.safety.test.mjs` (composited contrast, flash caps, reduced-motion pin, determinism); (02) the `Reduce effects` control on the preview only, with its successor pins and the one permitted artifact regeneration; (03) acceptance - the reviewed `sourceCommit`-only baseline re-record, the full gate, the 13-row browser UAT and the SUMMARY evidence. Nothing installs; nothing else moves.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Composited contrast validator (D-01) | Theme engine (`scripts/lib/themes.mjs`, pure export) | Test-time Node (`effects.safety.test.mjs`) | The proof must re-run the engine's own `contrastRatio`/`round2` and read `EFFECT_CAPS`; a test-local copy could drift. |
| Flash-caps analysis + reduced-motion pin (D-03) | Test-time Node over emitted CSS constants | Shipped `EFFECTS_CSS`/`EFFECT_DEMO_CSS` as the subject | Static analysis of the real strings; no runtime code is added. |
| Pause control (D-02) | Browser/client (preview route script) | Static render (`theme-preview.mjs` markup + `KIT_CSS`/preview CSS) | One checkbox, one attribute, page memory only; the page is fully rendered without it. |
| Determinism proofs | Test-time Node (`byte-baseline.test.mjs` + the safety suite) | The 26-artifact map | Existing proofs are extended where the effect layer has its own derivation. |
| Baseline re-record | Test-time Node (`KD_RECORD_BASELINE=1`) | Git working tree | The documented recorder is the only sanctioned path; the reviewed diff is the acceptance evidence. |
| Browser UAT (D-04) | Browser (Playwright MCP) | Plain `node:http` static server | The in-app `oc-preview:` shim strips the hash; plain HTTP is required evidence. |

## User Constraints (from CONTEXT.md)

### Locked Decisions (verbatim summary, 35-CONTEXT.md)

- **D-01:** For each theme and each MATRIX text pair: composite the worst-case overlay colour over the pair's background using its capped alpha (source-over, engine-owned helper), then `contrastRatio(text, compositedBackground)` must still meet the pair's role threshold. Caps and math come from the same exported `EFFECT_CAPS`/`contrastRatio` as the gate, so the proof cannot disagree with it.
- **D-02:** One labelled checkbox `Reduce effects` ships on `theme-preview.html`'s sticky bar. Checked sets `data-reduce-effects` on `<html>`: animation-play-state paused + overlay opacity scaled down by a fixed factor. No persistence. Other pages show effects without the control.
- **D-03:** Static test over the emitted effect CSS: parse `@keyframes`, assert only opacity animates, max opacity delta ≤ 0.05, minimum cycle duration ≥ 2 s (≤ .5 Hz), animated layers are thin overlay pseudo-elements (no text), and no saturated red. Plus a grep test pinning the deliberate **absence** of `prefers-reduced-motion` as the recorded deviation.
- **D-04:** Browser UAT over plain HTTP per the phase list (preview sections, a variants page, root, components, drawer, viewer/fullscreen, sticky chrome, 320 px mobile), console-clean, with JS-off checks where a requirement depends on it. Evidence table in SUMMARY.

### Discretion (verbatim summary)

- The exact source-over helper formula and worst-case overlay colour choice per family within D-01.
- Pause control markup placement within the sticky bar and the tone-down factor within D-02.
- Keyframe parsing mechanics and the exact static assertions beyond D-03's minimums.
- UAT row count and harness details per STATE tooling notes.

### UI-SPEC contract (35-UI-SPEC.md, approved 2026-12-09)

The spec adds geometry, copy, state coverage and the UAT rows without re-litigating D-01..D-04. Load-bearing locks:

- Control: `label.effects-control[for=reduce-effects]` owning `hidden`, a native `input#reduce-effects[type=checkbox]` (16×16, unchecked by default, no `name`/`value`/form), label text exactly `Reduce effects`, placed after `.theme-control` and before `<noscript>` inside `.theme-bar-inner`.
- Behaviour: presence attribute only - checked calls `setAttribute("data-reduce-effects", "")`, unchecked `removeAttribute`. Exactly one `change` listener. Wiring precedes reveal. The reduce control's check is independent of the select's. No storage, no URL/history, no persistence; theme switches preserve it.
- Reduced state: every effects-layer animation paused via `animation-play-state: paused` (overlays and the motion demo sample); every overlay's composite alpha ≤ 0.35× its unreduced value (`REDUCE_EFFECTS_FACTOR = 0.35`, one declaration site); no ancestor opacity/filter; no transitions; static treatments stay.
- Proof surfaces: composited contrast, flash analysis and the determinism/baseline record are recorded in test output + SUMMARY; **no new page, route, section, badge or readout** is added.
- 13-row UAT matrix (preview sections, pause, tone-down, theme-independent, no persistence, keyboard/focus, sticky chrome & 320px, variants, root, components, reader drawer, viewer/fullscreen, JS off).

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| EFFECT-05 | Effects can never silently defeat the contrast gate; a visible pause control disables animation and tones overlays down (WCAG 2.2.2); flash-safety caps hold; ignoring `prefers-reduced-motion` stays an explicitly recorded accepted deviation. | D-01 proof (§Safety Proof Designs), D-03 static analysis, D-02 control, and the recorded deviation pin - one requirement, three proofs and one control, all in this phase. |

## Standard Stack

### Core

| Technology | Version | Purpose | Why Standard |
|------------|---------|---------|--------------|
| Stock Node.js ESM | v26.13.1 measured (`node --version`); project floor 18 | All proofs, tests and the recorder | Zero-dependency constraint; every script already runs on built-ins only. |
| `node:test` + `node:assert/strict` | built-in | The safety suite and successor pins | The repo's only test framework; baseline **578 tests (576 pass, 2 expected skips)** measured at HEAD `d9780c1`. |
| Shipped theme engine (`scripts/lib/themes.mjs`) | HEAD `d9780c1` | `MATRIX`-driven contrast math, caps, declarations, base layer | Never re-declare caps or re-implement WCAG math - import them. |
| Shipped preview kit (`scripts/lib/theme-preview.mjs`) | HEAD `d9780c1` | Sticky bar, route script, demo CSS, section renderers | The only artifact that may change. |
| Playwright MCP | session-provided (this runtime) | D-04 browser UAT over HTTP | The runtime's browser tooling; captures are scratch and gitignored. |
| `git` | 2.55.0.windows.5 | Reviewed baseline diff, recorder `sourceCommit` | The only review channel for the byte event. |

### Supporting

| Technology | Purpose | When to Use |
|------------|---------|-------------|
| `node:http` scratch server | Serve the repo root for UAT | D-04 requires plain HTTP; the `oc-preview:` shim strips the hash and is not valid evidence. |
| `node:fs/promises`, `node:path`, `node:url`, `node:crypto` | Read artifacts, hash bytes, temp harnesses | Every script; hashing must read bytes directly (never `git hash-object`, whose clean filter normalises EOL). |

**Installation:** nothing. No `package.json` is added; no dependency changes.

## Measured Facts (read this session, HEAD `d9780c1`, clean tree)

### The safety-relevant engine surface

From `scripts/lib/themes.mjs`:

- `EFFECT_CAPS` (452-459): `crt.scanlines {alpha:0.15}`, `crt.glow {blurPx:10}`, `crt.bloom {alpha:0.1}`, `grain.noise {alpha:0.08}`, `grain.vignette {alpha:0.25}`, `motion.intensity {opacitySwing:0.05, maxHz:0.5}`.
- `EFFECTS_CSS` (709-769) paints exactly three fixed overlays: `html::before` scanlines (`background` at `crt.scanlines × .15`), `body::before` bloom (`accent` at `crt.bloom × .1`) carrying the only base-layer animation (`animation-name: var(--kdfx-motion-name)`, duration `var(--kdfx-motion-duration)`, `ease-in-out`, infinite), and `body::after` grain (`text` at `grain.noise × .08`) plus vignette (`background` at `grain.vignette × .25`). All three: `position:fixed; inset:0; z-index:1; pointer-events:none; user-select:none`.
- The three shared keyframes (`kdfx-flicker`, `kdfx-roll`, `kdfx-pulse`, 731-748) animate **opacity only**, with values `1` and `calc(1 - var(--kdfx-motion-swing))`.
- `--kdfx-motion-duration` (683-687) = `0s` at intensity 0, else `max(1/maxHz, 1/(intensity × maxHz))` = **never below 2 s** at the 0.5 Hz cap.
- `renderEffectDeclarations` (649-690) is the single paint formula source; every overlay alpha is `strength × cap`.
- The existing pause hook (766-768): `${REDUCE_EFFECTS_SELECTOR} body::before { animation: none; }` where `REDUCE_EFFECTS_SELECTOR = ':root[data-reduce-effects="true"]'` (468). It is part of `EFFECTS_CSS`, hence byte-frozen this phase.
- `MATRIX` (306-315): 8 pairs with roles and `minRatio` (4.5 body-text, 3 ui-component/focus). `contrastRatio` (858), `round2` (371), `checkContrast` (869-948) - the gate's exact math and comparison discipline (`round2(ratio) < minRatio` fails).

### The byte baseline

- `scripts/lib/fixtures/artifact-baseline.json`: `sourceCommit 42da216`, 24 hashed `artifacts` (2 JSON envelopes + `components.html` + 21 `variants.html`), the single `indexHtml` exception hunk (the hero link, `baselineSha256` over index.html minus that hunk), and `newArtifacts: ["theme-preview.html"]`.
- `byte-baseline.test.mjs:62-99` is the recorder (`KD_RECORD_BASELINE=1` only); `101-127` pins 26 artifacts / 24 HTML / theme-preview as the only new artifact and byte identity; `129-166` is the determinism proof (double render, reversed `themes.json` key order and token maps, reversed manifest array and entry keys, LF-only); `168-176` reconstructs the index exception.
- Therefore: **`index.html`, `components.html`, the 21 variants pages, `catalogue.json` and `components.json` must stay byte-identical; `theme-preview.html` may change.** The milestone's accepted re-record is `sourceCommit`-only (PROJECT.md:136; RETROSPECTIVE.md:253; 30-01/32-02 precedent).
- Measured gate at HEAD: `node scripts/catalog.mjs validate --strict` → 0 errors, 0 warnings, 22 entries / 25 pages / 22 folders, themes 21 checked. `node scripts/catalog.mjs generate --check` → 26/26 up to date. `node --test "scripts/lib/*.test.mjs"` → **578 tests, 576 pass, 0 fail, 2 skipped**.

### The preview page

- Bar markup at `theme-preview.mjs:1257-1269`: `.theme-bar > .theme-bar-inner > .theme-control[hidden] (label + select)` then `<noscript>`.
- `KIT_CSS` bar rules at 278-307: `html{scroll-padding-top:64px}` and a single `@media (max-width:640px)` block; `.theme-control:not([hidden]){display:flex}` is the only display owner.
- Route body at 847-1169: the select wiring computes `wired`, then `if (!wired) { return; } control.hidden = false;` (862-865), then collects rows, the editor and the effects updater. Exactly one `change` listener (select, 1152), one `popstate` listener (1161), one `pushState`/`replaceState` site each through `safeHistory`.
- `EFFECT_DEMO_CSS` (315-349) holds the preview-only effect specimen CSS and the `.kit-fx-motion-band` animation (341: reuses the shared keyframes). It is composed last: `${renderThemeCss}\n${EFFECTS_CSS}\n${KIT_CSS}\n${EFFECT_DEMO_CSS}` (1225).
- `theme-preview.test.mjs` is the 65 KB pin battery over the fixture render: 50 tests covering document determinism, script text, bar CSS, token/effect rows, sections, CSS purity and the editor/route invariants.

### The current tests that this phase will succeed (measured, not guessed)

| # | File:lines | Today's assertion | Why it changes | Successor |
|---|-----------|-------------------|----------------|-----------|
| 1 | `theme-preview.test.mjs:786-796` (`state table`) | `listenerSource(script, 'change')` returns the *first* change listener and expects the select's `pushState` | The reduce listener necessarily registers before the select's early return, so it becomes first | Extract the select's listener by its `select.addEventListener("change"` anchor (a named-owner helper); the reduce listener gets its own test |
| 2 | `theme-preview.test.mjs:1111` and `:1359` | `countOf(script, 'addEventListener("change"') === 1` | Two change listeners now exist (select + reduce) | Pin each owner exactly once: `select.addEventListener("change"` 1 and `reduceInput.addEventListener("change"` 1; total 2 |
| 3 | `theme-preview.test.mjs:750-763` (bar CSS) | Pins the desktop 64px scroll padding | The two-row mobile bar measures ~121px | Keep 64px and add `html{scroll-padding-top:128px}` inside the existing 640px media block |
| 4 | `theme-preview.test.mjs:207-230` (bar structure) | Pins `.theme-control[hidden]` and the noscript copy | The new control joins the bar | Additive assertions: reduce label after `.theme-control` and before `<noscript>`, hidden, exact copy |
| 5 | `theme-preview.test.mjs:428-468` (`EFFECT_DEMO_CSS` purity) | Scans the demo constant only | The reduce rules are a separate preview constant | Leave the demo pins intact; give the reduce constant its own purity test |
| 6 | `themes.test.mjs:1040-1045` (pause contract) | `REDUCE_EFFECTS_SELECTOR === ':root[data-reduce-effects="true"]'` | The UI-SPEC's presence semantics use `""`, so this pinned selector never matches the control | **Leave intact** (it is the base hook's frozen contract); the preview rules use `:root[data-reduce-effects]` and pin the presence form separately |
| 7 | `themes.test.mjs:1417-1422`, `1565-1600` | `EFFECTS_CSS` pause hook and slice purity | `EFFECTS_CSS` is byte-frozen | Untouched |

## Safety Proof Designs

### D-01 - composited worst-case-overlay contrast

Engine-owned, in `themes.mjs` (new exports; no existing function changes):

- `effectOverlaySources(tokens)` - the four painted overlay sources in paint order (`html::before` scanlines, `body::before` bloom, `body::after` grain, `body::after` vignette), each `{name, r, g, b, a}` with `a = resolvedStrength × EFFECT_CAPS[path].<alpha>` - the same formula `renderEffectDeclarations` emits, read through `resolveEffects` so inactive families contribute alpha 0.
- `compositeOver(overlay, backgroundHex)` - sRGB source-over onto an opaque 6-digit hex: `out = round(fg × a + bg × (1 − a))` per channel, re-serialised as lowercase 6-digit hex (matches browser 8-bit compositing; the result re-enters `contrastRatio`, which requires 6-digit hex).
- `worstCaseContrast(tokens, pair)` - min over all non-empty subsets of the four overlay sources (composited in paint order) of `round2(contrastRatio(tokens[pair.fg], compositedBackground))`, returning the ratio and the subset. Subset enumeration is the honest worst case: a partial stack can be worse than the full stack.
- `checkCompositedContrast(themeKey, tokens, options)` - findings in `MATRIX` order, `[]` = AA holds, mirroring `checkContrast`'s shape and `round2` comparison. D-01's formula is implemented literally: the overlay tints the **background only**; the text colour is the authored token.

Recorded limits (explicit, in the plan and SUMMARY): the glow (`text-shadow`) and box treatments are not background overlays and are outside D-01's formula; the absolute cap-max stack does not hold AA (measured 2.03:1 vs 3:1), so the proof's guarantee is over the shipped cap-mapped data and its test is the alarm on any future data change.

### D-03 - flash-caps static analysis

Over `EFFECTS_CSS`, `EFFECT_DEMO_CSS` and the reduce CSS plus every theme's emitted declarations:

- Parse `@keyframes` blocks; every declaration is `opacity`; every value is `1` or `calc(1 - var(--kdfx-motion-swing))`; `EFFECT_CAPS['motion.intensity'].opacitySwing ≤ 0.05`.
- For all 21 themes: emitted `--kdfx-motion-swing ≤ 0.05` and `--kdfx-motion-duration` is `0s` or ≥ 2 s, with `1/duration ≤ 0.5 Hz`.
- Animated selectors are exactly the thin text-free layers: `body::before` (fixed overlay pseudo-element, `pointer-events:none`, no text) and `.kit-fx-motion-band` (16px band, `aria-hidden="true"`, no text). No animation on `html`/`body`/any ancestor.
- No saturated red: no colour literal at all in the effect CSS (only `var()`/`color-mix()`/`transparent`); every emitted effect alpha ≤ its cap (≤ 0.25); the keyframes animate opacity only, so no colour can flash.
- Reduced-motion pin: `prefers-reduced-motion` occurs **zero** times in `EFFECTS_CSS`, `EFFECT_DEMO_CSS`, the reduce CSS, every page's effect slice and `theme-preview.html`; the reader's existing transition guard in `reader.mjs` (READER_CSS) is outside the effects layer and stays.

### D-02 - the pause control

Preview-only, reconciled with the frozen base hook:

- `REDUCE_EFFECTS_FACTOR = 0.35` exported from `themes.mjs` (the one engine constant).
- Preview markup: `<label class="effects-control" for="reduce-effects" hidden><input type="checkbox" id="reduce-effects">Reduce effects</label>` after `.theme-control`, before `<noscript>`.
- `KIT_CSS` additions exactly as the UI-SPEC geometry block (48px min height, 16×16 box, accent focus ring at 2px/2px, no display on the hidden control) plus `html{scroll-padding-top:128px}` in the existing 640px media block.
- A new preview-only `REDUCE_EFFECTS_CSS` constant composed after `EFFECT_DEMO_CSS`:
  - one grouped dim rule on `:root[data-reduce-effects]::before`, `... body::before`, `... body::after` with `opacity: <factor> !important` - one 0.35 declaration site;
  - one grouped pause rule on `... body::before` and `... .kit-fx-motion-band` with `animation-play-state: paused`.
- **Why `!important`:** CSS animations sit above normal author declarations in the cascade, so a paused animation's keyframed `opacity` would keep overriding a plain `opacity: 0.35`. Important author declarations are the documented way to win over animations; the alternative (`animation: none`) would disagree with the locked "paused" observable and with UAT row 2's computed `animation-play-state`. The base hook's `animation: none` stays where it is (byte-frozen) and never matches the `""` attribute value.
- Route wiring before the select's early return, so the two controls are independent: structural read-only check (`effectsControl`, `reduceInput`, `type === "checkbox"`, unchecked, no attribute on `<html>`), then one `change` listener whose only writes are the one `setAttribute(..., "")` / one `removeAttribute(...)` call site, then `effectsControl.hidden = false`. No location/history/storage, no `apply()` interaction.

### D-04 - UAT and acceptance

The UI-SPEC's 13 rows over plain HTTP with Playwright; row 13 with a JavaScript-disabled context. Evidence table in the SUMMARY with the observed value per row. The baseline re-record is accepted only with zero changed 64-hex hash lines and no `indexHtml` change (sourceCommit plus at most the provenance note).

## Common Pitfalls (mapped from .planning/research/PITFALLS.md)

| Pitfall | This phase's exposure | Mitigation in the plans |
|---------|----------------------|-------------------------|
| C1 - overlays defeat certified contrast | The whole point of D-01 | The composited validator re-runs the engine math; the measured cap-max limit is recorded. |
| C5 - flicker/seizure; 2.2.2 pause | D-03 + D-02 | Swing ≤ .05 at ≤ .5 Hz pinned; the pause control ships and is UAT-observed; the reduced-motion deviation is pinned, not fixed. |
| C10 - glow illegibility | Glow is outside D-01's overlay formula | Already capped (10px blur, 0.35 paint factor); UAT row 1/3 observes readability. |
| M4 - forced-colors/print | The overlay layer already hides under both media | Untouched; UAT does not need to re-open it. |
| C7 - baseline churn | EFFECTS_CSS is on every page | Preview-only CSS/JS; `generate --check` + the byte-baseline test prove the 24 hashed artifacts unchanged. |
| m3 - animation behind modal | The drawer/viewer row | UAT row 11/12 observes; the pause control does not alter drawer behaviour. |

## Assumptions Log

- **A1 (runtime):** no subagent-spawning tool exists in this runtime, so the researcher, planner and checker roles run inline in one context (Phase 27/30/31/32/33/34 precedent). The role outputs are still separate files/markers.
- **A2 (measured):** baseline at HEAD `d9780c1`: 578 tests (576 pass, 2 expected skips), `validate --strict` 0/0 with themes 21 checked, `generate --check` 26/26, clean tree.
- **A3 (design):** "`sourceCommit`-only baseline diff" means zero changed artifact hashes (PROJECT.md:136, RETROSPECTIVE.md:253, Phase 30/32 precedent), which forces all new bytes into preview-only surfaces.
- **A4 (edge-probe, unresolved rows):** the spec-less probe over EFFECT-05 returned 3 unresolved categories; resolved here as explicit assumptions - **adjacency:** pairs exactly at their threshold pass (the gate compares `round2(ratio) < minRatio`), so the boundary is included; **empty:** a neutral theme contributes zero-alpha overlays and the empty subset is the identity (already gated); **ordering:** the overlay paint order is fixed (`html::before`, `body::before`, `body::after` grain then vignette) and subset enumeration is order-sensitive against that fixed order.
- **A5 (process):** Nyquist validation is disabled in config (no VALIDATION.md); pattern mapping is folded into this document's measured facts (no PATTERNS.md); the spec-less probe's prohibition pass is authored into the plans' `must_haves.prohibitions` descriptor-less.

## Open Questions

None blocking. The one design tension (cap-max vs shipped-alpha contrast) is resolved above by keeping the criterion satisfiable and recording the limit; the checker can weigh it against D-01's wording.

## Sources

- Repository inspection 2026-12-09, HEAD `d9780c1`: `scripts/lib/themes.mjs`, `theme-preview.mjs`, their test batteries, `byte-baseline.test.mjs`, `fixtures/artifact-baseline.json`, `catalog.mjs`, `mockups.json`, `themes.json`, `.planning/PROJECT.md`, `.planning/STATE.md`, `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`, 35-CONTEXT/UI-SPEC.
- W3C WAI: WCAG 2.2.2 (Pause, Stop, Hide), 2.3.1 (Three Flashes or Below Threshold), relative luminance/contrast formula.
- MDN: CSS cascade and animation origin; `animation-play-state`; `!important` precedence over animations.
- Measured probes this session (scratch, never committed): 21-theme × 8-pair × 16-subset composites under four alpha models (caps/shipped, bg-only/both-tinted).
