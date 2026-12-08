# Phase 27: Prompt-Formula Helper - Context

**Gathered:** 2026-12-08
**Status:** Ready for planning
**Mode note:** User delegated all grey-area choices ("pick recommended options"); decisions below are OpenCode's picks, single pass.

<domain>
## Phase Boundary

A stock-Node helper assembles a mockup-authoring prompt from the root README's phrase table. A CLI prints a complete prompt composed from the phrase table (subject, density dial, preserve clauses, interactivity, AI-reference separation) using only built-in modules. `--help` documents every flag; a missing required input fails clearly with non-zero exit; identical input prints identical output. The assembled prompt reproduces the documented formula faithfully (each clause traceable to the table, no invented boilerplate), and the root README documents the helper next to the formula. Unit tests cover option parsing, assembly and error paths.

Requirement in scope: WORK-12 (.planning/REQUIREMENTS.md). Depends on nothing in v2.0. No UI hint (CLI + one README line).

</domain>

## Implementation Decisions

### CLI shape
- **D-01:** Logic lives in a pure module `scripts/lib/prompt.mjs` exporting `assemblePrompt(options)` (+ option parsing helper), with a thin CLI `scripts/prompt.mjs` built on `node:util` `parseArgs` and built-ins only. Tests in `scripts/lib/prompt.test.mjs` (existing suite conventions).
- **D-02:** Flags: `--subject <text>` (required), `--density consumer|enterprise` (default `enterprise`), `--preserve <clause>` (repeatable; default `colour/style/everything else necessary`), `--no-interactivity` and `--no-component-separation` opt-outs (interactivity and AI-reference separation default on), `--help`. Unknown flags are usage errors (exit 2); a missing `--subject` is a clear message + non-zero exit.

### Assembly (faithful to the documented formula)
- **D-03:** Output reproduces the README formula's sentence structure exactly, with each clause traceable to the phrase table: `Generate an interactive html mockup for <subject>, whether it's personal/consumer/home (lots of negative spacing) or enterprise (packed with information, no negative space). Preserve <preserve clauses joined>. Have some interactivity, and clear separation between UI components for AI reference.` Density selects the described mode (the full whether-clause stays, matching the documented formula), preserve clauses join in given order, and the interactivity/component sentences are omitted only when opted out. No invented boilerplate.
- **D-04:** Output is a single line (or the formula's exact line breaks if the README shows them), stable and deterministic: same options → identical bytes; no dates, no locale.

### Documentation
- **D-05:** The root `README.md` documents the helper next to the formula with one usage example (`node scripts/prompt.mjs --subject "..." --density consumer`), committed with the phase.

### OpenCode's Discretion
- Exact default preserve clause wording and how multiple `--preserve` values are joined (comma vs slash) within D-03.
- Help text layout within D-02.
- Whether the density dial changes the sentence or only which mode is emphasised, within D-03's faithful reproduction.
- Test fixture organisation within D-01.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Roadmap, requirements & research (this milestone)
- `.planning/ROADMAP.md` § Phase 27 — goal, success criteria 1–4
- `.planning/REQUIREMENTS.md` — WORK-12 text
- `.planning/PROJECT.md` / `.planning/STATE.md` — constraints, gate

### Codebase
- Root `README.md` — the phrase table and formula the helper assembles (source of truth; also gains the helper docs line)
- `scripts/catalog.mjs` + `scripts/lib/*.mjs` + `*.test.mjs` — CLI/module/test conventions to follow
- `.planning/milestones/v1.1-phases/08-authoring-workflow/08-CONTEXT.md` + `08-VERIFICATION.md` — authoring-tooling conventions (flags first, no TTY, deterministic)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `parseArgs` strict-mode CLI pattern from `scripts/catalog.mjs` (usage errors exit 2).
- Pure-module + thin-CLI split used everywhere; `node:test` fixtures.
- The README phrase table itself is the spec the assembly must mirror clause-for-clause.

### Established Patterns
- Flags-only, non-interactive, PowerShell-5.1-safe invocation (quote-friendly single-line output).
- Deterministic output; no dates/locale.
- Successor invariants and docs co-committed with tooling.

### Integration Points
- New `scripts/prompt.mjs` + `scripts/lib/prompt.mjs`; root README gains one documented example. No generated artifact changes; `generate --check` untouched.

</code_context>

<specifics>
## Specific Ideas

- The helper is deliberately thin: the README table remains the source of truth, and a test asserts the assembled default prompt equals the documented formula string so they cannot drift.

</specifics>

<deferred>
## Deferred Ideas

- Interactive prompt builder / TTY wizard (explicitly out of scope per authoring conventions).
- Assembling from a machine-readable phrase table instead of the README prose (revisit if the README table restructures).

</deferred>

---

*Phase: 27-Prompt-Formula Helper*
*Context gathered: 2026-12-08*
