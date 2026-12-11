# Phase 40 — UI Review

**Audited:** 2026-12-10
**Baseline:** `40-UI-SPEC.md` (approved design contract, status: draft)
**Screenshots:** Captured (local static server + Playwright, 1440×900 and 320/375px viewports). Stored git-ignored under `.planning/ui-reviews/40-20261210/`:
`upcoming-desktop.png`, `upcoming-mobile.png`, `upcoming-shelf-mobile.png`, `root-shelf-desktop.png`.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Copy is exact almost everywhere; root empty-state heading drops the contract's terminal period and the footer says "Back to catalogue" instead of "Back to the catalogue". |
| 2. Visuals | 3/4 | Hierarchy and card anatomy match; the detailed shelf head renders as an empty bordered rule in the empty state. |
| 3. Color | 4/4 | Ten-token vocabulary only, accent reserved-list respected, zero hard-coded hex outside the `--c` data carrier; all text pairs pass 4.5:1 under the current default theme. |
| 4. Typography | 4/4 | Measured on the live page: exactly four sizes (12/14/16/32) and two weights (400/600), mono only on machine strings. |
| 5. Spacing | 4/4 | Declared 4-multiple scale only; all responsive hard rules verified at 320px; all SPEC-declared exceptions (44px back, 24px inline links) met. |
| 6. Registry Safety | 4/4 | Not applicable: no shadcn, no third-party registries, nothing installed this phase. |

**Overall: 22/24**

---

## Top 3 Priority Fixes

1. **Footer copy deviates from the contract** — `scripts/lib/upcoming.mjs:294` renders `← Back to catalogue`; the Copywriting Contract declares `← Back to the catalogue` for the upcoming footer (the top back link correctly uses "Back to catalogue"). Impact: inconsistent navigation labels on one page. Fix: use the declared string in the footer.
2. **Root empty-state heading is missing its terminal period** — `scripts/lib/upcoming.mjs:221` renders `Every planned theme is live`; the contract says `Every planned theme is live.` (`35-CONTEXT`/UI-SPEC Empty State). Impact: the permanent empty state diverges from the approved copy. Fix: add the period.
3. **Empty detailed shelf leaves a stray bordered rule** — `scripts/lib/upcoming.mjs:191-193`: when `countSummary` is empty (all buckets zero) the detailed head is `<div class="shelf-head"></div>`, which still paints `padding-bottom:8px; border-bottom:1px solid`. Impact: a bare 9px rule floats above the empty state. Fix: omit the head block on the detailed tier when the count is empty.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Verified against the Copywriting Contract, string by string:

- **Matches:** page title and meta description; page subtitle; `Upcoming themes`; `Open the Upcoming page →`; `Themes live` / `21 / 38`; `21 of 38 themes live`; `Latest in the catalogue:`; legend meanings; `Reference index ↗`; `Planned`/`Seeded`/`Building`; `16 planned · 1 seeded`; upcoming empty heading and body (`upcoming.html:312, 316, 322`, `upcoming.mjs:198-221`).
- **Deviation:** root empty heading missing the period (`upcoming.mjs:221` vs UI-SPEC "Every planned theme is live.").
- **Deviation:** footer link text (`upcoming.mjs:294` vs contract `← Back to the catalogue`).
- **No dead affordances:** no `Open ↗`/`README`/`Variants`/copy button on any shelf card; planned cards expose no viewer links (`index.html:816`, `upcoming.html:320`).
- House rules hold: no exclamation marks, dates, ETAs, "coming soon", emoji or unbacked promises in any shelf string.

### Pillar 2: Visuals (3/4)

- Hierarchy is exactly the contract's order: palette strip first (24px compact / 32px detailed), title, slug, subtitle, meta, chips (`upcoming.mjs:169-176`).
- One focal point per surface: the h1 plus the shelf heading; status badge is the only coloured chip, tags/chips are neutral outlines.
- Icon glyphs (`→ ← ↗ · ✕`) are always `aria-hidden` beside a word.
- `#submarine_sonar_ui` and siblings are real anchor targets; `:target` takes the accent border (`.shelf-card:target`).
- **Finding:** detailed empty state emits an empty `.shelf-head` (a lone rule) because the head is rendered unconditionally with an empty count (`upcoming.mjs:191-193`).
- Advisory (SPEC-side, not implementation): the UI-SPEC prose says the strip swatch block is 12×10px, but its normative reference stylesheet says three 6×10px spans; the implementation follows the stylesheet (18×10 + 1px border). Reconcile the SPEC prose.

### Pillar 3: Color (4/4)

- Scanning every shelf string in `SHELF_CSS` and the page shell: no hex, `rgb()` or named colour outside `--kd-*`; the only non-token colours are `--c` carriers on `.shelf-sw` and `.shelf-strip-swatch span` (data, as allowed), each paired with a `title` attribute (71/71 swatches).
- Accent is used only for the reserved list: shelf links, `Seeded` badge, meter fill, `:target` border. Accent-alt is never text: it is the focus ring, hover border and `Building` dot.
- Recomputed the contrast matrix against the **current** `themes.json` `imperial_ui` tokens (the SPEC's "default value" evidence column is stale): text/surface 15.35:1, muted/surface 5.99:1, accent/surface 4.82:1, accent-alt/surface 11.21:1, border/surface 3.02:1 — all PASS for their respective text/non-text thresholds.
- Advisory: `border` on `surface` sits at 3.02:1, 0.02 above the non-text floor; a future `defaultTheme` change must re-run the matrix before shipping (as the SPEC itself requires).

### Pillar 4: Typography (4/4)

- Live computed-style sweep of the page: font sizes `{12, 14, 16, 32}px`, weights `{400, 600}` only — exactly the four-size/two-weight contract.
- Mono is reserved for machine strings: slug, count, meter numerator, component chips (`upcoming.mjs:35-36, 72, 84, 198`).
- `overflow-wrap` present on title (`break-word`), slug and chips (`anywhere`); no ellipsis on the slug.
- Status words are title-case; no uppercase transform anywhere in the shelf.

### Pillar 5: Spacing (4/4)

- `SHELF_CSS` is a value-for-value copy of the contract's reference stylesheet; no arbitrary spacing values, only declared 4-multiples plus 1px borders and the SPEC's own `border-radius:2px` on the strip swatch.
- Measured in-browser:
  - Root at 1440: section 1180px, padding `0 20px`, margins `32px … 64px`, meter max-width 480px, page link right-aligned.
  - Root at 320: no horizontal overflow (`scrollWidth ≤ innerWidth`), one 265px column, page link `margin-inline-start:0` on its own line, meter full width, six-swatch strip exactly 38px per swatch.
  - Upcoming at 320: no horizontal overflow, one column, `.page` padding 16px, all seven links ≥ 24px tall, back link exactly 44px (`SHARED_LINK_CSS` from `reader.mjs`).
- Advisory: the two footer links measure 21px tall on mobile; the SPEC's 24px rule names strip items, page link and reference link only, but WCAG 2.5.8 AA target size would prefer 24px (or verified spacing) for them too.

### Pillar 6: Registry Safety (4/4)

- `shadcn_initialized: false`; no Tailwind/PostCSS/package.json stack. `components.json` at the repo root is the generated component index, not a shadcn config (as the UI-SPEC records).
- No third-party registry blocks were used, so there is no block source to inspect. **Registry audit: 0 third-party blocks checked, no flags.**

---

## Experience & Accessibility Advisories (non-scored)

- No-JS: both surfaces are fully server-rendered; the shelf markup contains zero `<script>`, zero `data-folder`/`data-density`/`article.card`, so the viewer/filter scripts cannot pick it up (verified in `index.html:811-817`).
- No history writes in shelf code; root card links are plain `upcoming.html#<id>` anchors; ids contain no `/`.
- Semantics present: `section[aria-labelledby]`, `ul/li` card list, h2 card titles on the detailed page, real `role="progressbar"` with min/max/now/value-text, `ul` legend, `aria-hidden` decorative swatches, `aria-label="Planned components"`.
- Focus: shelf links use a 2px accent-alt outline at 2px offset; page-level links keep the repo's 4px offset. Deep-link cards carry `tabindex="-1"` and `scroll-margin-top:16px` on `upcoming.html`; root card targets have ids but no `tabindex` (the SPEC only requires the latter on the upcoming page).
- Advisory: recently-shipped strip links open a new tab (`target="_blank" rel="noopener"`) while the `↗` is `aria-hidden`, so assistive tech is not told the link opens a new tab. Repo-wide pattern, minor.
- Motion: only the reduced-motion-gated border transition; the meter is static.

---

## Files Audited

- `index.html` (shelf section `#upcoming`, lines 63, 388, 811-817)
- `upcoming.html` (generated page, CSS 10-213, markup 309-324)
- `scripts/lib/upcoming.mjs` (`SHELF_CSS`, `shelfModel`, `renderShelf`, `renderUpcomingPage`)
- `scripts/lib/render.mjs` (root shelf placement, hero anchor, lines 24, 135-136, 208, 233, 248)
- `scripts/lib/reader.mjs` (`SHARED_LINK_CSS`/`READER_CSS` used by the page)
- `themes.json` (`imperial_ui` default theme tokens)
- `.planning/phases/40-upcoming-shelf-surfaces-upcoming-html/40-UI-SPEC.md`, `40-CONTEXT.md`, `40-VERIFICATION.md`
