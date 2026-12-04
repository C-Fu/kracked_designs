---
phase: 01-foundation-publishing-plumbing
verified: 2026-12-05
status: passed
score: 6/6 requirements
---

# Phase 1 Verification

Goal: make the repo safe to reorganise (history joined, oversized media excluded, secrets guarded) and publishable as-is (Pages-correct, catalogue tooling present).

## Requirement evidence

| Req | Claim | Evidence |
|---|---|---|
| FNDN-01 | `master` carries both histories without losing anything | merge commit `dba14a1` has parents `98ab6d6` + `845c789`; all 7 `origin/main` commits are ancestors of `HEAD` (`git merge-base --is-ancestor` exits 0); `LICENSE` tracked; 104/104 pre-merge manifests byte-identical after merge |
| FNDN-02 | `.nojekyll` deployed at root | tracked, 0 bytes |
| FNDN-03 | One manifest, validated | `mockups.json` schema 1, 8 entries, all pages and references resolve |
| FNDN-04 | Drift fails a command | `node scripts/catalog.mjs validate` exits 0 now (0 errors, 21 pending-Phase-2 warnings); exits 1 on a synthetic broken tree; `--strict` exits 1 on warnings |
| FNDN-05 | Reorganisation is one idempotent, reviewable, history-preserving command | `node scripts/reorganize.mjs` = dry run, 49 pending / 1 skip-done / 0 conflict, `git status` unchanged; second apply is a no-op (tested); `git mv` + `git log --follow` proven in a synthetic repo |
| FNDN-06 | No secret on the published site; `.planning` exposure handled | `git.env` not tracked and ignored; `robots.txt` disallows `/.planning/`; the constraint is written into `PROJECT.md` |

## Requirement coverage

All six Phase 1 requirements delivered. No requirement double-claimed across plans.

## Test suite

```
node --test scripts/lib/   33 tests, 33 pass, 0 fail
  manifest.test.mjs  13
  validate.test.mjs   9
  moves.test.mjs     11
```

## Real defects found during execution

1. **Pre-existing `.gitattributes` mojibake** — `â€”` had been committed for an em-dash. Fixed in `918f972`. Earlier audits had wrongly concluded "zero mojibake" because PowerShell mangled console output; raw-byte comparison is the reliable method.
2. **`git mv` cannot target a directory that does not exist** — the engine pre-creates it, which is why the fallback-to-rename test matters.
3. **Typos in the move table** (`173414` vs `013414`) surface as `skip-absent` in a dry run, not as data loss.

## Gaps carried into later phases (by design)

- `.planning/` public exposure — accepted, mitigated, documented (FNDN-06).
- 19 loose root mockups and 2 dead README references remain as `warn`; Phase 2 promotes these codes to errors once the reorganisation lands.
- Nothing pushed. `origin/master` does not yet hold the corpus; a push plus a one-time GitHub settings change is required before the site is live.

## Verdict

**PASSED.** Phase 1's goal is met on disk with command-level proof. Phase 2 may proceed.
