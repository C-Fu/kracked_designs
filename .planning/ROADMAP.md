# Roadmap: kracked_designs

**Created:** 2026-12-05
**Updated:** 2026-12-07 — v1.2 Discovery roadmap created (Phases 9–11)

## Overview

Turn a loose pile of single-file HTML mockups into a curated, documented, live-previewable catalogue on GitHub Pages.

**Core value:** Anyone — human or AI — can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

Full phase detail for shipped milestones lives in the archives linked below; current status is in `.planning/STATE.md` and `.planning/PROJECT.md`.

## Milestones

- ✅ **v1.0 Curated Catalogue** — Phases 1–4 (shipped 2026-12-05)
- ✅ **v1.1 Catalogue Depth** — Phases 5–8 (shipped 2026-12-07)
- 🚧 **v1.2 Discovery** — Phases 9–11 (in progress)

## Phases

<details>
<summary>✅ v1.0 Curated Catalogue (Phases 1–4) — SHIPPED 2026-12-05</summary>

- [x] Phase 1: Foundation & Publishing Plumbing (4 plans)
- [x] Phase 2: Theme Reorganisation (3 plans)
- [x] Phase 3: Documentation & Prompt Formula (3 plans)
- [x] Phase 4: Catalogue, Live Preview & Discovery (4 plans)

Archive: [milestones/v1.0-ROADMAP.md](milestones/v1.0-ROADMAP.md) · [milestones/v1.0-REQUIREMENTS.md](milestones/v1.0-REQUIREMENTS.md) · [v1.0-MILESTONE-AUDIT.md](v1.0-MILESTONE-AUDIT.md)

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

### 🚧 v1.2 Discovery (Phases 9–11) — IN PROGRESS

**Milestone Goal:** From the root page, reach every v1.1 surface in one click — and find any component on `components.html` by typing, without guessing URLs.

- [x] **Phase 9: Envelope — `componentCount` in `catalogue.json`** - Tooling can read the component index size from `catalogue.json` without fetching `components.json`, and the count always agrees with it (completed 2026-12-06)
- [x] **Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links** - From the root hero, open the Component index and jump to the theme grid; from any live theme card, open its variants page in one click (completed 2026-12-06)
- [x] **Phase 11: Components Filter — Live Search on `components.html`** - A visitor can narrow the 203 component records live by text, theme, and status — with the full list intact when JavaScript is disabled (completed 2026-12-06)

## Phase Details

### Phase 9: Envelope — `componentCount` in `catalogue.json`

**Goal**: AI/tooling consumers can see the component index size in `catalogue.json`'s envelope `counts` without fetching `components.json` — and the number can never disagree with the component index it describes.
**Depends on**: Phase 8 (v1.1 shipped)
**Plans**: TBD
**Requirements**: CATL-21
**Success Criteria** (what must be TRUE):
  1. Fetching the committed `catalogue.json` shows `counts.componentCount` appended last under the frozen `schemaVersion` `"1.0"` (no bump; the additive decision and its escape hatch — split per-file constants and bump only catalogue's to `"1.1"`, leaving `components.json` at `"1.0"`, if `catalogue.json` proves already published at plan time — are recorded in PROJECT.md Key Decisions), equal to `components.json`'s component total (203 today; `0` with the key present on an empty corpus)
  2. `componentCount` is threaded from the same single parse as `components.json` in the same generate run — never recounted, never hard-coded — and a cross-artifact equality test pins `catalogue.json`'s `componentCount` to `components.json`'s total (and to its matched + readme-only + html-only + ambiguous sum)
  3. Regenerating changes exactly one artifact (`catalogue.json`, counts block only): `components.json` and all 21 `variants.html` files stay byte-identical, `generate --check` is clean, and `validate --strict` stays green

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; no new files, modules, or artifacts; deterministic LF bytes with no timestamps; the shared `PUBLIC_SCHEMA_VERSION` is not bumped for a catalogue-only field, so `components.json` is never silently re-versioned (PITFALLS P9/P10); every retired exact-keys pin is replaced by its successor invariant in the same change and the suite count does not fall (PITFALLS P13).

### Phase 10: Root Discovery — Hero Nav & Per-Card Variants Links

**Goal**: A visitor landing on the root catalogue can reach the Component index and any theme's variants page in one click from the hero or the theme's own card — no scrolling, searching, or URL-guessing, with or without JavaScript.
**Depends on**: Phase 9 (sequential landing keeps each step's diff to one artifact; the targets already exist since v1.1)
**Plans**: TBD
**Requirements**: CATL-19, CATL-20
**Success Criteria** (what must be TRUE):
  1. The hero nav of the generated root `index.html` — present in the no-JavaScript markup — links "Component index" (label matching the destination H1) to `components.html` and "Browse themes" to `#grid`, both repo-relative so they resolve on Pages under the `/kracked_designs/` subpath and from `file://`; no new landing-page artifact is created, and the `#grid` jump does not break the viewer hash router (deep-link cold-load, Back, and Close still behave)
  2. Every live theme card (21; seed excluded) carries a variants anchor to its `<folder>/variants.html` with a "1 page" / "N pages" count label and a theme-named `aria-label`, as a sibling of — never inside — the card's main link, so activating it navigates to that theme's variants page instead of opening the preview; the same links appear in the `<noscript>` list
  3. Regenerating changes exactly one artifact (`index.html`, confined to hero-nav, card-meta, and noscript hunks): the baked data, inline client script, and hash-routing behaviour are untouched, `components.json` and all 21 `variants.html` files stay byte-identical, and `generate --check` is clean

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; no new files, modules, or artifacts — plain server-rendered anchors in existing slots (PITFALLS P6/P7/P8); mockup HTML stays frozen; the exactly-21/seed-absent/outside-main-link/singular-copy invariants replace the retired 3-badge pins in the same change (PITFALLS P13).

**UI hint**: yes

### Phase 11: Components Filter — Live Search on `components.html`

**Goal**: A visitor on `components.html` can find any of the 203 component records by typing — narrowing the list live by name, key, theme, and status — while a visitor without JavaScript still gets the complete list.
**Depends on**: Phase 10 (file-disjoint from Phases 9–10; lands last so its deliberate invariant inversions are reviewed against an already-green envelope and root baseline)
**Plans**: TBD
**Requirements**: CATL-17
**Success Criteria** (what must be TRUE):
  1. Typing in the search box filters the 203 records live per keystroke by token-AND over structured fields (name — with the sourceId fallback for name-less html-only records, which remain findable by key/raw id — key, theme, status); `readme only` matches `readme-only`, and filtered-out rows are genuinely gone from view, tab order, and the screen-reader tree (not merely visually hidden)
  2. The theme facet offers only the 18 sections bearing records and the status facet offers the literal record statuses; an always-visible polite live count reports the settled result ("N of 203 components shown") without per-keystroke announcement spam, and the server-rendered totals line describing the whole index never changes while filtering
  3. A query matching nothing shows an empty state echoing the active constraints with a Clear action that restores the full list and returns focus to the search box; theme sections with zero visible rows auto-hide while filtering and are restored on clear, without errors on list-less (seed/CMP-less) sections
  4. With JavaScript disabled (or the filter script unable to run), `components.html` still shows the complete server-rendered list and no dead controls (controls appear only once the script has verified its wiring); every control has a real label, and filtering never moves focus while the visitor is typing — focus is rescued to the search box only if the focused row itself hides
  5. Regenerating changes exactly one artifact (`components.html`): `components.json` and all 21 `variants.html` files stay byte-identical (the variants pages remain script-free), the filter toggles existing rows in place with no fetch, no list rebuild, and no history writes, and `generate --check` is clean

**Cross-cutting constraints:** Zero npm dependencies, stock Node only; one small guarded inline script filtering the server-rendered DOM via generator-emitted `data-*` attributes — never `fetch`, baked-JSON re-render, or `innerHTML` (PITFALLS P1/P2/P3/P4/P5/P11/P12); description-body text stays out of the haystack (structured fields only) unless planning records otherwise; the retired script-free pin is replaced by its successor invariant (full list intact, exactly one guarded enhancement script) in the same change, within the existing components CSS locks or a deliberately amended lock (PITFALLS P13).

**UI hint**: yes

## Coverage

### v1.2 requirements (4/4 mapped)

| Requirement | Phase | Title |
|-------------|-------|-------|
| CATL-21 | Phase 9 | `catalogue.json` envelope `counts` carries `componentCount` |
| CATL-19 | Phase 10 | Root hero nav links the Component index and the theme grid |
| CATL-20 | Phase 10 | Every live theme card links its `variants.html` |
| CATL-17 | Phase 11 | Live filter/search on `components.html` (promoted from v2) |

**Coverage:** 4/4 v1 requirements mapped to exactly one phase · 0 orphans · 0 duplicates. v2 requirements (CATL-13, CATL-14, CATL-16, CATL-18, CATL-22, WORK-12) are not in this roadmap.

**Ordering rationale:** The envelope contract settles first (Phase 9) because it is the milestone's only schema decision — additive `counts.componentCount` under the frozen `"1.0"`, with the publish-state escape hatch recorded — and proves the single-parse threading seam while the diff is smallest. Root discovery (Phase 10) bundles the hero links and per-card variants anchors into one file, one artifact, one step. The components filter (Phase 11) is the largest and only genuinely interactive piece and lands last against already-green baselines. The steps are file-disjoint (Phases 9↔11 could swap at no architectural cost), but the roadmap order keeps each `generate --check` failure set — and each regeneration — to exactly one named artifact, with `components.json` and the 21 `variants.html` files byte-identical throughout as the regression proof; the byte-gate (PITFALLS P13) is woven through every phase's verification, not a standalone phase.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 9. Envelope — `componentCount` in `catalogue.json` | 1/1 | Complete    | 2026-12-06 |
| 10. Root Discovery — Hero Nav & Per-Card Variants Links | 1/1 | Complete    | 2026-12-06 |
| 11. Components Filter — Live Search on `components.html` | 2/2 | Complete    | 2026-12-06 |

---

_For current project status, see `.planning/STATE.md`_
