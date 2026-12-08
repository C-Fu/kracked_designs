---
phase: 24-live-token-editor
plan: "02"
subsystem: ui
tags: [theme-preview, token-editor, live-apply, contrast-badges, export, uat]

# Dependency graph
requires:
  - phase: 24-01
    provides: THEME_GRAMMAR_JS, THEME_CONTRAST_JS, RADIUS_CAPS and the parity tables
  - phase: 19-theme-switcher-route-history
    provides: the one theme route (apply, popstate, pushState/replaceState)
  - phase: 22-component-extras
    provides: the baked contrast badge rows
provides:
  - Token editor section (10 engine-ordered fields, reset, export) on theme-preview.html
  - Live inline --kd-* application on #kit, badge recompute from the embedded math
  - effectiveTokens/exportJsonEntry/exportCssBlock pure helpers
  - data-fg/data-bg on every contrast row
  - regenerated theme-preview.html
affects: [v2.0 acceptance, any future editor or preview work]

actuals:
  tokens: 41000
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "Page data baked from the engine at render time (KD_THEMES from themeEntries + canonicalTokenValue)"
    - "One router, one rows collection, one inline writer (#kit); the editor syncs from apply()"
    - "Progressive enhancement: section carries hidden; reveal only after a wiring check, else silent"

key-files:
  created: []
  modified:
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - theme-preview.html

key-decisions:
  - "syncEditor(key) mirrors the resolved key onto select.value and then calls resetEditor(); resetEditor is the one discard path reading select.value"
  - "The editor's wiring check lives in initEditor() with an early return; a failure leaves theme switching untouched"
  - "UI-SPEC inconsistency accepted: .kit-btn-secondary is accent-coloured, so the reset button cannot reserve accent away; recorded rather than inventing a third button style"
  - "parseHex6 requires the leading # so hexToRgb's existing rejections are preserved exactly"

patterns-established:
  - "Script-text invariants extended, never weakened: existing pins kept and new ones added for each editor concern"

requirements-completed: [THEME-14]

coverage:
  - id: D1
    description: "Editor section in the locked position with 10 engine-ordered rows, per-kind help/error lines and the export disclosure; hidden until wired"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#editor: section shape, 10 engine-ordered rows and resolved descriptions"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#editor: wiring check precedes the single reveal and fails closed"
        status: pass
      - kind: e2e
        ref: "UAT row 8 (JS off) - editor hidden, default kit intact"
        status: pass
    human_judgment: false
  - id: D2
    description: "The page embeds THEME_GRAMMAR_JS and THEME_CONTRAST_JS once and runs them; no second regex or luminance function exists in the page"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#editor: KD_THEMES, engine text and pair data are baked from the engine"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#editor input runs the embedded grammar and no hand-written regex"
        status: pass
    human_judgment: false
  - id: D3
    description: "Live apply on valid input, rejection with the kind sentence on invalid input, last valid value kept, badges recomputed for all 8 pairs"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#badge recompute uses the embedded math over pair data"
        status: pass
      - kind: e2e
        ref: "UAT rows 1-4 (repaint, rejection, failing contrast, last valid)"
        status: pass
    human_judgment: false
  - id: D4
    description: "Reset restores authored values and export; theme switch discards edits; nothing persists"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#reset and sync share one discard path over #kit"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#effectiveTokens: edits win without mutating the authored theme"
        status: pass
      - kind: e2e
        ref: "UAT rows 5-7 (reset, switch/Back discard, no persistence)"
        status: pass
    human_judgment: false
  - id: D5
    description: "Export produces the themes.json entry and the --kd-* CSS block through textContent only"
    requirement: THEME-14
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#export helpers: JSON entry parses back and CSS lines follow TOKEN_KEYS"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#export helpers: a quoted font family is escaped in JSON and raw in CSS"
        status: pass
      - kind: e2e
        ref: "UAT follow-up (export edit/reset/switch with textContent)"
        status: pass
    human_judgment: false
  - id: D6
    description: "320px / long-text / keyboard backstops in a real browser"
    requirement: THEME-14
    verification:
      - kind: e2e
        ref: "UAT row 9 (320px, export open, 198-char stack: scrollWidth 305 <= 320)"
        status: pass
      - kind: e2e
        ref: "UAT row 10 (tab order, error association, Enter)"
        status: pass
    human_judgment: false
  - id: D7
    description: "200% zoom with the longest shipped font stack clips no text"
    requirement: THEME-14
    verification: []
    human_judgment: true
    rationale: "No browser-zoom control exists in this harness; the 320px row is the tighter width check but is not the same as 200% zoom."

duration: 40min
completed: 2026-12-08
status: complete
---

# Phase 24 Plan 02: Editor UI Summary

**Live token editor on theme-preview.html: 10 engine-validated fields applying inline `--kd-*` on `#kit`, all 8 contrast badges recomputed from the serialized math, reset/theme-switch discard, paste-ready export, and a regenerated byte-identical artifact.**

## Performance

- **Duration:** 40 min
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- The `Token editor` section renders in the locked position (tokens → editor → contrast) with 10 rows in `TOKEN_KEYS` order, per-kind help and polite error lines, one reset action and the export disclosure; it carries `hidden` and is revealed only after the wiring check.
- The page embeds `THEME_GRAMMAR_JS` and `THEME_CONTRAST_JS` exactly once; edits are validated and applied with the engine's own text, badges recompute from `data-fg`/`data-bg`, and export is written with `textContent` only.
- No persistence exists: edits live in a null-prototype map, reset and every theme switch (select, popstate, cold apply) clear the overrides and repopulate from `KD_THEMES`, and reload discards.
- `theme-preview.html` regenerates byte-identically from `themes.json`; `catalogue.json` and `components.json` stay byte-identical.

## Task Commits

1. **Tasks 1-2: editor markup, engine embed, live apply, badges, reset/discard, export** - `6217b01` (feat)
2. **Task 3: regenerated artifact** - `02453c5` (test)
3. **UAT fix: read `data-token` from the row** - `d0aa72b` (fix)

**Plan metadata:** this SUMMARY commit (docs).

## UAT Matrix (browser over 127.0.0.1)

| # | Scenario | Expected | Observed | Result |
|---|----------|----------|----------|--------|
| 1 | Valid edit repaints | Kit repaints, focus kept, export and badges update | `--kd-background: #101010`; focus stayed on `editor-background`; 6 background-dependent pairs changed while both surface pairs stayed; `text-on-background` 15.86:1 (engine re-run: 15.86); export JSON/CSS carried the edit | PASS |
| 2 | Invalid edit rejected | Accent border, kind sentence, aria-invalid, kit keeps last valid, badges unchanged | `#12`, `red`, `url(x)`: `aria-invalid="true"`, `Enter a 6-digit hex colour, like #1a2b3c.`, kit still `#101010`, badges byte-identical, border `rgb(255,30,56)` | PASS |
| 3 | Failing contrast visible | `text-on-background` turns FAIL with its ratio before export | Badge class `kit-contrast-fail`, word `FAIL`, ratio `1.16:1` (engine re-run: 1.16) | PASS |
| 4 | Last valid survives | Valid value stays on the kit while the field shows the broken text | Field `#12`, kit `--kd-background: #123456` | PASS |
| 5 | Reset | Inputs, kit, export back; button disabled | 0 inline properties, inputs equal authored, export JSON+CSS equal pre-edit text, button disabled, all 8 ratios equal authored | PASS |
| 6 | Theme switch discards | Inputs, kit, export, badges show the new theme; edits gone; note visible; no dialog | Select → `first_order_ui`: 0 inline properties, export rewritten; Back → `#040507`, select and `data-theme` = `imperial_ui`; no dialog; note exact | PASS |
| 7 | No persistence | Reload discards; no storage; URL and history length unchanged | URL unchanged, `history.length` 12 before and after an edit, localStorage/sessionStorage 0, cookie empty; reload restored authored `accent` and 0 inline properties | PASS |
| 8 | JS off | No editor, no dead control; default kit and contrast matrix render | `#editor` keeps its `hidden` attribute, 0 visible inputs/reset/export; 16 kit sections, 8 contrast rows, 10 token rows, theme select hidden, noscript note; first ratio `17.00:1` PASS | PASS |
| 9 | 320px | No page-level horizontal scroll with the export open and a long font stack | `scrollWidth` 305 ≤ `innerWidth` 320, export open, 198-char stack accepted, grid single column (273px) | PASS |
| 10 | Keyboard / screen reader | TOKEN_KEYS input order, reset after, summary next; error associated and announced; Enter never submits | Tab order `editor-surface … editor-fontMono` → `summary` (reset was disabled after use, correctly skipped); `aria-describedby` resolves to help+error; `aria-live="polite"`; Enter left the URL unchanged, 0 forms | PASS |

Notes: the first UAT pass caught a real wiring bug - the handler read `data-token` from the input while the UI-SPEC places it on the row - fixed in `d0aa72b` and pinned by a new test assertion. Two first-pass evidence gaps were driver bugs, not product bugs: `innerText` of a closed `<details>` is empty, and the value helper keyed rows by the input's missing attribute; both were re-measured with `textContent` and row-based reads (export edit/reset/switch all confirmed).

Backstops: the 200% zoom / no-clipping check (must-have marked `backstop`) is **unconfirmed** - this harness has no browser-zoom control; the 320px row is the tighter width and passed. The 320px badge-row backstop is covered by row 9's page-level `scrollWidth` measurement.

## Artifact Delta

`git status --porcelain` was snapshotted before and after `node scripts/catalog.mjs generate`: the only new entry was `M theme-preview.html`. Pre-existing concurrent-session entries (`index.html`, `components.html`, the byte-baseline files) were unchanged and were never staged.

## Gate Table

| Gate | Result |
|------|--------|
| `node --test` | 470 tests, 468 pass, 2 skipped (host symlink + guarded baseline recorder), 0 fail |
| `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings (22 entries, 25 pages, 22 folders; 21 themes checked) |
| `node scripts/catalog.mjs generate --check` | all 26 artifacts up to date |
| `git diff --exit-code -- catalogue.json components.json themes.json mockups.json` | clean (byte-identical) |

## Files Created/Modified

- `scripts/lib/theme-preview.mjs` - editor section, 7 CSS rules, baked engine data, editor logic in the route IIFE, pure export helpers, `data-fg`/`data-bg`
- `scripts/lib/theme-preview.test.mjs` - 12 new tests plus extended structural pins and masks
- `theme-preview.html` - regenerated artifact

## Decisions Made

- `syncEditor(key)` sets `select.value` to the resolved key and delegates to `resetEditor()`, which is the single discard path reading `select.value`; this keeps the reset and switch paths literally identical.
- The editor's wiring check lives in `initEditor()` with an early return, so a failure leaves Phase 19/22 behaviour intact and shows no dead control.
- The UI-SPEC's "accent reserved away from reset" cannot hold because `.kit-btn-secondary` is already accent-coloured; recorded as an accepted UI-SPEC inconsistency instead of inventing a third button style.

## Deviations from Plan

- Tasks 1 and 2 share the same two files and were built together, so they landed in one commit (`6217b01`) rather than two; the SUMMARY records the union and each task's acceptance criteria are covered by the tests above.
- The radius error sentence is baked into the page as `KD_ERRORS` at render time from `RADIUS_CAPS` (the plan allowed the copy table to be keyed by kind; a test asserts the quoted caps equal `RADIUS_CAPS`).

## Issues Encountered

- UAT caught the `data-token` reader bug; fixed and re-verified in the browser after regeneration.

## Next Phase Readiness

- THEME-14 is implemented and browser-verified; the phase is ready for the code-review gate and phase verification.

---
*Phase: 24-live-token-editor*
*Completed: 2026-12-08*
