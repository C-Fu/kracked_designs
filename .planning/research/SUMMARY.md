# Project Research Summary

**Project:** kracked_designs — v1.1 Catalogue Depth (CATL-10/11/12, WORK-10/11)
**Domain:** Static generated GitHub Pages catalogue (delta on shipped v1.0)
**Researched:** 2026-12-06
**Confidence:** HIGH for repo-grounded facts; MEDIUM for ecosystem conventions (see Confidence)

## Executive Summary

v1.1 adds depth, not a new architecture: `mockups.json` stays the only hand-edited source,
pure libs transform it (plus read-only README/HTML scans for CATL-12), `catalog.mjs generate`
writes committed artifacts, and Pages branch deploy from `master`/(root) serves them unchanged —
zero npm deps, stock Node `.mjs`, no CI build, frozen mockup HTML, all-relative links for the
`/kracked_designs/` subpath, preserved throughout. The cross-cutting prerequisite is turning
v1.0's one-file drift gate into an artifact registry: `generate` renders every artifact first,
then writes all or byte-compares all (`generate --check`: stale, missing, **and orphan** by
expected-set scan), deterministically, with no timestamps or absolute paths.
The main risks are not rendering but truth: CMP/hook parsing and identity reconciliation
(CATL-12), link resolution one directory deeper (CATL-10), the public JSON contract (CATL-11),
and safe manifest mutation plus honest skeletons (WORK-10/11) — each has a named mitigation below.

## Resolved Disagreements — Frozen Choices

| # | Conflict | Decision (rejected alternative) | Rationale (one line) |
|---|----------|---------------------------------|----------------------|
| 1 | Theme-page location | **`<folder>/variants.html`** per live theme (21; seed: none) — reject `themes/<folder>.html` | Sibling links (`README.md`, page files, `../index.html#/<folder>/<page>`) are trivially relative and validator-clean; never `index.html`, which *is* the frozen mockup. |
| 2 | Component-index validator | **Error-only parse-integrity findings** (`duplicate-cmp`, `unparseable-row`, CMP-tokens-parse-to-zero) + `DOCS-02` scaffold-marker error; **no coverage findings** — reject both "no new findings" (STACK) and ARCH's warn set | Silent data loss/corruption must fail loudly, while pre-existing frozen-HTML coverage gaps are descriptive data in `coverage` — warns would break strict-green today (0 errors/0 warnings) and train authors to ignore the gate. |
| 3 | `catalogue.json` seeds + envelope | **Include all 22 entries incl. seed** (`pages:[]`, `readme:null`, `themePage:null`); envelope `{schemaVersion, catalogue, baseUrl, generatedFrom, counts, componentsUrl, mockups[]}`; `note` excluded — reject bare-array/`site` variants and verbatim `mockups.json` dumps | Data layer must be complete and status-filterable without publishing internal notes or tying the public contract to the internal schema. |
| 4 | Authoring CLI home | **`scripts/catalog.mjs add` + `scaffold` subcommands**, pure helpers in `scripts/lib/author.mjs` — reject standalone `scripts/author.mjs` | One discoverable CLI reusing `parseArgs`, exit codes 0/1/2, `loadManifest` and shape validation; `reorganize.mjs` is a one-off-migration precedent, not the recurring workflow. |
| 5 | Theme-page content | Static variant listing only (label/variant/Default badge/palette/tags/prompt, Preview + Open ↗ + README links, no script, no iframes) — reject ARCH's embedded component sections/`#cmp-01` anchors | Keeps CATL-10 independent of CATL-12 and theme pages drift-free on README edits; components live only in `components.{json,html}`. |
| 6 | Manifest write style | Whole-file `JSON.stringify(·,null,2)+"\n"` via tmp-file + rename, validated before write — reject targeted text insertion as primary | ARCH verified today's file round-trips byte-identically (28,572 bytes), so this is diff-clean, atomic, and reuses `validateManifestShape`; round-trip test stays in phase. |

## Key Findings

### Stack Additions (no new npm dependencies, at any version)

| Addition | Choice |
|----------|--------|
| Hosting (unchanged) | Pages branch deploy `master`/(root) + `.nojekyll` — every new artifact is a static file at a predictable repo-relative path. |
| Artifact registry | `collectOutputs(manifest, index)` in the generator returning ordered `[{path, content}]`; `generate` writes/checks **all**: `index.html`, `catalogue.json`, `<folder>/variants.html` ×21, `components.json`, `components.html`. Orphan scan: expected-set vs marker-bearing files (root set + `variants.html` in manifest-listed folders). |
| CATL-11 builder | New pure `scripts/lib/catalogue.mjs` (`buildCatalogue`, one shared `toPublicEntry`/`orderedPages` projection also feeding `baked()`), JSON.stringify 2-space + LF. No `fetch` from catalogue JS (breaks `file://`); baked JSON stays in-page. |
| CATL-12 parsers | New pure `scripts/lib/components.mjs`: section-scoped line parsers + tag-scan hook extraction (below). No markdown/HTML parser, no globber. |
| WORK helpers | `scripts/lib/author.mjs` pure `derivePages`/`buildEntry`/`renderReadmeSkeleton`; `catalog.mjs` gains `add`/`scaffold`, `parseArgs` `multiple:true` for `--tag`/`--palette` (verified on this machine), `node:readline/promises` only when `stdin.isTTY`, optional `structuredClone`. Floor stays Node ≥18.11; verified v26.13.1. |
| Tests | `node:test` + `node:assert/strict` (zero deps): `catalogue.test.mjs`, `components.test.mjs`, `author.test.mjs`, extended determinism + link-resolution tests. |

### Feature Table Stakes

**CATL-10 — variant pages:** one `<folder>/variants.html` per live theme incl. single-page
themes (uniform URL; seed excluded), default-first order, Default badge, theme header from
manifest (title/subtitle/density/palette/tags/prompt text), per-variant Preview via shipped
hash grammar (`../index.html#/<folder>/<page>`) + direct Open ↗ + README link, back-links,
zero JS required, no iframes, not registered in `pages[]`. Root card links to it via the
existing "N pages" badge (multi-page themes only: `first_order_ui`, `yumeroom_ui`, `wipeout_ui`).

**CATL-11 — `catalogue.json`:** root committed file at `/kracked_designs/catalogue.json`;
envelope above with `counts:{themes:22, live:21, seed:1, pages:25}` (today), `baseUrl` the
only absolute URL; per entry whitelist superset of v1.0 `baked()` — `id, folder, title,
subtitle, density, tags, palette, prompt, prompt_reconstructed, references, order, status,
readme, themePage, pages[{path,label,variant,default,url,previewUrl}]` where `url` is
repo-relative (`wipeout_ui/dark-mode.html`) and `previewUrl` reuses hash grammar
(`#/wipeout_ui` default, `#/<folder>/<path>` otherwise). Deterministic bytes, no timestamp,
linked from root hero nav + root README.

**CATL-12 — component index:** `components.json` (machine) + `components.html` (human; HTML
not Markdown — `.nojekyll` serves `.md` raw), one parse → two renderings, linked from root nav.
Keys namespaced `<folder>#<sourceId>` with raw id verbatim (`CMP-01`, `COMP-01`, `UI-02`,
kebab slug); records carry name, full description (decorative/kit-only caveats preserved),
`readme`, deduped `occurrences[{page,attribute,value}]`, honest match status
(`matched|readme-only|html-only|ambiguous`), per-theme `coverage` (CMP-less themes, unmatched
hooks named — never claimed complete). Parsers must handle: 18 table-format READMEs + gundam's
numbered-list format; three hook dialects (`data-component` gundam/wipeout, `data-ui-component`
+ `data-component-id`/`-role` yumeroom) on manifest pages only, via tag-scan excluding
CSS/prose/`[data-…="…"]`-selector false positives. Reconcile by exact CMP token or verbatim slug
mention only — never numeric-suffix joins (yumeroom UI numbers provably offset vs README;
wipeout `COMP-` ≠ `CMP-`). No mockup edits, no invented CMP ids, no forced backfill in this feature.

**WORK-10/11 — authoring (`catalog.mjs add`/`scaffold`):** flags primary (`--folder --title
--subtitle --density --tag… --palette… --page --label --prompt|--prompt-file`, mutually
exclusive; prompt-file preferred under PowerShell 5.1 quoting), `--dry-run`, `--json`, TTY
prompts only as gap-fill. Handles **both** new theme (entry + skeleton-if-missing; seed via
`--status seed`) and new variant page in an existing folder (exactly-one-default preserved,
`--default` flips atomically). Derived fields from disk (`pages[]` from folder-root `*.html`,
`references[]`, `order=max+1`); duplicate id/folder/page refused; `--force` is the only
overwrite path. Skeleton emits the exact house contract (import `HOUSE_SECTIONS`/
`RECONSTRUCTED_MARKER` constants — never retype), zero CMP data rows (header + TODO comment,
no phantom index entries), `TODO(author):` holes, and fails `validate --strict` on scaffold
markers (`DOCS-02`) until filled. Prints next commands; never auto-generates or commits.

**Defer:** `llms.txt` (P3), name-similarity clusters + flat filter on `components.html`,
`componentCount` in `catalogue.json`, prompt-formula helper, font prefill, sibling-theme
footer nav, copy-prompt button on variant pages. **Anti-features:** N-iframe grids, verbatim
manifest dumps, query-param "APIs", fuzzy/numeric joins, renumbering ids, per-artifact
`--check` commands, interactive-only wizards, auto-running `generate`+commit.

### Architecture Approach

Sources (`mockups.json`, READMEs, frozen pages) → pure libs (`manifest`, `catalogue`,
`components` parsers/collector, `render`, `author`, `validate`) → `catalog.mjs`
(validate/generate/add/scaffold; only writer of outputs, `author` paths write sources only) →
committed artifacts. `validate` = source truth (gains only Decision-2 error findings);
`generate --check` = output freshness over the full artifact map. Key parser facts: scope to
the validator's existing Key-Features heading regex, stop at next `##`; table rows via anchored
regex greedy to the **final** pipe — never `split('|')` (live descriptions contain unescaped
pipes); strip `\r`; hooks via `/<[^>]+>/g` tag-scan then attribute regex inside the tag;
manifest pages only; one shared seed/live visibility policy for all artifacts.

## Critical Pitfalls / Watch-Outs

1. **Artifact sprawl on a one-file gate** — registry + set-equality `--check` (incl. orphans) lands *first*; render all strings before writing any.
2. **One level deeper breaks every link** — single `relHref(fromDir,…)` helper, never leading `/`; generator test resolves every `href`/`src` from its own directory and asserts each preview target exists in `pages[]` (closes the viewer's silent page-0 fallback).
3. **`catalogue.json` as accidental contract** — whitelist mapper, own `schemaVersion:1` independent of manifest's, preserve `prompt_reconstructed`, exclude `note`, no timestamps/absolute entry URLs, golden-fixture test.
4. **Parser brittleness** — dual README formats, section scoping (gundam Visual-table CMP mentions are phantoms), pipe-safe rows, per-theme count snapshots from the real corpus.
5. **False identity joins** — composite keys, raw ids as data never keys, exact-token/slug joins only; yumeroom scramble + wipeout `COMP-` are mandatory refusal fixtures. CMP ids are append-only.
6. **Unsafe authoring** — validate-before-write, tmp+rename, explicit provenance (`--reconstructed|--verbatim`, no silent default), `--prompt-file` normalised (BOM/CRLF/single-line), path-traversal/single-segment `<subject>_ui` enforcement, never clobber READMEs or edit mockups.

## Implications for Roadmap

### Phase 1 — Artifact Registry + `catalogue.json` (CATL-11 foundation)
**Delivers:** `collectOutputs` map, multi-artifact `generate`/`--check` with orphan reporting (over `index.html` + `catalogue.json`), `catalogue.mjs` projection, shared visibility/`serialiseManifest` helpers. **Avoids:** Pitfalls 1, 3, 9.

### Phase 2 — Per-Theme Variant Pages (CATL-10)
**Delivers:** `renderThemePage`, 21 `<folder>/variants.html`, `relHref` + link-resolution test, multi-page badge links. Independent of CATL-12 given Decision 5. **Avoids:** Pitfall 2.

### Phase 3 — Component Index (CATL-12)
**Delivers:** `components.mjs` parsers/collector, `components.json`/`components.html`, Decision-2 validator errors, coverage reporting, corpus fixtures (gundam list, pipe rows, CMP-less ×3, yumeroom/wipeout refusals). **Avoids:** Pitfalls 4, 5, 6.

### Phase 4 — Authoring CLI (WORK-10/11)
**Delivers:** `catalog.mjs add`/`scaffold` + `lib/author.mjs`, atomic manifest writes, `DOCS-02` scaffold gate. Lands last: it must emit formats Phases 1–3 already defined and dogfood their gates. **Avoids:** Pitfalls 7, 8.

**Ordering rationale:** registry/schema freeze precedes everything built on it (FEATURES+PITFALLS order); ARCH's components-before-theme-pages follows from its rejected embedded-components design. CATL-11 and CATL-12 parsers are module-independent but share the one artifact map and JSON conventions.

### Research Flags
- **Needs deeper planning research:** Phase 3 only — fixture-driven join-precedence details within the frozen rules above (no new tech research; parsers are regex/tag-scan on stock Node).
- **Standard patterns (skip research-phase):** Phases 1, 2, 4 — established v1.0 patterns (pure renderers, byte-compare gate, `parseArgs` CLI) extended mechanically.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | No new deps; built-ins verified executing locally (Node v26.13.1); corpus shapes inspected directly. |
| Features | HIGH (local) / MEDIUM (ecosystem) | Paths, hash grammar, schema anchored in shipped v1.0 artifacts; envelope/scaffolder conventions generic. |
| Architecture | HIGH (existing) / MEDIUM (forward) | Pipeline read from `scripts/`; README/HTML counts verified today but hand-authored content drifts. |
| Pitfalls | HIGH | Every hazard instantiated in the current corpus (pipes, UI scramble, `COMP-`, CMP-less themes). |

**Overall confidence:** HIGH

### Gaps / Open Decisions for Requirements & Roadmap
- Freeze Decision-3 field names (`themePage` vs `variantsUrl`, `previewUrl` default form) in requirements before Phase 1; additive-only within `schemaVersion:1`.
- Orphan policy detail: `--check` must report; confirm `generate` may prune only marker-bearing `variants.html` in manifest-listed folders (announced, never unmarked files).
- CMP numbering gaps + CMP backfill for `harry_potter_moodboard_ui`/`metro_ui`/`shoes_ui`: deferred author content task; revisit warn-level findings only after backfill.
- Verify in phase: parser counts against golden snapshots (not hard-coded trust), byte-identical manifest round-trip, `draft`-status handling if ever introduced.

## Sources
- `.planning/research/STACK.md`, `FEATURES.md`, `ARCHITECTURE.md`, `PITFALLS.md` (2026-12-06; delta research on shipped v1.0, HIGH local grounding)
- `.planning/PROJECT.md` (v1.1 goals/constraints); shipped `mockups.json`, `scripts/lib/{manifest,render,validate}.mjs`, `scripts/catalog.mjs`
- Corpus census: 22 entries (21 live + 1 seed), 25 pages; 18 CMP themes (table ×17 + gundam list), 3 CMP-less; hooks in 3 files/3 dialects
