# Phase 14: Baked Integration Across 23 Pages - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

All 23 generated pages bake exactly the READMEs they link, emit the one shared reader script, and make every page-level markdown link a real `data-readme` anchor that opens the drawer in place — with the raw markdown still reachable without JavaScript. Each page bakes exactly its reachable set as `<template data-readme="<key>">` fragments cloned with `cloneNode` only (root = all linked READMEs plus root README and `references/INDEX.md`; components = the 18 record-bearing theme READMEs; each variants page = its own theme README), with manifest ordering and normalised line endings keeping bytes deterministic under `generate --check`. Every retired pin is replaced by an equally strict successor in the same change, and `catalogue.json`/`components.json` stay byte-identical.

Requirements in scope: READ-01, BAKE-01, BAKE-02 (.planning/REQUIREMENTS.md). Depends on Phase 13 (drawer + shared implementation) and Phase 12 (rendered fragments). No UI hint (the drawer's visual contract is Phase 13's UI-SPEC; this phase integrates it). Plans land variants → components → root (root riskiest: two hash grammars, viewer, `close()`/history conflation), each ending green on `generate --check` and `node --test`.

</domain>

<decisions>
## Implementation Decisions

### Anchor inventory
- **D-01:** **All page-level markdown links** become `data-readme` anchors with the existing href kept as the no-JS fallback: root hero "How this repo works" (README.md) and "Seeds & reference index" (references/INDEX.md); every card README link (21 live + seed); the viewer "Prompt" link; the variants header README link; components per-theme README source links.
- **D-02:** The viewer's "Prompt" link opens the drawer at the `#original-prompt` section (`data-readme-section="original-prompt"`), with the viewer staying open underneath (READ-03). Section slugs resolve against rendered heading ids (Phase 12 D-07/D-08).

### Template format
- **D-03:** Template keys are the **folder name** for theme READMEs (`<template data-readme="gundam_ui">`), `root` for README.md, and `references` for references/INDEX.md. Route form follows: `#readme/gundam_ui`.
- **D-04:** All `<template data-readme>` elements are collected at the **end of `<body>`** (after page content, before scripts) in **manifest order**, each separated only by whitespace — one predictable region for diffs, orphan checks, and tests.

### Script composition
- **D-05:** The reader ships as **its own inline IIFE on every page**: root = existing catalogue script + reader script (2 inline classic scripts), components = filter script + reader (2), variants = reader only (1). "Exactly one inline classic script per page" is interpreted as exactly one copy of the shared reader per page; existing page scripts stay untouched and independent (no shared state, Phase 13 D-07).
- **D-06:** Script text is composed through a shared `inlineScript(...parts)` helper that joins exported JS constants (`READER_CORE_JS`, `README_ROUTE_JS`) into the final script text, giving one place to test that composed text parses.

### Test succession & weight
- **D-07:** Every retired pin is replaced by an equal-or-stricter successor in the same change: variants "no script" → "exactly one reader script, zero others"; components "exactly one script" → "filter script + one reader script, no others"; global content counts (prompt-once etc.) are scoped to the page body **excluding** the template store (templates legitimately hold every README). Suite count does not fall.
- **D-08:** Page weight is **measured and recorded** (root index.html, components.html, one variants page, plus per-README raw sizes) in the plan SUMMARY as evidence of the accepted weight; no hard cap (weight accepted; `--check` already pins exact bytes).

### OpenCode's Discretion
- Exact template inner whitespace/escaping details and CRLF/BOM normalisation mechanics within D-04.
- Placement of the reader script tag relative to existing scripts (order matters only if it does; document choice).
- Whether anchors get extra aria labels beyond existing text, within D-01.
- Test file organisation for the successor invariants within D-07.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 14 goal, success criteria 1–4, cross-cutting constraints (plans land variants → components → root; root riskiest)
- `.planning/REQUIREMENTS.md` — READ-01, BAKE-01, BAKE-02 text
- `.planning/phases/12-markdown-renderer-rule-map/12-CONTEXT.md` and `.planning/phases/13-reader-drawer-component/13-CONTEXT.md` (+ 13-UI-SPEC.md) — contracts this phase integrates
- `.planning/research/SUMMARY.md` / `ARCHITECTURE.md` / `PITFALLS.md` / `STACK.md` — reachable-set baking, `<template>`+`cloneNode`, duplication/a11y traps, determinism, test collateral map
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `scripts/lib/render.mjs` (root page + hero nav + card README links + viewer Prompt link + CLIENT_JS), `scripts/lib/variants.mjs`, `scripts/lib/components.mjs` (source links + filter script), `scripts/lib/artifacts.mjs` (artifact map), `scripts/lib/reader.mjs` (Phase 13 output consumed)
- `scripts/lib/*.test.mjs` — pins being succeeded (variants no-script, components one-script, content counts)
- `mockups.json` — manifest ordering/keys source

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 13's `reader.mjs`: `READER_CSS`, `renderReaderShell()`, `renderTemplateStore(readmes)`, `READER_CORE_JS`, `README_ROUTE_JS`, `inlineScript(...)`.
- Phase 12's `markdown.mjs`: renders each README fragment (with heading ids) for the template store.
- `manifest.mjs` entry list: single source for reachable sets and ordering.

### Established Patterns
- Deterministic artifacts: templates ordered by manifest order; normalised line endings; `--check` byte gate.
- Progressive enhancement: anchors keep real hrefs; templates and dialog exist server-side.
- Successor invariants, scoped counts (D-07).

### Integration Points
- Three page renderers each gain: template store, reader shell, reader script, anchor attributes. Root additionally keeps its viewer/catalogue script untouched.
- `generate --check` covers all 23 changed pages; `catalogue.json` + `components.json` byte-identical.
- Page weight measured for SUMMARY (D-08).

</code_context>

<specifics>
## Specific Ideas

- The template store is data, not hidden UI: nothing inside it is active DOM (no eager images, no duplicate ids in the document) because `<template>` content is inert.
- The anchor inventory is deliberately exhaustive: every markdown link on every page behaves the same way, so there is no "why does this README link navigate but that one opens?" inconsistency.

</specifics>

<deferred>
## Deferred Ideas

- History routing for the drawer (push/guarded-back, cold-load) — Phase 15.
- Drawer TOC / in-README search (READ-04/05) — v2.

</deferred>

---

*Phase: 14-Baked Integration Across 23 Pages*
*Context gathered: 2026-12-07*
