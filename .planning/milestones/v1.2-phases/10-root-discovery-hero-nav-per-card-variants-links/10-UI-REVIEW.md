# Phase 10 — UI Review

**Audited:** 2026-12-07
**Baseline:** 10-UI-SPEC.md (approved 2026-12-07)
**Screenshots:** captured — desktop 1440×900 (full page + hero), mobile 375×812 (hero + card), no-JS pass (full page); local only under `.planning/ui-reviews/10-20261207/` (gitignored)
**Interaction captures:** off (`workflow.ui_interaction_capture` not enabled) — interactive states were still verified by hand in Chromium over `http://127.0.0.1:8090`: hover, `:focus-visible`, keyboard focus, and `#grid` navigation

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | All labels, counts and aria-labels match the contract; the declared empty-state copy is not implemented anywhere |
| 2. Visuals | 4/4 | Hero links are pixel-identical to their neighbours; variants anchor is a clean accent link, uniform on all 21 cards, never nested in `.card-main` |
| 3. Color | 4/4 | Zero new `--accent` uses; `--accent-2` only; measured contrast 10.2:1 on the card panel |
| 4. Typography | 4/4 | Two inherited sizes (14.4px hero, 12px meta), weight 400 only — no new size or weight |
| 5. Spacing | 4/4 | No new values; measured gaps match the declared scale (16px nav, 8px meta, 16px card padding); no overflow at 375px |
| 6. Experience Design | 4/4 | Server-rendered anchors (no loading state), all targets resolve, hover/focus states live, `#grid` degrades safely, no-JS parity verified |

**Overall: 23/24**

---

## Top 3 Priority Fixes

1. **Empty-state copy from the Copywriting Contract is missing** — `No themes catalogued yet` and `Live themes appear here as cards. Open the Component index from the header, or browse the reference index instead.` appear nowhere in `scripts/lib/render.mjs` or `index.html`. A zero-entry catalogue renders a blank grid and an empty `<noscript>` list. Impact is defensive-only today (22 entries exist) but the no-JS visitor would see nothing at all. Concrete fix: render the heading/body in `renderCatalogue()` when the live-filtered entry list is empty, or amend the UI-SPEC to declare the blank grid intentional.
2. **Card variants anchor hit area is small for touch** — measured 36×18 px for `1 page` (12px caption by contract, `index.html:124`). It passes WCAG 2.2 SC 2.5.8 only through the spacing exception (nearest other target is the tag row, 13px below). Concrete fix: add vertical padding to `.variants` (e.g. `padding: 3px 0`) so the hit area reaches 24px without changing type size.
3. **`<noscript>` note does not mention the new Variants entry point** — it still reads `Every mockup and README opens directly:` while each row now also offers `Variants` (`index.html:519-541`). Concrete fix: `Every mockup, README and variants page opens directly:`.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

Contract checks that pass:

- Hero labels are exactly `Component index` → `components.html` and `Browse themes` → `#grid`, appended after `Seeds & reference index` in that order (`index.html:97-98`); no count or digit in either label, and the label matches the destination H1 verbatim (`components.html:55` is `<h1>Component index</h1>`). D-01/D-02 hold.
- Card anchors: 21/21, visible text is the count only (`1 page` ×18, `2 pages` ×2, `3 pages` ×1), matching the recorded 18/2/1 distribution; `1 pages` never appears; `aria-label` is `Open {title} variants — {label}` with U+2014 (`index.html:124` onward, generator `scripts/lib/render.mjs:46-47`). Titles containing `&` are `&amp;`-escaped in the attribute (e.g. `index.html:181`).
- Noscript twins: 21 `Variants` links, `aria-label="Open {title} variants"`, seeded from the same rows (`index.html:521-541`, `render.mjs:76`), alongside the retained README link, density span and page links.
- Seed excluded: `abstract_brutalist_ui` appears in neither card nor noscript slice, and has no `variants.html`.

Warning:

- **Empty-state copy declared in the UI-SPEC is not implemented.** Rendering `renderCatalogue({schemaVersion:1, mockups:[]})` produces an empty `<main id="grid">`, an empty noscript `<ul>`, and no message. The UI-SPEC Copywriting Contract lists both the heading and the body. `scripts/lib/render.test.mjs:118-123` pins only the two hero links and zero variants anchors, so the gap is not caught by tests.

Minor recommendation:

- The noscript note's promise (`Every mockup and README opens directly`) predates the Variants link and now under-describes the list. Not a contract violation; see fix 3.

### Pillar 2: Visuals (4/4)

- Hero anchors are visually indistinguishable from the existing three: live computed style for all five links is identical — color `rgb(103, 208, 255)`, `text-decoration: none`, `border-bottom: 1px dotted rgb(103, 208, 255)`, same font size and 16px flex gap (`index.html:93-99`, CSS `index.html:26-27`). Order is preserved and the new links sit last, as D-02 requires.
- `.variants` is an accent link, not a badge: `color: var(--accent-2); text-decoration: none` with underline only under `:hover` and `:focus-visible` (`index.html:53-54`). Live checks: hover → `underline`, focus (`:focus-visible` true) → `underline` plus the UA focus ring. Single-page and multi-page anchors measure the same color and size (uniform, D-04; no muted tier).
- Placement: the anchor sits in `.card-meta` after the `.card-main` close (`index.html:121-126`). `document.querySelectorAll('.card-main .variants').length === 0`; no nested anchors. Clicking `first_order_ui`'s anchor navigated to `/first_order_ui/variants.html` (H1 `First Order UI Component Kit`) with the viewer never opening.
- One `h1` on the page; the new links introduce no heading.
- Mobile 375×812: hero nav wraps onto three rows (`Seeds…`/`Component index`, then `Browse themes`), no horizontal overflow (`scrollWidth === clientWidth`); card meta wraps inside the card.

### Pillar 3: Color (4/4)

- No new `--accent` use was added: the hero links inherit `--accent-2` and the `.variants` rule uses `--accent-2` only. The accent reserved-for list in the spec is untouched.
- Contrast (WCAG): `#67d0ff` on `--panel` `#15191d` ≈ **10.2:1** (AAA for normal text); the 12px meta text is well above AA 4.5:1. The `--dim` folder text next to it remains ≈6.1:1.
- 60/30/10 split is unchanged: `--bg` page, `--panel` cards, `--accent` markers; this phase adds no background, border or decorative colour.
- One visual note, not a defect: on enterprise cards the `enterprise` badge text is also `--accent-2`, so the count anchor shares its colour with the badge next to it; the hover/focus underline and the link semantics distinguish it. The spec locks this treatment (D-03/D-04), so it is recorded, not deducted.

### Pillar 4: Typography (4/4)

- Only two roles are touched and both are inherited verbatim: hero nav links at `0.9rem` (14.4px) and `.card-meta` at `0.75rem` (12px), weight 400. No new size, weight or family; measured live in the browser.
- The `aria-label` carries the theme title (including long titles like `HOME-SPEC // Personal Household Inventory UI System`) but imposes no layout, so no truncation or reflow. Visible labels are the fixed short strings `Component index`, `Browse themes`, `Variants`, `1 page`/`{N} pages`.

### Pillar 5: Spacing (4/4)

- No new spacing values: measured hero nav gap **16px**, card-meta gap **8px**, card padding **16px**; all on the declared 4-multiple scale. Border widths and radius are out of scope.
- Responsive: no new breakpoints; the existing `640px` behaviour is intact and the appended links participate in existing `flex-wrap` (verified at 375px, no clipping or overflow).

### Pillar 6: Experience Design (4/4)

State coverage (UI-SPEC UI Considerations rows re-checked):

- **Loading:** none exists or is needed — every anchor is server-rendered in the initial HTML.
- **Error:** no in-page surface, as specified. Every emitted `variants.html` href resolves (21 card + 21 noscript targets checked on disk), the seed has none, and `Browse themes` degrades to viewer-closed (below).
- **Empty / partial / zero-one-many:** the anchor is unconditional per live card; singular/plural lives in visible text and `aria-label`; the empty-state copy gap is counted once under Copywriting.
- **Overflow / long-text:** verified at 375px and by fixed short labels.
- **`#grid`:** cold-load `/index.html#grid` → `hash="#grid"`, viewer closed, no iframe `src`, grid scrolled into view (scrollY 658); clicking `Browse themes` from the top yields the same state. No router change.
- **No-JS parity:** rendered with JavaScript disabled in a fresh context: 5 hero links and 67 noscript links (21 README + 21 Variants + 25 page links) — the same entry points as the cards.
- **Keyboard:** all new anchors are in the natural tab order, no `tabindex` added, no hidden/filtered card anchor reachable.

Note on the accepted S6 deviation (not a finding): cold-loading `#grid`, opening a card and pressing Back ends with `hash=""` rather than `#grid`, because `route()` → `close()` pushes a hash-less URL when the hash is truthy (`scripts/lib/render.mjs:452,507-514`). This is deterministic frozen-router behaviour, adjudicated ACCEPTED as a user decision. It is mentioned only so a future audit does not re-raise it; the safety substance (viewer closed, iframe `src` removed, overflow restored, grid position retained) holds.

Additional note on the variants anchor hit area (36×18 px): recorded under Top fixes as a minor touch-target recommendation; WCAG 2.2 target-size passes via the spacing exception today, so no pillar deduction.

---

## Verification Evidence

| Check | Result |
|-------|--------|
| `node scripts/catalog.mjs generate --check` | ✓ all 25 artifacts up to date |
| `node scripts/catalog.mjs validate --strict` | ✓ 22 entries, 25 pages, 0 errors, 0 warnings |
| `node --test "scripts/lib/*.test.mjs"` | ✓ 155 tests, 154 pass, 1 skipped, 0 fail |
| Console on the catalogue page | only `favicon.ico` 404 (no page script errors) |
| Diff scope of the implementation commits | `scripts/lib/render.mjs`, `render.test.mjs`, `variants.test.mjs`, `index.html` only |

---

## Files Audited

- `index.html` (generated root catalogue — hero, `.variants` rule, card meta, noscript, viewer/router read-only)
- `scripts/lib/render.mjs` (template changes; `baked()`/`CLIENT_JS` read-only)
- `scripts/lib/render.test.mjs`
- `scripts/lib/variants.test.mjs`
- `.planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-UI-SPEC.md`
- `.planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-CONTEXT.md`
- `.planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-01-PLAN.md`
- `.planning/phases/10-root-discovery-hero-nav-per-card-variants-links/10-01-SUMMARY.md`
- `components.html` (H1 only, destination-truth check)
