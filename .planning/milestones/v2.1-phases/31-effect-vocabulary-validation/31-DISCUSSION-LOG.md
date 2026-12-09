# Phase 31: Effect Vocabulary & Validation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-09
**Phase:** 31-Effect Vocabulary & Validation
**Areas discussed:** Neutral defaults, Error contract, Pause hook reservation, Test shape

---

## Neutral defaults

| Option | Description | Selected |
|--------|-------------|----------|
| All-zero strengths, neutral enums | Strengths 0; box soft, corner sharp, motion pulse; `effects:{}` emits nothing | ✓ |
| Require enums, default strengths | Enums mandatory per present family | |
| All-or-nothing | All fields required once `effects` exists | |

**User's choice:** All-zero strengths, neutral enums

| Option | Description | Selected |
|--------|-------------|----------|
| Partial allowed, resolved complete | Partial object valid; resolved to complete shape | ✓ |
| Reject partial | Strictest, contradicts criterion 1 | |

**User's choice:** Partial allowed, resolved complete

---

## Error contract

| Option | Description | Selected |
|--------|-------------|----------|
| One code, detailed message | THEME-05-invalid-effect after THEME-04; message names theme+path+reason | ✓ |
| Per-family codes | THEME-05-invalid-box/crt/grain/motion | |
| Reuse THEME-01 | No new code | |

**User's choice:** One code, detailed message

| Option | Description | Selected |
|--------|-------------|----------|
| ThemeError {code,path,reason} | Structural fields; message is human form | ✓ |
| Message-only errors | Substring matching in tests | |
| Findings array | No exceptions | |

**User's choice:** ThemeError {code,path,reason}

---

## Pause hook reservation

| Option | Description | Selected |
|--------|-------------|----------|
| Reserve attribute + selector now | `data-reduce-effects` contract exported; control lands 32/35 | ✓ |
| Defer entirely to Phase 35 | No mention until shipped | |
| Ship control now | Artifact changes, out of inert scope | |

**User's choice:** Reserve attribute + selector now

---

## Test shape

| Option | Description | Selected |
|--------|-------------|----------|
| Tables driven by EFFECT_PATHS | Generated exhaustive table + enum/range/injection rows + determinism fixtures | ✓ |
| Hand-written per field | Explicit but skippable coverage | |
| Shape snapshot only | Default shape drift only | |

**User's choice:** Tables driven by EFFECT_PATHS

---

## OpenCode's Discretion

- Shared formatter reuse/canonicalisation details
- Internal EFFECT_SPEC/EFFECT_PATHS/EFFECT_DEFAULTS representation
- Injection canary list beyond required set
- Reserved selector constant location and later CSS-scan assertion

## Deferred Ideas

- Visible pause control + CSS honoring it (32/35)
- Real CRT curvature (EFFECT-07, v2)
