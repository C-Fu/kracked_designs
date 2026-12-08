# Phase 28: Root Forward Link - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

A visitor starting at the root has an unmistakable forward path to `components.html` (and `components.json`), closing the v1.1 UI-review coexistence warning with measured evidence. From the root catalogue page with JavaScript disabled, `components.html` is reachable through a visible in-content link (measured anchors > 0 in the served HTML), not only the machine pointer in `catalogue.json`. Root `README.md` links `components.html` and `components.json`, so a GitHub reader has the same path without Pages. The coexistence warning is re-verified against the live page and recorded as resolved with before/after anchor counts. `index.html` is regenerated deliberately and `generate --check` is green; every other artifact is byte-identical.

Requirement: none (explicitly in-scope polish from the v1.1 UI review). **UI hint: yes** → UI-SPEC required.

</domain>

## Implementation Decisions

- **D-01:** Root `index.html` gains an unmistakable in-content pointer near the grid: a line after the card grid (before the seed note) reading e.g. `Browse the component index →` linking `components.html`, plus a compact `components.json` link for tooling. The existing hero nav links stay as-is (they are part of the path, but the measured fix is a second, content-level anchor set that cannot be mistaken for nav chrome).
- **D-02:** Root `README.md` gains a short "Machine-readable index" line linking `components.html` and `components.json` (relative links, GitHub-viewable).
- **D-03:** The UI-review coexistence warning is re-checked with the same measurement (anchors whose href/label references components) recorded before/after in the SUMMARY, and marked resolved.
- **D-04:** `index.html` (and README.md, which is not an artifact) change; every other generated artifact is byte-identical, `generate --check` green.

Discretion: exact pointer copy/styling within the root theme, placement details, measurement script shape.

