---
phase: 26-url-synced-components-filter
plan: 01
subsystem: ui
tags: [history-api, pushstate, popstate, url-state, debounce, progressive-enhancement, components-filter, reader]

requires:
  - phase: 11-components-filter-live-search-on-components-html
    provides: the guarded inline filter IIFE, toolbar markup, apply()/count/echo/live-region contract
  - phase: 15-deep-link-routing-and-history
    provides: the reader hash session (pushEntry/replaceEntry, dismiss-back, popstate-only route glue)
  - phase: 23-reader-toc-and-in-readme-search
    provides: the shipped reader core this phase parameterises without changing its bytes

provides:
  - FILTER_QUERY_MAX plus pure serialiseFilterSearch/parseFilterSearch grammar helpers
  - URL restore-on-load, canonical replace, 250 ms debounced pushes, popstate-only re-apply in COMPONENTS_FILTER_JS
  - readerCoreSource({ mergeState }) and READER_CORE_JS_MERGED for components.html only
  - one regenerated components.html and its reviewed single-hash baseline re-pin

affects: [27-prompt-formula-helper, 28-root-forward-link, 30-v2-0-acceptance]

actuals:
  tokens: 7700
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Pure grammar helper as the single source: exported from components.mjs, unit-tested directly, interpolated into the inline script via toString() (the parseHash precedent)"
    - "One writer per owner: filter writes pathname + canonical search + hash with kdFilter; reader core writes hash-only URLs and merges kd; neither clobbers the other's state key"
    - "One reader-core template parameterised into a merged composition so a shared-core behaviour change stays scoped to the single artifact that needs it"

key-files:
  created: []
  modified:
    - scripts/lib/components.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/reader.mjs
    - scripts/lib/reader.test.mjs
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json
    - components.html

key-decisions:
  - "The D-05 reader-side merge ships as READER_CORE_JS_MERGED composed only by components.html; READER_CORE_JS stays byte-identical for index.html and the 21 variants pages, so the artifact byte delta is exactly components.html plus one reviewed baseline hash."
  - "q is capped at 200 characters (FILTER_QUERY_MAX) shared by the parser and the input's maxlength; an over-long q is dropped, never truncated."
  - "Text writes are debounced 250 ms; selects, Esc and both Clear buttons commit immediately and cancel the pending text timer; writeUrl dedupes on the canonical search."

patterns-established:
  - "Successor pins: the Phase 11 'no history use' assertion is replaced (not deleted) by Phase 26 pins - one popstate, zero hashchange, all history use inside the guarded writeUrl, no navigation writes, no storage."

requirements-completed: [CATL-22]

coverage:
  - id: D1
    description: URL grammar helpers and cold restore (allowlist validation, canonical replace, restore-before-unveil)
    requirement: CATL-22
    verification:
      - kind: unit
        ref: "scripts/lib/components.test.mjs#Phase 26 grammar: serialiseFilterSearch emits the fixed order, omits empties, encodes (D-01)"
      - kind: unit
        ref: "scripts/lib/components.test.mjs#Phase 26 grammar: parseFilterSearch splits before decoding, first-wins, guarded (D-01, D-02)"
      - kind: e2e
        ref: "playwright:UAT rows 1-5 (cold restore, bare URL zero writes, invalid values, malformed encoding, order/duplicates/unknown)"
        status: pass
    human_judgment: false
  - id: D2
    description: Committed writes (250 ms debounce, immediate selects/Esc/Clear), popstate-only re-apply with zero writes during traversal
    requirement: CATL-22
    verification:
      - kind: unit
        ref: "scripts/lib/components.test.mjs#renderer contract on the real index (assertFilterUrlPins)"
      - kind: e2e
        ref: "playwright:UAT rows 6-10, 10b (debounce, dedupe, timer cancel, Esc/Clear, Back/Forward, uncommitted text discarded)"
        status: pass
    human_judgment: false
  - id: D3
    description: Reader coexistence on one address bar (merged state writers) and byte-confinement of the artifact delta
    requirement: CATL-22
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#READER_CORE_JS_MERGED: the same core with only the two writer lines merged (D-05)"
      - kind: e2e
        ref: "playwright:UAT rows 11, 12 (reader open -> filter -> close, cold combined + reload)"
        status: pass
      - kind: integration
        ref: "scripts/lib/byte-baseline.test.mjs#the 24 pre-existing artifacts are byte-identical to the recorded baseline"
    human_judgment: true
    rationale: "Row 11 shows Close after a filter change needs a second activation (Back lands on the previous reader entry, which reopens the drawer); whether that is acceptable coexistence UX is a human call, and fixing it would change the locked merged-core shape."

duration: 25min
completed: 2026-12-08
status: complete
---

# Phase 26 Plan 01: URL-Synced Components Filter Summary

**The components filter now lives in `?q=&theme=&status=`: it restores before the toolbar unveils, pushes one deduped entry per committed change (250 ms text debounce, immediate selects), re-applies on popstate only, and shares the address bar with the reader's `#readme` session through merge-preserving writers on both sides.**

## Performance

- **Duration:** ~25 min
- **Started:** 2026-12-08T12:14Z (approx., first task commit 12:20 +08:00)
- **Completed:** 2026-12-08T12:38Z
- **Tasks:** 3
- **Files modified:** 7 (plus the regenerated artifact)

## Accomplishments

- `FILTER_QUERY_MAX`, `serialiseFilterSearch` and `parseFilterSearch` are exported, unit-tabled and interpolated into the shipped inline script, so the URL grammar has one source for test and browser.
- Cold load restores the exact validated view before the toolbar unveils, silently for the live region; a non-canonical URL is replaceState-canonicalised once with the hash preserved and `history.state` merged, while a bare or already-canonical URL writes nothing.
- Typing pushes once per quiet word, selects/Esc/Clear push immediately and cancel the pending timer, duplicates never push, and Back/Forward re-apply through the single filter popstate with zero writes during traversal.
- `readerCoreSource({ mergeState })` adds `READER_CORE_JS_MERGED` (the same core, writers merging `history.state`); only components.html composes it, so `catalogue.json`, `components.json`, `theme-preview.html`, `index.html` and all 21 `variants.html` stay byte-identical and exactly one baseline hash was re-pinned.

## Task Commits

Each task was committed atomically:

1. **Task 1: Cold restore end-to-end** - `a2dd7ab` (feat)
2. **Task 2: Committed writes, debounce, popstate, reader merge** - `4cd5662` (feat)
3. **Task 3: Acceptance - regenerate, re-pin, gate, UAT** - `ec31c51` (test)

**Plan metadata:** (docs commit carrying this SUMMARY and the VERIFICATION report)

## Files Created/Modified

- `scripts/lib/components.mjs` - grammar helpers, extended filter script, `maxlength`, merged reader composition
- `scripts/lib/components.test.mjs` - Phase 26 helper tables, script pins, successor pins
- `scripts/lib/reader.mjs` - `readerCoreSource`, `READER_CORE_JS`, `READER_CORE_JS_MERGED`
- `scripts/lib/reader.test.mjs` - merge-variant invariants
- `scripts/lib/byte-baseline.test.mjs` - record-block provenance comment only
- `scripts/lib/fixtures/artifact-baseline.json` - one components.html hash + provenance sentence
- `components.html` - regenerated by `node scripts/catalog.mjs generate` (never hand-edited)

## Browser UAT Matrix (127.0.0.1:8931, Chromium via Playwright)

| # | Scenario | Observed evidence | Result |
|---|----------|-------------------|--------|
| 1 | Cold restore, all valid (`?q=readme&theme=gundam_ui&status=matched`) | URL unchanged, `history.state` null (no write), input/selects restored, count `0 of 244` equals 0 visible rows | PASS |
| 2 | Cold restore, bare URL, instrumented | `hist: []`, `state: null`, pristine controls, `244 of 244` | PASS |
| 3 | Cold restore, invalid values (201-char q, `theme=NOPE`, `status=Matched`) | All dropped, full list; exactly one `replaceState` to `/components.html`; zero pushes; history length +1 only; Back left the page | PASS |
| 4 | Malformed encoding + zero-count status (`?q=%E0%A4%A&status=ambiguous`) | q dropped, status applied; empty region echoes `status "Ambiguous"`; canonicalised to `?status=ambiguous` via one replace | PASS |
| 5 | Order, duplicates, unknown (`?status=matched&q=a&q=b&utm=x&theme=gundam_ui`) | Canonicalised to `?q=a&theme=gundam_ui&status=matched` via one replace; first q wins | PASS |
| 6 | Typing debounce (`read` typed per char) | List narrowed live; exactly one push `?q=read` after quiet | PASS |
| 7 | Dedupe (trailing space; re-select current status) | Push count 1 → 1 → 2 → 2 | PASS |
| 8 | Select immediate + timer cancel (type `ab`, select theme) | Exactly one push `?q=ab&theme=gundam_ui`; no later duplicate | PASS |
| 9 | Esc / Clear | Esc pushed bare immediately (focus stayed); theme pushed; Clear pushed bare and focused search | PASS |
| 10 | Back/Forward (A→B→C, Back ×2, Forward ×1) | Controls and rows walked C→B→A→B; instrumented push/replace during traversal = 0 | PASS |
| 10b | Uncommitted typed text discarded by Back | After `xy` + Back/Forward: input `read` (from the URL), pending push cancelled | PASS |
| 11 | Reader open → filter → close | Hash pushed with query intact; drawer stayed open on filter change; Close backed to the previous reader entry which reopened the drawer once, second Close returned to `?q=read` | PASS with note (see Issues) |
| 12 | Cold combined + reload (`?q=readme&theme=gundam_ui#readme/gundam_ui`) | Drawer opened at the key, list filtered behind; reload reproduced it; `localStorage` keys = 0 | PASS |
| 13 | JS off (`?q=read`) | Toolbar hidden, 244/244 rows rendered, raw `cyberpunk_ui/README.md` href, URL inert | PASS |
| 14 | `file://` guarded writes | Filtering works, zero uncaught errors. This Chromium permits file:// history, so the URL did update; forcing `pushState`/`replaceState` to throw left the filter working, the URL unchanged and zero page errors | PASS (guard proven by forced throw) |
| 15 | 320 px restored long query (200 chars + theme) | Page 305/305 no horizontal scroll, count on its own line, bar no overflow, 200-char restore, field operable | PASS |
| 16 | Zero-hit restore → Clear | Empty region with echo; Clear pushed the bare URL, 244 rows returned, focus in search | PASS |

## Gates

- `node --test`: **504 tests, 502 pass, 2 expected skips, 0 fail**
- `node scripts/catalog.mjs validate --strict`: **0 errors, 0 warnings** (22 entries, 25 pages, 22 folders)
- `node scripts/catalog.mjs generate --check`: **exit 0, all 26 artifacts up to date**
- Byte confinement: `git diff --exit-code -- catalogue.json components.json "*/variants.html"` clean; `index.html` SHA-256 equal before and after `generate` (`633548AB…`); `theme-preview.html` was restored after the generate run and never staged (concurrent session owns it).

## Decisions Made

- The merge variant is a composition of the same reader-core source, not a global core edit: 23 reader pages would otherwise change bytes for a merge only components.html needs.
- Helper `toString()` interpolation follows the shipped `parseHash` precedent; helper bodies stay backtick-free ES5.
- The Phase 11 history pin was retired in Task 1 (the first task introducing history writes), succeeded by the Phase 26 pins.

## Deviations from Plan

None - the plan executed as written. No production code needed repair.

## Issues Encountered

- **Row 11 double-Close (documented, not fixed):** after a filter change while the drawer is open, the Close button backs one entry onto the previous `#readme/…` entry, which the route glue correctly reopens; a second Close returns to the filtered view. This follows from the locked "one entry per committed change" + "dismiss is a guarded back" design; changing it would alter the merged reader core beyond the D-05 writer merge, so it is reported for a human call instead of being patched.
- **Row 14 browser variance:** Chromium here allows `file://` history writes, so "URL does not update" was not observable; the guarded-write contract was proven by forcing the history methods to throw.
- **Shared tree:** a concurrent session rewrote `theme-preview.html` during the run; it was restored after the generate and never staged. `index.html` carries foreign uncommitted work and was left untouched (its hash was identical before/after generate).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

CATL-22 is implemented and verified; the filter URL grammar is ready for reuse by later phases (prompt helper, root forward link, acceptance). Phase 26 can be marked complete after verification is reviewed.
