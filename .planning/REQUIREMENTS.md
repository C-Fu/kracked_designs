# Requirements: kracked_designs

**Defined:** 2026-12-08
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v2.0 Completion. Each maps to roadmap phases (numbering continues from v1.4: phases start at 21).

### Catalogue Extras

- [x] **CATL-13**: Before/after comparison between a reference image and the resulting mockup
- [x] **CATL-16**: An `llms.txt` (or equivalent) pointer file for AI crawlers
- [x] **CATL-18**: CMP backfill for the CMP-less themes (`harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`) as author content
- [x] **CATL-22**: URL-synced filter state on `components.html` (shareable filtered views)

### Reader & Rendering Extras

- [x] **READ-04**: A table-of-contents nav inside the drawer for long READMEs
- [x] **READ-05**: Search within the opened README
- [x] **REND-04**: Broader CommonMark coverage (nested emphasis, reference links, HTML blocks) beyond the house subset

### Authoring Workflow

- [x] **WORK-12**: A prompt-formula helper that assembles a prompt from the root README's phrase table

### Theme Extras

- [x] **THEME-14**: A live token editor on the preview page
- [x] **THEME-15**: Contrast badges (per-pair ratios shown as UI, beyond the blocking gate)

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline
- **THEME-13**: Retrofit the root catalogue/reader pages onto the theme engine's token vocabulary

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| CATL-14 self-hosted assets | Heavy asset copying; deliberately dropped from this milestone's "all" scope |
| THEME-13 catalogue retrofit | Changes the catalogue's core rendering; deliberately dropped from this milestone's "all" scope |
| Editing mockup HTML | Frozen artefacts since v1.0; CATL-18 backfill edits READMEs only |
| Bundlers, frameworks, or npm dependencies | Zero-dep stock-Node constraint carried from v1.0 |
| CI build/deploy step | Pages serves committed artifacts as-is; `--check` is the local gate |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CATL-13 | Phase 21 | Complete |
| CATL-16 | Phase 22 | Complete |
| CATL-18 | Phase 21 | Complete |
| CATL-22 | Phase 26 | Complete |
| READ-04 | Phase 23 | Complete |
| READ-05 | Phase 23 | Complete |
| REND-04 | Phase 25 | Complete |
| WORK-12 | Phase 27 | Complete |
| THEME-14 | Phase 24 | Complete |
| THEME-15 | Phase 22 | Complete |

**Coverage:**
- v1 requirements: 10 total
- Mapped to phases: 10
- Unmapped: 0

---
*Requirements defined: 2026-12-08*
*Last updated: 2026-12-08 after v2.0 roadmap creation*
