---
phase: 44-consumer-editorial-batch-3
plan: 01
subsystem: ui
tags: [mockup, coffee-bar, light-theme, contrast-gate, promotion, tailwind-play-cdn, vanilla-js]

# Dependency graph
requires:
  - phase: 43-retro-period-batch
    provides: the 31-theme tree, the promotion workflow and the expected-red byte baseline
provides:
  - coffee_bar_ui as a live theme (mockup, README, manifest entry at order 32, 10-token theme set with effects, variants page)
  - the drained planned shelf (6 rows, orders 11..16 unrenumbered)
  - engine-math proof that a light theme passes the 8-pair matrix and the composited overlay gate with zero exemptions
affects: [44-02 bookshop_ui, 44-03 botanical_ui, 46 byte-baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one static hook in a template element, repeated at runtime on every cloned card (hook count stays 9 while DRINK_CARD repeats)
    - light-theme contrast proven over an in-memory token object before the manifest write, then re-proven over the committed themes.json
    - single atomic promotion commit: mockup + README + manifest + theme set + drain + artifacts + pins

key-files:
  created:
    - coffee_bar_ui/index.html
    - coffee_bar_ui/README.md
    - coffee_bar_ui/variants.html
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
  - "DRINK_CARD's hook lives on the card markup inside a template element: exactly 9 data-component attributes statically, every cloned card repeating the identical string at runtime (the verify gate requires 9; the UI-SPEC requires the repeat)."
  - "The contrast proof ran over an in-memory token object BEFORE the manifest entry existed, preserving PROMOTION.md's no-pre-staging rule while keeping proof-first ordering."
  - "Below 1024px the ticket is a fixed bottom summary bar with a disclosure panel rather than a sticky in-flow element, so the bar is reachable from anywhere on the page."

patterns-established:
  - "Light-theme promotion: author tokens, prove both engine gates in memory, then manifest -> theme set -> drain -> validate -> generate -> pins -> one commit."
  - "README CMP rows and page hooks reconcile 1:1 by token set (9 each here)."

requirements-completed: [MOCK-04]

# Metrics
duration: single session
completed: 2026-12-11
---

# Phase 44 Plan 01: Coffee Bar promotion Summary

**coffee_bar_ui live everywhere at once: a 9-hook kraft-paper ordering counter with five stateful behaviours, a zero-exemption light theme set (8/8 matrix pairs, composited gate clean), manifest order 32, planned shelf drained to 6, and every artifact and pin regenerated in one commit**

## Performance

- **Duration:** one session (not instrumented)
- **Started:** 2026-12-11
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 18 in the promotion commit (3 created, 15 modified)

## Accomplishments
- `coffee_bar_ui/index.html`: one self-contained page with exactly 9 region hooks (CMP-01..09), one `h1` ("Roast & Ritual"), the four-size/two-weight type scale, and five stateful behaviours - tab filtering with roving tabindex, a live-price customization sheet with size-first validation, an order ticket with undo and a text-led confirmed clear, the signature timed tracker with pause/resume, and a multi-select tasting-note origin filter with an honest empty state.
- `coffee_bar_ui/README.md`: house-format README with a 1:1 nine-entry CMP list, the reconstructed marker, all six house sections and zero scaffold residue.
- Zero-exemption light-theme contrast: the exact UI-SPEC token set returns `[]` from both `checkContrast` and `checkCompositedContrast`; the only recorded residual in the tree remains `first_order_ui/label-on-accent 4.43`.
- One atomic promotion commit (`4d0ba24`) carrying the mockup, README, manifest entry, theme set, planned drain, six regenerated artifacts, the new variants page and six pin updates.
- Gates at landing: `validate --strict` 0 errors / 0 warnings over 32 entries, 36 pages, 32 themes, 6 planned; `generate --check` clean over 38 artifacts; suite 682 tests - 678 pass, 2 expected byte-baseline fails, 2 skips.

## Task Commits

Each task was committed atomically:

1. **Task 1: Author the coffee_bar_ui mockup and house README** - folded into `4d0ba24` (the plan forbids committing task 1 alone; the promotion is one commit)
2. **Task 2: Prove contrast, add the manifest entry, drain the planned row, author the theme set, regenerate, sweep pins, gate, commit** - `4d0ba24` (feat)

**Plan metadata:** the SUMMARY commit that follows (docs)

## Files Created/Modified
- `coffee_bar_ui/index.html` - the single-file coffee-bar counter (markup, inline SVGs, CSS, state script)
- `coffee_bar_ui/README.md` - the house-format theme README
- `coffee_bar_ui/variants.html` - the generated variants page
- `mockups.json` - coffee entry at order 32, status live (32 entries, 0 seeds)
- `themes.json` - the coffee 10-token set plus box/grain/motion effects (32 themes)
- `planned-themes.json` - drained to 6 rows, orders 11..16 untouched
- `index.html`, the catalogue artifact set (`catalogue.json`, `components.json`, `components.html`), `theme-preview.html`, `upcoming.html` - regenerated artifacts
- `scripts/lib/planned.test.mjs`, `themes.data.test.mjs`, `manifest.test.mjs`, `markdown-corpus.test.mjs`, `byte-baseline.test.mjs`, `components.test.mjs` - deliberate pin updates

## Decisions Made
- **DRINK_CARD hook placement.** The plan asks the hook to repeat on every card, but its own verify gate requires exactly 9 `data-component=` occurrences. The card markup lives in a `<template>` with the single hook; every cloned card repeats the identical string at runtime, and cards are filled with `createElement`/`textContent` only (no interpolated `innerHTML`).
- **Mobile ticket.** At <=1023px the ticket is a fixed bottom bar with a `View ticket · N · $total` disclosure (`aria-expanded`) rather than a sticky in-flow rail, keeping the summary reachable anywhere while the desktop rail stays `lg:sticky lg:top-6`.
- **Reduced motion.** Under `prefers-reduced-motion` the CSS disables the steam breath, the progress transition and all long transitions; the 2.5s step timing is retained so the tracker's semantics do not change, only its motion.
- **Chalkboard and seal.** The chalkboard uses the text token as ground and the background token as chalk (the same checked pair, inverted); research terracotta `#C96F4A` and sage `#7A8B63` appear only as decorative illustration fills, never text.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Plan-internal tension: repeated hook vs exactly 9 hooks**
- **Found during:** Task 1 (authoring the mockup)
- **Issue:** The layout bullet says DRINK_CARD repeats its hook on every card, but the verify gate counts exactly 9 `data-component=` attributes; a literal repeat would produce 13+ and fail the gate.
- **Fix:** One hook string on the card template; cards are cloned per drink at runtime, so every rendered card carries the identical hook while the static source holds exactly 9.
- **Files modified:** coffee_bar_ui/index.html
- **Verification:** hook count 9; README/hook reconciliation reports 9; components index matched count rose by exactly 9 (104 -> 113).
- **Committed in:** 4d0ba24

**2. [Rule 3 - Blocking] PowerShell quoting mangles the plan's inline `node -e` verify snippets**
- **Found during:** Task 1 and Task 2 verification
- **Issue:** The plan's one-liner gates embed escaped double quotes that PowerShell rewrites, producing a `SyntaxError` unrelated to the code.
- **Fix:** Ran the identical checks from temporary `.mjs` harness files instead of inline eval; the checks themselves are unchanged (guard strings, iframe-safety regex, contrast engine math, planned drain).
- **Files modified:** none in the repo (harnesses lived under the OS temp dir)
- **Verification:** Every equivalent gate passed with the same assertions.
- **Committed in:** n/a (verification-only)

---

**Total deviations:** 2 auto-fixed (both blocking/verification-level)
**Impact on plan:** No scope creep; the promotion commit is exactly the planned change set.

## Engine-Math Contrast Proof

Run before the themes.json write over an in-memory token object, then re-run over the committed entry:

| Pair (fg on bg) | Ratio | Worst-case composite | Min |
| :--- | ---: | :--- | ---: |
| text-on-background | 11.95 | = flat | 4.5 |
| text-on-surface | 12.79 | = flat | 4.5 |
| muted-on-background | 6.24 | = flat | 4.5 |
| muted-on-surface | 6.68 | = flat | 4.5 |
| accent-on-background | 5.49 | = flat | 4.5 |
| label-on-accent | 5.49 | 5.18 (vignette) | 4.5 |
| border-on-background | 3.91 | = flat | 3 |
| focus-on-background | 5.24 | = flat | 3 |

`checkContrast` -> `[]`; `checkCompositedContrast` -> `[]`. No exemption was added or changed; `CONTRAST_EXEMPTIONS` stays empty and the recorded `first_order_ui/label-on-accent 4.43` residual is untouched (effects.safety passes, exit 0).

## Pin Table

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| planned.test.mjs ~:412 | 7 pinned ids incl. coffee_bar_ui | 6 ids, comment says 6 | coffee is live |
| planned.test.mjs ~:425 | `file.planned.length === 7` | `=== 6` | one row drained |
| planned.test.mjs ~:427 | `Array.from({length:7}, i+10)` | `Array.from({length:6}, i+11)` | no renumbering |
| planned.test.mjs ~:473 | `items.length === 7` | `=== 6` | merge of manifest + shelf |
| themes.data.test.mjs ~:33 | themes 31 | 32 | new theme set |
| manifest.test.mjs ~:58 | entries 31 | 32 | new live entry |
| markdown-corpus.test.mjs ~:47/:51 | 33 | 34 | new README |
| byte-baseline.test.mjs ~:112/:117 | artifacts 37 | 38 | new variants page |
| components.test.mjs ~:452-461 | 31 themes / 337 / 327 / 114 / 104 | 32 / 346 / 336 / 123 / 113 | verified from real components.json output |

Never deleted an assertion; `unmatchedHooks` stays 10, `readmeOnly` 223, `htmlOnly` 10, `ambiguous` 0.

## Promotion Gate Snapshot

```
validate --strict : 32 entries, 36 pages, 32 folders, 32 themes, 6 planned - 0 errors, 0 warnings
generate --check  : clean over 38 artifacts (6 root + 32 variants)
suite             : 682 tests - 678 pass, 2 fail (expected byte baseline), 2 skipped
byte drift        : exactly catalogue.json, components.json, components.html (no variants)
```

The two expected reds are "the 24 pre-existing artifacts are byte-identical to the recorded baseline" (first named drift: catalogue.json) and "index.html differs only by the hero hunk". The baseline was never re-recorded.

## Drained-Row Record

`coffee_bar_ui` was order 10 (density consumer, palette `#F6EFE4,#3B2A20,#C96F4A,#7A8B63`, tags food/cafe/ordering) and is deleted from `planned-themes.json`. The shelf now holds, in file order: bookshop_ui (11), botanical_ui (12), system7_ui (13), evangelion_ui (14), steampunk_ui (15), art_deco_ui (16) - no order renumbered.

## Variety Checklist Row

| Axis | coffee_bar_ui |
| :--- | :--- |
| Light/dark intent | Light - warm cream counter |
| Font pair | Fraunces + DM Sans (+ JetBrains Mono) |
| Effect signature | Paper grain + steam pulse; soft rounded boxes |
| Layout skeleton | Counter split: menu board <-> sticky order ticket |
| Radius | 8px |
| Signature interaction | Order builder -> timed status tracker |

## Issues Encountered
- None beyond the two deviations above. Tailwind Play CDN rewrites all variants on `generate` but their bytes were unchanged (git shows no variants diff).

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- coffee_bar_ui is the tracer: 44-02 (bookshop) repeats the proven order (in-memory contrast proof -> manifest -> theme set -> drain -> validate -> generate -> pins -> one commit).
- Counts for the next plan: 32 entries, 36 pages, 32 themes, 6 planned, 38 artifacts; components 346/336/123/113.

## Self-Check

- `coffee_bar_ui/index.html` - FOUND
- `coffee_bar_ui/README.md` - FOUND
- `coffee_bar_ui/variants.html` - FOUND
- commit `4d0ba24` - FOUND

## Self-Check: PASSED

---
*Phase: 44-consumer-editorial-batch-3*
*Completed: 2026-12-11*
