# Phase 17: The 21 Authored Theme Definitions - Research

**Researched:** 2026-12-08
**Domain:** Authored design-token data (21 themes x 10 tokens + `defaultTheme`) validated by the shipped pure engine, plus data-acceptance tests
**Confidence:** HIGH for the contract, coverage and test mechanics (grounded in Phase 16's shipped `scripts/lib/themes.mjs`); MEDIUM for the per-theme token values, which are authored by eye at execution time from mockup evidence (D-01)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01 (authoring method):** Per theme, read its mockup HTML (frozen, read-only) + its README design-language section + its `mockups.json` palette, then hand-pick: `background` from the dominant void/canvas colour; `surface` from the panel colour; `text`/`textMuted` from its text colours; `accent`/`accentAlt` from its two most-used accents; `radius` from observed corner shapes; `fontSans`/`fontMono` from its declared type stack (local families only, generic fallback). Rationale per theme goes in the plan SUMMARY table (JSON has no comments), never into the data file.
- **D-02 (default theme):** `defaultTheme` is an explicit strong, legible, dark, high-contrast pick chosen by the author (e.g. `gundam_ui` or `cyberpunk_ui`) - not the first manifest entry, not a computed "highest contrast" theme. The select lists themes in manifest order regardless of which is default; a cold no-hash load shows the default.
- **D-03 (review surface):** Phase 17 acceptance is engine validation plus a per-theme rationale table (mockup source -> token choices) in the plan SUMMARY. Visual review happens later: Phase 18's token strip and Phase 20's browser UAT. No contact-sheet artifact, temporary or committed.
- **D-04 (spread criteria):** A quantified spread gate ships as data in tests: >=1 light theme (by background luminance) alongside multiple dark; >=3 distinct radius values; >=3 distinct `fontSans` families; >=2 distinct `fontMono` families. Collapse toward near-duplicates fails with a named finding. (Not per-theme uniqueness - genuinely similar themes may share values.)

### OpenCode's Discretion

- Exact light-theme set and the luminance boundary already defined by the engine (Phase 16 discretion).
- Which theme is default within D-02's constraints (author picks a legible dark one and states it).
- Per-theme token values themselves (authoring judgement; evidence = mockup + README + palette).
- JSON file layout details (top-level keys, per-theme object shape beyond `tokens`) follow Phase 16's loader contract.

### Deferred Ideas (OUT OF SCOPE)

None - discussion stayed within phase scope. A contact-sheet artifact and a live token editor are THEME-14/v2 at most.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-08 | A committed root `themes.json` defines all 21 live themes (catalogue-visible predicate; order and display names derived from the manifest, keyed by folder) each supplying exactly the fixed 10-token schema plus an explicit `defaultTheme` key; the engine rejects missing or extra tokens and invalid values via strict per-token grammars | Sections "The engine contract (as shipped)", "Authoring method (D-01)", "Contrast reality check", "Font strategy", "Spread gate design (D-04)", "Corruption drills" and "Determinism contract" |
</phase_requirements>

## Summary

Phase 17 is a data phase: write one authored root `themes.json` containing exactly the 21 catalogue-visible theme folders of `mockups.json` (the seed `abstract_brutalist_ui` excluded), each with exactly the 10 tokens Phase 16 defined, plus one explicit `defaultTheme`; then add the data-acceptance tests that pin coverage, contrast with no exemptions, the D-04 spread minima, the criterion-3 corruption failures and canonical bytes.

The engine already answers every structural question. `validateThemeFile(themeFile, manifest)` (`scripts/lib/themes.mjs:465-501`) enforces the envelope shape (`defaultTheme` + `themes` only), exact coverage of the live folders in manifest order, a live `defaultTheme`, the exact 10-token set per theme, every value grammar, and the eight-pair contrast matrix with zero exemptions. `themeEntries(manifest, themeFile)` gives manifest-ordered `{ key, title, tokens }`. `checkContrast(theme, tokens, { exemptions: [] })` lets a test prove no theme needs an exemption. `loadThemes(rootDir)` is the module's only disk read.

The real risk is judgement, not mechanics: 21 hand-picked palettes can fail contrast (especially light themes, where a vivid accent on a near-white background is far below 4.5:1), or collapse into near-duplicates. The research below therefore records the per-theme evidence (dominant hexes, declared type families, palette, README sections), the authoring method, the local font-stack catalogue, the exact spread-gate data, and the corruption drills - so the executor authors values with evidence and tunes them against the engine instead of guessing.

**Primary recommendation:** one authoring plan (wave 1: `themes.json`) and one acceptance-test plan (wave 2: `scripts/lib/themes.data.test.mjs`), with the rationale table required in the authoring plan's SUMMARY (D-03) and the spread minima declared as data in the test file (D-04).

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| 21 authored token sets + `defaultTheme` | Authored source (`themes.json`, repo root) | - | Same house pattern as `mockups.json`: authored source, committed, reviewed |
| Shape / grammar / coverage / contrast validation | Build-time Node engine (`scripts/lib/themes.mjs`) | - | Phase 16 owns the contract; Phase 17 must pass it, never weaken it |
| Spread, corruption and byte acceptance | Test-time Node (`scripts/lib/themes.data.test.mjs`) | - | D-04 says the spread gate ships as data in tests; no runtime cost on the page |
| Rationale per theme | Planning artifact (`17-01-SUMMARY.md`) | - | D-03: JSON has no comments, so the review surface is the SUMMARY table |
| Manifest order / display names / seed exclusion | `mockups.json` (read-only) | - | The manifest is the single source of order and names; no second list |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Stock Node.js ESM (`.mjs`) | >= 18 (v26.13.1 on this machine) | Test file and data loading | Zero-dependency constraint; no root `package.json` |
| `node:test` + `node:assert/strict` | Node built-ins | Data-acceptance tests | Existing suite idiom (`scripts/lib/*.test.mjs`), 318-test baseline |
| `node:fs/promises`, `node:path`, `node:url` | Node built-ins | Read `themes.json` / `mockups.json`, resolve repo root | Same idiom as the engine's loader and the manifest tests |
| `scripts/lib/themes.mjs` | shipped (Phase 16) | Contract, contrast, listing, rendering | The gate this phase must pass; do not modify it |

### Supporting

| Library | Purpose | When to Use |
|---------|---------|-------------|
| `mockups.json` | The 22 entries that define the 21 live keys, order, titles and palettes | Every coverage/order assertion |
| `<folder>/index.html` + `<folder>/README.md` | Authoring evidence only (read-only) | Each theme's token choices; never edited |
| `scripts/lib/themes.test.mjs` | Engine test conventions | Mirror its `node:test` table style in the new data suite |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand-written `themes.json` | A generator from `mockups.json` palettes | Forbidden by D-01: mechanical palette derivation produces near-duplicates and ignores README/type evidence |
| New data test file | Extend `scripts/lib/themes.test.mjs` | Would mix the shipped engine contract tests with mutable data; a separate `themes.data.test.mjs` keeps the engine suite frozen |
| JSON Schema / `ajv` | - | npm dependency; the engine already validates this shape with better messages |

## The engine contract (as shipped)

`scripts/lib/themes.mjs` (Phase 16, verified 13/13) is the authority. Key facts the authored data must satisfy:

- **10 tokens, exact set:** `background, surface, border, text, textMuted, accent, accentAlt, radius, fontSans, fontMono` (`TOKEN_KEYS`).
- **Colour grammar:** full 6-digit hex `^#[0-9a-fA-F]{6}$` after trim. No 3-digit, named, `rgb()`, alpha or `transparent`.
- **Radius grammar:** literal `0`, or a number with `px`/`rem` - `^(?:[1-9][0-9]*(?:\.[0-9]+)?|0\.[0-9]+)(px|rem)$` - capped at **128px / 8rem**. Tailwind's `rounded-full` (`9999px`) is therefore invalid as a token.
- **Font grammar:** comma-separated, 1-8 families, each 1-60 chars, bare `^[A-Za-z][A-Za-z0-9 _-]*$` or double-quoted `^"[A-Za-z0-9 _-]+"$`; the **last** family must be one of `GENERIC_FAMILIES` (includes `sans-serif`, `serif`, `monospace`, `system-ui`, `cursive`, `fantasy`). Parentheses, `url(`, `@`, `;`, `{`, `}`, `<`, `>`, `\`, `!` are banned everywhere.
- **Contrast matrix (8 pairs, WCAG 2.2 roles):**

| Pair id | Foreground | Background | Min ratio |
|---------|-----------|------------|-----------|
| `text-on-background` | text | background | 4.5 |
| `text-on-surface` | text | surface | 4.5 |
| `muted-on-background` | textMuted | background | 4.5 |
| `muted-on-surface` | textMuted | surface | 4.5 |
| `accent-on-background` | accent | background | 4.5 |
| `label-on-accent` | background | accent | 4.5 |
| `border-on-background` | border | background | 3 |
| `focus-on-background` | accentAlt | background | 3 |

- **Coverage:** `themes` keys must be exactly the folders with `status !== 'seed' && pages.length > 0`, and `defaultTheme` must be one of them.
- **Canonical form:** `renderDeclarations` trims and lowercases colour tokens. Author lowercase hex so the file is already canonical.
- **Luminance threshold:** `colorSchemeFor(background)` returns `light` when relative luminance >= 0.5, else `dark` - the boundary the spread gate reuses.

## Evidence inventory (21 live themes, manifest order)

Palette = `mockups.json` palette (4-5 hexes). Dominant hexes = the most frequent 6-digit hexes in that folder's `index.html`. Families = the mockup's declared `font-family`/`fontFamily` values (webfonts - evidence of intent only, never to be copied into the token file). All 21 folders have a README with a Design Language section (some titled "Design Language & System", with Colour Tokens / Type / Density subsections).

| # | Folder | Manifest palette | Dominant hexes in index.html | Declared families (intent) |
|---|--------|------------------|------------------------------|---------------------------|
| 1 | `cyberpunk_ui` | #FFEE00 #B026FF #8B85A1 #332D47 | #ffee00 #b026ff #8b85a1 #332d47 #14121d | JetBrains Mono, Space Mono, monospace |
| 2 | `first_order_ui` | #FF122B #8D97AB #3FE0D0 #1F2433 | #ff122b #8d97ab #3fe0d0 #1f2433 #07080b | Share Tech Mono; Orbitron; Rajdhani |
| 3 | `gundam_ui` | #111318 #D63638 #F2A922 #3B82C4 | #111318 #d63638 #f2a922 #3b82c4 #edf5fc | JetBrains Mono + Inter (fontFamily object) |
| 4 | `harry_potter_moodboard_ui` | #DBB053 #B88A2E #9E1B22 #4A090C | #120e0b #1d1610 #3d3124 #4a090c #7a1419 | Cinzel Decorative; UnifrakturMaguntia; Cormorant Garamond, Georgia |
| 5 | `metro_ui` | #2D2D30 #0078D7 #1D1D1D #FFFFFF | #2d2d30 #0078d7 #1d1d1d #ffffff #00aba9 | Segoe UI, Open Sans, system-ui |
| 6 | `shoes_ui` | #B8FF66 #D6E2BE #8D9391 #B4BAB8 | #b8ff66 #d6e2be #8d9391 #b4bab8 #090b0a | Inter; JetBrains Mono; Syne |
| 7 | `teenage_engineering_ui` | #FF5500 #F24E1E #56585C #9CA3AF | #ff5500 #f24e1e #56585c #9ca3af #1a1b1d | JetBrains Mono; Space Grotesk, Inter |
| 8 | `yumeroom_ui` | #231718 #FBE266 #45E3FF #E85D88 | #231718 #fbe266 #45e3ff #e85d88 #6bff6b | Fredoka; Patrick Hand; Space Mono |
| 9 | `tape_deck_ui` | #14171A #2B333D #404854 #DED1B4 | #14171a #14171b #2b333d #23282f #242a32 | Space Grotesk (+ fontFamily object) |
| 10 | `blueprint_cad_ui` | #38BDF8 #1E3A8A #070E1C #E0F2FE #F59E0B | #1e3a8a #38bdf8 #047857 #070e1c #0a1526 | JetBrains Mono; Space Grotesk |
| 11 | `financial_audit_ui` | #FFF01F #FF5500 #F8F9FA #050505 | #000000 #ffffff #ff5500 #fff01f #050505 | JetBrains Mono; Space Grotesk |
| 12 | `appliance_ui` | #ECE9E2 #121315 #333740 #FF5400 #10B981 | #ece9e2 #121315 #333740 #10b981 #18191c | Plus Jakarta Sans |
| 13 | `executive_briefing_ui` | #D97736 #222D36 #F5F2EB #8E968F | #d97736 #222d36 #8e968f #f5f2eb #090d0f | Newsreader; Plus Jakarta Sans |
| 14 | `imperial_ui` | #FF1E38 #3FE0D0 #7D859B #FF9F1C | #ff1e38 #3fe0d0 #7d859b #ff9f1c #222632 | Orbitron; Rajdhani; Share Tech Mono |
| 15 | `telemetry_rack_ui` | #00FF66 #FFB000 #1C2820 #FF3344 | #00ff66 #ffb000 #1c2820 #ff3344 #090d0a | Chivo Mono (+ VT323) |
| 16 | `irix_ui` | #3FE0D0 #060C0E #2D4852 #4A6874 #5D7E8B | #060c0e #3fe0d0 #ffffff #000000 #0c1619 | Chivo Mono; IBM Plex Sans |
| 17 | `plc_hmi_ui` | #FFCC00 #00E676 #FF1744 #00E5FF #F58220 | #00e676 #ffcc00 #ff1744 #00e5ff #f58220 | Noto Sans JP, Share Tech Mono; Teko |
| 18 | `stratcom_ui` | #FFAA00 #00E5FF #06080A #FF3344 #00FF66 | #00e5ff #ffaa00 #00ff66 #06080a #ff3344 | Chakra Petch; Orbitron; Share Tech Mono |
| 19 | `rackmount_ui` | #21262D #30363D #00FF66 #FFAA00 #FF5722 | #21262d #30363d #00ff66 #1c2128 #ff5722 | Chakra Petch; Share Tech Mono |
| 20 | `wipeout_ui` | #FF001E #0B0C10 #2563EB #FACC15 | #ff001e #0b0c10 #2563eb #facc15 #ffffff | Barlow Condensed; Rajdhani; Share Tech Mono |
| 21 | `cyberpunk_light_ui` | #E50058 #9DA1A9 #CBCED4 #B9BCC4 | #e50058 #9da1a9 #cbced4 #b9bcc4 #0f1013 | JetBrains Mono, Space Mono |

This table is **starting evidence, not the answer** (D-01). The executor still reads each `index.html` (body/panel/text usage) and the README design-language section before choosing values. Hex counts say what a mockup uses most, not which token role each colour plays.

## Authoring method (D-01)

For each theme, in manifest order:

1. **Read the evidence:** `<folder>/index.html` (frozen, read-only), `<folder>/README.md` design-language / colour-token / type sections, and the `mockups.json` entry (palette, title, tags, density).
2. **Assign roles by eye:**
   - `background` - the dominant void/canvas/page colour (the colour the page sits on).
   - `surface` - the panel/card/inset colour (must be close enough to `background` that `text` and `textMuted` pass on both).
   - `text` - the primary readable text colour; `textMuted` - the secondary/dim text colour (still >= 4.5:1 on both background and surface).
   - `accent` - the most-used action/highlight colour; `accentAlt` - the second accent (focus ring; >= 3:1 on background).
   - `border` - the hairline/edge colour (>= 3:1 on background).
   - `radius` - from the observed corner shapes, in the allowed grammar and cap.
   - `fontSans` / `fontMono` - from the mockup's declared type stack mapped to **local** families (see Font strategy).
3. **Tune against the engine, never the other way round:** run `checkContrast(key, tokens, { exemptions: [] })`; if a pair fails, adjust the authored value (lighten/darken) while preserving the mockup's character. **Never** add an exemption, never lower a threshold, never edit `themes.mjs`.
4. **Record the rationale** for the theme in the SUMMARY table (D-03): mockup source evidence -> chosen tokens.

## Contrast reality check

- `accent-on-background` and `label-on-accent` are the **same two colours swapped**; `contrastRatio` is symmetric, so they are one 4.5:1 constraint, not two. Plan for it once.
- **Light themes are the hard ones.** A vivid accent (e.g. `#B026FF`, `#E50058`) on a near-white background is often below 4.5:1. Either darken the accent or darken the background slightly - do not exempt.
- `textMuted` must clear 4.5:1 on **both** background and surface; on dark themes a mid-grey often fails on the darker of the two.
- `border` and `accentAlt` only need 3:1, but they must be visibly distinct from `background`.
- Keep `surface` near `background`; a large gap forces `text`/`textMuted` to work on two very different grounds.
- Expect to iterate: the engine's `contrastRatio` is the referee, and every adjusted value stays traceable to the mockup.

## Font strategy (local stacks only, generic fallback)

No webfonts, no CDN, no `@font-face`. The declared webfont names in the mockups are intent evidence; map them to local families that ship with common OSes. Every stack ends in a generic family, has <= 8 families and <= 60 chars per family.

Catalogue of valid local stacks (usable seeds; mix deliberately for spread):

| Intent | Stack |
|--------|-------|
| Tech / geometric sans | `Bahnschrift, "Segoe UI", sans-serif` |
| Humanist UI sans | `"Segoe UI", system-ui, sans-serif` |
| Grotesk-ish sans | `"Trebuchet MS", "Segoe UI", sans-serif` |
| Condensed industrial | `"Arial Narrow", Bahnschrift, sans-serif` |
| Editorial serif | `Georgia, "Palatino Linotype", serif` |
| Book serif | `"Book Antiqua", Cambria, serif` |
| Blackletter / gothic | `"Old English Text MT", "Blackadder ITC", fantasy` |
| Rounded playful | `"Trebuchet MS", "Comic Sans MS", sans-serif` |
| Handwritten | `"Segoe Print", "Comic Sans MS", cursive` |
| Mono A | `"Cascadia Code", Consolas, monospace` |
| Mono B | `Consolas, "Courier New", monospace` |
| Mono C | `"Lucida Console", Monaco, monospace` |
| Mono D | `"Courier New", monospace` |

Spread is measured by the **leading family** of each stack (quotes stripped, lowercased), so 21 copies of `"Segoe UI", ...` would collapse even if fallbacks differ.

## Radius strategy

- Grammar allows `0` or `Npx`/`Nrem`, capped at **128px / 8rem**. Never copy `9999px`/`rounded-full` from the mockups.
- Suggested vocabulary: `0`, `2px`, `4px`, `6px`, `8px`, `12px`, `16px`, `24px`.
- D-04 needs >= 3 distinct values across 21 themes; pick per theme from observed corner shapes (sharp brutalist -> 0-2px, soft consumer -> 12-24px).

## Light/dark representation

- Classification is `colorSchemeFor(background)` (relative luminance >= 0.5 = light) - the engine's own boundary, used by the spread test so there is no second definition.
- D-04 needs >= 1 light theme alongside multiple dark. Evidence suggests roughly 5-7 genuinely light mockups (`gundam_ui` white drafting sheet, `harry_potter_moodboard_ui` parchment, `appliance_ui` warm grey, `executive_briefing_ui` paper, `wipeout_ui` light console default, `financial_audit_ui` white/black dossier, `cyberpunk_light_ui` pale bone) - the executor confirms each from the HTML rather than assuming.
- `defaultTheme` must be **dark** (D-02) and is chosen on merit with a stated rationale, never because it is first in the manifest.

## Spread gate design (D-04)

Lives in `scripts/lib/themes.data.test.mjs` as exported-shaped data (a frozen constant at the top of the file):

```js
const SPREAD_MINIMA = Object.freeze({
  lightThemes: 1,      // at least one background with luminance >= 0.5
  darkThemes: 2,       // "alongside multiple dark"
  radiusValues: 3,     // distinct radius strings
  fontSansFamilies: 3, // distinct leading families
  fontMonoFamilies: 2, // distinct leading families
});
```

Assertions compare measured counts against this data and fail with a **named finding** quoting the criterion, e.g. `spread gate: fontSans families 2 < 3`. An extra near-duplicate guard asserts no two themes share all 10 token values (D-04's "collapse toward near-duplicates fails", without demanding per-theme uniqueness).

## Corruption drills (ROADMAP criterion 3)

Each drill mutates a `structuredClone` of the loaded file and asserts `validateThemeFile` throws a `ThemeError` whose message names the theme and token (or the key):

| Drill | Mutation | Expected finding |
|-------|----------|------------------|
| Token removed | `delete themes.gundam_ui.radius` | `theme-token-set`, names `gundam_ui` + `radius` |
| Token added | `themes.gundam_ui.shadow = '#000000'` | `theme-token-set`, names extra `shadow` |
| Value corrupted | `themes.gundam_ui.background = '#fff'` | `theme-invalid-hex`, names `background` |
| Theme missing | `delete themes.gundam_ui` | `theme-coverage`, names `gundam_ui` |
| Theme extra | `themes.abstract_brutalist_ui = {...}` (seed!) | `theme-coverage`, names the key |

Use `assert.throws(fn, (err) => err instanceof ThemeError && /gundam_ui/.test(err.message) && /radius/.test(err.message))` so the drill proves the *named* finding, not just any throw.

## Determinism contract

`themes.json` is authored, not generated, but its bytes are still a contract (`.gitattributes`: `*.json text eol=lf`):

- 2-space indent, LF only, exactly one trailing newline, no tabs/trailing spaces.
- Top-level key order `defaultTheme` then `themes`; `themes` keys in manifest order; each theme's keys in `TOKEN_KEYS` order.
- Colour tokens lowercase 6-digit hex (already the engine's canonical emitted form).
- Strongest assertion: `JSON.stringify(JSON.parse(raw), null, 2) + '\n' === raw` - the file is its own canonical serialization, so any hand-edit that changes formatting fails.

## Common pitfalls (this phase)

1. **21 near-duplicates** - copy-pasting one theme's tokens. The spread gate catches only the four quantified axes; the rationale table and the all-tokens-unique guard carry the rest.
2. **Light-theme accent contrast** - vivid accent on a pale background fails 4.5:1. Darken the accent (or the background), never exempt.
3. **Radius cap** - `9999px`/`rounded-full` from Tailwind is invalid; max 128px / 8rem.
4. **Muted text too dim** - `textMuted` must clear 4.5:1 on background AND surface.
5. **Mechanical palette derivation** - using the 4-5 manifest hexes verbatim as tokens contradicts D-01 and produces look-alike themes.
6. **Editing mockup HTML** - forbidden; the mockups are frozen evidence. Acceptance must show no changes under the 21 folders.
7. **Including the seed** - `abstract_brutalist_ui` has `status: 'seed'` and `pages: []`; the engine rejects it as extra.
8. **Webfont names in stacks** - the milestone constraint is local families only; a webfont name without a local equivalent is dead weight (and `fonts.googleapis.com` is out of scope).
9. **CRLF/BOM** - Windows editors; the canonical round-trip test catches both (`\r` and a BOM both break equality).
10. **Exemptions as an escape hatch** - `CONTRAST_EXEMPTIONS` must stay empty for this phase; the data test validates with `{ exemptions: [] }` explicitly.

## Validation architecture

Nyquist validation is **disabled** for this project (`workflow.nyquist_validation: false` in `.planning/config.json`), so no `17-VALIDATION.md` is expected. Acceptance is the engine gate plus the data-acceptance suite; the verify commands in the plans are the executable checks.

## Open Questions (RESOLVED)

1. **Where does the spread gate live?** RESOLVED: `scripts/lib/themes.data.test.mjs` as a frozen `SPREAD_MINIMA` constant (D-04 "ships as data in tests"), leaving the Phase 16 engine untouched.
2. **Is `themes.json` a generated artifact?** RESOLVED: No. It is authored source beside `mockups.json`; `generate --check` only covers `expectedArtifacts()` and no script references `themes.json` yet (Phase 18/20 wire consumption later).
3. **Which theme is `defaultTheme`?** RESOLVED: a dark theme chosen on merit with a stated rationale (D-02). Recommended candidate: `cyberpunk_ui` (unmistakably dark, neon accents, canonical HUD); the executor may pick another strong dark theme but must justify it - never because it is first in the manifest.
4. **Where does the per-theme rationale go?** RESOLVED: the authoring plan's SUMMARY table (D-03); never into `themes.json` (JSON has no comments).
5. **How is "no named exemption" proven?** RESOLVED: run `checkContrast` for every theme with `{ exemptions: [] }` - an exemption in the shipped constant cannot mask a failure.
