# Phase 42: Enterprise Consoles Batch (5) - Context

**Gathered:** 2026-12-10
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations)

<domain>
## Phase Boundary

Five enterprise control-room themes ship under the house floor and are promoted atomically: `mission_control_ui`, `nuclear_control_ui`, `air_traffic_ui`, `trading_terminal_ui`, `icu_monitor_ui`. Each is authored, catalogued, themed and drained from the planned file in its own atomic commit. No other theme is touched.

</domain>

<decisions>
## Implementation Decisions

### Per-theme Direction (from research FEATURES.md Part 2 and the concept briefs)
- `air_traffic_ui` — ATC radar scope: sweeping scope, paper flight strips, amber-on-black lists, dense split layout.
- `icu_monitor_ui` — bedside patient monitor: navy surfaces, ECG green, arterial red, waveform grids, alarm states.
- `mission_control_ui` — 1960s NASA flight director: CRT green, graph paper, plot strips, chunky toggles, warm paper accents.
- `nuclear_control_ui` — reactor mimic panel: illuminated pushbuttons, needle gauges, beige-and-graphite, warning annunciators.
- `trading_terminal_ui` — market-data workstation: amber/cyan quotes, dense tables, function-key strip, tickers.

### House Floor (every theme)
- One self-contained HTML file: Tailwind v3 Play CDN + Google Fonts, inline CSS/JS.
- `data-component` hooks on every major region, README CMP list reconciled 1:1.
- At least three stateful behaviours; iframe-safe (no `window.parent`, no `localStorage`, no history writes).
- Usable at 320–360px; zero console errors; no relative assets.
- 10-token `themes.json` set with zero-exemption 8-pair contrast, composited overlay gate, sparse identity-led effects within caps.
- House-format README: prompt blockquote, Visual & Material Translations table, CMP section.

### Promotion & Variety
- One atomic commit per theme across mockup + README + manifest + `themes.json` + planned drain + regenerated artifacts + pins.
- No renumbering of remaining planned rows.
- Variety is data, not vibes: each theme records light/dark intent, lead font pair, effect signature, layout skeleton and radius; no theme may share all five axes with another (the review checklist goes in each summary).
- Batch order: air_traffic → icu_monitor → mission_control → nuclear_control → trading_terminal (alternating warm/cool and light/dark intent to prevent sameness).

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `submarine_sonar_ui` (Phase 41) is the console precedent: dense dark enterprise layout, waterfall, contact list, control bank.
- `telemetry_rack_ui`, `plc_hmi_ui`, `stratcom_ui`, `imperial_ui` are existing enterprise references.
- `PROMOTION.md` + `catalog.mjs add` for the planned path; `themes.json` engine for tokens.

### Established Patterns
- Generated artifacts committed; `generate --check` drift gate; baseline expected-red until Phase 46.
- Pin sweeps with a file:line table; never delete an assertion.

### Integration Points
- `mockups.json`, `themes.json`, `planned-themes.json`, regenerated root artifacts and variants.

</code_context>

<specifics>
## Specific Ideas

- Each console must feel like a different instrument, not a recolour: different grid geometry, different control idioms (strips vs gauges vs keys vs waveforms), different motion.
- Canvas/rAF is allowed only where it earns its keep (scope sweep, waveform); always with a static fallback and reduced-motion pause.

</specifics>

<deferred>
## Deferred Ideas

- Hardware instruments, consumer/editorial and retro/period batches (Phases 43–45).
- Any byte-baseline re-record (Phase 46).

</deferred>
