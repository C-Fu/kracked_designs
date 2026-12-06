# Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

A visitor landing on the root catalogue can reach the Component index and any theme's variants page in one click from the hero or the theme's own card — no scrolling, searching, or URL-guessing, with or without JavaScript. Concretely, in the generated root `index.html` (scripts/lib/render.mjs): the hero nav links "Component index" → `components.html` and "Browse themes" → `#grid`; every live theme card (21; seed excluded) carries a variants anchor to `<folder>/variants.html` with a "1 page" / "N pages" count label and a theme-named `aria-label`, as a sibling of — never inside — the card's main link; the same links appear in the `<noscript>` list. Regeneration changes exactly one artifact (`index.html`, confined to hero-nav, card-meta, and noscript hunks): baked data, inline client script, and hash-routing behaviour are untouched, `components.json` and all 21 `variants.html` files stay byte-identical, and `generate --check` is clean.

Requirements in scope: CATL-19, CATL-20 (.planning/REQUIREMENTS.md). Depends on Phase 9 (sequential landing keeps each step's diff to one artifact; targets already exist since v1.1). **UI hint: yes** — a UI-SPEC is required before planning (step 3a.5). Cross-cutting: zero npm deps, stock Node only; no new files/modules/artifacts — plain server-rendered anchors in existing slots; mockup HTML frozen; retired 3-badge pins replaced by exactly-21/seed-absent/outside-main-link/singular-copy invariants in the same change (PITFALLS P13).

</domain>

<decisions>
## Implementation Decisions

### Nav labels & order
- **D-01:** Hero labels are exactly **"Component index"** (matching the `components.html` H1 verbatim — destination-true information scent) and **"Browse themes"** (targeting `#grid`). No counts in labels.
- **D-02:** Both links append at the **end** of the existing hero nav (after "Seeds & reference index") — existing order untouched, minimal diff.

### Card anchor styling
- **D-03:** Variants anchors use the catalogue's link treatment: `--accent-2` colour with hover/focus underline, like other catalogue links. This also resolves the Phase 6 UI-review warning direction (badge anchors were dim + permanently underlined, off-convention).
- **D-04:** Treatment is **uniform across all 21 live cards**; only the count label differs ("1 page" singular vs "N pages"). No muted tier for single-page themes.

### #grid target safety
- **D-05:** "Browse themes" is a plain `href="#grid"` anchor (the existing `<main id="grid">`); `CLIENT_JS` and the hash router are not modified. Safety is proven at runtime over a real local HTTP server (not the hash-stripping in-app preview shim — see STATE.md tooling notes): cold-load with `#grid`, viewer open via `#/<folder>/<page>` then Close, and Back behaviour all verified live in addition to static checks. `parseHash` treats `grid` as an unknown folder (null → viewer closed), which is the safe degradation.

### Noscript parity
- **D-06:** The `<noscript>` per-theme list gains a "Variants" link to `<folder>/variants.html` **alongside** the existing per-page links (page links stay — they are the no-JS direct-access path). All hero/card links are plain server-rendered anchors, so the JS-off page presents the same entry points.

### OpenCode's Discretion
- Exact CSS class/rule placement for the anchor treatment within existing root style locks (UI-SPEC will pin tokens; keep within declared design tokens).
- Precise `<noscript>` markup placement of the added Variants link within each theme `<li>`.
- Runtime verification harness details for D-05 (temporary static server + browser checks), following STATE.md tooling notes.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` — Phase 10 goal, success criteria 1–3, cross-cutting constraints, **UI hint: yes**
- `.planning/REQUIREMENTS.md` — CATL-19 and CATL-20 text
- `.planning/research/SUMMARY.md` — resolved contradictions applying here: count label (not the word "Variants") + theme-named `aria-label`; hero Themes → `#grid` with honest "Browse themes" label, no new artifact
- `.planning/research/FEATURES.md` — information-scent/label-matching rationale; `"Component index"` must match destination H1; badge count-copy contract
- `.planning/research/PITFALLS.md` — P6 (router copy-paste collisions), P7 (Themes hero dead end: no landing page exists; `#grid` is the in-scope target, router-collision runtime test required), P8 (card anchor rules: outside `.card-main`, seed excluded, singular copy, `aria-label`, noscript twin), P13 (byte confinement: nav/card/noscript hunks only)
- `.planning/research/ARCHITECTURE.md` — integration: template-string-only root changes; target safety by construction (shared live predicate between `renderCatalogue` and `expectedArtifacts`); no `baked()`/`CLIENT_JS`/router changes
- `.planning/milestones/v1.1-phases/06-per-theme-variant-pages/06-UI-REVIEW.md` — Phase 6 warnings this phase resolves directionally (badge anchors off-convention dim/underlined)
- `.planning/PROJECT.md` — constraints (zero deps, Pages subpath `/kracked_designs/`, offline degradation)
- `.planning/STATE.md` — tooling notes (in-app preview shim strips `location.hash` — serve over HTTP for routing tests), gate definitions

### Codebase (root catalogue generation)
- `scripts/lib/render.mjs` — `renderCatalogue()` hero nav markup, `renderCard()` (`.variants` span currently rendering only for multi-page themes inside `.card-meta`, sibling of `.card-main a`), `renderNoscript()`, baked data + `CLIENT_JS` (must stay untouched)
- `scripts/lib/artifacts.mjs` — expected-artifact live predicate shared with the renderer
- `scripts/lib/render.test.mjs` / `scripts/lib/artifacts.test.mjs` — pins being succeeded (3-badge assertions → 21-anchor invariants)
- `index.html` (repo root) — committed generated catalogue; the only artifact this phase changes

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `.card-meta` slot in `renderCard()`: the variants anchor extends the existing multi-page badge span into an unconditional anchor for all live entries — seed entries are already excluded upstream by the entries filter.
- Hero `<nav>` existing anchor styling (`--accent-2`, dotted underline): new links inherit it with zero new CSS beyond possibly the card-anchor rule.
- Root `#grid` main element already exists — the Browse themes target needs no new markup.

### Established Patterns
- Server-rendered anchors in existing slots; no new artifacts, files, or client JS. Deterministic bytes; `--check` byte-compares the one changed artifact.
- Link safety by construction: renderer and artifact registry share the live predicate (`status !== 'seed' && pages.length > 0`), so every emitted `variants.html` href resolves to a generated file.
- Test-pin succession (PITFALLS P13): retired 3-badge pins replaced by successor invariants (exactly 21, seed absent, outside main link, singular copy) in the same change.

### Integration Points
- Root `index.html` only: hero nav, card-meta, noscript hunks. Baked JSON/`CLIENT_JS`/router untouched (diff-confined).
- Phase 9 baseline: envelope change lands first so this phase's byte-diff stays confined to `index.html`.
- Phase 11 (components filter) is file-disjoint; this phase's `components.html` must stay byte-identical.

</code_context>

<specifics>
## Specific Ideas

- The trigger was first-hand: the author opened the published site and could not find Components or most Variants pages at all (zero root anchors to `components.html`; 18 of 21 `variants.html` unreachable). Every choice above optimizes for that first-visit scan: labels that tell the truth, in the nav he'd already learned, on every card.
- `#grid` safety is a runtime property, not a string property — hence D-05's HTTP proof instead of markup assertions alone.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (A dedicated themes landing page was research-vetoed for v1.2; root→components link is delivered here, closing the Phase 7 UI-review warning. URL-synced filter state is CATL-22 v2.)

</deferred>

---

*Phase: 10-Root Discovery — Hero Nav & Per-Card Variants Links*
*Context gathered: 2026-12-07*
