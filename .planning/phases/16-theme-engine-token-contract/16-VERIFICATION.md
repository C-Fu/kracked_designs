---
phase: 16-theme-engine-token-contract
verified: 2026-12-08T00:55:00Z
status: passed
score: 13/13 must-haves verified
behavior_unverified: 0
overrides_applied: 0
gaps: []
human_verification: []
---

# Phase 16: Theme Engine & Token Contract Verification Report

**Phase Goal:** A pure `scripts/lib/themes.mjs` engine owns the 10-token contract: exact-set validation, per-token grammars that make CSS injection impossible, a contrast gate over the kit's real usage matrix, manifest-ordered theme listing and deterministic `--kd-*` CSS rendering.
**Verified:** 2026-12-08
**Status:** passed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | The module exports the token keys, the validator, `themeEntries` and `renderThemeCss` | ✓ VERIFIED | Runtime import check: all 23 expected exports present (`TOKEN_KEYS`, `validateTheme`, `validateThemeShape`, `validateThemeFile`, `loadThemes`, `themeEntries`, `renderThemeCss`, `renderDeclarations`, `canonicalTokenValue`, `colorSchemeFor`, `MATRIX`, `ROLE_THRESHOLDS`, `CONTRAST_EXEMPTIONS`, `KIT_SECTIONS`, `KIT_USAGE`, `checkContrast`, `hexToRgb`, `relativeLuminance`, `contrastRatio`, `ThemeError`, `TOKEN_SPEC`, `CSS_VARS`, `GENERIC_FAMILIES`) |
| 2 | It imports nothing from the reader, catalogue renderer or page composer, and only the async loader touches disk | ✓ VERIFIED | Only imports are `node:fs/promises` and `node:path` (themes.mjs:13-14); `readFile` appears exactly once, at themes.mjs:511 inside `loadThemes` |
| 3 | Missing and extra tokens are rejected together by an error naming the theme and every offending token | ✓ VERIFIED | `validateTheme` exact-set check (themes.mjs:207-217); test "token exact set rejects a missing and an extra token together" asserts both `radius` and `shadow` in the message |
| 4 | Invalid per-token values are rejected with a named error naming theme + token (non-6-digit hex, bad radius, font without generic) | ✓ VERIFIED | Table-driven "colour grammar", "radius grammar boundaries", "font stack grammar boundaries" tests, each asserting `ThemeError` code, theme and token |
| 5 | Every banned character is rejected and adversarial values are rejected, never sanitised | ✓ VERIFIED | Shared ban before any grammar (themes.mjs:110-131, 180-194); "shared character ban rejects injection before any grammar" covers `;`, `}`, `</style>`, `url(`, `var(`, `expression(`, `@`, `\`, `!`, newline, plus `Inter; } body{display:none}` and `</style><script>` |
| 6 | themes.json is accepted only with exactly the catalogue-visible key set and an existing defaultTheme | ✓ VERIFIED | `validateThemeFile` (themes.mjs:465-501); tests "theme file coverage is exact against the real manifest" (21 themes), "names missing and extra keys", "defaultTheme must be a catalogue-visible theme" |
| 7 | The matrix is exactly the kit's pairs, bidirectional with `KIT_USAGE` (D-01) | ✓ VERIFIED | `MATRIX` has 8 unique pairs; "kit matrix is bidirectional" asserts set equality both ways, no duplicate section+pair, known sections only, and the seven-token union |
| 8 | Thresholds are per-role and a failing pair reports theme, pair, role, ratio and threshold (D-02) | ✓ VERIFIED | `ROLE_THRESHOLDS` + `minRatio` from role; "role thresholds: one pass and one fail case per role" asserts every MATRIX entry and injects matrix overrides at 4.48/4.5 and 3.03/2.85; "contrast check reports a failing pair..." asserts all five fields |
| 9 | Exemptions are named and measured, honoured only on exact matches, and a stale exemption is an error (D-03) | ✓ VERIFIED | `checkContrast` exemption loop (themes.mjs:356-415); "exemptions are honoured only on exact measured matches" covers honoured, ratio-mismatch, stale, unknown-pair, invalid and duplicate; "real exemption entries are well formed" |
| 10 | `themeEntries` is predicate-exact, manifest-ordered and never mutates the manifest | ✓ VERIFIED | themes.mjs:530-540 filters on a copy and sorts by order + bytewise folder; "theme entries are manifest ordered and predicate exact" (21, no seed), "re-order a reversed fake manifest without mutating it" (deep-equal before/after), tie-break and missing-theme tests |
| 11 | `renderThemeCss` emits a `:root` fallback plus one ordered `:root[data-theme]` block per theme using `--kd-*` names and luminance-derived `color-scheme` | ✓ VERIFIED | themes.mjs:576-601; "theme css structure" asserts 22 blocks, `:root` first, default block second, 10 `--kd-` lines + 1 color-scheme per block; "canonicalises hex and derives color-scheme" asserts dark for `#000000` and light for `#ffffff`; "validates before interpolating" covers bad default, quote/space keys and a `;}` token |
| 12 | Rendering twice, or from shuffled JSON key order, yields identical bytes | ✓ VERIFIED | "determinism: repeat and shuffled key order render byte-identically" (double render + reversed keys for every theme, no `\r`, single trailing newline, increasing block order); "CRLF and LF themes.json parse to the same object" |
| 13 | Table-driven fixtures cover every grammar boundary, exact-set rejection and one contrast pass/fail case per threshold | ✓ VERIFIED | 28-test suite in scripts/lib/themes.test.mjs: colour/radius/font tables, ban table, contrast golden values, role pass/fail table, exemption table, kit matrix, entries, CSS structure, determinism |

**Score:** 13/13 truths verified (0 present, behavior-unverified)

### Deferred Items

None.

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `scripts/lib/themes.mjs` | Engine: contract, validator, contrast, listing, rendering | ✓ VERIFIED | 601 lines; every promised export present at runtime |
| `scripts/lib/themes.test.mjs` | Table-driven fixtures | ✓ VERIFIED | 28 tests, all passing |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| themes.test.mjs | themes.mjs | ESM import | ✓ WIRED | Named imports used throughout |
| validateThemeFile | mockups.json | manifest parameter | ✓ WIRED | Tests pass the real 22-entry manifest |
| checkContrast | MATRIX | pair fg/bg lookup | ✓ WIRED | themes.mjs:342-355 |
| MATRIX | KIT_USAGE | pair id | ✓ WIRED | Bidirectional test asserts set equality |
| validateThemeFile | checkContrast | aggregated ThemeError | ✓ WIRED | themes.mjs:490-499; aggregation test |
| renderThemeCss | themeEntries | ordered entries + defaultTheme lookup | ✓ WIRED | themes.mjs:577-585 |
| renderThemeCss | validateTheme | re-assertion before interpolation | ✓ WIRED | themes.mjs:595 |
| renderDeclarations | CSS_VARS | TOKEN_KEYS order | ✓ WIRED | themes.mjs:557-559 |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `renderThemeCss` | `entries[].tokens` | themes.json object supplied by caller, validated per theme | Yes (no static fallback) | ✓ FLOWING |
| `themeEntries` | `entry.folder/title` | real mockups.json entries | Yes | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| All exports exist | `node -e "import('./scripts/lib/themes.mjs')..."` | `exports missing: none` | ✓ PASS |
| MATRIX integrity | same | 8 pairs, 8 unique, thresholds match roles | ✓ PASS |
| Clean theme yields no findings | same | `checkContrast clean: []` | ✓ PASS |
| Determinism tests pass | `node --test --test-name-pattern "determinism" scripts/lib/themes.test.mjs` | 2 tests, 2 pass | ✓ PASS |
| Full engine suite | `node --test scripts/lib/themes.test.mjs` | 28 tests, 28 pass | ✓ PASS |
| No regressions | `node --test scripts/lib/` | 318 tests, 317 pass, 1 host skip, 0 fail | ✓ PASS |

### Probe Execution

Not applicable - the phase declares no probes.

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| THEME-09 | 16-01, 16-02, 16-03 | Pure engine module exporting token keys, validator with contrast over the kit matrix and named measured exemptions, ordered theme list, declaration rendering and full deterministic theme CSS | ✓ SATISFIED | Every clause maps to a verified truth above; marked Complete in REQUIREMENTS.md |

No orphaned requirements: THEME-09 is the only requirement mapped to Phase 16.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| - | - | No TODO/FIXME/XXX/HACK/placeholder markers; the only empty constant is the documented shrinking exemption budget `CONTRAST_EXEMPTIONS = []` | - | None |

### Human Verification Required

None - every must-have is a Node module contract exercised by automated tests.

### Gaps Summary

No gaps. The engine is a pure leaf with a single async disk access, every value grammar is anchored and banned before matching, the contrast matrix is bidirectional with the kit contract, and rendering is byte-deterministic.

### Notes

- `verification.fingerprint` and `verification.status` are not available in the installed `gsd-sdk`/`gsd-tools` version on this machine, so `covered_files`/`covered_digest` are omitted rather than hand-written. The report was self-checked against the Step 9 decision tree manually.
- The full suite grew from the 290-test baseline to 318 (28 new engine tests), with the same single host symlink skip.
- `generate --check` remains green with zero artifact changes (25 artifacts) and `validate --strict` reports 0 errors, 0 warnings.

---

_Verified: 2026-12-08_
_Verifier: SubQ Savant 1.4 (inline, gsd-verifier contract)_
