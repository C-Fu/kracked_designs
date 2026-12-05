# Requirements: kracked_designs

**Defined:** 2026-12-05
**Core Value:** Anyone (human or AI) can go from "which mockup looks like what I need" to "here is its prompt, design language, palette, components, and live preview" in one click — because every mockup is catalogued, previewable, and documented consistently.

## v1 Requirements

Requirements for the first published milestone. Each maps to exactly one roadmap phase.

### Repository Foundation

- [x] **FNDN-01**: Every existing mockup, theme folder and reference asset is brought under version control on the published branch with its history intact (a branch reconciliation replacing the originally-planned baseline commit), and every file is byte-identical before and after
- [x] **FNDN-02**: The published Pages tree is served byte-for-byte from the repo root (no Jekyll processing, no markdown-to-index collisions)
- [x] **FNDN-03**: A single machine-readable manifest lists every theme folder, its pages, title, density, tags, palette, prompt and reference assets
- [x] **FNDN-04**: A zero-dependency Node script verifies the on-disk layout against the manifest (folder conventions, missing files, stray root mockups, broken README links, non-self-contained mockups) and exits non-zero on failure
- [x] **FNDN-05**: The file moves are scripted and idempotent — re-running them on an already-reorganised tree is a no-op, and every moved mockup is byte-identical (verified) to its original
- [x] **FNDN-06**: Internal planning artefacts cannot leak secrets into the published site: no secret-bearing file is tracked, `robots.txt` disallows `/.planning/`, and the fact that `.planning/` is publicly readable under a `.nojekyll` root deploy is documented rather than denied

### Theme Organisation

- [x] **THEME-01**: Every mockup lives in its own lowercase `<subject>_ui/` folder as `index.html`, with additional variants as clearly-named sibling pages in the same folder
- [x] **THEME-02**: The remaining 17 loose root mockups are all sorted into theme folders, leaving no `.html` files in the repo root except the catalogue index — including the author's hand-started `teenage_engineering_ui` folder, which is finished to the same convention as the scripted ones
- [x] **THEME-03**: The byte-identical duplicate of `cyberpunk_ui/index.html` is removed rather than re-filed
- [x] **THEME-04**: Each theme's reference images and videos sit in that theme folder, alongside the mockup(s) they informed
- [x] **THEME-05**: Reference clips are committed only after compression to a web-appropriate size, with the four originals (~91 MB) kept out of git
- [x] **THEME-06**: Unreferenced or unassignable assets (prayer-times dashboard screenshot, orphaned references) are logged in a single reference index with their status and intended destination
- [x] **THEME-07**: Every folder's existing README links and asset filenames resolve after reorganisation (e.g. `shoes_ui/README.md`'s link to a file that never existed)

### Documentation

- [x] **DOCS-01**: Every theme folder has a README documenting its design language and design system (colour tokens with hex values, type scale, materials, spacing/density), in the established house format
- [x] **DOCS-02**: Each README states the exact prompt used, with reverse-written prompts clearly flagged as reconstructed so the author can correct them
- [x] **DOCS-03**: Each README includes a Visual & Material Translation table that traces each reference element to the UI it became
- [x] **DOCS-04**: Each README includes a Key Features & Isolated UI Components section with individually addressable component entries
- [x] **DOCS-05**: Each README shows or links the theme's reference images and clips
- [x] **DOCS-06**: The root README explains what the repo is, that the designs are the author's own, and lists every theme with a one-line description
- [x] **DOCS-07**: The root README formalises the prompt formula and documents the individual phrases the author uses (subject, density consumer/home vs enterprise, preserve-X, interactivity, UI components, AI reference, one-page, dark/light) and what each one changes about the output
- [x] **DOCS-08**: New README prose is authored as valid UTF-8 — corrupted characters in legacy files are rewritten clean, never re-encoded blindly

### Catalogue & Preview

- [x] **CATL-01**: A GitHub Pages root index lists every mockup as a card showing its title and a representative preview, with the theme name and a short prompt one-liner
- [x] **CATL-02**: Selecting a mockup opens it live, fully interactive, in a full-viewport preview, with clear navigation to the previous/next mockup and back to the catalogue
- [x] **CATL-03**: Each mockup can be opened in its own tab at a stable, shareable address, and loading such an address cold restores that preview
- [x] **CATL-04**: The catalogue remembers which mockup is open when the browser's back/forward buttons are used
- [x] **CATL-05**: Every card carries an always-visible action to view the mockup's prompt and documentation, and to copy the prompt
- [x] **CATL-06**: The catalogue stays usable when a preview fails or scripts are disabled — users still reach every mockup's file and README
- [x] **CATL-07**: The catalogue is usable on a phone (single-column cards, preview that doesn't trap scrolling)
- [x] **CATL-08**: The catalogue can be filtered by style/tag, by density (consumer/home vs enterprise), and by searching titles and prompts
- [x] **CATL-09**: The catalogue index and card data are generated from the manifest, so adding a mockup never requires hand-editing the index

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Catalogue Extras

- **CATL-10**: A per-theme page on Pages listing all of a theme's variants with deep links
- **CATL-11**: A public `catalogue.json` endpoint for AI/tooling consumption
- **CATL-12**: A component index that aggregates every `data-component` / component entry across themes
- **CATL-13**: Before/after comparison between a reference image and the resulting mockup
- **CATL-14**: A self-hosted copy of the fonts/CDN assets so previews work fully offline

### Authoring Workflow

- **WORK-10**: A prompt-entry workflow that records new prompts against new mockups automatically
- **WORK-11**: Automatic generation of a README skeleton from a new mockup's structure

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| New mockup generation / design exploration | The author writes and generates mockups elsewhere; the repo curates them |
| Bundlers, frameworks, or npm dependencies in the catalogue | Static files on GitHub Pages, zero-build, stock Node only |
| CI build/deploy step | Pages serves the repo tree as-is; validation is a local script |
| Accounts, CMS, comments, analytics | No server-side behaviour; catalogue is public and static |
| Screenshot-only gallery | Loses the interactivity that is the point of every mockup |
| Editing mockups for aesthetics | Non-destructive: relocate and document only |
| Re-encoding or "repairing" existing HTML fonts/Tailwind versions | Mockups are frozen artefacts; upgrading the Play CDN would break some |
| Splitting already-committed light/dark variants into separate folders | Avoids churning committed mockups; variants stay as sibling pages |
| Storing the raw 91 MB reference clips | Compressed copies are committed instead; originals stay local |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FNDN-01 | Phase 1 | Verified |
| FNDN-02 | Phase 1 | Verified |
| FNDN-03 | Phase 1 | Verified |
| FNDN-04 | Phase 1 | Verified |
| FNDN-05 | Phase 1 | Verified |
| FNDN-06 | Phase 1 | Verified |
| THEME-01 | Phase 2 | Verified |
| THEME-02 | Phase 2 | Verified |
| THEME-03 | Phase 2 | Verified |
| THEME-04 | Phase 2 | Verified |
| THEME-05 | Phase 2 | Verified |
| THEME-06 | Phase 2 | Verified |
| THEME-07 | Phase 2 | Verified |
| DOCS-01 | Phase 3 | Verified |
| DOCS-02 | Phase 3 | Verified |
| DOCS-03 | Phase 3 | Verified |
| DOCS-04 | Phase 3 | Verified |
| DOCS-05 | Phase 3 | Verified |
| DOCS-06 | Phase 3 | Verified |
| DOCS-07 | Phase 3 | Verified |
| DOCS-08 | Phase 3 | Verified |
| CATL-01 | Phase 4 | Verified |
| CATL-02 | Phase 4 | Verified |
| CATL-03 | Phase 4 | Verified |
| CATL-04 | Phase 4 | Verified |
| CATL-05 | Phase 4 | Verified |
| CATL-06 | Phase 4 | Verified |
| CATL-07 | Phase 4 | Verified |
| CATL-08 | Phase 4 | Verified |
| CATL-09 | Phase 4 | Verified |

**Coverage:**
- v1 requirements: 30 total
- Mapped to phases: 30
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-05*
*Last updated: 2026-12-05 after initial definition*
