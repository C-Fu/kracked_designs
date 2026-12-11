# Phase 41 — UI Review

**Audited:** 2026-12-10
**Baseline:** `41-UI-SPEC.md` (design contract)
**Screenshots:** captured via Playwright-MCP against a temporary localhost static server (`file://` is blocked in this environment; repo root served read-only on 127.0.0.1:8123, stopped afterwards). Saved to `.planning/ui-reviews/41-audit/` (gitignored): `abstract-desktop-1440.png`, `abstract-mobile-375.png`, `sonar-desktop-1440.png`, `sonar-mobile-375.png`.
**Method:** real-browser render plus measured DOM geometry (overflow, computed font sizes, control heights) at 1440, 375 and 320 px; scripted interaction state checks; source/token greps. No page-script console errors in either mockup (the only console entries were the documented Tailwind Play CDN warning and a `/favicon.ico` 404 from the local server, which is not specific to these files).

---

## Pillar Scores

### `abstract_brutalist_ui` (seed → live, consumer/edititorial)

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Contract strings match, but the error line drops "Press M to reset" and the declared reset confirmation has no implementation (documented in the README). |
| 2. Visuals | 3/4 | Strong poster hierarchy, but the control bar is 277 px tall at 320 px (≈4 rows, not the declared two) and the swatch strip needs ≈3 rows (not two); `shadow-poster` tokens are declared and unused. |
| 3. Color | 4/4 | All 8 roles exact; accent confined to the ring/strip/CTA, tints are non-text fills with ink text; zero-exemption contrast matrix passes. |
| 4. Typography | 3/4 | Masthead h1 is 48 px at 320 px despite the 56 px display floor; a third weight (500) is used; 9 distinct computed sizes; display line-height 0.9 vs 0.95. |
| 5. Spacing | 3/4 | Main rhythm is 4-point and every control measured 44×44+, but several paddings use an undeclared 12 px step. |
| 6. Experience Design | 3/4 | 4 behaviours verified live (scale, variant + polite announcement, grid, palette); missing a `<main>` landmark; no reset path. |

**Theme total: 20/24**

### `submarine_sonar_ui` (planned → live, enterprise/console)

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | Empty/error/drop copy matches; "0 TRACKS // SELECT A ROW" instructs an impossible action, and the cooldown literal (4 s) disagrees with the copy table's example (3 s). |
| 2. Visuals | 3/4 | Clear scope-first hierarchy and tagged instruments; the scope box measures 778×540 at 1440 px (the 1:1 drawing is letterboxed with ≈119 px gutters each side). |
| 3. Color | 3/4 | Roles and contrast are correct, but several undeclared literals bypass the tokens (`#0A1410`, `#2A5546`, `#6DFFB9`, `#02110A`) and SVG colours duplicate hex values instead of `var(--…)`. |
| 4. Typography | 2/4 | 12 px data/table is declared but absent (11 px dominates, 42 elements); the 28 px hero readout and 16 px section-title roles are unrealized (h1 tops out at 24 px). |
| 5. Spacing | 2/4 | 16 visible controls under 44 px at 1440 (9 at 320) including icon-only scope markers at 40 px/19 px; 10 px gaps and 6/9 px paddings are off the 4-point scale. |
| 6. Experience Design | 3/4 | All 9 behaviours verified live (sweep, pause, selection, ping, range/mode, waterfall pin, lamps, fire control, drop-track, station); live-region countdown spam and focus left on a hidden CONFIRM button. |

**Theme total: 16/24**

**Overall (pair): 36/48** — no pillar scored 1, so no BLOCKER; the findings below are WARNING-level or advisory.

---

## Top 3 Priority Fixes

1. **Sonar interactive targets are below the 44 px floor** (`submarine_sonar_ui/index.html` markers `:956-967`, rows `:1037-1048`, `.row-drop` `:349-358`, `.btn-secondary` `:171-183`, `select` `:447-455`) — measured 19 px marker hit boxes at 320 px (40 px at 1440), 28–32 px rows, 25 px selects, 30 px secondary buttons, 21 px DROP TRACK. The UI-SPEC explicitly requires 44 px for icon-only controls (`41-UI-SPEC.md:64`) and "every control ≥44px" (`:254`). Touch users will miss markers and row actions. Fix: `min-height:44px` on secondary buttons/selects, pad the row action, and give markers an invisible ≥44 px hit circle.
2. **Sonar type scale drifts from the contract** (`:311` table 11 px, `:490` h1 18/24 px) — the declared 12 px data role is absent, and the 16 px section title / 28 px hero readout roles are never realized, so the console's biggest type is 24 px. Fix: raise table and readouts to 12 px, introduce a genuine 28 px hero readout (e.g. selected bearing or depth), and either use 16 px for panel titles or amend the contract.
3. **Abstract display floor and weight count** (`abstract_brutalist_ui/index.html:140`, `:367`) — the masthead h1 clamps to 48 px at 320 px although the contract says display clamps to 56 px (`41-UI-SPEC.md:258`), and `.block-number` uses a third weight (500) against "only two weights (400, 800)" (`:82`). Fix: `clamp(56px, 11vw, 132px)` and use 400/800 for block numbers (or declare the masthead clamp and Plex Mono 500 as separate roles).

---

## Detailed Findings

### Pillar 1: Copywriting

**`abstract_brutalist_ui` (3/4)**
- Contract strings present and exact: `SET VARIANT` (`:637`), `TYPE SCALE` (`:627`), `NO SPECIMENS IN THIS VARIANT` / `Choose TEAL, CORAL or INK to load a specimen set.` (`:726-727`).
- The error state is `TYPE SCALE OUT OF RANGE - the poster is clamped to 56-160px.` (`:656`) while the contract specifies `… Press M to reset.` (`41-UI-SPEC.md:299`); no reset behaviour or `RESET POSTER` two-step confirmation exists (`41-UI-SPEC.md:300`). The README documents the omission as intentional (`abstract_brutalist_ui/README.md:105`), but it is still a contract deviation and leaves the error without a stated recovery path.
- Voice is specific throughout (mono kickers, block captions, edition table); no generic Submit/OK labels.
- The empty state is unreachable by construction (defensive zero-case), which is documented (`README.md:106`) and not a stub.

**`submarine_sonar_ui` (3/4)**
- Matches: `TRANSMIT PING` (`:538`), `NO CONTACTS ON SCOPE` / `Sweep the bearing dial or transmit a ping to acquire a track.` (`:659-660`), `SIGNAL LOSS — last contact 00:12 ago. Re-acquire with a wider range.` (`:604`), `DROP TRACK: drop {id}? Its bearing history is discarded.` (`:1079`), and the arm/confirm pair (`:732-733`).
- Measured defect: after every track is dropped the header reads `0 TRACKS // SELECT A ROW` (`:1068-1071`) while there is nothing to select; the empty state simultaneously says the scope is clear. The instruction should change with the zero case.
- Cooldown copy `PING // RECHARGING 4s` (`:1215`) disagrees with the copy table's example `PING // RECHARGING 3s` (`41-UI-SPEC.md:307`) but agrees with the interaction contract's 4 s (`:241`). This is a UI-SPEC internal inconsistency; the implementation is self-consistent at 4 s. Advisory only.
- `CONFIRM SOLUTION` where the contract says `CONFIRM` (`:310`); minor.

### Pillar 2: Visuals

**`abstract_brutalist_ui` (3/4)**
- Strong focal point and hierarchy: masthead display (132 px at 1440), poster display (160 px), then controls/specimen/palette/editorial/colophon; seven large, few blocks with generous negative space; the inline SVG grid icon is paired with text and an `aria-label` (`:647-653`).
- Responsive contract gap at 320 px: the control bar measures 277 px tall (label + 44 px control per group, stacked ≈4 rows) against "Control bar wraps to two rows" (`41-UI-SPEC.md:259`); the six 112 px swatches cannot fit two per row in the 273 px content width, so the palette needs three rows against the declared two (`:260`).
- `boxShadow.poster` / `poster-sm` are declared in the Tailwind config (`:30-33`) and never used (0 matches); the hard-box signature is carried by borders alone.
- No horizontal overflow measured at 320/375/1440 (`scrollWidth == clientWidth`).

**`submarine_sonar_ui` (3/4)**
- Scope + waterfall are visually primary (7/5 columns), then table/analyzer, then the three action panels; every region is a tagged bezel; dense but legible via hairlines.
- The scope element measures 778×540 at 1440 px: `width:100%` plus `max-height:60vh` overrides `aspect-ratio:1/1` (`:219-225`), so the square drawing is letterboxed with ≈119 px empty gutters on each side of the primary panel. At 320 px it is a true 255×255 square.
- Type-driven hierarchy is thin (see Typography): almost everything is 10–11 px, so the h1 is the only large element.
- No horizontal overflow measured at 320/375/1440; the contact table scrolls (253 vs 560 at 320) with a sticky header.

### Pillar 3: Color

**`abstract_brutalist_ui` (4/4)**
- All eight roles match the contract exactly in both the CSS variables (`:39-50`) and `themes.json` (`background #f4efe6`, `surface #faf7f0`, `border/text #1a1a1a`, `textMuted #5a5348`, `accent #0b6b62`, `accentAlt #c2412b`, `radius 0`).
- 60/30/10 holds: paper ground, surface cards/controls, teal/coral spent on the variant ring, accent strip, edition field and small signal marks; tints (`#2DBDB0`, `#FF7A5C`) are non-text fills with ink text only.
- The zero-exemption 8-pair matrix passes (independently re-run in `41-VERIFICATION.md:37`); the in-page label-on-accent chooser was verified at runtime (coral swatch → `--on-accent: #FAF7F0`, the documented 4.80:1 pairing).
- Minor spec tension, not a deduction: the teal masthead title word and edition block exceed the "reserved" accent list, but the component inventory itself mandates a teal meta block (`41-UI-SPEC.md:204`).

**`submarine_sonar_ui` (3/4)**
- Roles match exactly (`:35-44`; `themes.json` `#050708/#0e1a16/#46806a/#e6fff2/#8fb3a3/#35ff9e/#ffb000`, radius 2 px); phosphor is used for live values/sweep/selection/CTA, amber for warnings/bearing/focus/armed lamps, `#FF5A5A` only for out-of-range and alert text. Contrast passes with zero exemptions.
- Token bypass: `#0A1410` for the sticky table header and select background (`:319`, `:451`), `#2A5546` cardinal ticks (`:569`), `#6DFFB9` primary hover (`:169`), `#02110A` on-accent ink (`:153`, `:161`, `:465`), plus SVG attributes repeating token hexes (`:555-560`, `:563`, `:590`, `:595-598`). None is off-palette, but all bypass the `--kd-*` layer and would not follow a token change.

### Pillar 4: Typography

**`abstract_brutalist_ui` (3/4)**
- Families are exactly Fraunces + IBM Plex Mono (measured `bodyFont: Fraunces, Georgia, serif`), no sans; micro 12 px, body 16 px, subhead 28 px, poster display 160 px at 1440 and 56 px at 320 — all as declared; `overflow-wrap:anywhere`, `text-wrap:balance` and 65 ch measures are present.
- Measured violation: masthead h1 is 48 px at 320 px (`clamp(48px, 11vw, 132px)`, `:140`) against the declared display clamp `clamp(56px, 13vw, 160px)` and "Display clamps to 56px at 320px" (`41-UI-SPEC.md:258`).
- Third weight in use: `.block-number { font-weight: 500 }` (`:367`) and IBM Plex Mono 500 is loaded (`:11`) and used in the specimen (`:722`), against "only two weights (400, 800)" (`41-UI-SPEC.md:82`); the README itself says Plex Mono 400 and 500 (`README.md:40`).
- Nine distinct computed sizes (12, 16, 20, 28, 40, 64, 72, 132, 160 px); several are undeclared roles (20 px weight samples, 40 px pull quote, 64 px block numbers, 72 px glyphs/ladder) — defensible for a specimen page but outside the declared four-role table.
- Display line-height is 0.9 (`:328`) vs the declared 0.95; h1 is 0.86.

**`submarine_sonar_ui` (2/4)**
- Families exactly Rajdhani + Share Tech Mono (measured `bodyFont: Rajdhani, "Segoe UI", sans-serif`); micro 10 px is the floor and nothing measured below it; labels are uppercase with 0.08em; weights are 400/700 only.
- Declared data/table 12 px is not used anywhere: measured distribution is 10 px ×99, 11 px ×42, 13 px ×1, 14 px ×1, 16 px ×10. The contact table (`:311`), telemetry values, readouts and selects are 11 px.
- Section title 16 px/700 is not a role (h1 is `text-lg` 18 px → `sm:text-2xl` 24 px, `:490`); hero readout 28 px/700 is absent (largest text is 24 px).

### Pillar 5: Spacing

**`abstract_brutalist_ui` (3/4)**
- Main rhythm is on the declared 4/8/16/24/32/48/64 scale; all 14 interactive controls measured 44 px tall (segmented buttons 44×44, variants 44, toggle 44, swatches 44) satisfying the declared exception; page padding 16 px / 24–40 px at lg; no `100vw`; no overflow at any tested width.
- Off-scale steps: 12 px horizontal paddings and `padding:12px 0` (`:206`, `:257`, `:457`, `:509`) are not in the seven-token scale.

**`submarine_sonar_ui` (2/4)**
- Measured under-44 targets: at 1440, 16 controls including all five scope markers (40 px), all rows (28 px), `ACKNOWLEDGE ALERTS` (30), target select (25), `ARM TUBE 1` (30), rotary select (25), `INTERCOM` (30); at 320, 9 remain visible including markers at **19 px** and `DROP TRACK` at 21 px. Markers are icon-only buttons, so this violates both the 44 px exception (`41-UI-SPEC.md:64`) and "Every control ≥44px" (`:254`).
- Off-scale spacing: 10 px shell/deck gaps (`:73-90`), 6/9 px button paddings (`:140`, `:157`, `:173`, `:179`, `:192`), 1/2/5 px micro-paddings; the 4-point scale is only partially followed.
- Positives: no horizontal page overflow at 320/375/1440; table scrolls with a sticky header; waterfall keeps `min-height:160px` (measured 190); scope is square at mobile; telemetry wraps.

### Pillar 6: Experience Design

**`abstract_brutalist_ui` (3/4)**
- Verified live: type scale writes `--poster-scale` to stage and specimen; variant switch swaps the headline word and lead fill with `aria-pressed` and a polite announcement; grid overlay toggles the overlay class; palette writes `--accent`/`--on-accent` and repaints ring + strip. XL is `aria-disabled` below 480 px with an explanatory title, and attempting it reveals the `role="alert"` error line.
- Missing `<main>` landmark: 0 matches in the document; the whole page sits in `div.shell` with header/sections/footer. Keyboard and focus-visible styling are otherwise sound.
- No reset action (contract asked for one; README documents the omission).

**`submarine_sonar_ui` (3/4)**
- Verified live: sweep + visibility/reduced-motion pause (static sweep and status under reduce, clock still ticks), bidirectional selection (row ↔ marker, `aria-selected`/`aria-pressed`), ping with 4 s cooldown and recovery, range rescale (0.5/1/1.5/2 KM) and ACTIVE ring, waterfall click and arrow-key/Enter pin, annunciator + acknowledge, arm/confirm two-step, drop-track two-step with a reachable empty state, station keys. Empty → repopulate restores `AWAITING TARGET` and re-enables ARM (WR-05 confirmed).
- `#pingState` is `aria-live="polite"` and is rewritten every 250 ms during cooldown (`:539`, `:1229-1234`); `#waterfallTip` is also live and updates on every arrow key (`:631`, `:1293-1295`). Both will spam screen-reader queues.
- After `CONFIRM` on a drop, the bar is hidden while focus remains on `#dropConfirmBtn` (verified `document.activeElement === #dropConfirmBtn` after the parent got `hidden`) rather than moving to the next row or the table.
- Selection semantics are split: rows use `aria-selected`, the same selection on scope markers uses `aria-pressed` (`:983`), which reads as a toggle rather than a list selection.
- Reduced motion, visibility pause, skip link, `<main>`, single h1 and event-log `aria-live` are all present.

---

## Registry Safety

Registry audit: **not applicable — 0 third-party blocks checked, no flags.** `components.json` exists at the repo root but is the generated component index (`schemaVersion: "1.0"`, `baseUrl`, `counts`), not a shadcn config; `41-UI-SPEC.md` lists no third-party registries (`:331-338`). The only external origins in either mockup are `cdn.tailwindcss.com` and `fonts.googleapis.com` / `fonts.gstatic.com` (plus the SVG namespace), so there is no shadcn block to view or diff.

---

## Files Audited

- `abstract_brutalist_ui/index.html` (1,032 lines)
- `abstract_brutalist_ui/README.md`
- `submarine_sonar_ui/index.html` (1,602 lines)
- `submarine_sonar_ui/README.md`
- `.planning/phases/41-pilot-pair-seed-first-planned-promotion/41-UI-SPEC.md`
- `.planning/phases/41-pilot-pair-seed-first-planned-promotion/41-CONTEXT.md`
- `.planning/phases/41-pilot-pair-seed-first-planned-promotion/41-VERIFICATION.md`
- `.planning/phases/41-pilot-pair-seed-first-planned-promotion/41-REVIEW-FIX.md`
- `themes.json` (the two Phase 41 theme entries), `components.json` (head only, to confirm it is not a shadcn config)
- Rendered DOM measurements/screenshots via Playwright-MCP at 1440×900, 375×812 and 320×640

---

_Reviewed: 2026-12-10_
_Reviewer: OpenCode (gsd-ui-auditor)_
