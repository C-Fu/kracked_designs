---
phase: 46-v2-3-acceptance
plan: 01
subsystem: docs
tags: [readme, project-md, test-titles, catalogue-regeneration]

# Dependency graph
requires: []
provides:
  - "post-v2.3 prose counts in README.md and .planning/PROJECT.md (38 themes, 44 artifacts, 0 seeds)"
  - "count-free 'every live theme' test titles in effects.safety.test.mjs and theme-preview.test.mjs"
  - "index.html regenerated from the final prose, ready for 46-03's single baseline record"
affects: [46-02, 46-03]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Prose sweep as one deliberate edit per surface, ledgered old -> new (no global numeric replace)"

key-files:
  created: []
  modified:
    - README.md
    - .planning/PROJECT.md
    - scripts/lib/effects.safety.test.mjs
    - scripts/lib/theme-preview.test.mjs
    - index.html

key-decisions:
  - "The plan's row/paragraph text was rendered with the document's existing em-dash style so the 38-row table stays typographically uniform."
  - "The plan commits Task 1 and Task 2 in one commit (the regenerated index.html must match the final prose bytes); no separate Task 1 commit was made."

requirements-completed: [ACCEPT-01, ACCEPT-02]

# Metrics
duration: ~20min
completed: 2026-12-11
---

# Phase 46 Plan 01: Prose counts to the post-v2.3 reality Summary

**38-row README theme table, retired seed paragraph, 22/16 provenance split, post-v2.3 PROJECT.md state, three count-free test titles, and index.html regenerated from the final prose**

## Performance

- **Duration:** ~20 min
- **Started:** 2026-12-11T00:30Z (approx.)
- **Completed:** 2026-12-11T00:51Z
- **Tasks:** 2
- **Files modified:** 5 (4 edited, 1 regenerated)

## Accomplishments
- README Themes table grew from 21 to 38 rows (one per live folder, alphabetical); the `abstract_brutalist_ui` seed paragraph is retired and the provenance note now says twenty-two verbatim / sixteen reconstructed.
- `.planning/PROJECT.md` current state reads "after v2.3": 38 folders (0 seeds), 401 component records, 44 drift-checked artifacts, 38 per-theme variants, 38 live themes, 0 planned rows, 682 tests.
- Three stale "all 21 themes" test titles renamed to "every live theme" with no assertion touched (targeted run: 78/78 pass).
- `index.html` regenerated from the edited README; it is the only generated artifact whose bytes moved. `generate --check` 44/44, `validate --strict` 0/0.

## Task Commits

The plan commits both tasks atomically in one commit (Task 2, step 6):

1. **Task 1 (prose sweep) + Task 2 (regenerate and re-gate)** - `72545de` (docs)

## Edit ledger (file:lines, old -> new)

- `README.md:113-152` - Themes table: 21 rows -> 38 rows (17 inserted alphabetically; row text per plan, rendered with the table's em-dash separator).
- `README.md:154-158` - "A *seed* exists only as reference material ... not below." -> "Every folder in the table above is a live theme. The *seed* status ... no seed remains: `abstract_brutalist_ui` was promoted to a live theme in v2.3. Shared reference material lives in [`references/INDEX.md`](references/INDEX.md)."
- `README.md:227` - "Five prompts are quoted verbatim" -> "Twenty-two prompts are quoted verbatim" (other sixteen reconstructed unchanged).
- `.planning/PROJECT.md:87` - "(after v2.2)" -> "(after v2.3)"; "22 folders (21 built mockups + 1 seed)" -> "38 folders (38 built mockups, 0 seeds)"; "244 records" -> "401 records"; "`theme-preview.html` (26 artifacts ...)" -> "`theme-preview.html`, `upcoming.html` (44 artifacts ...)"; "21 per-theme `variants.html`" -> "38 per-theme"; "21 live themes' 10-token sets" -> "38 live themes'"; one sentence added before the test count ("Since v2.3 the Upcoming shelf ... holds 0 planned rows because all 17 v2.3 concepts shipped,"); "610 tests (608 pass, 2 expected skips)" -> "682 tests (680 pass, 2 expected skips)". Every historical feature sentence preserved byte-for-byte.
- `scripts/lib/effects.safety.test.mjs:113` - D-01 title "on all 21 themes" -> "on every live theme" (assertions untouched).
- `scripts/lib/theme-preview.test.mjs:1461` - signature agreement title "for all 21 themes" -> "for every live theme".
- `scripts/lib/theme-preview.test.mjs:1584` - curvature agreement title "for all 21 themes" -> "for every live theme".

## Gate output (raw)

`node scripts/catalog.mjs generate` (before the commit): rewrote all 44 artifacts; afterwards `git status --porcelain -- "*.html" "*.json"` named only ` M index.html` (the root README is baked into the root page; no theme README changed, so components.html and every variants.html were byte-identical).

`node scripts/catalog.mjs generate --check`:
```
  ✓ index.html, catalogue.json, components.json, components.html, theme-preview.html, upcoming.html, cyberpunk_ui/variants.html, first_order_ui/variants.html, gundam_ui/variants.html, harry_potter_moodboard_ui/variants.html, metro_ui/variants.html, shoes_ui/variants.html, teenage_engineering_ui/variants.html, yumeroom_ui/variants.html, tape_deck_ui/variants.html, blueprint_cad_ui/variants.html, financial_audit_ui/variants.html, appliance_ui/variants.html, executive_briefing_ui/variants.html, imperial_ui/variants.html, telemetry_rack_ui/variants.html, irix_ui/variants.html, plc_hmi_ui/variants.html, stratcom_ui/variants.html, rackmount_ui/variants.html, wipeout_ui/variants.html, cyberpunk_light_ui/variants.html, abstract_brutalist_ui/variants.html, submarine_sonar_ui/variants.html, air_traffic_ui/variants.html, icu_monitor_ui/variants.html, mission_control_ui/variants.html, nuclear_control_ui/variants.html, trading_terminal_ui/variants.html, synth_hardware_ui/variants.html, drum_machine_ui/variants.html, watchmaker_ui/variants.html, coffee_bar_ui/variants.html, bookshop_ui/variants.html, botanical_ui/variants.html, system7_ui/variants.html, evangelion_ui/variants.html, steampunk_ui/variants.html, art_deco_ui/variants.html are up to date
```

`node scripts/catalog.mjs validate --strict`:
```
  folders            38
  manifest entries   38
  pages              42
  themes             38 checked
  planned themes     0 checked
  loose root html    0
  self-contained     42 checked, 0 relative-asset issues
  readme links       99 checked
  house readmes      38 checked
  utf-8 files        370 checked

  ✓ validate passed — 38 entries, 42 pages, 38 folders (0 errors, 0 warnings)
```

`node --test scripts/lib/effects.safety.test.mjs scripts/lib/theme-preview.test.mjs`:
```
ℹ tests 78
ℹ pass 78
ℹ fail 0
ℹ skipped 0
```

Full suite `node --test "scripts/lib/**/*.test.mjs"` (for the PROJECT.md 682-test claim): `tests 682, pass 678, fail 2, skipped 2`. The two failures are the byte-baseline assertions, expected red until 46-03's single record; after it they become 680 pass + 2 skips.

Fixture and baseline guard: `KD_RECORD_BASELINE` empty; `git diff --name-only HEAD -- scripts/lib/fixtures/artifact-baseline.json` prints nothing.

## git status

Before (HEAD c08ec8c, orchestrator-owned changes present):
```
 M .planning/ROADMAP.md
 M .planning/STATE.md
?? .planning/phases/46-v2-3-acceptance/46-01-PLAN.md
?? .planning/phases/46-v2-3-acceptance/46-02-PLAN.md
?? .planning/phases/46-v2-3-acceptance/46-03-PLAN.md
```
During (after the prose edits, before generate): additionally ` M README.md`, ` M .planning/PROJECT.md`, ` M scripts/lib/effects.safety.test.mjs`, ` M scripts/lib/theme-preview.test.mjs`.

After (commit `72545de`): identical to Before - the working tree carries only the orchestrator's ROADMAP/STATE edits and the untracked plan files.

## Files Created/Modified
- `README.md` - 38-row Themes table, retired seed paragraph, corrected provenance counts
- `.planning/PROJECT.md` - post-v2.3 current-state paragraph
- `scripts/lib/effects.safety.test.mjs` - D-01 title made count-free
- `scripts/lib/theme-preview.test.mjs` - two derivation titles made count-free
- `index.html` - regenerated by `node scripts/catalog.mjs generate` only

## Decisions Made
- Used the document's existing em dash in the new table rows and prose instead of the plan's plain hyphens, so the 38-row table reads uniformly; content is otherwise the plan's text verbatim.
- Kept the plan's single five-file commit rather than splitting Task 1/Task 2, because the plan's Task 2 step 6 names exactly those five files and the regenerated bytes belong with the prose that produced them.

## Deviations from Plan

None - plan executed as written (the em-dash rendering is a typographic choice, not a change of content; no deviation rules were triggered).

## Issues Encountered
- None. The full suite's 2 byte-baseline failures are the documented expected reds until 46-03 records the single baseline.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The prose bytes are final; 46-02's attribution table and 46-03's single baseline record can proceed without further prose moves.

---
*Phase: 46-v2-3-acceptance*
*Completed: 2026-12-11*

## Self-Check: PASSED
