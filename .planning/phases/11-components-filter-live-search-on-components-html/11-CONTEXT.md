# Phase 11: Components Filter — Live Search on `components.html` - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

A visitor on `components.html` can find any of the 203 component records by typing — narrowing the list live by name, key, theme, and status — while a visitor without JavaScript still gets the complete list. Typing filters live per keystroke by token-AND over structured fields (name — with sourceId fallback for name-less html-only records, which remain findable by key/raw id — key, theme, status); `readme only` matches `readme-only`, and filtered-out rows are genuinely gone from view, tab order, and the screen-reader tree. The theme facet offers only the 18 sections bearing records and the status facet offers the literal record statuses; an always-visible polite live count reports the settled result ("N of 203 components shown") without per-keystroke announcement spam, and the server-rendered totals line never changes while filtering. A zero-hit query shows an empty state echoing active constraints with a Clear action; zero-row theme sections auto-hide and restore without errors on list-less sections. With JavaScript disabled the complete server-rendered list shows and no dead controls appear (controls only once the script has verified its wiring); every control has a real label, and filtering never moves focus while typing (rescue to search only if the focused row hides). Regeneration changes exactly one artifact (`components.html`): `components.json` and all 21 `variants.html` files stay byte-identical (variants pages remain script-free), filtering toggles existing rows in place with no fetch, no list rebuild, and no history writes, and `generate --check` is clean.

Requirement in scope: CATL-17 (promoted from v2) (.planning/REQUIREMENTS.md). Depends on Phase 10 (file-disjoint; lands last so its deliberate invariant inversions are reviewed against already-green baselines). **UI hint: yes** — UI-SPEC required before planning. Cross-cutting: zero npm deps, stock Node; one small guarded inline script filtering the server-rendered DOM via generator-emitted `data-*` attributes — never `fetch`, baked-JSON re-render, or `innerHTML`; retired script-free pin replaced by successor invariant (full list intact, exactly one guarded enhancement script) in the same change.

</domain>

<decisions>
## Implementation Decisions

### Haystack (what text search matches)
- **D-01:** Structured fields only — name-or-sourceId fallback, key, raw ids, theme, status. **Description text is excluded** from the search haystack (explicit research default adopted): precise results over noisy recall; descriptions remain readable in rows.

### Facet widgets
- **D-02:** Native `<select>` elements for both facets: theme facet offers only the 18 sections bearing records (counts in option labels); status facet offers literal record statuses. No custom chip/button widget code.

### Toolbar placement
- **D-03:** The filter toolbar is **sticky** (`position: sticky` in page flow) so search stays reachable while scrolling the 203-record page. There is no other sticky chrome on `components.html` to collide with (root-page sticky patterns are not imported).

### Shortcuts & zero statuses
- **D-04:** Pressing `/` (outside an existing field) focuses the search box; `Esc` in the search box clears. Guarded so the shortcut never hijacks typing in inputs/selects.
- **D-05:** The status facet always offers all four literal statuses with counts in labels, including zero-count ones ("Ambiguous (0)") — facet vocabulary is stable as the corpus changes; selecting a zero status yields the standard empty state.

### Carried-forward research lock-ins (not re-decided here, binding on planning)
- Progressive enhancement only: full server-rendered list pre-JS; controls appear only after the script verifies wiring; never re-render rows (DOM `data-*` + `hidden` toggling, with mandatory `.row[hidden]{display:none}` since author `display:flex` beats UA `[hidden]`).
- Focus: never move focus while typing; rescue to search only if the focused row hides. Live count in a separate `role="status"` region; settled announcements coalesced (not per-keystroke spam); server totals line immutable under filtering.
- Token-AND substring semantics (`includes`, never user-supplied regex); query normalisation folds `[-_\s]+` so `readme only` matches `readme-only`.
- No URL/history state writes (URL-synced filter state is v2 CATL-22); no `fetch`/baked-JSON second render path.

### OpenCode's Discretion
- Exact announce-coalescing interval/mechanism for the polite live region (visual count is instant; announcements settle).
- Precise sticky offset/background/border treatment within UI-SPEC tokens.
- Exact empty-state markup/copy within criterion 3 (echoes constraints, Clear restores + refocuses search).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 11 goal, success criteria 1–5, cross-cutting constraints, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — CATL-17 text (live filter contract incl. no-JS, focus, facets)
- `.planning/research/SUMMARY.md` — resolved contradictions for this phase: structured `data-search` composite wins (description OUT per D-01), selects win, 18-only theme options, hidden-until-unveiled controls, URL state deferred
- `.planning/research/PITFALLS.md` — P1–P5/P11/P12 filter pitfalls (no-JS break, `[hidden]` defeat, unlabelled controls, announcement spam, focus loss/stranding, router collisions if root JS transplanted), P13 successor-invariant rule for the retired script-free pin
- `.planning/research/FEATURES.md` — DISC-03 filter contract (live count, empty state + Clear, auto-hide sections, null-name haystack via key/rawIds)
- `.planning/research/ARCHITECTURE.md` — `data-search`/`data-status`/`data-folder` DOM-attribute design, toggle-only script, `.row[hidden]` requirement
- `.planning/PROJECT.md` — constraints (zero deps, static Pages, offline degradation: full list must work JS-off)
- `.planning/STATE.md` — gate definitions, tooling notes (HTTP server needed for runtime checks; preview shim strips hash)

### Codebase (components generation + root filter precedent)
- `scripts/lib/components.mjs` — `renderComponentsPage`/`renderRow` (adds `data-search`/`data-status`/`data-folder`, toolbar markup, guarded inline script, `.row[hidden]` rule); records carry the structured fields server-side
- `scripts/lib/components.test.mjs` — current script-free/no-script assertions to be succeeded (P13), CSS locks
- `scripts/lib/render.mjs` — root `CLIENT_JS` filter idiom to mirror selectively (input event + `hidden` toggling + count text) **without** transplanting router/viewer code (PITFALLS P6); root `.card[hidden]{display:none}` precedent
- `components.html` (repo root) — committed generated page; the only artifact this phase changes (`components.json` + variants byte-identical)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Root catalogue filter idiom in `render.mjs` CLIENT_JS: per-keystroke `input` handling, `hidden` attribute toggling, count text update — mirror the pattern, not the code wholesale (no router/`baked()`/viewer parts).
- Server-rendered record fields in `components.mjs`: name-or-`sourceId` fallback already exists for identity display; the same fallback feeds the search haystack so html-only records stay findable.
- Root CSS precedent `.card[hidden]{display:none}`: the components `.row[hidden]{display:none}` rule is its exact analogue (author `display:flex` otherwise defeats UA `[hidden]`).

### Established Patterns
- Progressive enhancement: content complete without JS; script only enhances. Controls hidden until JS verifies wiring (no dead controls).
- Deterministic generation + `--check`: only `components.html` bytes change; successor invariant replaces the script-free pin in the same change (exactly one guarded enhancement script, full list intact).
- Accessibility basics from root page: visually-hidden `<label for>` pattern, polite live region for counts, focus never programmatically stolen during typing.

### Integration Points
- `components.html` generation only: toolbar markup, per-row `data-*`, one guarded inline script, `.row[hidden]` CSS. No `fetch`, no baked JSON, no history writes, no `innerHTML`.
- Phase 10 root changes are file-disjoint and land first; this phase's diff must leave root `index.html`, `catalogue.json`, `components.json`, and all `variants.html` byte-identical.
- UI-SPEC (Phase 11) pins tokens/spacing for toolbar/sticky treatment before planning.

</code_context>

<specifics>
## Specific Ideas

- The filter is deliberately boring technology: native selects, a text input, `hidden` toggles. The sophistication is in what it must not break — JS-off completeness, focus, screen-reader tree, and the other 24 artifacts' bytes.
- `/` to search plus sticky toolbar serve the two real usage modes: keyboard-first scanning and long-scroll browsing of a 203-row page.

</specifics>

<deferred>
## Deferred Ideas

- URL-synced filter state (shareable filtered views) — v2 CATL-22, explicitly deferred in research (3–1) and REQUIREMENTS Out of Scope for v1.2.
- Description-body search — excluded by D-01 for v1.2; revisit only with evidence of missed finds.

</deferred>

---

*Phase: 11-Components Filter — Live Search on `components.html`*
*Context gathered: 2026-12-07*
