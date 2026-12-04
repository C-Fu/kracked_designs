---
phase: 01-foundation-publishing-plumbing
plan: 02
status: complete
requirements: [FNDN-03]
commits: [7b03f54]
---

# 01-02 Summary — Manifest schema and seeded `mockups.json`

## Outcome

`mockups.json` (repo root) is now the single source of truth for the catalogue, validated by `scripts/lib/manifest.mjs`.

| Artifact | Purpose |
|---|---|
| `mockups.json` | 8 seed entries, one per existing theme folder |
| `scripts/lib/manifest.mjs` | schema contract: `loadManifest`, `validateManifestShape`, `normalisePath` |
| `scripts/lib/manifest.test.mjs` | 13 `node:test` cases |

## Schema

Every entry carries `id`, `folder`, `title`, `subtitle`, `density` (`consumer`|`enterprise`), `tags`, `palette` (1-6 `#RRGGBB`), `prompt`, `prompt_reconstructed`, `pages`, `references`, `order`, `status` (`live`|`draft`).

Enforced structurally: unique ids, folder must end in `_ui`, exactly one `default: true` page, POSIX-only paths, no `..` or absolute paths.

## Seed data provenance

Five entries carry **verbatim prompts** read from their existing READMEs (`first_order_ui`, `gundam_ui`, `harry_potter_moodboard_ui`, `metro_ui`, `shoes_ui`). Three lack a written prompt (`cyberpunk_ui`, `teenage_engineering_ui`, `yumeroom_ui`) and are marked `prompt_reconstructed: true` — Phase 3 replaces these with the author's own wording.

## Verification

```
node --test scripts/lib/manifest.test.mjs   # 13 pass, 0 fail
```

All 9 page paths and all 10 reference paths resolve on disk. `metro_ui` correctly seeds `references: []` with a note, since its reference image is still in `references/` and arrives in Phase 2.

## Carried forward

- `mockups.json` lists only the 8 existing folders. Phase 2 adds the 16 root mockups as they land in their theme folders.
- `metro_ui`'s reference image (`references/257599_Microsoft_50_47_METRO.webp`) is moved in Phase 2, at which point its `references` array is populated.
