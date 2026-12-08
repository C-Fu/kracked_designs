---
phase: 29-shared-back-link-tap-target-polish
plan: 02
subsystem: ui
tags: [measurement, chromium, wcag-2.2, tap-target, byte-baseline, d-04]

# Dependency graph
requires:
  - phase: 29-shared-back-link-tap-target-polish
    provides: SHARED_LINK_CSS in reader.mjs, 24 regenerated artifacts, six contract pins (plan 01)
provides:
  - the filled D-04 carried-advisory closure table with measured values
  - the 320x720 Chromium measurement record over all 24 pages (minima, never medians)
  - the reviewed Phase 29 byte-baseline re-pin and the full green gate
affects: [30-v2-0-acceptance]

# Actuals
actuals:
  tokens: 900
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "Browser geometry evidence recorded as minima per selector across pages, with the exact expression and viewport"

key-files:
  created:
    - .planning/phases/29-shared-back-link-tap-target-polish/29-02-SUMMARY.md
  modified:
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json

key-decisions:
  - "The .ref-clip Rule C row is recorded as not rendered in the corpus (only image .ref-open links exist); its CSS stays min-height:48px unchanged"
  - "Re-opened rows keep their measured numbers as remaining debt instead of being silently dropped"

patterns-established:
  - "Measurement minima are recorded per page family and across the 21 variants pages; a threshold failure returns to the owning rule source"

requirements-completed: []

coverage:
  - id: D1
    description: "D-04 closure record: every carried UI-review advisory resolved or re-opened with a measured value"
    verification:
      - kind: automated_ui
        ref: "Chromium 320x720 over http://127.0.0.1:8123 on 24 pages: .back 129.83x44 top 16 margins 0; .kit-back 273x44; .variants 36.27x24; Rule B >= 24 tall; #theme-select 48"
        status: pass
    human_judgment: false
  - id: D2
    description: "No horizontal overflow: documentElement.scrollWidth <= 320 and no chrome link past the right edge on all 24 pages"
    verification:
      - kind: automated_ui
        ref: "Per-page measurement: max scrollWidth 305; max chrome link right edge 289"
        status: pass
    human_judgment: false
  - id: D3
    description: "Byte baseline re-pinned through the documented recorder with a reviewed diff, then the full gate"
    verification:
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs (KD_RECORD_BASELINE=1 recorder, then the passing pins)"
        status: pass
      - kind: other
        ref: "fixture diff: 22 artifact hashes + sourceCommit + indexHtml.baselineSha256; catalogue.json/components.json unchanged"
        status: pass
      - kind: other
        ref: "node --test scripts/lib/ = 515 tests, 513 pass, 2 skipped, 0 fail"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs validate --strict = 0 errors, 0 warnings"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs generate --check = 26 artifacts up to date"
        status: pass
    human_judgment: false

duration: 25min
completed: 2026-12-08
status: complete
---

# Phase 29 Plan 02: Measurement, D-04 Closure & Baseline Re-Pin Summary

**Chromium at 320x720 over HTTP on all 24 pages proves the 44px back links (zero wrapper margin, top 16), 24px chrome links and 36x18-fixed variants anchor with no overflow, closes the carried advisories, and re-pins the byte baseline on a full green gate.**

## Performance

- **Duration:** ~25 min
- **Tasks:** 2
- **Files modified:** 3 (this SUMMARY, the baseline test header, the fixture)

## Measurement setup (reproducible)

- **Server:** stock `node:http` on `127.0.0.1:8123` serving the repo root with `Cache-Control: no-store` (`node C:\Users\C-Fu\AppData\Local\Temp\opencode\p29-server.cjs C:\Users\C-Fu\Documents\kracked_designs`; never committed)
- **Browser:** Playwright Chromium, `Chrome/158.0.0.0` on Windows, viewport **320x720**, plain HTTP (never `file://`), cache disabled
- **Expression:** the 29-RESEARCH.md measurement function - `getBoundingClientRect()` width/height/top/right plus computed `min-height`/`display` for every listed selector, parent computed margins for the back links
- **Aggregation:** the **minimum** across elements and across the 21 variants pages (never a median)
- **Record:** one compact JSON result per page was kept in `%TEMP%\opencode\p29-measure.txt` (never committed)

## D-04 Carried Advisory Closure

| Source | Carried advisory | Disposition | Measured |
|--------|------------------|-------------|----------|
| `06-UI-REVIEW.md` | Back-link paragraph UA margin 16px -> top inset 40/32 instead of 24/16 | **Resolved** | `.back` parent margin `0px 0px 0px 0px` on components + all 21 variants; rect top = **16px** at 320 |
| `06-UI-REVIEW.md` | Row action links ~19-21px tall | **Resolved** | `.actions a` min height **24px** (variants) |
| `07-UI-REVIEW.md` | Back-link UA margin (same defect) | **Resolved** | same shared rule: margins 0, top 16 |
| `07-UI-REVIEW.md` | Text-height links 19-21px (back, sources) | **Resolved** | `.back` **129.83x44** min; `.sources a` min height **24px** |
| `10-UI-REVIEW.md` | Card variants anchor 36x18 | **Resolved** | `.variants` min **36.27 x 24** (height fixed, width kept >= 36) |
| `11-UI-REVIEW.md` | No margin/tap-target advisory (toolbar wrap is an observation) | **Re-checked** | No target/margin advisory carried; the toolbar wrap observation is out of scope and its CSS is unchanged |
| `18-UI-REVIEW.md` | Theme select 36px tall at 360px | **Resolved-by-19, re-measured** | `#theme-select` **273x48** at 320 (height 48) |
| `18-UI-REVIEW.md` | `h3` line-height and accent overuse | **Re-opened (debt)** | `.kit-card h3` 14px/600 line-height **18.2px**; **44** accent-coloured elements on theme-preview - not a margin/target advisory, out of this phase's contract |
| `19-UI-REVIEW.md` | `scroll-padding-top:64px` undershoots the 91px wrapped bar | **Re-opened with measurement (debt)** | Theme bar **91px** tall at 320 vs `scroll-padding-top` **64px** = **27px undershoot**; spacing, not a link margin/target |

## Page-level results (all 24 pages measured)

| Family | Pages | scrollWidth | Max chrome-link right edge |
|--------|-------|-------------|---------------------------|
| `index.html` | 1 | 305 | 246.02 |
| `components.html` | 1 | 305 | 239.69 |
| `theme-preview.html` | 1 | 305 | 289.00 |
| `<theme>/variants.html` | 21 | 305 (each) | 199.58 (each) |

Every page: `documentElement.scrollWidth = 305 <= 320`; no chrome link extends past 320. The longest source filename (components) and the longest manifest titles (root cards) are in these measured pages with no overflow (long-text backstop confirmed).

## Selector minima (across all pages where present)

| Selector | Min width | Min height | Note |
|----------|-----------|------------|------|
| `.back` (components + 21 variants) | 129.83 | **44** | top 16, parent margins 0 on all 22 pages |
| `.kit-back` | 273 | **44** | theme-preview |
| `.variants` (21 on root) | 36.27 | **24** | was 36x18 |
| `.meta a` / `.sources a` / `.theme-readme a` | 55.05 / 64.23 / 64.23 | **24** | components + variants |
| `.actions a` | 34.03 | **24** | variants |
| `.hero nav a` / `.card-actions a` | 96.30 / 44 | **24** | root |
| `.ns-list a` | 55.75 | **24** | measured with JavaScript disabled (67 links, noscript path) |
| `.kit-appbar nav a` | 21.70 ("Grid") | **24** | height meets AA; width passes via the 16px-gap spacing exception |
| `.kit-breadcrumb a` / `.kit-card footer a` / `.kit-alert a` / `.kit-empty a` | 52.34 / 82.36 / 110.42 / 171.89 | **24** (39 for empty) | theme-preview |
| `#theme-select` | 273 | **48** | resolve-by-19 row re-measured |

**Rule C re-check:** `.reader-close` **48x48** (dialog opened via `showModal()` on components), `.reader-search-step` **32x32**, `.kit-btn` min **42.61x39**, `#theme-select` **48** tall. `.ref-clip` is **not rendered anywhere in the corpus** (variants pages only carry image `.ref-open` links); the class ships unchanged in `REFS_CSS` with `min-height:48px`.

## ROADMAP success criteria verdict

1. **One margin spec, no UA drift** - PASS: `.back` parent margins 0 and top 16 on components + 21 variants; `.kit-back` 273x44 on theme-preview.
2. **AA at 320px: 24x24 chrome, 44x44 back links, 36x18 fixed** - PASS: minima above; `.variants` 36.27x24; every Rule B selector >= 24 tall; `#theme-select` 48.
3. **No layout shift/overflow/content change; generate --check green; only deliberate artifacts differ** - PASS: style-stripped bytes identical for the 24 artifacts (plan 01), scrollWidth 305 on all 24 pages, `generate --check` exit 0.
4. **UI-review checklist re-run; carry-overs resolved with measurements** - PASS: the closure table above (7 resolved/re-checked rows with measurements, 2 re-opened as measured debt).

## Byte-baseline re-pin (reviewed diff)

Recorded only through `KD_RECORD_BASELINE=1`; the fixture diff is exactly:

- **22** `artifacts.*` hashes changed deliberately: `components.html` + the 21 `variants.html`
- `sourceCommit` `fb88f53` -> `2bb28d5`; `indexHtml.baselineSha256` refreshed
- `catalogue.json` and `components.json` hashes **unchanged** (byte-identity regression proof intact)
- `INDEX_HUNK` exception mechanism and `newArtifacts: ["theme-preview.html"]` intact

## Task Commits

1. **Task 1: measurement + D-04 closure record** - recorded in this SUMMARY (committed with the plan metadata)
2. **Task 2: baseline re-pin + full gate** - `2979898` (test)

## Deviations from Plan
None - plan executed exactly as written. (`.ref-clip` is recorded as not rendered, not as a failure.)

## Issues Encountered
- `.ns-list a` only exists with JavaScript disabled; measured in a JS-disabled Chromium context (67 links, all 24px tall) rather than skipped.
- `.kit-appbar nav a` "Grid" is 21.7px wide but 24px tall; the width criterion is satisfied by the spacing exception (16px gaps), not by the frozen Rule B (height-only).

## Full gate

- `node --test scripts/lib/`: **515 tests, 513 pass, 2 skipped, 0 fail** (509 baseline + 6 new pins)
- `node scripts/catalog.mjs validate --strict`: **0 errors, 0 warnings** (22 entries, 25 pages, 22 folders)
- `node scripts/catalog.mjs generate --check`: **26 artifacts up to date**
- `git status --porcelain`: only this plan's files (plus another session's untracked `.playwright-mcp/`)

## Next Phase Readiness
- Phase 29 is ready for verification; Phase 30 (v2.0 acceptance) can build on the green gate and the measured tap targets.

---
*Phase: 29-shared-back-link-tap-target-polish*
*Completed: 2026-12-08*
