---
phase: 33-page-application-wiring
plan: 01
subsystem: ui
tags: [css, custom-properties, theme-engine, effects, node-test]

# Dependency graph
requires:
  - phase: 32-effect-declarations-base-layer-preview-surfaces
    provides: renderEffectDeclarations, EFFECTS_CSS base layer, completeness precedent
  - phase: 31-effect-vocabulary-validation
    provides: EFFECT_* vocabulary, resolveEffects, isNeutralEffects, caps
provides:
  - pageTheme(themeFile, key) - one page-theme rule (own key else defaultTheme, undefined-safe)
  - EFFECT_READER_RESET_CSS - the reader treatment reset shipped only with the slice
  - renderPageEffectCss(themeFile, key) - complete self-contained page slice behind one global gate
affects: [33-02 page wiring, 34 authoring, 35 safety proofs]

# Actuals (#2632)
actuals:
  tokens: 14210
  tasks: 2
  commits: 1

tech-stack:
  added: []
  patterns:
    - "One global completeness decision gates every page slice (mirrors renderThemeCss)"
    - "Selector interpolates only a hasOwnProperty-checked, THEME_KEY_RE-validated key"
    - "Slice = one theme block + EFFECTS_CSS + reader reset, newline-joined, no trailing newline"

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/themes.test.mjs

key-decisions:
  - "The gate is the global any-theme decision, never the page's own neutrality: a neutral page theme still receives its complete default block once any theme is themed."
  - "The reader reset lives in the conditional slice, not READER_CSS, so neutral pages keep today's bytes."
  - "A keyed page renders :root[data-theme=...]; a keyless page renders :root - exactly one rule either way."

patterns-established:
  - "Page slice proof table: self-containment extraction, exact composition, gate, determinism, purity"

requirements-completed: []

coverage:
  - id: D1
    description: "pageTheme resolves own key, default fallback and undefined theme file"
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page theme: own key, default fallback, omitted key and undefined safety"
        status: pass
    human_judgment: false
  - id: D2
    description: "renderPageEffectCss emits '' for neutral data and a complete block + EFFECTS_CSS + reader reset for themed data"
    verification:
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page effect slice: neutral file emits nothing, one themed theme completes both selectors"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page slice self-containment: every referenced --kdfx-* is defined by the slice"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page slice composition: one header, one verbatim base layer, reset last, no residue"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page slice gate: one global decision, absent key falls back to the default theme"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page slice determinism: double render and a reversed theme key order are byte-identical"
        status: pass
      - kind: unit
        ref: "scripts/lib/themes.test.mjs#page slice purity: only the header, base-layer selectors and the reader reset"
        status: pass
    human_judgment: false

duration: 12min
completed: 2026-12-08
status: complete
---

# Phase 33 Plan 01: Page Application Seam Summary

**`pageTheme`, `EFFECT_READER_RESET_CSS` and `renderPageEffectCss` added to the theme engine - a complete, self-contained, purity-proven page effect slice behind one global completeness gate.**

## Performance

- **Duration:** 12 min
- **Started:** 2026-12-08T21:10:00Z (approx)
- **Completed:** 2026-12-08T21:22:00Z
- **Tasks:** 2
- **Files modified:** 2

## Accomplishments
- `pageTheme(themeFile, key)` is the one page-theme rule: own key when the theme file owns it, else `defaultTheme`, `undefined` for an absent theme file so every existing renderer call keeps today's bytes.
- `renderPageEffectCss(themeFile, key)` returns `''` while every theme is neutral (the real 21-theme file is), and once any theme has effects emits exactly one `:root` / `:root[data-theme="<key>"]` block with the complete `--kdfx-*` declaration set, then the verbatim `EFFECTS_CSS`, then `EFFECT_READER_RESET_CSS` - no trailing newline.
- The selector key is validated with `THEME_KEY_RE` before interpolation (exactly `renderThemeCss`'s discipline), and the block is complete for a neutral page theme once the gate is open.
- Seven new tests pin the branch table, both selectors, mixed/neutral/all-neutral gate behaviour, self-containment (referenced ⊆ defined; every `EFFECT_VAR` and flag var defined), exact composition, determinism under reversed key order, purity (no asset, blend mode, containing-block maker, `prefers-reduced-motion`) and the reset's exact content and last position.

## Task Commits

1. **Task 1: pageTheme resolution and renderPageEffectCss (tracer)** - `ecc97c8` (feat)
2. **Task 2: slice proof tables** - `ecc97c8` (same commit; see deviations)

## Files Created/Modified
- `scripts/lib/themes.mjs` - added the "Page effect application" section after `renderThemeCss`: `pageTheme`, `EFFECT_READER_RESET_CSS`, `renderPageEffectCss`.
- `scripts/lib/themes.test.mjs` - 7 new tests (63 → 70 in the file) with the page-slice proof table; imports the three new exports.

## Decisions Made
- The completeness gate is the one global any-theme decision, matching Phase 32's `renderThemeCss` precedent: a per-page neutrality gate would leave a deliberately neutral theme (Phase 34 allows zero as an identity) unwired forever.
- `EFFECT_READER_RESET_CSS` ships only inside the conditional slice; putting it in `EFFECTS_CSS` would move `theme-preview.html` bytes (that page has no reader) and putting it in `READER_CSS` would move all 24 HTML artifacts.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Task 2's proof tables landed in the Task 1 commit**
- **Found during:** Task 2 (slice proofs)
- **Issue:** The Task 1 test and Task 2's proof table are one contiguous append to the same test file; splitting them would have required reverting and re-applying working, already-verified assertions.
- **Fix:** Both task deliverables were completed in one edit and committed atomically as `ecc97c8`; each task's `<verify>` commands were run and pass (themes.test.mjs 70/70, full suite 556 tests / 554 pass / 0 fail / 2 skips, generate --check 26/26).
- **Files modified:** scripts/lib/themes.mjs, scripts/lib/themes.test.mjs
- **Verification:** `node --test "scripts/lib/themes.test.mjs"` → 70 pass, 0 fail; `node --test "scripts/lib/*.test.mjs"` → 556 tests, 554 pass, 0 fail, 2 skipped; `node scripts/catalog.mjs generate --check` → 26/26 up to date.
- **Committed in:** `ecc97c8` (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** No scope change - both tasks' acceptance criteria are satisfied; only the commit granularity differs.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Plan 33-02 can import `pageTheme`, `renderPageEffectCss` and `EFFECT_READER_RESET_CSS` from `./themes.mjs` and thread `themeFile` through the three page renderers.
- No generated artifact moved: `generate --check` is 26/26 and the real theme file produces an empty slice on every page.

## Self-Check: PASSED
