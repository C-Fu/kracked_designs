# Stack Research

**Domain:** Static GitHub Pages catalogue (v1.2 Discovery — delta on the shipped v1.0/v1.1 stack)
**Researched:** 2026-12-07
**Confidence:** HIGH

> **Scope.** This is a *delta* document. The existing stack is shipped and is **not
> re-researched here**: vanilla HTML/CSS/JS generated pages, zero npm dependencies,
> stock Node.js generator scripts (`scripts/lib/*.mjs` pure render/build modules +
> `scripts/catalog.mjs` CLI), one artifact map in `scripts/lib/artifacts.mjs` driving
> `generate`/`generate --check` (25 artifacts), GitHub Pages branch deploy with no build
> step and no CI. Root `index.html` already ships one inline vanilla client script
> (search/filters/viewer, `CLIENT_JS` in `scripts/lib/render.mjs`) over baked JSON.
> `catalogue.json` carries a frozen `"1.0"` public envelope (`schemaVersion` string,
> `counts`, `componentsUrl`). Everything below is only what the four v1.2 features add:
> hero-nav entry points, variants links on all 21 live theme cards, a live filter on
> `components.html`, and `componentCount` in `catalogue.json` (CATL-17 remainder).

## TL;DR — the prescriptive answer

| New feature | Stack addition | New npm deps |
|---|---|---|
| Hero nav: Components + Themes/Variants (`render.mjs` hero `<nav>`) | Two more static `<a>` elements in the existing nav markup | **None** |
| Variants link on all 21 live cards (`renderCard`) | Drop the `pages.length > 1` condition; the `<folder>/variants.html` anchor becomes unconditional for every rendered (live, ≥1 page) card | **None** |
| Live filter/search on `components.html` (203 records) | One small inline classic `<script>` in `renderComponentsHtml` that toggles `hidden` on the **already server-rendered** rows/sections; two `data-*` attributes per row; a server-rendered toolbar hidden under `<noscript>` | **None** |
| `componentCount` in `catalogue.json` | **Additive** `counts.components` inside the existing `"1.0"` envelope — no `schemaVersion` bump (decision + rationale below); plumb the already-built component index count through `buildCatalogue` | **None** |

**No external library, framework, or tool is needed for any v1.2 feature, at any
version.** The filter is the same pattern the root page already ships (`input` event →
toggle `card.hidden`), applied to 203 server-rendered rows. The count is one integer
the generator already computes (`index.counts.components`). The only technology
"additions" are browser platform APIs already in use on the root page (`hidden`,
`input` event, `dataset`-style `data-*` attributes, `aria-live="polite"`), each
verified against current MDN below.

## Recommended Stack

### Core Technologies (inherited, unchanged)

| Technology | Version | Purpose | Why (unchanged) |
|---|---|---|---|
| GitHub Pages, branch deploy `master` / `(root)` + `.nojekyll` | n/a | Hosting | v1.2 adds **no new files**: hero/card links point at existing artifacts, the filter is inline in an existing artifact, the count is a field in an existing artifact. The 25-artifact map and its `--check` gate are untouched in shape. |
| Stock Node.js ESM (`.mjs`), built-ins only | ≥18.11 floor; **v26.13.1 verified on this machine 2026-12-07** | All generation | v1.2 raises nothing: the catalogue plumbing reuses the existing `componentsRender` closure pattern in `artifacts.mjs`; no new Node built-in is required. |
| Vanilla HTML/CSS/JS, inline per page, no framework | HTML Living Standard | `index.html`, `components.html` | Unchanged constraint. The components filter script deliberately copies the root page's idiom (classic IIFE `<script>`, `var`/`function`, no modules, no `fetch`) so both generated pages behave identically under `file://`, offline, and on Pages. |

### Supporting (browser platform APIs the filter uses — all already proven on the root page)

| API | Baseline | Used for | Notes |
|---|---|---|---|
| `input` event (`addEventListener("input", …)`) | Widely available (MDN) | Re-filter on every keystroke in the search box; also fires for `<select>` in modern browsers — but wire selects with `change` to be safe (MDN notes historical inconsistency for non-text controls) | Root `CLIENT_JS` already filters this way (`q.addEventListener("input", …)`, render.mjs:307). Copy it; do not invent a second event model. |
| `HTMLElement.hidden` property + `[hidden]` CSS | Widely available (MDN) | Show/hide row `<li>`s and whole theme `<section>`s | **Pitfall:** author CSS `display:flex` on `.row` overrides the UA `[hidden]` rule, so `COMPONENTS_CSS` must gain `.row[hidden],.theme[hidden]{display:none}` (root CSS already does the equivalent `.card[hidden]{display:none}`). `display:none` also removes hidden rows' links from the tab order and accessibility tree for free — the correct hiding primitive, unlike `visibility` or opacity. |
| `data-theme` / `data-status` attributes (`element.dataset`) | Widely available | Exact-match keys for the theme/status filters, emitted by `renderRow` | Two short attributes (~35 chars × 203 rows ≈ 7 KB). Explicit beats scraping the badge text/section id in JS: the generator owns the values, tests can assert them as strings. |
| `aria-live="polite"` on the results-count `<p>` only | Widely available (MDN) | Announce "N of 203 components" after filtering | `polite` = announced at the next graceful pause, never interrupting typing (MDN). **Never** put `aria-live` on the list container — that would try to announce every row toggle. |
| `String.prototype.includes` / `indexOf` on precomputed lowercase haystacks | Widely available | Substring term matching | Plain substring, **never** `new RegExp(userInput)` (invalid-pattern throws, ReDoS surface, surprising semantics). Root script uses `indexOf` — either is fine; pick `includes` and keep the script ES6-light. |
| `setTimeout`/`clearTimeout` | Widely available (MDN) | **Not needed** — see the no-debounce verdict below | Listed only because debounce advice usually reaches for it. At 203 local rows it is a solution to a problem this page does not have. |

### Development Tools (unchanged)

| Tool | Purpose | Notes |
|---|---|---|
| `node scripts/catalog.mjs generate` / `generate --check` | Writes/checks all 25 artifacts | v1.2 changes artifact *contents* only (`index.html`, `components.html`, `catalogue.json`); count stays 25. No new artifact-map entries. |
| `node --test` (built-in) with `node:assert/strict` | Unit tests | No jsdom, no DOM simulator dep (see What NOT to Use). Test the filter by (a) string-asserting the generated markup/script and (b) syntax-parsing the inline script via `new Function(script)` in a test — constructing a `Function` parses the body without executing it, catching syntax errors in CI-equivalent runs with zero deps. |

## Installation

```powershell
# Nothing to install. Zero npm dependencies — before and after v1.2.
node scripts/catalog.mjs generate            # rewrites index.html + components.html + catalogue.json among the 25 artifacts
node scripts/catalog.mjs generate --check    # drift gate
node scripts/catalog.mjs validate --strict   # unchanged gate
node --test scripts/lib/                     # updated unit tests (see Integration map)
```

## Feature-by-feature design

### 1. Hero-nav entry points + variants links on all 21 cards — `scripts/lib/render.mjs`

**Hero nav** (currently three anchors at render.mjs:216–220): append two plain anchors,
no JS involved:

- `<a href="components.html">Components</a>` — destination exists since v1.1; this
  closes the audit-flagged "no root → components.html link" warning.
- Themes/Variants: **one open planning decision** (see Open Decisions). There is no
  themes-index artifact and none should be invented for a nav link. The
  lowest-cost stack-consistent destination is an in-page anchor to the theme grid
  (`href="#grid"` — `main#grid` already exists): the grid *is* the themes list, and
  the per-card Variants links (below) are the substantive feature. Hash-router
  interaction is safe: `parseHash()` returns `null` for non-folder hashes and
  `route()` merely closes an open viewer; no handler intercepts hero-nav clicks
  (only `.card-main` clicks are), so default anchor scrolling works. Accept the
  `#grid` fragment in shared URLs, or drop the hero Themes link and let the cards
  carry discovery — planner's call, not a stack blocker either way.

**Card variants links** (`renderCard`, render.mjs:46–49): today the anchor renders
only when `pages.length > 1` (3 themes). Change the condition to unconditional.
`renderCatalogue` already filters entries to `status !== 'seed' && pages.length > 0`
(render.mjs:109), so every rendered card — exactly the 21 live themes — has a real
`<folder>/variants.html` (generated for every live theme in v1.1). Anchor text:
keep the existing `${pages.length} pages` for multi-page themes (zero churn where
it already works) and emit `Variants` for single-page themes, same
`class="variants"`/href pattern. These are server-rendered anchors, so they work
with JS disabled and add nothing to the client script.

### 2. Live filter/search on `components.html` — `scripts/lib/render.mjs` patterns copied into `scripts/lib/components.mjs`

**Decision: server-rendered DOM filtering — NOT baked-JSON re-render.** The page
already renders all 203 records server-side, grouped by theme
(`<section class="theme" id="<folder>"><ul class="rows"><li class="row">…`, from
`renderComponentsHtml`/`renderRow`). The filter script toggles `hidden` on those
existing nodes. Comparison at this corpus size:

| Criterion | Server-rendered DOM filtering (recommended) | Baked-JSON re-render (rejected) |
|---|---|---|
| JS-off behaviour | Full list intact — the hard v1.2 requirement ("progressive enhancement over the server-rendered full list") | Page would be empty or duplicated without JS; needs a second no-JS path anyway |
| Data duplication | None — rows already in the DOM; script adds ~2 short `data-*` attrs/row | Duplicates 203 records as JSON inside the page (~doubles the payload) purely so JS can rebuild what HTML already says |
| Markup ownership | One renderer (`renderRow`); filter logic reads the DOM | A second, JS-side copy of `renderRow` markup (escaping, badge classes, source-link `aria-label`s) that must be kept byte-consistent by hand — drift the `--check` gate cannot see |
| Focus/AT stability | Nodes never move; focus never stolen; hidden links leave tab order | Rebuild destroys/recreates focusable elements on every keystroke — focus loss and re-announcement hazards |
| `file://` / offline | Works (all data already parsed) | Works only if JSON is baked (not fetched) — and `fetch('components.json')` would break `file://`, the exact trap the root page already avoids |
| Cost at 203 rows | One pass over 203 cached haystacks per keystroke — trivially under a millisecond of string work | Full DOM teardown/rebuild per keystroke for zero benefit |

This is also simply the root page's proven architecture (`cards.forEach(… card.hidden = !ok)`
at render.mjs:292–305) transplanted to rows. Consistency is a feature: one filtering
idiom across both generated pages.

**Generator changes (all in `components.mjs`, pure strings):**

1. `renderRow`: add `data-theme="${esc(record.folder)}"` and
   `data-status="${esc(record.status)}"` to the `<li class="row">`. (Existing tests
   count rows via the exact string `<li class="row">` — update the helper to the
   `<li class="row"` prefix.)
2. `renderComponentsHtml`: emit a toolbar **before** the listing:
   - `<input type="search" id="cq" autocomplete="off">` with a real
     `<label for="cq">` (visually-hidden class copied from root CSS, or visible —
     planner's UI call; the label element itself is not optional).
   - Theme `<select id="ctheme">`: `All themes` + one option per folder from
     `index.coverage.themes` keys (insertion order is manifest order, built in
     `buildComponentIndex`; value = folder, text = theme title).
   - Status `<select id="cstatus">`: `All statuses` + the four fixed statuses
     (`matched`, `readme-only`, `html-only`, `ambiguous`).
   - `<button type="button" id="cclear">` reset (clears query + both selects,
     re-applies, returns focus to the search input).
   - `<p id="ccount" aria-live="polite">203 components</p>` (server-rendered initial
     text; JS rewrites it to "N of 203 components" per apply).
   - An empty-state `<p id="cempty" hidden>No components match…</p>`, toggled only
     when a filter is active and zero rows show.
   - Hide the whole toolbar when JS is off with
     `<noscript><style>.toolbar{display:none}</style></noscript>` — one line,
     no-JS list remains the complete, usable page.
3. `COMPONENTS_CSS`: add `.visually-hidden` (copy root), toolbar/input/select
   rules with `:focus-visible` outlines matching the existing `a:focus-visible`,
   and the load-bearing `.row[hidden],.theme[hidden]{display:none}`.
4. One inline classic `<script>` at end of `<body>` (no `type="module"`, no
   `src`): an IIFE in the root script's idiom. It:
   - caches rows once: `{ el, theme: el.dataset.theme, status: el.dataset.status,
     haystack }` where haystack = `(row.textContent + " " + sectionHeadingText)`
     lowercased (row text already contains name, key `folder#CMP-NN`, raw ids,
     description, status badge, source labels; the section `<h2>` adds the theme
     title — cheaper than emitting a duplicated `data-search` attribute);
   - `apply()`: query → trimmed, lowercased, split on `/\s+/` into terms; a row
     matches iff theme select is empty or equal, status select is empty or equal,
     **and every term** is a substring of the haystack (AND-of-terms: "top nav
     matched gundam" just works). Toggles `row.el.hidden`, counts shown, then
     hides each `<section class="theme">` with zero visible rows (this also
     correctly hides the CMP-less themes' "No components are indexed" sections
     while filtering), updates `#ccount`, toggles `#cempty`;
   - binds `input` on the search box, `change` on both selects, `click` on clear.
   - **No debounce.** 203 rows × short haystacks is cheaper than a keystroke
     interval (~5–10 chars/s); immediate filtering matches the root page, keeps
     the polite count honest per pause, and avoids timer-flush complexity in
     tests. Revisit only if the corpus grows by an order of magnitude (thousands
     of rows) or the haystack becomes expensive — neither is true.
   - **No URL syncing** (no `pushState`/`replaceState` per keystroke): history
     spam and a second state owner for a filter that is a view convenience, not
     a deep-link contract (unlike the root viewer's hash routing). Out of v1.2
     scope; revisit deliberately if shareable filtered views are ever wanted.

**A11y basics (the whole list — keep it this small):** real `<label for>` on every
control; native `<select>`/`<button>` (free keyboard support, no ARIA widgets);
`aria-live="polite"` **only** on the count; never move focus on apply (clear
button explicitly returning focus to search is the one sanctioned exception);
`hidden` (not `aria-hidden`) for removed rows so links exit the tab order;
`:focus-visible` styling on inputs/selects. No `role="search"` form wrapper
(Enter-to-submit reload problem), no toolbar `aria-controls` beyond the labels —
203-row substring filtering does not need ARIA plumbing beyond the count.

**Deliberate contract reversal to note in planning:** Phase 7 froze
`components.html` as script-free (test asserts `!/<script/i` at
components.test.mjs:526, decision D-08). v1.2 supersedes D-08 for this page only —
the no-JS full list remains, so the *spirit* of D-08 (works without scripting)
survives; the test assertion is reversed on purpose, with the new assertions
(toolbar present, `data-*` on all 203 rows, script parses via `new Function`)
replacing it. `variants.html` pages stay script-free — untouched.

### 3. `componentCount` in `catalogue.json` — additive `counts.components` within `"1.0"`, no version bump

**Decision: add `components` to the existing `counts` object, keep
`schemaVersion: "1.0"`.** Resulting envelope head:

```json
{
  "schemaVersion": "1.0",
  "baseUrl": "https://c-fu.github.io/kracked_designs/",
  "counts": { "entries": 22, "live": 21, "seeds": 1, "pages": 25, "components": 203 },
  "componentsUrl": "components.json",
  "entries": [ … ]
}
```

This *is* CATL-17's "componentCount" — named `components` because it lives in the
`counts` namespace (`counts.entries`, `counts.pages`, …; `counts.componentCount`
would stutter) and mirrors `components.json`'s own `counts.components`. One field,
one spelling, everywhere.

**Why no bump (the explicit rationale planning asked for):**

1. **The envelope has never been published.** `catalogue.mjs`'s own freeze comment
   draws the line exactly here: "a two-way door until the first push publishes
   `catalogue.json`, after which changes need a schemaVersion bump." Per STATE.md,
   nothing has been pushed yet and Pages settings are still pending — so this
   addition lands *before* the first published `1.0`, as part of defining what
   `1.0` contains. No external consumer exists to break.
2. **The change is purely additive and optional.** Existing consumers read known
   fields (`entries` is an array they already iterate; `counts.pages` etc. are
   unaffected). An extra numeric key inside an existing object is the canonical
   backward-compatible data evolution — the SemVer analogue is a *minor*
   (backward-compatible addition), never a breaking major. Nothing is removed,
   renamed, retyped, or semantically changed.
3. **`counts` is the designated extensible size block.** Every envelope size fact
   already lives there; a new size fact belongs there by the envelope's own design.
4. **Bumping has a real cost here, not just churn:** `PUBLIC_SCHEMA_VERSION` is a
   single shared constant imported by `components.mjs` for `components.json` too.
   Bumping it to `"1.1"`/`"2.0"` for a catalogue-only addition would either lie
   about `components.json` (whose shape is unchanged) or force splitting the
   constant per file — machinery bought to signal a break that did not happen.
5. **Codify the forward policy** (update the `catalogue.mjs` header comment):
   additive *optional* fields → no bump; removing/renaming/retyping a field,
   or changing a field's semantics → bump (minor `"1.1"` for additive-but-
   required semantics after publication, major `"2.0"` for breaking changes).
   Strict exact-key consumers are protected by the tests below, not by version
   inflation.

**Conditional escape hatch (only if publication state changes first):** if
`catalogue.json` *has* been pushed/published before v1.2 ships, honour the freeze
gate literally instead: split `PUBLIC_SCHEMA_VERSION` into per-file constants and
bump only catalogue's to `"1.1"` (additive minor), leaving `components.json` at
`"1.0"`. The field placement (`counts.components`) is identical either way — only
the version string differs. Planner confirms publish state at plan time; expected
state per STATE.md is *unpublished*, so the no-bump path is the plan.

**Plumbing (the one real integration cost):** `buildCatalogue(manifest)` is
currently manifest-only, but the component count derives from the component
*index* (README/HTML corpus parse), which the CLI already builds and
`artifacts.mjs` already threads into components artifacts via closures. So:

- `buildCatalogue(manifest, componentCount)` / `renderCatalogueJson(manifest, componentCount)`:
  new required second parameter, a non-negative integer; **fail fast** (throw) if
  missing/invalid — `JSON.stringify` would silently drop an `undefined` key, which
  is exactly the silent-drift failure `--check` exists to prevent. Insert
  `components: componentCount` as the last `counts` key (insertion order is the
  file format, D-14).
- `artifacts.mjs`: change the `catalogue.json` entry from the bare
  `renderCatalogueJson` reference to a closure `(m) => renderCatalogueJson(m, componentsIndex.counts.components)`,
  mirroring the existing `componentsRender` guard (throw if the index is absent).
- **Single source of truth:** the value is `index.counts.components` from
  `buildComponentIndex` — the same number `components.json` publishes and
  `components.html` renders (203 today, statuses summing to the total). Never
  recount with a second parse; never derive it from the manifest (it cannot —
  the manifest knows nothing of components).
- Tests to update: `catalogue.test.mjs` exact-key-order and `deepEqual(counts)`
  assertions (lines 62–74, 90, 196), synthetic-manifest calls gain the count
  argument, plus a cross-check that the real-corpus count equals the
  `components.json` count used in `components.test.mjs` (203). `artifacts.test.mjs`
  closures that call `expectedArtifacts` already pass a synthetic index — its
  `counts.components` flows through, no shape change needed there beyond fixtures.

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|---|---|---|
| Server-rendered DOM filtering (`hidden` toggles) | Baked-JSON re-render in JS | Only if the page ever becomes JS-mandatory — directly contradicts the v1.2 requirement and the repo's offline/no-JS story. Rejected above with comparison. |
| Server-rendered DOM filtering | `fetch('components.json')` + render | Only behind a guaranteed HTTP origin; breaks `file://` (opaque origin), the trap both existing pages already avoid by baking data. Never for this repo. |
| Immediate apply on `input`/`change` | Debounced apply (~150 ms `setTimeout`) | If rows grew to thousands or matching involved network/fuzzy scoring. At 203 local rows debounce only adds lag and test complexity. No debounce *library* (`lodash.debounce`) under any variant — zero-dep constraint, and the hand-rolled version is 3 lines if ever needed. |
| Plain substring AND-of-terms (`includes`) | Fuzzy search library (Fuse.js, Lunr) | Only if typo-tolerance/ranking becomes a requirement. 203 records searched by exact ids (`CMP-01`, keys, folder names) reward exactness; fuzzy matching would surface wrong-component false positives in a reference index whose design principle is exact-only joins. Also adds a dep for ~10 lines of `includes`. |
| `counts.components` within `"1.0"` | Top-level `componentCount` field | If a future external consumer contract demands the literal key at top level. Structurally worse today: splits size facts across two blocks and breaks symmetry with `components.json`. |
| `counts.components` within `"1.0"` (pre-publication) | Bump `schemaVersion` to `"1.1"`/`"2.0"` | The documented escape hatch **iff** `catalogue.json` gets published before v1.2 ships (requires splitting the shared `PUBLIC_SCHEMA_VERSION` constant so `components.json` stays `"1.0"`). Bumping today, pre-publication, signals a break that didn't happen and mislabels `components.json`. |
| In-page `#grid` hero anchor (or omit hero Themes link) | New generated themes-index page | Only if planning decides a themes landing page is wanted on its own merits — a new artifact (26th) to justify a nav link is scope creation, not discovery. Cards already link every `variants.html`. |

## What NOT to Use

| Avoid | Why | Use Instead |
|---|---|---|
| **Any npm dependency** (fuse.js, lunr, lodash, jsdom for tests) | Hard zero-dep constraint; every need is met by platform APIs at 203 rows. A DOM test simulator to test 40 lines of `hidden` toggling is the tail wagging the dog. | Platform APIs tabled above; `node --test` string assertions + `new Function` parse check. |
| `fetch('components.json')` from the filter script | Breaks `file://` double-click usage; data is already in the DOM | Filter the server-rendered rows directly. |
| Baked-JSON re-render of the components list | Duplicates data + markup, destroys focus per keystroke, invisible-to-`--check` second renderer | DOM filtering (decision above). |
| `new RegExp(searchInput)` for matching | User input like `[` throws; patterns cause surprising/ReDoS-prone semantics | Lowercased `includes` per whitespace-separated term. |
| `innerHTML` rebuilds from record data | XSS/escaping surface the server renderer already handles with `esc()`; needless second escaping regime | Toggle `hidden` on existing, already-escaped nodes. |
| `display:none` utility class / inline `style.display` | Fights the `[hidden]` semantics and the `.row[hidden]` CSS rule; easy to desync | The `hidden` property + one CSS rule, root-page precedent. |
| `aria-live` on the list/toolbar container | Screen readers announce volatile row churn instead of the count | `aria-live="polite"` on the count `<p>` only (MDN: polite defers to pauses). |
| Debounced `pushState` per keystroke for shareable filters | History entry per character; Back button becomes unusable; scope creep beyond v1.2 | No URL state in v1.2. If ever wanted: single `replaceState`, designed deliberately. |
| Recounting components separately for `catalogue.json` | A second parse/count will eventually disagree with `components.json` | Thread `index.counts.components` through `artifacts.mjs` (single source). |
| Bumping the shared `PUBLIC_SCHEMA_VERSION` for a catalogue-only addition | Mislabels `components.json`, which imports the same constant | Additive-in-`"1.0"` (unpublished) or split-constant `"1.1"` (only if published first). |
| A themes-index artifact to satisfy the hero link | New generated surface (artifact-map churn) for one anchor | `#grid` anchor or omission — planner's call (Open Decisions). |

## Stack Patterns by Variant

**If JavaScript is disabled (or the inline script fails):**
- The full server-rendered list shows, grouped by theme, exactly as v1.1 shipped;
  `<noscript><style>` hides the toolbar so no dead controls appear. Hero/card
  links are plain anchors and work regardless.

**If a filter is active:**
- Rows toggle by `hidden`; sections with zero visible rows hide entirely
  (including CMP-less themes whose body is an "indexed: none" paragraph);
  count announces politely; the empty-state message appears only at zero shown
  *with* an active filter. Clearing restores the byte-identical v1.1 presentation.

**If the query is empty but theme/status selects are set:**
- Empty query = no term constraint (skip the term test, don't substring-match
  `""`); selects filter exact-match. All three controls compose with AND.

**If a theme has zero component records:**
- Its section has no `<li class="row">` to toggle; `apply()` hides it whenever
  any filter is active (visible-count 0) and shows it again on clear. No
  special-casing in the generator beyond today's section rendering.

## Version Compatibility

| Component | Compatible With | Notes |
|---|---|---|
| Filter browser APIs (`input` event, `hidden`, `dataset`, `aria-live`) | All evergreen browsers — MDN Baseline "Widely available" | No new browser floor beyond what root `index.html` already assumes. Classic inline script (no modules) keeps `file://` behaviour identical to the root page. |
| `catalogue.json` `"1.0"` + `counts.components` | Existing `1.0` consumers (none published yet) | Additive optional key; verified rationale above. Pre-publication addition defines `1.0`, it does not break it. |
| `buildCatalogue(manifest, componentCount)` | `artifacts.mjs` closures, `catalogue.test.mjs` | Signature change is internal (one production caller via the artifact map); fail-fast on invalid count prevents silent key-dropping. |
| Generated artifacts | GitHub Pages branch deploy (unchanged), any static server, `file://` | Contents change in 3 of 25 artifacts; paths/count unchanged. LF endings via existing `.gitattributes`. |

## Integration map (existing files touched)

| File | Change | Feature |
|---|---|---|
| `scripts/lib/render.mjs` | Hero nav gains Components (+ Themes per planning decision); `renderCard` variants anchor unconditional for live cards | Nav entry points |
| `scripts/lib/components.mjs` | `renderRow` gains `data-theme`/`data-status`; toolbar + noscript-hide + CSS additions in `renderComponentsHtml`/`COMPONENTS_CSS`; one inline filter script const | Live filter (supersedes D-08 no-script freeze for this page) |
| `scripts/lib/catalogue.mjs` | `buildCatalogue`/`renderCatalogueJson` take required `componentCount`; `counts.components` last key; header comment codifies additive-vs-bump policy | CATL-17 count |
| `scripts/lib/artifacts.mjs` | `catalogue.json` entry becomes a closure over `componentsIndex.counts.components` (existing guard pattern) | Count plumbing |
| Tests | `catalogue.test.mjs`: key-order/counts assertions + count arg + cross-check vs `components.json` count. `components.test.mjs`: reverse no-`<script>` assertion, row-count helper prefix, toolbar/`data-*`/parse assertions. `render.test.mjs`: hero anchors + 21 variants card links, seed excluded | Gates |
| Generated (committed) | `index.html`, `components.html`, `catalogue.json` refreshed by `generate`; other 22 artifacts byte-identical | All |

## Open Decisions for Planning

1. **Hero Themes/Variants destination** — recommended: `href="#grid"` in-page anchor
   (zero new artifacts; card links carry the substance) or omit the hero link.
   Needs a human call; either is stack-trivial in `render.mjs`.
2. **`componentCount` naming** — recommended: `counts.components` (this research's
   decision, rationale above). If requirements traceability wants the literal
   string `componentCount`, that is a naming preference, not a stack difference —
   settle it in planning so tests assert one spelling.
3. **Publish-state check for the version bump** — confirm at plan time whether
   `catalogue.json` has been pushed/published yet (expected: no, per STATE.md).
   No → additive-in-`"1.0"`. Yes → split-constant `"1.1"` escape hatch above.

## Sources

- MDN — `HTMLElement.hidden` (property reflects the `hidden` attribute; `"until-found"` variant exists but plain boolean is the filter primitive): https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/hidden — HIGH, fetched 2026-12-07
- MDN — `Element: input event` (fires as the user edits text controls, unlike `change`; historical inconsistency for checkbox/radio/select — wire selects with `change`): https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event — HIGH, fetched 2026-12-07
- MDN — ARIA `aria-live` (`polite` announces at graceful pauses without interrupting; set on the announcing element, not the volatile content): https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live — HIGH, fetched 2026-12-07
- MDN — `Window.setTimeout()` (timer semantics; consulted for the debounce comparison — verdict: unnecessary at 203 local rows): https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout — HIGH, fetched 2026-12-07
- Semantic Versioning 2.0.0 (minor = backward-compatible functionality added; major = incompatible changes — the analogue for additive-optional-field-without-bump, adapted to this repo's two-part string version and pre-publication state): https://semver.org/ — HIGH, fetched 2026-12-07
- Repo inspection (HIGH, 2026-12-07): `scripts/lib/render.mjs` — hero nav (216–220), conditional variants anchor (46–49), live-entry filter (109), `.card[hidden]` CSS precedent, `CLIENT_JS` immediate `input` filtering with `card.hidden` toggles (289–307), hash-router `parseHash` null-hash behaviour; `scripts/lib/components.mjs` — `renderRow` markup (526–556), `renderComponentsHtml` sections keyed by `coverage.themes` (577–596), `counts.components` total (149–414 builder); `scripts/lib/catalogue.mjs` — shared `PUBLIC_SCHEMA_VERSION = '1.0'` (19), freeze comment "two-way door until the first push" (8–11), `counts` literal (64–69); `scripts/lib/artifacts.mjs` — `componentsRender` closure/guard pattern (34–39), bare `renderCatalogueJson` reference to be closed over (48); `catalogue.test.mjs` exact-key/count assertions (60–96); `components.test.mjs` no-script assertion (526) and 203-record corpus counts (395–402); `.planning/PROJECT.md` v1.2 target features (11–20) and CATL-17; `.planning/STATE.md` unpublished/first-push-pending status (83–87)
- Executed verification (HIGH, 2026-12-07): `node --version` → v26.13.1

---
*Stack research for: kracked_designs v1.2 Discovery (delta on v1.0/v1.1)*
*Researched: 2026-12-07*
