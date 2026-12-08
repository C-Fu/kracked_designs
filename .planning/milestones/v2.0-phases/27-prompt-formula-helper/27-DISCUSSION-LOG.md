# Phase 27: Prompt-Formula Helper - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-08
**Phase:** 27-Prompt-Formula Helper
**Areas discussed:** all (delegated: "pick recommended options")

---

## Note on delegation

The user delegated every grey-area choice. OpenCode selected the recommended option per area in one pass and wrote CONTEXT.md directly.

## Alternatives considered

| Area | Chosen | Rejected alternatives |
|------|--------|-----------------------|
| Code layout | Pure `scripts/lib/prompt.mjs` + thin `scripts/prompt.mjs` CLI | Extending catalog.mjs; shell script |
| Input style | Flags (`--subject` required, `--density`, repeatable `--preserve`, opt-outs) | Positional args; TTY wizard (out of scope) |
| Fidelity | Reproduce README formula sentence-for-sentence, clause-traceable | Invented boilerplate; free-form paraphrase |
| Density | Mode described in the whether-clause as documented | Rewriting the formula per density |
| Docs | One usage example in root README next to the formula | No docs; separate manual |
| Determinism | Same options → identical bytes | Timestamps/variation |

## OpenCode's Discretion

Preserve-clause join, help layout, density emphasis detail, fixture organisation.

## Deferred Ideas

Interactive builder; machine-readable phrase table.
