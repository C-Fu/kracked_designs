---
phase: 44-consumer-editorial-batch-3
plan: 03
subsystem: ui
tags: [mockup, botanical, light-theme, contrast-gate, promotion, tailwind-play-cdn, vanilla-js]

# Dependency graph
requires:
  - phase: 44-consumer-editorial-batch-3
    plan: 44-02
    provides: the 33-theme tree, the twice-proven light-theme promotion order and the expected-red byte baseline
provides:
  - botanical_ui as a live theme (mockup, README, manifest entry at order 34, 10-token theme set with effects, variants page)
  - the drained planned shelf (4 rows, orders 13..16 unrenumbered)
  - engine-math proof that a third light theme passes the 8-pair matrix and the composited overlay gate with zero exemptions
affects: [46 byte-baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one small in-memory care model re-rendered by createElement/textContent, so watering a plant repaints its health, next-water date and the calendar in one pass
    - generated SVG leaves per plant data (shape + vein count) - no image asset anywhere on the page
    - light-theme contrast proven over an in-memory token object before the manifest write, then re-proven over the committed themes.json
    - single atomic promotion commit: mockup + README + manifest + theme set + drain + artifacts + pins

key-files:
  created:
    - botanical_ui/index.html
    - botanical_ui/README.md
    - botanical_ui/variants.html
  modified:
    - mockups.json
    - themes.json
    - planned-themes.json
    - index.html
    - catalogue.json
    - components.json
    - components.html
    - theme-preview.html
    - upcoming.html
    - scripts/lib/planned.test.mjs
    - scripts/lib/themes.data.test.mjs
    - scripts/lib/manifest.test.mjs
    - scripts/lib/markdown-corpus.test.mjs
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/components.test.mjs

key-decisions:
  - "grain.noise is authored at 0.05, not the UI-SPEC's 0.04: the effects G1 floor in effects.data.test.mjs requires every non-zero strength to be >= 0.05 (cap 0.08). The vignette (0.08) and roll motion (0.2) are the UI-SPEC values, and the engine math over the final set is clean."
  - "The UI-SPEC botanical header says 'ships 7' interactions but enumerates 8; all 8 ship and the header is recorded as a miscount, not a feature drop."
  - "The hero care band carries the progress ring (the plan's layout bullet); the CARE_TASKS checklist drives it, and its aria-valuemax/now/text and visible 'N of M' readout come from the same model."
  - "The contrast proof ran over an in-memory token object BEFORE the manifest entry existed (orchestrator directive), preserving PROMOTION.md's no-pre-staging rule; it was re-run over the committed themes.json entry afterwards."
  - "Plant cards repeat the identical PLANT_COLLECTION_GRID hook string at runtime via dataset.component while the static source holds exactly one hook per region (9 total)."
  - "The destructive treatment is never colour alone: word, 2px accentAlt outline, diagonal hatch and a warning triangle, in an aria-live=polite row, with focus to the confirm on open, back to the trigger on cancel, and Escape cancelling."

patterns-established:
  - "Third light-theme promotion through the same order: prove both engine gates in memory, then manifest -> theme set -> drain -> validate -> generate -> pins -> one commit."
  - "README CMP rows and page hooks reconcile 1:1 by token set (9 each here)."

requirements-completed: [MOCK-04]

# Metrics
duration: single session
completed: 2026-12-11
---

# Phase 44 Plan 03: Plant Care Companion promotion Summary

**botanical_ui live everywhere at once: a 9-hook plant-care dashboard with 8 stateful behaviours, a zero-exemption light theme set (8/8 matrix pairs, tightest 4.75, composited gate clean), manifest order 34, planned shelf drained to 4, and every artifact and pin regenerated in one commit**

## Performance

- **Duration:** one session (not instrumented)
- **Started:** 2026-12-11
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 18 in the promotion commit (3 created, 15 modified)

## Accomplishments
- `botanical_ui/index.html`: one self-contained page with exactly 9 region hooks (CMP-01..09), one `h1` (the greeting), the four-size/two-weight type scale, generated SVG leaves per plant, and 8 stateful behaviours - plant selection with heading focus, the signature Water-now cascade (last-watered to today, next water to today + interval, health +6 capped at 100, matching care task ticked, calendar repainted, polite toast with Undo, button disabled as "Watered today"), the care-task progress ring, the week/month calendar toggle with day selection and today's `aria-current="date"`, the N/E/S/W light meter with lux and recommendation text, the encyclopedia search + category filter with an honest empty state, the propagation stage advance with its premature-advance error, and the season tips switcher.
- `botanical_ui/README.md`: house-format README with a 1:1 nine-entry CMP list, the reconstructed marker, all six house sections, an 8-behaviour statement and zero scaffold residue.
- Zero-exemption light-theme contrast: the exact UI-SPEC token set returns `[]` from both `checkContrast` and `checkCompositedContrast`; the only recorded residual in the tree remains `first_order_ui/label-on-accent 4.43` (effects.safety 12/12 pass).
- One atomic promotion commit (`a0fb4b9`) carrying the mockup, README, manifest entry, theme set, planned drain, six regenerated root artifacts, the new variants page and six pin updates.
- Gates at landing: `validate --strict` 0 errors / 0 warnings over 34 entries, 38 pages, 34 themes, 4 planned; `generate --check` clean over 40 artifacts; suite 682 tests - 678 pass, 2 expected byte-baseline fails, 2 skips.

## Task Commits

Each task was committed atomically:

1. **Task 1: Author the botanical_ui mockup and house README** - folded into `a0fb4b9` (the plan forbids committing task 1 alone; the promotion is one commit)
2. **Task 2: Prove contrast, add the manifest entry, drain the planned row, author the theme set, regenerate, sweep pins, gate, commit** - `a0fb4b9` (feat)

**Plan metadata:** the SUMMARY commit that follows (docs)

## Files Created/Modified
- `botanical_ui/index.html` - the single-file plant-care dashboard (markup, generated SVG leaves, botanical CSS, the inline care-model script)
- `botanical_ui/README.md` - the house-format theme README
- `botanical_ui/variants.html` - the generated variants page
- `mockups.json` - botanical entry at order 34, status live (34 entries, 0 seeds)
- `themes.json` - the botanical 10-token set plus soft/rounded box, grain (noise 0.05, vignette 0.08) and roll 0.2 motion (34 themes)
- `planned-themes.json` - drained to 4 rows, orders 13..16 untouched
- `index.html`, the catalogue artifact set (`catalogue.json`, `components.json`, `components.html`), `theme-preview.html`, `upcoming.html` - regenerated artifacts
- `scripts/lib/planned.test.mjs`, `themes.data.test.mjs`, `manifest.test.mjs`, `markdown-corpus.test.mjs`, `byte-baseline.test.mjs`, `components.test.mjs` - deliberate pin updates

## Decisions Made
- **grain.noise floor.** The UI-SPEC authors 0.04, below the G1 perceptibility floor (effects.data.test.mjs asserts every non-zero strength is >= 0.05). Authored 0.05, cap 0.08; the engine math was re-run over the final set and both gates stayed clean.
- **Behaviour-count reconciliation.** The UI-SPEC botanical section header says "ships 7" but its numbered list has 8 entries. The plan ships all 8; the header is a miscount, not a dropped feature.
- **Ring placement.** The plan's layout bullet places the progress ring in the hero care band; the CARE_TASKS checklist updates it (aria-valuemin/max/now, aria-valuetext and the visible "N of M").
- **Calendar view.** Week strip around today (Monday start) and the current month grid; today carries `aria-current="date"` in both, selected days carry `aria-pressed`, and every day button carries the full "Tue 15 Dec, 2 plants due" label.
- **Propagation error.** A cutting needs 2 logged weeks before leaving Cut; the premature attempt renders the exact contract copy ("This cutting isn't ready to pot yet." / "Advance it to Rooting first.") in the inline error region.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] PowerShell quoting mangles the plan's inline `node -e` verify snippets**
- **Found during:** Task 1 and Task 2 verification
- **Issue:** The plan's one-liner gates embed escaped double quotes that PowerShell rewrites, producing a `SyntaxError` unrelated to the code (same failure 44-01 and 44-02 recorded).
- **Fix:** Ran the identical checks from temporary `.mjs` harness files under the OS temp directory; the checks themselves are unchanged (guard strings, iframe-safety regex, hook count, README reconciliation, contrast engine math, planned drain).
- **Files modified:** none in the repo (harnesses lived outside the tree)
- **Verification:** Every equivalent gate passed with the same assertions.
- **Committed in:** n/a (verification-only)

**2. [Rule 2 - Correctness] grain.noise raised from the UI-SPEC's 0.04 to the contract floor 0.05**
- **Found during:** Task 2 step 2 (authoring the theme set)
- **Issue:** 0.04 is a non-zero strength below the G1 floor of 0.05, which the effects data test rejects.
- **Fix:** Authored 0.05 (cap 0.08) and re-proved both contrast gates; no threshold, cap or exemption was changed.
- **Files modified:** themes.json
- **Verification:** `checkContrast` and `checkCompositedContrast` both `[]`; effects.data and effects.safety pass.
- **Committed in:** a0fb4b9

---

**Total deviations:** 1 auto-fixed correctness value, 1 verification-level
**Impact on plan:** No scope creep; the promotion commit is exactly the planned change set.

## Engine-Math Contrast Proof

Run before the manifest write over an in-memory token object, then re-run over the committed `themes.json` entry:

| Pair (fg on bg) | Ratio | Worst-case composite | Min |
| :--- | ---: | :--- | ---: |
| text-on-background | 11.34 | = flat | 4.5 |
| text-on-surface | 12.15 | = flat | 4.5 |
| muted-on-background | 5.46 | = flat | 4.5 |
| muted-on-surface | 5.85 | = flat | 4.5 |
| accent-on-background | 5.63 | = flat | 4.5 |
| label-on-accent | 5.63 | 5.43 (vignette) | 4.5 |
| border-on-background | 3.51 | = flat | 3 |
| focus-on-background | 4.75 | = flat | 3 |

`checkContrast` -> `[]`; `checkCompositedContrast` -> `[]`. No exemption was added or changed; `CONTRAST_EXEMPTIONS` stays empty and the recorded `first_order_ui/label-on-accent 4.43` residual is untouched (`node --test scripts/lib/effects.safety.test.mjs`: 12 pass, 0 fail).

## Pin Table

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| planned.test.mjs ~:412-419 | 5 pinned ids incl. botanical_ui | 4 ids, comment says 4 | botanical is live |
| planned.test.mjs ~:421-425 | `planned.length === 5`; orders `i + 12` | `=== 4`; orders `i + 13` | one row drained, no renumbering |
| planned.test.mjs ~:468-471 | `items.length === 5` | `=== 4` | merge of manifest + shelf |
| themes.data.test.mjs :33 | themes 33 | 34 | new theme set |
| manifest.test.mjs :58 | entries 33 | 34 | new live entry |
| markdown-corpus.test.mjs :47/:51 | 35 | 36 | new README |
| byte-baseline.test.mjs :112/:117 | 39 artifacts / 37 HTML pages | 40 / 38 | new variants page |
| components.test.mjs :452-461 | 33 / 356 / 346 / 133 / 123 | 34 / 365 / 355 / 142 / 132 | verified from real components.json output |

Never deleted an assertion; `unmatchedHooks` stays 10, `readmeOnly` 223, `htmlOnly` 10, `ambiguous` 0.

## Promotion Gate Snapshot

```
validate --strict : 34 entries, 38 pages, 34 folders, 34 themes, 4 planned - 0 errors, 0 warnings
generate --check  : clean over 40 artifacts (6 root + 34 variants)
suite             : 682 tests - 678 pass, 2 fail (expected byte baseline), 2 skipped
byte drift        : exactly catalogue.json, components.json, components.html (no variants)
```

The two expected reds are "the 24 pre-existing artifacts are byte-identical to the recorded baseline" (first named drift: catalogue.json; the full drift set was checked against the fixture and is exactly the three root artifacts) and "index.html differs only by the hero hunk". The baseline was never re-recorded and no variants.html appears.

## Drained-Row Record

`botanical_ui` was order 12 (density consumer, palette `#F3EFE3,#2F4A32,#B4654A,#9CAF88`, tags nature/plants/app) and is deleted from `planned-themes.json`. The shelf now holds, in file order: system7_ui (13), evangelion_ui (14), steampunk_ui (15), art_deco_ui (16) - no order renumbered. The shelf meter reads 34 live of 38.

## Variety Checklist Row

| Axis | botanical_ui |
| :--- | :--- |
| Light/dark intent | Light - botanical cream |
| Font pair | Fraunces + Nunito Sans (+ IBM Plex Mono) |
| Effect signature | Paper grain + leaf-drift roll; soft rounded boxes |
| Layout skeleton | Care dashboard: task-first grid + right rail |
| Radius | 12px |
| Signature interaction | Watering a plant updates health + calendar |

## Issues Encountered
- None beyond the two deviations above. Tailwind Play CDN rewrites all variants on `generate` but their bytes were unchanged (git shows no variants diff).

## Known Stubs
None - every panel is wired to the in-memory model; the encyclopedia empty state is an intentional reachable state, not a stub.

## Threat Flags
None - the page adds no network endpoint, no storage and no parent-frame access; the grep gate (iframe-safety) is clean and the Tailwind CDN remains the only third-party script.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- MOCK-04 is fully delivered: all three consumer/editorial themes are live, each with its light-theme contrast proof.
- The shelf is down to the retro batch (4 planned rows, orders 13..16); the byte baseline is still expected-red and Phase 46 owns its single re-record.

## Self-Check

- `botanical_ui/index.html` - FOUND
- `botanical_ui/README.md` - FOUND
- `botanical_ui/variants.html` - FOUND
- commit `a0fb4b9` - FOUND

## Self-Check: PASSED

---
*Phase: 44-consumer-editorial-batch-3*
*Completed: 2026-12-11*
