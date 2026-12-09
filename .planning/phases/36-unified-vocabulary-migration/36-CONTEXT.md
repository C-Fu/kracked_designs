# Phase 36: Unified Vocabulary Migration - Context

**Gathered:** 2026-12-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Every generated HTML artifact declares and uses only the theme engine's `--kd-*` vocabulary under the `pageTheme` policy, with the accent role split documented and enforced, and the migration landed as attributable, per-step self-consistent deltas. All four private `:root` palettes are deleted; the reader drawer inherits its page block; the six light themes stay legible; fixed-count pins get successors; the byte-baseline test is excluded from interim gates while expected red, with exactly one final re-record at Phase 38.

Requirements in scope: THEME-13, THEME-16, THEME-17 (.planning/REQUIREMENTS.md). **UI hint: yes** → UI-SPEC required. Depends on nothing in v2.2 (first phase; builds on the shipped v2.1 engine).

</domain>

<decisions>
## Implementation Decisions

### Literal exceptions
- **D-01:** Exactly four documented literal exceptions survive: `--c`/`--cell-color` per-item data aliases, the `::backdrop` scrim `rgba(6,8,10,.66)`, the neutral viewer stage `#0a0c0e`, and the white iframe base. Everything else becomes theme-relative, including hard-coded `#0e1013` ink labels, `#b8ff66` accents, toast `cssText` colours, `color-mix` operands, and `::selection` (accent background, background-coloured text).

### Radius & fonts on chrome
- **D-02:** Per-theme radius and font tokens apply to page chrome and the reader. The viewer stage keeps `12px` and fullscreen `0` as literals (they frame the mockup, not the site).

### Migration steps
- **D-03:** M1 → M2 → M3 in fixed order, each its own commit/step with a ledger row and a reviewed `git diff --stat`: M1 page token blocks emitted everywhere (`renderPageThemeCss`, three call sites, variants `data-theme` unconditional, no renames); M2 reader palette deleted and `READER_CSS` renamed; M3 variants → components → render renames, legacy blocks + `html{color-scheme:dark}` deleted, final repo-wide grep gate. `generate --check` is 26/26 at every step with `catalogue.json`/`components.json` byte-identical.

### Light-theme proof
- **D-04:** For all six light themes, recompute the page-pair contrast from the emitted blocks using the engine's own math; capture one screenshot per page type (root, one variants page, components, theme-preview) under the two brightest light themes; console-clean browser UAT.

### OpenCode's Discretion
- Exact `color-mix()` operand rewrites and the toast's final style source within D-01.
- The ledger table's exact columns in the SUMMARY and the grep gate's exact pattern.
- Selection styling details within D-01.
- Screenshot capture harness details per STATE tooling notes.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `.planning/ROADMAP.md` § Phase 36 — goal, criteria 1–5, plans M1–M3, UI hint
- `.planning/REQUIREMENTS.md` — THEME-13/16/17
- `.planning/research/SUMMARY.md` + STACK/ARCHITECTURE/PITFALLS (v2.2)
- `.planning/PROJECT.md`, `.planning/STATE.md`
- Code: `scripts/lib/render.mjs`, `reader.mjs`, `components.mjs`, `variants.mjs`, `themes.mjs`, `artifacts.mjs`, and the `*.test.mjs` pins being succeeded

</canonical_refs>

<code_context>
## Existing Code Insights

- Four private `:root` palettes to delete (render/reader/components/variants), each emitted twice per page.
- Reader CSS is emitted after the theme slice → a reader-side `:root` fallback would poison the cascade; inherit instead.
- `--accent` today is the badge while `--accent-2` is links+focus: the role split is many-to-many and needs a ledger, not a rename.
- The engine's `renderThemeCss` already emits complete `--kd-*` blocks; `pageTheme` threading exists from v2.1.
- Fixed-count pins: single `:root` per page, variants `data-theme`, reduce/print/forced-colors lists.

</code_context>

<specifics>
## Specific Ideas

- The ledger is the review artefact: every renamed role row (legacy name → uses → new token) plus the step where it changed.
- Light themes are the honesty test: dark-assumption literals are the failure mode users notice last but suffer most.

</specifics>

<deferred>
## Deferred Ideas

- Curvature (Phase 37).
- Final baseline re-record (Phase 38 acceptance).

</deferred>

---

*Phase: 36-Unified Vocabulary Migration*
*Context gathered: 2026-12-09*
