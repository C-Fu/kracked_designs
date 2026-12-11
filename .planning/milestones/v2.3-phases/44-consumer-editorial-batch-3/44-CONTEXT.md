# Phase 44: Consumer/Editorial Batch (3) - Context

**Gathered:** 2026-12-11
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations)

<domain>
## Phase Boundary

Three consumer/editorial themes ship under the house floor, with their light-theme contrast proven, and are promoted atomically: `coffee_bar_ui`, `bookshop_ui`, `botanical_ui`. Each lands in its own atomic commit. No other theme is touched.

</domain>

<decisions>
## Implementation Decisions

### Per-theme Direction (research FEATURES.md Part 2)
- `coffee_bar_ui` — café menu & ordering: kraft paper, espresso brown, chalkboard specials.
- `bookshop_ui` — independent bookstore: serif shelf cards, paper textures, staff-picks wall.
- `botanical_ui` — plant-care app: sage green, botanical illustration, soft paper cards.

### House Floor (every theme)
- Single self-contained HTML (Tailwind v3 Play CDN + Google Fonts, inline CSS/JS), `data-component` hooks reconciled with the README CMP list, >=3 stateful behaviours, iframe-safe, 320px usable, zero console errors, no relative assets.
- 10-token `themes.json` set: zero-exemption 8-pair contrast, composited overlay gate, sparse identity-led effects within caps.
- House-format README.

### Promotion & Variety
- One atomic commit per theme (mockup + README + manifest + themes + planned drain + regenerated artifacts + pins); no renumbering.
- Variety matrix per theme; no two may share all five axes. All three are warm/light-leaning: differentiate on font pair, skeleton, radius and effects.
- Batch order: coffee_bar → bookshop → botanical.
- Light-theme contrast is the batch's defining risk: prove the 8-pair matrix and composited overlay gate with the engine's own math before promotion.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `abstract_brutalist_ui` (light editorial) and `watchmaker_ui` (ivory atelier) as light-theme precedents.
- `PROMOTION.md`, `catalog.mjs add`, `themes.json` engine.

### Established Patterns
- Generated artifacts committed; `generate --check`; baseline expected-red until Phase 46.

### Integration Points
- `mockups.json`, `themes.json`, `planned-themes.json`, regenerated artifacts and variants.

</code_context>

<specifics>
## Specific Ideas

- These are warm, tactile, human-scale interfaces: paper grain, ink, menus, shelves, leaves. Each needs one signature interaction (order builder, shelf browsing, plant care schedule).
- All controls stay real HTML controls with keyboard semantics.

</specifics>

<deferred>
## Deferred Ideas

- Retro/period batch (Phase 45).
- Byte-baseline re-record (Phase 46).

</deferred>
