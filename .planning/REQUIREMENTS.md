# Requirements: kracked_designs

**Defined:** 2026-12-06
**Core Value:** Anyone (human or AI) landing on the repo can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for milestone v1.1 Catalogue Depth. Each maps to roadmap phases (numbering continues from v1.0: phases start at 5).

### Public Catalogue Data

- [x] **CATL-11**: A public `catalogue.json` at the site root is generated from `mockups.json` for AI/tooling consumption, with a versioned envelope (`schemaVersion`, `baseUrl`, `counts`, `componentsUrl`), all 22 entries including the seed with its `status`, resolved relative `url`/`previewUrl`/`readme`/`themePage` per entry and page, internal `note` fields excluded, and deterministic bytes with no timestamps
- [x] **GEN-01**: `generate` renders every generated artifact (root `index.html`, `catalogue.json`, per-theme pages, component index outputs) through one artifact map, and `generate --check` byte-compares all of them, reporting stale, missing, and orphaned artifacts by expected-set scan

### Per-Theme Pages

- [x] **CATL-10**: Every live theme has a generated `<folder>/variants.html` page listing all its variants default-first (label, variant, Default badge, palette/tags/prompt), with Preview deep links reusing the `#/<folder>/<page>` hash grammar, direct Open links, and a README link — requiring no JavaScript and containing no iframes; the seed theme has none
- [x] **CATL-15**: Root catalogue cards for multi-page themes link from their page-count badge to that theme's variant page

### Component Index

- [x] **CATL-12**: A cross-theme component index is generated as `components.json` (machine) and `components.html` (human) from one parse of the README `CMP-0N` tables (table and numbered-list formats) and HTML `data-component`/`data-ui-component` hooks on manifest pages, with namespaced keys, raw ids preserved verbatim, deduped occurrences, honest match status (`matched`/`readme-only`/`html-only`/`ambiguous`), and per-theme coverage reported as data — without editing any mockup or inventing ids
- [x] **VAL-01**: `validate` fails loudly on component parse corruption (duplicate CMP ids within a theme, unparseable CMP rows, CMP tokens present but parsing to zero) while reporting pre-existing coverage gaps (CMP-less themes, unmatched hooks) as data, not warnings, so `validate --strict` stays green on the frozen corpus

### Authoring Workflow

- [x] **WORK-10**: `node scripts/catalog.mjs add` records a new theme or a new variant page of an existing theme — flags and `--prompt-file` first, explicit `--reconstructed`/`--verbatim` provenance, disk-derived `pages[]`/`references[]`, duplicate id/folder/page refused, validated-before-write atomic manifest update, `--dry-run`/`--json` supported, and never auto-generates or commits
- [x] **WORK-11**: `node scripts/catalog.mjs scaffold` generates a house-format README skeleton for a new theme from disk-derived data (exact `> "prompt"` + reconstructed-marker contract, zero example CMP rows, greppable `TODO(author):` holes, refuses to clobber without `--force`), and `validate --strict` fails on unresolved scaffold markers so placeholders cannot pass as documentation

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Catalogue Extras

- **CATL-13**: Before/after comparison between a reference image and the resulting mockup
- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline
- **CATL-16**: An `llms.txt` (or equivalent) pointer file for AI crawlers
- **CATL-17**: Flat filtering/search on `components.html` and a `componentCount` in `catalogue.json`
- **CATL-18**: CMP backfill for the CMP-less themes (`harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`) as author content

### Authoring Workflow

- **WORK-12**: A prompt-formula helper that assembles a prompt from the root README's phrase table

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| New mockups / design exploration | The author generates mockups elsewhere; this repo curates them |
| Bundlers, frameworks, or npm dependencies | Zero-dep stock-Node constraint carried from v1.0; regex/tag-scan parsers suffice |
| CI build/deploy step | Pages serves committed artifacts as-is; `--check` is the local gate |
| Editing mockup HTML (incl. adding `data-component` hooks) | Mockups are frozen artefacts; the index reconciles hooks as-found and flags mismatches |
| Fuzzy or numeric-suffix component joins | Provably wrong on this corpus (yumeroom UI offsets, wipeout `COMP-` ≠ `CMP-`); exact-token/slug joins or honest non-joins only |
| Verbatim `mockups.json` dump as the public endpoint | Would leak internal `note` fields and freeze the internal schema as a public contract |
| Renumbering or inventing CMP ids | CMP ids are append-only author identifiers; gaps are reported, not repaired by the indexer |
| Interactive-only authoring wizard | Flags/`--prompt-file` must work non-interactively (PowerShell quoting, future CI); TTY prompts are gap-fill only |
| Auto-running `generate` or committing from `add` | Authoring writes sources; generation and commits stay explicit, reviewable steps |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CATL-11 | Phase 5 | Complete |
| GEN-01 | Phase 5 | Complete |
| CATL-10 | Phase 6 | Complete |
| CATL-15 | Phase 6 | Complete |
| CATL-12 | Phase 7 | Complete |
| VAL-01 | Phase 7 | Complete |
| WORK-10 | Phase 8 | Complete |
| WORK-11 | Phase 8 | Complete |

**Coverage:**
- v1 requirements: 8 total
- Mapped to phases: 8
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-06*
*Last updated: 2026-12-06 after v1.1 definition*
