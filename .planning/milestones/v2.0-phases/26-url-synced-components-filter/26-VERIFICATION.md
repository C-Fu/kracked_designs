---
phase: 26-url-synced-components-filter
verified: 2026-12-08T12:40:00Z
status: human_needed
score: 20/22 must-haves verified
covered_files:
  - .planning/phases/26-url-synced-components-filter/26-01-PLAN.md
  - .planning/phases/26-url-synced-components-filter/26-01-SUMMARY.md
  - components.html
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/components.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/fixtures/artifact-baseline.json
  - scripts/lib/reader.mjs
  - scripts/lib/reader.test.mjs
covered_digest: "v4:sha256:3e4e7c6290233918f828b55a3ca754cbef0d44bcd1ff66bdbb604ac62491acea"
behavior_unverified: 2
overrides_applied: 0
behavior_unverified_items:
  - truth: "At 320px and 200% zoom with the widest corpus table and the longest code line, the reader drawer shows no horizontal page scroll"
    test: "Open a README with the widest table and longest code line at a 320px viewport with 200% zoom"
    expected: "Document scrollWidth never exceeds clientWidth; tables and pre scroll inside the drawer"
    why_human: "Declared backstop - no test exercises zoomed drawer geometry with held-out content"
  - truth: "Phase 13's truncation/wrapping rules hold in the drawer with the longest title/key/URL at 320px"
    test: "Open the README with the longest title/key/URL at 320px"
    expected: "Title ellipsis with full text in the DOM, badge ellipsis with title, prose and code wrap"
    why_human: "Declared backstop - visual truncation behaviour is not asserted by any test"
human_verification:
  - test: "At 320px and 200% zoom, open a README with the widest table and longest code line"
    expected: "No horizontal page scroll; tables and pre scroll locally inside the drawer"
    why_human: "Backstop from the plan; geometry under zoom with held-out content is not covered by a test"
  - test: "At 320px, open a README with the longest title/key/URL"
    expected: "Title and badge ellipsise (full text kept in the DOM/title), prose and code wrap"
    why_human: "Backstop from the plan; visual truncation is not covered by a test"
audit_acknowledged:
  milestone: v2.1
  at: 2026-12-09
  status: human_needed
---

# Phase 26: URL-Synced Components Filter Verification Report

**Phase Goal:** The components filter's state lives in the URL, so a filtered view is shareable and Back/Forward-coherent without disturbing the reader's hash session (CATL-22).
**Verified:** 2026-12-08T12:40:00Z
**Status:** human_needed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | D-01: fixed `q, theme, status` order, empties omitted, `encodeURIComponent` (D-01) | ✓ VERIFIED | Unit table (`%20`, `%2B`, key-order independence); UAT 1/5 canonical URLs |
| 2 | D-01 reading: split before decode, `+`→space, first wins, unknown ignored, guarded decode | ✓ VERIFIED | Unit table incl. encoded `&`/`=` round-trip, `%E0%A4%A` dropped, 201/200 cap |
| 3 | D-02: q trimmed/collapsed/capped-and-dropped; theme/status allowlisted; invalid dropped | ✓ VERIFIED | Unit table; UAT 3 (all invalid → pristine), 4 (one facet applies) |
| 4 | D-02: count always derived; fully valid restores exact view; all-invalid never empty/error | ✓ VERIFIED | UAT 1 (count equals visible rows), 3, 16 |
| 5 | D-03: one push per commit, 250 ms text debounce, immediate selects, dedupe, cold replace only when needed | ✓ VERIFIED | Pins + UAT 2 (bare: zero writes), 3 (one replace), 6, 7, 8 |
| 6 | D-04: one filter popstate, zero hashchange, no writes in popstate, uncommitted text discarded | ✓ Verified | Pins (popstate block sliced, no push/replace); UAT 10 (0 writes during traversal), 10b (input returns to URL value) |
| 7 | D-05: writers preserve the other owner's URL part and merge `history.state` | ✓ VERIFIED | writeUrl pin (`pathname + canonical + hash`, `Object.assign({}, history.state`); merged-core pin (2 merges); UAT 11 (state carries `kd` + `kdFilter`) |
| 8 | D-06: no storage, no navigation writes, guarded writes, JS-off toolbar hidden with full list | ✓ VERIFIED | Pins (zero storage, no `location.*=`, no reload, try/catch); UAT 13 (JS off), 14 (forced throw: filter works, URL unchanged, no errors) |
| 9 | Restoration order: wiring → parse → assign+apply → canonical replace → listeners → unveil | ✓ VERIFIED | Script pin (`restore(false)` before `bar.hidden = false`); UAT cold rows show filtered-before-visible |
| 10 | Markup delta: `maxlength=200` from the shared `FILTER_QUERY_MAX` | ✓ VERIFIED | Unit pin on rendered HTML + `var FILTER_QUERY_MAX = 200;`; UAT 15 restores 200 chars |
| 11 | Reconciliation: merged core only on components.html; artifact delta exactly components.html | ✓ VERIFIED | `generate --check` all 26 up to date; byte baseline; 21 variants + JSON envelopes byte-identical |
| 12 | Successor pin replaces the Phase 11 no-history pin | ✓ VERIFIED | `assertFilterUrlPins` in the renderer test; old assertion removed |
| 13 | UI empty: bare restores pristine, invalid dropped, zero-hit empty region with echo | ✓ VERIFIED | UAT 2, 3, 4, 16 |
| 14 | UI loading: no async load exists | ✓ VERIFIED | Synchronous restore before unveil; server-rendered rows |
| 15 | UI error: malformed dropped, history throws swallowed, wiring failure keeps toolbar hidden | ✓ VERIFIED | UAT 4, 14; shipped wiring guard unchanged |
| 16 | UI populated: restored subset equals a hand-filtered subset | ✓ VERIFIED | UAT 1, 5, 12 (same rows/count/section hiding) |
| 17 | UI partial: valid facets apply, invalid default, selects never get optionless values | ✓ VERIFIED | UAT 4; allowlist assignment only |
| 18 | UI overflow: Phase 11 wrapping locks unchanged | ✓ VERIFIED | No CSS change in the diff; UAT 15 at 320px |
| 19 | UI zero-one-many: zero echo, singular noun from total | ✓ VERIFIED | UAT 16; shipped noun rule untouched |
| 20 | UI long-text: count bounded, live region hidden, header wraps | ✓ VERIFIED | UAT 15; no copy added |
| 21 | Backstop: 320px/200% drawer overflow with widest table and longest code line | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Declared backstop; no test and no zoomed run exists |
| 22 | Backstop: Phase 13 truncation/wrapping with the longest title/key/URL at 320px | ⚠️ PRESENT_BEHAVIOR_UNVERIFIED | Declared backstop; visual check held out |

**Score:** 20/22 truths verified (2 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/components.mjs` | helpers, extended script, maxlength, merged composition | ✓ EXISTS + SUBSTANTIVE | `FILTER_QUERY_MAX`, both helpers, restore/writeUrl/schedule/commit, `READER_CORE_JS_MERGED` |
| `scripts/lib/reader.mjs` | `readerCoreSource` + both exports | ✓ EXISTS + SUBSTANTIVE | One template; plain core byte-identical (variants not stale) |
| `scripts/lib/components.test.mjs` | Phase 26 tables and pins | ✓ EXISTS + SUBSTANTIVE | Grammar tables, script pins, successor pins |
| `scripts/lib/reader.test.mjs` | merge-variant invariants | ✓ EXISTS + SUBSTANTIVE | Parse, counts, exact round-trip to the plain core |
| `scripts/lib/byte-baseline.test.mjs` | provenance comment only | ✓ EXISTS | Comment-only diff |
| `scripts/lib/fixtures/artifact-baseline.json` | one hash + provenance | ✓ EXISTS | Exactly one hash changed |
| `components.html` | regenerated artifact | ✓ EXISTS + WIRED | 2 popstate listeners on the page by design; filter popstate 1; no hashchange; no storage |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `serialise/parseFilterSearch` | `COMPONENTS_FILTER_JS` | `toString()` interpolation | ✓ WIRED | Unit pins assert both sources ship |
| filter writer | `location.hash` | `pathname + canonical + hash` | ✓ WIRED | Pinned; UAT 11 preserved the hash across filter writes |
| `kdFilter` | reader state | `Object.assign` in both writers | ✓ WIRED | 2 merges in the merged core; UAT 11 state shows both keys |
| popstate handler | `apply()` | parse → assign → apply | ✓ WIRED | No history write in the block; UAT 10 |
| components.html | components.mjs + reader.mjs | `node scripts/catalog.mjs generate` | ✓ WIRED | Generated, `generate --check` green |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Focused filter/reader suites | `node --test scripts/lib/components.test.mjs scripts/lib/reader.test.mjs` | 90 pass, 0 fail | ✓ PASS |
| Baseline re-pin | `node --test scripts/lib/byte-baseline.test.mjs` | 4 pass, 1 guarded skip | ✓ PASS |
| Full suite | `node --test` | 504 tests, 502 pass, 2 expected skips, 0 fail | ✓ PASS |
| Strict validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings | ✓ PASS |
| Artifact drift | `node scripts/catalog.mjs generate --check` | exit 0, all 26 up to date | ✓ PASS |
| Browser UAT | `http://127.0.0.1:8931/components.html` via Playwright | 16/16 rows observed (see SUMMARY) | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| CATL-22 | 26-01 | URL-synced filter state on components.html (shareable filtered views) | ✓ SATISFIED | Grammar/allowlist/restore/history/writer contract pinned by tests and exercised in the browser matrix |

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | No debt markers, stubs or placeholder returns in changed source | - | - |

**Code review (in-execution):** no critical or warning findings. Info notes: `parseFilterSearch` assumes allowlist arrays are supplied (all callers do); `writeUrl` calls `currentState()` twice synchronously (harmless).

### Human Verification Required

1. **Drawer overflow at 320px / 200% zoom**
   - Test: open a README with the widest table and longest code line.
   - Expected: no horizontal page scroll; tables and `pre` scroll inside the drawer.
   - Why human: declared backstop, held-out visual content.

2. **Drawer truncation/wrapping at 320px**
   - Test: open the README with the longest title/key/URL.
   - Expected: title ellipsis (full text in the DOM), badge ellipsis with title, prose/code wrap.
   - Why human: declared backstop, visual check.

3. **Row 11 coexistence note (advisory)**
   - Test: open a README from a filtered view, change a filter, press Close.
   - Observed: Back lands on the previous `#readme/…` entry and the drawer reopens; a second Close returns to the filtered view.
   - Why human: follows from the locked entry-per-change + back-on-dismiss design; changing it would alter the merged reader core beyond D-05.

### Gaps Summary

No gaps. Every automated truth is verified; the two declared backstops remain for a human visual pass, and the row-11 double-close is an advisory design consequence, not a missing deliverable.

---

_Verified: 2026-12-08T12:40:00Z_
_Verifier: SubQ Savant (inline, gsd-verifier role)_
