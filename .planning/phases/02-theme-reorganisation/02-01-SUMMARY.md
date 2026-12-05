# Phase 2, Plan 01 — Seed themes in the manifest

**Status:** Complete

## What was built

A theme whose mockup does not exist yet is now a first-class schema concept rather
than a special-case folder name.

| Change | File | Detail |
|---|---|---|
| `seed` status | `scripts/lib/manifest.mjs` | `STATUSES` is now `['live', 'draft', 'seed']`. |
| Empty pages allowed for a seed | `scripts/lib/manifest.mjs` | `pages: []` fails for any non-seed status; the exactly-one-default rule is waived only for an empty seed. |
| Seed must carry references | `scripts/lib/validate.mjs` | New `CHK-03-seed-empty` error when a seed has no `references[]`. |
| Tests | `manifest.test.mjs`, `validate.test.mjs` | Four new tests; `makeTree()`/`manifest()` gained an optional override map without changing default behaviour. |

## Why it was needed

The author has a teal-and-coral poster that seeds a planned abstract-brutalist
theme. Every `*_ui/` folder must have a manifest entry, and every manifest entry
had to have pages — so an unbuilt theme had no legal representation. Putting the
concept in the schema (rather than naming the folder something the validator
ignores) means Phase 4 can skip seeds by reading one field.

## Verification

`node --test scripts/lib/` — 37 tests passed at this plan's close (33 before, +4).
