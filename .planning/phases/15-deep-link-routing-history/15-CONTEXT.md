# Phase 15: Deep-Link Routing & History - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Reader views are first-class routes: `#readme/<key>[/<section>]` never collides with the existing grammars (`#/<folder>/<page>`, `#grid`, components' `#<folder>` anchors), Back/Forward and cold loads behave coherently, and unknown targets fail safely. Opening pushes exactly one history entry per drawer session (replacing within it), dismissing uses a state-guarded `history.back()` where `popstate` performs the DOM close, a cold load of a README URL seeds its entry and opens without pushing, in-drawer section links use `replaceState`, and the viewer's `close()` adopts the same guarded-back pattern (splitting its DOM teardown from its history write). Non-root pages get a readme-only router. Browser UAT over HTTP proves the scenario table.

Requirements in scope: ROUT-01, ROUT-02, ROUT-03 (.planning/REQUIREMENTS.md). Depends on Phase 14 (routes operate on integrated pages). No UI hint (no new visual surface; failure copy is textContent inside the Phase 13 drawer). Milestone locks binding: single `popstate` listener per page (never `hashchange` alongside), viewer stays open underneath, drawer owns Esc while open.

</domain>

<decisions>
## Implementation Decisions

### Grammar & parsing
- **D-01:** `parseHash` returns a **discriminated union**: `{kind:'viewer', folder, page}` | `{kind:'readme', key, section}` | `{kind:'none'}`. The first segment decides: `readme` enters the README grammar (it can never be a folder because `FOLDER_RE` requires the `_ui` suffix); remaining segments after the section join into the section slug. Foreign hashes (`#grid`, components' `#<folder>`) parse as `none`.
- **D-02:** Keys and sections are **validated against the baked template set** on the page: an unknown key renders the missing state (message + catalogue link), never a crash or silent no-op; an unknown section opens the README at the top with a quiet inline notice.

### History mechanics
- **D-03:** **Push once per drawer session**: opening a README from closed pushes `{kd:'readme', key, section}`; opening another README while the drawer is open **replaces** the route (`replaceState`) instead of stacking entries.
- **D-04:** **Guarded back on dismiss**: if the current entry is our pushed route (`history.state.kd === 'readme'`), call `history.back()` and let `popstate` perform the DOM close (single close path, idempotent `route()`); on a cold-loaded entry (nothing of ours behind), `replaceState` to the base and close directly. **Never push during `popstate`.** The DOM is never closed before the history move in the pushed-entry case.
- **D-05:** **Cold load seeds**: on load, if the hash is `#readme/...`, `route()` opens the drawer without pushing and `replaceState` seeds the current entry with `{kd:'readme'}` so Back goes to the page's base URL and dismiss uses the seeded path.
- **D-06:** **In-drawer section links use `replaceState`** (same entry): the URL always shows the section, Back never walks every heading clicked, dismiss still returns to the origin. Direct loads of a section URL still open at that section.
- **D-07:** **Viewer `close()` is split** into DOM teardown vs history write, and the viewer adopts the same guarded-back pattern (symmetric with the drawer). This supersedes the accepted S6 deviation: Back after closing the viewer returns to the previous coherent entry rather than a hash-less push. UAT re-runs the viewer cold-load/Back/Close scenarios.

### Non-root routing
- **D-08:** `variants.html` and `components.html` get `README_ROUTE_JS`: handles **only** `#readme/<key>[/<section>]` with the same push/guarded-back/idempotent-open logic. Any other hash (components' `#<folder>` section anchors, `#grid`) is left entirely alone (no `preventDefault`, no history writes).
- **D-09:** On root, `#grid` and other foreign hashes are **ignored by the router**: `route()` must not close an open drawer or viewer for hashes it does not own. Explicitly UAT'd with the drawer open.

### Failures & verification
- **D-10:** Failure copy (textContent only, no `innerHTML`): unknown key → "No documentation available for `<key>`" + catalogue link (`index.html` from root, `../index.html` from subpages); unknown section → README at top + quiet notice "Section `<slug>` not found"; empty README → "Nothing documented yet" + raw file link.
- **D-11:** Proven by a **browser UAT table over a throwaway 127.0.0.1 HTTP server** (Playwright Chromium) recorded in the SUMMARY: open→push, dismiss→back, Back/Forward replay, cold-load `#readme`, `#readme/section`, unknown key/section, `#grid` ignored with drawer open, viewer+drawer Esc stack, section `replaceState`, and no push during `popstate` (instrumented). Plus unit tests of the union parser and script-text invariants.

### OpenCode's Discretion
- Exact instrumentation for the no-push-during-popstate proof within D-11.
- `route()` idempotency mechanics (how repeated popstate events converge without re-pushing) within D-04.
- UAT harness details following STATE.md tooling notes (plain HTTP server, not the hash-stripping preview shim).
- Case sensitivity/decoding details for keys and slugs within D-01/D-02.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 15 goal, success criteria 1–3, cross-cutting constraints (one router per page, `popstate` only)
- `.planning/REQUIREMENTS.md` — ROUT-01, ROUT-02, ROUT-03 text
- `.planning/phases/13-reader-drawer-component/13-CONTEXT.md` (+ 13-UI-SPEC.md) and `.planning/phases/14-baked-integration-across-23-pages/14-CONTEXT.md` — drawer overlay contract and data-readme integration this phase routes
- `.planning/research/ARCHITECTURE.md` — router union design, `close()` conflation discovery (render.mjs:445-454), `replaceState`-on-close recommendation
- `.planning/research/PITFALLS.md` — history push inside `popstate`, two-overlay ownership, `#readme` collision
- `.planning/research/SUMMARY.md` / `STACK.md` — guarded-back consensus, cold-load seeding
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, tooling notes (HTTP server required for routing tests)

### Codebase
- `scripts/lib/render.mjs` — root `parseHash`/`route`/`close`/`open` (the conflation to split, D-07)
- `scripts/lib/reader.mjs` (Phase 13 output) — `README_ROUTE_JS` to extend for non-root pages (D-08)
- `scripts/lib/components.mjs` / `scripts/lib/variants.mjs` — non-root pages receiving the readme-only router
- `scripts/lib/*.test.mjs` — parser and script-text test conventions

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Root `parseHash()`/`route()`/`open()`/`close()` in `render.mjs` CLIENT_JS: the union rewrite builds on the existing single-`popstate` listener and `history.replaceState` seeding already present.
- Phase 13's `README_ROUTE_JS` constant: extended rather than re-invented for non-root pages.
- Existing UAT precedent: Phase 10's six-scenario HTTP proof and Phase 11's ten-scenario UAT tables.

### Established Patterns
- One listener (`popstate`), no `hashchange`; idempotent `route()`; DOM-only state in attributes.
- Deterministic generated script text; script-text invariants unit-tested, behaviour proven by browser UAT.

### Integration Points
- Root `CLIENT_JS` (union parser + split close) and non-root `README_ROUTE_JS` (readme-only) share the semantics of D-03/D-04/D-06.
- `components.html` keeps its `#<folder>` anchors untouched (D-08/D-09).
- `catalogue.json` + `components.json` remain byte-identical throughout (routing touches HTML pages only... except root index.html which is expected to change).

</code_context>

<specifics>
## Specific Ideas

- The single close path is the design's backbone: dismiss moves history, `popstate` closes the DOM. Nothing else closes the drawer from a pushed entry, which is what makes idempotency provable.
- Deep links are the milestone's payoff: a copied `#readme/wipeout_ui/original-prompt` URL must open the right README at the right section on any page that bakes it, cold.

</specifics>

<deferred>
## Deferred Ideas

- URL-synced filter state on components.html (CATL-22) — v2.
- Drawer TOC / in-README search (READ-04/READ-05) — v2.

</deferred>

---

*Phase: 15-Deep-Link Routing & History*
*Context gathered: 2026-12-07*
