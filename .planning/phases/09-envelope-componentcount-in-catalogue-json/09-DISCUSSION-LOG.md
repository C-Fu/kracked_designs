# Phase 9: Envelope — `componentCount` in `catalogue.json` - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 9-Envelope — `componentCount` in `catalogue.json`
**Areas discussed:** Publish-state rule, Failure behaviour, Decision record, Empty corpus

---

## Publish-state rule

| Option | Description | Selected |
|--------|-------------|----------|
| Verify, then decide | Evidence-based (git/live fetch): unpublished → additive under "1.0"; published → split constants, catalogue-only "1.1" | ✓ |
| Assume unpublished | Trust STATE.md "nothing pushed yet", no live check | |
| Always bump catalogue | Catalogue "1.1" regardless of publish state | |

**User's choice:** Verify, then decide

---

## Failure behaviour

| Option | Description | Selected |
|--------|-------------|----------|
| Fail fast throw | buildCatalogue throws on non-integer/missing count; generate writes nothing | ✓ |
| Default 0 | Unavailable count defaults to 0, generate succeeds | |
| Omit key | componentCount omitted when unavailable | |

**User's choice:** Fail fast throw

---

## Decision record

| Option | Description | Selected |
|--------|-------------|----------|
| PROJECT + code | Key Decisions row + code comment at constant/builder | ✓ |
| PROJECT only | Key Decisions row only | |
| Code only | Comment at constant only | |

**User's choice:** PROJECT + code

---

## Empty corpus

| Option | Description | Selected |
|--------|-------------|----------|
| Always present, 0 | componentCount: 0 with key present, stable key order | ✓ |
| Omit when empty | Key absent on empty corpus | |

**User's choice:** Always present, 0

---

## OpenCode's Discretion

- Exact publish-verification mechanics within the verify-then-decide rule (evidence recorded in plan/summary)
- Builder signature/plumbing shape, error wording
- Successor-invariant test shape for retired exact-keys pins

## Deferred Ideas

None raised.
