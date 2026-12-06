# Phase 7: Component Index - Patterns

**Mapped:** 2026-12-07 (pattern-mapper role, inline — see 07-RESEARCH.md header note)
**Inputs:** 07-CONTEXT.md (D-01..D-12), 07-RESEARCH.md (frozen parser/join/registry rules)

Closest analog per file to create/modify. Rule throughout: copy the analog's shape, change only what RESEARCH froze.

## `scripts/lib/components.mjs` (NEW) — analogs: `catalogue.mjs` (builder/JSON) + `variants.mjs` (HTML) + `manifest.mjs` (loader)

- **JSON envelope literal (whitelist, insertion order = file format)** — copy `catalogue.mjs:61-77` shape: `buildCatalogue` returns `{schemaVersion: PUBLIC_SCHEMA_VERSION, baseUrl: BASE_URL, counts: {...}, componentsUrl: 'components.json', entries}` and `renderCatalogueJson` is `` `${JSON.stringify(buildCatalogue(manifest), null, 2)}\n` ``. Phase 7: internal index carries `themeTitles`/`readmePresent`; `renderComponentsJson(index)` constructs the explicit literal `{schemaVersion, baseUrl, counts, coverage, components}` (importing `PUBLIC_SCHEMA_VERSION`/`BASE_URL` from `./catalogue.mjs` — single source) and stringifies identically.
- **Pure builder over in-memory input, no fs/clock** — copy `buildCatalogue(manifest)` discipline (explicit per-entry literals; internal fields never spread). Phase 7 builder input is `(manifest, corpus)`; corpus texts are the only corpus-derived values that can reach output, through the frozen record literal `{key, folder, sourceId, rawIds, name, description, status, sources}`.
- **Async loader split** — copy `manifest.mjs` `loadManifest(rootDir)` shape (async `readFile`/`join`, throw-or-null contract decided by caller policy): `loadComponentCorpus(rootDir, manifest)` reads `<folder>/README.md` + manifest pages (`pagePath(entry, page)` keys), non-seed only, missing → `null`.
- **HTML renderer structure** — copy `variants.mjs:11-140`: exported CSS string constant (`VARIANTS_CSS` → `COMPONENTS_CSS`, root `:root` tokens verbatim), pure template builder, `esc()` on every interpolation, `<!-- ${GENERATED_MARK} … -->` comment, trailing LF, `\u2014` entity style for em-dashes in template literals (`variants.mjs:102,126`).

## `scripts/lib/artifacts.mjs` (modify) — analog: its own variants closure entries

- Current expansion pattern to extend (lines 38-45): roots first, then themed entries `{path, render: (m) => renderVariantsPage(m, entry)}`. Phase 7 inserts `{path: 'components.json', render: (m) => renderComponentsJson(index)}` and the `components.html` twin after `catalogue.json`, closing over the validated index param. `ROOT_GENERATED_NAMES` (lines 26-31) already lists both names — scan code untouched. `checkArtifacts`/`writeArtifacts` untouched (already generic over `{path, render}`).

## `scripts/lib/validate.mjs` (modify) — analog: existing `check*` functions + `finding()` (line 27)

- Each check is `async function checkX(rootDir, manifest, findings)` pushing `finding(level, code, message, path)`; `collectFindings` (lines 420-459) sequences them and derives summary counts. Phase 7 adds `checkComponents` in the same shape (error-level `COMPONENT-01/02/03` only) and a `componentsChecked` summary counter.
- Loose-root site to generalize: lines 147-151 (name-gated marker check with duplicated literal) → marker-based skip for any root html, importing `GENERATED_MARK` from `./render.mjs` (drop the literal).

## `scripts/catalog.mjs` (modify, generate branch only) — analog: lines 118-142

- Insert corpus load + index build between `loadManifest` and `expectedArtifacts(manifest, index)`; `--check` and write paths otherwise byte-identical logic. USAGE/header prose gains `components.json`/`components.html` (same prose-only touch Phase 6 made for variants).

## Tests — analogs: `variants.test.mjs` (dedicated module suite), `validate.test.mjs` `makeTree` temp trees, `artifacts.test.mjs` CLI temp-root test

- New `scripts/lib/components.test.mjs`: inline string fixtures for parsers/builder/renderers (no disk), `mkdtemp` temp trees only for `loadComponentCorpus`/`collectFindings`/CLI integration — house `node:test` + `node:assert/strict` style, `Get-FileHash`-free (Buffer compares).
- `artifacts.test.mjs` updates mirror 06-01 Task 3 exactly in kind: expected-set list (+2 root paths, fixture-index render loop), CLI root listing (+`components.json`, `components.html`), orphan fake-list tests untouched.
