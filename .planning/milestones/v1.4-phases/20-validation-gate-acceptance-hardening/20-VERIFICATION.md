---
phase: 20-validation-gate-acceptance-hardening
verified: 2026-12-08T03:58:00Z
status: passed
score: 31/31 must-haves verified
behavior_unverified: 0
overrides_applied: 0
gaps: []
human_verification: []
---

# Phase 20: Validation Gate & Acceptance Hardening Verification Report

**Phase Goal:** The theme checks are a blocking gate in `validate --strict`, and the milestone is accepted by determinism, byte-regression and browser UAT evidence rather than by unit tests alone.
**Verified:** 2026-12-08
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Four error-level theme codes with the exact names, no warn-level theme finding | ✓ VERIFIED | `validate.mjs` `collectThemeFindings` emits only `finding('error', ...)`; the THEME table asserts every code; `validate --strict` is clean with 21 themes |
| 2 | THEME-01 names theme + token (grammar, exact set, banned char) | ✓ VERIFIED | Test "THEME-01 names the theme and token for a bad radius, a 3-digit hex and a banned character" (3 rows, each message matched against theme and token) |
| 3 | THEME-02 names the offending key (missing, extra, non-live default) | ✓ VERIFIED | Test "THEME-02 names a missing key, an extra key and a non-live defaultTheme" (one finding per case, key in the message) |
| 4 | THEME-03 names theme, pair and 2-decimal ratio | ✓ VERIFIED | Test "THEME-03 names the pair and the measured ratio" (`text-on-background`, `1:1`) |
| 5 | THEME-04 names theme + pair and carries the engine sub-code | ✓ VERIFIED | Test "THEME-04 carries the exemption family with the engine sub-code" (`[exemption-stale]`, `[exemption-ratio]`) |
| 6 | Findings are plain objects through the existing array; `--json` keeps `{ok, summary, findings}` | ✓ VERIFIED | CLI test parses `validate --json` on a corrupted tree: `ok:false`, `summary.themesChecked=1`, typed `{level, code, message}` findings |
| 7 | Checks run once after manifest/disk parity in fixed bucket order | ✓ VERIFIED | `collectFindings` calls `checkThemes` immediately after `checkManifestEntries`; ordering test asserts THEME-01 < THEME-02 < THEME-03 < THEME-04 in one call |
| 8 | `validate --strict` fails on a bad token, set mismatch and contrast failure without generate | ✓ VERIFIED | Each corruption is produced through `collectFindings` (disk pass) in the table; `validate --strict` on the real tree is clean |
| 9 | Absent themes.json: no theme findings, themesChecked 0 | ✓ VERIFIED | Test "a tree without themes.json reports no theme findings"; the validate suite's fixture trees stay theme-free |
| 10 | Malformed themes.json: one THEME-01, never a throw | ✓ VERIFIED | Test "a malformed themes.json is one THEME-01 finding, never a throw" (`collectFindings` resolves) |
| 11 | Missing/extra token: THEME-01 naming the theme; first bad token only | ✓ VERIFIED | `validateTheme` exact-set and TOKEN_KEYS order are engine-owned; THEME-01 rows reach the first failure per theme |
| 12 | Empty themes object or extra top-level keys: THEME-01 from the envelope | ✓ VERIFIED | `loadThemes` → `validateThemeShape` throws `theme-schema`, mapped to one THEME-01 in `checkThemes` |
| 13 | Multiple failing contrast pairs: one THEME-03 per pair in MATRIX order | ✓ VERIFIED | `checkContrast` iterates `MATRIX`; the white-on-white row records two THEME-03 findings with `text-on-background` first |
| 14 | Successor pins 26 artifacts / 24 pages with the theme-preview branch intact | ✓ VERIFIED | "successor pins: 26 artifacts, 24 HTML pages, theme-preview is the only new artifact"; the existing cross-page invariant keeps theme-preview at 2 classic scripts / 0 templates |
| 15 | No existing pin deleted or loosened | ✓ VERIFIED | Diff over the phase touches no pin assertion except the additive successor suite; 362 tests (348 baseline + 14) |
| 16 | Fixture records 24 SHA-256 hashes of the exact committed bytes | ✓ VERIFIED | `fixtures/v13-artifact-baseline.json` has 24 entries; the acceptance test re-hashes with `readFile` and matches every one |
| 17 | index.html is the single exception: exact hunk once, removing it reproduces the baseline hash | ✓ VERIFIED | "index.html differs only by the hero hunk": one occurrence, reconstructed hash `1c47e383…e5ed7c`, current hash differs. Independently cross-checked against `git cat-file blob 3dc745e^:index.html` (same hash) |
| 18 | theme-preview.html is the only new artifact; baseline map has exactly 24 entries | ✓ VERIFIED | Successor test asserts presence in the expected set, absence from the baseline, length 24 and `newArtifacts === ['theme-preview.html']` |
| 19 | Hashes committed bytes with readFile, never git hash-object; rendered equals committed | ✓ VERIFIED | Test code hashes `readFile` buffers and asserts `render(manifest) === committed` per path; no git hashing anywhere |
| 20 | Double render is byte-identical; fully reversed themes.json renders identically | ✓ VERIFIED | "determinism: double render, shuffled key order and LF-only output" over all 26 artifacts (envelope, theme map and every token object reversed) |
| 21 | BOM+CRLF loads to the same object and renders identical bytes; exactly one leading U+FEFF | ✓ VERIFIED | "determinism: LF, CRLF and BOM+CRLF themes.json load and render identically" + interior-BOM rejection; `loadThemes` strips only at index 0 |
| 22 | Fixture documents provenance and refresh; normal runs never write it | ✓ VERIFIED | Fixture carries `sourceCommit`, `recordedFrom`, `refresh`; recorder skipped unless `KD_RECORD_BASELINE=1`; fixture mtime unchanged on a normal run |
| 23 | Ten Phase 19 D-08 rows re-run and recorded page/action/expected/observed | ✓ VERIFIED | 20-03-SUMMARY matrix rows 1-10, all observed values, 10/10 pass |
| 24 | 320 px row records scrollWidth ≤ innerWidth, wrapping, select inside viewport | ✓ VERIFIED | `320 / 305 / wrap / 90px / select 16..289` for the initial and the longest title |
| 25 | file:// row records throw vs success, visual switch, no uncaught error | ✓ VERIFIED | Two switches applied; `pushState ok:true` both times; 0 page errors, 0 console errors |
| 26 | JS-off row uses a real disabled context; baked default, hidden control, noscript | ✓ VERIFIED | `javaScriptEnabled:false`: `imperial_ui`, select/label hidden, control `hidden`, exact noscript copy visible, back link works |
| 27 | color-scheme row records html + select in light and dark | ✓ VERIFIED | light: `light`/`light`; dark: `dark`/`dark`; popup opened by click, dismissed with Escape |
| 28 | Filmstrip cold-loads 3 themes with JS on; every frame matches theme and background | ✓ VERIFIED | imperial_ui 12 frames, gundam_ui 4, blueprint_cad_ui 5 - each 1 distinct theme/token/bg, 0 violations; measured pick: blueprint 5.24 is the highest dark minimum ratio |
| 29 | Captures under `.planning/ui-reviews/`, gitignored, results in SUMMARY | ✓ VERIFIED | Three PNGs written; `git check-ignore` matches `.gitignore:21`; `git status --short` shows no capture; SUMMARY records each |
| 30 | Per-theme spot check recorded if performed | ✓ VERIFIED | Performed: 21 themes, 147 colour swatches vs themes.json, 0 mismatches |
| 31 | Acceptance recorded per ROADMAP criterion with an evidence pointer | ✓ VERIFIED | Five-row acceptance table in 20-03-SUMMARY, each pointer to a test, fixture entry, UAT row or command |

**Score:** 31/31 truths verified (0 present, behavior-unverified)

### Deferred Items

None. (The per-theme spot check was a nice-to-have and was performed.)

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/validate.mjs` | `collectThemeFindings` + `checkThemes` + `summary.themesChecked` | ✓ VERIFIED | Exported mapper, disk pass wired after manifest parity, summary counter printed by the CLI |
| `scripts/lib/themes.mjs` | Exported `liveThemeFolders`; leading-BOM strip in `loadThemes` | ✓ VERIFIED | One predicate, one normalisation at the loader boundary |
| `scripts/lib/validate.test.mjs` | THEME-01..04 table, ordering, absent file, no-throw, CLI | ✓ VERIFIED | 32 tests (was 23), all pass |
| `scripts/lib/fixtures/v13-artifact-baseline.json` | 24 hashes, index exception, new-artifact list, provenance, refresh | ✓ VERIFIED | 40 lines; index baseline equals the v1.3 git blob |
| `scripts/lib/byte-baseline.test.mjs` | Guarded recorder, successor pins, byte regression, index exception, determinism | ✓ VERIFIED | 5 tests: 4 pass, 1 skip (recorder) on a normal run |
| `scripts/lib/themes.test.mjs` | BOM+CRLF determinism pin | ✓ VERIFIED | Existing CRLF test extended in place, 28 tests pass |
| `.gitignore` | `.planning/ui-reviews/` | ✓ VERIFIED | One rule under GSD local state |
| `20-03-SUMMARY.md` | UAT matrix, filmstrip, spot check, gate table, verdict | ✓ VERIFIED | Committed at `bb31819` |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| `validate.mjs` | `themes.mjs` | `loadThemes`, `liveThemeFolders`, `validateTheme`, `checkContrast` imports | ✓ WIRED | No check re-implemented; no second live-theme filter |
| `collectFindings` | `scripts/catalog.mjs` | findings array and `--strict` exit code | ✓ WIRED | `validate --strict` exit 0; CLI test observes exit 1 on corruption |
| `liveThemeFolders` | `mockups.json` | `status !== seed && pages.length > 0`, order then bytewise folder | ✓ WIRED | Engine predicate, reused as-is |
| `byte-baseline.test.mjs` | the fixture | `readFile` hashes; write only under `KD_RECORD_BASELINE=1` | ✓ WIRED | Recorded once, then read-only |
| `loadThemes` | `themes.json` | one leading U+FEFF strip before `JSON.parse` | ✓ WIRED | BOM+CRLF test |
| UAT rows | `theme-preview.html` | HTTP server over the repo, `file://` and a JS-disabled context | ✓ WIRED | 40,795-byte final artifact, unchanged |
| Filmstrip frames | `themes.json` | per-frame `data-theme`, `--kd-background` and body background | ✓ WIRED | Every frame asserted; no-hash control proves non-vacuity |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `collectThemeFindings` | `themeFile.themes[key]` | `loadThemes` of the real `themes.json` | Yes (21 live themes) | ✓ FLOWING |
| Filmstrip sampler | `window.__frames` | `documentElement` attribute + computed styles per rAF | Yes (12/4/5 frames, control 7) | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Full suite | `node --test` | 362 tests, 360 pass, 2 skips (host symlink, recorder), 0 fail | ✓ PASS |
| Strict validation | `node scripts/catalog.mjs validate --strict` | exit 0, 0 errors, 0 warnings, `themes 21 checked` | ✓ PASS |
| Artifact drift | `node scripts/catalog.mjs generate --check` | exit 0, 26 artifacts up to date | ✓ PASS |
| Byte regression | `node --test scripts/lib/byte-baseline.test.mjs` | 24/24 hashes match; index exception reconstructs `1c47e3…ed7c` | ✓ PASS |
| Source JSON frozen | `git diff --exit-code -- catalogue.json components.json mockups.json themes.json` | exit 0 | ✓ PASS |
| No artifact changed | `git diff --name-only -- "*.html" "*.json"` | empty | ✓ PASS |
| Browser UAT | 10 rows in 20-03-SUMMARY | 10/10 pass | ✓ PASS |
| Filmstrip | 3 themes + control | 0 violations | ✓ PASS |
| Spot check | 21 themes × 7 swatches | 147/147 match | ✓ PASS |

### Probe Execution

Not applicable - the phase declares no probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| THEME-10 | 20-01, 20-02, 20-03 | `validate --strict` runs the same theme checks before generate | ✓ SATISFIED | Every clause maps to a verified truth above; marked Complete in REQUIREMENTS.md |

No orphaned requirements: THEME-10 is the only requirement mapped to Phase 20.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| - | - | No TODO/FIXME/XXX/HACK/placeholder markers in the phase's source changes; no warn-level theme finding exists by design; `CONTRAST_EXEMPTIONS` remains the documented empty shrinking budget | INFO | None |

### Code Review Gate

Self-review of the phase diff (`2c21d90..HEAD`, scripts + .gitignore):

- **Critical:** 0
- **Warning:** 0
- **Info (1):** `themes.test.mjs` - the first loop iteration of the BOM test compares the LF load to itself; harmless, kept for a uniform loop. No action.

No critical or warning finding required a fix.

### Human Verification Required

None - every must-have is a Node module contract or a browser observation executed in Chromium during this run.

### Gaps Summary

No gaps. The theme engine is a blocking validate gate with named, measured findings in a fixed order; determinism is pinned for repeat renders, fully shuffled key order and BOM/CRLF input; the committed SHA-256 baseline proves the 24 pre-existing artifacts are the v1.3 bytes and index.html differs only by its hero line; and the browser evidence (10 UAT rows, 3-theme filmstrip with a non-vacuous control, 21-theme spot check) accepts the milestone.

### Notes

- Executed inline and sequentially (waves 1 → 2 → 3) because this runtime exposes no subagent dispatch; every plan's tasks ran in dependency order on the main working tree.
- `--no-transition` was honoured: no phase completion/transition and no milestone audit/complete/cleanup ran, and ROADMAP/STATE bookkeeping was left to the orchestrator. REQUIREMENTS.md THEME-10 was marked complete as the normal plan close-out.
- `verification.fingerprint`/`covered_files` are not available from the installed `gsd-sdk`, so status and score are hand-recorded from the evidence above.
- Suite grew from 348 to 362 (+9 validate gate, +5 acceptance; the BOM pin extended the existing CRLF test in place). Two skips are expected: the host symlink-permission test and the guarded baseline recorder.

---

_Verified: 2026-12-08_
_Verifier: SubQ Savant 1.4 (inline, gsd-verifier contract)_
