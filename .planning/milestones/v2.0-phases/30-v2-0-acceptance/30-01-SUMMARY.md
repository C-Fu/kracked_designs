---
phase: 30-v2-0-acceptance
plan: 01
subsystem: testing
tags: [byte-baseline, determinism, sha256, gate, d-02, d-03]

# Dependency graph
requires:
  - phase: 29-shared-back-link-tap-target-polish
    provides: the 515-test green suite and the Phase 29 baseline pin (sourceCommit 2bb28d5)
provides:
  - the double-generate byte proof (26/26 artifacts identical after two runs)
  - the reversed-manifest determinism assertions inside the existing test
  - the reviewed Phase 30 baseline re-record (sourceCommit only, zero hash changes)
  - the full green gate record at the v2.0 head
affects: [30-v2-0-acceptance]

# Actuals
actuals:
  tokens: 700
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - "Determinism is proven at both the command level (double generate + re-hash) and the render level (reversed manifest array and entry key order)"

key-files:
  created:
    - .planning/phases/30-v2-0-acceptance/30-01-SUMMARY.md
  modified:
    - scripts/lib/byte-baseline.test.mjs
    - scripts/lib/fixtures/artifact-baseline.json

key-decisions:
  - "The baseline re-record is accepted only because the reviewed diff is sourceCommit + recordedFrom text: no artifact hash and no indexHtml.baselineSha256 changed"
  - "The reversed-manifest proof was added as assertions inside the existing determinism test, keeping the suite at 515 tests"

patterns-established:
  - "A baseline re-record at a milestone head is a reviewed diff: sourceCommit-only is the pass condition, any artifact hash change must be explained first"

requirements-completed: []

coverage:
  - id: D1
    description: "Double-generate byte proof: 26 artifact SHA-256 values unchanged after two consecutive generate runs"
    verification:
      - kind: other
        ref: "node %TEMP%\\opencode\\p30-double-generate.cjs <root>: run 1 vs initial 26/26 identical; run 2 vs run 1 26/26 identical; run 2 vs initial 26/26 identical"
        status: pass
    human_judgment: false
  - id: D2
    description: "Reversed manifest array and entry key order render identical bytes (26/26), pinned inside the existing determinism test"
    verification:
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs#determinism: double render, shuffled key order and LF-only output"
        status: pass
    human_judgment: false
  - id: D3
    description: "Byte baseline re-recorded at the v2.0 head through KD_RECORD_BASELINE=1 with a reviewed sourceCommit-only diff"
    verification:
      - kind: unit
        ref: "scripts/lib/byte-baseline.test.mjs (KD_RECORD_BASELINE=1 recorder, then the passing pins)"
        status: pass
      - kind: other
        ref: "git diff: sourceCommit 2bb28d5 -> c256479 + one recordedFrom sentence; zero 64-hex hash lines; exceptionHunk/newArtifacts unchanged"
        status: pass
    human_judgment: false
  - id: D4
    description: "Full gate green on the final tree: validate --strict 0/0, generate --check 26/26, node --test scripts/lib/ 515 tests (513 pass, 2 host skips, 0 fail)"
    verification:
      - kind: other
        ref: "node scripts/catalog.mjs validate --strict = 0 errors, 0 warnings"
        status: pass
      - kind: other
        ref: "node scripts/catalog.mjs generate --check = 26 artifacts up to date"
        status: pass
      - kind: other
        ref: "node --test scripts/lib/ = 515 tests, 513 pass, 2 skipped, 0 fail"
        status: pass
    human_judgment: false

duration: 20min
completed: 2026-12-08
status: complete
---

# Phase 30 Plan 01: Gate, Determinism & Byte Baseline Re-Record Summary

**The v2.0 tree renders byte-identically under a double generate and a fully reversed manifest key order, and its SHA-256 baseline is re-recorded at the acceptance head with a reviewed sourceCommit-only diff on a full green gate.**

## Performance

- **Duration:** ~20 min
- **Tasks:** 2
- **Files modified:** 3 (this SUMMARY, the baseline test, the fixture)

## Task Commits

1. **Task 1 + 2: determinism assertions, baseline re-record and gate** - `1708d40` (test)
2. **Plan metadata: this SUMMARY** - committed with the plan close-out (docs)

## Pre-record gate (measured before the fixture was touched)

| Command | Result |
|---|---|
| `node scripts/catalog.mjs validate --strict` | exit 0 — `✓ validate passed — 22 entries, 25 pages, 22 folders (0 errors, 0 warnings)` |
| `node scripts/catalog.mjs generate --check` | exit 0 — all 26 artifacts up to date |
| `node --test scripts/lib/byte-baseline.test.mjs` | 5 tests, 4 pass, 1 guarded skip (recorder), 0 fail |
| `node --test scripts/lib/` | **515 tests, 513 pass, 2 skipped, 0 fail** |

## Double-generate byte proof

Throwaway script `%TEMP%\opencode\p30-double-generate.cjs` (never committed): hashes the 26 expected artifacts from disk (`readFile` bytes, never `git hash-object`), runs `node scripts/catalog.mjs generate` twice via `execFileSync`, re-hashes after each run.

| Artifact | SHA-256 |
|---|---|
| index.html | 81ffef0929579f4be2be480acef1324212b870547a775eb420129b745eaa636f |
| catalogue.json | bb7b5925664b932fc2cdcdb7ce6c5265cd5056ff3cafd7f1f56c4c2a27320d5f |
| components.json | 41369166f7ed016a489b37b79b8c892c05e6a7940b3f0bf39e3d68eee6e18b61 |
| components.html | e8b71089701c62366fd3c65839a5081a4f89cce01eb3c57797496543867f7f96 |
| theme-preview.html | 4d1eecd5e9150009d3b5a7f9000a8ec9e45f95b00539e911628cba62cea1c202 |
| cyberpunk_ui/variants.html | b97022274e7a6db57dcd7713a7ec9edc043a7a40c6f0679338ca1d8baba439d2 |
| first_order_ui/variants.html | b496e97823203d8ba30a82a7b4dbe1b08160896f42c87f5857737bf9d5686526 |
| gundam_ui/variants.html | 148a0a51fbfa67f647c1177ad565e0662783d7e2c09dc2a89f59122c57cfe85b |
| harry_potter_moodboard_ui/variants.html | d2af7221c09c5ba672cdefb9958639bfb4e0505af854231fe19e6e946a66ef9a |
| metro_ui/variants.html | d2cf473f449c8f009211471532106bf5c2194f8708e0ac2f7190bb6f56e69589 |
| shoes_ui/variants.html | 921297eec7b43302c1835cf8632da536f7ec11bdde35ea9f99967a38fd392353 |
| teenage_engineering_ui/variants.html | 592a76fa96a2ef9d984dd64de664cb48917754c88092edd9edce22bee6b38a7f |
| yumeroom_ui/variants.html | 76b7ce3c7bb5ae6202f9d14252d54e24a44099f7b85681f50deafd3c4c837ccd |
| tape_deck_ui/variants.html | 114f8ef7dc942dd70fd4925657b0d90fa7ff7b1c3bb3fefeac113e63c0257162 |
| blueprint_cad_ui/variants.html | 9f1e2c25bbd86a48405586f73f16744be511145d3cb38a5471703c17e4a7ecf8 |
| financial_audit_ui/variants.html | 222279d684b8f734c85a72de9308abe38f94b991fdc34094553d57c2b2ed436d |
| appliance_ui/variants.html | 02a93b1e63a9663bc5a2092c88b1e5eb01b8e9f2f371e048c0038696b3b29efb |
| executive_briefing_ui/variants.html | f9770f8ec36160528c718f42927eb84cc8138c4db988824a7b594879ade42c52 |
| imperial_ui/variants.html | 19596966ac25f2e9bb8ba83257a2883d7d49e858a7eb8096a562f4b4684cb79c |
| telemetry_rack_ui/variants.html | 9179959b73896b8c313b7da18a09ae50106e37efd4228bebd28a3f4f8a5abb17 |
| irix_ui/variants.html | 56026718bb21a3697e12419bac6221619b5ac1bfbb478a6cf5b71a409843ae39 |
| plc_hmi_ui/variants.html | 784b8adacab1f4bc0420be58d5f03d481e19e75e3a8d52a139aa47530e07da1b |
| stratcom_ui/variants.html | 161420912c4ccbfd89243bf2ab19e523bd326194201c957c7a0a9edcd89d11e1 |
| rackmount_ui/variants.html | faa648ea8e0c02944d8fc1c92781cd923bc8659e06f0ee904efd6bd821e22195 |
| wipeout_ui/variants.html | efacb34ba872923ed1b910b1620f508f9f2f73da6193a4a3995a7af01e6a12c5 |
| cyberpunk_light_ui/variants.html | afacfe03088fa2fbcd67b963e1ef27f149b6d7d30c313aa5975ef7ab46bfe28c |

- run 1 vs initial: **26/26 identical**
- run 2 vs run 1: **26/26 identical**
- run 2 vs initial: **26/26 identical**

Note: index.html's on-disk hash includes the one hero hunk the fixture pins as an exception; theme-preview.html is the fixture's `newArtifacts` entry, not hash-pinned.

## Manifest-shuffle proof

Inside the existing `determinism: double render, shuffled key order and LF-only output` test (no new test, no removed assertion):

```js
const shuffledManifest = {
  ...manifest,
  mockups: [...manifest.mockups].reverse().map((entry) => Object.fromEntries(Object.entries(entry).reverse())),
};
const shuffledManifestArtifacts = expectedArtifacts(shuffledManifest, componentsIndex, readmes, themeFile, referenceAssets);
assert.deepEqual(shuffledManifestArtifacts.map((artifact) => artifact.path), artifacts.map((artifact) => artifact.path));
for (const artifact of shuffledManifestArtifacts) {
  assert.equal(artifact.render(shuffledManifest), baseline.get(artifact.path), `${artifact.path}: shuffled manifest key order`);
}
```

The reversed array is re-sorted by `order` in `expectedArtifacts`, so the path list is unchanged and all 26 renders equal the committed bytes. The themes.json reversal, the double render and the LF-only assertions all remain. Test count unchanged: still 5 tests in the file, 515 in the suite.

## Reviewed fixture diff

Recorded only through `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs`. The diff against HEAD is exactly:

- `sourceCommit`: `2bb28d5` -> `c256479` (advanced to the execution HEAD)
- `recordedFrom`: one appended sentence naming the Phase 30 re-record
- **zero** `artifacts.*` hash changes, **zero** `indexHtml.baselineSha256` changes
- `exceptionHunk`, `INDEX_HUNK` mechanism and `newArtifacts: ["theme-preview.html"]` unchanged

Automated guard re-run: `fixture diff is sourceCommit-only (plus recordedFrom text)` (no changed 64-hex hash lines; sourceCommit present as an addition).

## Post-record gate (final tree)

| Command | Result |
|---|---|
| `node scripts/catalog.mjs validate --strict` | 0 errors, 0 warnings (22 entries, 25 pages, 22 folders) |
| `node scripts/catalog.mjs generate --check` | 26 artifacts up to date |
| `node --test scripts/lib/byte-baseline.test.mjs` | 5 tests, 4 pass, 1 guarded skip, 0 fail |
| `node --test scripts/lib/` | **515 tests, 513 pass, 2 skipped, 0 fail** |
| `git status --porcelain` | only `byte-baseline.test.mjs` + `artifact-baseline.json` modified (plus another session's untracked `.playwright-mcp/`) |

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None. No artifact hash changed at the re-record, so no regeneration needed explaining.

## Next Phase Readiness

- D-02 and D-03 are satisfied on recorded evidence; the UAT matrix (30-02) and the acceptance record (30-03) can cite this SUMMARY.

---
*Phase: 30-v2-0-acceptance*
*Completed: 2026-12-08*
