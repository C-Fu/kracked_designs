# Stack Research

**Domain:** static zero-dependency catalogue site (GitHub Pages) + design-token engine, extended with a planned-theme shelf and 17 new catalogue themes
**Researched:** 2026-12-10
**Confidence:** HIGH (grounded in the committed codebase; no new external libraries, so nothing needs Context7 verification)

## TL;DR

**Add no dependencies.** v2.3 is a data + generator milestone, not a tooling milestone:

| Need | Answer |
|------|--------|
| Planned-themes data | New root **`planned-themes.json`** (hand-authored, `schemaVersion: 1`) |
| Schema validation | Hand-written structural checks in a new pure leaf **`scripts/lib/planned.mjs`** (the `manifest.mjs` / `themes.mjs` pattern) |
| Upcoming page | New generated artifact **`upcoming.html`**, rendered by a new **`scripts/lib/upcoming.mjs`**, registered in `scripts/lib/artifacts.mjs` |
| Root shelf | A new section rendered inside `renderCatalogue` from the same merged data and the same renderer function as `upcoming.html` |
| Promotion workflow | Existing `node scripts/catalog.mjs add` + a drift guard (`planned ∩ live = ∅`) that fails `validate --strict` until the planned entry is drained |
| 17 new themes | Existing stack only: `<id>/index.html` (Tailwind v3 Play CDN + Google Fonts), house README, `mockups.json` entry, `themes.json` 10-token set + effect vector |
| What NOT to add | No npm package (ajv/zod/commander), no bundler, no framework, no new CDN, no `fetch()` at runtime, no new `status` in `mockups.json`, no planned entries in `themes.json` |

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| `planned-themes.json` (repo root) | schemaVersion 1 | The 16 planned theme concepts | A single-purpose data file keeps the two frozen contracts untouched: `mockups.json` is a manifest of things that **exist on disk** (`CHK-02-missing-folder` at `scripts/lib/validate.mjs:88-133`), and `themes.json` has an **exact two-key envelope** (`THEME_FILE_KEYS` at `scripts/lib/themes.mjs:1098`, exact live-set coverage at `:1132-1168`). Planned concepts fit in neither without breaking a validated invariant. |
| `scripts/lib/planned.mjs` (new, pure leaf) | Node ≥ 18 ESM | Schema constants, shape validation, seed merge, ordering, drift findings, the one disk loader | Mirrors `themes.mjs`: pure functions + a single `loadPlanned(rootDir)` that touches disk (`loadThemes` precedent at `scripts/lib/themes.mjs:1174-1193`). Named failures (`PlannedError` with codes) match `ThemeError`. |
| `scripts/lib/upcoming.mjs` (new) | Node ≥ 18 ESM | `renderPlannedShelf(...)` shared by root page and upcoming page; `renderUpcomingPage(...)` | One shelf renderer consumed by two artifacts means the root shelf and `upcoming.html` can never disagree. Matches the per-page renderer module convention (`render.mjs`, `variants.mjs`, `theme-preview.mjs`). |
| `upcoming.html` (new generated artifact) | generated | Standalone shelf page with per-theme anchors | Joins `ROOT_GENERATED_NAMES` (`scripts/lib/artifacts.mjs:29-35`) and `expectedArtifacts` (`:61-76`), so `generate --check` drift-checks it like the other 26. |
| Existing: `mockups.json`, `themes.json`, `scripts/lib/themes.mjs`, `scripts/lib/validate.mjs`, `scripts/catalog.mjs` | unchanged contracts | Manifest, token sets, engine, validator, CLI | The 17 new themes are data added through the existing engine; no engine code change is required. |

### Supporting Libraries

**None. Node built-ins only**, consistent with the project constraint:

| Built-in | Used by the new modules for |
|----------|------------------------------|
| `node:fs/promises` (`readFile`) | `loadPlanned` |
| `node:path` (`join`) | `loadPlanned` |
| `node:test` + `node:assert/strict` | `planned.test.mjs`, `upcoming.test.mjs` |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| `node scripts/catalog.mjs validate --strict` | Gate the planned data and the drift guard | Add one `checkPlanned` pass beside `checkThemes` (`scripts/lib/validate.mjs:578-588`) with a `plannedThemes` summary counter. |
| `node scripts/catalog.mjs generate [--check]` | Regenerate / drift-check `upcoming.html` and the shelf-bearing `index.html` | Thread `plannedFile` through `expectedArtifacts` at the `scripts/catalog.mjs:203` call site. |
| `node --test` | Unit tests | New `planned.test.mjs` + `upcoming.test.mjs`; update the artifact-count pins (see Integration Points). |
| `node --check` | Syntax check for the new `.mjs` files | Existing convention. |

## Installation

```bash
# Nothing to install. No package.json, no node_modules, no lockfile.
```

## The planned-themes data contract (recommended schema)

```json
{
  "schemaVersion": 1,
  "planned": [
    {
      "id": "submarine_sonar_ui",
      "title": "Submarine Sonar Console",
      "subtitle": "One-sentence pitch shown on the shelf card.",
      "density": "enterprise",
      "tags": ["naval", "sonar", "crt"],
      "palette": ["#0B1F2A", "#39FF88", "#C9E6F0"],
      "order": 1
    }
  ]
}
```

**Rules (keep them exact-set, like the rest of the repo):**

- Top-level keys are exactly `{ schemaVersion, planned }`; `schemaVersion` is the number `1`; `planned` is an array.
- Each entry has exactly `{ id, title, subtitle, density, tags, palette, order }`. Optional free-text `concept` may be added if `upcoming.html` needs a longer description than `subtitle`; decide once and pin it.
- `id` **is the future folder name** (house convention: `id === folder` for every current entry, e.g. `mockups.json:5-6`). One field, not two, because the folder does not exist yet.
- Reuse the existing vocabulary rather than inventing a second one: `ID_RE` and `HEX_RE` (`scripts/lib/manifest.mjs:23-24`) and `DENSITIES` (`:16`). Export `ID_RE`/`HEX_RE` from `manifest.mjs` (additive change) so there is one literal home.
- `order` is a number in one namespace with the manifest: the merged shelf sorts by `order`, then `id`. The seed `abstract_brutalist_ui` keeps its manifest order (currently 22), so the author controls interleaving by choosing planned orders.
- No paths, no references, no pages: a planned theme has no folder, so it cannot carry a resolvable `references` path (`CHK-02-pending-reference` would fire if it lived in the manifest).

## Merge and drift semantics

`plannedEntries(manifest, plannedFile)` returns one deterministic list:

- Seed source: every `mockups.json` entry with `status === "seed"` (today exactly `abstract_brutalist_ui`, `mockups.json:809-836`), normalised to `{ id, title, subtitle, density, tags, palette, source: "seed" }`.
- Planned source: every `planned` entry, normalised with `source: "planned"`.
- Sort by `order` ascending, tie-break `id`; never mutate the inputs.

**Drift guards (validate errors, named):**

| Code | Rule | Why |
|------|------|-----|
| `PLAN-01-invalid-data` | File missing/unparseable/shape-invalid | `upcoming.html` cannot render without it; fail loudly like `THEME-01` |
| `PLAN-02-live-overlap` | `planned ∩ live theme folders = ∅` | The promotion guard from the milestone: a promoted theme must drain from planned in the same commit |
| `PLAN-03-duplicate-id` | Planned ids are unique | Two shelf cards for one future folder is ambiguous |
| `PLAN-04-id-convention` | Every id matches `_ui` naming (`FOLDER_RE` / `ID_RE`) | The id becomes a real folder at promotion |

The same checks run inside `validatePlannedFile(plannedFile, manifest)` (engine-style) so `generate` fails before writing a bad artifact, exactly like `validateThemeFile` is shared by `generate` and `validate --strict`.

## Integration points in the existing codebase

| File | Current | Change |
|------|---------|--------|
| `scripts/lib/artifacts.mjs:29-35` | 5 root generated names | Add `'upcoming.html'` to `ROOT_GENERATED_NAMES` or `--check` calls it orphaned |
| `scripts/lib/artifacts.mjs:61-76` | `expectedArtifacts(manifest, componentsIndex, readmes, themeFile, referenceAssets)` | Append `plannedFile` as a 6th parameter; add `{ path: 'upcoming.html', render: (m) => renderUpcomingPage(...) }`; pass `plannedFile` into `renderCatalogue` |
| `scripts/lib/render.mjs` | `renderCatalogue(manifest, readmes, themeFile)` | Add a 4th **optional** parameter (`plannedFile = { schemaVersion: 1, planned: [] }`) so the ~30 existing single/dual-arg test calls (`render.test.mjs:42-268`) keep working; insert the shelf section |
| `scripts/lib/validate.mjs:578-588` | `checkThemes` | Add `checkPlanned` in the same shape (load → classify named findings → return count), and a summary field |
| `scripts/catalog.mjs:196-203` | loads manifest, components, readmes, themes, references | Also `loadPlanned(root)` and thread it into `expectedArtifacts` |
| `scripts/lib/variants.test.mjs:67-70`, `scripts/lib/components.test.mjs:1060`, `scripts/lib/artifacts.test.mjs:125`, `scripts/lib/byte-baseline.test.mjs:109-113` | pin **26** artifacts | Move to **44** after v2.3 (6 root artifacts + 38 live variants: 21 existing + 17 promoted); update incrementally per phase or once at the end |
| `scripts/lib/byte-baseline.test.mjs` | SHA-256 record | Re-record exactly once at milestone close, with the attributed-diff discipline used in v2.1/v2.2 |
| `llms.txt`, root `README.md`, `references/INDEX.md` | list Pages surfaces / the seed row | Add `upcoming.html`; update the seed row when `abstract_brutalist_ui` is promoted |

**Root-shelf placement details that prevent regressions:**

- The shelf cards must **not** reuse `article.card` / `data-folder` / `data-density` (`render.mjs:53`): the root filter/search JS and the iframe viewer key off those, and a planned theme has no previewable page. Use a distinct class (e.g. `shelf-card`) and link to `upcoming.html#<id>` (or a planned-detail anchor), never `#/<folder>/<page>`.
- Server-render the shelf as plain anchors (no `fetch`) so it survives JS-off and `file://`, like the existing cards and `<noscript>` list.
- Give each planned theme a stable `id="<id>"` anchor on `upcoming.html` for deep links.
- `upcoming.html` should use the shared page chrome and `renderPageThemeCss(themeFile, defaultTheme)` like `index.html`/`components.html` (no private palette), with a local font stack only.

## Promotion workflow (recommended, minimal)

1. Author `<id>/index.html`, `<id>/README.md` (house format), optional `<id>/references/`.
2. `node scripts/catalog.mjs add --folder <id>_ui ...` → validated atomic `mockups.json` write (existing `authoring.mjs`).
3. Delete the same `id` from `planned-themes.json` in the same commit.
4. Author the `themes.json` entry (10 tokens + optional effects).
5. `validate --strict` → `generate` → `generate --check`.

Why no new CLI command initially: the drift guard makes a forgotten drain a hard validate error naming the exact id, so the workflow is self-enforcing. If 17 manual drains prove error-prone, a thin `catalog.mjs promote` wrapper (reusing `authoring.mjs` and draining the planned file with a rollback) is a compatible later addition. Do **not** put promotion inside `generate`; generation stays read-only over sources.

## Authoring the 17 new themes (no stack additions)

- **Mockup HTML:** single self-contained file, Tailwind Play CDN **v3** (`https://cdn.tailwindcss.com` with `tailwind.config`) + Google Fonts, interactive, `data-component` hooks. Do not upgrade to `@tailwindcss/browser@4` (`@theme {}` config would silently break `tailwind.config`).
- **Manifest entry:** via `catalog.mjs add`; density consumer/enterprise, tags, 1–6 palette hexes, prompt + reconstructed/verbatim flag, page(s) with exactly one default.
- **README:** house format (Original Prompt blockquote, Visual & Material Translations table, numbered `CMP-0N` entries); `scaffold` writes the skeleton, the author fills the `TODO(author):` holes (`--strict` blocks on them).
- **`themes.json` entry:** exactly the 10 tokens in `TOKEN_KEYS` order (`themes.mjs:17-28`) + an optional `effects` object from the closed 4-family/9-field vocabulary (`box.style`, `crt.scanlines|glow|bloom|curvature`, `grain.noise|vignette`, `motion.kind|intensity`). Values must sit inside `EFFECT_CAPS`; fonts are stacks ending in a generic family (≤ 8 families, ≤ 200 chars).
- **Contrast:** the 8-pair matrix gate has **zero exemptions** (`CONTRAST_EXEMPTIONS` is empty, `themes.mjs:323`), so every new token set must pass by design, not by exemption.
- **Effects:** author sparse and identity-led per theme (one signature family, ≤ 3 active) from the README material language, matching the v2.1 precedent.
- **Regeneration:** each promotion changes `themes.json` coverage, so `validate --strict` is the gate and `generate` rewrites `index.html`, `theme-preview.html` (21 → 38 themes), `components.html/json`, `catalogue.json`, the new `variants.html`, and `upcoming.html`.

## Alternatives Considered

| Recommended | Alternative | Why Not |
|-------------|-------------|---------|
| New `planned-themes.json` | Extend `mockups.json` with `status: "planned"` or a `planned` array | `STATUSES` is a closed list (`manifest.mjs:21`) and CHK-02 requires every entry's folder on disk; a planned entry would either need placeholder folders (which CHK-03 then demands be listed forever) or a validator special case. It would also change the published `catalogue.json` counts contract (`entries/live/seeds/pages`), which is frozen by schema version. |
| New `planned-themes.json` | Put planned concepts in `themes.json` | The envelope is exact-set `{ defaultTheme, themes }` · `validateThemeShape` (`themes.mjs:1104-1125`) and theme keys must exactly cover the live set (`:1132-1148`). Planned keys would fail `THEME-02` or force engine semantics changes for zero rendering benefit. |
| Hand-written checks in `planned.mjs` | `ajv` / `zod` JSON-schema validation | npm dependency, against the core constraint; the manifest precedent is ~100 lines of explicit named failures, which is more legible here than a schema dialect. |
| Static generated shelf | `fetch('planned-themes.json')` + client render | Breaks under `file://` (opaque origin), flashes empty offline, and contradicts the repo's baked-artifact pattern (the same reason `gallery.js`-style baking exists). |
| Two modules (`planned.mjs` data, `upcoming.mjs` pages) | One module owning both | Acceptable, but the existing split is data/engine in `themes.mjs` and page rendering in `theme-preview.mjs`/`variants.mjs`; two small modules keep tests focused. Merge them only if `upcoming.mjs` stays under ~150 lines. |
| Internal planned data | A public `upcoming.json` artifact | Another public schema contract to version forever; the milestone only requires the HTML shelf. Add later behind a deliberate schema decision if AI consumers need it. |
| Drift guard + manual drain | Auto-drain inside `generate` | Generation must stay a pure function of sources; silently editing `planned-themes.json` during generate would make `--check` meaningless. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Any npm package (ajv, zod, commander, jsdom, cheerio, prettier) | Core constraint: zero npm packages, stock Node only | `node:assert` checks, `node:util.parseArgs`, regex over strings |
| A bundler/framework for `upcoming.html` (Vite, React, Tailwind for the catalogue chrome) | The page is static cards; the catalogue chrome is already hand-written CSS + vanilla modules | Plain template literals + shared CSS from `render.mjs`/`reader.mjs` |
| A new `status` value or planned entries in `mockups.json` | Breaks CHK-02 folder parity, the public counts envelope and seed semantics | `planned-themes.json`, merged at render time |
| Planned entries in `themes.json` | Exact envelope + exact live coverage (`THEME-02`) | Planned data file; tokens only for live themes |
| Placeholder `_ui/` folders for planned themes | CHK-03 requires every folder to be in the manifest; empty folders are permanent noise | Cards only on the shelf until the mockup is real |
| New CDN/font dependency on `upcoming.html` | Must degrade offline like the rest of the catalogue | Local font stack; `pageTheme` block |
| `fetch()` of the planned data at runtime | Fails under `file://`, blank grid offline | Bake the shelf into `index.html`/`upcoming.html` at generate time |
| Hard-coding the 16 concepts inside a renderer | Promotion becomes a code edit, and the shelf can drift from the data | `planned-themes.json` is the only source |
| Reusing `.card`/`data-folder` for shelf items | The viewer and filter JS would treat planned themes as previewable | Distinct `shelf-card` class, anchor links to `upcoming.html#<id>` |
| Editing the existing 21 mockups or their Tailwind tag | Non-destructive constraint | Leave them; only add new files |

## Stack Patterns by Variant

**If a planned theme gains reference material before its mockup:**
- Add it as a **seed manifest entry** (folder + `references/` + `status: "seed"`), not as a planned entry with paths.
- Because the seed merge already handles it (`plannedEntries` de-dupes by id, seed wins), and CHK-02 can resolve the paths.

**If the author wants a shelf position between existing entries:**
- Set the planned entry's `order`; the merge sorts one namespace with the manifest.
- Because implicit file order would silently reorder on every edit.

**If the planned list outgrows the root page:**
- Keep the full list on `upcoming.html` and cap the root shelf (e.g. first N + "View all →").
- Because the root page already carries 21+ cards; the shelf must not dominate it.

**If a promotion helper is later wanted:**
- Add `catalog.mjs promote --folder <id>_ui` reusing `authoring.mjs`, writing `mockups.json` then draining `planned-themes.json` with rollback.
- Because the two writes are the only cross-file invariant in the workflow; do it only when the manual sequence has actually failed once.

## Version Compatibility

| Component | Compatible With | Notes |
|-----------|-----------------|-------|
| `planned.mjs` / `upcoming.mjs` | Node ≥ 18 (repo floor), Node 26.13.1 (this machine) | ESM `.mjs`, no flags; `structuredClone` (Node ≥ 17) only in tests |
| `planned-themes.json` | `.gitattributes` | Already covered by `*.json text eol=lf` (`.gitattributes:21`) |
| `upcoming.html` | `.gitattributes` | Covered by `*.html text eol=lf` (`.gitattributes:26`) |
| Tailwind Play CDN **v3** | 17 new mockups | Author new mockups against v3 like the existing 21; do not introduce v4 |
| Google Fonts | 17 new mockups | Same CDN pattern; document each stack in the README |
| `themes.json` 38 entries | engine `TOKEN_KEYS` / `EFFECT_SPEC` | Exact coverage enforced, so a missing token set fails `THEME-02` until authored |

Nothing external was added, so there are no new versions to verify with Context7; the existing stack was validated in prior milestones.

## Sources

- `.planning/PROJECT.md` (v2.3 goal, constraints, current state) — HIGH
- `mockups.json:5-6, 809-836` (id/folder convention, seed entry shape) — HIGH
- `scripts/lib/manifest.mjs:14-24` (closed status/density lists, id/hex grammars) — HIGH
- `scripts/lib/themes.mjs:1098-1193` (exact theme envelope, coverage, loader) and `:17-28, 323` (token contract, zero exemptions) — HIGH
- `scripts/lib/artifacts.mjs:26-76` (root generated names, artifact map) and `scripts/catalog.mjs:195-223` (generate call site) — HIGH
- `scripts/lib/validate.mjs:88-164, 578-588` (folder parity, seed rule, theme check pattern) — HIGH
- `scripts/lib/variants.test.mjs:67-70`, `components.test.mjs:1060`, `byte-baseline.test.mjs:109-113` (26-artifact pins) — HIGH
- `README.md:111-164`, `llms.txt`, `.gitattributes` (theme table, machine surfaces, line-ending policy) — HIGH
- No Context7 lookup required: v2.3 adds no library.

---
*Stack research for: kracked_designs v2.3 Theme Expansion (planned shelf + 17 new themes)*
*Researched: 2026-12-10*
