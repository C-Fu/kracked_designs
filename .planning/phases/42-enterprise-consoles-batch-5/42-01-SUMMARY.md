---
phase: 42-enterprise-consoles-batch-5
plan: 01
subsystem: ui
tags: [atc, radar, console, dark, aviation, phosphor, crt, motion-roll]

# Dependency graph
requires:
  - phase: 41-submarine-sonar-console
    provides: the console-mockup precedent (dense dark enterprise layout, scope + right rail, strip/table idioms)
provides:
  - air_traffic_ui live everywhere (grid card, variants page, theme-preview option, themes.json entry)
  - the enterprise-consoles promotion template the next four Phase 42 plans repeat
  - planned shelf drained to 14 rows with orders 2, 3, 5..16 preserved

affects: [42-enterprise-consoles-batch-5, 46-byte-baseline-re-record]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - one self-contained HTML mockup per theme folder (Tailwind v3 Play CDN + Google Fonts + inline CSS/JS)
    - data-component hooks reconciled 1:1 with the README CMP list
    - 10-token themes.json set with sparse effect families and zero-exemption contrast
    - atomic promotion commit (mockup + README + manifest + theme set + planned drain + regenerated artifacts + pins)

key-files:
  created:
    - air_traffic_ui/index.html
    - air_traffic_ui/README.md
    - air_traffic_ui/variants.html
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
  - "Palette reinterpretation is intentional: the UI-SPEC contract (phosphor-green primary #59FFA0, amber reserved for conflict/armed/focus #FFC24B, warm paper strips #E8E4D8 with ink #1B1B16) wins over the CONTEXT.md shorthand 'amber-on-black lists'."
  - "RESOLVE CONFLICT is the single primary CTA, enabled only while a conflict pair is listed; every other control is a secondary instrument control."
  - "The DROP TRACK confirmation copy ships with its trigger (the armed strip-actions bar); no keyboard-shortcut copy ships unless the handler exists."
  - "The conflict pair latches when separation drops below 3 NM, so the alert never self-clears; RESOLVE issues a heading change and diverges the pair."

patterns-established:
  - "Promotion pin sweep: list every failing pin with file:line, old, new and why, then update each deliberately; never delete an assertion."
  - "Expected-red discipline: the two byte-baseline tests stay red until Phase 46; the drift set is verified out-of-band as exactly catalogue.json, components.json and components.html."

requirements-completed: [MOCK-02]

# Metrics
duration: 14min
completed: 2026-12-10
---

# Phase 42 Plan 01: air_traffic_ui Summary

**En-route ATC radar scope console with 9 reconciled component hooks, a latched conflict-drift + resolve loop, a parsing clearance line and a reachable empty state, promoted to live in one atomic commit**

## Performance

- **Duration:** 14 min
- **Started:** 2026-12-10T06:16:08Z
- **Completed:** 2026-12-10T06:30:19Z
- **Tasks:** 2 (task 1 authored sources uncommitted; task 2 made the single promotion commit)
- **Files modified:** 18 committed files (+ this SUMMARY)

## Accomplishments

- `air_traffic_ui/index.html`: a self-contained 9-region ATC scope console with 6 stateful behaviours - bidirectional target/strip selection, a deterministic conflict drift that latches under 3 NM and clears via RESOLVE, a command-line parse (`AA123 FL350`), a weather overlay toggle, a ticking Zulu clock, and a two-step DROP TRACK that reaches `NO TRAFFIC IN SECTOR`.
- `air_traffic_ui/README.md`: house-format README (prompt blockquote + reconstructed marker, token table, type, density, translation table, a 1:1 nine-entry CMP list, reference material, files, notes) with zero scaffold residue.
- `themes.json`: the ATC 10-token set (`#04090b` / `#0a1a14` / `#2e6b52` / `#e6fff2` / `#8fb3a3` / `#59ffa0` / `#ffc24b`, 2px radius, Inter / Share Tech Mono) with `crt {scanlines 0.5, glow 0.3}` and `motion {roll 0.15}`.
- `mockups.json`: the live entry at order 24; `planned-themes.json`: the ATC row drained with no renumbering.

## Task Commits

1. **Task 1: Author the air_traffic_ui mockup and house README** - uncommitted by design (the plan forbids a pre-promotion commit); its files landed in the task 2 commit.
2. **Task 2: Add the manifest entry, drain the planned row, author the theme set, regenerate, sweep pins, gate, one commit** - `7ee2d53` (feat)

## Promotion Gate Snapshot

- `validate --strict`: **0 errors, 0 warnings** - 24 entries, 28 pages, 24 folders, 24 themes checked, 14 planned checked, 28 pages self-contained (0 relative-asset issues), 68 README links, 24 house READMEs, 143 UTF-8 files.
- `generate` then `generate --check`: clean over **30 artifacts** (6 root + 24 variants), `air_traffic_ui/variants.html` included.
- Suite: **682 tests, 678 pass, 2 fail, 2 skipped** - the 2 failures are exactly the expected byte-baseline reds (below).
- Contrast (engine math, ATC tokens): plain matrix `[]` findings; composited gate `[]` findings. Worst composited ratios: text-on-background 19.02, text-on-surface 17.04, muted-on-background 8.72, muted-on-surface 7.81, accent-on-background 15.48, label-on-accent 13.03, border-on-background 3.18 (threshold 3), focus-on-background 12.46. The D-01 recorded residual is unchanged: `first_order_ui/label-on-accent` 4.43 - no new residual, no exemption.

## Pin Sweep

| file:line | old | new | why |
| :--- | :--- | :--- | :--- |
| `scripts/lib/planned.test.mjs` REQUIRED_IDS | included `air_traffic_ui` | removed | the row was drained |
| `scripts/lib/planned.test.mjs:431` (name + length) | 15 pinned concepts | 14 | one concept promoted |
| `scripts/lib/planned.test.mjs:435` (orders) | `2..16` consecutive | `[2, 3, ...5..16]` | no renumbering after the drain |
| `scripts/lib/planned.test.mjs:478` (name + shelf length) | 15-item shelf | 14-item shelf | the shelf shrank by one |
| `scripts/lib/themes.data.test.mjs:33` | 23 themes | 24 | the new token set |
| `scripts/lib/manifest.test.mjs:58` | 23 entries | 24 entries | the new manifest entry |
| `scripts/lib/markdown-corpus.test.mjs:47,51` | 25 markdown files | 26 | the new theme README |
| `scripts/lib/byte-baseline.test.mjs:112,117` | 29 artifacts / 27 HTML | 30 artifacts / 28 HTML | the new variants page |
| `scripts/lib/components.test.mjs:452-461` | themes 23, components 260, readmeEntries 250, htmlHooks 37, matched 27 | 24, 269, 259, 46, 36 | +9 ATC components (9 README entries, 9 hooks, 9 matched) |

No assertion was deleted. The two still-red tests are the expected byte-baseline reds: `byte-baseline.test.mjs:132` (byte identity - first named drift `catalogue.json`; the full drift set verified out-of-band is exactly `catalogue.json`, `components.json`, `components.html`, with every variants page byte-identical) and `byte-baseline.test.mjs:186` (`index.html` differs beyond the hero hunk). The recorder was never run and the baseline fixture was never edited.

## Drained-Row Record

`air_traffic_ui` (order 4, density enterprise, palette `#04090B/#0A1A14/#59FFA0/#FFC24B`, tags aviation/radar/atc) was deleted from `planned-themes.json`. Remaining orders: **2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16** - 14 rows, no order renumbered. Shelf progress: **24 live of 38** concepts.

## Variety Checklist

| Axis | air_traffic_ui |
| :--- | :--- |
| Light/dark intent | Dark - cool phosphor green |
| Lead font pair | Inter / Share Tech Mono |
| Effect signature | `crt(scanlines 0.5 + glow 0.3) + motion(roll 0.15)` |
| Layout skeleton | Scope-left split: scope ~60% + right rail (strips, conflict, data block, comms) |
| Radius | 2px |

No existing theme shares all five axes: the closest dark CRT consoles differ in mono font, effect vector, skeleton or radius (e.g. submarine_sonar_ui is dark with 2px radius but Rajdhani/multi-effect/no motion family).

## Files Created/Modified

- `air_traffic_ui/index.html` - the ATC scope console (9 hooks, 6 behaviours, iframe-safe, 320px rules, paused motion).
- `air_traffic_ui/README.md` - house README with the reconciled CMP list.
- `air_traffic_ui/variants.html` - generated variants listing.
- `mockups.json`, `themes.json`, `planned-themes.json` - the promotion data edits.
- `index.html`, `catalogue.json`, `components.json`, `components.html`, `theme-preview.html`, `upcoming.html` - regenerated artifacts.
- `scripts/lib/{planned,themes.data,manifest,markdown-corpus,byte-baseline,components}.test.mjs` - deliberate pin updates.

## Decisions Made

- Kept the UI-SPEC palette over the CONTEXT.md shorthand; amber is reserved for conflict/armed/focus.
- RESOLVE CONFLICT is the only primary CTA; it is enabled solely while a conflict pair is listed.
- The conflict latches (freezes at the detected phase) rather than oscillating, so the alert cannot self-clear; RESOLVE turns the target to heading 270 and offsets it away.
- Under `prefers-reduced-motion` the drift renders its static peak frame once, so the conflict remains fully informative without animation.

## Deviations from Plan

None - plan executed exactly as written. (The working tree still shows the orchestrator-owned `.planning/ROADMAP.md` and `.planning/STATE.md` edits and the phase planning files; this executor committed none of them.)

## Issues Encountered

- PowerShell quoting broke inline `node -e` one-liners with nested regex/JSON; verification scripts were written to temp files instead. No impact on the delivered tree.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- `air_traffic_ui` is live on every surface; the next four plans can repeat the same promotion sequence.
- The byte baseline stays expected-red until Phase 46's single attributed re-record; do not record it here.

---
*Phase: 42-enterprise-consoles-batch-5*
*Completed: 2026-12-10*

## Self-Check: PASSED
