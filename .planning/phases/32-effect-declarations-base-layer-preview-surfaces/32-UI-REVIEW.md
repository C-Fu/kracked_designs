# Phase 32 - UI Review

**Audited:** 2026-12-09
**Baseline:** `32-UI-SPEC.md` (approved 2026-12-09) - the design contract for the four Effects sections, the 9-row effect strip, the `EFFECTS_CSS` base layer and the motion vocabulary
**Screenshots:** Captured. Playwright MCP static captures at 1440x900 and 320x700 of the live `theme-preview.html` (served over plain HTTP), plus an in-browser probe: because the shipped `themes.json` authors no effects yet (by design until Phase 34), the neutral renders were supplemented by injecting the engine's own `renderEffectDeclarations()` output for a fully-strength theme (`box hard/rounded`, all CRT/Grain strengths 1, motion roll 1) into the live page - no file was modified. All captures are under `.planning/ui-reviews/32-20261209/` (gitignored).

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Every contract string matches verbatim; all nine cap labels are engine-derived and correct; no generic or placeholder copy. |
| 2. Visuals | 4/4 | Specimen-first hierarchy per contract; four box treatments visually distinct; specimens isolated at `z-index:2` above the atmosphere layer; neutral state is the specced neutral default. |
| 3. Color | 4/4 | Accent spent only on the motion band fill and the bloom tint; token-only paint everywhere; no colour literal in either effect constant. |
| 4. Typography | 4/4 | 4 sizes / 2 weights preserved; sans for headings and labels, mono for values, paths and variables; strip `h3` is 14/600 (spec prose) - the spec's Caption table row says 12px (contract self-contradiction, see findings). |
| 5. Spacing | 4/4 | Every new margin/padding/gap is a multiple of 4; one 640px breakpoint; `scrollWidth` 305 <= 320 at the narrow width with effects active, zero offending elements. |
| 6. Experience Design | 4/4 | One router, one updater, no new control or listener; theme switch and Back both verified live; no-JS complete; motion is capped but unguarded against `prefers-reduced-motion` (recorded, accepted milestone deviation owned by Phase 35). |

**Overall: 24/24** - **Verdict: PASS** (no blocker; no warning-level defect against the contract; advisory notes only)

---

## Top 3 Priority Fixes

No blocking fixes were found. The three most valuable advisory items:

1. **Strip `h3` type size is ambiguous in the contract** - the Typography table files it under Caption 12px/600 while the prose says 14/600; the page ships 14/600 (matching the kit's existing sample `h3`s). Impact: none visually; a future checker re-reading the table could flag a compliant page. Fix: reconcile the UI-SPEC text in a future doc pass (no code change recommended).
2. **The corner flag's visible reach is the demo sample only** - `KIT_CSS`'s per-component radii outrank the zero-specificity `:where()` rule, so switching `box.corner` changes the corner specimen (and unbounded elements) but not most kit controls. Impact: the flag reads weaker than its name. Fix: none now (approved contract; already recorded as IN-01 in `32-REVIEW.md`); if the corner control is meant to be felt kit-wide, widen it in a later phase against the purity pins.
3. **Motion runs with no user pause control in this phase** - the `data-reduce-effects` hook is present and verified to set `animation:none`, but nothing exposes it, and `prefers-reduced-motion` is deliberately unguarded. Impact: motion-sensitive users cannot stop the <=.05 swing at <=.5 Hz until Phase 35. Fix: Phase 35's visible "Reduce effects" control is the planned mitigation; the caps are the interim mitigation.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

- Section headings, notes, captions, sample texts, readout labels, strip title and strip note in `scripts/lib/theme-preview.mjs:62-107`, `:584-601`, `:400-406` all match the Copywriting Contract verbatim.
- Cap labels are derived from `EFFECT_SPEC`/`EFFECT_CAPS` (`capLabel`, `theme-preview.mjs:357-365`), never typed. Verified in the committed artifact: `hard|soft|bevel`, `sharp|rounded`, `<= 0.15`, `<= 10px`, `<= 0.1`, `<= 0.08`, `<= 0.25`, `flicker|roll|pulse`, `<= 0.05 swing . 0.5 Hz`.
- Readout labels are the path field names in `EFFECT_PATHS` order: `style, corner, scanlines, glow, bloom, noise, vignette, kind, intensity` - exactly the declared list.
- No generic labels ("Submit", "OK"), no lorem, no placeholder. Error/empty copy correctly does not exist: malformed effect data fails generation, and the neutral theme renders defaults (UI Considerations empty/error rows).
- Nits: none.

### Pillar 2: Visuals (4/4)

- Per-demo hierarchy is as declared: specimen is the primary anchor, the readout line is secondary (12px muted, mono values). Strip path names align left, the value/cap/variable cluster is right-aligned via `.kit-effect dd{margin:0 0 0 auto}` (`EFFECT_DEMO_CSS`, `theme-preview.mjs:314-348`).
- Box specimens (`theme-preview.mjs:585-590`) render four visually distinct treatments: hard = 4px offset solid border-derived shadow, square corners; soft = `0 2px 8px` translucent; bevel = dual inset highlight/shade; corner = flag-scaled radius. No "active" decoration is added, so accent is not spent here.
- Specimen isolation (M8) is real: `.kit-fx-box`, `.kit-fx-crt`, `.kit-fx-grain`, `.kit-fx-motion` are `position:relative; isolation:isolate; z-index:2` with a surface/background fill, so the page atmosphere overlay (z-index 1) cannot tint the specimen being compared.
- The CRT and Grain sample panels are `min-height:96px`, bordered, radius, `overflow:hidden`, with effect pseudo-elements at `z-index:-1` inside the isolated context (scanlines bloom under the text - verified rendering).
- Neutral state (what ships today): CRT/Grain/Motion specimens look like plain kit components because every strength is 0 and `--kdfx-*` is absent; the readouts honestly say `0`/`pulse`. This is the contracted neutral default, not a defect, but it does defer the visual payoff of the phase to Phase 34's authoring pass.
- No icon-only buttons were added; no icons at all.

### Pillar 3: Color (4/4)

- Accent use in the new surfaces: `.kit-fx-motion-band{background:var(--kd-accent)}` only in `EFFECT_DEMO_CSS`; the bloom tint is the accent-derived `--kdfx-bloom-color` consumed by `body::before`/`.kit-fx-crt::after`. Nothing else in either constant touches accent - section rules, dividers, paths, caps, variables and box treatments are border/text/background-derived, matching the UI-SPEC's reserved-for list.
- Both effect constants are token-pure: independent check found 0 `--kd-` references in `EFFECTS_CSS`, 0 `#hex`/`rgb(`/`hsl(` literals in either constant, and `color-mix` only with token operands. All concrete colour strings in the page come from the engine's per-theme blocks.
- 60/30/10 holds: background canvas dominant, surface for specimen fills, accent only in the two declared places. `accentAlt` is untouched by this phase (no new focusable element).
- The atmosphere overlays paint above in-flow content at `z-index:1` (accepted by D-03); the contrast consequence for composited text is explicitly Phase 35's legibility validator, not this phase. Noted, not re-litigated.

### Pillar 4: Typography (4/4)

- `EFFECT_DEMO_CSS` introduces only 12px and 14px sizes at weights 400/600 - within the established 32/16/14/12 x 400/600 scale. Paths, values, variables and readout codes use `var(--kd-font-mono)`; headings, notes, captions and cap text inherit the sans face. No webfont, no new family.
- Strip resolved values are the only 14px mono numbers; caps and variables are 12px muted; section readouts are 12px. Matches the declared hierarchy.
- Contract inconsistency (not an implementation defect): the Typography table files "strip h3 (600)" under Caption 12px, while the paragraph below it states "The strip's h3 is 14/600". The page ships 14/600 (`theme-preview.mjs:315`), which matches the prose and the kit's existing `.kit-card h3` size. Since the contract contradicts itself, no pin is violated either way; recommend fixing the spec table, not the code.
- No text clipping at 320px or at the long-text extremes (`motion.intensity`, `--kdfx-motion-intensity`, `<= 0.05 swing . 0.5 Hz` all wrap with `overflow-wrap:anywhere`).

### Pillar 5: Spacing (4/4)

- All new spacing is on the house 4px scale: 4px readout gaps, 8px row padding / item gaps, 16px specimen padding and grid gaps, 640px breakpoint. No arbitrary value.
- Responsive contract met: above 640px the box grid is `repeat(auto-fit, minmax(160px,1fr))` and strip rows keep `dt` left / `dd` right; at <=640px boxes fall to one column and rows stack with full-width `dd` (`@media (max-width:640px)` block, `theme-preview.mjs:344-348`).
- Measured with effects active at 320x700: `document.documentElement.scrollWidth` = 305 <= `window.innerWidth` = 320; zero effect-surface elements cross the viewport edge. `min-width:0` is on every flex/grid child (`.kit-effect dt/dd`, `.kit-fx-readout-item`, `.kit-fx-box`; specimens inherit `.kit-demo > *`).
- The 4px scanline period, 1px lines and fixed overlays introduce no scroll (verified).

### Pillar 6: Experience Design (4/4)

- One router, one updater: `effectValues = document.querySelectorAll("[data-effect-value]")` is collected once (`theme-preview.mjs:774`); `updateEffects(next)` is called once from `apply()` (`:1018`), writes `textContent` from the baked `KD_EFFECTS` map with a per-path default-theme fallback, and contains no `innerHTML`, no dispatch, no focus, no history. `popstate` is still registered once; there is no `hashchange` and no new history call site.
- Live verification: selecting `gundam_ui` sets `data-theme`, pushes `#theme/gundam_ui`, rewrites all 18 readouts (section + strip share the hook), and `history.back()` returns to `imperial_ui` with the hash cleared. No console errors from the page (only a favicon 404 from the ad-hoc test server).
- No new control, listener or focusable element; the editor's 10-row / 8-contrast preconditions still match (`initEditor`, `theme-preview.mjs:981-1012`). Editor boundary is as documented: live token edits do not re-derive `--kdfx-*`.
- State coverage matches the UI Considerations table: nothing to load, nothing to retry; a row or section can never blank (fallback readout), and a partial set is impossible because both surfaces derive from `EFFECT_PATHS` (verified: 4 sections, 9 `data-effect` rows in engine order, 10 `data-token` rows, 8 contrast rows).
- No-JS: all four sections, the strip and the overlays are server-rendered for the default theme; the select stays hidden and the noscript note explains switching needs JS (verified in the artifact).
- Motion: exactly one animated overlay (`body::before`), 3 shared opacity-only keyframes, no `prefers-reduced-motion` anywhere (verified 0 occurrences in the artifact and both constants). Emulated `prefers-reduced-motion: reduce` leaves the animation running - the milestone-recorded, accepted deviation, mitigated by the <=.05 swing / <=.5 Hz caps and Phase 35's control. `data-reduce-effects="true"` was verified live to compute `animation-name:none`; the hook is inert (no control sets it) as specced.
- Print and forced-colors guards verified live: both media emulations compute `display:none` on `html::before`, `body::before`, `body::after`.

---

## Advisory Notes (accepted deviations and nits - no action required in Phase 32)

- **Accepted deviation:** motion is not guarded by `prefers-reduced-motion`; caps + Phase 35 pause control are the recorded mitigation.
- **Accepted design:** atmosphere overlays paint above in-flow content (D-03); specimen isolation protects the demos, and the composited-contrast proof is Phase 35's.
- **Nit:** `OVERLAY_DECLARATIONS` adds `user-select: none` beyond the spec's shared set (`themes.mjs:693-700`); it is inert on `pointer-events:none` pseudo-elements and violates no pin.
- **Nit:** inside `.kit-effects-wrap` the note's 16px bottom margin plus the 8px grid gap yields a 24px rhythm before the strip `dl` - within the 4px scale, reads as intentional grouping.

## Automated Backstops Run

| Check | Result |
|-------|--------|
| `node scripts/catalog.mjs generate --check` | 26/26 artifacts up to date (committed `theme-preview.html` matches source) |
| `node --test scripts/lib/theme-preview.test.mjs scripts/lib/themes.test.mjs` | 113 pass, 0 fail |
| Independent purity scan of both constants | 0 `[data-theme` selectors, 0 `prefers-reduced-motion`, 0 filter/transform/will-change/backdrop-filter, 0 blend modes, 0 `url()`; `EFFECTS_CSS` 0 `--kd-` refs, 3 keyframes, 2 media guards; `EFFECT_DEMO_CSS` 0 keyframes, 1 media query |
| 320px overflow backstop | `scrollWidth` 305 <= 320, 0 offending elements across all effect surfaces |
| Guard emulation | print/forced-colors hide overlays; pause hook stops animation; reduced-motion still animates (accepted) |

---

## Files Audited

- `scripts/lib/theme-preview.mjs` (sections, strip, `EFFECT_DEMO_CSS`, readouts, `KD_EFFECTS`, `updateEffects`, router)
- `scripts/lib/themes.mjs` (`EFFECTS_CSS`, `renderEffectDeclarations`, overlays, keyframes, leaf treatments, guards, pause hook)
- `scripts/lib/theme-preview.test.mjs` and `scripts/lib/themes.test.mjs` (the executable UI pins; run green)
- `theme-preview.html` (the committed artifact - structure, copy, counts, guards)
- Baseline contract: `32-UI-SPEC.md`; context: `32-CONTEXT.md`, `32-01-SUMMARY.md`, `32-02-SUMMARY.md`, `32-REVIEW.md`, `32-VERIFICATION.md`

---

_Reviewed: 2026-12-09_
_Reviewer: SubQ Savant (gsd-ui-auditor equivalent, inline - no nested Agent tool in this runtime)_
