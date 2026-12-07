# Phase 19: Theme Switcher Route & History - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 19-Theme Switcher Route & History
**Areas discussed:** Pre-paint mechanics, Select behaviour, Canonicalisation & guards, Proof strategy (all delegated: "Just pick the recommended answers")

---

## Note on delegation

After the grey-area list was presented, the user answered "Just pick the recommended answers". OpenCode therefore selected the research-recommended option for every area in a single pass, as `--auto` mode prescribes. The alternatives below are from the research's open-decision table.

---

## Pre-paint mechanics

| Option | Description | Selected |
|--------|-------------|----------|
| Head script before CSS | Render-blocking tiny script sets data-theme from hash; no history writes; try/catch | ✓ |
| Body-only script | Apply after paint: visible flash of default theme | |
| CSS-only | Impossible to read the hash in CSS | |

**Resolution:** Head script before CSS (D-01/D-02).

---

## Select behaviour

| Option | Description | Selected |
|--------|-------------|----------|
| Labelled, sticky, hidden-until-wired, noscript note | Sticky top select, stays hidden until script verifies wiring | ✓ |
| Always-visible select | Dead control with JS off | |
| Disabled select with JS off | Visible but inert | |

**Resolution:** D-03/D-04.

---

## Canonicalisation & guards

| Option | Description | Selected |
|--------|-------------|----------|
| Clean-URL canonicalisation on cold load only; guarded history | Invalid cold hash → replaceState to clean URL; popstate never writes; file:// guarded | ✓ |
| Leave invalid hash untouched | URL lies about the page | |
| Rewrite during popstate too | Mutates traversal history | |

**Resolution:** D-05/D-06/D-07.

---

## Proof strategy

| Option | Description | Selected |
|--------|-------------|----------|
| UAT matrix + script-text invariants | Browser rows + unit invariants; filmstrip in Phase 20 | ✓ |
| Unit invariants only | Cheap, misses first paint and real history | |
| Manual eyeballing | No regression protection | |

**Resolution:** D-08/D-09.

---

## OpenCode's Discretion

- Head-script allowlist embedding form
- Sticky styling within the UI-SPEC
- Exact replaceState URL form / noscript copy
- UAT harness details

## Deferred Ideas

- localStorage persistence (anti-feature)
- Live token editor (THEME-14 v2)
