# Research Summary — kracked_designs

**Synthesized:** 2026-12-05
**Sources:** STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md (`.planning/research/`)
**Overall confidence:** HIGH for repo facts and hosting limits; MEDIUM-HIGH for UX judgements.

## The one-sentence architecture

This repo is **a content repository with a tiny idempotent generator**: files on disk plus one authored `mockups.json` are the only sources of truth, and the root catalogue page is generated from them — nothing else is.

## Stack (prescriptive)

| Layer | Choice | Why |
|-------|--------|-----|
| Hosting | GitHub Pages, deploy from `master` **/(root)**, committed **`.nojekyll`** | Root deploy makes every `<subject>_ui/index.html` a live URL with no rewrites. `.nojekyll` makes the served tree byte-for-byte and removes Jekyll (unsupported on Windows, silently skips `_`/`.` paths, and would convert each folder's `README.md` into a colliding `index.html`). |
| Catalogue page | **One** hand-written `index.html`: vanilla HTML + inline CSS + one `<script type="module">` | A few hundred lines. No framework, no Tailwind for the catalogue itself. |
| Preview | Exactly **one lazy `<iframe>`**, never N | Each mockup loads the Tailwind Play CDN (~400 KB) + fonts; an N-iframe grid multiplies that against the 100 GB/month budget. |
| Routing | **Hash routing** (`#/gundam_ui`) via `replaceState` seed + `pushState`/`popstate` | Works on Pages, `file://`, and any static server with no 404 fallback. Clean paths would need one. |
| Fullscreen | `requestFullscreen()` on the **wrapper div**, not the iframe; handle the rejected promise | Keeps back/next/fullscreen chrome visible; iframe-initiated fullscreen already works via `allowfullscreen`. |
| Tooling | **Stock Node ESM `.mjs`, built-ins only** (`fs/promises`, `path`, `util.parseArgs`, `child_process.execFile` for `git mv`, `node --test`) | Zero npm dependencies is a hard constraint and costs nothing here. Normalise manifest paths to POSIX. |
| Validation | `node --test` + a `--check` exit code | Free drift guard; wire to a pre-push step later. |

**Do not**: use Tailwind v4's `@tailwindcss/browser` in any mockup (at least `gundam_ui` uses the v3 `tailwind.config` object and would break); deploy from a `gh-pages` branch; add a CI build; render live iframes in the grid.

## Features — what makes this catalogue credible

**Table stakes (from PROJECT.md's core value):** full mockup listing, card grid with palette swatch, live preview, always-visible "open" fallback, per-mockup prompt + components, README link, consistent house format, root README prompt formula.

**Strongest differentiators (assets only this repo owns):**
1. **Copy-prompt button** — screenshot galleries can't offer it; they don't own the prompt.
2. **Live iframe preview** — beats screenshot galleries.
3. **Density facet (consumer/home ↔ enterprise)** — native to the author's own formula.
4. **Public `catalogue.json`** — makes the "reference library for AI" promise literal (deferred to v2).

**Anti-features confirmed out:** accounts, CMS, analytics, comments, CI builds, screenshot-only gallery, mockup aesthetic edits, code viewer, runtime README scraping.

**Dependency root:** the manifest gates every listing/filter/search/detail feature. It must exist before any gallery UI.

## Architecture — the one collision

`<subject>_ui/index.html` cannot be both the authored mockup and a generated card. **Resolved:** the mockup owns the folder's `index.html`; the generator writes **only** the root `/index.html`. Per-theme "pages" become sections of the root catalogue, not generated files inside each folder.

Ownership boundaries that prevent drift:
- **Authored, never generated:** mockup `index.html`, every theme README, root README prose, `references/INDEX.md`.
- **Generated, always overwritable:** root `/index.html` (+ its baked data). Header-marked with a generation banner.
- **The manifest is the only spec.** Hands never edit generated files.

## Decisions this research forced (already applied to REQUIREMENTS.md)

1. **A baseline commit is a hard prerequisite** — the corpus was untracked, so `git mv` could not preserve anything. Fixed (committed before requirements).
2. **There are 18 root mockups, not 16** — `wipeout_enterprise_dashboard_dark_mode.html` and the new `wipeout_enterprise_design_system_reference.html` were added.
3. **The root cyberpunk dark HUD is byte-identical to the committed `cyberpunk_ui/index.html`** — delete, don't re-file.
4. **Root mockups are genuinely self-contained** — zero relative asset references, so relocation cannot break them. All risk lives in README links and asset matching.
5. **The four reference clips are ~91 MB** — committed only after the author compresses them; originals stay out of git.
6. **`.planning/` is currently published** under Pages (`.nojekyll` does not hide dotfolders). Excluded in Phase 1.

## Watch out for

- **Jekyll/README collisions** — every theme folder has both `README.md` and `index.html`; without `.nojekyll` Jekyll would convert the README over the mockup.
- **The N-iframe bandwidth trap** — one viewer, not a wall of frames.
- **`position:fixed` / `100vh` mockups clipped** in short preview containers — previews need a real viewport, not thumbnails.
- **Over-granting `sandbox`/`allow`** — same-origin mockups need none of the cross-origin advice; adding it breaks audio autoplay and fullscreen.
- **Mojibake** (`�?"`) in existing text files — rewrite affected prose fresh as UTF-8; never round-trip a file through an editor to "fix" it.
- **Multi-page folders** (`cyberpunk_ui`, `wipeout_ui`, `yumeroom_ui`, `first_order_ui`) — the manifest must model `pages[]` with a default, or variants vanish from the catalogue.

## Implied phases (coarse granularity — proposal, not final)

| # | Phase | Covers |
|---|-------|--------|
| 1 | Foundation & publishing plumbing | FNDN-01..06 |
| 2 | Theme reorganisation | THEME-01..07 |
| 3 | Documentation and prompt formula | DOCS-01..08 |
| 4 | Catalogue, live preview and discovery | CATL-01..09 |

## Open questions carried into planning

- **Mobile preview:** scaled live frame vs tap-to-open — decide in Phase 4 with a real phone.
- **README link targets:** GitHub blob URLs (rendered markdown) vs Pages paths — settle in Phase 4 before generating links.
- **Component index feasibility:** whether `CMP-0N` / `data-component` lists are uniform enough across themes to parse — a content audit in Phase 3, not a v1 requirement.
