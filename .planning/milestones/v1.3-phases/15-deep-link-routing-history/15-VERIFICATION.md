---
phase: 15-deep-link-routing-history
verified: 2026-12-07T10:25:00Z
status: passed
score: 8/8 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 15: Deep-Link Routing & History Verification Report

**Phase Goal:** Reader views are first-class routes: `#readme/<key>[/<section>]` never collides with the existing grammars, Back/Forward and cold loads behave coherently, and unknown targets fail safely.
**Verified:** 2026-12-07T10:25:00Z
**Status:** passed
**Re-verification:** No — initial verification

> The verifier ran inline in the executing session (this runtime exposes no `gsd-verifier` subagent). `covered_files`/`covered_digest` are omitted because the installed `gsd-tools` does not provide `verification fingerprint`; the contract forbids computing the digest by hand.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | [ROADMAP-1] `#readme/<key>[/<section>]` parses as a discriminated union that never collides with `#/<folder>/<page>`, `#grid` or components' `#<folder>`; the root viewer stays open underneath; `popstate` is the only hash listener | ✓ VERIFIED | `parseHash` 16-row table + context assertions (`reader.test.mjs`); one `addEventListener("popstate"` pinned in root and route glue, no `hashchange`; browser U-09: drawer over an open viewer; U-08: `#grid`/`#<folder>` close nothing |
| 2 | [ROADMAP-2] Opening pushes exactly one entry; dismissing uses a state-guarded `history.back()`; never a push during `popstate`, never push-on-close; Back/Forward replay; cold load seeds and opens | ✓ VERIFIED | Structural pins (one push/replace/back per core; `route()` slice has no push); U-01 (+1, origin push), U-02 (no new entry), U-03 (Back closes, Forward reopens), U-04 (seed, dismiss to base), U-11 (0 pushes during popstate of 56 records), U-14 (Forward reopens the viewer) |
| 3 | [ROADMAP-3] Unknown keys or missing sections render a clear in-drawer message; section anchors are linkable via `#readme/<key>/<section>` without breaking Back | ✓ VERIFIED | U-06 (`No documentation available for nope_ui` + catalogue link at correct depth), U-07 (`Section bogus-section not found` notice), U-10 (section link: length unchanged, content revealed, origin preserved) |
| 4 | [15-01] Foreign hashes never close an open drawer; `README_ROUTE_JS` stays history-free | ✓ VERIFIED | Route glue has no `history.`, close dispatch reachable only for base hash or `data-closing`; U-08 rows |
| 5 | [15-02] One viewer session owns one entry (Prev/Next replace); the close is split and `route()` calls only the DOM teardown | ✓ VERIFIED | `render.test.mjs` pins `if (wasOpen) history.replaceState(...)` / `else history.pushState({kd:'viewer',origin:'push'}...)`; `route()` references `closeViewerDom`, never `dismissViewer`; U-13/U-14 |
| 6 | [15-02] A README route on root opens the drawer without closing the viewer, and cold viewer loads seed base | ✓ VERIFIED | U-09; U-13 (`{kd:'base'}` after Close, hash cleared, same document) |
| 7 | [15-03] The D-11 matrix is recorded with observed evidence for every row | ✓ VERIFIED | `15-03-SUMMARY.md` - 30 rows with page, action, expected, observed, result; every row PASS |
| 8 | [All] `catalogue.json` and `components.json` stay byte-identical; `generate --check` is 25/25; the suite never falls below 280 | ✓ VERIFIED | `git diff --exit-code -- catalogue.json components.json mockups.json` = 0; generate --check 25/25; `node --test scripts/lib/` = 290 tests (289 pass, 1 host skip) |

**Score:** 8/8 truths verified (0 present, behavior-unverified)

Every routing truth that asserts runtime behaviour carries browser evidence from this session's Chromium UAT, not symbol presence alone.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/reader.mjs` | parseHash union, single history writer, D-10 states, `.reader-notice` | ✓ VERIFIED | exists; `parseHash` exported; `history.pushState`/`replaceState`/`back` once each; wired into both scripts |
| `scripts/lib/reader.test.mjs` | parseHash table + successor invariants | ✓ VERIFIED | 37 tests; table + single-writer + dismiss + section-link + copy pins |
| `scripts/lib/variants.test.mjs` | Succeeded composed-reader pins | ✓ VERIFIED | 18 tests; `inlineScript(READER_CORE_JS, README_ROUTE_JS)` once |
| `scripts/lib/components.test.mjs` | Structural single-writer contract, `data-closing` | ✓ VERIFIED | history-free glue + one-of-each core pins + the DOM marker |
| `scripts/lib/render.mjs` | Union route, `dismissViewer`, `closeViewerDom` | ✓ VERIFIED | all three present and wired |
| `scripts/lib/render.test.mjs` | Root successor pins | ✓ VERIFIED | 22 tests incl. parser embed, one listener, no-push route, session entry, guards |
| `15-03-SUMMARY.md` | Matrix with observed evidence and "no push during popstate" | ✓ VERIFIED | 30 rows + instrumentation proof + gate table |
| `%TEMP%/opencode/kd-uat/server.mjs` | Throwaway static server with a root guard | ✓ VERIFIED | `createServer`, normalized+resolved path with a `startsWith(root)` guard; outside the repo |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `reader.mjs parseHash` | `READER_CORE_JS`, `README_ROUTE_JS`, `render.mjs CLIENT_JS` | `parseHash.toString()` | ✓ WIRED | 2 interpolations in reader.mjs, 1 in render.mjs; tests assert each script contains the exact source |
| `READER_CORE_JS` dismiss | `history.back()` -> `popstate` -> route close | `data-closing` + origin guard | ✓ WIRED | U-02/U-04/U-09; one `history.back()` in `dismissReader` |
| `variants.mjs` | `README_ROUTE_JS` | `inlineScript(READER_CORE_JS, README_ROUTE_JS)` | ✓ WIRED | composed once (variants test) |
| `READER_CORE_JS` body click | rendered section anchors | delegated click -> `parseHash` -> `replaceEntry` | ✓ WIRED | U-10 |
| `CLIENT_JS route()` | reader bridges | `kd:reader-route` / `kd:reader-route-close` | ✓ WIRED | U-09, U-13 |
| `CLIENT_JS dismissViewer()` | `history.back()` -> `route()` -> `closeViewerDom()` | origin guard | ✓ WIRED | U-14; double-dismiss guard pinned |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Union parser table | `node --test scripts/lib/reader.test.mjs` | 37/37 pass | ✓ PASS |
| Root union route / split close | `node --test scripts/lib/render.test.mjs` | 22/22 pass | ✓ PASS |
| Composed reader on non-root | `node --test scripts/lib/components.test.mjs` | 30/30 pass | ✓ PASS |
| Full workspace suite (once) | `node --test scripts/lib/` | 290 tests, 289 pass, 1 host skip, 0 fail | ✓ PASS |
| Browser routing matrix | Chromium over `http://127.0.0.1:54521` (30 rows) | every row observed as expected; 0 pushes during popstate | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| ROUT-01 | 15-01, 15-02, 15-03 | `#readme/<key>[/<section>]` union with no collisions; viewer stays underneath | ✓ SATISFIED | parseHash table; U-08, U-09; single popstate per page |
| ROUT-02 | 15-01, 15-02, 15-03 | Push-on-open, guarded back dismiss, Back/Forward, cold-load seeding | ✓ SATISFIED | U-01..U-04, U-11, U-13, U-14; structural pins |
| ROUT-03 | 15-01, 15-03 | Safe unknown key/section handling and in-drawer section links | ✓ SATISFIED | U-06, U-07, U-10; textContent-only copy |

No orphaned requirements: REQUIREMENTS.md maps exactly ROUT-01..03 to this phase and every ID is claimed by at least one plan.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| `scripts/lib/reader.mjs` | 288, 448, 517 | `currentSection` written, never read | ℹ️ Info | Dead state kept per the plan's artifact contract; no behavioural effect (also IN-01 in `15-REVIEW.md`) |
| `scripts/lib/reader.mjs` | 398-417 | Section-less in-drawer link does not scroll to top | ℹ️ Info | Minor UX only (IN-02) |

No `TBD`/`FIXME`/`XXX` debt markers in any modified source file. No stub implementations: every route branch dispatches real behaviour.

### Human Verification Required

None. All three roadmap truths are behavioural and were exercised in a real browser this session; the drawer's visual design was verified in Phase 13.

### Gaps Summary

No gaps. The phase goal is achieved: the union grammar is shared and collision-free, each overlay session owns one history entry with a guarded back-out, cold deep links seed and open at their section, foreign hashes close nothing they do not own, unknown targets fail safely, and no history push happens during popstate.

---

_Verified: 2026-12-07T10:25:00Z_
_Verifier: SubQ Savant (gsd-verifier role, inline)_
