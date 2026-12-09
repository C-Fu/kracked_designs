# Phase 34: Author Effects for All 21 Themes - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 34-Author Effects for All 21 Themes
**Areas discussed:** Authoring method, Sparsity & duplicates, Baseline diff & UAT

---

## Authoring method

| Option | Description | Selected |
|--------|-------------|----------|
| README-led, one signature | Read README material language; one signature family + ≤2 supporting at low strength; rationale table | ✓ |
| Palette heuristics | Assign from palette alone | |
| Maximize variety | Random-ish differentiation | |

**User's choice:** README-led, one signature

| Option | Description | Selected |
|--------|-------------|----------|
| Subtle-by-default test | Strengths ≤ 0.6 enforced as data test | ✓ |
| Full range allowed | 0..1 permitted | |
| No rule | Judgement only | |

**User's choice:** Subtle-by-default test

---

## Sparsity & duplicates

| Option | Description | Selected |
|--------|-------------|----------|
| Data-driven sparsity gate | One signature, ≤3 active, ≥N zero themes, duplicate-vector failure naming both | ✓ |
| Review only | No automated checks | |
| Force all unique non-zero | Every theme non-zero unique | |

**User's choice:** Data-driven sparsity gate

---

## Baseline diff & UAT

| Option | Description | Selected |
|--------|-------------|----------|
| One reviewed re-record | Single recorder run; diff must name exactly 24 HTML artifacts | ✓ |
| Incremental re-records | Multiple baseline churns | |
| No re-record | Baseline stays red | |

**User's choice:** One reviewed re-record

| Option | Description | Selected |
|--------|-------------|----------|
| Full 21-theme browser sweep | All themes through the switcher with assertions | ✓ |
| Five-theme spot check | Representative subset | |

**User's choice:** Full 21-theme browser sweep

---

## OpenCode's Discretion

- Per-theme family assignment and strength values (with rationale table)
- Exact zero-theme minimum N and duplicate comparison details
- UAT harness details

## Deferred Ideas

- Legibility validator + pause control (Phase 35)
- Real CRT curvature (v2)
