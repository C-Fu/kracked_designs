---
phase: 17-the-21-authored-theme-definitions
plan: 01
subsystem: theme-data
tags: [themes, design-tokens, wcag-contrast, json, authored-data]

requires:
  - phase: 16-theme-engine-token-contract
    provides: scripts/lib/themes.mjs (TOKEN_KEYS, grammars, MATRIX, checkContrast, validateThemeFile, colorSchemeFor)

provides:
  - themes.json (21 authored token sets keyed by live manifest folder, manifest order, explicit dark defaultTheme)
  - per-theme rationale table (mockup evidence -> token choices)

affects: [18-theme-preview-kit, 19-theme-switcher, 20-validation-gate]

actuals:
  tokens: 4300
  tasks: 3
  commits: 3

tech-stack:
  added: []
  patterns:
    - "Authored token data beside mockups.json, validated by the Phase 16 engine and never by a second implementation"
    - "Mockup evidence (HTML hex usage + README Colour Tokens + manifest palette) hand-picked into roles; palette never copied mechanically"

key-files:
  created:
    - themes.json
  modified: []

key-decisions:
  - "defaultTheme = imperial_ui: unmistakably dark, highest text contrast of the dark set, strong crimson/teal identity, and not the first manifest entry (D-02)"
  - "Border and textMuted values were raised from the mockups' hairlines/dim greys only until they cleared their WCAG pairs; zero exemptions across all 21 themes"
  - "Font stacks are local families only (webfont intent mapped to OS faces), always ending in a generic family"

patterns-established:
  - "One theme per live manifest folder; token keys always in TOKEN_KEYS order; colours lowercase 6-digit hex"

requirements-completed: [THEME-08]

coverage:
  - id: D1
    description: "themes.json: 21 authored theme token sets plus an explicit dark defaultTheme"
    requirement: THEME-08
    verification:
      - kind: unit
        ref: "node --input-type=module -e <plan 17-01 task 3 gate> -> themes.json valid: 21 themes, 0 exemptions needed"
        status: pass
    human_judgment: true
    rationale: "The engine proves grammar, coverage and contrast mechanically; whether each token set faithfully captures its mockup's character is an aesthetic judgement reserved for Phase 18's kit and Phase 20's browser UAT (D-03)."
  - id: D2
    description: "21-row rationale table (mockup source -> token choices) in this SUMMARY"
    requirement: THEME-08
    verification: []
    human_judgment: true
    rationale: "Prose evidence mapping is reviewed by a human; there is no executable assertion for 'the rationale is convincing'."

duration: 30min
completed: 2026-12-08
status: complete
---

# Phase 17 Plan 01: The 21 Authored Theme Definitions Summary

**themes.json authored: 21 token sets keyed by live manifest folder, every one passing the Phase 16 grammar + 8-pair contrast matrix with zero exemptions, and an explicit dark defaultTheme (imperial_ui).**

## Performance

- **Duration:** 30 min
- **Tasks:** 3
- **Files modified:** 1 (`themes.json`, created)

## Accomplishments
- Root `themes.json` with exactly the 21 catalogue-visible folders of `mockups.json` in manifest order (seed `abstract_brutalist_ui` absent), 10 tokens each in `TOKEN_KEYS` order.
- Full engine gate green: `validateThemeFile` against the real manifest, `checkContrast` with an explicitly empty exemption list for every theme, canonical LF bytes, dark default.
- 21-row rationale table below tying every token family to concrete mockup evidence.

## Theme Rationale Table (D-01/D-03)

Evidence legend: `README` = the mockup's Design Language / Colour Tokens table; `HTML` = the hex frequency or CSS custom properties in its `index.html`; `palette` = its `mockups.json` palette entry. Contrast note = `colorSchemeFor(background)` and the tightest matrix pair with its measured ratio.

| Theme | Mockup evidence (README section, HTML colour or palette hex) | background | surface | border | text | textMuted | accent | accentAlt | radius | fontSans | fontMono | Contrast note |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cyberpunk_ui | README Colour Tokens: Void `#0a0910`, Deployed Surface `#14121d`, Panel Border `#332d47`, Neon Yellow `#ffee00`, Neon Violet `#b026ff`, Muted `#8b85a1`; HTML `--bg-dark/--panel-slate` | #0a0910 | #14121d | #7a6f99 | #ede9fe | #8b85a1 | #ffee00 | #b026ff | 2px | "Segoe UI", system-ui, sans-serif | "Cascadia Code", Consolas, monospace | dark; tightest muted-on-surface 5.26:1 |
| first_order_ui | README Design Language token table: Screen Black `#07070A`, Chassis Grey `#12151B`, Crimson Core `#FF122B`, Cyan Link `#3FE0D0`, Muted Slate `#8D97AB`, White Baffle `#F0F4F8` | #07080b | #12151b | #5c6675 | #f0f4f8 | #8d97ab | #ff122b | #3fe0d0 | 2px | Bahnschrift, "Segoe UI", sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.45:1 |
| gundam_ui | README token table: Canvas White `#FFFFFF`, Panel Ink `#111318`, Armor Blue `#3B82C4`, Alert Crimson `#D63638`, Chassis Grey `#F4F6F8`; drafting-sheet section | #ffffff | #f4f6f8 | #111318 | #111318 | #4a5058 | #1d5fa8 | #b8282a | 2px | "Segoe UI", system-ui, sans-serif | "Cascadia Code", Consolas, monospace | light; tightest accent-on-background 6.45:1 |
| harry_potter_moodboard_ui | README token table: Parchment Light `#F3E8D2`, Parchment Shade `#CBB389`, Ink Wash `#1D1610`, Crimson Wax `#7A1419`, Antique Brass `#B88A2E` | #f3e8d2 | #e6d4b3 | #6f4f16 | #1d1610 | #4a3a24 | #7a1419 | #8a6420 | 2px | Georgia, "Palatino Linotype", serif | "Courier New", monospace | light; tightest focus-on-background 4.40:1 |
| metro_ui | README token table: Obsidian Canvas `#111111`, Surface `#1D1D1D`, Charcoal `#2D2D30`, Cobalt `#0078D7`, Teal `#00ABA9`; Type: Segoe UI first | #111111 | #1d1d1d | #6e6e6e | #ffffff | #a6a6a6 | #2b8fe0 | #00aba9 | 0 | "Segoe UI", "Open Sans", sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.70:1 |
| shoes_ui | README token table: Carbon Plate `#121514`, Fused Mesh `#B4BAB8` (body), UV Phosphor `#B8FF66`, Translucent Rubber `#D6E2BE`; HTML `--text-secondary #929e98` | #090b0a | #171a18 | #588f22 | #edf4ee | #929e98 | #b8ff66 | #d6e2be | 4px | "Trebuchet MS", "Segoe UI", sans-serif | "Cascadia Code", Consolas, monospace | dark; tightest muted-on-surface 6.32:1 |
| teenage_engineering_ui | README Colour Tokens: Chassis `#E4E4E2`, Recessed Well `#D6D6D3`, Instrument Glass `#111214`, Signal Orange `#F24E1E`, LED Green `#38C149` | #e4e4e2 | #d6d6d3 | #56585c | #111214 | #585a5e | #b03800 | #1f7a36 | 8px | Bahnschrift, "Segoe UI", sans-serif | Consolas, "Courier New", monospace | light; tightest muted-on-surface 4.74:1 |
| yumeroom_ui | README Colour Tokens: Canvas Cream `#F6F2EC`, Ink `#231718`, Sakura `#FF87AB`, Holo Cyan `#45E3FF`, Mint `#5EEAD4` | #f6f2ec | #fdf6e9 | #8a7c78 | #231718 | #6b5a5c | #c2185b | #0e7490 | 16px | "Trebuchet MS", "Comic Sans MS", sans-serif | "Lucida Console", Monaco, monospace | light; tightest border-on-background 3.60:1 |
| tape_deck_ui | README Colour Tokens: Chassis Void `#0e1013`, Deck Plate `#14171b`, Steel Border `#2b333d`, Champagne `#fde68a`, Emerald `#34d399`, Cream `#f5f5f4` | #0e1013 | #14171b | #5a6572 | #f5f5f4 | #a8a29e | #fde68a | #34d399 | 4px | "Trebuchet MS", "Segoe UI", sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.21:1 |
| blueprint_cad_ui | README Colour Tokens: Cyanotype Navy `#070e1c`, Panel Wash `#0b172a`, Drafting Cyan `#38bdf8`, Dim Line `#1e3a5f`, Blueprint Ink `#e0f2fe`, Tolerance Amber `#f59e0b` | #070e1c | #0b172a | #3b82f6 | #e0f2fe | #93c5fd | #38bdf8 | #f59e0b | 0 | "Segoe UI", system-ui, sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 5.24:1 |
| financial_audit_ui | README token table: Paper `#f8f9fa`, Panel `#ffffff`, Ink `#000000`, Evidence Yellow `#fff01f`, Countdown Orange `#ff5500`, Annotation Grey `#71717a` | #f8f9fa | #ffffff | #000000 | #000000 | #71717a | #000000 | #ff5500 | 0 | Bahnschrift, "Segoe UI", sans-serif | Consolas, "Courier New", monospace | light; tightest focus-on-background 3.04:1 |
| appliance_ui | README token table: Braun Charcoal `#121315`, Chassis Slate `#18191C`, Bone `#ECE9E2`, Panel Border `#333740`, Signal Orange `#FF5400`, Indicator Green `#10B981` | #121315 | #18191c | #5f6573 | #ece9e2 | #9aa0ab | #ff5400 | #10b981 | 2px | "Segoe UI", system-ui, sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.18:1 |
| executive_briefing_ui | README token table: Base Paper `#0D1317`, Panel `#12191F`, Border `#222D36`, Cream Ink `#F5F2EB`, Muted `#8E968F`, Copper `#D97736`, Emerald `#45B18A` | #0d1317 | #12191f | #556573 | #f5f2eb | #8e968f | #d97736 | #45b18a | 2px | Georgia, "Palatino Linotype", serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.11:1 |
| imperial_ui | README token table: Bridge Void `#040507`, Console Bezel `#12141A`, Console Edge `#222632`, Imperial Crimson `#FF1E38`, Indicator Teal `#3FE0D0`, Gunmetal Muted `#7D859B`, Imperial White `#E6EBF0` | #040507 | #12141a | #5a6275 | #e6ebf0 | #8b93a8 | #ff1e38 | #3fe0d0 | 2px | "Arial Narrow", Bahnschrift, sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.34:1 |
| telemetry_rack_ui | README Colour Tokens: Telemetry Pitch `#050806`, Surface `#111713`, Rack Border `#1C2820`, Phosphor Green `#00FF66`, Amber Alert `#FFB000`, Fault Red `#FF3344`, Dim Green `#4F6B58` | #050806 | #111713 | #5a7f66 | #00ff66 | #7fae8c | #ffb000 | #ff3344 | 0 | "Segoe UI", system-ui, sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 4.47:1 |
| irix_ui | README token table: Root Teal `#2D4852`, Motif Panel `#4A6874`, Bevel Light `#8EA8B3`, Amber `#F8CF48`, Cyan `#3FE0D0`, white text | #2d4852 | #4a6874 | #8ea8b3 | #ffffff | #dde9ef | #f8cf48 | #3fe0d0 | 0 | "Segoe UI", system-ui, sans-serif | Consolas, "Courier New", monospace | dark; tightest muted-on-surface 4.82:1 |
| plc_hmi_ui | README token table: Cabinet Void `#121417`, LCD Screen `#0B0F13`, HMI Yellow `#FFCC00`, Run Green `#00E676`, Data Cyan `#00E5FF`, Muted Steel `#7A889B` | #121417 | #0b0f13 | #586672 | #e8edf2 | #7a889b | #ffcc00 | #00e5ff | 6px | "Segoe UI", system-ui, sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.13:1 |
| stratcom_ui | README token table: War-Room Pitch `#06080A`, Surface `#11171F`, Grid Border `#1F2B3A`, Amber `#FFAA00`, Cyan `#00E5FF`, Muted Intel `#62778D` | #06080a | #11171f | #4d6680 | #d3e2ee | #7a90a5 | #ffaa00 | #00e5ff | 0 | Bahnschrift, "Segoe UI", sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.37:1 |
| rackmount_ui | README token table: Rack Void `#08090A`, Panel Steel `#14171A`, Bay Inset `#21262D`, VFD Phosphor `#00FF66`, Warning Amber `#FFAA00`, Silk Screen `#8B949E` | #08090a | #14171a | #5a636e | #c9d1d9 | #8b949e | #00ff66 | #ffaa00 | 2px | Bahnschrift, "Segoe UI", sans-serif | Consolas, "Courier New", monospace | dark; tightest border-on-background 3.27:1 |
| wipeout_ui | README token table: AGRC Red `#FF001E`, Console Black `#0B0C10`, Paper Canvas `#F7F9FB`, HUD Navy `#002244`; index.html is the light console | #f7f9fb | #ffffff | #0b0c10 | #0b0c10 | #4a5568 | #d1001a | #002244 | 0 | "Arial Narrow", Bahnschrift, sans-serif | Consolas, "Courier New", monospace | light; tightest accent-on-background 5.34:1 |
| cyberpunk_light_ui | README Colour Tokens: Console Grey `#cbced4`, Header Grey `#b9bcc4`, Panel Metal `#9da1a9`, Ink Black `#0f1013`, Hot Magenta `#e50058` | #cbced4 | #b9bcc4 | #626770 | #0f1013 | #2b2e34 | #a30040 | #0f1013 | 2px | "Segoe UI", system-ui, sans-serif | "Cascadia Code", Consolas, monospace | light; tightest accent-on-background 5.06:1 |

**Authoring notes.**
- Values were first read off each mockup (dominant hexes, CSS custom properties), its README Colour Tokens table and its manifest palette, then only adjusted (lightened/darkened) where the engine's measured contrast demanded it. No manifest palette was copied as a token set.
- `border` and `accentAlt` need 3:1 and `textMuted` needs 4.5:1 on BOTH `background` and `surface`; that is what drove most adjustments (e.g. `#332d47` hairlines could never pass, so they were raised to `#7a6f99` in the same violet family).
- `accent` and `label-on-accent` are the same symmetric pair; light themes are where vivid accents had to darken (e.g. `#FF87AB` -> `#c2185b`, `#e50058` -> `#a30040`, `#3B82C4` -> `#1d5fa8`).
- The light build of cyberpunk has only one saturated accent by design (README), so its `accentAlt` (the focus ring) is the ink black.

## Default Theme Rationale (D-02)

`defaultTheme` is **`imperial_ui`**. It is unmistakably dark (background `#040507`, relative luminance far below the 0.5 boundary), its primary text `#e6ebf0` is the brightest ink of any dark theme, and its crimson/teal indicator pair gives a legible, characterful first impression. `cyberpunk_ui` was the natural aesthetic candidate but it is the first manifest entry, which D-02 explicitly rules out; `imperial_ui` is order 14 and was chosen on merit, not by position.

## Task Commits

1. **Task 1: Evidence sweep and one theme end-to-end** - `334ce4c` (feat)
2. **Task 2: Author the remaining 20 themes in manifest order** - `ed95189` (feat)
3. **Task 3: Default theme, full engine gate and rationale table** - `05465d8` (feat)

**Plan metadata:** carried in this SUMMARY's own `docs(17-01)` commit.

## Files Created/Modified
- `themes.json` - 21 authored theme token sets (manifest order) + explicit `defaultTheme`.

## Decisions Made
- Default `imperial_ui` over the plan's suggested `cyberpunk_ui` because the latter is manifest entry 1 and D-02 forbids defaulting to the first entry.
- `metro_ui`, `teenage_engineering_ui`, `executive_briefing_ui`, `irix_ui` and `plc_hmi_ui` needed small value adjustments to clear contrast; every adjustment stayed in the mockup's own colour family.

## Deviations from Plan

None - plan executed exactly as written (with the D-02-compliant default choice the plan expressly allows).

## Issues Encountered
- The mockups use single-quoted `font-family` declarations, so the first evidence sweep missed them; a second sweep with a quote-tolerant pattern recovered the declared type stacks. No mockup file was touched.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- `themes.json` is ready for Plan 17-02's data-acceptance suite and, later, Phases 18-20.
- No blockers.

---
*Phase: 17-the-21-authored-theme-definitions*
*Completed: 2026-12-08*

## Self-Check: PASSED
