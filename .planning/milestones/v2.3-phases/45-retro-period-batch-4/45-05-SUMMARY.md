---
phase: 45-retro-period-batch-4
plan: 05
subsystem: audit
tags: [phase-close, audit, variety-matrix, empty-shelf, baseline-ledger, browser-uat, playwright, contrast-proof, retro-period]
requires:
  - phase: 45-retro-period-batch-4
    plan: 04
    provides: 38 live themes, 0 planned rows, 44 artifacts and the post-drain empty shelf
provides:
  - the Phase 45 audit table (every ROADMAP criterion observed in one run)
  - the four-theme variety record and the UI-SPEC checker flag archive
  - the empty-shelf proof in normal data (markup and browser)
  - the updated Phase 46 baseline ledger before its single re-record
  - one recorded 320px regression finding (evangelion_ui) for Phase 46
affects: [46]
tech-stack:
  added: []
  patterns:
    - audit-only plan - the SUMMARY is the only written file and every gate is read-only
    - per-path fixture hashing instead of trusting the byte-identity test's first-mismatch message
    - browser evidence over plain HTTP (node:http static server + Playwright Chromium) at 1280px and 320px
key-files:
  created:
    - .planning/phases/45-retro-period-batch-4/45-05-SUMMARY.md
  modified: []
key-decisions:
  - "The browser run was attempted and completed: all six pages at 1280px and 320px, zero console errors, and one real finding - evangelion_ui overflows horizontally at 320px (scrollWidth 604 vs 320) because its container class 'grid' collides with Tailwind's .grid utility (display:grid) which overrides the <=719px media query's display:flex; recorded as a FAIL row for Phase 46, not fixed here (audit-only)."
  - "The expected-red set is exactly the two byte-baseline tests; the per-path hash table (not the first-mismatch assertion) proves exactly catalogue.json, components.json and components.html drifted and all 21 pre-existing variants pages are unchanged."
  - "The empty shelf is proven from regenerated artifacts and the browser - no fixture, no hidden section, the 100% meter kept visible - and planned-themes.json is exactly {\"schemaVersion\":1,\"planned\":[]}."
  - "The Phase 46 ledger is pre-written: 41 recorded paths at 44 artifacts, 24 in the fixture today, so the re-record adds the 17 new variants pages and rewrites the three changed root paths; the 21 pre-existing variants hashes MUST NOT change unless deliberately attributed."

# Metrics
duration: ~35 min
completed: 2026-12-11
---

# Phase 45 Plan 05: Retro/Period Batch Audit Summary

**Phase-close audit of the four retro/period promotions - every ROADMAP criterion observed in one run (38 entries / 0 seeds / 42 pages / 38 themes / 0 planned / 44 artifacts, four zero-exemption contrast proofs, the exact expected-red byte set, the empty shelf proven in normal data on both surfaces), with one recorded 320px regression finding in evangelion_ui and the Phase 46 baseline ledger pre-written before its single re-record.**

## Performance

- **Duration:** ~35 min (single session)
- **Started:** 2026-12-11 (session)
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 1 (the SUMMARY; no source file changed)

## Phase 45 Audit

### Gates and counts (observed output)

| Check | Command | Observed |
| :--- | :--- | :--- |
| Catalogue gate | `node scripts/catalog.mjs validate --strict` | **PASS** - `folders 38`, `manifest entries 38`, `pages 42`, `themes 38 checked`, `planned themes 0 checked`, `loose root html 0`, `self-contained 42 checked, 0 relative-asset issues`, `readme links 82 checked`, `house readmes 38 checked`, `utf-8 files 302 checked`; `✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)` |
| Artifact gate | `node scripts/catalog.mjs generate --check` | **PASS** - all 44 artifacts up to date (6 root + 38 variants); no path named stale, missing or orphaned |
| Full suite | `node --test "scripts/lib/**/*.test.mjs"` | 682 tests: **678 pass**, 2 fail (expected byte-baseline reds), 2 skipped |
| Failing set | (same run) | Exactly two: `byte-baseline.test.mjs:132` "the 24 pre-existing artifacts are byte-identical to the recorded baseline" (first mismatch `catalogue.json`) and `byte-baseline.test.mjs:186` "index.html differs only by the hero hunk" |
| Effects/themes gate | `node --test scripts/lib/effects.safety.test.mjs scripts/lib/themes.data.test.mjs scripts/lib/effects.data.test.mjs` | **29/29 pass**, 0 fail. G1 band passes (`every numeric strength is in [0, 0.60] and every non-zero is at least 0.05`); the zero-exemption matrix passes for all 38 themes; the recorded composited residual is exactly `first_order_ui` / `label-on-accent` **4.43** (min 4.5, overlay scanlines). Measured D-01 minimum worst case: 3.04:1 on `financial_audit_ui`/`focus-on-background` (threshold 3:1, scanlines) |
| Shelf/merge | temp `.mjs` (the plan's node -e snippet, PowerShell mangles nested quotes) | `shelf empty and disjoint: 38 live, 0 planned (38 folders)` - 38 manifest entries, no `seed` status, planned length 0 |
| Empty-shelf markup | temp `.mjs` | `empty shelf proven in normal data` - index.html and upcoming.html each 0 `<li class="shelf-card`, both empty headings present, `aria-valuenow="38"`, `id="upcoming"` present |
| Page weights | `Get-Item index.html, components.html, theme-preview.html, upcoming.html` | index.html **758,845**; components.html **1,002,987**; theme-preview.html **166,983**; upcoming.html **21,839** bytes |
| Promotion log | `git log --oneline -8` | One promotion commit per theme: `fa1f8a7` system7, `ec8c9d6` evangelion, `541c64b` steampunk, `e7853f9` art_deco (each followed by its docs commit: 4651288, 61ffd08, bea14d1, eb9a9a6) |
| Tree counts | validate + generate + suite pins | 38 manifest entries (0 seeds), 42 pages, 38 themes.json sets (defaultTheme `imperial_ui`), 0 planned rows, 44 artifacts (6 root + 38 variants); component counts themes 38 / components **401** / readmeEntries **391** / htmlHooks **178** / matched **168**; shelf meter counts **38 of 38** live |

### ROADMAP Phase 45 success criteria

| # | Criterion | Observed evidence | Verdict |
| :--- | :--- | :--- | :--- |
| 1 | The four themes exist as house-floor mockups with a house README, manifest entry and 10-token theme set with effects | validate --strict: 38 house readmes, 0 relative-asset issues, 0 errors/0 warnings; themes.json has all four 10-token sets with effects; mockups.json orders 35-38 | **PASS** |
| 2 | Each theme promoted in its own atomic commit and drains its planned row; shelf shrinks by four | `fa1f8a7`, `ec8c9d6`, `541c64b`, `e7853f9`; planned rows 4 -> 3 -> 2 -> 1 -> 0; mockups 38, 0 seeds | **PASS** |
| 3 | Every theme passes its per-theme gates the moment it lands (validate --strict, zero-exemption contrast, generate --check, full suite) | Current gates PASS; four contrast proofs below (8/8 pairs each, zero findings from both engine gates); suite red only on the documented byte baseline | **PASS** |
| 4 | Palettes and effect vectors the most distinct in the milestone (recorded variety checklist), with zero console errors in the iframe preview | Variety matrix below: no pair shares all five axes. Browser run (plain HTTP, Chromium): **0 console errors on all six pages at 1280px and 320px**. 320px horizontal overflow: **evangelion_ui FAILS** (scrollWidth 604 vs innerWidth 320); the other five pages pass | **PARTIAL** - console half PASS, 320px half FAIL on evangelion_ui |

### Contrast proof (engine math, zero exemptions)

`checkContrast(key, tokens)` -> `[]` and `checkCompositedContrast(key, tokens)` -> `[]` for all four (run from themes.json with scripts/lib/themes.mjs).

**`system7_ui`** - minimum worst case 5.14 (accent-on-background):

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 15.46 | 15.46 | 4.5 |
| text-on-surface | 21.00 | 21.00 | 4.5 |
| muted-on-background | 6.52 | 6.52 | 4.5 |
| muted-on-surface | 8.86 | 8.86 | 4.5 |
| accent-on-background | 5.14 | 5.14 | 4.5 |
| label-on-accent | 5.14 | 5.14 | 4.5 |
| border-on-background | 15.46 | 15.46 | 3 |
| focus-on-background | 7.43 | 7.43 | 3 |

**`evangelion_ui`** - minimum worst case 4.70 (border-on-background):

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 18.63 | 17.90 (bloom+curvature-highlight) | 4.5 |
| text-on-surface | 17.13 | 16.38 (bloom+curvature-highlight) | 4.5 |
| muted-on-background | 8.33 | 8.00 (bloom+curvature-highlight) | 4.5 |
| muted-on-surface | 7.65 | 7.32 (bloom+curvature-highlight) | 4.5 |
| accent-on-background | 7.50 | 7.21 (bloom+curvature-highlight) | 4.5 |
| label-on-accent | 7.50 | 5.93 (scanlines+vignette+curvature-shade) | 4.5 |
| border-on-background | 4.89 | 4.70 (bloom+curvature-highlight) | 3 |
| focus-on-background | 8.41 | 8.08 (bloom+curvature-highlight) | 3 |

**`steampunk_ui`** - minimum worst case 5.47 (focus-on-background):

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 12.03 | 12.03 | 4.5 |
| text-on-surface | 13.79 | 13.78 (vignette) | 4.5 |
| muted-on-background | 7.13 | 7.13 | 4.5 |
| muted-on-surface | 8.16 | 8.16 | 4.5 |
| accent-on-background | 6.47 | 6.47 | 4.5 |
| label-on-accent | 6.47 | 6.03 (vignette) | 4.5 |
| border-on-background | 5.85 | 5.85 | 3 |
| focus-on-background | 5.47 | 5.47 | 3 |

**`art_deco_ui`** - minimum worst case 4.40 (border-on-background):

| Pair | Base | Worst-case overlay | Min |
| :--- | :--- | :--- | :--- |
| text-on-background | 15.86 | 15.86 | 4.5 |
| text-on-surface | 13.81 | 13.81 | 4.5 |
| muted-on-background | 8.10 | 8.10 | 4.5 |
| muted-on-surface | 7.05 | 7.05 | 4.5 |
| accent-on-background | 7.97 | 7.97 | 4.5 |
| label-on-accent | 7.97 | 7.31 (vignette) | 4.5 |
| border-on-background | 4.40 | 4.40 | 3 |
| focus-on-background | 6.30 | 6.30 | 3 |

### Expected-red byte-baseline ledger (per-path hashes, never the first-mismatch message)

Fixture `scripts/lib/fixtures/artifact-baseline.json`: `sourceCommit 8c66f61`, algorithm sha256, **24 recorded paths** (3 root + 21 variants), indexHtml exception hunk, `newArtifacts: ["theme-preview.html"]`.

```
fixture paths recorded: 24
changed: catalogue.json, components.html, components.json
index exception: differs (expected red)
```

- **Changed (3):** `catalogue.json`, `components.json`, `components.html` - exactly the allowed set.
- **Unchanged (21):** every pre-existing variants page - cyberpunk, first_order, gundam, harry_potter_moodboard, metro, shoes, teenage_engineering, yumeroom, tape_deck, blueprint_cad, financial_audit, appliance, executive_briefing, imperial, telemetry_rack, irix, plc_hmi, stratcom, rackmount, wipeout, cyberpunk_light - **no variants.html drifted**.
- **index.html:** exception differs (expected red - the Upcoming anchor and shelf section; policy belongs to Phase 46).

### Browser evidence (ROADMAP criterion 4)

Setup: a plain `node:http` static server over the repo root (`http://127.0.0.1:8137`, favicon 204) and Playwright Chromium via the Playwright MCP tools (`browser_resize` 1280x800 / 320x640, `browser_navigate`, `browser_console_messages` level error, `browser_evaluate` overflow check). Every page showed exactly 1 console warning (the Tailwind Play CDN "should not be used in production" notice) and **0 console errors**.

| Page | 1280px console errors | 1280px overflow | 320px console errors | 320px overflow |
| :--- | :--- | :--- | :--- | :--- |
| index.html | 0 | no (1265) | 0 | no (305) |
| upcoming.html | 0 | no (1280) | 0 | no (305) |
| system7_ui | 0 | no (1280) | 0 | no (320) |
| evangelion_ui | 0 | no (1265) | 0 | **YES - scrollWidth 604 vs 320** |
| steampunk_ui | 0 | no (1265) | 0 | no (305) |
| art_deco_ui | 0 | no (1265) | 0 | no (305) |

(scrollWidth values; overflow = `document.documentElement.scrollWidth > window.innerWidth`.)

- **system7 window raise, observed:** before, finder z 1 / about z 2. Click on the About title bar -> about z **4** (above finder). Focus the finder title bar, ArrowRight -> finder left **24px -> 32px** (+8) and finder z **1 -> 5** (above about 4). Both the click path and the keyboard path raise the window.
- **Shelf surfaces:** index.html shows "Every planned theme is live" (visible, bounding box non-empty) with the meter at 38 and the strip leading `art_deco_ui/`; upcoming.html shows "No themes are planned right now" (visible). 0 shelf cards on both.
- **Finding (evangelion_ui @320px):** `.grid` computes `display: grid` although `(max-width: 719px)` matches and the mobile rule sets `padding: 8px; display: flex` - the class name collides with Tailwind's `.grid { display: grid }` utility, which wins the cascade. The fixed `280px minmax(0,1fr) 300px` columns then overflow: `.panel.sec-magi` sits at left 304, width 300, right 604. The other five pages have no overflow.

## Retro/Period Batch Record

### Variety matrix (C10) - shipped values

| Axis | `system7_ui` | `evangelion_ui` | `steampunk_ui` | `art_deco_ui` |
| :--- | :--- | :--- | :--- | :--- |
| Light/dark intent | **Light** - platinum 1-bit desktop | **Dark** - black command ground | **Light** - sepia parchment ledger | **Dark** - emerald-black editorial |
| Lead font pair | Tahoma / Silkscreen | Oswald / Share Tech Mono | IM Fell English / Cinzel | Cormorant / Marcellus |
| Effect signature | `box {hard, sharp}` + `grain` (noise 0.05) | `crt` + `grain` (0.05, vignette 0.15) + `motion` roll 0.4 | `box {bevel, rounded}` + `grain` (0.05, vignette 0.10) | `grain` only (0.06, vignette 0.18) |
| Layout skeleton | Desktop window-manager (menubar + dithered desktop + z-stacked windows) | Command-console dashboard (hazard banner + three-rail grid) | Instrument cabinet (asymmetric control desk) | Editorial magazine (hero + grid + carousel + footer) |
| Radius | 0 | 0 | 3px | 0 |
| CMP count | 9 | 9 | 9 | 9 |
| Density | consumer | enterprise | consumer | consumer |

**Pairwise check:** no two rows share all five axes. system7 vs evangelion differ on 4 (intent, fonts, effects, skeleton; radius both 0); system7 vs steampunk differ on 4 (fonts, effects, skeleton, radius; both light); system7 vs art_deco differ on 4 (intent, fonts, effects, skeleton); evangelion vs steampunk differ on all 5; evangelion vs art_deco differ on 3 (fonts, effects, skeleton; both dark, radius both 0); steampunk vs art_deco differ on all 5. The two light themes (system7, steampunk) differ on font pair, effects, skeleton and radius; the two dark themes (evangelion, art_deco) differ on font pair, effects and skeleton.

### Effect-family coverage

| Family | Where exercised |
| :--- | :--- |
| box | system7 (`hard`/`sharp`), steampunk (`bevel`/`rounded`) |
| crt | evangelion only (scanlines 0.4, glow 0.6, bloom 0.3, curvature 0.2) |
| grain | all four: system7 0.05; evangelion 0.05 + vignette 0.15; steampunk 0.05 + vignette 0.10; art_deco 0.06 + vignette 0.18 |
| motion | evangelion only (roll, 0.4) |

Families per theme: system7 2, evangelion 3, steampunk 2, art_deco 1 - each theme at most three, and the four palettes are the most distinct of the milestone (no pair shares all five axes above).

### Checker verdict archive (final record)

The UI-SPEC checker raised **exactly two FLAGs and no BLOCKs**, both recorded as resolved:

1. **system7 - generic OK/Cancel alert buttons.** Resolved: system7 alerts never use a generic OK/Cancel pair - the trash alert is **"Don't Empty" / "Empty Trash"** and the restart alert **"Cancel" / "Restart"** (the bomb notice has a single "Continue"). The destructive confirm is kept, identified four ways: its word, a 2px `accentAlt` outline, a 135-degree diagonal **hatch** fill and an inline warning-triangle **glyph**. Escape cancels; **focus** moves to the confirm on open and returns to the trigger on close; the outcome line is `aria-live="polite"`.
2. **steampunk - undeclared destructive/alert colour.** Resolved: `--kd-accentAlt` (patina `#2F5D5A`) carries the role (5.47:1 on background); alert body copy stays `--kd-text` on paper (12.03:1 background / 13.79:1 surface); the gauge red-line band is decorative-only (`#8A2B1D`, no text ever); the Emergency Release confirm is text-led with the same word + 2px `accentAlt` outline + **hatch** + warning **glyph** treatment, Escape cancels, and **focus** returns to the trigger.

### Recorded effect deviations (both resolved, matrices still green)

- **system7 `grain.noise` 0.05** (UI-SPEC said box-only): box-only resolves to `hard|sharp|0|0|0|0|0|0|pulse|0`, the same canonical vector as `gundam_ui`, failing G5 pairwise-distinctness. Shipped `hard|sharp|0|0|0|0|0.05|0|pulse|0`; `gundam_ui` was never touched.
- **evangelion `grain.noise` 0.05** (UI-SPEC said 0.04): 0.04 is below the G1 band floor (`value === 0 || value >= 0.05`). The 0.01 difference never wins the worst-case subset, so the composited table is unchanged.

Both matrices and composited gates still pass with the recorded residual unchanged.

### Empty-shelf record

`planned-themes.json` final bytes, exactly:

```json
{"schemaVersion":1,"planned":[]}
```

Observed on the regenerated surfaces (and in the browser):

- **index.html:** `<h3 class="shelf-empty-heading">Every planned theme is live</h3>`; meter `<span>Themes live</span><span>38 / 38</span>` with `aria-valuenow="38"`; `id="upcoming"` present; **0** `<li class="shelf-card`.
- **upcoming.html:** `<h2 class="shelf-empty-heading">No themes are planned right now</h2>`; **0** `<li class="shelf-card`.
- **Recently-shipped strip:** `<p class="shelf-strip"><span class="shelf-strip-label">Latest in the catalogue:</span><a href="art_deco_ui/" ...>Art-Deco Editorial ...</a>` then steampunk_ui, then evangelion_ui.

The state is **reachable in normal data** (no fixture was involved), **permanent** (the section and the `#upcoming` anchor are never hidden), and the **100% meter is intentional** - the meter hides only when `total === 0`, which never happens while the catalogue is live. Do not "fix" it to disappear.

### Promotion log

| Theme | Promotion commit | Mode | Gate snapshot (from its SUMMARY) |
| :--- | :--- | :--- | :--- |
| system7_ui | `fa1f8a7` | theme add + drain (4 -> 3 planned) | validate PASS 35 entries / 39 pages / 3 planned; generate PASS 41 artifacts; suite 682: 678 pass, 2 expected red, 2 skips |
| evangelion_ui | `ec8c9d6` | theme add + drain (3 -> 2) | validate PASS 36 / 40 / 2; generate PASS 42; suite 682: 678 pass, 2 red, 2 skips |
| steampunk_ui | `541c64b` | theme add + drain (2 -> 1) | validate PASS 37 / 41 / 1; generate PASS 43; suite 682: 678 pass, 2 red, 2 skips |
| art_deco_ui | `e7853f9` | theme add + drain (1 -> 0) | validate PASS 38 / 42 / 0; generate PASS 44; suite 682: 678 pass, 2 red, 2 skips |

### Phase 46 Baseline Ledger (updated)

Record: `sourceCommit 8c66f61` (v2.2 acceptance), sha256, 24 paths today.

**(a) Artifacts changed since the record:** `catalogue.json`, `components.json`, `components.html`, `index.html`, `theme-preview.html`, `upcoming.html` and the **17 variants pages added in Phases 41-45**: abstract_brutalist_ui, submarine_sonar_ui, air_traffic_ui, icu_monitor_ui, mission_control_ui, nuclear_control_ui, trading_terminal_ui, synth_hardware_ui, drum_machine_ui, watchmaker_ui, coffee_bar_ui, bookshop_ui, botanical_ui, system7_ui, evangelion_ui, steampunk_ui, art_deco_ui.

**(b) Baseline-recorded paths among them:** `catalogue.json`, `components.json`, `components.html`, the 17 new variants pages (classify as new) and `index.html` under its exception policy (to be decided). `theme-preview.html` and `upcoming.html` are changed but never recorded - the recorder excludes them from the baseline path set.

- **MUST NOT change unless deliberately attributed:** the 21 pre-existing variants.html hashes (all verified unchanged in this audit).
- **MUST stay as-is:** the algorithm (sha256) and the recorded residual in effects.safety (`first_order_ui` / `label-on-accent` 4.43).
- **Arithmetic:** at 44 artifacts the record set is 41 paths (44 minus `index.html`, `theme-preview.html`, `upcoming.html`); the fixture holds 24 today, so the re-record adds the 17 new variants pages and rewrites the three changed root paths.

### Open items handed to Phase 46

1. **The `index.html` exception policy** - the exception hunk mechanism and its re-record decision.
2. **New-artifact classification** - the 17 variants pages are new since the record; `newArtifacts` currently lists only `theme-preview.html`.
3. **Browser UAT rows** - the four new themes WERE observed (browser run above), but `evangelion_ui` **fails** the 320px no-overflow requirement (scrollWidth 604 vs 320; cause: the `grid` class colliding with Tailwind's `.grid` utility overriding the mobile `display: flex`). This must be fixed (or explicitly accepted as an exception) before Phase 46 criterion 3 can pass. It was **not** fixed here - this plan is audit-only.
4. **Stale root README seed sentence** - `README.md:137-138` still says "A seed exists only as reference material for a theme that has not been built yet - `abstract_brutalist_ui`", but abstract_brutalist_ui is live and 0 seeds remain.
5. **Milestone prose counts** - PROJECT.md and the READMEs to the post-v2.3 reality (38 themes, 44 artifacts, 0 seeds).

## Files Created/Modified

- `.planning/phases/45-retro-period-batch-4/45-05-SUMMARY.md` (created) - this audit record. No source file was created or modified.

## Decisions Made

- The browser run was attempted and completed; the evangelion 320px overflow is recorded as an observed FAIL, never a claimed PASS.
- Per-path fixture hashing (not the first-mismatch assertion) is the byte-baseline evidence of record.
- The empty shelf is proven from normal data on both surfaces, markup and browser.
- The Phase 46 ledger is pre-written with two separate lists (changed vs recorded) and the MUST-NOT-change set.

## Deviations from Plan

None - the plan executed as written. No source file changed; the only written file is the SUMMARY. (Process note: the working tree at start carried the orchestrator-owned `M .planning/STATE.md` and untracked `45-UI-SPEC.md`; the plan expected them committed beforehand. Neither was touched or committed by this plan, and STATE.md/ROADMAP.md were not updated - the orchestrator owns those writes.)

## Issues Encountered

- PowerShell mangles nested quotes in `node -e` snippets on this host; the plan's inline snippets were run as equivalent temp `.mjs` files (outside the repo). All of them pass.
- evangelion_ui overflows at 320px (see the browser evidence and open item 3) - recorded for Phase 46, not fixed.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- All four ROADMAP criteria are evidenced except the 320px half of criterion 4, which has one recorded failure (evangelion_ui).
- The empty shelf renders honestly in normal data on both surfaces.
- The Phase 46 baseline ledger is pre-written; the single re-record remains Phase 46's.

## Self-Check: PASSED

- The SUMMARY exists at the plan's artifact path `.planning/phases/45-retro-period-batch-4/45-05-SUMMARY.md`.
- No source file changed: the working tree lists only this SUMMARY plus the pre-existing orchestrator-owned `STATE.md` modification and untracked `45-UI-SPEC.md`.
