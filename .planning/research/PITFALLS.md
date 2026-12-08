# Pitfalls Research

**Domain:** A static, zero-dependency catalogue site of single-file HTML UI mockups gaining per-theme CSS effect layers (CRT phosphor, grain, vignette, box styles, motion) rendered from a validated `effects` schema.
**Project:** kracked_designs — v2.1 Theme Effects
**Researched:** 2026-12-09
**Confidence:** HIGH for CSS mechanics, stacking, containing-block and WCAG claims (verified against MDN and W3C on 2026-12-09); MEDIUM for performance magnitudes and aesthetic caps (device- and eye-dependent, need browser UAT).

> **How to read the phase column.** v2.1 phases are not planned yet. Each pitfall is mapped to one of five proposed phase themes, which the roadmap can group however it likes:
> **P-ENG** effects schema + engine (validation, canonical rendering) · **P-LAY** the global effect CSS layer (layers, caps, stacking, performance) · **P-INT** applying it to every generated page · **P-PRV** theme-preview demonstration, switcher and editor · **P-GATE** validation gate, baseline re-record, browser UAT and motion audit.

---

## Critical Pitfalls

### C1: Effect layers over text silently defeat the certified contrast

**What goes wrong:**
`THEME-03` certifies flat token pairs from `MATRIX` in `scripts/lib/themes.mjs` (`text` on `background` ≥ 4.5:1, etc.). A scanline overlay at 10% black, an 8% grain layer, a vignette that reaches the content column, a glow halo, or an ancestor `opacity: .95` composites *on top of* the glyphs and drops the **effective** contrast below the certified ratio. The gate stays green because it measures two solid hex values, not the rendered stack. `textMuted`, 12px captions, table headers, code blocks, disabled controls and the drawer's README text are the first casualties.

**Why it happens:**
Contrast is computed from `fg`/`bg` only; effect layers are alpha-composited and invisible to that math. Effects are tuned by eye on a large display at 100% zoom, on the default dark theme.

**How to avoid:**
- **Structural rule: decorative layers paint behind text, never above it.** Overlay pseudo-elements get a `z-index` below the content layer (see C4) in addition to `pointer-events: none`.
- Where an effect must paint above text (scanlines are the point), cap alpha low (start ≤ 0.05 for full-viewport scanlines; ≤ 0.10 only in background-only regions) and **prove the worst case**: composite `text`/`textMuted` over `background` with the maximum overlay alpha, recompute the WCAG ratio, and require every `MATRIX` threshold to still hold. Bake this as a Node test over all 21 themes, reusing `contrastRatio`/`round2` from `themes.mjs` (the engine already exports the math; never re-implement it).
- **Never** put `opacity`, `filter` (`brightness`/`contrast`/`saturate`), or `mix-blend-mode` on an ancestor of text. Those multiply across everything and are invisible to the token gate.
- Vignette: fully transparent inside the content column, dark only in the outer margin; test at 320px where content fills the viewport.
- Record worst-case ratios in the phase notes (or beside the existing contrast badges on the preview) so the claim is measured, not asserted.

**Warning signs:**
Badges say PASS but a screenshot of the components table is hard to read; muted text disappears at 200% zoom; the effect looks fine on the dark default and fails on `harry_potter_moodboard_ui`, `yumeroom_ui` or `gundam_ui`; you catch yourself raising font weight to compensate.

**Phase to address:**
P-LAY (caps + structural rule), re-verified in P-GATE (composited-contrast test + UAT).

---

### C2: "Effects on literally every element" implemented as `* { … }` / `*::before { content: "" }`

**What goes wrong:**
`*::before{content:"";position:absolute;inset:0}` creates a box for every element. In tables, pseudo-elements become anonymous table boxes and shift columns; on replaced elements (`img`, `input`, `select`, `textarea`, `iframe`) they do not render at all (inconsistent coverage); on inline elements absolutely positioned children can affect line boxes; `position: relative` on everything re-parents existing absolutely positioned children (`.slow` inside `.viewer-stage`, tooltips, sticky bars); `border`/`padding` on `*` changes geometry; `z-index` on everything creates hundreds of stacking contexts and slows paint. Interaction breaks too: a pseudo overlay without `pointer-events:none` swallows every click, and generated content gets selected and copied.

**Why it happens:**
The phrase is about visual coverage, but `*` is the shortest way to express "everywhere".

**How to avoid:**
Interpret the mandate as **"the layer covers every page and every theme"**, not "every element owns a pseudo-element". Budget **at most four fixed page-level overlays** (`html::before`, `html::after`, `body::before`, `body::after`) plus one static box/text rule set. Use `:where(...)` selector lists for box styles rather than `*`. Never set `content` on a universal pseudo. Never set `position`, `display`, `border`, `padding`, `margin`, `width`, `height`, `outline` or `z-index` on `*`. For box styles prefer non-layout properties (`box-shadow`, `background-image`, a `border-radius` var consumed by existing component rules).

**Warning signs:**
`generate --check` shows diffs on every artifact; table columns shift by a pixel; the viewer's "taking too long" note is offset; clicking a tag hits the overlay; copied text contains junk.

**Phase to address:**
P-LAY.

---

### C3: `filter` / `transform` / `backdrop-filter` / `will-change` / `contain` on an ancestor re-parents the fixed drawer, viewer and sticky bar

**What goes wrong:**
MDN states the containing block for `position: absolute` **or** `fixed` is formed by the nearest ancestor with a non-`none` `filter`, `backdrop-filter`, `transform`, `perspective`, `rotate`, `scale` or `translate`, a `contain` of `layout`/`paint`/`strict`/`content`, a `will-change` naming one of those properties, or `content-visibility: auto` (verified 2026-12-09). This repo has fixed-position UI: `.reader{position:fixed;inset:0 0 0 auto}` in `reader.mjs`, `.viewer{position:fixed;inset:0}` and the toast in `render.mjs`, plus sticky `.theme-bar` (z-index 10) and `.filter-bar` (z-index 10). A "subtle blur/glow" filter on `html`/`body`/`#app` makes that ancestor the containing block and a stacking context: the drawer can stop being flush to the viewport, the viewer can be offset, and the sticky bars can stop sticking. It also changes the backdrop root for the viewer's `backdrop-filter: blur(6px)` (verified containing-block property), so the intended blur may blur the wrong subtree or stop working. `filter` also rasterises the whole page into one layer, changing text rendering and memory on some GPUs.

**Why it happens:**
`filter` on `body` is the obvious way to get a global CRT/phosphor tint, and the breakage is invisible on a short page with the drawer closed.

**How to avoid:**
Ban `filter`, `backdrop-filter`, `transform`, `perspective`, `rotate`, `scale`, `translate`, `contain: layout|paint|strict|content`, and `will-change: filter|transform|…` on `html`, `body`, and any ancestor of `.viewer`, `#reader`, `.theme-bar`, `.filter-bar`. Encode it as a Node test that scans the generated CSS: those properties may appear only on effect overlay selectors (or a documented allowlist of leaf decorative elements). Apply filters to leaf pseudo-elements only. Re-run the drawer/viewer/fullscreen UAT after every effect change.

**Warning signs:**
Drawer no longer flush right; viewer backdrop stops blurring the grid; sticky bar scrolls away; fullscreen viewer offset; content jumps 1px when effects are enabled.

**Phase to address:**
P-LAY; verified in P-GATE UAT.

---

### C4: Effect layers above the chrome, or blend modes that erase content

**What goes wrong:**
The current order is `.viewer` z-index 50, `.theme-bar`/`.filter-bar` 10, toast 60, and the reader `<dialog>` in the top layer. An overlay at `z-index: 100` visually covers the theme switcher, viewer controls and toast (still clickable only if `pointer-events:none`, but unreadable). `mix-blend-mode` on an overlay above text blends glyphs into the background: on light paper themes a light overlay with `multiply`/`overlay` can make text vanish; on dark themes `screen`/`plus-lighter` washes it out. `mix-blend-mode` also creates a stacking context (verified MDN), so ordering stops being explainable by `z-index` alone. `isolation: isolate` on `body` changes what every blend sees, including the dialog backdrop. A `z-index: -1` pseudo on `body` can paint behind the body background and disappear entirely.

**Why it happens:**
Effects are developed as an isolated snippet, then appended last to a stylesheet that already has a layered page.

**How to avoid:**
Write the layer order down as a contract and assert it in a test: **background overlays 0 < content 1 < sticky bars 10 < viewer 50 < toast 60 < top-layer dialog.** Put `isolation: isolate` on `html` once, place overlays at `z-index: 0` (never negative), and do not raise page content above them except top-level containers that already create stacking contexts. Every overlay: `pointer-events: none; user-select: none`. No `mix-blend-mode` above text; if used at all, only on background layers below content, tested on all 21 themes plus drawer and viewer. Never blend the drawer. Add a UAT row: with effects on, click a card → viewer → fullscreen → drawer → Esc twice.

**Warning signs:**
Theme select buried under grain; drawer text tinted; buttons hard to see; `difference` produces black boxes on some themes; content invisible only on a light theme.

**Phase to address:**
P-LAY; verified in P-GATE.

---

### C5: CRT flicker can cause seizures — the reduced-motion deviation does not waive WCAG 2.3.1

**What goes wrong:**
The milestone accepts ignoring `prefers-reduced-motion`. That covers the *motion preference*, not *flash safety*. WCAG 2.3.1 (Level A) requires that nothing flash more than three times in any one second, or that the flash be below the general/red flash thresholds (verified W3C). A full-viewport CRT flicker at ~10–20 Hz, or a pulsing phosphor glow with a large luminance delta, is the classic trigger for photosensitive seizures. Red-accent themes (`first_order_ui` accent `#ff122b`) are highest risk because saturated-red flashing has a lower threshold. Rolling scanlines and pulse can additionally cause motion sickness/vestibular symptoms.

A second, distinct criterion must be decided explicitly: **WCAG 2.2.2 Pause, Stop, Hide** (Level A) covers moving/blinking content that starts automatically, lasts more than 5 seconds and runs in parallel with other content; a permanent decorative animation normally needs a pause/stop/hide mechanism unless it is essential. The reduced-motion deviation does not automatically resolve 2.2.2. Decide: a tiny CSS-only pause toggle (all 24 pages already ship a script), or a second explicitly recorded deviation.

**Why it happens:**
"Animations run always" is read as "no accessibility work is needed", and flicker is tuned to *look* like a CRT rather than to a flash budget.

**How to avoid:**
- Flicker: frequency ≤ 3 Hz **and** tiny amplitude (e.g. opacity 0.97–1.0), or keep the luminance change below the general flash threshold. Prefer slow breathing (≤ 0.5 Hz).
- Never full-screen high-amplitude flashing, never strobe, never red pulsing above 3 Hz.
- Rolling scanline: period ≥ 6–8 s, low alpha, narrow band. Pulse: period ≥ 2 s, amplitude ≤ 5%.
- Do **not** set `animation`/`transition` on `*` — that also overrides the reader's existing `@media (prefers-reduced-motion: no-preference)` drawer transition in `reader.mjs`.
- Record the deviation with its exact scope in PROJECT.md/README ("decorative theme motion ignores the preference; flash capped at ≤3 Hz; pause control: yes/no"). Add a test pinning the deliberate absence of a reduced-motion guard (so a later contributor does not silently "fix" it) **and** a test pinning the caps.
- Run a flash analysis (PEAT or Harding FPA) on the worst theme before acceptance.

**Warning signs:**
The animation reads as "CRT refresh"; it is most visible in peripheral vision; the screen visibly dims once per second; a full-screen layer swings more than ~5% luminance.

**Phase to address:**
P-ENG (caps), P-LAY (implementation), P-GATE (record + flash check).

---

### C6: Authored effect parameters become CSS injection

**What goes wrong:**
`effects` values are authored JSON interpolated into the stylesheet: `border-style: ${style}`, `content: "${label}"`, `animation-name: ${name}`, `background-image: url(${texture})`, or a theme key spliced into a selector without `THEME_KEY_RE`. A value like `solid; } body{display:none} /*` injects arbitrary CSS; `url(...)` causes external fetches. Numbers arrive as `"0.5"`, `NaN`, `Infinity` (from arithmetic), `-0`, `1e21`, or `true`, and `String(n)` can emit exponent notation. The existing engine already prevents this for tokens with a shared character ban plus per-token grammars (`GRAMMAR.banned`, `checkToken` in `themes.mjs`); effects need the same discipline, not ad-hoc template strings.

**Why it happens:**
Effects feel "internal and trusted", so authors reach for string concatenation instead of the allowlist pattern already proven for tokens.

**How to avoid:**
- Enum fields: validate against an exact allowlist, then map the enum to an **engine-owned constant CSS fragment** (`{ scanline: 'repeating-linear-gradient(…)' }`). Never interpolate the authored string.
- Numeric fields: `typeof === 'number'`, `Number.isFinite`, range + per-effect caps; canonicalise through one formatter (fixed decimals, strip trailing zeros); never locale APIs or raw `String()`.
- No author-supplied colours, lengths, fonts, URLs, or `var()`/`attr()`/`url()` text. If a colour is needed, reference a **token key** from a closed set.
- Reject unknown keys (exact-set per level), `__proto__`/`constructor`/`prototype`, arrays where objects are expected, and interior control characters/BOM (reuse the existing ban).
- Selector fragments: fixed literals plus `THEME_KEY_RE`-validated keys only.
- Fuzz each field with `</style><script>`, `;`, `}`, `url(`, quotes, backslashes, `@import`, newline.

**Warning signs:**
`themes.json` holds a string where the schema says number; generated CSS contains `;}` or `url(`; no test greps the stylesheet for `@import`/`expression(`.

**Phase to address:**
P-ENG.

---

### C7: Determinism and byte-baseline churn

**What goes wrong:**
The v2.0 gate is exact bytes: `generate --check` byte-compares 26 artifacts, `byte-baseline.test.mjs` pins SHA-256 for 24 artifacts, and 515 tests pin CSS contents, section counts, `:root[data-theme="` occurrences, `KIT_CSS` purity, identical DOM across themes, and double-render/shuffled-key determinism. One effect rule on every page changes all 24 HTML artifacts and all 21 variants pages; every baseline hash goes stale. If emission depends on JSON key order, floating arithmetic, `String(number)`, `toFixed` differences or platform line endings, output stops being deterministic. A `{ ...DEFAULTS, ...authored }` merge preserves author key order and fails the shuffled-key test.

**Why it happens:**
Effects look like presentation, not data; the byte gate treats them as data anyway.

**How to avoid:**
- One canonical value formatter (e.g. round to 4 decimals, strip trailing zeros, normalise `-0`), unit-tested on edge values.
- Emit in a fixed `EFFECT_KEYS` order, never `Object.keys(authored)`.
- Keep effect custom properties inside the existing `:root` / `:root[data-theme="<key>"]` blocks so selector-count tests stay valid; if a second selector block per theme is genuinely needed, update that test in the same commit with an explained diff.
- Re-record the SHA-256 baseline (`KD_RECORD_BASELINE=1`) as its own reviewed task with a written reason for every changed hash; never weaken the test. Keep `catalogue.json` and `components.json` byte-identical as proof no effect data leaked into public envelopes.
- Run the suite on a clean tree; PowerShell/CRLF is a known hazard (STATE tooling notes).

**Warning signs:**
`generate --check` reports 24 stale; a hash differs between two runs; CSS contains `0.30000000000000004` or `1e-7`; a test fails only on Windows.

**Phase to address:**
P-ENG + P-GATE.

---

### C8: Effects paint over mockup previews and reference media, so the catalogue misrepresents its content

**What goes wrong:**
The root viewer iframe and the variants pages' reference images are the product. A full-viewport grain/vignette/scanline overlay above them tints the preview; a `filter`/`opacity` on `.viewer-stage` or the variants media container filters the actual mockup pixels. CSS cannot cross into the iframe document (separate document), so the mockup HTML itself is safe — the lie is purely visual, which is worse because it is silent.

**Why it happens:**
A fixed overlay is naturally "above everything", and the viewer is just another element.

**How to avoid:**
Overlays live below the viewer (C4 contract) and are excluded from the fullscreen wrapper; never filter/opacity `iframe`, `img`, `video`, `.viewer-stage`, `.viewer-wrap`, or the variants reference section; exclude `iframe`/`img`/`video` from broad box/text rules. Add a UAT row comparing a screenshot of the viewer with the mockup opened standalone.

**Warning signs:**
Mockup looks washed out in the catalogue but fine opened directly; reference images visibly noisy; fullscreen still shows grain.

**Phase to address:**
P-INT + P-GATE.

---

### C9: Twenty-one theme effect blocks collide through shared keyframe names and the `:root` fallback

**What goes wrong:**
`theme-preview.html` ships **all** themes' CSS at once (`renderThemeCss` emits `:root` plus one `:root[data-theme="<key>"]` block per theme). If each theme emits `@keyframes kd-flicker{…}` with its own amplitude, the last definition wins for every theme (keyframe names are global). If each theme emits `:root[data-theme="x"]::before{…}`, the `:root[data-theme="` count doubles and the stylesheet grows 21×. If the `:root` fallback carries the default theme's effect values and a theme block overrides only some properties, the default's scanline/grain bleeds into themes that never set them.

**Why it happens:**
Per-theme CSS is easy to reason about in isolation; the preview concatenates all of it.

**How to avoid:**
Per-theme blocks declare **only custom properties** (`--kd-fx-*`) next to the tokens; **one shared static effect layer** consumes them; **one shared set of `@keyframes`** either uses `var()` or animates fixed generic values with per-theme `animation-duration`/`animation-delay`. If per-theme keyframes are unavoidable, namespace them with the validated theme key. Always emit a complete property set per theme (or `initial` each property) so nothing bleeds. Test by switching through all 21 themes and diffing computed values; assert `:root[data-theme="` count is unchanged (`theme-preview.test.mjs` currently pins it).

**Warning signs:**
Switching themes changes nothing; two themes animate identically; the CSS file doubles; a property sticks after switching away.

**Phase to address:**
P-PRV, with the rendering shape decided in P-ENG.

---

### C10: Glow at high strength makes text illegible even when the colour pair passes

**What goes wrong:**
`text-shadow: 0 0 <blur> <colour>` spreads luminance around every glyph. At high blur/alpha the glyph edge is no longer the highest-contrast boundary: small text smears, thin fonts (`Share Tech Mono`, `Rajdhani` at 12px) disappear, and the halo lowers *effective* contrast (C1). Shadows inherit, so a heading rule glows inside table cells, links and code. Multiple shadows (glow + scanline + grain) compound. On light themes a light halo around dark text looks blurry; on `label-on-accent` buttons a halo in the background colour erodes the glyph.

**Why it happens:**
Glow is the easiest way to look "phosphor", and it is tuned on headings only, then applied globally.

**How to avoid:**
Glow only on display/heading selectors, never body copy, tables, code, form values or drawer content. Cap blur (≈ ≤ 0.08em for text; larger only for 32px display) and alpha (≤ 0.3). Derive the glow colour from the text colour (same hue, low alpha), or use a background-coloured halo on light themes; never an arbitrary accent. One shadow only. Screenshot at 100% and 200% zoom on all 21 themes.

**Warning signs:**
"Bold looks fuzzy"; links lose their underline; the contrast badge passes while the paragraph is hard to read; you raise font-weight to compensate.

**Phase to address:**
P-LAY + P-PRV.

---

### C11: Full-page blur, animated gradients and universal `will-change` make long pages janky

**What goes wrong:**
`components.html` is ~529 KB with hundreds of table rows; the root is ~438 KB. A full-viewport `backdrop-filter: blur()` re-reads and blurs the backdrop every frame; animating `background-position` on a full-page repeating gradient repaints the viewport each frame; animating `filter`/`box-shadow` repaints large areas; `will-change` on `*` (or many elements) reserves GPU memory per layer and can make things slower; per-element overlays multiply paint layers; SVG `feTurbulence` noise rasterises expensively on every paint; `background-attachment: fixed` is janky on mobile.

**Why it happens:**
The effect is authored on a short demo page and shipped to the longest pages.

**How to avoid:**
Animate only `opacity` and `transform`. Implement the rolling scanline as a small strip translated with `transform: translateY()`, not a `background-position` animation. Keep grain static and tiled (small tile), never animated. No `backdrop-filter` on full-page layers, no `box-shadow`/`filter` animation, `will-change` on at most the 1–2 overlay layers (or none). Test the longest page with 4× CPU throttle + mobile emulation and record long tasks/frame time.

**Warning signs:**
Scroll jank on `components.html`, fan noise at idle, high GPU memory, paint flashes in DevTools, mobile battery drain.

**Phase to address:**
P-LAY; measured in P-GATE.

---

### C12: Effects apply inside the reader drawer and over rendered README content

**What goes wrong:**
The native `<dialog>` is in the top layer, so page-level overlay pseudo-elements under it will not cover it (good) — but global `text-shadow`, `letter-spacing`, `filter`, `opacity` or `*::after` rules still apply to the dialog and its cloned README content. READMEs carry code fences, tables, hex chips and CMP pills; glow/scanlines over them make the primary documentation surface unreadable, and the drawer's search highlights and TOC compete with the effects.

**Why it happens:**
Top layer is assumed to mean "immune to the effect layer"; it only protects against z-index/stacking overlays.

**How to avoid:**
Scope text effects away from `dialog` (reset `dialog, dialog *`, or apply effects only to page-level selectors, never `*`). No `filter` on body/html (C3). Keep overlays below the top layer. UAT: open a README from root, components and variants pages; run search; click a TOC entry; read a code block.

**Warning signs:**
README text tinted; search marks hard to see; code fences have shadows.

**Phase to address:**
P-INT + P-GATE.

---

## Moderate Pitfalls

### M1: Box styles change geometry and fight focus indicators

**What goes wrong:** `border` on broad selectors changes box sizes (especially where `box-sizing` is not `border-box`), doubles table-cell borders, and shifts layout; `outline` effects override `:focus-visible`, removing the only keyboard affordance; `box-shadow` on every element is paint-expensive and can be clipped by `overflow:hidden` parents.
**Prevention:** Use `box-shadow: inset 0 0 0 1px` instead of `border` where geometry must not change; never set `outline` (focus owns it); keep the effect rule before/at lower specificity than `:focus-visible`; assert in a test that no effect selector sets `outline`.
**Phase:** P-LAY.

### M2: Effects applied to form controls and interactive chrome

**What goes wrong:** The theme switcher is a native `<select>`, the token editor has 10 text inputs, the components page has filter inputs. Overlays over them hurt readability; `::before`/`::after` do not render on replaced controls (inconsistent look); changing `appearance` or `background` can break native affordances and the dropdown popup (which is OS-level and above all CSS anyway).
**Prevention:** Exclude `input`, `select`, `textarea`, `button` from text/overlay effects, or keep overlays strictly behind them. Never change `appearance`. Test keyboard operation on the theme bar and editor.
**Phase:** P-LAY + P-PRV.

### M3: Overlays forget `pointer-events: none` / `user-select: none`

**What goes wrong:** A fixed overlay without `pointer-events:none` makes every link, button, select and the viewer unusable; generated content can be selected and copied, polluting clipboard text.
**Prevention:** One effect-layer rule sets `pointer-events:none; user-select:none;` and a test asserts both on every overlay selector. Never generate textual `content`.
**Phase:** P-LAY.

### M4: Forced-colors, print and reduced-transparency are ignored

**What goes wrong:** In Windows High Contrast (`forced-colors: active`) backgrounds and shadows are stripped but filters and some gradients remain, so overlays can become solid blocks hiding text. Printing includes dark CRT backgrounds and overlays, wasting ink. Users with reduced-transparency preferences still get the layers. The accepted deviation covers *motion*, not these.
**Prevention:** `@media (forced-colors: active)`, `@media print` and `@media (prefers-reduced-transparency: reduce)` disable decorative layers. Test with Edge forced-colors emulation.
**Phase:** P-LAY.

### M5: Viewport-unit and mobile sizing mistakes

**What goes wrong:** `width: 100vw` includes the scrollbar and can introduce horizontal overflow under a fixed overlay; `height: 100vh` jumps with mobile toolbars.
**Prevention:** `position: fixed; inset: 0` instead of `100vw/100vh`; use `100dvh` where a height is unavoidable; test 320–390px.
**Phase:** P-LAY.

### M6: Noise-generation cost and encoding

**What goes wrong:** A full-size SVG `feTurbulence` data URI is expensive to rasterise on every paint and huge in the stylesheet (×26 artifacts); a large noise image defeats tiling; base64 vs percent-encoding and line endings make bytes non-deterministic; animated noise repaints.
**Prevention:** A tiny static tile (64–128px) repeated, encoded deterministically (Node `Buffer` base64), never animated; measure the page-weight delta and include it in the baseline rationale.
**Phase:** P-ENG (generation) + P-LAY.

### M7: Scanline moiré at zoom and high DPI

**What goes wrong:** A 1px repeating gradient aliases into moiré bands at devicePixelRatio 2 or 200% zoom, and at fractional browser zoom levels.
**Prevention:** Use even multiples (2px/4px), avoid sub-pixel gaps, and screenshot at 100/150/200% and on a HiDPI emulation.
**Phase:** P-GATE UAT.

### M8: The Effects demonstration section is contaminated by its own effects

**What goes wrong:** `theme-preview.html` gains an "Effects" demonstration section per family; because effects are global, the specimens themselves (scanline sample, glow sample, text sample) render under the active theme's effects, so they cannot be compared or read.
**Prevention:** Isolate specimens (`isolation: isolate`, effect-free container, explicit `--kd-fx-*: initial`), or show each effect family as a captioned isolated swatch. Keep the section's DOM/copy constant across themes so the "identical DOM across themes" test keeps meaning.
**Phase:** P-PRV.

### M9: Live editor and contrast badges desync from effects

**What goes wrong:** The token editor writes `--kd-*` on the kit and re-renders badges. If effect CSS reads separate `--kd-fx-*` values computed at generation time, edits won't update effects; if effects read `--kd-*` directly they do update, but an edited background can destroy effect readability while the badges still say PASS. The export block remains token-only and may look like a complete theme.
**Prevention:** Effects consume `--kd-*` where colour is involved (no duplicated colour values); the editor needs no new writes; if it does, reset must remove them symmetrically and a test pins add/remove. Add a note that badges exclude effect compositing. Label the export as tokens-only.
**Phase:** P-PRV.

### M10: The effects layer assumes `--kd-*` tokens that 23 of 24 pages do not define

**What goes wrong:** Only `theme-preview.html` includes `renderThemeCss`. `index.html`, `components.html` and the 21 `variants.html` pages define their own `--bg`, `--line`, `--accent` variables (see `READER_CSS`, `COMPONENTS_CSS`, `VARIANTS_CSS`). An effect layer written as `var(--kd-accent)` silently resolves to nothing on those pages: CSS declarations with an unresolvable `var()` become invalid at computed-value time and fall back to the property's initial value, so the effect disappears with no error.
**Prevention:** Decide per page: either emit the theme's `--kd-*` declarations on every page (names don't clash with `--bg` etc.) or make the effect layer self-contained with its own `--kd-fx-*` namespace emitted per page. Add a per-page test that every `var()` used by the effect layer is defined in that page's stylesheet.
**Phase:** P-INT.

---

## Minor Pitfalls

### m1: `transition` / `animation` on `*` overrides component transitions

**What goes wrong:** `.card{transition:border-color .15s,transform .15s}` and the reader's reduced-motion-guarded drawer transition get overridden by a universal declaration.
**Prevention:** Never set `transition`/`animation` on `*`; scope to the overlay pseudo-elements only.
**Phase:** P-LAY.

### m2: `var()` inside `@keyframes` has browser variance

**What goes wrong:** Custom properties in keyframe declarations are substituted per element and historically inconsistent across engines; a silently unsupported `var()` leaves the animation at its initial value.
**Prevention:** Prefer fixed keyframe values plus per-theme `animation-duration`/`opacity`; if `var()` is used, verify in Chromium, Firefox and WebKit and keep a fixed fallback.
**Phase:** P-ENG + P-GATE.

### m3: Animation keeps running behind the modal drawer/viewer

**What goes wrong:** The full-page overlay keeps animating while a modal dialog is open, burning CPU for content nobody can see (the backdrop hides it).
**Prevention:** Pause decorative animations while a dialog is open via `body:has(dialog[open]) .fx-layer{animation-play-state:paused}` (progressive; no JS needed) or accept and measure the cost.
**Phase:** P-LAY.

### m4: Effects change text metrics through `letter-spacing` / `word-spacing` / `text-transform`

**What goes wrong:** Broad typography effects reflow text and change line counts, making the byte-pinned layouts and the drawer's TOC positions drift.
**Prevention:** Restrict typographic effects to decorative headings; never on body/table/drawer content.
**Phase:** P-LAY.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| `* { … }` for the "every element" mandate | Looks complete in one rule | Layout/interaction/performance bugs across 26 artifacts; every future page inherits them | Only for non-layout paint properties on the four overlay pseudo-elements — never for `content`, `position`, `border`, `display`, `z-index` |
| Ignoring `prefers-reduced-motion` with no pause control | Uninterrupted CRT aesthetic | WCAG 2.2.2 exposure and motion-sickness reports; a second deviation discovered at audit time | Only with 2.3.1 compliance proven, a recorded deviation, and an explicit 2.2.2 decision |
| Re-recording the SHA-256 baseline on every effect tweak | Fast iteration | The byte gate stops being a regression proof | Only for reviewed diffs with a written rationale per re-record |
| Per-theme `@keyframes` copies | Simple mental model per theme | Name collisions and stylesheet bloat in the all-themes preview | Only if namespaced by the validated theme key |
| Free-form effect strings interpolated into CSS | Fast authoring of new effects | Injection and non-determinism; the token grammar's guarantees are lost | Never |
| Glow via `text-shadow` on all text | Instantly "phosphor" | Illegible body copy, table and code; contrast badges lie | Never on body/table/code/drawer text |
| One shared effect CSS injected into every composer | Single source of truth | Pages with different variable names silently lose colour (M10) | Only with a per-page `var()`-defined test |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| `themes.json` → `validateTheme` | Adding `effects` inside each theme object: `validateTheme` enforces the exact 10-token set and rejects extras (`theme-token-set`) | Split `{ tokens, effects }` in one normalisation step before `validateTheme`, or extend the contract deliberately; update tests that pin exact keys |
| `renderThemeCss` → `theme-preview.test.mjs` | Emitting a second `:root[data-theme="x"]` block per theme for effects: the test counts those selectors and expects exactly one per theme | Put effect custom properties inside the existing block; or update the test in the same commit with an explained diff |
| `renderThemeCss` → `:root` fallback | Theme blocks override only some effect props, so the default theme's values bleed through | Emit a complete property set per theme, or `initial` every property |
| Engine → `validate.mjs` | Cramming effect errors into `THEME-01` loses specificity; adding codes without a fixed order makes output non-deterministic | Extend the named-code family (`THEME-05…`) and keep the fixed bucket order (shape → set → contrast → exemptions → effects) |
| `theme-preview` → switcher | Per-theme keyframes with the same name: last wins for everyone | Shared keyframes with vars, or namespaced names |
| `theme-preview` → token editor | Effects read generation-time values, so live edits don't update them | Effects consume `--kd-*`; if new inline props are written, reset must remove them |
| `renderVariantsPage` | Its signature has no `themeFile`, so the per-theme effect cannot reach it | Thread `themeFile` through `expectedArtifacts` and the renderer closure; keep render functions pure |
| Reader drawer | Assuming top layer makes the dialog immune to global `text-shadow`/`filter` | Reset effects inside `dialog`, keep filters off ancestors |
| Viewer | Full-page overlay above `.viewer` (z-index 50) or filter on `.viewer-stage` | Layer contract (C4); never filter the stage/iframe |
| `expectedArtifacts` → `generate --check` | Forgetting that 24 HTML artifacts change at once and treating `--check` failure as a bug | Re-render, then re-record the baseline with a reviewed diff |
| `catalogue.json` / `components.json` | Accidentally serialising effect data into public envelopes | Keep them byte-identical as the regression proof |
| `main`/`master` Pages root | Hard-coding `/` or absolute asset URLs in the effect layer | Relative URLs only; the validator already greps for `src="/"`/`href="/` |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Full-viewport `backdrop-filter: blur()` | Scroll jank, high GPU, fans | Static gradient/noise instead; never animate it | Immediately on `components.html` |
| Animating `background-position` on a full-page gradient | Per-frame full-viewport repaint | Translate a small strip with `transform` | On any page longer than one screen |
| Animating `filter` / `box-shadow` | Large repaints per frame | Pre-render the effect; animate `opacity` only | At 300+ elements |
| `will-change` on `*` or many elements | GPU memory blow-up, worse performance | At most 1–2 overlay layers, or omit | On mobile / low-VRAM |
| Per-element pseudo overlays | Hundreds of paint layers, slow layout | Four page-level overlays max | With 26 artifacts × hundreds of elements |
| SVG `feTurbulence` noise data URI | Expensive rasterisation every paint; large CSS | Tiny static tiled noise or CSS gradient speckle | On every scroll/repaint |
| Animated text glow | Repaint of every text run | Static shadow; animate only overlay opacity | On long README/table pages |
| `transition` on `*` during theme switch | Hundreds of simultaneous transitions | No universal transitions | Switching themes on the preview |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Interpolating authored effect strings into CSS | Arbitrary CSS injection (`;}` breaks out), hiding content, external fetch via `url()` | Enum → engine-owned constant; never raw interpolation |
| Allowing `url()`, `var()`, `attr()`, `@import` from effect text | External requests/tracking, injection | Reuse the token ban list; no author URLs |
| Trusting `typeof value === 'number'` alone | `NaN`/`Infinity`/exponent output produce invalid or extreme CSS | `Number.isFinite` + range + canonical formatter |
| Spreading parsed JSON into defaults | `__proto__` pollution / order-dependent output | Explicit per-key pick; null-prototype maps where keys are dynamic |
| Unvalidated theme key in a selector or keyframe name | Selector injection / broken CSS | `THEME_KEY_RE` (already in `renderThemeCss`) |
| Unbounded values (blur 99999px, duration 0.001s) | Denial of service, seizure risk | Per-effect caps as engine data (like `RADIUS_CAPS`) |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Scanlines/grain over body text | Reading fatigue, especially low vision | Paint behind text; cap alpha if above |
| Glow on all text | Blurry, illegible copy | Headings only, low alpha, one shadow |
| Fast flicker | Headache, dizziness, seizure risk | ≤ 3 Hz and tiny amplitude, or none |
| Rolling scanline over the whole viewport | Motion sickness | Long period, small band, low alpha |
| Effects over controls | Theme select/editor/filter hard to use | Exclude controls or keep layers behind them |
| Effects over the mockup preview | Catalogue misrepresents the mockups | Keep viewer clean; compare against standalone |
| Effects inside the drawer | READMEs unreadable | Reset effects in `dialog` |
| CRT applied to warm-paper themes | Incoherent identity; contrast risk on light themes | Let effects be per-theme and allow neutral/zero; paper themes get grain/vignette, not scanlines |
| Badges that ignore effects | False confidence | Note that ratios exclude compositing, or add an effective-contrast row |

## "Looks Done But Isn't" Checklist

- [ ] **All 21 themes switched through:** light themes checked for overlay darkening, dark themes for glow wash-out, red-accent theme checked for flash risk.
- [ ] **Drawer:** opened from root, components and a variants page; search and TOC used; code fence read; Esc restores focus.
- [ ] **Viewer:** opened, iframe compared against the standalone mockup, fullscreen entered/exited, toast still visible.
- [ ] **Interaction:** every link/button/select still clickable; tab order unchanged; overlays are `pointer-events:none; user-select:none`.
- [ ] **Sticky chrome:** theme bar and filter bar still stick; z-index contract holds.
- [ ] **Zoom/DPR:** 200% zoom (WCAG 1.4.4) and HiDPI checked for scanline moiré and text legibility.
- [ ] **Mobile:** 320–390px, `dvh`, no horizontal scrollbar.
- [ ] **Forced colors / print:** overlays disabled and content readable.
- [ ] **Flash safety:** measured frequency/amplitude under 3 Hz / threshold; PEAT or Harding analysis recorded.
- [ ] **Reduced-motion deviation:** scope recorded; existing component guards untouched; pause-control decision (2.2.2) recorded.
- [ ] **Injection:** each effect field fuzzed with `</style>`, `;`, `}`, `url(`, quotes, backslash.
- [ ] **Determinism:** double render and shuffled theme/effect key order produce identical bytes; no exponent/float noise in CSS.
- [ ] **Gate:** `validate --strict` 0 errors, `generate --check` 26/26, baseline re-recorded with reviewed diff, `catalogue.json`/`components.json` byte-identical.
- [ ] **Performance:** long-task measurement on `components.html` with CPU throttle recorded.
- [ ] **Fidelity:** iframe and reference images are untinted and unfiltered.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Text unreadable under effects | LOW | Lower the layer's alpha cap, move it behind content, drop the glow from body text; re-run the composited-contrast test |
| Drawer/viewer broken by a filter ancestor | MEDIUM | Remove the filter from the ancestor; move it to a leaf overlay; re-run drawer/viewer UAT |
| Seizure-risk animation shipped | HIGH | Stop the animation immediately (disable the effect), re-tune to ≤ 3 Hz / threshold, run a flash analysis, record the deviation |
| Injection discovered | HIGH | Ban the field shape, replace with enum → constant mapping, add fuzz tests, regenerate all artifacts |
| Baseline churn out of control | MEDIUM | Re-render once, review the diff by category, re-record with rationale; never re-record to make a red test green |
| Stacking/z-index regression | MEDIUM | Restore the documented layer contract, add an assertion, re-test drawer/viewer/fullscreen |
| Keyframe collision | LOW | Rename per theme or move to shared keyframes with vars |
| Page weight/jank | MEDIUM | Replace animated gradients with a translated strip; drop noise to a tiny tile; measure again |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention phase | Verification |
|---------|------------------|--------------|
| C1 contrast harm | P-LAY | Composited worst-case ratio test over 21 themes + screenshot UAT |
| C2 universal selectors | P-LAY | CSS scan: no `*` rule with `content`/`position`/`border`/`z-index`; layout diff review |
| C3 filter ancestor | P-LAY | CSS scan allowlist + drawer/viewer/fullscreen UAT |
| C4 stacking/blend | P-LAY | Layer-order assertion + all-theme UAT with drawer/viewer |
| C5 seizure/motion | P-ENG, P-GATE | Cap tests, flash analysis, recorded deviation, pause-control decision |
| C6 injection | P-ENG | Fuzz tests per field; CSS banned-substring scan |
| C7 determinism/baseline | P-ENG, P-GATE | Double render, shuffled keys, CRLF/BOM, reviewed baseline re-record |
| C8 iframe/reference leakage | P-INT | Viewer-vs-standalone screenshot comparison |
| C9 keyframe/`:root` bleed | P-PRV | All-theme computed-value diff; selector-count test |
| C10 glow | P-LAY, P-PRV | 100%/200% screenshots on 21 themes |
| C11 performance | P-LAY, P-GATE | CPU-throttled long-task measurement |
| C12 drawer/README | P-INT, P-GATE | Drawer UAT (search, TOC, code) |
| M10 missing `--kd-*` on 23 pages | P-INT | Per-page `var()`-defined test |
| M1 box geometry/focus | P-LAY | Layout diff + focus-visible screenshots |
| M2 form controls | P-LAY, P-PRV | Keyboard UAT of switcher/editor/filter |
| M3 pointer-events | P-LAY | Overlay rule assertion + click UAT |
| M4 forced colors/print | P-LAY | Edge forced-colors emulation + print preview |
| M5 viewport units | P-LAY | 320px mobile check |
| M6 noise cost | P-ENG, P-LAY | Page-weight delta + paint profile |
| M7 moiré | P-GATE | 100/150/200% + HiDPI screenshots |
| M8 demo contamination | P-PRV | Specimen isolation assertion/screenshot |
| M9 editor desync | P-PRV | Edit → kit/badges/effects update test; reset symmetry |
| m1–m4 minor | P-LAY | Targeted assertions |

## Sources

- MDN, *filter* CSS property — https://developer.mozilla.org/en-US/docs/Web/CSS/filter (official docs; fetched 2026-12-09) — HIGH
- MDN, *Layout and the containing block* (fixed/absolute containing block from `filter`, `backdrop-filter`, `transform`, `perspective`, `rotate`/`scale`/`translate`, `contain`, `will-change`, `content-visibility`) — https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_display/Containing_block (fetched 2026-12-09) — HIGH
- MDN, *mix-blend-mode* (blends with backdrop in the same stacking context; creates a stacking context) — https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode (fetched 2026-12-09) — HIGH
- W3C WAI, *Understanding SC 2.3.1: Three Flashes or Below Threshold* (no more than three flashes in any 1 s, or below general/red flash thresholds; full-page content must meet it; 341×256 CSS px reference area) — https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html (fetched 2026-12-09) — HIGH
- W3C, *WCAG 2.2 SC 2.2.2 Pause, Stop, Hide* (mechanism for auto-starting motion lasting > 5 s unless essential) — https://www.w3.org/TR/WCAG22/#pause-stop-hide (standard text, not re-fetched this session) — MEDIUM; confirm with the author
- MDN, *prefers-reduced-motion* — https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (standard; known) — HIGH
- web.dev, animation performance guidance (compositor-friendly `opacity`/`transform`; avoid layout/paint-triggering animations) — https://web.dev/articles/animations-guide (standard guidance, not re-fetched) — MEDIUM
- Repository inspection (local, 2026-12-09): `scripts/lib/themes.mjs` (`TOKEN_KEYS`, `GRAMMAR`, `checkToken`, `MATRIX`, `checkContrast`, `renderThemeCss`, `THEME_KEY_RE`), `scripts/lib/validate.mjs` (`THEME-01..04` fixed order), `scripts/lib/theme-preview.mjs` + `.test.mjs` (selector-count, KIT_CSS purity, identical-DOM, 16-section order, contrast-last), `scripts/lib/reader.mjs` (fixed dialog, top layer, reduced-motion-guarded transition), `scripts/lib/render.mjs` (viewer z-index 50, toast 60, `backdrop-filter`), `scripts/lib/components.mjs` (filter bar z-index 10), `scripts/lib/variants.mjs` (page-owned `--accent` variables), `scripts/lib/artifacts.mjs` (26 artifacts / 24 HTML), `scripts/lib/byte-baseline.test.mjs` (SHA-256 pins, `KD_RECORD_BASELINE`), `.planning/PROJECT.md`, `.planning/STATE.md`, `AGENTS.md` STACK.md — HIGH for facts about this repo.

---

*Pitfalls research for: kracked_designs v2.1 Theme Effects*
*Researched: 2026-12-09*
