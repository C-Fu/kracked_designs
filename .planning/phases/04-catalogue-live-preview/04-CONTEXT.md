# Phase 4: Catalogue, Live Preview & Discovery - Context

**Gathered:** 2026-12-05
**Status:** Ready for planning
**Revised:** the generator and viewer were built during Phase 3 (the folder is disjoint from the READMEs), so this phase is *verification and hardening* of working code rather than a greenfield build.

<domain>
## Phase Boundary

The published Pages site lets a visitor browse every mockup as a card, preview any of them live, deep-link any preview, filter and search, and copy a prompt — all generated from `mockups.json`. This phase hardens and proves what exists. It does not add themes, edit mockup HTML, or change the manifest schema.

## What already exists (verified, not planned)

| Piece | Where | State |
|---|---|---|
| Generator + `--check` | `scripts/lib/render.mjs`, `scripts/catalog.mjs generate` | Working, deterministic, 8 tests |
| Card grid, 21 cards | root `index.html` | Renders; seed excluded |
| Single lazy iframe viewer | inline client script | Opens, prev/next, close, scroll-lock |
| Hash routing | `#/<folder>/<page>` | Cold restore verified over HTTP, Back/Forward verified |
| Fullscreen on wrapper | `#vfull` | Wraps the viewer div, not the iframe |
| Discovery | search, density facet, multi-tag | Verified: 6 consumer + 15 enterprise = 21 |
| No-JS | `<noscript>` list | Every page + README linked |
| Copy prompt | `[data-copy]` | Clipboard API with `execCommand` fallback and prompt() last resort |

## Verified behaviour (evidence)

- `#/wipeout_ui/dark-mode.html` cold-loads straight into the dark variant.
- 21 cards, exactly 1 iframe, 0 console errors.
- `negative space` matches `gundam_ui`, `yumeroom_ui`, `appliance_ui`.
- `star-wars` tag matches `first_order_ui`, `imperial_ui`.
- iframe loads `imperial_ui/index.html` and the console is interactive inside it.
</domain>

<decisions>
## Decisions carried from earlier phases

- Brand-owned hairline aesthetic: dark near-black canvas, a single lime accent (`#b8ff66`) and a cyan secondary (`#67d0ff`). No stock photography, no gradients, no emoji.
- Hash routing, not path routing: works from `file://`, any static server and Pages with no 404 fallback.
- One iframe, always. Cards are static markup, so the grid costs nothing until a preview opens.
- The viewer full-screens its **wrapper** so the prev/next/fullscreen chrome stays reachable.

## Known limitation to record honestly

The in-app browser's `oc-preview:` shim strips `location.hash` on navigation, so a cold deep link cannot be exercised there. Routing is therefore verified over a plain static HTTP server, which is also how Pages serves it. Under `file://`, `.md` links open as downloads rather than rendered pages — a browser policy, not a bug.

## Out of scope

- Real-device phone testing (no device available); mobile layout is verified at 390 px by computed layout, and recorded as such.
- Deploying to Pages (requires a push and a one-time Settings change by the author).
</decisions>
