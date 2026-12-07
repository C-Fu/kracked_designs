---
phase: 19-theme-switcher-route-history
plan: 02
subsystem: ui
tags: [theme-switcher, browser-uat, history-api, artifact-gate]

# Dependency graph
requires:
  - phase: 19-theme-switcher-route-history
    provides: 19-01 sticky bar, pre-paint head script and THEME_ROUTE_JS
provides:
  - theme-preview.html regenerated with the live switcher
  - 10-row browser UAT matrix over HTTP, file:// and JS-off with observed evidence
affects: [20 validation gate & acceptance hardening]

# Actuals (#2632)
actuals:
  tokens: 6400
  tasks: 2
  commits: 2

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Throwaway node:http static server on 127.0.0.1:0 under %TEMP% for real hash routing
    - History instrumentation via Playwright addInitScript (wrapped pushState/replaceState, duringPop flag, listener log)
    - Agent-performed UAT rows recorded as page/action/expected/observed/pass in this SUMMARY

key-files:
  created: []
  modified:
    - theme-preview.html

key-decisions:
  - "UAT ran in the executor's Playwright Chromium 158 (Windows) against a plain node:http server on 127.0.0.1:58589 - never the oc-preview shim, which strips the hash."
  - "JS-off row used a real JS-disabled browser context (newContext({javaScriptEnabled:false})), not the sandboxed-iframe fallback."
  - "file:// pushState did not throw in Chromium 158; the observation is recorded as-is and the safeHistory guard remains for throwing environments."

patterns-established:
  - "Each UAT row resets to a fresh document (or a fresh page for instrumented runs) so cold-load behaviour is genuinely cold."

requirements-completed: [THEME-12]

# Coverage metadata (#1602)
coverage:
  - id: D1
    description: "theme-preview.html regenerated from the composer and covered by the byte gate"
    requirement: THEME-12
    verification:
      - kind: integration
        ref: "node scripts/catalog.mjs generate --check"
        status: pass
  - id: D2
    description: "10-row browser UAT matrix: cold valid/invalid, live switch, Back/Forward, popstate-only, file://, JS-off, 320px, focus ring, color-scheme"
    requirement: THEME-12
    verification:
      - kind: automated_ui
        ref: "19-02-SUMMARY.md#browser-uat-matrix rows 1-10 (Chromium 158 over 127.0.0.1:58589, file:// and a JS-disabled context)"
        status: pass
  - id: D3
    description: "First-paint filmstrip (no flash of the wrong theme)"
    requirement: THEME-12
    verification: []
    human_judgment: true
    rationale: "Explicitly deferred to Phase 20 acceptance by D-08; Phase 19 records the head-script applied value and its position before the stylesheet instead."

# Metrics
duration: 35min
completed: 2026-12-08
status: complete
---

# Phase 19 Plan 02: Regenerate, Full Gate and 10-Row Browser UAT Summary

**theme-preview.html regenerated with the live switcher, the full phase gate green (26 artifacts, strict validation, only theme-preview.html changed), and all 10 D-08 UAT rows observed passing in Chromium 158 over HTTP, file:// and a JS-disabled context.**

## Performance

- **Duration:** ~35 min
- **Completed:** 2026-12-08
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments
- Regenerated the committed artifact from the composer (`theme-preview.html`, 40,795 bytes) and re-proved the whole phase gate.
- Executed every D-08 browser row with recorded observations; no row failed, so the repair log is empty.
- Instrumented history and listener registration via init script: one `popstate` registration, two `pushState` writes (both `duringPop:false`), zero writes during traversal.

## Task Commits

1. **Task 1: Regenerate theme-preview.html and run the full phase gate** - `8a82b25` (feat)
2. **Task 2: Browser UAT matrix** - this SUMMARY (docs)

## Files Created/Modified
- `theme-preview.html` - regenerated; only artifact changed in the phase.

## Gate Table (Task 1)

| Gate | Command | Result |
|------|---------|--------|
| Artifact drift | `node scripts/catalog.mjs generate --check` | ✓ 26 artifacts up to date |
| Strict validation | `node scripts/catalog.mjs validate --strict` | ✓ 0 errors, 0 warnings (22 entries, 25 pages, 22 folders) |
| Source JSON frozen | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | ✓ exit 0 - byte-identical |
| Byte identity of artifacts | `git diff --name-only -- "*.html" "*.json"` | ✓ exactly one line: `theme-preview.html` |
| Artifact size | `(Get-Item theme-preview.html).Length` | 40,795 bytes |
| GENERATED_MARK position | measured | byte 316 (< 2048) |
| Structure order | measured | bar 22,580 between `</header>` 22,570 and `<main` 24,648; head script 432 < `<style>` 1,247; route script 40,479 < `</body>` 40,757 |
| Script census | measured | 2 classic inline scripts; `popstate` 1; `hashchange` 0; selected options 1 |

## Browser UAT Matrix (Task 2)

Driver: Playwright Chromium 158 (Windows), served by a throwaway `node:http` server rooted at the repo on `127.0.0.1:58589` (under `%TEMP%\opencode\kd-uat-19\`, never committed). "Fresh" means a new document (`about:blank` in between) so cold-load paths are cold.

| # | Scenario | Page / action | Expected | Observed | Result |
|---|----------|---------------|----------|----------|--------|
| 1 | Cold valid key | fresh load `/theme-preview.html#theme/gundam_ui` | key applied pre-paint, select follows, URL unchanged, no history entry | `data-theme=gundam_ui`, select `gundam_ui`, href keeps `#theme/gundam_ui`, history log `[]`, listeners `["popstate"]`, no page error. Head script sits before `<style>` (byte 432 < 1,247); the first-paint filmstrip is Phase 20 per D-08 | ✓ PASS |
| 2 | Cold invalid key | fresh loads of `#theme/NOPE`, `#theme/`, `#theme/gundam_ui/x`, `#theme/GUNDAM_UI` | default theme + option, clean URL via `replaceState` | All four: `data-theme=imperial_ui`, select `imperial_ui`, href `http://127.0.0.1:58589/theme-preview.html`, exactly one `replaceState({kd:"theme"}, "/theme-preview.html")` with `duringPop:false` | ✓ PASS |
| 3 | Live switch, no re-render | HTTP page; sentinel on `#cards .kit-card`, typed `survives-19` in `#kit-text`, scrolled to 500, selected `metro_ui` | only `data-theme` mutates; sentinel/typed value survive; scrollY unchanged; focus stays; no reload | Mutations `[{attribute:data-theme, imperial_ui→metro_ui}]` only; sentinel `alive`; typed `survives-19`; scrollY 500→500; window marker survived (no reload); URL `#theme/metro_ui`; after clicking the select and choosing `wipeout_ui`, `activeElement` = `theme-select` (SELECT) | ✓ PASS |
| 4 | Back/Forward | cold A=`#theme/imperial_ui`, switch B=`gundam_ui`, C=`metro_ui`, Back ×2, Forward ×1 | C→B→A→B, select follows, no extra entries | theme/select walked `imperial_ui → gundam_ui → metro_ui → gundam_ui → imperial_ui → gundam_ui`; `history.length` 4 before and after traversal | ✓ PASS |
| 5 | popstate-only instrumentation | init script wraps `addEventListener` + history, drives the row-4 traversal | `popstate` once, `hashchange` zero, no writes during traversal | listeners `["popstate"]` only; writes: 2 `pushState` (both `duringPop:false`) from the switches; `writesDuringPop: []`; popstate fired 3× during traversal | ✓ PASS |
| 6 | `file://` history throw | open `file:///C:/Users/C-Fu/Documents/kracked_designs/theme-preview.html`, switch twice | visual applies, select responsive, no uncaught error; record throw vs success | origin `file://`; switch → `data-theme=gundam_ui`, select follows, href `#theme/gundam_ui`; `pushState` **succeeded** (no throw in Chromium 158, logged `ok:true`); second switch applied; 0 page errors, 0 console errors | ✓ PASS |
| 7 | JS off | real JS-disabled context (`javaScriptEnabled:false`) | default theme, select/label absent, noscript note visible, back works | `<html data-theme="imperial_ui">`; select not visible; label not visible; `.theme-control` still `hidden`; note visible with exact copy "Theme switching needs JavaScript. The default theme is shown."; bar visible; back link navigated to `index.html` | ✓ PASS |
| 8 | 320px layout | viewport 320×800, then the longest title selected | no page-level horizontal scroll, bar wraps, select inside viewport | innerWidth 320, `documentElement.scrollWidth` 305 (≤ 320); bar height 91 (wrapped, `flex-wrap:wrap`); select left 16 / right 289; longest title "Executive Briefing — Sovereign SME Infrastructure Audit": scrollWidth still 305, select right 289 | ✓ PASS |
| 9 | Focus ring | keyboard Tab to the select in `cyberpunk_light_ui` and `imperial_ui` | 2px `--kd-accent` at 2px offset, visible in both | light: `rgb(163, 0, 64) solid 2px` (= `#a30040` accent), offset 2px, `:focus-visible` true; dark: `rgb(255, 30, 56) solid 2px` (= `#ff1e38` accent), offset 2px, `:focus-visible` true | ✓ PASS |
| 10 | Native color-scheme | read computed `color-scheme` in a light and a dark theme, open the select | html matches the theme block; popup/scrollbars follow | light `cyberpunk_light_ui`: html `light`, select `light`; dark `imperial_ui`: html `dark`, select `dark`. The popup is UA chrome: it was opened by click and dismissed with Escape, but headless Chromium does not render it into a screenshot - the recorded observation is the used `color-scheme` the UA derives popup and scrollbar rendering from | ✓ PASS |

**Rows passed: 10/10.**

### Instrumentation excerpt

```js
// addInitScript, before any page script
const origAdd = window.addEventListener.bind(window);
origAdd('popstate', () => { window.__inPop = true; setTimeout(() => { window.__inPop = false; }, 0); });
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

### Repair log

None - no UAT row failed, so no source repair or regeneration was needed. Row 6's `file://` write succeeded rather than threw; recorded as observed (the guard stays for throwing environments, unit-pinned).

### Supplement (edge evidence)

- **Cold no-hash load** (instrumented, fresh document): `data-theme=imperial_ui`, select `imperial_ui`, URL clean, history log `[]` - no history write (D-05 empty edge).
- **JS off at 320px:** `innerWidth` 320, `documentElement.scrollWidth` 305; the noscript note is 273/273 scroll/client width (no truncation), 42px tall = two 21px lines (it wraps), `overflow-wrap:anywhere` - the long-text noscript row observed rather than inferred.

## Final Gate Table

| Gate | Result |
|------|--------|
| `node --test` | ✓ 348 tests, 347 pass, 1 host skip, 0 fail |
| `node --test scripts/lib/theme-preview.test.mjs` | ✓ 21 tests, 21 pass |
| `node scripts/catalog.mjs generate --check` | ✓ 26 artifacts up to date |
| `node scripts/catalog.mjs validate --strict` | ✓ 0 errors, 0 warnings |
| `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | ✓ byte-identical |
| `git diff --name-only -- "*.html" "*.json"` | ✓ only `theme-preview.html` (committed in `8a82b25`) |

## Phase Verdict

Phase 19 delivers THEME-12 end-to-end: the switcher flips `data-theme` on the already-rendered page with no re-render, no scroll or focus jump and typed values intact; every committed switch pushes exactly one `#theme/<key>` entry and Back/Forward walks the visited themes with the select following and zero writes during traversal; a cold valid key is applied by the render-blocking head script before the stylesheet with no history writes, invalid explicit cold hashes are canonicalised to the clean URL, and foreign or no-hash loads write nothing; `popstate` is the only hash listener, nothing is stored client-side, the parser is page-private, and `file://` kept working (the write even succeeded in this browser); with JS off the page renders the baked default theme, hides the switcher and shows the noscript note. The only changes in the repo are the renderer, its suite, one succeeded test count pin and the regenerated artifact.

## Self-Check: PASSED
