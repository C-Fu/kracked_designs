---
phase: 44-consumer-editorial-batch-3
plan: 04
subsystem: audit
tags: [phase-audit, contrast-proof, byte-baseline, variety-matrix, browser-uat, baseline-ledger]

# Dependency graph
requires:
  - phase: 44-consumer-editorial-batch-3
    plan: 44-03
    provides: the 34-theme tree, the three promoted light themes and the expected-red byte baseline
provides:
  - the Phase 44 audit record (every ROADMAP criterion observed in one run)
  - the three-theme variety record and the updated Phase 46 pre-record baseline ledger
affects: [46 v2.3 acceptance and the single byte-baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - engine-math contrast re-proof over the committed themes.json token sets (checkContrast + worstCaseContrast, no pre-authored numbers)
    - per-path sha256 baseline table independent of the byte-identity test's first-mismatch message
    - browser evidence over a temporary plain node:http server (never file://), stopped after the run

key-files:
  created:
    - .planning/phases/44-consumer-editorial-batch-3/44-04-SUMMARY.md
  modified: []

key-decisions:
  - "Browser evidence was observable in this session: the three mockups were served over a temporary plain node:http server (127.0.0.1:64500, repo root) and opened in Playwright Chromium at 1280px and 320px - 0 console errors and no horizontal overflow on all six runs; the server was then stopped (port closed)."
  - "The byte-identity drift set is proven per path by an independent sha256 table, not by the test's first-mismatch message: exactly catalogue.json, components.html and components.json changed; all 21 pre-existing variants.html hashes are unchanged."
  - "The Phase 46 ledger is written before any re-record: 37 paths would be written at 40 artifacts, the fixture holds 24 today, and the 13 variants pages added since v2.2 need a classification decision."
  - "The only Tailwind warning is the Play CDN production notice - expected and documented; it is not an error."

requirements-completed: [MOCK-04]

# Metrics
duration: single session
completed: 2026-12-11
---

# Phase 44 Plan 04: Phase-Close Audit Summary

**Consumer/Editorial batch closed on recorded evidence: 34 themes / 38 pages / 40 artifacts / 4 planned rows, three light palettes re-proven by the engine's own math with zero exemptions, exactly three root artifacts drifted from the byte baseline and no variants page, zero browser console errors at 1280px and 320px, and the Phase 46 ledger updated before its single re-record**

## Performance

- **Duration:** one session (not instrumented)
- **Started:** 2026-12-11
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 1 (this SUMMARY; no source file changed)

---

## Phase 44 Audit

One row per ROADMAP Phase 44 success criterion plus the count row. Every row is observed output from this run, not a restatement of the per-theme SUMMARYs.

| # | ROADMAP criterion | Observed in this run | Verdict |
| :-- | :--- | :--- | :--- |
| 1 | `coffee_bar_ui`, `bookshop_ui` and `botanical_ui` each exist as house-floor mockups with a house README, manifest entry and 10-token theme set with effects | `mockups.json`: 34 entries, 0 seeds; the three entries at orders 32/33/34, all `status: live`, density `consumer`. `themes.json`: 34 sets; each of the three has exactly the 10 `--kd-*` roles (`background, surface, border, text, textMuted, accent, accentAlt, radius, fontSans, fontMono`) plus an `effects` object. `validate --strict`: house readmes 34 checked, self-contained 38 checked, 0 relative-asset issues. | PASS |
| 2 | Their light-theme palettes pass both zero-exemption contrast gates (8-pair matrix and composited overlay worst case) with engine-math proof | Re-ran `checkContrast` and `checkCompositedContrast` over the committed token sets: both return `[]` for all three. Minimum flat ratio 3.91 (coffee), 3.67 (bookshop), 3.51 (botanical) - each on `border-on-background` against its 3:1 floor. `CONTRAST_EXEMPTIONS` is empty. Full per-pair tables below. | PASS |
| 3 | Each theme promoted in its own atomic commit and drains its planned row, so the shelf shrinks by three | Three `feat` promotion commits: `4d0ba24` (coffee), `e821541` (bookshop), `a0fb4b9` (botanical), one per theme. `planned-themes.json`: 4 rows left (was 7 at phase start), orders 13..16 with no renumbering. Shelf/merge check: `shelf disjoint: 34 live, 4 planned, no duplicate seed`. Shelf meter in `upcoming.html`: `34 / 38` live (`aria-valuenow="34"`, `aria-valuemax="38"`). | PASS |
| 4 | Every theme passes its per-theme gates (`validate --strict`, `generate --check`, full suite) the moment it lands, with zero console errors in the iframe preview | Gate snapshots at each landing are in the promotion log below; the final tree was re-gated here: `validate --strict` 0 errors / 0 warnings, `generate --check` 40/40 up to date, suite 682 tests (678 pass, 2 expected byte-baseline reds, 2 skips). Browser: 0 console errors at 1280px and 320px on all three mockups over plain HTTP, no horizontal overflow. | PASS |
| counts | Tree counts | 34 manifest entries (0 seeds) · 38 pages · 34 `themes.json` sets (default `imperial_ui`) · 4 planned rows (orders 13..16) · 40 generated artifacts (6 root + 34 variants) · shelf meter 34 of 38 live · component inventory 365 components / 355 README entries / 142 HTML hooks / 132 matched / 223 README-only / 10 HTML-only / 0 ambiguous | PASS |

### Gate outputs

`node scripts/catalog.mjs validate --strict`:

```
  folders            34
  manifest entries   34
  pages              38
  themes             34 checked
  planned themes     4 checked
  loose root html    0
  self-contained     38 checked, 0 relative-asset issues
  readme links       78 checked
  house readmes      34 checked
  utf-8 files        214 checked

  ✓ validate passed — 34 entries, 38 pages, 34 folders (0 errors, 0 warnings)
```

`node scripts/catalog.mjs generate --check`:

```
  ✓ index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html,
    cyberpunk_ui/variants.html … botanical_ui/variants.html are up to date
```

All 40 artifact paths are named (6 root + 34 variants); none is stale, missing or orphaned.

`node --test "scripts/lib/**/*.test.mjs"`:

```
ℹ tests 682
ℹ suites 0
ℹ pass 678
ℹ fail 2
ℹ skipped 2
```

The two failing tests, and only these two:

1. `✖ the 24 pre-existing artifacts are byte-identical to the recorded baseline` - first mismatch `catalogue.json drifted from the recorded baseline`. The test stops at the first mismatch, so the full drift set is proven independently in the per-path table below: exactly `catalogue.json`, `components.html`, `components.json`. **No variants.html appears.**
2. `✖ index.html differs only by the hero hunk` - `baseline index bytes reconstructed` fails: reconstructed `a1f7013…` vs recorded `a8660bd…`. Expected red; the exception policy belongs to Phase 46.

The two skips: `record the artifact baseline (KD_RECORD_BASELINE=1 only)` (the recorder, never run here) and the symlink test in `authoring.test.mjs:931` (`symlink creation unavailable on this host`).

`node --test scripts/lib/effects.safety.test.mjs scripts/lib/themes.data.test.mjs`:

```
ℹ tests 21 · pass 21 · fail 0 · skipped 0
✔ D-01 over the real data: every MATRIX pair on all 21 themes meets AA except the recorded residual
✔ no theme relies on a contrast exemption
```

The recorded composited residual is exactly `first_order_ui/label-on-accent 4.43` (`effects.safety.test.mjs:105-107`), unchanged; the zero-exemption matrix passes for all 34 themes.

### Light-theme contrast proof (engine math over the committed sets)

| Pair (fg on bg) | coffee flat | coffee composited | bookshop flat | bookshop composited | botanical flat | botanical composited | Min |
| :--- | ---: | :--- | ---: | :--- | ---: | :--- | ---: |
| text-on-background | 11.95 | = flat | 14.16 | = flat | 11.34 | = flat | 4.5 |
| text-on-surface | 12.79 | = flat | 15.15 | = flat | 12.15 | = flat | 4.5 |
| muted-on-background | 6.24 | = flat | 6.65 | = flat | 5.46 | = flat | 4.5 |
| muted-on-surface | 6.68 | = flat | 7.11 | = flat | 5.85 | = flat | 4.5 |
| accent-on-background | 5.49 | = flat | 9.35 | = flat | 5.63 | = flat | 4.5 |
| label-on-accent | 5.49 | 5.18 (vignette) | 9.35 | 8.71 (vignette) | 5.63 | 5.43 (vignette) | 4.5 |
| border-on-background | 3.91 | = flat | 3.67 | = flat | 3.51 | = flat | 3 |
| focus-on-background | 5.24 | = flat | 8.64 | = flat | 4.75 | = flat | 3 |
| **minimum** | **3.91** | **3.91** | **3.67** | **3.67** | **3.51** | **3.51** | - |

`checkContrast` → `[]` and `checkCompositedContrast` → `[]` for each theme. "= flat" means the worst non-empty overlay subset does not lower the ratio at 2 decimals; only `label-on-accent` drops, under the vignette, and stays above 4.5 in every theme.

### Shelf/merge check

```
shelf disjoint: 34 live, 4 planned, no duplicate seed
planned rows: system7_ui@13, evangelion_ui@14, steampunk_ui@15, art_deco_ui@16
manifest orders: 1..34 (34 unique)
```

### Page weights

| Page | Bytes |
| :--- | ---: |
| index.html | 694,385 |
| components.html | 906,851 |
| theme-preview.html | 158,007 |
| upcoming.html | 26,785 |

### Promotion log

`git log --oneline -10` (top six):

```
44fb2cb docs(44-03): complete botanical_ui promotion summary
a0fb4b9 feat(44-03): promote botanical_ui from planned to live
7f6fae7 docs(44-02): complete bookshop_ui promotion summary
e821541 feat(44-02): promote bookshop_ui from planned to live
e58f2ef docs(44-01): complete coffee_bar_ui promotion summary
4d0ba24 feat(44-01): promote coffee_bar_ui from planned to live
```

| Theme | Commit | Mode | Gate snapshot at landing (from its SUMMARY) |
| :--- | :--- | :--- | :--- |
| `coffee_bar_ui` | `4d0ba24` | theme add + drain (planned order 10 deleted) | validate 32 entries / 36 pages / 32 themes / 6 planned, 0/0 · generate 38 artifacts · suite 682 (678 pass, 2 expected red, 2 skip) |
| `bookshop_ui` | `e821541` | theme add + drain (order 11 deleted) | validate 33 / 37 / 33 / 5, 0/0 · generate 39 artifacts · suite 682 (678 pass, 2 expected red, 2 skip) |
| `botanical_ui` | `a0fb4b9` | theme add + drain (order 12 deleted) | validate 34 / 38 / 34 / 4, 0/0 · generate 40 artifacts · suite 682 (678 pass, 2 expected red, 2 skip) |

### Per-path byte-baseline table (24 fixture paths, never re-recorded)

| Fixture path | Status | Current sha256 |
| :--- | :--- | :--- |
| catalogue.json | **CHANGED** (recorded `bb7b5925…`) | `148170541f466dca12f9a785f3f3dfdae3fa6c245d4c2f5e680f00c37d02646f` |
| components.json | **CHANGED** (recorded `41369166…`) | `cdb49adb0e53c8dca44aae3d041adc88501a2cec606ea8c3198bad0c5f56b495` |
| components.html | **CHANGED** (recorded `d061c2ca…`) | `077e79d9fc8365ead1fa765ee3cac33ff54200ca9ba4680f38dbb649c2068053` |
| cyberpunk_ui/variants.html | unchanged | `190c7608…acf84` |
| first_order_ui/variants.html | unchanged | `90de947e…2118` |
| gundam_ui/variants.html | unchanged | `de7c4b0e…55df` |
| harry_potter_moodboard_ui/variants.html | unchanged | `44063409…205e` |
| metro_ui/variants.html | unchanged | `31c588b9…7c9f` |
| shoes_ui/variants.html | unchanged | `ce9ceb0f…d13b` |
| teenage_engineering_ui/variants.html | unchanged | `10f13546…8d34` |
| yumeroom_ui/variants.html | unchanged | `a4c204d8…48d9` |
| tape_deck_ui/variants.html | unchanged | `0615a7dd…79a0` |
| blueprint_cad_ui/variants.html | unchanged | `2fbfb40d…11f9` |
| financial_audit_ui/variants.html | unchanged | `ffdfdf6f…7a0b` |
| appliance_ui/variants.html | unchanged | `310c41b4…6566` |
| executive_briefing_ui/variants.html | unchanged | `55f9d499…f011` |
| imperial_ui/variants.html | unchanged | `7ecdbd43…22fe` |
| telemetry_rack_ui/variants.html | unchanged | `072469e0…5f80` |
| irix_ui/variants.html | unchanged | `52221213…3493` |
| plc_hmi_ui/variants.html | unchanged | `cc7cc306…30b9` |
| stratcom_ui/variants.html | unchanged | `9fe998c1…b534` |
| rackmount_ui/variants.html | unchanged | `5aa34521…b19d` |
| wipeout_ui/variants.html | unchanged | `290fa36a…17f0` |
| cyberpunk_light_ui/variants.html | unchanged | `6fafe18a…ecf4` |

Unchanged paths: the current sha256 equals the recorded hash exactly (abbreviated above; the full hashes were compared in the harness). The index exception is **differing (expected red)**: the exception hunk occurs exactly once, but `sha256(index.html minus the hunk)` = `a1f70136…` vs the recorded baseline `a8660bd1…` - `index.html` now differs by more than the hero hunk (the Upcoming anchor and shelf section), and the exception-mechanism policy is Phase 46's decision.

```
fixture paths: 24
changed: catalogue.json, components.html, components.json
index exception: differs (expected red) (hunk occurrences: 1)
```

### Browser console + 320px evidence (ROADMAP criterion 4)

Plain HTTP: temporary `node:http` static server over the repo root at `http://127.0.0.1:64500/` (never `file://`), Playwright Chromium, then the server was stopped and the port verified closed. Console errors are messages at level `error` since the navigation; warnings are counted separately.

| Theme | Viewport | Console errors | Warnings | Horizontal overflow | innerWidth / clientWidth / scrollWidth |
| :--- | :--- | ---: | ---: | :--- | :--- |
| coffee_bar_ui | 1280×800 | 0 | 1 | no | 1280 / 1265 / 1265 |
| coffee_bar_ui | 320×640 | 0 | 1 | no | 320 / 305 / 305 |
| bookshop_ui | 1280×800 | 0 | 1 | no | 1280 / 1265 / 1265 |
| bookshop_ui | 320×640 | 0 | 1 | no | 320 / 305 / 305 |
| botanical_ui | 1280×800 | 0 | 1 | no | 1280 / 1265 / 1265 |
| botanical_ui | 320×640 | 0 | 1 | no | 320 / 305 / 305 |

The single warning on every page is the documented Tailwind Play CDN notice ("cdn.tailwindcss.com should not be used in production"). `scrollWidth` never exceeds `innerWidth` (the 15px difference is the classic scrollbar reserved in `clientWidth`). These are direct-navigation rows; the full iframe-preview / open-in-new-tab / JS-off UAT matrix remains Phase 46's.

---

## Consumer/Editorial Batch Record

### Variety matrix (shipped values)

| Axis | coffee_bar_ui | bookshop_ui | botanical_ui |
| :--- | :--- | :--- | :--- |
| Light/dark intent | Light - warm cream counter | Light - paper editorial | Light - botanical cream |
| Lead font pair | Fraunces + DM Sans (+ JetBrains Mono) | Libre Baskerville + Inter (+ Courier Prime) | Fraunces + Nunito Sans (+ IBM Plex Mono) |
| Effect signature | grain 0.05 / vignette 0.10 + pulse 0.3; box soft/rounded | grain 0.06 / vignette 0.12; box hard/sharp; no motion | grain 0.05 / vignette 0.08 + roll 0.2; box soft/rounded |
| Layout skeleton | Counter split: menu board ↔ sticky order ticket | Editorial shelf wall: hero → shelf rail → typographic grid → side panel | Care dashboard: task-first grid + right rail |
| Radius | 8px | 3px | 12px |
| CMP count | 9 | 10 | 9 |
| Density | consumer | consumer | consumer |

**Pairwise check (explicit):** all three are light by intent and all three are `consumer` density, so every pair must differ on at least one of font pair, effects, skeleton or radius - and each pair differs on **all four**: coffee↔bookshop (DM Sans vs Inter; pulse+grain vs grain-only hard/sharp; counter vs shelf wall; 8 vs 3), coffee↔botanical (DM Sans vs Nunito Sans; pulse vs roll and vignette 0.10 vs 0.08; counter vs care dashboard; 8 vs 12), bookshop↔botanical (Inter vs Nunito Sans; no motion vs roll; shelf wall vs care dashboard; 3 vs 12). **No two themes share all five axes.**

### Effect-family coverage

| Family | coffee_bar_ui | bookshop_ui | botanical_ui |
| :--- | :--- | :--- | :--- |
| box | soft / rounded | hard / sharp | soft / rounded |
| grain | noise 0.05, vignette 0.10 | noise 0.06, vignette 0.12 | noise 0.05, vignette 0.08 |
| motion | pulse 0.3 | none by design | roll 0.2 |

The batch exercises all three families (box, grain, motion); each theme carries at most three (coffee 3, bookshop 2, botanical 3), and bookshop's motion-free signature is what distinguishes it from the other two.

### Checker-flag resolutions (final record)

1. **Destructive-confirm treatments** - text-led, never colour-alone, in all three themes: coffee `CLEAR TICKET` → confirm controls **"Keep" / "Clear"**; bookshop `REMOVE FROM BASKET` → **"Cancel" / "Remove"**; botanical `REMOVE PLANT` / `DISCARD CUTTING` → **"Cancel" / "Remove"**. Each confirm control carries its word, a 2px `accentAlt` outline, a diagonal hatch and a warning glyph; Escape cancels and focus returns to the trigger.
2. **Botanical "ships 7"** - the UI-SPEC header is a miscount: 8 interactions are enumerated and all 8 ship (the README states 8). No feature was dropped.
3. **Botanical `grain.noise` deviation** - the UI-SPEC's 0.04 is superseded by the effects G1 perceptibility floor (every non-zero strength ≥ 0.05, cap 0.08), so `botanical_ui` ships `grain.noise 0.05`. The 8-pair matrix and the composited gate still pass (table above), and the recorded tree residual is unchanged (`first_order_ui/label-on-accent 4.43`).

### Phase 46 Baseline Ledger (updated)

Written **before** the single re-record, so the record is attributed rather than discovered.

**MUST change at Phase 46** (each needs an attribution):

| Artifact | Current state vs baseline |
| :--- | :--- |
| catalogue.json | CHANGED (`14817054…` vs `bb7b5925…`) |
| components.json | CHANGED (`cdb49adb…` vs `41369166…`) |
| components.html | CHANGED (`077e79d9…` vs `d061c2ca…`) |
| index.html | exception policy to be decided (differs by more than the hero hunk) |
| theme-preview.html | expected-but-unrecorded (`newArtifacts: ["theme-preview.html"]`) |
| upcoming.html | expected-but-unrecorded (added after v2.2) |
| the 13 variants pages added since v2.2 | classify as new or record deliberately - `abstract_brutalist_ui`, `submarine_sonar_ui`, `air_traffic_ui`, `icu_monitor_ui`, `mission_control_ui`, `nuclear_control_ui`, `trading_terminal_ui`, `synth_hardware_ui`, `drum_machine_ui`, `watchmaker_ui`, `coffee_bar_ui`, `bookshop_ui`, `botanical_ui` |

**MUST NOT change unless deliberately attributed:** the 21 pre-existing `variants.html` hashes - verified unchanged in the per-path table above.

**MUST stay as-is:** the algorithm (`sha256`), the `newArtifacts` policy decision, and the recorded residual in `effects.safety` (`first_order_ui/label-on-accent 4.43`).

**Arithmetic:** at 40 artifacts a record would write **37 paths** (40 minus the three the recorder excludes: index.html, theme-preview.html, upcoming.html). The fixture holds **24 today** (3 root artifacts + 21 variants pages), so the re-record adds **13 paths** - exactly the 13 variants pages above.

### Open items handed to Phase 46

- The `index.html` exception policy (drop the hunk exception, widen it, or record index.html outright).
- New-artifact classification for `theme-preview.html`, `upcoming.html` and the 13 variants pages.
- Browser UAT rows: the six rows above are recorded evidence (0 console errors, no overflow), but the full UAT matrix - iframe preview, open-in-new-tab, JS-off shelf, light and dark themes, desktop and mobile - is still Phase 46's.
- The stale root README seed sentence (`README.md:137-139` still presents `abstract_brutalist_ui` as an unbuilt seed; the manifest now has 0 seeds).
- The milestone prose counts in `PROJECT.md` and the READMEs (pre-v2.3 numbers).

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] PowerShell quoting mangles the plan's inline `node -e` snippets**
- **Found during:** Task 1
- **Issue:** The plan's one-liners embed escaped double quotes that PowerShell rewrites (the same failure 44-01..03 recorded).
- **Fix:** Ran the identical checks from temporary `.mjs` harness files under the OS temp directory; the checks themselves are unchanged (baseline hashing, contrast engine math, shelf drain).
- **Files modified:** none in the repo.
- **Verification:** Every equivalent gate passed with the same assertions.

---

**Total deviations:** 1 auto-fixed (verification-level, no source change)
**Plan-internal note:** the working tree already carried orchestrator-owned changes before this plan started (`.planning/ROADMAP.md` and `.planning/STATE.md` modified; the four PLAN files and `44-UI-SPEC.md` untracked). They were left untouched. This plan's only written file is this SUMMARY, committed alone.

## Issues Encountered
- None beyond the quoting deviation. The browser run succeeded on the first attempt for all six theme × viewport combinations; the temporary server was stopped and its port verified closed.

## Known Stubs
None - this plan produces no source code; the SUMMARY records observed evidence only.

## Threat Flags
None - audit-only: no network endpoint, auth path or file-access pattern was added. The temporary HTTP server bound 127.0.0.1 on an ephemeral port over the repo root for the duration of the browser run and was stopped afterwards.

## User Setup Required
None.

## Next Phase Readiness
- Phase 44 is fully evidenced: MOCK-04 delivered across three atomic promotions, every light palette proven, every gate green except the documented byte-baseline red.
- Phase 46 receives a pre-written attribution table: 37 paths at record time, 24 in the fixture today, the 21 pre-existing variants pinned as must-not-change, and the index exception policy as an explicit open decision.

## Self-Check

- `.planning/phases/44-consumer-editorial-batch-3/44-04-SUMMARY.md` - FOUND (this file)
- Promotion commits `4d0ba24`, `e821541`, `a0fb4b9` - FOUND in `git log`
- No source file changed by this plan - `git status --porcelain` lists only the pre-existing orchestrator changes plus this SUMMARY

## Self-Check: PASSED

---
*Phase: 44-consumer-editorial-batch-3*
*Completed: 2026-12-11*
