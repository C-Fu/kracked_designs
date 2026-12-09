# Architecture Research: v2.2 Unified Themes

**Domain:** Static generated-artifact catalogue (zero-dependency Node generators, one pure theme engine, GitHub Pages from the repo root)
**Researched:** 2026-12-09
**Confidence:** HIGH for integration points and migration facts (read from the committed source); MEDIUM for the curvature CSS mechanism (design proposal — the exact cap numbers must be gate-tuned once implemented)

This document covers **only the new v2.2 integration**: moving every page onto the engine's `--kd-*` vocabulary and adding `crt.curvature` to the effect contract. The existing architecture is taken as given: pure render modules in `scripts/lib/`, a thin CLI in `scripts/catalog.mjs`, stock Node only, and 26 committed artifacts drift-checked by `generate --check` (`scripts/lib/artifacts.mjs:61-76`, `scripts/catalog.mjs:195-224`).

---

## Standard Architecture

### System Overview

The theme engine stays a pure leaf. v2.2 adds **no new module**: it widens one existing edge (the page-theme seam) and one existing contract (the effect vocabulary).

```
             mockups.json                 themes.json
                  │                           │
                  ▼                           ▼
   ┌───────────────────────────────────────────────────────────────┐
   │  themes.mjs  (pure leaf: node builtins only)                    │
   │                                                               │
   │  TOKEN side                     EFFECT side                    │
   │  TOKEN_KEYS/SPEC/GRAMMAR       EFFECT_SPEC (+ crt.curvature)   │
   │  CSS_VARS (--kd-*)             EFFECT_PATHS/VARS/CAPS/DEFAULTS │
   │  renderDeclarations            validateEffects / resolveEffects│
   │  renderThemeBlock ────────┐    renderEffectDeclarations        │
   │  renderThemeCss (preview)  │    EFFECTS_CSS (+ html::after)     │
   │  pageTheme ───────────────┤    effectOverlaySources           │
   │  renderPageThemeCss ◄── NEW ┘                                   │
   └─────────┬────────────┬───────────────┬───────────────┬────────┘
             │            │               │               │
       render.mjs    variants.mjs   components.mjs   theme-preview.mjs
      (root index)  (21 variants)  (components.html)  (all 21 blocks +
             │            │               │           EFFECTS_CSS + demo)
             └────────────┴───────┬───────┘
                                  ▼
                            artifacts.mjs
                   26-artifact map → generate / --check
                                  │
                                  ▼
                 fixtures/artifact-baseline.json (re-recorded ONCE)
```

**Acyclic invariant (unchanged):** `themes.mjs` imports only `node:fs/promises` and `node:path`. The four page composers may import it; it can never import them back.

### Per-page stylesheet composition today (verified)

| Page | Style order (source → last) | Legacy `:root` owners |
|------|------------------------------|----------------------|
| `index.html` | page CSS (`render.mjs:157-242`) → effect slice → `READER_CSS` (`render.mjs:241`) | render block + reader block |
| `components.html` | `COMPONENTS_CSS` (`components.mjs:477-533`) → effect slice → `READER_CSS` (`components.mjs:971`) | components block + reader block |
| `variants.html` | `BASE_CSS` (`+ REFS_CSS`) (`variants.mjs:23-82`) → effect slice → `READER_CSS` (`variants.mjs:186`) | variants block + reader block |
| `theme-preview.html` | `renderThemeCss` (all 21) → `EFFECTS_CSS` → `KIT_CSS` → `EFFECT_DEMO_CSS` → `REDUCE_EFFECTS_CSS` (`theme-preview.mjs:1260`) | none — already `--kd-*` |

Two consequences ground everything below:

1. `READER_CSS` is the **last** legacy `:root` declaration on every page that has it (`reader.mjs:28`), so today it wins the cascade for the legacy names. It is also duplicated verbatim from the three page modules (its own comment says so).
2. `theme-preview.mjs` needs **no token migration at all**; it participates in v2.2 only through curvature.

---

## Component Responsibilities (what v2.2 adds or changes)

| Component | v2.2 status | Responsibility | Integration point |
|-----------|-------------|----------------|-------------------|
| `themes.mjs` | **MODIFIED** | (a) New page-level token block renderer (successor of the effect slice); (b) `crt.curvature` in `EFFECT_SPEC`; (c) curvature-derived declarations in `renderEffectDeclarations`; (d) `html::after` curvature rule in `EFFECTS_CSS`; (e) curvature source in `effectOverlaySources` | `CSS_VARS:45-56`, `EFFECT_SPEC:389-407`, `renderEffectDeclarations:652-693`, `EFFECTS_CSS:712-772`, `effectOverlaySources:874-886`, `renderPageEffectCss:1264-1294` |
| `render.mjs` | **MODIFIED** | Switch to the new page-theme renderer; migrate its style block to `--kd-*`; delete its legacy `:root` and `html{color-scheme:dark}` | call at `render.mjs:109-110`, style `157-242` |
| `variants.mjs` | **MODIFIED** | Same switch; make `data-theme` **unconditional**; migrate `BASE_CSS` + `REFS_CSS` | `variants.mjs:92-97`, `23-82`, `184-187` |
| `components.mjs` | **MODIFIED** | Same switch; migrate `COMPONENTS_CSS` (sticky filter bar is the risky part) | `components.mjs:852-854`, `477-533` |
| `reader.mjs` | **MODIFIED (CSS only)** | Rename `READER_CSS` to `--kd-*` and **delete its `:root` palette block**; the drawer inherits the page theme. `MARKDOWN_CSS` has no legacy vars and is untouched | `reader.mjs:28-102` |
| `theme-preview.mjs` | **MODIFIED (curvature only)** | Demonstrate curvature inside `.kit-fx-crt`; extend the Reduce-effects selector to the new overlay. The 9-row effect strip grows to 10 automatically from `EFFECT_PATHS` | `EFFECT_DEMO_CSS:322-356`, `REDUCE_EFFECTS_CSS:366-370`, strip `484-509` |
| `themes.json` | **MODIFIED (data)** | Author `crt.curvature` per theme under the existing data gates | 21 theme entries |
| `artifacts.mjs` | **UNCHANGED** | `themeFile` already threads to all three page renderers | `artifacts.mjs:66-74` |
| `validate.mjs` | **UNCHANGED** | `validateTheme` already receives the whole entry, so curvature validation rides the existing `THEME-01`..`THEME-04` path | `validate.mjs:537-561` |
| `catalog.mjs` | **UNCHANGED** | `generate` already loads `themes.json` before building the artifact map | `catalog.mjs:195-224` |
| `fixtures/artifact-baseline.json` | **RE-RECORDED ONCE** | Milestone acceptance fixture | `byte-baseline.test.mjs:65-102` |
| Per-module test files | **MODIFIED** | Exact-string pins move from legacy names to `--kd-*`; effect-safety pins gain curvature | see Staging below |

**No new module is warranted.** A `page-theme.mjs` would split the vocabulary across two owners; the page block is 15 lines that reuse `renderDeclarations` and `renderEffectDeclarations`.

---

## Recommended Project Structure

```
scripts/lib/
├── themes.mjs          # MODIFIED: renderPageThemeCss, crt.curvature, curvature CSS + sources
├── render.mjs          # MODIFIED: call site + legacy CSS → --kd-*
├── variants.mjs        # MODIFIED: call site + unconditional data-theme + legacy CSS → --kd-*
├── components.mjs      # MODIFIED: call site + legacy CSS → --kd-*
├── reader.mjs          # MODIFIED: READER_CSS → --kd-*, :root palette deleted
├── theme-preview.mjs   # MODIFIED: curvature demo + reduce selector
├── artifacts.mjs       # UNCHANGED
├── validate.mjs        # UNCHANGED
└── fixtures/
    └── artifact-baseline.json   # RE-RECORDED once, at acceptance
themes.json             # MODIFIED: crt.curvature per theme
```

### Structure rationale

- The engine owns the vocabulary; pages own only layout. Every migration step is therefore a *rename inside one file*, never a cross-module refactor.
- The reader stays a static string export. Making it theme-aware as a function would force `themeFile` into four call sites that do not otherwise need it; inheritance from `:root` gives it the page theme for free (see Reader decision).
- `theme-preview.mjs` is already a pure `--kd-*` consumer, so the migration's blast radius is exactly the three page modules plus the reader.

---

## Architectural Patterns to Follow

### Pattern 1: Emission before consumption

**What:** First make the engine emit a complete `--kd-*` block on every page while all existing CSS still reads the legacy names. Then rename one module at a time. A rename can never reference an undefined variable because the definition already exists everywhere.
**When:** Any migration from one vocabulary to another across shared generated output.
**Trade-offs:** One extra byte event (the additive block) buys a proof at every later step: if a page renders unstyled, the bug is the rename, not the emission.

### Pattern 2: One seam, one selector policy

**What:** `pageTheme(themeFile, key)` decides *which* theme a page gets (`themes.mjs:1238-1242`); the new page renderer decides *how* it is selected exactly once: `:root` for keyless pages (root index, components), `:root[data-theme="<resolved>"]` for keyed pages (variants). `theme-preview.html` keeps `renderThemeCss`'s fallback-plus-all-blocks form because it switches at runtime.
**When:** Always. Never let a page pick its own theme key outside `pageTheme`.
**Trade-offs:** Two selector shapes remain, but each is justified by a different runtime model (static page vs runtime switcher). Do **not** add `data-theme` to root/components just for uniformity; it would churn their `<html>` tags and every slice pin for no behavioural gain.

### Pattern 2b: Page slice is single-selector; preview is fallback+all

The page function emits exactly one block (the page's resolved theme). The preview emits `:root` fallback plus one block per theme. This distinction is what makes `data-theme` on variants a hard requirement: a keyed page has no fallback.

### Pattern 3: The static layer consumes only variables

**What:** `EFFECTS_CSS` declares no custom property, contains no colour literal, and references only `--kdfx-*` (`themes.test.mjs:1187`). Curvature follows the same rule: one static `html::after` rule consuming `--kdfx-curvature-*` and `--kdfx-background`, all produced by `renderEffectDeclarations` from `EFFECT_SPEC`/caps.
**When:** Every visual effect. No authored string ever reaches CSS.
**Trade-offs:** Slightly more derived variables, but the safety tests can then reason about the whole layer statically.

### Pattern 4: Paint over, never clip an ancestor

**What:** Curvature is a fixed, non-interactive overlay that *paints* the illusion (corner mask + inset shade + rim), not `overflow`/`clip-path`/`filter`/`transform` on `html`, `body` or a wrapper.
**When:** Any visual treatment that must not disturb layout, `position: sticky`, fixed chrome or the top-layer dialog.
**Trade-offs:** The mask covers corner content with the theme background instead of truly clipping it; at a capped radius (≤ a few dozen px) that is visually equivalent and structurally safe.

### Pattern 5: Attributed byte events, one baseline re-record

**What:** Each step is a commit whose artifact delta is predictable and reviewable (ledger below). The SHA-256 baseline is re-recorded exactly once, at acceptance, with a written reason per group of changed hashes.
**When:** Multi-step milestones where every step regenerates shared artifacts.
**Trade-offs:** The baseline test is red between steps. That is accepted explicitly and replaced, in the interim, by `generate --check` (self-consistency) plus a per-step `git diff --stat` review (attribution).

---

## Data Flow

### Generate pipeline (unchanged, `catalog.mjs:195-224`)

```
mockups.json ─► loadManifest ─┬─► loadComponentCorpus ─► buildComponentIndex
                             ├─► loadReadmeCorpus
                             ├─► loadThemes (themes.json)
                             └─► loadReferenceAssets
                                      │
                                      ▼
                     expectedArtifacts(manifest, index, readmes, themeFile, refs)
                                      │
                    ┌─────────────────┼──────────────────┐
                    ▼                 ▼                  ▼
             renderCatalogue   renderComponentsHtml  renderVariantsPage   renderThemePreview
                    │                 │                  │                    │
                    └─────────────────┴──────────────────┴────────────────────┘
                                      ▼
                       26 artifact strings → writeArtifacts | checkArtifacts
```

### Token flow (new)

```
themes.json[<key>].tokens ─► loadThemes ─► validateTheme (strict gate)
        │
        ▼
pageTheme(themeFile, folder) ─► resolved key ─► selector (':root' | ':root[data-theme="…"]')
        │
        ▼
renderDeclarations(tokens) ─► 10 × --kd-* lines
        │
        ▼
renderPageThemeCss ─► <block> + (effects ? EFFECTS_CSS + reader reset : '') ─► artifact <style>
```

### Curvature flow (new)

```
EFFECT_SPEC.crt.curvature ─┬─► EFFECT_PATHS      ─► preview strip row (auto), base --kdfx-crt-curvature
                          ├─► EFFECT_DEFAULTS   ─► 0 (flat)
                          ├─► EFFECT_CAPS       ─► { radiusPx, shadeAlpha, highlightAlpha }
                          ├─► validateEffects   ─► named failures (validate --strict)
                          ├─► renderEffectDeclarations ─► --kdfx-curvature-{radius,shade,highlight}
                          ├─► EFFECTS_CSS html::after ─► the painted illusion
                          └─► effectOverlaySources ─► composited-contrast safety model
themes.json crt.curvature values ─► the same pipeline ─► 24 HTML artifacts
```

---

## Migration Order (DECIDED)

**Decision:** yes to "engine emits full token blocks everywhere first"; **no** to a single global "legacy block deleted last". Delete each module's legacy block as the last local change of that module's step, and prove the end state with one repo-wide grep gate.

**Why not delete globally last:** a separate final deletion is another byte event across all artifacts with no extra safety — the grep gate is the proof, not the timing. It also leaves dead `:root` declarations (one of them, the reader's, still overriding legacy names) in the tree for the whole milestone, inviting accidental reads.

### Step ledger

| Step | Source change | Expected artifact delta | Proof at the step |
|------|---------------|------------------------|-------------------|
| **M1** Engine emits page token blocks everywhere | `themes.mjs`: add `renderPageThemeCss(themeFile, key)` (tokens + effects + `color-scheme` in one block; `EFFECTS_CSS`/reader reset only when any theme has effects). Switch the 3 call sites. Make variants' `data-theme` unconditional (`variants.mjs:94-97`). Legacy CSS untouched. | `index.html`, `components.html`, 21 × `variants.html` = **23 HTML**; `theme-preview.html` and both JSON envelopes unchanged | The diff is exactly one added block per page (`--kd-*` lines + `color-scheme`), no rule changes |
| **M2** Reader migration | `reader.mjs`: rename all `READER_CSS` legacy uses; delete line 28's `:root`; keep `MARKDOWN_CSS` untouched | all **23 HTML** pages (READER_CSS is shared) | `reader.test.mjs` pins updated; drawer still renders on a light-theme variants page (UAT) |
| **M3** Variants migration | `variants.mjs`: `BASE_CSS`/`REFS_CSS` renames; delete `:root` + `html{color-scheme:dark}` | 21 × `variants.html` | `variants.test.mjs` legacy-token premise flips to "all vars are engine-declared `--kd-*`" |
| **M4** Components migration | `components.mjs`: `COMPONENTS_CSS` renames; delete `:root` + `html{color-scheme:dark}` | `components.html` only | `components.test.mjs:765-797` rewritten; sticky filter bar still sticks (UAT) |
| **M5** Render migration | `render.mjs`: style-block renames; delete `:root` + `html{color-scheme:dark}`; map value-identical literals | `index.html` only | `render.test.mjs` exact-rule pins rewritten; viewer/fullscreen UAT |
| **M6** Curvature | `themes.mjs` spec + declarations + `EFFECTS_CSS` + overlay source; `themes.json` values; `theme-preview.mjs` demo + reduce selector | **all 24 HTML** (23 pages + preview) and `themes.json` (source) | safety/data tests updated and green; preview strip is 10 rows |
| **M7** Acceptance | none (regenerate, re-record) | `fixtures/artifact-baseline.json` only | full suite green, one reviewed re-record |

**Order rationale:** M2 (the shared reader) runs first among renames so the one layer every page depends on is settled before per-page work; M3→M5 run from the most theme-specific page (variants, which already carries `data-theme`) to the least (components with its sticky bar, then the root index with its bespoke viewer CSS); M6 is sequenced after all renames so its diff (a new effect field + a new overlay rule) is not entangled with renames; M7 is last by construction.

### The final grep gate (M5 or M7)

A test (or a validate finding) asserting zero matches of the legacy vocabulary in `scripts/lib/*.mjs` page CSS:

```
/var\(\s*--(bg|panel|line|text|dim|accent|accent-2|radius|mono|sans)\s*\)/
```

Non-token custom properties stay legal and must not match: `--c` (card swatches), `--cell-color` (markdown hex tables), `--kdfx-*`, `--kd-*`.

### Per-module audit checklist (applies to M2–M5)

1. Rename every legacy reference in that module's CSS.
2. Delete that module's `:root` legacy block and its `html{color-scheme:dark}` (the engine block now supplies `color-scheme`).
3. Map value-identical literals to tokens: `#0e1013` → `var(--kd-background)` (`render.mjs:182,185`), `#0a0c0e` → `var(--kd-background)` (`render.mjs:229`), `#1b1f24` → `var(--kd-surface)` (`render.mjs:231`). Keep `rgba(6,8,10,…)` backdrops as deliberate dimmers; the toast colours live inside the client JS string (`render.mjs:375`) and are out of scope (flag as debt).
4. Update that module's exact-string test pins.
5. Regenerate and review the artifact set against the ledger.

---

## Reader Drawer Coherence (DECIDED)

**Decision:** delete `READER_CSS`'s `:root` palette block entirely; the drawer **inherits** the page's `--kd-*` block. Do not replace it with a scoped `.reader { --kd-*: … }` palette.

Grounding:

- Every page that ships the reader already ships a complete engine block after M1, so the drawer can never resolve an undefined token. There is no page where `READER_CSS` appears without a page block (`render.mjs:241`, `components.mjs:971`, `variants.mjs:186`).
- The drawer's token usage is a subset of `MATRIX` (`text-on-surface`, `muted-on-background`, `accent-on-background`, `background-on-accent` for search marks). Every theme that passes `validate --strict` has already proven those pairs legible, so inheriting is a *gated* choice, not an unproven one.
- A replacement palette would need 10 token values inside `reader.mjs`. That duplicates the vocabulary a second time (exactly what v2.2 removes), and making it theme-derived would force `READER_CSS` from a static constant into a function, threading `themeFile` into four call sites that do not otherwise need it. Inheritance achieves it with zero parameters.
- The drawer's **treatment** reset stays: `EFFECT_READER_RESET_CSS` (`.reader, .reader * { text-shadow:none; box-shadow:none; animation:none }`, `themes.mjs:1251-1252`) is about effects, not palette, and remains the right shield for README content.

**Contingency (recorded, not planned):** if browser UAT finds a real legibility failure on a light page theme, the coherent fix is a `.reader`-scoped block generated by the engine from the *default theme* tokens (`renderDeclarations(themeFile.themes[themeFile.defaultTheme])`), passed into `renderReaderShell` as an option. Never hand-written literals. This keeps one vocabulary even in the fallback.

`MARKDOWN_CSS`'s special styles (`.md-prompt` purple, hex-chip tints) are literal and theme-independent; they are out of v2.2 scope but should be eyeballed on a light theme in UAT.

---

## Curvature Integration (DECIDED)

### Where the CSS lives

**Decision:** the curvature rule lives in `EFFECTS_CSS` as a **fourth fixed overlay on `html::after`** (`html::before` is scanlines, `body::before` bloom, `body::after` grain+vignette, `html::after` curvature). It consumes only `--kdfx-*` variables.

Alternatives rejected:

| Alternative | Why rejected |
|-------------|--------------|
| Mask rule on a wrapper (`.page`, `.grid`, `.viewer-stage`) | There is no common wrapper across the four page types; adding one restructures every renderer; a real mask needs `overflow:hidden`, which breaks `position:sticky` (the components filter bar, `components.mjs:514`) and can clip fixed chrome. |
| On `html`/`body` (`border-radius`, `overflow`, `clip-path`) | `border-radius` alone does not clip descendants; `overflow` on the root changes scrolling and breaks sticky descendants; `clip-path`/`filter`/`transform` on an ancestor creates a containing block and re-parents fixed elements (the v2.1 C3 pitfall). |
| Per-page inline style on the viewer/card | Curvature is a viewport property, not a component property; it would need N copies and N baseline diffs. |

### Contract change (proposal, MEDIUM confidence on numbers)

```js
// EFFECT_SPEC.crt (the only closed-schema edit)
curvature: { kind: 'strength', default: 0, cap: { radiusPx: 36, shadeAlpha: 0.3, highlightAlpha: 0.12 } },
```

Everything derives from this one line: `EFFECT_PATHS` gains `crt.curvature`, `EFFECT_DEFAULTS` gets `0`, `EFFECT_CAPS['crt.curvature']` is the cap object, `EFFECT_VARS` gets `--kdfx-crt-curvature`, `validateEffects` validates it as an ordinary strength, and the preview strip gains its row automatically.

`renderEffectDeclarations` gains three composite lines (same style as the existing glow/bloom lines, `themes.mjs:680-684`):

```js
const curve = EFFECT_CAPS['crt.curvature'];
lines.push(`  --kdfx-curvature-radius: ${round2(crt.curvature * curve.radiusPx)}px;`);
lines.push(`  --kdfx-curvature-shade: ${paint('background', crt.curvature * curve.shadeAlpha)};`);
lines.push(`  --kdfx-curvature-highlight: ${paint('text', crt.curvature * curve.highlightAlpha)};`);
```

`--kdfx-background` already exists (background is one of `EFFECT_REBAKED_TOKENS`, `themes.mjs:638-645`), so the corner mask needs no new colour variable.

### The static rule (sketch)

```css
html::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  user-select: none;
  border-radius: var(--kdfx-curvature-radius);
  box-shadow:
    0 0 0 100vmax var(--kdfx-background),                                  /* corner mask */
    inset 0 0 calc(var(--kdfx-curvature-radius) * 2) var(--kdfx-curvature-shade),  /* edge darkening */
    inset 0 0 0 1px var(--kdfx-curvature-highlight);                       /* rim highlight */
}
```

Mechanism: the overlay's own rounded border-box leaves the corner cut-outs outside it, so a huge outer spread paints the theme background into exactly those corners (the "rounded screen mask" without clipping anything); the inset shadows provide edge darkening and the inner highlight. All three magnitudes collapse to 0 / transparent at `curvature: 0`, so a flat theme renders no illusion from the same static rule.

### Interaction with fixed overlays and sticky chrome

| Surface | Interaction | Decision |
|---------|-------------|----------|
| Overlay stack | Same `z-index: 1`; `html::after` is last in tree order, so it paints **over** scanlines/bloom/grain | Intended: curvature is the frame, atmosphere is inside it |
| Sticky chrome (`.filter-bar` `z-10`, `.viewer` `z-50`) | Chrome paints above the curvature overlay | Chrome stays crisp and uncurved. This is a legibility guarantee, not an accident: text near the viewport edge is never shaded by curvature |
| Reader `<dialog>` (top layer) | Above everything | Drawer content is uncurved; `EFFECT_READER_RESET_CSS` still applies |
| Fullscreen viewer (`viewer-wrap` fullscreen) | Fullscreen element is in the top layer | Preview stays clean in fullscreen |
| Print / forced colours | `EFFECTS_CSS`'s suppression list (`themes.mjs:763-768`) | Add `html::after` alongside the other three |
| Reduce effects | `REDUCE_EFFECTS_CSS` (`theme-preview.mjs:366-370`) enumerates overlays explicitly | Add `:root[data-reduce-effects]::after` to the dimmed group |
| Mockup iframe | Separate document | Untouched |

### Safety model

**Decision:** include curvature as a fifth source in `effectOverlaySources` (`themes.mjs:874-886`) using `shadeAlpha` and the `background` token. It is painted content above the page, so excluding it would make the composited-contrast proof dishonest. Consequences to plan for:

- `effects.safety.test.mjs` "four named sources" (`:63`) becomes five; the `ALPHA_CAP` literal map (`:315-320`) gains the curvature shade/highlight entries.
- `D01_RECORDED_RESIDUAL` will likely change. Re-record it only after the cap is tuned; if more pairs fall below AA, **lower the cap** instead of adding exemptions (the exemption budget must shrink, never grow).
- The corner-mask paint is the theme background over content: it hides content rather than lowering its contrast, so it contributes no contrast source of its own.

### Data-authoring constraints (from the existing gates)

- `G1` (`effects.data.test.mjs:86-97`): authored curvature ∈ [0, 0.60], and 0 or ≥ 0.05.
- `G3` (≤ 3 active families): author curvature only where `crt` is already active, or where the theme has fewer than 3 active families. Otherwise a theme jumps to 4 active families and the gate fails.
- `G4` (`:124-128`): `metro_ui` is pinned flat — keep its curvature 0 (as every other field).
- `G7` (`:161-168`): the literal `CAP_VAR` map must gain `'crt.curvature': '--kdfx-curvature-shade'` (or radius) with the matching cap formula assertion.
- Preview: the strip titles "nine data-effect rows" (`theme-preview.test.mjs:295`) and "ten token rows and nine effect rows" (`:1516`) become ten/tenth; the assertions themselves already iterate `EFFECT_PATHS`.

---

## Byte-Event Staging and the Single Baseline Re-record (DECIDED)

The baseline fixture (`scripts/lib/fixtures/artifact-baseline.json`, written only under `KD_RECORD_BASELINE=1`, `byte-baseline.test.mjs:65-102`) hashes **24 pre-existing artifacts** (both JSON envelopes, `components.html`, 21 variants) plus an `index.html` exception hash, and deliberately excludes `theme-preview.html` (`:104-118`).

### Staging rules

1. **Regenerate after every step.** `node scripts/catalog.mjs generate` then `node scripts/catalog.mjs generate --check` must be 26/26 at each commit. This proves the committed artifacts equal the renderers' output (self-consistency), not that nothing regressed.
2. **Attribute with the ledger.** After each step, `git diff --stat` (or `git show --stat`) on the generated paths must equal the ledger row exactly. Any extra path is a bug in the step, not a baseline problem.
3. **JSON envelopes are the invariant.** `catalogue.json` and `components.json` must be byte-identical at every step. They are generated from data, not CSS, so any change is a leak.
4. **Keep the byte-baseline test out of interim gates.** It compares against the previous milestone head and is *expected* red from M1 to M6. Run the other test files explicitly in interim phases, and record in each phase's verification: "byte-baseline excluded by design; re-recorded once in the acceptance phase." Never run `KD_RECORD_BASELINE=1` before M7.
5. **M7 re-record, once.** Run the full suite, then `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs`, then review the fixture diff under a new acceptance rule:

   > A v2.2 re-record is accepted when every changed hash is attributable to a planned byte event (M1–M6), both JSON envelopes are unchanged, the `indexHtml.exceptionHunk` still occurs exactly once with an updated `baselineSha256`, and `theme-preview.html` remains the only unhashed new artifact.

   This is **not** the v2.1 "sourceCommit-only" rule: v2.2 is deliberately byte-moving. The analogue is "every changed hash has a named cause and a written reason".
6. **Commit discipline.** One commit per step (source + regenerated artifacts + test pins together). The baseline fixture gets its own final commit so the re-record is reviewable in isolation.

---

## Scaling Considerations (adapted to a static catalogue)

| Growth | What changes | What must not |
|--------|--------------|---------------|
| 22nd theme | Nothing structural: `pageTheme` resolves it, `variants.html` is registered by the loop, preview gets a block | No new selector policy, no per-theme CSS branch |
| New token | `TOKEN_KEYS` + `CSS_VARS` + grammar; every page block grows by one line automatically | No page renames a token by hand; `renderDeclarations` is the only emitter |
| New effect field | `EFFECT_SPEC` only; strip/sections/tests iterate `EFFECT_PATHS` | Literal test maps (`CAP_VAR`, `ALPHA_CAP`, "three/four overlays", row-count titles) must be swept — they are the known drift points |
| More page types | They call the same page-theme seam | They must never declare their own palette |
| Reader embedded on more pages | Inherits the page block | It must never regain a `:root` palette |

### Scaling priorities

1. **First failure point:** literal test maps and titles that don't iterate the engine tables. Sweep them in the same step that adds a field.
2. **Second:** the baseline fixture. One re-record per milestone, not per step, or the byte gate stops being a regression proof.

---

## Anti-Patterns to Avoid

### Anti-Pattern 1: Replacing the reader's `:root` with a second hand-written palette

**What people do:** delete the legacy block but add `.reader{--kd-background:#0e1013; …}` to keep the drawer dark.
**Why it's wrong:** it is the same duplication under a new name, and it makes the drawer disagree with the page it lives in.
**Do this instead:** inherit from the page block; if a real bug appears, generate the scope from the engine's default-theme tokens.

### Anti-Pattern 2: Clipping ancestors for curvature

**What people do:** `html{overflow:hidden; border-radius:24px}` or `filter`/`transform` on `body`.
**Why it's wrong:** breaks sticky chrome, re-parents fixed elements, can trap the fullscreen viewer.
**Do this instead:** paint the mask on a fixed `html::after` overlay.

### Anti-Pattern 3: Renaming CSS before tokens are emitted everywhere

**What people do:** migrate `reader.mjs` first while root/components have no `--kd-*` block.
**Why it's wrong:** the drawer silently loses its palette on some pages; the bug looks like a rename mistake.
**Do this instead:** M1 emission first.

### Anti-Pattern 4: Re-recording the baseline per step

**What people do:** `KD_RECORD_BASELINE=1` after each phase to keep the suite green.
**Why it's wrong:** the byte gate becomes a rubber stamp; every regression is absorbed.
**Do this instead:** one re-record at M7 with the attribution ledger as its review script.

### Anti-Pattern 5: Migrating a module but leaving its `:root` behind

**What people do:** rename uses, forget the declaration block.
**Why it's wrong:** dead declarations keep the legacy vocabulary alive and the final grep gate never goes clean.
**Do this instead:** step checklist item 2 (delete in the same commit), final grep gate.

### Anti-Pattern 6: Hand-editing a generated artifact

**What people do:** fix one CSS line in `index.html` directly.
**Why it's wrong:** `generate --check` fails and the next generate reverts it.
**Do this instead:** edit the renderer, regenerate.

### Anti-Pattern 7: Adding curvature to `EFFECTS_CSS` without the safety model

**What people do:** ship the rule and skip `effectOverlaySources`/cap tests.
**Why it's wrong:** edge darkening over text is exactly what the composited-contrast proof exists to catch.
**Do this instead:** add the source, tune the cap until the gate is green, re-pin the residual.

---

## Integration Points

### External services

None. GitHub Pages serves the static output; no runtime integration exists or is added.

### Internal boundaries

| Boundary | Communication | Notes for v2.2 |
|----------|---------------|----------------|
| `themes.mjs` → `render.mjs` / `variants.mjs` / `components.mjs` | Direct import of the page-theme renderer | One function, three call sites; `artifacts.mjs` already threads `themeFile` |
| `themes.mjs` → `theme-preview.mjs` | `renderThemeCss`, `EFFECTS_CSS`, `EFFECT_VARS`, `EFFECT_PATHS` | Preview adds curvature demo locally; never a page block |
| `reader.mjs` → page renderers | Static `READER_CSS` string | Must stay static and palette-free; it inherits `:root` |
| `themes.json` → `themes.mjs` | `loadThemes` + `validateTheme` | Curvature is ordinary effect data; no loader change |
| `themes.mjs` → `validate.mjs` | `validateTheme` throws `ThemeError` | Curvature failures ride `theme-invalid-effect` automatically |
| `artifacts.mjs` → `catalog.mjs` | Pure render closures | No signature change |
| `byte-baseline.test.mjs` → artifacts | Read-only hashing | Re-record only at M7 |

---

## Suggested Build Order (roadmap shape)

Five phases, each ending in a green focused gate and one attributable commit set:

1. **Phase A (M1) — Page token blocks everywhere.** Engine function + three call sites + unconditional `data-theme` + new engine tests. No renames. Artifact delta: 23 HTML, additive block only.
2. **Phase B (M2) — Reader adopts `--kd-*`.** Shared layer, drawer-inheritance decision validated first. Artifact delta: 23 HTML.
3. **Phase C (M3–M5) — Page modules migrate.** Three plans (variants → components → render), each with its own test pins and legacy-block deletion; the last plan runs the repo-wide grep gate. Artifact deltas: 21, then 1, then 1.
4. **Phase D (M6) — Curvature.** `EFFECT_SPEC` + declarations + `EFFECTS_CSS` + overlay source + safety/data test updates + `themes.json` values + preview demo/reduce selector. Artifact delta: all 24 HTML.
5. **Phase E (M7) — Acceptance.** Full suite, one baseline re-record under the new acceptance rule, browser UAT (light theme drawer, sticky filter bar, viewer fullscreen, curvature at high/low strength, reduce-effects), and the final `generate --check` 26/26.

**Dependency edges:** A → B → C; A → D (D needs page blocks to exist before curvature declarations ride them, though technically independent); D and C can overlap in source but should not, to keep each phase's artifact delta single-cause; E after everything.

---

## Sources

- `scripts/lib/themes.mjs` (committed source, read 2026-12-09): token contract `:45-56`, effect spec `:389-407`, paths `:416-420`, caps `:452-459`, declarations `:652-693`, overlay declarations `:696-703`, `EFFECTS_CSS` `:712-772`, overlay sources `:874-886`, `renderThemeCss` `:1195-1223`, `pageTheme` `:1238-1242`, reader reset `:1251-1252`, `renderPageEffectCss` `:1264-1294` — HIGH
- `scripts/lib/render.mjs`, `variants.mjs`, `components.mjs`, `reader.mjs`, `theme-preview.mjs`, `artifacts.mjs`, `catalog.mjs` (committed source): legacy `:root` owners and call sites as cited inline — HIGH
- `scripts/lib/byte-baseline.test.mjs` + `fixtures/artifact-baseline.json`: 24 hashed artifacts, index exception hunk, `KD_RECORD_BASELINE` re-record path `:65-102`, successor pins `:104-130`, index hunk `:171-179` — HIGH
- `scripts/lib/effects.data.test.mjs`: data gates G1 `:86-97`, G3 `:115-122`, G4 `:124-128`, G5 `:130-143`, G7 `:161-168` — HIGH
- `scripts/lib/effects.safety.test.mjs`: overlay-source model `:63`, D-01 residual `:96-190`, `ALPHA_CAP` `:315-320`, no-`prefers-reduced-motion` pin `:339-352` — HIGH
- `scripts/lib/theme-preview.test.mjs`: nine-row strip `:295`, strip counts `:1516`; `scripts/lib/themes.test.mjs`: ten `--kd-` lines per block `:738,:1274`, `EFFECTS_CSS` never references `--kd-` `:1187`, three-overlay purity `:1390`; `scripts/lib/components.test.mjs:765-797`; `scripts/lib/variants.test.mjs:352-356,548-555`; `scripts/lib/reader.test.mjs:123-125` — HIGH
- `.planning/PROJECT.md`: v2.2 target features, constraints, accepted decisions (planning visibility, non-destructive mockups, zero deps) — HIGH
- Curvature CSS mechanism (box-shadow corner mask + inset shade/rim on a fixed pseudo-element) and its cap numbers: design proposal grounded in the existing overlay pattern, **not yet implemented or browser-verified** — MEDIUM

---

*Architecture research for: v2.2 Unified Themes (integration only)*
*Researched: 2026-12-09*
