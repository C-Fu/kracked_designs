# Phase 4, Plan 04 — Subpath safety and the publish checklist

**Status:** Complete

## Subpath safety

Project Pages serve from `/<repo>/`, so a single `/`-rooted link works on localhost
and breaks in production. The generated page was scanned for the failure:

| Scan | Result |
|---|---|
| `href="/` or `src="/` (excluding protocol-relative `//`) | 0 |
| Absolute filesystem paths (`file:///`, drive letters) | 0 |
| Card links | all relative: `#/<folder>/<page>`, `<folder>/`, `<folder>/README.md` |

`node scripts/catalog.mjs generate --check` passes, and
`node scripts/catalog.mjs validate --strict` gates the whole tree.

## What only the author can do

Two settings require a human with repo admin rights:

1. **Settings → General**: default branch → `master`.
2. **Settings → Pages**: source = *Deploy from a branch* → `master` / `(root)`.

Both are written into `README.md` under **Publishing**, with the update loop
(`generate` → `validate --strict` → commit → push) so the site can never be pushed
from a stale manifest.

## Committed on purpose

- `.nojekyll` — opts out of Jekyll so the tree is served byte-for-byte.
- `robots.txt` — disallows crawling, because the planning tree is public by design
  but should not be indexed.
- `index.html` — generated locally and committed, because Pages runs no build.
  `--check` is the guard against it going stale.
