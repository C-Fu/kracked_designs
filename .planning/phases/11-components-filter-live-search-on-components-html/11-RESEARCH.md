# Phase 11: Components Filter — Live Search on `components.html` - Research

**Researched:** 2026-12-07
**Domain:** Static generated HTML + one guarded vanilla-JS enhancement script (progressive enhancement, accessibility, byte-deterministic generation)
**Confidence:** HIGH for the architecture and seams (read directly from this repo); MEDIUM–HIGH for filter UX behaviour (convention/MDN-backed, no user testing on this site)

## User Constraints (from CONTEXT.md)

Locked decisions D-01..D-05 (11-CONTEXT.md) — the planner MUST honor these exactly:

- **D-01:** Structured fields only in the haystack — name-or-sourceId fallback, key, raw ids, theme, status. **Description text is excluded.**
- **D-02:** Native `<select>` for both facets: theme offers only the 18 sections bearing records (counts in labels); status offers the literal record statuses.
- **D-03:** The filter toolbar is sticky (`position: sticky`) in page flow.
- **D-04:** `/` outside a field focuses search; `Esc` in search clears it; guarded so typing is never hijacked.
- **D-05:** Status facet always offers all four literal statuses with counts, zero-count included ("Ambiguous (0)").

Carried research lock-ins (binding, not re-decided): progressive enhancement only (full server-rendered list pre-JS; controls unveiled only after the script verifies wiring); `.row[hidden]{display:none}` mandatory; focus never moved while typing (rescue to search only if the focused row hides; Clear refocuses search); separate `role="status"` region with settled announcements (never per-keystroke), server totals line immutable; token-AND substring semantics with `[-_\s]+` folding (never a user-supplied `RegExp`); no URL/history writes, no `fetch`/baked-JSON second render path.

Deferred (must NOT be built): URL-synced filter state (v2 CATL-22), description-body search, `localStorage`.

## Summary

Phase 11 is one generated-artifact change with one interactive surface: `components.html`. The page already server-renders the complete 203-record listing as static HTML (`renderComponentsHtml`, `scripts/lib/components.mjs:559-617`). The work is to (a) enrich each existing `<li class="row">` with structured `data-*` attributes at generation time, (b) add a hidden-until-wired toolbar plus a hidden empty-state region, (c) add CSS that reuses the existing token set and supplies the mandatory `[hidden]` display guards, and (d) ship exactly one guarded inline classic script that only toggles `hidden` on existing nodes and updates two count nodes. `components.json` and all 21 `variants.html` files are untouched because `renderComponentsJson` and `variants.mjs` are untouched; `artifacts.mjs` maps only `components.html` to `renderComponentsHtml` (`scripts/lib/artifacts.mjs:23,45`).

The deliberate invariant inversion is Phase 7's D-08 script-free lock. Today `components.test.mjs:526` asserts `!/<script/i.test(html)`. That pin is retired and succeeded in the same change by: exactly one `<script>` (no `src`, no `type="module"`), the full row list intact, no iframe/`on*=`/`javascript:`, the script constant parseable by `new Function`, and the script free of `fetch(`, `innerHTML`, and history writes. The suite count must not fall: measured baseline today is 155 tests (154 pass, 1 skipped, 0 fail) and 30 tests in `components.test.mjs`.

**Primary recommendation:** One implementation plan (generator + successor tests + regeneration/byte gate) followed by one runtime UAT checkpoint plan. Mirror only the root filter *idiom* (`scripts/lib/render.mjs` `CLIENT_JS` `apply()`), never its router/viewer code.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Search haystack (`data-search`) | Generator (build time, `components.mjs`) | Browser (fold + match) | The record's structured fields are already server-side; the script must only read attributes, never reconstruct data |
| Facet options and counts | Generator | Browser (read values) | Options/counts derive from the same single index; the script only reads `select.value` |
| Row/section visibility | Browser (script toggles `hidden`) | Generator (CSS `[hidden]` guards) | Author `display:flex` defeats UA `[hidden]`, so the guard is a generation-time CSS contract |
| Result counts | Browser (visible count synchronous; live region settled) | Generator (initial count text) | Initial `{total} of {total}` is server-rendered; the script owns updates and the 500ms coalesced announcement |
| Empty state | Generator (markup, hidden) | Browser (show + `textContent` echo) | Echo depends on live constraints; built with `textContent` only (query is user input) |
| No-JS completeness | Generator | — | The full list is the pre-JS page; the toolbar ships `hidden` and is unveiled only after wiring verification |
| Byte gate / determinism | Node CLI (`scripts/catalog.mjs`) | — | `generate --check` + SHA-256 comparisons on every other artifact |

## Measured baseline (evidence, this session)

- `[VERIFIED: components.html]` 22 `<section id="` and 203 `<li class="row">`, **0** `<script>` occurrences today (PowerShell `Select-String` counts).
- `[VERIFIED: components.json counts]` `{"themes":22,"components":203,"readmeEntries":193,"htmlHooks":21,"matched":11,"readmeOnly":182,"htmlOnly":10,"ambiguous":0}`.
- `[VERIFIED: components.json components[]]` 203 records across **18** folders; zero-record sections: `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`, `abstract_brutalist_ui` (the seed).
- `[VERIFIED: node --test "scripts/lib/*.test.mjs"]` `tests 155`, `pass 154`, `fail 0`, `skipped 1`. `[VERIFIED: node --test scripts/lib/components.test.mjs]` `tests 30`, `pass 30`, `fail 0`.
- `[VERIFIED: node scripts/catalog.mjs generate --check]` exit 0, all 25 artifacts up to date. `[VERIFIED: node scripts/catalog.mjs validate --strict]` exit 0, "validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)".
- `[VERIFIED: git status --porcelain]` only the pre-existing untracked `.planning/ui-reviews/` (not owned by this phase).

## Standard Stack

No new dependency of any kind. Node built-ins only (`node:fs/promises`, `node:path`) for generation and `node:test` + `node:assert/strict` for tests. Browser platform APIs already used by the root page: `input`/`change` events, `hidden` property, `dataset`/`getAttribute`, `setTimeout`/`clearTimeout`, `element.closest`, `select.options`. `[VERIFIED: scripts/lib/components.mjs:15-20]` imports `readFile`, `join`, `normalisePath`, `BASE_URL`, `PUBLIC_SCHEMA_VERSION`, `GENERATED_MARK`, `esc`, `pagePath` — nothing else.

### Alternatives Considered

| Instead of | Could Use | Why not here |
|------------|-----------|--------------|
| DOM `data-*` attributes | `fetch('components.json')` | Breaks `file://` and makes the page blank until loaded; violates the no-JS contract |
| DOM `data-*` attributes | Baked JSON + re-render | Duplicates the dataset, needs `\u003c` escaping, and rebuilds rows (focus/DOM identity loss) |
| Native `<select>` | Chip/button groups | Extra `aria-pressed` state code; D-02 locks selects |
| Toggle `hidden` | `opacity`/`visibility` | Leaves rows in tab order and the SR tree (P2) |

## Architecture Patterns

### Pattern 1: Structured attributes on the row the generator already prints

`[VERIFIED: scripts/lib/components.mjs:526-556]` `renderRow(record)` computes `const identity = record.name !== null && record.name !== undefined ? record.name : record.sourceId;` and returns `      <li class="row">\n...`. `[VERIFIED: scripts/lib/components.mjs:162-173]` records carry `key`, `folder`, `sourceId`, `rawIds: { readme, html }`, `name`, `description`, `status`, `sources`.

Plan: `renderRow(record, themeTitle)` emits `data-folder`, `data-status`, `data-search` on the `<li>`, all through `esc()`. `data-search` = space-joined identity (same single fallback), `key`, `rawIds.readme` if present, `rawIds.html` if present, `folder`, `themeTitle`, `status`; description never included (D-01). Emit at generation with source casing; the script lowercases + folds both sides (one normalisation definition, runtime).

`[VERIFIED: scripts/lib/components.mjs:577-594]` the section loop already computes `const title = index.themeTitles[folder] ?? folder;` and calls `records.map(renderRow)` at line 588. Plan: build a `recordsByFolder` Map once from `index.components` and use it in both the section loop and the toolbar option generation (one per-folder count definition, no hard-coded 18).

### Pattern 2: One guarded IIFE, fail-closed unveil

Root precedent `[VERIFIED: scripts/lib/render.mjs:275-306]`: `String.raw` constant, IIFE + `"use strict"`, `var`/`function`, `apply()` toggling `hidden` and writing a count. Mirror the idiom only. Required guard list: bar, search input, both selects, toolbar Clear, visible count, live region, empty region, empty-state echo + Clear, at least one section, at least one row, and every row carrying the three data attributes. Any miss → `return` before listeners and before `bar.hidden = false`. No `fetch`, no `innerHTML`, no history/location writes, no `on*` attributes.

### Pattern 3: Section-aware hiding, including list-less sections

`[VERIFIED: components.html]` the seed and three other folders render `<p class="empty-theme">` with no `<ul class="rows">` (e.g. line 1628 for the seed). The script must use `section.querySelectorAll('.row')` and branch on length 0 (hide iff any filter is active) vs >0 (hide iff no visible row) — never assume a list exists.

### Pattern 4: Two count nodes

Visible `#filter-count` updates synchronously per apply. The visually-hidden `role="status"` `#filter-live` is written only 500ms after the last change and only when the string differs from what it last announced (one `setTimeout`/`clearTimeout` pair for typing, facets, Esc and Clear alike). The header totals line is never written.

### Pattern 5: Successor invariant for the retired script-free pin (P13)

`[VERIFIED: scripts/lib/components.test.mjs:526-529]` today's pins are `!/<script/i`, `!/<iframe/i`, `!/\son[a-zA-Z]+\s*=/i`, `!/javascript:/i`. Plan: replace the script pin with exactly-one-script + no-src + no-module + constant parse check + no `fetch(`/`innerHTML`/history-write inside the constant, keep the other three verbatim, and add full-list-intact (`<li class="row"` count === `index.components.length`). `[VERIFIED: scripts/lib/components.test.mjs:598]` `countOf(renderComponentsHtml(single), '<li class="row">')` must become a prefix count (`'<li class="row"'`) because the `<li>` gains attributes.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Escaping record text into attributes | A second escaper | Existing `esc()` (`render.mjs:15-22`, escapes `& < > " '`) | One proven attribute-context escaper |
| Theme title for the empty-state echo | Parsing the option label with a naive split | `data-title` generated on each theme option (or strip only the final ` (\d+)$`) | Titles may themselves end in parentheses |
| Status display words | Deriving from option text | Fixed 4-entry map in the script (`matched`→`Matched`, `readme-only`→`README-only`, `html-only`→`HTML-only`, `ambiguous`→`Ambiguous`) | Literal vocabulary is closed and already pinned by the totals line |
| Counting visible rows | Storing counts in the DOM | Increment during the single row loop | One pass, exact |

## Common Pitfalls

- **P1 no-JS break:** controls must ship `hidden`; the list must never be JS-built. Verify JS-off in UAT, not by reading code.
- **P2 `[hidden]` defeat:** `.row{display:flex}` (`components.mjs:490`) beats UA `[hidden]`; add `.row[hidden]`, `.theme[hidden]`, `.filter-bar[hidden]`, `.filter-empty[hidden]` guards. Verify by tab order, not screenshot.
- **P3 unlabelled controls:** real `<label for>` for search (visually hidden), Theme and Status (visible). Placeholder is a hint only.
- **P4 count spam/silence:** separate `role="status"` node, settled 500ms announcement, totals line immutable, never focus the count.
- **P5 focus loss:** rescue to search only when the focused element sits in a hidden row/section; Clear refocuses search explicitly.
- **P6 router copy-paste:** no `popstate`, no `history.*`, no `location.hash`, no baked-data parsing, no `.card-main` logic.
- **P11 semantics:** description excluded; `readme only` must match `readme-only`; html-only records findable by slug; sections hidden with zero visible rows; list-less sections don't throw; status options are literal record statuses, never `readmeOnly`/`htmlOnly` counts keys.
- **P12 escaping:** no record text inside `<script>`; attributes go through `esc()`; echo via `textContent`.
- **P13 byte/test churn:** only `components.html` regenerates; retired pin gets its successor in the same change; suite count holds (≥155 full, ≥30 components file).

## Code Examples

Row attribute shape (derived from the record contract, not copied from a library):

`<li class="row" data-folder="gundam_ui" data-status="matched" data-search="telemetry header gundam_ui#CMP-01 CMP-01 cmp-01 gundam_ui HOME-SPEC matched">`

Guard shape (fail-closed, before unveil):

`if (!bar || !search || !theme || !status || !clear || !count || !live || !empty || !emptyEcho || !emptyClear || !sections.length || !rows.length) return;`

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | The components file's baseline is 30 tests and the full suite 155 | Measured baseline | Low — both measured this session |
| A2 | A manual/human UAT checkpoint is the only way to prove keyboard/SR/JS-off behaviour | UAT plan | Medium if browser automation is unavailable at execution — checkpoint falls back to the user |
| A3 | Option labels can carry `data-title` without violating the UI-SPEC (it pins IDs and visible text, not extra attributes) | Architecture Patterns | Low — no visual change; tests pin it |

## Open Questions (RESOLVED)

1. **Description in the haystack?** RESOLVED: OUT (D-01), and the placeholder/label copy never claims otherwise.
2. **Where do theme option counts come from?** RESOLVED: the records grouped per folder from the same index (never `coverage.themes` blindly, never a literal 18).
3. **How does the echo name the theme?** RESOLVED: theme options carry `data-title`; the script reads it.
4. **How are announcements coalesced?** RESOLVED: one 500ms timer for every apply; write the live node only when the settled string differs from its last value.
5. **How many plans?** RESOLVED: two plans in two waves — implementation + byte gate (wave 1), runtime UAT checkpoint (wave 2).

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | generation + tests | Yes | v26.13.1 (floor ≥18) | — |
| Browser / browser automation | Runtime UAT checkpoint | Not guaranteed at execute time | — | Human performs the same scripted scenarios over the printed 127.0.0.1 URL |

No external packages, services or secrets are involved.

## Validation Architecture

Skipped: `workflow.nyquist_validation` is false in this run's config (`nyquist_validation_enabled: false`).

## Risks

- **CSS locks:** any new `font-size` outside {32,16,14,12}px, weight outside {400,600}, `--accent` outside `badge-matched`, or `--accent-2` outside `a`/`:focus-visible`/`badge-ambiguous` fails `components.test.mjs:556-580`. Plan styles use only 14px/400 and confine `--accent-2` to a `:focus-visible` rule.
- **Retired pin temptation:** deleting the script-free assertion without its successor is the P13 failure; the plan replaces it in the same task.
- **Byte churn:** regenerating more than `components.html` is caught by pre/post SHA-256 comparisons plus `git status`.

## RESEARCH COMPLETE

**Phase:** 11-components-filter-live-search-on-components-html
**Confidence:** HIGH
**Key files:** `.planning/phases/11-components-filter-live-search-on-components-html/11-RESEARCH.md`
