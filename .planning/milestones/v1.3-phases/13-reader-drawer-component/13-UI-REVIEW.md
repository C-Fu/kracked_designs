# Phase 13 — UI Review

**Audited:** 2026-12-07
**Baseline:** 13-UI-SPEC.md (approved 2026-12-07)
**Subject:** the reader drawer produced by `scripts/lib/reader.mjs` (`READER_CSS`, `renderReaderShell()`, `renderTemplateStore()`, `READER_CORE_JS`, `README_ROUTE_JS`)
**Screenshots:** captured in Chromium via Playwright MCP against a throwaway harness served on `http://127.0.0.1:8731` (the harness lives only in the OS temp dir and was never added to the repo) — desktop 1280×900 (content, link focus, long-text, missing state, empty state), mobile 375×720 long-text, 320×720 table and wide-table; local only under `.planning/ui-reviews/13-20261207/` (gitignored, 8 captures)
**Interaction captures:** off (`workflow.ui_interaction_capture` not enabled) — interactive states were still exercised live: open/close, Esc, focus return, Tab into the body, scroll lock, viewport resize, reduced-motion emulation
**Human checks:** the human visual / assistive-technology / 200% zoom backstops were reviewed and validated by the user as "all good" on 2026-12-07; this audit did not re-ask and treats them as passed, noting them where the string-level contract is all that can be re-proven here.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Every contracted string is verbatim; the empty state with no known raw path still says "Open the raw README…" while offering only a catalogue link |
| 2. Visuals | 3/4 | Geometry, header pinning, hierarchy and local overflow all match; the two links in the missing state render glued together ("Open raw README ↗Browse the catalogue") with no separator |
| 3. Color | 4/4 | No new colours and no `--accent` use; `--accent-2` only for links and the close-button focus ring; scrim `rgba(6,8,10,.66)` |
| 4. Typography | 3/4 | Exactly the 32/16/14/12 × 400/600 scale and distinct h1–h4, but the CMP pill (and chips generally) inherit their context size instead of the 12px caption role |
| 5. Spacing | 4/4 | Every emitted gap, padding and margin is a 4-multiple on the declared scale; 48×48 close target; 640px is the only breakpoint |
| 6. Experience Design | 3/4 | Native modal semantics, single-owner Esc, refcounted lock, selection-guarded backdrop and focus restore all work; body links keep the UA 1px near-black focus outline instead of the declared 2px `--accent-2` ring at 4px offset |

**Overall: 20/24**

**Verdict:** No blocking findings. The drawer satisfies its structural and behavioural contract against the UI-SPEC; the remaining items are advisory polish and two edge-case contracts to carry into Phase 14 integration.

---

## Top Advisory Observations (no blocking fixes)

1. **Body-link focus ring is the UA default.** Tabbing from the close button into the README focuses the first link with `outline: auto 1px rgb(16,16,16)` at 1px offset (measured), not the UI-SPEC's `2px solid var(--accent-2)` at `4px` offset. The underline on `:focus-visible` keeps focus perceptible, but a 1px near-black ring on `#15191d` is effectively invisible. `READER_CSS` styles only `.reader-close:focus-visible`.
2. **Missing-state links are visually merged.** With a resolvable raw path the body appends `Open raw README ↗` and `Browse the catalogue` as adjacent inline anchors with no whitespace or separator; the rendered line reads `Open raw README ↗Browse the catalogue` (captured). A space, a list, or a flex gap fixes it.
3. **Chips inherit their context size.** `MARKDOWN_CSS` is interpolated verbatim and carries no `font-size` for `.md-cmp` (also `.md-status`, `.md-page`), so a CMP pill is 16px in prose and 14px inside code, while the UI-SPEC's Caption role lists CMP pill text at 12px (and the Label role lists chips at 14px). A scoped `.reader-body .md-cmp{font-size:12px}` in Phase 14 would close it.
4. **Empty-state copy/action mismatch when no raw path is known.** `renderEmpty()` keeps the sentence "Open the raw README to check the source file" but falls back to a `Browse the catalogue` link when the raw href is empty; the promised action is not offered.
5. **A bare fragment counts as a known raw path.** `safeHref("#")` returns `#`, so the missing state renders an `Open raw README ↗` link that points at the current page. In the real catalogue every trigger has a real raw href, so this is an edge case (also recorded as IN-01 in 13-REVIEW.md).

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Contract checks that pass (observed live in the harness):

- Header accessible name `Close README`, `title="Close README (Esc)"`, decorative `✕` with `aria-hidden="true"`.
- Header title fallback chain observed: first `h1` (`HOME-SPEC`, `LONG-THEME-…`) → template `data-readme-title` (`EMPTY-THEME`) → key (`missing_no_raw`). Badge is always the key with `title` repeating it.
- Missing state: heading `README not found`; body switches between `…Open the raw README or browse the catalogue.` (raw known) and `…Browse the catalogue to find it.` (raw unknown); links `Open raw README ↗` / `Browse the catalogue`.
- Empty state: heading `Nothing documented yet`, body `This README exists but has no content yet. Open the raw README to check the source file.` + `Open raw README ↗`.
- Content state: no placeholder or lorem copy; README prose is the only text.

Advisory:

- **W-04 (warning):** the no-raw empty state pairs the raw-oriented sentence with a catalogue link (see observation 4).
- **W-05 (minor):** `Open raw README ↗` can point at `#` when the trigger href is a bare fragment (observation 5).
- **I-01 (info):** the shell initialises the header title to the literal `README` rather than the spec specimen `README title`; it is replaced before the dialog is ever shown, so it is never visible.

### Pillar 2: Visuals (3/4)

Measured in Chromium at 1280×900 with the drawer open:

- Dialog rect `x 560, y 0, 720×900` in a 1280×900 viewport: flush right edge, full height, no rounding, no shadow, 1px `--line` left border; backdrop scrim `rgba(6,8,10,.66)`.
- Header pinned: `.reader-bar` is `flex:none` above `.reader-body` (`flex:1; min-height:0; overflow-y:auto`); body scrolls (scrollHeight 980 vs clientHeight 835) with the header fixed.
- Title single-line ellipsis (scrollWidth 623 > clientWidth 540 at the long title), badge ellipsizes at 40% (82 > 73).
- Hierarchy is visually distinct: h1 32/600, h2 16/600 with a `--line` rule, h3 16/600, h4 14/600 `--dim`, prose 16/400, `th` 16/600, `td` 14/400, `pre`/inline code 14 mono on the `--bg` surface; blockquote has a 3px left border and dim text; `hr` is a 1px rule.
- Mobile at 375×720: rect `0,0,375,720` (full-screen, left border removed). At 320px the page stays 320 wide while a 870px table scrolls in a 273px box and a 1279px code line scrolls in 271px.

Advisory:

- **W-02 (warning):** missing-state link pair renders with no separation (observation 2). This is the only visual defect found; the rest of the surface reads cleanly at desktop, 375 and 320.

### Pillar 3: Color (4/4)

- `READER_CSS` contains no `var(--accent)`; `--accent-2` appears only on `.reader-body a` and `.reader-close:focus-visible`.
- Token roles measured/read: panel `#15191d` (`--panel`), text `#e8ecf0`, dim `#8d99a6` for badge/h4/blockquote, line `#262d34` for borders and the h2 rule, page field `#0e1013` behind the scrim; backdrop `rgba(6,8,10,.66)` is the only non-token paint, exactly as specified.
- Hex chips remain content-derived (`--c` from the README's own `#RRGGBB`), which the spec explicitly allows; no third accent exists.
- **Cross-reference:** the omitted link focus colour is counted under Experience Design (W-01), not repeated here.

### Pillar 4: Typography (3/4)

- The test-enforced invariant holds: every `font-size` in `READER_CSS` is one of 32/16/14/12px and every `font-weight` is 400 or 600; no `em`/`rem`/`clamp`; heading hierarchy h1 32/1.2, h2 16/1.3, h3 16/1.3, h4 14/1.3; header title 16/600/1.3 (measured `20.8px` line-height); badge 12 mono; code absolute 14px so nesting cannot compound.
- Advisory **W-03 (warning):** `.md-cmp` (and the other rule-map chips) inherit their parent size because `MARKDOWN_CSS` declares no size for them; the UI-SPEC assigns CMP pill text the 12px caption role. This originates in the Phase 12 rule map that Phase 13 is contractually required to interpolate verbatim, so it is a follow-up, not a reader defect.

### Pillar 5: Spacing (4/4)

- All emitted values are 4-multiples from the declared scale: header `8/16/24`, cluster gap `8`, body `24 24 48` desktop and `16 16 48` mobile, table cells `8×16`, list indent `24`, h2 `32/16`, h3 `24/8`, h4 `16/8`, hr `32`, close target `48×48`, focus offset `4`.
- Non-scale values are the documented exceptions: 1px borders, the 2px focus width, `--radius` 10px and the 4px badge radius, percentages, viewport units and the 200ms duration.
- 640px is the only breakpoint; measured full-screen below it and a 720px drawer above it. No clipping or horizontal page scroll at 320px.

### Pillar 6: Experience Design (3/4)

Live interaction checks:

- Open from a plain left click → `dialog.open === true`, `showModal()` path, focus on `#reader-close` (`autofocus` plus explicit `focus({preventScroll:true})`), scroll locked (`body.style.overflow === "hidden"`), page width unchanged (no scrollbar-gap shift).
- Esc → drawer closes and focus returns to the exact trigger; `body.style.overflow` restored to its prior value. The native `cancel` is `preventDefault()`ed and routed through `topSurface()`; the document keydown guard uses `stopImmediatePropagation` without preventing the native cancel, so one Esc closes one surface.
- Scroll lock is refcounted with save/restore of the exact prior inline `overflow`/`padding-right`, which is what makes it correct under the viewer's own lock.
- Backdrop dismissal requires pointerdown *and* click on the dialog plus an empty selection.
- Tab from the close button moves into the body (focus stays contained by the platform); the body is the only vertical scroll container with `overscroll-behavior:contain`.
- Reduced motion: with `prefers-reduced-motion: reduce` the computed transition is `all 0s`; with `no-preference` it is `transform 0.2s` with `@starting-style` entry only (no exit animation).
- No history writes in either script; the route IIFE parses `#readme/<key>[/<section>]` with guarded decoding and listens to `popstate` only.

Advisory:

- **W-01 (warning):** link focus indicators in the body are the UA default (`outline: auto 1px rgb(16,16,16)`, offset 1px, measured on a focused `:focus-visible` anchor) rather than the UI-SPEC's `2px solid var(--accent-2)` at `4px` offset. Only `.reader-close:focus-visible` carries the declared ring. Underline-on-focus keeps it perceptible, but the contract says *all* drawer focus indicators.

---

## Findings Summary

| ID | Severity | Pillar | Finding |
|----|----------|--------|---------|
| W-01 | warning | Experience Design | Body-link `:focus-visible` uses the UA 1px near-black outline, not 2px `--accent-2` at 4px offset |
| W-02 | warning | Visuals | Missing-state links render adjacent with no separator |
| W-03 | warning | Typography | CMP pill / chips inherit context font size instead of the 12px caption role |
| W-04 | warning | Copywriting | Empty state without a raw path promises "Open the raw README" but links the catalogue |
| W-05 | minor | Copywriting | Bare fragment `#` is treated as a known raw path |
| I-01 | info | Copywriting | Shell title placeholder is `README` rather than the spec's specimen text |

No critical or blocking findings.

---

## Verification Evidence

| Check | Result |
|-------|--------|
| `node --test scripts/lib/` | ✓ 262 tests, 261 pass, 1 host skip, 0 fail |
| `node scripts/catalog.mjs generate --check` | ✓ all 25 artifacts up to date |
| Browser session | ✓ Chromium via Playwright MCP against a throwaway temp-dir harness on `127.0.0.1:8731` |
| Console | only the throwaway server's `favicon.ico` 404; no page script errors |
| Captures | 8 screenshots under `.planning/ui-reviews/13-20261207/` (gitignored) |
| Artifact scope | No generated artifact changed; `reader.mjs` is a library and no page imports it this phase |
| Human backstops | User-validated "all good" (visual readability, AT pass, 200% zoom, long-text) — recorded, not re-asked |

---

## Files Audited

- `scripts/lib/reader.mjs` (all six exports)
- `scripts/lib/reader.test.mjs`
- `.planning/phases/13-reader-drawer-component/13-UI-SPEC.md`
- `.planning/phases/13-reader-drawer-component/13-CONTEXT.md`
- `.planning/phases/13-reader-drawer-component/13-01-PLAN.md`, `13-01-SUMMARY.md`
- `.planning/phases/13-reader-drawer-component/13-02-PLAN.md`, `13-02-SUMMARY.md`
- `.planning/phases/13-reader-drawer-component/13-RESEARCH.md`
- `.planning/phases/13-reader-drawer-component/13-REVIEW.md` (code review cross-reference)

---

## Captures (local, gitignored)

- `desktop-1280-content.png` — content state over a representative catalogue page
- `desktop-1280-link-focus.png` — link focused via Tab (W-01 evidence)
- `desktop-1280-longtext.png` — long title/badge, wide table, long code line
- `desktop-1280-missing-no-raw.png` — missing state with two links (W-02 evidence)
- `desktop-1280-empty.png` — empty state
- `mobile-375-longtext.png` — full-screen mobile
- `mobile-320-table.png` / `mobile-320-longtable.png` — 320px local table/pre overflow, no page horizontal scroll
