# Stack Research

**Domain:** v2.2 Unified Themes — one `--kd-*` token vocabulary across every generated page, plus a CSS-only `crt.curvature` effect
**Researched:** 2026-12-09
**Confidence:** HIGH for repository integration (read from the committed source), HIGH for the token mapping and its contrast evidence (computed with the engine's own `contrastRatio`/`round2` over all 21 themes), MEDIUM for the curvature recipe (platform CSS is certain; the final visual read is a browser-UAT question with no official spec)

## Executive Summary

v2.2 adds **nothing to install**. It is two changes made of material the project already owns:

1. **A vocabulary swap.** The ten legacy custom properties declared in four CSS string constants (`reader.mjs`, `render.mjs`, `variants.mjs`, `components.mjs`) are renamed to the engine's ten `--kd-*` names, the four `:root` blocks are deleted, and every page gains the engine-rendered token block for its `pageTheme()`. This is a mechanical rename of **186 `var()` references** across those four modules, plus two data variables (`--c`, `--cell-color`) that must not move.
2. **One new strength field and one static overlay.** `crt.curvature` extends the existing `crt` family from three fields to four, emits one more `--kdfx-*` declaration, paints through the fourth (and last) permitted fixed overlay `html::after`, and consumes only gradients, an elliptical `border-radius` and inset `box-shadow`. No filter, transform, mask, clip-path, image, canvas or JavaScript is involved.

The opinionated recommendations:

- **Do a role-based mechanical rename, not a blind one.** Pure `--accent-2 → --kd-accent-alt` would move link text onto a token that fails 4.5:1 on 4 of 21 themes (measured: `financial_audit_ui` 3.04, `teenage_engineering_ui` 4.23, `cyberpunk_ui` 4.31, `harry_potter_moodboard_ui` 4.40). Links belong on `--kd-accent` (minimum 4.83:1); `--kd-accent-alt` stays the focus/secondary-non-text token, which is exactly how the preview kit already uses it.
- **No compatibility alias layer, not even temporarily.** The artifacts are generator output and are regenerated atomically; an alias layer would keep two vocabularies alive, hide any page that missed the engine block, and need a second deletion pass. It buys nothing a single regenerate does not.
- **Curvature is a painted illusion, not a mask over content.** Clip nothing on `html`/`body` (that would clip the fixed viewer and the top-layer drawer); paint a rounded, edge-darkened, highlighted frame above the other overlays with `html::after`. This is the only curvature the containing-block pins and the top-layer reader allow.

## Recommended Stack

### Core Technologies (platform features, nothing to install)

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| CSS custom properties (`--kd-*`) | Platform (universal) | The one token vocabulary | Already the engine's output (`CSS_VARS` in `themes.mjs:45-56`); pages only need to stop declaring their own and start consuming the engine block |
| `:root` / `:root[data-theme="…"]` blocks | Platform (universal) | Static per-page theming with no JS | `renderThemeCss` already proves the pattern on `theme-preview.html`; `pageTheme()` already resolves which key a page gets |
| `radial-gradient()` | Platform (Baseline widely available) | Curvature falloff, corner darkening, glass reflection | One declaration carries several layers; static, cheap, no containing-block side effects |
| `box-shadow` with `inset` | Platform (universal) | Edge darkening + inner bezel ring | The inset shadow is clipped to the overlay's elliptical `border-radius`, so it follows the tube contour without clipping any content |
| Elliptical `border-radius` (`x / y`) | Platform (universal) | Wider-than-tall screen shape | The primary "tube, not rounded card" cue; horizontal radius > vertical radius |
| `calc()` | Platform (universal) | Scale geometry by the validated strength | The cap table only bounds alpha; geometry is bounded by the strength grammar itself (`0..1`, 2 decimals) |
| `color-scheme` per theme | Platform (universal) | Correct form controls/scrollbars on light themes | The engine already derives it from background luminance (`colorSchemeFor`); page CSS currently hard-codes `dark` |
| Node.js built-ins (`node:test`, `node:assert`, `node:fs/promises`, `node:path`) | Node 18+ (local v26.13.1) | The rename, the guard tests, the curvature renderer | No new module, no new dependency; the whole change is string constants plus pure functions |

### Supporting "Libraries"

None. There is no library step in this milestone. The two helpers that matter already exist in `themes.mjs`: `round2` for every emitted number and `hexToRgb`/`contrastRatio` for the colour math and the contrast evidence below.

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `node --test` | Rename guards, token-emission tests, curvature cap/declaration tests, determinism | Same harness; the suite grows from 595 tests |
| `node scripts/catalog.mjs validate --strict` and `generate --check` | The green gate | `--check` covers 26 artifacts; 24 HTML artifacts are expected to move once |
| Chromium over plain HTTP | Curvature UAT | Pixels are observed evidence, never a byte gate (project practice) |
| GitHub Pages branch deploy | Hosting | Unchanged; everything is inline CSS in committed pages |

## The token mapping (the contract)

Legacy declarations are identical in all four source blocks (`reader.mjs:28`, `render.mjs:158-163`, `variants.mjs:23-28`, `components.mjs:477-482`). Reference counts below are `var(--name)` occurrences across those four modules.

| Legacy | Engine token | `--kd-*` name | Refs | Role in the page CSS | Mapping caveat |
|--------|--------------|---------------|------|---------------------|----------------|
| `--bg` | `background` | `--kd-background` | 10 | Page canvas; also the label colour on accent fills (`mark`, pressed buttons) | Keep the pair: `background` on `accent` is a gated MATRIX pair (min 4.83:1) |
| `--panel` | `surface` | `--kd-surface` | 12 | Cards, rows, drawer chrome, inputs | Direct rename; also the background for badges whose accent text is **not** gated (see role mismatches) |
| `--line` | `border` | `--kd-border` | 40 | Hairlines, dividers, card/input borders | Direct rename. `border` on `background` is gated at 3:1 and passes (min 3.11); on `surface` it can be 2.38 (irix_ui) — decorative only, never the only affordance |
| `--text` | `text` | `--kd-text` | 14 | Primary copy, headings | Direct rename (min 9.72 on background, 5.96 on surface) |
| `--dim` | `textMuted` | `--kd-text-muted` | 43 | Secondary copy, meta, captions; occasionally a hover border | Rename by role: `color:` → `--kd-text-muted`; `border-color:` → `--kd-border`. Muted text is just above AA (min 4.58 background / 4.74 surface) |
| `--accent` | `accent` | `--kd-accent` | 10 | Highlight text and fill (badges, marks, pressed density) | Direct rename; all foreground pairs measured pass (min 4.83 on background) |
| `--accent-2` | `accentAlt` | `--kd-accent-alt` | 30 | Links, focus outlines, secondary badges, hover borders | **Split by role.** Focus/non-text → `--kd-accent-alt` (3:1 role, min 3.04). Link text → `--kd-accent` (see evidence) |
| `--radius` | `radius` | `--kd-radius` | 12 | Cards, rows, inputs, `pre` blocks | Same name family, **different value semantics**: fixed 10px becomes the theme's authored radius (0–8px range in practice; `telemetry_rack_ui` is `0`) |
| `--mono` | `fontMono` | `--kd-font-mono` | 10 | Code, ids, keylines | Same family, different value: a full system fallback chain becomes the theme's authored stack (2–3 families, always ending in a generic family) |
| `--sans` | `fontSans` | `--kd-font-sans` | 5 | All UI text | Same caveat. Never append the legacy chain at render time; if fallback quality matters, improve `themes.json` (the grammar allows up to 8 families) |
| `--c` | *(none)* | stays `--c` | 2 | Inline palette swatch from the manifest | Per-item data, not a theme token. **Do not rename.** |
| `--cell-color` | *(none)* | stays `--cell-color` | 1 | Hex-chip table tint from README content | Per-element data from markdown. **Do not rename.** |

### Role mismatches the rename must resolve by hand (measured)

The engine's contrast gate covers the preview kit's 8 pairs, not the catalogue's real pairs. Measured over all 21 themes with the engine's own `contrastRatio` + `round2`:

| Pair | Minimum | Themes below 4.5:1 | Consequence |
|------|---------|--------------------|-------------|
| `accentAlt` on `background` | 3.04 (financial_audit_ui) | **4/21** | Do not use `--kd-accent-alt` for link/body text |
| `accentAlt` on `surface` | 3.21 (financial_audit_ui) | **5/21** | Do not use it for badge text either; both are fine for focus rings and borders (≥3:1) |
| `accent` on `background` | 4.83 (teenage_engineering_ui) | 0/21 | Safe for text and link colour |
| `background` on `accent` | 4.83 | 0/21 | Safe for filled buttons and pressed states |
| `background` on `accentAlt` | 3.04 | **4/21** | Avoid `background: var(--kd-accent-alt)` with a background-coloured label |
| `textMuted` on `accent` | **1.01** (harry_potter_moodboard_ui) | **21/21** | Never put muted text on an accent fill |
| `accent` on `surface` | 3.98 (irix_ui) | **3/21** | Badge/status text on cards is not AA on every theme; accept as large/bold status or switch to `text` |
| `textMuted` on `background` / `surface` | 4.58 / 4.74 | 0/21 | Safe, but the margin is thin; effect overlays can eat it (the composited gate already models the MATRIX pairs) |

Concrete call sites that encode these decisions: `a{color:var(--accent-2)}` (links → accent), every `outline:2px solid var(--accent-2)` (focus → accent-alt), `.badge-enterprise`/`.badge-ambiguous` (text badges → accent or text, not accent-alt), and `.filter-tag[aria-pressed="true"]{background:var(--accent-2);color:#0e1013}` (filled state → accent, or keep alt and accept 3.04:1).

### The one-vocabulary rule

- No generated artifact may reference a legacy name after the migration. A guard test greps the 24 rendered HTML strings for `var(--(bg|panel|line|text|dim|accent|accent-2|radius|mono|sans))` (word-boundary, excluding `--c`/`--cell-color` and `--kd*`/`--kdfx*`).
- Every `var(--kd-*)` referenced by a page must be defined by that page's engine block. This is the same self-containment proof `page-effects.test.mjs` already runs for `--kdfx-*`; extend it to `--kd-*`.
- Values come only from `themes.json` through `themes.mjs`. No page-local hex literal remains that expresses theme chrome.

## Declarations with no engine equivalent

| Declaration | Where | Why it has no token | Recommendation |
|-------------|-------|--------------------|----------------|
| `--c` | `render.mjs`, `variants.mjs` (inline swatch styles) | Per-item manifest palette value | Keep as a local data property |
| `--cell-color` | `markdown.mjs` hex cells | Per-element README data | Keep |
| `#0e1013` as a foreground | `render.mjs:182,185`, toast at `:375` | It is the *old* background used as "label on accent"; the engine's equivalent is the `background` token, not a literal | Replace with `var(--kd-background)` |
| `#b8ff66` toast background | `render.mjs:375` (JS `cssText`) | Old accent literal in a JS-built element | Replace with `var(--kd-accent)`; the toast is in the document so it inherits root tokens |
| `rgba(6,8,10,.86)` viewer scrim, `rgba(6,8,10,.66)` `::backdrop` | `render.mjs:220`, `reader.mjs:30` | Neutral scrims, not theme chrome; `::backdrop` inheritance of custom properties is a recent, non-universal behaviour (Chrome 122+ / updated spec) | Keep literals. Do not put `var()` in `::backdrop` |
| `#0a0c0e` viewer stage, `#fff` iframe base | `render.mjs:229-230` | The mockup canvas must stay neutral/white regardless of theme | Keep |
| `#1b1f24` slow-load notice | `render.mjs:231` | One-off floating notice over the stage | Optional: map to `var(--kd-surface)`; not required |
| Literal radii `999px`, `12px`, `8px`, `6px`, `4px`, `2px` | All four modules | Local shape decisions, not the theme's radius | Keep. Only `var(--radius)` becomes `var(--kd-radius)`; converting every pill to the theme radius would change design intent |
| `html{color-scheme:dark}` | `render.mjs:165`, `variants.mjs:30`, `components.mjs:484` | The engine now emits the correct per-theme value | **Delete**; the engine block owns `color-scheme` |
| `box-shadow`, `transition`, `backdrop-filter`, font smoothing | All four modules | Presentation details outside the ten-token contract | Keep (they are not palette) |

**Same name, different meaning** is the real trap, not "missing" tokens: `--radius` (10px fixed) → `--kd-radius` (per theme, often 2px or 0) and `--mono`/`--sans` (system chains) → `--kd-font-mono`/`--kd-font-sans` (theme families) are renames that change the rendered result on purpose. The research should not "preserve" the old values; the milestone is unification, and the default theme (`imperial_ui`) deliberately replaces the old green-on-graphite palette on root/components.

## Migration approach: one mechanical rename, no aliasing

**Recommendation: rename in the source constants, emit the engine block in the same change, regenerate once.** No alias layer, no staged migration.

Why not aliasing (`:root{--bg:var(--kd-background); …}`):

1. It keeps two vocabularies alive and makes the "legacy root block deleted" requirement literally false.
2. It hides a page that forgot the engine block: with aliases, `--bg` resolves through `--kd-background`, which itself resolves to nothing, so the failure is one level deeper and harder to diagnose.
3. It would still need a second deletion pass, a second regenerate and a second baseline review — the exact cost it pretends to avoid.
4. It gives no incremental safety: the artifacts are generated, so there is no half-migrated page to keep working. One command regenerates all 24.
5. It would tempt keeping the aliases forever (the anti-feature the milestone exists to kill).

Why not a codemod dependency: the rename set is ten names in four files; a reviewed find-and-replace plus a guard test is smaller and more auditable than adding tooling the project has explicitly ruled out.

**Order of work (each step keeps the gate explainable):**

1. **Engine emission first.** Add `renderPageThemeCss(themeFile, key)` (or extend `renderPageEffectCss`) so every page emits one block: the ten `--kd-*` declarations in `TOKEN_KEYS` order, then the complete `--kdfx-*` block when any theme has effects, then `color-scheme`. Selector: `:root` for root/components, `:root[data-theme="<key>"]` for variants (set `data-theme` unconditionally), untouched for the preview. Keep it one block per page: `page-effects.test.mjs:199` pins exactly one line `:root {`, and `:172` pins one `:root[data-theme="` on variants.
2. **Delete the four legacy `:root` blocks** (`reader.mjs`, `render.mjs`, `variants.mjs`, `components.mjs`). Note that each of the 23 reader-bearing artifacts currently renders **two** blocks (its page CSS and `READER_CSS`); deleting only one leaves the other.
3. **Rename by role** using the table above (accent-2 split, `--dim` border vs text, literals).
4. **Regenerate all 26 artifacts once** and re-record the baseline with a reviewed diff. `catalogue.json` and `components.json` stay byte-identical (they carry no CSS).
5. **Add the guards** (no legacy name, every `--kd-*` defined, determinism) and supersede the tests that pinned the old two-block/neutral-inert world.

`themeFile` becomes required for visually correct output. The CLI always passes it (`catalog.mjs:201-203`). Pure renderer calls without it will produce pages with unresolved `var(--kd-*)`; document that contract and update tests that assert CSS content to pass a theme file rather than keeping a hidden fallback palette.

## CRT curvature: pure-CSS techniques that survive the existing pins

What curvature can honestly be: **shape + light falloff + reflection**. CSS cannot bend straight content without a filter or transform, both of which are banned in the effect layer (`themes.test.mjs:1384`, `page-effects.test.mjs:146`). The illusion is convincing when the corner contour, the edge darkening and the specular highlight agree.

| Technique | What it contributes | Cost / risk | Verdict |
|-----------|---------------------|-------------|---------|
| Oversized rounded overlay (`inset: calc(-Nvmin * k)`, elliptical `border-radius`) + `box-shadow: inset …` | Rounded screen mask and edge darkening without clipping content | The overlay is larger than the viewport so its corners fall off-screen and the visible contour is gentle; inset shadows are clipped to the rounded box by the browser | **Use.** The core of the recipe |
| `radial-gradient(ellipse at center, transparent X%, var(--kdfx-curvature-color) 100%)` | Barrel-ish falloff; corners darkest | A plain vignette is already `grain.vignette`; tune the ellipse wider than tall so it does not duplicate it | **Use**, tuned wider than tall |
| Inset bezel ring (`inset 0 0 0 1px var(--kdfx-curvature-highlight)`) | Thin glass edge; separates the tube from the page | Must stay ≤1px and low alpha or it reads as a border | **Use** |
| Top glass reflection (`linear-gradient(to bottom, highlight, transparent 10%)` or a large offset radial) | The "glass" cue; the ingredient that separates tube from rounded rectangle | Keep off the centre and very low alpha | **Use** |
| Four corner radials (`radial-gradient(circle at 0 0, …)` ×4) | Stronger rounded-corner read | Four more gradient layers; mostly redundant with the elliptical inset shadow | Optional, only if UAT says the corners read flat |
| `mask-image` on the scanline overlay only | Fades scanlines toward the corners | Extra complexity; moiré risk against the 3–4px line pitch; masks are a new mechanism in a layer that currently has none | Defer; not needed for curvature |
| `clip-path` / `mask` on `html`/`body` or the overlay's ancestors | A literal screen cut-out | Clips the fixed viewer and the top-layer drawer; can affect overflow/scroll; a mask on an ancestor also changes what fixed descendants do | **Reject** |
| `filter: blur()/drop-shadow()` or `transform: perspective()/scale()` | Real barrel distortion / soft glass | Banned by the pins, forms a containing block for the fixed UI, forces full-screen repaints | **Reject** |
| SVG `feDisplacementMap` / canvas / WebGL | True distortion | Image asset or JS, both outside the milestone | **Reject** |

### Recommended composite (shape only; exact numbers are the planner's to tune)

```css
html::after {
  content: "";
  position: fixed;
  inset: calc(-4vmin * var(--kdfx-crt-curvature));
  z-index: 1;
  pointer-events: none;
  user-select: none;
  border-radius: calc(8vmin * var(--kdfx-crt-curvature)) / calc(6vmin * var(--kdfx-crt-curvature));
  box-shadow:
    inset 0 0 calc(12vmin * var(--kdfx-crt-curvature)) calc(2vmin * var(--kdfx-crt-curvature)) var(--kdfx-curvature-color),
    inset 0 0 0 1px var(--kdfx-curvature-highlight);
  background-image:
    radial-gradient(ellipse 130% 110% at 50% 50%, transparent 60%, var(--kdfx-curvature-color) 100%),
    linear-gradient(to bottom, var(--kdfx-curvature-highlight), transparent 12%);
}
```

At strength 0 every length is 0 and every paint has alpha 0, so the rule is visually inert while still present. No `overflow`, no `transform`, no `filter`, no colour literal, no custom-property declaration: it satisfies every existing purity pin.

### Engine integration for curvature

| Piece | Change | Consequence |
|-------|--------|-------------|
| `EFFECT_SPEC.crt` | add `curvature: { kind:'strength', default:0, cap:{ alpha: … } }` | `EFFECT_PATHS` goes 9 → 10; every per-theme block gains one line (complete blocks), so all 24 HTML artifacts move in the same regenerate |
| `renderEffectDeclarations` | add `--kdfx-curvature-color` (and a highlight) derived from tokens × strength × cap | No authored string reaches CSS; keep the derivation in one helper shared with the contrast model |
| `EFFECTS_CSS` | add the `html::after` rule; add it to both `@media print` and `@media (forced-colors: active)` suppression lists | Fourth fixed overlay, within the documented ≤4 cap |
| `effectOverlaySources` | add a fifth named source (curvature) with the same painted rgb/alpha | The worst-case subset search grows from 15 to 31 composites per pair — trivial. The D-01 residual may move; re-record honestly, never re-threshold |
| `REDUCE_EFFECTS_CSS` (preview) | add `html::after` to the dimmed selector list | The pause control must cover every painted overlay it claims to reduce |
| `theme-preview.mjs` | the `data-effect` row and readout derive from `EFFECT_PATHS` automatically; add a curvature sample to the CRT demo box | Keep `KIT_CSS`/`EFFECT_DEMO_CSS` literal-free |
| `themes.test.mjs` pins | `EFFECT_PATHS.length === 9` (line 866) and the exact derived-name count (line 1297) must be superseded, not weakened | Expected contract change |

**Paint-colour pitfall:** deriving the curvature shadow from `paint('background', …)` makes it invisible on light themes (`gundam_ui` is white) and the vignette already has that flaw. Darken the background's RGB channels before painting (or pick another token deliberately), and derive the highlight direction from the background's luminance (`colorSchemeFor` already exists). Whatever colour is chosen must be the same value fed to `effectOverlaySources` so the contrast proof and the CSS cannot drift.

**Cap guidance:** curvature is a large-area darkening exactly where text can sit, so keep the alpha cap conservative (≈0.2–0.3) and let geometry carry the effect. If the composited model drops a MATRIX pair below its threshold, lower the cap; do not add an exemption.

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Role-based rename in the source constants | Alias layer (`--bg:var(--kd-background)`) | Never for this repo; only for a hand-edited site that must stay live mid-migration |
| One engine block per page, merged with effects | Separate token block and effect block | Only if the single-`:root` pin is deliberately superseded; two blocks are more bytes and two cascade sites |
| `:root[data-theme]` on variants | Plain `:root` on variants | Either works on a static page; keeping `data-theme` keeps `pageTheme` observable and matches the v2.1 slice, but plain `:root` is simpler if the pin is updated |
| `html::after` curvature overlay | Merge curvature into `body::after` (the last-painted existing overlay) | If the fourth-overlay budget ever shrinks; costs coupling between grain and curvature |
| Inset shadow + gradients | `border-image` with gradients | Not needed; more complex and worse browser behaviour |
| Static curvature | Animated breathing curvature | Never; motion is the `motion` family and curvature must not animate |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| A permanent or "temporary" legacy alias block | Keeps two vocabularies, hides missed pages, defeats the milestone | Delete the block; rename consumers; guard test |
| A CSS preprocessor, PostCSS, or a codemod dependency | Zero-dependency constraint; the rename is small | String constants + one reviewed replace + a grep pin |
| `@property` registrations for `--kd-*` | Unnecessary surface; changes inheritance/initial-value semantics | Plain custom properties |
| New token names (`--kd-danger`, `--kd-scrim`, `--kd-shadow`) | The 10-token contract is closed and the kit has no semantic red by design | Existing tokens + `color-mix`/`calc` in the page CSS |
| A runtime theme switcher on variants/root/components | No requirement; pages are static and the attribute is generated | Static `pageTheme` block |
| Keeping page-local palettes or hex literals for theme chrome | Drift returns silently | `--kd-*` only |
| Renaming `--c` or `--cell-color` | They are per-item data from the manifest/README, not theme tokens | Leave them exactly as-is |
| `html{color-scheme:dark}` | Wrong for light themes; the engine emits the right value | Delete; let the engine block own it |
| `var()` inside `.reader::backdrop` | `::backdrop` inheriting from its originating element is recent and not universal | Keep the literal scrim colour |
| `filter`, `backdrop-filter`, `transform`, `perspective`, `rotate`, `scale`, `translate`, `will-change`, `contain: paint` on `html`, `body` or any fixed-UI ancestor | Forms a containing block for fixed descendants and breaks the viewer/drawer; banned by existing pins | `box-shadow`, gradients, `text-shadow` on leaves |
| `clip-path` / `mask` on the page or its ancestors | Clips the fixed chrome and the top-layer dialog; can change scroll/overflow | Paint the mask as an overlay |
| `backdrop-filter` for the curvature glass | Expensive full-screen blur; containing block | Static gradients + inset shadows |
| SVG filters, canvas, WebGL, image assets for curvature | Milestone rule: no image assets, no JS effect | Gradients |
| Animating curvature or any full-screen shadow | Repaints the viewport; not a motion-family concern | Static layer |
| `overflow:hidden` + huge `border-radius` on `body`/`html` for a literal screen cut-out | Breaks scrolling and clips fixed UI | Oversized overlay with rounded inset shadow |
| Re-thresholding contrast or adding an exemption to make curvature pass | The v2.1 residual is pinned and may not be re-thresholded | Lower the curvature cap |
| A `prefers-reduced-motion` guard in the effect layer this milestone | EFFECT-06 is separate backlog; the absence is pinned deliberately | Leave the pin, keep curvature static |
| Editing mockup HTML, their Tailwind CDN tags, or embedding theme CSS into iframes | Non-destructive constraint; separate documents | Generated pages only |
| Bumping `catalogue.json`/`components.json` schema or bytes | They carry no page CSS | Keep byte-identical as the regression proof |

## Stack Patterns by Variant

**If the page is a `variants.html` (own theme):**
- Emit `:root[data-theme="<folder>"]` with the ten tokens + complete effect block; set `data-theme` unconditionally.
- Because the page is static, this is identity, not switching; the attribute keeps the block self-describing.

**If the page is root `index.html` or `components.html` (default theme):**
- Emit `:root` from `pageTheme(themeFile)` (`imperial_ui`); no `data-theme`.
- Because the policy says default, and `imperial_ui` is a deliberate choice, not a mechanical first entry.

**If the page is `theme-preview.html` (all 21):**
- No change to `renderThemeCss`; the switcher keeps all 21 blocks.
- Add the curvature row/sample only; the row derives from `EFFECT_PATHS`.

**If the theme is neutral:**
- Still emit the ten tokens (vocabulary is unconditional); emit effect declarations only under the existing "any theme has effects" completeness rule.
- Because a page with no tokens is broken, while a page with no effects is merely plain.

**If the theme is light (e.g. `gundam_ui`, `harry_potter_moodboard_ui`):**
- Check every derived paint direction: darkening from `background` scaled down, highlight chosen by luminance.
- Because every "assume dark" literal inverts here; this is where the migration and curvature both fail visibly.

**If `themeFile` is undefined (pure renderer call):**
- Output has no tokens and is visually incomplete; keep the function total but document it, and pass a theme file in tests that assert CSS.
- Because a silent fallback palette would be a second source of truth.

## Version Compatibility

| Component | Compatible With | Notes |
|-----------|-----------------|-------|
| CSS custom properties, gradients, inset shadows, elliptical `border-radius`, `calc()` | All targeted browsers | Baseline; no prefix |
| `::backdrop` custom-property inheritance | Chrome 122+ / updated spec; not universal | Keep the literal scrim |
| `color-mix()` | Already used in the shipped CSS (`render.mjs`, `components.mjs`, `theme-preview.mjs`) | Fine to keep using in page CSS |
| `mask-image` | Baseline, but new to this layer | Only if a later requirement needs it |
| `color-scheme` | Universal | Emit per theme from the engine |
| Node.js | 18 floor; 22.18+/24/26 canonical (local v26.13.1) | No new built-ins; `node:test` and `parseArgs` already in use |

## Sources

- Repository inspection (local, 2026-12-09) — HIGH: `scripts/lib/themes.mjs` (`CSS_VARS` 45-56, `EFFECT_SPEC` 389-407, `EFFECTS_CSS` 712-772, `effectOverlaySources` 874-886, `pageTheme` 1238, `renderPageEffectCss` 1264-1294); `scripts/lib/reader.mjs:28` and `scripts/lib/render.mjs:158-163,182-185,220-231,375`; `scripts/lib/variants.mjs:23-28`; `scripts/lib/components.mjs:477-482`; `scripts/lib/page-effects.test.mjs:146,160-256`; `scripts/lib/themes.test.mjs:866,1297,1377-1422`; `scripts/lib/effects.safety.test.mjs:311-333`; `scripts/lib/theme-preview.mjs:322-370,483-521,1260`; `scripts/lib/artifacts.mjs:61-75`; `scripts/catalog.mjs:201-203`; `themes.json`; `.planning/PROJECT.md`; `.planning/STATE.md`; `.planning/research/FEATURES.md`; `.planning/research/ARCHITECTURE.md`
- Measured contrast table (this research) — HIGH: computed with the engine's own `contrastRatio` + `round2` from `scripts/lib/themes.mjs` over all 21 themes in `themes.json` (accentAlt 3.04–4.40 on background for 4 themes; accent min 4.83; textMuted min 4.58; background-on-accentAlt min 3.04; textMuted-on-accent min 1.01)
- MDN `::backdrop` and Chrome "Changes to CSS ::backdrop inheritance" (Chrome 122) — MEDIUM: custom properties in `::backdrop` are not a universal assumption
- MDN "Layout and the containing block" (`filter`, `backdrop-filter`, `transform`, `perspective`, `rotate`, `scale`, `translate`, `will-change`, `contain: paint` form a containing block for fixed descendants) — HIGH, already relied on by v2.1
- Existing project decisions: v2.1 effect caps, overlay budget, pinned `prefers-reduced-motion` absence, D-01 composited contrast model and recorded residual (`.planning/PROJECT.md`, `.planning/STATE.md`, `scripts/lib/themes.mjs` comments) — project source
- Curvature visual confidence: MEDIUM — platform CSS behaviour is certain, but "convincing" is an aesthetic judgement that needs the milestone's browser UAT; no official spec defines a CRT illusion

---

*Stack research for: v2.2 Unified Themes (kracked_designs)*
*Researched: 2026-12-09*
