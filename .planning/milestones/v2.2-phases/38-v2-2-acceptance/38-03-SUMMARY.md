---
phase: 38-v2-2-acceptance
plan: 03
subsystem: acceptance-evidence
tags: [browser-uat, console-clean, requirement-traceability, acceptance]
requires:
  - phase: 38-v2-2-acceptance (38-01)
    provides: the pre-record gate snapshot, the 26-row attribution table and the deferred-observations disposition
  - phase: 38-v2-2-acceptance (38-02)
    provides: the single attributed re-record and the post-record gate snapshot
provides:
  - the nine-row D-02 UAT matrix with per-row evidence and console counts
  - the console roll-up
  - the 4/4 requirement traceability table
  - the consolidated acceptance verdict against ROADMAP Phase 38 criteria 1-5
affects: []
tech-stack:
  added: []
  patterns: [plain node:http UAT harness, measured-not-remembered evidence, complete PROXY only for the JS-off row]
key-files:
  created:
    - .planning/phases/38-v2-2-acceptance/38-03-SUMMARY.md
  modified: []
key-decisions:
  - "Rows 1-7 and 9 were run live in Playwright Chromium over the plain node:http harness; row 8 is a complete PROXY because no JS-disabled context is exposed by the MCP session and the served markup is exactly the JS-off DOM"
  - "The 320px portrait inversion is recorded as ACCEPTED per 38-01's disposition (measured 11.04px horizontal < 24.64px vertical), never fixed or failed"
  - "The favicon probe is answered 204 by the scratch harness (precedent Phases 30/34/35), so zero-console-errors stays a real assertion"
requirements-completed: [THEME-13, THEME-16, THEME-17, EFFECT-07]
metrics:
  duration: 20min
  completed: 2026-12-10
---

# Phase 38 Plan 03: v2.2 Acceptance UAT Summary

**Nine-row D-02 browser UAT over a plain node:http server: eight rows PASS with measured values and one complete PROXY (the JS-off row), zero console errors on every cold load, and 4/4 requirement traceability with all five ROADMAP criteria accepted.**

## Performance

- **Duration:** 20 min
- **Started:** 2026-12-09T16:18Z (first harness write)
- **Completed:** 2026-12-10
- **Tasks:** 3
- **Files modified:** 1 (this SUMMARY; the harness and screenshots are scratch/gitignored)

## Harness

- Server: `%TEMP%\opencode\38-uat-server.mjs` - plain `node:http`, serving the repo root on `127.0.0.1:8138`, argv-driven root and port, content types for `.html/.json/.js/.mjs/.css/.md/.svg/.png/.webp/.mp4`, traversal refused with 403, 404 on ENOENT, and **no hash rewriting** (the point of not using the `oc-preview:` shim). It also answers the browser's automatic `/favicon.ico` probe with 204, exactly as the Phase 30/34/35 scratch servers did - a harness artifact, no repo file involved.
- Server check (the plan's Task 1 verify): `PASS server serves 4 pages, 244 component rows`.
- Browser: the runtime exposes the Playwright MCP server; all rows were driven in Playwright Chromium. Console and page-error listeners are attached by the session before every navigation (a deliberate thrown error was observed surfacing as an Error entry, so the collector covers page errors too), and the collector resets on each navigation - which is how each row's console cell is scoped.
- Screenshots: `.planning/ui-reviews/38-v2-2-acceptance/` (gitignored), 13 PNGs: `row1-root-1280.png`, `row2-yumeroom-variants-1280.png`, `row3-components-yumeroom-1280.png`, `row4-imperial-1280.png`, `row4-cyberpunk-1280.png`, `row4-yumeroom-1280.png`, `row5-320-cyberpunk.png`, `row5-320-yumeroom.png`, `row6-1280-cyberpunk.png`, `row6-1280-yumeroom.png`, `row7-reduce-before.png`, `row7-reduce-on.png`, `row7-reduce-off.png`.
- Teardown: the background server (PID 43952) was stopped after the UAT; `Get-Process -Id 43952` confirmed it gone.

## UAT Matrix

| # | Surface | URL | Viewport | Action | Observed value | Console | Verdict |
|---|---------|-----|----------|--------|----------------|---------|---------|
| 1 | Root, default theme | `/index.html` | 1280x800 | Load; assert default theme and background; click the first `a.card-main`; read viewer state; press Escape | `html` has no `data-theme` (null); computed `--kd-background` = `#040507` (body `rgb(4, 5, 7)`); 21 `article.card` and 21 `a.card-main` in `#grid`; click -> `#viewer[open]`, `#frame` src `cyberpunk_ui/index.html`, `location.hash` = `#/cyberpunk_ui` (matches `^#/`); Escape -> viewer closed, hash cleared | errors=0 warnings=1 (ENV: Tailwind Play CDN warning inside the opened mockup iframe - see Console Roll-Up) | PASS |
| 2 | Light theme variants page (drawer, sticky bar, viewer) | `/yumeroom_ui/variants.html` | 1280x800 | Load; assert theme; open the first `a[data-readme]`; read drawer; close; count sticky elements; click Preview; Back | `data-theme` = `yumeroom_ui`; `--kd-background` = `#f6f2ec`; first readme -> `dialog#reader[open]`, `#reader-title` = "YumeRoom 2000 - Sleep Tracker Isolated UI Components" (52 chars), `#reader-body` 10516 chars; `#reader-close` -> closed; sticky: N/A (0 position:sticky elements measured on variants pages; the sticky surfaces are covered by rows 3-4); Preview -> `/index.html#/yumeroom_ui/index.html`, viewer open, `#frame` src `yumeroom_ui/index.html`; `history.back()` -> `/yumeroom_ui/variants.html` | errors=0 warnings=0 | PASS |
| 3 | Components under a light theme (filter + drawer) | `/components.html` | 1280x800 | Load; assert filter bar; select theme; search terms; clear; open a yumeroom readme; close | `#filter-bar` not hidden, computed position `sticky`; initial `#filter-count` "244 of 244 components shown"; theme `yumeroom_ui` -> "15 of 244 components shown", 15 visible `li.row`, all `data-folder="yumeroom_ui"`; search `sleep` -> still 15 (every yumeroom row's `data-search` contains the theme title "YumeRoom 2000 — Isolated UI Components Sleep Tracker", so it cannot narrow under the theme filter); `holo` -> "2 of 244 components shown" (Holo Flip Phone, sleep-score-hologram); `zzz` -> "0 of 244 components shown"; cleared -> 15; yumeroom readme -> `dialog#reader[open]`, title "YumeRoom 2000 - Sleep Tracker Isolated UI Components", body 10516 chars mentioning YumeRoom; close -> closed | errors=0 warnings=0 | PASS |
| 4 | Theme preview, curvature low/high live | `/theme-preview.html` | 1280x800 | Select `#theme-select` imperial_ui, then cyberpunk_ui, then yumeroom_ui; per theme read the caption, `html::after` computed style and the strip value | imperial: caption "Curvature: 0.05 (radius 1.6px, shade 0.01, highlight 0)", `::after` gradient `radial-gradient(rgba(0,0,0,0) calc(100% - 1.6px), rgba(2,3,4,0.01) 100%)`, box-shadow `rgba(255,255,255,0) 2px 2px 1.6px 0px inset`, strip `0.05`; cyberpunk: caption "Curvature: 0.5 (radius 16px, shade 0.05, highlight 0.02)", gradient `... 16px, rgba(5,5,8,0.05) 100%`, shadow `rgba(255,255,255,0.02) 2px 2px 16px 0px inset`, strip `0.5`; yumeroom (light): caption "Curvature: 0.4 (radius 12.8px, shade 0.04, highlight 0.02)", gradient `... 12.8px, rgba(123,121,118,0.04) 100%`, shadow `rgba(255,255,255,0.02) 2px 2px 12.8px 0px inset`, strip `0.4`; `.theme-bar` computed position `sticky` at every step. Screenshots row4-imperial/cyberpunk/yumeroom-1280.png | errors=0 warnings=0 | PASS |
| 5 | 320px curvature high (dark + light) | `/theme-preview.html` | 320x568 | Resize; theme cyberpunk_ui then yumeroom_ui; read `::after` radius, caption, overflow | Declared `border-radius: 3% / 4%` over the measured `inset: -24px` box (368x616) resolves to **11.04px horizontal < 24.64px vertical** - the portrait inversion, recorded as **ACCEPTED per 38-01 disposition row 1** (not fixed, not failed); captions "Curvature: 0.5 (...)" and "Curvature: 0.4 (...)" as row 4; `document.scrollingElement.scrollWidth` 305 <= 320 (no horizontal overflow). Screenshots row5-320-cyberpunk/yumeroom.png | errors=0 warnings=0 | PASS |
| 6 | 1280px curvature high (dark + light) | `/theme-preview.html` | 1280x800 | Resize; theme cyberpunk_ui then yumeroom_ui; read `::after` radius, caption, overflow | Same declared `3% / 4%` over the measured -24px box (1328x848) resolves to **39.84px horizontal > 33.92px vertical** - landscape intent holds; captions as row 4; `scrollWidth` 1265 <= 1280 (no horizontal overflow). Screenshots row6-1280-cyberpunk/yumeroom.png | errors=0 warnings=0 | PASS |
| 7 | Reduce effects dims curvature | `/theme-preview.html` | 1280x800 | Theme cyberpunk_ui; read state; click `#reduce-effects`; read; click again; read | Before: unchecked, no `data-reduce-effects`, `html::after` opacity `1`, `.kit-fx-motion-band` animation-play-state `running`; checked: `html[data-reduce-effects]` present, `::after` opacity **`0.35`**, motion band **`paused`**; unchecked: attribute removed, opacity `1`, running. Control visible (label not hidden). Screenshots row7-reduce-before/on/off.png | errors=0 warnings=0 | PASS |
| 8 | JS-off full list | `/index.html` and `/components.html` | n/a (served HTML) | Assert the served markup (exactly what a JS-off browser renders) | **PROXY (complete):** no JS-disabled context is exposed by this MCP session, and with no script the served response *is* the rendered DOM (state the reason, never a silent pass). Measured from the HTTP responses: `/index.html` - `ul.ns-list` has **21 direct children**, **46 `li` total** (21 top-level + 25 nested page links), `#grid` **21 `article.card`** with **21 `a.card-main`**; `/components.html` - `#filter-bar` **keeps `hidden`** in source, **22 `section.theme`** (21 live themes + the `abstract_brutalist_ui` seed reference section), **244 `li.row`**, **15 yumeroom_** rows. Script `%TEMP%\opencode\38-row8-proxy.cjs`: all assertions pass | n/a (no script runs) | PROXY |
| 9 | Console-clean roll-up | all four URLs | 1280x800 | One cold load per URL with the session's console/page-error collector attached before navigation; wait 800 ms; read | `/index.html` 0 errors 0 warnings; `/yumeroom_ui/variants.html` 0/0; `/components.html` 0/0; `/theme-preview.html` 0/0 - zero error-level messages and zero page errors in the top document and same-origin pages. The only third-party CDN message seen during the whole UAT is the Tailwind Play CDN warning inside an opened mockup iframe (row 1) - an ENV note, not a row failure, because the mockup HTML is frozen | errors=0 warnings=0 per URL | PASS |

## Console Roll-Up

Per cold load (row 9), level `info` (so warnings would be listed): every URL returned **Total messages: 0 (Errors: 0, Warnings: 0)**. Page errors are collected by the same channel - verified by throwing a deliberate error, which surfaced as an Error entry.

The single warning observed anywhere in the UAT was inside the mockup iframe when row 1 opened the viewer, quoted verbatim:

```
[WARNING] cdn.tailwindcss.com should not be used in production. To use Tailwind CSS in production, install it as a PostCSS plugin or use the Tailwind CLI: https://tailwindcss.com/docs/installation @ https://cdn.tailwindcss.com/:63
```

It is third-party CDN noise inside the frozen mockup document (the catalogue never loads Tailwind itself), classified ENV, not a failure. An info-level message was also noted on the preview leg of row 2: "Autofocus processing was blocked because a document already has a focused element." - informational only, listed for completeness.

## Requirement Traceability

| Requirement | Source (REQUIREMENTS.md line) | Delivered in | Recorded evidence (phase artifact pointer) | Acceptance evidence (gate snapshot or UAT row) | Verdict |
|-------------|------------------------------|--------------|--------------------------------------------|-----------------------------------------------|---------|
| THEME-13 | REQUIREMENTS.md:12 | 36-01, 36-02, 36-03 | `.planning/phases/36-unified-vocabulary-migration/36-VERIFICATION.md` truth 5 (attribution ledger, JSONs byte-identical) and truth 1 (0 legacy names; per-module pins in variants/components/reader/themes tests) | 38-02 post-record gate: validate --strict 0/0, generate --check 26/26; UAT rows 1-3 over the plain-HTTP surfaces | PASS |
| THEME-16 | REQUIREMENTS.md:13 | 36-03 | 36-VERIFICATION truth 3 (accent role ledger pinned: accent = links/selection, accent-alt = focus; neutral badges) and truth 4 (7 light themes, 56/56 contrast pairs pass; literal allowlist) | UAT rows 2-3: light theme (`yumeroom_ui`) drawer, sticky filter bar and viewer legible and functional | PASS |
| THEME-17 | REQUIREMENTS.md:14 | 36-01, 36-02, 36-03 plus 38-01, 38-02, 38-03 | `38-01-SUMMARY.md` (26-row attribution table, disposition) and `38-02-SUMMARY.md` (the single `KD_RECORD_BASELINE=1` run at `8c66f61`, reviewed fixture diff 24/24 lines, post-record gate) | 38-02 post-record gate snapshot; this SUMMARY's Acceptance criterion 2 row | PASS |
| EFFECT-07 | REQUIREMENTS.md:18 | 37-01, 37-02, 37-03 | `.planning/phases/37-crt-curvature/37-VERIFICATION.md` truths 1-5 (closed-set parameter, `html::after`-only paint, overlay sources/composited proof, preview row + Reduce effects, cap recorded) | UAT rows 4-7 (live captions and paint, 320/1280px measured radii, reduce dim) plus the full effect suites in the 38-02 post-record run (610 tests: 608 pass, 0 fail) | PASS |

Orphan check (`%TEMP%\opencode\38-orphan-check.cjs`): extracts the ids from the checked list before `## v2 Requirements` in REQUIREMENTS.md and asserts set equality with the four v2.2 ids and exactly one row per id in the table above - result below.

## Acceptance

D-03 snapshots consolidated: **pre-record** (38-01, at `b6ceb17`): validate 0/0, generate --check 26/26, suite 610 = 606 pass + 2 expected byte-baseline failures + 2 host skips, determinism 1 pass, JSONs at fixture bytes. **Post-record** (38-02, at `b471d86`): validate 0/0, generate --check 26/26, suite 610 = 608 pass + 0 fail + 2 host skips, determinism 1 pass, JSONs byte-identical (`bb7b5925...` / `41369166...`). Re-confirmed at this acceptance head: validate --strict 0 errors 0 warnings, generate --check 26 artifacts up to date, `git status --porcelain -- "*.html" "*.json" scripts` empty.

| ROADMAP Phase 38 criterion | Verdict | Evidence pointer |
|----------------------------|---------|------------------|
| 1. Full gate green: validate --strict 0/0, generate --check 26/26, suite passes (only expected host skips), both JSONs byte-identical to pre-milestone | PASS | 38-02 post-record snapshot (`== ALL PASS ==`); re-confirmed at this head |
| 2. Exactly one `KD_RECORD_BASELINE=1` re-record under the attribution rule: every changed hash attributable, both JSON entries unchanged, index exception updated, nothing unexplained | PASS | 38-02: one run at `8c66f61`, exit 0, 5/5 tests; 24 changed fixture lines = 22 artifact hashes + index baseline + sourceCommit, all matching 38-01's pre-written table (8/8 invariants); JSONs unchanged |
| 3. Determinism at the acceptance head: 26 artifacts identical twice and under reversed key order, LF only | PASS | 38-02 post-record gate: determinism pattern 1 pass, 0 fail |
| 4. Browser UAT over plain HTTP on the real surfaces: light-theme drawer/sticky filter/viewer, curvature high/low at 320px and 1280px on dark and light themes, Reduce effects, clean console | PASS | This SUMMARY's UAT Matrix: rows 1-7 and 9 PASS; row 8 is a complete PROXY, which the acceptance rule allows for row 8 only. No HUMAN_NEEDED row, so no user sign-off is outstanding |
| 5. All four v2.2 requirements traced to recorded evidence, coverage complete (4/4, no orphans) | PASS | This SUMMARY's Requirement Traceability table: exactly four ids, each once, with source line and evidence pointers; orphan check 4 total / 0 unmapped |

**Overall verdict: ACCEPTED** - all five criteria PASS and the trace is 4/4. No open rows.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Harness artifact] favicon 404 in the first console sweep**
- **Found during:** Task 1, first navigation
- **Issue:** the browser's automatic `/favicon.ico` probe logged an error-level 404 (the repo ships no favicon)
- **Fix:** the scratch harness answers the probe with 204 (same as the Phase 30/34/35 scratch servers), so "zero console errors" stays a real assertion; no repo file touched
- **Files modified:** `%TEMP%\opencode\38-uat-server.mjs` (scratch)
- **Commit:** none (scratch)

**2. [Measurement method] `border-radius` percentages are not resolved by `getComputedStyle`**
- **Found during:** row 4
- **Issue:** Chromium returns the declared `3% / 4%` rather than used px, so the radii cannot be read directly
- **Fix:** the px radii are derived from the measured box - the computed percentage pair times the measured `inset: -24px` box (viewport + 48) - and recorded with both inputs shown (rows 5-6)
- **Files modified:** none

## Issues Encountered

- `browser_click` strict-mode rejected `a[data-readme]` (3 matches); re-pinned with Playwright's `>> nth=0`, no behavioural difference.
- The first row-3 search read raced the filter's 250 ms URL-sync; re-measured after a settle wait. The re-measure showed `sleep` legitimately keeps all 15 yumeroom rows (the theme title is in every row's search haystack); `holo` (2) and `zzz` (0) demonstrate the narrowing.

## Self-Check: PASSED

- `38-03-SUMMARY.md` exists and contains `## UAT Matrix`, `## Requirement Traceability` and `## Acceptance`
- Nine UAT rows present, each with URL, viewport, action, observed value and console count; every PASS has a measured value
- Each v2.2 requirement id appears exactly once in the trace table; orphan check 4 total / 0 unmapped
- The background server (PID 43952) is stopped; `git status --porcelain -- "*.html" "*.json" scripts` empty
- 13 screenshots exist under `.planning/ui-reviews/38-v2-2-acceptance/` (gitignored)
