# Phase 13: Reader Drawer Component - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

A shared, accessible right-edge drawer displays baked READMEs and owns overlay behaviour: focus, Esc, and scroll lock are single-owner and refcounted, so the viewer and the components filter underneath stay coherent. The drawer is a native `<dialog>` opened with `showModal()`, labelled by the README heading, dismissed via close button/Esc/backdrop, traps focus while open and restores it to the trigger on close. Rendered READMEs stay readable in the narrow column (tables/code scroll locally, long strings wrap, heading hierarchy distinct, no style leakage). One shared implementation (CSS, shell, template store, core JS, route JS) lives in `scripts/lib/reader.mjs`, composed per page with `inlineScript(...)`, and its script text is unit-tested for parseability and behaviour.

Requirements in scope: READ-02, READ-03, REND-03 (.planning/REQUIREMENTS.md). Depends on Phase 12 (consumes the renderer's HTML and section ids). **UI hint: yes** — a UI-SPEC is required before planning. Milestone locks still binding: native `<dialog>` + `showModal()`, `<template>` + `cloneNode(true)` only (no focus-trap library, no polyfill, no `innerHTML`), viewer stays open underneath, push-on-open/guarded-back is Phase 15 (this phase ships the drawer mechanics without history).

</domain>

<decisions>
## Implementation Decisions

### Drawer layout
- **D-01:** Desktop: right-edge drawer `width: min(720px, 100vw)`, full height. Mobile (≤640px): **full-screen** (`inset: 0`, no bottom sheet, no drag gesture) — user's explicit choice.
- **D-02:** Sticky header inside the dialog: README title (from the content's first h1, falling back to the folder name), a small folder badge, and a right-aligned close (×) button. Content scrolls beneath it.

### Focus & dismissal
- **D-03:** On open, focus lands on the close button (first focusable); the dialog is labelled via `aria-labelledby` pointing at the heading.
- **D-04:** Esc ownership uses a **shared overlay stack** (array) across viewer and drawer: Esc dismisses only the topmost overlay; closing the drawer returns ownership to the viewer. The native dialog `cancel` event is routed into the same stack (preventDefault + stack-driven close), never two competing handlers.
- **D-05:** Markdown-link interception hijacks **only plain left-clicks without modifiers**; middle-click and modifier-clicks fall through to the raw markdown `href` (new tab/window). One delegated listener over `[data-readme]` anchors.

### Scroll lock & ownership
- **D-06:** Scroll lock is a **refcounted** helper in `reader.mjs`: `lock()` increments, `unlock()` decrements, and at zero restores. Lock = `body { overflow: hidden }` plus compensating padding for scrollbar width (no layout shift). One lock instance is shared via the overlay stack.
- **D-07:** The reader and the components filter share **no JS state**: each script is its own IIFE; coexistence is through the DOM only (the dialog element + data attributes), never a shared namespace or event bus.

### Content states & API
- **D-08:** Three drawer states: **content** (cloned template), **missing** (unknown key → short message + link to the raw file if known, else the catalogue), **empty** (key exists but README has no content → "Nothing documented yet" + raw link). No loading state (templates are baked, opening is instant).
- **D-09:** `reader.mjs` exports building blocks: `READER_CSS`, `renderReaderShell()`, `renderTemplateStore(readmes)`, `READER_CORE_JS` (string), `README_ROUTE_JS` (string), and an `inlineScript(...)` composition helper. Tests import the strings, assert parseability, and pin behaviour at the text level; DOM behaviour is proven by browser UAT (no jsdom allowed).

### OpenCode's Discretion
- Exact IIFE structure, function names, and event wiring inside `READER_CORE_JS` within D-04/D-05/D-06.
- Precise mobile full-screen padding/rounding treatment and header spacing within the UI-SPEC tokens.
- Exact missing/empty copy beyond D-08's intent.
- How the overlay stack is represented (module-scoped array inside the IIFE vs data attribute on `<html>`) as long as single-owner semantics hold and no globals leak.
- Anchor-link handling inside rendered content (headings with ids are plain anchors; smooth scroll optional).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 13 goal, success criteria 1–5, cross-cutting constraints, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — READ-02, READ-03, REND-03 text
- `.planning/phases/12-markdown-renderer-rule-map/12-CONTEXT.md` — renderer contract this phase consumes (heading ids, rule map classNames)
- `.planning/research/SUMMARY.md` — drawer table stakes, watch-outs (overlay ownership, history bounce), resolved decisions
- `.planning/research/STACK.md` — `<dialog>` + `showModal()` + `::backdrop` rationale (no focus-trap lib, no polyfill), history decision
- `.planning/research/ARCHITECTURE.md` — `reader.mjs` exports, one-script composition, router union design
- `.planning/research/PITFALLS.md` — two-overlay Esc/scroll-lock/focus traps, duplicate ids, history push during popstate
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/render.mjs` () viewer open/close and Esc handling to reconcile with the overlay stack; `CLIENT_JS` patterns
- `scripts/lib/components.mjs` () filter IIFE that must coexist without shared state
- `scripts/lib/*.test.mjs` — test conventions; script-text tests
- `scripts/lib/markdown.mjs` (Phase 12 output) — renderer/rule map consumed here

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Root `CLIENT_JS` viewer code in `render.mjs`: existing Esc handling and `[open]` attribute pattern to migrate onto the shared overlay stack (careful: `close()` currently pushes history when hash is truthy — Phase 15's split, do not regress here).
- The `[hidden]`/attribute toggling idiom from components filter: no shared JS state required (D-07).
- `node:test` string-level assertions from existing script tests.

### Established Patterns
- Progressive enhancement: the dialog element and anchors exist server-side; the script only enhances.
- One inline classic script per page, composed from exported constants.
- Deterministic bytes; no Date/locale in generated output.

### Integration Points
- `reader.mjs` is imported by all three page renderers (Phase 14 wires it in; this phase builds and unit-tests it).
- The overlay stack must also own the viewer's Esc/scroll lock (READ-03), so root `CLIENT_JS` and `reader.mjs` need a coherent minimal contract without shared mutable globals beyond the overlay-stack module instance (D-04/D-07 carefully reconciled at planning: the stack lives in one script; whichever script owns it exposes only DOM state).

</code_context>

<specifics>
## Specific Ideas

- The drawer is the milestone's only new visual surface, so it gets the UI-SPEC: right drawer on desktop, full-screen on mobile, sticky header, readable prose/table/code column.
- Overlay ownership is the acceptance bar: one Esc closes one thing, one scroll lock instance, focus restored exactly once.

</specifics>

<deferred>
## Deferred Ideas

- Push/guarded-back history for the drawer — Phase 15 (ROUT-02), not this phase.
- Drawer TOC and in-README search — v2 READ-04/READ-05.

</deferred>

---

*Phase: 13-Reader Drawer Component*
*Context gathered: 2026-12-07*
