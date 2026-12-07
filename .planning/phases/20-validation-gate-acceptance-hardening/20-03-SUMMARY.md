---
phase: 20-validation-gate-acceptance-hardening
plan: 03
subsystem: testing
tags: [browser-uat, filmstrip, first-paint, acceptance, playwright, milestone-close]

# Dependency graph
requires:
  - phase: 20-validation-gate-acceptance-hardening
    provides: 20-01 validate gate and 20-02 byte baseline + determinism suite
  - phase: 19-theme-switcher-route-history
    provides: the 10 D-08 UAT rows to re-run against the final artifact
provides:
  - ten-row browser UAT matrix re-observed against the committed final artifact
  - three-theme first-paint filmstrip (imperial_ui, gundam_ui, blueprint_cad_ui) with a no-hash control
  - 21-theme token-strip spot check (147 colour swatches)
  - five-criterion acceptance verdict backed by the gate table
affects: [milestone v1.4 acceptance]

# Actuals (#2632)
actuals:
  tokens: 5200
  tasks: 3
  commits: 1

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Throwaway node:http server on 127.0.0.1:0 under %TEMP%\\opencode for real hash routing"
    - "rAF frame sampler installed via addInitScript: the per-frame record is the filmstrip assertion, the screenshot is corroboration"
    - "Fresh browser context per row (and per theme) so cold-load and JS-off observations are genuinely cold"

key-files:
  created: []
  modified:
    - .gitignore

key-decisions:
  - "Playwright Chromium via the executor's browser tooling; the server is a zero-dependency node:http server rooted at the repo."
  - "The filmstrip samples documentElement data-theme, the --kd-background token and body backgroundColor on every rAF frame; every non-empty token and non-null bg is asserted, not just the first frame."
  - "A no-hash control load records the default theme, proving the sampler can see a difference rather than passing vacuously."
  - "Row 3 measures scrollY across the switch only (focus the select first): focusing the select itself scrolls the bar into view, which is browser behaviour, not a re-render."

patterns-established:
  - "Acceptance is recorded per ROADMAP criterion with an evidence pointer, never asserted."

requirements-completed: [THEME-10]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "Ten-row browser UAT matrix over HTTP, file:// and a JS-disabled context"
    requirement: THEME-10
    verification:
      - kind: automated_ui
        ref: "20-03-SUMMARY.md#browser-uat-matrix rows 1-10 (Playwright Chromium over 127.0.0.1:57472)"
        status: pass
  - id: D2
    description: "First-paint filmstrip for three themes plus a no-hash control (no flash of the wrong theme)"
    requirement: THEME-10
    verification:
      - kind: automated_ui
        ref: "20-03-SUMMARY.md#first-paint-filmstrip (per-frame sampler; 0 violations in 3 themes + control)"
        status: pass
  - id: D3
    description: "Per-theme token-strip spot check (all 21 themes, 7 colour swatches each)"
    requirement: THEME-10
    verification:
      - kind: automated_ui
        ref: "20-03-SUMMARY.md#per-theme-spot-check (21 themes, 147 swatches, 0 mismatches)"
        status: pass
  - id: D4
    description: "Five-criterion acceptance verdict backed by the final gate table"
    requirement: THEME-10
    verification:
      - kind: integration
        ref: "node --test; node scripts/catalog.mjs validate --strict; node scripts/catalog.mjs generate --check"
        status: pass

# Metrics
duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 20 Plan 03: Browser Acceptance Summary

**All ten UAT rows re-observed passing against the final 40,795-byte artifact, the first-paint filmstrip shows every sampled frame already in the target theme for imperial_ui, gundam_ui and blueprint_cad_ui (with a control proving the sampler can see the default), all 21 themes' token swatches follow, and the five ROADMAP criteria are accepted on evidence.**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-08T03:41:00Z (approximate)
- **Completed:** 2026-12-08T03:52:00Z (approximate)
- **Tasks:** 3
- **Files modified:** 1 (`.gitignore`) plus this SUMMARY

## Accomplishments

- Re-ran the full D-08 matrix (rows 1-10) against the committed artifact over a throwaway HTTP server, `file://` and a real JS-disabled context; every row observed and passed, no repair needed.
- Captured the first-paint filmstrip for three representative themes: zero frames painted the wrong theme or the wrong background; screenshots under the gitignored `.planning/ui-reviews/`.
- Ran the optional spot check: 21 themes × 7 colour swatches = 147 comparisons against `themes.json`, zero mismatches.
- Recorded the five-criterion acceptance verdict with a concrete evidence pointer per criterion.

## Task Commits

Each task was committed atomically:

1. **Task 1: The ten-row browser UAT matrix** - evidence in this SUMMARY (docs)
2. **Task 2: First-paint filmstrip, captures gitignored** - `0c0bbb9` (chore: `.gitignore`) plus this SUMMARY
3. **Task 3: Five-criterion acceptance verdict and the final gate table** - this SUMMARY

_Note: tasks 1-3 all record into the same SUMMARY, committed once as the plan metadata commit._

## Files Created/Modified

- `.gitignore` - added `.planning/ui-reviews/` under GSD local state
- `.planning/ui-reviews/filmstrip-{imperial_ui,gundam_ui,blueprint_cad_ui}.png` - gitignored captures
- This SUMMARY - UAT matrix, filmstrip record, spot check, gate table, acceptance verdict

## Server setup

Throwaway server at `%TEMP%\opencode\kd-uat-20\server.mjs` (never committed): `node:http` over the repo root, content-type map, `decodeURIComponent` + `path.normalize` + `path.resolve` with a `startsWith(root)` guard, directory URLs append `index.html`, listens on `127.0.0.1:0` and writes the chosen port. Observed port this run: **57472**. Driver: Playwright Chromium (Windows) through the executor's browser tooling, fresh context per row.

## Browser UAT Matrix

| # | Page / action | Expected | Observed | Result |
|---|---------------|----------|----------|--------|
| 1 | Fresh load `/theme-preview.html#theme/gundam_ui` | key applied pre-paint, select follows, URL unchanged, no history entry | `data-theme=gundam_ui`, select `gundam_ui`, href keeps `#theme/gundam_ui`, `history.length=2` (no extra entry), history log `[]`, listeners `["popstate"]`, 0 page errors | ✓ PASS |
| 2 | Fresh loads of `#theme/NOPE`, `#theme/`, `#theme/gundam_ui/x`, `#theme/GUNDAM_UI` | default theme + option, clean URL via one `replaceState` | All four: `data-theme=imperial_ui`, select `imperial_ui`, href `http://127.0.0.1:57472/theme-preview.html`, exactly one `replaceState({kd:"theme"}, "/theme-preview.html")` with `duringPop:false`, `ok:true` | ✓ PASS |
| 3 | Live switch: sentinel on `#cards .kit-card`, typed `survives-20` in `#kit-text`, scroll to 500, select `metro_ui` | only `data-theme` mutates; sentinel/typed value survive; scrollY unchanged; focus stays; no reload | Mutations exactly `[{attribute:data-theme, imperial_ui→metro_ui, target:HTML}]`; sentinel `alive`; typed `survives-20`; `scrollY 500→500` across the switch (the select was focused first; focusing it scrolls the bar into view, observed separately); `window.__marker=alive` (no reload); `activeElement=theme-select`; hash `#theme/metro_ui` | ✓ PASS |
| 4 | Cold A=`#theme/imperial_ui`, switch B=`gundam_ui`, C=`metro_ui`, Back ×2, Forward ×1 | C→B→A→B, select follows, no extra entries | theme/select walked `imperial_ui → gundam_ui → metro_ui → gundam_ui → imperial_ui → gundam_ui`; `history.length` 4 before and after traversal | ✓ PASS |
| 5 | popstate-only instrumentation over the row-4 traversal | `popstate` once, `hashchange` zero, no writes during traversal | listeners `["popstate"]` only; all writes are 2 `pushState` (both `duringPop:false`) from the switches; `writesDuringPop: []`; popstate fired 3× | ✓ PASS |
| 6 | `file:///C:/Users/C-Fu/Documents/kracked_designs/theme-preview.html`, switch twice | visual applies, select responsive, no uncaught error; record throw vs success | origin `file://`; switch → `gundam_ui` then `metro_ui`, select follows each time; `pushState` **succeeded** twice (`ok:true`, no throw in Chromium); 0 page errors, 0 console errors | ✓ PASS |
| 7 | Real JS-disabled context (`javaScriptEnabled:false`) | default theme, control hidden, noscript note visible, back works | `<html data-theme="imperial_ui">`; `#theme-select` not visible; `.theme-label` not visible; `.theme-control` keeps its `hidden` attribute; `.theme-noscript` visible with exact copy "Theme switching needs JavaScript. The default theme is shown."; bar visible; `.kit-back` navigated to `index.html` | ✓ PASS |
| 8 | 320×800 viewport, then the longest title selected | no page-level horizontal scroll, bar wraps, select inside viewport | `innerWidth=320`, `documentElement.scrollWidth=305` (≤ 320); bar height 90, `flex-wrap: wrap`; select left 16 / right 289. Longest title "Executive Briefing — Sovereign SME Infrastructure Audit": scrollWidth still 305, select right 289 | ✓ PASS |
| 9 | Keyboard Tab to the select in `cyberpunk_light_ui` and `imperial_ui` | 2px `--kd-accent` at 2px offset, `:focus-visible` in both | light: `2px solid rgb(163, 0, 64)` (= `#a30040` accent), offset 2px, `:focus-visible` true; dark: `2px solid rgb(255, 30, 56)` (= `#ff1e38` accent), offset 2px, `:focus-visible` true | ✓ PASS |
| 10 | Computed `color-scheme` on `<html>` and the select in one light and one dark theme; open the select | html matches the theme block; popup/scrollbars follow | light `cyberpunk_light_ui`: html `light`, select `light`; dark `imperial_ui`: html `dark`, select `dark`. The select popup was opened by click and dismissed with Escape; headless Chromium does not render UA popup chrome, so the recorded observation is the used `color-scheme` the UA derives it from | ✓ PASS |

**Rows passed: 10/10.**

### Instrumentation excerpt

```js
// addInitScript, before any page script
window.__hlog = []; window.__listeners = []; window.__inPop = false; window.__pops = 0;
const origAdd = window.addEventListener.bind(window);
origAdd('popstate', () => { window.__pops++; window.__inPop = true; setTimeout(() => { window.__inPop = false; }, 0); });
for (const op of ['pushState', 'replaceState']) {
  const orig = history[op].bind(history);
  history[op] = function (...args) {
    const entry = { op, url: String(args[2] ?? ''), duringPop: !!window.__inPop, ok: true };
    try { return orig(...args); }
    catch (e) { entry.ok = false; entry.error = String(e); throw e; }
    finally { window.__hlog.push(entry); }
  };
}
window.addEventListener = function (type, ...rest) { window.__listeners.push(type); return origAdd(type, ...rest); };
```

## First-Paint Filmstrip

Sampler (addInitScript, fresh context per theme): a `requestAnimationFrame` loop that skips (without pushing) until `document.documentElement` exists, then records for the first 40 frames `{ theme: documentElement[data-theme], token: computed --kd-background, bg: body ? computed body backgroundColor : null, t: performance.now() }`. Cold load `<origin>/theme-preview.html#theme/<key>` with JS enabled; wait for load plus one stable frame. Assertion: **every** frame's theme equals the target, every non-empty token equals that theme's `background` hex and every non-null bg equals its `rgb()` form.

| Theme | Frames | First frame | Distinct themes / tokens / bgs | Violations | Result |
|-------|--------|-------------|-------------------------------|------------|--------|
| `imperial_ui` (default dark) | 12 | `imperial_ui` / `#040507` / `rgb(4, 5, 7)` | 1 / 1 / 1 | 0 | ✓ PASS |
| `gundam_ui` (light, white) | 4 | `gundam_ui` / `#ffffff` / `rgb(255, 255, 255)` | 1 / 1 / 1 | 0 | ✓ PASS |
| `blueprint_cad_ui` (dark, highest measured minimum matrix ratio 5.24) | 5 | `blueprint_cad_ui` / `#070e1c` / `rgb(7, 14, 28)` | 1 / 1 / 1 | 0 | ✓ PASS |
| control: no-hash load | 7 | `imperial_ui` / `#040507` / `rgb(4, 5, 7)` | 1 / 1 / 1 | 0 | ✓ PASS (sampler sees the default, so the theme runs are not vacuous) |

The theme pick is measured, not assumed: minimum MATRIX ratio per dark theme is `blueprint_cad_ui 5.24` > `shoes_ui 5.04` > `telemetry_rack_ui 4.47`. Screenshots saved to `.planning/ui-reviews/filmstrip-{imperial_ui,gundam_ui,blueprint_cad_ui}.png` (ignored by `.gitignore`, not committed).

## Per-Theme Spot Check

Performed (the nice-to-have): with the same server, each of the 21 themes was selected in turn and the seven colour swatches in the Tokens section were compared with that theme's `themes.json` values - **21 themes, 147 swatches, 0 mismatches**.

## Repair Log

None - no UAT row, filmstrip record or spot check failed, so no source repair or regeneration was needed. Row 6's `file://` write succeeded rather than threw (Chromium); recorded as observed, and the page's `safeHistory` guard remains for throwing environments (unit-pinned).

## Final Gate Table (Task 3)

| Gate | Command | Result |
|------|---------|--------|
| Full suite | `node --test` | ✓ 362 tests, 360 pass, 2 skips (host symlink + guarded baseline recorder), 0 fail |
| Strict validation | `node scripts/catalog.mjs validate --strict` | ✓ exit 0 - 0 errors, 0 warnings, `themes 21 checked` |
| Artifact drift | `node scripts/catalog.mjs generate --check` | ✓ exit 0 - 26 artifacts up to date |
| Source JSON frozen | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | ✓ exit 0 - byte-identical |
| No artifact changed | `git diff --name-only -- "*.html" "*.json"` | ✓ empty |

## Acceptance Verdict

| # | ROADMAP success criterion | Status | Evidence |
|---|---------------------------|--------|----------|
| 1 | validate runs the same theme checks with named findings before generate | ✓ MET | `validate --strict` clean with `themes 21 checked`; the THEME-01..04 table in `validate.test.mjs` (9 tests) covers bad token, set mismatch, contrast failure and exemption family with theme/token/pair/ratio in every message; 20-01 |
| 2 | Determinism: consecutive generate byte-identical, CRLF/BOM pinned, shuffled key order identical | ✓ MET | `byte-baseline.test.mjs#determinism: double render, shuffled key order and LF-only output` (all 26 artifacts) + `themes.test.mjs#determinism: LF, CRLF and BOM+CRLF themes.json load and render identically` + the existing CLI double-generate test; 20-02 |
| 3 | Byte regression vs v1.3 with successor pins 26 / 24 | ✓ MET | `fixtures/v13-artifact-baseline.json` - 24 hashes, all matching; `index.html` only the hero hunk (baseline `1c47e3…ed7c` equals the v1.3 git blob); `theme-preview.html` the only new artifact; `byte-baseline.test.mjs#successor pins: 26 artifacts, 24 HTML pages…`; 20-02 |
| 4 | Browser UAT matrix + filmstrip over plain HTTP | ✓ MET | Rows 1-10 above (10/10) and the three filmstrip records + control above (0 violations); captures gitignored |
| 5 | Full suite green with engine/page/router coverage | ✓ MET | 362 tests, 360 pass, 0 fail (2 expected skips); this phase adds 9 validate-gate tests, 5 acceptance tests and the BOM pin on top of the 348 baseline |

**Verdict:** the v1.4 Theme Engine milestone is accepted. The theme checks are now a blocking validate gate with named, measured findings; determinism is pinned for repeat renders, shuffled key order and BOM/CRLF input; a committed SHA-256 baseline proves four phases of theming left all 24 pre-existing artifacts untouched and `index.html` changed by exactly its one hero line; and the browser evidence - ten UAT rows, a three-theme first-paint filmstrip with a non-vacuous control and the 21-theme spot check - shows no flash of the wrong theme, no history pollution, and correct layout, focus and native schemes. The only nice-to-have, the per-theme spot check, was performed anyway.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The first row-3 measurement showed `scrollY 500→140`; isolating it showed `focus()` on the select scrolled the sticky bar into view (61) before the switch. Re-measured with focus first: 500→500 across the switch. Recorded honestly rather than dropped.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- This is the final phase of v1.4: every ROADMAP criterion is met and evidenced. Milestone audit/complete/cleanup is intentionally not run (`--no-transition`); the orchestrator owns that close.
- Captures stay local under `.planning/ui-reviews/`; nothing was pushed.

## Self-Check: PASSED

- Every row has an observed value, not only an expected one
- Row 5 records zero history writes during popstate
- Row 6 records that file:// did not throw and that the visual switch applied
- Row 7 records the JS-off method, the baked default and the visible noscript note
- Row 8 records scrollWidth (305) ≤ innerWidth (320) at 320 px
- Row 9 records the measured outline and offset in both themes
- Row 10 records html and select color-scheme in both themes
- The spot check outcome is recorded (performed, 147/147)

---
*Phase: 20-validation-gate-acceptance-hardening*
*Completed: 2026-12-08*
