# Phase 15: Deep-Link Routing & History - Research

**Researched:** 2026-12-07
**Domain:** Client-side hash routing and History API mechanics on three generated page types (no new dependency, no new artifact)
**Confidence:** HIGH for the code seams and the state machine (read directly from `scripts/lib/*.mjs`); MEDIUM for browser Back/Forward timing until the UAT matrix runs

> Scope: how `#readme/<key>[/<section>]` becomes a first-class route on top of the Phase 14 pages, how one history state machine serves the drawer and the viewer without a second hash listener, and how the result is proven. CONTEXT.md D-01..D-11 are locked; this document supplies the concrete mechanics the plans cite.

## Summary

- **Grammar.** The first hash segment decides the grammar. `readme` can never be a theme folder (`FOLDER_RE` requires the `_ui` suffix, `validate.mjs:19`), so a tagged union checked in that order is unambiguous. Foreign fragments (`#grid`, `#<folder>`) become `{kind:'none'}` and must not close anything.
- **One history writer per surface.** The drawer core owns every drawer history write; the root catalogue script owns the viewer's writes; `README_ROUTE_JS` owns none. Route handlers only reconcile the DOM.
- **Push once, replace within, guarded back out.** Each overlay session owns exactly one pushed entry. Dismiss moves history and lets `popstate` close the DOM; a cold-loaded entry is replaced instead of popped.
- **Shared parser, not duplicated logic.** `parseHash` is a self-contained ES5 function exported from `reader.mjs` and interpolated into all three scripts via `parseHash.toString()`, so `node:test` covers the exact source the pages ship.
- **Proof.** Unit tests for the parser table and script-text invariants; a browser UAT matrix over a throwaway `127.0.0.1` HTTP server (plain `http.createServer`, per STATE.md tooling notes) with instrumented history calls for the no-push-during-popstate row.

## Current code facts (read 2026-12-07)

### Root page - `scripts/lib/render.mjs`

| Location | Fact |
|---|---|
| `parseHash()` :410-418 | Viewer grammar only: strips `#/`, first segment must be a manifest folder. `#readme/...`, `#grid` and `#<folder>` all return `null`. |
| `open()` :427-466 | Opens the viewer, sets iframe/`#vcode` href, pushes `{catalogue:true}` when `opts.push` and the hash differs (:461-464). |
| `close()` :468-477 | DOM teardown **and** `history.pushState(..., location.pathname + location.search)` whenever a hash exists (:475) - the conflation D-07 splits. |
| `step()` :479-487 | Prev/Next call `open(..., {push:true})`, so every step stacks an entry today. |
| keydown :518-527 | Esc/arrows/`f` for the viewer; already returns while the reader dialog is open (:520-521). |
| `route()` :532-540 | `popstate` only; `null` target closes the viewer. Called by the seed path too. |
| seed :543 | `history.replaceState({catalogue:true}, "", location.href)` unconditionally at load. |

Consequence today: a cold load of `#readme/gundam_ui` on the root opens nothing (the drawer route is not in this router); a `#grid` or `#<folder>` fragment while the viewer is open closes the viewer; a section link clicked inside the drawer changes the hash and this router closes the viewer.

### Shared reader - `scripts/lib/reader.mjs`

| Location | Fact |
|---|---|
| `openReader()` :329-360 | Clones the template, derives title/badge/state, `showModal()` on first open, pushes the overlay surface, locks scroll, focuses Close, reveals the section, dispatches `kd:reader-open`. Written no history. |
| `revealSection()` :319-327 | Matches `[id]` exactly and silently does nothing when the section is absent. |
| `closeSurface()` :362-374 | DOM-only close: `dialog.close()`, pop surface, unlock, restore focus. |
| `README_ROUTE_JS` :427-453 | Parses only `#readme/...`, dispatches DOM events, listens to `popstate` only, writes no history. **But** :445 closes the drawer for *any* non-readme hash, which violates D-08/D-09 for `#grid` and components' `#<folder>` anchors. No cold-load seeding. |
| `parseReaderHash` :432-440 | Local regex parser with guarded `decodeURIComponent`; to be replaced by the shared union parser. |

In-drawer section anchors already render as readme routes: `markdown.mjs` `sanitizeHref` (:601-617) rewrites `#slug` to `#readme/<key>/<slug>` whenever a key is present.

### Pins that Phase 15 must succeed (never delete)

- `reader.test.mjs:194` - `READER_CORE_JS` contains no `history.(pushState|replaceState|back)`.
- `reader.test.mjs:263` - `README_ROUTE_JS` contains no `history.`, no `hashchange`, no `location.hash =`.
- `components.test.mjs:574` - composed reader scripts write no history.
- `reader.test.mjs:203-206` - the exact `showModal(); pushSurface(...); lockScroll();` block is contiguous.
- `variants.test.mjs:180`, `components.test.mjs:561-574` - one composed reader script, parseable, no fetch/innerHTML.

Successors: the history-free pins become **structural** pins (exactly the allowed history vocabulary, the guard, no `hashchange`, no push inside route handlers), and the parser pin becomes the unit-tested union table. The suite baseline is 280 tests (279 pass, 1 host skip).

## Grammar - the discriminated union (D-01)

`parseHash(hash, byFolder)` returns one of:

| Hash | Result | Notes |
|---|---|---|
| `""` / `"#"` | `{kind:'none'}` | Base entry. |
| `#grid` | `{kind:'none'}` | Foreign; never closes an open surface (D-09). |
| `#gundam_ui` | `{kind:'none'}` | Components section anchor; foreign (D-08). |
| `#/gundam_ui/index.html` | `{kind:'viewer', folder, pagePath}` | Root only (`byFolder` supplied). |
| `#/gundam_ui` | `{kind:'viewer', folder, pagePath: first page}` | Matches today's default-page behaviour. |
| `#readme/gundam_ui` | `{kind:'readme', key:'gundam_ui', section:''}` | |
| `#readme/gundam_ui/original-prompt` | `{kind:'readme', key, section:'original-prompt'}` | |
| `#readme/gundam_ui/a/b` | `{kind:'readme', key, section:'a/b'}` | Remaining segments join into the slug. |
| `#readme` / `#readme/` | `{kind:'readme', key:'', section:''}` | Missing state, never a crash (D-02). |
| `#readme/gundam_ui#original-prompt` | `{kind:'readme', key:'gundam_ui#original-prompt', ...}` | Nested-anchor form is not canonical; the key fails the template lookup -> missing state. Documented, not silently reinterpreted. |
| `#readme/%E0%A4%A` | `{kind:'readme', key:'%E0%A4%A', ...}` | Guarded decode returns the raw segment; `decodeURIComponent` never throws. |
| `#READMe/x` | `{kind:'none'}` | `readme` is reserved in lowercase only; case-sensitive. |

Key/section case is preserved and looked up case-sensitively against the baked template set (D-02). Unknown key -> missing state; unknown section -> README at the top plus a quiet notice.

## History state machine (D-03..D-07)

### State shapes (only these are ever written)

| State | Written by | Meaning |
|---|---|---|
| `{kd:'base'}` | initial seed; cold dismiss | The page's own entry. |
| `{kd:'viewer', origin:'push'}` | viewer open from closed | One viewer session entry. |
| `{kd:'readme', key, section, origin:'push'}` | drawer open from closed | One drawer session entry. |
| `{kd:'readme', key, section, origin:'seed'}` | cold-load readme seed (replaceState) | Deep-linked entry; nothing of ours behind. |

`origin` is the concrete disambiguation of D-04's "on a cold-loaded entry (nothing of ours behind)": D-04's literal guard is `history.state.kd === 'readme'`, but D-05 seeds a cold entry with `kd:'readme'` too, so the seed marker is what keeps a cold dismiss from leaving the site.

### Transitions

| Trigger | Current state | History action | DOM action |
|---|---|---|---|
| Drawer open (click), closed | base/viewer/foreign | `pushState({kd:'readme',origin:'push'}, #readme/...)` | `showModal()`, render |
| Drawer open (click/second README/section link), open | readme | `replaceState`, preserving `origin` | re-render / reveal |
| Drawer route (cold load) | any | `replaceState({kd:'readme',origin:'seed'}, current URL)` | open, no push |
| Drawer route (`popstate`) | any | **none** | open/close to match |
| Drawer dismiss (Close/Esc/backdrop/`cancel`) | readme, `origin:'push'` | `history.back()`; DOM stays | `popstate` -> route -> close |
| Drawer dismiss | readme, `origin:'seed'` or non-readme state | `replaceState({kd:'base'}, base URL)` | close directly |
| Viewer open (card), closed | base/foreign | `pushState({kd:'viewer',origin:'push'}, #/folder/page)` | open |
| Viewer step, open | viewer | `replaceState(history.state, new URL)` | open next page |
| Viewer route (`popstate`) | any | **none** | open/close to match |
| Viewer dismiss (Close/Esc/backdrop) | viewer, `origin:'push'` | `history.back()`; DOM stays | `popstate` -> route -> close |
| Viewer dismiss | non-viewer state (cold viewer URL) | `replaceState({kd:'base'}, base URL)` | close directly |

Rules:
- **Never push during `popstate`.** Route paths pass `mode:'none'` (drawer) or `push:false` (viewer); push exists only in click handlers.
- **Never push on close.** Dismiss either `back()`s or `replaceState`s.
- **DOM is never closed before the history move** in the pushed-entry case.
- **Foreign hash while a surface is open:** `route()` ignores it (no close). The only exception is the popstate produced by our own dismiss, detected by a `data-closing` marker the core sets before `back()` and clears when the next route event lands. This is what closes the drawer when Back lands on a foreign anchor entry (e.g. `#grid` -> open README -> dismiss), without violating D-09.

### Idempotency

`route()` is a pure reconciliation from `location.hash` + `history.state`: opening an already-open README re-renders the same template and reveals the same section; closing an already-closed drawer is a no-op; repeated `popstate`s converge. The `data-closing` marker is cleared by the first route event after a dismiss back, so a second dismiss cannot double-back.

## Design decisions taken inside CONTEXT discretion

1. **Shared parser via source interpolation.** `parseHash` is a self-contained ES5 function in `reader.mjs` (no closures, no helpers). Each script embeds it with `${parseHash.toString()}` inside its `String.raw` template. Tests import the same function and also assert each script contains its exact source, so the unit table proves the shipped text. No `eval` in production code; `Function.prototype.toString()` is deterministic for a fixed source file.
2. **Origin marker instead of a session variable.** State carries `origin:'push' | 'seed'`; the guard reads `history.state` only, so Forward replay into an old pushed entry still dismisses by Back, while a cold seed never does.
3. **`data-closing` attribute.** Core sets it before `history.back()`; route glue reads it to reconcile the landing entry. DOM-only contract, consistent with Phase 13 D-07 (no shared globals).
4. **Section links.** Core delegates clicks on `a[href]` inside `#reader-body`: parse with the shared parser; on a readme target, `preventDefault`, `replaceState` the same entry with the new key/section (preserving origin), then reveal (same key) or open (other key). Back never walks heading clicks (D-06).
5. **Copy and states (D-10).** Missing: "No documentation available for `<key>`" + catalogue link (textContent-built nodes). Unknown section: README at top + quiet `.reader-notice` "Section `<slug>` not found" (14px, existing tokens, so the type-scale pin stays green). Empty: "Nothing documented yet" + raw link (catalogue fallback only when no raw href exists).
6. **Viewer symmetry (D-07).** `close()` splits into `closeViewerDom()` (open attribute, overflow, fullscreen, iframe src, focus) and `dismissViewer()` (guarded back or replace + DOM close). The keydown/backdrop/Close button call `dismissViewer`; `route()` calls only `closeViewerDom`. Step uses replace while open, so one viewer session owns one entry.

## Architectural Responsibility Map

| Capability | Tier | Where |
|---|---|---|
| Hash grammar (union, guarded decode) | Generator-side pure function, shipped as text | `reader.mjs` `parseHash`; interpolated into `READER_CORE_JS`, `README_ROUTE_JS`, `render.mjs` `CLIENT_JS` |
| Drawer history writes | Browser / drawer core | `READER_CORE_JS` only |
| Viewer history writes | Browser / root catalogue script | `render.mjs` `CLIENT_JS` only |
| Route reconciliation (popstate, cold load) | Browser / page router (one per page) | `CLIENT_JS` on root; `README_ROUTE_JS` on variants/components |
| DOM reconciliation | Browser / drawer core | `READER_CORE_JS` via `kd:reader-route` / `kd:reader-route-close` events |
| Artifact generation and byte gate | Build / CLI | `scripts/catalog.mjs generate --check` |

No server tier exists; GitHub Pages serves static bytes.

## Test map - successors and new coverage

| Pin today | Successor |
|---|---|
| `READER_CORE_JS` writes no history (`reader.test.mjs:194`) | Core contains exactly `history.pushState`, `history.replaceState`, `history.back` (each once), no `hashchange`, no `location.hash =`, guard reads `history.state`, `back()` only under the guard, no push in the `kd:reader-route` handler slice |
| `README_ROUTE_JS` writes no history (`reader.test.mjs:263`) | Unchanged in spirit: route glue still has no `history.` / no `hashchange` / no `location.hash =`; add that it embeds `parseHash.toString()` and dispatches nothing for foreign hashes |
| Reader scripts write no history (`components.test.mjs:574`) | Same structural assertion scoped to the route glue + the drawer core's single-writer contract; the filter remains history-free |
| Local regex parser (`reader.test.mjs` route pin) | `parseHash` unit table (D-01) + script-embeds-parser equality |
| Esc-stack block regex (`reader.test.mjs:203-206`) | Keep the block contiguous; history writes live after `lockScroll()` |

New tests:
- `parseHash` table: the 13 rows above, including malformed percent, `#READMe`, nested anchor, multi-segment section, empty key.
- Drawer core structure: push only in the click path; replace preserves origin; dismiss guard; cold seed; `data-closing`; section-link `replaceState`; no push inside route handlers.
- Root script: union dispatch (viewer/readme/none/foreign), viewer close split (`closeViewerDom` vs `dismissViewer`), route contains no push, exactly one `popstate`, seed `{kd:'base'}`.
- Page-level: `#grid` and `#<folder>` produce no reader close in the route text; components filter untouched.

## Browser UAT harness (D-11)

- **Server:** a throwaway `node:http` static server in `%TEMP%\opencode\kd-uat\` (never in the repo), serving the repo root with a small content-type map, bound to `127.0.0.1` on an ephemeral port (printed on start). Plain HTTP, not the `oc-preview:` shim (STATE.md: the shim strips `location.hash`).
- **Browser:** Playwright Chromium through the Playwright MCP tools already available to the executor.
- **Instrumentation:** wrap `history.pushState/replaceState/back` and register a `popstate` listener **before** the page scripts run (`page.addInitScript`, reachable through the MCP code tool). Each wrapped call records `{op, url, state, duringPop}`. Expected final assertion: zero `pushState` records with `duringPop: true`. If the executor's MCP surface cannot inject an init script, the temp server injects the identical snippet right after `<head>` for HTML responses and the SUMMARY says so - page logic is untouched either way.
- **Matrix rows (D-11):** open -> push; dismiss -> back; Back/Forward replay; cold-load `#readme/<key>`; cold-load `#readme/<key>/<section>`; unknown key; unknown section; `#grid` ignored with drawer open; viewer + drawer Esc stack; section `replaceState`; no push during popstate (instrumented). Run on root, one variants page and components where the row applies; record the table in `15-03-SUMMARY.md` with expected vs observed.

## Risks specific to this phase

1. **Double-back / leaving the site** if a cold seed is treated as owned. Mitigation: `origin:'seed'` guard, UAT row cold-load dismiss.
2. **Push inside popstate** reintroducing the v1.0 double-fire class. Mitigation: structural script pins + instrumented UAT.
3. **Foreign hash closing an open surface** (D-08/D-09). Mitigation: `kind:'none'` branch closes only on an empty hash or a pending dismiss.
4. **Section links pushing entries** (Back walks headings). Mitigation: in-body delegated `replaceState`, UAT history length unchanged.
5. **Two overlays fighting** if the drawer closes the viewer on open. Mitigation: readme route deliberately leaves the viewer open; Esc ownership already proven in Phase 14.
6. **Test collateral** from interpolated script text: existing exact-block regexes must stay contiguous (keep the `showModal` block verbatim) or be succeeded deliberately.
7. **`%` decode** throwing on hand-typed hashes. Mitigation: guarded decode returns the raw segment.

## Open Questions (RESOLVED)

1. **Push or replace on viewer Prev/Next?** - RESOLVED: replace while open; one entry per viewer session, symmetric with the drawer (D-07 "same guarded-back pattern").
2. **Who writes history for the drawer on every page?** - RESOLVED: `READER_CORE_JS`, so `README_ROUTE_JS` stays history-free and root has one writer per surface.
3. **How is "nothing of ours behind" detected?** - RESOLVED: `origin:'seed'` marker in `history.state`, since D-05 seeds `kd:'readme'` on cold load.
4. **How does a dismiss-back landing on a foreign anchor close the drawer without violating D-09?** - RESOLVED: `data-closing` marker set only by our own dismiss.
5. **Do nested anchor hashes (`#readme/<key>#<section>`) open a section?** - RESOLVED: no - key fails the template lookup, missing state; canonical slash form only.

## Sources

- `scripts/lib/render.mjs`, `scripts/lib/reader.mjs`, `scripts/lib/markdown.mjs`, `scripts/lib/variants.mjs`, `scripts/lib/components.mjs`, `scripts/lib/*.test.mjs` (read 2026-12-07) - HIGH
- `.planning/phases/15-deep-link-routing-history/15-CONTEXT.md` D-01..D-11 - HIGH (locked decisions)
- `.planning/research/ARCHITECTURE.md` (router coexistence, close conflation, template transport), `.planning/research/PITFALLS.md` (Pitfalls 4, 5, 6, 12, 13), `.planning/research/SUMMARY.md` (history contradictions) - HIGH/MEDIUM
- MDN History API semantics (`pushState`/`replaceState`/`popstate`, same-origin URL) as applied by the existing v1.0 router comment (`render.mjs:530-531`) - HIGH
- Baseline measured 2026-12-07: `node --test scripts/lib/` = 280 tests (279 pass, 1 skip); `node scripts/catalog.mjs generate --check` = 25/25 - HIGH
