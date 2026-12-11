---
phase: 42-enterprise-consoles-batch-5
plan: 02
subsystem: ui
tags: [icu, patient-monitor, medical, console, waveform, dark, crt-glow, motion-pulse]

# Dependency graph
requires:
  - phase: 42-enterprise-consoles-batch-5
    plan: 01
    provides: the console-promotion template and a 14-row planned shelf
provides:
  - icu_monitor_ui live everywhere (grid card, variants page, theme-preview option, themes.json entry)
  - the waveform-heavy console precedent (single-rAF multi-trace marquee, limit-driven alarm bar, pump stepper)
  - planned shelf drained to 13 rows with orders 2, 3, 5, 7..16 preserved

affects: [42-enterprise-consoles-batch-5, 46-byte-baseline-re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one self-contained HTML mockup per theme folder (Tailwind v3 Play CDN + Google Fonts + inline CSS/JS)
    - data-component hooks reconciled 1:1 with the README CMP list
    - 10-token themes.json set with sparse effect families and zero-exemption contrast
    - atomic promotion commit (mockup + README + manifest + theme set + planned drain + regenerated artifacts + pins)
    - waveform marquee via one normalized stroke-dash window per trace under a single rAF loop

key-files:
  created:
    - icu_monitor_ui/index.html
    - icu_monitor_ui/README.md
    - icu_monitor_ui/variants.html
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
  - "The waveform marquee uses one dash window per trace sized from the path's own getTotalLength(): the path is two identical copies, the visible dash is half the length, and a single rAF loop only writes stroke-dashoffset. Paths rebuild on rhythm/speed/gain change, never per frame - same seamless scroll, no per-frame path rebuild and no DOM re-render."
  - "VFIB shows `---` for HR (not measurable) and raises the red alarm row VENTRICULAR FIBRILLATION; BRADY at 44 breaches the default low limit of 50, so the alarm machinery is demonstrable straight from the rhythm selector."
  - "The alarm bar carries CMP-07 but is the last DOM region (sticky footer), so document-order hooks are 01..06, 08, 09, 07; the component index sorts records by CMP number, so the public artifact still lists 01..09 in order."
  - "Limit refusal ships the UI-SPEC copy: `LIMIT NOT APPLIED — high limit must be above the low limit.`"

patterns-established:
  - "Waveform marquee: dasharray = half the path's total length on a two-copy path, dashoffset wrapping at half length - a seamless left-scrolling monitor trace with one attribute write per trace per frame."
  - "Pump simulation: one real second = five simulated minutes (labelled SIM TIME ×5), so volume remaining visibly moves; a stopped pump freezes the decrement and disables its stepper."

requirements-completed: [MOCK-02]

# Metrics
duration: 25min
completed: 2026-12-10
---

# Phase 42 Plan 02: icu_monitor_ui Summary

**Bedside ICU multiparameter monitor with 9 reconciled component hooks, a single-rAF three-trace waveform marquee, a limit-driven alarm bar with a 120 s silence countdown and a two-step pump stop, promoted to live in one atomic commit**

## Performance

- **Duration:** ~25 min
- **Completed:** 2026-12-10 (commit `6b38d2d`, 07:04Z)
- **Tasks:** 2 (task 1 authored sources uncommitted; task 2 made the single promotion commit)
- **Files modified:** 18 committed files (+ this SUMMARY, untracked)

## Accomplishments

- `icu_monitor_ui/index.html`: a self-contained 9-region bedside monitor with 5 stateful behaviours - a rhythm selector (NORMAL/BRADY/AFIB/VFIB) that rebuilds the ECG shape and HR numeric and raises VENTRICULAR FIBRILLATION on VFIB, six limit sliders with breach flags and a named refusal, speed/gain segmented controls that rebuild all three traces, SILENCE (120 s countdown) / ACKNOWLEDGE, and a pump-2 rate stepper with a two-step STOP confirm. One rAF loop draws ECG, pleth and respiration on fixed-width viewBoxes by dashoffset only; it pauses when hidden and under `prefers-reduced-motion`.
- `icu_monitor_ui/README.md`: house-format README (prompt blockquote + reconstructed marker, token table, type, density, translation table, a 1:1 nine-entry CMP list, reference material, files, notes) with zero scaffold residue and no CMP mentions outside the list.
- `themes.json`: the ICU 10-token set (`#06090c` / `#14181c` / `#5a6b78` / `#f2f6f8` / `#a3b1bc` / `#35e06a` / `#38bdf8`, 12px radius, Inter / JetBrains Mono) with `crt {glow 0.5}` and `motion {pulse 0.2}`.
- `mockups.json`: the live entry at order 25; `planned-themes.json`: the ICU row drained with no renumbering.
- Reachable empty state: `NO ACTIVE ALARMS` with its body copy shows whenever no limit is breached or rhythm alarm is active; after acknowledge it becomes `ALARMS ACKNOWLEDGED` with a remaining-parameter count while the breach indicators stay lit.

## Task Commits

1. **Task 1: Author the icu_monitor_ui mockup and house README** - uncommitted by design (the plan forbids a pre-promotion commit); its files landed in the task 2 commit.
2. **Task 2: Add the manifest entry, drain the planned row, author the theme set, regenerate, sweep pins, gate, one commit** - `6b38d2d` (feat)

## Promotion Gate Snapshot

- `validate --strict`: **0 errors, 0 warnings** - 25 entries, 29 pages, 25 folders, 25 themes checked, 13 planned checked, 29 pages self-contained (0 relative-asset issues), 69 README links, 25 house READMEs, 146 UTF-8 files.
- `generate` then `generate --check`: clean over **31 artifacts** (6 root + 25 variants), `icu_monitor_ui/variants.html` included.
- Suite: **682 tests, 678 pass, 2 fail, 2 skipped** - the 2 failures are exactly the expected byte-baseline reds (below).
- Component index (real corpus): themes 25, components 278, readmeEntries 268, htmlHooks 55, matched 45, readmeOnly 223, htmlOnly 10, ambiguous 0; ICU coverage 9/9/9; unmatchedHooks stays 10.
- Contrast (engine math, ICU tokens): plain matrix `[]` findings; composited gate `[]` findings. Worst composited ratios: text-on-background 18.36, text-on-surface 16.41, muted-on-background 9.10, muted-on-surface 8.13, accent-on-background 11.43, label-on-accent 11.43, border-on-background 3.62 (threshold 3), focus-on-background 9.32 - exactly the UI-SPEC predicted values, every pair above its minimum. The D-01 recorded residual is unchanged: `first_order_ui/label-on-accent` 4.43 - no new residual, no exemption.

## Pin Sweep

| file:line | old | new | why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs` REQUIRED_IDS | included `icu_monitor_ui` | removed | the row was drained |
| `scripts/lib/planned.test.mjs:412` (comment) | 14 pinned concepts | 13 | one concept promoted |
| `scripts/lib/planned.test.mjs:430` (name + length) | 14 pinned concepts | 13 | one concept promoted |
| `scripts/lib/planned.test.mjs:434` (orders) | `2, 3, ...5..16` | `[2, 3, 5, 7..16]` | no renumbering after the drain |
| `scripts/lib/planned.test.mjs:477` (name + shelf length) | 14-item shelf | 13-item shelf | the shelf shrank by one |
| `scripts/lib/themes.data.test.mjs:33` | 24 themes | 25 | the new token set |
| `scripts/lib/manifest.test.mjs:58` | 24 entries | 25 entries | the new manifest entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 26 markdown files | 27 | the new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | 30 artifacts / 28 HTML | 31 artifacts / 29 HTML | the new variants page |
| `scripts/lib/components.test.mjs:452-461` | themes 24, components 269, readmeEntries 259, htmlHooks 46, matched 36 | 25, 278, 268, 55, 45 | +9 ICU components (9 README entries, 9 hooks, 9 matched) |

No assertion was deleted. The two still-red tests are the expected byte-baseline reds: `byte-baseline.test.mjs:132` (byte identity - first named drift `catalogue.json`; the full drift set verified out-of-band is exactly `catalogue.json`, `components.json`, `components.html`, with all 21 pre-existing variants pages byte-identical) and `byte-baseline.test.mjs:186` (`index.html` differs beyond the hero hunk). The recorder was never run and the baseline fixture was never edited.

## Drained-Row Record

`icu_monitor_ui` (order 6, density enterprise, palette `#000000/#14181C/#35E06A/#38BDF8/#FACC15/#FF3B30`, tags medical/monitor/waveform, 6 pinned components) was deleted from `planned-themes.json`. Remaining orders: **2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16** - 13 rows, no order renumbered. Shelf: **13 planned**, meter **25 / 38** live, no ICU shelf card (ICU appears once, in the "Latest in the catalogue" strip as a live link).

## Variety Checklist

| Axis | icu_monitor_ui |
| :--- | :--- |
| Light/dark intent | Dark - cool clinical navy |
| Lead font pair | Inter / JetBrains Mono |
| Effect signature | `crt(glow 0.5) + motion(pulse 0.2)` |
| Layout skeleton | Bedside column: waveform stack + numerics rail + sticky alarm bar |
| Radius | 12px |

No existing theme shares all five axes: `air_traffic_ui` shares dark intent and the Inter sans lead but differs in mono font (Share Tech Mono), effect vector (scanlines + roll), skeleton (scope split) and radius (2px); `submarine_sonar_ui` differs in font pair, multi-family effects and skeleton.

## Files Created/Modified

- `icu_monitor_ui/index.html` - the bedside monitor (9 hooks, 5 behaviours, iframe-safe, 320px rules, paused motion).
- `icu_monitor_ui/README.md` - house README with the reconciled CMP list.
- `icu_monitor_ui/variants.html` - generated variants listing.
- `mockups.json`, `themes.json`, `planned-themes.json` - the promotion data edits.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- `scripts/lib/{planned,themes.data,manifest,markdown-corpus,byte-baseline,components}.test.mjs` - deliberate pin updates.

## Decisions Made

- HR is unmeasurable in VFIB, so the numeric shows `---` while the alarm row carries the rhythm name; BRADY's 44 bpm intentionally breaches the default 50 low limit so the limit machinery is visible from the rhythm control alone.
- The limit sliders revert to their last accepted value on refusal, so the displayed summary never disagrees with the applied limit.
- Acknowledge is signature-based: a row reappears only when its value or direction changes, and the tile keeps its breach indicator regardless.
- Under `prefers-reduced-motion` the traces render one full static window and the loop is never started; the alarm bar still changes state by colour and text.

## Deviations from Plan

1. **README authored directly instead of scaffold-first.** The plan said to run `catalog.mjs scaffold` and fill the holes; the README was written in the same house format directly. The result has zero `TODO(author):` markers, all six house sections, the exact quoted prompt and the reconstructed marker, so there is no behavioural difference - only the intermediate skeleton step was skipped.
2. **Waveform path rebuild on parameter change, not per frame.** The plan's parenthetical described "one path rebuild per frame"; the implementation instead prebuilds a two-copy path per trace and per frame writes only `stroke-dashoffset` (one attribute write per trace). This is the same seamless scroll with strictly less work and still no DOM re-render; paths rebuild only when rhythm, speed or gain changes.
3. **Alarm bar DOM position.** Its hook is CMP-07 but it is the last region in the document (the sticky footer), so document-order hooks read 01..06, 08, 09, 07. The component index sorts by CMP number, so the public artifact lists 01..09 in order.

## Issues Encountered

- PowerShell quoting broke inline `node -e` one-liners with nested quotes/regex; verification scripts were written to temp files instead. No impact on the delivered tree.
- `git status` is not empty after the commit: the orchestrator-owned `.planning/ROADMAP.md` and `.planning/STATE.md` edits and the phase planning files were present before this executor started and were deliberately left uncommitted, per the dispatch instruction that the orchestrator owns those writes.

## Known Stubs

None - every numeric, alarm row, trend and pump figure is wired to the in-page model; the physiology is simulated by design and labelled as such.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `icu_monitor_ui` is live on every surface; `mission_control_ui` (order 2) is next, and the remaining planned orders stay untouched.
- The byte baseline stays expected-red until Phase 46's single attributed re-record; do not record it here.

---
*Phase: 42-enterprise-consoles-batch-5*
*Completed: 2026-12-10*

## Self-Check

- icu_monitor_ui/index.html: FOUND
- icu_monitor_ui/README.md: FOUND
- icu_monitor_ui/variants.html: FOUND
- commit 6b38d2d: FOUND (git log --oneline -2)

## Self-Check: PASSED
