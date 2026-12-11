# Phase 43 — UI Review

**Audited:** 2026-12-11
**Baseline:** `43-UI-SPEC.md` (note: the spec is `status: draft` with the checker sign-off still unchecked; it was used as the design contract)
**Screenshots:** captured — 7 viewport captures in `.planning/ui-reviews/43-audit/` (`synth-desktop/tablet/mobile`, `drum-desktop/mobile`, `watch-desktop/mobile`), taken via Playwright-MCP against a temporary local static server (since stopped) and reviewed visually
**Console:** 0 errors on all three pages; the only warning is the shared Tailwind Play CDN "not for production" notice
**320px overflow:** none — `scrollWidth 305 = clientWidth 305` on all three pages

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | All 5 declared strings per theme match verbatim; empty/error/confirm states verified live; zero generic labels |
| 2. Visuals | 4/4 | Distinct skeleton and focal point per theme, matching the variety matrix; no clipping or hierarchy failures in 6 screenshots |
| 3. Color | 3/4 | Exact 10-token sets and sparse accent use, but the synth's armed vs valid-target ring colours are swapped against the spec |
| 4. Typography | 3/4 | Exactly 4 rendered sizes per theme (computed-style verified), but native `<strong>` introduces a synthesized 700 weight in synth/drum |
| 5. Spacing | 3/4 | 4-point grid largely held and primary targets are 44px, but drum accent cells (22px) and mute/solo (24px) are under the 32px dense floor |
| 6. Experience Design | 3/4 | All 6 declared behaviours per theme work with confirmations, focus management and reduced-motion branches; minor dead/silent controls remain |

**Overall: 20/24**

---

## Top 3 Priority Fixes

1. **Drum-machine dense targets are below the touch floor** — accent-track cells render 29×22px and mixer mute/solo 24×24px at 1440px (`drum_machine_ui/index.html:513-514`, `:482-485`); pointer/touch users can easily miss them. Raise accent cells to ≥32px visual height and mini-buttons to ≥32px, with the 44px hit area expanded via padding or a pseudo-element as the UI-SPEC allows for dense secondary controls.
2. **A third font weight leaks in through native `<strong>`** — `synth_hardware_ui/index.html:710,1092` and `drum_machine_ui/index.html:682,767` compute to `font-weight: 700` although only 400/600 are loaded, so the browser synthesizes the bold and the "exactly 2 weights" rule is broken. Add `strong { font-weight: 600; }` (or use the loaded 600 face).
3. **Synth `LOAD` silently does nothing** — with no patch chip selected, clicking `LOAD` returns without feedback or a disabled state (`synth_hardware_ui/index.html:1769-1777`). Disable the button until a chip is selected, or surface a hint line; today the action appears broken.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

All five contract strings for each theme match the UI-SPEC verbatim:

- **synth** — CTA `SAVE PATCH` (`synth_hardware_ui/index.html:1099`), empty `NO PATCHES IN BANK` + body (`:1092-1093`), error `PATCH NOT SAVED — give it a name first (2–12 characters).` (`:1101`), destructive `CLEAR PATCH BAY: all cables are removed. Confirm to continue.` (`:1064`).
- **drum** — CTA `PLAY PATTERN` (`drum_machine_ui/index.html:705`), empty `PATTERN CLEAR` + body (`:767-768`), error `TEMPO NOT SET — 40–240 BPM only.` (`:727`), destructive `CLEAR PATTERN: this erases all 12 voices × 16 steps in pattern A. Confirm to clear.` (`:844`).
- **watch** — CTA `BOOK SERVICE` (`watchmaker_ui/index.html:1232`), empty `NO TICKETS YET` + body (`:1250-1251`), error `TICKET NOT FILED — add the customer name and select an issue.` (`:1230`, set at `:1562`), destructive `CLEAR TICKET: the draft and estimate are discarded. Confirm to reset the form.` (`:1236`).

Verified live in the browser: bank B empty state, 1-character patch-name error, cleared pattern empty state, `999` BPM error, empty-ticket submit error, and that all three confirm rows start hidden. Zero generic labels (`Submit`, `OK`, `Cancel`, `Save`, `Click Here`) anywhere. Microcopy is specific and in-voice (e.g. `NO CABLES PATCHED // press a source jack to begin`, `Memory only // 8 banks`, `Simulated // silent`).

Advisory: the synth and drum empty-state body sentences render as 10px uppercase `.micro` (`:1093`, `:768`), while the watch uses 12px sentence-case prose (`:1251`). Same role, three different reading treatments.

### Pillar 2: Visuals (4/4)

The three screens are immediately distinguishable and match the variety matrix:

- **synth** reads as a real front panel top-to-bottom: brand plate with preset display, 3×2 signal-flow bay grid, full-width patch bay with bezier cable layer, preset strip, keyboard footer; walnut cheeks appear only at ≥1200px (`synth_hardware_ui/index.html:159-161`).
- **drum** is grid-dominant: transport top, 12×16 matrix centre with beat grouping, mixer left, editor/bank right, pads and master bottom.
- **watch** is editorial: masthead with jump links, asymmetric dial hero, exploded movement band, two-column benches, service + collection.

Icon-only controls all carry names (`aria-label` on octave ±, M/S, steppers, next/prev date, etc.), and every warning icon is paired with words. Hierarchy is legible in the screenshots: 16px bay titles over 10px micro labels, 32px tempo/wordmark displays, the scope as the dark hero well. No clipped chrome, no overlapping controls, and the intended scroll regions (keys, jack strip, sequencer, spec table, gallery) are the only places content extends.

### Pillar 3: Color (3/4)

Each page declares exactly the 10-token set from the UI-SPEC in `:root` (synth `:39-48`, drum `:38-47`, watch `:38-47`) and the manifest 4-hex hints match. Accent is reserved for action/active/live states (19 / 19 / 29 `var(--kd-accent)` uses) and accentAlt for focus/playhead/armed/selected (15 / 24 / 20 uses). In-page non-token colours are all documented in the READMEs (walnut, LED amber, aluminium, cable teal; rubber, step-off, REC red; brass hairline, guilloché, ruby, blued steel). The watch's `--brass-hairline` is never used as a text colour — only borders, strokes and inset shadows (`watchmaker_ui/index.html:158,179,209,670,819,998,1042`), preserving its 2.7:1 decorative-only caveat.

Finding: the synth patch bay inverts the UI-SPEC's state roles. Armed source jacks ring in `accent` and valid destination jacks ring in `accentAlt` (`synth_hardware_ui/index.html:529-530`), while the spec assigns `accentAlt` to armed states. Impact is minor because colour is never the sole carrier (numbered cable labels and the polite status list name every route).

Advisory: the drum's rubber pads use an 8px corner (`drum_machine_ui/index.html:632`) although the theme's declared radius signature is 10px (`:45`).

### Pillar 4: Typography (3/4)

Computed-style inventory of every rendered text node confirms exactly four sizes per theme: **10/12/16/28** (synth), **10/12/16/32** (drum), **10/12/20/32** (watch) — the 16px hits on the watch page are non-rendered `<title>/<script>/<style>` nodes only. Micro-label tracking matches the spec per theme (0.12em / 0.1em / 0.14em), line-heights sit in the declared ranges (1.1–1.2 display, 1.4 labels, 1.5–1.6 prose), and tabular numerals are applied via `.num`, `.knob-value` and `.spec`.

Finding: native `<strong>` elements compute to weight 700 in the synth and drum pages (`synth_hardware_ui/index.html:710,1092`; `drum_machine_ui/index.html:682,767`), a third weight beyond the loaded 400/600 pair, forced by browser synthesis. The watch page stays clean at 400/600.

### Pillar 5: Spacing (3/4)

The 4-point scale dominates (4/8/12/16/24/32), and the primary controls honour the 44px target: synth CTA 44px (`:205`), faders 44px wide (`:410`), jacks 44×44 (`:509-510`), keys 88px tall (`:669-671`); drum step keys 32×44 (`:559-563`), pads 44px (`:629`), transport 44px (`:705`); watch CTA 44px (`:564`), form fields 44px (`:546`), crown segments 44px at ≤400px (`:770`).

Findings:

- Drum accent cells are 22px tall (`drum_machine_ui/index.html:513-514`), mixer mute/solo 24px (`:482-485`) and bank tabs 36×32 (`:596-598`) — below even the 32px dense-secondary floor, with no expanded hit area.
- Watch filter buttons and row selects are 32px tall on widths >400px (`watchmaker_ui/index.html:477-479`, `:517-519`); synth secondary buttons are 32px (`synth_hardware_ui/index.html:188-189`). These pass the ≥32px dense floor but do not implement the "hit area expanded to 44px where practical" clause.
- Scattered off-scale spacing values (6px/10px gaps and paddings) appear in all three: synth `:314`; drum `:222,246,282,304,321,447-448,548`; watch `:282,397,452,456,479,519,547,558,565,604,625,648,735`.

At 320px all three pages fit without document overflow (305 = 305), with the declared scroll containers handling the rest.

### Pillar 6: Experience Design (3/4)

All six declared stateful behaviours per theme are implemented and functional: synth knob→scope redraw, patch routing with ghost cable/Escape, waveform/filter selection, keyboard + arpeggiator, preset browser, envelope preview; drum step programming with one delegated listener and roving tabindex, A–H pattern bank, mute/solo/level, tempo stepper/tap/swing, randomize/clear confirm, pads; watch crown position machine, exploded inspection with pin/release, timing regulation, service ticket stubs, live dial time, gallery dial swap. Destructive actions are two-step with Escape cancellation and focus return (synth `:1653-1692`, drum `:1533-1596`, watch `:1595-1616`). Reduced-motion branches exist in all three. Registry safety is **not applicable**: the UI-SPEC lists no third-party registries, no shadcn, and the root `components.json` is this project's generated component index (`schemaVersion 1.0`), not a registry config — zero blocks to audit, zero flags.

Findings:

- Synth `LOAD` silently no-ops with no chip selected (`synth_hardware_ui/index.html:1769-1777`) — no disabled state or feedback.
- Drum `REC` toggles only its own lamp; no recording behaviour follows (`drum_machine_ui/index.html:1391-1396`).
- The watch page's 1-second clock interval never pauses when the tab is hidden (`watchmaker_ui/index.html:1423`), unlike the synth and drum which handle `visibilitychange`.

---

## Files Audited

- `.planning/phases/43-hardware-instruments-batch-3/43-UI-SPEC.md`
- `.planning/phases/43-hardware-instruments-batch-3/43-CONTEXT.md`
- `.planning/phases/43-hardware-instruments-batch-3/43-VERIFICATION.md`
- `.planning/phases/43-hardware-instruments-batch-3/43-REVIEW-FIX.md`
- `synth_hardware_ui/index.html`, `synth_hardware_ui/README.md`
- `drum_machine_ui/index.html`, `drum_machine_ui/README.md`
- `watchmaker_ui/index.html`, `watchmaker_ui/README.md`
- `components.json` (registry-safety precondition check)
- Screenshot evidence: `.planning/ui-reviews/43-audit/*.png` (gitignored)
