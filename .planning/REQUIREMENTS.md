# Requirements: kracked_designs

**Defined:** 2026-12-13
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

## v1 Requirements

Requirements for milestone v2.4 Design-System Atlas. Each maps to roadmap phases.

### Atlas Surface

- [x] **ATLAS-01**: A root `atlas.html` is generated from `themes.json` + `mockups.json` through the artifact map, registered in the generated-artifact set, and drift-checked byte-for-byte by `generate --check`
- [x] **ATLAS-02**: Each theme card carries its 10 `--kd-*` tokens as hex chips with role labels, plus the theme's palette strip
- [x] **ATLAS-03**: Each card carries the 8-pair contrast mini-matrix with ratios computed by the engine itself (the page ships the engine's own math, never a re-implementation)
- [x] **ATLAS-04**: Each card carries the effect signature, typography stack, radius and density badge; themes appear in manifest order
- [x] **ATLAS-05**: Progressive-enhancement copy buttons per theme copy the CSS block and the design-tokens JSON (W3C DTCG shape); the page is complete and readable with JavaScript off
- [x] **ATLAS-06**: The atlas is reachable from the root hero nav and pointed at by `llms.txt`
- [x] **ATLAS-07**: Contract tests pin the renderer output, determinism under re-render, engine parity for every ratio, and no-JS completeness

### Acceptance

- [x] **ACCEPT-03**: The full gate is green (`validate --strict` 0 errors/0 warnings, `generate --check` up to date, full suite pass) and exactly one attributed byte-baseline re-record matches a pre-written attribution table

## v2 Requirements

Deferred to future release. Tracked but not in the current roadmap.

- **ATLAS-08**: Live filtering/sorting on the atlas (density, effect family, tags)
- **ATLAS-09**: Palette-driven card artwork beyond flat swatches
- **CATL-14**: Self-hosted asset copy for fully offline previews
- **EFFECT-06**: Honor `prefers-reduced-motion` and retire the pause-control workaround

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Planned-but-unbuilt themes on the atlas | They have no token set yet; the Upcoming shelf already covers them |
| A public design-tokens JSON package artifact | The copy buttons cover the need without adding another root contract |
| Merging the atlas into `theme-preview.html` | The preview demonstrates one theme interactively; the atlas compares all themes at once |
| Hand-written token or ratio data in the atlas | Everything must derive from `themes.json` through the engine |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ATLAS-01 | Phase 47 | Complete |
| ATLAS-02 | Phase 47 | Complete |
| ATLAS-03 | Phase 48 | Complete |
| ATLAS-04 | Phase 47 | Complete |
| ATLAS-05 | Phase 48 | Complete |
| ATLAS-06 | Phase 49 | Complete |
| ATLAS-07 | Phase 49 | Complete |
| ACCEPT-03 | Phase 50 | Complete |

**Coverage:**
- v1 requirements: 8 total
- Mapped to phases: 8
- Unmapped: 0

---
*Requirements defined: 2026-12-13*
*Last updated: 2026-12-13 after v2.4 roadmap mapping*
