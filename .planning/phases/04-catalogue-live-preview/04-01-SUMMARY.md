# Phase 4, Plan 01 — The generator is a gate

**Status:** Complete

## What was proven

| Claim | Check | Result |
|---|---|---|
| Rendering is deterministic | run `generate`, hash, run again, hash | identical SHA-256 |
| The page is a pure function of the manifest | `render.test.mjs` "manifest edit changes the page" | passes |
| `--check` detects drift | edit `mockups.json`, run `--check` | exit 1 |
| `--check` passes when current | restore manifest, run `--check` | exit 0 |
| Every built theme has a card | count `class="card"` vs non-seed entries | 21 = 21 |
| Exactly one iframe | count `<iframe` | 1, with `loading="lazy"` |
| A seed produces no card | search for `data-folder="abstract_brutalist_ui"` | none |
| No `/`-rooted references | scan `href="/` and `src="/` | 0 |
| No absolute filesystem paths | scan for `file:///` and drive letters | 0 |
| `<noscript>` links every page and README | count links in the noscript block | > 2 × entry count |

## Why `--check` matters

The catalogue is generated locally and committed, because GitHub Pages runs no build
step. That makes the committed `index.html` the thing strangers actually see, and
without a gate it can silently lag the manifest. The drift probe is the proof: a
one-word subtitle edit makes `generate --check` fail, and restoring it makes the
check pass again.

## Tests

`scripts/lib/render.test.mjs` — 9 tests, including HTML escaping of a title
containing `<img onerror=…>` and a title containing `</script>`, so a manifest
value can never inject markup.

## What was fixed during verification

The search input's `<label>` used a `.visually-hidden` class that was never
defined, so the word "Search" rendered as loose text above the field. The class
is now defined in the generated stylesheet.
