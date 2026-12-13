# Phase 49: Discovery & Contract Tests - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-12-13
**Phase:** 49-discovery-contract-tests
**Areas discussed:** Discovery Links (nav label and position asked; the rest auto-decided), Contract Pin, Determinism, Engine Parity & No-JS

---

## Discovery Links

### Nav label

| Option | Description | Selected |
|--------|-------------|----------|
| Design atlas | Matches the page's own title and llms.txt naming; medium length | ✓ |
| Atlas | Shortest, fits the dense uppercase nav | |
| Design-system atlas | Most explicit, longest string in the nav | |

**User's choice:** Design atlas

### Nav position

| Option | Description | Selected |
|--------|-------------|----------|
| After Theme preview | Groups generated-page links before the in-page anchors | ✓ |
| After Upcoming themes | Ends the nav with the newest page | |
| Before Browse themes | Splits page links from anchors elsewhere | |

**User's choice:** After Theme preview

---

## Decided autonomously

[auto] [Discovery Links] - Q: "How does llms.txt point at the atlas?" -> Selected: "One line under ## Pages in the house format, beside theme-preview.html" (reversible technical - decided autonomously: one text line)
[auto] [Discovery Links] - Q: "Any other link surfaces?" -> Selected: "No - hero nav and llms.txt only" (reversible technical - decided autonomously: links can be added later)
[auto] [Contract Pin] - Q: "What shape is the renderer pin?" -> Selected: "Committed per-theme card digest fixture with an explicit re-pin, failing by theme name" (reversible technical - decided autonomously: fixture is regenerated)
[auto] [Contract Pin] - Q: "What does it pin?" -> Selected: "Each card's rendered content for the real manifest, not a full-page duplicate" (reversible technical - decided autonomously: same fixture)
[auto] [Determinism] - Q: "New permutations?" -> Selected: "No - the existing permutation test covers criterion 3" (reversible technical - decided autonomously: test-only change)
[auto] [Engine Parity & No-JS] - Q: "New tests?" -> Selected: "Map each criterion to the existing 21 tests first; add only for real gaps" (reversible technical - decided autonomously: test-only change)

## Claude's Discretion

- Digest format, fixture file name, and re-pin command ergonomics.

## Deferred Ideas

- Byte-baseline re-record and acceptance gate (Phase 50).
