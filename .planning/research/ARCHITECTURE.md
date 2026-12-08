# Architecture Research: v2.1 Theme Effects

**Domain:** Static generated-artifact catalogue (zero-dependency Node generators, one pure theme engine, GitHub Pages from the repo root)
**Researched:** 2026-12-09
**Confidence:** HIGH for existing integration points (read from the committed source); MEDIUM for the proposed effect schema (design proposal, not yet validated against a real implementation)

This document covers **only the new v2.1 integration**. The existing architecture is taken as given: pure render modules in `scripts/lib/`, a thin CLI in `scripts/catalog.mjs`, stock Node only, and 26 committed artifacts drift-checked by `generate --check`.

---

## Standard Architecture

### System Overview

The theme engine stays a pure leaf; effects ride the same edge that already carries `--kd-*` rendering to the preview page, and three page renderers gain the same edge.

```
                mockups.json            themes.json
                     │                       │
                     ▼                       ▼
        ┌────────────────────────────────────────────────────────┐
        │  themes.mjs  (pure leaf: node builtins only)            │
        │                                                        │
        │  TOKEN contract        EFFECT contract                  │
        │  TOKEN_KEYS/SPEC       EFFECT_SPEC / EFFECT_PATHS       │
        │  GRAMMAR               EFFECT_DEFAULTS / EFFECT_VARS    │
        │  checkToken            validateEffects                  │
        │  validateTheme ──────► resolveEffects                   │
        │  themeEntries          renderEffectDeclarations         │
        │  renderThemeCss ─────► (per-theme blocks, preview)      │
        │  pageTheme             EFFECTS_CSS  (static base layer) │
        └───────────┬───────────┬──────────────┬──────────────┬──┘
                    │           │              │              │
              render.mjs   variants.mjs  components.mjs  theme-preview.mjs
             (root index) (21 variants) (components.html)  (preview + effects)
                    │           │              │              │
                    └───────────┴──────┬───────┴──────────────┘
                                       ▼
                                 artifacts.mjs
                        26-artifact map → generate / --check
```

**Acyclic invariant:** `themes.mjs` imports only `node:fs/promises` and `node:path` (themes.mjs:13-14). `render.mjs`, `variants.mjs`, `components.mjs` and `theme-preview.mjs` may import it; it can never import them back. No cycle is possible unless `themes.mjs` gains a relative import, which should stay a tested prohibition.

### Per-page CSS layering (what "global effect layers" means)

```
  top layer   <dialog class="reader"> + ::backdrop      ← reader drawer; always above
  z-50        .viewer                                  ← root index preview only
  z-10        sticky bars (.filter-bar, .theme-bar)     ← stay crisp above texture
  z-1         html::before / body::before / body::after ← effect overlays (pointer-events:none)
  z-auto      page content (cards, rows, kit sections)
```

The overlay pseudo-elements are painted **above page content but below every positioned chrome element**, and the native `<dialog>` opened with `showModal()` lives in the **top layer**, above any `z-index`. That is the structural reason the reader drawer cannot be tinted by the overlays. The iframe on the root index is a separate document; no parent CSS crosses into it, so mockups stay untouched.

---

## Component Responsibilities

| Component | Responsibility | Implementation today |
|-----------|----------------|----------------------|
| `themes.mjs` | Owns both vocabularies: token grammar, contrast matrix, theme listing, deterministic CSS. v2.1 adds the effect vocabulary and its renderer. | Pure leaf, 732 lines; single disk read in `loadThemes` |
| `validateTheme(themeKey, tokens)` | Exact-set check over `TOKEN_KEYS`, then per-token grammar. v2.1 must allow the optional `effects` member and validate it. | themes.mjs:269-288 |
| `renderThemeCss(manifest, themeFile)` | `:root` fallback from the default theme, then one `:root[data-theme="<key>"]` block per theme in manifest order. | themes.mjs:707-732 |
| `themeEntries(manifest, themeFile)` | Manifest-ordered `{key,title,tokens}`; `tokens` is the whole theme entry object. | themes.mjs:663-673 |
| `theme-preview.mjs` | The only page that switches themes at runtime; owns the 16-section kit and the router. | renderThemePreview at theme-preview.mjs:945-1004 |
| `variants.mjs` | Per-theme static page; has its own dark palette, no theme engine today. | BASE_CSS at variants.mjs:22-57 |
| `render.mjs` | Root catalogue; own palette, viewer, client router. | style block at render.mjs:155-240 |
| `components.mjs` | Component index; own palette, filter, merged reader. | COMPONENTS_CSS at components.mjs:476-532 |
| `artifacts.mjs` | The single 26-artifact map both `generate` and `--check` consume; already receives `themeFile`. | expectedArtifacts at artifacts.mjs:59-74 |
| `validate.mjs` | Maps engine throws onto named THEME codes; already calls `validateTheme(key, themeFile.themes[key])` with the whole entry. | validate.mjs:507-561, call at :537 |

---

## Recommended Project Structure

No new module is recommended. Everything fits inside the existing engine file plus the four page composers:

```
scripts/lib/
├── themes.mjs          # MODIFIED: effect schema, validation, resolver, renderer, base layer
├── theme-preview.mjs   # MODIFIED: 4 effect sections, effect strip rows, EFFECTS_CSS composition
├── variants.mjs        # MODIFIED: page-theme effects injection
├── render.mjs          # MODIFIED: default-theme effects injection
├── components.mjs      # MODIFIED: default-theme effects injection
├── artifacts.mjs       # MODIFIED: pass themeFile to the three renderers
├── validate.mjs        # UNCHANGED: effects errors ride the existing THEME-01 call path
├── reader.mjs          # UNCHANGED (or one exclusion line, see Layering)
└── fixtures/
    └── artifact-baseline.json   # RE-RECORDED once per reviewed byte event
themes.json             # MODIFIED: optional `effects` per theme
```

**Structure rationale:** `themes.mjs` is the single owner of the design vocabulary. Splitting effects into `effects.mjs` would create a second grammar surface and a second import edge for every consumer; only consider it if the effect code pushes `themes.mjs` past ~1000 lines. `validate.mjs` needs no change because it already hands the whole theme entry to `validateTheme` (validate.mjs:537).

---

## Architectural Patterns

### Pattern 1: Schema-as-data with one canonical flatten

**What:** `EFFECT_SPEC` is a frozen nested literal (group → field → spec) mirroring `TOKEN_SPEC`/`GRAMMAR`. A single derived constant `EFFECT_PATHS` is the ordered flatten (e.g. `['box.style','box.shadow','box.corner','crt.scanlines',…]`), and `EFFECT_VARS[path]` maps each path to its CSS variable.

**When to use:** Always for this engine. Every consumer (validator, CSS renderer, token strip, effect sections, tests) iterates `EFFECT_PATHS` and never `Object.keys()` of an authored object.

**Trade-offs:** One extra derived constant, but it makes the "preview rows and CSS come from the same data" property structural instead of aspirational.

**Example (proposed shape):**

```js
export const EFFECT_SPEC = Object.freeze({
  box: Object.freeze({
    style:  Object.freeze({ kind: 'enum', values: Object.freeze(['flat', 'outline', 'glow']), default: 'flat' }),
    shadow: Object.freeze({ kind: 'strength', default: 0 }),
    corner: Object.freeze({ kind: 'strength', default: 0 }),
  }),
  crt:    Object.freeze({ scanlines: /* strength */, glow: /* strength */, bloom: /* strength */ }),
  grain:  Object.freeze({ noise: /* strength */, vignette: /* strength */ }),
  motion: Object.freeze({ flicker: /* strength */, scanline: /* strength */, pulse: /* strength */ }),
});
// EFFECT_PATHS derived once, in literal order; EFFECT_VARS: 'box.shadow' -> '--kdfx-box-shadow'
```

Use **`--kdfx-`** as the effect namespace, not `--kd-fx-`. `themes.test.mjs:721` asserts each theme block has exactly **10** declarations starting `  --kd-`; a `--kd-fx-` name would silently break that contract or force it to be weakened. `--kdfx-` keeps "the token block emits exactly the ten token vars" literally true.

### Pattern 2: Reject, never sanitise; resolve, then emit

**What:** `validateEffects(themeKey, effects)` enforces the closed schema: plain object; only known groups; only known fields; enum values from the frozen list; strengths are finite numbers `0 <= n <= 1` with at most two decimals (`round2(n) === n`, reusing the exported `round2` at themes.mjs:368). Errors are `ThemeError` with effect-named messages (`theme "x" effect "box.shadow": expected a strength between 0 and 1 (got …)`).

**Where it is called:** inside `validateTheme`, after token validation, when the entry has an `effects` member. Consequences:
- `validateThemeFile` (themes.mjs:595) covers it with no signature change.
- `renderThemeCss` (themes.mjs:726) covers it because it re-validates every entry.
- `validate.mjs` covers it with **zero edits** (it passes the whole entry at :537), and the error lands in the existing `THEME-01-invalid-token` bucket. If a dedicated `THEME-05-effects-invalid` code is wanted, that is a separate contract change (bucket list, docs, tests) and should be a deliberate decision, not a side effect.

`validateTheme` must change its exact-set rule from "exactly TOKEN_KEYS" to "exactly TOKEN_KEYS plus the optional `effects` member" (themes.mjs:275-285). This is unavoidable: `effects` lives inside the same per-theme object as the ten tokens.

`resolveEffects(effects)` merges authored values over `EFFECT_DEFAULTS` by iterating `EFFECT_PATHS` (never `Object.assign` over authored keys), so prototype keys and unknown fields can never reach CSS.

### Pattern 3: Effect declarations are fully self-contained variables

**What:** `renderEffectDeclarations(effects, tokens)` emits one `--kdfx-*` declaration per `EFFECT_PATHS` entry, in order, plus derived colour variables baked from the theme's tokens (`--kdfx-accent`, `--kdfx-accent-alt`, `--kdfx-text`, `--kdfx-background`, `--kdfx-border`, `--kdfx-radius`).

**Why:** Root `index.html`, `components.html` and the 21 `variants.html` pages never emit `--kd-*` token blocks; their palettes are page-local (`--bg`, `--panel`, `--radius`). If the effect layer referenced `var(--kd-accent)`, it would resolve to nothing there. Baking everything the layer needs into `--kdfx-*` makes **one base layer work on all 26 pages**. The derived colour vars are not authored and not part of the schema.

**Enum values cannot branch in CSS.** A validated enum keyword (`glow`) cannot select a rule. Emit the keyword for display plus one `0|1` flag var per option (`--kdfx-box-style-glow: 1`, `--kdfx-box-style-outline: 0`), and let the base layer multiply flag × strength. If an enum is chosen so its keyword is itself a legal CSS value for the property used (e.g. `border-style: solid|dashed|none`), the flags are unnecessary; decide per field.

**Injection safety:** the only authored strings that could reach CSS are enum values. Validate them against the closed list, then emit through a frozen `enumKey → CSS literal` table so the authored string is never concatenated into the stylesheet. Strengths are numbers.

### Pattern 4: Page-theme resolution is one pure helper

**What:**

```js
export function pageTheme(themeFile, key) {
  return key !== undefined && Object.prototype.hasOwnProperty.call(themeFile.themes, key)
    ? key
    : themeFile.defaultTheme;
}
```

Callers:
- `variants.mjs` → `pageTheme(themeFile, entry.folder)` (a live theme always exists; the fallback covers tests and the seed defence).
- `render.mjs`, `components.mjs` → `pageTheme(themeFile)` (default, `imperial_ui`).
- `theme-preview.mjs` → unchanged runtime selection (`#theme/<key>` → `data-theme`; initial `:root` = default).

**Import direction:** `themes.mjs` ← `{render, variants, components, theme-preview}.mjs` ← `artifacts.mjs`. Nothing imports back into `themes.mjs`. Passing `themeFile` down (rather than a pre-rendered CSS string) keeps the renderer's signature aligned with `renderThemePreview(manifest, themeFile)` and is the seam a future THEME-13 retrofit needs; passing a pre-rendered string from `artifacts.mjs` is the alternative with fewer imports but no future-proofing.

**Signatures (all trailing, optional, backward compatible so the ~250 existing test calls keep working):**
- `renderCatalogue(manifest, readmes = {}, themeFile)`
- `renderComponentsHtml(index, readmes = {}, themeFile)`
- `renderVariantsPage(manifest, entry, readmes = {}, referenceAssets = {}, themeFile)`

`artifacts.mjs:64,67,71` are the only production call sites to update.

### Pattern 5: Neutral emits nothing; per-theme blocks are complete

Two rules that make the byte gate meaningful and the cascade correct:

1. **Neutral → empty string.** If `resolveEffects` equals the defaults, `renderPageEffectCss` returns `''` and the page template must interpolate it with no stray newline (`effectCss ? `${effectCss}\n` : ''`). This is what lets the whole engine and all page wiring land with **zero artifact bytes changed** while no theme authors effects.
2. **Complete per-theme blocks.** On the preview, once *any* theme declares a non-neutral effect, every `[data-theme]` block must declare *every* effect var (defaults for the rest). Otherwise switching from a themed theme to a neutral one leaves the previous theme's `--kdfx-*` values cascading from `:root`/the old block, and the visuals leak across themes. Gate on "any theme has effects" once, then emit complete sets for all.

### Pattern 6: Preview sections and strip rows are one derivation

`renderEffectStripRows()` and `renderEffectSections()` both walk `EFFECT_PATHS`, read `EFFECT_SPEC[group][field]` for kind/values/default, and use `EFFECT_VARS[path]` for names. Add four sections to `SECTION_ORDER` before `tokens` (`effects-box`, `effects-crt`, `effects-grain`, `effects-motion`); `contrast` stays last (pinned by theme-preview.test.mjs:632-635). Effect strip rows use `data-effect="<path>"`, **never `data-token`**:
- theme-preview.test.mjs:226-244 asserts the token strip has exactly the 10 `data-token` rows.
- the editor queries `.kit-editor-row input` and `initEditor` requires exactly 10 editor rows and 8 contrast rows (theme-preview.mjs:834); a shared attribute would break its wiring check.

The demo samples are constant DOM across themes and are styled only through `var(--kdfx-*)`, so switching themes updates them with no JS. Numeric readouts can stay static default values (matching the token strip's existing "Values show the default theme" honesty); if per-theme readouts are wanted, bake a separate `KD_EFFECTS` map and update it in `apply()` (theme-preview.mjs:864-872) instead of extending `KD_THEMES`, which the editor's export path assumes is token-only.

---

## Data Flow

### Build-time (Node)

```
themes.json entry { 10 tokens, effects? }
  → validateTheme: exact token set (TOKEN_KEYS + optional effects) → token grammars → validateEffects
  → resolveEffects: authored values over EFFECT_DEFAULTS, in EFFECT_PATHS order
  → renderEffectDeclarations: --kdfx-* per path + derived colour vars from tokens
  → pageTheme(themeFile, key): own theme else default
  → { ':root { … }' single-theme pages | ':root' + 21 '[data-theme]' blocks preview }
  → EFFECTS_CSS: one static base layer consuming only --kdfx-*
  → page template (conditional interpolation, LF only)
  → artifacts.mjs map → generate | --check (Buffer compare)
```

### Run-time (preview only)

```
#theme/<key> ──► pre-paint head script ──► data-theme on <html> ──► matching block
                                                                    │
select change ──► apply(key) ────────────────────────────────────────┤
popstate      ──► apply(key)                                          ▼
                                              --kdfx-* swap → base layer + effect
                                              sections + strip recolor with no JS
```

The token editor writes inline `--kd-*` on `#kit` only; it does not re-derive `--kdfx-*` (baked at build time). Document that as a known limitation: live token edits retint the kit and badges immediately, effects follow the theme, not the edit.

---

## Layering and Readability Budget

The base layer should be exactly four kinds of rules, in this order:

| Layer | Selectors | Properties | Why |
|-------|-----------|------------|-----|
| Atmosphere | `html::before`, `body::before`, `body::after` | `position:fixed;inset:0;pointer-events:none;z-index:1`, gradients, `opacity`, one `transform`/`opacity` animation each | Covers "every element" visually without touching any element; three pseudos let scanline/grain/vignette/rolling band stay separate |
| Box | `:where(article, section, aside, nav, header, footer, figure, table, pre, blockquote, .card, .row, .kit-card, .kit-btn, button, input, select, textarea)` | `box-shadow`, `border-radius`, `border-color` scaled by strength | Containers only; every inline span getting a shadow is visually wrong and paint-expensive |
| Text | `body` (inherited) | `text-shadow` bounded to ≤2px blur | One rule reaches all text; inheritance does the rest |
| Motion | the three pseudo-elements | `@keyframes` with fixed durations and var-driven amplitude | Strength 0 → amplitude 0 → no visible change; no duration math |

**Readability guards (make them data, not prose):**

- Export `EFFECT_CAPS` (max alpha/blur per family) and interpolate it into `EFFECTS_CSS`, so a test can read the same numbers the CSS uses.
- A data test can reuse `contrastRatio`/`round2` (themes.mjs:457-461, :368) to blend text and background over the worst-case overlay alpha for every theme and assert the result stays ≥ 4.5:1 for body-text pairs. This is the honest proof that "bounded" actually preserves the existing contrast gate.
- Explicit resets inside the reader (and viewer chrome): `.reader, .reader * { text-shadow:none; animation:none }` in the effect layer (or one line in `READER_CSS`). The drawer is top-layer so overlays already cannot tint it; the reset only stops inherited text treatment.
- Motion is deliberately unguarded by `prefers-reduced-motion` (recorded milestone deviation). Keep every animation on `opacity`/`transform` only, and never animate `background-position` on a full-screen layer.

---

## Anti-Patterns

### Anti-Pattern 1: Effects on `body` via `filter`, `opacity` or `transform`

**What people do:** `body { filter: contrast(...) }` or `body { opacity: .95 }` to tint everything.
**Why it's wrong:** any of these creates a containing block for fixed descendants and a stacking context, which re-anchors the fixed viewer and the reader layout, and forces full-page repaints. It also changes what "fixed" means inside the page.
**Do this instead:** pseudo-element overlays only; leave `body`'s own properties untouched.

### Anti-Pattern 2: Text treatment on `*`

**What people do:** `* { text-shadow: …; animation: … }`.
**Why it's wrong:** every inline span gets its own shadow and its own animation instance; doubles shadows on nested elements, destroys readability and performance.
**Do this instead:** one inherited rule on `body`; explicit reset for the reader.

### Anti-Pattern 3: One base-layer copy per theme block

**What people do:** emit the whole effect stylesheet inside every `[data-theme]` block.
**Why it's wrong:** 21× duplicated rules, guaranteed drift between copies, and the rules only apply while that attribute matches.
**Do this instead:** one static `EFFECTS_CSS`; per-theme blocks carry data (`--kdfx-*`) only.

### Anti-Pattern 4: Incomplete neutral blocks when switching

**What people do:** omit effect vars for themes without effects.
**Why it's wrong:** custom properties inherit; the previous theme's values leak into the neutral theme.
**Do this instead:** per-theme completeness rule (Pattern 5).

### Anti-Pattern 4b: A second hand-written effect list in the preview

**What people do:** type the 11 effect names again in the token strip.
**Why it's wrong:** the strip silently drifts from the emitted CSS.
**Do this instead:** derive both from `EFFECT_PATHS`; assert set equality in a test.

### Anti-Pattern 5: Effect values fed into `--kd-*` tokens

**What people do:** let effects override `--kd-background` or `--kd-text`.
**Why it's wrong:** it contaminates the token contract and the contrast gate, and the editor/export would show values that are not the theme's.
**Do this instead:** effects read tokens; tokens never read effects. The `--kd-*` set stays exactly ten.

### Anti-Pattern 6: `prefers-reduced-motion` guard in the effect layer

**What people do:** add the media query out of habit.
**Why it's wrong:** v2.1 explicitly accepts the deviation; a half-guard makes the contract ambiguous and the tests contradictory. (`READER_CSS` keeps its own transition guard at reader.mjs:67-73; that is a different layer.)
**Do this instead:** none in `EFFECTS_CSS`; assert its absence.

### Anti-Pattern 7: Styling the iframe / reaching into mockups

**What:** trying to texture the previewed mockup.
**Why:** it is a separate document; parent CSS cannot cross it, and editing mockups violates the non-destructive constraint.
**Instead:** effects live on the catalogue page around the frame.

---

## Integration Points

### Internal Boundaries (new vs modified, explicit)

| Boundary | Status | Change | Depends on |
|----------|--------|--------|------------|
| `themes.mjs` effect vocabulary | **NEW** | `EFFECT_SPEC`, `EFFECT_PATHS`, `EFFECT_VARS`, `EFFECT_DEFAULTS`, `EFFECT_CAPS`, `EFFECTS_CSS` | none (leaf) |
| `themes.mjs` functions | **NEW** | `validateEffects`, `resolveEffects`, `isNeutralEffects`, `renderEffectDeclarations`, `pageTheme`, `renderPageEffectCss` | vocabulary |
| `themes.mjs` functions | **MODIFIED** | `validateTheme` (allow + validate `effects`), `renderThemeBlock` (append declarations), `renderThemeCss` (completeness gate), `themeEntries` (expose resolved effects if consumers want it) | above |
| `theme-preview.mjs` | **MODIFIED** | `SECTION_ORDER` 16→20, headings/notes, sample renderers, strip rows, `EFFECTS_CSS` composition, optional `KD_EFFECTS` readout | themes.mjs |
| `variants.mjs` | **MODIFIED** | 5th `themeFile` param; conditional effect CSS before `READER_CSS` (variants.mjs:179-182) | themes.mjs |
| `render.mjs` | **MODIFIED** | 3rd `themeFile` param; conditional effect CSS before `READER_CSS` (render.mjs:239) | themes.mjs |
| `components.mjs` | **MODIFIED** | 3rd `themeFile` param; conditional effect CSS before `READER_CSS` (components.mjs:967-970) | themes.mjs |
| `artifacts.mjs` | **MODIFIED** | Pass `themeFile` at :64, :67, :71 | all renderers |
| `validate.mjs` | **UNCHANGED** | Effects errors surface through the existing `validateTheme` call (:537) as THEME-01 | themes.mjs |
| `reader.mjs` | **UNCHANGED** | Reader keeps its own motion guard; effect exclusion can live in `EFFECTS_CSS` | — |
| `themes.json` | **MODIFIED** | Optional `effects` authored for the 21 live themes | vocabulary |
| `themes.data.test.mjs` | **MODIFIED** | :167 must become `[...TOKEN_KEYS, 'effects']` (or conditional) once effects are authored | themes.json |
| `theme-preview.test.mjs` | **MODIFIED** | section count/order, token-strip row count, DOM-equality normalisation | preview |
| `themes.test.mjs` | **MODIFIED** | block-declaration assertion stays valid only with the `--kdfx-` namespace; add effect grammar/bounds/determinism tables | engine |
| `fixtures/artifact-baseline.json` | **MODIFIED** | Re-recorded once per reviewed byte event | all |

### External Services

None. Static Pages hosting, no server, no network at generation time.

---

## Suggested Build Order (with the byte-gate regression proof)

The gate is `node scripts/catalog.mjs generate --check` (26 artifacts) plus the SHA-256 baseline test (`KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` only when re-recording). The ordering principle: **each step's artifact delta is either empty or exactly one attributable family**, so a re-record can only ever be justified by the step that caused it.

| Step | Work | Expected artifact delta | Gate |
|------|------|-------------------------|------|
| 0 | Record the starting state: `validate --strict`, `generate --check`, full suite, note the baseline `sourceCommit` | none | green before any change |
| 1 | **Engine vocabulary + validation** in `themes.mjs`: `EFFECT_SPEC/PATHS/VARS/DEFAULTS`, `validateEffects`, `resolveEffects`, `pageTheme`; extend `validateTheme`'s set rule. Unit tables: every enum value, 0/1 bounds, negatives, >1, NaN, strings, 3 decimals, unknown group/field, `__proto__` key, missing group. | **∅** (no renderer change) | `generate --check` 26/26; baseline test passes unmodified |
| 2 | **Declaration renderer + preview block wiring**, gated on non-neutral: `renderEffectDeclarations`, `renderThemeBlock` append, completeness rule. No theme authors effects yet. | **∅** (neutral emits nothing) | `generate --check` 26/26; determinism: double render + reversed JSON key order equal |
| 3 | **Base layer + preview surfaces**: `EFFECTS_CSS` (built from `EFFECT_CAPS`), four sections, strip rows, `EFFECTS_CSS` composed between `renderThemeCss` and `KIT_CSS` (theme-preview.mjs:952). | exactly `theme-preview.html` | re-record baseline for that one path after reviewing the diff; `generate --check` 26/26 |
| 4 | **Single-theme page wiring**: `variants.mjs` first, then `render.mjs` + `components.mjs`, then `artifacts.mjs` call sites. Still no authored effects. | **∅** (this is the point: complete wiring must not move one byte) | `generate --check` 26/26; baseline unmodified |
| 5 | **Author effects**: add `effects` to all 21 entries in `themes.json`. `validate --strict` must stay 0 errors. | **24 HTML artifacts** (theme-preview, 21 variants, index, components); `catalogue.json` and `components.json` **byte-identical** | re-record baseline; review the diff names exactly 24 changed paths + 2 unchanged; determinism again |
| 6 | **Acceptance**: browser UAT (reader drawer readable and undimmed, viewer/iframe untouched, filter bar, theme switch all 21, editor still wired, Back/Forward), grep proof no `prefers-reduced-motion` in `EFFECTS_CSS`, contrast-under-overlay test green, baseline re-recorded with a `sourceCommit`-only diff | ∅ | full suite + `validate --strict` + `generate --check` |

**Why this order:** the schema (1) can be proven inert before any CSS exists; the renderer (2) can be proven inert before any theme authors data; the preview (3) is the only page that must change to demonstrate the feature; the other pages (4) are proven correctly wired precisely by *not* changing bytes; authoring (5) is the single event that changes the 24 expected artifacts; acceptance (6) pins the result. Any step that changes artifacts it was not predicted to change is a regression, not a re-record.

**Regression-proof checklist for every re-record:**
- The diff names exactly the predicted paths.
- `catalogue.json` and `components.json` are byte-identical.
- Double render and reversed-key-order render are byte-equal.
- CRLF/BOM `themes.json` load produces identical CSS (the existing themes.test.mjs:818-820 pattern).
- The re-record is a reviewed refresh, never a weakened test (byte-baseline.test.mjs:80 discipline).

---

## Sources

- `scripts/lib/themes.mjs` (token contract, `validateTheme` :269, `round2` :368, `themeEntries` :663, `renderThemeBlock` :692, `renderThemeCss` :707, pure-leaf imports :13-14)
- `scripts/lib/theme-preview.mjs` (`SECTION_ORDER` :33, `renderTokenStrip` :301, router body :622, `renderThemePreview` :945, CSS composition :952)
- `scripts/lib/variants.mjs` (`BASE_CSS` :22, style emission :179-182)
- `scripts/lib/render.mjs` (style block :155-240, client router :311-590)
- `scripts/lib/components.mjs` (`COMPONENTS_CSS` :476, `renderComponentsHtml` :851, style emission :967-970)
- `scripts/lib/artifacts.mjs` (`expectedArtifacts` :59-74)
- `scripts/lib/validate.mjs` (`collectThemeFindings` :507, `validateTheme` call :537)
- `scripts/lib/reader.mjs` (drawer CSS :28-43, reduced-motion transition guard :67-73)
- `scripts/lib/themes.test.mjs` (:713-726 ten `--kd-` lines per block, determinism :775-820)
- `scripts/lib/themes.data.test.mjs` (:167 exact theme entry keys)
- `scripts/lib/theme-preview.test.mjs` (:226-244 ten token rows, :246 sixteen sections, :632-635 contrast last)
- `scripts/lib/byte-baseline.test.mjs` (baseline fixture discipline, :80 refresh note)
- `.planning/PROJECT.md` (v2.1 milestone goal and target features)

---

*Architecture research for: v2.1 Theme Effects*
*Researched: 2026-12-09*
