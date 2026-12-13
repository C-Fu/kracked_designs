---
phase: 49-discovery-contract-tests
reviewed: 2026-12-13T10:53:22Z
depth: standard
files_reviewed: 7
files_reviewed_list:
  - scripts/lib/render.mjs
  - index.html
  - llms.txt
  - scripts/lib/render.test.mjs
  - scripts/lib/validate.test.mjs
  - scripts/lib/atlas.test.mjs
  - scripts/lib/fixtures/atlas-contract.json
findings:
  critical: 0
  warning: 0
  info: 4
  total: 4
status: findings
---

# Phase 49: Code Review Report

**Reviewed:** 2026-12-13T10:53:22Z
**Depth:** standard
**Files Reviewed:** 7
**Status:** findings (4 Info, no Critical or Warning)

## Summary

Phase 49 adds two discovery links (hero nav + `llms.txt`) and pins the atlas renderer output as a committed per-theme card-digest fixture. The implementation matches its plans, UI-SPEC and threat models: the atlas anchor is a single static relative link placed between `Theme preview` and `Browse themes` in both `render.mjs` and the regenerated `index.html`; `llms.txt` gains exactly one atlas line in the house format between `theme-preview.html` and the `## Upcoming` section; and both pinning tests were widened, not weakened (`render.test.mjs` keeps strict `>` order assertions, `validate.test.mjs` keeps its full-sequence `deepEqual` over 8 targets).

Verification performed during this review (not trusting the summaries): `node scripts/catalog.mjs generate --check` is green (exit 0), `node scripts/catalog.mjs validate --strict` is 0/0, `node --test scripts/lib/atlas.test.mjs` passes 24 with 1 skip, `node --test scripts/lib/render.test.mjs scripts/lib/validate.test.mjs` passes 80/80, and a recording run (`KD_RECORD_ATLAS_CONTRACT=1`) reproduces the committed fixture byte-for-byte (empty `git diff`), proving the pin is deterministic. The full `scripts/lib` suite fails only in `byte-baseline.test.mjs` (the knowingly-red `45 !== 44` successor pin plus the index.html hash drift Phase 50 owns) - no other pin went stale.

The pin design is sound against the failure modes it targets: the ordered key-list `deepEqual` catches added/removed/reordered themes, the per-card digest mismatch message names the theme and the re-pin command, the record test is the only writer and is env-gated, and the digest slice cannot be confused by nested `</li>` today (verified: each card has exactly one `</li>` and the split yields 38 cards). The remaining findings are documentation and test-strength nits below.

## Info

### IN-01: `recordedFrom` misdescribes the digest slice (it includes the id attribute)

**File:** `scripts/lib/fixtures/atlas-contract.json:3` (provenance recorded at `scripts/lib/atlas.test.mjs:566`)
**Issue:** The provenance says the digest covers "the inner markup of `<li class="atlas-card">` from just after its opening tag to before its closing tag". `cardDigests` actually splits on `<li class="atlas-card" ` (trailing space) and hashes from there, so the slice starts at `id="cyberpunk_ui">` - it includes the remainder of the opening tag, not just the inner markup. Anyone auditing or re-deriving a digest by hand from the description would get a different hash.
**Fix:** Either reword the provenance ("from just after the class attribute - the id attribute and inner markup - to before the closing tag") or make the code match the description, e.g. slice at the first `>` after the split:
```js
const start = chunk.indexOf('>') + 1;
const digest = sha256(chunk.slice(start, chunk.indexOf('</li>')));
```

### IN-02: The distinctness guard cannot fail for the "degenerate split" it claims to guard

**File:** `scripts/lib/atlas.test.mjs:582-586`
**Issue:** Each digest covers the card's unique `id` attribute (see IN-01), so two cards can never hash equal even if their content is identical or empty. The guard `new Set(digests).size === digests.length` is therefore tautologically true, and the pin test would already catch a degenerate split (a duplicated chunk yields a duplicate digest that mismatches the fixture at the second key). The guard gives false assurance rather than detection.
**Fix:** Keep it as a cheap backstop but make it meaningful by hashing only the inner markup (excluding the id), or assert on content-derived facts (e.g. every card contains its slug, token chips and matrix) instead of claiming to detect a split failure it cannot.

### IN-03: The pin test never validates the fixture's metadata

**File:** `scripts/lib/atlas.test.mjs:573-580`
**Issue:** The fixture carries `algorithm`, `recordedFrom` and `refresh`, but the pin test only reads `fixture.cards`. The `algorithm: 'sha256'` claim could silently drift (or be hand-edited to something else) without any test noticing, weakening the fixture's provenance value.
**Fix:** Add `assert.equal(fixture.algorithm, 'sha256');` (and optionally `assert.equal(typeof fixture.recordedFrom, 'string')`) before comparing digests.

### IN-04: The "no counts" loop asserts over literal strings, not the rendered nav

**File:** `scripts/lib/render.test.mjs:165-167`
**Issue:** `for (const label of [...]) assert.ok(!/\d/.test(label))` tests hardcoded literals that can never contain a digit - it is vacuous. (The exact-substring `indexOf` assertions above it do effectively pin the labels, so no count can appear unnoticed; this loop just adds no value and reads as if it checked the rendered HTML.) The pattern pre-dates this phase; the phase only added `Design atlas` to it.
**Fix:** Assert on the rendered nav slice instead, e.g. extract `html.slice(html.indexOf('<nav class="index-nav"'), html.indexOf('</nav>'))` and assert `!/\d/.test(navText.replace(/&#?\w+;/g, ''))`, or drop the loop in favour of the existing exact-match assertions.

---

_Reviewed: 2026-12-13T10:53:22Z_
_Reviewer: OpenCode (gsd-code-reviewer)_
_Depth: standard_
