# Phase 19: Theme Switcher Route & History - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning
**Mode note:** User delegated all remaining grey-area choices ("Just pick the recommended answers"); decisions below are OpenCode's picks against the research recommendations.

<domain>
## Phase Boundary

A labelled native `<select>` switches themes live via `data-theme`, with `#theme/<key>` as the only state: push per switch, Back-coherent, pre-paint cold load, canonicalised unknown keys, and a page-private parser that never touches the shared `parseHash`. Choosing an option flips `data-theme` on `<html>` on the already-rendered page with no reload, no DOM re-render and no scroll or focus jump, and typed form values survive. Every committed switch pushes exactly one entry; Back/Forward walks the visited themes with the select following; `popstate` is the only hash listener and nothing is stored in localStorage. Cold load applies before first paint with no history writes; unknown/malformed cold keys are canonicalised; a `file://` history throw never blocks the visual switch. The shared `parseHash` in `reader.mjs` is unchanged and all 25 pre-existing artifacts stay byte-identical. With JS disabled the page renders the explicit default theme and the switcher is hidden with a `<noscript>` note.

Requirement in scope: THEME-12 (.planning/REQUIREMENTS.md). Depends on Phase 18 (the page and its baked theme blocks). **UI hint: yes** → UI-SPEC required. Cross-cutting: zero deps; page-private parser; one history owner; push per change (replace only to seed/canonicalise); no localStorage; no `hashchange`.

</domain>

<decisions>
## Implementation Decisions

### Pre-paint mechanics
- **D-01:** A tiny render-blocking head script runs before the stylesheet: it reads `location.hash`, validates the key against an allowlist already baked into the page, and sets `document.documentElement.dataset.theme` when valid. It performs **no history writes** and is wrapped in try/catch: any failure leaves the baked default (`<html data-theme="<default>">`) in place.
- **D-02:** The baked `<html>` carries the default theme attribute, so no-JS and script-failure both render the default theme with zero flash.

### Select behaviour
- **D-03:** The select is labelled (`Theme`), lists all 21 themes in manifest order, sits at the top of the page (sticky while scrolling), and keeps focus after a change. Its value is the visible theme name.
- **D-04:** Following the repo's established controls pattern, the select is rendered `hidden`; the switcher script unhides it only after verifying its wiring. With JS off it stays hidden and a `<noscript>` note explains that the default theme is shown and switching needs JavaScript. No fake/dead control is ever visible.

### Canonicalisation & guards
- **D-05:** Allowlist = the baked option values (a Map/set), never a selector built from the hash. Edge hashes are invalid: `#theme/` (empty key), `#theme/<key>/<extra>` (extra segments), non-exact casing. On **cold load only**, an invalid explicit hash is canonicalised with `replaceState` to the clean page URL (no hash) showing the default; a cold no-hash URL stays clean. **Never** write history during `popstate`.
- **D-06:** All `history.pushState`/`replaceState` calls are guarded (try/catch) so `file://` throws can never block the visual `data-theme` switch; the select still follows Back/Forward via the `popstate` listener.
- **D-07:** `parseThemeHash` is page-private; the shared `parseHash` in `reader.mjs` is untouched, and the page listens only to `popstate` (no `hashchange`).

### Proof strategy
- **D-08:** Browser UAT rows (recorded in SUMMARY): cold valid key, cold invalid key (canonicalised), live switch (DOM identity via mutation sentinel, `scrollY` unchanged, typed input value survives), Back/Forward with select following, instrumented popstate-only proof, `file://` switch with history throwing but visual applying, JS-off default with hidden select + noscript note, 320 px layout, focus ring, native `color-scheme`. First-paint filmstrip belongs to Phase 20's acceptance.
- **D-09:** Script-text unit invariants: exactly one `popstate` listener, zero `localStorage`, zero `hashchange`, allowlist lookup (never hash interpolation), guarded history calls, select options equal `themeEntries`.

### OpenCode's Discretion
- Exact head-script allowlist embedding form (option values read from DOM at head time vs a serialized key array) within D-01/D-05.
- Sticky offset/background styling within the Phase 19 UI-SPEC.
- Exact canonicalisation call (`replaceState` URL form) within D-05's clean-URL rule and the exact noscript copy.
- UAT harness details per STATE tooling notes (plain HTTP server).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 19 — goal, success criteria 1–5, cross-cutting constraints, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — THEME-12 text
- `.planning/phases/16-theme-engine-token-contract/16-CONTEXT.md`, `.planning/phases/17-the-21-authored-theme-definitions/17-CONTEXT.md`, `.planning/phases/18-theme-preview-page-ui-kit/18-CONTEXT.md` (+ shipped code/data once executed)
- `.planning/research/SUMMARY.md` (open decision table rows 1–14: default theme, push per switch, unknown-key policy, canonical URL rule) / `STACK.md` / `ARCHITECTURE.md` / `PITFALLS.md` (hash untrusted, FOWT, two history writers)
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate, tooling notes (HTTP server for routing tests)

### Codebase
- `scripts/lib/reader.mjs` — the shared `parseHash` that must stay untouched; existing popstate conventions
- `scripts/lib/themes.mjs` (Phase 16) / `theme-preview.html` renderer (Phase 18) / `scripts/lib/artifacts.mjs`
- `scripts/lib/render.mjs` `CLIENT_JS` — history-seeding and guarded patterns precedent (v1.3 router)
- `scripts/lib/*.test.mjs` conventions

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- v1.3's router history conventions (push-on-open, guarded back, seed on cold load, popstate-only) as the behavioural template for `#theme`.
- Components filter's controls-hidden-until-wired pattern (D-04).
- `themeEntries` (Phase 16) for option generation; `renderThemeCss` for `data-theme` blocks.

### Established Patterns
- Progressive enhancement: static markup complete; script reveals controls and enhances.
- One listener (`popstate`), no `hashchange`; no push during popstate.
- Deterministic generated script text; unit invariants on the text + browser UAT for behaviour.

### Integration Points
- `theme-preview.html` renderer emits the select, noscript note, head script and switcher script; `#theme` routing is page-private (shared `parseHash` untouched).
- `catalogue.json`/`components.json` stay byte-identical; only `theme-preview.html` (and root `index.html` hero link from Phase 18) change.

</code_context>

<specifics>
## Specific Ideas

- URL = select = visible page at all times is the honesty contract; the only writes are push-on-user-switch and cold-load canonicalisation.
- The head script exists solely to kill the first-paint flash; everything else waits for the body script.

</specifics>

<deferred>
## Deferred Ideas

- localStorage persistence (anti-feature, out of scope).
- URL state for other controls (CATL-22 concerns components filter, v2).
- Live token editor (THEME-14 v2).

</deferred>

---

*Phase: 19-Theme Switcher Route & History*
*Context gathered: 2026-12-07*
