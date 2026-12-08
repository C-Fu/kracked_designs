# Feature Research

**Domain:** Per-theme visual effects (box styling, CRT phosphor, grain/vignette, motion) for a zero-dependency, pure-CSS design-system catalogue on GitHub Pages
**Researched:** 2026-12-09
**Confidence:** MEDIUM overall — repo-integration claims are HIGH (inspected `themes.json`, `scripts/lib/themes.mjs`, `theme-preview.mjs`, `variants.mjs`, the artifact gate); external accessibility claims are HIGH (W3C/MDN); aesthetic parameter ranges are MEDIUM (derived from CRT emulator conventions + legibility reasoning, not user-tested on this repo).

**Complexity key:** LOW = static CSS/data or a few pure lines · MEDIUM = edge cases, cross-file wiring, or 21-theme authoring judgement · HIGH = cross-cutting or scope risk.

## Milestone Focus (v2.1 Theme Effects)

This document covers only the **new** surface: a structured `effects` object per theme in `themes.json` (box, CRT, grain/vignette, motion) validated like tokens, engine-rendered effect CSS alongside the `--kd-*` blocks, global pure-CSS effect layers on every generated page, and the Effects section + parameter rows on `theme-preview.html`.

Already built and treated as fixed infrastructure (not re-researched): the 10-token engine and 21 authored themes (v1.4), the theme-preview kit + `#theme/<key>` switcher (v1.4), contrast badges and the live token editor (v2.0), the reader drawer, variants pages, component index, catalogue viewer and the `validate --strict` / `generate --check` gates.

The product question is: *does each theme express its character as a material (screen, paper, panel, HUD) rather than as a sticker applied to a colour palette — and does it stay readable and safe at every strength?*

---

## Feature Landscape

### Table Stakes (Users Expect These)

"Users" here are three at once: the author tuning the 21 themes, a visitor comparing them on the preview page, and an AI consuming the repo as a design-system reference. All of these must exist for the milestone to be honest.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| `effects` schema with exact-set validation and neutral defaults per family | Without a contract, effects become ad-hoc CSS that drifts; absent fields must mean "no effect", not "undefined CSS var" | MEDIUM | Extends the `themes.mjs` exact-set/token-grammar pattern. Per-family sub-objects (`box`, `crt`, `grain`, `vignette`, `motion`), 0..1 numbers and closed enums, unknown keys rejected, named codes (`EFFECT-01..`) in the existing `validate --strict` order |
| Deterministic effect CSS rendering inside the existing theme blocks | Every artifact is byte-gated; effects must be as deterministic as tokens (manifest order, LF, no timestamps) | MEDIUM | Emit `--kd-effect-*` custom properties from `renderThemeBlock()` alongside the ten `--kd-*` lines, plus `:root` fallback from `defaultTheme`. Never inject effect CSS at runtime |
| Static global effect layers on every generated page | The milestone's point: effects are part of the page material, not a preview-only toy | MEDIUM | One shared CSS block composed like `SHARED_LINK_CSS`; fixed pseudo-element overlays with `pointer-events:none`, z-index below the native `<dialog>` top layer, capped at 3–4 layers |
| Per-page theme identity wiring | Effects can only be per-theme if each page declares its theme | MEDIUM | `theme-preview.html` already sets `data-theme`. **Variants pages currently have no theme association at all** (`variants.mjs` emits plain `<html lang="en">` with its own `BASE_CSS`) — each must gain `data-theme="<folder>"` and the engine CSS, which changes all 21 pages. Root `index.html` / `components.html` fall back to `imperial_ui` |
| Box style family: at least `none`, `hard`, `bevel` | Box treatment is the most readable, most identity-bearing effect; it communicates "panel", "terminal key", "paper card" | LOW–MEDIUM | Bounded selector set (buttons, inputs, tables, pre/blockquote, card-ish surfaces), never `*`. Bevel = dual inset highlight/shade with `color-mix` against the theme's own tokens, light source always top-left |
| Static grain (noise texture) | The cheapest material signal: paper, film, broadcast, dust | LOW | One `feTurbulence` SVG data-URI tile (128–256px), repeated, opacity only. Rasterized once per tile by the browser |
| Vignette | Frames the page and sells "screen" or "photo" depth for almost no cost | LOW | One `radial-gradient` overlay; alpha capped by background luminance |
| CRT scanlines | The signature of every screen-like theme (IRIX, telemetry, rack, imperial, Wipeout) | LOW | `repeating-linear-gradient` with 2–4px period, alpha ≤ 0.15, hard stops |
| CRT glow (phosphor light) | Scanlines alone read as "blinds"; glow reads as "phosphor" | MEDIUM | Two tight `text-shadow`/`box-shadow` layers (bright tight + faint wide) tinted by `--kd-accent`, plus a very low-alpha radial screen tint. **No** `filter: blur()` on containers (cost + text softness) |
| Motion family: `flicker`, `roll`, `pulse` with hard safety caps | Milestone requires it; running always makes safety a schema responsibility | MEDIUM | See safety rules below. Transform/opacity only, thin areas only, ≤ 0.5 Hz, opacity swing ≤ 0.05, never saturated red |
| All 21 themes' effects authored | Data is the deliverable; the engine is worthless with no design language in it | MEDIUM | Sparse, identity-led assignment (one signature family per theme, ≤ 3 families active). Cross-check against each theme's README material language |
| Effects demonstration section + parameter rows on the preview | How the author compares and the visitor sees what the parameters mean | MEDIUM | Needs an **isolation harness**: the global layers cannot demonstrate one family at a time, so demo containers must scope local variable overrides |
| `validate --strict` + `generate --check` green, byte baseline re-recorded | Every artifact's bytes change; the accepted diff must be reviewed exactly like v2.0's baseline process | MEDIUM | Re-record only after the diff is explainable (source-commit-only changes plus the new effect blocks) |

### Differentiators (Competitive Advantage)

Not required to ship the milestone, but these are what make it feel authored rather than generated.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Safe-range render caps: `0..1` authoring scale mapped to per-family CSS maxima | `1.0` can be a showpiece and still legible; the parameter is expressive, the engine is the adult | LOW | Caps as engine data (e.g. scanline alpha ≤ 0.15, grain ≤ 0.08, vignette ≤ 0.25, glow blur ≤ 10px, motion Δ ≤ 0.05). Single source for the preview's help copy |
| Legibility budget validator | Effects can silently destroy the contrast the token gate just proved; this repo's brand is honest gates, not vibes | MEDIUM–HIGH | Composite the worst-case overlay α over `text` and `background`, then re-run the existing `contrastRatio`/`MATRIX` math; require AA still holds. Depends on v2.0's shared engine math |
| Theme-aware effect colouring | Glow in the theme's accent, grain tinted by its text, vignette derived from its background reads as one material; hardcoded black/white reads as a sticker | LOW | Everything already has a `--kd-*` source; no new palette |
| Effect-signature validation: warn on duplicate vectors and on >3 active families | Keeps 21 themes distinguishable by construction instead of by taste alone | LOW–MEDIUM | Compare rounded parameter vectors between themes; warning-only (not a blocking gate) |
| Animated film grain | Real grain moves; static noise reads as a dirty screen | MEDIUM | `steps(8–12)` background-position or small-element transform at 8–12 fps. Paint cost is the risk; keep the tile small and the layer isolated |
| Phosphor tint enum (`green` / `amber` / `white` / `theme`) | Period-correct CRT identity (P1 green, P3 amber) without touching the token palette | LOW | Tint overlay α 0.01–0.03 only; `theme` derives from accent |
| Curvature *hint* (corners + edge shading, never content warp) | Sells "tube" honestly within pure CSS | LOW–MEDIUM | Overlay `border-radius` 10–24px + inset edge shadow + stronger corner vignette. Real barrel distortion is an anti-feature |
| CSS-only motion pause (`:hover`/`:focus-within` or a `details` toggle) | An accessibility escape hatch that does **not** reintroduce `prefers-reduced-motion`; satisfies the spirit of WCAG 2.2.2 under the accepted deviation | LOW | `animation-play-state` is pure CSS |
| Effect editing in the token editor | The v2.0 editor architecture (page memory, engine validation, reset/export) extends naturally to effect parameters | MEDIUM | Optional in v2.1; page memory only, never writes `themes.json`/URL |
| Texture enum beyond noise (`paper`, `grid`, `dots`) | Blueprint wants a grid, Harry Potter wants paper fibre; noise alone makes every theme the same material | LOW–MEDIUM | Enum selects a data URI; all still bounded by the same opacity cap |

### Anti-Features (Commonly Requested, Often Problematic)

These look like authenticity and behave like damage. Document them so they are not re-added.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Real barrel/curvature distortion of page content | It is the single most "CRT" thing in emulators | Requires SVG `feDisplacementMap`/WebGL (not pure CSS on text), blurs and bends text, causes nausea and breaks hit targets | Corner-radius + edge shading + vignette *hint* only |
| `backdrop-filter` frosted overlays | Trendy "glass" look | Expensive on large areas, creates a containing block that breaks `position:fixed` descendants, inconsistent support | Plain low-alpha gradient overlays |
| Neumorphism as a global box style | Soft UI looks tactile in screenshots | Structurally low contrast: controls blend into the background, focus states vanish, text fails AA. Multiple sources converge on this | `bevel`/`hard` with a real border and an accent cue for interactivity |
| Strobe / flicker faster than 3 Hz, saturated-red flashes, large-area luminance swings | "Flicker feels CRT" | Seizure risk. WCAG 2.3.1 applies **regardless** of the reduced-motion decision; the accepted deviation covers 2.2.2/2.3.3, not the flash threshold | Schema-capped motion: ≤ 0.5 Hz, opacity Δ ≤ 0.05, no red, thin areas |
| Animating `filter`, `box-shadow` or full-screen `background-position` at 60 fps | Easiest way to write a "glow pulse" | Continuous repaint of a full-screen layer: jank, battery drain, dropped frames on mobile | Animate `opacity`/`transform` on small layers only |
| Per-element effect classes or a JS effect engine | Precise, inspectable control | Violates the milestone architecture ("broad selectors + pseudo-element overlays, no per-element classes"), diverges with JS off, invites drift | Theme custom properties consumed by one shared stylesheet |
| Effects inside the mockup iframes / editing mockup HTML | Uniform look everywhere | Violates the non-destructive constraint; mockups are frozen | Parent-page layers only; document that mockups keep their own look |
| RGB channel shift / chromatic aberration on text | Retro-authentic in shaders | Headache-inducing and unreadable at UI text sizes | Skip, or a decorative edge-only treatment at tiny alpha |
| Full-screen `invert()` / `hue-rotate()` "dark mode" | One-line dark mode | Fights the token contrast gate, destroys per-theme identity, inverts images | The 21 authored token sets already solve this |
| Stacking 5+ overlay layers | "More layers = more authentic" | Paint cost and a muddy, grey result; each layer eats contrast budget | 3–4 layers max: scanlines, grain, vignette, one motion element |
| Sound effects | Immersion | Unexpected audio; autoplay restrictions; not pure visual CSS | Never |
| Cursor trails / mouse-follow spotlight | Playful | Requires JS, causes motion sickness, distracts from the catalogue's content | Static ambient effects |
| Burn-in ghost text | Authentic CRT wear | Reads as a rendering bug, not a design; looks permanent | Skip |
| High-alpha scanlines over body text | Strong CRT look | 12–16px text collapses at α > ~0.06 | Background-layer only, or α ≤ 0.06 over text |

---

## Effect Family Deep-Dive (what "authentic" means numerically)

These ranges are the opinionated recommendation for v2.1. They are the values a `0..1` strength should map onto at its cap. Numbers are MEDIUM confidence (emulator conventions + legibility reasoning); the *shape* of each recommendation is the HIGH-confidence part.

### CRT phosphor

Sources of authenticity in the reference implementations (cool-retro-term's effects panel; Lottes' CRT shader): scanline beam width, bloom/halation, shadow mask, and curvature. For a UI catalogue, keep only the first two plus a hint.

| Sub-parameter | Recommended range | Notes |
|---------------|-------------------|-------|
| Scanline period | 2–4 CSS px, enum `fine`=2 / `medium`=3 / `coarse`=4 | Hard stops. <2px moirés at fractional DPR/zoom; >4px reads as window blinds. Non-integer scaling is a known artefact source in every CRT shader implementation |
| Scanline alpha | 0.04–0.15 (cap 0.15) | Applied to the background layer; if also over text, cap 0.06 |
| Glow | tight shadow 1–3px @ higher α + wide 4–10px @ low α, tinted by `--kd-accent` | Exponential-ish falloff via two shadows, not one huge blur |
| Bloom (screen tint) | radial accent tint α 0.01–0.04 (cap 0.05) | CSS cannot do true bloom (needs content duplication); this is an honest approximation, labelled as such |
| Phosphor tint | α 0.01–0.03, `green`/`amber`/`white`/`theme` | P1 green and P3 amber are the period-correct references |
| Curvature hint | overlay radius 10–24px + inset edge shade + corner vignette | Never transform content |

**Gimmick boundary:** scanlines + a hard black vignette + no glow reads as "blinds"; glow with no scanlines reads as "neon". The pair is what reads as phosphor. A shadow mask / RGB subpixel pattern at UI scale is a gimmick (unreadable, moiré) — skip.

### Box styling

| Style | What it is | When it is authentic | Gimmick boundary |
|-------|-----------|----------------------|------------------|
| `none` | No shadow, no extra border | Flat themes (metro), editorial themes | — |
| `flat` | 1px border only | Blueprint, financial, executive | — |
| `hard` | Solid offset shadow 2–4px, no blur, text or accent colour | Brutalist, editorial, HUD labels, Wipeout | Offset > 6px or on every element → cartoon |
| `bevel` | Dual inset 1–2px: light top-left, dark bottom-right | Terminal keys, rack panels, imperial console, appliances | Pure white/black highlights → plastic costume; bevel on every element → Windows 95 cosplay |
| `soft` | Blurred ambient 8–16px, low alpha | Modern/consumer themes only | As the only depth cue → neumorphism's failure |
| `inset` | Pressed well | Inputs only | On buttons at rest → looks disabled |

`corner` enum `inherit` (use `--kd-radius`) / `square` / `soft` / `pill` with documented precedence over `--kd-radius` inside the effect layer only. `radius` remains the token; `corner` never rewrites it.

### Grain & vignette

| Sub-parameter | Recommended | Notes |
|---------------|-------------|-------|
| Grain intensity | opacity 0.02–0.08 (cap 0.10) | Plain alpha first; `mix-blend-mode: overlay/soft-light` only if tested on both light and dark themes and isolated |
| Grain size | `baseFrequency` fine 0.8–0.9 / medium 0.5–0.7 / coarse 0.25–0.4 | Coarser for paper themes, finer for screens |
| Grain motion | 8–12 fps stepped jitter | Optional; static grain is 90% of the look at 10% of the cost |
| Vignette | edge α 0.08–0.25 (cap 0.25; light themes ≤ 0.18) | Tint from the theme background, not pure black, on light themes |
| Combined overlay budget | ≤ 0.10 effective α over any text region | This is the legibility invariant the validator should enforce |

### Motion

| Style | Safe recipe | Hard cap |
|-------|-------------|----------|
| `flicker` | Irregular keyframe percentages, opacity 1 ↔ 0.97–0.99, 3–8s cycle | Frequency ≤ 0.5 Hz; luminance Δ < 10%; no red |
| `roll` | One 1–2px line or a soft 60–120px band translating top→bottom, 8–14s linear, α ≤ 0.06 | Thin area only; `transform` only |
| `pulse` | Glow alpha breathing 0.02–0.06, 4–6s ease-in-out | Opacity/`text-shadow`-free implementation (animate a tinted layer's opacity) |

**Why the caps are not optional:** `prefers-reduced-motion` is deliberately ignored in v2.1 (accepted deviation), so the only remaining protection is the parameter bounds themselves. WCAG 2.3.1's flash threshold is independent of reduced motion and must still be respected: no more than three general flashes per second, and flashes below the general/red thresholds. The safest design is to stay an order of magnitude below it (≤ 0.5 Hz, small amplitude, no saturated red, no large-area oscillation). Nausea (vestibular) risk comes from large-area, fast, or jittery movement — thin, slow bands avoid it.

---

## Intensity Scale Design (keeping 21 themes distinguishable and readable)

1. **`0..1` is an authoring scale, not a rendering scale.** The engine maps it through per-family caps (above). This is the single most important decision: it lets `1.0` mean "as strong as this repo will ever go" without letting any theme become unusable.
2. **Semantic stops for authors:** `0` off · `0.25` whisper · `0.5` character · `0.75` strong · `1.0` showpiece. Document them in the preview's parameter rows.
3. **One signature family per theme.** The mix, not the magnitude, is the identity: IRIX is scanlines+glow; Harry Potter is grain+vignette; imperial is bevel+scanlines; metro is flat; tape deck is grain+roll. Warn when a theme has 4+ active families (mud).
4. **Sparse distribution.** Most themes should sit ≤ 0.5; only 3–5 showpieces at 0.75–1.0. If everything is at 0.8, the scale carries no information and the page is uniformly noisy.
5. **Zero is an identity.** `metro_ui` legitimately has no effects; flatness is its character. Do not penalise it in a "distinguishability" check.
6. **Readability invariant.** For every theme, the worst-case composited overlay must still leave every contrast-matrix pair at AA. If a showpiece effect fails, the cap (not the token palette) gives way.
7. **Duplicate-signature warning.** Two themes with near-identical rounded vectors are a design smell; warn, don't block.

Sketch of the vector (per theme): `box.style, box.strength, crt.scanlines, crt.glow, crt.bloom, grain.intensity, grain.size, vignette, motion.style, motion.intensity` → 10 values, comparable and displayable as rows.

---

## Feature Dependencies

```
effects schema + validation
    ├──requires──> themes.mjs exact-set / token-grammar pattern (existing, THEME-08/09)
    └──requires──> themes.json (existing data file)

effect CSS renderer
    ├──requires──> renderThemeCss / renderThemeBlock (existing, THEME-09)
    └──produces──> --kd-effect-* custom properties in every theme block

static global effect layers
    ├──requires──> effect CSS renderer (consumes the vars)
    ├──requires──> shared-CSS composition pattern (reader.mjs SHARED_LINK_CSS, existing)
    ├──requires──> artifact map + generate --check (existing, GEN-01)
    └──requires──> per-page data-theme wiring (NEW: all 21 variants pages currently have none)

preview Effects section + parameter rows
    ├──requires──> theme-preview.mjs sections and the KIT_CSS token-only invariant (existing, THEME-11)
    ├──requires──> #theme/<key> switcher (existing, THEME-12) and the token strip
    └──enhances──> isolation harness (new; global layers cannot be demoed per family)

legibility budget validator
    ├──requires──> MATRIX / contrastRatio / round2 (existing, THEME-15)
    └──requires──> effects schema (overlay alphas)

motion safety caps
    ├──requires──> effects schema
    └──conflicts──> honouring prefers-reduced-motion (accepted deviation; WCAG 2.3.1 still applies)

box corner modifier
    └──interacts──> --kd-radius token (existing) with documented precedence

byte-baseline acceptance
    └──requires──> all 24 HTML artifacts regenerated and the diff reviewed
```

### Dependency Notes

- **Effects schema requires the existing token-grammar pattern:** reuse the exact-set + character-ban + canonical-form discipline so effect values are injection-proof too (enums and bounded numbers are even simpler than tokens).
- **Global layers require per-page theme identity:** this is the least obvious dependency. `theme-preview.html` is the only page that sets `data-theme` today; variants pages have their own hand-rolled `BASE_CSS`. Effects on "every generated page" means adding the theme association to all 21 variants pages (and accepting their byte change), or the milestone quietly ships preview-only.
- **Preview Effects section requires the token-only invariant:** `KIT_CSS` is tested to declare no custom property and reference only `var(--kd-*)`. Effect CSS must therefore come from the engine (theme blocks) or a separately composed block, never be hand-written into `KIT_CSS`.
- **Legibility validator requires v2.0's shared math:** `MATRIX`, `contrastRatio` and `round2` are already exported to the page; compositing an overlay colour and re-measuring is a small pure addition, not a second implementation.
- **Motion conflicts with reduced-motion best practice:** the deviation is accepted, but the caps are what keep it defensible. A CSS-only pause control is compatible with the deviation and should be considered.
- **Box corner interacts with `--kd-radius`:** two sources of truth for corner shape. Precedence must be documented and tested, or themes will disagree with themselves.

---

## MVP Definition

### Launch With (v2.1)

- [ ] `effects` schema, neutral defaults, exact-set validation, named error codes — the contract everything else reads
- [ ] Deterministic `--kd-effect-*` rendering in the existing theme blocks (`:root` fallback + per-theme) — the data path
- [ ] One shared static effect-layer stylesheet applied to all generated pages, with per-page theme identity on variants pages and default fallback elsewhere
- [ ] Box: `none`/`flat`/`hard`/`bevel` + strength (corner modifier optional)
- [ ] Grain (static noise) + vignette with bounded strength
- [ ] CRT scanlines + glow with bounded strength
- [ ] Motion: `flicker`/`roll`/`pulse` with the hard caps above
- [ ] All 21 themes authored, sparse and identity-led
- [ ] Preview page: Effects section per family (isolated) + parameter rows in the token strip
- [ ] Legibility budget check + `validate --strict` green; baseline re-recorded and reviewed

### Add After Validation (v2.1.x)

- [ ] Animated film grain — once paint cost is measured on a long page
- [ ] Phosphor tint enum and texture enum (`paper`/`grid`/`dots`) — once the base families are proven
- [ ] Curvature hint — once scanlines+glow are accepted
- [ ] CSS-only motion pause control
- [ ] Effect editing in the token editor
- [ ] Duplicate-signature / active-family warnings

### Future Consideration (v2+)

- [ ] Effect presets export/import (page-memory JSON) — only if effects become an authoring tool
- [ ] Per-page effect opt-outs (e.g. the catalogue viewer suppressing grain over the iframe) — if UAT shows a need
- [ ] Reduced-motion-compliant mode toggle — only if the accessibility policy changes
- [ ] Shadow mask / RGB subpixel pattern — likely never; gimmick at UI scale

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Effects schema + defaults + validation | HIGH | MEDIUM | P1 |
| Deterministic effect CSS rendering | HIGH | MEDIUM | P1 |
| Global layers on every page + theme identity wiring | HIGH | MEDIUM | P1 |
| Box `hard`/`bevel` | HIGH | LOW–MEDIUM | P1 |
| Static grain + vignette | HIGH | LOW | P1 |
| Scanlines + glow | HIGH | LOW–MEDIUM | P1 |
| Motion with hard caps | MEDIUM | MEDIUM | P1 |
| 21 themes authored | HIGH | MEDIUM | P1 |
| Preview Effects section + parameter rows | HIGH | MEDIUM | P1 |
| Per-family render caps (`0..1` mapping) | HIGH | LOW | P1 |
| Legibility budget validator | HIGH | MEDIUM–HIGH | P1 |
| Theme-aware effect colouring | HIGH | LOW | P1 |
| Isolation harness for the preview | MEDIUM | MEDIUM | P2 |
| Animated grain | MEDIUM | MEDIUM | P2 |
| Phosphor tint / texture enums | MEDIUM | LOW | P2 |
| Curvature hint | MEDIUM | LOW–MEDIUM | P2 |
| CSS-only motion pause | MEDIUM | LOW | P2 |
| Signature duplicate / family-count warnings | MEDIUM | LOW–MEDIUM | P2 |
| Effect editing in the token editor | LOW–MEDIUM | MEDIUM | P3 |

**Priority key:** P1 = must ship in v2.1 · P2 = add once the base is proven · P3 = nice to have.

---

## Reference Feature Analysis

How the canonical retro-screen implementations decompose the same problem, and what to take from each.

| Capability | cool-retro-term | Lottes CRT shader | 98.css / NES.css style kits | Our approach |
|------------|-----------------|-------------------|------------------------------|--------------|
| Scanlines | Yes (scanline setting) | Yes, Gaussian scan beam (`hardScan`) | No | `repeating-linear-gradient`, 2–4px, α ≤ 0.15 |
| Bloom / glow | Bloom, glow line, ambient light | Bloom via multi-tap Gaussian (`bloomAmount`, `hardBloomPix/Scan`) | No | Two-layer accent shadow + radial tint (approximation) |
| Curvature | Screen curvature slider | `warpX`/`warpY` barrel warp | No | Hint only (corners + edge shade), never warp |
| Shadow mask | Frame shininess / RGB shift-adjacent | Full mask (`shadowMask`, `maskDark/Light`) | No | Skip (gimmick at UI scale) |
| Flicker / jitter | Flickering, jitter, horizontal sync | No | No | `flicker` capped ≤ 0.5 Hz, Δ ≤ 0.05 |
| Noise | Static noise | No | No | `feTurbulence` grain, static first |
| Box depth | Frame shininess | No | Bevel-heavy (Win98/NES) | `hard`/`bevel` with theme-derived tones |
| Lesson | Authenticity = many subtle layers + presets, most of which are too much for UI | Scanline + bloom are the core; warp is content damage | Bevel is characterful but must not erase affordance | Take scanline+glow+grain+vignette+bevel; cap everything; never warp |

Confidence: cool-retro-term's effects panel and Lottes' parameter list are verified from public sources (see Sources); the 98.css/NES.css characterisation is training knowledge (MEDIUM).

---

## Suggested Phase Slices (for the roadmapper)

Not prescriptive, but the dependency order above implies four natural phases:

1. **Engine & contract** — `effects` schema, defaults, validation codes, deterministic `--kd-effect-*` rendering, unit tests (pure, no page changes).
2. **Layers & data** — shared effect-layer CSS, per-page theme identity wiring, author the 21 themes, regenerate all artifacts, re-record the baseline.
3. **Preview & demonstration** — Effects section per family, isolation harness, parameter rows in the token strip.
4. **Safety & acceptance** — legibility budget validator, motion caps verification, browser UAT (filmstrip for first paint of effects), full gate.

---

## Sources

- W3C WAI — **Understanding SC 2.3.1: Three Flashes or Below Threshold** (general flash = opposing relative-luminance changes ≥ 10% with the darker image < 0.80; red flash definition; no more than 3 flashes per second): https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold — HIGH
- MDN — **Web accessibility for seizures and physical reactions**: https://developer.mozilla.org/en-US/docs/Web/Accessibility/Guides/Seizure_disorders — HIGH
- W3C WAI — **Technique C39: Using `prefers-reduced-motion`** (and the note that it is a *preference*, not a seizure guarantee): https://www.w3.org/WAI/WCAG22/Techniques/css/C39 — HIGH
- web.dev — **prefers-reduced-motion: Sometimes less movement is more** (vestibular disorder context): https://web.dev/articles/prefers-reduced-motion — HIGH
- MDN — **`<feTurbulence>`** (baseFrequency, numOctaves, stitchTiles): https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence — HIGH
- CSS-Tricks — **Creating Patterns With SVG Filters** (feTurbulence as a tiled data-URI background, rasterized once): https://css-tricks.com/creating-patterns-with-svg-filters/ — MEDIUM
- Libretro docs — **CRT Shaders** (scanline/mask/bloom families; integer scaling caveat for repeating effects): https://docs.libretro.com/shader/crt/ — HIGH
- Libretro glsl-shaders — **crt-lottes.glsl** parameter block (`hardScan`, `warpX/Y`, `maskDark/Light`, `bloomAmount`, …): https://github.com/libretro/glsl-shaders/blob/master/crt/shaders/crt-lottes.glsl — HIGH
- trmn.sh — **cool-retro-term feature overview** (effects panel: bloom, burn-in, static noise, jitter, glow line, curvature, ambient light, flickering, horizontal sync, RGB shift, frame shininess): https://www.trmn.sh/terminals/cool-retro-term — HIGH
- Multiple design sources on **neumorphism accessibility** (low contrast, controls indistinguishable from background, weak focus): https://ixdf.org/literature/topics/neumorphism, https://axesslab.com/neumorphism/, https://webflow.com/blog/neumorphism — MEDIUM (converging sources)
- Repository inspection (local, 2026-12-09): `themes.json` (21 themes, `defaultTheme: imperial_ui`, 10 tokens each); `scripts/lib/themes.mjs` (`TOKEN_KEYS`, `TOKEN_SPEC`, `GRAMMAR`, `renderThemeCss` emitting `:root` + `:root[data-theme="<key>"]` blocks); `scripts/lib/theme-preview.mjs` (`SECTION_ORDER` with 16 sections, `KIT_CSS` token-only invariant); `scripts/lib/variants.mjs` (variants pages have **no** theme engine CSS and no `data-theme`); `generate --check` covering 26 artifacts — HIGH
