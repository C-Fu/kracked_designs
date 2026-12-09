---
phase: 36-unified-vocabulary-migration
verified: 2026-12-09T09:22:25Z
status: passed
score: 5/5 must-haves verified
overrides_applied: 0
deferred:
  - truth: "Exactly one final KD_RECORD_BASELINE=1 re-record is made under the written attribution rule (every changed hash attributable; JSON entries unchanged; index exception updated)"
    addressed_in: "Phase 38"
    evidence: "ROADMAP Phase 38 success criterion 2: 'Exactly one KD_RECORD_BASELINE=1 re-record is made under the written attribution rule: every changed hash is attributable to a planned byte event, both JSON entries are unchanged, the index exception is updated...'; 38-CONTEXT D-01 defines the attribution table rule"
---

# Phase 36: Unified Vocabulary Migration Verification Report

**Phase Goal:** Every generated HTML artifact declares and uses only the theme engine's `--kd-*` vocabulary under the `pageTheme` policy, with the accent role split documented and enforced, and the migration landed as attributable, per-step self-consistent deltas.
**Verified:** 2026-12-09T09:22:25Z
**Status:** passed
**Re-verification:** No - initial verification (no previous VERIFICATION.md)

## Goal Achievement

### Observable Truths

The five must-haves are the ROADMAP success criteria (the contract); each was additionally checked against the PLAN frontmatter truths, which add detail but no scope.

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Every generated page references only `--kd-*` tokens; every `var(--kd-*)` a page uses is declared by that page's own block; a repo-wide pin fails on legacy-name reappearance | ✓ VERIFIED | Scanned all 24 generated pages (index, components, theme-preview, 21 variants): 0 legacy `var()`/declarations, 10 `--kd-*` declared per page, 0 undeclared `--kd-*` references. Repo-wide gate over 16 non-test `scripts/lib/*.mjs`: `gate clean: 0 legacy names` (exit 0). Note: the gate is a documented runnable command; per-module legacy pins exist in `variants.test.mjs`, `components.test.mjs`, `reader.test.mjs` and `themes.test.mjs` (page CSS), so a manual gate run remains the check for `render.mjs` source |
| 2 | The four private `:root` palettes are deleted; `pageTheme` policy followed (variants `data-theme` + own block, root/components default `:root`, preview all 21); reader inherits | ✓ VERIFIED | `:root` blocks in render/components/variants/reader = 0 (reader.mjs line 31 is a comment only: "a local :root here would shadow the page's block"). `pageTheme()` (themes.mjs:1239) resolves own key else default. Artifacts: 21 variants pages carry `<html data-theme="<folder>">` + `:root[data-theme=...]` block; index/components `:root` block equals the imperial_ui default tokens; theme-preview has 21 `:root[data-theme]` blocks. READER_CSS is emitted after the theme slice (index.html offset 11371 > 549) |
| 3 | Accent role split is a documented ledger enforced by tests; neutral badges; `--dim` splits by role | ✓ VERIFIED | Ledger: 36-UI-SPEC §2. Test pins: `variants.test.mjs:394-403` (accent confined to link/selection, `:focus-visible` uses accent-alt), `components.test.mjs:797-812` (accent link/selection only, accent-alt focus only, no `color-mix` in `.badge*`), `reader.test.mjs:147-155` (accent allowlist). Badges use only `--kd-border`/`--kd-text`/`--kd-text-muted`/`--kd-surface` (components.mjs:496-500, variants.mjs:34). `--dim` role split recorded in the M2/M3 mapping tables |
| 4 | Light themes stay legible; every remaining literal is a documented exception; `html{color-scheme:dark}` gone | ✓ VERIFIED | Independent recomputation with the engine's own math (`checkContrast` from themes.mjs) over the emitted `:root[data-theme]` blocks: 7 themes classify light (engine luminance ≥ 0.5 - the documented six plus cyberpunk_light_ui), all 56 MATRIX pairs pass with 0 findings; values reproduce the SUMMARY table exactly (e.g. gundam text/bg 18.58, financial_audit muted/bg 4.58, focus/bg 3.04). Literal scan of the four modules leaves only `rgba(6,8,10,.66)` (`::backdrop`), `#0a0c0e` (viewer stage) and `#fff` (iframe base), plus the `--c`/`--cell-color` data aliases. `color-scheme` in the four modules: 0 occurrences. Note: the engine's per-theme `color-scheme` is emitted only on theme-preview.html (21 blocks); the other pages carry none (browser default) - a documented decision (36-01/36-03 summaries, UI-SPEC §4) |
| 5 | Each step is attributable and self-consistent; JSONs byte-identical at every intermediate step; deltas stated and reviewed; fixed-count pins have successors; byte-baseline excluded while expected red | ✓ VERIFIED | Ledger rows match `git diff --stat` exactly: M1 (317f140→203b38e) 23 HTML, +276/-0; M2 (203b38e→a1f8074) 805/828; M3 (a1f8074→bff5890) 458/596. `generate --check` exits 0 at each of 203b38e, a1f8074, bff5890 (verified in a temp worktree). `catalogue.json`/`components.json` identical to pre-milestone `fa5f077` at each step (exit 0). Successor pins: `page-effects.test.mjs:184-192` (variants data-theme count equals engine output) and `:237-244` (every `:root` block comes from the engine, no private palette). Byte-baseline test is red now and excluded - see Deferred Items |

**Score:** 5/5 truths verified

### Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|-------------|----------|
| 1 | The single final `KD_RECORD_BASELINE=1` re-record under the attribution rule (byte-baseline test remains red until then) | Phase 38 | ROADMAP Phase 38 SC2; 38-CONTEXT D-01 (every changed hash mapped to the phase/plan that changed it; JSON entries unchanged; index exception re-verified). Phase 36 SC5 explicitly excludes the test from interim gates while expected red |

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/themes.mjs` | `renderPageThemeCss(themeFile, key)` composing page token block + effect slice | ✓ VERIFIED | Exported at line 1304; emits `:root` or `:root[data-theme]` 10-token block then appends the effect slice; unit-tested in `themes.test.mjs` (default/own/unknown-key fallback/determinism/no legacy/no slice) |
| `scripts/lib/reader.mjs` | Reader CSS fully on engine vocabulary, no private palette | ✓ VERIFIED | 0 legacy `var()` uses, no `:root` declaration block; only the documented `::backdrop` scrim literal remains |
| `scripts/lib/render.mjs` | Root page CSS on engine vocabulary, legacy block deleted | ✓ VERIFIED | Imports/calls `renderPageThemeCss` (13, 110); no `:root` palette, no `color-scheme` |
| `scripts/lib/variants.mjs` | Variants CSS migrated | ✓ VERIFIED | `pageTheme` + `renderPageThemeCss(themeFile, resolved.folder)` (11, 88) |
| `scripts/lib/components.mjs` | Components CSS migrated | ✓ VERIFIED | `renderPageThemeCss(themeFile)` (21, 847) |
| `36-01-SUMMARY.md` / `36-02-SUMMARY.md` / `36-03-SUMMARY.md` | M1 / M2 / M3 ledger rows | ✓ VERIFIED | `## M1`, `## M2`, `## M3` sections with measured deltas matching git history |
| `36-03-proof/*.png` | Screenshots for the four page types under the two brightest light themes | ✓ VERIFIED | 8 committed PNGs (237 KB-875 KB); spot-checked `03-variants-gundam.png` - a real rendered light-theme gundam page, not a placeholder |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/lib/artifacts.mjs` | `scripts/lib/themes.mjs` | page theme block threaded to the three renderers | ✓ WIRED | `themeFile` passed to `renderCatalogue`, `renderComponentsHtml`, `renderVariantsPage` (artifacts.mjs:61-73) |
| `scripts/lib/render.mjs` | `scripts/lib/themes.mjs` | `:root` default block | ✓ WIRED | Import line 13, call line 110; index.html block equals imperial_ui tokens |
| `scripts/lib/variants.mjs` | `scripts/lib/themes.mjs` | `data-theme` own block | ✓ WIRED | `<html data-theme="gundam_ui">` + `:root[data-theme="gundam_ui"]` block matching gundam_ui tokens (#ffffff, #1d5fa8) |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|--------------|--------|--------------------|--------|
| Page theme block (24 pages) | `--kd-*` token values | `themes.json` → `pageTheme()` → `renderDeclarations()` | Yes - index block equals the imperial_ui default (background #040507, accent #ff1e38, ...); gundam variants block equals gundam_ui (#ffffff, #1d5fa8, #b8282a) | ✓ FLOWING |
| theme-preview.html | 21 `:root[data-theme]` blocks | `renderThemeCss()` over `themes.json` | Yes - 21 blocks emitted from the same token map | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Artifacts in sync | `node scripts/catalog.mjs generate --check` | 26/26 up to date, exit 0 | ✓ PASS |
| Manifest valid | `node scripts/catalog.mjs validate --strict` | 22 entries, 25 pages, 22 folders, 0 errors, 0 warnings | ✓ PASS |
| Repo-wide legacy gate | node one-liner over `scripts/lib/*.mjs` (tests excluded) | 0 legacy names in 16 modules | ✓ PASS |
| Lib test suite (byte-baseline excluded) | `node --test` on 21 test files | 599 tests, 598 pass, 1 skip, 0 fail | ✓ PASS |
| JSON envelopes unchanged | `git diff --exit-code fa5f077 -- catalogue.json components.json` | no diff, exit 0 | ✓ PASS |
| Intermediate self-consistency | `generate --check` at 203b38e, a1f8074, bff5890 | exit 0 at each | ✓ PASS |
| Light-theme contrast | engine math over emitted blocks | 7 light themes, 56/56 pairs pass | ✓ PASS |
| Byte baseline | `node --test scripts/lib/byte-baseline.test.mjs` | fails on artifact hash mismatch | ⊘ EXPECTED FAIL - excluded by SC5; single re-record at Phase 38 |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| THEME-13 | 36-01, 36-02, 36-03 | All artifacts use only `--kd-*`, legacy blocks deleted, repo-wide pin, pageTheme policy, documented exceptions | ✓ SATISFIED | Truths 1-2; gate clean; 4 palettes gone; exceptions verified |
| THEME-16 | 36-03 | Accent role ledger enforced, neutral badges, dark literals removed for light-theme legibility | ✓ SATISFIED | Truths 3-4; test pins; 7 light themes proven |
| THEME-17 | 36-03 | Attributable steps, intermediate `--check` 26/26, JSONs byte-identical, one final attributed re-record, byte-baseline excluded | ✓ SATISFIED (interim) / re-record deferred | Truth 5; the final re-record is Phase 38's (see Deferred Items) |

Orphaned requirements for Phase 36: none (REQUIREMENTS.md maps only THEME-13/16/17 to this phase).

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| - | - | None in the migrated modules | - | No TODO/FIXME/placeholder/empty-return stubs in the four modules or themes.mjs. (`TODO(author):` hits in `authoring.mjs` are intentional scaffold markers, not stubs.) |

### Human Verification Required

None outstanding. The browser proof (screenshots, console-clean claim) was already executed and committed in `36-03-proof/`; Phase 38's acceptance UAT remains the final visual gate by design.

### Gaps Summary

No blocking gaps. The phase delivered what it promised, and the three milestone deltas are exactly attributable in git history. Two non-blocking observations for the record:

1. **Repo-wide pin is a command, not a test-suite assertion.** The legacy-name gate is documented and runnable (`node` one-liner in the SUMMARYs), and per-module pins cover variants/components/reader plus the engine's page CSS, but `render.mjs` source has no `node:test` pin of its own. A future phase that touched `scripts/lib/render.mjs` would rely on the gate being run manually (or on the artifact-level vocabulary pin if a legacy *declaration* reappeared).
2. **Per-theme `color-scheme` is emitted only on `theme-preview.html`.** The other 23 pages now carry no `color-scheme` and fall back to the browser default. This was a documented decision (M1/M3 summary decisions; UI-SPEC §4), and light-theme legibility is unaffected because the contrast proof passes for all 7 light themes; but if strict "engine's per-theme color-scheme on every page" were required, it would be a follow-up.

Neither observation contradicts a PLAN must-have; both are surfaced so the user can decide whether to tighten them in a later phase.

---

_Verified: 2026-12-09T09:22:25Z_
_Verifier: OpenCode (gsd-verifier)_
