# Pitfalls Research

**Domain:** Extending an existing zero-dependency, deterministically generated static catalogue: (1) swapping the whole site from a private legacy CSS token vocabulary to the theme engine's `--kd-*` vocabulary on all 24 HTML artifacts, and (2) adding a `crt.curvature` effect parameter rendered as a CSS-only CRT curvature illusion.
**Project:** kracked_designs — v2.2 Unified Themes
**Researched:** 2026-12-09
**Confidence:** HIGH for repo-integration claims (every count, selector, line reference and test pin below was inspected in this tree). MEDIUM for browser mask/compositing details and performance magnitudes (MDN-verified where cited; magnitudes need browser measurement).

> **How to read the phase column.** v2.2 phases are not planned yet. Each pitfall maps to one of five proposed phase themes the roadmap can group however it likes:
> **P-VOC** shared vocabulary migration (reader + the three page CSS constants, legacy block deletion, no-legacy pin) · **P-PAGE** page-theme application (`pageTheme` policy, per-page block, page-pair contrast audit, literal removal) · **P-CURV** curvature contract + overlay CSS + preview surfaces · **P-DATA** per-theme curvature authoring · **P-GATE** safety proofs, determinism, baseline re-record and browser UAT.

---

## Critical Pitfalls

### C1: The two legacy accent families do not map 1:1 onto the engine's two accents

**What goes wrong:**
Today the legacy vocabulary runs two accent families with a documented split (11-UI-SPEC lines 291–307): `--accent` is the positive-match marker (matched badge, variants default badge, reader mark highlight and TOC current border), and `--accent-2` is the action/link/focus colour (every link, every `:focus-visible`, the ambiguous badge). The engine's preview uses its accent the other way around: `a{color:var(--kd-accent)}` (theme-preview.mjs:139) while `--kd-accent-alt` appears only in focus outlines. A mechanical rename in either direction silently changes meaning:
- `--accent → --kd-accent` + `--accent-2 → --kd-accent-alt` keeps badges on `accent`, but makes every link `accent-alt` and every focus ring `accent-alt` on a page whose engine sibling draws links in `accent` — catalogue and preview disagree.
- `--accent-2 → --kd-accent` makes links right but collapses the matched/ambiguous distinction: both badges end up the same hue, and `--accent` has nowhere to go.
- Theme hues make it worse: `first_order_ui` accent is `#ff122b` (red) and `cyberpunk_ui` is `#ffee00` (yellow) — a "matched" badge in red reads as an error. The legacy lime/cyan pair carried fixed meaning; the 21 themes' accents carry identity.

**Why it happens:**
The mapping looks like a two-row rename table, and grep finds `--accent` everywhere, so a scripted replace is tempting. The split is per-usage, not per-name.

**How to avoid:**
- Write a role ledger before editing: token → role → exact selector list, per page. Classify every legacy accent usage as *status* (matched/ambiguous), *link/action*, *focus*, or *decoration*, then map by role: links/actions → `--kd-accent`; focus → `--kd-accent-alt`; status badges → a documented decision (keep both statuses distinguishable, e.g. matched `accent`, ambiguous `accent-alt`, or a dedicated treatment).
- Keep the existing per-token selector allowlists (reader.test.mjs:140–155, components.test.mjs:787–799, variants.test.mjs:373–378) and re-derive them for the new vocabulary rather than deleting them.
- Check every theme's accent hue against its role (red accent on a "matched" badge; yellow accent on an error-ish chip).

**Warning signs:**
After migration a link and a status badge are the exact same colour; the preview and a variants page disagree on what a link looks like; the ambiguous badge disappears; a focus ring uses the same token as a link.

**Phase to address:**
P-PAGE (role ledger + mapping), pinned through P-GATE.

---

### C2: Incomplete usage inventory — the rename misses what grep-for-`var(` cannot see

**What goes wrong:**
The legacy vocabulary is consumed in several shapes, and a rename script or a human grep for `var(--bg)` catches only the first:
1. **Plain CSS references** — 116 `var(--legacy)` occurrences across variants.mjs (22), render.mjs (38), reader.mjs (35), components.mjs (21).
2. **Local alias properties defined inline** and consumed by CSS: `style="--c:${hex}"` (render.mjs:45, variants.mjs:137) for swatches, `style="--cell-color:${hex}"` (markdown.mjs:1091) for table tints. A rename that "cleans up custom properties" can break these even though they are not part of the legacy block.
3. **JS-set styles**: the copy-toast sets `toast.style.cssText` with literal `background:#b8ff66;color:#0e1013` (render.mjs:375); the theme editor calls `kit.style.setProperty(KD_CSS_VARS[token], …)` (theme-preview.mjs:1094); the scroll lock touches `document.body.style.overflow/paddingRight` (reader.mjs:526–540, not palette, but in the same class).
4. **`color-mix()` operands**: `.badge-consumer{border-color:color-mix(in srgb,var(--accent) 40%,transparent)}` (render.mjs:199–200), components.mjs:503–504, markdown.mjs:135, theme-preview.mjs:164–170 and more. A rule-shape test that only inspects `color:` declarations misses them.
5. **Attribute-only consumers**: `accent-color:var(--kd-accent)` on checkboxes (theme-preview.mjs:180), `::placeholder`, `outline`, `text-shadow`, `border-color`. No `fill=`/`stroke=` exists today (verified: no `<svg` in any generator), but the pin should still cover them for future icons.
6. **Hard-coded literals standing in for tokens**: `color:#0e1013` on pressed controls (render.mjs:182, 185), the toast, `.viewer-stage{background:#0a0c0e}` (render.mjs:229), `.slow{background:#1b1f24}` (231), `.viewer{background:rgba(6,8,10,.86)}` (220), `.reader::backdrop{rgba(6,8,10,.66)}` (reader.mjs:30), `html{color-scheme:dark}` (render.mjs:165, variants.mjs:30), `MARKDOWN_CSS`'s `#7c6df2` prompt rule (markdown.mjs:129).

**Why it happens:**
The legacy block is the visible target; its consumers are scattered across five renderer modules, inline template strings, and JS string concatenation. Grep matches text, not meaning.

**How to avoid:**
- Build the inventory as data: parse every generated artifact's `<style>` blocks and inline `style=` attributes; list every custom-property declaration and reference, every hex/rgba literal, and every JS string containing a colour. Classify each as migrated / intentionally local alias / intentionally literal.
- The final pin should scan the 24 generated HTML artifacts for legacy names with an exact alternation (`--(?:bg|panel|line|dim|mono|sans|accent|accent-2|radius|text)` inside `var(`), so `--text-muted` or a future `--text-…` is not a false positive and `--accent-2` is not shadowed by a `--accent` replace.
- If a scripted rename is used, order alternatives longest-first and assert the output contains no `--kd-kd-` (idempotency) and no orphan `--kd-accent-2`.
- Keep `--c` and `--cell-color` documented as local aliases, exempt from the pin.

**Warning signs:**
A swatch or hex chip loses its colour; the toast stays lime on a red theme; a `color-mix` border disappears; `grep -- '--dim'` is clean while a screenshot still shows the old palette.

**Phase to address:**
P-VOC (inventory + pin), P-PAGE (literal removal).

---

### C3: Cascade fights while both vocabularies coexist

**What goes wrong:**
The legacy block is declared in **four** places (reader.mjs:28 plus render.mjs:158–163, variants.mjs:23–28, components.mjs:478–481), and each page emits **two** of them (its own CSS constant and then `READER_CSS`; e.g. components.mjs:970–971, variants.mjs:186, render.mjs:241). During migration both vocabularies live side by side, and the winner depends on source order and specificity:
- **Reader palette poisoning:** `READER_CSS` is emitted *after* the effect/theme slice on every page (`${effectCss}\n${READER_CSS}`). If the reader is migrated to declare `--kd-*` fallbacks at `:root` (a natural "keep it working" shim), that `:root` block overrides the earlier theme block on pages without `data-theme` (root/components) because both are specificity (0,1,0) and the reader is later. The drawer's stylesheet then repaints the entire page with the fallback palette.
- **`:root` vs `:root[data-theme]`:** specificity is (0,1,0) vs (0,2,0). On variants pages a fallback can never override the `data-theme` block, so a bug hides there and only shows on root/components.
- **`color-scheme`:** `html{color-scheme:dark}` (type selector, 0,0,1) loses to the engine's `:root{color-scheme:…}` (0,1,0) regardless of order, but any migrated `html{color-scheme}` or inline literal re-introduces a fight; the preview test pins `color-scheme` as engine-owned (theme-preview.test.mjs:641).
- **Duplicate declarations:** two `:root` blocks declaring the same property make the computed value order-dependent and the diff unreadable.

**Why it happens:**
The reader is shared by every page and owns a defensive palette for historical reasons; migrating it first (it is the biggest file) is the natural order, and a fallback feels safer than deletion.

**How to avoid:**
- One emission point per property. The reader and page CSS constants declare **no** `--kd-*` values; they only consume them. The theme block is the sole declarer.
- Fix the composition order explicitly and pin it: theme block first or last, but the same on every artifact, and never a second declarer later.
- Delete the legacy block from all four sites in the same change as the last consumer re-points; a shim, if used at all, must be deleted in the same milestone and be guarded by the no-legacy pin (C2).
- Add a structural test: for each artifact, collect every custom-property declaration; each of the ten `--kd-*` names is declared at most once per matching selector, and no legacy name is declared at all.
- Keep `color-scheme` engine-owned (`renderThemeBlock` already emits it per theme).

**Warning signs:**
A page looks right on a variants URL but wrong at the root; the drawer matches the old dark palette while the page behind it is themed; deleting a `:root` block from reader.mjs changes every page's colours; two blocks with the same token in `git diff`.

**Phase to address:**
P-VOC (single declaration site), P-PAGE (order pin).

---

### C4: The `pageTheme` policy is "adopted" but not actually applied

**What goes wrong:**
The policy is variants → own theme, root/components → default, preview → all 21. Three ways it silently fails:
- **Conditional attribute:** `variants.mjs:95–97` sets `data-theme` only when the effect slice is non-empty (`const themeAttr = effectCss ? … : ''`). If the theme file were neutral, the variants page would carry no `data-theme` and fall back to the `:root` default. Under v2.2 the attribute must be unconditional per policy.
- **Selector/attribute mismatch:** emitting `:root[data-theme="x"]` while forgetting the attribute (or vice versa: setting the attribute while only a `:root` block exists) still renders, but the identity is a lie and any test asserting the attribute passes while the theme comes from somewhere else.
- **Premise inversion in existing tests:** `page-effects.test.mjs:180–204` asserts root/components have `<html lang="en">` with *no* `data-theme`, and `:180–192` asserts a neutral theme file is byte-inert. Both premises change in v2.2 (tokens now come from the theme file). The tests must be rewritten to the new policy, not deleted.

**Why it happens:**
`pageTheme()` already exists, so the work is dismissed as "just wiring"; the conditional attribute is inherited from v2.1 when only effects depended on it.

**How to avoid:**
- One helper that renders a page's theme block from `pageTheme(themeFile, key)` and is used by every renderer; no page hand-writes its own selector.
- A table-driven test over all 24 artifacts: resolved key equals the policy, the emitted selector shape matches the attribute (or its documented absence), exactly one theme block is emitted per page, and the preview keeps all 21.
- Decide and pin whether root/components keep no `data-theme` (selector `:root`) or gain `data-theme="<default>"`; never both conventions.

**Warning signs:**
A variants page for `gundam_ui` renders the imperial palette; `data-theme` present but the block selector is `:root`; different pages use different conventions; a test still asserting the old absence.

**Phase to address:**
P-PAGE.

---

### C5: Curvature masks clip fixed UI or hide corner content

**What goes wrong:**
The intuitive "rounded screen mask" is a mask (or `clip-path`, or `border-radius` + `overflow:hidden`) on `html`/`body`. That affects everything painted inside, including fixed chrome: `.viewer{position:fixed}` (render.mjs:220), the sticky `.filter-bar` (components.mjs:514) and `.theme-bar` (theme-preview.mjs:281), and the corner back links. The existing containing-block guard (`page-effects.test.mjs:133–146, 240–256`) bans `filter/backdrop-filter/transform/will-change/contain/perspective/rotate/scale/translate` on ancestors of fixed UI, but **`mask` and `clip-path` are not in its regex** — so the guard would not catch this. A mask also creates a stacking context (MDN, verified), which re-parents the z-index of fixed chrome. Separately, a hard rounded clip hides the 44px back link at the top-left corner and the theme `<select>` at the top-right at 320px.
There is also a self-defeating shape bug: if the overlay itself is clipped to a rounded rect, the corners receive **no** edge darkening, which is the opposite of the tube look (corners should be darkest).

**Why it happens:**
"Rounded screen mask" is read literally as clipping the screen, and masks are visually invisible to the DOM tests until a human opens the drawer.

**How to avoid:**
- Structural rule: mask/clip only the effect overlay pseudo-elements (`html::before/after`, `body::before/after`), never `html`, `body`, `:root`, `.page` or any ancestor of fixed chrome. Extend the ancestor ban list with `mask*`, `clip-path` and `overflow:hidden` (or add a dedicated test) because masks are not containing-block makers but still affect fixed descendants' painting.
- Use the mask to fade a *decorative* layer (scanlines) at the corners; paint edge darkening with an unmasked gradient so the corners get darker, not lighter.
- Cap the corner radius so no chrome inside the first ~44–48px of a corner is hidden; verify the back link and theme select at 320px and 1280px.
- The reader `<dialog>` lives in the top layer and escapes ancestor clipping, so it is not a safety net for the rest of the page.

**Warning signs:**
The back-link arrow disappears at cap; the theme select is half-hidden; the sticky bar's corners look cut; the viewer is offset; the drawer is flush but the page behind it is clipped; corners are *lighter* than the middle.

**Phase to address:**
P-CURV; re-verified in P-GATE UAT.

---

### C6: Curvature escapes the composited-contrast proof

**What goes wrong:**
The v2.1 proof composites exactly four named overlay sources (`effectOverlaySources()`, themes.mjs:874–886) over every MATRIX pair background and pins the exact residual set (`D01_RECORDED_RESIDUAL`, effects.safety.test.mjs:101–143). Curvature adds edge darkening and an inner highlight. If they are painted but not added to `effectOverlaySources`, the proof stays green while the shipped stack is darker/lighter at the edges where text actually sits. Two further subtleties:
- **Gradients are position-dependent.** The model composites a uniform alpha. The modelled alpha must be the *maximum* the gradient reaches anywhere text can sit, not its average or centre value.
- **The highlight is a light overlay.** Worst-case contrast can fall when the background behind dark text is lightened, not only when it is darkened; both directions must be modelled (the existing min-over-subsets handles this if the highlight is a source with its own RGB/alpha).
- The already-pinned `first_order_ui/label-on-accent 4.43:1` residual can only get worse; a new residual must be recorded with a human decision, never by re-thresholding (v2.1's audit accepted it explicitly).

**Why it happens:**
Curvature is developed as a visual snippet; the contrast model was written for flat overlay alphas and lives in a different module from the CSS.

**How to avoid:**
- Extend `effectOverlaySources()` with the curvature edge and highlight sources (max alpha, actual RGB), and let `worstCaseContrast` include them.
- Add curvature alphas to the `ALPHA_CAP` table in effects.safety.test.mjs:315–320 so the cap assertion covers them.
- Re-run the residual pin; if the set changes, stop and get a recorded decision (lower the cap, or record the new residual in the same style as `D01_RECORDED_RESIDUAL`).
- Keep the curvature cap in `EFFECT_CAPS` (exported) so the model, renderer and legibility test read one number.

**Warning signs:**
Badges PASS but a screenshot of the components table at the top edge is hard to read; the residual pin changes without anyone deciding; a curvature alpha exists that no test mentions.

**Phase to address:**
P-CURV (model + cap), P-GATE (residual decision + UAT).

---

### C7: A new effect field breaks fixed-count consumers and completeness invariants

**What goes wrong:**
The effect vocabulary is consumed by hand-counted tests and hand-written maps. Adding `crt.curvature` breaks or silently bypasses several:
- `themes.test.mjs:866` pins `EFFECT_PATHS.length === 9`.
- `themes.test.mjs:1297` pins the emitted-name count as `EFFECT_PATHS.length + flagCount + 6 + 9`, where `+6` (rebaked tokens) and `+9` (paint/motion lines) are hand counts; curvature adds base and paint lines.
- `effects.data.test.mjs` G7's `CAP_VAR` (lines 161–168) is a hand-written path → var map. A curvature strength missing from it is **silently unchecked** for the linear cap formula.
- `effects.safety.test.mjs:315–320` `ALPHA_CAP` (see C6).
- `themes.test.mjs:860–865` deep-equals the complete neutral shape; the new field must be added to the expected object.
- `capLabel()` in theme-preview.mjs:464–472 falls back to `≤ ${cap.opacitySwing} swing · ${cap.maxHz} Hz` for any cap without `alpha`/`blurPx`; a curvature cap keyed `radiusPx`/`edgeAlpha` prints `≤ undefined swing · undefined Hz`.
- `EFFECT_READER_RESET_CSS` must stay the slice's **last** rule (`page-effects.test.mjs:229–232`); appending curvature after it re-exposes reader content to the new treatments.
- `EFFECTS_CSS`'s `@media print` and `@media (forced-colors: active)` blocks list the three overlay pseudo-elements by name; a fourth overlay or a mask on a different element is not hidden there.
- `REDUCE_EFFECTS_CSS` (theme-preview.mjs:366–368) lists the three overlays by name; curvature riding on a new overlay would stay at full strength when "Reduce effects" is on, and theme-preview.test.mjs:862–888 pins that exact selector list.
- `effects.data.test.mjs` G1–G8 re-run over the new field: G2 (strictly greatest signature family) can now *tie* if curvature matches another family's max; G3 (≤3 active families) can flip if a previously flat theme gets curvature; G5 pairwise distinct vectors still hold.

**Why it happens:**
The engine derives most tables from `EFFECT_PATHS`, so it feels self-updating; the remaining literals are exactly where a new field slips through.

**How to avoid:**
- After adding the field, grep the suite for literal counts (`9`, `nine`, `+ 6`, `+ 9`) and for hand-written path maps; update each deliberately and keep the assertions as strict as before.
- Prefer adding curvature paint to an *existing* overlay (so print/forced-colors/reduce lists are already correct) over a fifth overlay; if a fifth is needed, change the ≤4 budget explicitly and update all three lists.
- Extend `capLabel` for the new cap shape.
- Re-derive every `data-effect` consumer from `EFFECT_PATHS` (the strip and section coverage tests already do this) and check the demo sections still cover the new path exactly once.

**Warning signs:**
A test that used to fail now passes because a literal was loosened; the editor's effects strip shows a blank cap; curvature is visible in print preview; "Reduce effects" leaves a dark edge; a theme that was flat is now active and G3/G4 fail.

**Phase to address:**
P-CURV (engine + CSS), P-DATA (gates), P-GATE (re-run).

---

### C8: Determinism and 24-artifact churn

**What goes wrong:**
- **Order-dependent generation:** the byte-baseline determinism test reverses the theme map and every token object and re-renders (byte-baseline.test.mjs:132–169). Any new page CSS that iterates `Object.entries(tokens)` or `Object.keys(themes)` instead of `TOKEN_KEYS`/`CSS_VARS`/`EFFECT_PATHS` becomes input-order-dependent and fails.
- **Line endings:** the same test asserts no `\r` in any artifact. A new multi-line template literal saved with CRLF on this Windows machine leaks `\r\n` into generated bytes. `.gitattributes` keeps `*.mjs`/`*.html` LF in the repo, but an editor can still save CRLF locally; `git hash-object`'s clean filter also hides it from casual inspection (STATE.md:149).
- **Exact-string pins:** four test files pin legacy CSS text verbatim (variants.test.mjs, render.test.mjs, components.test.mjs, reader.test.mjs), e.g. `render.test.mjs:358–362` pins whole `FORWARD_CSS` rules. Every pin must be updated to the new exact string; rewriting a `assert.match` into a looser regex or deleting a rule silently weakens the suite.
- **`INDEX_HUNK`:** byte-baseline.test.mjs:43 pins `    <a href="theme-preview.html">Theme preview</a>\n` inside index.html. Any markup change around the hero link (a class, whitespace, escaping) breaks the exception reconstruction.
- **All-or-nothing regeneration:** `generate --check` compares 26 committed artifacts. During the migration, any commit that touches a renderer without regenerating every affected artifact is red; partial regeneration leaves a mixed tree that is easy to baseline by accident.

**Why it happens:**
A vocabulary swap touches many strings, and bulk find/replace plus a final `generate` feels sufficient; the determinism and exactness properties are invisible until a test fails.

**How to avoid:**
- Iterate only the engine's canonical orders; never iterate authored objects.
- Author new template CSS with LF and keep the `\r` assertion.
- Update pins one by one against the new exact output; keep a checklist of every test file that mentions a legacy token (grep gives exactly four today).
- Regenerate all 26 artifacts before each commit that touches a renderer; run the determinism test before the baseline test.

**Warning signs:**
`generate --check` reports a subset of artifacts stale; a test "fix" is a regex that now matches anything; `git diff` shows `^M`; the reversed-key determinism test fails on one page only.

**Phase to address:**
P-VOC/P-PAGE (generation), P-GATE (determinism).

---

### C9: Baseline re-record provenance

**What goes wrong:**
The SHA-256 baseline fixture (scripts/lib/fixtures/artifact-baseline.json) is written only with `KD_RECORD_BASELINE=1`, and it hashes **files on disk**, not rendered output (byte-baseline.test.mjs:65–102). Ways it goes wrong:
- **Recorded before generating** (or after a partial generate): the fixture encodes a mixed tree and the "byte-identical" test passes against stale bytes.
- **`sourceCommit` is `HEAD`, not the tree.** On a dirty or shared working tree the fixture claims a commit that does not contain the recorded bytes (v2.1's `recordedFrom` had to explain this).
- **Wrong expectation of what changes.** The baseline hashes 24 paths: `catalogue.json`, `components.json`, `components.html` and the 21 `variants.html` (index.html is the exception hash; theme-preview.html is excluded). In v2.2 the expected outcome is: **the two JSONs unchanged, `components.html` + 21 `variants.html` changed, index.html's exception hash changed, theme-preview.html changed but unhashed.** A variants page whose hash did *not* change is a red flag (its palette never migrated); a JSON hash that changed is a schema regression.
- **Narrative drift:** the `recordedFrom` string is hand-written and unverified; a re-record without updating it leaves a lying provenance record.
- **Recording to make red green:** the temptation to run the recorder whenever the test fails, without reading each hash.

**Why it happens:**
It is one environment variable away, and the fixture diff is a wall of hashes.

**How to avoid:**
- Order: full `generate` → `generate --check` 26/26 → `validate --strict` 0/0 → record → review.
- Review the fixture diff as a claim: JSON entries identical, the 22 HTML entries changed, index exception changed, `sourceCommit` advanced, `recordedFrom` updated in the same commit with the cause named.
- Record on a clean tree if possible; if the tree is shared, say so in `recordedFrom` exactly like v2.1 did.
- Never record in the same commit as a test "fix" that made the artifact set pass.

**Warning signs:**
The fixture changes while only part of the site was regenerated; `sourceCommit` equals a commit that predates the migration; the narrative still describes v2.1; a hash you cannot attribute.

**Phase to address:**
P-GATE (the single reviewed re-record).

---

## Moderate Pitfalls

### M1: Mask performance on long pages

**What goes wrong:**
`components.html` is ~530 KB of DOM with 244 rows; the root page bakes ~437 KB of READMEs; variants pages embed large reference images and videos. Adding a fourth fixed full-viewport masked layer costs GPU memory and can re-rasterize on scroll/resize in some browsers, especially on phones and iOS Safari where fixed backgrounds have historical repaint issues. A large `box-shadow` blur (e.g. 120px inset) on a viewport-sized fixed element is the most expensive way to paint edge falloff.

**Why it happens:**
The effect is developed on a short page with the drawer closed and a desktop GPU.

**How to avoid:**
Prefer radial/linear gradients over huge blur shadows; keep the mask static (no animation, no transition); never put the mask on a scrolling ancestor; avoid `will-change` (memory + it is a containing-block maker the ancestor test already bans); reuse an existing overlay instead of adding a fifth layer unless the ≤4 budget is deliberately changed. Measure with DevTools paint/compositing on components.html and one media-heavy variants page before/after, at mobile CPU throttling, and record the numbers.

**Warning signs:**
Scroll jank only on components.html; a new compositing layer per overlay in DevTools; memory grows with viewport size; the effect costs more than the scanlines it complements.

**Phase to address:**
P-CURV, measured in P-GATE.

---

### M2: Dark-assumed literals surviving on the six light themes

**What goes wrong:**
Six themes have light backgrounds (`gundam_ui #ffffff`, `harry_potter_moodboard_ui #f3e8d2`, plus `#e4e4e2`, `#f6f2ec`, `#f8f9fa`, `#f7f9fb`). The legacy CSS assumes dark: `html{color-scheme:dark}`, `color:#0e1013` ink on accent backgrounds, `rgba(6,8,10,…)` backdrops and viewer, `#0a0c0e` stage, `#1b1f24` toast. After migration these pages run a light palette under dark-assumed literals: pressed buttons/checkbox UI can become dark-on-dark, form controls render dark, the toast stays lime on red-accent themes.

**Why it happens:**
The legacy palette was only ever dark, so literals were safe; the engine's theme set includes light palettes that never reached these pages before.

**How to avoid:**
Replace each literal with the role-correct token (`--kd-background` for ink on accent, `--kd-surface`/`--kd-text` for overlays), let `color-scheme` come from the engine's per-theme block, and UAT at least one dark and one light theme per page. Keep genuinely fixed overlays (modal backdrop) documented as intentional.

**Warning signs:**
On gundam_ui's variants page a control is unreadable; the theme select is dark-on-light; the toast clashes.

**Phase to address:**
P-PAGE.

---

### M3: `color-mix()`-derived shades escape the contrast gate

**What goes wrong:**
Badge borders use `color-mix(accent 40%, transparent)` and hover states use `color-mix(surface 80%, text)` (render.mjs:199–200, components.mjs:503–504, theme-preview.mjs:164–170, 209). MATRIX gates solid pairs only; a 40% accent border over a light surface can fall under 3:1 while every gated pair passes. Hover/active backgrounds are likewise ungated.

**Why it happens:**
The mix looks like the token, so it is assumed to inherit the token's guarantee.

**How to avoid:**
For anything that must be perceivable, use a solid gated token (`--kd-border` for structural borders) rather than a mix; if a mix is kept, add the resulting pair to the page-pair audit (compute the mixed colour with the engine's own math and check it against the relevant threshold). Keep mixes for decorative fills only.

**Warning signs:**
A badge outline vanishes on light themes; hover text becomes unreadable; the audit lists only tokens, not the mixes.

**Phase to address:**
P-PAGE (page-pair audit).

---

### M4: Theme font stacks in long-form reader prose

**What goes wrong:**
Mapping `--sans` → `--kd-font-sans` puts each theme's UI stack into the README drawer. Two themes use `"Arial Narrow"` as the first sans family and one uses `"Comic Sans MS"`; on their variants pages, hundreds of lines of README prose render in a condensed or playful face. Mono is safe (every stack ends in a generic), but condensed sans at 16px hurts long reading.

**Why it happens:**
The token migration is uniform; the drawer is a long-form surface treated like any chrome.

**How to avoid:**
Decide explicitly: UI chrome uses `--kd-font-sans`; the reader body may keep a documented readable stack if a theme's sans fails at length (FEATURES already flags this). Pin the decision in a test so it is not re-litigated per theme.

**Warning signs:**
The drawer on `teenage_engineering_ui`/`financial_audit_ui` (Arial Narrow themes) is visibly cramped; someone bumps line-height to compensate.

**Phase to address:**
P-PAGE.

---

### M5: Curvature authoring breaks the effect-data gates

**What goes wrong:**
`effects.data.test.mjs` enforces G1–G8 over the authored 21-theme vectors. Adding a field can: create a **tie** for the signature family (G2); push a previously flat theme over the active-family limit (G3) or off the flat list (G4 requires ≥3 flat themes including metro_ui); and G1's band `[0, 0.60]` plus the 0.05 perceptibility floor rejects small accidental values. Conversely, leaving curvature at 0 for every theme ships the field with no visual evidence.

**Why it happens:**
The gates are phrased over `EFFECT_PATHS`, so they "just run", but their *assumptions* (which theme is flat, who is signature) were tuned for 9 fields.

**How to avoid:**
Author curvature only where the README material language supports a screen (sparse, identity-led, as v2.1 did), keep metro_ui and the flat set flat, and re-run G1–G8 after each theme edit. If a signature tie appears, lower the competing field rather than the gate.

**Warning signs:**
G2 tie message; G4 flat count drops; every theme curves (the effect becomes wallpaper, not identity).

**Phase to address:**
P-DATA.

---

### M6: Preview demo and readout drift for the new field

**What goes wrong:**
The strip and the four family sections are generated from `EFFECT_PATHS`, and the section coverage test asserts each path appears exactly once across sections (theme-preview.test.mjs:398–404). But the per-family demo markup has hand-picked samples, and the JS readout updater walks `[data-effect-value]` nodes; a field without a demo sample (or with a sample but no baked default) shows a stale or blank value after a theme switch. The test names also say "nine effect rows" while asserting `EFFECT_PATHS.length` (auto-updating) — the name lies after the change.

**Why it happens:**
The data-driven parts update; the hand-written demo and test names don't.

**How to avoid:**
Extend the CRT demo box (and/or the isolated demo) to show curvature at cap, keep the coverage test, update literal test names, and UAT a theme switch to confirm the readout updates.

**Warning signs:**
A `data-effect` row with a blank value; switching themes leaves the curvature readout unchanged; a demo section that does not show the new parameter.

**Phase to address:**
P-CURV.

---

## Minor Pitfalls

### m1: `--radius` geometry drift on themed pages

Legacy radius is 10px; themes range 0–16px (themes.json). Mapping `--radius` → `--kd-radius` squares or rounds the drawer close button, TOC, inputs and pre blocks per theme. Acceptable, but the viewer's 12px and fullscreen 0 are literals: decide whether they stay fixed or follow the theme, and check the 0-radius themes still look intentional.

### m2: Fonts referenced but never loaded

`--kd-font-*` stacks name system fonts (Bahnschrift, Trebuchet, Georgia…). Mockup-only fonts are never loaded on catalogue pages. Stacks end in a generic family so this degrades, but a page can look noticeably different from its mockup. Keep fallbacks honest and never add a CDN font to the catalogue (offline constraint).

### m3: `::selection`, scrollbars and other UA surfaces stay unthemed

A light theme with the default `color-scheme` set correctly gets light UA scrollbars, but `::selection` keeps the UA colour. Not a bug; decide once whether to theme it.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Compatibility aliases (`--bg: var(--kd-background)`) kept "for safety" | Nothing breaks immediately | Two vocabularies forever; the no-legacy pin can never be strict; every later page must know which name to use | Never past the same milestone (v2.2) |
| Migrating the reader separately from the page CSS | Smaller diffs | The two palettes coexist on every page and the later emitter wins; the exact "drawer from another site" failure | Only if the composition order is pinned and the legacy pin is deferred explicitly |
| Loosening an exact CSS pin to a regex during the rename | Test goes green fast | The pin stops protecting the rule it was written for | Never |
| Adding curvature to a fifth overlay instead of extending an existing one | Cleaner visual separation | Must update the ≤4 budget, print/forced-colors, reduce-effects and the contrast model in lockstep; higher GPU cost | Only with a measured budget change |
| Recording the baseline without regenerating everything | One command | The fixture certifies a mixed tree | Never |
| Using a mask for "rounded corners" because it is the literal reading | Looks like a tube in a demo | Clips/hides content, inverts the corner darkening, costs perf; the ancestor guard does not catch it | Never on ancestors; overlay-only with a soft mask |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| `READER_CSS` ↔ page CSS | Reader declares `:root` token values after the theme block | Reader declares none; consumes only; theme block is the sole declarer |
| `data-theme` ↔ `:root` block | Attribute set conditionally or selector/attribute mismatched | One helper from `pageTheme()`; table-driven test over 24 artifacts |
| Inline `--c` / `--cell-color` aliases | Renamed as "legacy custom properties" | Documented as local aliases, exempt from the pin |
| JS-set styles (toast `cssText`, editor `setProperty`) | Grep over stylesheets misses them | Inventory JS strings; tokenize the toast; keep editor overrides subtree-scoped and cleared on switch |
| `color-mix()` | Assumed to inherit the token's contrast guarantee | Solid gated tokens for perceivable borders; audit mixes explicitly |
| `EFFECTS_CSS` ↔ `REDUCE_EFFECTS_CSS` ↔ print/forced-colors | Three hand-written overlay lists drift when an overlay is added | One shared overlay-selector list consumed by all three |
| `effectOverlaySources()` ↔ curvature | Curvature painted but not modelled | Add both edge and highlight sources with max alpha |
| `capLabel()` ↔ new cap shape | Prints `undefined swing · undefined Hz` | Extend the formatter or reuse existing cap key names |
| `byte-baseline` fixture ↔ `generate` | Recorded from disk before generation | Generate → check → validate → record → review diff |
| `INDEX_HUNK` ↔ hero markup | Migration edits the pinned line | Update the hunk deliberately or leave the line byte-identical |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Huge inset `box-shadow` blur on a fixed full-viewport layer | Scroll jank, high paint time | Radial-gradient edge falloff instead of 100px+ blur | Mid-range phones immediately |
| Animated or `will-change`d mask | Continuous compositing, memory | Static mask, no will-change | When the effect animates |
| Mask on `html`/`body` (whole page) | Re-raster of the long page on scroll | Mask only overlay pseudo-elements | components.html / media-heavy variants |
| Fifth full-viewport layer | GPU memory × layers | Reuse an existing overlay | Low-end phones |
| Per-theme blocks all emitted on every page (`renderThemeCss` full) | Page weight + parse cost × 21 on 24 pages | Emit one block per page per policy; the preview keeps 21 | Immediately (weight), noticeably on mobile |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Interpolating authored curvature values into CSS text without the engine formatter | CSS injection through `themes.json` | Keep the v2.1 discipline: numeric values only via `round2`, property names and mask templates engine-owned constants, selector keys through `THEME_KEY_RE` |
| `mask-image: url(...)` or any data URI for the curvature | External fetch/tracking, violates no-image-assets | Gradients only; engine-owned constant template |
| Theme key spliced into a new selector without `THEME_KEY_RE` | Selector injection | Reuse the existing guard (themes.mjs:1279–1285) |
| Adding theme data to the public JSON envelopes | Breaks the frozen schema/byte identity, can leak internal fields | `catalogue.json`/`components.json` renderers must stay theme-free (artifacts.mjs:67–68) |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Corner clip hides the back link / theme select | Navigation appears broken | Overlay-only, capped radius, 320px UAT |
| Edge darkening over the first line of a sticky bar or table header | Hard-to-read text exactly where scanning starts | Model max edge alpha; cap so pinned residuals hold |
| Drawer in a different palette from the page | Feels pasted-in, "another site" | One vocabulary page + drawer; open the drawer on every artifact type |
| Condensed/playful theme sans in long README prose | Reading fatigue | Keep reader body on a readable stack if the theme sans fails at length |
| Accent used for both links and status | Status loses meaning (red matched badge) | Role ledger; keep status distinguishable |
| Curvature on every page with no pause control there | Users cannot opt out outside the preview | Note the v2.1 pause is preview-only; decide whether curvature makes that gap unacceptable |
| Active search match inherits the base mark's text colour | `mark[data-reader-match][data-reader-match-active]` swaps background to `accent-alt` while keeping `color:var(--bg)` (reader.mjs:96–97); only accent-alt-on-background ≥3:1 is gated, not label-on-accent-alt ≥4.5 | Audit this pair per theme; set an explicit ink or add the pair to the page-pair audit |

## "Looks Done But Isn't" Checklist

- [ ] **Legacy vocabulary gone:** no `var(--bg|panel|line|text|dim|accent-2|accent|radius|mono|sans)` in any of the 24 generated HTML artifacts, and no legacy `:root` declaration in the four source sites.
- [ ] **Every reference resolves:** each `var(--kd-*)` used is declared by the page's theme block (self-contained check per artifact).
- [ ] **Policy:** each page's theme equals `pageTheme` policy, with exactly one theme block and a matching (or documented-absent) `data-theme`.
- [ ] **Light themes:** at least one light theme opened per page type (catalogue, components, variants, drawer, preview) with form controls, pressed states, toast and viewer checked.
- [ ] **Accent roles:** links, focus rings, matched/ambiguous badges and mark highlights are distinguishable and intentional on both a red-accent and a yellow-accent theme.
- [ ] **Drawer:** open on a light-theme variants page; check search input, TOC current, mark + active mark, badge, pre background, table borders.
- [ ] **Curvature at 0:** no visible change and no inverted mask (mask alpha must be fully opaque or `none` at strength 0).
- [ ] **Curvature at cap:** back link visible and clickable at 320px; sticky bar not clipped; drawer flush; fullscreen viewer unaffected; corners darker, not lighter.
- [ ] **Contrast:** curvature sources are in the composite model, ALPHA_CAP covers them, and the residual pin is either unchanged or deliberately re-recorded.
- [ ] **Completeness:** print and forced-colors hide curvature; "Reduce effects" dims it; the reader reset is still the last slice rule.
- [ ] **Gates:** `validate --strict` 0/0, `generate --check` 26/26, `catalogue.json` and `components.json` byte-identical.
- [ ] **Baseline:** the 22 HTML hashes changed, the two JSON hashes did not, the index exception changed, `sourceCommit` and `recordedFrom` are honest.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Half-migrated page (missing legacy block) | LOW | Add the theme block, run the no-legacy pin, screenshot; do not re-add legacy tokens |
| Reader palette poisoning | LOW–MEDIUM | Remove token declarations from READER_CSS; re-pin composition order; re-generate |
| Wrong accent mapping | MEDIUM | Rewrite the role ledger for affected selectors, update allowlist pins, UAT both accents |
| Curvature clipped fixed UI | MEDIUM | Move mask to overlay only, extend ancestor ban, re-generate, UAT 320px |
| Curvature contrast residual | MEDIUM–HIGH | Lower the curvature cap (one number), re-run the proof, or record a new residual with a human decision; never re-threshold |
| Bad baseline re-record | LOW | Revert the fixture, regenerate fully, re-record with an updated narrative |
| Test pin weakened during rename | MEDIUM | Restore the exact assertion from git, update to the new exact string |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| C1 accent semantics | P-PAGE | Role ledger + selector allowlist tests per accent token |
| C2 missing usages | P-VOC | Artifact-wide legacy-name pin + literal inventory |
| C3 cascade coexistence | P-VOC | One-declarer test; composition-order pin; light/dark screenshots |
| C4 pageTheme policy | P-PAGE | Table-driven policy test over 24 artifacts |
| C5 mask clipping | P-CURV | Ancestor mask/clip ban test; 320px UAT; back-link visible |
| C6 curvature contrast | P-CURV, P-GATE | Extended composite proof + ALPHA_CAP + residual decision |
| C7 fixed-count consumers | P-CURV, P-DATA | Updated literal counts, CAP_VAR, capLabel, overlay lists; G1–G8 |
| C8 determinism/churn | P-VOC, P-PAGE, P-GATE | Reversed-key determinism, no-CR pin, exact-string pins reviewed |
| C9 baseline provenance | P-GATE | Fixture diff equals the expected 22-HTML-changed/2-JSON-unchanged claim |
| M1 mask performance | P-CURV, P-GATE | DevTools measurements at mobile throttling |
| M2 dark literals | P-PAGE | Light-theme UAT per page type |
| M3 color-mix shades | P-PAGE | Page-pair audit including mixed values |
| M4 theme fonts in prose | P-PAGE | Arial Narrow / Comic Sans themes opened in the drawer |
| M5 curvature data gates | P-DATA | G1–G8 green after authoring |
| M6 preview drift | P-CURV | Coverage test + theme-switch UAT of the readout |

## Sources

- Repository inspection (local, 2026-12-09): `scripts/lib/themes.mjs`, `reader.mjs`, `render.mjs`, `variants.mjs`, `components.mjs`, `theme-preview.mjs`, `markdown.mjs`, `artifacts.mjs`, `validate.mjs`, the effect/safety/page-effect/byte-baseline test suites, `themes.json` (21 themes, 6 light backgrounds, radius 0–16px), `.gitattributes`, `.planning/PROJECT.md`, `.planning/STATE.md` — HIGH
- `11-UI-SPEC.md` (accent reservation: `--accent` = matched badge, `--accent-2` = link/focus/ambiguous) — HIGH
- MDN `mask` (Baseline widely available; creates a stacking context) — verified this session: https://developer.mozilla.org/en-US/docs/Web/CSS/mask — HIGH
- MDN containing block (filter/transform/will-change/contain re-parent fixed descendants) as recorded in the v2.1 research and enforced by `page-effects.test.mjs` — HIGH
- v2.1 milestone audit and Phase 35 verification (pinned `first_order_ui/label-on-accent` 4.43:1 residual; cap-max limit; `prefers-reduced-motion` deviation) — HIGH
- Browser performance magnitudes for masked fixed layers on long pages: reasoned from layer compositing and GPU memory, not measured in this repo — MEDIUM, needs P-GATE measurement
- Noticeability ordering and aesthetic caps: reasoned from contrast math and visual salience, not user-tested — MEDIUM/LOW

---
*Pitfalls research for: kracked_designs v2.2 Unified Themes*
*Researched: 2026-12-09*
