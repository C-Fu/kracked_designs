# Phase 29: Shared Back-Link & Tap-Target Polish - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

The shared small links (back links and sibling chrome) on every generated page meet one margin spec and AA tap-target size, closing the carried UI-review advisories. Back links on `index.html`, `components.html`, `variants.html` and `theme-preview.html` share one margin/spacing spec with no user-agent margin drift, verified by computed styles in a browser. At 320 px every interactive link target meets WCAG 2.2 AA (24×24 CSS px), primary back links meet 44×44, and the flagged 36×18 px variants target and text-height links are measured fixed. No layout shift, overflow or content change: visual-only, `generate --check` green, only deliberate artifacts differ. The relevant UI-review checklist is re-run and carry-over advisories recorded as resolved with measurements.

Requirement: none (explicitly in-scope polish from the v1.1–v1.4 UI reviews). **UI hint: yes** → UI-SPEC required.

</domain>

## Implementation Decisions

- **D-01:** One shared back-link rule across page styles: the wrapper carries no UA margin (`margin: 0`) and spacing comes from the container padding only; the link itself gets `display: inline-flex; align-items: center; min-height: 44px; padding-inline: 4px` (44×44 for primary back links).
- **D-02:** Every other interactive link in shared chrome (card meta anchors, family variants anchors, drawer/theme-bar links, footer links) gets `min-height: 24px` via padding (inline-block/inline-flex), meeting 24×24 AA at 320 px; the flagged 36×18 variants anchor is measured ≥24 px tall afterwards.
- **D-03:** Visual-only: no text/label/structure changes, no horizontal overflow at 320 px, and only the artifacts whose CSS changed are regenerated; `generate --check` green.
- **D-04:** The UI-review checklist is re-run in a browser and each carried advisory (Phase 6/7/10/11/18/19 warnings about margins/tap targets) is recorded resolved or re-opened with measurements.

Discretion: which artifacts carry which shared rule (e.g. variants/components/theme-preview share `READER_CSS`-style constants), exact padding values ≥ AA, measurement method.

