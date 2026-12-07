---
phase: 13-reader-drawer-component
verified: 2026-12-07T06:40:36Z
status: human_needed
score: 23/25 must-haves verified
covered_files:
  - .planning/phases/13-reader-drawer-component/13-01-PLAN.md
  - .planning/phases/13-reader-drawer-component/13-01-SUMMARY.md
  - .planning/phases/13-reader-drawer-component/13-02-PLAN.md
  - .planning/phases/13-reader-drawer-component/13-02-SUMMARY.md
  - scripts/lib/reader.mjs
  - scripts/lib/reader.test.mjs
covered_digest: "v4:sha256:c199dc9aabf06e9c3d2ee1398d197442b7ceb8fe9788e7ec7a21694c49c6736a"
behavior_unverified: 2
overrides_applied: 0
behavior_unverified_items:
  - truth: "Long-text backstop: title/badge ellipsize, prose wraps, code wraps anywhere, fixed labels never wrap"
    test: "Open the drawer with the longest theme title, longest folder key, a long unbroken URL and a long state message at 320px and on desktop"
    expected: "Header title and badge ellipsize with full text still in the DOM, prose and code wrap, Close README never wraps"
    why_human: "Ellipsizing and wrapping are visual outcomes; string checks prove the CSS declarations (text-overflow, overflow-wrap, nowrap) but not the rendered result with the real corpus text"
  - truth: "Rendered READMEs stay visually readable at 200% zoom with the widest corpus table and longest code line"
    test: "Zoom the drawer to 200% (or a 640px-equivalent viewport) with the widest README table and longest code line"
    expected: "Nothing is clipped; table and code scroll locally; the page never scrolls horizontally"
    why_human: "320px was machine-checked (no page horizontal scroll, local table/pre overflow); a 200% zoom visual pass and the readability judgement remain for a human"
human_verification:
  - test: "Open the drawer at desktop and at <=640px with the real corpus READMEs and review the rendered column"
    expected: "Headings are visually distinct, tables/code scroll locally, no clipping, drawer looks right at 720px and full-screen"
    why_human: "Visual appearance and reading quality are judgement calls no string test covers"
  - test: "Run a screen reader over the open drawer (open, read, Esc, close)"
    expected: "The dialog is announced with its README title, focus is announced on the close button, and close returns to the trigger"
    why_human: "No screen reader exists in this environment (13-RESEARCH.md rates AT behaviour MEDIUM confidence)"
  - test: "Check the long-text backstop with the longest corpus title/key/URL at 320px and desktop"
    expected: "Title and badge ellipsize with full text in the DOM, code wraps, the close label never wraps"
    why_human: "Visual outcome of the ellipsis/wrap declarations"
audit_acknowledged:
  milestone: v1.3
  at: 2026-12-07
  status: human_needed
---

# Phase 13: Reader Drawer Component Verification Report

**Phase Goal:** A shared, accessible right-edge drawer displays baked READMEs and owns overlay behaviour: focus, Esc, and scroll lock are single-owner and refcounted, so the viewer and the components filter underneath stay coherent.
**Verified:** 2026-12-07T06:40:36Z
**Status:** human_needed
**Re-verification:** No - initial verification

> Method: goal-backward against ROADMAP success criteria 1-5 and every PLAN `must_haves` truth. Evidence was produced by running the real gates, the 25 reader unit tests and a real-browser UAT pass (Playwright/Chromium against a throwaway harness served over localhost; the harness lives only in the OS temp dir and was never added to the repo). SUMMARY claims were not trusted on their own.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | ROADMAP SC1: native `<dialog>` via `showModal()`, right-edge drawer (full-width sheet on mobile), labelled heading; close button, Esc and backdrop all dismiss; focus trapped; focus restored; readable column | ✓ VERIFIED | Browser: `dialog.open` true after trigger click; `showModal()` in `READER_CORE_JS`; 720px at 1280 viewport, 375px full-screen at <=640; `aria-labelledby="reader-title"`; real Esc key closed it; real backdrop click at (10,10) closed it; close button click closed it; Tab cycling never reached an outside control; focus returned to `#trigger-content`; 320px: page width 320 with table 591/273 and pre 740/271 scrolling locally |
| 2 | ROADMAP SC2: focus enters on open, stays trapped, returns to the triggering link | ✓ VERIFIED | Browser: `document.activeElement.id === "reader-close"` after open; 8x Tab stayed inside the dialog (transient BODY wrap step, platform behaviour); after Esc `activeElement` was the exact trigger |
| 3 | ROADMAP SC3: narrow-column readability - tables/code scroll locally, long strings wrap, heading hierarchy distinct, no leakage | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Static contract verified: `MARKDOWN_CSS` contained verbatim, all markdown selectors `.reader-body`-scoped, zero bare tag selectors, type scale exactly 32/16/14/12 x 400/600; browser: h1 32/600, h2 16/600, th 16/600, td 14/400, p 16/400, `overflow-wrap:break-word`, table/pre `overflow-x:auto` at 320px with no page horizontal scroll. The 200% zoom visual pass and the readability judgement remain for a human |
| 4 | ROADMAP SC4: single-owner refcounted lock and overlay ownership with the viewer underneath; no shared mutable globals with the filter | ✓ VERIFIED | Browser with a viewer-like overlay underneath: first Esc closed only the drawer while the viewer stayed open and `body.overflow` stayed `hidden`; second Esc closed the viewer and restored `""`. Unit: no `window.*` assignment in either script, no shared element ids or event names between reader and filter |
| 5 | ROADMAP SC5: one shared implementation in `reader.mjs`, composed per page with `inlineScript(...)`, script text unit-tested | ✓ VERIFIED | `reader.mjs` exports `READER_CSS`, `renderReaderShell`, `renderTemplateStore`, `READER_CORE_JS`, `README_ROUTE_JS`, `inlineScript`; 25 tests incl. `new Function` parseability; `inlineScript(READER_CORE_JS, README_ROUTE_JS)` yields one script with core first |
| 6 | READER_CSS: right-edge `min(720px,100vw)`, 100dvh, backdrop `rgba(6,8,10,.66)`, 640px full-screen, flex:none header over a scrolling body, no display override on `.reader` (D-01, D-02) | ✓ VERIFIED | Unit geometry pins + no-display regex; browser computed backdrop `rgba(6, 8, 10, 0.66)` and widths above |
| 7 | READER_CSS contains every MARKDOWN_CSS selector and uses only root tokens plus the 4-size/2-weight scale; no `var(--accent)` | ✓ VERIFIED | `READER_CSS.includes(MARKDOWN_CSS)`; font-size/weight audits; `!includes("var(--accent)")` |
| 8 | `renderReaderShell()` emits the dialog with the five ids, aria-labelledby, autofocused named close and escaped catalogue hook (D-02, D-03) | ✓ VERIFIED | Unit pins incl. hostile `catalogueHref` fixture; all attributes pass `esc()` |
| 9 | `renderTemplateStore(readmes)` ordered, escaped, rejects invalid/duplicate keys, never object iteration (D-08, D-09) | ✓ VERIFIED | Unit: `[b,a]` order preserved, hostile title/raw escaped, empty array `""`, TypeError on bad/duplicate keys, deterministic |
| 10 | `inlineScript(...parts)` composes exactly one classic script and neutralises `</script` | ✓ VERIFIED | Unit: one `<script`, one `</script>`, order kept, no src/type, hostile payload leaves one closing tag |
| 11 | Entry-only motion under `prefers-reduced-motion:no-preference` via `@starting-style`; no exit animation | ✓ VERIFIED | Unit pins; browser: reduced-motion computed transition `all 0s`, no-preference `transform 0.2s` |
| 12 | State coverage: no loading state ever rendered (D-08) | ✓ VERIFIED | No loading markup or state exists in shell/CSS/core; states are only content/missing/empty |
| 13 | State coverage (empty/error): unknown key -> `README not found` + raw-or-catalogue link; empty README -> `Nothing documented yet` + raw link; header intact; a failed script leaves the dialog closed and the anchor navigating | ✓ VERIFIED | Browser: missing state title `nope` with links `nope/README.md` + `index.html`; empty state title `EMPTY-THEME` with raw link; `javascript:` trigger produced catalogue link only; shell carries no `open` attribute so no script = no drawer |
| 14 | State coverage (populated/partial/zero-one-many): one cloned README at a time, unsupported construct stays literal, largest README scrolls, exactly one template live | ✓ VERIFIED | Browser: `replaceChildren` leaves one live clone; body scrollHeight 801 vs clientHeight 520 on mobile; renderer's honesty rule is Phase 12's shipped contract |
| 15 | State coverage (overflow) backstop: tables/pre scroll locally, long strings wrap, badge ellipsizes, page never scrolls horizontally | ✓ VERIFIED | Browser at 320px: `documentElement.scrollWidth === clientWidth === 320`; table 591 scroll in 273; pre 740 in 271; `overflow-wrap: break-word` |
| 16 | State coverage (long-text) backstop: title ellipsizes with full text in the DOM, badge ellipsizes, prose wraps, code wraps anywhere, fixed labels never wrap | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | CSS declares `text-overflow:ellipsis;white-space:nowrap` on title/badge and `overflow-wrap:anywhere` on code, but the rendered outcome with the longest real strings was not visually exercised - see Human Verification |
| 17 | No generated artifact changes; no page renderer imports the reader this phase | ✓ VERIFIED | `generate --check` 25/25; `git diff --exit-code -- catalogue.json components.json` exit 0; no import of `reader.mjs` outside its test |
| 18 | Plain left click opens with `showModal()`; middle/modified clicks are never `preventDefault()`ed and follow the real href (D-05) | ✓ VERIFIED | Browser: ctrl+click did not open the drawer, was not default-prevented and opened `gundam_ui/README.md` in a new tab; plain click opened and was prevented |
| 19 | Only content path is `replaceChildren(template.content.cloneNode(true))`; state messages via `createElement`/`textContent` (D-08) | ✓ VERIFIED | Source: single clone path; `innerHTML` family absent (unit regex); state nodes built with createElement/textContent (browser-rendered messages correct) |
| 20 | Focus enters the close button; on close returns to the exact trigger if connected, else saved lastFocus, never stranded (D-03) | ✓ VERIFIED | Browser: focus close on open, exact trigger on close; `isConnected` ladder present; route updates do not overwrite lastFocus |
| 21 | Esc single-owner: cancel `preventDefault()`ed and routed through `topSurface()`; document guard stops lower handlers and never prevents the native cancel (D-04) | ✓ VERIFIED | Browser with viewer underneath: one Esc closed one surface, twice in a row; unit: guard block contains `stopImmediatePropagation` and no `preventDefault` |
| 22 | Scroll lock refcounted: saves/restores exact inline overflow/padding-right, compensates the measured gap, never double-locks, viewer's hidden state survives (D-06) | ✓ VERIFIED | Browser: overflow `hidden` while any surface open, `""` only after both closed; unit: lock/unlock guards and saved-value restore |
| 23 | Backdrop closes only when pointerdown and click both target the dialog and the selection is empty (PITFALLS 22) | ✓ VERIFIED | Browser: real backdrop click closed; with a programmatic text selection the same click sequence kept it open; after clearing it closed |
| 24 | `data-reader-state` content/missing/empty with title h1 -> data-readme-title -> key; badge always the key (D-02, D-08); null-prototype map | ✓ VERIFIED | Browser: content title `HOME-SPEC` badge `gundam_ui`; missing title key; empty title `EMPTY-THEME`; `#readme/__proto__` route rendered missing; `Object.create(null)` pinned |
| 25 | No history writes; README_ROUTE_JS parses `#readme/<key>[/<section>]` with guarded decode, DOM-event bridge, popstate only; section reveal scrolls `[id]` without stealing focus; no shared state with the filter; suite >= 237 and generate --check 25/25 | ✓ VERIFIED | Unit: no `history.*` in either script, regex/decode/try-catch/popstate pins, coexistence cross-checks. Browser: cold load `#readme/gundam_ui` opened content, hash change to `#readme/nope` re-rendered missing, clearing closed; section open scrolled body to 199px with focus still on close. Suite 262 (261 pass, 1 host skip), generate 25/25 |

**Score:** 23/25 truths verified (2 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/reader.mjs` | CSS, shell, store, composer, core JS, route JS | ✓ VERIFIED | exists; all six exports present; imports only `./html.mjs` and `./markdown.mjs` |
| `scripts/lib/reader.test.mjs` | String-level invariants for D-01..D-09 | ✓ VERIFIED | exists; 25 tests, all pass |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `READER_CSS` | `markdown.mjs MARKDOWN_CSS` | template interpolation | ✓ WIRED | `includes(MARKDOWN_CSS)` test |
| `reader.test.mjs` | `renderReaderShell` | shell-string assertions | ✓ WIRED | `aria-labelledby="reader-title"` pinned |
| `READER_CORE_JS` | `README_ROUTE_JS` | `kd:reader-route` events | ✓ WIRED | both listeners and the dispatch pinned; browser route flow worked |
| `READER_CORE_JS` | viewer `[open]` | DOM-only coexistence | ✓ WIRED | browser: viewer survived the drawer's Esc; no viewer id referenced in the core |
| `reader.test.mjs` | `COMPONENTS_FILTER_JS` | cross-IIFE assertions | ✓ WIRED | no shared ids/events/globals test |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| `READER_CORE_JS` | `templates[key]` | `template[data-readme]` in the DOM | Yes (browser cloned real content) | ✓ FLOWING |
| `READER_CORE_JS` | `raw` | template `data-readme-raw` / trigger href / catalogue attr | Yes (browser state links) | ✓ FLOWING |
| `README_ROUTE_JS` | `key`, `section` | `location.hash` via guarded decode | Yes (browser cold load + hash change) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Reader suite | `node --test scripts/lib/reader.test.mjs` | 25 pass, 0 fail | ✓ PASS |
| Full suite | `node --test scripts/lib/` | 262 tests, 261 pass, 1 host skip, 0 fail | ✓ PASS |
| Browser open/close/focus | Playwright harness, real click + real Esc | open true, focus close, close restores trigger | ✓ PASS |
| Browser overlay ownership | Viewer-like overlay under the drawer, 2x Esc | drawer closed first, viewer second, overflow preserved then restored | ✓ PASS |
| Browser mobile/overflow | 375px and 320px viewports | full-screen drawer; no page horizontal scroll; local table/pre scroll | ✓ PASS |
| Browser route | `#readme/gundam_ui` cold load, hash change, `__proto__`, clear | content -> missing -> missing -> closed | ✓ PASS |

### Probe Execution

Not applicable - no probes are declared for this phase.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| READ-02 | 13-02 | Native dialog drawer with labelled heading, dismiss via close/Esc/backdrop, focus trap and restore, readable column | ✓ SATISFIED | Browser UAT rows 1, 2, 18, 20, 23; unit pins |
| READ-03 | 13-02 | Single-owner refcounted scroll lock and overlay ownership; no shared mutable globals with the filter | ✓ SATISFIED | Browser overlay test (row 4); coexistence unit test |
| REND-03 | 13-01 | Typographically readable READMEs in the narrow drawer without global leakage | ✓ SATISFIED (visual backstops pending) | Scoped CSS/type-scale/overflow units + browser computed styles (row 3); visual pass in Human Verification |

No orphans: REQUIREMENTS.md maps exactly READ-02, READ-03, REND-03 to Phase 13 and every ID is claimed by a plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | none (no TODO/FIXME/XXX, no empty handlers, no placeholder returns) | - | - |

### Human Verification Required

### 1. Visual review of the rendered drawer

**Test:** Open the drawer at desktop and at <=640px with real corpus READMEs and review the column.
**Expected:** Headings distinct, tables/code scroll locally, no clipping, correct 720px/full-screen look.
**Why human:** Visual appearance and reading quality are judgement calls.

### 2. Screen-reader pass

**Test:** Run a screen reader over open -> read -> Esc -> close.
**Expected:** Dialog announced with the README title, close button announced, focus returns to the trigger.
**Why human:** No screen reader exists in this environment.

### 3. Long-text backstop

**Test:** Longest corpus title/key/URL and a long state message at 320px and desktop.
**Expected:** Title/badge ellipsize with full text in the DOM, code wraps, close label never wraps.
**Why human:** Rendered ellipsis/wrapping outcome is visual.

### Gaps Summary

No blocking gaps. The library, its CSS and its scripts are present, wired and exercised in a real browser for every behaviour the plan names; two visual/AT backstops and three human checks remain, which is why the phase is `human_needed` rather than `passed`.

---

_Verified: 2026-12-07T06:40:36Z_
_Verifier: SubQ (gsd-verifier role, inline fallback)_
_Mode: goal-backward, initial_
