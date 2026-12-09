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
