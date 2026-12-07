# Requirements: kracked_designs

**Defined:** 2026-12-07
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v1.3 Reader. Each maps to roadmap phases (numbering continues from v1.2: phases start at 12).

### Reader Drawer

- [x] **READ-01**: Every page-level markdown link on all 23 generated HTML pages (root `index.html`, 21 `<folder>/variants.html`, `components.html`) is a real anchor with `data-readme` that opens the target README in the drawer in place; with JavaScript disabled the same anchor still navigates to the raw markdown file (no dead links, no JS-only affordance)
- [x] **READ-02**: The drawer is a native `<dialog>` opened with `showModal()` and styled as a right-edge drawer (full-width sheet on mobile) with a labelled heading; it dismisses via close button, Esc, and backdrop click, traps focus while open, restores focus to the triggering link on close, and keeps the rendered column readable (tables/code scroll within the drawer, never blow out the page)
- [x] **READ-03**: Scroll lock and overlay ownership are single-owner and refcounted: if the iframe viewer is open underneath, the drawer owns Esc/focus/scroll-lock while open and the viewer resumes cleanly after; the components filter and the drawer share no mutable globals

### Markdown Rendering

- [x] **REND-01**: One pure renderer produces the house README subset (headings, paragraphs, tables, blockquotes, fenced/inline code, bold/italic, ordered/unordered lists, hr, links, link-only images) with every text and attribute context fully escaped, no raw HTML passthrough, deterministic output, and CRLF/BOM-normalised input
- [x] **REND-02**: An extensible ordered rule map applies special treatments after escaping and never corrupts markup: the prompt box styles every prompt heading (`## Original Prompt` and `first_order_ui`'s `#### Prompt` blocks), hex `#RRGGBB` tokens become color chips anywhere in text or inline code (table cells additionally tinted), CMP ids become pills, and status/page-path rules ship as hooks with fixtures; fenced code blocks are always opaque; a rule never changes a record's textContent
- [x] **REND-03**: Rendered READMEs are typographically readable inside the narrow drawer: table and code overflow scrolls locally, long unbroken strings wrap, heading hierarchy is visually distinct within the drawer without leaking global page styles

### Baked Integration

- [x] **BAKE-01**: Each page bakes exactly the markdown files it links as `<template data-readme="<key>">` fragments (root: all linked READMEs plus root README and `references/INDEX.md`; components: the 18 record-bearing theme READMEs; each variants page: its own theme README), cloned with `cloneNode` only (never `innerHTML`), with manifest ordering and normalised line endings so bytes are deterministic and `generate --check` covers them
- [x] **BAKE-02**: One shared reader implementation (CSS, shell, template store, core JS, route JS) is emitted on all 23 pages with exactly one inline classic script per page; `variants.html` deliberately gains this script (reversing its v1.1 script-free decision), and every retired pin (variants no-script, components one-script, global content counts) is replaced by an equally strict successor invariant in the same change; `catalogue.json` and `components.json` stay byte-identical

### Deep Linking

- [x] **ROUT-01**: The hash grammar extends to `#readme/<key>[/<section>]` as a discriminated union that never collides with `#/<folder>/<page>`, `#grid`, or components' `#<folder>` anchors; the root viewer stays open underneath when a README opens, and `popstate` remains the only hash listener
- [x] **ROUT-02**: Opening pushes a history entry and dismissing uses a state-guarded `history.back()` (never a push during `popstate`, never push-on-close); Back/Forward replay open/close coherently, and a cold load of `#readme/<key>[/<section>]` seeds state and opens the drawer directly
- [x] **ROUT-03**: Unknown keys or missing section slugs render safely (no crash, no blank drawer, a clear message), and section anchors inside rendered markdown are themselves linkable within the drawer (`#readme/<key>/<section>` updates the hash without breaking Back)

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Catalogue Extras

- **CATL-13**: Before/after comparison between a reference image and the resulting mockup
- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline
- **CATL-16**: An `llms.txt` (or equivalent) pointer file for AI crawlers
- **CATL-18**: CMP backfill for the CMP-less themes (`harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`) as author content
- **CATL-22**: URL-synced filter state on `components.html` (shareable filtered views)

### Authoring Workflow

- **WORK-12**: A prompt-formula helper that assembles a prompt from the root README's phrase table

### Reader Extras

- **READ-04**: A table-of-contents nav inside the drawer for long READMEs
- **READ-05**: Search within the opened README
- **REND-04**: Broader CommonMark coverage (nested emphasis, reference links, HTML blocks) beyond the house subset

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| npm markdown parsers, DOMPurify/sanitizers, jsdom | Zero-dependency constraint; hand-rolled subset in `scripts/lib/markdown.mjs` suffices for the house corpus |
| Client-side markdown rendering / fetch of .md at runtime | Bake-at-generation chosen; `fetch` breaks `file://` and adds a renderer to every page |
| Raw HTML passthrough from READMEs | Stored-XSS surface on 23 pages; escaped text only |
| Baking all READMEs into every page | Reachable-set per page chosen; uniform baking multiplies the 234 KB corpus by page count for no reachability gain |
| Eager `<img>` from READMEs | Images render as links; templates must not trigger eager loads |
| Editing mockup HTML | Frozen artefacts since v1.0; reader attaches only to generated pages |
| History pushes on close, or a second hash listener | Router corruption: push during `popstate` reopens what you closed; one listener owns routing |
| Custom focus-trap/scroll-lock libraries or dialog polyfill | Native `<dialog>` + small refcounted lock covers it; extra deps forbidden |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| READ-01 | Phase 14 | Complete |
| READ-02 | Phase 13 | Complete |
| READ-03 | Phase 13 | Complete |
| REND-01 | Phase 12 | Complete |
| REND-02 | Phase 12 | Complete |
| REND-03 | Phase 13 | Complete |
| BAKE-01 | Phase 14 | Complete |
| BAKE-02 | Phase 14 | Complete |
| ROUT-01 | Phase 15 | Complete |
| ROUT-02 | Phase 15 | Complete |
| ROUT-03 | Phase 15 | Complete |

**Coverage:**
- v1 requirements: 11 total
- Mapped to phases: 11
- Unmapped: 0

---
*Requirements defined: 2026-12-07*
*Last updated: 2026-12-07 after v1.3 roadmap (Phases 12–15)*
