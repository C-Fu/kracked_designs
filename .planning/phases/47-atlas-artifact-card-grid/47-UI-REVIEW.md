# Phase 47 — UI Review

**Audited:** 2026-12-13
**Baseline:** 47-UI-SPEC.md (design contract, status: draft)
**Screenshots:** captured — headless Chrome against a temporary static server (`127.0.0.1:8321`, repo root), server stopped afterwards; saved under `.planning/ui-reviews/47-audit/` (gitignored): `desktop-1440.png`, `desktop-card-target.png`, `tablet-768.png`, `mobile-375.png`, `narrow-320.png`
**Registry audit:** skipped — shadcn is not initialised (the root `components.json` is the generated component index, not a shadcn config) and no third-party registries are used.

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Every declared string matches exactly; the empty-state count line (`0 themes`) drifts from the contract's unconditional `{count} themes · 10 tokens each` form. |
| 2. Visuals | 4/4 | Anatomy and hierarchy exactly per spec: 38 cards / 380 chips / 38 palette strips, 1 `h1` + 38 `h2`, glyphs always `aria-hidden` beside words. |
| 3. Color | 3/4 | Accent discipline is exact and no hex is hard-coded outside data, but one measured chip ink pair lands at 3.51:1 — below AA for 12px text. |
| 4. Typography | 4/4 | Exactly four sizes (12/14/16/32) and two weights (400/600); wrap rules present on title, slug and chip values. |
| 5. Spacing | 4/4 | Every value is on the declared 4px scale or a documented optical exception; zero arbitrary `[..px]` values. |
| 6. Experience Design | 3/4 | Empty state, focus, `:target`, no-JS and motion contract all present, but palette data is unreachable without a mouse in 22/38 themes. |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **Palette hexes are inaccessible to keyboard, touch and screen-reader users** — the strip is `aria-hidden` and its hexes live only in `title` attributes (hover-only); in 22 of 38 themes at least one palette colour appears nowhere else on the card (e.g. `cyberpunk_ui` `#332D47`, `gundam_ui` `#D63638 #F2A922 #3B82C4`). The spec's premise that palette hexes are "already duplicated in the chips" does not hold. Impact: manifest data silently lost. Fix: render the palette as a real list of hex text (or a visually-hidden `<ul>` beside the strip, or append it to the metadata footer) instead of `aria-hidden` + `title` only.
2. **Chip label/value ink can fall below 4.5:1** — `botanical_ui`'s border chip renders `#75836a` with ink `#f3efe3` at ~3.51:1 (both candidates weak; the documented best-available strategy). Impact: 12px text is hard to read for low-vision users in that theme. Fix: when `max(contrast(text,chip), contrast(background,chip)) < 4.5`, fall back to a neutral page-theme ink on a dashed chip (like value chips), or surface the ratio so the weakness is visible (Phase 48 contrast matrix).
3. **Empty-state count line drifts from the declared copy** — `atlas.mjs:198` prints `0 themes` (suffix dropped), while the UI-SPEC copy table declares `{count} themes · 10 tokens each` unconditionally. This was an endorsed code-review fix (IN-01) but the contract was never updated. Impact: contract/code divergence for the next executor. Fix: update the 47-UI-SPEC copy table to declare the empty form (or restore the suffix).

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

All strings in `atlas.html` and `scripts/lib/atlas.mjs` match the 47-UI-SPEC Copywriting Contract verbatim:

- `atlas.mjs:205` page title `Design-system atlas — kracked_designs`; `atlas.mjs:206` meta description exact.
- `atlas.mjs:216` `← Back to catalogue` (44px target from `SHARED_LINK_CSS`); `atlas.mjs:218` `Design-system atlas`; `atlas.mjs:219` subtitle exact.
- `atlas.html:197` count line `38 themes · 10 tokens each` — correct in the shipped artifact.
- `atlas.mjs:223` intro and `:224` legend `Density: consumer enterprise` exact; `:227` footer `← Back to the catalogue · themes.json ↗`.
- `atlas.mjs:99-110` chip role labels are the fixed ten-word map; `:167` metadata rows `Type` / `Radius` / `Effects` with the engine's own `signatureText` caption.
- `atlas.mjs:192` empty state `No themes to compare yet` + `Every live theme gets a card here. Browse the catalogue or the Upcoming shelf to see what exists.`
- House rules hold: no exclamation marks, no marketing verbs, no emoji, density words are the manifest's own.

**Finding (minor):** `atlas.mjs:198` — `${entries.length} themes${entries.length === 0 ? '' : ' · 10 tokens each'}`. The empty case no longer matches the declared `{count} themes · 10 tokens each` copy. Deliberate (47-REVIEW-FIX.md IN-01) and better UX, but undeclared drift from the contract.

### Pillar 2: Visuals (4/4)

- Hierarchy per spec: page heading → card title → chip label/value → metadata footer. Measured in `atlas.html`: exactly 1 `h1`, 38 `h2` (one per card, none decorative), 38 `li.atlas-card`, 38 unique ids matching theme keys, 38 palette strips, 38 meta footers, 380 `data-token` chips (10 per card, min = max = 10), 266 colour chips + 114 value chips.
- Card anatomy matches the declared structure: header (title, badge, slug on its own line via `flex:1 1 100%`), palette strip (24px, single row), two-column chip grid, metadata footer with a top rule.
- Badge is always the manifest word (uppercase via CSS, `white-space:nowrap`), never colour-only.
- Icon glyphs (`←`, `↗`, `·`) are always `aria-hidden` spans beside a word; nothing on the page is a button.
- Palette strip is the card artwork; chip grid is the primary content; meta is secondary. Cards are in manifest order (pinned by `atlas.test.mjs`).
- No visual defects found in screenshots at 1440, 768, 375 and 320px: single-column grid below 640px, two-column chips at every width, no horizontal overflow (independently confirmed in 47-VERIFICATION.md's browser checks and visible in the captures).

### Pillar 3: Color (3/4)

- Accent discipline is exact. `--kd-accent` appears only on: `a` (back/footer/empty links, `atlas.mjs:79`), `.atlas-empty a` (`:54`), `.atlas-card:target` border (`:46`). `--kd-accent-alt` only in `a:focus-visible` (`:80`). The `:root` and `--kdfx-*` declarations in `atlas.html` are generated theme data.
- No hard-coded colour in the renderer: a hex/rgb/hsl scan of `atlas.mjs` returns only HTML entities (`&#8592;`, `&#8599;`), never a colour literal. Chip paint (`--chip`, `--chip-ink`) and swatches (`--c`) are inline data carriers only.
- 60/30/10 holds: `--kd-background` ground, `--kd-surface` for cards, accent reserved to the link list above.
- **Finding:** the measured chip-ink floor is ~3.51:1 (`botanical_ui`, `data-token="border"`: `--chip:#75836a;--chip-ink:#f3efe3`; candidates text `#26351f` ≈ 3.2, background `#f3efe3` ≈ 3.5). The engine-max choice is correct and the spec documents the strategy, but 12px text at 3.51:1 fails WCAG AA. Default-theme pairs all pass (text/background 17:1, muted/surface 5.99:1, border/background 3.34:1 as non-text).

### Pillar 4: Typography (4/4)

- Exactly four sizes in use across `atlas.mjs`: 32 (page `h1`), 16 (subtitle, card title), 14 (intro, footer, back link, empty body), 12 (count, badge, slug, chip label/value, metadata).
- Exactly two weights: 400 and 600 (`atlas.mjs:48,52,82` are the only `font-weight` declarations, all 600; 400 comes from the shared link rule).
- Line heights match the declared roles (1.2 / 1.3 / 1.5 / 1.5).
- `overflow-wrap` is present on every wrapping risk: title `break-word`, slug `anywhere`, chip `dt` `break-word`, chip `dd` `anywhere`, meta `dd` `anywhere`, subtitle `break-word`.
- Mono is reserved for machine strings (hex, radius, stacks, slug, badge, count) exactly as declared.

### Pillar 5: Spacing (4/4)

- Every spacing value is a declared scale token or a documented exception: page `24px 24px 48px` (lg/2xl), card padding 16 (md), grid gap 16 (md), card inner gap 8 (sm), chip grid gap 4 (xs), meta gap `4px 8px`, heading rule padding 8, scroll-margin-top 16, footer top margin 32 (xl), empty padding 24 (lg), mobile `16px 16px 48px`.
- Documented optical exceptions are exactly the two declared: badge `1px 6px`, chip `4px 8px`; plus the legend badge margin `0 2px`.
- An arbitrary-value scan (`[..px]`, `[..rem]`, `[..em]`) over `atlas.mjs` returns nothing.
- Nothing exceeds the 44px back-link target or the 24px palette height rules.

### Pillar 6: Experience Design (3/4)

Coverage is strong:

- **Empty state:** implemented with heading, body, both links, and the declared styling (`atlas.mjs:192`, `.atlas-empty` rules). Count line degrades to `0 themes`.
- **Error state:** not runtime-applicable; `renderAtlasPage` now runs `validateTheme` over every entry (`atlas.mjs:186`) so a malformed theme throws a named `ThemeError` at generation instead of a raw `TypeError` (47-REVIEW-FIX.md WR-01).
- **Focus:** `:focus-visible` outline on all links (`atlas.mjs:80`); `:target` card border (`:46`); DOM-order keyboard path; no `tabindex > -1`.
- **No-JS:** 0 `<script>` and 0 `<noscript>` in the artifact; everything server-rendered.
- **Motion:** atlas declares none; the inherited theme effect layer keeps the `data-reduce-effects` pause contract.
- **No destructive actions, no confirmation flows, no disabled states** (read-only page) — correctly absent.
- **Determinism:** LF only (0 CR bytes measured), no Date/locale/random.

**Finding:** the palette strip (`atlas.mjs:164` spans with `title`, wrapped `aria-hidden` at `:168`) hides information from every non-hover user. Measured: 22/38 themes have palette colours that appear in no chip value or metadata row (`cyberpunk_ui` `#332d47`, `first_order_ui` `#1f2433`, `gundam_ui` `#d63638 #f2a922 #3b82c4`, …). `title` is not exposed to assistive tech and not reachable on touch or keyboard. This fulfils the letter of the spec ("decorative artwork") but not its stated justification. Minor: the `:target` affordance is colour-only (accent border), a non-colour cue would help.

---

## Files Audited

- `atlas.html` (generated artifact, 38 cards)
- `scripts/lib/atlas.mjs` (renderer, 232 lines)
- `scripts/lib/atlas.test.mjs` (contract suite, via 47-VERIFICATION.md evidence)
- `.planning/phases/47-atlas-artifact-card-grid/47-UI-SPEC.md` (baseline)
- `.planning/phases/47-atlas-artifact-card-grid/47-CONTEXT.md`
- `.planning/phases/47-atlas-artifact-card-grid/47-VERIFICATION.md`
- `.planning/phases/47-atlas-artifact-card-grid/47-REVIEW-FIX.md`
- Screenshots: `.planning/ui-reviews/47-audit/*.png` (gitignored, not committed)
