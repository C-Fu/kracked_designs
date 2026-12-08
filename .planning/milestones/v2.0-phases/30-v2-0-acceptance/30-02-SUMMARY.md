---
phase: 30-v2-0-acceptance
plan: 02
subsystem: testing
tags: [uat, playwright, chromium, js-off, tap-targets, console-sweep, d-01]

# Dependency graph
requires:
  - phase: 29-shared-back-link-tap-target-polish
    provides: the measured 320px tap-target protocol and the green 515-test suite
provides:
  - the 12-row browser UAT matrix (U1-U11b) with observed values over plain HTTP
  - the real JS-off record (javaScriptEnabled: false) for components, theme-preview and index
  - the 24-page 320x720 tap-target minima and the console sweep
affects: [30-v2-0-acceptance]

# Actuals
actuals:
  tokens: 950
  tasks: 3
  commits: 1

tech-stack:
  added: []
  patterns:
    - "UAT rows are evidence: page, action, expected, observed, JS-off, console and PASS/FAILURE per journey, never a claim without an observation"

key-files:
  created:
    - .planning/phases/30-v2-0-acceptance/30-02-SUMMARY.md
  modified: []

key-decisions:
  - "The throwaway server answers /favicon.ico with 204: the browser's automatic favicon probe is not a page error, and the first sweep recorded it verbatim before the harness change"
  - "U6's nested-emphasis and HTML-block sub-checks have no corpus instance (all 22 READMEs scanned); they are recorded as such with their unit-test coverage, never claimed as browser passes"
  - "#theme-select is JS-off-hidden through its .theme-control wrapper (checkVisibility false), not by its own display value"

patterns-established:
  - "A UAT matrix row carries the observed numbers in the cell; a repair keeps the failing and the repaired value"

requirements-completed: []

coverage:
  - id: D1
    description: "Twelve observed UAT rows (U1-U11b) over plain HTTP, every row with a result"
    verification:
      - kind: e2e
        ref: "Playwright Chromium 158.0.8127.108 over http://127.0.0.1:8123 (throwaway node:http server): 12/12 rows PASS"
        status: pass
    human_judgment: false
  - id: D2
    description: "JS-off checks in a real scripting-disabled context"
    verification:
      - kind: e2e
        ref: "browser.newContext({ javaScriptEnabled: false }): components 244/244 records with #filter-bar hidden; theme-preview baked imperial_ui with #theme-select/#editor hidden; index README + forward links navigate"
        status: pass
    human_judgment: false
  - id: D3
    description: "24-page 320x720 tap-target minima and a clean console sweep"
    verification:
      - kind: e2e
        ref: "all 24 pages: scrollWidth 305, .back 129.83x44 top 16 margins 0, .kit-back 273x44, .variants 36.27x24, Rule B >= 24, #theme-select 48; 5 page families with zero console messages"
        status: pass
    human_judgment: false

duration: 45min
completed: 2026-12-08
status: complete
---

# Phase 30 Plan 02: Browser UAT Matrix Summary

**Twelve v2.0 journeys observed in Chromium over plain HTTP - reference comparison, llms.txt targets, contrast badges, drawer TOC/search, token editor, markdown constructs, URL-synced filter, prompt helper, root forward link, 320px tap targets and the two carried drawer backstops - all PASS with real JS-off checks and a clean console sweep.**

## Performance

- **Duration:** ~45 min
- **Tasks:** 3
- **Files modified:** 1 (this SUMMARY; no artifact, stylesheet or test changed)

## Harness record

- **Server:** stock `node:http` over the repo root, `Cache-Control: no-store`, path-normalised under the root, directory URLs append `index.html`; `node %TEMP%\opencode\p30-server.cjs C:\Users\C-Fu\Documents\kracked_designs 8123` (throwaway, never committed). Plain HTTP only - the in-app `oc-preview:` shim strips `location.hash`.
- **Browser:** Playwright Chromium, `Chrome/158.0.8127.108` on Windows.
- **Viewports:** 1280x900 for the journeys; **320x720** for the tap-target sweep and the drawer backstops.
- **Origin:** `http://127.0.0.1:8123` (never `file://`).

## UAT matrix (12 rows)

| # | Page | Action | Expected | Observed | JS-off | Console | Result |
|---|------|--------|----------|----------|--------|---------|--------|
| U1 | `gundam_ui/variants.html`, `wipeout_ui/variants.html` | Inspect `.ref-open` image references and `.ref-clip` links; HEAD every target | Image opens at <= natural size with alt/aria-label; clip target exists; no broken reference | gundam: 1 `.ref-open` 1024x1024 natural, rendered **1024x1024**, alt + aria-label present. wipeout: 8 image refs rendered **1100x620 <= 1920x1080**, all with alt/aria-label; **4 `.ref-clip`** links to compressed mp4 cuts; **12/12 reference targets HTTP 200** (8 jpeg, 4 mp4) | n/a (static anchors) | 0 errors (after the favicon note below) | **PASS** |
| U2 | `http://127.0.0.1:8123/llms.txt` | Navigate; GET each listed local target | Served; the five targets resolve over the local server | llms.txt **200 text/plain; charset=utf-8**; README.md **200** text/markdown (12003 B), catalogue.json **200** application/json (30922 B), components.json **200** application/json (139037 B), components.html **200** text/html (590223 B), theme-preview.html **200** text/html (75547 B) | n/a (static file) | 0 errors | **PASS** |
| U3 | `theme-preview.html` | Count `.kit-contrast-row`; record ratio/badge; switch `#theme-select` to gundam_ui | 8 MATRIX-ordered rows with ratio + pass/fail badge; switching rewrites values/classes | **8 rows** in MATRIX order (text-on-background, text-on-surface, muted-on-background, muted-on-surface, accent-on-background, label-on-accent, border-on-background, focus-on-background), all `kit-contrast-badge kit-contrast-pass`. imperial_ui: 17.00/15.35/6.64/5.99/5.34/5.34/3.34/12.41 → gundam_ui: **18.58/17.15/8.14/7.51/6.45/6.45/18.58/6.22** (hash `#theme/gundam_ui`) | Baked default-theme badges (8 rows, 17.00:1) | 0 errors | **PASS** |
| U4 | `index.html` | Open root README from the hero link; inspect TOC; search; cycle; Esc | TOC nests h2-h4; search marks/counts/cycles; Esc clears before dismissing | TOC: `.reader-toc-summary` "Contents (11)", **11 entries** with link depths 3 (h2) and 5 (nested h3/h4). Search "sleep tracker": **3 `mark[data-reader-match]`**, `#reader-search-count` "3 matches"; active mark cycles **0→1→2→1** on next/next/prev (via `data-reader-match-active`). Esc with the input focused: **search cleared, drawer stays open**; second Esc dismisses (hash cleared). Observation: Esc from a button focus dismisses immediately (native dialog) - the clear-first handler is on the search field | Drawer cannot open; baked README links still navigate | 0 errors | **PASS** |
| U5 | `theme-preview.html` | Edit `#editor-background` to #123456; record `--kd-background` + badge; reset; open `.kit-export`; invalid then valid input | Inline token written, badge recomputed, reset restores, export shows edited value in JSON and CSS, aria-invalid set then cleared | Edit: `#kit` inline `--kd-background: #123456`; text-on-background **18.58:1 pass → 1.46:1 fail**. Reset: value `#ffffff`, inline token cleared, **18.58:1 pass**. Export (open `<details>`): JSON `"background": "#123456"` and CSS `--kd-background: #123456;`. `not-a-color` → **aria-invalid="true"** (kit keeps last valid); `#abcdef` → **aria-invalid cleared**, kit `#abcdef` | `#editor` stays hidden; baked badges render | 0 errors | **PASS** |
| U6 | drawer READMEs (`financial_audit_ui`, root) | Inspect rendered constructs | Nested emphasis strong>em; table; opaque fence; inline code; escaped HTML block | Table renders as `<table>` (3 tables in root README); **5 fenced blocks** all `<pre><code>` with **0 links inside** (opaque); inline code stays code: 68 spans in root, **19 token-like spans in financial (7 hex + 12 CMP) - 0 inside a link**; literal fence markers absent. Nested emphasis and HTML block: **no corpus instance** - all 22 READMEs scanned, none carries nested emphasis or a raw HTML block; the renderer's nesting/escaping is covered by `markdown.test.mjs` (e.g. `**a *b* c**` → `<strong>a <em>b</em> c</strong>`) and `markdown-corpus.test.mjs` (`<script>` never becomes an element) | README links work | 0 errors | **PASS** (two sub-checks corpus-absent, unit-covered) |
| U7 | `components.html` | Type search, choose theme and status; reload; Back/Forward; open+close a README | `?q=&theme=&status=` in order; reload restores; Back/Forward re-applies without extra entries; count = visible rows; filter query + reader hash coexist | URL exactly **`?q=contrast&theme=gundam_ui&status=matched`** (that order). Reload: controls and view restored. Back → `?q=contrast&theme=gundam_ui` (status cleared, view re-applied); Forward → full URL again; **history.length 13 throughout** (no extra entries). `#filter-count` "31 of 244 components shown" with **31 visible rows** (and "0 of 244" with 0). Open README from a result: `?q=inventory#readme/cyberpunk_ui`; close: hash gone, **`?q=inventory` kept**, filtered view intact | `#filter-bar` hidden, full 244-record list | 0 errors | **PASS** |
| U8 | CLI + `index.html` drawer | Run `node scripts/prompt.mjs --subject "a sleep tracker" --density consumer`; search the baked root README | Exact README example output; the drawer search finds the example | CLI: `Generate a one page html mockup for a sleep tracker, whether it's personal/consumer/home (lots of negative space) or enterprise. Preserve colour/style/everything else necessary to show UI components. Have some interactivity, and clear separation between UI components for AI reference.` Drawer search "sleep tracker" in the baked root README: **3 matches**, "3 matches" | CLI (no browser JS) | 0 errors | **PASS** |
| U9 | `index.html` | Click `.forward-main`; follow `.forward-json a` | components.html reached; components.json serves JSON; both work with JS off | `.forward-main` href `components.html` → clicked, landed on components.html. `.forward-json a` href `components.json` (aria-label present) → **200 application/json**, parses with top keys schemaVersion, baseUrl, counts, coverage, components | JS off: both hrefs present (`components.html`, `components.json`) | 0 errors | **PASS** |
| U10 | all 24 generated pages at 320x720 | The 29-RESEARCH measurement expression; aggregate minima | `.back` >= 44x44 margin 0 top 16; `.kit-back` >= 44x44; `.variants` >= 24 tall, >= 36 wide; Rule B >= 24; `#theme-select` 48; scrollWidth <= 320; no chrome right edge > 320 | 24/24 pages: **scrollWidth 305** (clientWidth 320), max chrome right **289**. `.back` (22 pages): **129.83 x 44**, tops **[16]**, parent margins **0px 0px 0px 0px**. `.kit-back`: **273 x 44** (parent margin-top 32 - only `.back` is required 0). `.variants` (21): **36.27 x 24**. Rule B minima by selector: `.meta a` 55.05/24, `.sources a` 64.23/24, `.theme-readme a` 64.23/24, `.actions a` 34.03/24, `.hero nav a` 96.3/24, `.card-actions a` 44/24, `.kit-appbar nav a` 21.7/24, `.kit-breadcrumb a` 52.34/24, `.kit-card footer a` 82.36/24, `.kit-alert a` 110.42/24, `.kit-empty a` 171.89/39 (height). `#theme-select` **48**. `.ns-list a` JS-off: 67 links, min height **24**, scrollWidth 305 | CSS only | 0 errors | **PASS** |
| U11a | drawer at 320px, widest-table README (`cyberpunk_ui`, 9 cols) | Open at 320, measure page and table overflow | No page horizontal scroll; tables scroll inside the drawer | documentElement **scrollWidth 320 = clientWidth 320**; drawer body 305. 3 tables (sw 301/354/349 vs cw 273) - each parent `overflow-x: auto`, **tables scroll inside the drawer**. No element wider than its container without an inner scroll | n/a (drawer needs JS) | 0 errors | **PASS** |
| U11b | drawer at 320px, longest title (`executive_briefing_ui`) and longest URL (`shoes_ui`) | Open, measure `.reader-title` and overflow | Title ellipsised, full text in DOM, prose/code wrapped | executive_briefing: title 77 chars, **clientWidth 172 < scrollWidth 566**, `text-overflow: ellipsis`, `white-space: nowrap`, `overflow: hidden`, full text in the DOM. shoes: title 40 chars, **187 < 364**, same computed style, full text in DOM. **No uncontained overflow** on either page (no element with overflow-x visible wider than its box) | n/a (drawer needs JS) | 0 errors | **PASS** |

**Result: 12/12 rows PASS.**

## JS-off record (real scripting-disabled context)

Mechanism: `browser.newContext({ javaScriptEnabled: false })` through `browser_run_code_unsafe` - never a JS-enabled page with a script removed.

| Page | Observed |
|------|----------|
| `components.html` | `#filter-bar` **hidden** (`display: none`); **244 records, 244 visible** (full list) |
| `theme-preview.html` | root `data-theme` **imperial_ui** (baked default); `#theme-select` **not visible** (`checkVisibility()` false - its `.theme-control` wrapper is `hidden`); `#editor` **hidden**; **8 baked contrast rows**, text-on-background 17.00:1 `kit-contrast-pass` |
| `index.html` | root README anchor href `README.md` (served 200); `.forward-main` → `components.html`; `.forward-json a` → `components.json`; `.ns-list` 67 links at 320, min height 24 |

## Console sweep

Fresh context per page, console + pageerror + requestfailed listeners, 1.2 s settle:

| Page | Messages |
|------|----------|
| `index.html` | none (0 errors, 0 warnings) |
| `components.html` | none |
| `theme-preview.html` | none |
| `gundam_ui/variants.html` | none |
| `llms.txt` | none |

Recorded verbatim first observation: before the harness answered `/favicon.ico` (the browser's automatic probe, no page ships one), the variants load logged `[ERROR] Failed to load resource: the server responded with a status of 404 (Not Found) @ http://127.0.0.1:8123/favicon.ico`. It is a harness artifact, not a page error: the throwaway server now answers the probe with 204 (no artifact touched), and every sweep above is clean.

## Post-UAT gate (no artifact mutated)

| Command | Result |
|---|---|
| `node scripts/catalog.mjs generate --check` | 26 artifacts up to date |
| `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings |
| `node --test scripts/lib/reader.test.mjs` | 63 tests, 63 pass, 0 fail (shared-rule pin holds) |
| `git status --porcelain` | only this SUMMARY (plus another session's untracked `.playwright-mcp/`) |

## Deviations from Plan

1. **[Rule 1 - Harness artifact] favicon 404 in the first console sweep** - the browser's automatic `/favicon.ico` probe; the throwaway server now answers 204. No artifact edited.
2. **U6 sub-checks without a corpus instance** - nested emphasis and a raw HTML block exist in no README (all 22 scanned). Recorded as corpus-absent with their unit-test coverage instead of a fabricated browser pass.

## Issues Encountered

- `browser_evaluate` returns a plain string in this runtime; large JSON results are trimmed at the source (compact maps) to keep them readable.
- `setTimeout` and dynamic `import()` are unavailable inside `browser_run_code_unsafe`; `page.waitForTimeout` is used instead, and the per-page measurement JSON stays in the session record (nothing committed).

## Next Phase Readiness

- D-01 is satisfied on recorded observations; 30-03 can cite the rows by id, and the acceptance table can point at the JS-off and console records above.

---
*Phase: 30-v2-0-acceptance*
*Completed: 2026-12-08*
