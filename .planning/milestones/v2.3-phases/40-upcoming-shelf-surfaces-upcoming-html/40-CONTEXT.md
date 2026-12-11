# Phase 40: Upcoming Shelf Surfaces & `upcoming.html` - Context

**Gathered:** 2026-12-10
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations; user requested no interaction)

<domain>
## Phase Boundary

The Upcoming shelf becomes a real browsable surface on the root catalogue and on its own generated page, fully server-rendered, deep-linkable and drift-checked.

Delivers: the shared shelf renderer, the root shelf section (replacing the seed note), the generated `upcoming.html` registered in the artifact map, component chips, the progress meter / recently-shipped strip, the `llms.txt` pointer, and the count-pin conversion. It does NOT promote any theme (Phase 41+).

</domain>

<decisions>
## Implementation Decisions

### Shelf Surfaces & Navigation
- Root shelf is a section at the end of the catalogue content with `id="upcoming"`, replacing the seed note.
- The hero nav gains one plain anchor, "Upcoming themes", beside the existing Components / theme-preview links.
- Card anatomy: title, slug, subtitle, 4–6 palette swatches as the artwork, tag chips and a status badge. No iframe, no fake screenshot, no dead buttons.
- Deep links are plain anchors: root cards → `upcoming.html#<id>`, each item carries `id="<id>"`, `#upcoming` anchors the root section. No history writes.
- Both surfaces are fully server-rendered; the shelf works with JavaScript off.

### Status & Data Semantics
- Status vocabulary is exactly `Planned` / `Seeded` / `Building`, derived from the manifest (planned file row, seed, or draft), never stored in data.
- The merged model returns each theme once (seed wins on id), ordered by `order` then `id`.
- Both surfaces always render, with a permanent honest empty state when nothing is planned or seeded.
- Planned cards never link into the iframe viewer (planned ids have no pages).

### Extras & Delivery
- SHELF-06: planned rows gain a validated `components` string array; `upcoming.html` renders them as chips. Exact-key validation and its tests are updated, not bypassed.
- SHELF-07: progress meter = `live / (live + planned)`; recently-shipped strip = the 3 live themes with the highest manifest `order`, captioned as "latest in the catalogue". Both manifest-derived, never hand-maintained.
- SHELF-08: `llms.txt` gains one absolute-URL line pointing at `upcoming.html` and `planned-themes.json`.
- `upcoming.html` is registered in `ROOT_GENERATED_NAMES` and `expectedArtifacts` with `GENERATED_MARK`. Count pins are converted to derived invariants where the relation is the real invariant, keeping one literal milestone fact per surface.
- Shelf cards use a distinct class (`shelf-card`), never `article.card` / `data-folder` / `data-density`, so the viewer and filter scripts cannot pick them up.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/planned.mjs` (Phase 39): schema, merge, drift checks.
- `scripts/lib/render.mjs`: root catalogue renderer whose seed-note slot becomes the shelf.
- `scripts/lib/artifacts.mjs`: artifact registry for `upcoming.html`.
- `scripts/lib/manifest.mjs`: shared grammars (ID_RE, HEX_RE, DENSITIES, FOLDER_RE).
- Reader/`llms.txt` generation surfaces for the new link line.

### Established Patterns
- One artifact map drives every generated file; `generate --check` byte-compares them.
- Named validation codes, exact-key data contracts, tests beside modules.
- No-JS-first server rendering; progressive enhancement only.
- Byte baseline re-recorded once at milestone acceptance, never per phase.

### Integration Points
- `mockups.json` seeds and `planned-themes.json` rows feed the one merged model.
- Hero nav and index.html are generated from the catalogue renderer.
- Count pins across test files (21/22/25/26 themes/pages/artifacts).

</code_context>

<specifics>
## Specific Ideas

- `upcoming.html` is the details surface; the root shelf is a compact index of the same cards. One shared renderer function so the two can never disagree.
- The status legend is part of the shelf (small, static).

</specifics>

<deferred>
## Deferred Ideas

- Any theme promotion or mockup authoring (Phase 41+).
- Public `planned.json` machine artifact (v2 requirement).
- Shelf search/filter (v2).

</deferred>
