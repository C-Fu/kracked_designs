# Phase 33: Page Application Wiring - Research

**Researched:** 2026-12-09
**Domain:** Distributing the Phase 32 effect layer to every generated page through one `pageTheme()` seam (zero dependencies, stock Node)
**Confidence:** HIGH (every claim below is read or measured from this repo at HEAD `79d567c`; no external source is involved)

## Summary

Phase 31 shipped the effect vocabulary and Phase 32 shipped the declaration renderer, the static `EFFECTS_CSS` base layer and the preview surfaces. `theme-preview.html` is now the only page that composes effect CSS, because it is the only page that already composes `renderThemeCss`. Phase 33 is the distribution step: the three other page renderers (`render.mjs` for the root catalogue, `components.mjs` for the component index, `variants.mjs` for the 21 per-theme pages) gain a trailing optional `themeFile` argument, resolve their page theme through one pure `pageTheme()` helper, and interpolate an effect slice immediately before `READER_CSS`. `artifacts.mjs` is the only production caller and threads the loaded theme file to all three.

The phase is deliberately a **zero-byte event**. `themes.json` still carries no `effects` key (measured: 21 themes, 0 with effects), so the effect slice must be empty for the real data and all 26 artifacts must stay byte-identical. That is not a side effect to be checked afterwards - it is the proof that the wiring is complete and correctly conditioned: a page that changes bytes now has shipped effects it was not supposed to have. The baseline suite at HEAD is 549 tests (547 pass, 2 host skips), `generate --check` is 26/26 and `validate --strict` is 0 errors / 0 warnings; none of those numbers may move down.

The risk surface is conditioning, not plumbing. If `data-theme` or a `:root` effect block is emitted unconditionally, all 24 HTML artifacts move and the inertness criterion fails. If the effect block is emitted per-theme-neutral, a theme with an intentionally neutral identity would never get its page wired, contradicting the "all 21 variants carry `data-theme`" criterion and Phase 34's prediction that exactly 24 HTML artifacts move when effects are authored. The researched answer is the same completeness rule Phase 32 already established for the preview: **one global decision - "does any theme have effects?" - gates every page**, and when it is true every page ships its page theme's complete block (defaults for a neutral theme). That rule is byte-inert today, uniform after authoring, and gives the self-containment test a complete declaration set on every page.

**Primary recommendation:** two plans, two waves - Plan 01 the engine seam (`pageTheme`, `renderPageEffectCss`, the reader reset constant and their unit tables); Plan 02 the page wiring (three renderer signatures, `data-theme`, the three `artifacts.mjs` call sites) and the proof matrix (per-page var self-containment, exact-slice no-residue, containing-block scan, iframe isolation, byte identity).

## User Constraints (from 33-CONTEXT.md)

### Locked decisions (D-01..D-05)

- **D-01:** `themeFile` is a trailing optional argument to `renderCatalogue`, `renderComponentsHtml` and `renderVariantsPage`, passed from the three `artifacts.mjs` call sites; each renderer calls the shared `pageTheme(themeFile, key)` helper (own key else `defaultTheme`). Variants pass `entry.folder`; root/components pass nothing; `theme-preview.html` is unchanged (runtime selection).
- **D-02:** Reader body and descendants explicitly reset inherited treatment: `text-shadow: none`, `animation: none`; the dialog's top-layer nature keeps it above overlays. README text stays plain and readable; the drawer keeps its shipped design.
- **D-03:** Mockup iframes stay untouched (separate documents; no effect CSS is injected into them).
- **D-04:** A self-containment test parses each page's shipped effect CSS, extracts every `var(--kdfx-...)` reference, and asserts each is defined in that page's own emitted block (or documented fallback chain). Pages without effects must contain no effect CSS at all (no empty rules, no stray newlines) asserted by exact-slice comparison.
- **D-05:** Inert proof: with neutral defaults, all 26 artifacts stay byte-identical (`generate --check`); after authoring (Phase 34) the per-step delta stays attributable.

### OpenCode's discretion (recorded in CONTEXT.md)

- Exact renderer signature details and where the `data-theme` attribute is emitted on variants pages.
- The reader-reset selector list and CSS placement within the shipped reader block.
- Parsing mechanics of the var-extraction test (regex over the effect slice only).
- How the `:root` default block interacts with the existing `:root` base block ordering on root/components.

### Deferred ideas (OUT OF SCOPE)

- Authoring actual effect values for 21 themes (Phase 34).
- Legibility validator and pause control (Phase 35).

## Phase Requirements

| ID | Description | Research support |
|----|-------------|------------------|
| EFFECT-03 | Every generated page receives its page theme's effects: each `variants.html` uses its own theme, `theme-preview.html` the selected theme, root `index.html` and `components.html` the default theme (`imperial_ui`) via one `pageTheme()` rule threaded from `artifacts.mjs`. `filter`/`backdrop-filter`/`transform`/`will-change` are never set on `html`/`body`/ancestors of fixed UI, so the viewer, reader drawer, sticky bars and theme select keep working; mockup iframes are untouched (separate documents) and reader content gets a treatment reset so README text stays plain and readable. | The seam map, gate rationale, slice composition and proof matrix below; Plans 01 and 02 |

## Standard Stack

Nothing to install. The whole phase is stock Node built-ins plus hand-written CSS strings:

| Piece | Version | Purpose |
|-------|---------|---------|
| Node.js | v26.13.1 on this host (floor >=18) | Runs the generator and the test suite |
| `node:test` + `node:assert/strict` | built-in | Unit tables, slice comparisons, determinism fixtures |
| `scripts/catalog.mjs` | repo CLI | `generate` / `generate --check` / `validate --strict` |

**No package legitimacy audit is required:** no npm package is added and the milestone constraint is zero dependencies.

**Invocation on this host (measured at HEAD `79d567c`):** `node --test "scripts/lib/*.test.mjs"` -> 549 tests, 547 pass, 0 fail, 2 host skips. `node scripts/catalog.mjs generate --check` -> 26/26 up to date. `node scripts/catalog.mjs validate --strict` -> 0 errors, 0 warnings (22 entries, 25 pages, 22 folders).

## The Seam Map (measured)

| File | Today | Phase 33 change |
|------|-------|-----------------|
| `scripts/lib/themes.mjs` | effect vocabulary, `renderEffectDeclarations`, `EFFECTS_CSS`, completeness inside `renderThemeCss`; **no `pageTheme`, no `renderPageEffectCss`** | add `pageTheme`, `EFFECT_READER_RESET_CSS`, `renderPageEffectCss` after `renderThemeCss` |
| `scripts/lib/render.mjs` | `renderCatalogue(manifest, readmes = {})` at :108; style block ends `${READER_CSS}` at :239 | 3rd param; conditional slice before `READER_CSS` |
| `scripts/lib/components.mjs` | `renderComponentsHtml(index, readmes = {})` at :851; style block `${COMPONENTS_CSS}\n${READER_CSS}` at :967-970 | 3rd param; conditional slice before `READER_CSS` |
| `scripts/lib/variants.mjs` | `renderVariantsPage(manifest, entry, readmes = {}, referenceAssets = {})` at :91; `<html lang="en">` at :173; style block `${pageCss}\n${READER_CSS}` at :179-182 | 5th param; conditional `data-theme` on `<html>`; conditional slice before `READER_CSS` |
| `scripts/lib/artifacts.mjs` | call sites at :64 (index), :67 (components via `componentsRender`), :71 (variants) do not pass `themeFile` | pass `themeFile` at all three; `componentsRender` gains the 4th arg |
| `scripts/lib/theme-preview.mjs` | composes `${renderThemeCss(...)}\n${EFFECTS_CSS}\n${KIT_CSS}\n${EFFECT_DEMO_CSS}` at :1113 | **unchanged** (D-01) |

`expectedArtifacts(manifest, componentsIndex, readmes, themeFile, referenceAssets)` already receives `themeFile`; only its render closures change. Every existing test call that omits `themeFile` must keep producing today's bytes.

## Page-Theming Design

### `pageTheme(themeFile, key)` - one rule

```js
export function pageTheme(themeFile, key) {
  if (!themeFile || !isPlainObject(themeFile.themes)) return undefined;
  if (key !== undefined && Object.prototype.hasOwnProperty.call(themeFile.themes, key)) return key;
  return themeFile.defaultTheme;
}
```

- Variants pass `entry.folder`; a live entry always exists in a valid theme file, so the result is the folder. The fallback covers tests and the seed defence.
- Root/components pass nothing, so the result is `defaultTheme` (`imperial_ui` in the real file).
- `undefined` themeFile (the ~250 existing test calls) returns `undefined` - the effect slice is then empty and every byte stays as today.

### The gate: one global completeness decision, not per page

`renderPageEffectCss` returns `''` unless **some** theme in the file has non-neutral effects; when the gate is open it emits the page theme's **complete** block (a neutral page theme emits its defaults). This mirrors Phase 32's `renderThemeCss` rule ("once any theme has effects every block is complete") and is the only reading that satisfies all three of:

1. **Phase 33 criterion 1** - all 21 `variants.html` pages carry `data-theme` and their own block. A per-page neutrality gate would leave a deliberately neutral theme (Phase 34 explicitly allows "zero is a valid identity, e.g. `metro_ui`") without `data-theme` or a block forever.
2. **Phase 33 criterion 2** - with neutral defaults, zero effect CSS. Today no theme has effects, so every page is inert; nothing else can make that true while also emitting `data-theme`.
3. **Phase 34 criterion 3** - exactly 24 changed HTML artifacts after authoring. Only a uniform gate makes every HTML page move in the same event.

The alternative (per-page `isNeutralEffects` gate) was rejected for 1 and 3. The slice is still theme-specific: each page resolves only its own page theme, never all 21.

### Selector and `data-theme`

- `key` provided (variants): block selector `:root[data-theme="<resolved key>"]` and the `<html>` tag gains `data-theme="<resolved key>"` **iff** the effect slice is non-empty. The attribute and the block always agree because both read `pageTheme`.
- `key` omitted (root/components): block selector `:root`; no `data-theme` attribute.
- `theme-preview.html` keeps its existing `<html data-theme="<default>">` and 21 `:root[data-theme]` blocks - untouched.

Ordering on root/components is a non-issue for cascade (the effect block declares only `--kdfx-*` names; the page's base `:root` declares `--bg`, `--panel`, ...). The slice is placed after the page's own stylesheet and immediately before `READER_CSS`, so the reader reset is last in the effect region.

### Slice composition

```
<selector> {
  <renderEffectDeclarations output: 9 path vars + 8 flags + 6 rebaked tokens + 9 paint/motion vars>
}
<EFFECTS_CSS>
<EFFECT_READER_RESET_CSS>
```

- Interpolation is conditional with no stray newline: `${effectCss ? `${effectCss}\n` : ''}${READER_CSS}`. Empty produces exactly the old template.
- The reader reset ships inside the slice (not in `READER_CSS`) because `READER_CSS` is unconditional on all 24 HTML pages; adding a line there would move every artifact and break the inertness criterion. Placement immediately before `READER_CSS` is the "within the shipped reader block" region CONTEXT leaves to discretion.
- Reset selector: `.reader, .reader *` with `text-shadow: none; box-shadow: none; animation: none;`. `text-shadow` and `animation` are D-02's named treatments; `box-shadow` is included because the effect layer's leaf box rule targets `button, input, select, textarea`, which the drawer and its search field contain - without it the drawer would not keep its shipped design. The dialog is top-layer, so the fixed overlays cannot tint it; the reset only stops inherited/leaf treatment.

### Why `EFFECTS_CSS` needs no edit

`EFFECTS_CSS` already references only `--kdfx-*` names and the page block defines the complete set for any resolved theme, so the same base layer works on pages that never declare `--kd-*` (PITFALLS M10). `EFFECT_READER_RESET_CSS` is separate because putting it inside `EFFECTS_CSS` would change `theme-preview.html` bytes (that page composes `EFFECTS_CSS` but has no reader).

## Proof Design

### Per-page var self-containment (D-04)

For every HTML artifact rendered from a fully themed fixture theme file:

1. Compute the page's slice `renderPageEffectCss(themeFile, key)` (key = folder for variants, omitted for root/components).
2. Assert the page contains the slice exactly once and `page.split(slice).join('')` contains no `kdfx` residue (the exact-slice proof).
3. Extract `defined = /(--kdfx-[\w-]+)\s*:/g` and `referenced = /var\((--kdfx-[\w-]+)/g` from the slice; assert `referenced ⊆ defined`. Documented fallback chains: none exist - every reference must be defined.
4. Assert the slice has no empty rule (`{\s*}`), no double newline and no trailing newline.
5. `theme-preview.html` is covered by the same extraction over its whole `<style>` (21 blocks + `:root`, all complete).

With the real neutral theme file: assert `renderPageEffectCss(realThemes, key) === ''` for every key, no page contains `--kdfx-` or `kdfx`, and every neutral render equals the render with no `themeFile` argument (byte equality - the "no empty rules, no stray newlines" proof).

### Containing-block scan (criterion 3)

Two layers:

1. **Effect slice:** zero occurrences of `filter`, `backdrop-filter`, `transform`, `will-change`, `contain`, `perspective`, `rotate`, `scale`, `translate` as declarations anywhere in the slice.
2. **Whole page:** parse the `<style>` content into simple rules; for any rule whose selector targets an ancestor of fixed UI (`html`, `body`, `:root`, `:root[...]`, `.page`, `.theme-bar`, `.theme-bar-inner`, `.theme-control`) assert its body declares none of the banned properties. The pre-existing `.viewer{backdrop-filter:blur(6px)}` is the fixed element itself, not an ancestor, and is not in that selector set.

### Iframe isolation (D-03)

- The effect slice contains no `iframe`, `img` or `video` selector.
- Every manifest page HTML file (21 folders, measured 0 hits at HEAD) contains no `kdfx` and no `data-theme` - mockups are frozen sources, so any hit would be leakage.
- `generate --check` 26/26 keeps the mockup files outside the generated set.

### Byte inertness (D-05)

- `node scripts/catalog.mjs generate --check` -> 26/26 (the artifact bytes are the pin; `theme-preview.html` is only pinned here because the baseline fixture lists it under `newArtifacts`).
- `node --test scripts/lib/byte-baseline.test.mjs` -> the 24 hashed artifacts and the `index.html` exception unchanged; **no baseline re-record**.
- `node scripts/catalog.mjs validate --strict` -> 0/0.
- Full suite green with fail 0 and pass >= 547.

### Determinism

Double render and a reversed `themeFile` key order must render every artifact byte-identically (the renderers look up by key, never iterate input order). `byte-baseline.test.mjs` already proves this for the real data; the new page-effects test repeats it for the themed fixture.

## Risks

| Risk | Why it matters | Mitigation baked into the plan |
|------|----------------|-------------------------------|
| Unconditional `data-theme` or effect block | All 24 HTML artifacts move; criterion 2 fails | Global gate + `data-theme` only when the slice is non-empty; byte gate is a task verify command |
| Per-page neutrality gate | Neutral-identity themes never wired; criterion 1 and Phase 34's 24-artifact prediction fail | Global gate (documented above), pinned by a mixed fixture where exactly one theme is themed and pages for neutral themes still ship a complete block |
| Reset placed in `READER_CSS` | Every artifact moves | Reset lives in the conditional slice; a test asserts it is absent from neutral pages |
| Reset loses to the leaf treatments | README text still glows / controls still shadowed | Reset is the last rule of the slice (after `EFFECTS_CSS`) and `.reader *` (0,1,0) outranks the `:where(...)` rules (0,0,0) |
| `var()` self-containment assumed, not proven | An incomplete block silently paints nothing on a real page | Test extracts refs and defs from each page's own slice; always-complete block makes the set equal |
| A newline sneaks into the empty interpolation | Byte diff on all artifacts | Template is `${effectCss ? `${effectCss}\n` : ''}`; neutral byte equality is asserted per page, not only by `generate --check` |
| Sorting/iteration over themeFile keys | Non-deterministic bytes | Lookup by key only; determinism test with reversed key order |
| Containing-block regressions | Fixed viewer/drawer/sticky bars break invisibly | Slice-wide ban scan + ancestor-selector rule scan |
| Existing pins weakened to fit new output | Silent regression | Prohibitions: no existing pin deleted or weakened; neutral output means no successor pin is needed |

## Open Questions (RESOLVED)

- **`data-theme` emission point (discretion):** RESOLVED - `<html>` attribute, emitted only with a non-empty slice, same resolved key as the block selector.
- **`:root` ordering (discretion):** RESOLVED - slice after the page stylesheet and before `READER_CSS`; no cascade conflict because names are disjoint.
- **Reader-reset placement (discretion):** RESOLVED - last rule of the conditional slice, not in `READER_CSS`.
- **Var-extraction mechanics (discretion):** RESOLVED - regex over the slice only (`--kdfx-` definition names vs `var(--kdfx-...)` references).

## Sources

- `.planning/ROADMAP.md` § Phase 33 and § Phase 34 (criteria 1-5, the 24-artifact prediction) - HIGH
- `.planning/REQUIREMENTS.md` EFFECT-03 - HIGH
- `.planning/phases/33-page-application-wiring/33-CONTEXT.md` (locked D-01..D-05) and `33-DISCUSSION-LOG.md` - HIGH
- `.planning/phases/32-effect-declarations-base-layer-preview-surfaces/32-VERIFICATION.md` (passed 17/17) - HIGH
- `.planning/research/ARCHITECTURE.md` Pattern 4/5, integration table, build order step 4 - HIGH
- `.planning/research/PITFALLS.md` C3 (containing block), C12 (reader), M10 (self-containment), m1/m2 - HIGH
- Repository inspection this session at HEAD `79d567c`: `themes.mjs`, `render.mjs`, `components.mjs`, `variants.mjs`, `artifacts.mjs`, `reader.mjs`, `theme-preview.mjs`, `byte-baseline.test.mjs`, `themes.test.mjs` (63 tests), `themes.json` (21 themes, 0 effects), `mockups.json` (21 live folders, 0 `kdfx`/`data-theme` hits in mockup HTML) - HIGH

---

*Research for: v2.1 Theme Effects, Phase 33 Page Application Wiring*
*Researched: 2026-12-09*
