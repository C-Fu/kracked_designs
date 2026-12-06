# Stack Research

**Domain:** Static GitHub Pages catalogue (v1.1 Catalogue Depth — delta on the shipped v1.0 stack)
**Researched:** 2026-12-06
**Confidence:** HIGH

> **Scope.** This is a *delta* document. The v1.0 stack is shipped and validated and is
> **not re-researched here**: `mockups.json` manifest (22 entries: 21 built + 1 seed, `pages[]`
> with variant/default, prompt, palette, tags, density, references), `scripts/lib/render.mjs`
> deterministic generation with a `generate --check` drift gate, `scripts/lib/validate.mjs`
> zero-dep validator (CHK-01..07 + DOCS-01 prompt parity), `scripts/catalog.mjs`
> validate/generate CLIs on stock Node ESM, root `index.html` (hash routing `#/<folder>/<page>`,
> one lazy iframe, filters/search, noscript fallback), 21 house-format READMEs, Pages branch
> deploy from `master` root with `.nojekyll`, zero npm dependencies (hard constraint).
> Everything below is only what CATL-10/11/12 and WORK-10/11 add on top.

## TL;DR — the prescriptive answer

| New feature | Stack addition | New npm deps |
|---|---|---|
| Per-theme variant pages (CATL-10) | Extend `render.mjs` with a second pure renderer; generated `<folder>/variants.html` per live theme | **None** |
| Public `catalogue.json` (CATL-11) | New pure builder `scripts/lib/catalogue.mjs`; generated root `catalogue.json` | **None** |
| Component index (CATL-12) | New pure parsers `scripts/lib/components.mjs` (line-regex README scan + attribute-regex HTML scan); generated `components.json` + `components.html` | **None** |
| Authoring CLIs (WORK-10/11) | New subcommands on `catalog.mjs` + pure helpers `scripts/lib/author.mjs`; `node:readline/promises` only when interactive; `node:util.parseArgs` `multiple:true` for repeatable flags | **None** |

**No external library or tool is needed for any v1.1 feature, at any version.** Every new
capability is string-in/string-out work over shapes that already exist in the tree (verified
below against all 21 READMEs and all 25 pages), which is exactly what the existing
`render.mjs` / `validate.mjs` modules already do with regexes. Adding a markdown parser, an
HTML parser, a globber, a schema validator, or a prompt library would add a dependency and a
lockfile to solve problems the repo demonstrably does not have (see Alternatives / What NOT
to Use). The only "new" technology is two more Node built-ins, both verified present and
working on this machine today.

## Recommended Stack

### Core Technologies (inherited, unchanged)

| Technology | Version | Purpose | Why (unchanged from v1.0) |
|---|---|---|---|
| GitHub Pages, branch deploy `master` / `(root)` + `.nojekyll` | n/a | Hosting | Every generated artefact in v1.1 (`<folder>/variants.html`, `catalogue.json`, `components.json`, `components.html`) is a static file at a predictable repo-relative path, so branch deploy keeps working with **no workflow, no build step, no new config**. `.nojekyll` is also why the component index must be HTML, not Markdown (see CATL-12). |
| Stock Node.js ESM (`.mjs`), built-ins only | ≥18.11 floor; **v26.13.1 verified on this machine 2026-12-06** | All generation/validation/authoring scripts | Existing scripts already run on this floor. `parseArgs` (used today) needs 18.11+; nothing in v1.1 raises the floor. |
| Vanilla HTML/CSS/JS, inline CSS, no framework/Tailwind for generated pages | HTML Living Standard | Variant pages + components page | Generated pages must work from `file://`, offline, and with JS off. Inline CSS per page (extracted from `render.mjs`'s existing `<style>`) keeps each file self-contained with zero extra requests. |

### Supporting (new built-ins used by v1.1 code)

| Built-in | Available since | Used for | Notes |
|---|---|---|---|
| `node:fs/promises` — `readFile`, `writeFile`, `readdir` (withFileTypes), `stat`, `mkdir` | Long-standing (Node 10+/16+) | READMEs/pages for CATL-12; folder scan for WORK-10; writing all generated artefacts | Already the pattern in `validate.mjs`/`catalog.mjs`. `readdir` recursive walk is hand-rolled there today (`listFilesRecursive`) — reuse that idiom locally, no `glob`. |
| `node:path` — `join`, plus string POSIX normalisation | Long-standing | Portable relative links on Windows | Keep using `normalisePath` from `manifest.mjs` and forward-slash joins; never store `\` in any generated artefact. Validator already greps for root-absolute `src="/"`/`href="/"` paths. |
| `node:util` — `parseArgs` with `multiple:true`, `strict:true` | `parseArgs` stable 18.11+; `multiple` verified executing on v26.13.1 (2026-12-06) | Repeatable `--tag` / `--palette` flags for WORK-10 | Verified: `--tag a --tag b` → `['a','b']`; omitted → `undefined` (default to `[]` in code). One existing `parseArgs` call in `catalog.mjs` gains the new options; `strict:true` keeps unknown flags as exit-2 usage errors. |
| `node:readline/promises` — `createInterface({ input: process.stdin, output: process.stdout })` | Node 15+ (promises API); verified present on v26.13.1 | **Optional** interactive fill-in for WORK-10/11 when flags are missing | Only engage when `process.stdin.isTTY` is true. Scripted/non-TTY runs (CI, agents, pipes) must use flags and get a clear exit-2 usage error instead of hanging on stdin. This replaces any prompt library. |
| Global `structuredClone` | Node 17+; present on v26.13.1 | Deep-copying manifest entries when building `catalogue.json` | Or `JSON.parse(JSON.stringify(...))` — either is fine; pick `structuredClone` and note the 18.11 floor covers it. |
| `node:test` + `node:assert/strict` | Node 18+ (already in use: 24 tests pass today) | Unit tests for every new pure module | Zero-dep, matches existing `*.test.mjs` pattern. Run: `node --test scripts/lib/` |

### Development Tools (unchanged)

| Tool | Purpose | Notes |
|---|---|---|
| `node scripts/catalog.mjs validate --strict` / `generate` / `generate --check` | Gate + generation | v1.1 extends `generate` (below); validate gains **no new failing checks** in v1.1 (see CATL-12 decision). |
| No `package.json`, no `node_modules`, no lockfile | — | Still true after v1.1. Do not create one "just for scripts". |

## Installation

```powershell
# Nothing to install. Zero npm dependencies — before and after v1.1.
# Clone, then (PowerShell-safe examples; note quoted "#..." palette values):

node scripts/catalog.mjs generate            # writes index.html + variants.html ×21 + catalogue.json + components.json/html
node scripts/catalog.mjs generate --check    # drift gate over every generated artefact
node scripts/catalog.mjs validate --strict   # unchanged gate
```

## Feature-by-feature design

### CATL-10 — Per-theme variant pages

**Output:** one generated `variants.html` **inside each live theme folder**
(`<folder>/variants.html`), for every non-seed entry with ≥1 page (21 files today).
The seed theme (`abstract_brutalist_ui`, `status:"seed"`, `pages:[]`) gets **no** page —
consistent with `renderCatalogue` excluding seeds from the grid.

**Why inside the folder, and why that filename (both are load-bearing):**

- `<folder>/index.html` **is the mockup itself** (frozen, non-destructive constraint).
  A per-theme page at that path would overwrite a mockup. `variants.html` cannot collide
  with any manifest page (verified page filenames: `index.html`, `bridge-console.html`,
  `full-mockup.html`, `dark-mode.html`, `design-system-reference.html`).
- Inside the folder, every link is trivially relative: `README.md`, `index.html`,
  `dark-mode.html`, and back to the catalogue viewer as `../index.html#/wipeout_ui/dark-mode.html`.
  No `themes/` directory to create inside the Pages tree, no depth arithmetic.
- It does not trip existing validator rules: CHK-03's loose-HTML check only inspects the
  repo root, and CHK-04 only scans manifest `pages[]`. `variants.html` is ignored by both,
  and CHK-06 (UTF-8 scan) is satisfied by LF output like everything else.

**Renderer:** add `renderThemePage(entry)` to `scripts/lib/render.mjs`, reusing the existing
private `esc()`, `orderedPages()` (default-first), and `GENERATED_MARK` — export nothing new
externally except the renderer. Extract the inline `<style>` into a module-level
`CATALOGUE_CSS` constant shared by `renderCatalogue` and `renderThemePage` (one-line refactor;
the per-theme pages need only a subset, but sharing beats duplicating ~200 lines). Prefer
**no `<script>` at all** on variant pages: static list, works with JS off, matches the
noscript story. Each variant row offers both link styles the catalogue already uses:
*Preview* → `../index.html#/<folder>/<page.path>` (root viewer, hash routing unchanged) and
*Open ↗* → `<page.path>` (direct file), plus README link and palette/tags/density from the
manifest entry. Single-page themes still get a page (predictable URL for `catalogue.json`'s
`variantsUrl`), but root `index.html` cards only link to it when `pages.length > 1` (the
existing "N pages" badge themes: `first_order_ui`, `yumeroom_ui`, `wipeout_ui`), to avoid
card clutter for the other 18.

**Generation/drift:** refactor `catalog.mjs generate` to build a deterministic
**output map** — e.g. `collectOutputs(manifest)` in `render.mjs` returning
`[{ path, content }]` sorted by construction order (root `index.html`, then variants in
manifest `order`, then `catalogue.json`, then components artefacts; see CATL-11/12).
`generate --check` compares **every** entry and reports all stale paths (not just the first);
`generate` writes all. **No timestamps, dates, or random ids in any generated artefact** —
byte-identical output for identical input is what makes `--check` a gate, and `render.test.mjs`
already encodes that contract (determinism test must extend to the new renderers).

**Validator:** no new check needed. Drift is owned by `generate --check` (existing separation
of concerns: validate checks the tree, generate --check checks the artefacts).

### CATL-11 — Public `catalogue.json`

**Output:** root `catalogue.json`, committed, generated, drift-checked like `index.html`.
Pages branch deploy serves it as JSON at `/kracked_designs/catalogue.json` with no server,
no endpoint code, no CORS story (same-origin static file; AI/tooling consumers fetch it
directly — the browser catalogue itself keeps using baked JSON, never `fetch`, so `file://`
still works).

**Builder:** new pure module `scripts/lib/catalogue.mjs` exporting
`buildCatalogue(manifest)` (object) — CLI does `JSON.stringify(obj, null, 2) + "\n"`.
Keep it separate from `render.mjs`'s `baked()` (that is the *client payload* in index.html,
a subset with no `variant`; the public file is a different, richer schema — duplication of a
projection function is cheaper than coupling them).

**Schema (v1):**

```json
{
  "schemaVersion": 1,
  "source": "mockups.json",
  "count": 22,
  "mockups": [
    {
      "id": "wipeout_ui", "folder": "wipeout_ui", "title": "…", "subtitle": "…",
      "density": "enterprise", "tags": ["…"], "palette": ["#FF001E"],
      "prompt": "…", "prompt_reconstructed": true,
      "pages": [
        { "path": "index.html", "label": "Enterprise Console", "variant": "light",
          "default": true, "url": "wipeout_ui/index.html",
          "previewUrl": "index.html#/wipeout_ui/index.html" }
      ],
      "references": ["wipeout_ui/references/…"],
      "order": 20, "status": "live",
      "url": "wipeout_ui/",
      "readme": "wipeout_ui/README.md",
      "variantsUrl": "wipeout_ui/variants.html"
    }
  ]
}
```

Decisions encoded above:

- **All 22 entries included, in manifest order, including the seed** (`status:"seed"`,
  `pages:[]`, `variantsUrl:null`). The public data product should describe the whole
  catalogue; the *web grid* is the thing that hides seeds. Consumers filter on `status`.
- **Explicit projection, not a copy of `mockups.json`.** Add the derived URL fields
  (`url`, `readme`, `variantsUrl`, per-page `url`/`previewUrl`) that every consumer would
  otherwise have to re-derive from folder+path rules; omit internal-only fields
  (`note`). `previewUrl` always uses the explicit form `index.html#/<folder>/<path>`
  (the viewer's `parseHash` accepts `index.html` as the page segment — verified in
  `render.mjs` client JS).
- **`schemaVersion: 1`** as its own constant (independent of the manifest's), so the public
  contract can evolve without touching `mockups.json`. No `generatedAt` timestamp
  (determinism, above).
- LF + 2-space indent; `.gitattributes` already pins `*.json text eol=lf`.

**Validator:** none new. Shape is guaranteed by construction + `catalogue.test.mjs`
unit tests (seed included, multi-page URLs correct, deterministic key order). Do **not**
add `ajv`/JSON-Schema — `validateManifestShape` already hand-validates the source, and the
output is code-generated from it.

### CATL-12 — Cross-theme component index

**Verified ground truth (inspected 2026-12-06, all 21 READMEs + all 25 pages):**

| Shape | Count |
|---|---|
| README CMP **table rows** `\| CMP-0N \| **Name** \| Description \|` | 18 of 21 themes (9–12 rows each) |
| README CMP **numbered list** `1. **CMP-01 // NAME** (Subtitle)` | `gundam_ui` only (7) |
| READMEs with **zero** CMP mentions | `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui` (their Key Features sections use `###`/bullets, no CMP ids) |
| HTML `data-component="…"` | 2 files: `gundam_ui/index.html` (7, values literally `CMP-01 // TOP_NAV_BAR`…), `wipeout_ui/design-system-reference.html` (7, values `COMP-01: TOP-BAR`… — **COMP, not CMP**) |
| HTML `data-ui-component="…"` | 2 files: `yumeroom_ui/index.html` + `full-mockup.html` (7 unique kebab slugs each, 14 assignments) |
| Pages with **no hooks at all** | 21 of 25 |

Consequences that drive the design: (1) there are exactly **two** README shapes to parse;
(2) hook↔README reconciliation can only be exact-token/slug based — there is no consistent
naming across themes (`CMP-01`, `COMP-01:`, kebab slugs), so **no fuzzy matching**;
(3) CMP-less themes are a coverage fact to report, not a parser failure.

**Outputs (both from one builder):**

- `components.json` (root, generated, drift-checked) — the AI/tooling index.
- `components.html` (root, generated, same drift gate) — human-browsable index page reusing
  `render.mjs` esc/CSS. HTML, **not** Markdown: with `.nojekyll`, Pages serves `.md` as raw
  text, so a generated `COMPONENTS.md` would be unreadable on the site (fine on GitHub, broken
  on Pages). Link it from the root hero nav alongside the existing README/references links.

**Parsers — new pure module `scripts/lib/components.mjs`** (CLI reads files; functions take
strings, mirroring `render.mjs` testability):

1. `parseReadmeComponents(text)` → `[{ cmpId, name, description }]`
   - **Section-scoped:** start at the heading matching the validator's existing
     `/^##+\s+.*(?:Key Features|Isolated UI Components)\b/im` (same regex as `HOUSE_SECTIONS`
     in `validate.mjs` — reuse, don't reinvent), stop at the next `## ` heading. This excludes
     the one stray `CMP-01`–`CMP-07` mention in gundam's Visual & Material table.
   - **Table shape:** lines matching `/^\|\s*`?(CMP-\d+)`?\s*\|/`; split on `|`, trim cells,
     skip header/separator rows (they can't match the CMP token). Strip `**`/backticks from
     name. Descriptions may contain `#`, backticks, parens — all inert to a line split.
     (Escaped `\|` inside a cell does not occur in the verified corpus; if a future row has
     one, the split must split on unescaped pipes only — note it in the test.)
   - **List shape (gundam):** `/^\d+\.\s+\*\*`?(CMP-\d+)`?\s*\/\/\s*([^*]+?)\*\*(?:\s*\(([^)]*)\))?/`
     — name = parenthetical if present else the `//` name; description = `""` (the list items
     in gundam have no body text; the hook join below supplies the linkage).
   - CMP-less READMEs → `[]`, no error (the 3 themes above).
2. `scanHtmlHooks(html)` → deduped `[{ attribute, value }]`
   - Regex `/\b(data-(?:ui-)?component)\s*=\s*["']([^"']+)["']/gi` over the page text —
     the same technique `validate.mjs` already uses for `src`/`href`/framing scans.
     The `=\s*"…"` requirement matters: yumeroom's JS/CSS contain bare `[data-ui-component]`
     selectors and prose mentions that must **not** count (verified: 14 real assignments).
   - Dedupe by `(attribute, value)` per page. Known limitation, accepted: a quoted
     `[data-ui-component="x"]` selector string inside JS would match — harmless for an
     index (it *is* referencing a real hook) and dedupe absorbs repeats. We need attribute
     values only, not element text/structure/ancestry — that is the entire reason no DOM
     parser is justified.
3. `buildComponentIndex(manifest, readmes, hooksByPage)` → the JSON object:
   - **Join rule 1 (exact id):** hook value's leading `CMP-\d+` token equals README `cmpId`
     → one merged record (gundam: 7/7 expected).
   - **Join rule 2 (slug mention):** hook value (kebab slug) appears verbatim in the README
     row's name/description → merged record (yumeroom: partial — e.g. `bedroom-header-bar`
     is named in CMP-01's description; several slugs are not mentioned anywhere in prose).
   - **Otherwise:** README-only and hook-only records stay separate. Wipeout's `COMP-0N:`
     hooks will **not** join to its `CMP-0N` rows (different token, unprovable equivalence)
     and surface as unmatched hooks — honest, visible, fixable later by the author.
   - Record shape: `{ id: "<folder>:CMP-01" | "<folder>:hook:<value>", theme, cmpId|null,
     name, description, sources: ["readme","html"], hooks: [{page, attribute, value}],
     readme: "<folder>/README.md" }`, sorted by manifest `order`, then numeric CMP id,
     then slug. Top-level `coverage` block: per-theme counts + `themesWithoutComponents`
     + unmatched-hook count. No timestamps.

**Validator integration — deliberately none in v1.1.** The current tree really does contain
unmatched hooks (wipeout COMP×7, several yumeroom slugs) and 3 CMP-less themes, so any new
finding would either fail `validate --strict` on day one (it currently passes with 0 warnings)
or be born as a warning everyone learns to ignore. The index is **descriptive**: gaps live in
`components.json`'s `coverage` block and in the generated page, where the author can act on
them. Revisit a warn-level `COMP-01-*` check only after backfill. Drift is still gated:
`components.json`/`components.html` regenerate-or-fail via `generate --check`.

**Do not "fix" the gaps inside this feature:** no editing mockups to add hooks (frozen), no
inventing CMP ids for harry_potter/metro/shoes READMEs as part of the indexer (content work,
separate decision). The indexer reports the corpus as it is.

### WORK-10 — Prompt entry / manifest update (`add`)

`node scripts/catalog.mjs add --folder <subject>_ui --title "…" --density consumer|enterprise
--tag a --tag b --palette "#FF0000" --prompt "…" [--subtitle "…"] [--reconstructed] [--seed]
[--dry-run]`

- **Flags first, interactive second.** All values come from flags (`parseArgs`,
  `multiple:true` for `--tag`/`--palette`); missing flags fall back to
  `readline/promises` prompts **only if** `stdin.isTTY`, else exit 2 with usage. Scripted,
  piped, and agent runs never hang waiting for input.
- **Disk-derived fields** (pure helpers in new `scripts/lib/author.mjs`, IO in the CLI):
  `pages[]` from `*.html` at the theme-folder root (`index.html` first + `default:true` if
  present, else first file is default; `variant` = filename stem, `index`→`"default"`;
  `label` = humanised stem — author edits semantics in `mockups.json` afterwards);
  `references[]` from `<folder>/references/**` sorted POSIX paths; `order` = max+1;
  `id` = folder (true for all 22 current entries); `status` = `--seed` ? `"seed"` : `"live"`
  (seed ⇒ `pages:[]` regardless of disk). Missing folder / no HTML (non-seed) → error.
- **Validation before write:** reuse `validateManifestShape` from `manifest.mjs` on the
  *updated* manifest; reuse its `HEX_RE`. Export `FOLDER_RE` from `manifest.mjs` (currently
  private in `validate.mjs`) and import it in both places instead of duplicating the
  `<subject>_ui` pattern a third time. Duplicate `id`/`folder` → refuse, exit 1.
- **Write:** `JSON.stringify(manifest, null, 2) + "\n"` back to `mockups.json` — key order is
  preserved by parse-then-append for existing entries; construct the new entry in the same
  key order as existing ones (`id, folder, title, subtitle, density, tags, palette, prompt,
  prompt_reconstructed, pages, references, order, status`). `--dry-run` prints the new entry
  and writes nothing. On success, print the next commands (`scaffold`, `generate`, `validate`)
  — do **not** auto-run generation silently; the author keeps the explicit gate habit.

### WORK-11 — README skeleton generator (`scaffold`)

`node scripts/catalog.mjs scaffold --folder <subject>_ui [--force] [--stdout] [--dry-run]`

Pure `renderReadmeSkeleton(entry, derived)` in `author.mjs`, where `derived` =
HTML hooks on the entry's pages (reuse CATL-12's `scanHtmlHooks`) + font families extracted
from the pages' Google Fonts `family=` params (best-effort regex, sorted, deduped).

Template = house format as *enforced* by `validate.mjs`, so a fresh skeleton passes DOCS-01
except its TODO bodies:

1. `# <title>` + subtitle line (from manifest — manifest is source of truth, not HTML `<title>`)
2. `## Original Prompt` + the exact `RECONSTRUCTED_MARKER`
   (`⚠️ **Reconstructed prompt**`, already exported from `validate.mjs`) iff
   `prompt_reconstructed`, then `> "<prompt>"` — the exact line shape DOCS-01's
   `extractQuotedPrompt` (`/^>\s*"(.+?)"\s*$/m`) parses. **Guard:** if the prompt contains
   `"` or a newline (none do today — verified), refuse with instructions instead of emitting
   a skeleton that fails parity.
3. `## Visual & Material Translations` — placeholder table + TODO row.
4. `## Key Features & Isolated UI Components` — CMP table header; one row per unique hook
   (`CMP-01…` sequential, name humanised from the hook value, description
   `TODO (hook: data-component="…")`); if no hooks, a single `CMP-01` TODO row telling the
   author to add `data-component` hooks or hand-write rows.
5. `## Design Language` — TODO bullets seeded with manifest palette hexes, extracted fonts,
   density, tags.
6. `## Reference Material` — `references[]` as backticked root-relative paths (CHK-05b form).
7. `## Files` — page filenames backticked bare (CHK-05 resolves them relative to the README).

**Safety:** refuse if `<folder>/README.md` exists unless `--force` (README is author work
product; skeleton generation must never clobber the 21 existing ones). `--stdout` prints
instead of writing (implies dry-run). After scaffolding, the printed next step is
`node scripts/catalog.mjs validate` — the skeleton is designed to pass it once TODO bodies
are filled, and prompt parity passes immediately.

## Alternatives Considered

| Recommended | Alternative | Why not (for this repo, now) |
|---|---|---|
| Two regex parsers (section-scoped line scan + attribute scan) | Markdown parser (`marked`, `markdown-it`) + HTML parser (`cheerio`, `parse5`, `node-html-parser`) | The corpus has exactly 2 README shapes and needs only attribute *values* from HTML. A parser stack parses a whole document model (headings, AST, DOM) we would immediately flatten back to strings — while adding deps, a lockfile, and version churn to a hard zero-dep constraint. Regex false-positive risk is bounded, enumerated above, and covered by fixture tests taken from the real corpus. |
| Hand-built `collectOutputs` + generated-if-committed files | Any static-site generator / bundler (Vite, Eleventy, Astro…) | Violates "no build step in CI, generated files committed, zero npm". The generators are ~50 lines of string templating over 22 entries. |
| Pure-function `renderThemePage` + shared `CATALOGUE_CSS` | Template engine (`handlebars`, `ejs`, tagged-template libs) | `render.mjs` already *is* a template string with `esc()`; a second one for 21 near-identical pages adds a dep to interpolate ~8 fields. |
| Explicit projection in `catalogue.mjs` | Ship `mockups.json` verbatim as the public file | Consumers would each re-derive URLs from folder+path rules and ingest internal fields (`note`). The projection is ~30 lines and is the product. |
| Flags + optional `readline/promises` prompts | Interactive prompt library (`inquirer`, `@clack/prompts`) | Flags are the scriptable, PowerShell-pipe-friendly primary path; `readline/promises` covers the interactive nicety in 10 lines. A prompt lib optimises for the *minority* path and still needs flag parsing beside it. |
| `parseArgs` (existing) | `commander`/`yargs` | Already rejected in v1.0; `parseArgs` with `multiple:true` covers repeatable flags (verified executing). |
| Extend `catalog.mjs` with `add`/`scaffold` subcommands | New standalone scripts | One discoverable CLI (`help` already lists commands); `loadManifest`/shape validation/ exit-code conventions are shared. (`reorganize.mjs` precedent exists, but it is a one-off migration, not a recurring workflow.) |
| Descriptive-only component index (no new validator findings) | Warn/error checks for unmatched hooks & CMP-less themes | Day-one tree has real gaps (wipeout `COMP-`, yumeroom slugs, 3 CMP-less themes); failing/warning `validate --strict` (currently 0/0) over *pre-existing descriptive gaps* the index exists to reveal would teach everyone to ignore the gate. Revisit after author backfill. |

## What NOT to Use

| Avoid | Why | Use Instead |
|---|---|---|
| **Any npm dependency at all** (parsers, `glob`, `ajv`, prompt libs, template engines) | Hard project constraint; every need above is met by built-ins over verified corpus shapes. A dep also drags `package.json`/`node_modules` into a repo whose publishing model is "commit generated files, deploy branch". | Stock Node built-ins as tabled above. |
| `<folder>/index.html` for the variant page | That path **is the frozen mockup**. Overwriting it destroys the artefact CATL-10 exists to showcase. | `<folder>/variants.html`. |
| `fetch('catalogue.json')` from catalogue JS | Breaks `file://` (opaque origin), breaking the documented offline story; the page already works via baked JSON. | Baked JSON in `index.html` (unchanged); `catalogue.json` is for external consumers over HTTP. |
| Fuzzy/name-similarity component matching | Non-deterministic judgement calls (`COMP-01: TOP-BAR` ≈ `CMP-01`?) baked into generated output; hides exactly the gaps the index should surface. | Exact CMP-token join + slug-mention join; everything else reported unmatched in `coverage`. |
| Editing mockups to add `data-component` hooks, or inventing CMP ids for the 3 CMP-less READMEs, inside CATL-12 | Mockups are frozen; README CMP backfill is author content work. Smuggling either into the indexer corrupts the "index reflects reality" contract. | Index reports corpus as-is; backfill is a separate author task the coverage block now makes visible. |
| Timestamps / `Date.now()` / random ids in any generator | Kills byte-determinism → `generate --check` becomes flaky noise instead of a gate. | Pure functions of `mockups.json` + tree contents only. |
| Auto-formatting `mockups.json` beyond parse→append | Rewriting all 22 entries' formatting in WORK-10's diff buries the one-entry change and invites merge pain. | Append-only write preserving existing key order/formatting. |
| Opening `$EDITOR` (or `notepad`/`code`) from `scaffold` | Cross-platform editor resolution on Windows/PowerShell is a swamp (`EDITOR` unset by default; GUI launch semantics differ per editor). Zero stack gain. | Write the file (or `--stdout`), print path + next command. |
| TypeScript for the new modules | Node 18 floor has no type-stripping; would require a transpiler dep or raise the floor for zero runtime benefit over `.mjs` + JSDoc conventions already in the tree. | Plain `.mjs`, JSDoc where the existing modules use it. |
| A server/route for `catalogue.json` ("endpoint") | Pages is static; a committed JSON file *is* the endpoint at a stable URL. Any server contradicts hosting constraints. | Generated root `catalogue.json`. |

## Stack Patterns by Variant

**If a theme has >1 page (`first_order_ui`, `yumeroom_ui`, `wipeout_ui` today):**
- Its card links to `<folder>/variants.html`; the variants page is the wayfinding hub
  (Preview via root viewer hash, Open direct, README). Because multi-page themes are
  where "which variant did I want?" actually happens.

**If a theme has exactly 1 page:**
- Still generate `variants.html` (uniform `variantsUrl` in `catalogue.json`), but don't
  link it from the card — the card's direct links suffice and clutter would recur 18×.

**If a theme is a seed (`status:"seed"`, `pages:[]`):**
- Present in `catalogue.json` (`variantsUrl:null`), absent from grid (existing) and from
  variant pages. `scaffold` still works for it once pages exist (hooks/fonts derive to empty).

**If an authoring run is interactive (TTY) vs scripted:**
- TTY: missing flags are prompted (`readline/promises`). Non-TTY: flags are required,
  missing → exit 2 usage. Same code path, same validation — interactivity only fills gaps.

**If a README has CMP rows but a page has no hooks (the common case):**
- Index record is README-only (`sources:["readme"]`, `hooks:[]`). This is the *expected*
  majority outcome (18 themes), not an error state.

## Version Compatibility

| Component | Compatible With | Notes |
|---|---|---|
| New v1.1 modules (built-ins only) | Node ≥18.11 | Floor set by existing `parseArgs` use; `readline/promises`, `structuredClone`, `fs/promises` all predate it. Verified executing on **v26.13.1** (this machine, 2026-12-06): `parseArgs` `multiple:true`, `readline/promises` import. |
| Generated artefacts | GitHub Pages branch deploy (unchanged), any static server, `file://` | All-relative links; `.json` files need no config. LF endings via existing `.gitattributes` (`*.html`, `*.json`, `*.md`, `*.mjs` all `eol=lf`). |
| `catalogue.json` schemaVersion 1 | `mockups.json` schemaVersion 1 | Independent counters; bump the public one only on breaking public-shape changes. |
| Existing mockups (Tailwind v3 Play CDN etc.) | Untouched | Frozen-HTML constraint: v1.1 reads mockups (hooks/fonts) but never writes them. `scaffold`'s hook row in a *new* README is the only write-adjacent-to-mockup surface, and it writes the README, not the HTML. |

## Integration map (existing files touched)

| File | Change | Feature |
|---|---|---|
| `scripts/lib/render.mjs` | Extract shared `CATALOGUE_CSS`; add `renderThemePage(entry)`, `renderComponentsPage(index)`; add `collectOutputs(manifest)`; hero nav gains Components/Catalogue links | CATL-10, CATL-12 page |
| `scripts/lib/catalogue.mjs` *(new)* | `buildCatalogue(manifest)` pure projection | CATL-11 |
| `scripts/lib/components.mjs` *(new)* | `parseReadmeComponents`, `scanHtmlHooks`, `buildComponentIndex` pure | CATL-12 |
| `scripts/lib/author.mjs` *(new)* | `derivePages`, `buildEntry`, `renderReadmeSkeleton`, helpers | WORK-10/11 |
| `scripts/lib/manifest.mjs` | Export `FOLDER_RE` (and reuse `HEX_RE`) for author validation | WORK-10 |
| `scripts/catalog.mjs` | `generate` writes/checks full output map; new `add`/`scaffold` subcommands + flags in the single `parseArgs` | All |
| `scripts/lib/validate.mjs` | **No new findings** (deliberate, above); optionally import shared `FOLDER_RE` | — |
| Generated, committed | `index.html` (nav links), `<folder>/variants.html` ×21, `catalogue.json`, `components.json`, `components.html` | CATL-10/11/12 |
| Tests *(new)* | `catalogue.test.mjs`, `components.test.mjs`, `author.test.mjs`; extend `render.test.mjs` determinism to new renderers; fixtures from real shapes (gundam list, wipeout table, yumeroom slugs, CMP-less themes, `COMP-` non-join) | All |

## Sources

- Repo inspection (HIGH, 2026-12-06): `mockups.json` — 22 entries, `id===folder` for all,
  multi-page themes exactly `first_order_ui`(2)/`yumeroom_ui`(2)/`wipeout_ui`(3), statuses
  `live`+`seed` only, no prompt contains `"` or newline; 21 READMEs — 18 table-shape CMP,
  `gundam_ui` list-shape (7), `harry_potter_moodboard_ui`/`metro_ui`/`shoes_ui` zero CMP;
  25 pages — hooks only in `gundam_ui/index.html` (7 `data-component`), 
  `wipeout_ui/design-system-reference.html` (7 `COMP-`), `yumeroom_ui/{index,full-mockup}.html`
  (7 unique `data-ui-component` slugs, 14 assignments; bare `[data-ui-component]` selectors
  in CSS/JS correctly excluded by the `="…"` pattern); every manifest page has a `<title>`.
- Existing code (HIGH): `scripts/lib/render.mjs` (`esc`, `orderedPages`, `baked`,
  `GENERATED_MARK`, hash `parseHash`/`urlFor`, single-iframe viewer), `scripts/lib/validate.mjs`
  (regex HTML scans, `HOUSE_SECTIONS`, `RECONSTRUCTED_MARKER`, `extractQuotedPrompt` contract),
  `scripts/lib/manifest.mjs` (`normalisePath`, `validateManifestShape`, `HEX_RE`),
  `scripts/catalog.mjs` (`parseArgs` strict single-call, exit codes 0/1/2).
- Executed verification (HIGH, 2026-12-06): `node --version` → v26.13.1; `parseArgs`
  `multiple:true` returns arrays / `undefined` when omitted; `node:readline/promises`
  `createInterface` present; `node scripts/catalog.mjs validate --strict` exits 0 (0 errors,
  0 warnings); `node --test` on existing suites: 24 pass. No `package.json` exists.
- Inherited v1.0 findings (not re-researched, per scope): GitHub Pages limits/branch-deploy
  behaviour, `.nojekyll` semantics, Fullscreen/History API constraints — summarized in the
  Core table; v1.1 adds no hosting surface beyond static files.

---
*Stack research for: kracked_designs v1.1 Catalogue Depth (delta on v1.0)*
*Researched: 2026-12-06*
