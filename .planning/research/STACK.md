# Stack Research

**Domain:** v2.1 Theme Effects — pure-CSS effect layers for a zero-dependency, statically generated catalogue
**Researched:** 2026-12-09
**Confidence:** HIGH (platform CSS verified against MDN; Node validation approach is a direct extension of the existing engine pattern)

## Executive Summary

v2.1 adds **nothing to install**. Every effect family is achievable with CSS the browser already ships: gradients for scanlines/grain/vignette, shadows for glow, keyframes for motion, and pseudo-element overlays to attach them to every page. The only new "technology" is more of the same two things the project already runs on: hand-written CSS emitted by a pure Node module, and hand-rolled zero-dependency validation in the `GRAMMAR`-as-data style of `scripts/lib/themes.mjs`.

The one architectural recommendation that matters: **the authored effect data stays numeric/enum-only, and the engine precomputes every colour/alpha/length string in Node** (reusing `round2`), emitting them as `--kd-effect-*` custom properties inside the existing `:root` / `:root[data-theme]` blocks. A single static effect-layer stylesheet then consumes those variables. This keeps theme switching and effect switching the same mechanism (zero JS), keeps the CSS text deterministic for the byte gate, and keeps the injection-proof posture identical to tokens: nothing authored ever reaches CSS as a string.

## Recommended Stack

### Core Technologies

All are browser-platform features (no version numbers to install); all are Baseline "Widely available" per MDN as of 2026.

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| `repeating-linear-gradient()` | Platform (Baseline widely available) | CRT scanlines | One declaration produces the classic 1px-dark / 2px-clear raster: `repeating-linear-gradient(to bottom, rgba(...) 0 1px, transparent 1px 3px)`. Period and alpha are the bounded parameters. Verified MDN, no compatibility caveats. |
| `radial-gradient()` | Platform | Vignette + bloom tint + grain speckle | The vignette is exactly `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,a) 100%)`. Multiple small-size radial gradients at coprime sizes make the least-bad CSS-only grain. Universally supported. |
| `repeating-conic-gradient()` | Platform (Baseline widely available) | Optional grain texture | A 2–4px checker/dither at low alpha reads as noise and hides the periodicity of radial speckles. Optional: radial gradients alone are enough. MDN marks conic gradients Baseline widely available. |
| `repeating-linear-gradient()` at tiny `background-size` | Platform | Cheap dithered grain alternative | 1px 45° stripes tiled at 3–5px give a fine dither with zero moiré risk from conic centers; layer two rotations (0°/90°) for an interleaved pattern. |
| Pseudo-element overlay layers (`body::before`, `body::after`, `html::before`, `html::after`) | Platform | Attaching effects to every page with no per-element classes | Four available pseudo-elements on the two root elements; each can composite many `background-image` layers in one declaration. `position:fixed; inset:0; pointer-events:none` makes them invisible to layout and input. This is the "broad selectors + pseudo-element overlays" requirement satisfied with zero markup changes. |
| `text-shadow` | Platform | Phosphor glow on text | Universal support, no containing-block side effects, no stacking-context surprises. `0 0 <blur>px rgba(accent, alpha)` per heading/label selector. |
| `box-shadow` (outer and `inset`) | Platform | Bloom on surfaces, inner CRT curvature, box family | Universal. Outer glow on buttons/cards; `inset` shadow on the page layer gives the rounded-CRT-tube feel without an extra element. |
| `border` + `border-radius` + `calc()` | Platform | Box family (style/shadow/corner) | Enum style maps to a closed set of `border-style` keywords; corner maps to `calc(var(--kd-radius) * N)` so it scales with each theme's authored radius without re-parsing the unit in Node. |
| `@keyframes` + `animation` | Platform | Flicker, rolling scanline, pulse | The only way to get ambient motion with no JS. Constrain animations to `opacity` and `transform` (compositor-friendly); see Performance notes. |
| `mix-blend-mode` | Platform (Baseline widely available) | Optional luminous bloom over dark themes | `screen` on the glow layer makes phosphor bloom additive. Caveat: MDN confirms it **creates a stacking context** and blends with the backdrop within it. Use on the overlay pseudo-element only, keep it static (never animate a blended full-screen layer), and treat it as enrichment, not part of the visual contract. |
| `background-blend-mode` | Platform | Blending effect layers *within* one pseudo-element | Unlike `mix-blend-mode`, it blends only the element's own background layers, so there is no interaction with the page's stacking contexts. Preferred for combining grain + scanline layers.

### Supporting "Libraries" (Node built-ins only)

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:assert/strict` + `node:test` | Node 18+ (already in use) | Table-driven effect validation tests, determinism tests | Every new validator/mapping function; same harness as the 515-test suite. |
| `node:util.parseArgs` | Node 18.11+ | No new flags needed | Only if `validate`/`generate` gain an `--effects` toggle; otherwise untouched. |
| `node:fs/promises`, `node:path` | Node 18+ | Already the engine's only I/O | No new modules. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `node --test` | Effect grammar/enum/range tests, canonicalisation idempotence, double-render and shuffled-key determinism | Zero deps; mirrors `themes.test.mjs` / `theme-preview.test.mjs` structure. |
| `node --check` | Syntax-check any generated inline script (e.g. a browser-side effects checker) | Existing project practice for generated JS payloads. |
| Chromium over plain HTTP | Browser UAT for the visual result | The project already treats pixels as observed evidence, not a gate (see Determinism below). No new browser tooling. |

## Installation

```bash
# Nothing to install. The stack addition is CSS the browser already ships
# plus Node built-ins already in use. Zero npm packages, by constraint.
```

## How each effect family is built (recommended technique per parameter)

The authored JSON is numbers (0..1) and enums; the engine turns them into CSS. This table is the contract the engine implements:

| Family / param | Kind | Recommended CSS output (assembled in Node) |
|---|---|---|
| `box.style` | enum: `plain`, `solid`, `double`, `dashed`, `dotted` | `border-style` keyword on the boxed selectors; `plain` emits nothing |
| `box.shadow` | 0..1 | `box-shadow: 0 0 <2+22·s>px rgba(<accent>, <0.30·s>)` (blur and alpha both precomputed) |
| `box.corner` | enum: `square`, `theme`, `round` | `border-radius: 0` / `var(--kd-radius)` / `calc(var(--kd-radius) * 3)` |
| `crt.scanlines` | 0..1 | `repeating-linear-gradient(to bottom, rgba(<bg-or-text>, <0.28·s>) 0 1px, transparent 1px 3px)` on a fixed overlay layer |
| `crt.glow` | 0..1 | `text-shadow: 0 0 <4+12·s>px rgba(<accent>, <0.45·s>)` on headings/labels |
| `crt.bloom` | 0..1 | `box-shadow: 0 0 <8+32·s>px rgba(<accent>, <0.20·s>)` on surfaces/chrome, or an accent tint in the overlay |
| `grain.noise` | 0..1 | 2–3 layered `radial-gradient` speckles (or tiny repeating gradients) at coprime `background-size`, alpha `<0.08·s>` |
| `vignette.strength` | 0..1 | `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,<0.55·s>) 100%)` on the overlay |
| `motion.flicker` | 0..1 | Generic `@keyframes kd-flicker { ... opacity ... }`; strength → `animation-duration` (`8s − 5s·s`) and static layer opacity |
| `motion.roll` | 0..1 | Fixed band gradient (`linear-gradient(to bottom, transparent, rgba(255,255,255,.05), transparent)`), `animation: kd-roll <12s − 8s·s> linear infinite` translating `translateY(-100%)` → `translateY(500%)` (own-height %, no `vh` needed) |
| `motion.pulse` | 0..1 | `@keyframes kd-pulse` on the bloom layer's `opacity`; strength → duration |

Design rules baked into the above:

1. **Precompute, don't compute in CSS.** `rgba()` with `calc()` inside alpha, and `var()` inside `@keyframes`, are the two clever-CSS spots most likely to render differently across browsers. Node computes final literal strings; the emitted CSS is `var(--kd-effect-…)` references and constant keyframes.
2. **Neutral = absent.** A strength of `0` emits nothing for that effect (no layer, no shadow). A theme with no `effects` object renders exactly as today.
3. **Enums are closed sets.** Any style outside the frozen allowlist is a validation error, not a fallback.
4. **Effects ride the same `:root` / `:root[data-theme]` blocks as tokens.** Switching `data-theme` switches effects with zero JS, and the `:root` fallback comes from `imperial_ui` via the existing `renderThemeCss` default logic.

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Gradient-only grain | SVG `feTurbulence` noise as a data URI / SVG filter asset | Never in this repo: it is an embedded SVG document (violates "no image assets"), `feTurbulence` is notoriously expensive to rasterise, and results vary across engines. |
| Gradient-only grain | Base64 PNG noise tile | Never: that is an image asset and adds ~KB of opaque bytes per page. |
| Precomputed rgba strings from hex + strength | `color-mix()` in CSS | `color-mix()` is already used in `KIT_CSS` for hover states, so it is allowed; but for effect alphas the alpha is a validated number and the colour a validated hex, so computing in Node is more deterministic and avoids mixing support levels in generated output. |
| Fixed-position pseudo-element overlays | `background-attachment: fixed` on `body` | Never for the effects: mobile browsers ignore `fixed` attachment, and a scrolling body background cannot hold a viewport-anchored vignette. |
| `text-shadow` for glow | `filter: drop-shadow()` on `body`/`html` | Never on the roots: MDN confirms a non-`none` `filter` makes the element the containing block for fixed/absolute descendants, which would break the catalogue's `position:fixed` viewer (`.viewer` in `render.mjs`). `drop-shadow` on a single heading is acceptable if a contour-following glow is ever needed. |
| Overlay `radial-gradient` vignette | `box-shadow: inset` on `body` | Only if you accept a document-height vignette that scrolls with content; the fixed overlay is viewport-anchored and one line. |
| `transform: translateY()` for the rolling scanline | Animate `background-position` | Only if you must keep the band inside the same pseudo-element as other layers; `background-position` repaints the full-screen layer every frame, `transform` is composited. |
| Static `mix-blend-mode: screen` on the glow layer | `filter: brightness()/contrast()` on the page | Never on the roots (containing block again) and worse for text legibility. |
| Generic constant keyframes + strength→duration | Per-theme `@keyframes` or `var()` inside keyframes | Per-theme keyframes multiply CSS by 21 and defeat the byte budget; `var()` in keyframes is a compatibility grey zone. Only revisit if a strength must change amplitude rather than speed. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Tailwind for the catalogue/effects pages | Existing project constraint; the mockups' Tailwind is the thing being shown, and the catalogue must degrade offline. Mockups keep their frozen CDN tags untouched (non-destructive constraint). | Hand-written CSS in the generator's constants, as today. |
| Sass / Less / PostCSS / any CSS preprocessor | Requires a toolchain and npm packages; the generator already composes CSS as JS template strings. | Template strings + exported constants in `scripts/lib/*.mjs`. |
| Effect libraries (animate.css, css-doodle, Houdini paint worklets, etc.) | npm dependencies; paint worklets need JS and aren't Baseline. | Platform CSS only. |
| SVG filter assets (`feTurbulence`, `<filter>` refs, data-URI SVG) | "No image assets" milestone rule; slow rasterisation; cross-engine variance. | Layered gradients. |
| Canvas / WebGL noise or shader effects | Require JS and per-frame work; the milestone is pure CSS with no JS. | Gradient grain. |
| `backdrop-filter` on full-page overlays | Expensive full-screen blur each frame, and it also forms a containing block. The small existing use on `.viewer` stays. | Plain rgba overlays. |
| `filter` / `transform` / `will-change: filter` on `html` or `body` | Verified MDN: those properties make the element the containing block for `position:fixed` descendants, silently breaking the viewer/overlays. | `text-shadow`/`box-shadow` on content selectors. |
| Animating `box-shadow`, `filter`, `width/height`, or `background-position` on full-screen layers | Repaint of the whole viewport every frame; the classic jank source. | Animate `opacity` and `transform` only. |
| `@property`-registered custom properties to animate effect values | Support/compat grey zone and unnecessary: strengths are resolved once per theme, not per frame. | Static values + constant keyframes. |
| New npm validators (ajv, zod) or test runners (jest, vitest) for effect schemas | Violates the zero-dependency constraint for ~60 lines of range/enum checks. | Hand-rolled checks in the `GRAMMAR`-as-data style + `node:test`. |
| Honouring `prefers-reduced-motion` in v2.1 | The milestone explicitly accepts this accessibility deviation (animations always run). | Record the deviation in the milestone context/README; do not silently add or silently omit the media query. Revisit as a later requirement. |
| `mask-image` / SVG masks for scanline shaping | Extra complexity and another asset-shaped dependency for a cosmetic win. | Scanlines as full-page low-alpha gradients. |

## Integrating with the existing zero-dep static stack

These are the concrete seams v2.1 touches (from repository inspection, 2026-12-09):

1. **`scripts/lib/themes.mjs` is the whole engine.** Extend it, don't fork it:
   - `TOKEN_KEYS`/`TOKEN_SPEC` (line 17/31) stay the 10-token contract; `effects` becomes an **optional sibling key** on each theme object, so the exact-set check in `validateTheme` (line 269) must treat `effects` as allowed-but-optional before validating its own exact-set per family.
   - Add `EFFECT_KEYS` (family → field order), `EFFECT_SPEC` (field → `{ kind: 'strength' | 'enum', values? }`) and `EFFECT_DEFAULTS` (neutral) next to `TOKEN_SPEC`. The same frozen-data style means the browser checker is still `JSON.stringify(...) + fn.toString()` (the `THEME_GRAMMAR_JS` pattern at line 209).
   - Extend `renderDeclarations` (line 688) or add a sibling `renderEffectDeclarations` emitted inside the same `renderThemeBlock` (line 692), so `renderThemeCss` (line 707) stays the single theme-stylesheet source.
   - **Weight control:** non-preview pages need only the `:root` defaults plus their own theme block. Add an option to `renderThemeCss` (e.g. `{ only: themeKey }`) rather than shipping all 21 theme blocks per page. `theme-preview.html` keeps the full set because its switcher needs them all.
2. **Every generated page needs the effect layer.** Today `renderThemeCss` is consumed only by `theme-preview.mjs` (line 952). The page renderers live in `render.mjs`, `variants.mjs`, `components.mjs`; the artifact map in `artifacts.mjs` (`expectedArtifacts`, line 59) enumerates them. Plan for one shared `EFFECT_LAYER_CSS` constant + one shared function that returns the theme block(s), imported by each page renderer so there is exactly one declaration site (the `SHARED_LINK_CSS` precedent from v2.0). Variants pages also need `data-theme="<theme key>"` on `<html>` so their own theme's effects apply; other pages rely on the `:root` default (`imperial_ui`).
3. **Existing test pins will legitimately need superseding.** `theme-preview.test.mjs` line 398 asserts `KIT_CSS` contains no `box-shadow`, `filter:`, `linear-gradient`, `transition:` or `animation:`, and line 386 forbids `rgb()/hsl()` in `KIT_CSS`. Do **not** weaken those pins in place: keep `KIT_CSS` token-pure and put effect CSS in a separate exported constant (e.g. `EFFECT_LAYER_CSS`) with its own pins (no `url(`, no `filter` on `html/body`, only `--kd-*` vars, only `opacity`/`transform` animated).
4. **Validation gate.** `validate.mjs` buckets theme errors as `THEME-01..04` in a fixed published order (lines 518–555). Recommendation: teach the token check to split `effects` first, then report effect failures under a **new `THEME-05-invalid-effect` bucket appended last** (appending preserves the fixed order; reusing `THEME-01` would silently broaden its meaning). The `ThemeError` message must name theme, family and field, matching the existing `theme "<key>" token "<name>": expected …` shape.
5. **Browser-side checker (editor/preview).** If the token editor or token strips are to validate/display effects, ship `EFFECTS_GRAMMAR_JS` built from the same data and the same pure checker source, exactly like `THEME_GRAMMAR_JS`/`THEME_CONTRAST_JS`. No new browser code beyond that.
6. **`.nojekyll` Pages deploy.** Effects are inline CSS in generated pages; nothing new to serve, no MIME types, no asset paths. The only Pages-relevant risk is page weight (a few KB per theme block), which the byte gate makes visible.

## Validating bounded effect parameters in zero-dep Node (recommended contract)

- **Shape first, exact-set per family.** `effects` (optional) must be a plain object (`isPlainObject`, already in `themes.mjs` but not exported). Its keys must be exactly a subset of the known families; each present family must be a plain object whose keys are exactly a subset of that family's known fields. Unknown family/field → error (typos must fail loudly, same as tokens).
- **Neutral defaults for absent fields.** `EFFECT_DEFAULTS` is frozen (`{ box: { style: 'plain', shadow: 0, corner: 'theme' }, crt: { scanlines: 0, glow: 0, bloom: 0 }, grain: { noise: 0 }, vignette: { strength: 0 }, motion: { flicker: 0, roll: 0, pulse: 0 } }`). Merge is engine-internal and never mutates authored data.
- **Strengths:** accept only `typeof v === 'number'`, `Number.isFinite(v)`, `0 <= v <= 1`, and `v === round2(v)` (at most 2 decimals, using the already-exported `round2`). Reject strings (`"0.5"`), booleans, `null`, `NaN`, `Infinity`, `-0.1`, `1.01` and `0.30000000000000004`. Reject, never clamp or coerce: same philosophy as tokens ("reject, never sanitise").
- **Enums:** closed frozen arrays, compared with `includes` (exact case-sensitive match); anything else is an error naming the allowed set.
- **Canonical emission:** always iterate the frozen key order (never `Object.keys` of authored data), format strengths with `round2`, assemble rgba/blur strings from validated numbers only. Two renders, shuffled JSON key order, and CRLF/BOM inputs must produce byte-identical CSS (the existing determinism test pattern in `themes.test.mjs`).
- **Injection canaries:** effect values are numbers/enums only, so a canary like `"0.5; } body { display:none }"` fails on `typeof` before any CSS assembly. Test it explicitly.
- **`node:test` coverage:** one table per family of valid/invalid inputs, enum exhaustiveness (every allowed enum renders deterministically), strength edges (0, 1, 0.5, 2-decimal boundaries), idempotence of canonicalisation, and a "zero effects emits nothing" pin.

## Determinism and browser caveats (what is and isn't a contract)

- **Byte determinism is the contract; pixels are not.** `generate --check` compares generated text. Gradient rasterisation, blend-mode results, subpixel antialiasing and animation frame timing vary by browser, GPU, DPI and zoom. Do not add screenshot/pixel baselines; keep visual results as browser UAT evidence (existing project practice).
- **`filter`/`backdrop-filter`/`transform` on an ancestor forms a containing block for fixed descendants** (verified MDN, "Layout and the containing block"). This is the single most likely way to silently break the catalogue's fixed viewer and full-page overlays. Enforce with a test that the effect CSS never sets those on `html`/`body`.
- **`mix-blend-mode` creates a stacking context and blends with the backdrop** (verified MDN). Keep it on one static overlay layer, never animated full-screen. `background-blend-mode` has no such page interaction and is preferred for compositing layers within one element.
- **Pseudo-element overlays:** `position:fixed; inset:0` (or `top/right/bottom/left:0` for maximum reach); `pointer-events:none` mandatory; no layout impact; `<dialog>` and fullscreen elements are in the top layer above them, which is desirable (reader drawer stays crisp). Fullscreening the viewer wrapper hides body-level overlays (fullscreen renders only the element's subtree) — acceptable, note it in UAT.
- **`.viewer` already has `z-index:50`** (`render.mjs` line 218). Decide deliberately whether the effect overlay sits above it (tints the iframe preview) or below (crisp preview); recommend below interactive chrome.
- **Performance rules:** static gradient layers are painted once and are cheap. Animated layers must only animate `opacity`/`transform`; cap at 2–3 overlay pseudo-elements; no `will-change` on everything.
- **Print and forced colors:** add `@media print { … overlays display:none }` and consider `@media (forced-colors: active)` suppression; fixed overlays otherwise repeat or wash out printed output.
- **`prefers-reduced-motion`:** deliberately ignored in v2.1 (milestone decision). Document the deviation; do not add the query by accident.

## Stack Patterns by Variant

**If a theme has no `effects` object (all 21 today):**
- Emit the neutral defaults; the page must be byte-identical to a theme with explicit zeros.
- Because every field defaults, authoring can start with one theme and grow.

**If a page has its own theme (`variants.html`):**
- Set `data-theme="<key>"` on `<html>` and inline only that theme's block (`renderThemeCss(..., { only })`), so its own effects apply.
- Root `index.html` / `components.html` have no theme: inline the `:root` default block (`imperial_ui`) only.

**If `theme-preview.html`:**
- Keep the full 21-block stylesheet (switcher requirement) and add Effects demo sections per family plus token-strip rows for effect values.
- Keep effect CSS in `EFFECT_LAYER_CSS`, separate from `KIT_CSS`, so existing purity pins survive.

**If a strength is 0:**
- Emit nothing for that effect (no layer, no shadow, no keyframes reference). Avoid dead CSS in every page.

## Version Compatibility

| Component | Compatible With | Notes |
|-----------|-----------------|-------|
| `repeating-linear-gradient`, `radial-gradient`, `linear-gradient` | All browsers the project targets | Baseline widely available; no prefix needed. |
| `conic-gradient` / `repeating-conic-gradient` | Chromium/Firefox/Safari modern | Baseline widely available (MDN); optional, only if grain uses it. |
| `mix-blend-mode`, `background-blend-mode` | All modern browsers | Baseline widely available; `mix-blend-mode` creates a stacking context (MDN). |
| `filter`, `backdrop-filter` | All modern browsers | Baseline widely available; both form a containing block for fixed descendants (MDN) — roots must stay unfiltered. |
| `text-shadow`, `box-shadow`, `border-radius`, `border-style` | Universal | No caveats. |
| `@keyframes`/`animation` | Universal | Animate only `opacity`/`transform` on full-page layers. |
| `calc(var(--kd-radius) * 3)` | Universal | Length × number is supported; keeps corner scaling unit-agnostic. |
| `inset` | 2021+ | Optional shorthand; `top/right/bottom/left` is the conservative spelling if desired. |
| Node.js | 18 floor; 22.18+/24/26 canonical (local v26.13.1) | No new built-ins required; `node:test`, `parseArgs`, `fs/promises` already used. |

## Sources

- MDN `filter` (https://developer.mozilla.org/en-US/docs/Web/CSS/filter) — Baseline widely available; function list; verified 2026-12-09 — HIGH
- MDN `mix-blend-mode` (https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode) — Baseline widely available; blends with backdrop; creates stacking context; formal syntax excludes `plus-darker` from `<blend-mode>`; verified 2026-12-09 — HIGH
- MDN `conic-gradient()` (https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/conic-gradient) — Baseline widely available; checkerboard pattern via `background-size`; verified 2026-12-09 — HIGH
- MDN `repeating-linear-gradient()` (https://developer.mozilla.org/en-US/docs/Web/CSS/gradient/repeating-linear-gradient) — Baseline widely available; repeat length = first-to-last color stop; verified 2026-12-09 — HIGH
- MDN "Layout and the containing block" (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Display/Containing_block) — `filter`, `backdrop-filter`, `transform`, `perspective`, `rotate`, `scale`, `translate`, `will-change`, `contain: paint`, `content-visibility: auto` form a containing block for fixed/absolute descendants; verified 2026-12-09 — HIGH
- Repository inspection (local, 2026-12-09): `scripts/lib/themes.mjs` (GRAMMAR line 63, checkToken 113, THEME_GRAMMAR_JS 209, round2 368, renderDeclarations 688, renderThemeCss 707), `scripts/lib/theme-preview.mjs` (KIT_CSS 116, editor 494, renderSection 523, theme CSS 952), `scripts/lib/theme-preview.test.mjs` (pins 386/398), `scripts/lib/validate.mjs` (THEME-01..04 buckets 518–555), `scripts/lib/artifacts.mjs` (expectedArtifacts 59), `scripts/lib/render.mjs` (`.viewer` fixed + `backdrop-filter` 218), `.planning/PROJECT.md` (v2.1 milestone, constraints), `.planning/STATE.md` (decisions, gate) — HIGH
- Project decision record: `prefers-reduced-motion` deliberately ignored in v2.1 (accepted accessibility deviation, milestone context) — project source, not a platform default.

---

*Stack research for: v2.1 Theme Effects (kracked_designs)*
*Researched: 2026-12-09*
