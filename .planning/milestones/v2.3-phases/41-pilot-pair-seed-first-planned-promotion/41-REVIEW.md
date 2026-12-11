---
phase: 41-pilot-pair-seed-first-planned-promotion
reviewed: 2026-12-10T04:16:27Z
depth: standard
files_reviewed: 18
files_reviewed_list:
  - abstract_brutalist_ui/README.md
  - abstract_brutalist_ui/index.html
  - mockups.json
  - planned-themes.json
  - references/INDEX.md
  - submarine_sonar_ui/README.md
  - submarine_sonar_ui/index.html
  - themes.json
  - scripts/lib/byte-baseline.test.mjs
  - scripts/lib/catalogue.test.mjs
  - scripts/lib/components.test.mjs
  - scripts/lib/manifest.test.mjs
  - scripts/lib/markdown-corpus.test.mjs
  - scripts/lib/planned.test.mjs
  - scripts/lib/promotion.test.mjs
  - scripts/lib/themes.data.test.mjs
  - scripts/lib/themes.test.mjs
  - scripts/lib/variants.test.mjs
findings:
  critical: 0
  warning: 9
  info: 6
  total: 15
status: findings
---

# Phase 41: Code Review Report

**Reviewed:** 2026-12-10T04:16:27Z
**Depth:** standard
**Files Reviewed:** 18
**Status:** findings

## Summary

Reviewed the two promoted mockups (abstract_brutalist_ui, submarine_sonar_ui), both house READMEs, the manifest/planned/themes data, `references/INDEX.md`, and the ten touched test files.

What holds up:
- **Gates re-run on the current tree:** `validate --strict` passes with 0 errors / 0 warnings (23 entries, 27 pages, 23 folders, 23 themes, 15 planned, 27 self-contained pages, 0 relative-asset issues, 23 house READMEs); `generate --check` reports all 29 artifacts up to date; `node --test` gives 682 tests / 678 pass / 2 fail / 2 skipped, and the only reds are the two expected byte-baseline tests that Phase 46 owns.
- **Inline JS parses** in both mockups (checked with `new Function`); no duplicate `id`s (15 and 50 ids); exactly one `h1` each; 7 and 9 `data-component` hooks matching the README CMP lists (the component index test agrees at 7/7 and 9/9 matched).
- **iframe safety:** no `window.parent`/`window.top`, `localStorage`/`sessionStorage`, history writes, `document.cookie` or `eval` in either mockup.
- **Escaping:** every dynamic string goes through `textContent`/`createElement` or fixed CSS custom properties from `data-*` literals; no injection path found.
- **Manifest/themes consistency:** manifest entries, `themes.json` token sets and the drained `planned-themes.json` (15 rows, orders 2..16, no sonar) agree with the READMEs and pass the engine.

The warnings below are behavioural/contract defects, not blockers: one cross-component claim that is not implemented, a palette state that drops text below AA, a keyboard trap around the drop-track button, a stale fire-control readout, a clock tied to the animation loop, an ARIA role conflict, an undersized primary CTA and pointer-only canvas interactions. No security vulnerability was found.

## Warnings

### WR-01: Palette swatch never repaints the variant ring, contrary to README and palette note

**File:** `abstract_brutalist_ui/index.html:980` (also `:244-247`, `:362`, `:767-771`; `abstract_brutalist_ui/README.md:78`)
**Issue:** The swatch handler writes `--accent` on `#posterStage` only: `stage.style.setProperty('--accent', hex)`. The active variant button that consumes `var(--accent)` lives in the control-bar section, which is a sibling subtree, so it keeps the `:root` value forever. The mockup's palette note ("A swatch repaints the ring and the strip together - one variable, two surfaces"), the README CMP-05 row ("repainting the active variant ring and the poster's accent strip together") and UI-SPEC interaction 4 all claim the ring repaints; only the accent strip does.
**Fix:** Write the variable on `document.documentElement` (or `.shell`) instead of the stage, e.g. `document.documentElement.style.setProperty('--accent', hex)`, so both the variant ring and the strip resolve it; or correct the copy and the UI-SPEC claim to "repaints the poster accent strip".

### WR-02: Paper/tint/coral/flush swatches make the accent-strip text fail contrast (down to 1.00:1)

**File:** `abstract_brutalist_ui/index.html:741-764` (consumed at `:362`)
**Issue:** `.accent-strip` renders `--ACCENT` in `var(--paper)` on `var(--accent)`. Four of the six offered swatches break that pair: `#F4EFE6` = 1.00:1 (invisible), `#2DBDB0` = 2.03:1, `#FF7A5C` = 2.24:1, `#C2412B` = 4.49:1 (just under 4.5). Only teal (5.57) and ink (15.20) pass. The UI-SPEC explicitly restricts the full tints to non-text fills with ink text on top; this state puts paper text on them.
**Fix:** Either restrict the swatch set to accent values that pass paper-on-accent (teal, ink, and any added dark value), or derive the strip's text colour from the chosen accent (e.g. keep ink text when the accent is a light tint: `.accent-strip { color: var(--ink) }` toggled by a `data-light` flag on the chosen swatch).

### WR-03: XL stays active when the viewport shrinks below 480px (pressed + disabled contradiction)

**File:** `abstract_brutalist_ui/index.html:888-899` (`syncXlState`), `:988` (resize listener), `:632` (XL button)
**Issue:** UI-SPEC says the type scale is capped at `L` below 480px with XL disabled. `syncXlState` only flips `aria-disabled`/`title`; if XL was selected at a wide viewport and the window is narrowed, `--poster-scale` remains 1.45 while the XL button is simultaneously `aria-pressed="true"` and `aria-disabled="true"`. The control claims to be unavailable while its effect is still applied, and there is no announcement or reset.
**Fix:** In `syncXlState`, when `!allowed` and the active scale is `xl`, call `setScale('l')` (and optionally announce the clamp), or make `setScale` refuse `xl` whenever `xlAllowed()` is false.

### WR-04: Row keydown handler cancels keyboard activation of the DROP TRACK button

**File:** `submarine_sonar_ui/index.html:1023-1027` (row handler), `:1005-1008` (drop button)
**Issue:** The row's `keydown` listener runs for events bubbling from the nested DROP TRACK button and calls `event.preventDefault()` for Enter/Space. For a native button, that default action is the click, so a keyboard user focusing DROP TRACK and pressing Enter/Space re-selects the row instead of opening the drop confirmation - the button is effectively keyboard-dead.
**Fix:** Ignore events that did not originate on the row itself:
```js
row.addEventListener('keydown', (event) => {
  if (event.target !== row) return;
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  selectContact(contact.id, 'row');
});
```

### WR-05: Solution readout stays "NO TARGETS ON SCOPE" after contacts repopulate

**File:** `submarine_sonar_ui/index.html:1104-1117` (`updateFireControl`), `:1128-1132`
**Issue:** The empty branch writes `solutionReadout.textContent = 'NO TARGETS ON SCOPE'`. When a contact is later added (waterfall pin), `updateFireControl` runs the non-empty path, which never refreshes the readout, and `renderTargetOptions` auto-selects the first option without firing `change`. The panel therefore claims there are no targets while `targetSelect` lists one, until the user manually changes the select or arms.
**Fix:** In the non-empty path, restore the readout when the previous text was the empty-state string, e.g. `if (solutionReadout && solutionReadout.textContent === 'NO TARGETS ON SCOPE') solutionReadout.textContent = 'AWAITING TARGET';` (or always derive it from `state.armed`/`targetSelect.value`).

### WR-06: UTC clock freezes under prefers-reduced-motion and on sweep HOLD

**File:** `submarine_sonar_ui/index.html:1328-1346` (`frame`), `:1348-1352` (`startLoop`), `:1476-1487` (reduced-motion change), `:1499`
**Issue:** `updateClock` is only called from the rAF loop. `startLoop` returns early when `prefers-reduced-motion` matches, so a reduced-motion user gets a clock frozen at page load; engaging HOLD (`stopLoop`) has the same effect. A time readout is not a motion effect and should keep ticking.
**Fix:** Move the clock to its own `setInterval(updateClock, 1000)` (cleared on `visibilitychange` if desired) so it is independent of the sweep loop.

### WR-07: `<svg role="img">` contains focusable `role="button"` contact markers

**File:** `submarine_sonar_ui/index.html:539` (scope SVG), `:936-948` (markers with `tabindex`/`role="button"`)
**Issue:** ARIA gives `role="img"` presentational children, so the five contact markers' `role="button"`, `aria-label` and `aria-pressed` are hidden from assistive tech even though they remain in the tab order - focus lands on unnamed elements. This defeats the stated intent (UI-SPEC/README: "focusable `role="button"` elements with bearing/contact names").
**Fix:** Give the SVG `role="group"` (keep the `aria-label` as the group name) or no role at all, and leave each marker as `role="button"` with its own label.

### WR-08: Primary CTA is 34px tall against the UI-SPEC 44px minimum

**File:** `submarine_sonar_ui/index.html:155-168` (`.btn-primary { min-height: 34px }`), used at `:525`
**Issue:** UI-SPEC declares a 44px minimum target for every icon-only or primary control in both themes. `TRANSMIT PING` - the page's single primary CTA by its own README - is 34px; the other sonar controls are 30-32px as well. The abstract mockup meets 44px on every control.
**Fix:** Raise `.btn-primary` (and ideally the segmented/station keys) to `min-height: 44px`; the instrument look survives a taller bezel.

### WR-09: Waterfall pin and analyzer cursor are pointer-only interactions

**File:** `submarine_sonar_ui/index.html:605` (canvas), `:662` (`#analyzer`), `:1382-1383` (click listeners only)
**Issue:** Both interactive surfaces are `role="img"` divs/canvases wired only to `click`. Keyboard users cannot create a contact (the waterfall is the only path that adds a track) or move the frequency cursor. `role="img"` also does not expose them as interactive controls.
**Fix:** Make them focusable (`tabindex="0"`), give them `role="application"` or a button-like role with instructions, and handle arrow keys to move the bearing/range or cursor (the sonar already has a keyboard pattern on table rows to reuse).

## Info

### IN-01: U+FFFD replacement character in a comment

**File:** `submarine_sonar_ui/index.html:901`
**Issue:** The section comment `// ── Scope markers ──…` contains a mangled box-drawing character (`U+FFFD`), evidence of a lost encoding round-trip. Harmless at runtime but it is the only non-clean byte sequence in the file.
**Fix:** Retry the comment with plain ASCII dashes.

### IN-02: Stale "22 variants" literals in variants.test.mjs titles

**File:** `scripts/lib/variants.test.mjs:67`, `scripts/lib/variants.test.mjs:487`
**Issue:** After both Phase 41 promotions there are 23 live themes and 23 variants pages; the titles still say "22 variants" / "22 generated targets". The assertions are derived and pass, so this is documentation drift - but the next pin sweep may read the title as already correct. (`effects.safety.test.mjs:113` has the same drift, "all 21 themes", already recorded in 41-03.)
**Fix:** Reword to a derived phrasing ("every live theme's variants") or bump the literals to 23.

### IN-03: Type-scale error copy omits the reset hint while M still resets

**File:** `abstract_brutalist_ui/index.html:656`; see `abstract_brutalist_ui/README.md:105`
**Issue:** UI-SPEC's error copy ends "Press M to reset." The mockup drops it and the README justifies this with "no reset behaviour exists" - but clicking the M scale button does reset the scale to its default. The claim is inaccurate even though the implementation is fine.
**Fix:** Either restore "Press M to reset." to the alert copy or reword the README note to "M returns the scale to its default; there is no separate reset control".

### IN-04: Initial analyzer cursor/readout do not correspond

**File:** `submarine_sonar_ui/index.html:663` (`left: 50%`), `:667` (`CURSOR 1240 HZ // PEAK 842 HZ`), `:1296` (peaks at bars 11 and 29), `:1308`
**Issue:** Before any click the cursor sits at 50% while the readout says 1240 Hz (31%), and the declared "PEAK 842 HZ" matches neither amber peak bar (11/48 ≈ 917 Hz, 29/48 ≈ 2417 Hz). The readout is replaced on first interaction, so this is a static-data inconsistency only.
**Fix:** Seed the cursor at `left: 31%` and align the peak markers/readout, or derive the three numbers from one constant.

### IN-05: Fire-control readouts drift from the state they display

**File:** `submarine_sonar_ui/index.html:1116`, `:1128-1132`, `:1145`
**Issue:** `TUBE 1` shows `SAFE` after a confirmed solution only until the next `renderContacts` (any classify/drop/pin) resets it to `READY`; and changing the target select while armed does not refresh the "ARMED FOR …" line, so the confirm action can log a different target than the armed readout showed.
**Fix:** Keep a `tubeState` field (`READY|ARMED|SAFE`) in `state` and render from it; update the armed line from the `change` handler when `state.armed`.

### IN-06: SIGNAL LOSS is logged on every selection of an out-of-range contact

**File:** `submarine_sonar_ui/index.html:973`, `:981-986`
**Issue:** `selectContact` always calls `updateSignalLoss(true)`, so re-selecting the same out-of-range contact re-appends the same log line and pushes useful entries out of the 3-entry log.
**Fix:** Log only on the transition into loss (track the previous id/lost pair) or pass `canLog` only when the selected id actually changes.

---

_Reviewed: 2026-12-10T04:16:27Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
