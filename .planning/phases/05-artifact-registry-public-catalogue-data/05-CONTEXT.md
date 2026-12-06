# Phase 5: Artifact Registry & Public Catalogue Data - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

AI and tooling can consume the whole catalogue as one deterministic public data file (`catalogue.json` at the repo root, generated from `mockups.json`), and no generated artifact can silently drift from the manifest: `generate` renders every artifact (at this phase: root `index.html` and `catalogue.json`) through one artifact map, and `generate --check` byte-compares all of them, exiting non-zero and naming the artifact when one is stale, missing, or orphaned. Zero npm dependencies, no CI build step — the committed artifacts are exactly what GitHub Pages serves.

Requirements in scope: CATL-11, GEN-01 (.planning/REQUIREMENTS.md). Per-theme variant pages (Phase 6), the component index (Phase 7), and the authoring CLI (Phase 8) are out of scope for this phase except where the registry/envelope must anticipate their shapes (D-04, D-16).

</domain>

<decisions>
## Implementation Decisions

### Envelope & versioning
- **D-01:** `schemaVersion` is the string `"1.0"` in the public envelope (not semver `1.0.0`, not bare number `1`). Note the internal `mockups.json` keeps its numeric `schemaVersion: 1` (`scripts/lib/manifest.mjs` SCHEMA_VERSION) — the public string is a separate contract.
- **D-02:** `counts` is `{ entries, live, seeds, pages }` — `entries` is all manifest entries (22 today, seed included), `live`/`seeds` split by status, `pages` is the total manifest-listed pages. No per-density breakdowns in v1.
- **D-03:** `componentsUrl` is the repo-relative string `"components.json"` from this phase on, even though the file is only produced in Phase 7.
- **D-04:** `baseUrl` is exactly `"https://c-fu.github.io/kracked_designs/"` (trailing slash) — the only absolute URL in `catalogue.json`; every URL inside entries is repo-relative with no leading `/` (works under the `/kracked_designs/` subpath).

### Entry & page fields
- **D-05:** Per-entry public fields: `id`, `folder`, `title`, `subtitle`, `density`, `tags`, `palette`, `prompt`, `prompt_reconstructed`, `status`, plus resolved `url`, `previewUrl`, `readme`, `themePage`, and `pages`. Internal-only manifest fields are dropped from the public file: `note` (explicitly required by CATL-11), `order`, and `references`.
- **D-06:** Per-page fields: `path`, `label`, `variant`, `default`, `url`, `previewUrl` (manifest page shape plus resolved links — the same metadata the Phase 6 variant listings need).
- **D-07:** `url` is the direct repo-relative file path `<folder>/<page.path>`; `previewUrl` is the root-viewer deep link. At entry level both refer to the default page.
- **D-08:** `previewUrl` exact form is `"index.html#/<folder>/<page>"` — explicit root file plus the shipped `#/<folder>/<page>` hash grammar (not a bare fragment, not absolute).
- **D-09:** `readme` is `<folder>/README.md`; `themePage` is `<folder>/variants.html` for live themes (the file Phase 6 generates; emitting the resolved path now is consistent with D-03).
- **User-approved recommended defaults (2026-12-06, "Just use recommended answers"):** the seed entry carries `url: null`, `previewUrl: null`, `themePage: null` (explicit nulls, same keys on every entry) with `pages: []`; entry `url`/`previewUrl` resolve via the default page; field naming keeps manifest snake_case `prompt_reconstructed` (matching the baked data in root `index.html`); every entry emits `status` verbatim (`live`/`draft`/`seed`) rather than only the seed. Planner must verify the seed's `readme` against disk (seed folders hold references; if no README exists on disk, apply the same explicit-null rule and document it in the plan).

### Registry & --check
- **D-10:** One artifact map drives both `generate` and `generate --check`: a path + render-function list (`{ path, render }` entries; render functions are pure manifest → string, like `renderCatalogue`). Phase 5 entries: `index.html`, `catalogue.json`.
- **D-11:** Orphan detection scans the known generated locations (root generated files now; `<folder>/variants.html` and `components.*` patterns when Phases 6/7 land). A generated-pattern file on disk that is not in the expected set is an orphan and is named by `--check`. No whole-repo marker scan.
- **D-12:** `--check` lists every stale/missing/orphaned artifact (one line each: path + kind), then hints to run `generate`, and exits 1. Plain `generate` writes all artifacts and reports what it wrote. No `--json` mode for generate in this phase.
- **D-13:** The artifact list is manifest-expanded: a function of the manifest returns the full expected list, so Phase 6 can add one `variants.html` per live theme without changing the generate/--check machinery. The map API is not frozen beyond this shape.

### Determinism & tests
- **D-14:** `catalogue.json` bytes: `JSON.stringify` with 2-space indent, LF line endings, single trailing newline; no timestamps anywhere (success criterion 1). Key order is fixed insertion order chosen by the builder.
- **D-15:** Entries sort by manifest `order`; pages are default-first, then manifest order (same rule as `orderedPages()` in `scripts/lib/render.mjs`). Since `order` is dropped from the public entry (D-05), array position carries display order.
- **D-16:** Tests ship in this phase, using the existing stock-Node suite (`node --test`, `scripts/lib/*.test.mjs`): unit tests for the catalogue builder (envelope shape, 22 entries incl. seed with `status` + empty `pages`, no `note` field anywhere, all entry URLs repo-relative, only absolute URL is `baseUrl`) and for registry check logic (stale/missing/orphaned named, temp-dir based); integration test that generate twice is byte-identical and that editing `mockups.json` without generating makes `--check` fail and `generate` makes it pass again.
- **D-17:** Existing Phase 4 render tests stay green and are preserved as-is; `index.html` output from `generate` must remain byte-identical through the registry refactor. New tests are added alongside, not by rewriting the old ones.

### OpenCode's Discretion
- Exact module/file layout for the new builder and registry (e.g. new `scripts/lib/catalogue.mjs` / `scripts/lib/artifacts.mjs` vs extending `render.mjs`) — follow the existing pure-module pattern in `scripts/lib/` (pure render functions, CLI in `scripts/catalog.mjs` writes).
- Precise `--check`/`generate` console wording beyond D-12's content requirements.
- Internal expected-set scan mechanics for D-11, as long as generated locations only are scanned and orphans are named.
- Fixture design for temp-dir tests, following existing `*.test.mjs` conventions.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap & requirements (this milestone)
- `.planning/ROADMAP.md` — Phase 5 goal, success criteria 1–4 (envelope fields, no `note`/timestamps, byte-identical re-run, one artifact map, orphan naming, repo-relative URLs), and the Phase 6/7 shapes this phase must anticipate
- `.planning/REQUIREMENTS.md` — CATL-11 and GEN-01 requirement text; Out of Scope table (verbatim `mockups.json` dump explicitly rejected; zero deps; no CI build)
- `.planning/PROJECT.md` — project constraints (GitHub Pages from root, zero npm packages, `index.html` naming, `.nojekyll`)
- `.planning/STATE.md` — accumulated decisions (generated-not-handwritten catalogue, seed semantics, hash routing `#/<folder>/<page>`), gate definition (`validate --strict` + `generate --check` + tests), and machine tooling notes (PowerShell quoting, `node scripts/gsd.mjs query` for JSON args)

### Codebase (current generate path)
- `scripts/catalog.mjs` — CLI entry; `generate`/`generate --check` currently hardcode root `index.html` (lines 119–145) — this is what the registry replaces
- `scripts/lib/render.mjs` — `renderCatalogue(manifest)` pure renderer, `baked()` public-ish field selection (already drops `note`/`order`/`references`), `orderedPages()` default-first rule, `pagePath()` POSIX joining
- `scripts/lib/manifest.mjs` — manifest schema (`SCHEMA_VERSION = 1`, statuses `live|draft|seed`, page shape `{path,label,variant,default}`, seed = empty `pages` allowed only for `seed`)
- `scripts/lib/validate.mjs` — validator whose `--strict` gate must stay green; `PENDING_CODES` precedent for honest-gap reporting
- `scripts/lib/render.test.mjs` and sibling `scripts/lib/*.test.mjs` — existing test conventions to preserve (D-17)
- `mockups.json` — source manifest (22 entries, one seed); the only input to generation
- `index.html` (repo root) — committed generated catalogue page; must stay byte-identical through this phase (D-17)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `renderCatalogue()` in `scripts/lib/render.mjs`: pure manifest → string renderer with deterministic output; becomes one entry in the artifact map unchanged.
- `baked(entries)` in `scripts/lib/render.mjs`: already selects the public field subset (drops `note`, `order`, `references`) — the field-selection precedent for `catalogue.json` entries (D-05), including keeping `prompt_reconstructed` snake_case.
- `orderedPages(entry)`: default-first page ordering reused for `catalogue.json` pages (D-15).
- `loadManifest(root)` in `scripts/lib/manifest.mjs`: shape-validated manifest loading; generation must not bypass it.

### Established Patterns
- Pure modules in `scripts/lib/*.mjs` (no writes on import, no CLI), thin CLI in `scripts/catalog.mjs` that writes files. New builder/registry code follows this split.
- Stock Node builtins only (`node:fs/promises`, `node:path` with POSIX normalisation, `node:util.parseArgs`, `node:test`); zero npm dependencies is a hard project constraint.
- Deterministic output is the existing contract: same manifest → byte-identical bytes, which is what makes `--check` a meaningful gate.
- Repo-relative POSIX paths everywhere; never a leading `/` (Pages serves under `/kracked_designs/`).

### Integration Points
- `scripts/catalog.mjs` `generate` command: replace the hardcoded `index.html` write/check block with artifact-map rendering + expected-set comparison.
- Root `catalogue.json`: new committed generated file, served by Pages as-is; produced only by `generate`.
- `validate --strict` and `generate --check` together remain the pre-commit gate (STATE.md); this phase must not break either.
- Phase 6 (`<folder>/variants.html`, CATL-15 badge links) and Phase 7 (`components.json`/`components.html`) plug into the same map via manifest expansion (D-13) and resolve `themePage`/`componentsUrl` paths emitted now (D-03, D-09).

</code_context>

<specifics>
## Specific Ideas

- The public file is a curated projection of the manifest, not a dump: dropping `note` is both a success criterion and an explicit Out-of-Scope rejection of "verbatim `mockups.json` dump as the public endpoint" (.planning/REQUIREMENTS.md).
- Envelope anticipation is deliberate: `componentsUrl: "components.json"` and live `themePage: "<folder>/variants.html"` name files that later phases create, so Phase 5 freezes the URL contract while Phases 6/7 fill the targets.
- User answers during discussion consistently chose the explicit/complete option over minimal ones (full counts shape, manifest+urls page fields, list-all `--check` output, full unit+integration tests).

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Noted for context, already tracked elsewhere: `componentCount` in `catalogue.json` is v2 requirement CATL-17; per-theme variant pages are Phase 6; `components.json` content is Phase 7.)

</deferred>

---

*Phase: 5-Artifact Registry & Public Catalogue Data*
*Context gathered: 2026-12-06*
