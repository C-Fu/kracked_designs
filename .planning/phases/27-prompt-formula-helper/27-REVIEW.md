---
phase: 27-prompt-formula-helper
reviewed: 2026-12-08T11:05:00+08:00
reviewer: "inline (executor) — no reviewer subagent is available in this runtime"
status: clean
findings:
  critical: 0
  warning: 1
  info: 4
  total: 5
---

# Phase 27 Code Review

**Scope:** the phase diff `d901313..bff716a` (scripts/lib/prompt.mjs, scripts/prompt.mjs, scripts/lib/prompt.test.mjs, README.md).

## Warning (fixed)

- **WR-01** `scripts/prompt.mjs` — `UsageError` thrown by `assemblePrompt` (empty `--subject`, empty `--preserve`) escaped the CLI's error mapping: stack trace on stderr and exit 1 instead of the documented `error: …` + USAGE and exit 2. Fixed in `bff716a` (shared `failUsage` path) with a CLI regression test.

## Info (noted, no action)

- **IN-01** `main().catch(...)` remains as the last-resort exit-1 path for unexpected (non-UsageError) throws; all user-input errors are handled earlier.
- **IN-02** `assemblePrompt` truthiness-tests `interactivity`/`componentSeparation` rather than requiring booleans; the CLI always passes booleans, so this is an internal-API nuance only.
- **IN-03** `assemblePrompt(null)` throws a TypeError (destructuring before validation), not a UsageError; unreachable from the CLI and from the tested call sites.
- **IN-04** PowerShell drops empty-string arguments, so `--subject ""` typed in PowerShell surfaces parseArgs' "argument missing" error rather than the assembly error; both paths exit 2 (the test uses `execFile`, which passes the empty string).

## Critical

None.
