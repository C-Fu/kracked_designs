# Phase 15: Deep-Link Routing & History - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-07
**Phase:** 15-Deep-Link Routing & History
**Areas discussed:** Grammar & parsing, History mechanics, Non-root routing, Failures & verification

---

## Grammar & parsing

| Option | Description | Selected |
|--------|-------------|----------|
| Discriminated union, first segment decides | readme prefix unshadowable since folders end _ui | ✓ |
| Folder-first with fallback | Existing path first, readme fallback | |
| Different prefix #md/ | Separate grammar prefix | |

**User's choice:** Discriminated union, first segment decides

| Option | Description | Selected |
|--------|-------------|----------|
| Validate against baked set | Unknown key → missing state; unknown section → top + notice | ✓ |
| Fail at open time | Lookup fails later | |
| No validation | Empty drawer | |

**User's choice:** Validate against baked set

---

## History mechanics

| Option | Description | Selected |
|--------|-------------|----------|
| Push once, replace within session | One entry per drawer session | ✓ |
| Push every open | Back walks each README | |
| Replace on open | No new entry | |

**User's choice:** Push once, replace within session

| Option | Description | Selected |
|--------|-------------|----------|
| Guarded back, popstate closes | Dismiss moves history; popstate performs DOM close | ✓ |
| Close then back | DOM first, then history | |
| Replace on close | replaceState to base | |

**User's choice:** Guarded back, popstate closes

| Option | Description | Selected |
|--------|-------------|----------|
| Seed entry, open without push | replaceState seeds cold-load entry | ✓ |
| Push base then open | Synthetic base entry | |
| Dismiss pushes base | Push-on-close | |

**User's choice:** Seed entry, open without push

| Option | Description | Selected |
|--------|-------------|----------|
| replaceState per section | Same entry, URL shows section | ✓ |
| pushState per section | Back through every heading | |
| No hash update | Plain scroll only | |

**User's choice:** replaceState per section

| Option | Description | Selected |
|--------|-------------|----------|
| Symmetric guarded back | Viewer close adopts same pattern (supersedes S6) | ✓ |
| Keep viewer push behaviour | S6 frozen, two idioms | |
| Leave close() as-is | No viewer change | |

**User's choice:** Symmetric guarded back

---

## Non-root routing

| Option | Description | Selected |
|--------|-------------|----------|
| Readme-only router, others untouched | Handles #readme only; #<folder>, #grid left alone | ✓ |
| Full union parser everywhere | Viewer grammar on non-root pages too | |
| No routing off-root | No URL changes on subpages | |

**User's choice:** Readme-only router, others untouched

| Option | Description | Selected |
|--------|-------------|----------|
| #grid ignored by router | route() never closes things it doesn't own | ✓ |
| Keep today's close behaviour | Unknown hash closes viewer | |

**User's choice:** #grid ignored by router

---

## Failures & verification

| Option | Description | Selected |
|--------|-------------|----------|
| Clear copy per state | Missing key / missing section / empty README each specific | ✓ |
| One generic message | Single failure copy | |

**User's choice:** Clear copy per state

| Option | Description | Selected |
|--------|-------------|----------|
| HTTP UAT table + unit parser tests | Scenario table in SUMMARY + parser/script unit tests | ✓ |
| Static assertions only | No live browser scenarios | |

**User's choice:** HTTP UAT table + unit parser tests

---

## OpenCode's Discretion

- No-push instrumentation for the popstate proof
- route() idempotency mechanics
- UAT harness details (plain HTTP server)
- Case sensitivity/decoding details

## Deferred Ideas

- URL-synced filter state (CATL-22, v2)
- Drawer TOC / in-README search (READ-04/05, v2)
