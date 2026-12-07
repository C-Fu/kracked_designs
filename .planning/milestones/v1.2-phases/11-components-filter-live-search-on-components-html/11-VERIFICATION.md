---
phase: 11-components-filter-live-search-on-components-html
status: passed
score: "18/18 (17 exact; S9 substance-pass after the recorded UAT-driven layout fix 9965a6e)"
verified: 2026-12-07
---

# Phase 11 Verification

**Verified:** 2026-12-07 · **Mode:** goal-backward against 11-01-PLAN.md and 11-02-PLAN.md must_haves, the 11-UI-SPEC contract and ROADMAP Phase 11 success criteria · **HEAD:** master @ `4263d53`

## Verdict

**PASS — 18/18 must-have truths across both plans, ROADMAP criteria 1-5 met, CATL-17 delivered.** `components.html` now carries 203 server-rendered rows with structured `data-folder`/`data-status`/`data-search` attributes, a sticky hidden-until-wired toolbar (search, native theme/status facets, Clear, synchronous visible count, a separate settled `role="status"` region), a hidden empty-filter region with a textContent constraint echo, and exactly one guarded inline classic script that only toggles `hidden` on existing nodes. `components.html` is the only regenerated artifact; `components.json`, `catalogue.json`, `index.html` and all 21 `variants.html` are byte-identical to their pre-phase SHA-256 values, and the 21 variants pages remain script-free. The only recorded deviation is the S9 narrow-width layout defect found by the runtime UAT and fixed under Rule 1 (`9965a6e`) before re-verification.

## Must-have truths

| # | Truth (short) | Verdict | Evidence |
|---|---------------|---------|----------|
| 1 | CATL-17 core search: token-AND over the structured composite, `[-_\s]+` folded both sides, description excluded, `[` literal | PASS | `components.test.mjs` pins the composite (identity, key, raw ids, folder, theme title, status; no description) and `COMPONENTS_FILTER_JS` uses `indexOf` only. Runtime: `readme only` = `readme-only` = `readme_only` = 182 rows; description-only `backdrop` → 0 rows + empty state (11-02-SUMMARY S2/S3) |
| 2 | CATL-17 facets: theme = All + only the 18 bearing sections with counts; status = All + all four literal statuses with zero counts | PASS | Real page: `All themes (18)` + 18 counted options in manifest order; `All statuses (203)`, `Matched (11)`, `README-only (182)`, `HTML-only (10)`, `Ambiguous (0)`; option values are literal statuses (S5). Renderer derives both from the one index (no literals) |
| 3 | CATL-17 counts: visible count synchronous, singular rule from total, header totals never written, live node settled-only with dedupe | PASS | S7: right after typing, count `7 of 203 components shown` while live stayed `""`; after 650 ms live = count; totals line text identical before/after. Test pins the server-rendered initial string from `index.counts.components` |
| 4 | CATL-17 empty state and sections: echo only active fragments via textContent; both Clear buttons reset and refocus; zero-row and list-less sections hide/restore | PASS | S4: exact echo, both Clear buttons restore 203 rows, all sections, focus `component-search`. S2: 5 sections hidden under `readme only`, 4 of them list-less, no throw; Clear restored them. S5: fragments in order `search`, `theme`, `status` |
| 5 | CATL-17 no-JS and focus: full list with controls hidden when scripting is unavailable; real labels; focus never moved while typing; rescue only; Clear refocus; `/` and Esc | PASS | S1 (JS-disabled context): 22 sections, 203 rows, toolbar/empty/search not visible, 0 errors. S8: typing keeps focus in search, `/` from body focuses search, `/` inside search types, Esc clears search only (theme retained), rescue lands in search, never body. S10: labels announced for every control |
| 6 | CATL-17 artifact scope: only components.html changes; variants script-free; generate --check clean; no fetch/baked rebuild/innerHTML/history | PASS | SHA-256 at HEAD: `index.html A156D033…`, `catalogue.json B385E885…`, `components.json 21C10581…`, all 21 variants unchanged; `components.html 418CE066…`. `generate --check` exit 0 over 25 artifacts; variants pages' bytes unchanged so still script-free. Constant scanned free of `fetch(`, `innerHTML`, history writes |
| 7 | PITFALLS P13 successor invariant: one inline classic script, full list intact, no iframe/on*/javascript:, parseable, suite ≥155 / ≥30 | PASS | Test asserts exactly one `<script>` (no src, no module) after the last section, `new Function(COMPONENTS_FILTER_JS)`, the three forbidden patterns, and `countOf(html, '<li class="row"') === index.components.length`; iframe/on*/javascript pins kept verbatim. Suite 155 (154 pass, 1 skip); components file 30/30 - no test deleted |
| 8 | UI-SPEC (empty): initial all-rows count; zero-hit heading/echo/Clear with all sections hidden; zero corpus keeps the whole-page empty state with no toolbar/script | PASS | Initial `203 of 203 components shown`; zero-hit S4; the zero-corpus synthetic branch asserts the Phase 7 copy and no toolbar ids / no script |
| 9 | UI-SPEC (loading): no loading state anywhere | PASS | The list is fully server-rendered in the initial HTML; filtering is synchronous in-place toggling; the toolbar is unveiled only after wiring. No skeleton/spinner code exists |
| 10 | UI-SPEC (error): no in-page error surface; script failure leaves toolbar hidden and list intact; header links remain | PASS | Fail-closed guard returns before listeners/unveil (tested by the guard contract); S1 proves the no-script state; the header keeps its `components.json` link |
| 11 | UI-SPEC (populated/partial): normal grouped listing + toolbar; filtered state keeps only sections with ≥1 visible row; facets compose independently; one-sided field omission unchanged | PASS | S2/S5 (section hiding and independent composition), S3 (html-only identity). Facets compose: theme+search echo in order (S5) |
| 12 | UI-SPEC (overflow/zero-one-many): toolbar wraps instead of overflowing; zero/one/many states; count at inline-start at 640px | PASS (after fix) | Post-fix measurements at 640/560/480/375/320: search first, count on its own line at inline-start, horizontal overflow ≤ 0. Pre-fix: overflow +46 @480, +151 @375, +206 @320 → fixed in `9965a6e`. Singular count covered by the single-row synthetic branch (`1 of 1 component shown`) |
| 13 | UI-SPEC (long-text, backstop): long titles/names/keys and a long query wrap or natively ellipsize without breaking layout | PASS | 640px backstop run with a 130-char query + `Ambiguous`: echo wraps (`scrollWidth <= clientWidth`), empty region visible, 0 horizontal overflow |
| 14 | Plan 02 UAT: JS-off completeness, semantics, hidden tab order, announcements, focus, sticky/wrap, console | PASS | S1-S10 table in `11-02-SUMMARY.md`: all pass, S9 after `9965a6e` |
| 15 | Plan 02 UAT: `readme only` folding; html-only slug and CMP key findable; description-only word yields the empty state | PASS | S2/S3 |
| 16 | Plan 02 UAT: hidden rows/links unreachable by Tab; list-less sections hide/restore | PASS | S6: 227 hidden links in the DOM, 40 Tabs with 0 hidden holders focused; S2 list-less hide/restore |
| 17 | Plan 02 UAT: visible count per keystroke vs one settled live announcement; totals line immutable | PASS | S7 |
| 18 | Plan 02 UAT: sticky while scrolling; wraps at 640 without clipping; every control labelled; clean console | PASS | S9 (sticky `barTop 0` at scrollY 2500; post-fix wrapping), S10 (labels, tab order search→theme→status→Clear, 0 console errors after a fresh navigation) |

## ROADMAP Phase 11 success criteria

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| 1. Live token-AND filtering by text, theme, status; description excluded; readme-only folding; html-only findable | PASS | Truths 1, 2, 15 (S2/S3/S5) |
| 2. Always-visible polite settled count; immutable totals line | PASS | Truth 3, 17 (S7) |
| 3. Zero-hit empty state with constraint echo and Clear refocus; section auto-hide/restore | PASS | Truths 4, 16 (S4, S2) |
| 4. JS-off full list with no dead controls; real labels; focus never moved while typing | PASS | Truths 5, 14 (S1, S6, S8, S10) |
| 5. Exactly one artifact regenerated (components.html); all other artifacts byte-identical; no fetch/rebuild/history | PASS | Truth 6 (byte gate + `generate --check`) |

## Gates re-run at HEAD (`4263d53`)

- `node scripts/catalog.mjs generate --check` → exit 0, all 25 artifacts up to date
- `node scripts/catalog.mjs validate --strict` → exit 0 (0 errors, 0 warnings; 22 entries, 25 pages, 22 folders)
- `node --test "scripts/lib/*.test.mjs"` → 155 tests, 154 pass, 1 skipped, 0 fail (baseline held)
- `node --test scripts/lib/components.test.mjs` → 30 tests, 30 pass (baseline held)
- SHA-256 at HEAD: `index.html A156D033…`, `catalogue.json B385E885…`, `components.json 21C10581…`, `components.html 418CE066…`, all 21 `variants.html` unchanged from the pre-phase table in `11-01-SUMMARY.md`
- Code-review gate (`11-REVIEW.md`): standard depth, 2 source files, **0 Critical / 0 Warning / 0 Info**, status clean
- Security threat register: T-11-01 escaping test (quote-bearing name, no breakout), T-11-02 constant free of innerHTML/regex-from-user-input, T-11-03 one script/no src/no module/no on*/javascript:, T-11-04 JS-off UAT - all mitigated as planned

## Runtime UAT summary (full table in `11-02-SUMMARY.md`)

S1 JS-off complete/no controls/no errors · S2 folding 182/182/182 all readme-only, list-less sections hidden · S3 slug/CMP/theme/status find, description-only misses · S4 exact echo, both Clear restore + refocus · S5 exact facet inventory, Ambiguous (0) empty state, composed echo · S6 40 Tabs never enter 227 hidden links · S7 per-keystroke count, settled-only live, immutable totals · S8 focus discipline and rescue · S9 sticky + wrap (post-fix) · S10 labels, control order, clean console. Harness: stock-Node server on `http://127.0.0.1:8611` under `%TEMP%\opencode\phase11-http\` only; stopped afterwards; no harness file in the repo.

## Blockers

None. Phase transition (STATE/ROADMAP/REQUIREMENTS completion and milestone audit/complete/cleanup) intentionally not run - `--no-transition`; the main session transitions after this verification.
