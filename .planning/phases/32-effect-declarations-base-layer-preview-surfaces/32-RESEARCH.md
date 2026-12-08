# Phase 32: Effect Declarations, Base Layer & Preview Surfaces - Research

**Researched:** 2026-12-09
**Domain:** Effect CSS generation from the frozen `EFFECT_*` vocabulary plus the `theme-preview.html` demonstration surfaces (zero dependencies, stock Node)
**Confidence:** HIGH (every claim below is read or measured from this repo at HEAD `7614eda`; no external library is added)

## Summary

Phase 31 shipped the effect vocabulary as deeply frozen data (`EFFECT_SPEC`, `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_FLAG_VARS`, `EFFECT_DEFAULTS`, `EFFECT_CAPS`) plus `validateEffects` / `resolveEffects` / `isNeutralEffects` and the reserved pause contract. It rendered nothing: `themes.json` still carries zero `effects` keys (measured: 21 themes, 0 with effects), so every artifact is byte-identical and the effect namespace is dormant. Phase 32 is the first consumer: it adds the declaration renderer to `themes.mjs`, the one static `EFFECTS_CSS` base layer, and the four demonstration sections plus the `data-effect` parameter strip on `theme-preview.html` - the only artifact allowed to move.

The load-bearing structure is already decided by the locked context and the approved UI-SPEC: declarations are `--kdfx-*` custom properties emitted inside the existing `:root` / `:root[data-theme="<key>"]` blocks; one static rule layer consumes only those variables; the preview's four sections and nine-row strip are all derived from `EFFECT_PATHS` so the schema cannot drift between validation, CSS and markup. What is left to settle is mechanical: the exact derived-variable inventory, how the completeness gate lives in `renderThemeCss`, how enum options multiply a shadow without introducing a colour literal, and which existing pins must be superseded in the same change.

The risk surface is not "can CSS do this" but "does the addition stay honest": `KIT_CSS`'s purity pins (no gradient, shadow, filter, transition, animation, custom-property declaration, non-`--kd-` var), the 10-token strip pin, the 8-contrast-row pin, the one-`popstate`/one-`history` router pins, the `:root[data-theme="` count pin, and the byte baseline all constrain where new code may live. The researched plan keeps every effect rule in two new constants (`EFFECTS_CSS` in the engine, `EFFECT_DEMO_CSS` in the preview module), leaves `KIT_CSS` literally untouched, and makes the reviewed re-record of `theme-preview.html` the phase's only byte event.

**Primary recommendation:** two plans, two waves - Plan 01 the engine (declarations, `EFFECTS_CSS`, completeness gate, purity/determinism proofs); Plan 02 the preview surfaces (strip, four sections, `EFFECT_DEMO_CSS`, readout updater) ending with the reviewed artifact re-record and the full gate.

## User Constraints (from 32-CONTEXT.md)

### Locked decisions (D-01..D-04)

- **D-01:** Four demo sections before the token strip: **Box** (three boxes styled hard/soft/bevel plus a corner sample), **CRT** (a phosphor panel with scanlines/glow/bloom over sample text), **Grain** (a card with noise + vignette), **Motion** (one animated sample using the theme's kind). Each is labelled with the active theme's resolved values, all driven by `--kdfx-*`, no new colours.
- **D-02:** A separate **Effects strip** after the token strip: one row per `EFFECT_PATHS` entry (family.field) showing the resolved authoring value, the applied cap, and the emitted `--kdfx-*` name. The token strip stays exactly 10 `data-token` rows (existing pin intact); effect rows are keyed `data-effect`.
- **D-03:** Overlay pseudo-elements only, fixed and `pointer-events:none` below content: `html::before` = scanlines (repeating-linear-gradient), `body::after` = vignette + grain gradients, `body::before` = bloom tint (radial). Text glow and box styling are static leaf rules on existing elements; motion is `@keyframes` animating **opacity only** on the overlay pseudo-elements. No `filter`/`backdrop-filter`/`transform`/`will-change` on roots or ancestors; no blend-mode-heavy treatment (keeps contrast provable).
- **D-04:** Linear-per-family mapping through the exported caps: scanline opacity = strength × 0.15; grain = s × 0.08; vignette = s × 0.25; glow blur = s × 10px (text-shadow blur/spread pair); motion duration = 1 / (s × 0.5 Hz) clamped to a minimum; swing = s × 0.05. `EFFECT_CAPS` is one frozen object consumed by CSS interpolation, tests, and the later legibility validator (single source).

### OpenCode's discretion (recorded in CONTEXT.md)

- Exact markup/classes and copy of the four demo sections and the effects strip within the UI-SPEC.
- z-index values below content (architecture research suggested overlays at z-index 1; sticky chrome 10, viewer 50 must stay above).
- Glow text-shadow pair formula and box-style CSS details within the caps.
- Keyframe names/durations within D-03/D-04, and the minimum duration clamp value.
- Baseline re-record mechanics via the documented recorder.

### Deferred ideas (OUT OF SCOPE)

- Applying effects to the other 22 pages (Phase 33).
- Legibility-budget validator + pause control (Phase 35).

The UI contract is `.planning/phases/32-effect-declarations-base-layer-preview-surfaces/32-UI-SPEC.md` (approved 2026-12-09): 20 sections with the four Effects sections between `breadcrumb` and `tokens`; the strip inside the `tokens` section; three fixed overlays at `z-index:1`; three shared opacity-only keyframes on one overlay; `EFFECTS_CSS` vars-only; preview-only `EFFECT_DEMO_CSS`; `KIT_CSS` untouched.

## Phase Requirements

| ID | Description | Research support |
|----|-------------|------------------|
| EFFECT-02 | The engine maps authoring strengths through exported per-family safety caps and renders deterministic pure-CSS effect output: `--kdfx-*` custom properties inside complete per-theme blocks (neutral emits nothing; once any theme has effects every block is complete), plus one static `EFFECTS_CSS` rule layer using at most four fixed `pointer-events:none` pseudo-element overlays and leaf-only treatments. No image/SVG/canvas assets, no authored string ever interpolated into CSS. | The declaration inventory, cap-mapping table, completeness gate and `EFFECTS_CSS` rule inventory below; Plan 01 |
| EFFECT-04 | `theme-preview.html` demonstrates the effects: one section per family (box, CRT, grain, motion) plus effect parameter rows in the strip keyed `data-effect` (never `data-token`, so the 10-token and 8-contrast pins stay intact), all derived from the engine's `EFFECT_PATHS`, updating on theme switch. | The preview surface map, the `KD_EFFECTS` baked-map pattern and the existing-pin inventory below; Plan 02 |

## Standard Stack

Nothing to install. The whole phase is stock Node built-ins plus hand-written CSS strings:

| Piece | Version | Purpose |
|-------|---------|---------|
| Node.js | v26.13.1 on this host (floor >=18) | Runs the generator and the test suite |
| `node:test` + `node:assert/strict` | built-in | Unit tables, purity pins, determinism fixtures |
| `node:fs/promises`, `node:path` | built-in | Only inside the existing loaders; the new renderers are pure |
| `scripts/catalog.mjs` | repo CLI | `generate` / `generate --check` / `validate --strict` |

**No package legitimacy audit is required:** no npm package is added, and the milestone constraint is zero dependencies.

**Invocation on this host (measured):** the suite runs with `node --test "scripts/lib/*.test.mjs"` (the directory form exits 1 under this Node build). Baseline at HEAD `7614eda`: 532 tests, 530 pass, 0 fail, 2 host skips. Per-file: `themes.test.mjs` 51 pass; `theme-preview.test.mjs` 45 pass.

## The Effect CSS Contract (what the engine emits)

### Declaration inventory per complete block

When any theme has effects, every block (`:root` fallback included) carries the same complete set, in this fixed order. Names are engine-derived; no authored string reaches CSS.

| Group | Variables | Count | Source |
|-------|-----------|-------|--------|
| Base path vars | `EFFECT_VARS[path]` for all of `EFFECT_PATHS` (e.g. `--kdfx-crt-scanlines`, `--kdfx-motion-kind`) | 9 | `EFFECT_VARS` |
| Enum flags | `EFFECT_FLAG_VARS[path][value]` (box.style ×3, box.corner ×2, motion.kind ×3) | 8 | `EFFECT_FLAG_VARS` |
| Rebaked tokens | `--kdfx-background`, `--kdfx-border`, `--kdfx-text`, `--kdfx-accent`, `--kdfx-accent-alt`, `--kdfx-radius` | 6 | The UI-SPEC's named subset of the theme's ten tokens through `canonicalTokenValue` |
| Paint/motion | `--kdfx-scanline-color`, `--kdfx-glow-color`, `--kdfx-glow-blur`, `--kdfx-bloom-color`, `--kdfx-grain-color`, `--kdfx-vignette-color`, `--kdfx-motion-swing`, `--kdfx-motion-duration`, `--kdfx-motion-name` | 9 | Caps × strengths (below) |

The rebaked tokens are what lets the same base layer work on pages that never declare `--kd-*` (root, components, variants in Phase 33): `EFFECTS_CSS` references only `--kdfx-*`, never `--kd-*`.

### Cap mapping (D-04, single source `EFFECT_CAPS`)

| Path | Derived magnitude | Formula | At s = 1 |
|------|-------------------|---------|----------|
| `crt.scanlines` | scanline band alpha (background-derived colour) | `s × EFFECT_CAPS['crt.scanlines'].alpha` | 0.15 |
| `crt.glow` | `--kdfx-glow-blur` px; glow ink alpha | `s × cap.blurPx`; `s × 0.35` | 10px; 0.35 |
| `crt.bloom` | bloom layer alpha (accent-derived) | `s × cap.alpha` | 0.1 |
| `grain.noise` | grain layer alpha (text-derived) | `s × cap.alpha` | 0.08 |
| `grain.vignette` | vignette edge alpha (background-derived) | `s × cap.alpha` | 0.25 |
| `motion.intensity` | `--kdfx-motion-swing`; `--kdfx-motion-duration` | `s × cap.opacitySwing`; `max(2s, 1 / (s × cap.maxHz))` | 0.05; 2s |

The test at `s = 1` must equal the exported cap for every magnitude (the unit test required by the UI-SPEC). `round2` is the only formatter. At `s = 0`, motion emits name `none` and duration `0s` (never `Infinity`/`NaN` - the documented discretion reading of "not emitted as a number"), and every paint colour is zero-alpha.

### Completeness gate

`renderThemeCss` computes `anyEffects = entries.some((e) => !isNeutralEffects(e.key, e.tokens.effects))` once:

- `anyEffects === false` → today's output exactly (no `--kdfx-*` line anywhere; all 26 artifacts and every existing pin unchanged).
- `anyEffects === true` → every block (the `:root` fallback from the default theme, then each `:root[data-theme="<key>"]`) appends the complete declaration set after its ten `--kd-*` lines and before `color-scheme`. Neutral themes get their defaults, so nothing bleeds through the always-matching `:root` fallback when switching.

The ten `--kd-*` lines per block stay exactly ten: `--kdfx-` does not start with `--kd-` followed by a dash, so `themes.test.mjs:732` (`line.startsWith('  --kd-')`) stays literally true.

### `EFFECTS_CSS` rule inventory (engine constant)

One top-level rule each for `html::before`, `body::before`, `body::after`, all sharing `content:""; position:fixed; inset:0; z-index:1; pointer-events:none; user-select:none`:

| Selector | Paint | Motion |
|----------|-------|--------|
| `html::before` | `repeating-linear-gradient(to bottom, transparent 0 3px, var(--kdfx-scanline-color) 3px 4px)` | none |
| `body::before` | `radial-gradient(ellipse at 50% 30%, var(--kdfx-bloom-color), transparent 70%)` | `animation-name: var(--kdfx-motion-name); animation-duration: var(--kdfx-motion-duration); animation-timing-function: ease-in-out; animation-iteration-count: infinite` |
| `body::after` | grain dot layers at `var(--kdfx-grain-color)` + `radial-gradient(ellipse at center, transparent 55%, var(--kdfx-vignette-color) 100%)` | none |

Plus: exactly three shared `@keyframes` (`kdfx-flicker`, `kdfx-roll`, `kdfx-pulse`), every declaration `opacity` only, amplitude `calc(1 - var(--kdfx-motion-swing))`; the bounded `:where()` text-glow list and box-treatment list from the UI-SPEC; `@media print` and `@media (forced-colors: active)` guards setting `display:none` on the three overlays; one pause rule interpolating `REDUCE_EFFECTS_SELECTOR` with `animation:none`. No `prefers-reduced-motion` anywhere (a test asserts its absence - the recorded milestone deviation).

Enum→literal motion names are a frozen engine table (`flicker → kdfx-flicker`, `roll → kdfx-roll`, `pulse → kdfx-pulse`); the flag vars are never used to build a selector.

### `EFFECT_DEMO_CSS` (preview-only constant)

Everything the four sections and the strip need that is not the base layer: specimen geometry, `.kit-fx-boxes` grid, `.kit-fx-box` variants, `.kit-fx-crt` panel + its `::before` scanlines / `::after` bloom / `.kit-fx-crt-text` glow, `.kit-fx-grain` card + `::before` grain / `::after` vignette, `.kit-fx-motion` panel + band animation reuse, readout typography, strip rows (`dt`/`dd`, 640px stacking), `:where()` isolation (`position:relative; isolation:isolate; z-index:2` on every specimen). No `@keyframes` of its own (it reuses the engine's shared set), no `url(`, no `font-family` other than the two token vars, no `[data-theme=...]` selector.

## Architecture Patterns

### Pattern 1: Engine data in, constant CSS out - never a second vocabulary

Every emitted name/value comes from `EFFECT_PATHS` / `EFFECT_VARS` / `EFFECT_FLAG_VARS` / `EFFECT_CAPS` / `EFFECT_SPEC`; the renderers own only ordering and formatting. Same discipline as `renderDeclarations` over `TOKEN_KEYS` (themes.mjs:938-940). A new effect field without a mapping fails the derived tables, not a hard-coded string.

### Pattern 2: Declarations are data; the layer is static

Per-theme blocks carry only custom properties. One shared `EFFECTS_CSS` consumes them. Keyframes are shared and constant (no per-theme `@keyframes`, no theme-namespaced names): amplitude rides `--kdfx-motion-swing` inside `calc()`, rate rides `--kdfx-motion-duration`. This is PITFALLS C9's prescribed shape and keeps `:root[data-theme="` count unchanged.

### Pattern 3: The completeness gate is one decision, not per-theme laziness

"Any theme has effects" is computed once from `themeEntries`, then every block emits the full set. This prevents the `:root` fallback from leaking the default theme's values into neutral themes on switch (ARCHITECTURE.md Pattern 3 / PITFALLS C9).

### Pattern 4: Two constants, two owners - `KIT_CSS` stays frozen

`KIT_CSS` (theme-preview.mjs:116-289) is pinned token-pure by `theme-preview.test.mjs:383-404`: no hex/rgb/hsl, no custom-property declaration, every `var()` `--kd-`, no `[data-theme`, no `color-scheme`, no `@font-face`/`@import`/`url(`, no `box-shadow|filter|linear-gradient|transition|animation`. Effect styling must therefore live in `EFFECTS_CSS` (engine) and `EFFECT_DEMO_CSS` (preview) and be composed as separate `<style>` chunks; appending even one gradient to `KIT_CSS` turns that test red.

### Pattern 5: Readouts ride the one existing router

`apply(key)` (THEME_ROUTE_BODY, theme-preview.mjs:864-872) is the only effect writer: after the `data-theme` write it calls `updateEffects(next)`, which walks the `[data-effect-value]` elements collected once and assigns `textContent` from the baked `KD_EFFECTS` map (fallback: default theme). No new listener, no new history call. `KD_THEMES` stays token-only because `refreshExport` assumes it (`KD_THEMES[key]` → token object); `KD_EFFECTS` is a separate baked map.

### Anti-patterns to avoid

- Adding effect CSS to `KIT_SECTIONS`/`KIT_USAGE` or `KIT_CSS` - breaks the purity pins and the matrix contract.
- Per-theme `@keyframes` copies or theme-namespaced keyframe names - global collision on the all-themes preview.
- `var()`-inside-`@keyframes` as a *dependency* (the swing is an amplitude multiplied inside opacity; if a browser fails to resolve it, opacity falls to 1 - no motion, never more motion).
- `*::before` overlays, `filter`/`transform`/`will-change` on `html`/`body`, animated `background-position`, `mix-blend-mode` above text.
- Extending `KD_THEMES` with effect fields (the editor export path assumes token-only).
- Hard-coding cap numbers in `theme-preview.mjs` (they come from `EFFECT_CAPS`/`EFFECT_SPEC`).

## Architectural Responsibility Map

| Capability | Primary tier | Secondary tier | Rationale |
|------------|-------------|----------------|-----------|
| Effect declaration rendering (`--kdfx-*`, derived paint, completeness gate) | Engine (`scripts/lib/themes.mjs`, pure leaf) | - | The same module already owns `--kd-*` rendering and the caps; one source for CSS output, tests and the future validator |
| Static base layer (`EFFECTS_CSS`) | Engine (`themes.mjs`) | - | Consumed by every page renderer in later phases; preview composes it |
| Preview demonstration surfaces (sections, strip, readouts, `EFFECT_DEMO_CSS`) | Preview renderer (`scripts/lib/theme-preview.mjs`) | Client router (readout text only) | Page structure and preview-only CSS belong to the preview composer; switching updates text, never CSS |
| Baked readout data (`KD_EFFECTS`) | Preview renderer | Client router | Node resolves once at generation; the browser only looks values up |
| Artifact write + baseline re-record | Repo tooling (`scripts/catalog.mjs`, `byte-baseline.test.mjs`) | - | `generate` is the only writer; the baseline recorder is the reviewed event |

## Determinism

- Fixed order from `EFFECT_PATHS`; no `Object.keys(authored)` ever reaches output.
- Double render and shuffled key order must be byte-identical: `renderThemeCss` already shuffles safely for tokens (`themes.test.mjs:784-811`); the new declarations iterate `EFFECT_PATHS` and read authored values through `hasOwnProperty`, so the same test extends to `effects` by reversing the effects object.
- `theme-preview.html` determinism is already pinned by `theme-preview.test.mjs` (two renders identical; reversed theme map identical at 454-472; identical DOM across themes at 362-381). The new `KD_EFFECTS` line must be added to the normalise() strip or use a neutral fixture; the plan keeps the default fixture neutral and adds a separate effect-bearing fixture so existing normalisations stay untouched.
- No Date, locale, random or environment input.

## Inertness and the Byte Gate

- `themes.json` currently has no effects (measured). Therefore Phase 32's declarations emit nothing in the shipped artifact and `EFFECTS_CSS`'s var references are all invalid-at-computed-value-time (no paint, no motion) unless a fixture theme authors effects in tests.
- `theme-preview.html` is the only expected artifact that changes (new sections, strip, CSS constants, baked data, updater). `catalogue.json` and `components.json` must stay byte-identical, and the other 23 artifacts too (they do not consume the preview module).
- The baseline fixture (`scripts/lib/fixtures/artifact-baseline.json`) records 24 artifacts and excludes `theme-preview.html` (`newArtifacts`), so re-recording changes only `sourceCommit` - the diff is reviewed and must show nothing else. `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` is the documented recorder.

## Test Strategy

- `themes.test.mjs` (51 today) gains: declaration emission in `EFFECT_PATHS` order; completeness gate (neutral-only file → zero `--kdfx-` lines; one themed theme → every block complete); `:root` count unchanged; 10 `--kd-` lines per block; cap-at-1 equality; zero-strength honesty; motion name/duration table; double render/shuffled effects; `EFFECTS_CSS` purity pins (vars-only, no declarations, no colour literals, no assets, no containing-block makers, no blending, exactly three keyframes with opacity-only bodies, no `background-position`/`transition`/`prefers-reduced-motion`, overlay rules complete, pause selector interpolated once).
- `theme-preview.test.mjs` (45 today) gains: strip row set equals `EFFECT_PATHS`; 10 `data-token` rows unchanged and no `data-token` on effect rows; readout coverage per family; every `.kit-effect-var` equals `EFFECT_VARS[path]`; cap labels derived from the engine; `KD_EFFECTS` equals a fresh engine run for every theme/path; one `[data-effect-value]` collection and one `updateEffects` call from `apply`; `EFFECT_DEMO_CSS` purity pins; 8 contrast rows and 10 editor rows still pinned.
- Full gate: `node --test "scripts/lib/*.test.mjs"` (≥532, 0 fail), `node scripts/catalog.mjs validate --strict` (0 errors, 0 warnings), `node scripts/catalog.mjs generate --check` (26/26 after the re-record), byte baseline green.

## Pitfalls

- **Contrast debt (C1):** overlays paint above text at capped alpha, and the strip/demos sit under them; the Phase 35 validator is the arbiter, but this phase already ships the caps and the zero-alpha honesty. Do not raise alphas "to look right".
- **Containing block (C3):** `filter`/`backdrop-filter`/`transform`/`will-change`/`contain` on `html`/`body` or an ancestor breaks the fixed viewer, drawer and sticky bars. A static scan test asserts their absence from both effect constants.
- **Keyframe/`:root` bleed (C9):** shared constant keyframes, complete blocks, no `:root[data-theme` inside the effect constants.
- **KIT_CSS purity:** the single most likely red test if any effect rule is appended there. Keep the two constants separate and compose four chunks.
- **Pin churn:** every existing count pin that changes (section count 16→20, `h2` count, test-local `SECTION_HEADINGS` map) must be superseded deliberately in the same change, never deleted or weakened; pins that must stay (10 tokens, 8 contrast rows, one `popstate`, one push/replace, head-script inertness, `innerHTML` 0) are re-asserted.
- **Artifact discipline:** never re-record the baseline to silence a failure. `generate --check` must be driven by real renderer output; the fixture diff must be `sourceCommit`-only.
- **Stale STATE bookkeeping:** this repo has a history of STATE.md drifting; correct it explicitly rather than trusting the SDK's incremental update.

## Assumptions Log

| # | Claim | Section | Risk if wrong |
|---|-------|---------|---------------|
| A1 | No subagent-spawning tool exists in this runtime, so the researcher, planner and checker roles run inline in one context (Phase 27/30/31 precedent). | Summary | Role separation is a process property; recorded honestly in the plans. |
| A2 | Baseline suite is 532 tests (530 pass, 2 host skips) at HEAD `7614eda`; per-file 51 (`themes`) and 45 (`theme-preview`). | Standard Stack | A changed count means a new pin; the plan uses `≥` bounds and re-measures. |
| A3 | `themes.json` has 21 themes and zero `effects` keys, so the shipped preview stays visually neutral this phase; fixtures author effects in tests. | Inertness | If a theme already had effects the artifact diff would include declarations; it does not. |
A4 | The bloom cap is engine data `0.1`; the UI-SPEC displays it rather than assuming it. | Cap mapping | A future cap change flows to CSS and tests automatically. |
| A5 | `color-mix(in srgb, <token-var> calc(<pct> * var(--kdfx-flag)), transparent)` is acceptable token-only CSS for multiplying an enum flag into a shadow layer; flags stay `0|1`. | Declaration inventory | If a browser disagreed, the layers would be invalid → no shadow, never a wrong colour; the property is still testable as text. |
| A6 | `theme-preview.html` is 75,585 bytes today; the artifact diff is reviewed by path, not by size. | Byte gate | - |

## Open Questions (RESOLVED)

1. **Where does the completeness gate live?**
   RESOLVED: inside `renderThemeCss` (themes.mjs), computed once from `themeEntries`. That keeps every consumer (today only the preview; Phase 33+ pages) complete by construction instead of each caller re-deciding.

2. **Do the base-layer selectors need `--kd-*`?**
   RESOLVED: no. `EFFECTS_CSS` references only `--kdfx-*`; the block rebakes the six needed token values as `--kdfx-*`. This is what lets the same layer run on pages without `--kd-*` and satisfies the purity pin.

3. **How is an enum flag multiplied into a shadow without a colour literal?**
   RESOLVED: flags stay numeric (`1|0`); each shadow layer uses `color-mix(in srgb, var(--kdfx-<token>) calc(<layer-pct> * var(--kdfx-box-style-<option>)), transparent)`. No `rgb(`/`hsl(`/hex literal exists in `EFFECTS_CSS`; an inactive flag yields `transparent` (no stale layer).

4. **What does a neutral theme emit when another theme has effects?**
   RESOLVED: the complete default set (soft/sharp, zero strengths, pulse kind, zero-alpha paints). "Neutral emits nothing" is the all-neutral file case, proven separately.

5. **How does the preview keep `KD_THEMES` intact?**
   RESOLVED: a second baked map `KD_EFFECTS = { themeKey: { path: displayValue } }`, built by `resolveEffects` at generation time; `updateEffects` reads it; `KD_THEMES`/the editor export path are untouched.

6. **Which `z-index` do the overlays use?**
   RESOLVED: `1` - above in-flow content, below sticky bars (10), viewer (50), toast (60) and the top-layer dialog; specimens get `isolation:isolate; z-index:2` so they are never tinted while being compared.

7. **What happens to `prefers-reduced-motion`?**
   RESOLVED: deliberately absent (milestone-recorded deviation), asserted by a test; the caps and the Phase 35 pause control are the mitigation, and the pause selector constant ships inert this phase.

## Sources

- 32-CONTEXT.md (locked D-01..D-04, discretion, deferred) - HIGH
- 32-UI-SPEC.md, approved 2026-12-09 (surface structure, rendering contract, purity pins, copy, accessibility) - HIGH
- .planning/ROADMAP.md Phase 32 (goal, criteria 1-5), .planning/REQUIREMENTS.md EFFECT-02/EFFECT-04 - HIGH
- .planning/research/ARCHITECTURE.md (line 125 `--kdfx-` rationale; Pattern 3 completeness; layering contract) - HIGH
- .planning/research/PITFALLS.md (C1 contrast, C3 containing block, C9 keyframe/`:root` bleed, M-series motion) - HIGH
- .planning/research/SUMMARY.md (layer order; accepted deviations) - HIGH
- Repo inspection at HEAD `7614eda`: `scripts/lib/themes.mjs` (373-618 effect contract; 951-982 `renderThemeCss`), `scripts/lib/theme-preview.mjs` (33-50 `SECTION_ORDER`; 116-289 `KIT_CSS`; 622-911 route body; 945-1004 composer), `scripts/lib/theme-preview.test.mjs` (226-244 token strip; 246-260 section order; 383-404 KIT_CSS purity; 474-498 route invariants; 580-630 contrast; 785-817 editor), `scripts/lib/themes.test.mjs` (724-737 block structure), `scripts/lib/artifacts.mjs`, `scripts/lib/byte-baseline.test.mjs`, `theme-preview.html` (75,585 bytes), `themes.json` (21 themes, 0 effects) - HIGH
- Measured this session: `node --test "scripts/lib/*.test.mjs"` → 532 tests, 530 pass, 0 fail, 2 skips; `node --test scripts/lib/themes.test.mjs` → 51 pass; `node --test scripts/lib/theme-preview.test.mjs` → 45 pass - HIGH

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - nothing is installed; the toolchain is the repo's own.
- Architecture: HIGH - the layering and completeness decisions are locked by CONTEXT/UI-SPEC and corroborated by the v2.1 research files and the shipped Phase 31 vocabulary.
- Pitfalls: HIGH - each maps to an existing pin or a researched pitfall with a named test.

**Research date:** 2026-12-09
**Valid until:** stable - the repo state is self-contained; re-measure the suite count if HEAD moves.
