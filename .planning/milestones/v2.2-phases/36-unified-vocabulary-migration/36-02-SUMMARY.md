---
phase: 36-unified-vocabulary-migration
plan: 02
subsystem: ui
tags: [css-tokens, reader-drawer, theme-engine, migration, github-pages]

# Dependency graph
requires: [36-01]
provides:
  - "READER_CSS with no private palette: the drawer inherits the page's --kd-* block"
  - "reader.mjs fully on the engine vocabulary (55 legacy var() uses renamed by role)"
affects: [36-03, 37, 38]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Reader CSS declares no tokens of its own; the top-layer dialog inherits :root, so no reader-side fallback can shadow the page block"
    - "Role-first rename: every legacy use classified by role before mapping, never a blind find/replace (links vs focus vs border for the same legacy name)"

key-files:
  created: [.planning/phases/36-unified-vocabulary-migration/36-02-SUMMARY.md]
  modified:
    - scripts/lib/reader.mjs
    - scripts/lib/reader.test.mjs
    - "23 regenerated HTML artifacts (index.html, components.html, 21 *_ui/variants.html)"

key-decisions:
  - "The :root palette line is deleted outright rather than shadowed: reader CSS is emitted after the page theme slice, so any local :root would win the cascade and poison inheritance"
  - "--accent-2 maps to --kd-accent only for links (.reader-body a); outlines use --kd-accent-alt and the active search mark keeps --kd-accent-alt so active/inactive matches stay distinguishable"
  - "--dim maps by role: color: -> --kd-text-muted (9), border-color: -> --kd-border (1)"
  - "The ::backdrop scrim rgba(6,8,10,.66) survives as the UI-SPEC §4 literal exception; no #0e1013/#b8ff66/color-scheme remains"

patterns-established:
  - "Reader palette deletion: no new :root declaration is ever introduced in READER_CSS"

requirements-completed: [THEME-13]

# Metrics
duration: 10min
completed: 2026-12-09
---

# Phase 36 Plan 02: M2 - Reader Palette Deleted and READER_CSS Renamed Summary

**READER_CSS loses its private :root palette and all 55 legacy var() uses are mapped by role to --kd-*, leaving the drawer to inherit the page's theme block; 23 HTML artifacts changed, both JSON envelopes byte-identical**

## Performance

- **Duration:** 10 min
- **Completed:** 2026-12-09
- **Tasks:** 2
- **Files modified:** 25 (2 source/test modules, 23 regenerated artifacts)

## Accomplishments

- Deleted the `:root{--bg:…--sans:…}` declaration block from `READER_CSS`; the drawer now resolves every token from the page's `--kd-*` block emitted by `renderPageThemeCss` (M1). No reader-side fallback was added.
- Renamed all 55 legacy `var(--…)` uses by role per the UI-SPEC §2 ledger; the reader reset, the reduced-motion guard, the top-layer behaviour and the script logic are untouched.
- Audited non-var consumers: the only literal left is the `::backdrop` scrim `rgba(6,8,10,.66)` (UI-SPEC §4 exception). No `#0e1013`, `#b8ff66` or `color-scheme` remains in reader.mjs.
- Regenerated all artifacts: every page that embeds READER_CSS changed; `catalogue.json`, `components.json`, `theme-preview.html` and `gallery.js` are byte-identical.

## M2

Ledger row (artifact delta, `git diff --stat` after `node scripts/catalog.mjs generate`):

| Step | Artifacts moved | Delta | Byte-identical |
|---|---|---|---|
| M2 - reader palette deleted, READER_CSS on the engine vocabulary | 23 HTML (index, components, 21 variants) | 805 insertions, 828 deletions (per artifact: 35 ins / 36 del - the deleted `:root` line plus 35 renamed lines) | catalogue.json, components.json, theme-preview.html |

- `generate --check`: 26/26 up to date after regeneration.
- `git diff --exit-code -- catalogue.json components.json`: clean.
- `validate --strict`: 0 errors, 0 warnings (22 entries, 25 pages, 22 folders).
- Legacy name count in reader.mjs: 0; `:root` blocks in READER_CSS: 0.

## Per-role mapping record (reader.mjs, 55 uses)

| Legacy use | Role | Successor | Count |
|---|---|---|---|
| `--bg` | page/input background | `--kd-background` | 4 |
| `--panel` | dialog/bar/toolbar surface | `--kd-surface` | 3 |
| `--line` | borders, dividers | `--kd-border` | 14 |
| `--text` | primary text | `--kd-text` | 7 |
| `--dim` | `color:` muted text | `--kd-text-muted` | 9 |
| `--dim` | `border-color:` | `--kd-border` | 1 |
| `--accent` | aria-current rail, search mark | `--kd-accent` | 2 |
| `--accent-2` | focus/outline, active mark | `--kd-accent-alt` | 6 |
| `--accent-2` | link colour (`.reader-body a`) | `--kd-accent` | 1 |
| `--radius` | corners | `--kd-radius` | 4 |
| `--mono` | font stack | `--kd-font-mono` | 3 |
| `--sans` | font stack | `--kd-font-sans` | 1 |

Total 55, matching the pre-migration inventory. The `:root` block's 10 declarations were deleted, not renamed.

## Task Commits

Each task was committed atomically:

1. **Task 1: Rename reader CSS by role and delete its :root** - `6417925` (feat)
2. **Task 2: Regenerate and record the M2 delta** - this commit (feat)

**Plan metadata:** a follow-up docs commit for STATE.md/ROADMAP.md.

## Files Created/Modified

- `scripts/lib/reader.mjs` - palette deleted; 55 var() uses renamed by role
- `scripts/lib/reader.test.mjs` - h2/h4 pins moved to `--kd-border`/`--kd-text-muted`; accent allowlist now on `--kd-accent` and includes `.reader-body a`; new pin "no private palette - zero legacy names and no :root block"
- 23 HTML artifacts - regenerated reader CSS (generator output, never hand-edited)

## Decisions Made

- The palette line is deleted, not overridden: reader CSS follows the theme slice in the same style element, so any reader `:root` would win by order. Inheritance from `:root` through the top-layer dialog is the only correct source.
- `--accent-2` is role-split: link -> `--kd-accent`, everything else -> `--kd-accent-alt`; the active-match mark stays `--kd-accent-alt` so it remains distinct from the inactive `--kd-accent` mark.
- `--dim` is role-split: colour -> `--kd-text-muted`, border -> `--kd-border` (the hover border on the search stepper).
- The `::backdrop` scrim keeps its ink-dark literal per the UI-SPEC literal-exception table.

## Deviations from Plan

None - plan executed exactly as written. (The stale "Root token set shared verbatim" JSDoc on READER_CSS was replaced with a comment stating the inheritance contract; it described the deleted block, so it is part of the same deletion.)

## Issues Encountered

- `scripts/lib/page-effects.test.mjs` remains red at this step (2 pins) and `byte-baseline.test.mjs` remains excluded, both as the phase plan anticipates; 36-03 owns those pins. Every other lib suite passes: 590 passed, 1 skipped across all test files except those two.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- M2 landed: the reader is fully on the engine vocabulary and owns no palette.
- Ready for 36-03 (M3: rename the remaining three modules, delete the legacy declarations, and update the page-effects pins).

---

*Phase: 36-unified-vocabulary-migration*
*Completed: 2026-12-09*

## Self-Check: PASSED

- `36-02-SUMMARY.md` exists and is committed (`a1f8074`)
- Task commits exist: `6417925`, `a1f8074`
- reader.mjs: zero legacy names, no `:root` block
- `node --test scripts/lib/reader.test.mjs`: 64/64 pass
- `generate --check` 26/26 · `catalogue.json`/`components.json` clean · `validate --strict` 0 errors, 0 warnings
