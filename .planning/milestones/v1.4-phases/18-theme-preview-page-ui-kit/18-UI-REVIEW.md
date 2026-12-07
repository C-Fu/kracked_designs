# Phase 18 — UI Review

**Audited:** 2026-12-08
**Context:** Late retroactive review, run after Phase 18 transitioned and immediately before the v1.4 milestone archive, because the UI review was missed during the phase.
**Baseline:** `18-UI-SPEC.md` (approved 2026-12-07) plus the locked decisions D-01–D-05 in `18-CONTEXT.md`
**Artifact audited:** `theme-preview.html` at `163cedf` (the Phase 18 final state; 0 script elements in the rendered document). Current HEAD (`8a82b25`, Phase 19) has since added the live switcher, its two `<script>` elements and the sticky theme bar; those changes are Phase 19's contract, out of scope here, and not scored.
**Screenshots:** captured with Playwright against a local static server (no dev server was running): `.planning/ui-reviews/18-desktop-1440-full.png`, `.planning/ui-reviews/18-mobile-360-full.png` (gitignored)
**Interaction captures:** none as image artifacts in this run; live state checks were run instead: tooltip on focus ✓, skip-link reveal ✓, button hover ✓, table local scroll ✓.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 4/4 | Every UI-SPEC string is present verbatim; constant house voice; no generic labels or placeholders. |
| 2. Visuals | 4/4 | Declared hierarchy renders at 1440 and 360 with no page overflow and no clipped text; table is the only local scroll surface. |
| 3. Color | 3/4 | Token-only and 60/30/10 hold, but accent is used outside its reserved-for list in several samples. |
| 4. Typography | 3/4 | Exactly four sizes and two weights, but two `h3` samples inherit 1.5 instead of the declared 1.3. |
| 5. Spacing | 3/4 | 4px grid and the single 640px breakpoint hold, but the theme select is 36px tall at 360px, under the 48px minimum. |
| 6. Experience Design | 3/4 | All declared states are real and verified; one link target sits outside the declared target set. |

**Overall: 20/24**

No pillar scored 1. **Blocking findings: none.**

---

## Top 3 Priority Fixes

1. **Accent is used outside its reserved-for list** — `.kit-btn-secondary`, `.kit-badge-count`, `.kit-chip`, `.kit-switch:checked`, `.kit-alert` severity and native checkbox/radio accents all use `--kd-accent`, which the UI-SPEC reserves for links, primary fill, status-badge text/border, progress fill, active-nav marker and invalid border/message "and nothing else". User impact: accent stops meaning one thing, and the ungated accent-on-surface pairs (chip, secondary button) are the least contrast-safe in themes where accent is close to surface. Fix: either demote those uses to text/border/`accent-alt` by role, or amend the UI-SPEC to declare the extra roles and add their pairs to the Phase 16 matrix so they are contrast-gated.
2. **Theme select touch target at ≤640px** — measured 36px tall at 360px while buttons and inputs are 48px (`theme-preview.html:312` at `163cedf`). The UI-SPEC requires a 48px minimum block size for controls at ≤640px. User impact: the page's only interactive control is the hardest one to tap. Fix: `min-height:48px` on `.kit-theme-slot select` (Phase 19 at HEAD already sets `#theme-select{height:48px}`).
3. **Two `h3` samples break the heading rhythm** — `.kit-alert h3` (`:385`) and `.kit-empty h3` (`:390`) set size and weight but not `line-height`, computing 14px/21px (1.5) instead of the contract's 14/600/1.3 (18.2px). `.kit-card h3` (`:357`) is correct. Fix: one shared `h3` rule with `line-height:1.3`.

---

## Detailed Findings

### Pillar 1: Copywriting (4/4)

- Every string in the Copywriting Contract is present verbatim: the `h1` (`Theme preview`), subtitle, `← Back to the catalogue`, the `Theme` label, `Skip to the kit`, all 14 section headings and one-line notes, the empty-state heading/body/action, the invalid-field label/help/error (`Theme key` / `Used in #theme/<key> links.` / `Enter a kebab-case key, like gundam_ui.`), the alert title/body/action, the table caption/footer, the prompt excerpt and the token-strip note. No lorem, TODO or generic `Submit`/`OK`/`Cancel` labels.
- The select options are the 21 manifest display names in manifest order with exactly one `selected`; `data-default` equals the default theme (`imperial_ui`) and both equal the baked `<html data-theme>` and the `:root` block.
- Type specimens are `<p>` elements, never headings; `h3` appears only inside samples (3 occurrences).

### Pillar 2: Visuals (4/4)

- The declared hierarchy is implemented: 32/600 `h1` plus subtitle as the primary anchor; 14 `h2` at 16/600 with a 1px `--kd-border` rule as secondary anchors; cards, table, alert, prompt and token swatches as tertiary content.
- Decorative glyphs (`!`, `×`, `://`, `+`) are `aria-hidden`; there are no icon-only controls.
- No shadows, gradients or motion. The only local scroll container is the table wrapper (verified at 360px: wrapper clientWidth 311 vs scrollWidth 640, page scrollWidth 345 ≤ 360).
- Measured at 1440px: document scrollWidth 1425 ≤ 1440; at 640: 625 ≤ 640; at 360: 345 ≤ 360. No text element was clipped at 360 or at the 720px viewport used as the 200%-zoom proxy.
- The visual backstops that Phase 18 deferred to Phase 20 are therefore verified here by measurement, not by human aesthetic judgment; the captures are recorded above.

### Pillar 3: Color (3/4)

- Pass: `KIT_CSS` has zero colour literals, zero custom-property declarations, no legacy or alias vocabulary, no `[data-theme]` selector, no `color-scheme` override, and every `color-mix()` operand is a `--kd-*` var.
- Pass: the 60/30/10 roles match the Token Usage Ledger (`background` canvas, `surface` for cards/inputs/table/badges/track, `accent` for emphasis).
- **Finding (WARNING):** accent is applied outside the reserved-for list at `theme-preview.html:333` (`.kit-btn-secondary` text and border), `:334` (its hover mix), `:344` (`accent-color` on native checkbox/radio), `:353` (`.kit-switch:checked` fill and border), `:364` (`.kit-badge-count` fill), `:367` (`.kit-chip` text and border), `:383` (`.kit-alert` left rule) and `:384` (alert glyph). The UI-SPEC's list ends with "and nothing else".
- Impact: accent semantics drift across action, status, severity and decoration; accent-on-surface pairs used by the chip and secondary button are not necessarily in the engine's contrast matrix. The primary fill, status badge, progress fill, active-nav marker, links and invalid state are all correct.

### Pillar 4: Typography (3/4)

- Exactly four sizes (32/16/14/12) and two weights (400/600) across `KIT_CSS`; no `em`/`rem`/`clamp()`; all `font-family` declarations are `var(--kd-font-sans)` or `var(--kd-font-mono)`.
- `h1` 32/600/1.2, `h2` 16/600/1.3 and `.kit-card h3` 14/600/1.3 are correct.
- **Finding (WARNING):** `.kit-alert h3` (`:385`) and `.kit-empty h3` (`:390`) compute 14px/21px (1.5) instead of the declared 14/600/1.3 (18.2px). The card `h3` proves the intended rule exists; it just isn't shared.

### Pillar 5: Spacing (3/4)

- All layout spacing is on the 4px grid; there is one 640px breakpoint; mobile rules reduce page padding and stack the chrome, card/form grids, alert and token rows. The page still fits 360px.
- **Finding (WARNING):** the theme select measures 36px tall at 360px (`theme-preview.html:312`), while `.kit-btn`, text inputs, selects and textareas are given `min-height:48px` in the mobile media query. The contract asks for a 48px minimum block size on controls. Checkboxes, radios and the switch are also below 48px, but the select is the only page-level interactive control and the clearest miss.
- Info: input and select padding use 12px inline (`:312`, `:343`), a multiple of 4 but not a declared scale step (md is 16px). It is on the 4px grid, just not literally in the scale table.
- Info: the "32px controls" note above 640px is not met (buttons measure ~39px), but 8px padding-block plus 14px/1.5 text implies 39px; this is a UI-SPEC inconsistency, not an implementation defect.
- Info: at ≤640px the token row stacks name then sample+value rather than the spec's literal "2-column sample+name grid"; the no-overflow outcome is equivalent.

### Pillar 6: Experience Design (3/4)

- Pass: states come from real pseudo-classes (`:hover`, `:active`, `:focus-visible`), with no fake state classes. One disabled primary button and one disabled checkbox carry the real `disabled` attribute. The invalid field has `aria-invalid="true"`, a resolved `aria-describedby="kit-invalid-help kit-invalid-error"` and an accent border (verified computed `rgb(255, 30, 56)`).
- Pass: the tooltip is CSS-only and opens on focus-within (verified `display:block` after focusing the trigger); the progressbar carries 64/0/100 plus an accessible name; the table has a caption, scoped headers and a focusable locally scrolling region; the skip link is the first focusable and reveals at top 8px on focus; there are no forms, so nothing can submit, and no destructive action, so no confirmation is needed.
- Pass: every declared state specimen exists (5 table rows, 3 breadcrumb items, 10 token rows, one invalid field, one disabled input, one disabled checkbox), and the UI Considerations table documents why loading/error/partial states do not exist beyond them.
- **Finding (INFO):** the card footer link targets `imperial_ui/`, a real page but outside the Interaction Contract's declared target set (`index.html`, `components.html`, `references/INDEX.md`, `index.html#grid`, `theme-preview.html`, `#kit`). Fix: point it at `index.html`, or add the theme-folder target to the contract.
- Accepted by contract: the theme select is deliberately un-wired in Phase 18 (recorded as IN-02 in `18-REVIEW.md`); Phase 19 at HEAD wires it. Not a defect in this phase.

---

## Files Audited

- `theme-preview.html` (Phase 18 state `163cedf`; HEAD `8a82b25` inspected only for drift)
- `.planning/phases/18-theme-preview-page-ui-kit/18-UI-SPEC.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-CONTEXT.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-01-PLAN.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-02-PLAN.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-01-SUMMARY.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-02-SUMMARY.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-VERIFICATION.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-REVIEW.md`
- `.planning/phases/18-theme-preview-page-ui-kit/18-REVIEW-DISPOSITION.md`
- Rendered captures (gitignored): `.planning/ui-reviews/18-desktop-1440-full.png`, `.planning/ui-reviews/18-mobile-360-full.png`

---

_Reviewed: 2026-12-08_
_Reviewer: SubQ Savant 1.4 (inline gsd-ui-auditor contract; no Agent tool in this runtime)_
