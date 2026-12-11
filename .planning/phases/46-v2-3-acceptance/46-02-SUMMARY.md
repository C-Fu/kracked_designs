---
phase: 46-v2-3-acceptance
plan: 02
subsystem: acceptance
tags: [uat, browser-matrix, attribution-table, pre-record-audit]

# Dependency graph
requires:
  - "46-01 (final prose bytes and the regenerated index.html)"
  - "78e33fa (preview iframe single joint-history entry fix; re-run trigger)"
provides:
  - "ACCEPT-02 browser UAT matrix (8 rows, observed values, zero console errors)"
  - "pre-record audit snapshot (gates, suite counts, shelf check, page weights, per-path hashes)"
  - "46-ATTRIBUTION.md: the 45-row pre-record table with the index exception RETIRED"
affects: [46-03]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Per-row Playwright snippet: console + pageerror collectors attached before navigation, removed after the row"
    - "JS-off row observed for real via CDP Emulation.setScriptExecutionDisabled (no PROXY needed)"
    - "Attribution rows generated from disk hashes (node:crypto over readFile) and git log 8c66f61..HEAD"

key-files:
  created:
    - .planning/phases/46-v2-3-acceptance/46-ATTRIBUTION.md
  modified: []

key-decisions:
  - "Row 7 (JS-off shelf) is an observed PASS, not a PROXY: a genuine JavaScript-disabled navigation was created with CDP Emulation.setScriptExecutionDisabled and proved script-free (noscript parsed as markup, history.state null)."
  - "Row 3 asserts the loaded mockup URL, not the iframe src attribute: the 78e33fa fix navigates via location.replace, so the src attribute stays absent by design."
  - "The index exception is RETIRED because the exception baseline no longer reconstructs (d7fa4246 != a8660bd1 with the hunk removed) and every delta is attributable."

requirements-completed: [ACCEPT-02]

# Metrics
duration: ~25min
completed: 2026-12-11
---

# Phase 46 Plan 02: Browser UAT and the Pre-Record Attribution Table Summary

**Eight-row browser UAT over plain HTTP with observed values and zero console errors, plus the 45-row pre-record attribution table (index exception retired, 21 old variants pinned, 17 new attributed)**

## Performance

- **Duration:** ~25 min
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 0 artifacts; 2 planning files

## UAT Matrix

Served by `%TEMP%\opencode\46-uat-server.mjs` (plain `node:http` over the repo root, 127.0.0.1:8146, /favicon.ico 204; never the oc-preview shim). Browser: Playwright Chromium. Each row ran in one snippet with `console` + `pageerror` collectors attached before navigation and removed after the row.

| # | Surface | URL | Viewport | Action | Observed value | Console | Verdict |
|---|---------|-----|----------|--------|----------------|---------|---------|
| 1 | Root desktop | http://127.0.0.1:8146/index.html | 1280x800 | load; assert grid, shelf, meter, theme | 38 `article.card` in `#grid`; `#upcoming` visible (bounding box 1180x232); heading "Every planned theme is live"; meter `aria-valuenow="38"`; `html` has no `data-theme`; documentElement.scrollWidth 1265 <= innerWidth 1280 | errors=0 warnings=0 | PASS |
| 2 | Root mobile | http://127.0.0.1:8146/index.html | 320x640 | load; measure horizontal fit | documentElement.scrollWidth 305 <= innerWidth 320 (body 305); 38 cards; shelf visible | errors=0 warnings=0 | PASS |
| 3 | Iframe preview | http://127.0.0.1:8146/index.html | 1280x800 | click first `.card-main`; wait frame load; click `#vnext`; press Escape | OPEN: `#viewer[open]`, hash `#/cyberpunk_ui`, frame document at `cyberpunk_ui/index.html` (title "Cyberpunk HUD Inventory Interface [Dark Mode]", readyState complete). NEXT: hash `#/first_order_ui`, frame at `first_order_ui/index.html` (title "First Order UI Component Kit // Design System Showcase"). ESCAPE: viewer closed (no `open`, no `data-closing`), hash back to "" (grid), `#frame` replaced by a blank iframe with no `src` and content about:blank. After the 78e33fa fix the frame navigates via `location.replace`, so the `src` attribute stays absent by design and the loaded mockup URL is the observed value | errors=0 warnings=2 | PASS |
| 4 | Open in new tab | http://127.0.0.1:8146/cyberpunk_ui/index.html | 1280x800 | read `#vopen` href from the open viewer; navigate to it | href http://127.0.0.1:8146/cyberpunk_ui/index.html; HTTP 200; document.title "Cyberpunk HUD Inventory Interface [Dark Mode]"; body rendered (4 body children; text starts "CYBER_SYS // DARK_HUD") | errors=0 warnings=2 | PASS |
| 5 | Light theme variants | http://127.0.0.1:8146/bookshop_ui/variants.html | 1280x800 | load; read theme tokens; open README; close | `html[data-theme="bookshop_ui"]`; computed `--kd-background` `#f7f1e5` (body rgb(247, 241, 229)); `#reader[open]` title "Independent Bookshop", body 9902 chars; `#reader-close` -> open false | errors=0 warnings=0 | PASS |
| 6 | Dark theme variants | http://127.0.0.1:8146/evangelion_ui/variants.html | 1280x800 | load; read theme tokens; open README; close | `html[data-theme="evangelion_ui"]`; computed `--kd-background` `#000000` (body rgb(0, 0, 0)); `#reader[open]` title "NERV Command Console", body 10601 chars; `#reader-close` -> open false | errors=0 warnings=0 | PASS |
| 7 | JS-off shelf | http://127.0.0.1:8146/index.html | n/a (served DOM; measured at 320x640) | navigate in a JavaScript-disabled context (CDP `Emulation.setScriptExecutionDisabled`); count the static markup | OBSERVED with scripts disabled (proof: `<noscript>` parsed as markup and `history.state` null, so the viewer script never ran): HTTP 200; 38 `article.card`; `#upcoming` present and visible; heading "Every planned theme is live"; `aria-valuenow="38"`; 38 top-level `li` in `noscript > ul.ns-list` (80 `li` including the 42 nested page entries); `#viewer` never opens | errors=0 warnings=0 | PASS |
| 8 | Mobile re-check (evangelion) | http://127.0.0.1:8146/evangelion_ui/index.html | 320x640 | load; measure horizontal fit after the 45-06 fix | documentElement.scrollWidth 309 <= innerWidth 320 (body 309) | errors=0 warnings=1 | PASS |

### Console roll-up

- **Error-level console messages: 0 on all eight rows.** **Page errors: 0 on all eight rows** (`pageerror` collector ran alongside the console collector in every row).
- Warnings, verbatim (the Tailwind Play CDN production notice, one occurrence per mockup page loaded; rows 3, 4 and 8 only):
  `cdn.tailwindcss.com should not be used in production. To use Tailwind CSS in production, install it as a PostCSS plugin or use the Tailwind CLI: https://tailwindcss.com/docs/installation`
- Structural check `node %TEMP%\opencode\46-uat-check.cjs`: `rows: 8; verdicts: 1=PASS 2=PASS 3=PASS 4=PASS 5=PASS 6=PASS 7=PASS 8=PASS; matrix OK`.
- Server teardown: port 8146 released after `Stop-Process` (recorded `port 8146 released - server stopped`).

Row 3 is the row that FAILed in the first attempt (Escape stranded the viewer in a joint-history iframe entry); it now passes end-to-end against the `78e33fa` fix with no console errors.

## Pre-Record Snapshot

Read-only, at HEAD `78e33fa`, `KD_RECORD_BASELINE` empty.

`node scripts/catalog.mjs validate --strict` (tail):
```
  readme links       99 checked
  house readmes      38 checked
  utf-8 files        496 checked

  ✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)
```

`node scripts/catalog.mjs generate --check` (tail):
```
  ✓ index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html, ... art_deco_ui/variants.html are up to date
```
(44/44 artifacts up to date.)

Full suite `node --test "scripts/lib/**/*.test.mjs"`:
```
ℹ tests 683
ℹ pass 679
ℹ fail 2
ℹ skipped 2
```
The 2 failures are exactly the expected byte-baseline reds (see Deviations, D-3):
- `the 24 pre-existing artifacts are byte-identical to the recorded baseline`
- `index.html differs only by the hero hunk`

Shelf/merge check (`%TEMP%\opencode\46-shelf-check.mjs`, real `planned.mjs`/`manifest.mjs`):
```
manifest: 38 live, 0 seeds
planned file: schemaVersion 1, 0 rows
shelf merge: 0 items (0 Planned, 0 Seeded)
duplicate ids: 0
id overlaps (planned vs live/disk): 0
shelf disjoint: 38 live, 0 planned, no duplicate seed
```

Page weights:
| Page | Bytes |
|------|-------|
| index.html | 763,246 |
| components.html | 1,002,987 |
| theme-preview.html | 166,983 |
| upcoming.html | 21,839 |

Per-path baseline table (24 fixture paths, `node:crypto` sha256 over `readFile` — never `git hash-object`):

| Path | Prior == current? |
|------|-------------------|
| catalogue.json | CHANGED |
| components.json | CHANGED |
| components.html | CHANGED |
| the 21 pre-existing `variants.html` | UNCHANGED (all 21) |
| index.html | exception hunk occurs once; reconstruction `d7fa4246...` != baseline `a8660bd1...` -> DIFFERS; full hash `5ac288ce...` |

Exactly the predicted drift: 3 root artifacts changed, 21 variants unchanged, index exception differing. No other drift.

## Task Commits

| task | Name | Commit | Files |
| ---- | ---- | ------ | ----- |
| 1 | Browser UAT matrix (ACCEPT-02) | (no code commit; evidence lives in this SUMMARY and scratch files) | %TEMP%\opencode\46-uat-server.mjs, 46-uat-check.cjs, 46-uat-matrix.md |
| 2 | Pre-record snapshot and attribution table | `docs(46-02): record the UAT matrix and the pre-record attribution table` (hash recorded in the follow-up line below) | 46-ATTRIBUTION.md, 46-02-SUMMARY.md |

The plan's Task 2 step 6 commits both planning files in one commit. Because a commit cannot contain its own hash, the hash of that commit is recorded by the small follow-up commit that updates this line; both commits touch only planning files.

## Deviations from Plan

### Auto-fixed / adapted

**1. [Rule 3 - blocking, fixed by better tooling] Row 7 was upgraded from PROXY to an observed row**
- **Found during:** Task 1
- **Issue:** The plan allows PROXY only when no JavaScript-disabled context exists. The first attempt recorded PROXY because the Playwright MCP surface exposes no context option.
- **Fix:** A CDP session (`Emulation.setScriptExecutionDisabled`) gives a genuine script-disabled navigation; script-free is proved by `<noscript>` parsing as markup and `history.state` staying null. The row is recorded as an observed PASS with the same named counts the PROXY would have used (38 cards, heading, `id="upcoming"`, `aria-valuenow="38"`, 38 top-level noscript li).
- **Files modified:** none (scratch only).

**2. [Plan wording] Row 3's "src is non-empty" step is asserted on the loaded mockup URL**
- **Found during:** Task 1
- **Issue:** The `78e33fa` fix navigates the preview iframe with `location.replace`, so `#frame` never gains a `src` attribute; asserting on the attribute would fail a correct fix.
- **Fix:** The row records the frame's browsing-context URL and document title (cyberpunk -> first_order) and the post-Escape blank replacement (no src, about:blank). The plan's must-have truth ("iframe preview: open / next / close") is fully observed.

**3. [Measured drift] Suite count is 683 (679 pass), not the plan's A2 682 (678 pass)**
- **Found during:** Task 2
- **Issue:** The fix commit `78e33fa` added a regression test after the plan was written.
- **Fix:** None needed: the 2 failures are still exactly the two byte-baseline reds and the 2 skips are unchanged; the extra test passes. Recorded rather than forced.

**4. [Measured drift] index.html is 763,246 B, not the plan's 758,845 B**
- **Found during:** Task 2
- **Issue:** The plan's weight was pre-46-01; 46-01 regenerated the page from the new prose and `78e33fa` changed the viewer script.
- **Fix:** None: weights are evidence, re-measured here.

No deviation touched an artifact.

## Decisions Made

- The 45-row table is generated from disk hashes and `git log 8c66f61..HEAD`, then machine-checked (`%TEMP%\opencode\46-table-check.cjs`: `rows: 45; status counts: {"CHANGED":4,"UNCHANGED":21,"NEW":17,"EXCLUDED":2,"RULE":1}; table OK`), so no hash is hand-transcribed.
- Every CHANGED/NEW attribution names a commit from Phases 40-46 (index.html: hero hunk + `4adf143`..`e7853f9` + `72545de` + `78e33fa`). No commit outside Phases 39-46 appears; no CHANGED/NEW row has an empty log.

## Issues Encountered

- None blocking. The first-attempt row 3 failure is closed by `78e33fa` and re-verified here.

## User Setup Required

None.

## Next Phase Readiness

- 46-03 can run the single record: the table is committed, the tree is frozen (no artifact changed in this plan), `KD_RECORD_BASELINE` is empty and the gates are 0/0, 44/44 with only the two expected reds.

---

## Self-Check

- Created file exists: 46-ATTRIBUTION.md FOUND
- Table checker: PASSED (45 rows, 4/21/17/2/1, hashes match disk, every changed/new row attributed, RETIRE present)
- UAT matrix checker: PASSED (8 rows, all PASS, JS-off row present)

## Self-Check: PASSED
