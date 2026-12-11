# Phase 43: Hardware Instruments Batch (3) - Context

**Gathered:** 2026-12-10
**Status:** Ready for planning
**Mode:** Autonomous smart discuss (auto-accepted recommendations)

<domain>
## Phase Boundary

Three tactile hardware-instrument themes ship under the house floor and are promoted atomically: `synth_hardware_ui`, `drum_machine_ui`, `watchmaker_ui`. Each is authored, catalogued, themed and drained in its own atomic commit. No other theme is touched.

</domain>

<decisions>
## Implementation Decisions

### Per-theme Direction (research FEATURES.md Part 2)
- `synth_hardware_ui` — analog polysynth front panel: knob rows, patch bay, walnut cheeks on brushed aluminium.
- `drum_machine_ui` — TR-style step sequencer: rubber pads, LED steps, cream-and-red case.
- `watchmaker_ui` — horology atelier: guilloché dials, ivory paper, gold hairlines, movement diagrams.

### House Floor (every theme)
- Single self-contained HTML (Tailwind v3 Play CDN + Google Fonts, inline CSS/JS), `data-component` hooks reconciled with the README CMP list, >=3 stateful behaviours, iframe-safe, 320px usable, zero console errors, no relative assets.
- 10-token `themes.json` set: zero-exemption 8-pair contrast, composited overlay gate, sparse identity-led effects within caps.
- House-format README.

### Promotion & Variety
- One atomic commit per theme (mockup + README + manifest + themes + planned drain + regenerated artifacts + pins); no renumbering.
- Variety matrix per theme (light/dark intent, lead font pair, effect signature, layout skeleton, radius); no two may share all five axes.
- Batch order: synth_hardware → drum_machine → watchmaker.

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Phase 42 consoles plus `tape_deck_ui` (existing audio hardware) as precedents.
- `PROMOTION.md`, `catalog.mjs add`, `themes.json` engine.

### Established Patterns
- Generated artifacts committed; `generate --check`; baseline expected-red until Phase 46.

### Integration Points
- `mockups.json`, `themes.json`, `planned-themes.json`, regenerated artifacts and variants.

</code_context>

<specifics>
## Specific Ideas

- Hardware means physical affordances: knobs that rotate, stepped encoders, LED feedback, panel screws and labels; but every control must be a real HTML control with keyboard semantics, not a canvas-only drawing.
- Each theme needs a signature interaction the others lack (patch routing, step programming, balance-wheel inspection).

</specifics>

<deferred>
## Deferred Ideas

- Consumer/editorial and retro/period batches (Phases 44–45).
- Byte-baseline re-record (Phase 46).

</deferred>
