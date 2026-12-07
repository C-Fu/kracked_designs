---
phase: 17-the-21-authored-theme-definitions
verified: 2026-12-07T17:05:00Z
status: passed
score: 12/12 must-haves verified
behavior_unverified: 0
overrides_applied: 0
gaps: []
human_verification: []
---

# Phase 17: The 21 Authored Theme Definitions Verification Report

**Phase Goal:** Root `themes.json` defines all 21 live themes with exactly the 10 tokens each plus an explicit `defaultTheme`, every value passing the engine's grammars and the contrast matrix settled in Phase 16.
**Verified:** 2026-12-08
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | themes.json defines exactly the 21 catalogue-visible folders (`status !== 'seed' && pages.length > 0`), keyed by folder, in manifest order, with the seed absent | ✓ VERIFIED | Independent run: 21 keys, first `cyberpunk_ui`, last `cyberpunk_light_ui`; `Object.keys(themes)` deep-equals `themeEntries(manifest, file).map(e => e.key)`; `abstract_brutalist_ui` absent |
| 2 | An explicit `defaultTheme` key exists in the set and is a dark theme (D-02) | ✓ VERIFIED | `defaultTheme: imperial_ui`; present in the 21 keys; `colorSchemeFor(#040507)` = dark; the data suite's "default theme is a dark, legible pick" passes |
| 3 | Every theme carries exactly the 10 contract tokens and every value passes the per-token grammars | ✓ VERIFIED | `validateThemeFile(themesFile, realManifest)` does not throw; every theme's `Object.keys` equals `TOKEN_KEYS` exactly; the engine validates hex/radius/font grammars per token |
| 4 | Every theme passes all 8 contrast pairs with zero exemptions - no named exemption needed | ✓ VERIFIED | `checkContrast(key, tokens, { exemptions: [] })` returns `[]` for all 21 (0 failures); the suite asserts the same with an explicit empty exemption list |
| 5 | Light and dark are both represented with real radius and font-family spread (D-04) | ✓ VERIFIED | Measured: 7 light / 14 dark by the engine's luminance boundary; 6 distinct radii; 5 leading `fontSans` families; 4 leading `fontMono` families; 0 token-identical sets - all above the frozen minima (1/2/3/3/2) |
| 6 | No mockup HTML is edited and values are authored from mockup + README + palette evidence (D-01) | ✓ VERIFIED | `git log --name-only 858dc89..HEAD` lists only `themes.json`, `scripts/lib/themes.data.test.mjs` and `.planning/` files - no file under any mockup folder; each SUMMARY table row cites its README Colour Tokens / HTML hex / palette source |
| 7 | Each theme's rationale is recorded in the SUMMARY table, never inside themes.json (D-03) | ✓ VERIFIED | Exactly 21 theme rows in the `17-01-SUMMARY.md` rationale table (one per live theme); themes.json contains only `defaultTheme` + `themes` with the 10 tokens per theme |
| 8 | The shipped themes.json passes the engine's shape, coverage, grammar and contrast validation against the real mockups.json | ✓ VERIFIED | `node --test scripts/lib/themes.data.test.mjs`: "the shipped themes.json validates against the real manifest" passes (9/9 tests pass) |
| 9 | The D-04 spread gate is encoded as data and fails with a named finding when a minimum collapses | ✓ VERIFIED | `SPREAD_MINIMA` frozen with exactly the five minima; every assertion message is `spread gate: {criterion} {measured} < {minimum}`; measured values exceed all minima |
| 10 | A copy with one token removed/added/corrupted, or one theme extra/missing, fails naming the theme+token or key | ✓ VERIFIED | Five corruption rows in "a broken copy fails with a named finding" each assert `err instanceof ThemeError` plus message patterns (`gundam_ui`+`radius`, `gundam_ui`+`shadow`, `gundam_ui`+`background`, `gundam_ui`, `abstract_brutalist_ui`); drills mutate `structuredClone` only |
| 11 | themes.json is canonical deterministic bytes: LF, 2-space JSON, one trailing newline, manifest theme order, TOKEN_KEYS token order, lowercase hex | ✓ VERIFIED | "themes.json is canonical deterministic bytes" passes: no CR, no BOM, `JSON.stringify(JSON.parse(raw), null, 2) + '\n' === raw`, top-level `[defaultTheme, themes]`, themes in manifest order, token keys in TOKEN_KEYS order, colours already lowercase |
| 12 | The default theme is proven dark by background luminance (D-02) | ✓ VERIFIED | Same as truth 2: `colorSchemeFor` over `#040507` is dark; background relative luminance far below the 0.5 boundary |

**Score:** 12/12 truths verified (0 present, behavior-unverified)

### Deferred Items

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `themes.json` | 21 authored token sets + explicit `defaultTheme` | ✓ VERIFIED | Exists at repo root; 21 themes; canonical bytes; engine gate green |
| `scripts/lib/themes.data.test.mjs` | Real-file validation, spread gate, corruption drills, byte determinism | ✓ VERIFIED | 9 tests, all passing |
| `17-01-SUMMARY.md` | 21-row rationale table + default-theme rationale | ✓ VERIFIED | 21 theme rows, each naming concrete evidence; D-02 rationale paragraph present |
| `17-02-SUMMARY.md` | Data-suite outcome | ✓ VERIFIED | Frontmatter + coverage block; Self-Check PASSED |
| `17-REVIEW.md` / `17-REVIEW-DISPOSITION.md` | Code-review gate report and per-finding ledger | ✓ VERIFIED | 0 critical, 0 warning, 2 info (both deferred) |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| themes.json | mockups.json | exact coverage of the catalogue-visible predicate | ✓ WIRED | `validateThemeFile` passes against the real 22-entry manifest |
| themes.json | scripts/lib/themes.mjs | `validateThemeFile` + `checkContrast` | ✓ WIRED | Full engine gate run prints `themes.json valid: 21 themes, 0 exemptions needed` |
| themes.data.test.mjs | scripts/lib/themes.mjs | ESM named imports (`loadThemes`, `validateThemeFile`, `themeEntries`, `checkContrast`, `colorSchemeFor`, `TOKEN_KEYS`, `TOKEN_SPEC`, `ThemeError`) | ✓ WIRED | No contrast or coverage logic re-implemented |
| themes.data.test.mjs | themes.json + mockups.json | `loadThemes(root)` + `readFile` | ✓ WIRED | Module-scope load of the real files |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `themes.data.test.mjs` | `themesFile` | `loadThemes(root)` reading the committed themes.json | Yes (no fixture, no static fallback) | ✓ FLOWING |
| `themes.data.test.mjs` | `manifest` | committed mockups.json | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Data suite green | `node --test scripts/lib/themes.data.test.mjs` | 9 tests, 9 pass, 0 fail | ✓ PASS |
| Full scripts/lib suite | `node --test scripts/lib/` | 327 tests, 326 pass, 1 host skip, 0 fail | ✓ PASS |
| Full engine gate | plan 17-01 task 3 verify command | `themes.json valid: 21 themes, 0 exemptions needed` | ✓ PASS |
| Catalogue validation | `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings | ✓ PASS |
| Artifact drift | `node scripts/catalog.mjs generate --check` | 25 artifacts up to date; zero changes | ✓ PASS |
| No mockup edits | `git log --name-only 858dc89..HEAD` | only themes.json, the data test and .planning files | ✓ PASS |
| Regression gate | prior-phase suites via `node --test scripts/lib/` | every prior test file included, 0 regressions | ✓ PASS |

### Probe Execution

Not applicable - the phase declares no probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| THEME-08 | 17-01, 17-02 | A committed root `themes.json` defines all 21 live themes each with exactly the fixed 10-token schema plus an explicit `defaultTheme`; the engine rejects missing/extra tokens and invalid values via strict per-token grammars | ✓ SATISFIED | Every clause maps to a verified truth above; marked Complete in REQUIREMENTS.md |

No orphaned requirements: THEME-08 is the only requirement mapped to Phase 17.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| - | - | No TODO/FIXME/XXX/HACK markers and no placeholder values in `themes.json` or `themes.data.test.mjs` | - | None |

### Human Verification Required

None - every must-have is data or a Node test contract exercised by automated checks. Visual review of the themes belongs to Phase 18's kit and Phase 20's browser UAT by design (D-03).

### Gaps Summary

No gaps. The authored data covers exactly the 21 previewable folders in manifest order, passes every grammar and all eight contrast pairs with zero exemptions, spans both colour schemes with real radius/font spread, and its corruption drills each fail by name. The file's bytes are their own canonical serialization.

### Notes

- `verification.fingerprint` and `verification.status` are not available in the installed `gsd-sdk`/`gsd-tools` version on this machine, so `covered_files`/`covered_digest` are omitted rather than hand-written (same as Phase 16).
- The full suite grew from the 318-test baseline to 327 (9 new data tests), with the same single host symlink skip.
- `generate --check` stays green with zero artifact changes (25 artifacts): no page consumes themes.json yet.
- Code-review gate: REVIEW.md + REVIEW-DISPOSITION.md written; 2 Info findings deferred, no Critical/Warning.

---

_Verified: 2026-12-08_
_Verifier: SubQ Savant 1.4 (inline, gsd-verifier contract)_
