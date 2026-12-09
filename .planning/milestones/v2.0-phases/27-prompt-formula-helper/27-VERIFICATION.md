---
phase: 27-prompt-formula-helper
verified: 2026-12-08T03:05:35Z
status: gaps_found
score: 8/9 must-haves verified
behavior_unverified: 0
overrides_applied: 0
gaps:
  - truth: "No mockup or generated artifact changes: validate --strict and generate --check stay green, and git diff for this phase touches only the four files_modified"
    status: failed
    reason: "The root README is baked verbatim into index.html (reader template). The required README usage example therefore makes generate --check report index.html stale. Regenerating index.html would be a generated-artifact change the plan explicitly forbids, and it also breaks scripts/lib/byte-baseline.test.mjs ('index.html differs only by the hero hunk'), which reconstructs v1.3 index bytes by removing one known hunk. So the conflict needs an author decision. validate --strict is green and the committed diff touches exactly the four plan files (no mockups, no generated artifacts)."
    artifacts:
      - path: "index.html"
        issue: "Stale against README.md by one inserted paragraph and example block (baked reader template); an uncommitted regeneration by another session is present in the working tree and fails the byte-baseline test"
      - path: "scripts/lib/byte-baseline.test.mjs"
        issue: "Its v1.3 index reconstruction would need a new baseline if index.html is regenerated with the README example"
    missing:
      - "Author decision: regenerate index.html (and update the byte-baseline fixture), or drop the README usage example"
audit_acknowledged:
  milestone: v2.1
  at: 2026-12-09
  status: gaps_found
---

# Phase 27: Prompt-Formula Helper Verification Report

**Phase Goal:** A stock-Node helper assembles a mockup-authoring prompt from the root README's phrase table.
**Verified:** 2026-12-08T03:05:35Z
**Status:** gaps_found
**Re-verification:** No — initial verification

**Runtime note:** no verifier subagent or reviewer subagent is available in this runtime, so verification and review were run inline by the executor and recorded honestly here. The `verification.fingerprint` / `verification.status` verbs are not available in this project's installed gsd-tools, so `covered_files` / `covered_digest` are deliberately absent rather than hand-written.

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| R1 | A stock-Node CLI prints a complete prompt composed from the README's phrase table (subject, density dial, preserve clauses, interactivity, AI-reference separation) using only built-in modules | ✓ VERIFIED | `node scripts/prompt.mjs --subject "a sleep tracker"` prints the golden line; imports are only `node:util` + `./manifest.mjs` |
| R2 | `--help` documents every flag; a missing required input fails with a clear message and non-zero exit; identical input prints identical output | ✓ VERIFIED | `--help` lists all six flags (test 19); no args → exit 2 with `--subject` on stderr (test 16); determinism test (test 14) |
| R3 | The assembled prompt reproduces the documented formula faithfully (each clause traceable, no invented boilerplate), and the root README documents the helper next to the formula | ✓ VERIFIED | Golden byte-exact test (test 10); every fixed clause maps to a README table row; README example + drift test (test 21) |
| R4 | Unit tests cover option parsing, assembly and error paths | ✓ VERIFIED | `scripts/lib/prompt.test.mjs`: 22 tests, all passing |
| T1 | D-01: `scripts/lib/prompt.mjs` is pure (no I/O, no import side effects, builtins + `./manifest.mjs` only) exporting `assemblePrompt` and `parsePromptArgs`; `scripts/prompt.mjs` is a thin CLI; tests in `scripts/lib/prompt.test.mjs` | ✓ VERIFIED | Module has no fs/process access; CLI only parses/prints; test file location matches |
| T3 | D-02: `--density` accepts exactly `consumer\|enterprise` (else exit 2 naming the flag); `--preserve` repeatable, joins in order with `, `; `--no-*` follow the frozen four-case tail table | ✓ VERIFIED | Tests 2–5, 12, 13; invalid density → exit 2 (tests 5, 18) |
| T6 | D-04: single line (CR/LF rejected), no dates or locale-dependent formatting, no `localeCompare`, byte-identical for the same options | ✓ VERIFIED | Tests 14, 15; source scan shows no `Date`, `Math.random`, `localeCompare` or `process.env` usage |
| T9 | Edge fallback (WORK-12 edge-probe row unclassified): no extra predicate authored; the row is a flagged assumption | ✓ VERIFIED | No predicate beyond D-02 validation exists; assumption recorded in PLAN A5 and RESEARCH Assumptions Log |
| T10 | No mockup or generated artifact changes: `validate --strict` and `generate --check` stay green, diff only the four `files_modified` | ✗ FAILED | `validate --strict` green; committed diff is exactly README.md + 3 new scripts; but `generate --check` reports `index.html` stale because the root README is baked into it. The working tree currently contains another session's uncommitted `index.html` regeneration (exactly the README hunk), which makes `generate --check` green there but fails `byte-baseline.test.mjs`'s v1.3 index reconstruction |

**Score:** 8/9 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `scripts/lib/prompt.mjs` | pure assembly module exporting the six documented symbols | ✓ VERIFIED | 161 lines; exports `UsageError`, `parsePromptArgs`, `assemblePrompt`, `USAGE`, `DEFAULT_DENSITY`, `DEFAULT_PRESERVE_CLAUSES`; `assemblePrompt` present |
| `scripts/prompt.mjs` | thin CLI using `parsePromptArgs`, `--help`, exit-2 usage errors | ✓ VERIFIED | 52 lines; imports and calls `parsePromptArgs`/`assemblePrompt`/`USAGE`; `failUsage` → exit 2 |
| `scripts/lib/prompt.test.mjs` | parsing + assembly + error-path + drift tests | ✓ VERIFIED | 22 tests importing `assemblePrompt`; includes the README drift test |
| `README.md` | one usage example next to the formula | ✓ VERIFIED | Paragraph + fenced `scripts/prompt.mjs` example with exact consumer output after the formula blockquote |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `scripts/prompt.mjs` | `scripts/lib/prompt.mjs` | imports `parsePromptArgs`, `assemblePrompt`, `USAGE`, `UsageError`; maps `UsageError` to exit 2 | WIRED | Import at line 13; both calls exercised by CLI tests |
| `scripts/lib/prompt.mjs` | `scripts/lib/manifest.mjs` | imports `DENSITIES` as the single enum source | WIRED | Used for both parse and assembly validation |
| `scripts/lib/prompt.test.mjs` | `README.md` | drift test reads README from the repo root and asserts the example command, exact output and core clauses | WIRED | Test 21; fails if any of the three drifts |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Golden default prompt | `node scripts/prompt.mjs --subject "a sleep tracker"` | exact golden line, exit 0 | ✓ PASS |
| Help documents every flag | `node scripts/prompt.mjs --help` | exit 0; six flag tokens present | ✓ PASS |
| Missing subject | `node scripts/prompt.mjs` | exit 2; stderr names `--subject` | ✓ PASS |
| Invalid density / unknown flag | `node scripts/prompt.mjs --subject x --density weird` / `--bogus` | exit 2 both | ✓ PASS |
| Determinism | `assemblePrompt(o)` twice | identical bytes, no CR/LF | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| WORK-12 | 27-01 | A prompt-formula helper that assembles a prompt from the root README's phrase table | ✓ SATISFIED | Module + CLI + 22 tests + README example; the only caveat is the artifact-hygiene truth T10 above |

No orphaned requirements: WORK-12 is the only requirement mapped to this phase and the plan claims it.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | No TBD/FIXME/XXX/TODO markers in the phase's files | — | None |

### Human Verification Required

None beyond the author decision recorded under gaps: whether to regenerate `index.html` or drop the README example.

### Gaps Summary

The helper itself is fully delivered and green: pure module, strict CLI, 22 passing tests, README documented and drift-pinned, `validate --strict` clean, and the committed diff confined to the plan's four files. The one gap is architectural rather than functional: the catalogue bakes the root README into `index.html`, so documenting the helper necessarily makes `generate --check` report that one artifact stale, and committing the regenerated artifact would in turn break the pinned v1.3 byte-baseline test. The plan simultaneously requires the README example and forbids touching generated artifacts, so the two cannot both hold; the author must pick one resolution (regenerate `index.html` + update the baseline fixture, or drop the README example).

---

_Verified: 2026-12-08T03:05:35Z_
_Verifier: inline executor (no verifier subagent in this runtime)_

## Gap Closure (orchestrator, 2026-12-08)

Resolution chosen: **keep the README usage example and regenerate the artifact** (the documentation is part of D-05; dropping it would lose the requirement), then re-pin the byte baseline once the concurrent phase work settled.

Evidence after closure:
- `index.html` regenerated from current sources and committed at `87a250c` (README example + reader updates baked in).
- `scripts/lib/fixtures/artifact-baseline.json` re-pinned by the concurrent phase runs against this head; `node --test scripts/lib/byte-baseline.test.mjs` passes (4 pass, 1 skipped) including "index.html differs only by the hero hunk".
- `node scripts/catalog.mjs generate --check`: all 26 artifacts up to date.
- `node scripts/catalog.mjs validate --strict`: 0 errors, 0 warnings.

The gap's failed truth is therefore resolved in its regenerated-artifact form; the remaining pins are the successor invariants (26 artifacts, 24 HTML pages, updated baseline).
