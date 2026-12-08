---
phase: 32
review: 32-REVIEW.md
titles: json
findings:
  - id: W-01
    severity: warning
    disposition: fixed
    title: "The motion duration clamp repeated the cap as a literal `2`"
  - id: IN-01
    severity: info
    disposition: deferred
    title: "The corner flag is demonstrated by the sample, not retrofitted onto the kit"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "The pause hook pauses the only animated overlay"
  - id: IN-03
    severity: info
    disposition: deferred
    title: "The atmosphere overlays tint in-flow content at z-index 1 by design"
  - id: IN-04
    severity: info
    disposition: deferred
    title: "KD_EFFECTS embeds a full display map per theme"
open: 0
total: 5
recorded: 2026-12-08T20:37:16Z
---

# Phase 32: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| W-01 | warning | fixed | `c828690`: the clamp now derives from `EFFECT_CAPS['motion.intensity'].maxHz`; the test re-derives it from the cap table |
| IN-01 | info | deferred | the UI-SPEC makes the corner sample the contract; `:where()` is intentionally weak against the kit's own radii |
| IN-02 | info | deferred | the hook is inert by design; Phase 35 owns the control and may widen the rule against this pin |
| IN-03 | info | deferred | caps + the accepted deviation are the mitigations; Phase 35's legibility validator is the arbiter |
| IN-04 | info | deferred | linear growth at 21 themes is acceptable; a compact encoding would trade away the one-assignment updater |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
