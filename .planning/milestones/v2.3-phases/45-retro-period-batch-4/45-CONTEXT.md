# Phase 45: Retro/Period Batch (4) - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations)

<domain>
## Phase Boundary

Four retro/period themes ship under the house floor and are promoted atomically: `system7_ui`, `evangelion_ui`, `steampunk_ui`, `art_deco_ui`. Each lands in its own atomic commit. No other theme is touched.

</domain>

<decisions>
## Implementation Decisions

### Per-theme Direction (research FEATURES.md Part 2)
- `system7_ui` — classic Macintosh System 7 desktop: platinum, pinstripes, icon grid, window chrome (draggable windows inside the iframe).
- `evangelion_ui` — NERV MAGI-style command interface: hazard orange/black, technical labels, mono type.
- `steampunk_ui` — Victorian brass & leather: gauge clusters, riveted panels, sepia ledger paper.
- `art_deco_ui` — Gatsby-era deco: gold hairlines, geometric fans, deep emerald/black, editorial display type.

### House Floor (every theme)
- Single self-contained HTML (Tailwind v3 Play CDN + Google Fonts, inline CSS/JS), `data-component` hooks reconciled with the README CMP list, >=3 stateful behaviours, iframe-safe, 320px usable, zero console errors, no relative assets.
- 10-token `themes.json` set: zero-exemption 8-pair contrast, composited overlay gate, sparse identity-led effects within caps.
- House-format README.

### Promotion & Variety
- One atomic commit per theme (mockup + README + manifest + themes + planned drain + regenerated artifacts + pins); no renumbering.
- Variety matrix per theme; no two may share all five axes.
- Batch order: system7 → evangelion → steampunk → art_deco.
- After this batch the planned shelf holds exactly 0 rows: the empty state becomes reachable in normal data (prove it renders honestly).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `irix_ui` (retro Unix workstation) as the retro-computing precedent; `first_order_ui`/`imperial_ui` for sci-fi command language; `abstract_brutalist_ui`/`watchmaker_ui` for light editorial.
- `PROMOTION.md`, `catalog.mjs add`, `themes.json` engine.

### Established Patterns
- Generated artifacts committed; `generate --check`; baseline expected-red until Phase 46.

### Integration Points
- `mockups.json`, `themes.json`, `planned-themes.json` (drains to empty), regenerated artifacts and variants.

</code_context>

<specifics>
## Specific Ideas

- system7 must honour its era: Chicago-like type, pinstripe title bars, zoom-box resize, menu bar with dropdown menus, desktop icons; pointer-drag inside an iframe is the known risk (keep click-to-focus and keyboard alternatives).
- evangelion's hazard language is typography-led: black/orange bands, warning stripes, dense technical annotation.
- steampunk is material-led: brass gradients via CSS, embossed leather, sepia ink; avoid image dependencies.
- art deco is geometry-led: fan motifs, thin gold rules, symmetry.

</specifics>

<deferred>
## Deferred Ideas

- Byte-baseline re-record and milestone acceptance (Phase 46).
- Post-milestone ideas (planned.json, reduced motion for effects) stay in v2 requirements.

</deferred>
