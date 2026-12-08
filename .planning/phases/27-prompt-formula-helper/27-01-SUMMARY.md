---
phase: 27-prompt-formula-helper
plan: 01
subsystem: tooling
tags: [node, esm, cli, parse-args, prompt-formula]

requires: []
provides:
  - "scripts/lib/prompt.mjs: pure prompt assembly (assemblePrompt, parsePromptArgs, UsageError, USAGE, defaults)"
  - "scripts/prompt.mjs: strict parseArgs CLI with --help and exit-2 usage errors"
  - "scripts/lib/prompt.test.mjs: 22 unit/CLI/drift tests"
  - "README.md: one usage example next to the prompt formula"
affects: []

actuals:
  tokens: 4503
  tasks: 3
  commits: 4

tech-stack:
  added: []
  patterns:
    - "Pure module + thin CLI split: logic in scripts/lib/prompt.mjs, argv/stdio only in scripts/prompt.mjs"
    - "UsageError -> stderr message + USAGE, exit 2; unexpected errors -> main().catch, exit 1"
    - "README drift test pins the documented example output to assemblePrompt"

key-files:
  created:
    - scripts/lib/prompt.mjs
    - scripts/prompt.mjs
    - scripts/lib/prompt.test.mjs
  modified:
    - README.md

key-decisions:
  - "Frozen template: README frame ('a one page html mockup') plus the full whether-clause; density selects which mode carries its parenthetical"
  - "Missing --subject and every UsageError exit 2; unknown flags and positionals are parseArgs strict errors"
  - "README example kept even though the root README is baked into index.html, so generate --check reports index.html stale; regenerating it is out of scope (no generated artifact changes)"

requirements-completed: [WORK-12]

coverage:
  - id: D1
    description: "Pure assembly module exporting the six documented symbols with deterministic output"
    requirement: WORK-12
    verification:
      - kind: unit
        ref: "scripts/lib/prompt.test.mjs#assembly: golden default prompt is byte-exact"
        status: pass
    human_judgment: false
  - id: D2
    description: "Thin strict-parseArgs CLI: --help, exit-2 usage errors, single-line prompt on stdout"
    requirement: WORK-12
    verification:
      - kind: integration
        ref: "scripts/lib/prompt.test.mjs#cli: valid invocation prints the golden line plus one newline"
        status: pass
    human_judgment: false
  - id: D3
    description: "README documents the helper with a drift-pinned usage example"
    requirement: WORK-12
    verification:
      - kind: unit
        ref: "scripts/lib/prompt.test.mjs#drift: README example output and core phrase-table clauses match the module"
        status: pass
    human_judgment: false
  - id: D4
    description: "No generated artifact changes; generate --check stays green"
    verification:
      - kind: other
        ref: "node scripts/catalog.mjs generate --check"
        status: fail
    human_judgment: true
    rationale: "The root README is baked into index.html, so the required README example makes generate --check report index.html stale. Fixing it means regenerating index.html, which the plan forbids; the conflict needs an author decision."

duration: 8min
completed: 2026-12-08
status: complete
---

# Phase 27 Plan 01: Prompt-Formula Helper Summary

**Stock-Node prompt-formula helper: pure assembly module, strict-parseArgs CLI, 22 node:test cases, and a README example pinned by a drift test**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-08T10:54:50+08:00
- **Completed:** 2026-12-08T11:02:48+08:00
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- `scripts/lib/prompt.mjs`: pure, deterministic assembly (README frame + full whether-clause, density selects the described mode, repeatable preserve clauses joined with `, `, four-case interactivity/separation tail) exporting exactly `UsageError`, `parsePromptArgs`, `assemblePrompt`, `USAGE`, `DEFAULT_DENSITY`, `DEFAULT_PRESERVE_CLAUSES`.
- `scripts/prompt.mjs`: thin CLI on `node:util` `parseArgs` (strict), `--help` documenting every flag, every `UsageError` mapped to USAGE on stderr and exit 2, prompt on stdout otherwise.
- `scripts/lib/prompt.test.mjs`: 22 tests covering parsing defaults/repeats/opt-outs/invalid values, byte-exact golden and dial variants, the four tail cases, determinism, invalid assembly inputs, CLI exit codes/streams and README drift.
- `README.md`: one helper mention and one fenced usage example (command + exact consumer output) next to the formula.

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer — pure assembly module + thin CLI** - `d901313` (feat)
2. **Task 2: full test matrix** - `3734df1` (test)
3. **Task 3: README usage example, drift test, gate** - `6c1b80d` (docs)
4. **Code-review fix: assembly UsageError exits 2** - `bff716a` (fix)

## Files Created/Modified
- `scripts/lib/prompt.mjs` - clause constants, `UsageError`, `USAGE`, `parsePromptArgs`, `assemblePrompt`
- `scripts/prompt.mjs` - CLI: parse, help, assemble, print; usage errors to stderr + exit 2
- `scripts/lib/prompt.test.mjs` - 22 unit/CLI/drift tests
- `README.md` - helper mention and one usage example after the formula blockquote

## Decisions Made
- Frozen formula per 27-RESEARCH.md: README's `a one page html mockup` frame wins over PROJECT.md's `interactive html mockup`, while D-03's full whether-clause is kept; density only decides which named mode carries its parenthetical.
- `DENSITIES` is imported from `scripts/lib/manifest.mjs` rather than duplicated.
- The README example is committed as required by D-05; `index.html` is deliberately not regenerated (see Issues Encountered).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `main().catch` crashed on a synchronous main**
- **Found during:** Task 1 (first CLI run)
- **Issue:** `main()` returned `undefined`, so `main().catch(...)` threw `TypeError: Cannot read properties of undefined (reading 'catch')` after the prompt was printed (exit 1).
- **Fix:** made `main` async so the house `main().catch` error tail works as specified.
- **Files modified:** scripts/prompt.mjs
- **Verification:** CLI golden run prints the line and exits 0; --help exits 0.
- **Committed in:** d901313 (Task 1)

**2. [Rule 1 - Bug] Assembly usage errors escaped as an exit-1 stack trace**
- **Found during:** Code-review gate
- **Issue:** `--subject ""` (or an empty `--preserve`) threw `UsageError` from `assemblePrompt` outside the CLI's error mapping, printing a stack trace and exiting 1 instead of the documented exit 2 + USAGE.
- **Fix:** mapped `UsageError` from the assembly call through the same `failUsage` path; added a CLI test asserting exit 2.
- **Files modified:** scripts/prompt.mjs, scripts/lib/prompt.test.mjs
- **Verification:** `node --test scripts/lib/prompt.test.mjs` green (22/22).
- **Committed in:** bff716a

---

**Total deviations:** 2 auto-fixed (2 bugs)
**Impact on plan:** Both fixes are required for the documented exit-code contract; no scope creep.

## Issues Encountered
- **README vs `generate --check` (plan-level conflict):** the root README is baked verbatim into `index.html`, so the required README example makes `generate --check` report `index.html` stale. Regenerating it would be a generated-artifact change the plan explicitly forbids, so `index.html` was left untouched and the gate stays red by exactly that one artifact. Resolution needs an author decision: regenerate `index.html` (one artifact diff) or drop the README example.
- The working tree carried another session's uncommitted edits during execution (`.planning/state.json`, `scripts/lib/theme-preview*`, `scripts/lib/themes.mjs`); they were never staged and were not part of this plan's diff.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Helper, CLI and tests are complete and green; the only open item is the README/index.html artifact conflict above.
- STATE.md/ROADMAP.md were intentionally not updated in this run (`--no-transition`): the orchestrator owns the lifecycle writes.

---
*Phase: 27-prompt-formula-helper*
*Completed: 2026-12-08*
