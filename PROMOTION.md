# Promotion Workflow

How a pinned concept on the Upcoming shelf becomes a live theme without
leaving the tree in a half-promoted state.

## The one rule

**A promotion is one atomic commit.** Every data edit below lands in the
same commit, and the planned drain (deleting the row from
`planned-themes.json`) is the **LAST** data edit - never a side effect of
`generate`. If you stop halfway, `validate --strict` fails by name and the
commit is not ready.

## Checklist: planned -> live

The planned row's `id` is the future folder name (`submarine_sonar_ui` ->
`submarine_sonar_ui/`). Work top to bottom:

1. **Author the mockup** at `<id>_ui/index.html` to the house floor
   (self-contained, iframe-safe, no relative assets).
2. **Scaffold the README** (the folder is not in `mockups.json` yet, so
   this is theme mode):

   ```sh
   node scripts/catalog.mjs scaffold --folder <id>_ui --title "<Title>" --reconstructed --prompt "<the prompt>"
   ```

   Use `--verbatim` (or `--prompt-file <path>`) when the prompt is exact.
   Then fill every `TODO(author):` hole and reconcile the CMP list with
   the `data-component` hooks on the page.
3. **Write the manifest entry** (theme mode again - `add` refuses an
   existing folder/id):

   ```sh
   node scripts/catalog.mjs add --folder <id>_ui --title "<Title>" --reconstructed --prompt "<the prompt>" --palette "#RRGGBB,#RRGGBB,..."
   ```

4. **Author the `themes.json` token set**: all ten tokens (`background`,
   `surface`, `border`, `text`, `textMuted`, `accent`, `accentAlt`,
   `radius`, `fontSans`, `fontMono`) plus any effects. Do not validate yet:
   the manifest entry from step 3 is live and the planned row still exists,
   so `validate --strict` cannot pass until the step-5 drain - step 6 runs it.
5. **Drain the planned row**: delete it from `planned-themes.json`. This
   is the last data edit - do it after the manifest entry and the token
   set exist, never before.
6. **Validate**:

   ```sh
   node scripts/catalog.mjs validate --strict
   ```

7. **Regenerate** every artifact from the sources:

   ```sh
   node scripts/catalog.mjs generate
   ```

8. **Confirm nothing drifted**:

   ```sh
   node scripts/catalog.mjs generate --check
   ```

9. **Run the test suite** (quote the glob - the directory form is broken
   on some Node/Windows hosts):

   ```sh
   node --test "scripts/lib/**/*.test.mjs"
   ```

10. **Update the count pins**: the literal planned count `16` and
    `REQUIRED_IDS` in `planned.test.mjs` (and any other pinned count the
    test output names).
11. **Commit once**: the mockup, README, `mockups.json`, `themes.json`,
    `planned-themes.json`, every regenerated artifact and the test pins -
    one commit, no leftovers.

## Seed -> live

A seed is **already** a manifest entry (`abstract_brutalist_ui`,
`status: "seed"`, no pages), so there is no planned row to drain. When its
mockup exists, run:

```sh
node scripts/catalog.mjs add --folder abstract_brutalist_ui --page index.html --label "Abstract Brutalist"
```

This is **variant mode** - the folder is already in `mockups.json`, so
`add` requires `--page` (`--label` too when the page is `index.html`), and
variant mode is the **only** mode that flips a seed to live: adding the
first page sets the entry's status from `seed` to `live` in the same
atomic manifest write. Theme mode is not an option here - it refuses an
existing folder/id.

Afterwards: author the `themes.json` token set for the now-live folder,
then `validate --strict`, `generate`, `generate --check`, the test suite,
and one commit - exactly as steps 4 and 6-11 above. The shelf card
disappears through the merge with no bookkeeping.

## Guard matrix

Every half state has a named failure. `validate --strict` prints the code
and the offending id, so a forgotten step is never silent:

| Half state | Named failure |
| :--- | :--- |
| Planned row kept after the manifest entry was written | `PLAN-02-live-overlap` |
| Planned row naming a seed folder | `PLAN-05-seed-overlap` |
| Duplicate planned row (same id twice) | `PLAN-03-duplicate-id` |
| Id typo / not a `<subject>_ui` folder name | `PLAN-04-id-convention` |
| Malformed row, bad hex, unknown density, duplicate order or a second `status` field | `PLAN-01-invalid-data` |
| Manifest entry without its theme token set | `THEME-02-theme-set-mismatch` |
| Manifest entry without folder/page on disk | `CHK-02-missing-folder` / `CHK-02-missing-page` |
| Planned id with a folder on disk, entry in the manifest | `PLAN-02-live-overlap` (seed: `PLAN-05-seed-overlap`) |
| Planned id with a folder on disk, no manifest entry | `CHK-03-unlisted-folder` |
| Unresolved README scaffold holes | `DOCS-02-scaffold-marker` |

## Seed policy (pinned)

A planned row that names a seed folder is a **hard error**
(`PLAN-05-seed-overlap`): the seed is already on the shelf through the
manifest. The merge is defensively **seed-wins**, so even a corrupt
planned file can never double-render the seed.

## Never

- **Never drain inside `generate`** - the drain is a deliberate data edit in
  the promotion commit, not a generator side effect.
- **Never pre-stage `themes.json` entries** for a theme that has no manifest
  entry - that is `THEME-02-theme-set-mismatch` (an extra theme).
- **Never put a status field in the planned file** - shelf status is derived
  from the manifest, and a stored status is `PLAN-01-invalid-data`.
- **Never hand-edit generated artifacts** - change the sources and rerun
  `generate`.
