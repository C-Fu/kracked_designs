# Roadmap: kracked_designs

**Created:** 2026-12-05
**Updated:** 2026-12-07 — v1.3 Reader roadmap created (Phases 12–15)

## Overview

Turn a loose pile of single-file HTML mockups into a curated, documented, live-previewable catalogue on GitHub Pages.

**Core value:** Anyone — human or AI — can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

Full phase detail for shipped milestones lives in the archives linked below; current status is in `.planning/STATE.md` and `.planning/PROJECT.md`.

## Milestones

- ✅ **v1.0 Curated Catalogue** — Phases 1–4 (shipped 2026-12-05)
- ✅ **v1.1 Catalogue Depth** — Phases 5–8 (shipped 2026-12-07)
- ✅ **v1.2 Discovery** — Phases 9–11 (shipped 2026-12-07)
- 🚧 **v1.3 Reader** — Phases 12–15 (in progress)

## Phases

<details>
<summary>✅ v1.0 Curated Catalogue (Phases 1–4) — SHIPPED 2026-12-05</summary>

- [x] Phase 1: Foundation & Publishing Plumbing (4 plans)
- [x] Phase 2: Theme Reorganisation (3 plans)
- [x] Phase 3: Documentation & Prompt Formula (3 plans)
- [x] Phase 4: Catalogue, Live Preview & Discovery (4 plans)

Archive: [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md) · [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md)

</details>

<details>
<summary>✅ v1.1 Catalogue Depth (Phases 5–8) — SHIPPED 2026-12-07</summary>

- [x] Phase 5: Artifact Registry & Public Catalogue Data (2/2 plans) — completed 2026-12-06
- [x] Phase 6: Per-Theme Variant Pages (2/2 plans) — completed 2026-12-07
- [x] Phase 7: Component Index (2/2 plans) — completed 2026-12-07
- [x] Phase 8: Authoring Workflow (2/2 plans) — completed 2026-12-07

Archive: [milestones/v1.1-ROADMAP.md](milestones/v1.1-ROADMAP.md) · [milestones/v1.1-REQUIREMENTS.md](milestones/v1.1-REQUIREMENTS.md) · [milestones/v1.1-MILESTONE-AUDIT.md](milestones/v1.1-MILESTONE-AUDIT.md) · Phase artifacts: [milestones/v1.1-phases/](milestones/v1.1-phases/)

**Requirements:** 8/8 satisfied (CATL-11, GEN-01, CATL-10, CATL-15, CATL-12, VAL-01, WORK-10, WORK-11). Audit status: tech debt, no gaps — debt accepted into backlog at close (see STATE.md Deferred Items).

</details>

<details>
<summary>✅ v1.2 Discovery (Phases 9–11) — SHIPPED 2026-12-07</summary>

- [x] Phase 9: Envelope — `componentCount` in `catalogue.json` (1/1 plans) — completed 2026-12-06
- [x] Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links (1/1 plans) — completed 2026-12-06
- [x] Phase 11: Components Filter — Live Search on `components.html` (2/2 plans) — completed 2026-12-06

Archive: [milestones/v1.2-ROADMAP.md](milestones/v1.2-ROADMAP.md) · [milestones/v1.2-REQUIREMENTS.md](milestones/v1.2-REQUIREMENTS.md) · [milestones/v1.2-MILESTONE-AUDIT.md](milestones/v1.2-MILESTONE-AUDIT.md) · Phase artifacts: [milestones/v1.2-phases/](milestones/v1.2-phases/)

**Requirements:** 4/4 satisfied (CATL-21, CATL-19, CATL-20, CATL-17). Audit status: tech debt, no gaps — debt accepted into backlog at close (see STATE.md Deferred Items).

</details>

### 🚧 v1.3 Reader (Phases 12–15) — IN PROGRESS

**Milestone Goal:** Every markdown link on the generated catalogue surfaces opens in place — a right-hand sidebar drawer showing the README rendered as styled HTML, deep-linkable, with no server round-trip.

- [x] **Phase 12: Markdown Renderer & Rule Map** - One pure renderer turns every house README into fully escaped HTML and applies the special-styling rule map without corrupting markup (completed 2026-12-07)
- [x] **Phase 13: Reader Drawer Component** - A shared right-edge `<dialog>` drawer shows baked READMEs accessibly, with single-owner refcounted scroll lock, focus and Esc (completed 2026-12-07)
- [x] **Phase 14: Baked Integration Across 23 Pages** - Every generated page bakes its reachable READMEs and ships the one shared reader, so every markdown link opens in place with a no-JS fallback (completed 2026-12-07)
- [x] **Phase 15: Deep-Link Routing & History** - Reader views become shareable routes with coherent Back/Forward, cold-load seeding and safe fallbacks (completed 2026-12-07)

## Phase Details

### Phase 12: Markdown Renderer & Rule Map

**Goal**: One pure, deterministic renderer turns the house README subset into fully escaped HTML, and an ordered rule map adds the special treatments (prompt box, hex chips, CMP pills, status/path hooks) without ever corrupting markup.
**Depends on**: Nothing in v1.3 (first phase; builds on the shipped v1.2 codebase)
**Plans**: TBD
**Requirements**: REND-01, REND-02
**Success Criteria** (what must be TRUE):
  1. Rendering every committed markdown file (root README, 21 theme READMEs, `references/INDEX.md`) yields deterministic HTML for the real house subset — headings, paragraphs, tables, blockquotes, fenced/inline code, bold/italic, ordered/unordered lists (nested), h4, hr, links, link-only images — from CRLF/BOM-normalised input, byte-identical on repeated runs
  2. Every text and attribute context is escaped: adversarial fixtures (`<script>`, quote-breaking attribute values, `javascript:` links, `</script>`) render as inert text or safe attributes, and no raw HTML ever passes through
  3. The ordered rule map turns every prompt heading into a prompt box, turns `#RRGGBB` tokens into colour chips in text and inline code (table cells additionally tinted), turns CMP ids into pills, and ships status/page-path hooks with fixtures; fenced code blocks stay opaque, and no rule changes a record's textContent
  4. Extracting `esc()` into `html.mjs` leaves all 25 generated artifacts byte-identical (`generate --check` green) and the full test suite green

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; `markdown.mjs` imports only the escape leaf (no cycles); rules run on tokens before serialization, never as regex replacement over rendered HTML; `catalogue.json` and `components.json` stay byte-identical; retired pins are replaced by successor invariants in the same change, never deleted.

### Phase 13: Reader Drawer Component

**Goal**: A shared, accessible right-edge drawer displays baked READMEs and owns overlay behaviour: focus, Esc, and scroll lock are single-owner and refcounted, so the viewer and the components filter underneath stay coherent.
**Depends on**: Phase 12 (consumes the renderer's HTML and section ids)
**Plans**: TBD
**Requirements**: READ-02, READ-03, REND-03
**Success Criteria** (what must be TRUE):
  1. The drawer opens as a native `<dialog>` via `showModal()`, styled as a right-edge drawer (full-width sheet on mobile) and labelled by the README heading; close button, Esc, and backdrop click all dismiss it
  2. Focus enters the drawer on open, stays trapped while open, and returns to the triggering link on close
  3. Rendered READMEs stay readable in the narrow column: tables and code overflow scroll locally, long unbroken strings wrap, heading hierarchy is visually distinct, and no drawer style leaks into the page
  4. Scroll lock and overlay ownership are single-owner and refcounted: with the iframe viewer open underneath, the drawer owns Esc/focus/scroll lock while open and the viewer resumes cleanly after; the components filter and the drawer share no mutable globals
  5. One shared implementation (CSS, shell, template store, core JS, route JS) lives in `reader.mjs`, is composed per page with `inlineScript(...)`, and its script text is unit-tested for parseability and behaviour

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; native `<dialog>` + `showModal()` and `<template>` + `cloneNode(true)` only (no focus-trap library, no polyfill, no `innerHTML`); `catalogue.json` and `components.json` stay byte-identical.

**UI hint**: yes

### Phase 14: Baked Integration Across 23 Pages

**Goal**: All 23 generated pages bake exactly the READMEs they link, emit the one shared reader script, and make every page-level markdown link a real `data-readme` anchor that opens the drawer in place — with the raw markdown still reachable without JavaScript.
**Depends on**: Phase 13 (drawer and shared implementation) and Phase 12 (baked rendered fragments)
**Plans**: TBD
**Requirements**: READ-01, BAKE-01, BAKE-02
**Success Criteria** (what must be TRUE):
  1. Every page-level markdown link on all 23 generated pages (root `index.html`, 21 `<folder>/variants.html`, `components.html`) is a real anchor with `data-readme` that opens its README in the drawer in place; with JavaScript disabled the same anchor still navigates to the raw markdown file
  2. Each page bakes exactly its reachable set as `<template data-readme="<key>">` fragments cloned with `cloneNode` only: root = all linked READMEs plus root README and `references/INDEX.md`; components = the 18 record-bearing theme READMEs; each variants page = its own theme README; manifest ordering and normalised line endings keep bytes deterministic and `generate --check` covers them
  3. All 23 pages emit the one shared reader implementation with exactly one inline classic script per page; `variants.html` deliberately gains the script (reversing the v1.1 script-free decision), and every retired pin (variants no-script, components one-script, global content counts) is replaced by an equally strict successor invariant in the same change
  4. `catalogue.json` and `components.json` stay byte-identical, and measured page sizes for root `index.html` and `components.html` are recorded as the accepted page-weight evidence

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; mockup HTML stays frozen; links inside rendered markdown stay normal anchors resolved against the README's folder (only page-level links open the drawer); plans land variants → components → root, each ending green on `generate --check` and `node --test`; the root page is the riskiest (two hash grammars, the viewer, and the `close()`/history conflation), so it lands last.

### Phase 15: Deep-Link Routing & History

**Goal**: Reader views are first-class routes: `#readme/<key>[/<section>]` never collides with the existing grammars, Back/Forward and cold loads behave coherently, and unknown targets fail safely.
**Depends on**: Phase 14 (routes operate on integrated pages)
**Plans**: TBD
**Requirements**: ROUT-01, ROUT-02, ROUT-03
**Success Criteria** (what must be TRUE):
  1. `#readme/<key>[/<section>]` parses as a discriminated union that never collides with `#/<folder>/<page>`, `#grid`, or components' `#<folder>` anchors; the root viewer stays open underneath when a README opens, and `popstate` remains the only hash listener
  2. Opening pushes exactly one history entry and dismissing uses a state-guarded `history.back()` (never a push during `popstate`, never push-on-close); Back/Forward replay open/close coherently, and a cold load of `#readme/<key>[/<section>]` seeds state and opens the drawer directly
  3. Unknown keys or missing section slugs render a clear in-drawer message (no crash, no blank drawer), and section anchors inside rendered markdown are themselves linkable via `#readme/<key>/<section>` without breaking Back

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; one router per page, `popstate` only (never `hashchange` alongside it); `catalogue.json` and `components.json` stay byte-identical.

## Coverage

### v1.3 requirements (11/11 mapped)

| Requirement | Phase | Title |
|-------------|-------|-------|
| READ-01 | Phase 14 | Every page-level markdown link is a `data-readme` anchor with a raw-markdown no-JS fallback |
| READ-02 | Phase 13 | Native `<dialog>` right-edge drawer: close/Esc/backdrop, focus trap and restore, mobile sheet |
| READ-03 | Phase 13 | Single-owner refcounted scroll lock and overlay ownership (viewer/filter coexistence) |
| REND-01 | Phase 12 | Pure, escaped, deterministic house-subset markdown renderer |
| REND-02 | Phase 12 | Extensible ordered rule map: prompt box, hex chips, CMP pills, status/path hooks |
| REND-03 | Phase 13 | Typographically readable rendered READMEs in the narrow drawer |
| BAKE-01 | Phase 14 | Reachable-set `<template data-readme>` baking, `cloneNode`-only, deterministic |
| BAKE-02 | Phase 14 | One shared reader implementation, one inline script per page, successor invariants |
| ROUT-01 | Phase 15 | `#readme/<key>[/<section>]` discriminated union with no collisions; viewer stays underneath |
| ROUT-02 | Phase 15 | Push-on-open, state-guarded `history.back()` dismiss, Back/Forward and cold-load seeding |
| ROUT-03 | Phase 15 | Safe unknown-key/section handling and in-drawer section links |

**Coverage:** 11/11 v1 requirements mapped to exactly one phase · 0 orphans · 0 duplicates. v2 requirements (READ-04, READ-05, REND-04, CATL-13, CATL-14, CATL-16, CATL-18, CATL-22, WORK-12) are not in this roadmap.

**Ordering rationale:** The phases follow the research build order. The pure renderer lands first (Phase 12) because every later phase consumes its contract and it changes zero artifacts. The shared drawer component comes next (Phase 13) so dialog, focus and overlay semantics are settled once, before three page integrations. Baked integration is one requirement-complete phase (Phase 14) because READ-01, BAKE-01 and BAKE-02 each span every page and can only finish when the last and riskiest page (root: two hash grammars plus the viewer) ships; its plans land variants → components → root, each ending green on `generate --check` and `node --test`. Routing and history land last (Phase 15) because deep-link behaviour can only be exercised on integrated pages. `catalogue.json` and `components.json` byte-identity is the regression proof carried through every phase, and page weight is measured at the Phase 14 gate.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 12. Markdown Renderer & Rule Map | 3/3 | Complete    | 2026-12-07 |
| 13. Reader Drawer Component | 2/2 | Complete    | 2026-12-07 |
| 14. Baked Integration Across 23 Pages | 3/3 | Complete    | 2026-12-07 |
| 15. Deep-Link Routing & History | 3/3 | Complete    | 2026-12-07 |

---

_For current project status, see `.planning/STATE.md`_
