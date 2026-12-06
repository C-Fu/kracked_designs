# Architecture Research

**Domain:** Static generated-catalogue pipeline — integrating per-theme pages, a public JSON endpoint, a component index, and authoring CLIs into the existing manifest → generator → committed-output flow (kracked_designs v1.1 "Catalogue Depth")
**Researched:** 2026-12-06
**Confidence:** HIGH for existing-pipeline facts (read directly from `scripts/`); MEDIUM for CMP/hook reconciliation expectations (verified by inspection of all 21 READMEs + 25 mockup pages today, but README/HTML are hand-authored and will drift)

> Scope: **integration only.** This document does not re-litigate v1.0 decisions (branch-deploy Pages, `.nojekyll`, zero npm deps, one lazy iframe, hash routing). It answers one question: how do CATL-10/11/12 + WORK-10/11 attach to `mockups.json` → pure renderers → `catalog.mjs` CLI → committed artifacts without breaking the drift gate?

## TL;DR — the decisive choices

| Question | Answer |
|----------|--------|
| Where do theme pages live? | **`themes/<folder>.html`** at repo root (21 files, one per live entry) — *not* inside `<folder>/`, because `<folder>/index.html` is the frozen mockup and theme folders are author territory. Generated space stays separate from authored space, exactly as root `index.html` already does. |
| Where does the public JSON live? | **Root `catalogue.json`** — a *projection* of `mockups.json`, not a copy. `mockups.json` remains the only hand-edited source; `catalogue.json` is machine-owned, enriched with URLs, and includes seeds with explicit `status`. |
| Component index artifacts? | **`components.json`** (data) + **`components.html`** (browsable page), both rendered from one collected index object. Theme pages embed their theme's component list (anchors `id="cmp-01"` …) so `components.html` can deep-link into them. |
| Drift gate? | `generate` becomes a **multi-artifact writer** (index + catalogue.json + components.json/html + 21 theme pages); `generate --check` byte-compares *every* expected artifact and reports missing/stale/orphan-by-path. Orphan cleanup is allowed **only inside the fully machine-owned `themes/` dir**. `validate` stays source-truth only — it gains CATL-12 parse checks, never generated-freshness checks. |
| Parsing without deps? | Line/regex parsers scoped to the `Key Features & Isolated UI Components` section; HTML via **tag-scan** (`/<[^>]+>/g` then attribute regex inside the tag). Two evidenced README formats (table ×18, numbered list ×1) and three evidenced hook shapes. Naive `split('|')` is *verifiably wrong* — two live rows contain unescaped `\|` in descriptions. |
| Authoring CLIs? | **New `scripts/author.mjs`** (mirrors the `reorganize.mjs` precedent: one CLI per mutating workflow), subcommands `prompt` + `skeleton`. Manifest writes are whole-file `JSON.stringify(…,2)+'\n'` via tmp-file + rename — verified byte-identical round-trip against today's `mockups.json`, so updates are diff-clean and re-runs are no-ops. |
| Build order? | **A** catalogue.json + multi-artifact `--check` → **B** component parsers/index + validate CATL-12 → **C** theme pages (consumes A+B) → **D** authoring CLIs (dogfoods the whole pipeline). |

## Standard Architecture

### System Overview

The v1.0 pipeline has three layers — hand-edited sources, pure transforms, committed outputs — and v1.1 adds exactly one new input edge (README + mockup HTML, read-only) and three new output artifacts. Nothing flows backwards: generated files are never read back as inputs (except by `--check` for comparison).

```
┌────────────────────────────────────────────────────────────────────────┐
│ SOURCES (hand/agent-authored — the only editable inputs)               │
│  mockups.json          <folder>/README.md        <folder>/*.html       │
│  (22 entries,          (21 house-format,        (25 frozen mockup     │
│   schemaVersion 1)      CMP tables/lists)        pages, hooks opt-in) │
└───────┬──────────────────────┬──────────────────────┬──────────────────┘
        │ loadManifest         │ read (CATL-12 only)  │ read (CATL-12 only)
        ▼                      ▼                      ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PURE LIBS  scripts/lib/   (no writes; catalog.mjs / author.mjs own IO)│
│  manifest.mjs   shape validation + serialiseManifest (unchanged schema)│
│  public.mjs     NEW: orderedPages, toPublicEntry, buildCatalogue,      │
│                 renderCatalogueJson        (manifest → public shape)   │
│  render.mjs     renderCatalogue (root index, modified: theme link) +   │
│                 renderThemePage (NEW strip: per-theme page)            │
│  components.mjs NEW: parseCmpTable / parseCmpList / extractHooks       │
│                 (pure parsers) + collectComponents (disk reads,        │
│                 returns index + issues[])                              │
│  validate.mjs   collectFindings (modified: + CATL-12 parse checks)     │
└───────┬────────────────────────────────────────────────────────────────┘
        │ strings / index object            ▲ issues[] (validate + generate)
        ▼                                   │
┌────────────────────────────────────────────────────────────────────────┐
│ CLI  scripts/catalog.mjs generate [--check]   (modified, async)        │
│      scripts/author.mjs prompt|skeleton      (NEW, mutating)           │
└───────┬────────────────────────────────────────────────────────────────┘
        ▼  ALL committed — Pages branch deploy runs no build
┌────────────────────────────────────────────────────────────────────────┐
│ GENERATED OUTPUTS (never hand-edit; --check byte-compares each)        │
│  index.html            catalogue.json      components.json             │
│  components.html       themes/<folder>.html ×21                        │
└────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | v1.1 change |
|-----------|---------------|-------------|
| `mockups.json` | Single source of truth (22 entries: 21 live/draft + 1 seed, 25 pages) | **Unchanged schema.** No new fields needed — theme page path, public URLs, and component data are all *derived*. Resist adding `themePage:`/`components:` fields here; derived-on-generate is the existing philosophy. |
| `scripts/lib/manifest.mjs` | Schema definition (`validateManifestShape`), `loadManifest`, `normalisePath` | **Modify:** add pure `serialiseManifest(manifest)` (shape-validate → `JSON.stringify(m, null, 2) + '\n'`). Stays write-free per its stated contract; `author.mjs` owns the write. |
| `scripts/lib/public.mjs` *(new)* | The one public projection: `orderedPages`, `toPublicEntry`, `buildCatalogue`, `renderCatalogueJson` | New pure leaf module. `render.mjs`'s `baked()` and `catalogue.json` both consume `toPublicEntry` so the embedded data and the endpoint can never diverge in field *meaning* (baked gains `variant`/`url` fields — client JS ignores extras). |
| `scripts/lib/render.mjs` | `renderCatalogue(manifest)` → root `index.html`; `esc`, `GENERATED_MARK` | **Modify:** import `orderedPages`/`toPublicEntry` from `public.mjs`; card gains a `themes/<folder>.html` link; export `esc`. **Add:** `renderThemePage(entry, themeComponents)` pure renderer. |
| `scripts/lib/components.mjs` *(new)* | CMP/hook parsers (pure) + `collectComponents(rootDir, manifest)` (reads READMEs + pages, joins hooks, returns `{ themes, summary, issues[] }`) | New. Follows `validate.mjs` precedent: a lib may *read* disk and return structured results; only CLIs write. `issues[]` reuses the finding shape `{level, code, message, path}` so `validate` merges them and `generate` prints/fails on error-level ones. |
| `scripts/lib/validate.mjs` | `collectFindings()` — CHK/DOCS structural checks | **Modify:** add CATL-12 checks (below) fed by `components.mjs` parsers; extend `summary`. No freshness checks. |
| `scripts/catalog.mjs` | CLI: `validate`, `generate [--check]` | **Modify:** `generate` collects components, renders the full artifact map, writes or `--check`s all of it. `validate` output gains component counts. |
| `scripts/author.mjs` *(new)* | CLI: `prompt` (WORK-10), `skeleton` (WORK-11) | New. Tmp-file+rename manifest writes; refuses to overwrite an existing README. |
| Generated artifacts | Committed outputs served byte-for-byte from Pages root | `catalogue.json`, `components.json`, `components.html`, `themes/*.html` are new. All are picked up automatically by CHK-06 (UTF-8 scan covers `.json`/`.html`) — which is desirable, not a conflict. |

## Recommended Project Structure

Only **one new directory** (`themes/`, machine-owned) and **two new lib files + one CLI** enter the tree. Everything else is additive inside existing files.

```
mockups.json                     # SOURCE — unchanged, hand-edited
catalogue.json                   # GENERATED (CATL-11) — public projection of mockups.json
components.json                  # GENERATED (CATL-12) — machine-readable component index
components.html                  # GENERATED (CATL-12) — browsable component index
index.html                       # GENERATED (v1.0) — root catalogue (modified: theme links)
themes/                          # GENERATED (CATL-10) — fully machine-owned directory
└── <folder>.html                #   one per live entry (21); seed gets none
<folder>/                        # AUTHOR territory — untouched by generators
├── index.html                   #   frozen mockup (default page)
├── README.md                    #   hand/agent-authored (skeleton CLI refuses to overwrite)
└── references/
scripts/
├── catalog.mjs                  # validate / generate [--check]  (generate now multi-artifact)
├── author.mjs                   # NEW: prompt / skeleton (WORK-10/11)
├── reorganize.mjs               # unchanged (precedent for author.mjs)
└── lib/
    ├── manifest.mjs             # + serialiseManifest (pure)
    ├── public.mjs               # NEW: public projection + catalogue.json renderer
    ├── render.mjs               # renderCatalogue (theme link) + renderThemePage (new)
    ├── components.mjs           # NEW: parsers + collector + components renderers
    ├── validate.mjs             # + CATL-12 checks
    └── *.test.mjs               # co-located tests per lib (existing convention)
```

### Structure Rationale

- **`themes/<folder>.html`, not `<folder>/variants.html`:** `<folder>/index.html` *is* the mockup (frozen, must keep that name). Putting generated pages inside theme folders (a) mixes machine-owned files into author territory that WORK-11 also writes to, (b) risks confusion with manifest `pages[]` (CHK-04 self-containment scans manifest pages — a generated page listed nowhere is fine, but a human scanning the folder can't tell author from machine), and (c) scatters drift/orphan detection across 21 folders instead of one enumerable directory. Root-level generation is already the house pattern (`index.html` generated at root, mockups in folders).
- **`catalogue.json` ≠ `mockups.json`:** the manifest carries authoring concerns (`order`, freeform `note`, seed entries with `pages: []`). The public endpoint is a *curated projection* — stable field set, resolved relative URLs, explicit `status` — so the public contract can evolve without a manifest schema bump. Consumers must never be pointed at `mockups.json` directly.
- **Seeds:** included in `catalogue.json`/`components.json` coverage metadata with `status: "seed"`, `pages: []`, `themePage: null`; excluded from root cards and from `themes/` generation — mirroring `renderCatalogue`'s existing filter (`status !== 'seed' && pages.length > 0`). One filter expression, reused everywhere, no new policy.
- **No generated file joins `mockups.json`'s `pages[]`.** Theme pages and `components.html` are navigation surfaces, not mockups; listing them as pages would drag them into CHK-02/CHK-04 and the iframe viewer. They are linked, never previewed.

## Architectural Patterns

### Pattern 1: One collector, many pure renderers (extends the v1.0 split)

**What:** Disk-reading and string-rendering stay in separate modules. `collectComponents` (async, reads READMEs/pages) returns one index object; `renderComponentsJson`, `renderComponentsPage`, and `renderThemePage(entry, themeSlice)` are pure string functions of it (or of the manifest). The CLI is the only place that composes IO.

**When:** Always, for every v1.1 artifact. `catalogue.json` needs no collector (manifest-only), which is precisely why README edits cannot drift it — document that asymmetry (below).

**Trade-offs:** A theme page now depends on README content (its component section), so a README CMP edit makes `generate --check` fail until regeneration. That is *desired* — it's the same gate that already covers prompt parity — but it must be a conscious choice, not an accident of import order.

**Example:**
```js
// scripts/catalog.mjs — generate (sketch)
const manifest = await loadManifest(root);
const index = await collectComponents(root, manifest);          // reads READMEs + pages
const fatal = index.issues.filter((i) => i.level === 'error');
if (fatal.length) { /* print, exit 1, write nothing */ }

const outputs = new Map([
  ['index.html', renderCatalogue(manifest)],
  ['catalogue.json', renderCatalogueJson(manifest)],
  ['components.json', renderComponentsJson(index)],
  ['components.html', renderComponentsPage(index)],
  ...manifest.mockups.filter(live)
    .map((e) => [`themes/${e.folder}.html`,
                 renderThemePage(e, index.themes.find((t) => t.id === e.id))]),
]);
// --check: byte-compare every entry + orphan scan of themes/; else write all.
```

### Pattern 2: The artifact map is the drift gate

**What:** `generate` builds a `Map<relPath, string>` of *every* expected artifact, then either writes all or compares all. `--check` additionally scans `themes/*.html` for files not in the map (orphans from removed/renamed entries). Missing-on-disk counts as stale. This generalises today's single-file compare without changing its semantics.

**Write policy:** plain sequential writes for generated files (a crash mid-write is recovered by re-running `generate`; git sees the partial state). Tmp+rename is reserved for `mockups.json` in `author.mjs`, the one hand-authored file a truncated write would actually destroy.

**Determinism rules (all artifacts):** no timestamps, no absolute paths, no `process.cwd()` leakage; entries sorted by manifest `order` (id tiebreak); pages default-first via the shared `orderedPages`; paths POSIX (`themes/${folder}.html` literal, manifest paths already validated POSIX by `normalisePath`); output strings use `\n` only (parsers must strip `\r` from captured README/HTML text — Windows checkouts may be CRLF); JSON is `JSON.stringify(obj, null, 2) + '\n'` with keys constructed in fixed insertion order. Verified today: `JSON.stringify(JSON.parse(mockups.json), null, 2) + '\n'` is **byte-identical** to the committed file (28,572 bytes), which is what makes WORK-10's whole-file rewrite diff-clean.

### Pattern 3: Section-scoped, format-tolerant line parsing (CATL-12 READMEs)

**What:** Parse only inside the section whose heading matches the existing `HOUSE_SECTIONS` Key-Features regex (`/^##+\s+.*(?:Key Features|Isolated UI Components)\b/im`, already in `validate.mjs`), ending at the next `##` heading. Inside, accept **two** evidenced formats:

- **Table (18 of 21 themes):** rows like `| \`CMP-01\` | **Name** | Description |`. Regex:
  ```js
  /^\|\s*`?(CMP-\d+)`?\s*\|\s*\*\*(.+?)\*\*\s*\|(.*)\|\s*$/
  ```
  The description group is **greedy to the final pipe**. This is not pedantry: `blueprint_cad_ui` CMP-04's description contains `|<-- N USER SEATS -->|` and `imperial_ui` CMP-09's contains a 10-pipe ticker string — naive `split('|')` yields 7 and 11 parts on live data. Both rows end with `|`, so greedy-to-last-pipe is safe. Header rows vary (`| ID | Component | What it is |` in `first_order_ui`) — the parser keys on the `CMP-\d+` first cell, never on header text.
- **Numbered list (`gundam_ui` only):** `1. \*\*\`CMP-01 // TOP_NAV_BAR\*\* (Household Header & Search)\*\*` followed by indented `- …` bullets. Capture code, the `// HOOK_NAME` slug (which matches its HTML `data-component` suffix verbatim), the parenthetical display name, and join following bullets as the description. (Note: gundam's README contains 10 `CMP-\d+` mentions but only 7 list entries — the extras are prose in the Visual table. Section scoping is what makes this parser correct.)

Plain-text normalisation for `name`/`description`: strip `**`, backticks, and `[text](url) → text`; collapse whitespace. Store plain text only — the index is an AI-consumption surface, markdown furniture adds noise.

**Zero-component themes are valid data, not errors.** `harry_potter_moodboard_ui`, `metro_ui`, and `shoes_ui` use a `## Key Features & Material Translations` heading (which passes DOCS-01's regex) with **no CMP entries at all**. The parser returns `[]`; the index records the theme with `components: []` and coverage metadata. See the CATL-12 validation policy under Data Flow.

### Pattern 4: Tag-scan hook extraction (CATL-12 HTML)

**What:** Scan with `/<[^>]+>/g`; inside each tag string, extract attributes with `/\b(data-(?:ui-)?component(?:-id|-role)?)\s*=\s*(["'])(.*?)\2/g`. This excludes, by construction: CSS selectors (`[data-ui-component]` in `<style>` — no `=`), prose mentions (`data-ui-component` in text nodes — outside any tag), and `<code>data-component</code>` legends. Tag-scan is not a DOM parser and doesn't need to be: attribute values in this corpus contain no `>` or quotes.

**Evidenced hook shapes (only 3 page files have any):**

| Source | Shape | Count |
|--------|-------|-------|
| `gundam_ui/index.html` | `data-component="CMP-01 // TOP_NAV_BAR"` | 7 (CMP-06 appears *after* CMP-07 in DOM order — preserve document order, never assume sorted) |
| `wipeout_ui/design-system-reference.html` | `data-component="COMP-01: TOP-BAR"` | 7 — note **`COMP-` not `CMP-`** |
| `yumeroom_ui/index.html` + `full-mockup.html` | `data-ui-component="sleep-score-hologram"` + `data-component-id="UI-02"` (+ `data-component-role="…"` on full-mockup) | 7 per page, same slugs on both pages |

**Reconciliation (best-effort join, recorded — never an error):** for each README component, try in order: (a) numeric-token match `(CMP|COMP)-(\d+)` hook value ↔ CMP number (covers gundam + wipeout, where names genuinely differ: README "Header & System ID" vs hook `COMP-01: TOP-BAR`); (b) `UI-\d+` token in README name/description ↔ `data-component-id`; (c) hook slug occurring verbatim in the README row text (yumeroom CMP-01's description literally contains `data-ui-component=bedroom-header-bar`). Matched hooks attach to the component as `{page, attr, value, id, role}`; leftovers land in per-theme `unmatchedHooks[]`. Absence of hooks is the *normal* case (18 of 21 themes have none) — coverage is reported as data (`hookCoverage: "full"|"partial"|"none"`), never as a finding.

### Pattern 5: Authoring CLIs mutate sources, never outputs (WORK-10/11)

**What:** `author.mjs` writes only hand-authored files (`mockups.json`, a *new* `<folder>/README.md`). It never regenerates outputs — after a prompt update the tree is intentionally stale and `generate --check` says so, with the CLI printing the exact remedy command. This keeps one writer per artifact class: humans/agents → `author.mjs` → sources → `catalog.mjs generate` → outputs.

## Data Flow

### Generate flow (the pipeline after v1.1)

```
mockups.json ──loadManifest──┬─► renderCatalogue ───────────► index.html
                             ├─► buildCatalogue ────────────► catalogue.json (manifest-only!)
<folder>/README.md ─┐        │
<folder>/<page>.html│ collectComponents ─► index object ─┬─► components.json
                    └─────────────────────────────────────┼─► components.html
                                                          └─► themes/<folder>.html (component section)
              all five output classes ─► artifact map ─► write-all │ --check-compare-all (+ themes/ orphan scan)
```

Key asymmetry, by design: **`catalogue.json` drifts only when the manifest changes; theme pages/components drift when READMEs change too.** `catalogue.json` is the stable public contract; the component-bearing artifacts are the documented-by-construction layer. A README-only edit therefore fails `--check` with a message naming `components.*`/`themes/*` — correct and helpfully specific.

### Authoring flows

**WORK-10 prompt entry:**
```
node scripts/author.mjs prompt --id <id> --prompt-file <path> [--reconstructed]
  loadManifest → find entry (unknown id → exit 2, list valid count)
  → if prompt & flag already equal: print "already up to date", exit 0, write nothing   ← idempotent
  → else set fields in place (key order preserved by JS objects)
  → validateManifestShape(new) throws → exit 1, write nothing
  → serialiseManifest → write mockups.json.tmp → rename over mockups.json
  → print: changed fields + "run: node scripts/catalog.mjs generate" (+ skeleton hint if README missing)
```
Long prompts in PowerShell 5.1 quoting are miserable — `--prompt-file` (UTF-8) is the primary path, `--prompt "..."` the convenience path. `--reconstructed` presence sets `prompt_reconstructed: true`; its absence means *verbatim* (`false`) — there is deliberately no tri-state "leave unchanged" flag, because DOCS-01's bidirectional marker check makes the flag's value observable everywhere and ambiguity is how mislabeled prompts happen. Scope guard: WORK-10 updates **existing** entries (including seed→live prompt recording). Creating a brand-new entry needs title/palette/tags/density/order/pages — too many underivable fields for one flag set; hand-edit + `validate` remains the creation path, flagged for the roadmap.

**WORK-11 README skeleton:**
```
node scripts/author.mjs skeleton --id <id>
  entry exists? ── <folder>/README.md exists → "already exists", exit 0, no write   ← idempotent, never clobbers
  else render from entry + on-disk page/reference lists:
    # <title> / <subtitle>
    ## Original Prompt ── > "<prompt>"   (ONE line: validate's extractQuotedPrompt is /^>\s*"(.+?)"\s*$/m)
                         ── > ⚠️ **Reconstructed prompt** …   iff entry.prompt_reconstructed
                            (import RECONSTRUCTED_MARKER from validate.mjs — never retype it)
    ## Visual & Material Translation ── TODO table shell (3-col house header, zero data rows)
    ## Key Features & Isolated UI Components ── CMP table header + <!-- TODO --> , NO example row
       (an example CMP-01 row would be parsed into the component index — skeleton must emit zero)
    ## Design Language ── TODO prose placeholder
    ## Reference Material ── entry.references, folder-prefix stripped for folder-relative links
    ## Files ── entry.pages (path + label) + references, derived from manifest — never scraped from HTML
```
A correct skeleton passes DOCS-01 and CHK-05 immediately (all six house sections present; prompt parity exact; every listed file exists per CHK-02). Fill-in prose is the author's next step; `validate --strict` stays green in the meantime. Prompt-first ordering matters: run `prompt` before `skeleton` so the quoted blockquote is born correct.

### Validation additions (CATL-12) — severity policy

`validate.mjs` imports the pure parsers from `components.mjs` and adds, per live theme:

| Code | Level | Trigger | Rationale |
|------|-------|---------|-----------|
| `CATL-12-duplicate-cmp` | **error** | Same `CMP-NN` twice in one theme's section | Index keys must be `(theme, number)`-unique; silent overwrite = lost component |
| `CATL-12-unparseable-row` | **error** | Line inside the section matches `/CMP-\d+/` table/list shape but the parser regex rejects it | Prevents silent drops when a future README invents a third format — fail loudly at authoring time |
| `CATL-12-cmp-gap` | warn | Numbers not contiguous `1..max` | Real signal (renumbering accident), but currently… verify against tree in-phase; warn keeps v1.0-green tree green until cleaned |
| `CATL-12-no-components` | warn | Live theme parses 0 CMP entries (3 themes today: harry_potter, metro, shoes) | Warn, **not error**: error would retroactively fail the shipped v1.0 tree for a v1.1 feature. Roadmap choice: accept 3 standing warnings or backfill CMP tables for those READMEs in the same phase to restore strict-green. |
| `CATL-12-duplicate-hook` | warn | Same hook value twice on one page | Cheap integrity signal; absence/unmatched hooks are *not* findings (opt-in authoring) |

`collectComponents` returns these as `issues[]`; `validate` merges them into `findings` (it remains the owner of codes/severity policy presentation), and `generate` fails *before writing anything* if any issue is error-level — otherwise `--check` could bless a components.json that silently dropped a row. Summary gains `componentsParsed`, `themesWithComponents`, `hooksFound`.

### Artifact schemas (sketch)

```jsonc
// catalogue.json — manifest-only projection, seeds included, no timestamps
{ "schemaVersion": 1,
  "generatedBy": "Generated by `node scripts/catalog.mjs generate` from mockups.json. Do not edit by hand.",
  "site": "https://c-fu.github.io/kracked_designs/",
  "mockups": [ { "id": "gundam_ui", "folder": "gundam_ui", "title": "…", "subtitle": "…",
    "density": "consumer", "tags": ["…"], "palette": ["#…"],
    "prompt": "…", "prompt_reconstructed": false, "status": "live", "order": 3,
    "readme": "gundam_ui/README.md", "themePage": "themes/gundam_ui.html",
    "pages": [ { "path": "index.html", "label": "Household Inventory", "variant": "default",
                 "default": true, "url": "gundam_ui/index.html", "preview": "#/gundam_ui" } ],
    "references": ["gundam_ui/references/gundam-household-reference.jpg"] } ] }

// components.json — collector output
{ "schemaVersion": 1, "generatedBy": "… from README CMP entries and HTML data-component hooks.",
  "themes": [ { "id": "…", "folder": "…", "title": "…", "readme": "…/README.md",
    "themePage": "themes/…html", "hookCoverage": "partial|full|none",
    "components": [ { "code": "CMP-01", "number": 1, "name": "…", "description": "…",
      "source": "readme-table|readme-list", "hookName": "TOP_NAV_BAR|null",
      "hooks": [ { "page": "index.html", "attr": "data-component",
                   "value": "CMP-01 // TOP_NAV_BAR", "id": null, "role": null } ] } ],
    "unmatchedHooks": [ /* hook instances no join rule claimed */ ] } ],
  "summary": { "themes": 21, "components": 193, "themesWithComponents": 18, "hooks": 28 } }
```
Counts from today's inspection (verify in-phase): 186 table-row CMPs across 17 themes + 7 list CMPs in gundam = **193 components, 18 themes**; hook instances ≈ 7 (gundam) + 7 (wipeout) + 14 (yumeroom, both pages). `preview` mirrors the root viewer's hash contract (`#/gundam_ui`, `#/wipeout_ui/dark-mode.html` for non-index pages) — replicate `urlFor`'s rule in `public.mjs`, don't import client JS. All URLs relative (no leading `/`) so the subpath deploy and forks both work; `site` is the single absolute base.

### Request Flow (Pages serving — unchanged)

```
Browser ──► GitHub Pages (branch deploy, master/(root), .nojekyll, static)
              index.html ──hash──► viewer iframe ──► <folder>/<page>.html (frozen mockup)
              catalogue.json / components.json ──► AI tools, curl, fetch (new in v1.1)
              themes/<folder>.html ──deep links──► ../#/<folder>/<page> (root viewer) + direct open
              components.html ──anchors──► themes/<folder>.html#cmp-01
```
Theme pages carry **no iframe** (one-iframe-per-document discipline; they're indexes). Their primary variant links target the root viewer's hash route, secondary links open the mockup directly — noscript-safe without JS.

### State Management

None at runtime (fully static). The only "state" is the committed artifact set vs. the artifact map — `--check` is the reconciliation, run by hand (no CI build step exists to run it; same as v1.0).

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| Today: 21 themes, 25 pages, 193 components | Everything above. Generation is milliseconds; 21 theme pages ≈ trivial bytes. |
| 100+ themes | `themes/` enumeration stays O(1) (manifest-driven). Component collector reads grow linearly — fine. Watch: root `index.html` card grid and `components.html` length; both already tolerate filtering (root) / will rely on browser find (components). No pagination engineering needed. |
| Forks / renamed repos | Relative paths everywhere except the single `site` field in `catalogue.json` — regenerate and exactly one field changes. |

**First bottleneck:** authoring consistency, not compute — new READMEs inventing a third CMP format. That's why `CATL-12-unparseable-row` is an error and the skeleton emits the canonical table shell.

## Build Order (roadmap recommendation)

| Step | Delivers | Depends on | Why this position |
|------|----------|-----------|-------------------|
| **A. Public projection + multi-artifact generate** | `public.mjs` (`orderedPages`, `toPublicEntry`, `buildCatalogue`, `renderCatalogueJson`), `serialiseManifest`, `catalog.mjs generate` refactor to artifact map + `--check` (+ orphan scan stub for `themes/`), root-card theme link *(link targets created in C — land the link in C instead to avoid a window of dead links)* | — | Lowest risk, pure manifest→JSON. Establishes the artifact-map machinery every later step reuses, and `catalogue.json` (CATL-11) can ship independently. |
| **B. Component index** | `components.mjs` parsers + collector, `components.json`/`components.html`, CATL-12 validate checks, golden-count tests against the real tree | A (artifact map) | Riskiest parsing isolated while theme pages don't yet depend on it. Fixtures must include: pipe-in-description rows (blueprint CMP-04, imperial CMP-09), gundam list format, section-scoping (gundam Visual-table CMP mention), wipeout `COMP-` join, yumeroom `UI-NN`/slug joins, CSS/prose exclusion. |
| **C. Theme pages** | `renderThemePage(entry, themeComponents)`, 21 files under `themes/`, root-card link, `components.html` anchors → `themes/…#cmp-nn` | A (projection/links), B (component sections + anchors) | Consumes both predecessors; doing it before B would mean regenerating all theme pages when components land anyway. |
| **D. Authoring CLIs** | `scripts/author.mjs` (`prompt`, `skeleton`), tmp+rename write, manifest round-trip test | A (`serialiseManifest`), existing DOCS-01 exports | Dogfoods the finished pipeline: skeleton output must pass `validate --strict`, prompt update must trip then satisfy `generate --check`. Lands last because it exercises everything. |

Parallel-safe: B's parsers and A's `public.mjs` are independent modules — but the *generate refactor* in A must land first so B/C plug into one artifact map rather than three ad-hoc compares.

## Anti-Patterns

### Anti-Pattern 1: Storing derived data in `mockups.json`

**What people do:** Add `components: [...]` or `themePage:` fields to the manifest "for convenience."
**Why it's bad:** Creates a second hand-maintained copy of README-derived truth; the moment a CMP row is renamed, manifest and README disagree and there are two candidates for which is wrong. Breaks the single-source-of-truth contract v1.0 shipped.
**Do this instead:** Derive at generate time. The manifest schema stays at v1.0 shape; every v1.1 artifact is reproducible from sources.

### Anti-Pattern 2: Generating theme pages inside theme folders

**What people do:** Emit `<folder>/variants.html` next to the mockup.
**Why it's bad:** Pollutes frozen author territory, invites confusion with manifest `pages[]`, and forces orphan detection to scan 21 folders (and distinguish generated files from author files by marker-sniffing, the CHK-03 root-index trick repeated 21×).
**Do this instead:** `themes/<folder>.html` — one machine-owned directory, enumerable, deletable wholesale.

### Anti-Pattern 3: Splitting table rows on `|`

**What people do:** `line.split('|')` → cells.
**Why it's bad:** Verifiably broken on live data (blueprint CMP-04: 7 parts; imperial CMP-09: 11 parts) due to unescaped pipes inside descriptions. Silent corruption — rows parse "successfully" with truncated descriptions.
**Do this instead:** Anchored regex with greedy description to the final pipe (Pattern 3), plus an error-level finding for any CMP-shaped line the regex rejects.

### Anti-Pattern 4: Regexing the whole HTML file for hook names

**What people do:** `/data-(?:ui-)?component\s*=\s*"([^"]*)"/g` over the raw file.
**Why it's bad:** Matches text-node prose, `<code>` legends, and any future JS string/template containing the pattern; yumeroom's pages contain several such mentions. Counts become fiction.
**Do this instead:** Tag-scan first (`/<[^>]+>/g`), extract attributes only within matched tags. Still dependency-free, but structurally scoped.

### Anti-Pattern 5: Making `validate` own generated-freshness

**What people do:** Add "catalogue.json is stale" errors to `collectFindings`.
**Why it's bad:** Duplicates the gate (two tools, two messages), couples source-truth checks to output state, and breaks the clean contract that `validate` = sources, `generate --check` = outputs.
**Do this instead:** One freshness gate (`generate --check`, artifact map). `validate` gains only source-side CATL-12 parse checks.

### Anti-Pattern 6: Timestamps or absolute paths in generated JSON

**What people do:** Add `"generatedAt": new Date().toISOString()` or bake `C:\Users\…` / leading-slash URLs.
**Why it's bad:** `--check` becomes flaky-by-construction (never byte-stable) or breaks under the `/kracked_designs/` subpath and on any fork/clone path.
**Do this instead:** Determinism rules in Pattern 2. Relative POSIX paths; `site` once at top level.

### Anti-Pattern 7: Authoring CLI that auto-regenerates or clobbers

**What people do:** `prompt` command rewrites the manifest *and* regenerates outputs; `skeleton --force` overwrites README.md.
**Why it's bad:** Two writers for outputs means two failure modes to debug; clobbering a hand-authored README destroys the exact content the catalogue exists to preserve.
**Do this instead:** `author.mjs` mutates sources only, refuses overwrites (no `--force` in v1), prints the `generate` remedy. Idempotent no-ops on re-run.

## Integration Points

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `manifest.mjs` ↔ all libs | `loadManifest` / `validateManifestShape` / `serialiseManifest` (pure) | Schema defined once; `serialiseManifest` re-validates before stringify so `author.mjs` cannot write a malformed manifest even if its own logic errs. |
| `public.mjs` ↔ `render.mjs` | `orderedPages`, `toPublicEntry` imported by `render.mjs` (`baked()`); `esc` exported from `render.mjs` for theme/components renderers | One-way imports, no cycles: `public.mjs` imports nothing local; `components.mjs` imports `esc` (or a tiny local copy — but exported `esc` is preferable). |
| `components.mjs` ↔ `validate.mjs` | Parsers + `issues[]` findings shape | Validate owns severity *presentation*; collector owns detection. Generate consumes the same `issues[]` and refuses to write on error-level. |
| `components.mjs` ↔ `render.mjs` | `renderThemePage(entry, themeComponents)` | Optional second arg (absent in unit tests → component section omitted). Generate always passes it. |
| `catalog.mjs` ↔ disk | Artifact map write / `--check` compare / `themes/` orphan scan+delete | Only delete path in the whole system — scoped to `themes/*.html` not in the expected set, announced in output. |
| `author.mjs` ↔ `mockups.json` | Tmp-file + rename; `RECONSTRUCTED_MARKER` imported from `validate.mjs` | Marker string has exactly one definition. Skeleton's six headings should mirror `HOUSE_SECTIONS` labels — consider exporting that list too, so skeleton and validator can't drift apart. |
| Generated ↔ Pages | Static files, relative links; `themes/` pages link `../`, `../<folder>/…`, `../#/<folder>/<page>` | Hash preview links reuse the v1.0 viewer contract unchanged; no new client JS anywhere in v1.1. |

### External Services

None new. GitHub Pages serves the new artifacts as static files (`/kracked_designs/catalogue.json`, `/kracked_designs/components.html`, `/kracked_designs/themes/gundam_ui.html`) with no configuration — the `.nojekyll` byte-for-byte root deploy already covers them. CHK-06's UTF-8 walk automatically includes the new files (`.json`/`.html` are in `CODE_EXT`), which is a feature: generated output encoding is gated for free.

## Sources

- `scripts/lib/render.mjs` — `renderCatalogue`, `baked()` projection (drops `variant`/`references` today), `orderedPages`, `pagePath`, `GENERATED_MARK`, one-iframe viewer + hash contract (`#/<folder>/<page>`). HIGH (primary source read 2026-12-06)
- `scripts/lib/validate.mjs` — `collectFindings`, CHK-01…06, DOCS-01 (`HOUSE_SECTIONS`, `RECONSTRUCTED_MARKER`, `extractQuotedPrompt` single-line `^>\s*"(.+?)"\s*$`, bidirectional marker/prompt-parity checks), loose-root-html marker recognition. HIGH
- `scripts/lib/manifest.mjs` — schema (`SCHEMA_VERSION 1`, `ID_RE`, exactly-one-default-page, POSIX normalisation), pure-module contract. HIGH
- `scripts/catalog.mjs` — `parseArgs` CLI, exit codes 0/1/2, single-file `generate --check` compare. HIGH
- `mockups.json` — 22 entries (21 live + 1 seed), 25 pages; multi-page themes: `first_order_ui` (2), `yumeroom_ui` (2), `wipeout_ui` (3). Round-trip verified byte-identical under `JSON.stringify(·, null, 2) + '\n'` (28,572 bytes, LF). HIGH (inspected + executed 2026-12-06)
- README CMP census (executed 2026-12-06): table format in 17 themes (186 rows), list format in `gundam_ui` (7 entries; 10 raw `CMP-\d+` mentions), zero CMPs in `harry_potter_moodboard_ui`/`metro_ui`/`shoes_ui`; pipe-in-description rows at `blueprint_cad_ui` CMP-04 and `imperial_ui` CMP-09 (naive split → 7/11 parts); zero escaped pipes corpus-wide. HIGH for the census, MEDIUM forward-looking (hand-authored content drifts)
- HTML hook census (executed 2026-12-06): hooks only in `gundam_ui/index.html` (7× `data-component="CMP-NN // …"`), `wipeout_ui/design-system-reference.html` (7× `data-component="COMP-NN: …"`), `yumeroom_ui/index.html` + `full-mockup.html` (7× `data-ui-component` slug + `data-component-id="UI-NN"` per page; CSS/prose false-positive sources present). HIGH for the census
- `.planning/PROJECT.md` (v1.1 milestone: CATL-10/11/12, WORK-10/11; constraints: zero deps, Pages root deploy, relative links, non-destructive mockups) and v1.0 `STACK.md`/`FEATURES.md` (baked-data precedent, `data-component` conditional-field finding). HIGH

### Open gaps for phase planning

- Exact CATL-12 warn-vs-backfill decision for the 3 zero-CMP themes (strict-green vs standing warnings) — roadmap call, not architecture.
- Whether `generate` should *delete* orphan `themes/*.html` or only report them under `--check` (recommendation above: delete + announce; confirm in plan).
- WORK-10 scope: entry *creation* (new theme object) vs update-only — recommendation is update-only for v1.1; creation is a separate, flag-heavy plan if wanted.

---
*Architecture research for: kracked_designs v1.1 Catalogue Depth (integration into existing manifest → generator → committed-output pipeline)*
*Researched: 2026-12-06*
