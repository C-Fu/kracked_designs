# Architecture Research

**Domain:** Static generated-catalogue pipeline — integrating v1.2 Discovery (hero-nav links, per-card variants links, a `components.html` filter, and `componentCount` in `catalogue.json`) into the shipped v1.1 architecture (kracked_designs v1.2)
**Researched:** 2026-12-07
**Confidence:** HIGH for existing-pipeline facts and integration seams (read directly from `scripts/`); MEDIUM for filter-control UX details (controls/copy are UI-spec territory — the data-placement decision below is HIGH)

> Scope: **integration of the four v1.2 changes only.** The v1.0/v1.1 architecture (pure render modules, thin CLI, stock Node, baked-JSON client in root `index.html`, `#/<folder>/<page>` hash routing, committed generated artifacts served as-is by GitHub Pages branch deploy) is taken as given and not re-researched. This document answers: where each new feature attaches, what is new vs modified, where filter data/state lives in `components.html`, how root changes flow through deterministic tests and the byte-checked artifact map, and the build order across the four changes.

## TL;DR — the decisive choices

| Question | Answer |
|----------|--------|
| New files/modules/artifacts? | **None.** No new lib, CLI command, artifact path, or manifest field. Every v1.2 feature is a modification inside four existing pure modules (`render.mjs`, `components.mjs`, `catalogue.mjs`, `artifacts.mjs`) plus their tests. The artifact count stays **25** (4 root + 21 variants). |
| Where does filter data live in `components.html`? | **Server-rendered DOM attributes on the existing rows** (`data-search`, `data-status`, `data-folder` on `<li class="row">`), **not** a baked-JSON script block and **not** `fetch('components.json')`. The rows already carry every filter field as visible text (`key`/`folder`/`sourceId`/`name`/`status`, components.mjs:162-173); a duplicated JSON projection would be a second source of truth inside one file. The small inline script only toggles `hidden` on server-rendered rows/sections. |
| Root hero-nav + card changes? | **Static template strings only** in `render.mjs`: anchors in the existing `<nav>` (already styled, .hero nav CSS at render.mjs:150-151) and one unconditional anchor in `renderCard`'s `.card-meta` (render.mjs:46-62). No `baked()` change, no `CLIENT_JS` change, no hash-router change — the client never reads `.variants` or hero anchors. |
| How does `componentCount` reach `catalogue.json`? | **Threaded through the artifact map as a primitive**, mirroring the existing components closure: `artifacts.mjs` extracts `componentsIndex.counts.components` (the single source, components.mjs:408) and passes it to `renderCatalogueJson(manifest, componentCount)` → `buildCatalogue(manifest, componentCount)`. `catalog.mjs` already builds the index before `expectedArtifacts(...)` (catalog.mjs:193-195), so **the CLI needs zero changes**. |
| Drift gate? | Unchanged mechanism, narrower blast radius: each step changes the bytes of exactly **one** artifact (`catalogue.json` / `index.html` / `components.html`), so `generate --check` names exactly that artifact stale until regeneration. `components.json` and all 21 `variants.html` must stay byte-identical across the whole milestone — that is the regression proof. |
| Build order? | **1. Envelope (`componentCount`) → 2. Root nav + card variants (same file/step) → 3. Components filter → 4. Full gate.** Steps 1 and 3 are dependency-independent (disjoint files/artifacts); envelope-first is a risk order, not a dependency — it settles the one contract decision (additive field vs `schemaVersion` bump) and proves the index-threading seam before the largest change lands. Detail in [Build Order](#build-order-roadmap-recommendation). |
| Open gates for planning | (a) Additive `componentCount` under frozen `1.0` vs a `schemaVersion` bump (note: `PUBLIC_SCHEMA_VERSION` is **shared** with `components.json` — bumping it moves both envelopes); (b) the hero "Themes/Variants" href target — there is **no** variants landing page (§ Pattern 2 recommends `#grid` within scope, or dropping the hero anchor); (c) single-page card copy (`Variants` recommended; `N pages` is preserved for multi-page). |

## Standard Architecture

### System Overview

v1.2 adds **no new layer and no new edge**. The generate flow is byte-for-byte the v1.1 flow; only the *contents* of three renderers change, plus one value threaded through the existing composition seam in `artifacts.mjs`. The one qualitative change: `catalogue.json` stops being a manifest-only projection for its new `counts.componentCount` field (see Pattern 4).

```
┌────────────────────────────────────────────────────────────────────────┐
│ SOURCES (unchanged)                                                    │
│  mockups.json          <folder>/README.md        <folder>/*.html       │
│  (read-only corpus ── loadComponentCorpus ──┐   frozen mockups,        │
│   read for counts/hooks only)              │   read for hooks only)   │
└───────┬──────────────────────┬─────────────┴──────────────────────────┘
        │ loadManifest         │
        ▼                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PURE LIBS  scripts/lib/   (no writes; catalog.mjs owns IO)             │
│  render.mjs       renderCatalogue(manifest)      ★ nav + card links    │
│                   baked() / CLIENT_JS            (unchanged)           │
│  catalogue.mjs    buildCatalogue(manifest, count) ★ componentCount     │
│  components.mjs   buildComponentIndex (unchanged)                      │
│                   renderComponentsHtml(index)   ★ attrs+controls+JS    │
│  artifacts.mjs    expectedArtifacts(manifest, index)                   │
│                   catalogue.json closure now extracts counts.components│
│  variants.mjs / manifest.mjs / validate.mjs / authoring.mjs (unchanged)│
└───────┬────────────────────────────────────────────────────────────────┘
        │ strings via artifact map (render(manifest) per artifact)
        ▼
┌────────────────────────────────────────────────────────────────────────┐
│ CLI  scripts/catalog.mjs generate [--check]   (UNCHANGED — it already  │
│      builds componentsIndex before expectedArtifacts, lines 193-195)   │
└───────┬────────────────────────────────────────────────────────────────┘
        ▼  ALL committed — Pages branch deploy runs no build
┌────────────────────────────────────────────────────────────────────────┐
│ GENERATED OUTPUTS (25 artifacts — count unchanged)                     │
│  index.html ★        catalogue.json ★      components.json (same)      │
│  components.html ★   <folder>/variants.html ×21 (same)                 │
└────────────────────────────────────────────────────────────────────────┘
        │  generate --check: Buffer byte-compare per artifact (artifacts.mjs:107)
        │  + orphan scan of known locations only (ROOT_GENERATED_NAMES, unchanged)
        ▼
Browser (Pages, file://): root viewer hash routing unchanged;
components.html filter = progressive enhancement over the full static list
```

### Component Responsibilities — new vs modified

| Component | Responsibility | v1.2 change |
|-----------|---------------|-------------|
| `scripts/lib/render.mjs` | `renderCatalogue`, `renderCard`/`renderNoscript`/`baked`, `CLIENT_JS` | **Modify (template strings only):** hero `<nav>` gains Components (+ Themes/Variants, target gated — Pattern 2); `renderCard`'s conditional variants anchor becomes unconditional with single-page copy. `baked()`, `CLIENT_JS`, escaping (`esc`), determinism: **unchanged**. |
| `scripts/lib/components.mjs` | Parsers/join (`buildComponentIndex`, **unchanged**), `renderComponentsJson` (**unchanged**), `renderComponentsHtml`/`renderRow`, `COMPONENTS_CSS` | **Modify renderer only:** `renderRow(record, themeTitle)` adds data attributes; header gains filter controls; `COMPONENTS_CSS` gains control/hidden rules; one exported client-script constant (recommended `COMPONENTS_FILTER_JS`) inserted before `</body>`. `buildComponentIndex`/`makeRecord` untouched ⇒ `components.json` bytes unchanged. |
| `scripts/lib/catalogue.mjs` | Public envelope: `PUBLIC_SCHEMA_VERSION`, `BASE_URL`, `buildCatalogue`, `renderCatalogueJson` | **Modify signature:** `buildCatalogue(manifest, componentCount)` / `renderCatalogueJson(manifest, componentCount)`; append `componentCount` last in `counts` (key order is the file format, catalogue.mjs:6). Throw on a non-integer count (field must never reach `JSON.stringify` as `undefined`, where it would be silently dropped). |
| `scripts/lib/artifacts.mjs` | `expectedArtifacts` map; `checkArtifacts` (byte-compare + orphan scan); `writeArtifacts` | **Modify one entry:** `catalogue.json` render becomes a closure extracting `componentsIndex.counts.components` (guard-then-throw precedent: `componentsRender`, artifacts.mjs:34-39). Paths, orphan scan, `ROOT_GENERATED_NAMES`: **unchanged**. |
| `scripts/catalog.mjs` | CLI composition root | **Unchanged.** `generate` already does `loadManifest → loadComponentCorpus → buildComponentIndex → expectedArtifacts(manifest, componentsIndex)` (lines 192-195) — the exact seam the envelope needs. |
| `scripts/lib/manifest.mjs`, `variants.mjs`, `validate.mjs`, `authoring.mjs`, `moves.mjs` | Manifest schema, per-theme pages, source checks, authoring | **Unchanged.** `variants.mjs` already renders the target pages the new card links point at; no validator rule is added or altered. |
| Tests | `render.test.mjs`, `variants.test.mjs`, `catalogue.test.mjs`, `components.test.mjs` | **Modify:** see per-change test table under Pattern 5. Several current assertions *intentionally invert* (single-page no-badge; no-`<script>` in components.html) — they must be rewritten, not deleted. |
| Generated artifacts | Committed outputs | `index.html`, `catalogue.json`, `components.html` regenerate with new bytes. `components.json` + 21 × `variants.html` byte-identical. **Artifact count stays 25.** |

## Recommended Project Structure

**Unchanged.** No new folder, file, or artifact enters the tree — this is a deliberate constraint of the milestone (four features, zero new surface). The only "structure" deltas are intra-file:

```
scripts/lib/
├── render.mjs         # ★ hero anchors (template ~L216) + unconditional card variants link (~L46)
├── catalogue.mjs      # ★ buildCatalogue/renderCatalogueJson gain componentCount param; counts appends key
├── artifacts.mjs      # ★ catalogue.json entry becomes a closure over componentsIndex (like components.*)
├── components.mjs     # ★ renderRow attrs + header controls + COMPONENTS_CSS rules + FILTER_JS const
├── variants.mjs       # unchanged — renders the pages the new links target
└── *.test.mjs         # ★ inverted/added assertions per Pattern 5
index.html             # ★ regenerated (nav + card-meta lines only; baked JSON + CLIENT_JS identical)
catalogue.json         # ★ regenerated (+ counts.componentCount line)
components.html        # ★ regenerated (data attrs + controls + one script; all rows/links identical)
components.json        # unchanged bytes — regression proof for steps 1 and 3
<folder>/variants.html # unchanged bytes ×21 — targets already exist since v1.1
```

### Structure Rationale

- **Why no new `variants` landing page for the hero link:** it would be a 26th artifact, forcing `ROOT_GENERATED_NAMES`, orphan-scan, and registry-test changes — a fifth feature smuggled into v1.2. The targets of discovery already exist (`components.html`, 21 × `<folder>/variants.html`); v1.2 only *links* them. See the gated target decision in Pattern 2.
- **Why the count is threaded in `artifacts.mjs` (composition root), not computed in `catalogue.mjs`:** `catalogue.mjs` must stay a leaf pure projection (it is imported *by* `components.mjs` for `BASE_URL`/`PUBLIC_SCHEMA_VERSION`, components.mjs:19 — importing back would cycle). `artifacts.mjs` already knows both the manifest and the index; extracting the primitive there keeps `catalogue.mjs` knowing only "a non-negative integer".

## Architectural Patterns

### Pattern 1: Filter data lives in the DOM the server already rendered (components.html)

**What:** `renderRow` emits three additional attributes on the existing `<li class="row">`, derived deterministically at render time from the record it already prints:

```html
<li class="row" data-folder="gundam_ui" data-status="matched"
    data-search="household header cmp-01 cmp-01 gundam_ui gundam household inventory matched">
```

- `data-search` — lowercased composite haystack: `${identity} ${key} ${sourceId} ${folder} ${themeTitle} ${status}`, where `identity` reuses renderRow's existing fallback (`record.name ?? record.sourceId`, components.mjs:527) — one fallback definition, not two. `sourceId` belongs in the haystack explicitly: html-only rows have `name: null` and identity *is* the hook slug, while README rows are findable by `CMP-01` via both `key` (`folder#CMP-01`) and `sourceId`.
- `data-status` — exact status token, for the status `<select>`. Exactness matters: a substring match on a composite would false-positive (`matched` inside a theme title, etc.).
- `data-folder` — exact folder, so a future theme `<select>` or the section-hiding pass needs no parsing of `key`.

`renderRow` currently takes only `record` (components.mjs:526); the section loop already computes `title` per folder (line 578), so the change is `renderRow(record, title)` — internal, one call site (line 588). All three values pass through the existing `esc()` like every other interpolation (the heap-payload escaping test at components.test.mjs:782 must extend to the attribute: quoted payloads become `&quot;`, never breaking out).

**Why not the root page's baked-JSON pattern?** Root `index.html` uses both server cards *and* baked JSON (`baked()`, render.mjs:90-105; `CLIENT_JS` reads `byFolder` from it, render.mjs:276-278) because its cards are *summaries* — the viewer needs the full prompt/page data. `components.html` rows are already the *complete* record in visible text; there is nothing the client needs that is not already in the DOM. A baked block would (a) duplicate ~203 records (fields needed: key/folder/sourceId/name/status/title — a second projection to keep in lockstep with `renderRow`), (b) reintroduce the `</script>`-closing hazard requiring the `\u003c` escape dance, and (c) add bytes: `components.html` is 153,597 bytes today; the three attributes add roughly 20-25 KB of straightforward markup, while a JSON duplicate of the filter fields adds a parallel dataset *and* a drift surface inside a single file. DOM attributes are strictly the smaller, single-source choice here.

**Why not `fetch('components.json')`?** It breaks `file://` (opaque-origin CORS) — the exact reason root uses baked JSON without fetch — and it would make the page blank until loaded, violating "the full list remains usable with JavaScript disabled" (PROJECT.md, v1.2 targets). The script must only *hide* server-rendered rows.

**Trade-offs:** attribute bytes grow the file modestly; filtering re-reads attributes per keystroke (203 rows — trivial, root does the same with `byFolder`); if a future feature needs record fields *not* rendered as text (e.g. full `sources[]` matching), the composite is rendered at generate time, so extending it is a one-line server change, still with no client data restructure.

### Pattern 2: Root links are static anchors in already-styled places — with two placement invariants

**Hero nav** (render.mjs:216-220): append anchors to the existing `<nav>`. `.hero nav a` styling already exists (render.mjs:151), so no CSS change. `Components → components.html` is unconditional-safe: the target artifact has existed since v1.1 and is in the artifact map (artifacts.mjs:50).

**⚠ Gated decision — the "Themes/Variants" hero target does not exist as a page.** There is no root variants index; variants live per-theme. Options within v1.2 scope:

| Option | Mechanics | Verdict |
|--------|-----------|---------|
| `href="#grid"` (scroll to the theme grid, where every card now links its variants) | `main` already has `id="grid"` (render.mjs:235). Router-safe: root `parseHash()` returns `null` for unknown folders (`grid` ∉ `byFolder`, render.mjs:388-396), `route()` closes an open viewer (unreachable from hero — the viewer covers it) and otherwise no-ops; the browser's native anchor scroll still happens. Works from `file://` and middle-click. | **Recommended if planning keeps a hero Variants anchor.** Label it for what it does (e.g. "Themes & variants" → grid). Add a test that the href is `#grid`, never `#/<folder>/…` (which would open the viewer on an arbitrary theme). |
| Drop the hero Variants anchor; per-card links are the affordance | One fewer dead-ish link; PROJECT.md bullet partially unmet. | Acceptable scope veto by planning — but must be explicit, not silent. |
| New root variants-index artifact | 26th artifact; `artifacts.mjs` registry/orphan/test churn. | **Reject for v1.2** — out of the stated four changes. |

Do **not** point the hero link at some theme's `variants.html` (arbitrary, misleading) or at `#/<folder>` (hijacked by the viewer router).

**Card variants link** (render.mjs:46-62): change the ternary so every card renders the anchor, preserving today's multi-page copy and location:

```js
const variants = pages.length > 1
  ? `<a class="variants" href="${esc(entry.folder)}/variants.html">${pages.length} pages</a>`
  : `<a class="variants" href="${esc(entry.folder)}/variants.html">Variants</a>`;
```

Two invariants make this safe by construction, and both are already test-locked:

1. **Always has a target:** `renderCatalogue` only cards entries with `status !== 'seed' && pages.length > 0` (render.mjs:109), and `expectedArtifacts` generates `<folder>/variants.html` for *exactly* that predicate (artifacts.mjs:44,51-54). Seed exclusion needs no new code — seeds never reach `renderCard`. (Note `catalogue.mjs:57` uses a status-only test for `themePage: null` — a different surface, unchanged.)
2. **Stays outside `.card-main`:** the anchor lives in `.card-meta` after the density badge (render.mjs:58-62). `CLIENT_JS` intercepts `.card-main` clicks (`preventDefault` → open viewer, render.mjs:484-492) — a variants link inside it would open the preview instead of navigating, and nested `<a>` is invalid HTML. variants.test.mjs:324-344 already locks this placement; it must keep passing verbatim.

**Trade-off:** the single-page copy `Variants` repeated on 18 cards is contextually ambiguous to screen readers out of context. Adding `aria-label="Open the ${title} variants"` follows the `components.mjs`/`variants.mjs` house pattern but breaks the locked substring `<a class="variants" href="demo_ui/variants.html">3 pages</a>` (variants.test.mjs:342) — a test rewrite either way for single-page; planning/UI may accept the aria-label addition and update that one assertion. Architecture requires only: same class, same href form, same `.card-meta` position.

### Pattern 3: Progressive-enhancement filter script (components.html) — one constrained script, section-aware hiding

**What:** When `counts.components > 0` (the same branch that renders the listing instead of the empty state, components.mjs:571-576), `renderComponentsHtml` additionally emits:

1. **Controls in the header** (server-rendered, after `.meta`, components.mjs:567): a search `<input type="search" id="component-q">` with a `<label>`, a status `<select id="component-status">` (static options: All + the four builder statuses `matched|readme-only|html-only|ambiguous`, mirroring root's static density buttons, render.mjs:226-230), and a count element `<p id="component-count">`. Initial count text is server-rendered from `counts.components` so no-JS shows the true total.
2. **One inline script** at end of `<body>`: a `String.raw` constant (recommended export `COMPONENTS_FILTER_JS`, paralleling the exported/tested `COMPONENTS_CSS` and root's `CLIENT_JS`, render.mjs:274) — an IIFE in the same `var`/`function`/concat style as `CLIENT_JS` (no backticks — the constant is interpolated into the template literal at components.mjs:598-616, so a backtick/`</script>` in client code would corrupt the generator). Behaviour mirrors root `apply()` (render.mjs:289-305): on `input`/`change`, `needle = q.trim().toLowerCase()`, row `hidden = !(matchesSearch && matchesStatus)`, then **per-section**: a `<section class="theme">` with zero visible rows gets `hidden` too (an empty heading + coverage line + empty `<ul>` is a broken-looking page), and the count reads `shown + " of " + total + " components"`.
3. **CSS additions inside the existing locks** (components.test.mjs:545-580 asserts font sizes ∈ {32,16,14,12}px, weights ∈ {400,600}, `--accent` confined to `badge-matched`, `--accent-2` confined to `a`/`:focus-visible`/`badge-ambiguous`): control styles reuse `--panel/--line/--radius` tokens at 14px/400; input/select focus uses the existing `:focus-visible` allowance. Weakening those locks is a UI-spec decision, not an implementation convenience. **One rule is functionally mandatory:** `.row[hidden]{display:none}` — `.row` sets `display:flex` (components.mjs:490), and an author `display:flex` overrides the UA `[hidden]` rule, so without this rule filtering would visibly do nothing. Root already has the precedent (`.card[hidden]`, render.mjs:166); add `.theme[hidden]` defensively too. (This is the single easiest way to ship a filter that "works" in code review and not in the browser.)
4. **No-≤JS behaviour:** with scripting off, controls are inert but the complete list stands — satisfying the milestone constraint. Optionally hide the controls under `<noscript><style>…display:none…</style></noscript>` so no dead UI shows; harmless either way, planner's call. **No history/URL state:** filter state is transient (refresh resets), unlike root's seeded `history.replaceState` router (render.mjs:517). Adding `?q=` sync would need `popstate` seeding and deep-link tests — out of scope; section anchors (`#yumeroom_ui`) must keep working untouched.

**Invariant change, stated plainly:** components.test.mjs:526 asserts `!/<script/i` today. v1.2 *deliberately retires* the script-free property of this one page (v1.1 D-08). The replacement assertion is a **constrained-script contract**: exactly one `<script>` (no `src`), no `<iframe>`, no `\son\w+\s*=`, no `javascript:`, no `fetch(` — i.e. invert the one line, keep the other three. A test should also syntax-check the constant without executing it (`new Function(COMPONENTS_FILTER_JS)` throws on parse errors) so a broken filter fails `node:test`, not just the browser — root's `CLIENT_JS` has no such guard today; don't replicate that gap.

**Empty-corpus branch:** when `counts.components === 0`, emit neither controls nor script (dead UI over the existing empty state, components.mjs:572-575). The synthetic empty test (components.test.mjs:583-594) gains `!<script` + no `component-q` assertions — scoped to the empty branch only.

### Pattern 4: `componentCount` threading — the envelope gains one corpus-derived field

**What:**

```js
// catalogue.mjs
export function buildCatalogue(manifest, componentCount) {
  if (!Number.isInteger(componentCount) || componentCount < 0)
    throw new TypeError('buildCatalogue requires a non-negative integer componentCount');
  // counts: { entries, live, seeds, pages, componentCount }  ← appended LAST (key order = format)
}
export function renderCatalogueJson(manifest, componentCount) {
  return `${JSON.stringify(buildCatalogue(manifest, componentCount), null, 2)}\n`;
}

// artifacts.mjs — mirror componentsRender's guard (artifacts.mjs:34-39)
function catalogueRender(manifest, componentsIndex) {
  if (componentsIndex === undefined)
    throw new Error('expectedArtifacts requires a components index (buildComponentIndex result)');
  return renderCatalogueJson(manifest, componentsIndex.counts.components);
}
// in expectedArtifacts:
{ path: 'catalogue.json', render: (m) => catalogueRender(m, componentsIndex) },
```

**Why a primitive, not the index object:** `catalogue.mjs` stays a leaf (no knowledge of the index shape; `components.mjs` imports *from* it, components.mjs:19 — the reverse would cycle). `artifacts.mjs` is the composition root that already holds both objects. It also makes `catalogue.test.mjs` framework-free: synthetic tests pass a literal (`buildCatalogue(manifestWith(...), 7)`) instead of building a corpus — important because the count is **corpus-derived, not manifest-derived**: a draft/live synthetic manifest cannot imply its own count.

**Why throw, not default `0`/`null`:** `JSON.stringify` drops `undefined` values — a defaulted param would silently shrink the envelope instead of failing loudly (`componentsRender` precedent: fail at render, artifacts.mjs:35-37). The only production caller (`catalog.mjs generate`) always supplies the index, so the throw is reachable only from test seams that forget it — exactly where it should fire.

**Consequence to document in `catalogue.mjs`'s header (currently "pure manifest -> object projection", catalogue.mjs:4-6):** `counts.entries/live/seeds/pages` remain manifest-derived, but `componentCount` is corpus-derived (`index.counts.components`, components.mjs:408 — the same total `components.json` publishes at its `counts.components` and `components.html` prints in its totals line, components.mjs:561; one source, three surfaces). Practically: a README CMP edit that changes the record count now makes `generate --check` name **both** `components.*` *and* `catalogue.json` stale. That is inherent to CATL-17's purpose ("index size without fetching components.json") and should be stated in the module comment, not discovered later.

**Schema-version gate (planning resolves, architecture frames):** `catalogue.json` shipped as a frozen `1.0` whitelist envelope (catalogue.mjs:8-13) whose header says post-push changes need a bump. `PUBLIC_SCHEMA_VERSION` (catalogue.mjs:19) is imported by `renderComponentsJson` (components.mjs:511), so bumping the constant moves **both** envelopes to e.g. `1.1` — if planning wants a catalogue-only bump, the constant must split first (extra scope). Appending a key inside `counts` is additive for ordinary JSON readers (unknown keys ignored); strict whitelist consumers are the risk. Architecture recommendation: **append last, keep `1.0`**, unless planning explicitly wants the bump (then budget the constant split + both test suites' version assertions, catalogue.test.mjs:63-65).

### Pattern 5: Determinism and the byte gate — what each test does in v1.2

All four features flow through **pure string renderers** compared by buffer (`Buffer.equals`, artifacts.mjs:107). There are no timestamps, no `process.cwd()` leakage, no unordered iteration introduced: hero/card strings are literals; `data-search` is built from the row's own fields in record order (records are sorted in `buildComponentIndex`, components.mjs:392; sections follow `coverage.themes` insertion = manifest order, components.mjs:577); `componentCount` is an integer from an already-summed total. Same input ⇒ same bytes, so the existing determinism tests (render.test.mjs:27-31; catalogue.test.mjs:199-215; artifacts CLI double-generate at artifacts.test.mjs:206-222) keep meaning the same thing.

Per-change test movement (the roadmap's test budget):

| Surface | Test today | v1.2 |
|---------|-----------|------|
| Root card variants | variants.test.mjs:346-352 "single-page renders no badge"; :354-368 "exactly 3 multi-page folders" | **Invert:** single-page renders `Variants` anchor once, never `1 pages`; real manifest = **21 hrefs**, one per live folder, seed zero. Strongest form: set equality between card `*/variants.html` hrefs and `expectedArtifacts` variants paths (variants.test.mjs:60-76 already builds that registry from the real manifest — reuse it; this locks Pattern 2 invariant 1 mechanically). |
| Root badge placement | variants.test.mjs:324-344 (outside `.card-main`, copy `3 pages`) | **Keep verbatim** (plus aria-label only if planning takes that option — then update the one substring). |
| Root hero nav | render.test.mjs:52-59 card-data assertions | **Add:** `href="components.html"` present; chosen Themes/Variants form present; still exactly one `<iframe>` (render.test.mjs:61-66) and seed excluded (:44-50). |
| Envelope | catalogue.test.mjs:69 counts key order; :72-92 counts deepEqual (real + synthetic draft); :194-196 empty manifest; :199-215 determinism | **Extend, don't restructure:** keys `[...,'componentCount']` last; real counts `componentCount: 203`; synthetic tests pass explicit literals (draft increments manifest counts, *not* the injected count — assert that separation); empty manifest passes `0`; determinism pairs pass the same count. "No internal keys" (:106-116) and timestamp-key (:207-210) checks unaffected. |
| Registry seam | components.test.mjs:735-758: `expectedArtifacts(manifest)` without index — paths identical, only `components.*` renders throw | **Extend the throw set:** `catalogue.json` render now also throws `/components index/` (Pattern 4 guard). Path list assertion unchanged (still 25). |
| Components renderer | components.test.mjs:526 no-script; :545-580 CSS locks; :583-614 synthetic branches; :782-792 escaping | **Invert one line, keep the rest:** exactly-one-inline-script contract (Pattern 3) replaces `!<script`; CSS locks keep passing by constructing controls inside them; add per-status/folder/`data-search` content assertions on a synthetic row (incl. `name: null` html-only identity), controls+script absent in the empty branch, script parses via `new Function`. |
| `--check` behaviour | artifacts.test.mjs:237-255 (edit ⇒ stale named; generate restores 0) | **Unchanged mechanism;** expect the stale set per step to be exactly one artifact (Build Order). Full-suite gate: `validate --strict` green, `generate --check` clean, `git diff` after generate touches only the three expected artifacts. |

**Hash-router note (why root changes need no client work):** hero anchors are ordinary navigations (no `#/<folder>` grammar except the gated `#grid`, Pattern 2); card variants anchors are likewise plain relative hrefs (`<folder>/variants.html`). Neither enters `parseHash`/`route()` (render.mjs:388-396, 506-514), neither is selected by `CLIENT_JS`, and `baked()` records need no new field (folder is already there). If a future change *did* need client knowledge of variants, it would extend `baked()` — v1.2 deliberately does not.

## Data Flow

### Generate flow (unchanged shape; ★ = v1.2 content change)

```
catalog.mjs generate:
  loadManifest(root) ─┬─► renderCatalogue(manifest) ─────────────► index.html      ★ hero anchors, card variants links
                      ├─► renderCatalogueJson(manifest, count) ──► catalogue.json  ★ +counts.componentCount
  loadComponentCorpus(root, manifest) ─► buildComponentIndex ─┬─► renderComponentsJson ─► components.json (same)
                                                              ├─► renderComponentsHtml ─► components.html ★ data attrs, controls, script
                                                              └─► counts.components ──► (threaded by artifacts.mjs closure into catalogue.json) ★
                      └─► renderVariantsPage per live entry ───► <folder>/variants.html ×21 (same)
  all 25 ─► expectedArtifacts(manifest, componentsIndex) ─► write-all │ --check byte-compare-all (+ orphan scan, unchanged)
```

### Browser flows

1. **Root → discovery (new):** hero `Components` → static navigation to `components.html`; hero Themes/Variants → `#grid` scroll (if planning adopts it); any card's `Variants`/`N pages` → static navigation to `<folder>/variants.html` (leaves the SPA page; Back returns via `popstate`/bfcache — the hash router only governs `#/<folder>/<page>` viewer entries and ignores these hrefs entirely).
2. **Components filter (new, progressive):** server renders all 203 rows + controls + script → script attaches `input`/`change` listeners → each event toggles `hidden` on rows (via `data-search` substring + `data-status` equality) and on now-empty `<section class="theme">`s, updates `#component-count`. No network, no history writes, no re-render. JS off ⇒ step 2 never runs; the full list is the page.
3. **Envelope (new read path):** tooling reads `catalogue.json → counts.componentCount` instead of fetching `components.json` (whose `counts.components` remains the same number from the same `totals` — cross-checkable, never independently computed).

### State Management

Two kinds, both pre-existing in kind: **build state** = committed artifacts vs artifact map, reconciled by `generate --check` (unchanged); **filter state** = transient DOM (`hidden` attributes + the two controls' values), no persistence, no URL, no `localStorage` — deliberately the smallest state surface that satisfies "find any component by typing". Root's filter/viewer state machine (`state` object + `pushState` router, render.mjs:287, 437-514) is *not* imported into components.html.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Today: 21 themes, 203 components, 25 artifacts | Everything above. `data-search` composite is rendered once at generate time; per-keystroke work is 203 substring checks. |
| 10× components (~2,000 rows) | Attributes add ~15% markup bytes; linear scan still fine. If it ever hurt, the composite is server-built, so precomputing a token index remains a renderer-local change — no architectural migration owed now. |
| 10× themes | Card variants links stay O(1) per card (same predicate as artifact generation). Hero stays constant-size. Registry test set-equality (Pattern 5) keeps link/target parity mechanical. |

**First bottleneck:** none computational. The live risks are contract-shaped: strict-envelope consumers of `catalogue.json` (Pattern 4 gate) and CSS-lock test churn in the filter step (Pattern 3).

## Build Order (roadmap recommendation)

No step hard-depends on another's *output* (all targets exist since v1.1); ordering is by risk containment and blast radius. Each step ends with `node scripts/catalog.mjs generate`, committing generator + regenerated artifact together, so `--check` is green between steps.

| Step | Delivers | Files touched | Artifact regenerated | Depends on | Why this position |
|------|----------|---------------|----------------------|------------|-------------------|
| **1. Envelope** | `componentCount` in `catalogue.json` counts (Pattern 4) | `catalogue.mjs`, `artifacts.mjs`, `catalogue.test.mjs`, registry-seam test in `components.test.mjs` | `catalogue.json` only | Schema gate resolved in planning (keep `1.0` additive recommended) | The only contract/schema decision in the milestone — settle it first, while it can't hide behind filter work. Proves the `artifacts.mjs` closure-threading seam (`catalog.mjs` already supplies the index — zero CLI change to verify). If the bump option wins, the constant split is scoped here, before the filter step touches the same test files. |
| **2. Root discovery** | Hero Components anchor (+ gated Themes/Variants form, Pattern 2); unconditional card variants links with single-page `Variants` copy | `render.mjs` (template strings only), `render.test.mjs`, `variants.test.mjs` | `index.html` only | Planning picks the hero Variants target (or vetoes the anchor) | Two changes, **one file, one artifact, one commit** — splitting them would regenerate and re-test `index.html` twice for no isolation gain. `baked()`/`CLIENT_JS` untouched, so the diff is auditable line-by-line. Landing before the filter means manual QA of "Components" hero link already works against the v1.1 page. |
| **3. Components filter** | `data-*` attributes, header controls, CSS rules, one constrained inline script (Patterns 1+3) | `components.mjs` renderer/CSS/const only (+ its tests) | `components.html` only (`components.json` byte-identical is the proof `buildComponentIndex` was untouched) | None (index fields it needs — titles, counts, keys — all pre-exist) | Largest change: retires the script-free invariant, negotiates the CSS locks, adds section-hiding. Isolated last so its test inversions (`!<script`, CSS locks) are reviewed against an already-green envelope/root baseline. Filter-before-envelope was considered and rejected only on risk order: they are file-disjoint, so if planning prefers user-visible-first, swapping 1↔3 costs nothing architecturally — say so in the plan rather than implying a dependency. |
| **4. Gate** | Full verification | — (regenerates all 25; expect diffs in exactly 3) | all | 1–3 | `node --test`, `validate --strict`, `generate --check`; `git diff --stat` shows only `index.html`, `catalogue.json`, `components.html` (+ generators/tests). Any 4th artifact changing bytes = unintended collateral, investigate before commit. |

Parallel-safety note: steps 1 and 3 touch disjoint modules/artifacts and *could* be built in parallel branches, but they share `components.test.mjs` (registry seam vs renderer contract) and both end in a full generate — sequential landing keeps each `--check` failure set to exactly one artifact, which is worth more than the parallelism.

## Anti-Patterns

### Anti-Pattern 1: Baking component JSON into components.html (or fetching it)

**What people do:** copy root's `baked()`+`<script type="application/json">` pattern, or `fetch('components.json')` and render rows client-side.
**Why it's wrong:** the rows are already fully server-rendered — a baked copy is a second projection of the same records inside one file (drift + `</script>` escaping + bytes), and `fetch` breaks `file://` and the no-JS full-list requirement.
**Do this instead:** `data-search`/`data-status`/`data-folder` attributes derived in `renderRow` from the record being printed (Pattern 1); the script only toggles visibility.

### Anti-Pattern 2: Putting the variants link inside `.card-main` (or making hero links viewer-hash links)

**What people do:** nest the anchor in the card's main link for styling convenience, or point hero "Variants" at `#/<folder>`.
**Why it's wrong:** nested anchors are invalid and `CLIENT_JS` `preventDefault`s `.card-main` clicks into the viewer (render.mjs:484-492) — the link would open a preview of the wrong thing; `#/<folder>` hero links hijack the hash router to open an arbitrary theme.
**Do this instead:** keep the anchor in `.card-meta` (locked by variants.test.mjs:324-344); hero targets are plain hrefs (`components.html`, gated `#grid`).

### Anti-Pattern 3: Defaulting `componentCount` (`0`, `null`, `?? 0`)

**What people do:** make the new parameter optional so existing call sites/tests keep compiling.
**Why it's wrong:** a forgotten index becomes a *wrong published number* (or a key silently dropped by `JSON.stringify` for `undefined`) instead of a loud failure — the envelope is a public contract; silent wrongness is the worst outcome.
**Do this instead:** required integer parameter, throw on invalid (Pattern 4). Update the ~10 direct `buildCatalogue`/`renderCatalogueJson` test calls to pass explicit literals.

### Anti-Pattern 4: Expecting `[hidden]` to hide `.row` without a CSS rule

**What people do:** `row.hidden = !ok` and ship — works in review, broken in browser, because `.row{display:flex}` (author stylesheet) beats the UA `[hidden]{display:none}`.
**Why it's wrong:** the filter appears implemented (code/tests on attributes pass) while rows never disappear; section-emptiness logic then also misreports.
**Do this instead:** `.row[hidden], .theme[hidden]{display:none}` in `COMPONENTS_CSS` (root precedent `.card[hidden]`, render.mjs:166) — and a browser-level/manual check in the phase's UAT, since `node:test` cannot observe layout.

### Anti-Pattern 5: Bumping `PUBLIC_SCHEMA_VERSION` to "be safe"

**What people do:** treat any envelope change as requiring a bump and flip the shared constant.
**Why it's wrong:** the constant is shared with `components.json` (components.mjs:19,511) — a catalogue-local concern silently versions a second public contract, breaking consumers of the unchanged file.
**Do this instead:** additive-append under `1.0` by default; if planning chooses a bump, split the constant deliberately and update both suites' assertions as scoped work in Step 1.

### Anti-Pattern 6: Hand-editing generated artifacts (or letting one step regenerate everything unreviewed)

**What people do:** patch `index.html`/`components.html`/`catalogue.json` directly, or run generate and commit whatever bytes came out across all 25 files.
**Why it's wrong:** defeats the byte gate (artifacts.mjs:107) — the next `--check` reverts the edit, and unreviewed full regeneration hides collateral changes to `components.json`/variants pages.
**Do this instead:** edit only `scripts/lib/*.mjs`, regenerate, and require the per-step diff to name exactly the one expected artifact (Build Order, Step 4 gate).

## Integration Points

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `catalog.mjs` ↔ `artifacts.mjs` ↔ `catalogue.mjs` | `expectedArtifacts(manifest, componentsIndex)` → catalogue closure extracts `index.counts.components` → `renderCatalogueJson(manifest, count)` | **The one new data edge in v1.2.** CLI unchanged (index already built, catalog.mjs:193-195); `catalogue.mjs` never imports `components.mjs` (would cycle via `BASE_URL`/`PUBLIC_SCHEMA_VERSION`). |
| `render.mjs` ↔ client (`CLIENT_JS`) | None new | Hero/card anchors are inert to the client script; `baked()` schema unchanged. The `#grid` hero option relies on `parseHash` returning `null` for non-folder hashes (render.mjs:388-396) — add/keep a test pinning unknown-hash ⇒ no viewer (route() no-op path). |
| `components.mjs` renderer ↔ client script (new) | DOM data attributes (write at generate time) → `hidden`/counts (runtime) | One-directional, no fetch, no history. Script is a build-time constant; its contract is tested as text + parseability (Pattern 3). |
| `components.mjs` ↔ `buildComponentIndex` | Unchanged | Filter reads the finished index (`components`, `coverage.themes`, `themeTitles`, `counts`); rendering changes must not touch record construction — `components.json` byte-identity is the enforcement. |
| `renderCatalogue` ↔ `expectedArtifacts` | **Duplicated live-entry predicate** (`status !== 'seed' && pages.length > 0`) in both (render.mjs:109, artifacts.mjs:44) | Pre-existing duplication becomes load-bearing for card links in v1.2: every card href must have a generated target. Lock with the set-equality test (Pattern 5) rather than refactoring the predicate mid-milestone (a shared helper is a reasonable *later* cleanup, out of scope here). |
| Generated ↔ Pages | Static files, relative hrefs (`components.html`, `<folder>/variants.html`, `#grid`) | No new config; `.nojekyll` branch deploy serves the changed bytes as-is. The filter script is inline (no new file for Pages to serve, works from `file://`). |

### External Services

None new. GitHub Pages serves the same 25 paths; only the bytes of three change.

## Sources

- `scripts/lib/render.mjs` — `renderCard` variants ternary + `.card-meta` placement (:46-62), hero `<nav>` (:216-220) and its CSS (:150-151), entries filter (:108-110), `baked()`/`CLIENT_JS` selectors and hash router (:388-396, :484-492, :506-514), `.card[hidden]` precedent (:166). HIGH (read 2026-12-07)
- `scripts/lib/components.mjs` — record shape `makeRecord` (:162-173), totals/`counts.components` (:198-207, :408), `renderRow` + identity fallback (:526-556), section loop with per-folder title (:577-595), empty branch (:571-576), `COMPONENTS_CSS` locks incl. `.row{display:flex}` (:466-505), `renderComponentsJson` shared version import (:508-520). HIGH
- `scripts/lib/catalogue.mjs` — frozen-envelope contract + key-order-as-format (:4-13), `PUBLIC_SCHEMA_VERSION`/`BASE_URL` (:19-22), `counts` literal (:64-69), `themePage` seed rule (:57), `renderCatalogueJson` (:75-77). HIGH
- `scripts/lib/artifacts.mjs` — `componentsRender` guard precedent (:34-39), `expectedArtifacts` map incl. live predicate duplication (:42-56), byte-compare `Buffer.equals` (:107), orphan scan scope (:59-88). HIGH
- `scripts/catalog.mjs` — generate composition: index built before `expectedArtifacts` (:190-216). HIGH
- Tests — variants badge placement/copy/real-set (variants.test.mjs:324-368), 25-artifact registry (:60-76); catalogue envelope/counts/determinism (catalogue.test.mjs:60-92, :194-215); components no-script + CSS locks + escaping + registry seam (components.test.mjs:491-581, :735-758, :782-792); render determinism/seed/iframe (render.test.mjs:27-66). HIGH
- `.planning/PROJECT.md` — v1.2 target features and constraints (no-JS full list on components.html; CATL-17 additive-vs-bump unresolved) (:11-19, :38-41). HIGH
- Measured artifacts (2026-12-07): `components.json` counts `{components: 203, …}`; `catalogue.json` counts `{entries:22, live:21, seeds:1, pages:25}`; sizes `components.html` 153,597 B / `index.html` 91,165 B. HIGH

### Open gaps for phase planning

- **Schema gate:** additive `componentCount` under `1.0` (recommended) vs bump — and if bump, split `PUBLIC_SCHEMA_VERSION` or version both envelopes (Pattern 4).
- **Hero Themes/Variants target:** `#grid` within scope (recommended) vs dropping the anchor; new landing page rejected for v1.2 (Pattern 2).
- **Single-page card copy + aria-label:** `Variants` plain vs `aria-label` with title (test-substring consequence noted, Pattern 2).
- **Filter control set:** search + status `<select>` (recommended here) vs search-only with status tokens in the composite; `<noscript>` control-hiding optional (Pattern 3). UI-spec territory — data placement (Pattern 1) does not change either way.

---
*Architecture research for: kracked_designs v1.2 Discovery (integration into the shipped v1.1 manifest → pure renderers → artifact map → committed artifacts pipeline)*
*Researched: 2026-12-07*
