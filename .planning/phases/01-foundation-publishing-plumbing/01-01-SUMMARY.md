---
phase: 01-foundation-publishing-plumbing
plan: 01
status: complete
requirements: [FNDN-01, FNDN-02, FNDN-06]
commits: [dba14a1, 918f972, eed8798, 614e28c]
---

# 01-01 Summary — Branch reconciliation, `.nojekyll`, planning visibility

## Outcome

`master` now carries **both histories**. The mockup corpus from `origin/main` (7 commits) is joined to the GSD scaffold on `master`, with a true two-parent merge commit.

| Verification | Result |
|---|---|
| Pre-merge manifest files byte-identical after merge | **104 of 104** (the only difference is the intentional `.gitattributes` mojibake fix) |
| `Add files via upload` commits reachable | 6 |
| `git merge-base HEAD origin/main` | succeeds (`845c789`) |
| `LICENSE` present | yes (1096 bytes on disk, LF-normalised in git) |
| `.nojekyll` tracked, zero bytes | yes |
| Original clips ignored / compressed clips tracked | 4 ignored, 4 tracked |
| `git.env` tracked | no |

## What actually happened (deviations from plan)

The plan assumed a standard `git merge --allow-unrelated-histories`. **That failed repeatedly**, and the resolutions are worth recording:

1. **`git merge` refused 42 untracked-but-identical files.** Git will not add a path that exists untracked on disk, even when the bytes are identical. Staging them first did not help, because of point 2.
2. **`git add` normalised CRLF → LF (13 of 42 mockup files are CRLF on disk).** The project's own `.gitattributes` (`*.html text eol=lf`) plus `core.autocrlf=true` rewrote those blobs, so the index no longer matched `origin/main` and the merge kept refusing.
3. **A real pre-existing corruption was found:** `.gitattributes`'s comment contained mojibake (`â€”` for an em-dash) committed in an earlier session. Detected by comparing working-tree bytes to `HEAD`'s blob. Fixed in `918f972`.
4. **Resolution:** the merge tree was built deterministically with plumbing (`git read-tree origin/main` + `update-index --cacheinfo` for `master`-only paths + `git commit-tree` with both parents). Verified first that exactly one file differed between index and `main` — and only by line endings.

**Lesson for later phases:** on this machine, `Get-FileHash` and `git hash-object --no-filters` are the trustworthy comparators. Plain `git hash-object` applies the clean filter and produces false "modified"/"differs" verdicts on any CRLF file.

## Published-site decisions

- `.nojekyll` committed → Pages serves the tree verbatim; `README.md` can no longer shadow a mockup at `index.html`.
- **`.planning/` is publicly readable.** Verified: GitHub Pages excludes dotfolders *only* via Jekyll, which `.nojekyll` disables. Hiding it is impossible without a build step or a published branch, both forbidden. Mitigated with `robots.txt` (`Disallow: /.planning/`), an enforced no-secrets rule, and an explicit constraint in `PROJECT.md`.

## Carried forward

- `references/` is **still untracked** (~29 MB of JPGs/PNGs/WebPs + 4 compressed clips). It stays untracked until Phase 2, which moves each asset into its theme folder before committing.
- `teenage_engineering_ui/` and the two extra Wipeout variants remain untracked for the same reason.
- The author must flip GitHub's default branch to `master` and set Pages to `master / (root)`.
- `references/wip3out/…25398_compressed.mp4` (22.0 MB) is **larger** than its source (14.7 MB) — worth re-encoding before it enters permanent history.
