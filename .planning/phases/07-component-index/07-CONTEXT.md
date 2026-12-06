# Phase 7: Component Index - Context

**Gathered:** 2026-12-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Anyone looking for "a component like X" can find it across all themes — as data for AI/tooling (`components.json` at the repo root, generated) and as a browsable human listing (`components.html`, generated, static) — with an honest picture of what is and isn't documented. Both files come from one parse of the README `CMP-0N` tables (table and numbered-list formats) and the `data-component`/`data-ui-component` hooks on manifest-listed HTML files only, and both are covered by `generate --check` like every other artifact (Phase 5 registry). Every indexed occurrence carries a namespaced key `<folder>#<sourceId>`, preserves its raw id verbatim, and is deduped; each record carries an honest match status (`matched` / `readme-only` / `html-only` / `ambiguous`) with per-theme coverage reported as data, naming CMP-less themes and unmatched hooks. `validate` fails loudly on component parse corruption while `validate --strict` stays green on the frozen corpus because pre-existing coverage gaps are data, not warnings. No mockup HTML is edited and no component id is invented, renumbered, or fuzzy-joined.

Requirements in scope: CATL-12, VAL-01 (.planning/REQUIREMENTS.md). Depends on Phase 5 (artifact registry; `catalogue.json` envelope already emits `componentsUrl: "components.json"` — Phase 5 D-03); independent of Phase 6 content. Out of scope: mockup edits / hook backfill (v2 CATL-18), flat filtering/search on `components.html` and `componentCount` in `catalogue.json` (v2 CATL-17), fuzzy/numeric-suffix joins and renumbering (explicitly rejected in REQUIREMENTS.md Out of Scope).

**Planning note:** the ROADMAP ordering rationale singles out the parser fixtures as the one area needing deeper planning research — the exact README row shapes and hook spellings on the frozen corpus must be scouted before the parser rules are frozen in plans.

</domain>

<decisions>
## Implementation Decisions

### JSON schema & coverage
- **D-01:** `components.json` top level is an envelope mirroring `catalogue.json` conventions (Phase 5 D-01..D-04): `schemaVersion: "1.0"`, `baseUrl` (same `"https://c-fu.github.io/kracked_designs/"`), `counts`, `coverage`, and `components: [...]`. Not a flat array, not grouped-by-theme object.
- **D-02:** Per-record fields (provenance-rich): `key` (`<folder>#<sourceId>`), `folder`, `sourceId`, `rawIds` preserving the README id and/or HTML hook value verbatim (`{readme, html}`, absent/null where a side is missing), `name` and `description` taken from the README CMP row when a README side exists (absent/null for html-only records — never invented), `status` (`matched`/`readme-only`/`html-only`/`ambiguous`), and `sources: [{kind: "readme"|"html", file}]` listing every contributing file (deduped). No line numbers/snippets in the v1 contract.
- **D-03:** Coverage is data inside the JSON envelope: `coverage.themes` keyed by folder with honest per-theme counts (README entries, HTML hooks, matched / readme-only / html-only / ambiguous), plus top-level lists naming CMP-less themes and unmatched hook keys. Coverage gaps are never claims of completeness and never console warnings (see D-11).

### Join & match rules
- **D-04:** Only two exact join paths exist between a README CMP entry and an HTML hook: (1) normalized CMP token equality — case-insensitive, `CMP-` prefix required, so `COMP-` ≠ `CMP-` stays honestly unmatched; (2) the hook slug exactly equals the slugified README component name (verbatim slug join). No numeric-suffix tolerance, no fuzzy matching, no renumbering — known refusal cases (yumeroom-style offset numbering, `COMP-` prefixes) remain `readme-only`/`html-only` by design.
- **D-05:** A record is `ambiguous` when the two join paths conflict (token path and slug path point to different counterparts) or when a slug matches 2+ README names. Ambiguity is reported as status, never resolved by guessing.
- **D-06:** Deduping is by namespaced key `<folder>#<sourceId>`: repeated identical hooks across a theme's pages collapse into one record whose `sources` list every contributing file; raw ids are preserved verbatim per source side.

### HTML listing design
- **D-07:** `components.html` groups records by theme in manifest order, each theme section headed by its coverage counts (D-03), so the honest documented/undocumented picture is visible per theme. Root catalogue visual theme with shared inline `<style>` (same pattern as Phase 6 D-01/D-02), generated-marker comment, back link to the root catalogue.
- **D-08:** The page is static — no JavaScript, no filtering/search (explicitly v2 CATL-17). Each row mirrors the JSON record: key, raw id(s), README name + description when present, status badge, and source links (theme README / mockup page files, repo-relative, resolving to real files).

### Validation & determinism
- **D-09:** The seed theme appears in `coverage.themes` with zero counts (and in the CMP-less list if applicable) but contributes no records and no parsed README rows — hooks come only from manifest-listed pages (seed has none) and no readme-only records are invented for it.
- **D-10:** Ordering is deterministic: themes in manifest `order`; within a theme, CMP-token records in natural numeric token order (`CMP-2` before `CMP-10`), then slug-keyed html-only records alphabetical by `sourceId`. Same order in JSON and HTML.
- **D-11:** `validate` errors (fail loudly, new error codes) are corruption only: (a) duplicate CMP token within one theme's README, (b) CMP-token rows present but unparseable, (c) CMP tokens present in a README but parsing to zero records. Everything else — unmatched hooks, `readme-only`/`html-only`/`ambiguous` records, CMP-less themes — is coverage data only, so `validate --strict` stays green on the frozen corpus (success criterion 3). Precedent: `PENDING_CODES` honest-gap handling in `scripts/lib/validate.mjs`.
- **D-12:** Tests ship with a full fixture set (`node --test`, stock Node): both README formats (table + numbered list), both hook attributes, the corruption trio (D-11) as failing cases, refusal cases (`COMP-` ≠ `CMP-`, offset numbering stays unmatched), an ambiguous-conflict case (D-05), seed coverage-only case (D-09), and an integration check that `generate`/`generate --check` cover both `components.json` and `components.html`.

### OpenCode's Discretion
- Exact slugify function (lowercasing, separator collapsing) — must be an exact, total function applied identically to README names and compared to verbatim hook slugs; research the corpus during planning and fixture the edge cases found.
- Exact `counts` key names inside the D-01 envelope and exact coverage count key names inside D-03, within the required contents.
- Exact new validate error codes and message wording, within D-11's corruption-only boundary.
- Parser implementation structure (one parse feeding both outputs and validation is required; module layout follows Phase 5 pure-module patterns).
- Exact row markup/CSS within D-07/D-08, reusing the root theme tokens.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap & requirements (this milestone)
- `.planning/ROADMAP.md` — Phase 7 goal and success criteria 1–4 (one parse, table + numbered-list formats, manifest pages only, namespaced keys, verbatim raw ids, dedupe, match statuses, coverage as data naming CMP-less themes/unmatched hooks, corruption errors with `--strict` green, refusal cases), **UI hint: yes**; ordering rationale (parser fixtures need deeper planning research)
- `.planning/REQUIREMENTS.md` — CATL-12 and VAL-01 text; Out of Scope rejections (fuzzy/numeric-suffix joins, renumbering/inventing CMP ids, editing mockup HTML)
- `.planning/phases/05-artifact-registry-public-catalogue-data/05-CONTEXT.md` — Phase 5 registry this phase plugs into (D-10/D-13 manifest-expanded artifact map, generated-location orphan scan D-11, `componentsUrl` contract D-03, determinism pattern D-14)
- `.planning/phases/06-per-theme-variant-pages/06-CONTEXT.md` — generated-listing precedents (shared inline `<style>` D-02, generated marker D-10, static no-JS listing) that `components.html` mirrors
- `.planning/STATE.md` — gate (`validate --strict` must stay 0 errors, `generate --check` up to date, tests pass), accumulated decisions, CMP-less themes note (`harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui` per REQUIREMENTS v2 CATL-18), and machine tooling notes
- `.planning/PROJECT.md` — constraints (zero deps, Pages from root, no CI build)

### Codebase (parsers, validator, registry)
- `scripts/lib/validate.mjs` — current validator incl. `PENDING_CODES` gap-as-data precedent and README house-format checks; new corruption codes land here (D-11)
- `scripts/lib/manifest.mjs` — manifest page list (the only HTML files the hook scan may read), seed semantics, POSIX path normalisation
- `scripts/lib/render.mjs` — generated-page patterns (escaping, CSS tokens, `GENERATED_MARK`, default-first ordering)
- `scripts/catalog.mjs` — CLI surface (`validate`, `generate`/`--check`) that must cover the new artifacts and errors
- Theme READMEs (`<folder>/README.md`) and mockup HTML (`data-component` / `data-ui-component` hooks) — the frozen corpus being parsed; read-only inputs, never edited by this phase

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 5 artifact registry (path + render list, manifest-expanded): `components.json` and `components.html` register as two more artifacts; one parse feeds both renders plus validation.
- `scripts/lib/validate.mjs` structure: `collectFindings()` with levelled findings (error/warn) — corruption codes follow the error path; coverage gaps deliberately produce no findings (D-11), mirroring how `PENDING_CODES` reports known gaps without failing strict.
- `scripts/lib/render.mjs` `esc()`, POSIX `pagePath()` joining, CSS tokens, and `GENERATED_MARK`: reused for `components.html` rows/links/marker.
- Existing `scripts/lib/*.test.mjs` suite conventions (stock `node:test`, no deps) for the D-12 fixture set.

### Established Patterns
- Pure modules in `scripts/lib/*.mjs`, thin CLI in `scripts/catalog.mjs`; new parser/builder code follows the split and stays stock-Node only.
- Deterministic generation: same manifest + same frozen corpus → byte-identical files; `--check` byte-compares both new artifacts.
- Honesty over completeness is an established project stance (seed handling, `PENDING_CODES`, gate wording in STATE.md): gaps are named as data, never papered over — D-03/D-11 are instances of it.
- Repo-relative POSIX links only; every emitted source link must resolve to a real file.

### Integration Points
- `generate`/`--check`: add `components.json` + `components.html` to the expected artifact set; a stale/missing/orphaned component artifact fails `--check` by path.
- `validate`: new corruption error codes (D-11) wired into `collectFindings()`; `--strict` semantics unchanged.
- `catalogue.json` already references `componentsUrl: "components.json"` (Phase 5) — this phase makes that target real; no envelope change needed.
- Phase 8 authoring CLI will later emit README skeletons whose CMP section this parser must tolerate (zero example CMP rows) — parser must not error on CMP-less READMEs (D-11 boundary).

</code_context>

<specifics>
## Specific Ideas

- The index's value is its honesty: `ambiguous` (D-05) and the refusal cases (D-04) exist so the corpus's known mismatches (offset numbering, `COMP-` spellings, CMP-less themes) are visible as data instead of being silently force-joined or hidden.
- `components.html` is the human twin of the JSON: same records, same order, same coverage — grouped by theme because the README CMP tables themselves are per-theme documents.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (Filtering/search on `components.html` and `componentCount` in `catalogue.json` are v2 CATL-17; CMP backfill for CMP-less themes is v2 CATL-18 — both already roadmap-tracked as deferred.)

</deferred>

---

*Phase: 7-Component Index*
*Context gathered: 2026-12-06*
