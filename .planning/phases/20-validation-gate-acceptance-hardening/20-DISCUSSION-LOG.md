# Phase 20: Validation Gate & Acceptance Hardening - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 20-Validation Gate & Acceptance Hardening
**Areas discussed:** Validate integration, Browser UAT & filmstrip, Determinism & successor pins, Byte regression proof (all delegated: "Choose recommended answers")

---

## Note on delegation

The user answered "Choose recommended answers", so OpenCode selected the research-recommended option for every area in a single pass (auto-mode semantics). Alternatives below are drawn from the research's decision tables.

---

## Validate integration

| Option | Description | Selected |
|--------|-------------|----------|
| Named error codes, no theme warnings | THEME-01..04 errors; contrast and corruption blocking | ✓ |
| Warn-level theme findings | Gaps as warnings | |
| Generate-only checks | validate not wired | |

**Resolution:** D-01/D-02.

---

## Browser UAT & filmstrip

| Option | Description | Selected |
|--------|-------------|----------|
| Filmstrip 3 themes + mandatory rows | Earliest frames sampled for default/light/dark; full mandatory matrix | ✓ |
| Filmstrip all 21 themes | Exhaustive, slow | |
| No filmstrip | Unit tests only | |

**Resolution:** D-03/D-04.

---

## Determinism & successor pins

| Option | Description | Selected |
|--------|-------------|----------|
| Strict successors, counts updated deliberately | 25→26, 23→24, other pins preserved; shuffled keys + CRLF/BOM pinned | ✓ |
| Relax pins to at-least | Weaker invariants | |
| Delete obsolete pins | Lost coverage | |

**Resolution:** D-05/D-06.

---

## Byte regression proof

| Option | Description | Selected |
|--------|-------------|----------|
| Committed SHA-256 baseline fixture | Baseline for the byte-identical set; index.html exception diff-confined | ✓ |
| One-off manual hash check | Not repeatable | |
| Full golden snapshot | Brittle and huge | |

**Resolution:** D-07.

---

## OpenCode's Discretion

- Fixture location/shape and future baseline refresh procedure
- Filmstrip frame-sampling mechanics
- Exact message wording and code ordering

## Deferred Ideas

- Contrast badges (THEME-15 v2)
- Live token editor (THEME-14 v2)
