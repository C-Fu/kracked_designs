---
phase: 23-reader-toc-in-readme-search
verified: 2026-12-08T03:55:00Z
status: passed
score: 21/21 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 23: Reader TOC & In-README Search Verification Report

**Phase Goal:** A long README opened in the drawer is navigable by section and searchable in place, on every page that bakes READMEs, without a second history writer and without mutating the baked template.
**Verified:** 2026-12-08T03:55:00Z
**Status:** passed
**Re-verification:** No - initial verification

> **Fingerprint note:** the installed GSD runtime (`gsd-tools.cjs` via `scripts/gsd.mjs`) predates the `verification` command surface (`verification.fingerprint` is not in the native registry and the fallback rejects it), so `verification.fingerprint` could not be produced. `covered_files`/`covered_digest` are omitted rather than hand-written. The status frontmatter was checked against the closed set `passed | gaps_found | human_needed` by hand for the same reason.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | D-01 TOC derivation from the clone's h2-h4, nested by level, id+textContent, empty text falls back to id, no-id skipped | ✓ VERIFIED | `readerTocEntries`/`readerTocNest` tables in `reader.test.mjs` pass; UAT U-01 showed the TOC as `#reader-body`'s first child built from the gundam README |
| 2 | D-01 `<details>` summary exactly `Contents (N)`, open iff 1<=N<=10, omitted at 0 | ✓ VERIFIED | `readerTocOpen` table; UAT open-rule sweep: N=1 open, 6 open, 10 open, 11 closed, 20 closed, synthetic 40 closed with `Contents (40)` |
| 3 | D-02 TOC entry scrolls the heading, replaceState `#readme/<key>/<encoded id>`, marks active, no Back step | ✓ VERIFIED | UAT U-02: headingTop 0, hash set, history.length 5 -> 5, one aria-current, Back closed the drawer; `#body section links replace the entry and never push` |
| 4 | D-02 one IntersectionObserver per session, root body, rootMargin `0px 0px -70% 0px`, threshold 0, exactly one aria-current, disconnected on close/re-open | ✓ VERIFIED | `#one IO per session with the locked options, disconnected in teardown`; `#one overlay stack owns Esc...` unchanged; UAT U-03 counts always 0 or 1 |
| 5 | D-02 deep link reveals and marks immediately; clearing search never changes the hash | ✓ VERIFIED | UAT U-04 (cold `#readme/gundam_ui/<section>`: headingTop 0, entry active) and the clear-hash probe (hash identical before/after an Esc clear) |
| 6 | D-02 IO unavailable: TOC still renders/navigates, no fallback listener | ✓ VERIFIED | Source: `typeof IntersectionObserver !== "function"` early return with no scroll listener added; covered by the IO-options test. Not exercisable in a modern browser (documented degradation only) |
| 7 | D-03 search row below the header above the TOC, flex:none, real label, type=search, 32x32 steppers, polite atomic status | ✓ VERIFIED | `#renderReaderShell: the search row hooks...`, `#READER_CSS: the search strip is pinned...`, `#READER_CSS: mark rules add no type...`; UAT U-13 row height 49 px |
| 8 | D-03 status exactly "", "1 match", "{N} matches", "No matches"; query never echoed; steppers disabled iff zero and wrap | ✓ VERIFIED | `readerMatchLabel` table (includes the no-echo assertion); UAT U-05 (111 marks, `111 matches`, prev first->110, next->0, 111 nexts->0) and U-06 (`No matches`, disabled) |
| 9 | D-04 marks are `<mark data-reader-match>` via createElement/textContent in the clone only, TreeWalker skips TOC and marks, template never written | ✓ VERIFIED | `#marks are DOM-built, cleared back to text and normalized`, `#search walks text nodes only...`, `#the TOC is built on the clone only...`; U-10 template content 6886 chars identical during and after search |
| 10 | D-04 clearing unwraps and normalize()s; exactly one active mark scrolled into view on query and cycle | ✓ VERIFIED | `#resetSearch clears...`; UAT U-05 one active mark, U-10 body text identical after clear |
| 11 | D-05 Esc in a non-empty input clears and keeps the drawer; empty falls through; no other interceptor; guardEscape never preventDefaults | ✓ VERIFIED | `#Esc clears a non-empty search before the drawer guard` (one preventDefault/stopPropagation under the value check); UAT U-07: first Esc cleared and stayed open, second closed |
| 12 | D-06 shared logic on root/components/variants; query, count, marks, active index, TOC, observer reset on close/re-open; no viewer touched | ✓ VERIFIED | `#torn down before every open`, `#torn down on close`; UAT U-08 reset, U-09 identical on components.html and yumeroom variants, U-12 viewer state unchanged (open flex, same iframe src, same hash) |
| 13 | Successor pin: accent allowlist replaces the Phase 13 assertion, both selectors present; 4-size/2-weight pin passes | ✓ VERIFIED | `#accent allowlisted`: exactly `.reader-toc-link[aria-current="location"]` and `.reader-body mark[data-reader-match]` carry var(--accent); `#type scale is exactly 32/16/14/12px and 400/600 weights` passes |
| 14 | Acceptance: 23 pages regenerate, JSON artifacts byte-identical, baseline refreshed truthfully, suite green | ✓ VERIFIED | `git diff --name-only -- "*.html"` after generate named exactly the 23 reader pages; `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` exit 0; fixture diff is hashes+provenance only; `node --test` 445 tests, 443 pass, 2 expected skips, 0 fail |
| 15 | UI empty: empty/whitespace query idle, TOC N=0 omitted, empty README keeps Phase 13 state with search hidden | ✓ VERIFIED | `readerMatchRanges`/`readerMatchLabel` empty rows; `searchRow.hidden = state !== "content"`; `#three states, DOM-built copy...` unchanged |
| 16 | UI loading: no skeleton/spinner/debounce - synchronous local DOM | ✓ VERIFIED | Source contains no loading UI; search/TOC run synchronously in openReader |
| 17 | UI error: no-match shows `No matches` without error styling or aria-invalid; missing README keeps `README not found` with controls hidden | ✓ VERIFIED | UAT U-06; `#failure copy is textContent-built...`; no aria-invalid anywhere (`aria-invalid` absent from the core) |
| 18 | UI partial: whitespace query idle, matches never span text nodes, level skip nests, empty heading label falls back to id | ✓ VERIFIED | Helper tables (`readerTocNest` h2->h4, `readerTocEntries` empty text); per-text-node marking by construction |
| 19 | UI zero-one-many: TOC 0 omitted / 1 open / many open <=10 closed above; search 0 disabled / 1 `1 match` stays / many wrap | ✓ VERIFIED | UAT open-rule sweep + U-05/U-06; `readerStepIndex(0,1,1) === 0` |
| 20 | Backstop: 320px with a 40-entry TOC, long unbroken label, long query and a wrapping mark - search row one line, no horizontal scroll, nothing clipped | ✓ VERIFIED | Synthetic stress fixture (injected in the browser session only): 40 entries, page 320/320, body 305/305, row 49px one line, 205-char label wraps (textOverflow clip, height 155px), 200-char query in the input; a 120-char matched mark wrapped (height 117px, 2 wrapped marks) with no page overflow |
| 21 | Backstop: longest corpus heading, 200-char query, long unbroken URL in a matched paragraph render fully at 320px and desktop | ✓ VERIFIED | 111-char corpus heading and 205-char synthetic heading render fully at 320px; long URL text matched and wrapped; desktop 1280/1280 with a 49px row |

**Score:** 21/21 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/reader.mjs` | TOC/search/mark CSS, search row, TOC/IO/search/Esc/teardown logic, six exported helpers | ✓ EXISTS + SUBSTANTIVE | All exports present; `new Function(READER_CORE_JS)` parses in tests |
| `scripts/lib/reader.test.mjs` | Helper tables and core/CSS invariants | ✓ EXISTS + SUBSTANTIVE | 56 tests in the file, all pass |
| `scripts/lib/byte-baseline.test.mjs` | Truthful Phase 23 provenance, no stale v1.3 claim | ✓ EXISTS + SUBSTANTIVE | Neutral titles; provenance names the concurrent tree and the hero-hunk exception |
| `scripts/lib/fixtures/artifact-baseline.json` | Reviewed refresh | ✓ EXISTS + SUBSTANTIVE | 24 paths + indexHtml + newArtifacts; diff is hashes and provenance only |
| 23 reader pages | Regenerated only by the CLI | ✓ EXISTS + SUBSTANTIVE | 22 committed (`84ffd6d`); `index.html` regenerated on disk but deliberately unstaged (concurrent phase owns its extra README paragraph) |

**Artifacts:** 5/5 verified

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `readerTocEntries` | markdown heading ids | h2-h4 id + textContent from the clone | ✓ WIRED | slugger ids already unique; no re-parse |
| `.reader-toc-link` | body section click handler | `routeUrl` href -> `parseHash` -> `replaceEntry` | ✓ WIRED | UAT history length unchanged; single replace writer |
| `mark[data-reader-match]` | cloned drawer DOM | TreeWalker + createElement/textContent | ✓ WIRED | U-10 template untouched |
| `READER_CORE_JS` | root, components, variants | one shared constant | ✓ WIRED | U-09 identical behaviour on all three page types |
| regenerated pages | `scripts/lib/reader.mjs` | `node scripts/catalog.mjs generate` | ✓ WIRED | `generate --check` up to date |

**Wiring:** 5/5 connections verified

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|--------------------|--------|
| TOC list | `entries`/`tocHeadings` | cloned h2-h4 elements | yes - real heading ids and text | ✓ FLOWING |
| active entry | IO geometry (`getBoundingClientRect`) | live scroll container | yes - UAT showed it change with scroll | ✓ FLOWING |
| marks | `readerMatchRanges(node.nodeValue, searchInput.value)` | cloned text nodes | yes - 111 real matches in the root README | ✓ FLOWING |
| count status | `readerMatchLabel(query, marks.length)` | mark count | yes - count always equal to marks | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Reader suite | `node --test scripts/lib/reader.test.mjs` | 56 tests, 56 pass, 0 fail | ✓ PASS |
| Baseline suite | `node --test scripts/lib/byte-baseline.test.mjs` | 5 tests, 4 pass, 1 expected skip, 0 fail | ✓ PASS |
| Full suite | `node --test` | 445 tests, 443 pass, 2 expected skips, 0 fail | ✓ PASS |
| Strict validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings | ✓ PASS |
| Artifact drift | `node scripts/catalog.mjs generate --check` | 26 artifacts up to date | ✓ PASS |
| Envelopes | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | exit 0 | ✓ PASS |
| Browser UAT U-01..U-13 | Playwright over 127.0.0.1 | all rows pass (see 23-01-SUMMARY.md) | ✓ PASS |

### Probe Execution

No probes declared in the plan.

## Requirements Coverage

| Requirement | Status | Blocking Issue |
|-------------|--------|----------------|
| READ-04: A table-of-contents nav inside the drawer for long READMEs | ✓ SATISFIED | - |
| READ-05: Search within the opened README | ✓ SATISFIED | - |

**Coverage:** 2/2 requirements satisfied

## Anti-Patterns Found

| File | Pattern | Severity | Impact |
|------|---------|----------|--------|
| `scripts/lib/reader.mjs` | Active entry only updates on IO delivery (sparse-heading jumps can briefly show none) | ℹ️ Info | Inherent to the locked IO design; the contract allows "else none" |
| `scripts/lib/reader.mjs` | Body `scrollTop` is retained when switching READMEs | ℹ️ Info | Pre-existing Phase 13 behaviour, unchanged by this plan |

**Anti-patterns:** 2 found (0 blockers, 0 warnings, 2 infos)

## Human Verification Required

None - all verifiable items checked programmatically, including the two visual backstops over a real browser (with a disclosed synthetic stress fixture for the 40-entry TOC and wrapping-mark cases).

## Gaps Summary

**No gaps found.** Phase goal achieved. Ready to proceed.

Residual bookkeeping for the consolidated run: `index.html` still carries the regenerated reader script plus another phase's README paragraph, so it was not staged here; the byte baseline may be re-pinned once after that final regeneration.

## Verification Metadata

**Verification approach:** Goal-backward (must_haves from 23-01-PLAN.md frontmatter)
**Must-haves source:** 23-01-PLAN.md
**Automated checks:** 7 passed, 0 failed
**Human checks required:** 0
**Total verification time:** ~30 min (execution included)

---
*Verified: 2026-12-08T03:55:00Z*
*Verifier: inline verification (no gsd-verifier subagent dispatch available in this runtime)*
