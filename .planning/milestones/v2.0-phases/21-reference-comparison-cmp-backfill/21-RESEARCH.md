# Phase 21: Reference Comparison & CMP Backfill - Research

**Researched:** 2026-12-08
**Domain:** Zero-dependency static-site generation (stock Node ESM) + author-content backfill in a frozen-mockup catalogue
**Confidence:** HIGH (every claim below was read from the working tree, not from training data)

## Summary

The comparison surface belongs in the already-generated per-theme `variants.html`, which every live card links and which already bakes that theme's README into a reader drawer. The renderer (`scripts/lib/variants.mjs`) is a pure string function driven by `renderVariantsPage(manifest, entry, readmes)`; the artifact registry (`scripts/lib/artifacts.mjs`) expands it for exactly the 21 non-seed themes with pages, and `scripts/catalog.mjs generate` writes all 26 artifacts. The reference section therefore needs two pieces of data that are not in the manifest today: the documented source note from `references/INDEX.md` and the intrinsic pixel size of each image. Both must be injected into the pure renderer (like `readmes` already is) so that every caller - `generate`, the byte-baseline test and the variants tests - renders identical bytes.

`mockups.json` gives 10 live themes with references (43 files: 36 images, 7 `.mp4` clips) plus the `abstract_brutalist_ui` seed. Extensions present: `.jpg`, `.png`, `.webp`, `.avif`, `.mp4`. There are no image libraries and none may be added, so intrinsic sizes come from a small hand-written header parser (PNG/JPEG/GIF/WebP are enough; AVIF is explicitly allowed to render without dimensions by the UI-SPEC). `references/INDEX.md` matches only three manifest files by exact path (`harry_potter_moodboard_ui/references/harry-potter-collage.jpg`, `yumeroom_ui/references/y2k-bedroom.jpg` and one Wipeout clip), so the source-note path must be exact-match-only and most rows legitimately render without a note.

For CMP backfill, the three target READMEs have **zero** `data-component` / `data-ui-component` hooks in their frozen HTML (verified with `parseHtmlHooks`), so every authored entry will honestly be `readme-only` - no matched, no ambiguous, no invented join. Authoring real CMP rows moves the three themes out of `coverage.cmpLessThemes` (which keeps only the seed), raises `readmeEntries`/`readmeOnly`/`components` by the number of rows, and - because `catalogue.json` carries the corpus-derived `counts.componentCount` - also changes that one number. That is the only catalogue.json delta the phase may produce; references stay internal (D-03).

**Primary recommendation:** add one pure module `scripts/lib/references.mjs` (INDEX parsing, image-header sizing, URL encoding, section rendering), thread its loaded data through `expectedArtifacts` as an optional 4th data input, regenerate with `generate`, and re-pin the Phase-20 byte baseline exactly once in the final plan after both byte-changing plans land.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Reference metadata extraction (INDEX notes, image header sizes, file classification) | Build-time Node (`scripts/lib/references.mjs`) | - | Needs `fs`; must never run in the browser (no fetch, JS-off support required). |
| Reference section markup + CSS | Static HTML renderer (`scripts/lib/variants.mjs`) | Build-time Node | The page is baked static HTML; the section is a sibling of the header. |
| Artifact expansion and byte gates | Build tooling (`scripts/lib/artifacts.mjs`, `scripts/catalog.mjs`) | - | One registry drives `generate` and `generate --check`. |
| CMP authoring | README content (`harry_potter_moodboard_ui/`, `metro_ui/`, `shoes_ui/`) | - | The parser reads README text; the mockup HTML is frozen. |
| CMP indexing and statuses | Build-time Node (`scripts/lib/components.mjs`) | - | Statuses fall out of the Phase 7 join rules; never hand-edited. |
| Public outputs | Generated artifacts (`*/variants.html`, `components.json`, `components.html`, `catalogue.json`) | - | Committed bytes served by GitHub Pages. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js built-ins (`node:fs`, `node:path`, `node:test`, `node:assert/strict`) | Node 26.13.1 on this machine; project floor 18 | File reads, POSIX paths, tests | Project constraint: zero npm dependencies, stock Node only. |
| No image library | - | Header parsing | `image-size`-class packages are forbidden by the zero-dependency constraint; the needed headers are a few fixed offsets. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `node:buffer` (`Buffer.readUInt32BE`, `readUInt16LE`, `readUIntLE`) | built-in | Endian-aware header reads | Every image-size branch. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Hand-written header parser | `image-size` npm package | Forbidden: adds a dependency and a lockfile to a zero-dep repo. |
| Injecting data into the pure renderer | Reading files inside `renderVariantsPage` | Breaks purity/determinism and the `generate --check` byte contract; every caller must load the same corpus anyway. |
| Injecting data into the pure renderer | Pre-computing sizes into `mockups.json` | Changes the manifest schema and `catalogue.json` envelope; D-03 forbids new reference data in public output. |

**Installation:** none - no packages are installed by this phase.

## Package Legitimacy Audit

Not applicable: this phase installs no npm/pip/cargo package.

## Architecture Patterns

### System Architecture Diagram

```
mockups.json ─────────────┐
references/INDEX.md ──────┼─► loadReferenceAssets(root, manifest)
<folder>/references/* ────┘      │  notes: Map<path, note>
(image headers)                 │  sizes: Map<path, {width,height}>
                                ▼
catalog.mjs generate ──► expectedArtifacts(manifest, componentsIndex, readmes, themeFile, referenceAssets)
                                │
                                ├─► renderVariantsPage(manifest, entry, readmes, referenceAssets)
                                │        └─► renderReferenceSection(entry, assets) ──► <section class="refs">
                                │
                                └─► renderCatalogueJson(manifest, componentsIndex.counts.components)

<theme>/README.md ─► parseReadmeComponents ─► buildComponentIndex ─► components.json / components.html
```

### Recommended Project Structure

```
scripts/lib/
├── references.mjs        # NEW: INDEX parser, image header sizer, URL encoder, section renderer, loader
├── references.test.mjs   # NEW: format fixtures, real-corpus checks, escaping, absence, determinism
├── variants.mjs          # MODIFIED: import renderer, add CSS, insert section, 4th data argument
├── variants.test.mjs     # MODIFIED: page-level placement/absence/CSS/link tests
├── artifacts.mjs         # MODIFIED: optional 5th data argument passed to the variants render closure
├── byte-baseline.test.mjs# MODIFIED (final plan): load reference assets; refresh provenance
└── fixtures/artifact-baseline.json  # RENAMED+REFRESHED (final plan) from v13-artifact-baseline.json
scripts/catalog.mjs       # MODIFIED: load assets once and pass to expectedArtifacts
```

### Pattern 1: Pure renderer + injected corpus

**What:** `renderVariantsPage` already takes `readmes`; reference data follows the same shape (an object of maps with a safe default).
**When to use:** Any renderer consumed both by the CLI and by tests.
**Example:** `renderVariantsPage(manifest, entry, readmes = {}, referenceAssets = {})` where `referenceAssets = { notes: Map, sizes: Map }`.

### Pattern 2: Percent-encode each path segment

**What:** `references/threadsdownloader.com_4dd462 (1)_1.mp4` must stay valid in `href`/`src`.
**Rule:** split the POSIX-relative path on `/`, `encodeURIComponent` each segment, rejoin with `/`, then HTML-escape the result.

### Pattern 3: Exact-match INDEX notes

The INDEX table's first cell is a backticked path. Strip the backticks, compare to the manifest path verbatim; no basename or fuzzy fallback. Rows whose first cell is not a single path (`references/wip3out/ (four ...)`) never match.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Image dimension parsing | A full image decoder | ~60 lines of header reads for PNG/JPEG/GIF/WebP | Only width/height are needed; decoding pixels is out of scope and expensive. |
| Markdown table parsing | A Markdown parser | Line split on `|` for INDEX.md only | The INDEX table is a fixed 4-column house table; the full markdown renderer already exists for READMEs. |
| Reference-section HTML | A templating engine | Template literal + `esc()` | The rest of the renderer is hand-written template literals; consistency matters for byte determinism. |

**Key insight:** every "library" here would violate the zero-dependency constraint anyway; the only defensible builds are the tiny parsers above.

## Common Pitfalls

### Pitfall 1: The byte baseline is a committed pin, not a test you can ignore

**What goes wrong:** `scripts/lib/byte-baseline.test.mjs` pins SHA-256 of all 24 pre-existing artifacts (catalogue.json, components.json, components.html and 21 variants pages). Any reference-section or CMP change makes it fail.
**Why it happens:** deliberate artifact changes are expected to retire the pin in the same change.
**How to avoid:** refresh exactly once, in the final plan, after both byte-changing plans; rename the fixture and update its provenance so it no longer claims v1.3 identity.
**Warning signs:** `... drifted from the v1.3 baseline`.

### Pitfall 2: `catalogue.json` is not byte-frozen

**What goes wrong:** a plan that promises "catalogue.json unchanged" fails `generate --check`, because `counts.componentCount` is threaded from the component index.
**Why it happens:** the CMP backfill adds records.
**How to avoid:** treat the single `counts.componentCount` line as the only allowed delta, assert the parsed object differs only there, and record before/after in the SUMMARY.

### Pitfall 3: README edits also change that theme's `variants.html`

**What goes wrong:** after authoring CMP rows, three variants pages are stale too, not just `components.*`.
**Why it happens:** `variants.html` bakes the README into a `<template data-readme>` reader drawer.
**How to avoid:** always regenerate the whole artifact set in the final plan and refresh the baseline after regeneration.

### Pitfall 4: CMP descriptions can trip unrelated validators

**What goes wrong:** `validate --strict` fails if a description contains a backticked filename with a known extension that does not exist (`CHK-05-backticked-path`), or a raw `|` that breaks the table row.
**How to avoid:** keep descriptions free of pipes; only backtick identifiers/classes or files that exist (`index.html`); prefer plain id/class names.

### Pitfall 5: Concurrent agents share this working tree

**What goes wrong:** another session can move HEAD or leave modified files while this phase is planned/executed; `generate --check` was already red for another phase's in-flight `theme-preview.html` during this research.
**How to avoid:** plans touch only their own file set, verifies are scoped to the phase's own tests plus the project gates, and commits name files explicitly.

### Pitfall 6: URL encoding is not optional

**What goes wrong:** spaces and parentheses in clip names break `src`/`href` in some contexts and produce non-deterministic escaping.
**How to avoid:** per-segment `encodeURIComponent`, then `esc()`.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| In-grid live iframes | One viewer iframe + per-theme static listings | v1.2 | The variants page is the only per-theme surface; the reference section is static HTML there. |
| Hand-written component lists | CMP rows parsed by the Phase 7 indexer with honest statuses | v1.2/v1.4 | Backfilled rows flow into `components.json`/`components.html` automatically. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Only PNG/JPEG/GIF/WebP images appear in the manifest; AVIF has no size. | Standard Stack | If a new format is added, the image renders capped at 100% without width/height - allowed by the UI-SPEC, never upscaled. |
| A2 | The three READMEs' CMP tables can be placed under a new `### Isolated UI Components` heading without breaking the house-format validator. | Architecture Patterns | Validator only requires the section regex (`Key Features` or `Isolated UI Components`), already satisfied; if it objected, rows could still live under the existing heading. |

**If this table is empty:** All claims in this research were verified or cited - no user confirmation needed.

## Open Questions (RESOLVED)

1. **Where does the comparison go?**
   - What we know: D-01 locks it to `<folder>/variants.html`; every live card links that page.
   - RESOLVED: a `.refs` section between `</header>` and the variant listing.

2. **Where do dimensions and INDEX notes come from at generation time?**
   - What we know: the renderer is pure and the manifest carries only paths.
   - RESOLVED: a new `loadReferenceAssets(root, manifest)` reads image headers and `references/INDEX.md`; the result is injected like `readmes`.

3. **How do the three themes' CMP entries classify?**
   - What we know: `parseHtmlHooks` returns `[]` for all three frozen pages.
   - RESOLVED: every entry is `readme-only`; `cmpLessThemes` becomes `["abstract_brutalist_ui"]`.

4. **How is the byte-baseline pin retired?**
   - What we know: it pins the 24 pre-existing artifacts and is refreshed with `KD_RECORD_BASELINE=1`.
   - RESOLVED: rename it to `artifact-baseline.json`, update provenance to the v2.0 post-phase-21 tree, refresh once in the final plan, and review the diff.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | All scripts/tests | ✓ | 26.13.1 (project floor 18) | - |
| Git | History-preserving operations | ✓ | 2.55.0.windows.5 | - |
| Network | Nothing in this phase | not needed | - | - |

**Missing dependencies with no fallback:** none.

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Static catalogue, no auth surface. |
| V3 Session Management | no | No sessions. |
| V4 Access Control | no | Public static content. |
| V5 Input Validation | yes | Manifest paths are POSIX-normalised and repo-bounded (`normalisePath`); reference filenames are escaped with `esc()` after per-segment URL encoding; INDEX notes are escaped text. |
| V6 Cryptography | no | No cryptographic code added (the baseline uses `sha256` only as a test hash). |

### Known Threat Patterns for static HTML generation

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Hostile filename injected into `src`/`alt`/`aria-label` | Tampering / XSS | `esc()` on every interpolated value; URL segments percent-encoded first. |
| Path traversal via a reference path | Tampering | Manifest validation (`normalisePath` rejects `..` and absolute paths). |
| Broken image leaking a filesystem path | Information disclosure | `alt` carries only the basename; `src` is folder-relative. |
| Template breakout into the baked README store | Tampering | The new section is outside `<template>`, and `esc()` keeps `</template>` inert. |

## Sources

### Primary (HIGH confidence)
- Working tree inspection, 2026-12-08: `scripts/lib/variants.mjs`, `variants.test.mjs`, `components.mjs`, `artifacts.mjs`, `catalogue.mjs`, `manifest.mjs`, `html.mjs`, `validate.mjs`, `scripts/catalog.mjs`, `mockups.json`, `references/INDEX.md`, the three target READMEs, `scripts/lib/fixtures/v13-artifact-baseline.json`.
- Measured baseline: `node scripts/catalog.mjs validate --strict` → 0 errors, 0 warnings; `node --test scripts/lib` → 371 tests, 369 pass, 2 skipped; component index → `{"themes":22,"components":203,"readmeEntries":193,"htmlHooks":21,"matched":11,"readmeOnly":182,"htmlOnly":10,"ambiguous":0}`, `cmpLessThemes` = the three targets + the seed.
- `.planning/phases/21-reference-comparison-cmp-backfill/21-CONTEXT.md` (D-01..D-06) and `21-UI-SPEC.md` (approved).
- `.planning/ROADMAP.md` Phase 21 success criteria; `.planning/REQUIREMENTS.md` CATL-13/CATL-18.

### Secondary (MEDIUM confidence)
- MDN / GitHub Pages docs already captured in `.planning/research/STACK.md` (static hosting, iframe, fullscreen); not re-fetched because this phase adds no browser API.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - verified no dependencies are needed or allowed.
- Architecture: HIGH - all integration points read directly from source.
- Pitfalls: HIGH - the byte-baseline, catalogue count and README-bake interactions are visible in the code.

**Research date:** 2026-12-08
**Valid until:** 2027-01-07 (stable repo internals)
