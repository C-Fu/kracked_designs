# Phase 41: Pilot Pair — Seed + First Planned Promotion - Context

**Gathered:** 2026-12-10
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations)

<domain>
## Phase Boundary

Both promotion paths are proven once end to end: `abstract_brutalist_ui` moves seed → live, and `submarine_sonar_ui` moves planned → authored → live → drained. Each is one atomic commit across mockup + README + manifest + `themes.json` + planned drain + regenerated artifacts. No other theme is touched.

</domain>

<decisions>
## Implementation Decisions

### Pilot Pair Scope & Order
- The pair is the existing seed `abstract_brutalist_ui` plus the first planned theme `submarine_sonar_ui`.
- Order: seed first (shorter path: status/pages flip + README + tokens), then sonar (full authoring). Both must land in this phase.
- `abstract_brutalist_ui` density flips `enterprise` → `consumer`: the type-led poster with generous negative space reads editorial, and density only affects the badge and filter.
- Its mockup is authored from the committed reference (`abstract_brutalist_ui/references/abstract-teal-poster.jpg`): teal-and-coral abstract poster → brutalist editorial UI.

### House Floor (both themes)
- One self-contained HTML file: Tailwind v3 Play CDN + Google Fonts, inline CSS/JS.
- `data-component` hooks on every major region; a reconciled CMP list in the README.
- At least three stateful behaviours each; iframe-safe (no `window.parent`, no `localStorage`, no history writes).
- Usable at 320–360px; zero console errors.
- 10-token `themes.json` set per theme, zero-exemption 8-pair contrast, sparse identity-led effects within caps.
- House-format README: prompt blockquote, Visual & Material Translations table, CMP section.

### Promotion Mechanics
- Seed path: `node scripts/catalog.mjs add --folder abstract_brutalist_ui --page index.html` (variant mode), then fill README, theme tokens and effects, regenerate, validate.
- Planned path: follow `PROMOTION.md` exactly (scaffold → author → manifest add → themes entry → planned drain → validate → generate).
- After each promotion: `validate --strict`, `generate`, `generate --check`, full suite.
- Variety: the two pilots must differ in density, light/dark intent, lead font pair, effect signature and layout skeleton; record the checklist in the phase summary.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `PROMOTION.md` and `planned.mjs` (Phase 39/40) define the exact promotion + drain contract.
- `scripts/catalog.mjs add/scaffold` authoring CLI; `themes.json` engine; `mockups.json` manifest.
- The existing 21 mockups are the house-format reference (e.g. `gundam_ui`, `telemetry_rack_ui`, `irix_ui`).

### Established Patterns
- Mockup HTML is normally frozen; new mockups are authored fresh, never retro-edited.
- Generated artifacts are committed; `generate --check` is the drift gate.
- Byte baseline stays expected-red until Phase 46.

### Integration Points
- `mockups.json` seed entry becomes live; `planned-themes.json` row 1 drains.
- `themes.json` grows 21 → 23; `theme-preview.html`, variants pages and JSON envelopes regenerate.

</code_context>

<specifics>
## Specific Ideas

- Sonar console direction: green waterfall, amber bearing readout, brass depth gauges, dense enterprise layout; interactions = sweep animation, contact selection, range/ping controls, depth readout.
- Abstract brutalist direction: oversized type, teal/coral blocks, paper texture; interactions = type-scale control, poster variant switch, grid toggle.

</specifics>

<deferred>
## Deferred Ideas

- The remaining 15 themes (Phases 42–45).
- Any byte-baseline re-record (Phase 46).

</deferred>
