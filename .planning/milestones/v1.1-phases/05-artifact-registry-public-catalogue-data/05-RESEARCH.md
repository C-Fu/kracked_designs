# Phase 5: Artifact Registry & Public Catalogue Data - Research

**Researched:** 2026-12-06
**Domain:** Stock-Node artefact generation (`scripts/catalog.mjs generate`), public JSON projection of `mockups.json`, expected-set drift checking
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** `schemaVersion` is the string `"1.0"` in the public envelope (not semver `1.0.0`, not bare number `1`). Note the internal `mockups.json` keeps its numeric `schemaVersion: 1` (`scripts/lib/manifest.mjs` SCHEMA_VERSION) — the public string is a separate contract.
- **D-02:** `counts` is `{ entries, live, seeds, pages }` — `entries` is all manifest entries (22 today, seed included), `live`/`seeds` split by status, `pages` is the total manifest-listed pages. No per-density breakdowns in v1.
- **D-03:** `componentsUrl` is the repo-relative string `"components.json"` from this phase on, even though the file is only produced in Phase 7.
- **D-04:** `baseUrl` is exactly `"https://c-fu.github.io/kracked_designs/"` (trailing slash) — the only absolute URL in `catalogue.json`; every URL inside entries is repo-relative with no leading `/` (works under the `/kracked_designs/` subpath).
- **D-05:** Per-entry public fields: `id`, `folder`, `title`, `subtitle`, `density`, `tags`, `palette`, `prompt`, `prompt_reconstructed`, `status`, plus resolved `url`, `previewUrl`, `readme`, `themePage`, and `pages`. Internal-only manifest fields are dropped from the public file: `note` (explicitly required by CATL-11), `order`, and `references`.
- **D-06:** Per-page fields: `path`, `label`, `variant`, `default`, `url`, `previewUrl` (manifest page shape plus resolved links — the same metadata the Phase 6 variant listings need).
- **D-07:** `url` is the direct repo-relative file path `<folder>/<page.path>`; `previewUrl` is the root-viewer deep link. At entry level both refer to the default page.
- **D-08:** `previewUrl` exact form is `"index.html#/<folder>/<page>"` — explicit root file plus the shipped `#/<folder>/<page>` hash grammar (not a bare fragment, not absolute).
- **D-09:** `readme` is `<folder>/README.md`; `themePage` is `<folder>/variants.html` for live themes (the file Phase 6 generates; emitting the resolved path now is consistent with D-03).
- **User-approved recommended defaults (2026-12-06, "Just use recommended answers"):** the seed entry carries `url: null`, `previewUrl: null`, `themePage: null` (explicit nulls, same keys on every entry) with `pages: []`; entry `url`/`previewUrl` resolve via the default page; field naming keeps manifest snake_case `prompt_reconstructed` (matching the baked data in root `index.html`); every entry emits `status` verbatim (`live`/`draft`/`seed`) rather than only the seed. Planner must verify the seed's `readme` against disk (seed folders hold references; if no README exists on disk, apply the same explicit-null rule and document it in the plan).
- **D-10:** One artifact map drives both `generate` and `generate --check`: a path + render-function list (`{ path, render }` entries; render functions are pure manifest → string, like `renderCatalogue`). Phase 5 entries: `index.html`, `catalogue.json`.
- **D-11:** Orphan detection scans the known generated locations (root generated files now; `<folder>/variants.html` and `components.*` patterns when Phases 6/7 land). A generated-pattern file on disk that is not in the expected set is an orphan and is named by `--check`. No whole-repo marker scan.
- **D-12:** `--check` lists every stale/missing/orphaned artifact (one line each: path + kind), then hints to run `generate`, and exits 1. Plain `generate` writes all artifacts and reports what it wrote. No `--json` mode for generate in this phase.
- **D-13:** The artifact list is manifest-expanded: a function of the manifest returns the full expected list, so Phase 6 can add one `variants.html` per live theme without changing the generate/--check machinery. The map API is not frozen beyond this phase shape.
- **D-14:** `catalogue.json` bytes: `JSON.stringify` with 2-space indent, LF line endings, single trailing newline; no timestamps anywhere (success criterion 1). Key order is fixed insertion order chosen by the builder.
- **D-15:** Entries sort by manifest `order`; pages are default-first, then manifest order (same rule as `orderedPages()` in `scripts/lib/render.mjs`). Since `order` is dropped from the public entry (D-05), array position carries display order.
- **D-16:** Tests ship in this phase, using the existing stock-Node suite (`node --test`, `scripts/lib/*.test.mjs`): unit tests for the catalogue builder (envelope shape, 22 entries incl. seed with `status` + empty `pages`, no `note` field anywhere, all entry URLs repo-relative, only absolute URL is `baseUrl`) and for registry check logic (stale/missing/orphaned named, temp-dir based); integration test that generate twice is byte-identical and that editing `mockups.json` without generating makes `--check` fail and `generate` makes it pass again.
- **D-17:** Existing Phase 4 render tests stay green and are preserved as-is; `index.html` output from `generate` must remain byte-identical through the registry refactor. New tests are added alongside, not by rewriting the old ones.

### OpenCode's Discretion
- Exact module/file layout for the new builder and registry (e.g. new `scripts/lib/catalogue.mjs` / `scripts/lib/artifacts.mjs` vs extending `render.mjs`) — follow the existing pure-module pattern in `scripts/lib/` (pure render functions, CLI in `scripts/catalog.mjs` writes).
- Precise `--check`/`generate` console wording beyond D-12's content requirements.
- Internal expected-set scan mechanics for D-11, as long as generated locations only are scanned and orphans are named.
- Fixture design for temp-dir tests, following existing `*.test.mjs` conventions.

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope. (Noted for context, already tracked elsewhere: `componentCount` in `catalogue.json` is v2 requirement CATL-17; per-theme variant pages are Phase 6; `components.json` content is Phase 7.)
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| CATL-11 | A public `catalogue.json` at the site root is generated from `mockups.json` for AI/tooling consumption, with a versioned envelope (`schemaVersion`, `baseUrl`, `counts`, `componentsUrl`), all 22 entries including the seed with its `status`, resolved relative `url`/`previewUrl`/`readme`/`themePage` per entry and page, internal `note` fields excluded, and deterministic bytes with no timestamps | Builder design in Architecture Patterns (§P1); exact key-order plan (§P1); counts verified against manifest (§Counts); `baked()` → public-field mapping table (§Field mapping) |
| GEN-01 | `generate` renders every generated artifact (root `index.html`, `catalogue.json`, per-theme pages, component index outputs) through one artifact map, and `generate --check` byte-compares all of them, reporting stale, missing, and orphaned artifacts by expected-set scan | Registry design (§P2–P3); exact replacement points in `scripts/catalog.mjs` (§Current flow); bounded orphan scan incl. Phase 6/7 anticipation (§Orphan scan) |
</phase_requirements>

## Summary

Phase 5 is a small, well-bounded refactor plus one new generated file. The current `generate` path is ~27 lines hardcoding a single artifact ([VERIFIED: scripts/catalog.mjs lines 119–145]), and `renderCatalogue`/`baked` in `scripts/lib/render.mjs` already implement the field-selection precedent (drops `note`/`order`/`references`), the default-first page ordering, and deterministic output that D-05/D-06/D-14/D-15 need [VERIFIED: scripts/lib/render.mjs lines 24–34, 89–110]. The new work is: (a) a pure catalogue builder projecting every manifest entry (seed included) into the locked envelope with resolved links, (b) a manifest-expanded artifact map `{path, render}` so `generate` and `generate --check` share one expected set, and (c) a bounded orphan scan over known generated locations only.

Counts verified from the live manifest today: **22 entries = 21 live + 1 seed + 0 draft; 25 pages total** (3 multi-page themes: `first_order_ui`×2, `yumeroom_ui`×2, `wipeout_ui`×3) [VERIFIED: shell `node -e` parse of mockups.json, 2026-12-06]. **Seed README finding (D-05 verification, explicit): `abstract_brutalist_ui/README.md` does NOT exist on disk** — the seed folder contains only `references/` with `abstract-teal-poster.jpg` [VERIFIED: read of `abstract_brutalist_ui/` directory + `fs.existsSync` check, 2026-12-06]. Per the approved default, the seed entry therefore gets `readme: null`. All 21 non-seed entries do have `<folder>/README.md` on disk [VERIFIED: glob `*_ui/README.md` returned 21 files; shell `existsSync` check].

**Primary recommendation:** Add two pure-ish stock-Node modules — `scripts/lib/catalogue.mjs` (`buildCatalogue`/`renderCatalogueJson`, manifest → deterministic string, plus a root-cause fix in `render.mjs` exports only) and `scripts/lib/artifacts.mjs` (`expectedArtifacts(manifest)`, `checkArtifacts(root, artifacts)`, `writeArtifacts(root, artifacts)`) — and replace the hardcoded block in `catalog.mjs` lines 119–145 with a thin CLI loop over the artifact map. Scan orphans using an explicit generated-name pattern list (root `index.html`/`catalogue.json`/`components.json`/`components.html` + per-`*_ui`-folder `variants.html`) from day one, so Phases 6/7 only add expected entries, never scan mechanics.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Public catalogue projection (envelope, entries, resolved links) | Pure lib module `scripts/lib/catalogue.mjs` | — | D-10: render functions are pure manifest → string; same tier as `renderCatalogue` [VERIFIED: render.mjs header lines 9–10] |
| Artifact registry + expected-set computation | Pure lib module `scripts/lib/artifacts.mjs` (`expectedArtifacts(manifest)`) | — | D-13: manifest-expanded list is a pure function of the manifest |
| Drift check (byte-compare + orphan scan) | `scripts/lib/artifacts.mjs` read functions | — | Follows `validate.mjs` precedent: reads disk, returns findings, never writes/logs/exits [VERIFIED: validate.mjs lines 4–5] |
| Writing artifacts, console wording, exit codes | CLI `scripts/catalog.mjs` | `artifacts.mjs` write helper | Established split: "pure modules…, thin CLI…that writes files" [CITED: 05-CONTEXT.md Established Patterns] |
| Manifest parsing/shape validation | `scripts/lib/manifest.mjs` (`loadManifest`) | — | Single schema definition, must not be bypassed [VERIFIED: manifest.mjs lines 1–9, 164–181] |
| Serving `catalogue.json` | GitHub Pages (committed file, branch deploy from root) | — | No CI build step; committed artifact is exactly what Pages serves [CITED: .planning/ROADMAP.md Phase 5 criterion 3] |

## Project Constraints (from AGENTS.md)

- GitHub Pages from repo root, no server/redirects/CI build; Pages URL `https://c-fu.github.io/kracked_designs/` [VERIFIED: AGENTS.md lines 10–18].
- Zero npm packages; scripts run on stock Node.js [VERIFIED: AGENTS.md lines 13, 29–31].
- One theme per folder; mockups named `index.html` [VERIFIED: AGENTS.md lines 14].
- Moves use `git mv` (not triggered this phase — no moves) [VERIFIED: AGENTS.md line 16].
- Frozen mockup HTML never edited for aesthetics — Phase 5 edits no mockup and must not touch `<folder>/index.html` files [VERIFIED: AGENTS.md line 17].
- GSD workflow enforcement: file changes via GSD entry points (`/gsd-execute-phase`), not ad-hoc edits [VERIFIED: AGENTS.md lines 198–209] — applies to execution, not this research file.
- From STACK.md in AGENTS.md: `*.html`/`*.json` are `text eol=lf` [VERIFIED: .gitattributes lines 21, 26]; never hard-code leading `/` paths [CITED: AGENTS.md line 161]; `data-component` is conditional (irrelevant this phase).

## Standard Stack

**No packages to install.** The stack is stock Node builtins only:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js runtime | v26.13.1 on this machine [VERIFIED: `node --version`, 2026-12-06] (floor Node 18 per STACK) | Runs all scripts/tests | Project constraint; all used APIs (`node:test`, `parseArgs`, `fs/promises`) present since 18.x [CITED: AGENTS.md stack lines 153–156] |
| `node:fs/promises` (`readFile`, `writeFile`, `readdir`, `mkdir`, `stat`) | built-in | Read manifest/artifacts, scan known locations, write artifacts | Already used by `catalog.mjs`/`validate.mjs` [VERIFIED: catalog.mjs lines 14–15; validate.mjs lines 12–13] |
| `node:path` (`join`, `dirname`) | built-in | OS-path joining for disk access only | Already the convention; on-disk paths use `join`, stored/emitted paths are POSIX strings [VERIFIED: validate.mjs line 301 POSIX normalisation] |
| `node:util` (`parseArgs`) | built-in | `--check` flag parsing | Existing CLI pattern, keep unchanged [VERIFIED: catalog.mjs lines 94–103] |
| `node:test` + `node:assert/strict` | built-in | Unit/integration tests | 58 existing tests pass on this stack today [VERIFIED: `node --test` over 4 test files, 58 pass / 0 fail, 2026-12-06] |
| `JSON.stringify` / `JSON.parse` | ECMAScript built-in | Deterministic serialisation + manifest parse | D-14 mandates stringify 2-space; verified LF-only output (no CR bytes) in a local run [VERIFIED: shell node run, object stringify contained `\n` separators and `includes('\r') === false`] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:os` (`tmpdir`), `node:fs/promises` `mkdtemp`/`rm` | built-in | Temp-dir fixtures | Existing convention in `validate.test.mjs` lines 79–110 and `moves.test.mjs` lines 27–39 [VERIFIED] |
| `node:child_process` `execFile` (promisified) | built-in | CLI integration tests without shell quoting | Existing convention `validate.test.mjs` lines 7–8, 355–371 [VERIFIED] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand-ordered object literals + `JSON.stringify` | A JSON-schema/serialiser library (ajv etc.) | Rejected by zero-dep constraint [CITED: AGENTS.md What NOT to Use, `node_modules` validators] |
| New `catalogue.mjs` + `artifacts.mjs` | Extend `render.mjs` (522 lines, mostly HTML/CSS/client JS) | Rejected: separate domains; `render.mjs` stays untouched except additive exports (D-17). See §Module layout. |

**Installation:** none. **Version verification:** `node --version` → v26.13.1 [VERIFIED: shell, 2026-12-06]; `git --version` → 2.55.0.windows.5 [VERIFIED: shell, 2026-12-06]; `generate --check` currently exits 0 ("index.html is up to date") and `validate --strict` passes 0/0 [VERIFIED: shell runs, 2026-12-06].

## Architecture Patterns

### System Architecture Diagram

```
mockups.json (only hand-edited source)
      │
      ▼
loadManifest(root) ── scripts/lib/manifest.mjs ── JSON.parse + shape validation
      │  (throws naming offending entry/file on failure)
      ▼
expectedArtifacts(manifest) ── scripts/lib/artifacts.mjs  [D-13 manifest expansion]
      ├── { path: "index.html",     render: renderCatalogue }      ── scripts/lib/render.mjs (unchanged)
      └── { path: "catalogue.json", render: renderCatalogueJson }  ── scripts/lib/catalogue.mjs (new)
      │
      ├─► generate ─────► writeArtifacts: for each {path,render}:
      │                     mkdir(dirname) recursive → writeFile(Buffer.from(render(manifest),'utf8'))
      │                     print "✓ wrote <path>" per artifact (D-12)
      │
      └─► generate --check ► checkArtifacts:
                            for each expected: read bytes ─ missing? ─► {path, kind:'missing'}
                                              └─ Buffer ≠ rendered? ─► {path, kind:'stale'}
                            scan known locations (root names + *_ui/variants.html):
                                              pattern-hit ∉ expected ─► {path, kind:'orphaned'}
                            any findings → list all (path + kind), hint generate, exit 1 (D-12)
                                              none → "✓ artifacts up to date", exit 0
```

### Current flow and exact replacement points

Today `generate` is one hardcoded block [VERIFIED: scripts/catalog.mjs lines 119–145]:

```js
// scripts/catalog.mjs lines 119–145 (current, to be replaced)
if (command === 'generate') {
  const root = process.cwd();
  const manifest = await loadManifest(root);
  const html = renderCatalogue(manifest);
  const dest = join(root, 'index.html');

  if (values.check) {
    let existing = null;
    try { existing = await readFile(dest, 'utf8'); } catch { existing = null; }
    if (existing === html) { console.log('  ✓ index.html is up to date'); return; }
    console.error('  ✗ index.html is stale — run: node scripts/catalog.mjs generate');
    process.exitCode = 1;
    return;
  }
  await writeFile(dest, html, 'utf8');
  const entries = manifest.mockups.filter((e) => e.status !== 'seed' && e.pages.length > 0).length;
  console.log(`  ✓ wrote index.html — ${entries} cards from ${manifest.mockups.length} manifest entries`);
  return;
}
```

Replacement points (all in `scripts/catalog.mjs` unless noted):
1. **Imports (line 19):** add `renderCatalogueJson` (from `./lib/catalogue.mjs`) and registry functions (from `./lib/artifacts.mjs`). `readFile`/`writeFile`/`join` imports (lines 15–16) may become unused in the CLI if reads/writes move into `artifacts.mjs` — remove to keep `--check`/lint clean, or keep the write loop in CLI. Recommended concrete split in §Module layout makes CLI imports shrink.
2. **Block lines 119–145:** replace in full with: `loadManifest` (unchanged) → `expectedArtifacts(manifest)` → branch on `values.check` (call `checkArtifacts`, print findings, set `process.exitCode = 1`) or write loop.
3. **USAGE text (lines 6, 31–32, 36):** update prose that says only `index.html` ("regenerates the root index.html", "(generate) fail instead of writing when index.html is stale"). No behaviour change.
4. **`scripts/lib/render.mjs` line 522:** the only change allowed by D-17 is additive exports — `export { GENERATED_MARK, orderedPages, pagePath }` (both helpers currently module-private [VERIFIED: render.mjs lines 25, 30, no export]). This changes no rendered byte. Do **not** refactor `renderCatalogue` itself.

Two current behaviours the registry must deliberately fix:
- **Missing is conflated with stale:** a failed `readFile` sets `existing = null`, which fails the equality branch and prints "is stale" [VERIFIED: catalog.mjs lines 126–137]. D-12/GEN-01 require three distinct kinds (`stale`/`missing`/`orphaned`).
- **String compare, not byte compare:** `readFile(dest, 'utf8')` + `===` [VERIFIED: line 128, 132]. GEN-01 says byte-compare. Use `Buffer` comparison: `existing.equals(Buffer.from(rendered, 'utf8'))`. Functionally equivalent for LF text, but honest to the requirement and CRLF-proof (see Pitfalls).

### Recommended Project Structure

```
scripts/
├── catalog.mjs                  # CLI: validate | generate [--check] (exit codes, wording)
└── lib/
    ├── manifest.mjs             # unchanged — schema + loadManifest
    ├── render.mjs               # root index.html renderer (unchanged bytes; +2 exports only)
    ├── catalogue.mjs            # NEW — buildCatalogue(manifest) → object; renderCatalogueJson(manifest) → string
    ├── catalogue.test.mjs       # NEW — builder unit tests (D-16)
    ├── artifacts.mjs            # NEW — expectedArtifacts / checkArtifacts / writeArtifacts
    ├── artifacts.test.mjs       # NEW — registry check unit (temp-dir) + CLI integration tests (D-16)
    ├── validate.mjs             # unchanged — --strict gate must stay green
    └── *.test.mjs               # existing 4 files preserved as-is (D-17); 58 tests today
catalogue.json                   # NEW — committed generated artifact at repo root (absent today [VERIFIED: existsSync === false])
index.html                       # generated; must remain byte-identical hash through refactor (D-17)
```

### Pattern 1: Catalogue builder — pure projection with fixed insertion order

**What:** `buildCatalogue(manifest)` returns a plain object whose key insertion order IS the file format (D-14). `renderCatalogueJson(manifest)` serialises it. No disk access, no `Date`, no randomness — same purity contract as `renderCatalogue` [VERIFIED: render.mjs lines 9–10].
**When to use:** the sole renderer for root `catalogue.json`.
**Example (recommended shape, within D-01..D-17):**

```js
// scripts/lib/catalogue.mjs (new)
import { orderedPages, pagePath } from './render.mjs';

export const PUBLIC_SCHEMA_VERSION = '1.0';              // D-01 — distinct from manifest SCHEMA_VERSION = 1
export const BASE_URL = 'https://c-fu.github.io/kracked_designs/'; // D-04, trailing slash

const previewUrlFor = (entry, page) => `index.html#/${entry.folder}/${page.path}`; // D-08

export function buildCatalogue(manifest) {
  const entries = [...manifest.mockups].sort((a, b) => a.order - b.order) // D-15; copy before sort
    .map((e) => {
      const pages = orderedPages(e).map((p) => ({          // D-06 key order
        path: p.path, label: p.label, variant: p.variant, default: !!p.default,
        url: pagePath(e, p),                               // D-07
        previewUrl: previewUrlFor(e, p),                   // D-08
      }));
      const def = pages.find((p) => p.default);
      const seed = e.status === 'seed';
      return {                                             // D-05 key order
        id: e.id, folder: e.folder, title: e.title, subtitle: e.subtitle,
        density: e.density, tags: e.tags, palette: e.palette,
        prompt: e.prompt, prompt_reconstructed: !!e.prompt_reconstructed,
        status: e.status,
        url: def ? def.url : null,                         // D-07 via default page; seed → null
        previewUrl: def ? def.previewUrl : null,           // D-08; seed → null
        readme: seed ? null : `${e.folder}/README.md`,     // D-09 + seed-on-disk finding (below)
        themePage: seed ? null : `${e.folder}/variants.html`, // D-09; seed → null
        pages,
      };
    });
  return {
    schemaVersion: PUBLIC_SCHEMA_VERSION,
    baseUrl: BASE_URL,
    counts: {
      entries: manifest.mockups.length,
      live: manifest.mockups.filter((e) => e.status === 'live').length,
      seeds: manifest.mockups.filter((e) => e.status === 'seed').length,
      pages: manifest.mockups.reduce((n, e) => n + e.pages.length, 0),
    },
    componentsUrl: 'components.json',
    entries,
  };
}

export function renderCatalogueJson(manifest) {
  return `${JSON.stringify(buildCatalogue(manifest), null, 2)}\n`; // D-14: 2-space, LF, single trailing newline
}
```

**Key-order plan (D-14, deterministic bytes):** envelope `schemaVersion → baseUrl → counts → componentsUrl → entries`; `counts` in D-02's listed order `entries → live → seeds → pages`; entry in D-05's listed order (`id, folder, title, subtitle, density, tags, palette, prompt, prompt_reconstructed, status, url, previewUrl, readme, themePage, pages`); page in D-06's listed order (`path, label, variant, default, url, previewUrl`). JS objects preserve string-key insertion order and `JSON.stringify` follows it [ASSUMED — standard ECMAScript behaviour relied on by D-14 itself; the byte-identical-twice integration test in D-16 is what proves it in-suite]. `JSON.stringify` emits LF separators regardless of platform [VERIFIED: local node stringify run contained `\n` only]. Note `prompt` strings in today's manifest contain no CR/LF characters [VERIFIED: char-code scan of all 22 prompts], and stringify escapes control characters anyway, so no literal CR byte can appear in output.

**Counts derivation (verified against today's manifest):** `entries: 22`, `live: 21`, `seeds: 1`, `pages: 25` [VERIFIED: node parse of mockups.json — 21×`live`, 1×`seed` (`abstract_brutalist_ui`), 0×`draft`, Σpages = 25]. Cross-check: `validate` summary prints the same 22 entries / 25 pages [VERIFIED: `validate --strict` run]. "Pages" = Σ `entry.pages.length` over **all** entries (seed contributes 0) — matches validate's counting in `checkManifestEntries` [VERIFIED: validate.mjs lines 82–93].

**Seed `readme` resolution (D-05 verification — RESOLVED, not an open question):** the seed folder `abstract_brutalist_ui/` contains **only** `references/` (one file: `abstract-teal-poster.jpg`, matching the manifest `references` list) and **no `README.md`** [VERIFIED: directory read + `existsSync('abstract_brutalist_ui/README.md') === false`]. This matches the validator, which skips seeds in the house-README check [VERIFIED: validate.mjs lines 330–331] and requires ≥1 reference instead [VERIFIED: validate.mjs lines 115–124]. Therefore: seed `readme: null` (explicit-null rule), all other entries `<folder>/README.md` — and all 21 non-seed READMEs exist on disk today [VERIFIED: glob + existsSync]. Because renderers must stay pure (D-10), the builder keys this off `status === 'seed'`, never off disk — see Pitfall 5.

### Field mapping: `baked()` → public catalogue fields

`baked()` (render.mjs lines 90–105) already selects the public subset for the embedded client JSON. The catalogue builder shares its precedent but must add/extend:

| Public field (D-05/D-06) | Source in manifest | `baked()` today | Builder must |
|---|---|---|---|
| `id, folder, title, subtitle, density, tags, palette, prompt` | entry verbatim | ✅ same keys/order (lines 92–99) | copy as-is |
| `prompt_reconstructed` | entry boolean | ✅ `!!e.prompt_reconstructed` (line 100) | keep snake_case + boolean (D-05 default) |
| `status` | entry verbatim | ❌ absent (and seeds filtered out before `baked` is called, line 109) | **add** for every entry incl. seed |
| `url`, `previewUrl` (entry) | resolved via **default page** (D-07) | ❌ absent | **add**; seed → `null` (no default page) |
| `readme` | `<folder>/README.md` (D-09) | ❌ absent (renderCard hardcodes the href separately, line 66) | **add**; seed → `null` (verified above) |
| `themePage` | `<folder>/variants.html` (D-09) | ❌ absent | **add**; seed → `null` |
| `pages[].path/.label/.default` | page verbatim, default-first via `orderedPages` | ✅ (line 101) | keep, via same `orderedPages` (D-15) |
| `pages[].variant` | page verbatim | ❌ **dropped by baked()** | **add** — D-06 requires it; validated manifest guarantees a string [VERIFIED: manifest.mjs line 137] |
| `pages[].url/.previewUrl` | resolved (D-07/D-08) | ❌ absent | **add** per page |
| dropped: `note`, `order`, `references` | internal only (D-05) | ✅ already dropped | keep dropped; 8 of 22 entries carry `note` today [VERIFIED: node parse — cyberpunk_ui, first_order_ui, shoes_ui, teenage_engineering_ui, imperial_ui, wipeout_ui, cyberpunk_light_ui, abstract_brutalist_ui] — the no-`note` test is meaningful |

Also: `renderCatalogue` **excludes seeds** from cards/baked data (`filter(e.status !== 'seed' && e.pages.length > 0)`, line 109) — the catalogue builder must **not** copy that filter; D-16 requires all 22 entries including the seed. And entry sort: `renderCatalogue` sorts its filtered copy by `order` (line 110); the builder sorts a copy of **all** entries the same way (D-15). Array position then carries display order since `order` itself is dropped.

### Pattern 2: Artifact map — one manifest-expanded list drives write and check

**What:** `expectedArtifacts(manifest)` returns `[{path, render}, …]`; both `generate` and `--check` consume exactly that list (D-10, D-13). Phase 5 entries are the two root files; Phase 6 appends one `{path: '<folder>/variants.html', render: …}` per live theme inside this function only.
**Example:**

```js
// scripts/lib/artifacts.mjs (new) — registry half
import { renderCatalogue } from './render.mjs';
import { renderCatalogueJson } from './catalogue.mjs';

export function expectedArtifacts(manifest) {
  return [
    { path: 'index.html', render: renderCatalogue },
    { path: 'catalogue.json', render: renderCatalogueJson },
    // Phase 6: ...manifest.mockups.filter(live).map(e => ({ path: `${e.folder}/variants.html`, render: (m) => renderVariants(m, e) }))
    // Phase 7: { path: 'components.json', … }, { path: 'components.html', … }
  ];
}
```

Render signatures are uniformly `(manifest) => string` — `renderCatalogue(manifest)` already is [VERIFIED: render.mjs line 107]; `renderCatalogueJson` matches. Per-theme Phase 6 renderers will close over their entry. Paths are repo-relative POSIX strings, validated with the existing `normalisePath` (rejects absolute/`..` [VERIFIED: manifest.mjs lines 30–43]) before any disk use — see Security.

### Pattern 3: Check logic — byte-compare expected set, then scan known locations for orphans

**What:** `checkArtifacts(rootDir, artifacts, manifest)` (read-only, returns findings `[{path, kind}]`, mirroring `collectFindings`' never-writes contract [VERIFIED: validate.mjs lines 4–5]).

```js
// pseudo-shape of checkArtifacts — mechanics are planner discretion (CONTEXT), this is the recommended concrete form
const findings = [];
const expected = new Set();
for (const { path, render } of artifacts) {
  expected.add(path);
  let existing;
  try { existing = await readFile(join(rootDir, path)); }           // Buffer, no 'utf8'
  catch { findings.push({ path, kind: 'missing' }); continue; }
  if (!existing.equals(Buffer.from(render(manifest), 'utf8')))        // byte-compare (GEN-01)
    findings.push({ path, kind: 'stale' });
}
for (const path of await scanGeneratedLocations(rootDir))            // sorted, bounded — below
  if (!expected.has(path)) findings.push({ path, kind: 'orphaned' });
return findings;
```

**Orphan scan design (D-11, concrete recommendation):** scan **only** these known generated locations, non-recursively:
- **Root directory:** file entries whose name is in the explicit set `{index.html, catalogue.json, components.json, components.html}`. The `components.*` names are included **now** (anticipation): no such files exist today [VERIFIED: existsSync false for both], they are not in the Phase 5 expected set, so one appearing early is (correctly) orphaned; when Phase 7 adds them to `expectedArtifacts`, the scan code needs no change. Do **not** glob root `*.json`/`*.html` — that would flag sources like `mockups.json` and re-litigate validate's loose-html check.
- **Theme folders:** for each directory at root ending `_ui` present on disk (union with manifest folders is unnecessary — disk `_ui` dirs are the superset; unlisted folders are already a validate error [VERIFIED: validate.mjs lines 130–139]), check for a top-level file named exactly `variants.html`. None exist today [VERIFIED: glob `*_ui/variants.html` → no matches]. A seed folder's `variants.html`, or one left behind after an entry is removed, is an orphan. Listing one directory level per `_ui` folder is still "known generated locations", not a whole-repo scan — avoid recursing `references/` (105 MB of media [CITED: AGENTS.md stack line 176]) entirely.
- Normalise every candidate/expected path to POSIX (`folder/variants.html`) before set comparison; sort orphan findings by path for deterministic output. Order of report: expected-set findings in artifact-map order, then orphans sorted (D-12 only requires path+kind per line).

**Plain `generate` must not delete orphans** (recommendation): D-12 says generate "writes all artifacts and reports what it wrote" — no deletion mandate. Deleting files unasked is the riskier behaviour; `--check` naming the orphan is the gate, a human removes it. State this in the plan so Phase 6/7 inherit a conscious choice.

### Module layout recommendation (CONTEXT discretion — one concrete option)

**Create `scripts/lib/catalogue.mjs` + `scripts/lib/artifacts.mjs`; extend `render.mjs` only by exporting `orderedPages`/`pagePath`.** Reasoning:
- `render.mjs` is 522 lines dominated by the HTML template + client JS [VERIFIED: render.mjs lines 125–522]; the JSON projection is a different domain with different tests. Extending it buries the builder.
- Existing lib split is one-concern-per-module (`manifest`, `render`, `validate`, `moves` [VERIFIED: scripts/lib listing]) — two new modules follow it.
- `artifacts.mjs` owns read/check/write mechanics so `catalog.mjs` stays a thin CLI (wording + exit codes), matching the validate precedent. `writeArtifacts(root, artifacts, manifest)` does `mkdir(dirname, {recursive:true})` per artifact — a no-op for today's root files but required for Phase 6's per-folder paths and for temp-dir tests.
- Exporting (not duplicating) `orderedPages`/`pagePath` keeps one definition of the D-15 default-first rule and D-07 path joining.

**CLI wording (concrete, satisfies D-12):**
- Success check: `  ✓ artifacts up to date — index.html, catalogue.json` (join expected paths).
- Failure (stderr, exit 1), kind words exactly `stale`/`missing`/`orphaned`:
  ```
    ✗ stale: catalogue.json
    ✗ missing: index.html
    ✗ orphaned: components.json
    ✗ N artifact(s) out of date — run: node scripts/catalog.mjs generate
  ```
- Plain generate: one `  ✓ wrote <path>` line per artifact (paths in map order).

### Pattern 4: Tests — follow the two existing fixture styles

Existing conventions to reuse [all VERIFIED]:
- **Pure-builder unit tests** like `render.test.mjs`: tiny factory `entry(over)` + `manifestOf(...)` (lines 6–25), `node:test` + `assert/strict`, deterministic-output and edit-changes-output assertions (lines 27–37).
- **Temp-tree tests** like `validate.test.mjs`: `mkdtemp(join(tmpdir(), …))` + `after()` cleanup with `rm(..., {recursive:true, force:true})` (lines 17–18, 79–110), building a minimal tree whose `writeJson` mirrors real manifest shape.
- **CLI tests** via `execFileAsync(process.execPath, [catalogPath, …], {cwd})` asserting exit codes — the only PowerShell-safe way to drive the CLI (see Pitfall 2) [VERIFIED precedent: validate.test.mjs lines 355–371].
- **Real-manifest assertion** like `manifest.test.mjs` lines 14–16, 56–59 (reads the real `mockups.json`, asserts 22).

Recommended test files (D-16):

| File | Cases |
|---|---|
| `scripts/lib/catalogue.test.mjs` | envelope key order + values (`schemaVersion:'1.0'`, exact `baseUrl`, `componentsUrl:'components.json'`); counts `{22,21,1,25}` on real manifest + synthetic counts; seed entry (`status:'seed'`, `pages:[]`, `url/previewUrl/readme/themePage === null`, same keys present); no `note`/`order`/`references` anywhere (walk parsed object + assert rendered string lacks `"note"`); every emitted URL repo-relative (no leading `/`, no `://`) and exactly one `://` occurrence in the whole document (the `baseUrl`); entry order = manifest `order`; pages default-first on a shuffled fixture (use a 3-page theme like wipeout's shape); entry `url/previewUrl` = default page's; render-twice byte-identical; ends with exactly one `\n`, contains no `\r`, no timestamp-like keys; `JSON.parse` round-trip |
| `scripts/lib/artifacts.test.mjs` | temp-dir with tiny fake artifacts (`[{path:'index.html',render:()=>'A\n'},{path:'catalogue.json',render:()=>'B\n'}]`): clean → no findings; wrong bytes → `{kind:'stale'}` named; absent file → `{kind:'missing'}` named; stray `components.json` at root → `{kind:'orphaned'}`; stray `seed_ui/variants.html` (seed folder, not expected) → orphaned; stray non-generated file (`notes.txt`, `mockups.json`) → **not** flagged. CLI integration: temp root with a minimal `mockups.json` (generate needs only the manifest — `loadManifest` reads `<root>/mockups.json` [VERIFIED: manifest.mjs lines 165–166]; no theme folders needed on the generate path) → `generate` twice, hash/Buffer-compare bytes identical and both files exist; edit a title in the temp manifest → `generate --check` exits 1 and output names both artifacts stale; `generate` again → `--check` exits 0. Also: delete `catalogue.json` in temp → `--check` names it `missing` specifically |

**D-17 guard:** add a byte-identity assertion for the refactor — the integration test (or a one-off plan verification step) hashes root `index.html` before/after `generate` (SHA-256 via the same `createHash` pattern as `moves.test.mjs` line 19–21). Existing 58 tests must pass untouched [VERIFIED baseline: 58/58 pass, render.test alone 9/9].

### Anti-Patterns to Avoid
- **Verbatim `mockups.json` dump as catalogue.json:** leaks `note`, freezes internal schema — explicitly rejected [CITED: REQUIREMENTS.md Out of Scope].
- **Reusing `renderCatalogue`'s seed filter** (`status !== 'seed'`, render.mjs line 109) in the builder: drops the seed, violating CATL-11/D-16.
- **Reusing the client viewer's `urlFor()` grammar** (render.mjs lines 384–386), which **omits** `/index.html` for index pages: D-08 mandates the explicit `index.html#/<folder>/<page.path>` form — e.g. `index.html#/gundam_ui/index.html`, matching `renderCard`'s href (line 39), not the collapsed client form. Different bytes, silently wrong deep links.
- **Whole-repo recursive orphan scan:** slow over `references/` media, false-positives on hand-written files; D-11 bounds it to known locations.
- **Sorting `manifest.mockups` in place:** `renderCatalogue` sorts a *filtered copy* (line 108–110); the builder must copy (`[...manifest.mockups]`) before sorting or it mutates the caller's manifest (breaks test fixtures that reuse a manifest object, and any future multi-artifact render pass that renders `index.html` after `catalogue.json`).
- **String equality for `--check`** instead of `Buffer.equals`: see Pitfalls (CRLF false-stale is *correct* behaviour to keep, but only bytes tell the truth).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Deterministic JSON bytes | Custom serialiser / key-sorting walker | `JSON.stringify(obj, null, 2) + '\n'` with hand-ordered literals | D-14 mandates it; insertion order is the spec |
| Manifest parsing/validation | Fresh `JSON.parse` + ad-hoc checks in builder/CLI | `loadManifest(root)` [VERIFIED: manifest.mjs lines 164–181] | One schema definition; throws with file/entry context |
| Repo-relative POSIX paths | String concatenation with `\` or `path.join` for emitted URLs | Template literals + existing `pagePath()`; `normalisePath()` guard [VERIFIED: manifest.mjs lines 30–43] | Windows `\` in `catalogue.json` breaks Pages/Linux consumers; project has hit this before [CITED: AGENTS.md stack line 47] |
| Default-first page order | New comparator | Exported `orderedPages()` [VERIFIED: render.mjs lines 30–34] | D-15 defines catalogue order as this exact rule |
| Test temp trees / CLI driving | Shell scripts, PowerShell invocations | `mkdtemp` fixtures + `execFile(process.execPath, [...])` | Existing suite conventions; PowerShell-safe (Pitfall 2) |
| Drift detection via `git diff`/`git status` | Shelling to git in `--check` | In-process byte-compare of rendered vs on-disk | `git hash-object` applies eol filters on this machine and reports false differences [CITED: STATE.md line 82] — bytes in-process are ground truth |

**Key insight:** Everything hard here (schema, ordering, path normalisation, test harness) already exists in `scripts/lib/`; Phase 5 is composition, not invention. The only genuinely new logic is the projection field-mapping and the bounded expected-set scan.

## Runtime State Inventory

Inserted because this phase refactors the generate machinery (not a rename — no strings are being renamed; inventory kept short and explicit per category):

| Category | Items Found | Action Required |
|----------|-------------|------------------|
| Stored data | None — no database/datastore; state is `mockups.json` + committed generated files [VERIFIED: repo root listing]. `catalogue.json` does not exist yet and is not stored anywhere | Code only: create `catalogue.json` via `generate`, commit it |
| Live service config | GitHub Pages serves repo root as-is (branch deploy, nothing pushed yet [CITED: STATE.md line 81]) — no Pages-side config to change; new file is picked up by virtue of being committed at root | None beyond committing the generated file (push remains the author's separate step) |
| OS-registered state | None found — no tasks/services/pm2 entries; scripts are invoked manually [VERIFIED: no such registration in codebase] | None |
| Secrets/env vars | `git.env` is gitignored and unrelated [CITED: STATE.md line 93]; generation reads no env vars (`process.cwd()` only [VERIFIED: catalog.mjs line 120]) | None — and builder must embed no absolute filesystem paths (only `baseUrl`, D-04) |
| Build artifacts | Root `index.html` (committed, currently in sync — `--check` exits 0 [VERIFIED]) must remain byte-identical (D-17); root `catalogue.json` (new) joins it. `.gitattributes` already covers `*.json`/`*.html` as `eol=lf` [VERIFIED: .gitattributes lines 21, 26] | Hash-verify `index.html` across the refactor; no `.gitattributes` edit needed |

## Common Pitfalls

### Pitfall 1: CRLF working-tree files vs LF renders (Windows)
**What goes wrong:** An editor/PowerShell rewrite of `catalogue.json` or `index.html` introduces CRLF; `--check` (byte-compare) correctly reports stale, but the author sees two apparently identical files. Conversely, trusting `git diff`/`git hash-object` (eol clean filter) hides real byte differences [CITED: STATE.md line 82].
**Why it happens:** This machine is Windows + PowerShell; gitattributes `eol=lf` normalises in the repo but not necessarily in a working-tree file an editor rewrote [VERIFIED: .gitattributes lines 19–27]. Today's `index.html` is pure LF (0 CRLF / 811 LF) [VERIFIED: shell byte scan] — keep it that way by construction.
**How to avoid:** Builder string is LF-only by construction (stringify + `\n`); write `Buffer.from(str, 'utf8')` verbatim — Node never translates newlines on write. Byte-compare Buffers. In tests assert rendered catalogue contains no `\r`. For manual verification use `Get-FileHash` or `node` hash, never `git hash-object` without `--no-filters` [CITED: STATE.md line 82].
**Warning signs:** `--check` fails right after a manual edit of a generated file with "no visible diff"; `git status` clean but `--check` red.

### Pitfall 2: PowerShell quoting corrupts inline node checks and JSON args
**What goes wrong:** Inline `node -e` with `||`, `??`, `&&`, backticks, or regexes gets mangled by PowerShell 5.1 (observed during this research: a `/[\r\n]/` test regex silently became wrong and reported all 22 prompts as containing newlines, until rechecked via char codes) [VERIFIED: research-session shell runs]. `gsd-sdk` JSON args corrupt the same way; use `node scripts/gsd.mjs query` [CITED: STATE.md line 92].
**Why it happens:** PowerShell 5.1 tokenises/expands metacharacters inside inline strings [CITED: STATE.md line 96].
**How to avoid:** In plans/tests, drive everything through committed `.mjs` test files and `execFile` argv arrays (the `validate.test.mjs` pattern) — never inline shell node snippets for assertions. Verification commands in plans should be `node --test scripts/lib/…`, `node scripts/catalog.mjs …`, `Get-FileHash`.
**Warning signs:** A check passes/fails impossibly; regex results contradict file reads.

### Pitfall 3: Partial fixtures silently drop `variant` (undefined values vanish from JSON)
**What goes wrong:** `render.test.mjs`'s fixture pages omit `variant` [VERIFIED: render.test.mjs line 17: `{path, label, default}` only]. If catalogue tests reuse that fixture shape, `page.variant` is `undefined` and `JSON.stringify` **omits the key entirely** — tests could pass against a catalogue missing a D-06 field.
**Why it happens:** JS `JSON.stringify` drops `undefined` object values; the real manifest always carries `variant` (validator requires string [VERIFIED: manifest.mjs line 137]) but test fixtures don't have to.
**How to avoid:** Catalogue test fixtures must use the full manifest shape (copy `manifest.test.mjs`'s `entry()` at lines 18–35, which includes `variant`); assert `Object.keys(page)` deep-equals the D-06 list for at least one real-manifest entry.
**Warning signs:** Key-order assertions pass on fixtures but the real file is missing keys.

### Pitfall 4: `previewUrl` grammar drift (client-collapsed vs D-08 explicit)
**What goes wrong:** Copying the viewer client's `urlFor()` (render.mjs lines 384–386) yields `#/wipeout_ui` for index pages instead of D-08's `index.html#/wipeout_ui/index.html` — deep links still *work* in the client (it defaults missing page to `pages[0].path`, line 394) so nothing visibly breaks, but the public contract bytes are wrong and Phase 6 listings would inherit the ambiguity.
**Why it happens:** Three different link grammars already coexist: `renderCard` href `#/<folder>/<def.path>` (line 39, explicit), client `urlFor` (collapsed), noscript direct file links (lines 75–77).
**How to avoid:** Builder uses its own one-liner `` `index.html#/${folder}/${page.path}` `` (D-08 verbatim); test asserts a single-page theme's previewUrl equals `index.html#/gundam_ui/index.html`-form literally.
**Warning signs:** Tests assert with regex `#/` loosely instead of exact string equality.

### Pitfall 5: Disk-dependent builder (tempting, breaks purity + seed rule)
**What goes wrong:** Resolving `readme` by stating the filesystem inside the builder makes rendering impure (D-10), non-deterministic across checkouts (a fresh clone before README creation differs), and untestable with pure fixtures. It also tempts emitting the seed's `abstract_brutalist_ui/README.md` — a path verified **not to exist** [VERIFIED above].
**Why it happens:** "Resolved" in D-05 reads like "checked", but resolution here is pure string composition from manifest fields.
**How to avoid:** All resolution is manifest-only string composition; seed nulls key off `status === 'seed'` (and `url`/`previewUrl` off absence of a default page). The disk facts (seed: no README; 21 live: README present) were verified once, here, and encoded as the status rule.
**Warning signs:** Builder imports `node:fs`; unit tests need a real tree to render.

### Pitfall 6: Orphan scan overreach or root-glob false positives
**What goes wrong:** (a) Scanning `*.json`/`*.html` at root flags `mockups.json` (the source!) and any hand-written page validate already handles; (b) recursive scan walks `references/` media and `.planning/`; (c) scanning only manifest folders misses a `variants.html` orphaned inside a folder whose entry was deleted.
**Why it happens:** "Generated-looking" is not a safe predicate in this repo — sources and artefacts share extensions and the root.
**How to avoid:** Exact-name pattern set at root + exact `variants.html` per on-disk `*_ui` dir, one level deep (§Pattern 3). Test the negative: `mockups.json` and a random `notes.txt` in a temp root are never findings.
**Warning signs:** `--check` on a clean tree reports orphans; scan duration noticeable.

### Pitfall 7: Counts that don't add up when a `draft` appears
**What goes wrong:** `entries ≠ live + seeds` the day a `draft` entry lands (none today [VERIFIED]). A planner "fixing" this by counting drafts as live, or adding a `drafts` key, contradicts D-02's locked shape.
**Why it happens:** D-02 froze `{entries, live, seeds, pages}` knowing statuses are `live|draft|seed` [VERIFIED: manifest.mjs line 21].
**How to avoid:** Implement D-02 literally (filters per status); note in plan that drafts will make live+seeds < entries by design until/unless the envelope version bumps. (`pages` still counts draft pages — Σ over all entries.)
**Warning signs:** A test asserting `live + seeds === entries` — delete that assertion; assert the four numbers independently.

### Pitfall 8: Breaking D-17 silently while "just refactoring" generate
**What goes wrong:** Restructuring the CLI so `index.html` is written via a generic loop that e.g. adds a trailing newline, re-encodes, or normalises EOL — bytes change, `--check` still passes (both sides new), but the diff churns and Phase 4's shipped page is disturbed.
**Why it happens:** Generic write paths invite generic transforms; the current `writeFile(dest, html, 'utf8')` is byte-exact [VERIFIED: catalog.mjs line 141] and `renderCatalogue` ends with `</html>\n` from its template literal [VERIFIED: render.mjs lines 266–267].
**How to avoid:** `writeArtifacts` writes `Buffer.from(render(manifest), 'utf8')` with **no** EOL/text transforms for any artifact; plan includes a before/after SHA-256 check of root `index.html` across the refactor; `render.test.mjs` untouched and green.
**Warning signs:** `git diff --stat` shows `index.html` changed in the registry commit.

## Code Examples

Verified patterns from the actual codebase (line refs to current files):

### Pure renderer → string (the contract the catalogue renderer mirrors)
```js
// scripts/lib/render.mjs lines 89–110 (existing precedent)
function baked(entries) {
  const data = entries.map((e) => ({
    id: e.id, folder: e.folder, title: e.title, subtitle: e.subtitle,
    density: e.density, tags: e.tags, palette: e.palette, prompt: e.prompt,
    prompt_reconstructed: !!e.prompt_reconstructed,
    pages: orderedPages(e).map((p) => ({ path: p.path, label: p.label, default: !!p.default })),
  }));
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
export function renderCatalogue(manifest) {
  const entries = manifest.mockups
    .filter((e) => e.status !== 'seed' && e.pages.length > 0)
    .sort((a, b) => a.order - b.order);
  // … template …
}
```
Note: the `\\u003c` escape is **script-embedding armour for HTML** — do NOT copy it into `catalogue.json`; a standalone JSON file needs plain `JSON.stringify` output (D-14).

### Default-first ordering (D-15 source of truth)
```js
// scripts/lib/render.mjs lines 30–34
function orderedPages(entry) {
  const pages = [...entry.pages];
  pages.sort((a, b) => (b.default ? 1 : 0) - (a.default ? 1 : 0));
  return pages;
}
```
Verified behaviour: copy-then-sort keeps manifest order among defaults/non-defaults (stable sort) — local node run on `[{a,F},{b,T},{c,F},{d,T}]` → `b,d,a,c` [VERIFIED: shell, 2026-12-06]. Copies the array, does not mutate the entry [VERIFIED: line 31].

### Temp-dir + CLI test conventions to copy
```js
// scripts/lib/validate.test.mjs lines 79–110 (fixture) and 355–371 (CLI exit codes) — pattern, abridged
const root = await mkdtemp(join(tmpdir(), 'kracked-val-'));
temps.push(root);
after(async () => { for (const t of temps) await rm(t, { recursive: true, force: true }); });
// …
const run = await execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: root });
await assert.rejects(execFileAsync(process.execPath, [catalogPath, 'validate', '--json'], { cwd: bad }),
  (err) => { assert.equal(err.code, 1); /* … */ return true; });
```

### Byte-compare replacement for the current string compare
```js
// current (catalog.mjs line 128): readFile(dest, 'utf8') + ===
// recommended (artifacts.mjs):    readFile(join(rootDir, path)) → Buffer; existing.equals(Buffer.from(rendered, 'utf8'))
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Hardcoded single-artifact `generate` (index.html only, string compare, missing≡stale) [VERIFIED: catalog.mjs lines 119–145] | One manifest-expanded artifact map; byte-compare; three finding kinds | This phase (D-10..D-13) | Phases 6/7 add entries, not machinery |
| Embedded baked JSON in index.html as the only machine-readable catalogue [VERIFIED: render.mjs line 261] | Standalone public `catalogue.json` projection (note-free) | This phase (CATL-11) | AI/tooling fetch one deterministic file; internal `note` never published |
| Client-collapsed hash grammar in viewer JS | D-08 explicit `index.html#/<folder>/<page>` in public data | Locked in CONTEXT D-08 | Public contract independent of client internals |

**Deprecated/outdated:** nothing upstream — this is an internal refactor. The design assumption that `validate` would need changes is false: `catalogue.json` is picked up by the existing UTF-8 check (`*.json` in CODE_EXT [VERIFIED: validate.mjs line 22]) and needs no validator edits.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `themePage`/`readme` null iff `status === 'seed'`; `url`/`previewUrl` null iff no default page. For a future `draft`, this emits `<folder>/variants.html` + README path and resolves url via its default page. No drafts exist today, so Phase 5 bytes are identical under any alternative (live-only) reading. | Pattern 1 | Low: a draft added later gets a `themePage` pointing at a Phase 6 file that may never be generated for drafts; fix is a one-line condition when draft semantics are decided |
| A2 | Orphan scan includes anticipated Phase 7 root names (`components.json`/`components.html`) from Phase 5 day one, rather than adding patterns when Phase 7 lands (D-11's parenthetical can be read either way). | Pattern 3 | Low: worst case a stray `components.*` file is flagged orphaned slightly earlier than strictly required — that is the desired drift behaviour anyway; no conforming tree is affected (files don't exist) |
| A3 | Plain `generate` does not delete orphaned files (D-12 mandates writing/reporting, not deletion). | Pattern 3 | Low: if the user expects generate to clean, it's an added step later; deleting unasked is harder to undo |
| A4 | Object key insertion order + stable `Array.prototype.sort` (ES2019+) hold on the target Node (≥18 floor, v26 here). | Key-order plan, Pitfall 7 area | Low: D-14 itself rests on insertion order; the generate-twice + key-order tests will catch any platform violation immediately |
| A5 | `JSON.stringify` output needs no CR-stripping pass (separators are LF; control chars in strings are escaped; today's prompts contain no CR/LF). | Pattern 1 | Low: a future prompt containing a literal newline is escaped as `\n` in output bytes — still LF-clean and deterministic; tests assert no `\r` byte |

## Open Questions

1. **Seed `readme` — RESOLVED by verification (not open).** `abstract_brutalist_ui/README.md` does not exist on disk (folder holds only `references/abstract-teal-poster.jpg`) [VERIFIED]. Plan must encode seed `readme: null` and say so; live entries keep `<folder>/README.md` (all 21 exist [VERIFIED]).
2. **Draft-status semantics in the envelope** (counts + `themePage` for drafts): no drafts exist today, D-02's shape is locked, and Phase 5 bytes are unaffected. Recommendation: implement literally per D-02/D-05, note the `live+seeds < entries` consequence in the plan, revisit only if a draft is actually added.
3. **Should `generate` (non-check) also remove orphans?** Research recommends **no** (A3). Flagged for planner to state explicitly in the plan so Phase 6 inherits the decision consciously.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | All scripts + tests | ✓ | v26.13.1 [VERIFIED: `node --version`] | — (floor 18; nothing used exceeds it) |
| git | Committing generated `catalogue.json`/`index.html`; executor workflow | ✓ | 2.55.0.windows.5 [VERIFIED: `git --version`] | — |
| npm packages | — | n/a | none permitted | Zero-dep is the design |

**Missing dependencies with no fallback:** none. **Missing with fallback:** none.
Note: `.planning/config.json` sets `workflow.nyquist_validation: false` [VERIFIED: config.json line 19], so the Validation Architecture section is omitted per instructions — D-16's locked tests are still specified in §Pattern 4 above and are part of the phase gate (`validate --strict` + `generate --check` + tests [CITED: STATE.md line 52]).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | No auth surface: local CLI + static file generation |
| V3 Session Management | no | — |
| V4 Access Control | no | — |
| V5 Input Validation | yes | `loadManifest` shape validation before any rendering [VERIFIED: manifest.mjs lines 57–162]; `normalisePath` on every artifact path before disk writes [VERIFIED: manifest.mjs lines 30–43] |
| V6 Cryptography | no | No crypto needed; hashes only in tests (already-patterned `createHash` in moves.test.mjs) |

### Known Threat Patterns for stock-Node static generation

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Path traversal via crafted manifest folder/page/artifact path (`../`, absolute, `\`) | Tampering | `normalisePath` rejects `..`/absolute and validator enforces POSIX form [VERIFIED: manifest.mjs lines 36–43, 146–158]; `join(rootDir, path)` only after normalisation |
| Internal `note`/`order`/`references` leaking into the public file (info disclosure of author-internal annotations) | Information disclosure | Builder whitelist projection (never spread `...entry`); D-16 test walks output asserting absence |
| Absolute filesystem paths / timestamps embedded in generated bytes (host info leak + non-determinism) | Information disclosure | Only constant `baseUrl` (D-04); no `Date`, no `process.cwd()` in rendered content — cwd is used solely to locate files [VERIFIED: catalog.mjs line 120] |
| Orphan scan following unexpected tree (symlink/loop, huge media walk) | Denial of service | Bounded non-recursive reads: root entries + one level per `*_ui` dir (§Pattern 3) |

## Sources

### Primary (HIGH confidence)
- Repository files read in full this session: `scripts/catalog.mjs` (generate block lines 119–145), `scripts/lib/render.mjs` (`baked` 90–105, `orderedPages` 30–34, `pagePath` 25–27, client `urlFor` 384–386), `scripts/lib/manifest.mjs` (SCHEMA_VERSION, statuses, shape rules), `scripts/lib/validate.mjs` (gate checks, seed semantics), `scripts/lib/render.test.mjs`, `manifest.test.mjs`, `validate.test.mjs`, `moves.test.mjs`, `mockups.json` (22 entries), `.gitattributes`, `.planning/config.json` — all [VERIFIED: direct reads, 2026-12-06]
- Shell verification runs 2026-12-06: `node --version` v26.13.1; `git --version` 2.55.0.windows.5; full suite 58/58 pass; `render.test.mjs` 9/9; `generate --check` exit 0; `validate --strict` 0 errors/0 warnings; manifest parse (22 = 21 live + 1 seed + 0 draft, 25 pages, 8 `note`s); `existsSync` checks (seed README absent, `catalogue.json`/`components.*` absent, all 21 live READMEs present); index.html byte scan (0 CRLF); JSON.stringify LF check; stable-sort check; prompt char-code scan

### Secondary (MEDIUM confidence)
- `.planning/phases/05-…/05-CONTEXT.md` — locked decisions D-01..D-17 and discretion areas [CITED throughout]
- `.planning/ROADMAP.md` Phase 5 success criteria 1–4; `.planning/REQUIREMENTS.md` CATL-11/GEN-01 + Out-of-Scope verbatim-dump rejection; `.planning/STATE.md` gate definition, CRLF/`git hash-object` note (line 82), PowerShell quoting notes (lines 92–96) [CITED]
- `AGENTS.md` project constraints + embedded STACK.md (Node floor, eol rules, zero-dep) [CITED]

### Tertiary (LOW confidence)
- None relied upon. No web sources were needed: every load-bearing claim is verifiable in-repo, and external-library research is inapplicable under the zero-dependency constraint.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — zero new dependencies; versions verified by local runs
- Architecture: HIGH — every pattern is extracted from existing `scripts/lib/` code with line refs; module-layout and scan-mechanics choices are isolated as explicit assumptions (A2, A3) within CONTEXT discretion
- Pitfalls: HIGH — each pitfall observed in code or reproduced in this session's shell runs (CRLF, PowerShell quoting, undefined-key dropping, grammar split)

**Research date:** 2026-12-06
**Valid until:** 30 days (stable domain: internal tooling + locked CONTEXT decisions; re-verify counts if `mockups.json` changes before execution)
