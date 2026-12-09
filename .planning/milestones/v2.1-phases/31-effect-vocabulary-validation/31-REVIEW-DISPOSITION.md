---
phase: 31
review: 31-REVIEW.md
titles: json
findings:
  - id: IN-01
    severity: info
    disposition: deferred
    title: "An authored unknown key reaches only the finding message, not any CSS"
  - id: IN-02
    severity: info
    disposition: deferred
    title: "`resolveEffects` re-applies `round2` to strengths validation already canonicalised"
  - id: IN-03
    severity: info
    disposition: deferred
    title: "The pause selector is a reserved contract with no consumer yet"
open: 0
total: 3
recorded: 2026-12-08T19:18:48Z
---

# Phase 31: Code Review Disposition

| Finding | Severity | Disposition | Source |
|---------|----------|-------------|--------|
| IN-01 | info | deferred | the message surface is CLI/JSON only; escape at any future HTML surface instead of weakening the named path |
| IN-02 | info | deferred | deliberate: resolution speaks the shared formatter, not the validator's precision rule |
| IN-03 | info | deferred | the pause contract is reserved by D-05; Phase 32/35 wires the consumer against this pin |

Dispositions: `open` (recorded, not yet triaged), `fixed`, `skipped`, `deferred`.
Set `deferred` by hand and put the reason in the Source cell; both are preserved. A `|` in the reason is kept as prose and escaped on the next run.
