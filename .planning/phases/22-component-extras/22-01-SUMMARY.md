---
phase: 22-component-extras
plan: 01
subsystem: catalogue-tooling
tags: [llms-txt, validate, pages-urls, path-safety]

requires: []
provides:
  - "Root llms.txt linking the five machine surfaces with absolute Pages URLs"
  - "CHK-09-llms-link error check inside collectFindings"
  - "summary.llmsLinksChecked counter"
affects: [catalogue, validate, pages]

actuals:
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns: ["Pages-prefixed link -> repo-relative path through normalisePath, every malformed input a finding"]

key-files:
  created: [llms.txt]
  modified: [scripts/lib/validate.mjs, scripts/lib/validate.test.mjs]

key-decisions:
  - "CHK-09 only evaluates targets under the exact Pages prefix, so foreign and lookalike origins are ignored by construction"
  - "Percent-decode before normalisePath so encoded traversal and decoded absolute paths hit the single existing guard"
  - "An absent llms.txt is silent in validate; a unit test pins the real file's existence and five links instead"

patterns-established:
  - "Authored root pointer docs carry their own named validate check rather than an artifact-map entry"

requirements-completed: [CATL-16]

coverage:
  - id: D1
    description: "Root llms.txt with the H1, blockquote summary, context sentences and the five absolute Pages links, all resolving on disk"
    requirement: CATL-16
    verification:
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#the real llms.txt carries the H1, the summary and the five machine-surface links, all on disk"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#valid Pages links in llms.txt are clean and counted"
        status: pass
    human_judgment: false
  - id: D2
    description: "CHK-09-llms-link error check: dead links named, query/hash stripped, percent-decoding, traversal and absolute rejection, lookalike origins ignored, absent file silent"
    requirement: CATL-16
    verification:
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#a dead Pages link in llms.txt is one error naming the URL and the resolved path"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#CHK-09 strips query and hash before resolving"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#CHK-09 rejects percent-encoded traversal as outside the repo root"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#CHK-09 rejects a decoded absolute path"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#CHK-09 reports an invalid percent sequence without throwing"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#CHK-09 ignores other origins and lookalike hosts"
        status: pass
      - kind: unit
        ref: "scripts/lib/validate.test.mjs#an absent llms.txt is silent"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs validate --strict (0 errors, 0 warnings)"
        status: pass
    human_judgment: false

duration: 10min
completed: 2026-12-08
status: complete
---

# Phase 22 Plan 01 Summary

**Authored root `llms.txt` with five absolute Pages links, guarded by the new `CHK-09-llms-link` check that resolves every link through `normalisePath` without ever throwing**

## Performance

- **Duration:** ~10 min
- **Tasks:** 2
- **Files modified:** 3 (1 created, 2 modified)

## Accomplishments
- `llms.txt` at the repo root: H1, blockquote summary, context prose, `## Catalogue` (README, catalogue.json, components.json) and `## Pages` (components.html, theme-preview.html), all with absolute Pages URLs.
- `checkLlmsLinks` in `scripts/lib/validate.mjs`: exact-prefix match, query/hash strip, percent-decode, `normalisePath`, read-only existence stat; wired into `collectFindings` with `summary.llmsLinksChecked`.
- Nine CHK-09 test rows: real content pin, valid links counted, dead link named, query/hash, encoded traversal, decoded absolute, invalid percent sequence, lookalike/foreign origins and absent file.

## Task Commits

1. **Task 1: End-to-end - llms.txt exists and validate proves its links** - `82094f1` (feat)
2. **Task 2: Harden CHK-09** - `8dced56` (test)

**Plan metadata:** docs commit (this SUMMARY + STATE/ROADMAP/REQUIREMENTS)

## Files Created/Modified
- `llms.txt` - the authored root pointer (LF, one trailing newline, no BOM)
- `scripts/lib/validate.mjs` - `PAGES_PREFIX`, `checkLlmsLinks`, summary counter and wiring
- `scripts/lib/validate.test.mjs` - the CHK-09 rule table and the real-content pin

## Decisions Made
- Decode before normalising so one existing guard owns traversal and absolute-path rejection (no second path check).
- Count Pages-prefixed targets even when they are the bare prefix (the count is "targets examined"; the bare prefix is skipped for resolution).

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None. (`.gitattributes` has no `*.txt` rule, so a Windows checkout may materialise llms.txt as CRLF; the committed blob is LF-only, verified.)

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- The CHK-09 check is live under `validate --strict`; plan 22-02 can proceed independently.

## Self-Check: PASSED
