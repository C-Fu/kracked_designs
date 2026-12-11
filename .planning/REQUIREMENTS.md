# Requirements: kracked_designs

**Defined:** 2026-12-10
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

## v1 Requirements

Requirements for milestone v2.3 Theme Expansion. Each maps to roadmap phases.

### Upcoming Shelf

- [x] **SHELF-01**: A root `planned-themes.json` (schemaVersion 1) records the 16 planned concepts (`submarine_sonar_ui`, `mission_control_ui`, `nuclear_control_ui`, `air_traffic_ui`, `trading_terminal_ui`, `icu_monitor_ui`, `synth_hardware_ui`, `drum_machine_ui`, `watchmaker_ui`, `coffee_bar_ui`, `bookshop_ui`, `botanical_ui`, `system7_ui`, `evangelion_ui`, `steampunk_ui`, `art_deco_ui`) with id, title, subtitle, density, tags, palette and order, and is validated by a pure module with named failures
- [x] **SHELF-02**: One merged shelf model (planned entries ∪ manifest seeds, ordered, seed never duplicated) drives every surface, and each item's status (`Planned` / `Seeded` / `Building`) is derived from the manifest, never stored as a second field
- [x] **SHELF-03**: The root catalogue page renders the shelf section (replacing the current seed note) with concept cards (title, slug, one-line concept, palette swatches, tags, status badge), a legend, an `#upcoming` anchor and per-item anchors, fully server-rendered without JavaScript, with a permanent honest empty state
- [x] **SHELF-04**: A generated `upcoming.html`, registered in the artifact map, renders the full concept list with per-item deep links and is drift-checked byte-for-byte by `generate --check`
- [x] **SHELF-05**: `validate --strict` enforces drain integrity (planned ∩ manifest = ∅, planned ∩ on-disk folders = ∅, unique and convention-valid ids, valid hex palettes, density enum, unique order), and the promotion workflow (mockup + README + manifest + themes entry + planned drain + validate + generate) is documented and checked
- [x] **SHELF-06**: Concept cards on `upcoming.html` show component chips from each theme's inventory
- [x] **SHELF-07**: The shelf shows a promoted-count progress meter and a recently-shipped strip
- [x] **SHELF-08**: `llms.txt` points at `planned-themes.json` and the Upcoming page

### Theme Mockups

Every mockup below must meet the house floor: one self-contained HTML file (Tailwind v3 Play CDN + Google Fonts), `data-component` hooks, at least three stateful behaviours, iframe-safe (no `window.parent`, no `localStorage`, no history writes), usable at 320–360px, zero console errors, a house-format README with a reconciled CMP list, a `mockups.json` entry, and a `themes.json` 10-token set with effects that pass the engine's gates.

- [x] **MOCK-01**: Pilot pair: `abstract_brutalist_ui` is promoted from seed to a live mockup and `submarine_sonar_ui` is authored and promoted from planned; both land with their full catalogue entry and drain the shelf in one atomic commit each
- [x] **MOCK-02**: Enterprise consoles batch: `mission_control_ui`, `nuclear_control_ui`, `air_traffic_ui`, `trading_terminal_ui`, `icu_monitor_ui` each ship under the house floor and are promoted atomically
- [x] **MOCK-03**: Hardware instruments batch: `synth_hardware_ui`, `drum_machine_ui`, `watchmaker_ui` ship under the house floor and are promoted atomically
- [x] **MOCK-04**: Consumer/editorial batch: `coffee_bar_ui`, `bookshop_ui`, `botanical_ui` ship under the house floor, with their light-theme contrast proven, and are promoted atomically
- [x] **MOCK-05**: Retro/period batch: `system7_ui`, `evangelion_ui`, `steampunk_ui`, `art_deco_ui` ship under the house floor and are promoted atomically

### Acceptance

- [x] **ACCEPT-01**: The full gate is green (`validate --strict` 0 errors/0 warnings, `generate --check` all 44 artifacts up to date, full test suite pass) and exactly one attributed `KD_RECORD_BASELINE=1` re-record matches a pre-written attribution table, with changed vs new artifacts classified and the 21 pre-existing variants pages proven unchanged
- [x] **ACCEPT-02**: Browser UAT over plain HTTP (desktop + mobile, light + dark themes, iframe preview, open-in-new-tab, JS-off shelf, zero console errors) passes, and the prose counts in `PROJECT.md` and the READMEs are updated to the post-v2.3 reality

## v2 Requirements

Deferred to future release. Tracked but not in the current roadmap.

### Shelf

- **SHELF-09**: Public `planned.json` artifact for machine consumption (deliberately not touching `catalogue.json`'s frozen 1.1 envelope)
- **SHELF-10**: Shelf search/filter once the list is large enough to need it
- **SHELF-11**: Staged "Building" drafts with partial mockups
- **SHELF-12**: Palette-driven mini compositions as card artwork beyond flat swatches

### Catalogue

- **CATL-14**: Self-hosted asset copy for fully offline previews
- **EFFECT-06**: Honor `prefers-reduced-motion` and retire the pause-control workaround

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Iframe previews or AI-generated screenshots of unbuilt themes | Nothing exists to preview; a fake preview is dishonest and defeats the "planned" status |
| Voting / notify-me / comments on planned themes | Needs a backend; this is a static site |
| Dates, ETAs or release promises on the shelf | The shelf is derived from the manifest, not a schedule |
| A second status field in `planned-themes.json` | Status is derived from the manifest; two sources would drift |
| Planned entries inside `mockups.json` or `themes.json` | Both are exact-shape contracts (folder parity, live-set coverage); a not-yet-real theme would break validated invariants |
| Auto-promotion inside `generate` | Promotion is a reviewed commit, not a build side effect |
| Hiding the shelf when empty | An honest empty state is part of the surface contract |
| Embedding reference media in the shelf | Bandwidth and honesty: link to it, don't inline it |
| Upgrading any mockup's Tailwind CDN (v3 → v4) | Existing mockups are non-destructive; v4 changes `tailwind.config` semantics |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| SHELF-01 | Phase 39 | Complete |
| SHELF-02 | Phase 39 | Complete |
| SHELF-03 | Phase 40 | Complete |
| SHELF-04 | Phase 40 | Complete |
| SHELF-05 | Phase 39 | Complete |
| SHELF-06 | Phase 40 | Complete |
| SHELF-07 | Phase 40 | Complete |
| SHELF-08 | Phase 40 | Complete |
| MOCK-01 | Phase 41 | Complete |
| MOCK-02 | Phase 42 | Complete |
| MOCK-03 | Phase 43 | Complete |
| MOCK-04 | Phase 44 | Complete |
| MOCK-05 | Phase 45 | Complete |
| ACCEPT-01 | Phase 46 | Complete |
| ACCEPT-02 | Phase 46 | Complete |

**Coverage:**
- v1 requirements: 15 total
- Mapped to phases: 15
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-10*
*Last updated: 2026-12-10 after roadmap creation (Phases 39–46)*
