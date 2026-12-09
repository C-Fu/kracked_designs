# Feature Research

**Domain:** Two coupled surfaces for a static, zero-dependency design-system catalogue on GitHub Pages: (1) one theme vocabulary across every generated page, and (2) a CSS-only CRT curvature effect parameter.
**Researched:** 2026-12-09
**Confidence:** MEDIUM overall. Repo-integration claims are HIGH (inspected `scripts/lib/themes.mjs`, `render.mjs`, `reader.mjs`, `variants.mjs`, `components.mjs`, `themes.json`, `.planning/PROJECT.md`, `.planning/STATE.md`). CRT-technique claims are MEDIUM-HIGH (multiple independent CSS CRT implementations agree; none is an official spec). Noticeability ordering and aesthetic ranges are MEDIUM-LOW (reasoned from visual salience and contrast math, not user-tested on this repo).

**Complexity key:** LOW = static CSS/data or a few pure lines · MEDIUM = edge cases, cross-file wiring, or 21-theme authoring judgement · HIGH = cross-cutting or scope risk.

## Milestone Focus (v2.2 Unified Themes)

This document covers only the **new** surface:

- **THEME-13** — every page adopts the engine's `--kd-*` vocabulary; the legacy `--bg/--panel/--line/--text/--dim/--accent/--accent-2/--radius/--mono/--sans` root block is deleted; all pages follow the `pageTheme` policy (variants → own theme, root/components → default, preview → all 21).
- **EFFECT-07** — a `crt.curvature` effect parameter (validated, capped, complete per-theme blocks) rendered as a CSS-only curvature illusion: rounded screen mask, edge darkening, inner highlight over the overlay stack. No filters/transforms on ancestors, no image assets.

Already built and treated as fixed infrastructure (not re-researched): the 10-token engine and 21 authored themes (v1.4); the effects vocabulary, caps, `EFFECTS_CSS` layer, `pageTheme()` seam and preview effect rows (v2.1); the reader drawer, variants pages, components filter, catalogue viewer; `validate --strict` / `generate --check` gates and the SHA-256 baseline process.

The product questions are: *does one vocabulary make every surface feel like the same product?* and *does curvature read as a tube or as a sticker?*

---

## Direct Answers

### What a unified vocabulary buys a visitor

1. **No costume changes between surfaces.** Today the catalogue, the variants pages, the components index and the reader drawer each carry their own hard-coded dark palette (`--bg:#0e1013 …`), while only `theme-preview.html` speaks `--kd-*`. A visitor crossing catalogue → variants → drawer → preview sees four slightly different products. One vocabulary makes them one product.
2. **The theme is legible before the mockup opens.** On a variants page, the chrome itself can wear that theme's accent, radius, fonts and background. The page becomes a preview of the theme, not just a list of it.
3. **Readability is engineered, not incidental.** `--kd-*` values come from a set that passes the engine's contrast gate and has a contrast matrix. The legacy palette was never gated. Unifying means muted text, focus rings and badge labels inherit that discipline everywhere.
4. **Predictable affordances.** Links, primary actions, focus rings and status badges look and behave the same on all 24 artifacts, so the visitor re-learns nothing per page.
5. **Colour and character agree.** v2.1 already applies a theme's effects through `pageTheme()`. Until the colours come from the same theme object, a CRT-flavoured page can carry scanlines over a palette that belongs to a different theme. Unification makes effect and palette one decision.
6. **Shareable identity.** A deep link to a variants page or the preview shows the theme in the chrome, so the recipient sees which theme they got before interacting.

### What makes curvature feel like a real CRT instead of a gimmick

- **A stack of small, restrained defects, not one loud filter.** Independent CRT implementations converge on the same recipe: rounded screen shape, edge falloff, faint glass highlight, scanlines, glow, vignette. Convincing versions use four or five of them and keep each subtle.
- **Shape + light falloff is the curvature.** CSS cannot bend content. Every credible implementation fakes the tube with an **elliptical corner radius (wider than tall)** plus **inset shadow / radial darkening at the edges**, and optionally a **specular highlight** offset toward the top-left. True barrel distortion needs a shader.
- **Restraint is the realism.** Exaggerated fisheye, heavy chromatic aberration, full-panel flicker and power-on/off animations read as arcade kitsch and cost legibility. At page scale, the effect must be almost subliminal: the visitor should feel the screen, not see the effect.
- **It must not fight the content.** The overlay is `pointer-events:none`, never clips, never blurs text, never intercepts the back link in the corner. A curvature that makes text harder to read is a failed effect no matter how authentic it looks.

### What a visitor notices first when the migration half-breaks

Reasoned ordering (see the failure-signature table for causes and detection):

1. **Luminance breakage** — black-on-dark text, vanished borders, default blue links (legacy block deleted while consumers remain). The page reads as *broken*.
2. **Wrong accent** — the most saturated, most identity-bearing token; links, buttons, badges and focus rings immediately say "this is not this theme".
3. **Mismatched surface/border** — cards blend into the page, hierarchy flattens; large-area but often low-contrast by design, so it can be subtle or catastrophic depending on luminance.
4. **Unreadable muted text** — barely noticed at a glance, but it is the first thing that fails the moment someone reads a caption, meta line or paragraph. It is the most damaging common failure.
5. **Invisible focus ring** — only keyboard users see it, but it is a hard accessibility failure.

The fix order is not the notice order: unreadable muted text and invisible focus should be fixed first because they block use even though they are noticed later.

---

## Feature Landscape

### A. Unified theme vocabulary (THEME-13)

#### Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Every generated artifact resolves its full 10-token set from the engine (`--kd-*` only) | One vocabulary is the milestone's point; a page with a private palette is a second design system | MEDIUM | Four private `:root` blocks exist today: `render.mjs` (root catalogue), `components.mjs`, `variants.mjs`, and `reader.mjs` (drawer). `theme-preview.html` is already `--kd-*`. All four must go, each page receiving one engine block |
| Legacy block deleted with **zero remaining references** | A shim that stays is two vocabularies forever; deletion is only safe when nothing reads the old names | LOW–MEDIUM | Add a pin (grep/test) that no generated artifact contains `var(--bg)`, `var(--panel)`, `var(--line)`, `var(--dim)`, `var(--accent-2)`, `var(--mono)`, `var(--sans)`. This is the strongest single guard against a half-broken migration |
| Semantic mapping audited, not a mechanical rename | `--panel` is a card surface; `--kd-surface` also styles controls; `--dim` sometimes means secondary text, sometimes disabled/border | MEDIUM | Map by role: page → `background`, card/panel → `surface`, hairline → `border`, body → `text`, secondary → `text-muted`, link/primary → `accent`, focus/secondary → `accent-alt`, shape → `radius`, type → `font-sans`/`font-mono` |
| Every page follows the `pageTheme` policy | Otherwise the vocabulary is adopted but identity is random | LOW | variants → own theme; root/components → `defaultTheme` (`imperial_ui`); preview → all 21. `pageTheme()` already exists; this is data wiring, not new logic |
| Reader drawer follows the page theme | The drawer is the largest surface a visitor reads; a hard-coded dark drawer on a light theme is the most obvious "pasted-in" panel | MEDIUM | Migrate drawer chrome (header, close, TOC, search, mark) and keep markdown content semantically styled. `--mono`/`--sans` map to `--kd-font-mono`/`--kd-font-sans` |
| Hard-coded colour literals removed or token-derived | They break exactly when the theme changes luminance (light themes exist: `gundam_ui` is white) | MEDIUM | Example: `color:#0e1013` on the pressed filter tag in `render.mjs`. Also white/black alpha overlays, shadows and highlights that assume a dark page |
| Contrast preserved for the **real page pairs** | The engine gate covers the kit's pairs, not the catalogue's (badge on surface, muted on background, focus on surface, label on accent) | HIGH | Reuse the exported `contrastRatio`/matrix math; ledger each page's pairs against the same thresholds. Light themes are the stress cases; the v2.1 residual is already pinned and may not be re-thresholded |
| Determinism and drift gates stay green | No build step; committed artifacts are the product | MEDIUM | `validate --strict` 0/0, `generate --check` 26/26, `catalogue.json`/`components.json` byte-identical, one reviewed baseline re-record |
| Effects and colours come from the same theme object | A split would tint the effect with the wrong palette | LOW | `pageTheme()` already supplies both; unification closes the loop |

#### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Theme personality on catalogue chrome | Opening `gundam_ui`'s variants page feels like `gundam_ui` before the mockup loads; teaching value is high | LOW–MEDIUM | Accent, radius and fonts from that theme on nav, badges, tables |
| Per-theme typography on chrome | `--kd-font-sans`/`--kd-font-mono` carry each theme's type character into navigation and code | MEDIUM | Mockup fonts are loaded only inside mockups; catalogue pages must keep honest fallback stacks and never use a display face for body copy |
| Reader drawer in theme | Continuous identity page → drawer → mockup | MEDIUM | Same migration as table stakes but the highest-visibility payoff |
| Focus ring in `accent-alt` everywhere | Accessibility and identity at once | LOW | Must pass on `surface` as well as `background` |
| One documented vocabulary for humans and AI | The repo is a design-system reference; `--kd-*` with role definitions is teachable and feeds `llms.txt` consumers | LOW | A README token table with role, not just names |
| Theme swatch meta line on variants pages | Background/surface/accent/text chips let a visitor see the palette at a glance | LOW | Can reuse the existing badge line |

#### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Permanent compatibility aliases (`--bg: var(--kd-background)`) | Seems like a safe migration | Keeps two names alive, hides remaining consumers, defeats the deletion requirement | A temporary shim deleted in the same milestone, guarded by the no-legacy-var pin |
| Mechanical rename without a role audit | Looks like the obvious diff | Ships wrong pairs silently (e.g. muted text on surface), which the contrast gate for the kit will not catch | Role-based mapping table plus per-page pair checks |
| Keeping page-local palettes or overrides | "Just this page needs a tweak" | Drift returns; a page can silently diverge from the theme | All page CSS reads `--kd-*`; no hex literals outside engine output |
| Applying theme display fonts to body copy | Maximum theme expression | Condensed/display stacks make long prose hard to read | `font-sans` for UI, `font-mono` for code, a readable stack for long-form reader prose if a theme's sans fails at length |
| Migrating the mockups themselves | "One vocabulary everywhere" taken literally | Mockups are frozen Tailwind documents; the non-destructive constraint forbids it | Generated pages only |
| Runtime theming or `localStorage` | Familiar SPA pattern | Already rejected: state is a URL/attribute, pages are static | Static attribute at generation |
| Dark-assumed overlay literals (`rgba(0,0,0,…)` shadows, `rgba(255,255,255,…)` highlights) | They looked right on the old dark page | They invert badly on light themes (`gundam_ui`, `harry_potter_moodboard_ui`) | Derive from `--kd-background`/`--kd-text` with `color-mix` |

---

### B. CRT curvature (EFFECT-07)

#### Table Stakes

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| `crt.curvature` as a validated strength field with neutral default `0` and an exported cap | Milestone contract: validated, capped, complete per-theme blocks; a free number is a toy | LOW | Extends `EFFECT_SPEC.crt`; same reject-never-clamp path and named failure code; cap lives in `EFFECT_CAPS` shared by renderer, tests and the legibility proof |
| Elliptical corner rounding of the screen, overlay-only | The primary shape cue: a tube is wider than tall; a uniform radius reads as a rounded card | LOW | Horizontal radius > vertical (e.g. `x px / y px` or `x% / y%`). Apply to the overlay/pseudo-element, never `overflow:hidden` on `body` |
| Edge falloff (inset shadow + rounded radial darkening) | The second half of the tube: glass falls away from the viewer, strongest in the corners | LOW–MEDIUM | One overlay can carry it: `inset box-shadow` follows the rounded rect. Must compose with the existing `grain.vignette` (avoid double-darkening the same corners) and count against the ≤4 fixed overlay budget |
| The mask neither clips nor intercepts | A mask that cuts content breaks links; an overlay over them must not catch the pointer | LOW | Verify the 44px back link in the top-left stays visible and clickable at cap |
| Contrast proof that includes curvature (composited worst case) | Curvature darkens edges exactly where text can sit; v2.1 already models composited overlays and pins residuals | MEDIUM | Extend the existing composite model, re-run pinned pairs, record any new residual honestly rather than re-thresholding |
| Neutral default: curvature `0` emits nothing | A theme that did not opt in must be byte-inert | LOW | Same "complete blocks once any theme has effects" rule as v2.1 |
| Preview parameter row and isolated demo | House pattern: v2.1 ships nine `data-effect` rows; a parameter the author cannot see is not designed | LOW | Add a `data-effect` row plus an isolated CRT box where stronger effects (bezel, mask) can be shown honestly |
| Reduce-effects contract covers curvature | The pause control must have a defined interaction with every effect | LOW | Static curvature may be exempt from dimming; record the decision either way |

#### Differentiators

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Glass highlight (specular reflection, offset top-left) | The ingredient that separates "rounded dark rectangle" from "curved glass"; very cheap | LOW | `radial-gradient` white at roughly ≤0.06–0.08 alpha, large ellipse, offset ~28% 18%; capped and kept off the centre |
| Curvature-coupled vignette (radius and falloff move together with strength) | A coherent tube: corners round more as edges darken more | LOW | One strength drives both through `calc()` |
| Scanline edge-fade (mask the existing scanline layer toward the corners) | Hints that lines follow the glass without bending them | MEDIUM | `mask-image: radial-gradient(...)` on the scanline overlay only; no displacement; check for moiré against 3–4px line pitch |
| Bezel on the isolated preview box only | A demo CRT benefits from a frame; a full page does not | LOW | Layered outer ring shadows on the demo container; never on the page overlay |
| Sparse, identity-led authoring | Screen-like themes opt in; flat themes stay flat | LOW–MEDIUM | Cross-check each theme's README material language; `0` is a valid authored value |
| Slight asymmetry (highlight off geometric centre) | Real glass reflects an off-centre room; perfect symmetry reads synthetic | LOW | Small offset is enough |

#### Anti-Features

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| True barrel distortion / SVG displacement / genuinely bent scanlines | It is what a real tube does | CSS cannot bend content; displacement filters are fiddly, warp text, and violate the milestone's no-filter/no-transform-on-ancestors rule and its no-image-assets rule | Rounded overlay + edge falloff + edge-faded scanlines |
| `transform: perspective()/rotateX()` on content or an ancestor | A familiar CSS CRT trick | Blurs text, breaks hit-testing and fixed overlays, creates stacking contexts, is explicitly excluded | Overlay-only illusion |
| Content clipping (`overflow:hidden` + `border-radius` on `body`/`html`) | "Rounded screen mask" read literally | Cuts the corner UI, creates scrollbar/corner artefacts, breaks fixed chrome | Overlay-only mask; darken corners instead of clipping them |
| Thick bezel / monitor chrome around the whole page | Looks like a retro monitor screenshot | Wastes viewport, looks kitsch, collapses on mobile, competes with content | Thin edge shadow at most; bezel only in the demo box |
| Chromatic aberration on text (red/blue fringes) | Classic CRT signifier | Reduces legibility and looks broken at small sizes; a shader-era trick | Not needed; `crt.glow` already provides phosphor warmth |
| RGB phosphor mask at page scale | Strong realism cue in shaders | 1px stripes moiré with scanlines and text at normal zoom; adds perceived contrast loss on top of the pinned residual | Keep it in the isolated demo only, if at all |
| Animated curvature / breathing tube | "More alive" | Motion sickness, gimmick, flash risk; the motion family is already capped and separate | Static curvature; motion stays in `motion.*` |
| Power-on/off collapse animation | Big visual payoff in demos | Pure gimmick, flash risk, no informational value | No |
| Curvature applied globally instead of per theme | "Every page is a CRT" | Violates the per-theme effect policy; flat themes lose their identity | Per-theme authored, default `0` |
| Coupling curvature to scanlines (one field) | "They're all CRT" | Prevents a theme wanting a curved tube without lines, or lines on a flat screen; v2.1's contract is per field | Separate field |

---

## Migration Failure Signatures (a half-broken page)

What a visitor sees, in reasoned notice order. "Notice" is first-glance salience; "Fix" is the priority for the roadmap.

| # | Signature | What the visitor notices | Likely cause | Severity | Detect |
|---|-----------|--------------------------|--------------|----------|--------|
| 1 | Legacy block deleted while consumers remain | The page looks *unstyled*: text falls back to inherited black on dark, borders vanish, links turn default blue, focus is the UA outline | Deleted `:root` block before re-pointing every rule | Critical | No-legacy-var pin; screenshot every artifact |
| 2 | Two palettes on one page (e.g. dark drawer on a light theme) | A panel that came "from another site" | `reader.mjs` not migrated, or migrated separately from the page | High | Open drawer + filter + viewer on every artifact; compare |
| 3 | Wrong accent | "This doesn't belong to this theme" — links, buttons, badges and focus ring all in the wrong hue | `accent` mapped to `accent-alt` (or legacy lime left behind) | High | Per-variants-page identity check; sample computed styles |
| 4 | Unreadable muted text | Captions, meta and badge counts fade out; noticed while reading, not at a glance | `--dim` → `--kd-text-muted` applied on `surface` (a pair the token never promised), or muted used for body text | High (most damaging common failure) | Per-page pair ledger; screenshot at 100% and read the smallest text |
| 5 | Mismatched surface | Cards blend into the page, hierarchy flattens; if luminance is inverted it becomes #1 instead | `--panel` → `background` instead of `surface`; `--line` → `surface` | Medium | Compare card vs page luminance; visual diff |
| 6 | A hard-coded literal survives | Pressed filter tag illegible, or a white alpha highlight invisible on a light theme | Hex/rgba not tokenized | Medium | Grep page CSS for hex/rgba literals |
| 7 | Invisible focus ring | Keyboard users lose their place entirely | `accent-alt` on `surface` pair fails | High for a11y, low for mouse users | Tab-through UAT; contrast check on both backgrounds |
| 8 | Double effects (legacy vignette + theme vignette) | Muddy, dirty edges; the page looks heavier than the preview | Old page CSS kept a vignette while the effect layer adds another | Low–Medium | Compare with `data-reduce-effects="true"` |
| 9 | Font fallback mismatch | Typography shifts unpredictably between pages | `font-sans` references a font only loaded inside a mockup | Low | Offline render; font-stack audit |
| 10 | Flash of unthemed first paint | Brief default-palette flash | Theme applied late (JS) instead of at generation | Low | Unlikely here: CSS is static inline; still check first paint |

**Ordering rationale (MEDIUM-LOW confidence):** luminance breakage dominates because it destroys reading; accent is next because it is the most saturated, highest-salience token; surface/border mismatch is often deliberately low-contrast, so it can be subtle; muted text matters least at a glance and most in use. This ordering is reasoned from visual salience and WCAG contrast math, not measured with users.

---

## Feature Dependencies

```
Engine token block (exists, v1.4) ──┐
pageTheme() seam (exists, v2.1) ────┼──requires──> Unified vocabulary on all 24 artifacts
Per-page CSS inventories ──────────┤                   │
  (render, components, variants,   │                   ├──enhances──> Theme personality on chrome
   reader)                         │                   ├──enhances──> Reader drawer in theme
Contrast math (exists, v2.0) ───────┘                   └──requires──> Page-pair contrast audit

crt family + EFFECT_CAPS (exists, v2.1) ──┐
≤4-overlay budget / EFFECTS_CSS (exists) ──┼──requires──> crt.curvature contract + cap
Unified vocabulary ───────────────────────┤                   │
Composited contrast proof (exists) ────────┘                   ├──enhances──> CRT authenticity
                                                               ├──requires──> Preview row + demo
                                                               └──requires──> Baseline re-record
```

### Dependency Notes

- **Unified vocabulary requires `pageTheme()` and the engine block:** both exist; the work is deleting the four private palettes and re-pointing CSS, not new engine logic.
- **Unified vocabulary requires a page-pair contrast audit:** the engine's matrix is kit-scoped; catalogue pages use pairs the kit never exercises (badge-on-surface, muted-on-background, focus-on-surface, label-on-accent).
- **Curvature requires unified vocabulary:** curvature tints and falloff derive from `--kd-*`; building it against the legacy palette would double the migration.
- **Curvature requires the overlay budget and caps:** it should ride existing overlays where possible; if it needs a fifth overlay, the cap contract must change deliberately.
- **Curvature enhances scanlines/glow/bloom:** it completes the CRT family rather than competing with it.
- **Curvature requires the composited contrast proof:** edge darkening reduces contrast exactly where content can sit.
- **Curvature conflicts with transform/filter-based bending and content clipping:** mutually exclusive implementations; the overlay-only approach is the only one compatible with this repo's constraints.

---

## MVP Definition

### Launch With (v2.2)

The minimum that makes the milestone honest:

- [ ] Unified vocabulary on all 24 HTML artifacts; legacy block deleted; no-legacy-var pin
- [ ] Semantic role mapping + page-pair contrast audit (reader drawer included)
- [ ] `pageTheme` policy enforced everywhere (variants → own, root/components → default, preview → all 21)
- [ ] `crt.curvature` contract field with cap, neutral default and complete per-theme blocks
- [ ] Overlay-only curvature: elliptical rounding + edge falloff, no clipping, no pointer capture
- [ ] Composited contrast proof including curvature
- [ ] Preview `data-effect` row (+ isolated demo box)
- [ ] Green gate: `validate --strict` 0/0, `generate --check` 26/26, JSON byte-identical, one reviewed baseline re-record

### Add After Validation (v2.2.x)

- [ ] Glass highlight (if the cap math leaves contrast headroom)
- [ ] Scanline edge-fade
- [ ] Bezel in the demo box
- [ ] Theme personality on chrome (accent/radius/fonts already there; polish the swatch/meta line)
- [ ] Documented `--kd-*` role table in the README

### Future Consideration (v2.3+)

- [ ] Per-theme typography on chrome if fallback stacks prove reliable
- [ ] RGB phosphor mask in the isolated demo only
- [ ] EFFECT-06 (`prefers-reduced-motion` honored, pause control retired)

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Unified `--kd-*` on all artifacts | HIGH | MEDIUM | P1 |
| Legacy block deleted + pin | HIGH | LOW | P1 |
| Semantic role mapping | HIGH | MEDIUM | P1 |
| Reader drawer migrated | HIGH | MEDIUM | P1 |
| Page-pair contrast audit | HIGH | HIGH | P1 |
| `pageTheme` policy everywhere | MEDIUM | LOW | P1 |
| `crt.curvature` contract + cap | HIGH | LOW | P1 |
| Overlay rounding + edge falloff | HIGH | MEDIUM | P1 |
| Composited curvature contrast proof | HIGH | MEDIUM | P1 |
| Preview row + demo box | MEDIUM | LOW | P1 |
| Per-theme curvature authoring | MEDIUM | MEDIUM | P2 |
| Glass highlight | MEDIUM | LOW | P2 |
| Theme personality on chrome | MEDIUM | LOW | P2 |
| Scanline edge-fade | LOW–MEDIUM | MEDIUM | P3 |
| Bezel in demo box | LOW | LOW | P3 |
| Per-theme typography on chrome | MEDIUM | MEDIUM | P3 |
| Documented vocabulary table | MEDIUM | LOW | P2 |

**Priority key:** P1 = must ship for the milestone to be honest · P2 = should ship if the baseline budget allows · P3 = nice to have, defer freely.

---

## Reference Approach Comparison (CRT curvature)

| Approach | How it fakes the tube | Text quality | Fit for this repo |
|----------|----------------------|--------------|-------------------|
| Rounded overlay + vignette + inset shadow | Elliptical `border-radius`, radial darkening, inset box-shadow | Unchanged | **Recommended** |
| Rounded overlay + glass highlight + bezel | Adds a specular ellipse and outer ring shadows | Unchanged | Recommended in the demo box; bezel not at page scale |
| Perspective transform (`rotateX`) | Tilts the content plane | Blurred, hit-testing broken | Avoid (milestone forbids it) |
| SVG displacement / shader (barrel) | Actually warps pixels | Warped by definition | Avoid (no filters, no assets) |

---

## Sources

- Repo inspection (HIGH): `scripts/lib/themes.mjs` (`TOKEN_KEYS`, `CSS_VARS`, `EFFECT_SPEC`, `EFFECT_CAPS`, overlay budget), `render.mjs`/`components.mjs`/`variants.mjs`/`reader.mjs` (four private legacy palettes, hard-coded literals), `themes.json` (21 themes, light and dark), `.planning/PROJECT.md` (v2.2 target features, constraints), `.planning/STATE.md` (v2.1 pinned residuals, baseline rules).
- HorizonX, "CRT Effect: How to Build a CRT Filter in CSS and WebGL" (2026-11-14) — ingredient stack; CSS cannot bend content; WCAG 2.3.1 flicker and 2.2.2 pause notes. https://horizonx.so/blog/crt-effect (MEDIUM-HIGH)
- "CSS CRT Effect: Scanlines, Flicker and Power-Off (No JS)" — elliptical radius, inset glass shadow, top-left reflection, thin bezel. https://glitch.ezolab.dev/e/crt-screen/ (MEDIUM)
- Bob's Blog, "Simulating a CRT Monitor in CSS" (2020-09-07) — bezel, inset sheen, phosphor radial glow. https://blog.webguy.pw/blog/simulating-a-crt-monitor-in-css/ (MEDIUM)
- GlassMarshmallow, "Old TV (CRT) effect in CSS" — `border-radius: 6% / 9%`, vignette + inset shadow, `pointer-events:none`. https://glassmarshmallow.com/tools/tv-effect/ (MEDIUM)
- Effect.Labs, "CRT Monitor Effect" — explicit statement that curvature is vignette + rounded corners and the picture is not actually curved; reduced-motion guard. https://effect-labs.com/en/effects/distortion/crt-monitor-effect.html (MEDIUM)
- s11a, "Retro TV" component — elliptical radius `9% / 12%`, layered inset glass, raking sheen, off-centre highlight; 3D warp kept separate. https://ui.shreshtharora.com/components/retro-tv (MEDIUM)
- Imetomi, "retro-futuristic-ui-design" (GitHub) — curvature intensity as a tunable radius; glass/vignette/specular layers; notes the perspective-warp alternative. https://github.com/Imetomi/retro-futuristic-ui-design (MEDIUM)
- ckorhonen, `crt-effects-web.md` skill reference — `border-radius: 20px / 10px`, perspective variant, vignette. https://github.com/ckorhonen/claude-skills/blob/main/skills/tui-designer/references/crt-effects-web.md (LOW-MEDIUM)
- MDN and W3C WCAG 2.2 (flicker/pause) as cited through the CRT sources; the repo's own v2.1 proof already encodes the flash caps. (HIGH for the standards, MEDIUM for how the sources apply them)

---

*Feature research for: v2.2 Unified Themes (unified theme vocabulary + CSS-only CRT curvature)*
*Researched: 2026-12-09*
