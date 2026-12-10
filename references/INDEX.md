# Reference index

A register of the reference material that is **not** simply "the image a theme was
built from". Most themes keep their sources in `<theme>_ui/references/` and need
nothing from this page. This file exists for the exceptions: seeds for themes
that do not exist yet, parked candidates, extra mood material, and assets that
must never be committed.

| Path | Status | Intended destination | Notes |
|---|---|---|---|
| `abstract_brutalist_ui/references/abstract-teal-poster.jpg` | theme | `abstract_brutalist_ui/` (built) | Teal-and-coral abstract poster. The seed was promoted to a live theme in v2.3: its folder now ships `index.html`, so this is the mockup's own reference rather than a pending seed. |
| `references/parking/shoes-prism-folio-dashboard.png` | parked | candidate future theme | Prism Folio prayer-times dashboard, cool grey and green. Surfaced while building `shoes_ui`, unrelated to that theme's palette. |
| `harry_potter_moodboard_ui/references/harry-potter-collage.jpg` | extra mood | `harry_potter_moodboard_ui/references/` (kept) | A second collage, near-identical in composition to `harry-potter-moodboard.jpg`. Kept rather than deleted because it is a slightly different arrangement of the same source material. |
| `yumeroom_ui/references/y2k-bedroom.jpg` | extra mood | `yumeroom_ui/references/` (kept) | The Y2K bedroom illustration. Near-identical to `y2k-bedroom-source.jpg`, whose filename lost its meaning in an earlier import. |
| `references/wip3out/` (four `.mp4` originals) | not committed | stays in `references/wip3out/` | The uncompressed Wipeout captures total ~91 MB. They are gitignored on purpose: only the compressed cuts were moved into `wipeout_ui/references/`. They remain on disk because they are the only source for a future re-encode. |
| `wipeout_ui/references/wipEout-Omega-Collection07202024-090133-25398.mp4` | committed, flagged | `wipeout_ui/references/` | The "compressed" version of this clip is **larger** than its 14.7 MB source (21.99 MB). It should be re-encoded with settings that actually shrink it; left in place for now because a broken link is worse than a heavy one. |

## Reading this table

- **seed** — a theme that has references but no mockup. The manifest marks it
  `status: "seed"`; the catalogue must not render a card for it.
- **theme** — the reference now belongs to a live theme's own folder; it stays
  listed only while this register catches up with the promotion.
- **parked** — a real candidate, deliberately not placed in any theme yet.
- **extra mood** — duplicate-ish material kept alongside a theme's primary source.
- **not committed** — present on disk, excluded from git by `.gitignore`.
