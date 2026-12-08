---
phase: 30-v2-0-acceptance
verified: 2026-12-08T06:55:00Z
status: passed
score: 27/27 must-haves verified
behavior_unverified: 0
overrides_applied: 0
---

# Phase 30: v2.0 Acceptance Verification Report

**Phase Goal:** v2.0 is accepted on evidence - the full gate is green, every v2.0 feature journey observed in a browser over plain HTTP, the byte baseline honestly re-recorded with determinism proven, and the close ready for the milestone audit.
**Verified:** 2026-12-08T06:55:00Z
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | 30-01: double `generate` is byte-identical | ✓ VERIFIED | `p30-double-generate.cjs`: run 1 vs initial **26/26 identical**, run 2 vs run 1 **26/26 identical**, run 2 vs initial **26/26 identical**; `git status` showed no artifact modified |
| 2 | 30-01: shuffled key order renders identical bytes | ✓ VERIFIED | `byte-baseline.test.mjs:153-163` reverses `manifest.mockups` and every entry's key order, asserts the path list and all 26 renders equal the baseline; the themes.json reversal, double render and LF-only assertions remain; test passes |
| 3 | 30-01: D-02 fixture re-recorded at the v2.0 head only through `KD_RECORD_BASELINE=1`; reviewed diff has no changed artifact hash and no changed indexHtml hash; sourceCommit advances; exception and newArtifacts intact | ✓ VERIFIED | Reviewed diff: `sourceCommit` 2bb28d5 → c256479 + one `recordedFrom` sentence; automated guard printed `fixture diff is sourceCommit-only (plus recordedFrom text)`; zero 64-hex hash lines; `exceptionHunk`/`newArtifacts` absent from the diff |
| 4 | 30-01: the full gate recorded on the final tree (0/0, 26/26, 515 tests 513 pass 2 skips 0 fail) | ✓ VERIFIED | Post-record gate: validate 0 errors/0 warnings, generate --check 26 artifacts, `node --test scripts/lib/` 515 tests 513 pass 2 skipped 0 fail |
| 5 | 30-01: a failed gate is a repair, never a silent pass | ✓ VERIFIED | No gate failed; every count in 30-01-SUMMARY is quoted with its command |
| 6 | 30-02: D-01 12-row matrix with page/action/expected/observed/JS-off/console/result | ✓ VERIFIED | 30-02-SUMMARY: rows **U1, U2, U3, U4, U5, U6, U7, U8, U9, U10, U11a, U11b** - 12/12 PASS |
| 7 | 30-02: plain HTTP only, throwaway 127.0.0.1 server, never file:// | ✓ VERIFIED | Harness record: `node %TEMP%\opencode\p30-server.cjs <root> 8123`, `Cache-Control: no-store`, origin `http://127.0.0.1:8123` |
| 8 | 30-02: console-clean column for index/components/theme-preview/one variants/llms.txt, warnings verbatim | ✓ VERIFIED | Sweep: all five page families **zero messages**; the first favicon 404 is quoted verbatim with its harness resolution |
| 9 | 30-02: JS-off column from a real scripting-disabled context | ✓ VERIFIED | `newContext({ javaScriptEnabled: false })`: components **244/244 records, #filter-bar hidden**; theme-preview baked **imperial_ui**, `#theme-select` hidden via wrapper, `#editor` hidden, 8 baked rows; index README + forward links navigate |
| 10 | 30-02: U1 reference comparison | ✓ VERIFIED | gundam image 1024x1024 natural rendered **1024x1024** with alt/aria-label; wipeout **1100x620 <= 1920x1080**, 4 clip cuts, **12/12 targets HTTP 200** |
| 11 | 30-02: U2 llms.txt targets | ✓ VERIFIED | llms.txt **200 text/plain**; README.md, catalogue.json, components.json, components.html, theme-preview.html all **200** with correct content types |
| 12 | 30-02: U3 contrast badges | ✓ VERIFIED | **8** MATRIX-ordered rows; imperial vs gundam ratios fully rewritten (17.00→18.58 etc.), hash `#theme/gundam_ui` |
| 13 | 30-02: U4 drawer TOC/search | ✓ VERIFIED | **11** nested TOC entries (depths 3/5), **3** marks with "3 matches", cycle **0→1→2→1**, Esc clears then dismisses |
| 14 | 30-02: U5 token editor | ✓ VERIFIED | Inline `--kd-background: #123456`, ratio **18.58→1.46**, class pass→fail; reset restores; export JSON+CSS show the edit; aria-invalid **true** on invalid, cleared on valid |
| 15 | 30-02: U6 markdown constructs | ✓ VERIFIED | Table renders; **5 fences with 0 links inside**; **19 token-like inline code spans, 0 inside a link**; nested emphasis and HTML block have no corpus instance - recorded as such with their unit-test coverage (never claimed) |
| 16 | 30-02: U7 URL-synced filter | ✓ VERIFIED | `?q=contrast&theme=gundam_ui&status=matched` order; reload restores; Back/Forward re-apply with **history.length 13 unchanged**; count = visible rows (31/31); README hash coexists with `?q=inventory` |
| 17 | 30-02: U8 prompt helper output | ✓ VERIFIED | CLI output recorded verbatim (matches README.md:74-75); drawer search finds the example (**3 matches**) |
| 18 | 30-02: U9 root forward link | ✓ VERIFIED | `.forward-main` → components.html (clicked); `.forward-json a` → components.json **200 application/json, parses** (schemaVersion, baseUrl, counts, coverage, components); both hrefs present JS-off |
| 19 | 30-02: U10 tap targets on all 24 pages at 320x720 (minima) | ✓ VERIFIED | 24/24: scrollWidth **305**, max chrome right **289**; `.back` **129.83x44**, tops **[16]**, margins **0**; `.kit-back` **273x44**; `.variants` **36.27x24**; Rule B **>= 24** tall each; `#theme-select` **48**; `.ns-list a` JS-off 67 links min **24** |
| 20 | 30-02: U11a/U11b carried drawer backstops | ✓ VERIFIED | U11a: documentElement **320 = clientWidth**, 3 tables scroll inside the drawer (`overflow-x: auto`). U11b: titles **172 < 566** and **187 < 364** with ellipsis, full text in DOM, no uncontained overflow |
| 21 | 30-02: a failed row is a repair, never a silent pass; a tool failure is recorded FAILED | ✓ VERIFIED | No row failed. The only tooling artifact (favicon 404) is recorded verbatim and resolved in the harness; U6's corpus-absent sub-checks are named, not inferred |
| 22 | 30-03: four ROADMAP criteria each with a verdict and a concrete evidence pointer | ✓ VERIFIED | 30-03-SUMMARY acceptance table: SC1 gate table + 30-01; SC2 U1-U11b + console sweep; SC3 fixture diff + determinism proofs; SC4 traceability + close inputs - all PASS |
| 23 | 30-03: 10 v2.0 requirement ids traced with phase, status and evidence pointer, plus polish 28/29 | ✓ VERIFIED | Traceability table: CATL-13, CATL-18 (21), CATL-16, THEME-15 (22), READ-04, READ-05 (23), THEME-14 (24), REND-04 (25), CATL-22 (26), WORK-12 (27) = **10/10**; 28 and 29 listed with no id |
| 24 | 30-03: every open item disposed | ✓ VERIFIED | 26 backstops → U11a/U11b with the 200% zoom half recorded as debt; 27 gap → closed by 28; 22 INFO notes from 21/22/25/27/28/29 → tech_debt; missing v2.0 SECURITY records → accepted debt; 2 host skips noted |
| 25 | 30-03: D-04 close inputs readied, audit NOT run, shared files NOT edited | ✓ VERIFIED | Close-input texts for PROJECT/MILESTONES/STATE in the SUMMARY; `git diff --exit-code -- .planning/PROJECT.md .planning/MILESTONES.md .planning/STATE.md` exit 0; no MILESTONE-AUDIT file written |
| 26 | 30-03: the final gate re-run matches 30-01 exactly | ✓ VERIFIED | validate 0/0, generate --check 26/26, 515 tests 513 pass 2 skips 0 fail - identical to 30-01's record |
| 27 | 30-03: the SUMMARY ends with one verdict paragraph naming anything left as tech debt | ✓ VERIFIED | Verdict paragraph present at the end, naming the zoom debt, INFO notes, SECURITY records, CATL-14/THEME-13 and the publishing steps |

**Score:** 27/27 truths verified (0 present, behavior-unverified)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `.planning/phases/30-v2-0-acceptance/30-01-SUMMARY.md` | gate table, hash proofs, reviewed diff; contains `sourceCommit` | ✓ VERIFIED | All four sections present |
| `scripts/lib/byte-baseline.test.mjs` | Phase 30 note + reversed-manifest assertions; contains `KD_RECORD_BASELINE` | ✓ VERIFIED | Header, recordedFrom sentence, assertions at 153-163 |
| `scripts/lib/fixtures/artifact-baseline.json` | v2.0-head re-record; contains `indexHtml` | ✓ VERIFIED | sourceCommit c256479, hashes unchanged |
| `.planning/phases/30-v2-0-acceptance/30-02-SUMMARY.md` | 12-row matrix + harness/JS-off/console records; contains `U1` | ✓ VERIFIED | 12 rows, harness record, JS-off table, console table |
| `.planning/phases/30-v2-0-acceptance/30-03-SUMMARY.md` | acceptance table, traceability, dispositions, close inputs; contains `CATL-13` | ✓ VERIFIED | All sections, ending with the verdict |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/lib/byte-baseline.test.mjs` | `scripts/lib/fixtures/artifact-baseline.json` | `KD_RECORD_BASELINE=1` re-hashes every pinned artifact from disk | ✓ WIRED | Recorder ran (5 pass with the env var); normal run skips it |
| `mockups.json` | the 26 artifacts | `expectedArtifacts` sorts by `order` | ✓ WIRED | Reversed array renders 26/26 identical |
| the running HTTP server | the 26 committed artifacts | Playwright navigates 127.0.0.1 URLs | ✓ WIRED | 24 pages measured, 5 families console-swept, all 200 |
| `30-02-SUMMARY.md` | `.planning/phases/{21..29}` | each row names its feature phase | ✓ WIRED | Rows carry their phase (U1→21 … U10→29) |
| `30-03-SUMMARY.md` | `30-01-SUMMARY.md`, `30-02-SUMMARY.md`, `REQUIREMENTS.md` | SC1/SC3 cite 30-01, SC2 cites 30-02 by id, the traceability mirrors REQUIREMENTS | ✓ WIRED | All pointers resolve |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Project rules | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings | ✓ PASS |
| Artifact gate | `node scripts/catalog.mjs generate --check` | 26 artifacts up to date | ✓ PASS |
| Full suite | `node --test scripts/lib/` | 515 tests, 513 pass, 2 skipped, 0 fail | ✓ PASS |
| Byte baseline | `node --test scripts/lib/byte-baseline.test.mjs` | 5 tests, 4 pass, 1 guarded skip, 0 fail | ✓ PASS |
| Shared-rule pin | `node --test scripts/lib/reader.test.mjs` | 63 pass, 0 fail | ✓ PASS |
| Prompt helper | `node scripts/prompt.mjs --subject "a sleep tracker" --density consumer` | exact README example output | ✓ PASS |
| Browser UAT | Chromium 158.0.8127.108 over `127.0.0.1:8123`, 12 rows | 12/12 PASS | ✓ PASS |

### Probe Execution

Not applicable: the phase declares no probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| (none) | - | No requirement IDs are mapped to this phase (ROADMAP: milestone acceptance); no orphans | ✓ N/A | `requirements: []` in all three plans; 30-03 traces the 10 v2.0 ids to their own phases |

### Anti-Patterns Found

None. The changed source files carry no TBD/FIXME/XXX/TODO/HACK markers, no empty implementations and no dead code; the only markers in the corpus are legitimate HTML input placeholders.

### Human Verification Required

None blocking. One recorded debt: the 200% zoom half of 26-VERIFICATION's overflow backstop was not re-observed (the harness has no real browser-zoom primitive); the 320px geometry was measured in U11a and the reason is recorded in 30-03-SUMMARY.

### Gaps Summary

No gaps. All three plans' must-haves hold on observed evidence: the gate is green, every UAT row carries an observed value, the byte baseline moved by `sourceCommit` only with determinism proven twice over, and the acceptance record readies the audit without touching the shared close files.

---

_Verified: 2026-12-08T06:55:00Z_
_Verifier: SubQ Savant (gsd-verifier equivalent, inline - no Agent tool in this runtime)_
