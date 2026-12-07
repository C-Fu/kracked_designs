# Phase 17: The 21 Authored Theme Definitions - Context

**Gathered:** 2026-12-07
**Status:** Ready for planning

<domain>
## Phase Boundary

Root `themes.json` defines all 21 live themes with exactly the 10 tokens each plus an explicit `defaultTheme`, every value passing the engine's grammars and the contrast matrix settled in Phase 16. The file defines exactly the 21 previewable themes (`status !== 'seed' && pages.length > 0`), keyed by folder, ordered by the manifest. Every theme passes shape, coverage and contrast checks with no unnamed exemption; light and dark are both represented with real radius and font-family spread. A copy with one token removed/added/corrupted, or a theme/manifest set mismatch, fails with a finding naming the theme + token or the key.

Requirement in scope: THEME-08 (.planning/REQUIREMENTS.md). Depends on Phase 16 (schema, grammars, contrast matrix). No UI hint (data + engine validation only; the visual review is Phase 18's kit and Phase 20's UAT). Cross-cutting: values authored by eye from each mockup's real palette/README/type stack, never derived mechanically from the 4–5-colour manifest palette; local font stacks with generic fallbacks only; no mockup HTML edited.

</domain>

<decisions>
## Implementation Decisions

### Authoring method
- **D-01:** Per theme, read its mockup HTML (frozen, read-only) + its README design-language section + its `mockups.json` palette, then hand-pick: `background` from the mockup's dominant void/canvas colour; `surface` from its panel colour; `text`/`textMuted` from its text colours; `accent`/`accentAlt` from its two most-used accents; `radius` from observed corner shapes; `fontSans`/`fontMono` from its declared type stack (local families only, generic fallback). Rationale per theme goes in the plan SUMMARY table (JSON has no comments), never into the data file.

### Default theme
- **D-02:** `defaultTheme` is an explicit strong, legible, dark, high-contrast pick chosen by the author (e.g. `gundam_ui` or `cyberpunk_ui`) — not the first manifest entry, not a computed "highest contrast" theme. The select lists themes in manifest order regardless of which is default; a cold no-hash load shows the default.

### Review surface
- **D-03:** Phase 17 acceptance is engine validation plus a per-theme rationale table (mockup source → token choices) in the plan SUMMARY. Visual review happens later: Phase 18's token strip and Phase 20's browser UAT. No contact-sheet artifact, temporary or committed.

### Spread criteria
- **D-04:** A quantified spread gate ships as data in tests: ≥1 light theme (by background luminance) alongside multiple dark; ≥3 distinct radius values; ≥3 distinct `fontSans` families; ≥2 distinct `fontMono` families. Collapse toward near-duplicates fails with a named finding. (Not per-theme uniqueness — genuinely similar themes may share values.)

### OpenCode's Discretion
- Exact light-theme set and the luminance boundary already defined by the engine (Phase 16 D-?/discretion).
- Which theme is default within D-02's constraints (author picks a legible dark one and states it).
- Per-theme token values themselves (authoring judgement; evidence = mockup + README + palette).
- JSON file layout details (top-level keys, per-theme object shape beyond `tokens`) follow Phase 16's loader contract.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 17 — goal, success criteria 1–3, cross-cutting constraints
- `.planning/REQUIREMENTS.md` — THEME-08 text (and THEME-09's engine contract it must satisfy)
- `.planning/phases/16-theme-engine-token-contract/16-CONTEXT.md` (+ its shipped implementation once executed) — token schema, grammars, MATRIX, exemptions, spread-relevant exports
- `.planning/research/SUMMARY.md` / `FEATURES.md` / `PITFALLS.md` — token authoring rules, contrast matrix before authoring, font strategy (local stacks), near-duplicate risk
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- `scripts/lib/themes.mjs` (Phase 16 output) — validator/loader the authored file must pass
- `mockups.json` — 22 entries; the 21 live theme folders/order/palettes/titles
- `<folder>/index.html` mockups (frozen, read-only) + `<folder>/README.md` design-language sections + root `README.md` type-stack references
- `scripts/lib/manifest.mjs` — POSIX path rules and entry shape

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `mockups.json` palette arrays (4–5 hexes per theme): starting evidence, not the answer (D-01).
- README design-language sections: stated colour/material intent per theme.
- Phase 16 engine: the gate this file must pass (shape, grammars, contrast, spread).

### Established Patterns
- Authored sources are committed and reviewed; generated artifacts derive from them (`themes.json` is authored, `theme-preview.html` is generated).
- Honest data over mechanical derivation: hand-picked tokens with a rationale table beat palette-derived near-duplicates.
- Local font stacks only (no webfonts) across the whole milestone.

### Integration Points
- `themes.json` is loaded by the engine's async loader and consumed by Phases 18–20.
- Manifest set equality: exactly the 21 live folders; seed absent.

</code_context>

<specifics>
## Specific Ideas

- The rationale table is the reviewable proof of D-01: one row per theme (mockup source evidence → chosen tokens), so a reviewer can challenge a choice without opening 21 HTML files.
- The spread gate is deliberately quantified so "21 near-duplicates" is a test failure, not a taste debate.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope. (A contact-sheet artifact and live token editor are THEME-14/v2 at most.)

</deferred>

---

*Phase: 17-The 21 Authored Theme Definitions*
*Context gathered: 2026-12-07*
