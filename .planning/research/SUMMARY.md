# Project Research Summary

**Project:** kracked_designs
**Domain:** Per-theme pure-CSS effect layers for a zero-dependency, statically generated design-system catalogue hosted on GitHub Pages
**Milestone:** v2.1 Theme Effects
**Researched:** 2026-12-09
**Confidence:** HIGH for CSS mechanics, integration points and pitfalls; MEDIUM for the effect schema shape and aesthetic cap values

## Executive Summary

v2.1 adds **nothing to install**. Every effect family (box, CRT phosphor, grain/vignette, motion) is achievable with platform CSS the browser already ships, emitted by the existing pure Node theme engine and validated with the same zero-dependency `GRAMMAR`-as-data pattern the token contract already uses. The one architectural recommendation that matters: authored effect data stays **numeric/enum-only**, and the engine precomputes every colour/alpha/length string in Node (reusing `round2`), emitting them as custom properties inside the existing `:root` / `:root[data-theme]` blocks. One static effect-layer stylesheet consumes those variables on every page, so theme switching and effect switching remain the same zero-JS mechanism, output stays byte-deterministic for the gate, and injection-proofing is identical to tokens: nothing authored ever reaches CSS as a string.

The integration is mostly seams in known files: `themes.mjs` gains the effect vocabulary and renderer; `variants.mjs`, `render.mjs` and `components.mjs` gain a trailing `themeFile` parameter (variants pages also gain `data-theme`); `theme-preview.mjs` gains four Effects sections and strip rows; `artifacts.mjs` threads `themeFile` to the three renderers. The byte gate is the milestone's spine: with neutral defaults emitting nothing, the engine and the *complete* page wiring can land with **zero artifact bytes changed**, and only authoring the 21 themes moves exactly the 24 HTML artifacts (`catalogue.json` / `components.json` stay byte-identical). Baseline re-records are reviewed events with a written rationale, never weakened tests.

The dominant risks are not "does CSS support this" but "what does the composite do to what the existing gates certify": overlay layers can silently defeat the certified contrast (C1); `filter`/`transform` on ancestors can re-parent the fixed viewer, drawer and sticky bars (C3); flicker can seize, and **WCAG 2.3.1 applies regardless of the reduced-motion deviation**, while WCAG 2.2.2 pause needs an explicit decision (C5); authored strings can inject CSS (C6); and one effect rule on every page invalidates every baseline (C7). Mitigations are structural: overlays below interactive chrome under a documented z-order contract, `pointer-events:none`, caps as engine data (`EFFECT_CAPS`) feeding a composited-contrast Node test over all 21 themes, fuzz tests, shared constant keyframes, and a build order where each step's artifact delta is either empty or one attributable family.

## Key Findings

### Recommended Stack

Extend the existing zero-dep stack; add no libraries. Detailed technique-per-parameter contract in `.planning/research/STACK.md`.

**Core technologies (all platform CSS, Baseline widely available):**
- `repeating-linear-gradient()` / `radial-gradient()` / `linear-gradient()` (+ optional `repeating-conic-gradient()`) — scanlines, vignette, gradient-only grain, rolling band; no assets, no SVG filters.
- Fixed pseudo-element overlays (`html::before`, `html::after`, `body::before`, `body::after`) with `position:fixed; inset:0; pointer-events:none` — attaches effects to every page with zero markup or per-element classes; cap at 4 layers.
- `text-shadow` / `box-shadow` (outer + `inset`) — phosphor glow on headings, bloom on surfaces, CRT curvature hint, box family.
- `border-style` + `border-radius` + `calc(var(--kd-radius) * N)` — box style/corner without re-parsing units in Node.
- `@keyframes` + `animation` — flicker/roll/pulse; animate **only `opacity` and `transform`**.
- `mix-blend-mode` (static background overlay only) / `background-blend-mode` (preferred within one element) — optional bloom enrichment; `mix-blend-mode` creates a stacking context.
- Node built-ins only: `node:test`, `node --check`, `node:fs/promises`, `node:path`, `node:util.parseArgs`.

**Hard bans (from STACK/PITFALLS):** `filter`, `backdrop-filter`, `transform`, `will-change` of those, or `contain` on `html`/`body` or any ancestor of the fixed viewer/drawer/sticky bars; animating `box-shadow`/`filter`/`background-position` on full-screen layers; SVG `feTurbulence` data URIs and other image assets for grain; `*`-selectors carrying `content`/`position`/`border`/`z-index`; Tailwind or any preprocessor for the catalogue; per-theme keyframe copies with colliding names; `var()` inside `@keyframes` as a dependency.

### Expected Features

Full landscape, ranges and anti-features in `.planning/research/FEATURES.md`.

**Must have (table stakes):**
- `effects` schema with exact-set validation, closed enums, `0..1` strengths, neutral defaults per family, named error codes.
- Deterministic effect CSS rendered inside the existing theme blocks (`:root` fallback + per-theme), byte-gated like tokens.
- One shared static effect-layer stylesheet on **every** generated page, with per-page theme identity (variants pages currently have none).
- Box family (at minimum a material style set), static grain + vignette, CRT scanlines + glow, motion (`flicker`/`roll`/`pulse`) with hard safety caps.
- All 21 themes authored sparsely and identity-led (one signature family each, ≤ 3 active families; zero is a valid identity, e.g. `metro_ui`).
- `theme-preview.html`: Effects demonstration section per family (isolated) + parameter rows in the token strip.
- Green `validate --strict` / `generate --check`, re-recorded byte baseline with a reviewed diff.

**Should have (differentiators):**
- Safe-range render caps: `0..1` authoring scale mapped to per-family CSS maxima, as engine data shared with help copy.
- Legibility budget validator: composite worst-case overlay alpha over text/background, re-run existing `contrastRatio`/`MATRIX` math, require AA still holds.
- Theme-aware colouring (glow in accent, grain tinted by text, vignette from background — no hardcoded black/white).
- Duplicate-signature / >3-active-family warnings (warn, don't block).
- Phosphor tint enum, texture enum, curvature hint, animated grain (only after paint cost is measured).

**Defer (v2.1.x / v2+):**
- v2.1.x: animated grain, tint/texture enums, curvature hint, CSS-only motion pause, effect editing in the token editor, signature warnings.
- v2+: effect presets export/import, per-page effect opt-outs, reduced-motion-compliant mode, shadow mask (likely never).

**Anti-features (documented so they are not re-added):** real barrel distortion, `backdrop-filter` glass overlays, neumorphism as a global style, strobe / >3 Hz / red flashes / large-area luminance swings, animating paint-heavy properties, per-element effect classes or a JS effect engine, effects inside mockup iframes, RGB channel shift on text, full-screen invert "dark mode", 5+ stacked layers, sound, cursor trails, burn-in ghosts, high-alpha scanlines over body text.

### Architecture Approach

One paragraph: keep `themes.mjs` the single pure leaf that owns both vocabularies; effects ride the same edge that already carries `--kd-*` rendering, and three more page renderers gain that edge. The per-page CSS layering contract is: top-layer `<dialog>` reader > toast (60) > viewer (50) > sticky bars (10) > effect overlay pseudo-elements (1, `pointer-events:none`) > page content. One static `EFFECTS_CSS` base layer; per-theme blocks carry data (`--kdfx-*`) only. Full detail in `.planning/research/ARCHITECTURE.md`.

**Major components:**
1. `themes.mjs` (MODIFIED) — effect vocabulary (`EFFECT_SPEC`, `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_DEFAULTS`, `EFFECT_CAPS`, `EFFECTS_CSS`) and functions (`validateEffects`, `resolveEffects`, `isNeutralEffects`, `renderEffectDeclarations`, `pageTheme`, `renderPageEffectCss`); `validateTheme` allows the optional `effects` sibling; `renderThemeBlock` appends declarations; `renderThemeCss` gains the completeness gate.
2. `theme-preview.mjs` (MODIFIED) — `SECTION_ORDER` 16→20 (four effect sections before `tokens`, `contrast` stays last), strip rows keyed `data-effect` (never `data-token`), isolation harness, `EFFECTS_CSS` composed between `renderThemeCss` and `KIT_CSS`.
3. `variants.mjs` / `render.mjs` / `components.mjs` (MODIFIED) — trailing `themeFile` param; variants gets `data-theme="<folder>"` + its own block only; root pages get the `:root` default block; conditional effect CSS (neutral → empty string).
4. `artifacts.mjs` (MODIFIED) — thread `themeFile` at the three call sites; the 26-artifact map stays the single gate.
5. Tests + baseline (MODIFIED) — `themes.test.mjs` keeps its exactly-10-`--kd-`-declarations assertion valid only under the new namespace; `themes.data.test.mjs` exact-key pin updated; `artifact-baseline.json` re-recorded once per reviewed byte event.

**Key patterns:** schema-as-data with one canonical flatten (`EFFECT_PATHS`, never `Object.keys(authored)`); reject-never-sanitise then resolve-then-emit; self-contained effect variables (derived colour vars baked from tokens so one base layer works on all 26 pages where `--kd-*` does not exist); one pure `pageTheme()` helper; neutral emits nothing, per-theme blocks are complete once any theme has effects.

### Critical Pitfalls

Top 5 from `.planning/research/PITFALLS.md` (full list C1–C12, M1–M10, m1–m4):

1. **Effect layers over text defeat the certified contrast (C1)** — structural rule: decorative layers paint behind text; where they must be above (scanlines), cap alpha and *prove the worst case* by compositing max overlay alpha over `text`/`background` and re-running the WCAG math for every `MATRIX` pair on all 21 themes. Never `opacity`/`filter`/`mix-blend-mode` on an ancestor of text.
2. **`filter`/`transform`/`backdrop-filter`/`will-change`/`contain` on an ancestor re-parents fixed UI (C3)** — ban on `html`/`body` and anything above `.viewer`, `#reader`, `.theme-bar`, `.filter-bar`; enforce with a CSS-scanning test; filters only on leaf pseudo-elements.
3. **Flicker and motion safety (C5)** — the reduced-motion deviation does not waive WCAG 2.3.1: ≤ 0.5 Hz preferred (3 Hz absolute), tiny amplitude (opacity Δ ≤ 0.05), no saturated red, thin areas only; record the deviation's exact scope; pin both the caps and the deliberate absence of a reduced-motion guard. WCAG 2.2.2 Pause/Stop/Hide must be an explicit decision (CSS pause control or a second recorded deviation).
4. **Authored effect parameters become CSS injection (C6)** — enums map to engine-owned constant fragments (never the authored string), strengths are finite numbers with range + canonical formatter, no author colours/lengths/URLs/`var()`/`attr()`, reject `__proto__` and unknown keys, fuzz every field with `</style>`, `;`, `}`, `url(`, quotes, backslash.
5. **Determinism and byte-baseline churn (C7)** — fixed emission order, one canonical formatter, no `Object.keys(authored)` merges, double-render/shuffled-keys/CRLF-BOM tests, baseline re-record only with a written reason per changed hash, `catalogue.json`/`components.json` kept byte-identical as proof no effect data leaked.

Also critical: stacking/blend contract (C4), iframe/reference tinting (C8), 21-theme keyframe and `:root` bleed (C9), glow illegibility (C10), jank from full-page blur/animated gradients (C11), drawer/README contamination (C12).

### Cross-Research Contradictions Resolved

| Conflict | Sources | Resolution |
|----------|---------|------------|
| Effect variable namespace: `--kd-effect-*` vs `--kd-fx-*` vs `--kdfx-*` | STACK, FEATURES, PITFALLS vs ARCHITECTURE | **`--kdfx-`** (ARCHITECTURE): `themes.test.mjs` pins exactly 10 `--kd-` declarations per theme block; `--kd-effect-*`/`--kd-fx-*` would break or force weakening that contract. Needs final confirmation (open decision). |
| Grain technique: SVG `feTurbulence` data-URI tile vs pure gradients | FEATURES, PITFALLS M6 vs STACK | **Gradient-only grain**: an embedded SVG document violates the no-image-assets rule and is the expensive/variance-prone option. `feTurbulence` is rejected, not deferred. |
| Per-theme `@keyframes` / `var()` in keyframes vs constant keyframes | PITFALLS C9, m2 vs STACK | **One shared constant keyframe set**; per-theme strength drives `animation-duration` (a var on the element's `animation` shorthand is safe) and static layer opacity. Namespacing per theme is the fallback only if amplitude must vary. |
| `:root` fallback bleed into neutral themes | PITFALLS C9 / ARCHITECTURE Pattern 5 | **Complete property set per `[data-theme]` block** once any theme declares effects, gated once; neutral themes get defaults, not omissions. |
| Effect layer assumes `--kd-*` that 23 of 24 pages do not define | PITFALLS M10 vs ARCHITECTURE Pattern 3 | **Self-contained `--kdfx-*`**: derived colour vars (`--kdfx-accent`, `--kdfx-text`, …) are baked per page from the resolved theme's tokens; the layer never references `--kd-*` directly. |
| Error bucket: ride `THEME-01` vs new `THEME-05` | ARCHITECTURE (validate.mjs unchanged) vs STACK, PITFALLS | **Unresolved → open decision.** Riding `THEME-01` needs zero `validate.mjs` edits; `THEME-05` appended last preserves the fixed order and specificity but changes the published code family. |
| Per-family cap values (e.g. scanline alpha 0.28 in STACK's formula vs ≤ 0.15 in FEATURES vs ≤ 0.05 full-viewport in PITFALLS; glow alpha 0.45 vs ≤ 0.3) | STACK vs FEATURES vs PITFALLS | **Unresolved → open decision.** One `EFFECT_CAPS` table must be agreed and become the single source for CSS, tests and help copy; the composited-contrast validator is the arbiter. |
| Box style enum: `plain/solid/double/dashed/dotted` vs `none/flat/hard/bevel/soft/inset` vs `flat/outline/glow` | STACK vs FEATURES vs ARCHITECTURE | **Unresolved → open decision.** A merged closed set must be frozen; prefer values that are either legal CSS keywords (no flag vars) or material names that carry identity. |

## Implications for Roadmap

Based on combined research, a five-phase structure (reconciling FEATURES' four slices with ARCHITECTURE's seven-step byte-gate order and PITFALLS' five phase themes P-ENG/P-LAY/P-INT/P-PRV/P-GATE):

### Phase 1: Engine & Contract
**Rationale:** The vocabulary is a pure leaf and can be proven **inert before any CSS or data exists**; it extends the already-proven token pattern.
**Delivers:** `EFFECT_SPEC/PATHS/VARS/DEFAULTS/CAPS`, `validateEffects`, `resolveEffects`, `isNeutralEffects`, `pageTheme`, `renderEffectDeclarations`; `validateTheme` accepts the optional `effects` sibling; exhaustive unit tables (every enum, 0/1 bounds, negatives, >1, NaN, strings, 3 decimals, unknown group/field, `__proto__`, injection canaries, double-render + shuffled keys + CRLF/BOM determinism).
**Addresses:** effects schema table stake.
**Avoids:** C6, C7.

### Phase 2: Effect Layer & Preview Surfaces
**Rationale:** The preview is the only page that must change to demonstrate the feature; caps and layer composition need visual proof; keeping effect CSS out of `KIT_CSS` preserves the existing purity pins.
**Delivers:** `EFFECTS_CSS` (atmosphere overlays, box, text, motion; `pointer-events:none; user-select:none`; print/forced-colors suppression; no `filter`/`transform` on roots; written z-order contract), four preview sections with the isolation harness, `data-effect` strip rows, readouts; `theme-preview.html` is the **only** artifact that changes; baseline re-recorded for that one path after diff review.
**Uses:** gradient/overlay/shadow/keyframe stack.
**Avoids:** C1 (caps), C2, C3, C4, C9, C10, C11, M8.

### Phase 3: Page Integration
**Rationale:** Wiring must be proven complete precisely by **not moving one byte**; variants pages go first because they need the new `data-theme` + their own theme block.
**Delivers:** trailing `themeFile` params; `data-theme` + single theme block on all 21 variants pages; `:root` default block on root index/components; conditional interpolation with no stray newline; per-page "every `var()` used by the effect layer is defined here" test; reader/dialog effect resets.
**Implements:** the four page composers + `artifacts.mjs` call sites.
**Avoids:** C8, C12, M10.

### Phase 4: Authoring & Preview Data
**Rationale:** The single event that changes the 24 expected artifacts; it needs the signed-off schema and caps from Phases 1–2.
**Delivers:** sparse, identity-led `effects` for all 21 themes (cross-checked against each theme's README material language); re-recorded SHA-256 baseline whose reviewed diff names exactly 24 changed HTML paths and 2 byte-identical JSON envelopes; all-21-theme switcher UAT.
**Avoids:** C7, C9, C10.

### Phase 5: Safety & Acceptance
**Rationale:** The safety claims (contrast under composite, flash, 2.2.2, performance, forced-colors/print) can only be measured against the real CSS + real data.
**Delivers:** composited worst-case contrast test over 21 themes; flash analysis record (PEAT/Harding or measured frequency/amplitude); WCAG 2.2.2 decision implemented or deviation recorded; forced-colors/print checks; CPU-throttled long-task measurement on `components.html`; full UAT journeys (drawer, viewer/fullscreen, sticky chrome, zoom, mobile); final green gate.
**Avoids:** C1, C5, C11, M4, M7.

### Phase Ordering Rationale

- **Dependency order:** `themes.mjs` is a pure leaf; every page change depends on its vocabulary. Nothing else can be built honestly first.
- **Byte-gate discipline:** each step's artifact delta is empty or exactly one attributable family (∅, ∅, preview only, ∅, 24 HTML), so any re-record is justified by the step that caused it.
- **Demo before integration:** the preview proves the feature in the one page that is allowed to change, so the other 23 pages can be validated by byte identity.
- **Authoring last before acceptance:** it is the only byte-moving event and the only place aesthetic judgement enters; safety is measured after real data exists.

### Research Flags

Phases likely needing deeper research during planning (`/gsd-research-phase`):
- **Phase 2:** cap values and layer composition are genuinely open (three research files disagree); worst-case composite-contrast math; overlay-vs-text placement tension between C1 ("behind text") and the z-order contract ("above content"); exact plan for keeping `KIT_CSS` purity pins intact.
- **Phase 5:** flash-threshold measurement methodology and tooling (PEAT/Harding FPA), the WCAG 2.2.2 pause mechanism (if chosen), and the performance measurement protocol (CPU throttle, long tasks, page-weight delta).

Phases with standard patterns (skip research-phase):
- **Phase 1:** extends the proven `TOKEN_SPEC`/`GRAMMAR`/`round2` engine patterns; risks are already documented.
- **Phase 3:** mechanical parameter threading + established test patterns.
- **Phase 4:** preview sections follow the existing token-strip/section precedent; authoring is design judgement, not research.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Platform CSS verified against MDN; Node approach is a direct extension of the existing engine; repository inspection at 2026-12-09 |
| Features | MEDIUM | Repo-integration claims HIGH (inspected source); accessibility claims HIGH (W3C/MDN); aesthetic ranges and caps MEDIUM (emulator conventions + legibility reasoning, not user-tested on this repo) |
| Architecture | HIGH (integration) / MEDIUM (schema) | Existing integration points read from committed source; the effect schema is a design proposal not yet validated by implementation |
| Pitfalls | HIGH (mechanics) / MEDIUM (magnitudes) | CSS/stacking/WCAG claims verified against MDN and W3C; performance magnitudes and aesthetic caps need browser UAT |

**Overall confidence:** HIGH for mechanics and integration; MEDIUM for the numeric design (caps and enum vocabulary).

### Gaps to Address

- **Cap values:** STACK's formula constants exceed FEATURES'/PITFALLS' safety ranges. Settle one `EFFECT_CAPS` table at requirements; let the composited-contrast test arbitrate.
- **Box-style vocabulary:** three different enum sets. Freeze one merged set.
- **Namespace:** confirm `--kdfx-` (recommended by ARCHITECTURE against the existing test pin).
- **Error-code contract:** `THEME-05` appended last vs riding `THEME-01`.
- **WCAG 2.2.2:** pause control vs second recorded deviation.
- **Variants-page byte change:** 21 pages gain `data-theme`; confirm the diff is accepted in the baseline re-record.
- **Grain technique:** gradients-only is the researched recommendation; confirm the milestone's asset rule agrees.
- **Preview readouts:** static default values vs a per-theme `KD_EFFECTS` map; whether the editor ever edits effects (P3).
- **Legibility validator scope:** exact pair set, overlay composition model (sum vs max), and which background each theme is measured against.

## Open Decisions for Requirements

The requirements step must settle at least these (grouped; numbers in parentheses are where each is argued):

1. **Per-family caps values** — one `EFFECT_CAPS` table: scanline alpha, grain alpha, vignette alpha (light vs dark), glow blur/alpha, bloom tint, box shadow blur/alpha, motion frequency and opacity delta. (STACK formulas; FEATURES ranges; PITFALLS C1/C5/C10.)
2. **Effect schema field list and enums** — final family/field names and order; `roll` vs `scanline`; whether vignette lives under `grain`; `box.style` closed set; `box.corner` as enum or strength; which enums need `0|1` flag vars vs being legal CSS keywords. (ARCHITECTURE Pattern 1; FEATURES; STACK.)
3. **`--kdfx-` prefix confirmation** — accept ARCHITECTURE's `--kdfx-` so the exactly-10-`--kd-` assertion stays literally true. (ARCHITECTURE Pattern 1; `themes.test.mjs`.)
4. **Page-theme wiring for the 21 variants pages** — each gets `data-theme="<folder>"` and only its own block; root index/components use the `:root` default; preview keeps all 21. Confirm the 21-page byte change and interplay with `variants.mjs` `BASE_CSS`. (ARCHITECTURE Pattern 4; FEATURES dependency note; PITFALLS M10.)
5. **Pause control for WCAG 2.2.2** — CSS-only pause (`animation-play-state` on `:hover`/`:focus-within` or a `details` toggle) vs recording a second explicit deviation, given the accepted `prefers-reduced-motion` deviation covers the preference but not 2.2.2. (PITFALLS C5; FEATURES differentiator row.)
6. **Legibility-budget validator scope** — which `MATRIX` pairs, AA threshold (4.5:1 body / 3:1 large), how overlay alphas compose worst-case, which background per theme, and that caps come from `EFFECT_CAPS`. (FEATURES; PITFALLS C1; ARCHITECTURE layering section.)
7. **Preview Effects section content** — four per-family sections with isolation harness; `data-effect` strip rows (never `data-token`); static default readouts vs per-theme map; whether motion gets a live specimen or a captioned note. (ARCHITECTURE Pattern 6; PITFALLS M8.)
8. **Error-code contract** — new `THEME-05` appended last vs errors riding `THEME-01`. (STACK; ARCHITECTURE; PITFALLS.)
9. **Grain implementation** — confirm gradient-only (no SVG data URI) against the milestone asset rule. (STACK vs FEATURES/PITFALLS M6.)
10. **v2.1 scope line** — which P2 items (animated grain, tint/texture enums, curvature hint, motion pause, editor editing, signature warnings) ship now vs v2.1.x. (FEATURES prioritization matrix.)

## Sources

### Primary (HIGH confidence)
- Repository inspection, 2026-12-09: `scripts/lib/themes.mjs`, `theme-preview.mjs` + tests, `variants.mjs`, `render.mjs`, `components.mjs`, `validate.mjs`, `artifacts.mjs`, `reader.mjs`, `byte-baseline.test.mjs`, `themes.json`, `.planning/PROJECT.md`, `.planning/STATE.md`, `AGENTS.md`.
- MDN: `filter`, `mix-blend-mode`, `conic-gradient()`, `repeating-linear-gradient()`, "Layout and the containing block", `<iframe>`, `Element.requestFullscreen()`, Working with the History API, `<feTurbulence>`, `prefers-reduced-motion`.
- W3C WAI: Understanding SC 2.3.1 (Three Flashes or Below Threshold); WCAG 2.2 SC 2.2.2 (Pause, Stop, Hide); Technique C39.
- GitHub Pages docs: limits, publishing source, About Pages, Pages + Jekyll, custom workflows.
- Node.js CLI docs (`--experimental-strip-types` default-on 22.18; `--check`).
- Tailwind CSS Play CDN docs; npm registry `@tailwindcss/browser` 4.3.5.

### Secondary (MEDIUM confidence)
- Libretro CRT shader docs + `crt-lottes.glsl` parameter block; cool-retro-term feature overview (trmn.sh) — authenticity reference.
- CSS-Tricks SVG-filter patterns; web.dev `prefers-reduced-motion` and animation-performance guidance.
- Neumorphism accessibility critiques (ixdf, axesslab, webflow) — converging sources.

### Tertiary (LOW confidence)
- 98.css / NES.css characterisation (training knowledge) — bevel affordance lessons.
- Aesthetic cap values derived by reasoning rather than user testing on this repo — validate in browser UAT.

---
*Research synthesized: 2026-12-09*
*Ready for roadmap: yes*
