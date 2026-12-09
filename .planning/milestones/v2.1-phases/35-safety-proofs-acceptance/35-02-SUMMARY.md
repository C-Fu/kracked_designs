---
phase: 35-safety-proofs-acceptance
plan: 02
subsystem: ui
tags: [pause-control, wcag-2.2.2, reduce-effects, presence-attribute, successor-pins, byte-baseline]

# Dependency graph
requires:
  - phase: 35-safety-proofs-acceptance
    provides: the safety suite (35-01) and the frozen EFFECTS_CSS pause hook
provides:
  - REDUCE_EFFECTS_FACTOR = 0.35 (the one engine constant)
  - the Reduce effects checkbox on theme-preview.html with preview-only reduced CSS and independent wiring
  - successor pins (owner-anchored listeners) and the cross-artifact isolation pin
affects: [35-03 acceptance, v2.1 milestone]

# Actuals (#2632)
actuals:
  tokens: 5100
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Presence-attribute reduction: :root[data-reduce-effects] selectors, never the value form"
    - "Important author opacity over a genuinely paused animation (animation origin otherwise wins)"
    - "Owner-anchored listener extraction instead of first-match extraction"

key-files:
  created: []
  modified:
    - scripts/lib/themes.mjs
    - scripts/lib/theme-preview.mjs
    - scripts/lib/theme-preview.test.mjs
    - scripts/lib/page-effects.test.mjs
    - theme-preview.html

key-decisions:
  - "REDUCE_EFFECTS_FACTOR = 0.35 lives beside the frozen REDUCE_EFFECTS_ATTRIBUTE/SELECTOR; EFFECTS_CSS and the base hook are byte-untouched."
  - "The dim rule uses opacity:0.35 !important because CSS animations outrank normal author declarations: the animation is paused and the dim is the important override (the UI-SPEC's locked mechanism)."
  - "theme-preview.html is the only artifact that changed (it is excluded from the hashed baseline via newArtifacts); catalogue.json and components.json stay byte-identical."

patterns-established:
  - "Successor pin: when a new listener legitimately precedes an old one, the helper is anchored on the owner (select./reduceInput.) and each owner is pinned exactly once"

requirements-completed: [EFFECT-05]

coverage:
  - id: D1
    description: "Reduce effects control: markup, factor, bar styles and presence wiring"
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#reduce control: bar order, exact markup, independent wiring and one writer pair"
        status: pass
    human_judgment: false
  - id: D2
    description: "Preview-only reduced rule set: pause every animated effect layer, tone overlays to 0.35x"
    verification:
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#reduce CSS: presence selector, one factor site, dims exactly the painted overlays, pauses exactly the animated layers"
        status: pass
      - kind: unit
        ref: "scripts/lib/theme-preview.test.mjs#reduce wiring: no location/history/storage, apply never touches it, reveal is independent of the select"
        status: pass
    human_judgment: false
  - id: D3
    description: "Cross-artifact isolation: one control, only in theme-preview.html"
    verification:
      - kind: integration
        ref: "scripts/lib/page-effects.test.mjs#reduce control isolation: one control across the real artifacts, only in theme-preview.html"
        status: pass
    human_judgment: false

duration: 55min
completed: 2026-12-09
status: complete
---

# Phase 35 Plan 02: Reduce Effects Pause Control Summary

**One labelled `Reduce effects` checkbox on the preview's sticky bar: hidden until wired, presence-attribute only, pausing every effects-layer animation and toning every painted overlay to 0.35x - with theme-preview.html the only artifact that moved.**

## Performance

- **Duration:** 55 min
- **Tasks:** 3
- **Files modified:** 5 (4 source/test files + the one regenerated artifact)

## Pause Control

### Locked observables (pinned)

| Observable | Pin |
|------------|-----|
| One control in the artifact set | `page-effects.test.mjs`: `id="reduce-effects"` exactly once across the 26 real artifacts, only in `theme-preview.html` |
| Default off | no `checked` attribute on the input, no `data-reduce-effects` on `<html>`, `reduceInput.checked === false` in the wiring check |
| Hidden until wired | baked `hidden` on the label; `effectsControl.hidden = false` exactly once, after listener registration; `[hidden]` display never overridden |
| One writer | exactly one `setAttribute("data-reduce-effects"` and one `removeAttribute("data-reduce-effects"` call site, both inside the one change handler |
| Pause | every animated selector of the effects layer (`body::before`, `.kit-fx-motion-band`) is matched by `animation-play-state:paused` |
| Tone-down | exactly the three painted overlay pseudo-elements dimmed in one grouped rule; `0.35` exactly once in `REDUCE_EFFECTS_CSS` |
| No persistence / URL coupling | the reduce handler contains zero `location.`, `history.`, `localStorage`, `sessionStorage`, `document.cookie`; the page-wide storage pins stay green |
| Theme-independent | `apply()` contains zero `reduce` references; the attribute and checkbox survive theme switches |
| No ancestor dimming | no dim selector is `html`, `body` or the root itself; no filter/transform/will-change/transition; no custom property |

### Successor pins changed, and why they are successors - not weakenings

| Pin | Before | After | Justification |
|-----|--------|-------|---------------|
| `listenerSource` helper | returned the first `change` registration | owner-anchored (`select.` / `reduceInput.`), brace-balanced | A new legitimate listener now registers first; anchoring names its owner, so each listener is still pinned exactly, and the popstate pin is unchanged in strength |
| state-table test | first change listener had the select's `pushState` | the select's listener by anchor has exactly one conditional push | Same assertion against the same listener, now unambiguous |
| change-registration counts | `addEventListener("change"` === 1 | `select.addEventListener("change"` === 1 and `reduceInput.addEventListener("change"` === 1, total 2 | Each owner is pinned once; the total still forbids a third listener |

### Artifact delta

- `theme-preview.html` only: SHA-256 `d7e0f8f305ee25a587302bc43bdc50a3712f1916e8a3bcfe084a059b9ec1b773` -> `c64a89bfb597b2c0af8629251e1ba0a09d2168c87546b666ab268b8c82a937c2` (118584 -> 120134 bytes), measured with `node:crypto` over the bytes (never `git hash-object`, whose clean filter normalises EOL).
- `git diff --exit-code -- catalogue.json components.json` -> clean (exit 0).
- `node scripts/catalog.mjs generate --check` -> 26/26 up to date.
- `node --test scripts/lib/byte-baseline.test.mjs` -> green with **no re-record** (24 hashed artifacts unchanged).

## Accomplishments

- The control ships exactly as the UI-SPEC anatomy locks it: `label.effects-control[for=reduce-effects]` after `.theme-control`, before `<noscript>`, a native 16x16 unchecked checkbox with no name/value/form, 48px row, accent focus ring at 2px/2px.
- The reduced rule set is preview-only and token-only: `REDUCE_EFFECTS_CSS` composed after `EFFECT_DEMO_CSS`; `EFFECTS_CSS`, the base pause hook and every other renderer are byte-frozen.
- The wiring is independent of the select's: the reduce block runs before the select's early return, so one control can appear while the other stays hidden.

## Task Commits

1. **Task 1: Reduce effects control markup, factor, bar styles and presence wiring** - `6dacb99` (feat)
2. **Task 2: preview-only reduced rule set** - `97b1801` (feat)
3. **Task 3: cross-artifact isolation pin and this SUMMARY** - SUMMARY commit (test/docs)

**Plan metadata:** this SUMMARY commit (docs)

## Files Created/Modified

- `scripts/lib/themes.mjs` - `REDUCE_EFFECTS_FACTOR = 0.35` only (the hook constants untouched).
- `scripts/lib/theme-preview.mjs` - imports, four bar CSS rules, the 128px mobile padding, the control markup, the independent wiring block, `REDUCE_EFFECTS_CSS` and its composition.
- `scripts/lib/theme-preview.test.mjs` - the owner-anchored helper, successor pins and the new markup/CSS/script invariants.
- `scripts/lib/page-effects.test.mjs` - the cross-artifact isolation pin.
- `theme-preview.html` - regenerated (the only artifact that moved).

## Decisions Made

- The dim uses `!important` because CSS animations outrank normal author declarations; the animation is genuinely paused, so UAT row 2's computed `animation-play-state` and row 3's computed opacity are both observable at once.
- The reduce wiring checks structure read-only (type, label association, unchecked, no attribute) before attaching anything, then reveals - the Phase 19/24 progressive-enhancement pattern.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Successor pin updates landed with Task 1 instead of Task 2**

- **Found during:** Task 1 (adding the second change listener).
- **Issue:** the plan scheduled the successor pins (owner-anchored helper, per-owner counts) in Task 2, but Task 1's listener addition already breaks the old first-match pins, and Task 1's own verify runs the full preview suite.
- **Fix:** the successor pins were updated together with the listener they follow; Task 2 then only added the reduced rule set and its own pins.
- **Files modified:** `scripts/lib/theme-preview.test.mjs`.
- **Verification:** `node --test scripts/lib/theme-preview.test.mjs` green at every commit.
- **Committed in:** `6dacb99`.

---

**Total deviations:** 1 auto-fixed (1 blocking, ordering only).
**Impact on plan:** No behavioural change; each commit stays green.

## Issues Encountered

- The emitted preview stylesheet contains the substring `0.35` three times (two authored `--kdfx-crt-scanlines: 0.35` theme values plus the factor), so the "one factor site" pin is asserted on `REDUCE_EFFECTS_CSS` itself - where it is exactly one - rather than by a naive substring count over the whole sheet.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Plan 03 can re-record the baseline: theme-preview.html is the only moved artifact and it is excluded from the hashed set, so the fixture diff can be sourceCommit-only.
- The pause control is ready for the 13-row browser UAT.

---

*Phase: 35-safety-proofs-acceptance*
*Completed: 2026-12-09*

## Self-Check: PASSED
