# Phase 22: Component Extras - Pattern Map

**Phase:** 22 - Component Extras
**Sources:** `22-CONTEXT.md`, `22-UI-SPEC.md`, `22-RESEARCH.md`

Every file this phase touches, classified by role, with the closest existing analog and the
concrete pattern to copy. Line numbers are from the tree at research time.

## Files to create

### `llms.txt` (new, authored root pointer)

- **Role:** authored documentation source - committed like `README.md`, never generated.
- **Analog:** root `README.md` (H1 + bold summary + prose + `##` sections) and the link-list
  style of `references/INDEX.md`.
- **Pattern:** one H1, one `>` blockquote summary, two short context paragraphs, `## Catalogue`
  and `## Pages` sections whose bullets are markdown links to **absolute** Pages URLs. UTF-8,
  LF, one trailing newline, no BOM. Content is locked by the UI-SPEC Copywriting table.

## Files to modify

### `scripts/lib/validate.mjs` (new CHK-09 check)

- **Role:** findings producer inside `collectFindings`.
- **Analog:** `checkReadmeLinks` (line 212) for markdown-link extraction and external filtering;
  `checkReferencePaths` (line 272) for a small disk pass;
  `pathExists` (line 34), `finding` (line 30), `normalisePath` (manifest.mjs line 30).
- **Pattern to copy:**
  - a local `const PAGES_PREFIX = 'https://cfu...'`-style constant (exact value in the plan);
  - extract with `/\]\(([^)\s]+)/g`, keep targets that start with the prefix;
  - strip prefix, split `#`/`?`, `decodeURIComponent` in a try/catch, then `normalisePath`;
  - on a normalise throw push a `CHK-09-llms-link` finding saying the target escapes the repo;
  - otherwise `pathExists(join(rootDir, rel))`; a miss pushes
    `llms.txt: "<url>" points at <rel>, which does not exist`;
  - absent `llms.txt` returns 0 with no finding (a unit test pins the file's existence).
  - wire into `collectFindings` beside the other checks and add `llmsLinksChecked` to `summary`
    (no `printHuman` change - `referencePathsChecked` is likewise unprinted).

### `scripts/lib/themes.mjs` (export the engine rounding)

- **Role:** single source of the 2-decimal ratio.
- **Analog:** the existing private `const round2` (line 299).
- **Pattern:** change it to `export const round2 = (value) => Math.round(value * 100) / 100;`.
  No other line changes; `checkContrast` keeps using it.

### `scripts/lib/theme-preview.mjs` (the contrast section + badge update)

- **Role:** page composer.
- **Analogs:**
  - `SECTION_ORDER` / `SECTION_HEADINGS` / `SECTION_NOTES` (lines 20-69) - append one entry each;
  - `renderTokenStrip` (line 248) - a demo builder that maps engine data to rows;
  - `renderSection` (line 408) - the section shell; special-case `contrast` like `tokens`;
  - `KIT_CSS` (line 82) - append the UI-SPEC's token-pure rules; extend the existing
    `@media (max-width:640px)` block rather than adding a second one;
  - `THEME_ROUTE_JS` (line 455) - add `updateBadges` beside `apply` (line 497) and call it after
    the `setAttribute("data-theme", next)` write; collect rows once with
    `document.querySelectorAll(".kit-contrast-row")`.

### `scripts/lib/theme-preview.test.mjs` (invariants)

- **Role:** the UI-SPEC data-invariants table as executable assertions.
- **Analog:** existing helpers `functionSource` (line 101), `listenerSource` (line 116),
  `pageScripts` (line 97), `countOf` (line 77), and the KIT_CSS purity test (line 317).
- **Pattern:** add one test per invariant row; update the section-heading map and copy list;
  keep every existing test.

### `scripts/lib/validate.test.mjs` (CHK-09 table)

- **Role:** validate check coverage.
- **Analog:** `makeTree` (line 103) with its `files` map - write `llms.txt` into a temp tree.
- **Pattern:** one test per rule (valid link clean, dead link named, query/hash, percent
  traversal, absolute after decode, external origin ignored, absent file silent) plus a
  real-root content test for the five contract links.

### `theme-preview.html` (regenerated artifact)

- **Role:** committed output; **the only deliberate artifact change** this phase.
- **Analog:** itself - regenerate with `node scripts/catalog.mjs generate`; never hand-edit.
- **Pattern:** after regeneration `git diff --name-only -- "*.html" "*.json"` names exactly this
  file, and `generate --check` is 26/26.

## Not touched (explicitly)

- `scripts/lib/artifacts.mjs` - `llms.txt` is not a generated artifact (D-01).
- `scripts/lib/themes.mjs` `KIT_SECTIONS` / `KIT_USAGE` - no new pair is introduced; the
  bidirectional kit-matrix test stays green unchanged.
- `themes.json`, `mockups.json`, `catalogue.json`, `components.json`, every mockup HTML.
