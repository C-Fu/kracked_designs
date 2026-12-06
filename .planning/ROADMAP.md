# Roadmap: kracked_designs

**Created:** 2026-12-05
**Updated:** 2026-12-06 — v1.1 Catalogue Depth roadmap created

## Overview

Turn a loose pile of single-file HTML mockups into a curated, documented, live-previewable catalogue on GitHub Pages.

**Core value:** Anyone — human or AI — can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click.

## Milestones

- [x] **v1.0 — Curated Catalogue** — Shipped 2026-12-05. 4 phases, 14 plans, 30/30 requirements. [Archive](milestones/v1.0-ROADMAP.md) · [Audit](v1.0-MILESTONE-AUDIT.md)
- [ ] **v1.1 — Catalogue Depth** — In progress. 4 phases (5–8), 8 requirements. Make the shipped catalogue browsable by theme variant, consumable as data, and searchable by component — and make adding the next mockup a one-command job.

### v1.1 Overview

v1.1 adds depth, not a new architecture: `mockups.json` stays the only hand-edited source, pure stock-Node libs transform it (plus read-only README/HTML scans for the component index), `catalog.mjs generate` writes committed artifacts, and GitHub Pages branch deploy from `master`/`(root)` serves them unchanged. The cross-cutting prerequisite is an artifact registry: `generate` renders every artifact through one map and `generate --check` byte-compares all of them — stale, missing, and orphaned — deterministically, with no timestamps or absolute paths. Hard constraints carried through every phase: zero npm dependencies (stock Node `.mjs` only), no CI build (generated artifacts are committed and served as-is), frozen mockup HTML (never edited, only read), relative links only (the site lives under the `/kracked_designs/` subpath), and the seed theme excluded from live theme pages but included status-flagged in `catalogue.json`.

## Phases

- [x] **Phase 5: Artifact Registry & Public Catalogue Data** - One artifact map drives every generated file, and AI/tooling can fetch a deterministic public `catalogue.json` (completed 2026-12-06)
- [x] **Phase 6: Per-Theme Variant Pages** - Every live theme has a static page listing all its variants with working deep links, reachable from the root catalogue (completed 2026-12-06)
- [x] **Phase 7: Component Index** - Components are searchable cross-theme in machine and human form, reconciled honestly from READMEs and HTML hooks without editing any mockup (completed 2026-12-06)
- [x] **Phase 8: Authoring Workflow** - Adding a mockup is a scripted, validated, non-interactive job: `add` updates the manifest and `scaffold` emits a house-format README skeleton (completed 2026-12-06)

## Phase Details

### Phase 5: Artifact Registry & Public Catalogue Data
**Goal**: AI and tooling can consume the whole catalogue as one deterministic public data file, and no generated artifact can silently drift from the manifest.
**Depends on**: Phase 4 (v1.0 shipped)
**Plans**: 2 plans, 2 waves
- [x] 05-01 (Wave 1): Tracer — catalogue builder + artifact registry + CLI rewiring → committed `catalogue.json` through the artifact map, `index.html` byte-identical
- [x] 05-02 (Wave 2, blocked on Wave 1): D-16 test expansion (builder units + registry/CLI integration) + final phase gate

**Cross-cutting constraints:**
- Zero npm dependencies, stock Node only; deterministic bytes, no timestamps; internal `note`/`order`/`references` never in `catalogue.json`; root `index.html` SHA-256 `BB113874…97029` unchanged through the refactor (D-17)
**Requirements**: CATL-11, GEN-01
**Success Criteria** (what must be TRUE):
  1. Fetching the committed root `catalogue.json` on Pages returns a versioned envelope (`schemaVersion`, `baseUrl`, `counts`, `componentsUrl`) carrying all 22 entries — including the seed flagged with its `status` and empty `pages` — with resolved relative `url`/`previewUrl`/`readme`/`themePage` per entry, no internal `note` fields, and no timestamps; re-running `generate` reproduces byte-identical bytes
  2. `generate` renders every artifact (at this phase: root `index.html` and `catalogue.json`) through one artifact map, and `generate --check` byte-compares all of them, exiting non-zero and naming the artifact when one is stale, missing, or orphaned (present on disk but not in the expected set)
  3. Editing `mockups.json` without regenerating makes `generate --check` fail; running `generate` makes it pass again — with zero npm dependencies and no CI build step, the committed artifacts being exactly what Pages serves
  4. Every URL inside `catalogue.json` entries is repo-relative (no leading `/`, working under the `/kracked_designs/` subpath); the only absolute URL is the envelope `baseUrl`

### Phase 6: Per-Theme Variant Pages
**Goal**: A visitor who wants "all versions of this theme" lands on one static listing per theme and can jump into any variant's live preview in one click.
**Depends on**: Phase 5
**Plans**: 2 plans, 2 waves
- [x] 06-01 (Wave 1): Tracer — variants renderer + registry expansion → 21 live `<folder>/variants.html` through the artifact map, CATL-15 badge anchors in root `index.html`, `catalogue.json` byte-identical
- [x] 06-02 (Wave 2, blocked on Wave 1): Variants test expansion (21/seed, no-script/no-iframe, link resolution, default-first, badge rule, CSS locks) + final phase gate

**Cross-cutting constraints:**
- Zero npm dependencies, stock Node only; generated variants pages contain no `<script>` and no `<iframe>`; Preview links are exactly `../index.html#/<folder>/<page>`; no mockup HTML modified; root `index.html` changes only in the three multi-page badge lines (D-08), `catalogue.json` bytes unchanged
**Requirements**: CATL-10, CATL-15
**Success Criteria** (what must be TRUE):
  1. Each of the 21 live themes has a committed `<folder>/variants.html` served by Pages (single-page themes included, for a uniform URL); the seed theme has none
  2. Each variants listing shows every variant of its theme default-first, with label, variant name, Default badge, and palette/tags/prompt, and works with JavaScript disabled — it contains no iframes and requires no script
  3. Every variant row offers a Preview deep link reusing the shipped `#/<folder>/<page>` hash grammar (opening that exact mockup in the root viewer), a direct Open link to the mockup file, and a link to the theme README — all relative, all resolving to real files
  4. On the root catalogue, the page-count badge of each multi-page theme (e.g. `first_order_ui`, `yumeroom_ui`, `wipeout_ui`) links to that theme's `variants.html`
  5. No mockup HTML file is modified by this phase (frozen artefacts; the new listings are generated siblings, never a replacement `index.html`)
**UI hint**: yes

### Phase 7: Component Index
**Goal**: Anyone looking for "a component like X" can find it across all themes — as data for AI/tooling and as a browsable human listing — with an honest picture of what is and isn't documented.
**Depends on**: Phase 5 (independent of Phase 6 content; both consume the artifact registry)
**Plans**: 2 plans, 2 waves
- [x] 07-01 (Wave 1): Tracer — components parser/builder + both renderers + registry expansion + corruption-only validation → committed `components.json` + `components.html` (203 records) through the artifact map, `catalogue.json`/`index.html` byte-identical
- [x] 07-02 (Wave 2, blocked on Wave 1): D-12 fixture expansion (both formats, refusals, ambiguity, corruption trio, renderer/registry integration) + final phase gate
**Cross-cutting constraints:**
- Zero npm dependencies, stock Node only; one corpus parse feeds JSON, HTML, and validation; deterministic bytes (no timestamps, no locale collation)
- `validate --strict` stays green on the frozen corpus (corruption-only `COMPONENT-01/02/03` errors; gaps are data); `catalogue.json` SHA-256 `E5C1B24B…85B13` and `index.html` bytes unchanged; no mockup HTML or theme README modified
**Requirements**: CATL-12, VAL-01
**Success Criteria** (what must be TRUE):
  1. Committed `components.json` and `components.html` exist, are produced by one parse of the README `CMP-0N` tables (table and numbered-list formats) and the `data-component`/`data-ui-component` hooks on manifest-listed HTML files only, and `generate --check` covers both like every other artifact
  2. Every indexed occurrence carries a namespaced key (`<folder>#<sourceId>`), preserves its raw id verbatim, and is deduped; each record carries an honest match status (`matched` / `readme-only` / `html-only` / `ambiguous`) with per-theme coverage reported as data, naming CMP-less themes and unmatched hooks rather than claiming completeness
  3. `validate` fails loudly on component parse corruption (duplicate CMP ids within a theme, unparseable CMP rows, CMP tokens present but parsing to zero), while `validate --strict` stays green on the frozen corpus because pre-existing coverage gaps are reported as data, not warnings
  4. No mockup HTML is edited and no component id is invented, renumbered, or fuzzy-joined (exact CMP token or verbatim slug joins only; known refusal cases such as offset numbering and `COMP-` ≠ `CMP-` stay honestly unmatched)
**UI hint**: yes

### Phase 8: Authoring Workflow
**Goal**: Adding the next mockup is a one-command, scriptable job that writes honest sources — and generation and commits stay deliberate, reviewable steps the author runs afterwards.
**Depends on**: Phases 5–7 (the formats it emits — manifest entry, README skeleton, catalogue/variant/component artifacts — are defined by the earlier phases)
**Plans**: TBD
**Requirements**: WORK-10, WORK-11
**Success Criteria** (what must be TRUE):
  1. `node scripts/catalog.mjs add` records a new theme or a new variant page of an existing theme from flags/`--prompt-file` with explicit `--reconstructed`/`--verbatim` provenance, is validated before it writes (atomic manifest update), refuses duplicate id/folder/page, supports `--dry-run` and `--json`, works non-interactively under PowerShell 5.1, and never auto-generates or commits
  2. The entry `add` writes is disk-derived (`pages[]`/`references[]` from the folder on disk, exactly-one-default preserved for variant pages), so the manifest cannot claim files that do not exist
  3. `node scripts/catalog.mjs scaffold` generates a house-format README skeleton for a new theme from disk-derived data — exact `> "prompt"` blockquote plus reconstructed-marker contract, zero example CMP rows, greppable `TODO(author):` holes where author content belongs — and refuses to overwrite an existing README without `--force`
  4. `validate --strict` fails on unresolved scaffold markers, so a skeleton cannot pass as documentation; once the `TODO(author):` holes are filled, validation passes and the usual `generate` + `generate --check` flow picks the new theme up in the catalogue, its variant page, and the component index
  5. Neither subcommand edits any existing mockup HTML, adds npm dependencies, or requires a CI build — everything runs on stock Node against committed files

## Coverage

### v1.1 requirements (8/8 mapped)

| Requirement | Phase | Title |
|-------------|-------|-------|
| CATL-11 | Phase 5 | Public `catalogue.json` generated from `mockups.json` |
| GEN-01 | Phase 5 | One artifact map for `generate` / `generate --check` (stale, missing, orphaned) |
| CATL-10 | Phase 6 | Per-theme `<folder>/variants.html` listings |
| CATL-15 | Phase 6 | Multi-page root cards link to the theme's variant page |
| CATL-12 | Phase 7 | Cross-theme component index (`components.json` + `components.html`) |
| VAL-01 | Phase 7 | `validate` parse-integrity errors; coverage gaps as data |
| WORK-10 | Phase 8 | `catalog.mjs add` — scripted manifest update |
| WORK-11 | Phase 8 | `catalog.mjs scaffold` — house-format README skeleton + strict gate |

**Coverage:** 8/8 v1 requirements mapped to exactly one phase · 0 orphans · 0 duplicates. v2 requirements (CATL-13, CATL-14, CATL-16, CATL-17, CATL-18, WORK-12) are not in this roadmap.

**Ordering rationale:** The artifact registry and the public JSON contract freeze first (Phase 5) because every later artifact is rendered and drift-checked through them. Variant pages (Phase 6) deepen link resolution one directory down. The component index (Phase 7) is module-independent of Phase 6 but shares the registry and JSON conventions, and its parser fixtures are the one area needing deeper planning research. The authoring CLI lands last (Phase 8) because it must emit the formats Phases 5–7 define and dogfood their gates.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 5. Artifact Registry & Public Catalogue Data | 2/2 | Complete    | 2026-12-06 |
| 6. Per-Theme Variant Pages | 2/2 | Complete    | 2026-12-06 |
| 7. Component Index | 2/2 | Complete    | 2026-12-06 |
| 8. Authoring Workflow | 2/2 | Complete    | 2026-12-06 |

---

_For current project status, see `.planning/STATE.md`_
