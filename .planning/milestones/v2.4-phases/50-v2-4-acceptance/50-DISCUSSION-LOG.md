# Phase 50: v2.4 Acceptance - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-12-13
**Phase:** 50-v2-4-acceptance
**Areas discussed:** Baseline Record Set (asked), Attribution, Acceptance Gate, Record Run, Close-out

---

## Baseline Record Set

| Option | Description | Selected |
|--------|-------------|----------|
| Keep atlas unrecorded | Matches theme-preview/upcoming precedent; the atlas contract pin already fails by theme name | ✓ |
| Record atlas.html as well | Byte protection for the atlas shell, at the cost of re-records on every atlas change | |
| Record atlas + theme-preview + upcoming | Full byte coverage for all three unrecorded pages; largest future churn | |

**User's choice:** Keep atlas unrecorded
**Notes:** The successor pin will list `atlas.html` as expected-but-unrecorded and assert it is absent from the fixture.

---

## Decided autonomously

[auto] [Attribution] - Q: "Where does the attribution table live?" -> Selected: "In the plan, per artifact: path, old -> new hash, causing commit(s)" (reversible technical - decided autonomously: text only)
[auto] [Gate] - Q: "What is the full suite?" -> Selected: "node --test scripts/lib plus generate --check and validate --strict" (reversible technical - decided autonomously: re-runnable)
[auto] [Record run] - Q: "How is the one-shot record protected?" -> Selected: "Pre-write the table, run once, diff before committing" (reversible technical - decided autonomously: the table makes the one-way run reviewable)
[auto] [Close-out] - Q: "What happens after acceptance?" -> Selected: "Lifecycle audit -> complete -> cleanup" (process - decided autonomously: no artifact risk)
[auto] [Docs] - Q: "REQUIREMENTS/progress updates?" -> Selected: "Only after the green gate" (reversible technical - decided autonomously: text)

## Claude's Discretion

- The attribution-table column layout and how the fixture diff is presented in the summary.

## Deferred Ideas

- None - this closes the milestone.
