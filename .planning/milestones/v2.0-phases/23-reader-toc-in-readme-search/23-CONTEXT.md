# Phase 23: Reader TOC & In-README Search - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

A long README opened in the drawer is navigable by section and searchable in place, on every page that bakes READMEs. The drawer shows a table of contents derived from the README's headings; choosing an entry scrolls to that section, the active section is indicated, and the existing `#readme/<key>/<section>` deep link stays coherent. The drawer offers search within the open README: case-insensitive, visible match count, next/previous cycling with wrap, each match highlighted, explicit no-match state. TOC and search behave identically on root, `components.html` and `variants.html` (shared `reader.mjs`), reset when the drawer closes or another README opens, and never disturb the viewer underneath. All new UI uses `textContent`/DOM APIs (no `innerHTML`); highlighting never mutates the baked README template and clearing restores it; focus trap and Esc order remain correct. Reader tests cover TOC derivation, match ordering/wrapping, empty and no-match queries, and section-hash interplay; full suite + `generate --check` green.

Requirements in scope: READ-04, READ-05 (.planning/REQUIREMENTS.md). Depends on nothing in v2.0 (v1.3 reader is shipped and stable). **UI hint: yes** → UI-SPEC required.

</domain>

<decisions>
## Implementation Decisions

### Table of contents
- **D-01:** TOC is a nav block at the top of the drawer content, derived from the cloned template's heading elements (h2–h4; the README h1 is the drawer title), nested by heading level, built with DOM APIs from each heading's id + textContent. It is a collapsible `<details>` whose summary reads `Contents (N)`; it renders open when N ≤ 10 and collapsed beyond that.
- **D-02:** Choosing an entry scrolls the drawer body to the heading, updates the hash with `replaceState` to `#readme/<key>/<slug>` (same rule as v1.3 in-drawer section links: no Back step per heading), and marks that entry active. Active-section indication while scrolling uses an IntersectionObserver scoped to the drawer's scroll container, highlighting the topmost intersecting heading entry.

### In-README search
- **D-03:** A search row in the drawer (below the sticky header, above the TOC) with a labelled input, a polite match-count status (`N matches` / `No matches`), and prev/next buttons that cycle with wrap. Matching is case-insensitive substring over text nodes in the cloned content.
- **D-04:** Highlighting wraps matches in `<mark data-reader-match>` elements in the cloned drawer DOM only via a TreeWalker over text nodes — the `<template>` source is never mutated, so closing/reopening or clearing (which removes marks and restores text nodes) always returns the original. The current match gets an active style and is scrolled into view.
- **D-05:** Esc order with the new controls: while focus is in the search input and it has text, Esc clears the search (drawer stays open); otherwise Esc follows the v1.3 overlay stack and dismisses the drawer. Focus stays inside the dialog throughout (native `showModal()` containment).

### Shared behaviour
- **D-06:** All logic lives in `reader.mjs` (`READER_CORE_JS`), so root, components and variants pages get identical TOC/search; state resets on drawer close and on opening another README (fresh clone, cleared query, fresh TOC), and the implementation touches no viewer code.

### OpenCode's Discretion
- Exact markup/classes within the UI-SPEC tokens; match-count wording; active-entry styling mechanics.
- IntersectionObserver options (threshold/rootMargin) and fallback if unavailable.
- Whether search matches inside code blocks (recommended: yes, text nodes are text nodes) and mark styling.
- Test shapes for TOC derivation, wrap ordering, empty/no-match, and section-hash interplay.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 23 — goal, success criteria 1–5, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — READ-04, READ-05 text
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/reader.mjs` (+ `reader.test.mjs`) — `READER_CORE_JS`, `README_ROUTE_JS`, shell/template store; the whole feature lives here
- `scripts/lib/markdown.mjs` — heading ids/slugs the TOC keys off
- `scripts/lib/render.mjs` / `variants.mjs` / `components.mjs` — pages that emit the reader (identical behaviour by construction)
- `.planning/milestones/v1.3-phases/13-reader-drawer-component/13-UI-SPEC.md` + `13-VERIFICATION.md` — shipped drawer contract to extend
- `.planning/milestones/v1.3-phases/15-deep-link-routing-history/15-CONTEXT.md` — section replaceState rule and overlay stack

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reader core already clones templates, manages overlay stack/scroll lock, and handles section links with replaceState.
- Heading ids exist on every heading (v1.3 renderer), so TOC derivation needs no re-parse.
- `mark`-style highlight can be pure DOM; no renderer change needed.

### Established Patterns
- Template source is immutable; the drawer works on clones.
- No `innerHTML`; textContent/DOM APIs only.
- One shared implementation across all pages.

### Integration Points
- `reader.mjs` only; regenerated pages change bytes (all pages embedding the reader) but no other artifact.

</code_context>

<specifics>
## Specific Ideas

- TOC + search make the drawer a real reader on long READMEs (root README is ~hundreds of lines across sections), while the template-immutability rule keeps repeated open/close byte-honest.
- Search-in-place is the natural companion to the existing cross-index filter: one searches components, the other searches the README you're reading.

</specifics>

<deferred>
## Deferred Ideas

- Regex/fuzzy search or whole-drawer replace (out of scope).
- URL-synced search query (not needed; TOC already syncs sections).

</deferred>

---

*Phase: 23-Reader TOC & In-README Search*
*Context gathered: 2026-12-08*
