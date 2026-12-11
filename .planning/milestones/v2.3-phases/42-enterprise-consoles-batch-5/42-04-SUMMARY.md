---
phase: 42-enterprise-consoles-batch-5
plan: 04
subsystem: ui
tags: [nuclear, reactor, control-room, console, light, beige-cabinet, annunciator, scram, mimic-board, bevel, grain-noise]

# Dependency graph
requires:
  - phase: 42-enterprise-consoles-batch-5
    plan: 03
    provides: the console-promotion template, the mission-control precedent and a 12-row planned shelf
provides:
  - nuclear_control_ui live everywhere (grid card, variants page, theme-preview option, themes.json entry)
  - the light-cabinet console precedent (beige instrument face, engraved placard system, lamp-matrix ack/reset/test, two-step SCRAM with trip reset, synoptic valve/pump linkage, strip-chart recorder)
  - the zero-exemption contrast proof for the batch's tightest palette (light beige cabinet)
  - planned shelf drained to 11 rows with orders 5, 7..16 preserved
affects: [42-enterprise-consoles-batch-5, 46-byte-baseline-re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one self-contained HTML mockup per theme folder (Tailwind v3 Play CDN + Google Fonts + inline CSS/JS)
    - data-component hooks reconciled 1:1 with the README CMP list
    - 10-token themes.json set with sparse effect families and zero-exemption contrast
    - atomic promotion commit (mockup + README + manifest + theme set + planned drain + regenerated artifacts + pins)
    - grid-template-areas visual order decoupled from DOM hook order across four breakpoints
    - deterministic reactor mini-model (rod worth -> reactivity -> power -> coolant/dose) driving every gauge, lamp and placard
    - outline-style heat ramp with text legend (never colour-only meaning on a light palette)

key-files:
  created:
    - nuclear_control_ui/index.html
    - nuclear_control_ui/README.md
    - nuclear_control_ui/variants.html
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
  - "Kept the UI-SPEC light-cabinet palette (#E8E2D2 cabinet, #F4EFE3 bezels, #1F6B2E safe green, #B45309 caution amber) over the planned-themes dark hint (#0B0D0C/#7CFF6B): the UI-SPEC is the design contract and the light reading is the deliberate variety move for this batch."
  - "Caution amber is never used as small text: it appears only as borders, tints, lamp faces and the focus ring, because #B45309 on #E8E2D2 measures 3.88:1 - below the 4.5 body-text floor. Warning text stays graphite; the amber lamp face #D97706 carries graphite ink (4.9:1)."
  - "The rod dials are insertion-depth sliders; WITHDRAW lowers depth and INSERT raises it. The bank-C interlock refuses a withdraw while bank A sits at 0 and clears the moment bank A is inserted above 0."
  - "RESET relights standing alarms (classic annunciator re-flash) while ACK ALL clears them; the empty state is reachable after acknowledging every lit tile."
  - "The strip chart starts paused under prefers-reduced-motion with an explicit RESUME control; the gauge needle's 400ms transition is disabled by the same media query in CSS."
  - "Core heat is drawn as outline styles (dotted/dashed/solid) plus a LOW/MED/HIGH text legend so hot spots never rely on colour alone."

patterns-established:
  - "Light instrument cabinet as a first-class theme: engraved 10px labels with text-shadow, bevel box-shadow panels, corner screws via four radial gradients on one pseudo-element."
  - "Annunciator matrix as a button grid whose lamp faces always carry engraved text (NORMAL/CAUTION/ALARM/ACK/TEST) plus aria-pressed, with a bounded 1.5s lamp test."
  - "One deterministic model object feeds placard, core, gauge, coolant, turbine, radiation and annunciator thresholds, so every readout agrees."

requirements-completed: [MOCK-02]

# Metrics
duration: 17min
completed: 2026-12-10
---

# Phase 42 Plan 04: nuclear_control_ui Summary

**Warm beige reactor control cabinet with 11 reconciled component hooks, a deterministic rod-to-power mini-model with a bank-C interlock, a needle gauge with range selector, a two-step SCRAM with trip reset, an ack/reset/lamp-test annunciator matrix, a radiation sparkline, a synoptic valve mimic and a strip-chart recorder, promoted to live in one atomic commit**

## Performance

- **Duration:** ~17 min
- **Completed:** 2026-12-10 (commit `678fafc`)
- **Tasks:** 2 (task 1 authored sources uncommitted; task 2 made the single promotion commit)
- **Files modified:** 18 committed files (+ this SUMMARY, untracked)

## Accomplishments

- `nuclear_control_ui/index.html`: a self-contained 11-region reactor board in the batch's light cabinet material (beige face, cream bezels, engraved hairlines, corner screws) with 6 stateful behaviours - a deterministic reactor model (rod worth 40/35/25 -> reactivity -> capped power -> coolant temperature, pressure and dose) labelled SIMULATED; a bank-C withdraw interlock refused while bank A is at 0 depth and cleared by inserting bank A; a two-step SCRAM (ARM lights the button and opens a 5 s confirm window with countdown, confirm drops all rods, zeroes power, relights the annunciator board, sets the placard to SCRAM, and RESET TRIP restores the rods to 70%); an annunciator matrix with 12 text-bearing lamp tiles, ACK ALL, RESET (re-flash) and a 1.5 s lamp test; a 100%/125% gauge range selector that redraws tick labels; synoptic valve toggles that dash closed legs and dark their pump indicators; and a strip-chart recorder with three shape-coded lanes, pause/resume, and a reduced-motion default pause.
- `nuclear_control_ui/README.md`: house-format README (prompt blockquote + reconstructed marker, 10-token table, type, density, translation table, a 1:1 eleven-entry CMP list, reference material, files, notes) with zero scaffold residue and no CMP mentions outside the list.
- `themes.json`: the nuclear 10-token set (`#e8e2d2` / `#f4efe3` / `#7f735c` / `#1e211d` / `#4e5348` / `#1f6b2e` / `#b45309`, 6px radius, Archivo Narrow / JetBrains Mono) with `box {style bevel, corner sharp}` and `grain {noise 0.12}`.
- `mockups.json`: the live entry at order 27; `planned-themes.json`: the nuclear row drained with no renumbering.
- Reachable empty state: `NO ACTIVE ANNUNCIATORS` with its body copy appears whenever no tile is lit (immediately at rest, and after acknowledging every lit tile).

## Task Commits

1. **Task 1: Author the nuclear_control_ui mockup and house README** - uncommitted by design (the plan forbids a pre-promotion commit); its files landed in the task 2 commit.
2. **Task 2: Add the manifest entry, drain the planned row, author the theme set, regenerate, sweep pins, gate, one commit** - `678fafc` (feat)

## Promotion Gate Snapshot

- `validate --strict`: **0 errors, 0 warnings** - 27 entries, 31 pages, 27 folders, 27 themes checked, 11 planned checked, 31 pages self-contained (0 relative-asset issues), 71 README links, 27 house READMEs, 158 UTF-8 files.
- `generate` then `generate --check`: clean over **33 artifacts** (6 root + 27 variants), `nuclear_control_ui/variants.html` included.
- Suite: **682 tests, 678 pass, 2 fail, 2 skipped** - the 2 failures are exactly the expected byte-baseline reds (below).
- Component index (real corpus): themes 27, components 299, readmeEntries 289, htmlHooks 76, matched 66, readmeOnly 223, htmlOnly 10, ambiguous 0; nuclear coverage 11/11/11; unmatchedHooks stays 10.
- Contrast (engine math, nuclear tokens): plain matrix `[]` findings; composited gate `[]` findings. Worst composited ratios: text-on-background 12.35, text-on-surface 13.93, muted-on-background 6.0, muted-on-surface 6.77, accent-on-background 4.98, label-on-accent 5.07, border-on-background 3.53 (threshold 3), focus-on-background 3.81 - every pair above its minimum. The D-01 recorded residual is unchanged and still pinned: `first_order_ui/label-on-accent` 4.43 - no new residual, no exemption.
- Browser check (Chromium via Playwright, file load): **zero console errors** (only the expected Tailwind Play CDN notice). All six behaviours exercised by click: interlock message shown and cleared, SCRAM armed/confirmed/reset, ACK ALL reached the empty state with the log kept, 125% range redrew ticks to 0..125, V-3 toggled OPEN with pump B on and flow B 100%, chart PAUSE/RESUME, lamp test lit all 12 then restored 0. Reduced-motion run: chart starts RESUME (paused), needle transition 0s. At 320px: `scrollWidth === clientWidth` (no horizontal page overflow), lamp tiles 82x44, core cells 30x30 (square), rod slider 202px wide, SCRAM button full width, annunciator 3 columns, chart paper 420px (horizontal scroll), exactly four font sizes in use: 10px, 12px, 16px, 28px.

## Pin Sweep

| file:line | old | new | why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs` REQUIRED_IDS | included `nuclear_control_ui` | removed | the row was drained |
| `scripts/lib/planned.test.mjs:412` (comment) | 12 pinned concepts | 11 | one concept promoted |
| `scripts/lib/planned.test.mjs:428` (name + length) | 12 pinned concepts | 11 | one concept promoted |
| `scripts/lib/planned.test.mjs:432` (orders) | `[3, 5, 7..16]` | `[5, 7..16]` | no renumbering after the drain |
| `scripts/lib/planned.test.mjs:475` (name + shelf length) | 12-item shelf | 11-item shelf | the shelf shrank by one |
| `scripts/lib/themes.data.test.mjs:33` | 26 themes | 27 | the new token set |
| `scripts/lib/manifest.test.mjs:58` | 26 entries | 27 entries | the new manifest entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 28 markdown files | 29 | the new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | 32 artifacts / 30 HTML | 33 artifacts / 31 HTML | the new variants page |
| `scripts/lib/components.test.mjs:452-461` | themes 26, components 288, readmeEntries 278, htmlHooks 65, matched 55 | 27, 299, 289, 76, 66 | +11 nuclear components (11 README entries, 11 hooks, 11 matched) |

No assertion was deleted. The two still-red tests are the expected byte-baseline reds: `byte-baseline.test.mjs:132` (byte identity - first named drift `catalogue.json`; the full drift set verified out-of-band is exactly `catalogue.json`, `components.json`, `components.html`, with all 21 pre-existing variants pages byte-identical) and `byte-baseline.test.mjs:186` (`index.html` differs beyond the hero hunk). The recorder was never run and the baseline fixture was never edited.

## Drained-Row Record

`nuclear_control_ui` (order 3, density enterprise, palette `#0B0D0C/#1C221E/#7CFF6B/#FFB300`, tags industrial/reactor/control-room, 6 pinned components) was deleted from `planned-themes.json`. Remaining orders: **5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16** - 11 rows, no order renumbered. Shelf: **11 planned**, meter **27 / 38** live, no nuclear shelf card (the theme appears once as a live link in the "Latest in the catalogue" strip).

## Variety Checklist

| Axis | nuclear_control_ui |
| :--- | :--- |
| Light/dark intent | Light - warm beige instrument cabinet |
| Lead font pair | Archivo Narrow / JetBrains Mono |
| Effect signature | `box(bevel, sharp) + grain(noise 0.12)` |
| Layout skeleton | Mimic board: rods+coolant rail left, core+gauge centre, annunciator+radiation rail right, wide synoptic row, SCRAM+strip chart bottom |
| Radius | 6px |

No existing theme shares all five axes: `harry_potter_moodboard_ui` is also light with a bevel box and grain but uses Georgia serif, a 2px radius and a different board; `teenage_engineering_ui` is light beveled but rounded 8px in Bahnschrift; `air_traffic_ui` is dark with CRT scanlines and a different lead sans. The light cabinet with mono numerics and a mimic board is unique in the catalogue.

## Files Created/Modified

- `nuclear_control_ui/index.html` - the reactor board (11 hooks, 6 behaviours, iframe-safe, 320px rules, reduced-motion branches).
- `nuclear_control_ui/README.md` - house README with the reconciled CMP list.
- `nuclear_control_ui/variants.html` - generated variants listing.
- `mockups.json`, `themes.json`, `planned-themes.json` - the promotion data edits.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- `scripts/lib/{planned,themes.data,manifest,markdown-corpus,byte-baseline,components}.test.mjs` - deliberate pin updates.

## Decisions Made

- **Light cabinet kept over the planned dark hint:** the planned row recorded a dark green direction, but the UI-SPEC contract is the beige-and-graphite cabinet; the manifest palette is authored at promotion and supersedes the planned hint (recorded in the README too).
- **Amber is a surface colour, not a text colour:** at 3.88:1 on beige it can only carry non-text meaning; warnings read as graphite text with amber borders/tints, and the caution lamp uses the documented `#D97706` face with dark ink.
- **SCRAM includes a reset:** the plan requires the trip; RESET TRIP keeps the mockup explorable afterwards instead of leaving it dead at power 0.
- **Static healthy lamps:** GRID LOSS stays normal (a realistic always-healthy annunciator window); every lamp still proves itself through the lamp test.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking issue] Avoided a favicon 404 before it happened**
- **Found during:** task 1 authoring
- **Issue:** Chromium requests `/favicon.ico` on a bare page and logs a 404 console error, which would break the zero-console-errors contract.
- **Fix:** added `<link rel="icon" href="data:," />` (a data URI, so the no-relative-assets rule is untouched).
- **Files modified:** `nuclear_control_ui/index.html`
- **Commit:** `678fafc`

### Interpretation notes

- The plan's interlock copy uses a hyphen (`ROD MOVE BLOCKED - insert...`) while the UI-SPEC uses an em dash; the plan task text (the exact string the executor must show) was implemented verbatim.
- The `SIMULATED` label appears in the placard overline, the SCRAM panel hint and the page footer so the fiction is never mistaken for guidance.

## Issues Encountered

- `git status` is not empty after the commit: the orchestrator-owned `.planning/ROADMAP.md` and `.planning/STATE.md` edits and the phase planning files were present before this executor started and were deliberately left uncommitted, per the dispatch instruction that the orchestrator owns those writes.
- The suite is quoted-glob form (`node --test "scripts/lib/**/*.test.mjs"`) and run with the TAP reporter to keep failing-test names readable under the PowerShell console encoding.

## Known Stubs

None - every gauge, lamp, trace, valve and chart row is wired to the in-page model; the reactor data is simulated by design and labelled as such.

## Threat Flags

None - no new network endpoint, auth path, storage use or parent-frame access was added; the mockup uses only inline SVG, page-memory state and the existing Tailwind/Google Fonts links.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `nuclear_control_ui` is live on every surface; `trading_terminal_ui` is the last planned console of this batch, and the remaining planned orders stay untouched.
- The byte baseline stays expected-red until Phase 46's single attributed re-record; do not record it here.

---
*Phase: 42-enterprise-consoles-batch-5*
*Completed: 2026-12-10*

## Self-Check

- nuclear_control_ui/index.html: FOUND
- nuclear_control_ui/README.md: FOUND
- nuclear_control_ui/variants.html: FOUND
- commit 678fafc: FOUND (git log --oneline -1)

## Self-Check: PASSED
