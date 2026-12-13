# Phase 49: Discovery & Contract Tests - Context

**Gathered:** 2026-12-13
**Status:** Ready for planning

<domain>
## Phase Boundary

The atlas becomes discoverable from the root page (hero nav) and from `llms.txt`, and its renderer contract is pinned so drift, non-determinism, engine-parity drift or missing no-JS content fails the suite. No atlas rendering changes, no new atlas features, and no byte-baseline re-record (Phase 50).

</domain>

<decisions>
## Implementation Decisions

### Discovery Links
- The root hero nav gains one link labelled "Design atlas", placed directly after "Theme preview" (user choice) so the generated-page links stay grouped before the in-page anchors.
- `llms.txt` points at the atlas with one line under `## Pages`, in the existing house format beside `theme-preview.html`.
- No other link surfaces in this phase (README, components page stay untouched) - ATLAS-06 names only the hero nav and `llms.txt`.

### Contract Pin
- The renderer output is pinned as a committed fixture of per-theme card digests (not a duplicate of the whole atlas page), so a content change fails by theme name.
- The pin never updates silently: re-pinning is an explicit, documented command recorded in the failure message.
- Determinism stays pinned by the existing permutation test (double render, reversed theme map, reversed manifest) - it already satisfies success criterion 3.
- Engine parity and no-JS completeness stay pinned by the existing Phase 48 tests; the plan maps each success criterion to a test first and adds tests only for real gaps.

### Decided autonomously
- [Discovery Links] Q: "How does llms.txt point at the atlas?" - Selected: "One line under `## Pages` in the house format, beside theme-preview.html" (reversible technical - one text line, edited any time)
- [Discovery Links] Q: "Any other link surfaces?" - Selected: "No - hero nav and llms.txt only" (reversible technical - links can be added later)
- [Contract Pin] Q: "What shape is the renderer pin?" - Selected: "Committed per-theme card digest fixture with an explicit re-pin, failing by theme name" (reversible technical - fixture is regenerated, nothing depends on it)
- [Contract Pin] Q: "What does it pin?" - Selected: "Each card's rendered content for the real manifest, not a full-page duplicate" (reversible technical - same fixture)
- [Determinism] Q: "New permutations?" - Selected: "No - the existing permutation test covers criterion 3" (reversible technical - test-only change)
- [Engine Parity & No-JS] Q: "New tests?" - Selected: "Map each criterion to the existing 21 tests first; add only for real gaps" (reversible technical - test-only change)

### Claude's Discretion
- The digest format, fixture file name, and re-pin command ergonomics.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/atlas.mjs` (`renderAtlasPage`) and `scripts/lib/atlas.test.mjs` (21 tests, already covering determinism, engine parity and no-JS completeness from Phase 48).
- `scripts/lib/render.mjs` (root page renderer - the hero nav is rendered around line 554) and `scripts/lib/artifacts.mjs` (generated-artifact map; `atlas.html` already registered).
- `scripts/lib/themes.mjs` (MATRIX, contrastRatio, tokens) and `scripts/lib/fixtures/artifact-baseline.json` as the committed-fixture precedent.

### Established Patterns
- Generated artifacts plus `generate --check` drift detection; `node:test` with engine-derived assertions and count pins; fixtures under `scripts/lib/fixtures/`; `llms.txt` maintained by hand in house format.

### Integration Points
- `index.html` hero nav (regenerated from `render.mjs`), `llms.txt`, `atlas.html`, and the test-suite count pins.

</code_context>

<specifics>
## Specific Ideas

- The atlas page already carries its title and meta description ("Design-system atlas - kracked_designs"); discovery work is the nav link and `llms.txt` only.
- The user chose the nav label "Design atlas" and the position after "Theme preview".

</specifics>

<deferred>
## Deferred Ideas

- Byte-baseline re-record and acceptance gate (Phase 50).

</deferred>
