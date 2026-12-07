# Phase 11 — UI Review

**Audited:** 2026-12-07
**Baseline:** 11-UI-SPEC.md (approved 2026-12-07)
**Screenshots:** captured in Chromium over `http://127.0.0.1:8617` (throwaway stock-Node server) — desktop 1440×900 (initial, filtered, empty-search, empty-status, sticky-scrolled), 640px toolbar + long-text backstop, 375px toolbar; local only under `.planning/ui-reviews/11-20261207/` (gitignored)
**Interaction captures:** off (`workflow.ui_interaction_capture` not enabled) — interactive states were still verified live: typing, facets, Clear, Esc, `/`, focus rescue, sticky scroll, and responsive resize

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Every contracted string is implemented verbatim; all counts derive from the index; the zero-count status path and both echo formats render exactly as specified |
| 2. Visuals | 4/4 | Sticky opaque toolbar, native controls, count placement and empty region match the contract; hidden guards remove rows/sections/bar/empty region from layout |
| 3. Color | 4/4 | No new colours; toolbar surface `--bg`, controls `--panel`, borders `--line`, labels/count `--dim`, focus `--accent-2` only |
| 4. Typography | 4/4 | Only 14px/400 added (toolbar, controls, count); empty heading/echo reuse the existing h2/`.empty-theme` roles |
| 5. Spacing | 4/4 | Every emitted gap/padding/margin is on the 4-multiple scale; measured wrap at 640/375 with zero horizontal overflow |
| 6. Experience Design | 4/4 | Full state coverage: token-AND folding, facet composition, count/announcement split, section auto-hide/restore, empty state, focus discipline, hidden tab order, sticky/wrap, no-JS completeness |

**Overall: 24/24**

**Verdict:** No blocking findings. The implemented filter conforms to the 11-UI-SPEC design contract on every dimension verified.

---

## Top 3 Advisory Observations (no blocking fixes)

1. **Desktop toolbar wraps to two rows** — at 1440×900 the bar measures 102px tall because the native theme `<select>` is 443px wide (longest theme title), so the count lands on its own right-aligned line. This is spec-conformant (native auto width, `margin-left:auto`); an optional cap such as `max-width: 320px` on the theme select would tighten the sticky bar without changing behaviour.
2. **Visible count and live region carry the same settled string** — after ~500ms a screen-reader user can encounter the count twice (the plain `#filter-count` span, then the `role="status"` announcement). The two-node split is mandated by the spec and correct; `aria-hidden="true"` on the visible count is the only optional refinement if duplicate reading is ever observed.
3. **No-JS visual capture was not re-taken in this audit** (tooling limitation of this session), not an implementation gap: the served markup keeps both regions `hidden` (`components.html:77,94`) and the script is fail-closed, and UAT S1 already recorded the JS-off browser state (203 rows, 22 sections, no toolbar, no console errors).

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

Contract checks that pass (all observed live, not only read from source):

- Search label is the full visually-hidden form `Search components by name, key, raw id, theme or status (press / to jump to search, Esc clears)`; placeholder `Search name, key, theme or status…` and `title="Press / to focus search · Esc clears the search text"` are exact (`components.html:79-80`).
- Theme select: `All themes (18)` + 18 options `{title} ({count})` in manifest order (`Cyberpunk HUD Inventory Interface (11)`, `First Order UI Component Kit (9)`, `HOME-SPEC // Personal Household Inventory UI System (7)`, …); `data-title` carries the bare title.
- Status select: `All statuses (203)`, `Matched (11)`, `README-only (182)`, `HTML-only (10)`, `Ambiguous (0)` with literal option values in totals-line order (`components.html:88-90`).
- Count: `203 of 203 components shown` server-rendered (`components.html:91`); after typing `gundam` it reads `7 of 203 components shown`; singular rule is generated from the index, never a literal (`entryLabel`, `components.mjs:659-661`).
- Zero-hit echo: `0 of 203 components shown. Active filters: search "backdrop".` (description-only word, D-01 fixture); zero-count status echo: `… Active filters: status "Ambiguous".`; fragments appear only when active, in the locked order, built with `textContent`.
- Header totals line `203 components indexed · 11 matched · 182 README-only · 10 HTML-only · 0 ambiguous` is byte-identical before/after filtering.

### Pillar 2: Visuals (4/4)

- Toolbar is a direct child of `.page` after `</header>` (`components.html:77`), `position: sticky; top: 0; z-index: 10` (measured `barTop 0` at `scrollY 2500`; `elementFromPoint` at the bar returns the bar's own select, so rows pass underneath).
- Sticky surface is opaque `--bg` with a 1px `--line` border and `--radius` corners, no shadow or blur (measured `rgb(14,16,19)`, border `rgb(38,45,52) 1px`, padding 16px, gap 8px, margin-bottom 32px).
- Controls are native elements on `--panel` with `--line` borders and 8px/16px padding; no `appearance:none`, no hover restyling. Count sits at the inline-end (`margin-left: 907.7px` at 1440) and wraps to the inline-start on its own line at ≤640 (`margin-left: 0`, `flex-basis: 100%`).
- Empty region is a plain text block after the toolbar (`components.html:94-97`), heading 16px/600, echo `--dim`, Clear button with 8px top margin.
- Hidden guards win over author display: measured `display:none` on hidden `.row` and `.theme`; `.filter-bar[hidden]` / `.filter-empty[hidden]` are present, and both regions ship `hidden` in the served HTML.

### Pillar 3: Color (4/4)

- No new colours: the toolbar CSS contains no `var(--accent)`; `--accent-2` appears only in the `:focus-visible` rule (`components.mjs:513`). Focus measured as `2px solid rgb(103,208,255)` with `outline-offset: 4px`.
- Measured roles: toolbar/page `#0e1013` (`--bg`), controls `#15191d` (`--panel`), borders `#262d34` (`--line`), count/labels `#8d99a6` (`--dim`), typed text `#e8ecf0` (`--text`).
- Approximate contrast: `--dim` on `--bg` ≈ 6.6:1 (AA normal text), `--accent-2` focus ring on `--bg` ≈ 11:1, `--text` on `--panel` ≈ 14.9:1.

### Pillar 4: Typography (4/4)

- Only 14px/400 is added (`.filter-bar`, its controls, the count); labels inherit it, and the count measured `14px/400`. Empty heading reuses the existing `h2` (16px/600), echo reuses `.empty-theme` (16px/400). No new family, size or weight; the mono stack is untouched on this surface.

### Pillar 5: Spacing (4/4)

- All emitted values are 4-multiples: toolbar padding 16, gap 8, margin-bottom 32; control padding 8×16; empty-region margin 32; echo-to-button 8; count wrap at the existing 640 breakpoint only.
- Measured at 640×900: search on its own line, theme/status stacked, count full-width at inline-start, bar 593px inside a 640 viewport, `overflow 0`. At 375×812: same stack, bar 328px, `overflow 0`. No clipping or horizontal scrolling.

### Pillar 6: Experience Design (4/4)

State coverage (UI-SPEC UI Considerations rows re-checked):

- **Empty:** zero-hit query and zero-count status both show the empty region with the exact echo; Clear restores 203 rows and 0 hidden sections and refocuses search.
- **Loading:** none exists — the list is server-rendered and filtering is synchronous.
- **Error:** no in-page surface; the toolbar ships hidden and the script returns before unveiling if any element/attribute is missing (fail-closed guard at `components.mjs:540-544`), leaving the full list.
- **Populated / partial:** facets compose independently; `gundam` narrowed 203 → 7 rows and 22 → 1 visible section; hidden sections restore to 22 on clear.
- **Overflow / long-text:** 130-char query + `Ambiguous` at 640px: echo wraps to 72px height, `scrollWidth === clientWidth`, page overflow 0.
- **Zero-one-many:** zero covered above; totals/coverage counts stay immutable; single-row sections remain visible alone.

Interaction checks:

- Token-AND folding verified (`gundam`, and the UAT-covered `readme only` = `readme-only` = `readme_only`); description-only words miss.
- Visible count updates synchronously; `#filter-live` stays empty at load and only settles after the 500ms timer (observed `7 of 203 components shown` after 700ms; dedupe prevents repeats). The totals line never changes.
- Keyboard: Tab order from search is theme → status → Clear → first link, none inside `[hidden]`; `/` from the body focuses search; Esc clears search while the theme facet stays selected; the focused-row rescue lands in search, never body.
- Sticky and wrap behaviour measured at 1440/640/375; hidden rows/sections are `display:none` (removed from tab order and the accessibility tree).

---

## Verification Evidence

| Check | Result |
|-------|--------|
| `node scripts/catalog.mjs generate --check` | ✓ all 25 artifacts up to date |
| `node scripts/catalog.mjs validate --strict` | ✓ 22 entries, 25 pages, 22 folders, 0 errors, 0 warnings |
| `node --test "scripts/lib/*.test.mjs"` | ✓ 155 tests, 154 pass, 1 skipped, 0 fail |
| Browser session | ✓ Chromium against `http://127.0.0.1:8617` (throwaway server, never committed) |
| Console | only the throwaway server's `favicon.ico` 404; no page script errors |
| Captures | 8 screenshots under `.planning/ui-reviews/11-20261207/` (gitignored) |
| Artifact scope | `components.html` is the only regenerated artifact (byte-gate recorded in 11-01-SUMMARY.md) |

---

## Files Audited

- `components.html` (generated page: toolbar/empty region 77-97, filter script 1671+)
- `scripts/lib/components.mjs` (`COMPONENTS_CSS` 466-523, `COMPONENTS_FILTER_JS` 525-642, `renderRow` 663-697, `renderComponentsHtml` 700-814)
- `scripts/lib/components.test.mjs` (successor invariants)
- `.planning/phases/11-components-filter-live-search-on-components-html/11-UI-SPEC.md`
- `.planning/phases/11-components-filter-live-search-on-components-html/11-CONTEXT.md`
- `.planning/phases/11-components-filter-live-search-on-components-html/11-01-PLAN.md`
- `.planning/phases/11-components-filter-live-search-on-components-html/11-01-SUMMARY.md`
- `.planning/phases/11-components-filter-live-search-on-components-html/11-02-PLAN.md`
- `.planning/phases/11-components-filter-live-search-on-components-html/11-02-SUMMARY.md`
