# Phase 27: Prompt-Formula Helper - Research

**Researched:** 2026-12-08
**Domain:** Stock-Node CLI + pure prompt-assembly module (zero dependencies)
**Confidence:** HIGH (all claims resolved from the repo; no external library involved)

## Summary

Phase 27 is a small, self-contained authoring tool: a pure `scripts/lib/prompt.mjs` module assembles a
mockup-authoring prompt from the clauses documented in the root `README.md`, and a thin
`scripts/prompt.mjs` CLI exposes it through `node:util` `parseArgs` (strict), `--help`, and a clear
usage-error exit. The only real design risk is **formula fidelity**: the repo documents the formula in
two places with different wording, so research has to reconcile them before the planner freezes a
template.

The two documented variants are:

- Root `README.md` line 67 (the phrase table's own template):
  `Generate a one page html mockup for <subject>, <density>, <preserve what>, with <interactivity>, and clear separation between UI components for AI reference.`
- `.planning/PROJECT.md` line 79 (the "authoring prompt formula (productive template)", quoted again in
  `27-CONTEXT.md` D-03):
  `Generate an interactive html mockup for <subject>, whether it's personal/consumer/home (lots of negative spacing) or enterprise (packed with information, no negative space). Preserve <colour/style/everything else necessary> to show UI components. Have some interactivity, and clear separation between UI components for AI reference.`

They agree on the core clauses (one-page html mockup, subject, density description, preserve,
interactivity, component separation for AI reference) and disagree on the frame wording
("one page" vs "interactive"; density placeholder vs full whether-clause; "negative spacing" vs
"negative space"). The phase input names the **root README phrase table/formula as the assembly
source of truth**, and `27-CONTEXT.md` D-03 says the output must reproduce the README formula's
sentence structure with every clause traceable to the table, while keeping the whether-clause.
The frozen resolution below satisfies both: it keeps D-03's full whether-clause (density selects
which mode is described) and uses the README table's exact vocabulary for every fixed clause.

**Primary recommendation:** One plan, one wave, three tasks (tracer → flag surface → docs/drift
gate). Pure module + thin CLI + `node:test` suite; no new dependencies, no generated artifact
changes, no mockup edits.

## User Constraints (from 27-CONTEXT.md)

### Locked decisions (D-01..D-05)

- **D-01:** Logic lives in a pure module `scripts/lib/prompt.mjs` exporting `assemblePrompt(options)`
  (+ option parsing helper), with a thin CLI `scripts/prompt.mjs` built on `node:util` `parseArgs`
  and built-ins only. Tests in `scripts/lib/prompt.test.mjs` (existing suite conventions).
- **D-02:** Flags: `--subject <text>` (required), `--density consumer|enterprise` (default
  `enterprise`), `--preserve <clause>` (repeatable; default `colour/style/everything else necessary`),
  `--no-interactivity` and `--no-component-separation` opt-outs (interactivity and AI-reference
  separation default on), `--help`. Unknown flags are usage errors (exit 2); a missing `--subject`
  is a clear message + non-zero exit.
- **D-03:** Output reproduces the README formula's sentence structure exactly, each clause traceable
  to the phrase table. Density selects the described mode (the full whether-clause stays). Preserve
  clauses join in given order. Interactivity/component sentences are omitted only when opted out.
  No invented boilerplate.
- **D-04:** Output is a single line, stable and deterministic: same options → identical bytes;
  no dates, no locale.
- **D-05:** Root `README.md` documents the helper next to the formula with one usage example
  (`node scripts/prompt.mjs --subject "..." --density consumer`), committed with the phase.

### OpenCode's Discretion (frozen by this research)

- Preserve-clause join and default wording → §Frozen design.
- Help-text layout → §Frozen design.
- Density emphasis detail → §Formula reconciliation + §Frozen design.
- Test fixture organisation → §Test matrix.

### Deferred Ideas

- Interactive prompt builder / TTY wizard (out of scope per authoring conventions).
- Assembling from a machine-readable phrase table instead of the README prose.

## Project Constraints (from AGENTS.md)

- Zero npm dependencies; stock Node.js ESM (`scripts/lib/*.mjs` + thin `scripts/*.mjs`), built-ins only.
- No mockup HTML may be edited; planning/tooling changes must not touch `mockups.json` or generated
  artifacts (`generate --check` must stay green).
- Deterministic output, no dates/locale; `localeCompare` is avoided in this repo (code-unit ordering).
- PowerShell 5.1 is a first-class shell: single-line output, no TTY dependence, no shell-quoting-sensitive
  required syntax.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|---|---|---|---|
| Prompt assembly (clause selection/joining) | Pure library (`scripts/lib/prompt.mjs`) | — | No I/O, no env, trivially unit-testable (D-01). |
| Flag parsing, `--help`, exit codes | CLI process (`scripts/prompt.mjs`) | `parseArgs` builtin | The only place that reads `process.argv` / writes stdout/stderr (D-02). |
| Formula source of truth | Root `README.md` phrase table | `.planning/PROJECT.md` productive template | README is named the assembly source; PROJECT supplies the whether-clause D-03 keeps. |
| Drift protection | `node:test` suite | README | A test pins the golden output and asserts the fixed clauses still exist in README. |

## Standard Stack

No new dependencies. Everything is already in the repo/runtime:

### Core

| Library / module | Version | Purpose | Why standard here |
|---|---|---|---|
| Node.js | local `v26.13.1` [VERIFIED: `node --version`]; floor 18 per STACK | Runtime | Project floor is Node 18; `parseArgs` is stable from 18.11. |
| `node:util` `parseArgs` | builtin | Strict flag parsing (`strict: true`, `multiple: true` for `--preserve`) | Same pattern as `scripts/catalog.mjs` lines 148–184 and `scripts/reorganize.mjs` lines 43–57. |
| `node:test` + `node:assert/strict` | builtin | Unit + CLI tests | Existing suite convention (`scripts/lib/moves.test.mjs` etc.). |
| `node:child_process` `execFile` (tests only) | builtin | Spawn the CLI for exit-code/stdout assertions | Same helper pattern as `moves.test.mjs` lines 23–25 (promisify + capture non-zero). |
| `scripts/lib/manifest.mjs` `DENSITIES` | repo | The `consumer|enterprise` enum | Single source of truth already exported at line 16 — do not duplicate the array. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|---|---|---|
| `parseArgs` strict | Hand-rolled argv scan | Rejected: loses exit-2 discipline and the house pattern. |
| Pure module + thin CLI | Extending `scripts/catalog.mjs` | Rejected by D-01: the helper is not catalogue tooling and would bloat an already large CLI. |
| `node:test` | Any npm test runner | Rejected: zero-dependency constraint. |

## Formula Reconciliation (the one real decision)

The inputs disagree in wording, not intent. Frozen resolution:

1. **Frame:** use the README table's own first clause `a one page html mockup` (not `interactive html
   mockup`). "Interactive" is a separate table row (`have some interactivity`) and would duplicate the
   tail clause; "one page" is a distinct constraint the table documents.
2. **Density:** keep D-03's full whether-clause `whether it's personal/consumer/home (...) or
   enterprise (...)`; the density dial selects **which mode carries its parenthetical description**
   (the other mode stays named, undescribed). This is the literal reading of "density selects the
   described mode (the full whether-clause stays)" and the only one where the dial does something
   without rewriting the formula.
3. **Density vocabulary:** README table rows win over PROJECT's typo: `lots of negative space` and
   `packed with information, no negative space` (the enterprise wording combines the table's
   "absence of negative space" row with its documented effect "Packed, information-first").
4. **Preserve:** D-02's locked default `colour/style/everything else necessary`; the sentence keeps
   PROJECT's documented tail `to show UI components` (also verbatim in `gundam_ui/README.md` line 9).
5. **Tail:** `Have some interactivity, and clear separation between UI components for AI reference.`
   (README rows verbatim), with a four-case table for the opt-outs.

Every fixed clause maps to a README table row or a documented prompt; nothing is invented. The
golden test pins the exact result so the reconciliation cannot silently drift.

## Frozen Design

### `scripts/lib/prompt.mjs` (pure, no I/O)

Exports:

- `DEFAULT_DENSITY = 'enterprise'`
- `DEFAULT_PRESERVE_CLAUSES = ['colour/style/everything else necessary']`
- `UsageError` — `class UsageError extends Error` (usage errors map to exit 2).
- `parsePromptArgs(argv)` → `{ help: true }` or `{ help: false, options }`; wraps `parseArgs` with
  `{ strict: true }` and the D-02 option spec; throws `UsageError` on unknown flag, positional,
  invalid `--density`, or missing `--subject`.
- `assemblePrompt(options)` → the single-line prompt; throws `UsageError` on invalid input
  (defence in depth; the CLI already validates).
- `USAGE` — the help text shared by `--help` and the CLI's error path.

Assembly (exact template, one line):

```
Generate a one page html mockup for {subject}, whether it's personal/consumer/home{lots} or enterprise{packed}. Preserve {preserve} to show UI components. {tail}
```

- `{subject}` = trimmed subject; must be non-empty and contain no `\r`/`\n`.
- `{lots}` = ` (lots of negative space)` iff `density === 'consumer'`, else empty.
- `{packed}` = ` (packed with information, no negative space)` iff `density === 'enterprise'`, else empty.
- `{preserve}` = clauses trimmed and joined with `, ` (default is the one D-02 clause; a clause must be
  non-empty and single-line).
- `{tail}` case table:

| interactivity | separation | tail |
|---|---|---|
| on | on | `Have some interactivity, and clear separation between UI components for AI reference.` |
| on | off | `Have some interactivity.` |
| off | on | `Have clear separation between UI components for AI reference.` |
| off | off | *(omitted, including the preceding space)* |

Golden default (`--subject "a sleep tracker"`):

```
Generate a one page html mockup for a sleep tracker, whether it's personal/consumer/home or enterprise (packed with information, no negative space). Preserve colour/style/everything else necessary to show UI components. Have some interactivity, and clear separation between UI components for AI reference.
```

### `scripts/prompt.mjs` (thin CLI)

- `parseArgs` strict via `parsePromptArgs(process.argv.slice(2))`.
- `--help`/`-h` → print `USAGE`, exit 0 (even when `--subject` is absent).
- Success → `console.log(assemblePrompt(options))` (single line + trailing newline).
- `UsageError` → `error: {message}` + blank line + `USAGE` on stderr, exit code 2.
- Any other throw propagates to a `main().catch` that prints the stack and sets exit 1 (house pattern,
  `catalog.mjs` lines 442–445) — never reached for user input.
- `USAGE` documents every flag: `--subject`, `--density`, `--preserve`, `--no-interactivity`,
  `--no-component-separation`, `-h/--help`, with the `consumer|enterprise` values, defaults, and the
  exit-code contract (0 ok / 2 usage).

## Architecture Patterns

### Data flow

```text
process.argv
   │
   ▼
scripts/prompt.mjs ── parsePromptArgs (parseArgs strict) ──▶ options {subject, density, preserve[], interactivity, componentSeparation}
   │                                   │
   │ UsageError ──▶ stderr + USAGE, exit 2
   ▼
scripts/lib/prompt.mjs assemblePrompt(options) ──▶ single-line prompt ──▶ stdout
```

### Pattern: pure module + thin CLI

`scripts/lib/*.mjs` holds all logic and exports functions/constants; the CLI only parses, calls,
prints, and maps errors to exit codes. Follow `scripts/catalog.mjs` (USAGE constant, `parseArgs`
strict, typed error → `process.exitCode`).

### Pattern: deterministic strings

Build the output from constants with array `join`/template literals only. No `Date`, no
`toLocaleString`, no `localeCompare`, no environment reads. Same options → same bytes (D-04).

### Anti-patterns

- **Rewriting the formula per density** (rejected in `27-DISCUSSION-LOG.md`): the whether-clause stays,
  only the described mode changes.
- **Duplicating the density enum**: import `DENSITIES` from `manifest.mjs`.
- **TTY prompts or stdin reads**: every input is a flag (authoring convention).
- **Editing mockups/generated artifacts to make a test pass**: never.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---|---|---|---|
| Flag parsing | Custom argv loop | `node:util` `parseArgs` | Unknown-flag/positional handling, `multiple` arrays, short aliases — already correct. |
| Test runner/assertions | Custom harness | `node:test` + `node:assert/strict` | Builtin, zero deps, existing convention. |
| Density enum | New `['consumer','enterprise']` literal | `DENSITIES` from `./manifest.mjs` | Single source of truth. |
| CLI subprocess assertions | Shell wrappers | `execFile` promisified in the test | Cross-platform (Windows included), captures exit code/stdout/stderr. |

## Common Pitfalls

### Pitfall 1: Two formulas, one repo

**What goes wrong:** the helper reproduces the PROJECT.md sentence while the README (named source of
truth) says something else, or vice versa; a reviewer calls it unfaithful.
**How to avoid:** the reconciliation above, plus the golden test and the README-clause drift test.

### Pitfall 2: PowerShell quoting

**What goes wrong:** `--subject "a:b"` or apostrophes break under PowerShell 5.1 when examples are
copy-pasted; tests pass on bash but not here.
**How to avoid:** single-line plain output, no required shell metacharacters, examples use double
quotes; tests spawn `node` directly via `execFile` (no shell).

### Pitfall 3: CRLF line endings

**What goes wrong:** a committed `.mjs` with CRLF makes diffs noisy and can break exact-byte asserts.
**How to avoid:** `.gitattributes` already forces `*.mjs text eol=lf`; write LF.

### Pitfall 4: `parseArgs` `multiple` shape

**What goes wrong:** assuming `values.preserve` is a string; it is always an array when
`multiple: true` (even for one value).
**How to avoid:** treat it as an array, default when `undefined`.

### Pitfall 5: Truthiness of `--no-*` flags

**What goes wrong:** naming a boolean option `interactivity` and passing `--no-interactivity` never
sets it; or double-negating.
**How to avoid:** declare the option literally as `'no-interactivity'` (default `false`) and derive
`interactivity = !values['no-interactivity']`.

### Pitfall 6: Trailing newline in golden asserts

**What goes wrong:** `console.log` adds `\n`; the pure function does not.
**How to avoid:** golden tests assert the pure string exactly; CLI tests assert
`stdout === expected + '\n'` (or trim in one documented place).

## Code Examples

Verified in-repo patterns:

### Strict `parseArgs` + typed usage error (from `scripts/catalog.mjs` lines 148–184, 332–343)

```js
try {
  parsed = parseArgs({ allowPositionals: true, strict: true, options: { /* … */ } });
} catch (err) {
  console.error(`error: ${err.message}\n`);
  console.error(USAGE);
  process.exitCode = 2;
  return;
}
```

### CLI subprocess helper (from `scripts/lib/moves.test.mjs` lines 19–25)

```js
function sha(text) { return createHash('sha256').update(text).digest('hex'); }
const execFileAsync = promisify(execFile);
// capture non-zero instead of throwing:
try { await execFileAsync('node', [cli, ...args], { cwd: root }); } catch (err) { /* err.code, err.stdout, err.stderr */ }
```

### Test layout

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
```

## Test Matrix (frozen)

`scripts/lib/prompt.test.mjs`:

1. **Parsing** — defaults (enterprise, default preserve, both clauses on); `--density consumer`;
   repeated `--preserve` order preserved; each `--no-*`; invalid `--density` throws `UsageError`;
   unknown flag throws `UsageError`; positional throws; missing `--subject` throws; `--help` returns
   `{help:true}` without requiring a subject.
2. **Assembly** — golden default; consumer variant; multi-preserve join `colour, typography`;
   four tail cases; determinism (`assemblePrompt(o) === assemblePrompt(o)` and no `\r`/`\n`);
   invalid inputs throw `UsageError` (empty/whitespace subject, newline subject, bad density, empty
   preserve clause).
3. **Error paths (CLI)** — spawn `node scripts/prompt.mjs` with no args → exit 2, stderr names
   `--subject`; unknown flag → exit 2; `--density weird` → exit 2; `--help` → exit 0 and stdout
   contains every flag token; valid invocation → exit 0 and stdout equals the golden + `\n`.
4. **Drift** — read root `README.md`; assert the D-05 usage example `node scripts/prompt.mjs --subject`
   is present, the documented consumer example output equals
   `assemblePrompt({ subject: 'a sleep tracker', density: 'consumer' })`, and the core phrase-table
   clauses (`one page html mockup`, `lots of negative space`, `some interactivity`,
   `clear separation between UI components`, `for AI reference`) still appear case-insensitively.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|---|---|---|
| A1 | README is the intended assembly source of truth over PROJECT.md's wording | Formula reconciliation | A reviewer could call the wording unfaithful; mitigated by documenting the reconciliation and keeping every clause traceable. |
| A2 | "Density selects the described mode" = only the selected mode carries its parenthetical | Frozen design | Density would otherwise be a no-op; the alternative (both parentheticals always) contradicts D-03's dial. |
| A3 | Missing `--subject` exits 2 (usage) rather than 1 | Frozen design | The roadmap only requires non-zero; `catalog.mjs` uses 2 for missing required flags, so 2 is the house-consistent choice. |

## Open Questions (RESOLVED)

1. **Which formula wins?** RESOLVED: README frame + D-03 whether-clause (see §Formula reconciliation).
2. **How does density change the sentence?** RESOLVED: it selects which named mode carries its
   parenthetical; both modes stay named.
3. **How are repeated `--preserve` values joined?** RESOLVED: trimmed and joined with `, `.
4. **Where do CLI tests live?** RESOLVED: `scripts/lib/prompt.test.mjs` (D-01), spawning the CLI with
   `execFile`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|---|---|---|---|---|
| Node.js | everything | ✓ | v26.13.1 (floor 18) | — |
| `node:util` `parseArgs` | CLI | ✓ | builtin (stable ≥18.11) | — |
| `node:test` | tests | ✓ | builtin | — |

No missing dependencies.

## Security Domain

`security_enforcement` is active (plan:pre security contribution). The helper reads no files, writes
no files, executes nothing, and makes no network calls; its whole surface is argv → stdout.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---|---|---|
| V2 Authentication | no | — |
| V3 Session Management | no | — |
| V4 Access Control | no | — |
| V5 Input Validation | yes | Single-line/non-empty validation on subject and preserve clauses; density enum via `DENSITIES`; `parseArgs` strict rejects unknown flags/positionals. |
| V6 Cryptography | no | — |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---|---|---|
| Newline/terminal-escape injection through `--subject`/`--preserve` | Tampering | Reject `\r`/`\n`; output is the author's own text, no eval/write. |
| Argument confusion (typo silently changing the prompt) | Tampering | `parseArgs` strict: unknown flags are exit-2 errors. |
| Non-determinism hiding a change | Repudiation | Golden test + byte-identical determinism test. |

No secrets, no filesystem, no network, no privilege boundary.

## Sources

### Primary (HIGH confidence)

- Root `README.md` lines 60–98 — prompt formula + phrase table (assembly source of truth).
- `.planning/PROJECT.md` line 79 — productive authoring template (whether-clause).
- `27-CONTEXT.md` D-01..D-05 and `27-DISCUSSION-LOG.md` alternatives table.
- `scripts/catalog.mjs` lines 16, 148–184, 332–343, 442–445 — `parseArgs` strict, `USAGE`,
  `UsageError` → exit 2, `main().catch` → exit 1.
- `scripts/lib/manifest.mjs` line 16 (`DENSITIES`) and `scripts/lib/moves.mjs` /
  `scripts/lib/moves.test.mjs` lines 19–25, 41–49, 137–143 — module/test conventions.
- `.gitattributes` (`*.mjs text eol=lf`), no root `package.json`, `node --version` v26.13.1.
- `gundam_ui/README.md` line 9 — verbatim prompt containing `preserve … to show UI components`.

### Secondary / Tertiary

None needed — no external library, API, or version to verify.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — all builtins already used in-repo.
- Architecture: HIGH — the pure-module/thin-CLI split is the repo's established pattern.
- Formula fidelity: HIGH for traceability; MEDIUM for wording preference (documented reconciliation A1).
- Pitfalls: HIGH — drawn from existing repo code and conventions.

**Research date:** 2026-12-08
**Valid until:** stable (no external dependency to age out)
