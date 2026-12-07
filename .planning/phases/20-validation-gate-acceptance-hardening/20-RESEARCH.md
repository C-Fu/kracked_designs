# Phase 20: Validation Gate & Acceptance Hardening - Research

**Researched:** 2026-12-08
**Domain:** Zero-dependency static site generator (stock Node ESM) + milestone acceptance evidence (validate integration, determinism, byte regression, browser UAT)
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### Validate integration
- **D-01:** New validate finding codes are error-level (always failing, strict-independent since they are errors): `THEME-01-invalid-token` (grammar/shape/banned chars, names theme + token), `THEME-02-theme-set-mismatch` (themes.json vs manifest live set, names key), `THEME-03-contrast-fail` (names theme + pair + measured ratio), `THEME-04-stale-exemption` (names theme + pair). No warn-level theme findings: contrast and corruption are blocking by decision. Findings flow through the existing `collectFindings()` findings array and `--json` output unchanged in shape.
- **D-02:** Theme checks run once per validate/generate invocation, right after manifest/disk parity (they depend on the manifest), in a fixed order (shape → set → contrast → exemptions) so output ordering is deterministic.

#### Browser UAT & filmstrip
- **D-03:** First-paint filmstrip: Playwright Chromium over a throwaway 127.0.0.1 server, cold-loading `#theme/<key>` with JS enabled, capturing earliest-available frames for 3 representative themes (default dark, one light, one high-contrast dark); each captured frame's sampled page background must equal that theme's background token (no flash of the default). Captures are gitignored under `.planning/ui-reviews/`; results recorded in SUMMARY.
- **D-04:** Mandatory UAT rows: all Phase 19 D-08 rows plus 320 px, `file://` (history throws, visual switch applies), JS-off, native `color-scheme` match. A per-theme spot check of all 21 themes on the token strip is a nice-to-have recorded if performed.

#### Determinism & successor pins
- **D-05:** Successor pins replace, never delete: artifact count 25 → 26 and HTML page count 23 → 24; root script composition pin unchanged (catalogue + reader scripts; the hero link adds no script); variants stay script-free and components keep their filter+reader pair; cross-page template invariants unchanged (theme-preview bakes no README templates).
- **D-06:** Determinism tests: two consecutive `generate` runs byte-identical; `themes.json` with shuffled top-level and per-theme key order renders identical bytes; CRLF/BOM-normalised input pinned.

#### Byte regression proof
- **D-07:** A committed test fixture records the SHA-256 baseline of every artifact that must stay byte-identical (catalogue.json, components.json, components.html, all 21 variants.html) as measured at the v1.3 close, and a test asserts they still match. Root `index.html` is the single deliberate exception: its diff is confined to the hero-nav hunk (asserted), and `theme-preview.html` is the only new artifact.

### OpenCode's Discretion
- Exact fixture file location/shape for D-07 and how the baseline is refreshed at a future milestone (documented in the fixture).
- Filmstrip frame-sampling mechanics within D-03.
- Exact error message wording/code ordering within D-01/D-02.

### Deferred Ideas (OUT OF SCOPE)
- Contrast badges as visible UI (THEME-15, v2).
- Live token editor (THEME-14, v2).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| THEME-10 | `node scripts/catalog.mjs validate --strict` runs the same theme checks, so an unvalidated token, a theme/manifest set mismatch, or a contrast failure fails validation before `generate` is ever needed | The engine already owns every check (`validateTheme`, `checkContrast`, `liveThemeFolders` predicate); validate only needs to map engine failures to the four named codes in one deterministic pass. Every integration point is verified below. |

</phase_requirements>

## Summary

Phase 20 closes the v1.4 Theme Engine milestone. It writes no new product feature: it turns the Phase 16-19 engine into a **blocking `validate` gate** (THEME-10) and produces the **acceptance evidence** the milestone was always defined by - determinism, byte regression against the v1.3 close, and browser UAT including a first-paint filmstrip.

The codebase is already in the successor state: `generate --check` covers **26 artifacts**, the suite is **348 tests (347 pass, 1 host skip)**, `validate --strict` is clean, and the cross-page invariant already pins **24 HTML pages** with exact script/template composition per page kind [VERIFIED: this session]. What is missing is:

1. `validate` never loads `themes.json` - `collectFindings()` has no theme check at all [VERIFIED: scripts/lib/validate.mjs:492-533].
2. No committed fixture proves the 24 pre-existing artifacts are byte-identical to v1.3; today only a transient `git diff` does.
3. The first-paint filmstrip (deferred by 19-CONTEXT D-08) and the Phase 20 UAT matrix have not run against the final artifact.
4. BOM input to `loadThemes` is untested (CRLF is already pinned) [VERIFIED: scripts/lib/themes.test.mjs:625-638].

**Primary recommendation:** add one `checkThemes()` pass to `collectFindings()` that consumes the engine's own primitives (`loadThemes`, the exported live-folder predicate, `validateTheme`, `checkContrast`) and emits four buckets in fixed order; prove byte regression with a committed SHA-256 fixture hashing the committed artifact bytes (index.html reconstructed by removing the one hero hunk, whose v1.3 baseline hash was verified at plan time); run the filmstrip as a rAF frame sampler (theme attribute + computed background per frame) rather than racy screenshots.

## Codebase Facts (verified this session)

| Fact | Evidence |
|------|----------|
| `validate` has no theme check; `collectFindings` runs folder/manifest/coverage/self-contained/readme/component/encoding checks only | `scripts/lib/validate.mjs:492-533` |
| Findings are plain `{level, code, message, path?}` objects; `--json` prints `{ok, summary, findings}` unchanged | `validate.mjs:29-31`; `scripts/catalog.mjs:427-438` |
| The engine already exposes every primitive: `loadThemes` (single disk read), `validateTheme`, `checkContrast`, `validateThemeFile` | `scripts/lib/themes.mjs:201-220, 338-417, 465-523` |
| The catalogue-visible predicate is private (`liveThemeFolders`, `liveThemeMockups`) and manifest-ordered by numeric `order` then bytewise folder | `themes.mjs:419-429` |
| Contrast findings carry `{code, theme, pair, role, ratio, minRatio, message}`; exemption anomalies are separate codes (`exemption-stale`, `exemption-ratio`, `exemption-unknown-pair`, `exemption-duplicate`, `exemption-invalid`) | `themes.mjs:344-416` |
| `CONTRAST_EXEMPTIONS` is empty today (all 21 themes pass all 8 pairs) | `themes.mjs:252`; `17-VERIFICATION.md` truth 4 |
| `loadThemes` parses raw UTF-8 text with `JSON.parse`; a BOM would throw (JSON does not allow U+FEFF as leading whitespace) | `themes.mjs:507-523` |
| CRLF themes.json already parses to the same object (pinned); BOM is not pinned | `themes.test.mjs:625-638` |
| Artifact registry: `ROOT_GENERATED_NAMES` has 5 root names incl. `theme-preview.html`; `expectedArtifacts` returns 26 paths (5 root + 21 variants) | `scripts/lib/artifacts.mjs:29-35, 59-74` |
| Successor pins already live: 26 artifacts (`variants.test.mjs:63-66`), 24 HTML pages with theme-preview branched at 2 classic scripts / 0 templates (`artifacts.test.mjs:343-385`), 23 root templates (`render.test.mjs:177-181`) | listed tests |
| Current gate: `generate --check` 26 artifacts up to date; `validate --strict` 0 errors/0 warnings; `node --test` 348 tests, 347 pass, 1 host skip, 0 fail | this session |
| The v1.3 baseline of `index.html` is exactly today's file minus the line `    <a href="theme-preview.html">Theme preview</a>\n`; reconstruction equals `git show 3dc745e^:index.html` byte-for-byte, SHA-256 `1c47e3836d6f4bdcb622bb18866de764f76a8cd4f6bc08fd12bd82b644e5ed7c` | measured at plan time |
| The 24 baseline artifacts are unchanged since the v1.3 archive commit `a837cda`: `git diff --name-only a837cda HEAD -- catalogue.json components.json components.html "*_ui/variants.html"` is empty | measured at plan time |
| `.planning/ui-reviews/` is **not** in `.gitignore` today | `.gitignore` 29 lines |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|--------------|----------------|-----------|
| Theme content checks + code mapping | Validate library (`scripts/lib/validate.mjs`) | Engine (`themes.mjs`) supplies every check | Validate owns findings/severity; the engine owns the contract so validate cannot disagree with generate |
| Live-theme predicate | Engine (`themes.mjs`) | Manifest | One predicate, exported rather than re-implemented (PITFALLS 3) |
| Determinism of rendered bytes | Engine + artifact registry | Test suite | Pure functions; the test proves repeat/shuffled/CRLF+BOM identity |
| Byte-regression baseline | Test fixture + test suite | Artifact registry | A committed hash fixture is the only durable proof across checkouts |
| Browser behaviour (first paint, history, 320 px, focus, color-scheme) | Browser / Client | UAT harness (Playwright MCP + throwaway HTTP server) | Only a real browser can see paint and history |

## Approach

### 1. Validate integration (D-01, D-02)

`collectFindings()` gains one `checkThemes(rootDir, manifest, findings)` call immediately after `checkManifestEntries` (manifest/disk parity), and `summary.themesChecked` counts the live themes it validated (0 when skipped).

- **Absent `themes.json` is skipped, not failed.** `generate` already owns "themes.json must exist" (`loadThemes` throws `theme-load`), and several unrelated test trees construct minimal repos without a theme file. Validate's job is the *content* gate; a missing file is a generate error. This keeps the change surface to one module and avoids coupling every fixture tree to a valid theme file. Pinned by a test.
- **Mapping the four codes.** `THEME-01-invalid-token` ← `theme-load`, `theme-schema`, `theme-key`, `theme-token-set`, `theme-invalid-hex|radius|font`, `theme-banned-character`; `THEME-02-theme-set-mismatch` ← set difference vs `liveThemeFolders` (one finding per missing/extra key, manifest order then sorted extras) and `theme-default`/`theme-coverage`; `THEME-03-contrast-fail` ← `checkContrast` findings with code `contrast-fail` (theme, pair, ratio, minRatio in the message); `THEME-04-stale-exemption` ← the exemption family (`exemption-stale` first-class; the other exemption codes fold here with the engine sub-code in the message).
- **Fixed order.** Collect into four buckets, then append THEME-01, THEME-02, THEME-03, THEME-04 - shape → set → contrast → exemptions - each bucket in manifest order then matrix order. Never throw: every engine call is wrapped per theme so one bad theme cannot hide the rest.

### 2. Determinism (D-06)

Already pinned: per-theme token shuffle for CSS, reversed theme map for the page, CRLF themes.json. Add the missing pins in one acceptance suite:

- `loadThemes` strips one leading U+FEFF (the same normalisation convention `markdown.mjs` uses) so BOM+CRLF input is *pinned as equal*, not as a crash.
- Rendering the full 26-artifact set twice is byte-identical.
- A themes.json object with **top-level** keys reversed, the theme map reversed and each token object reversed renders every artifact identically (the renderers iterate `TOKEN_KEYS`, `themeEntries` and `MATRIX` - never input key order).

### 3. Byte-regression baseline (D-07)

Fixture `scripts/lib/fixtures/v13-artifact-baseline.json`:

- `sourceCommit: a837cda` (v1.3 archive; the 24 paths unchanged since - verified above), `algorithm: sha256`, `refresh` procedure.
- `artifacts`: path → SHA-256 for `catalogue.json`, `components.json`, `components.html` and the 21 `<folder>/variants.html` (24 entries).
- `indexHtml`: `{ path, exceptionHunk, baselineSha256 }` - the test removes exactly one occurrence of the hunk and hashes the result.
- `newArtifacts: ["theme-preview.html"]` - asserted present in the expected set and absent from the baseline map.

The test hashes the **committed bytes** (the shipped artifacts) and additionally asserts the rendered bytes equal the committed bytes, so neither a stale renderer nor a hand-edited artifact can pass. Refresh: `KD_RECORD_BASELINE=1 node --test scripts/lib/byte-baseline.test.mjs` rewrites the fixture from the current tree; review the diff before committing.

### 4. Browser UAT + filmstrip (D-03, D-04)

Re-run the ten Phase 19 D-08 rows against the final artifact (cold valid/invalid key, live switch with mutation sentinel + scrollY + typed value, Back/Forward, popstate instrumentation, `file://`, JS-off, 320 px, focus ring, native `color-scheme`), then the filmstrip:

- Throwaway `http.createServer` on 127.0.0.1 (STATE tooling note: the in-app shim strips `location.hash`).
- Filmstrip = per-frame sampler installed before navigation (`requestAnimationFrame` loop recording `document.documentElement.dataset.theme` and `getComputedStyle(document.documentElement).backgroundColor` for the first N frames), cold-loading `#theme/<key>` for 3 themes: `imperial_ui` (default dark), `cyberpunk_light_ui` (light) and the dark theme with the highest minimum matrix ratio (measured and recorded). Assert every captured frame's background equals that theme's `background` token - never the default's - and save screenshots to `.planning/ui-reviews/` (gitignored; add the rule).
- Playwright is available as MCP browser tooling, not as an npm dependency - zero deps holds.

## Pitfalls Specific to This Phase

1. **Making `validate` throw.** The theme check must never propagate a `ThemeError` - it is one more section of a function documented "returns structured findings, never calls process.exit". Wrap per theme.
2. **Re-implementing the live predicate.** Use the exported engine predicate; a second filter is PITFALLS 3 waiting to happen.
3. **Hashing working-tree bytes under the LF filter.** `.gitattributes` forces LF, but hash the committed bytes read with `readFile` (no git clean filter) and never `git hash-object` (STATE tooling note: it applies the clean filter).
4. **A fixture that hashes itself.** The fixture must not be regenerated as a side effect of a normal test run; writing is behind `KD_RECORD_BASELINE`.
5. **Index exception too loose.** Remove the hunk exactly once (assert occurrences === 1); a regex or a global strip would accept extra drift.
6. **Filmstrip race.** Screenshotting "the first frame" is racy; the rAF sampler records what the compositor would paint, and the screenshot is corroboration only.
7. **Revealing the select / first paint in JS-off**: no page change is allowed in this phase; if any artifact renders differently after the validate/BOM work, `generate --check` fails and the change is wrong (theme-preview.html must stay 40,795 bytes).

## Open Questions (RESOLVED)

1. **Where do theme checks go in `collectFindings`?** RESOLVED: immediately after `checkManifestEntries`, before `checkCoverage`; fixed bucket order inside.
2. **What happens when themes.json is absent?** RESOLVED: skip silently; `generate` owns the required-file error. Test-pinned.
3. **How is the index.html exception asserted?** RESOLVED: fixture stores the exact hunk + v1.3 baseline SHA-256; the test removes one occurrence and compares. Baseline hash verified at plan time against `git show 3dc745e^:index.html`.
4. **How do we pin BOM normalisation?** RESOLVED: strip one leading U+FEFF in `loadThemes` (same convention as markdown), test BOM+CRLF loads equal and renders identical bytes.
5. **Is a UI-SPEC required?** RESOLVED: no - the deterministic UI gate returned `frontend: true` (the word "page" in the roadmap) but `block: false` and this phase changes no UI; the workflow proceeds without one.
6. **Is an API-coverage matrix required?** RESOLVED: no - the detector over the phase scope returned `detected: false`.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Validate integration | HIGH | Every engine primitive and the findings model read from source this session |
| Determinism | HIGH | Renderers iterate fixed schema arrays, never input object order; CRLF already pinned |
| Byte baseline | HIGH | The v1.3 index baseline was reconstructed and byte-compared to the git blob at plan time; the 24 other paths are unchanged since `a837cda` |
| Browser UAT | MEDIUM-HIGH | Phase 19 executed the same matrix in Chromium; filmstrip sampler is new but data-only |

**Overall confidence:** HIGH.

## Sources

- Repository source read this session: `scripts/lib/validate.mjs`, `themes.mjs`, `theme-preview.mjs`, `artifacts.mjs`, `catalog.mjs`, `artifacts.test.mjs`, `themes.test.mjs`, `validate.test.mjs`, `.gitignore`, `.gitattributes`.
- Prior phase evidence: `16-VERIFICATION.md`, `17-VERIFICATION.md`, `18-VERIFICATION.md`, `19-VERIFICATION.md`, `19-02-SUMMARY.md` (UAT row detail), `19-CONTEXT.md` (D-08 deferral).
- `.planning/research/SUMMARY.md` and `PITFALLS.md` (determinism, first paint, byte gate, pinned-count churn).
- Local measurements: `node --test` (348/347/1 skip), `generate --check` (26), `validate --strict` (0/0), git blob comparison for the index baseline.

---
*Research completed: 2026-12-08*
