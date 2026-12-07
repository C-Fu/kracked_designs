# Phase 19 — UI Review

**Audited:** 2026-12-08
**Baseline:** `19-UI-SPEC.md` (approved 2026-12-07)
**Screenshots:** captured (5 states) with Playwright MCP against a local `node:http` server (`127.0.0.1:8123`), stored in `.planning/ui-reviews/19-20261208/` (gitignored)
**Interaction captures:** off (`workflow.ui_interaction_capture` not enabled); interaction states were instead driven live through Playwright MCP (theme switch, Back/Forward walk, keyboard focus, JS-off context, 320px viewport)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Exact `Theme` label and noscript copy; 21 unique manifest titles verbatim; no generic or placeholder strings. |
| 2. Visuals | 4/4 | Quiet one-rule sticky bar, the select is the clear focal point, opaque background, native chevron; no visual defect found in dark, light, focus, 320px or JS-off states. |
| 3. Color | 4/4 | Token-only paint (zero hex/rgb/hsl in switcher CSS); accent used exactly once, on the focus ring; light/dark `color-scheme` verified. |
| 4. Typography | 4/4 | Switcher uses only 12/600 and 14/400; the page is pinned to four sizes and two weights with token font stacks. |
| 5. Spacing | 3/4 | 4px scale and the locked geometry are exact, but `scroll-padding-top:64px` undershoots the 91px wrapped bar at ≤ ~500px, so anchored targets land under the sticky bar. |
| 6. Experience Design | 3/4 | Full state model verified live (cold valid/invalid, push, popstate, Back/Forward, JS-off, fail-closed wiring); keyboard arrow steps each push a history entry, so Back walks every intermediate theme. |

**Overall: 22/24**

---

## Top 3 Priority Fixes

1. **`scroll-padding-top` does not clear the wrapped bar** — at 320–480px the sticky bar is 91px tall (measured) while scroll padding is 64px, so `#section` jumps and the `#kit` skip target hide their first 27px under the bar (measured: `#buttons` heading top 63.77px vs bar bottom 91px). Fix: raise scroll padding for wrapped widths (e.g. `@media (max-width:520px){html{scroll-padding-top:104px}}`) or set it from the measured bar height at runtime; update the pin at `scripts/lib/theme-preview.test.mjs:459`.
2. **Each keyboard arrow step pushes a history entry** — one `ArrowDown` on the closed select moved `history.length` 38 → 39 and pushed `#theme/telemetry_rack_ui`. This follows D-05 literally ("push per committed switch"), but a keyboard user arrowing through several themes then has to press Back once per step. Fix (needs a D-05 decision): coalesce consecutive theme entries with `replaceState` while the previous entry was a theme push, or push on blur/commit rather than on every change.
3. **Add UAT rows for the two gaps above** — a 320px anchor-jump row (skip link and one section link) and a keyboard-only row (arrow through 3 options, then Back ×2, recording `history.length` and the theme at each step), so both behaviours are pinned rather than inferred.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

- Control label is exactly `Theme` (`theme-preview.html:486`), a real visible `<label for="theme-select">`; no placeholder option and no duplicated `aria-label`.
- No-JS note is exactly the contracted sentence: `Theme switching needs JavaScript. The default theme is shown.` (`theme-preview.html:512`).
- 21 options, 21 unique titles, manifest order, verbatim from `mockups.json` via `themeEntries()` (`theme-preview.html:488-508`; e.g. `HOME-SPEC // Personal Household Inventory UI System` matches `mockups.json:88`). Exactly one option is `selected` and it is `data-default` (`theme-preview.html:501`).
- Error/empty copy: none is rendered by design. An invalid cold key is silently canonicalised (D-05) and a wiring failure leaves the page readable in the default theme. This matches the Copywriting Contract; nothing to flag.

### Pillar 2: Visuals (4/4)

- Hierarchy matches the spec's declared focal points: the select is the only control, 48px tall, the only `--kd-surface` field and the largest interactive text (14px); the `Theme` label is 12px/600 uppercase muted; the bar is one border and never louder than the content. Confirmed in screenshots at 1440px (dark and light) and 320px.
- Bar is a direct body child between `</header>` and `<main>` (`theme-preview.html:482-516`) and sticky: measured `barTop = 0` at `scrollY = 600`, opaque `--kd-background`, `z-index:10`.
- Native select only: UA chevron, no `appearance:none`, no icon markup, no custom listbox.
- Focus ring is clearly visible in both a light theme (`rgb(163, 0, 64)` = `#a30040` accent) and a dark theme (UAT row 9: `rgb(255, 30, 56)`).
- 320px: bar wraps to 91px, select is 273px wide with right edge at 289px, `documentElement.scrollWidth` 305 ≤ 320 (no horizontal scroll). No clipping outside the control.

### Pillar 3: Color (4/4)

- Switcher CSS is token-pure: 0 hex literals, 0 `rgb()`/`hsl()` functions; every colour resolves from `--kd-*`. The `KIT_CSS is token-pure` test enforces this for the whole stylesheet.
- Accent appears exactly once in the switcher, on `#theme-select:focus-visible` (`scripts/lib/theme-preview.mjs:223`); it is not used on the label, border, value text, bar background or noscript note. The kit's general `select:focus-visible` rule (`--kd-accent-alt`, 4px offset) is overridden for this select by ID specificity (measured: accent colour, 2px offset).
- 60/30/10 split holds: background dominates the page and the bar; surface is only the select field; accent is only the ring.
- Contrast is gated in the engine's matrix (`scripts/lib/themes.mjs:235-244`): text/muted on background and surface, border on background (≥3:1) and focus indicator. Muted label and noscript copy therefore meet AA body text in every shipped theme.
- `color-scheme` follows the active theme block (measured `dark` on `imperial_ui`, `light` on `cyberpunk_light_ui`); the switcher never writes it, as specified.

### Pillar 4: Typography (4/4)

- Measured in the switcher: label 12px/600 uppercase with `letter-spacing: 0.96px` (= `.08em`), select 14px/400, noscript 14px/400. Nothing else appears.
- Page-wide the suite pins exactly four sizes (32/16/14/12) and two weights (400/600); font families are only `var(--kd-font-sans)` / `var(--kd-font-mono)`. `--kd-font-mono` is unused by the switcher, as declared.
- Font stacks come from the active theme; no webfont is loaded by the switcher.

### Pillar 5: Spacing (3/4)

- The UI-SPEC geometry block is reproduced exactly in `KIT_CSS` (`scripts/lib/theme-preview.mjs:209-225`): 8px/16px bar padding and gaps, 48px select height, 16px inline padding, `--kd-radius`, `scroll-padding-top:64px`.
- The 4px house scale is enforced by test across every margin/padding/gap; the only non-scale values are the declared exceptions (1px borders, 2px focus outline and offset).
- **WARNING (contract-level gap):** the 64px scroll padding only clears the bar while it is a single row (65px at ≥ ~640px, where the spec says the section margin absorbs the 1px difference). Below ~500px the bar wraps to 91px (measured at 320, 360, 375, 414 and 480px), so anchor jumps place the target at 63.77px from the viewport top while the bar occupies the first 91px: the heading is fully hidden. This affects `#kit` (skip link) and every `#section` link. The implementation matches the locked spec; the spec's clearance claim is what fails at narrow widths.

### Pillar 6: Experience Design (3/4)

- Every row of the state model was either exercised live or re-derived from the emitted script:
  - Cold valid key: pre-paint head script applies before the stylesheet; body mirrors the select; no history write.
  - Cold invalid explicit hash (`#theme/NOPE`): measured theme and select fall back to `imperial_ui` and the address bar is canonicalised to the clean URL by one guarded `replaceState`.
  - Cold no-hash / foreign hash: no write, select and theme agree (D-05).
  - Back/Forward: measured walk `metro_ui → gundam_ui → imperial_ui (empty hash) → gundam_ui`, select following each step, no writes during traversal.
  - JS off (real JS-disabled context): default theme painted, select and label not visible, `.theme-control` still `hidden`, noscript note visible with the exact copy, bar 38px.
  - Wiring failure: fail-closed (`if (!wired) return;` before the single `control.hidden = false`).
  - `file://`: recorded in UAT row 6 (push succeeded in Chromium 158; the guard remains for throwing origins and is unit-pinned).
- Only two listeners exist on the page (`change`, `popstate`); zero `hashchange`, zero storage, zero `innerHTML`, zero `dispatchEvent`, zero `focus()`/`scrollTo`. The hash is only ever a property lookup; no selector is built from it.
- No loading state is needed (baked options, synchronous reveal) and no empty state can ship (options are pinned to `themeEntries`). Focus is retained across a change (UAT row 3; keyboard Tab reaches the select and shows `:focus-visible`).
- **WARNING (spec-level trade-off):** arrow-key stepping on the closed native select fires `change` per step, so each step pushes one history entry (measured 38 → 39 on one `ArrowDown`). Back then walks each intermediate theme. It is exactly the contracted "push per committed switch", but a keyboard user experiences history fan-out. A coalescing rule would need to be decided in the spec first.
- Accepted-by-contract notes (not scored down): `popstate` mirrors `select.value` without dispatching an event, so assistive tech may not announce theme changes made via Back/Forward (documented in the UI-SPEC); a wiring failure with JS on leaves an empty bar with no error UI (also per contract).

---

## Files Audited

- `scripts/lib/theme-preview.mjs` (bar markup, bar CSS, head script, `THEME_ROUTE_JS`)
- `scripts/lib/theme-preview.test.mjs` (21-test invariant suite)
- `theme-preview.html` (generated artifact: bar at 483-515, route script at 797-884)
- `.planning/phases/19-theme-switcher-route-history/19-UI-SPEC.md` (audit baseline)
- `.planning/phases/19-theme-switcher-route-history/19-01-SUMMARY.md`, `19-02-SUMMARY.md` (execution evidence)
- `.planning/phases/19-theme-switcher-route-history/19-CONTEXT.md` (locked decisions D-01–D-09)
- `.planning/phases/19-theme-switcher-route-history/19-VERIFICATION.md` (prior verification report, read for context)
