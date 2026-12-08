---
phase: 21-reference-comparison-cmp-backfill
plan: 02
subsystem: ui
tags: [variants, references, artifact-registry, css, node-test]

requires:
  - phase: 21-01
    provides: renderReferenceSection and loadReferenceAssets
provides:
  - scripts/lib/variants.mjs - VARIANTS_CSS reference block and renderVariantsPage(..., referenceAssets) integration
  - scripts/lib/variants.test.mjs - page-level placement, absence, CSS, accessibility, link-resolution and determinism tests
  - scripts/lib/artifacts.mjs - expectedArtifacts(..., referenceAssets) threading into the variants render closure
  - scripts/catalog.mjs - loadReferenceAssets call in the generate command
affects: [21-03 byte baseline]

actuals:
  tokens: 5750
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Optional trailing data argument: expectedArtifacts and renderVariantsPage gain referenceAssets with a {} default so every existing caller keeps rendering identical bytes."
    - "Conditional stylesheet emission: VARIANTS_CSS carries the .refs block, but a page without a reference section emits only the base rules."

key-files:
  created: []
  modified:
    - scripts/lib/variants.mjs
    - scripts/lib/variants.test.mjs
    - scripts/lib/artifacts.mjs
    - scripts/catalog.mjs
    - 10 reference-bearing variants.html artifacts

key-decisions:
  - "The plan's task text says to append the CSS to VARIANTS_CSS while its acceptance criteria and D-02 truth require reference-less variants pages to keep their bytes. Both hold when VARIANTS_CSS is composed from BASE_CSS + REFS_CSS and a page without a reference section emits only BASE_CSS: VARIANTS_CSS carries the UI-SPEC declarations verbatim, and first_order_ui/variants.html is byte-identical to its pre-phase version."
  - "Reference assets are loaded once in the generate branch and injected; no renderer reads the disk."

patterns-established:
  - "Inject the corpus, never read it: referenceAssets flows catalog.mjs -> expectedArtifacts -> renderVariantsPage -> renderReferenceSection."

requirements-completed: [CATL-13]

coverage:
  - id: D1
    description: "The 10 reference-bearing variants pages carry the .refs section between the header and the listing; the 11 reference-less pages are byte-identical"
    requirement: CATL-13
    verification:
      - kind: integration
        ref: command#git diff --quiet -- first_order_ui/variants.html
        status: pass
      - kind: integration
        ref: command#node scripts/catalog.mjs generate --check
        status: pass
    human_judgment: false
  - id: D2
    description: "Page-level locks: placement, absence, CSS confinement, accessibility, real link resolution and determinism"
    requirement: CATL-13
    verification:
      - kind: unit
        ref: scripts/lib/variants.test.mjs#reference section placement: between </header> and the listing, one h2, preview href equals the first row Preview
        status: pass
      - kind: unit
        ref: scripts/lib/variants.test.mjs#reference links resolve on disk after decoding, spaces and parentheses included
        status: pass
      - kind: unit
        ref: scripts/lib/variants.test.mjs#reference determinism: same assets byte-identical, reversed Map order identical
        status: pass
    human_judgment: false
  - id: D3
    description: "Visual backstops (296x251 native, 1920x1080 shrink, 320px no horizontal scroll) are held-out browser checks, not automated here"
    verification: []
    human_judgment: true
    rationale: "The plan marks both as backstops; no browser is available in this non-interactive run, so a human must confirm the rendered sizes and the 320px layout."

duration: 16min
completed: 2026-12-08
status: complete
---

# Phase 21 Plan 02: Variants Reference Section Summary

**The reference-comparison section now renders on the 10 reference-bearing variants pages - intrinsic-sized lazy images, clip link rows, INDEX source notes - while the 11 reference-less pages stay byte-identical**

## Performance

- **Duration:** 16 min
- **Started:** 2026-12-08T11:06:00+08:00
- **Completed:** 2026-12-08T11:22:00+08:00
- **Tasks:** 2
- **Files modified:** 4 source files + 10 generated variants pages

## Accomplishments

- `renderVariantsPage(manifest, entry, readmes, referenceAssets)` inserts the section exactly between `</header>` and the listing; the section's Preview href equals the first variant row's Preview href.
- `expectedArtifacts` threads the optional 5th data input into the variants closure; `catalog.mjs generate` loads the assets once. Existing callers with 4 arguments produce the same 26 paths.
- `generate` rewrote 10 variants pages and left first_order_ui (plus the other 10 reference-less pages) untouched: `git diff --quiet -- first_order_ui/variants.html` exits 0.
- 7 new page-level tests (25 total in the file): placement, absence gating, CSS confinement, accessibility, on-disk link resolution, determinism, and catalogue non-leakage.

## Task Commits

1. **Task 1: A real variants page carries the reference section through the registry** - `6092c44` (feat)
2. **Task 2: Page-level locks** - `46cb837` (test)

## Files Created/Modified

- `scripts/lib/variants.mjs` - imports the renderer, composes `VARIANTS_CSS` from base + reference rules, inserts the section, takes the 4th data argument
- `scripts/lib/artifacts.mjs` - optional 5th `referenceAssets` argument passed to the variants render closure
- `scripts/catalog.mjs` - loads reference assets once in the generate branch
- `scripts/lib/variants.test.mjs` - seven reference page tests
- 10 `*/variants.html` - regenerated with the section (cyberpunk, gundam, harry_potter, metro, shoes, teenage_engineering, yumeroom, appliance, financial_audit, wipeout)

## Decisions Made

- CSS emission is conditional on the section: `VARIANTS_CSS` contains the UI-SPEC block verbatim, but a reference-less page emits only the base rules. This is the only way to honour both the "append to VARIANTS_CSS" instruction and the D-02 byte-identity requirement; the alternative (unconditional emission) rewrites all 21 variants pages for rules 11 of them can never use.
- `referenceUrl` percent-encodes parentheses on top of `encodeURIComponent` (which leaves `( ) ! ' *` bare) to match the UI-SPEC and the plan's `%28` check.

## Deviations from Plan

**1. [Rule 1 - Bug] Conditional stylesheet emission instead of unconditional CSS on every variants page**
- **Found during:** Task 1
- **Issue:** Appending the reference CSS to the shared `VARIANTS_CSS` changes every variants page, contradicting the plan's own acceptance criterion (`git diff --quiet -- first_order_ui/variants.html`) and the D-02 must-have ("bytes are identical to the pre-phase render").
- **Fix:** Split the stylesheet into `BASE_CSS` + `REFS_CSS`, export `VARIANTS_CSS = BASE_CSS + REFS_CSS`, and emit only `BASE_CSS` when there is no reference section.
- **Files modified:** scripts/lib/variants.mjs
- **Verification:** first_order_ui/variants.html is byte-identical; the CSS lock test asserts VARIANTS_CSS carries every UI-SPEC fragment; generate --check green.
- **Committed in:** 6092c44 (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1)
**Impact:** No scope creep - the fix reconciles two contradictory plan statements and preserves the stronger, explicitly tested intent.

## Issues Encountered

- The shared checkout carried an unrelated uncommitted `index.html` (another session's regenerated prompt-helper docs) and in-flight untracked planning files. `generate --check` showed index.html already equals its expected render, so generation could not clobber it; only this plan's files were staged by explicit path.
- Known deferred per the plan: `scripts/lib/byte-baseline.test.mjs` still pins the pre-phase bytes and is expected to fail until 21-03 re-pins it once.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 21-03 can regenerate the full artifact set and re-pin the baseline once; the changed variants pages are exactly the 10 reference-bearing themes.
- Backstops still need a human/browser pass: 296x251 native rendering, 1920x1080 shrink, and 320px no-horizontal-scroll.

---
*Phase: 21-reference-comparison-cmp-backfill*
*Completed: 2026-12-08*
