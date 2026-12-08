---
phase: 23-reader-toc-in-readme-search
plan: 01
subsystem: ui
tags: [reader, drawer, toc, search, intersection-observer, treewalker, vanilla-js, zero-deps]

# Dependency graph
requires:
  - phase: 13-reader-drawer-component
    provides: the native <dialog> drawer, clone-only templates, overlay stack and focus save/restore
  - phase: 15-deep-link-routing-history
    provides: the single in-drawer replaceState section-link writer and the #readme/<key>/<section> grammar
provides:
  - TOC derived from the cloned README h2-h4, nested by level, <details> open for 1..10 entries
  - IntersectionObserver active-section tracking (root = .reader-body, rootMargin 0 0 -70%, threshold 0)
  - in-README search with <mark data-reader-match> TreeWalker highlighting, count status, wrap cycling
  - Esc order: clear a non-empty search before the Phase 13 dismiss stack
  - exported pure helpers: readerTocEntries, readerTocNest, readerTocOpen, readerMatchRanges, readerMatchLabel, readerStepIndex
  - accent allowlist successor pin for the retired Phase 13 !var(--accent) assertion
affects: [reader, variants, components, catalogue, byte-baseline]

actuals:
  tokens: 25880
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Pure ES5 helper functions at module scope, shipped into READER_CORE_JS via ${helper.toString()} (the parseHash seam)"
    - "IntersectionObserver geometry recompute instead of delta bookkeeping"
    - "Collect-then-mutate TreeWalker marking; unwrap + normalize() to restore"

key-files:
  created: []
  modified:
    - scripts/lib/reader.mjs
    - scripts/lib/reader.test.mjs
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json
    - "the 23 reader-embedding pages (index.html, components.html, 21 variants.html)"

key-decisions:
  - "TOC entries derive from the clone only, before the TOC is inserted, so the TOC can never include itself"
  - "TOC navigation rides the existing body section-link handler: one history writer, replaceState only"
  - "Search state lives in the clone; the template is read via cloneNode(true) and never written"
  - "index.html carries a concurrent phase's uncommitted README paragraph, so it was regenerated on disk but deliberately NOT staged"

patterns-established:
  - "Successor pin: a retired assertion is replaced by an allowlist in the same change that first uses the token"
  - "Shared-tree gates are scoped to explicit paths, never git-status-wide"

requirements-completed: [READ-04, READ-05]

coverage:
  - id: D1
    description: "TOC block as the drawer body's first child, derived from the clone, nested by level, open iff 1..10"
    requirement: READ-04
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#readerTocEntries/readerTocNest/readerTocOpen + TOC clone-only invariants"
        status: pass
      - kind: e2e
        ref: "playwright UAT U-01 (root, gundam_ui): tocFirst reader-toc, Contents (6), open true; open-rule sweep N=1/6/10 open, N=11/20 closed"
        status: pass
    human_judgment: false
  - id: D2
    description: "TOC entry click scrolls the heading to the top and replaceState's the section without a new history entry"
    requirement: READ-04
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#body section links replace the entry and never push + one push/replace/back"
        status: pass
      - kind: e2e
        ref: "playwright UAT U-02: history.length 5 -> 5, hash #readme/gundam_ui/visual--..., one aria-current, headingTop 0, Back closes the drawer"
        status: pass
    human_judgment: false
  - id: D3
    description: "One IntersectionObserver per session keeps the active TOC entry coherent with scroll and deep links"
    requirement: READ-04
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#one IO per session with the locked options, disconnected in teardown"
        status: pass
      - kind: e2e
        ref: "playwright UAT U-03 (scroll sequence, 0 or 1 aria-current, never more) and U-04 (cold #readme/gundam_ui/<section>: headingTop 0, entry active)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Search row markup, marking, clearing and count status"
    requirement: READ-05
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#renderReaderShell search hooks + readerMatchRanges/readerMatchLabel + marks DOM-built, cleared and normalized"
        status: pass
      - kind: e2e
        ref: "playwright UAT U-05 (111 marks, '111 matches', one active, steppers enabled), U-06 (No matches, 0 marks, disabled), U-10 (template content and body text unchanged during and after clear)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Next/previous cycling wraps in both directions and a single match stays put"
    requirement: READ-05
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#readerStepIndex table"
        status: pass
      - kind: e2e
        ref: "playwright UAT U-05: prev from first -> 110, next -> 0, 111 nexts -> 0"
        status: pass
    human_judgment: false
  - id: D6
    description: "Esc clears a non-empty search first and only then reaches the Phase 13 dismiss stack"
    requirement: READ-05
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#Esc clears a non-empty search before the drawer guard"
        status: pass
      - kind: e2e
        ref: "playwright UAT U-07: first Esc keeps the drawer open with empty input/marks/count; second Esc closes (hash '')"
        status: pass
    human_judgment: false
  - id: D7
    description: "State resets on reopen; search clearing never changes the hash"
    requirement: READ-05
    verification:
      - kind: e2e
        ref: "playwright UAT U-08 (query/count/marks cleared, TOC rebuilt 11 entries closed) and the clear-hash probe (hash identical before/after Esc clear)"
        status: pass
    human_judgment: false
  - id: D8
    description: "Identical behaviour on root, components.html and variants.html from the one shared reader.mjs"
    requirement: READ-05
    verification:
      - kind: e2e
        ref: "playwright UAT U-09: components.html cyberpunk_ui and yumeroom_ui/variants.html both TOC-first, Contents (10) open, hash replace (history 23->23 / 26->26), one active, search marks + one active mark"
        status: pass
    human_judgment: false
  - id: D9
    description: "Accent allowlist succeeds the retired Phase 13 pin; 4-size/2-weight pin keeps passing"
    verification:
      - kind: unit
        ref: "scripts/lib/reader.test.mjs#accent allowlisted + type scale exactly 32/16/14/12 and 400/600"
        status: pass
    human_judgment: false
  - id: D10
    description: "23 reader pages regenerated, JSON envelopes byte-identical, reviewed byte-baseline re-pin"
    verification:
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check; git diff --exit-code -- catalogue.json components.json mockups.json themes.json (exit 0)"
        status: pass
    human_judgment: false
  - id: D11
    description: "320px / long-text visual backstop rows"
    verification:
      - kind: e2e
        ref: "playwright UAT U-13: 320px pageScrollWidth 320 = innerWidth, body 305/305, search row 49px one line, 111-char TOC label wraps (textOverflow clip, height 113px), long 200-char query in the input"
        status: pass
    human_judgment: true
    rationale: "The declared 40-entry TOC case and a matched mark wrapping across lines are not present in the corpus (max TOC is 20 entries; no matched mark wrapped), so those visual sub-checks remain honest backstops."

# Metrics
duration: 25min
completed: 2026-12-08
status: complete
---

# Phase 23 Plan 01: Reader TOC & In-README Search Summary

**A heading-derived table of contents with IntersectionObserver active tracking and a TreeWalker-based in-README search (count, wrap cycling, Esc-first clearing) shipped in the one shared reader.mjs across all 23 reader pages, with the retired accent pin succeeded by a selector allowlist.**

## Performance

- **Duration:** ~25 min
- **Tasks:** 3
- **Files modified:** 4 source/test/fixture files + 23 regenerated pages (22 committed, index.html deliberately left unstaged)

## Accomplishments

- TOC: `readerTocEntries` / `readerTocNest` / `readerTocOpen` helpers, `buildToc` on the clone only, `<details>` summary `Contents (N)` open for 1..10, entries navigate through the existing section-link `replaceState` writer.
- Active tracking: one IntersectionObserver per open session (`root` body, `rootMargin: "0px 0px -70% 0px"`, `threshold: 0`), geometry recompute keeping exactly one `aria-current="location"` (or none), disconnected before every re-open and on close; deep links mark immediately via `revealSection`.
- Search: pinned search strip above the body, `readerMatchRanges` / `readerMatchLabel` / `readerStepIndex` helpers, collect-then-mutate TreeWalker that skips the TOC and existing marks, `<mark data-reader-match>` built with DOM APIs, unwrap + `normalize()` on clear, wrap cycling, Enter/Shift+Enter, and Esc that clears first only when the input has text.
- Successor pin: `!READER_CSS.includes('var(--accent)')` replaced by an allowlist proving `var(--accent)` appears only in `.reader-toc-link[aria-current="location"]` and `.reader-body mark[data-reader-match]`, both present; the 4-size/2-weight type-scale pin still passes.

## Task Commits

1. **Task 1: TOC derivation, nesting, IO tracking, section activation** - `1e2f6a5` (feat)
2. **Task 2: search row, TreeWalker marking, wrap cycling, Esc order** - `4476b8c` (feat)
3. **Task 3: regenerate pages, re-pin baseline, gate + UAT** - `84ffd6d` (test)

## Files Created/Modified

- `scripts/lib/reader.mjs` - READER_CSS TOC/search/mark rules, search row in `renderReaderShell`, TOC/IO/search/Esc/teardown in `READER_CORE_JS`, six exported helpers.
- `scripts/lib/reader.test.mjs` - 19 new tests (56 total in the file): helper tables, clone-only invariants, IO options, teardown, shell hooks, mark/clear mechanics, Esc order, no-history, accent allowlist.
- `scripts/lib/byte-baseline.test.mjs` - neutral test titles, truthful Phase 23 provenance, `INDEX_HUNK` comment corrected to "after the recorded baseline".
- `scripts/lib/fixtures/artifact-baseline.json` - reviewed re-pin (hashes + provenance only; path list and `newArtifacts` identical; `catalogue.json`/`components.json` hashes unchanged).
- 23 regenerated pages: `index.html`, `components.html`, `appliance_ui`, `blueprint_cad_ui`, `cyberpunk_light_ui`, `cyberpunk_ui`, `executive_briefing_ui`, `financial_audit_ui`, `first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `imperial_ui`, `irix_ui`, `metro_ui`, `plc_hmi_ui`, `rackmount_ui`, `shoes_ui`, `stratcom_ui`, `tape_deck_ui`, `teenage_engineering_ui`, `telemetry_rack_ui`, `wipeout_ui`, `yumeroom_ui` (each `/variants.html` except the two root pages).

## UAT Matrix (Playwright over http://127.0.0.1:8123, throwaway server outside the repo)

| Row | Page | Action | Expected | Observed | Result |
|-----|------|--------|----------|----------|--------|
| U-01 | root | open gundam_ui | TOC first child, `Contents (6)`, open per N | tocFirst `reader-toc`, `Contents (6)`, open true; sweep N=1 open, 6 open, 10 open, 11 closed, 20 closed | PASS |
| U-02 | root | click 2nd TOC entry | heading top, hash set, no new history, one active, Back no heading walk | headingTop 0, hash `#readme/gundam_ui/visual--...`, history 5 -> 5, 1 active, Back closed the drawer | PASS |
| U-03 | root | scroll body | active follows, exactly one | scrollTop 0/900/3000 -> none (IO gap), 700 -> `How to read a folder`, 300 -> `Why this exists`, 900 -> `How to read a folder`; counts always 0 or 1 | PASS |
| U-04 | root | cold load `#readme/gundam_ui/<section>` | drawer at section with entry active | open, content, headingTop 0, entry active | PASS |
| U-05 | root | search `the` | N matches, N marks, first active, steppers on, wrap | 111 marks, `111 matches`, 1 active, steppers enabled; prev from first -> 110, next -> 0, 111 nexts -> 0 | PASS |
| U-06 | root | search nonsense | `No matches`, 0 marks, steppers off | exactly that | PASS |
| U-07 | root | Esc with text, Esc again | clear only, then close | first: open, value ``, 0 marks, count ``, focus in input; second: closed, hash `` | PASS |
| U-08 | root | reopen another README | query/count/marks/TOC reset | value ``, count ``, 0 marks, `Contents (11)` closed | PASS |
| U-09 | components.html + yumeroom_ui/variants.html | repeat U-01/U-02/U-05 | identical | both `reader-toc` first, `Contents (10)` open, replaceState (history 23 -> 23 / 26 -> 26), one active, search marks with one active and enabled steppers | PASS |
| U-10 | root | template immutability | template and body text unchanged | `template.content.textContent` (6886 chars) identical during search and after clear; body text identical after clear | PASS |
| U-11 | root | focus | enters on close, trap holds | focusOnOpen `reader-close`; Tab from the last focusable -> UA chrome (activeElement BODY) -> next Tab lands on `reader-close`; no page content outside the dialog receives focus | PASS |
| U-12 | root | viewer underneath | viewer keeps state | viewer open flex, iframe `gundam_ui/index.html`, hash `#/gundam_ui` before and after the reader session | PASS |
| U-13 | root/first_order | 320px, TOC open, long query | one-line row, no horizontal scroll, nothing clipped | page 320/320, body 305/305, row 49px, input 101px, 111-char TOC label wraps fully (textOverflow clip, no ellipsis, height 113px), 200-char query in the input; desktop 1280/1280 | PASS (backstop limits noted) |

Backstop limits, recorded honestly: the corpus' longest TOC is 20 entries (no 40-entry README exists), and no matched `<mark>` wrapped across lines in the available READMEs - those two visual sub-cases stay unconfirmed backstops, never claimed as passed.

## Final Gate

| Gate | Command | Result |
|------|---------|--------|
| Suite | `node --test` | ✓ 445 tests, 443 pass, 2 expected skips, 0 fail |
| Validate | `node scripts/catalog.mjs validate --strict` | ✓ 0 errors, 0 warnings (22 entries, 25 pages, 21 themes) |
| Generate | `node scripts/catalog.mjs generate --check` | ✓ 26 artifacts up to date |
| Envelopes | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | ✓ exit 0 (byte-identical) |
| HTML delta | `git diff --name-only -- "*.html"` after regeneration | ✓ exactly the 23 reader pages (index.html, components.html, 21 variants.html) |

## Decisions Made

- Deep-link TOC activation is immediate (`activateTocForSection` inside `revealSection`) and IO maintains it afterwards - no extra listener.
- The TOC skip selector and the mark skip selector are one `closest(".reader-toc, mark[data-reader-match]")` call, so a single walker pass never re-marks.
- Baseline provenance records the shared-tree reality instead of claiming a clean v1.3/v2.0 measurement.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Concurrency in the shared working tree**
- **Found during:** Task 3 (acceptance)
- **Issue:** Other GSD sessions were committing to the same repo while this plan ran: the byte-baseline fixture was renamed/re-pinned by Phase 21 mid-run, `index.html` carried another phase's uncommitted README paragraph, and a shared-index rename was swept into this plan's first commit (`1e2f6a5`) before path-scoped commits were adopted.
- **Fix:** Committed only this plan's files by explicit path from Task 2 on; re-pinned the baseline with truthful provenance naming the concurrent work; left `index.html` unstaged for the consolidated run; recorded the anomaly rather than rewriting shared history.
- **Files modified:** `scripts/lib/byte-baseline.test.mjs`, `scripts/lib/fixtures/artifact-baseline.json`
- **Verification:** full suite green; JSON envelopes byte-identical; the fixture diff is hashes + provenance only.
- **Committed in:** `84ffd6d`

---

**Total deviations:** 1 auto-fixed (blocking/concurrency)
**Impact on plan:** No scope creep; `index.html` remains regenerated on disk but uncommitted by instruction, so a consolidated regeneration may re-pin the fixture once more.

## Issues Encountered

- INFO: active TOC indication only updates when IntersectionObserver delivers a change; jumping across sparse heading gaps can briefly show no active entry until the next crossing (inherent to the locked IO design, not a defect against the contract).
- INFO: `openReader` keeps the body's previous `scrollTop` when switching READMEs (pre-existing Phase 13 behaviour, untouched by this plan).
- INFO: in headless Chromium, Shift+Tab from the first control parks focus in the UA chrome (`activeElement` body) before the next Tab returns to the dialog - platform containment, no page control outside the dialog is reachable.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- READ-04 and READ-05 are implemented and pinned; the reader stays one shared module so future drawer work lands once.
- `index.html` still needs the consolidated regeneration commit (it carries both the Phase 23 reader script and another phase's README paragraph); the byte baseline may need one final re-pin at that point.

## Self-Check: PASSED

- `scripts/lib/reader.mjs` and `scripts/lib/reader.test.mjs` exist and carry the documented exports/tests.
- Commits `1e2f6a5`, `4476b8c`, `84ffd6d` exist on this branch.
- `node --test` exits 0 (445 tests, 2 expected skips); `validate --strict`, `generate --check` and the JSON envelope diff are clean.

---
*Phase: 23-reader-toc-in-readme-search*
*Completed: 2026-12-08*
