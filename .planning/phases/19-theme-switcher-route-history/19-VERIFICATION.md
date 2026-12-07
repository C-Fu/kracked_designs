---
phase: 19-theme-switcher-route-history
verified: 2026-12-08T10:56:00Z
status: passed
score: 27/28 must-haves verified (1 declared deferral: first-paint filmstrip to Phase 20 per D-08)
behavior_unverified: 0
overrides_applied: 0
gaps: []
human_verification: []
covered_files:
  - .planning/phases/19-theme-switcher-route-history/19-01-PLAN.md
  - .planning/phases/19-theme-switcher-route-history/19-01-SUMMARY.md
  - .planning/phases/19-theme-switcher-route-history/19-02-PLAN.md
  - .planning/phases/19-theme-switcher-route-history/19-02-SUMMARY.md
  - scripts/lib/artifacts.test.mjs
  - scripts/lib/theme-preview.mjs
  - scripts/lib/theme-preview.test.mjs
  - theme-preview.html
covered_digest: "v4:sha256:c6f54546c8c5a45fb070815330b9b7f035ce4c32a95b88ab7175bc29a3626c18"
---

# Phase 19: Theme Switcher Route & History Verification Report

**Phase Goal:** A labelled native `<select>` switches themes live via `data-theme`, with `#theme/<key>` as the only state: push per switch, Back-coherent, pre-paint cold load, canonicalised unknown keys, and a page-private parser that never touches the shared `parseHash`.
**Verified:** 2026-12-08
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

#### Plan 19-01

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | D-01: render-blocking head script before `<style>` reads the hash, validates against a baked allowlist, sets `data-theme` only, try/catch, zero history writes | ✓ VERIFIED | `renderThemeHeadScript` emits one classic inline script; "two classic inline scripts" test asserts head before `<style>`, one `setAttribute("data-theme"`, zero `history.`/`localStorage`/`hashchange`/`document.write`; artifact bytes: head script 432 < `<style>` 1,247; UAT row 1 |
| 2 | D-02: `<html>` baked with the default theme so no-JS and failure paint the default | ✓ VERIFIED | "head allowlist equals the baked option values and the default is baked once" asserts `<html data-theme=data-default>`; UAT row 7 (JS off) shows `imperial_ui` |
| 3 | D-03: labelled Theme select, 21 themes in manifest order, sticky body-level bar after `</header>`, focus kept, value = visible title | ✓ VERIFIED | "theme select lists every theme..." (manifest order, one selected); bar placement test; real-data 21 options; UAT row 3 (`activeElement` = `theme-select` after a change) and row 4 (select follows Back/Forward) |
| 4 | D-04: wrapper rendered hidden, revealed only after the wiring check; noscript note with JS off | ✓ VERIFIED | "wiring check precedes the single reveal and fails closed" (`if (!wired) return;` before the only `control.hidden = false`); exact noscript copy pinned; UAT row 7 |
| 5 | D-05: allowlist = baked option values; edge hashes invalid; invalid explicit cold hash canonicalised with replaceState; cold no-hash clean; never write during popstate | ✓ VERIFIED | Grammar table (13 cases), state-table test, UAT row 2 (four invalid forms each one `replaceState` `duringPop:false` to the clean URL), supplement cold no-hash `hlog: []`, UAT row 5 zero writes during traversal |
| 6 | D-06: every push/replace wrapped in one safeHistory; apply always before the guarded write | ✓ VERIFIED | "history is written only through safeHistory": exactly one push + one replace, both on lines containing `safeHistory(function`; UAT row 6 (file:// switch applied; write succeeded in Chromium 158, guard still unit-pinned) |
| 7 | D-07: `parseThemeHash` page-private, defined once; shared `parseHash` never in the page; popstate is the only hash listener | ✓ VERIFIED | D-09 test: `function parseThemeHash` once, `parseHash(` zero, one `popstate`, zero `hashchange`; `reader.mjs` byte-identical to the planning commit; UAT row 5 |
| 8 | D-09: full script-text invariant table | ✓ VERIFIED | "D-09 script-text invariants" + "two classic inline scripts" + "history is written only through safeHistory" + "head allowlist..." - every UI-SPEC row maps to a named test |
| 9 | Adjacency edge: exactly `#theme/<one segment>`; trailing slash, extra segments, empty key, wrong casing, undecodable → null/default | ✓ VERIFIED | "parseThemeHash grammar table" (`#theme/`, `#theme/x/y`, `#theme/x/`, `#theme`, `#Theme/x`, `#themefoo`, `%E0%A4%A`); cold canonicalisation UAT row 2; popstate invalid is non-writing by structure |
| 10 | Empty edge: cold no-hash paints the default with a clean URL and no history write | ✓ VERIFIED | Supplement run: `data-theme=imperial_ui`, select `imperial_ui`, clean href, `hlog: []` |
| 11 | Ordering edge: all 21 options in themeEntries order and select mirrors the applied theme on every route | ✓ VERIFIED | Option-order deep-equal test; UAT rows 1, 2, 4 record select = theme at every step |
| 12 | Concurrency edge: no history write inside popstate; select mirroring assigns the property only, dispatches no event | ✓ VERIFIED | Popstate slice has no `history.` (test + UAT row 5); apply slice has zero `dispatchEvent`/`focus(`/`scrollTo` |
| 13 | UI overflow (bar): fluid, wraps, pinned declarations, no horizontal scroll | ✓ VERIFIED | "bar CSS is fluid and wraps" (`flex-wrap:wrap`, `max-width:100%`, `min-width:0`); UAT row 8 (scrollWidth 305 ≤ 320) |
| 14 | UI empty (select): revealed only when the wiring check proves ≥1 option and a valid default | ✓ VERIFIED | Wiring test + fail-closed regex; the option set is baked, never runtime-empty |
| 15 | UI loading (select): no loading state, baked options, synchronous reveal | ✓ VERIFIED | No skeleton/spinner/loading markup or CSS exists in the artifact; reveal is one synchronous `hidden = false` after the check |
| 16 | UI error (select): failed wiring leaves the control hidden and the page readable with no error UI | ✓ VERIFIED | `if (!wired) return;`; no error UI is emitted anywhere in the page |
| 17 | UI partial (select): all-or-nothing option set pinned to themeEntries | ✓ VERIFIED | Option values deep-equal `themeEntries` keys (fixture and real data) |
| 18 | UI overflow (noscript): 14px muted, `max-width:100%`, `overflow-wrap:anywhere` | ✓ VERIFIED | "bar CSS is fluid and wraps"; supplement at 320px JS-off: note 273/273 scroll/client width |
| 19 | UI long-text (noscript): fixed copy wraps at 320px with no truncation | ✓ VERIFIED | Supplement: note height 42px = two 21px lines, scrollWidth = clientWidth |
| 20 | Long-text backstop (bar at 320px) | ✓ VERIFIED by UAT | Row 8: bar wrapped (height 91), longest title never widened the page (305 ≤ 320) |
| 21 | Long-text backstop (select clipping) | ✓ VERIFIED by UAT | Row 8: select single-line `max-width:100%`/`min-width:0`, right edge 289 inside 320; full title visible in the open list (native select value text) |

#### Plan 19-02

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 22 | D-08: every browser UAT row executed and recorded with page, expected and observed | ✓ VERIFIED | 10/10 rows in 19-02-SUMMARY over Chromium 158 (plain HTTP on 127.0.0.1:58589, file://, JS-disabled context), plus the edge supplement |
| 23 | generate writes theme-preview.html and a second check reports 26/26 | ✓ VERIFIED | `node scripts/catalog.mjs generate --check` → all 26 names "are up to date" |
| 24 | validate --strict exits 0 with no errors or warnings | ✓ VERIFIED | 22 entries, 25 pages, 22 folders, 0 errors, 0 warnings |
| 25 | The 25 pre-existing artifacts stay byte-identical (diff names exactly theme-preview.html) | ✓ VERIFIED | `git diff --name-only -- "*.html" "*.json"` before the artifact commit: exactly `theme-preview.html`; `git diff --name-only bac2932..HEAD`: only the 4 code/artifact files + planning summaries |
| 26 | catalogue.json, components.json, mockups.json, themes.json byte-identical | ✓ VERIFIED | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` exit 0 |
| 27 | Full suite green at or above the 340 baseline (host skip excepted) | ✓ VERIFIED | `node --test` → 348 tests, 347 pass, 1 host skip, 0 fail |
| 28 | First-paint filmstrip explicitly deferred to Phase 20 per D-08 | ~ DEFERRED (declared) | 19-CONTEXT D-08 and 19-02 rules; the head-script applied value and its pre-stylesheet position are recorded instead (UAT row 1) |

**Score:** 27/28 must-haves verified; 1 declared deferral (first-paint filmstrip, Phase 20 acceptance per D-08).

### Deferred Items

The first-paint filmstrip (no flash of the wrong theme in a screen recording) is deferred to Phase 20 by the phase's own locked decision D-08 and by 19-02's must_haves. Phase 19 records the head-script applied value (`data-theme` set to the cold key) and proves the head script runs before the stylesheet (byte order in the artifact).

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/theme-preview.mjs` | Bar markup, bar CSS, head script, `THEME_ROUTE_JS` | ✓ VERIFIED | 606 lines; imports `inlineScript` from reader.mjs only (never `parseHash`); pure |
| `scripts/lib/theme-preview.test.mjs` | D-09 suite, grammar table, state pins | ✓ VERIFIED | 21 tests, 21 pass |
| `scripts/lib/artifacts.test.mjs` | Cross-page count pin succeeded | ✓ VERIFIED | theme-preview branch is now exact-count 2 scripts (deviation recorded in 19-01-SUMMARY) |
| `theme-preview.html` | Regenerated artifact with bar + two scripts | ✓ VERIFIED | 40,795 bytes; marker at 316; bar at 22,580 between `</header>` 22,570 and `<main` 24,648; route script 40,479 < `</body>` 40,757; registered and drift-checked |
| `19-01-SUMMARY.md` / `19-02-SUMMARY.md` | Plan outcomes | ✓ VERIFIED | Frontmatter, task commits, deviation, UAT matrix with observations |
| `19-REVIEW.md` / `19-REVIEW-DISPOSITION.md` | Code-review gate report and ledger | ✓ VERIFIED | 0 critical, 0 warning, 4 info (all deferred with reasons) |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| theme-preview.mjs | themes.mjs | `themeEntries` driving options and the head allowlist | ✓ WIRED | Head allowlist deep-equals the option values (fixture and real data) |
| theme-preview.mjs | reader.mjs | `inlineScript` import only | ✓ WIRED | `parseHash(` count in the page is 0; reader.mjs unchanged |
| head script | `<html data-theme>` | `setAttribute` after allowlist lookup | ✓ WIRED | UAT row 1: cold `#theme/gundam_ui` painted `gundam_ui` with no history entry |
| select `change` | `history.pushState` | `safeHistory(...)` only when the hash differs | ✓ WIRED | UAT row 4: exactly one entry per switch; dedupe pinned by test |
| `window popstate` | `apply(key)` | page-private parse + null-prototype allowlist | ✓ WIRED | UAT row 5: zero writes during traversal; select follows |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `theme-preview.html` | `themeFile` | committed `themes.json` via `loadThemes` | Yes - 21 themes, default `imperial_ui` | ✓ FLOWING |
| `theme-preview.html` | `entries` | `themeEntries(manifest, themeFile)` | Yes - real 21 live themes | ✓ FLOWING |
| `theme-preview.html` | head `keys` | same `entries` array as the options | Yes - never hand-typed | ✓ FLOWING |
| `theme-preview.html` | body `allowed` | `select.options[i].value` at runtime | Yes - built from the baked DOM | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Theme page suite | `node --test scripts/lib/theme-preview.test.mjs` | 21 tests, 21 pass, 0 fail | ✓ PASS |
| Full suite | `node --test` | 348 tests, 347 pass, 1 host skip, 0 fail | ✓ PASS |
| Artifact drift | `node scripts/catalog.mjs generate --check` | 26 artifacts up to date | ✓ PASS |
| Strict validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings | ✓ PASS |
| Source JSON freeze | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | exit 0 | ✓ PASS |
| Byte identity | `git diff --name-only -- "*.html" "*.json"` | exactly `theme-preview.html` | ✓ PASS |
| Shared parser untouched | `git diff --exit-code bac2932..HEAD -- scripts/lib/reader.mjs` | exit 0 | ✓ PASS |
| Browser UAT | Chromium 158 over 127.0.0.1:58589 / file:// / JS-off | 10/10 rows pass with observations | ✓ PASS |
| UI safety gate | `gsd-tools check ui.safety-gate 19 --raw` | `block: false` | ✓ PASS |
| Schema drift gate | `gsd-tools check verify.schema-drift 19 --raw` | `block: false`, no drift | ✓ PASS |

### Probe Execution

Not applicable - the phase declares no probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| THEME-12 | 19-01, 19-02 | The preview page has a labelled native select listing all 21 themes that applies `data-theme` on the already-rendered page; state lives only in `#theme/<key>` (push per change, Back walks visited themes, pre-paint cold load, unknown cold keys canonicalised, no localStorage, no hashchange), page-private parser and its own popstate listener, guarded history, explicit default theme with JS disabled | ✓ SATISFIED | Every clause maps to a verified truth above; the "pre-paint cold-load seeding via replaceState" wording is read through D-01/D-05 (replaceState canonicalises an invalid cold hash; a valid cold key needs no seed) as recorded in 19-RESEARCH and the plan assumptions |

## Gaps Summary

No gaps. The only unverified must-have is the first-paint filmstrip, which the phase's own D-08 defers to Phase 20; it is a declared deferral, not a gap or a human-needed item.

## Verdict

Phase 19 achieves its goal: the switcher is live, URL-backed, Back-coherent, pre-paint on cold load, canonicalising only invalid explicit cold hashes, guarded on every history write, page-private in its parser, free of storage and `hashchange`, correct with JS off, and tolerated on `file://`; all 25 pre-existing artifacts and both JSON envelopes are byte-identical, and the full gate is green.

---

_Verified: 2026-12-08_
_Verifier: SubQ Savant 1.4 (inline gsd-verifier fallback; no Agent tool in this runtime)_
