# Phase 36 - UI Review

**Audited:** 2026-12-09
**Baseline:** 36-UI-SPEC.md (role ledger §2, badge treatment §3, literal exceptions §4, radius/fonts §5, proof protocol §9)
**Screenshots:** not re-captured in this audit (no dev server was left running); the 8 committed proof PNGs in `36-03-proof/` were verified as real 1280x900 images. Findings below are code/CSS analysis of the generated artifacts plus runtime computed-style checks via Playwright against a local static server.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Text content of all 24 generated pages is byte-identical to pre-migration; no new strings. |
| 2. Visuals | 4/4 | DOM structure/tags/attributes identical on all 24 pages; 0 unnamed controls on 3 sampled pages; badges stay text-labelled. |
| 3. Color | 3/4 | MATRIX light-theme proof reproduced exactly (7 light themes, 56/56), but CSS pairs outside MATRIX fail AA (active search mark 3.04:1) and one non-exception literal (`#7c6df2`) still ships. |
| 4. Typography | 4/4 | No font-size/weight/line-height/letter-spacing changes across 10 sampled pages; every font stack in the migrated modules is a `--kd-font-*` token. |
| 5. Spacing | 3/4 | All spacing metrics unchanged; `--kd-radius` is applied where `--radius` was, but several chrome radii remain literals so the token controls only part of the chrome. |
| 6. Experience Design | 3/4 | Reader inheritance, search and focus states verified at runtime; but `color-scheme` is browser-default on 23 pages (dark themes get light UA widgets) and `theme-preview.html` has no `::selection`. |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **Active search-match text is unreadable at 3.04:1 on `financial_audit_ui`** - the active match is `color: var(--kd-background)` on `background: var(--kd-accent-alt)` (`scripts/lib/reader.mjs:100-101`); measured at runtime: inactive mark 19.92:1, active mark **3.04:1** (AA body text needs 4.5). Also 4.23 (`teenage_engineering_ui`), 4.4 (`harry_potter_moodboard_ui`), 4.31 (`cyberpunk_ui`). Users with low vision can lose the current match. Fix: keep the accent fill and distinguish the active match with an outline/underline, or add a `label-on-accent-alt` pair at 4.5 to `MATRIX` (`scripts/lib/themes.mjs:306-315`) and correct the four themes.
2. **`color-scheme` is no longer declared on 23 of 24 pages** - `html{color-scheme:dark}` was deleted as planned, but the engine's per-theme `color-scheme` is only emitted on `theme-preview.html` (22 blocks); `index.html`, `components.html` and all 21 `variants.html` compute `color-scheme: normal` (verified at runtime). On dark themes the UA therefore paints light scrollbars, select popups and native control internals. Fix: emit the resolved theme's `color-scheme` inside `renderPageThemeCss`'s block (`scripts/lib/themes.mjs:1304`).
3. **The one remaining non-exception colour literal is the hard-coded purple in `MARKDOWN_CSS`** - `.md-prompt{border-left:3px solid #7c6df2;background:rgba(124,109,242,.08)}` (`scripts/lib/markdown.mjs:129`, shipped in `READER_CSS`) is not one of the four documented exceptions (IN-02, deliberately deferred). Besides being theme-independent, its tint measurably drops the prompt text to **4.42:1** on `teenage_engineering_ui` (runtime, AA needs 4.5). Fix: map it to `var(--kd-accent)` + `color-mix`, or add it to the exception list deliberately.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

- No copy changes, as the contract requires (§7). Independently verified: stripping `<style>`/`<script>` from each of the 24 generated pages and comparing against the pre-milestone commit `fa5f077` gives **identical text content on all 24 pages** (e.g. `index.html` 402,917 chars both sides; `theme-preview.html` 34,924).
- No generic-label or error-string churn: the same comparison also shows identical tags/attributes, so no CTA, empty-state or error copy was added, removed or reworded.
- No finding; the pillar is a pure no-op by contract.

### Pillar 2: Visuals (4/4)

- Visual structure is unchanged: tag/attribute skeletons are identical to `fa5f077` on all 24 pages (only `<style>` contents differ).
- Accessible names: runtime scan of every `a/button/input/select/textarea/summary` on `index.html`, `components.html` and `gundam_ui/variants.html` found **0 unnamed controls** (11 controls on the variants page). Icon-only buttons carry `aria-label` + `title` (e.g. `gundam_ui/variants.html:336,342-343`).
- Badges remain distinguishable without colour: every badge carries a text label (`enterprise`, `consumer`, `readme-only`, ...) - e.g. `index.html:327`, `components.html:301`. The neutral treatment does not make any status colour-only.
- Minor note: `.badge-readme-only`/`.badge-html-only` (and the variants density badge) have the outline + label but no explicit `--kd-surface` fill required by §3 (`scripts/lib/components.mjs:499-500`, `scripts/lib/variants.mjs:34`); they sit on surface rows, so the visual result is equivalent.

### Pillar 3: Color (3/4)

**Contract items that pass (strong evidence):**

- **Vocabulary:** 0 legacy names across all 24 generated pages; every page declares exactly the ten contract tokens; 0 undeclared `var(--kd-*)` references (`var()` scan of every `<style>` block).
- **Literal exceptions:** stripping the engine token blocks/effect slices from all 24 pages leaves exactly the four documented exception families: `#0a0c0e` (viewer stage, `render.mjs:223`), `#fff` (iframe base, `render.mjs:224`), `rgba(6,8,10,.66)` (`::backdrop`, `reader.mjs:34`), and `--c`/`--cell-color` inline data aliases (824 + 420 inline declarations, nothing else inline).
- **Badges neutral:** `.badge*` rules use only `--kd-border`/`--kd-text`/`--kd-text-muted`/`--kd-surface` (`components.mjs:496-500`, `variants.mjs:34`); no theme hue on matched/readme-only/html-only/ambiguous.
- **Accent roles:** `--kd-accent` is confined to links, selection, pressed fills, toast, the TOC current rail and the search mark; `--kd-accent-alt` is confined to focus outlines and hover indicators (`render.mjs:161-227`, `components.mjs:479-517`, `variants.mjs:25-69`, `reader.mjs:41-101`).
- **Light-theme proof:** independently recomputed all 8 MATRIX pairs from `themes.json` for every theme whose background luminance ≥ 0.5. The engine's classification finds **7** light themes (the docs say six) and my numbers reproduce the SUMMARY table exactly (e.g. gundam text/bg 18.58, financial_audit muted/bg 4.58, focus/bg 3.04). 56/56 pass.

**Findings (why not 4):**

1. **The proof's pair set is narrower than the pairs the CSS actually uses.** Extra pairs measured from the tokens:
   - `background` as label on `accentAlt` (active search mark): below 4.5 on `financial_audit_ui` 3.04, `teenage_engineering_ui` 4.23, `harry_potter_moodboard_ui` 4.4, `cyberpunk_ui` 4.31. Runtime-confirmed on financial_audit (3.04).
   - `accent` link text on `surface` (reader body links, card action links): `irix_ui` 3.98, `cyberpunk_light_ui` 4.2, `teenage_engineering_ui` 4.23.
   - `border` on `surface` below the 3:1 UI threshold: `irix_ui` 2.38, `executive_briefing_ui` 2.95, `rackmount_ui` 2.95, `cyberpunk_light_ui` 2.99 (borders here are mostly dividers, so this is the weakest of the three).
2. **`theme-preview.html` focus indicators are role-inconsistent:** `#theme-select:focus-visible` and `#reduce-effects:focus-visible` use `--kd-accent` (`scripts/lib/theme-preview.mjs:294,298`) while every other focus rule uses `--kd-accent-alt` (line 140) - contrary to ledger §2. Contrast is still fine; the role contract is what drifts.
3. **Marker `#7c6df2`** (IN-02 above) is the only non-exception colour literal in shipped page CSS; it is also a contrast factor on `md-prompt`.

### Pillar 4: Typography (4/4)

- Multiset comparison old vs new for `font-size`, `font-weight`, `line-height`, `letter-spacing` across 10 sampled pages (root, components, preview and 7 variants including all light themes): **no value added or removed**. The only diffs are token renames (`var(--sans)` → `var(--kd-font-sans)`, etc.).
- All `font-family` declarations in the four migrated modules are `var(--kd-font-*)`; no literal stack was introduced.
- Pre-existing note (not this phase): `MARKDOWN_CSS` hard-codes `ui-monospace,monospace` (`markdown.mjs:130-134`) - a generic family stack, not a colour literal, and outside the migrated modules.

### Pillar 5: Spacing (3/4)

- Multiset comparison old vs new for `padding`, `margin`, `gap`, `width`, `height`, `min/max-*`, `inset`, `outline-offset` across the same 10 pages: **no value added or removed**. The migration changed no spacing.
- Radius: `border-radius: var(--radius)` became `var(--kd-radius)`; the viewer-stage/iframe literals (12px, fullscreen 0) survive as D-02 requires.
- Finding: chrome still carries many literal radii beyond the two named ones - `999px` pills, `8px` viewer-bar controls, `6px` swatch, `4px` badges/inputs/reader controls, `2px` mark (`render.mjs`, `components.mjs`, `variants.mjs`, `reader.mjs`). A theme's `--kd-radius` (e.g. `0` for financial_audit, `8px` for teenage) therefore controls only part of the chrome, while pills/badges/controls keep fixed corners. This is documented as a decision in 36-03, but it is a partial application of §5's "per-theme radius applies to page chrome".

### Pillar 6: Experience Design (3/4)

**Passing checks:**

- Reader drawer declares no palette of its own (`reader.mjs` has no `:root` declaration block; only a comment at line 31) and inherits the page's block. Runtime: opening the README drawer on `teenage_engineering_ui/variants.html` shows the dialog using the page's surface/text tokens, and searching "the" produced 132 marks on `financial_audit_ui` - the interaction works.
- Focus indicators: no `outline:none/0` anywhere in `scripts/lib`; focus-visible rules use `--kd-accent-alt`; `accentAlt` on both background and surface is ≥3:1 for all 21 themes (independently computed).
- Disabled states exist (`reader-search-step:disabled`), icon-only controls are labelled, and the IN-01 hover no-op was fixed (`reader.mjs:97` now uses `--kd-text-muted`).
- Reduced-motion guard intact for the reader (`reader.mjs:71`); print/forced-colors rules come from the engine slice.

**Findings (why not 4):**

1. **`color-scheme` regression on dark pages** - `color-scheme: normal` at runtime on `index.html` and variants; the UA renders light scrollbars and native widget internals on dark themes (see Priority fix 2). It is documented as accepted, but it is a user-visible change introduced by deleting `html{color-scheme:dark}`.
2. **`theme-preview.html` has no `::selection` rule** while the other 23 pages do - selection there falls back to the browser default instead of the themed accent/background pair required by §4.
3. Active search-match legibility (shared with Pillar 3) also affects the search experience: the current match is the least readable mark.

---

## Files Audited

- Generated artifacts (24): `index.html`, `components.html`, `theme-preview.html`, all 21 `*_ui/variants.html`
- Source modules: `scripts/lib/render.mjs`, `variants.mjs`, `components.mjs`, `reader.mjs`, `themes.mjs`, `markdown.mjs`, `theme-preview.mjs`
- Phase materials: `36-UI-SPEC.md`, `36-CONTEXT.md`, `36-VERIFICATION.md`, `36-REVIEW.md`, `36-REVIEW-FIX.md`, `36-01/02/03-SUMMARY.md`, `36-03-proof/*.png` (8 images, dimensions verified)
- Runtime: Playwright computed-style and contrast checks on `index.html`, `gundam_ui/variants.html`, `financial_audit_ui/variants.html`, `teenage_engineering_ui/variants.html` (local static server, closed after the audit)
- Test evidence: `node --test` over `page-effects`, `variants`, `components`, `reader`, `render`, `themes` suites - 237 tests, 237 pass, 0 fail
- Registry safety: not applicable (no `components.json` / no third-party registries in this project)
