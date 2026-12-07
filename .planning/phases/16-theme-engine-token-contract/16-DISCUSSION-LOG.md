# Phase 16: Theme Engine & Token Contract - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 16-Theme Engine & Token Contract
**Areas discussed:** Contrast matrix

---

## Contrast matrix

| Option | Description | Selected |
|--------|-------------|----------|
| Kit-usage matrix | Exactly the pairs the kit uses, exported MATRIX + bidirectional kit test | ✓ |
| Minimal 3 pairs | text/bg, muted/bg, accent/bg only | |
| All pairs | Every token against every other | |

**User's choice:** Kit-usage matrix

| Option | Description | Selected |
|--------|-------------|----------|
| Per-role WCAG | 4.5 body text, 3 large/UI/focus per pair role | ✓ |
| Uniform 4.5 | One threshold everywhere | |
| Uniform 3 | Lenient single threshold | |

**User's choice:** Per-role WCAG

| Option | Description | Selected |
|--------|-------------|----------|
| Named measured, stale errors | Exemption = theme+pair+reason+measured ratio; stale exemption is an error | ✓ |
| Named, no staleness check | Reason only | |
| No exemptions | All pairs must pass | |

**User's choice:** Named measured, stale errors

---

## OpenCode's Discretion

- Radius cap, font-stack rules, hex case policy, trimming
- Error model and exact export names beyond the required four
- Fixture layout and shuffled-key determinism test
- `--kd-*` name derivation, color-scheme threshold, `:root` fallback source

## Deferred Ideas

None raised.
