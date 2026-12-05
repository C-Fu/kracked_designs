# Phase 3: Documentation & Prompt Formula - Context

**Gathered:** 2026-12-05
**Status:** Ready for planning
**Revised:** after auditing the real README/prompt state — the roadmap's estimates (9 recorded prompts, 12 new themes, mojibake to fix) all turned out to be wrong. The corrected facts below govern.

<domain>
## Phase Boundary

Every theme folder and the repo root explain the design in the house format, so a stranger (or an AI) can understand what each mockup is, where its look came from, and which parts they can lift. This phase writes **documentation only**. It does not change the catalogue page (Phase 4), the mockup HTML (never), or the manifest schema.

Deliverables:
- A root `README.md`: the premise, the prompt formula as a phrase→effect table, and an index of all themes.
- A `README.md` in each of the 21 built themes (the seed has none).
- A docs check in `scripts/catalog.mjs` so a missing section fails the build.
- A component-uniformity audit recorded for the v2 backlog.
</domain>

<decisions>
## Implementation Decisions

### What the audit actually found (governs the plan)
| Roadmap said | Reality |
|---|---|
| 9 folders keep recorded prompts | **5** verbatim prompts exist: `first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`. The other 17 are reconstructed (including `cyberpunk_ui`, `teenage_engineering_ui`, `yumeroom_ui`, which have no recorded prompt). |
| 12 new themes need READMEs | **17 folders have no README at all**; the 5 that do are missing most house sections. 21 built themes need a full README. |
| Mojibake (`�?"`) in `shoes_ui`/`metro_ui` READMEs | **None.** All 5 existing READMEs are clean UTF-8. The mojibake was in `.planning/` files (em dashes), not the site. |

### House format (from `gundam_ui/README.md`, the best example)
1. `# Title`, then one-line description.
2. `## Original Prompt` — the verbatim prompt in a blockquote, or the reconstructed one with an explicit warning line.
3. `## Design Language & System` — colour tokens with hex, type stack, density, materials.
4. `## Visual & Material Translation` — a three-column table: Reference Element → Visual/Material Attribute → UI System Translation.
5. `## Key Features & Isolated UI Components` — numbered, each with an addressable `CMP-0N // NAME` identifier.
6. `## Reference Material` — inline images or relative links; clips by link only.
7. `## Files` — what is in the folder.

### Prompt honesty
- A verbatim prompt is quoted exactly and **not** marked reconstructed.
- A reconstructed prompt carries a fixed warning line, verbatim, so it is greppable and visible:
  `> ⚠️ **Reconstructed prompt** — written from the mockup's code and palette. Replace it with the original if you have it.`
- The manifest's `prompt_reconstructed` boolean is the source of truth; the docs check verifies the README agrees with it.

### Docs check
- A new `checkReadmes()` in `scripts/lib/validate.mjs`, surfaced by `catalog.mjs validate`, requiring each built theme README to contain all seven section headings, and requiring the reconstructed-prompt marker exactly when `prompt_reconstructed` is true (and absent when it is false).

### Decided autonomously
- [Scope] The seed theme gets **no** README — it has no mockup to document. It stays visible via `references/INDEX.md`.
- [Scope] Root README lives at `README.md` and is the GitHub landing page.
- [Scope] Existing 5 READMEs are **extended**, not rewritten, so the author's recorded prompts stay byte-for-byte.

### Claude's Discretion
- Exact prose for the 17 reconstructions; taglines; the wording of the component lists; how many components to enumerate per theme (aim for the ones a reader would actually reuse).
</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- `scripts/lib/validate.mjs` — pure checks, `finding(level, code, msg, path)`, `collectFindings` summary.
- `scripts/lib/manifest.mjs` — `loadManifest` gives every entry with `prompt`, `prompt_reconstructed`, `palette`, `density`, `tags`.
- `mockups.json` — the single source of truth the docs check cross-references.

### Established Patterns
- Checks never log or exit; the CLI owns output and exit codes.
- Tests use `node:test` with `mkdtemp` fixtures.
- `CHK-05` already validates backticked paths and markdown links in every `*_ui/README.md` and the root README, so a README that links `references/x.png` must have that file on disk.

### Integration Points
- Phase 4 reads `mockups.json` for cards; the READMEs are the "learn more" destination, so their relative links must survive the catalogue page.
- The docs check becomes part of the `validate` gate Phase 4 depends on.
</code_context>

<specifics>
## Specific Ideas

- The prompt formula section must name at least 10 phrases with a real example folder each (success criterion 3), e.g. *"lots of negative space"* → `gundam_ui`.
- Density is a documented lever: consumer/personal/home → negative space; enterprise → packed, no negative space.
- Scores: `gundam_ui` is the reference for a *consumer* README; `first_order_ui` for an *enterprise component kit*.
</specifics>

<deferred>
## Deferred Ideas

- Adding `data-component` attributes to the 19 themes that lack them (only `gundam_ui` and `yumeroom_ui` have them). That is a mockup edit, forbidden by the non-destructive constraint; recorded for v2 as a CATL item.
- Replacing reconstructed prompts with the author's originals — the author supplies them when they have them.
</deferred>
