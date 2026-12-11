---
phase: 41-pilot-pair-seed-first-planned-promotion
plan: 02
subsystem: ui
tags: [static-site, tailwind, sonar, console, planned-promotion, themes-json, generated-artifacts]

# Dependency graph
requires:
  - phase: 41/01
    provides: the seed promotion pattern and the post-promotion pin-sweep discipline
  - phase: 39/40
    provides: PROMOTION.md contract, planned.mjs shelf merge, authoring CLI add/scaffold
provides:
  - submarine_sonar_ui is a live catalogued theme (mockup, README, manifest, theme tokens, variants page)
  - the planned-to-live promotion path proven end to end in one commit
  - the drained planned list (15 rows, orders 2..16) with no renumbering
affects: [42, 43, 44, 45, 46]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Planned promotion: author HTML + scaffold README first, then add (manifest), themes entry, drain LAST, validate, generate"
    - "Instrument mockup: one SVG scope + one canvas waterfall with rAF loop capped at ~30fps and paused on hidden/reduced-motion/hold"
    - "Cross-component state: waterfall pin and scope marker both feed the same contact table state with createElement/textContent only"
    - "Pin sweep: every failing literal rewritten as an assertion of the new truth, including order-array shape after a drain"

key-files:
  created:
    - submarine_sonar_ui/index.html
    - submarine_sonar_ui/README.md
    - submarine_sonar_ui/variants.html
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
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/components.test.mjs
    - scripts/lib/manifest.test.mjs
    - scripts/lib/markdown-corpus.test.mjs
    - scripts/lib/planned.test.mjs
    - scripts/lib/themes.data.test.mjs

key-decisions:
  - "grain.noise tuned 0.04 -> 0.05: the effects G1 band rejects a non-zero strength below the perceptible 0.05 floor (within the 0.08 cap and the UI-SPEC tune allowance)"
  - "themes.json hex authored lowercase to match the file convention and the engine's canonical output"
  - "the drained orders stay 2..16 - the pin asserts the shifted sequence rather than renumbering the rows"
  - "Task 1 is deliberately uncommitted; the plan prohibits a commit before the promotion is complete"

patterns-established:
  - "A planned-to-live promotion is one commit: mockup, README, manifest, theme set, drain and all regenerated artifacts"
  - "After a promotion the suite's only red tests are the two byte-baseline ones until Phase 46 re-records"

requirements-completed: [MOCK-01]

# Metrics
duration: 23min
completed: 2026-12-10
---

# Phase 41 Plan 02: Pilot Pair Planned Promotion Summary

**Promoted submarine_sonar_ui from the Upcoming shelf to live: a self-contained 9-region sonar-console mockup with 9 stateful behaviours, a house README reconciling 9/9 CMP hooks, a zero-exemption 10-token CRT theme set, the manifest entry at order 23, the drained planned row (15 left, orders 2..16 unchanged) and all 29 artifacts regenerated in one atomic commit.**

## Performance

- **Duration:** 23 min
- **Started:** 2026-12-10T11:04:29Z
- **Completed:** 2026-12-10T11:27:35Z
- **Tasks:** 2 (one commit by design)
- **Files modified:** 18 committed (3 created, 15 modified)

## Accomplishments

- Authored `submarine_sonar_ui/index.html`: 9 `CMP-0N // NAME` regions with matching aria-labels, one h1, Rajdhani 400/700 + Share Tech Mono, Tailwind v3 Play CDN with the config after the script, a single inline instrument CSS block on six custom properties, and nine stateful behaviours:
  1. rAF sweep capped at ~30fps, paused when hidden, under `prefers-reduced-motion` (static line remains) and on station HOLD;
  2. bidirectional contact selection (row click highlights marker, marker click selects and scrolls the row, `aria-selected` on rows);
  3. TRANSMIT PING with an expanding echo ring, one event-log line and a 4s cooldown reading `PING // RECHARGING Ns`;
  4. range (2/4/8/16 km) and mode (PASSIVE/ACTIVE) rescale ring labels, marker radii and the waterfall range label, with an amber transmit ring in ACTIVE;
  5. waterfall canvas click pins a contact (marker + table row + annunciator flash);
  6. annunciator acknowledge clears lit lamps but keeps log entries;
  7. fictional fire-control two-step arm/confirm;
  8. DROP TRACK inline two-step on the selected row, reaching the `NO CONTACTS ON SCOPE` empty state with its body copy;
  9. station console keys/rotary/intercom feeding one live readout.
- Resolved the four UI-SPEC checker flags: TRANSMIT PING is the only primary CTA; DROP TRACK ships with its trigger; no keyboard-shortcut copy without a handler; lamps are named buttons with `aria-pressed` and markers are focusable `role="button"` elements with bearing/contact names. SIGNAL LOSS has a real trigger (selected contact beyond the active range) and clears on a wider range.
- Wrote the house README from the scaffold up: prompt blockquote + reconstructed marker, ten colour tokens with hex and role, type and density sections, an eight-row translation table that disclaims real-world accuracy, 9 parseable CMP rows (no token mentioned elsewhere), reference material, files and notes - zero scaffold residue.
- Recorded the manifest entry at order 23 and the 10-token theme set (`#050708` void, `#35ff9e` phosphor, `#ffb000` amber, radius `2px`, CRT scanlines/glow/bloom/curvature + grain noise/vignette); all 8 contrast pairs pass with zero exemptions and the composited residual stays exactly `first_order_ui/label-on-accent` 4.43.
- Drained the planned row as the last data edit: 15 rows, orders 2..16, no renumbering; `planned ∩ manifest = ∅` and `planned ∩ on-disk folders = ∅` both hold.
- Regenerated all 29 artifacts; the theme is now a grid card, a variants page and a theme-preview option, the shelf meter counts 23 live of 38, and no sonar concept remains on the Upcoming shelf.
- Updated every failing pin to the new truth; the only remaining reds are the two expected byte-baseline ones.

## Task Commits

The plan forbids committing before the promotion is complete, so Task 1 is deliberately uncommitted and Task 2 makes the single atomic commit:

1. **Task 1: Author the mockup and house README** - no commit (plan prohibition: one atomic commit at the end)
2. **Task 2: Promote, author the theme set, regenerate, sweep pins, gate** - `5338086` (feat)

## Pin Sweep

Every failing pin from the first full-suite run, with its rewrite:

| File:line | Old | New | Why |
|---|---|---|---|
| `themes.data.test.mjs:33` | themes length 22 | 23 | the sonar token set is now in themes.json |
| `themes.data.test.mjs:36` | title "22 live folders" | title "live folders" (derived phrasing) | the count comes from the manifest, so the title carries no literal |
| `manifest.test.mjs:58` | 22 entries, "21 built + 1 seed" | 23 entries, "23 live, 0 seeds" | the sonar entry is added |
| `markdown-corpus.test.mjs:47/51` | 24 markdown files | 25 | the new theme README joins the corpus |
| `planned.test.mjs:412-430` | comment 16, REQUIRED_IDS has sonar | comment 15, sonar removed | the row is drained |
| `planned.test.mjs:432-436` | length 16, orders [1..16] | length 15, orders [2..16] | drain without renumbering |
| `planned.test.mjs:479-482` | 16-item shelf | 15-item shelf | the merge loses one planned item |
| `byte-baseline.test.mjs:112/117` | 28 artifacts, 26 HTML pages | 29 artifacts, 27 HTML pages | one more variants artifact and page |
| `components.test.mjs:452-461` | 22 themes, 251 components, 241 readme, 28 hooks, 18 matched | 23, 260, 250, 37, 27 (measured) | README + hooks now counted for the sonar theme |

Predicted pins that did **not** fail (`effects.safety.test.mjs:113`, `theme-preview.test.mjs:751`, `render.test.mjs:212`, `artifacts.test.mjs:347`, `variants.test.mjs:67/:487`) were left untouched: their values are derived and a passing test is never edited.

Expected red, deliberately **not** re-recorded (Phase 46 owns the single re-record):

| File:line | Test | Measured state |
|---|---|---|
| `byte-baseline.test.mjs:132` | the 24 pre-existing artifacts are byte-identical | drifted exactly: `catalogue.json`, `components.json`, `components.html`; the other 21 artifacts (all variants pages among them) are byte-identical, verified hash by hash |
| `byte-baseline.test.mjs:186-192` | index.html differs only by the hero hunk | index.html differs beyond the hero hunk |

## Promotion Gate Snapshot

- `node scripts/catalog.mjs validate --strict` → **passed, 0 errors / 0 warnings**: 23 entries, 27 pages, 23 folders, 23 themes checked, 15 planned themes, 27 self-contained pages with 0 relative-asset issues, 67 README links, 23 house READMEs, 141 UTF-8 files.
- `node scripts/catalog.mjs generate --check` → **all 29 artifacts up to date** (6 root + 23 variants).
- `node --test "scripts/lib/**/*.test.mjs"` → **682 tests, 678 pass, 2 fail, 2 skipped**; the 2 failures are exactly the byte-baseline pair above.
- Theme contract: 8/8 pairs pass with zero exemptions - text 19.18/16.94, muted 8.79/7.76, accent 15.33, label 15.33, border 4.38, focus 11.02; D-01 composited findings exactly the recorded `first_order_ui/label-on-accent` 4.43 residual.
- Component index: themes 23 · components 260 · readmeEntries 250 · htmlHooks 37 · matched 27 · readmeOnly 223 · htmlOnly 10 · ambiguous 0; `cmpLessThemes []`; sonar coverage 9/9/9/0/0/0.

## Drained-Row Record

- `planned-themes.json`: 16 → 15 rows; `submarine_sonar_ui` (was order 1) deleted; remaining orders are exactly 2..16 in file order; no other row edited, no order renumbered.
- Shelf merge: `plannedEntries(realManifest, realPlanned)` returns 15 items, all `Planned`; the sonar theme appears only as a live manifest entry.
- The manifest entry holds order 23 (max+1), status live, one page (`index.html` → variant `default`), 0 references.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Effect strength below the engine's perceptible floor**
- **Found during:** Task 2 (full suite, `effects.data.test.mjs` G1 band)
- **Issue:** the UI-SPEC/plan value `grain.noise: 0.04` is rejected - a non-zero effect strength must be at least 0.05.
- **Fix:** authored `grain.noise: 0.05` (within the 0.08 alpha cap; the UI-SPEC allows a ±1 step tune when every ratio stays above its minimum - all 8 pairs and the D-01 residual are unchanged).
- **Files modified:** `themes.json`
- **Commit:** `5338086`

**2. [Rule 1 - Bug] Hex casing normalised to the file convention**
- **Found during:** Task 2
- **Issue:** the plan lists uppercase hex; every existing themes.json entry is lowercase and the engine canonicalises colours to lowercase on output.
- **Fix:** authored the entry lowercase so the committed source matches the emitted bytes. Values are unchanged.
- **Files modified:** `themes.json`

### Deliberate Plan-Driven Adjustments

- **Task 1 has no commit.** The plan's prohibition ("MUST NOT commit before the promotion is complete") overrides the per-task commit protocol; the single atomic commit is `5338086`.
- **The tree is not fully clean after the commit.** `.planning/ROADMAP.md` and `.planning/STATE.md` were already modified before execution and are orchestrator-owned (this executor was told not to update them); the phase PLAN/UI-SPEC files remain untracked. None were touched or committed.

**Total deviations:** 2 auto-fixed (effect floor, hex casing).
**Impact on plan:** no scope creep; both changes are contract-compliance, not design changes.

## Known Stubs

None. The empty state is a reachable state, not a stub: dropping every track renders `NO CONTACTS ON SCOPE` with its documented body copy, and every readout on the page has a live data source.

## Threat Surface Scan

No new surface beyond the plan's threat model: the sweep is capped and paused (T-41-05), the fire-control panel is labelled fictional (T-41-06), the page uses no parent-frame, storage or history APIs (T-41-07), dynamic rows and markers are built with `createElement` + `textContent` only (T-41-08), and the drain + entry + theme set + artifacts landed in one commit (T-41-09).

## Issues Encountered

- One real effect-contract failure (grain noise floor), resolved under deviations.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Both promotion paths are now proven in Phase 41; the remaining planned themes (Phases 42-45) can repeat this plan as a template.
- The byte baseline stays expected-red until Phase 46; do not re-record it.

---
*Phase: 41-pilot-pair-seed-first-planned-promotion*
*Completed: 2026-12-10*

## Self-Check: PASSED

- Created files exist: `submarine_sonar_ui/index.html`, `submarine_sonar_ui/README.md`, `submarine_sonar_ui/variants.html`, `41-02-SUMMARY.md`.
- Commit exists: `5338086` (`feat(41-02): promote submarine_sonar_ui from planned to live`).
- Gates re-confirmed on the committed tree: validate --strict 0/0, generate --check clean over 29 artifacts, suite 678 pass / 2 expected byte-baseline fails / 2 skips.
