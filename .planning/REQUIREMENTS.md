# Requirements: kracked_designs

**Defined:** 2026-12-07
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v1.2 Discovery. Each maps to roadmap phases (numbering continues from v1.1: phases start at 9).

### Catalogue Discovery

- [ ] **CATL-19**: A visitor on the generated root `index.html` can open the Component index (`components.html`, hero label matching the destination H1) and jump to the theme card grid ("Browse themes" → `#grid`) from the hero nav, with no scrolling or searching required and both links present in the no-JavaScript markup; no new landing-page artifact is created
- [ ] **CATL-20**: Every live theme card (21; seed excluded) carries a variants anchor to `<folder>/variants.html` with a count label ("1 page" / "N pages") and a theme-named `aria-label`, as a sibling of — never inside — the card's main link, so any theme's variants page is one click from its card

### Component Findability

- [ ] **CATL-17**: A visitor on `components.html` can filter the 203 records live per keystroke — token-AND text search over structured fields (name-or-sourceId fallback, key, raw ids, theme, status; html-only records with no name remain findable by key/raw id), a theme facet offering only the 18 sections bearing records, and a status facet — with an always-visible polite live result count, an empty state echoing active constraints with a Clear action, zero-result theme sections auto-hidden, the full server-rendered list intact with JavaScript disabled, and focus never moved by filtering (except rescue to the search box if the focused row hides)
- [ ] **CATL-21**: `catalogue.json`'s envelope `counts` carries `componentCount`, additively appended last under the frozen `schemaVersion` `"1.0"` (recorded decision; escape hatch documented if publication happens first), threaded from the same single parse as `components.json` so it always equals `components.json`'s component total (203 today), pinned by a cross-artifact equality test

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

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| New root themes landing page / 26th artifact | Research consensus: honest "Browse themes" → `#grid` for v1.2; a landing page must join the artifact registry + orphan scan on its own merits |
| `schemaVersion` bump for `componentCount` | Additive `counts` field under frozen `"1.0"` is unanimous research consensus; bumping the shared `PUBLIC_SCHEMA_VERSION` constant would silently re-version `components.json` |
| Description-body text search | Structured-field haystack only (name/key/raw ids/theme/status); description matching is an explicit deferred decision (default OUT) |
| URL-synced filter state | Deferred differentiator (CATL-22); filter is ephemeral client state in v1.2 |
| Root cross-search (one search spanning catalogue + components) | Considered and rejected in questioning; root search stays catalogue-scoped, components get their own filter |
| Editing mockup HTML | Frozen artefacts since v1.0; all v1.2 surfaces are generated siblings/root/component pages |
| Bundlers, frameworks, or npm dependencies | Zero-dep stock-Node constraint carried from v1.0; the filter is one inline classic script |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CATL-19 | Phase 9 | Pending |
| CATL-20 | Phase 9 | Pending |
| CATL-17 | Phase 10 | Pending |
| CATL-21 | Phase 10 | Pending |

**Coverage:**
- v1 requirements: 4 total
- Mapped to phases: 4 (proposed — confirmed when the roadmap is approved)
- Unmapped: 0

---
*Requirements defined: 2026-12-07*
*Last updated: 2026-12-07 after v1.2 definition*
