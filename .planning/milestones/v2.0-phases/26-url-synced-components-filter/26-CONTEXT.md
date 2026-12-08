# Phase 26: URL-Synced Components Filter - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

The components filter's state lives in the URL, so a filtered view is shareable and Back/Forward-coherent without disturbing the reader's hash session. Changing a facet or the query updates the URL (query string, never the `#readme` hash) so the exact filtered view reopens with every facet, the query and the visible row count restored. Back/Forward walk filter states coherently with `popstate` only while the reader drawer's hash session keeps working alongside. A cold load with an unknown or malformed facet/query value degrades to a safe unfiltered list, never an error page or a permanently empty list. URL writes never reload the page; with JS disabled the full list is intact and the toolbar stays hidden; the URL is the only state (no localStorage).

Requirement in scope: CATL-22 (.planning/REQUIREMENTS.md). Depends on Phase 21 (final component rows) and Phases 23–25 (reader routes and renderer coexist on the same page). **UI hint: yes** → UI-SPEC required.

</domain>

## Implementation Decisions

### URL grammar & restoration
- **D-01:** Query-string grammar on `components.html`: `?q=<text>&theme=<folder>&status=<status>`; empty/default params are omitted so a pristine URL is bare. The fragment (`#readme/...`) is never used for filter state. Parameter order is fixed as above for canonical URLs.
- **D-02:** On load, each param is validated against the page's own allowlists (theme = the generated option values, status = the four literal statuses, q = trimmed text with a length cap); an unknown/malformed value is dropped (that facet unfiltered) rather than erroring. The visible row count is derived from the restored filters, never stored. A fully valid URL restores the exact view.

### History mechanics
- **D-03:** Every committed change pushes exactly one entry (`pushState`) with a canonical URL (D-01); text input is debounced (~250 ms of quiet) so a typed word is one entry, selects push immediately, and duplicate URLs are coalesced (no push when the URL is unchanged). Initial canonicalisation on cold load uses `replaceState`.
- **D-04:** `popstate` is the only listener for filter state; the handler re-reads the query string and applies it (idempotent). The reader drawer's own hash session keeps its separate listener concern: both coexist on the page, each acting only on its own part of the URL.
- **D-05:** One URL-writer contract prevents the two history owners from clobbering each other: any write from either side reconstructs the full URL preserving the other part (filter writes keep the current hash; reader writes keep the current query string) and merges `history.state` (`{...history.state, kdFilter}` / `{...history.state, kd}`) instead of replacing it wholesale.
- **D-06:** No localStorage anywhere; the URL is the only filter state. URL writes never reload the page (pushState/replaceState only). With JS disabled the full server-rendered list is intact and the toolbar stays hidden (existing hidden-until-wired pattern).

### OpenCode's Discretion
- Debounce constant and canonical encoding details (spaces as `+` vs `%20`) within D-01/D-03.
- Exact allowlist construction and validation order within D-02.
- Whether the count text is reused as-is or extended when restoring.
- Test shapes: URL round-trip fixtures, popstate application, malformed-value degradation, reader/filter coexistence (hash preserved across filter writes and vice versa).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 26 — goal, success criteria 1–4, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — CATL-22 text
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes

### Codebase
- `scripts/lib/components.mjs` (+ `components.test.mjs`) — filter toolbar/script/data attributes; URL sync lands in its guarded inline script
- `scripts/lib/reader.mjs` (`README_ROUTE_JS`) and the root `render.mjs` history conventions (v1.3/v1.4) — the other history owner the writer must preserve (D-05)
- `components.html` committed artifact
- `.planning/milestones/v1.2-phases/11-components-filter-live-search-on-components-html/11-CONTEXT.md` + `11-UI-SPEC.md` + `11-VERIFICATION.md` — the shipped filter contract (progressive enhancement, focus rules, facets) this extends
- `.planning/milestones/v1.4-phases/19-theme-switcher-route-history/19-CONTEXT.md` — push/replace/popstate conventions and guarded history precedent

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- The shipped filter already computes a filtered set and updates a count; URL sync wraps its existing state object (q/theme/status) rather than replacing the filtering logic.
- Reader route glue already reads/writes only the hash; filter glue will read/write only the query string (D-05 split).
- Guarded history-call pattern from v1.4's switcher (try/catch for file://).

### Established Patterns
- Progressive enhancement: toolbar hidden until wired; full list JS-off.
- popstate-only listeners; no hashchange.
- URL as sole state; no localStorage.

### Integration Points
- `components.html` only artifact change (its inline script + possibly data attributes); `catalogue.json`/`components.json` unchanged.
- Reader on the same page must be UAT-proven unaffected in both directions (open drawer, change filter, close drawer; change filter, open drawer).

</code_context>

<specifics>
## Specific Ideas

- Two state machines, one address bar: filter state lives in `?query`, reader state in `#hash`, and each writer is responsible for preserving the other (D-05).
- Shareability is the acceptance test: copy the URL mid-filter, open cold, see the identical view and count.

</specifics>

<deferred>
## Deferred Ideas

- Storing sort/scroll in the URL (not needed).
- localStorage of recent filters (forbidden).

</deferred>

---

*Phase: 26-URL-Synced Components Filter*
*Context gathered: 2026-12-08*
