---
phase: 44-consumer-editorial-batch-3
plan: 02
subsystem: ui
tags: [mockup, bookshop, light-theme, contrast-gate, promotion, tailwind-play-cdn, vanilla-js]

# Dependency graph
requires:
  - phase: 44-consumer-editorial-batch-3
    plan: 44-01
    provides: the 32-theme tree, the tray-promoted light-theme workflow and the expected-red byte baseline
provides:
  - bookshop_ui as a live theme (mockup, README, manifest entry at order 33, 10-token theme set with effects, variants page)
  - the drained planned shelf (5 rows, orders 12..16 unrenumbered)
  - engine-math proof that a second light theme passes the 8-pair matrix and the composited overlay gate with zero exemptions
affects: [44-03 botanical_ui, 46 byte-baseline re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one basket region rendered into two containers (desktop popover + mobile dialog) by one render function, with focus restored deliberately after every re-render
    - deterministic typographic covers: a title hash plus genre offset selects one of six CSS cover palettes, so no image asset exists
    - light-theme contrast proven over an in-memory token object before the manifest write, then re-proven over the committed themes.json

key-files:
  created:
    - bookshop_ui/index.html
    - bookshop_ui/README.md
    - bookshop_ui/variants.html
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
  - "The contrast proof ran over an in-memory token object BEFORE the manifest entry existed (orchestrator directive), preserving PROMOTION.md's no-pre-staging rule while keeping proof-first ordering; it was re-run over the committed themes.json entry afterwards."
  - "Book cards carry the identical BOOK_GRID hook string at runtime via dataset.component while the static source holds exactly one hook per region (10 total): the grid is the region, individual covers are not extra regions."
  - "The destructive confirmation is never colour alone: the Remove control carries its word, a 2px accentAlt outline, a diagonal hatch and a warning-triangle SVG, with Escape cancelling and focus moved to the confirm on open and back to the trigger on cancel."

patterns-established:
  - "Second light-theme promotion through the same order: prove both engine gates in memory, then manifest -> theme set -> drain -> validate -> generate -> pins -> one commit."
  - "README CMP rows and page hooks reconcile 1:1 by token set (10 each here)."

requirements-completed: [MOCK-04]

# Metrics
duration: single session
completed: 2026-12-11
---

# Phase 44 Plan 02: Independent Bookshop promotion Summary

**bookshop_ui live everywhere at once: a 10-hook paper-editorial storefront with six stateful behaviours, a zero-exemption light theme set (8/8 matrix pairs, composited gate clean), manifest order 33, planned shelf drained to 5, and every artifact and pin regenerated in one commit**

## Performance

- **Duration:** one session (not instrumented)
- **Started:** 2026-12-11
- **Completed:** 2026-12-11
- **Tasks:** 2
- **Files modified:** 18 in the promotion commit (3 created, 15 modified)

## Accomplishments
- `bookshop_ui/index.html`: one self-contained page with exactly 10 region hooks (CMP-01..10), one `h1` ("The Marginalia"), the four-size/two-weight type scale, typographic covers generated from each title, and six stateful behaviours - shelf filtering with live per-shelf counts, live search by title/author/ISBN with a polite count and clear button, a detail panel with heading focus and Escape-to-return, a basket with quantity steppers and an inline removal confirmation (popover, side sheet and native `<dialog>` presentations), reading-list save/unsave synced between panel and strip, and a staff-pick rotation with a short crossfade.
- `bookshop_ui/README.md`: house-format README with a 1:1 ten-entry CMP list, the reconstructed marker, all six house sections and zero scaffold residue.
- Zero-exemption light-theme contrast: the exact UI-SPEC token set returns `[]` from both `checkContrast` and `checkCompositedContrast`; the only recorded residual in the tree remains `first_order_ui/label-on-accent 4.43` (effects.safety 12/12 pass).
- One atomic promotion commit (`e821541`) carrying the mockup, README, manifest entry, theme set, planned drain, six regenerated root artifacts, the new variants page and six pin updates.
- Gates at landing: `validate --strict` 0 errors / 0 warnings over 33 entries, 37 pages, 33 themes, 5 planned; `generate --check` clean over 39 artifacts; suite 682 tests - 678 pass, 2 expected byte-baseline fails, 2 skips.

## Task Commits

Each task was committed atomically:

1. **Task 1: Author the bookshop_ui mockup and house README** - folded into `e821541` (the plan forbids committing task 1 alone; the promotion is one commit)
2. **Task 2: Prove contrast, add the manifest entry, drain the planned row, author the theme set, regenerate, sweep pins, gate, commit** - `e821541` (feat)

**Plan metadata:** the SUMMARY commit that follows (docs)

## Files Created/Modified
- `bookshop_ui/index.html` - the single-file bookshop wall (markup, inline SVG, editorial CSS, state script)
- `bookshop_ui/README.md` - the house-format theme README
- `bookshop_ui/variants.html` - the generated variants page
- `mockups.json` - bookshop entry at order 33, status live (33 entries, 0 seeds)
- `themes.json` - the bookshop 10-token set plus hard/sharp box and grain effects, no motion family (33 themes)
- `planned-themes.json` - drained to 5 rows, orders 12..16 untouched
- `index.html`, the catalogue artifact set (`catalogue.json`, `components.json`, `components.html`), `theme-preview.html`, `upcoming.html` - regenerated artifacts
- `scripts/lib/planned.test.mjs`, `themes.data.test.mjs`, `manifest.test.mjs`, `markdown-corpus.test.mjs`, `byte-baseline.test.mjs`, `components.test.mjs` - deliberate pin updates

## Decisions Made
- **Contrast-proof ordering.** The proof ran against an in-memory token object (never written to `themes.json` first, which would be a `THEME-02` extra theme), then again against the committed entry.
- **Basket duplication.** One region, one render function, two containers (desktop popover and mobile dialog); confirm state is shared and focus is restored to the matching control after each re-render.
- **Repeated hook at runtime.** Rendered cards set `dataset.component` to the identical `CMP-04 // BOOK_GRID` string, keeping the static hook count at exactly 10.
- **Removal confirmation.** The Remove control is identified by word, outline, hatch and icon; Escape cancels; focus moves to the confirm on open and back to the trigger on cancel; the row is `aria-live="polite"`.
- **Typographic covers.** Six non-token cover palettes are chosen by a title hash plus genre offset - no image asset, deterministic per book.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] PowerShell quoting mangles the plan's inline `node -e` verify snippets**
- **Found during:** Task 1 and Task 2 verification
- **Issue:** The plan's one-liner gates embed escaped double quotes that PowerShell rewrites, producing a `SyntaxError` unrelated to the code (same failure 44-01 recorded).
- **Fix:** Ran the identical checks from temporary `.mjs` harness files under the OS temp directory; the checks themselves are unchanged (guard strings, iframe-safety regex, hook count, README reconciliation, contrast engine math, planned drain).
- **Files modified:** none in the repo (harnesses lived outside the tree)
- **Verification:** Every equivalent gate passed with the same assertions.
- **Committed in:** n/a (verification-only)

---

**Total deviations:** 1 auto-fixed (verification-level)
**Impact on plan:** No scope creep; the promotion commit is exactly the planned change set.

## Engine-Math Contrast Proof

Run before the manifest write over an in-memory token object, then re-run over the committed `themes.json` entry:

| Pair (fg on bg) | Ratio | Worst-case composite | Min |
| :--- | ---: | :--- | ---: |
| text-on-background | 14.16 | = flat | 4.5 |
| text-on-surface | 15.15 | = flat | 4.5 |
| muted-on-background | 6.65 | = flat | 4.5 |
| muted-on-surface | 7.11 | = flat | 4.5 |
| accent-on-background | 9.35 | = flat | 4.5 |
| label-on-accent | 9.35 | 8.71 (vignette) | 4.5 |
| border-on-background | 3.67 | = flat | 3 |
| focus-on-background | 8.64 | = flat | 3 |

`checkContrast` -> `[]`; `checkCompositedContrast` -> `[]`. No exemption was added or changed; `CONTRAST_EXEMPTIONS` stays empty and the recorded `first_order_ui/label-on-accent 4.43` residual is untouched (`node --test scripts/lib/effects.safety.test.mjs`: 12 pass, 0 fail).

## Pin Table

| File:line | Old | New | Why |
| :--- | :--- | :--- | :--- |
| planned.test.mjs ~:412-420 | 6 pinned ids incl. bookshop_ui | 5 ids, comment says 5 | bookshop is live |
| planned.test.mjs ~:422-427 | `file.planned.length === 6`; orders `i + 11` | `=== 5`; orders `i + 12` | one row drained, no renumbering |
| planned.test.mjs ~:469-472 | `items.length === 6` | `=== 5` | merge of manifest + shelf |
| themes.data.test.mjs :33 | themes 32 | 33 | new theme set |
| manifest.test.mjs :58 | entries 32 | 33 | new live entry |
| markdown-corpus.test.mjs :47/:51 | 34 | 35 | new README |
| byte-baseline.test.mjs :112/:117 | 38 artifacts / 36 HTML pages | 39 / 37 | new variants page |
| components.test.mjs :452-461 | 32 / 346 / 336 / 123 / 113 | 33 / 356 / 346 / 133 / 123 | verified from real components.json output |

Never deleted an assertion; `unmatchedHooks` stays 10, `readmeOnly` 223, `htmlOnly` 10, `ambiguous` 0.

## Promotion Gate Snapshot

```
validate --strict : 33 entries, 37 pages, 33 folders, 33 themes, 5 planned - 0 errors, 0 warnings
generate --check  : clean over 39 artifacts (6 root + 33 variants)
suite             : 682 tests - 678 pass, 2 fail (expected byte baseline), 2 skipped
byte drift        : exactly catalogue.json, components.json, components.html (no variants)
```

The two expected reds are "the 24 pre-existing artifacts are byte-identical to the recorded baseline" (first named drift: catalogue.json) and "index.html differs only by the hero hunk". The baseline was never re-recorded and no variants.html appears.

## Drained-Row Record

`bookshop_ui` was order 11 (density consumer, palette `#F7F1E5,#4A1F24,#2F4A3A,#C7A76A`, tags retail/books/editorial) and is deleted from `planned-themes.json`. The shelf now holds, in file order: botanical_ui (12), system7_ui (13), evangelion_ui (14), steampunk_ui (15), art_deco_ui (16) - no order renumbered.

## Variety Checklist Row

| Axis | bookshop_ui |
| :--- | :--- |
| Light/dark intent | Light - paper editorial |
| Font pair | Libre Baskerville + Inter (+ Courier Prime) |
| Effect signature | Paper grain + hard sharp rules; no motion token |
| Layout skeleton | Editorial shelf wall: hero -> shelf rail -> typographic grid -> side panel |
| Radius | 3px |
| Signature interaction | Shelf browsing -> detail -> basket |

## Issues Encountered
- None beyond the verification-quoting deviation above. Tailwind Play CDN rewrites all variants on `generate` but their bytes were unchanged (git shows no variants diff).

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- bookshop_ui is the second light theme: 44-03 (botanical) repeats the proven order with 5 rows left on the shelf.
- Counts for the next plan: 33 entries, 37 pages, 33 themes, 5 planned, 39 artifacts; components 356/346/133/123.

## Self-Check

- `bookshop_ui/index.html` - FOUND
- `bookshop_ui/README.md` - FOUND
- `bookshop_ui/variants.html` - FOUND
- commit `e821541` - FOUND

## Self-Check: PASSED

---
*Phase: 44-consumer-editorial-batch-3*
*Completed: 2026-12-11*
