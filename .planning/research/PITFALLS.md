# Pitfalls Research

**Domain:** Static single-file HTML mockup catalogue — folder reorganisation + iframe gallery published on GitHub Pages (zero build tooling)
**Researched:** 2026-12-05
**Confidence:** HIGH (grounded in direct inspection of *this* repo plus official GitHub Pages limits, Chromium autoplay policy, and MDN Permissions Policy docs)

> **Ground-truth established while researching this repo** (drives everything below):
> - `git status`: the **only committed content is `.planning/` scaffolding** (3 commits, all `docs`/`chore`). All 16 root mockups, all 7 existing theme folders, and `references/` are **untracked**. `git mv` for history preservation is therefore **inert** — there is no prior history for these files, and "no redirects / don't break links" assumes a prior public site that does not exist.
> - There are actually **17** root HTML files, not 16: `wipeout_enterprise_dashboard_dark_mode.html` (52 KB) is extra and was missed in PROJECT.md's count.
> - **Zero** mockup references a **relative** asset (`src=`/`href=` to a local file). Every mockup is genuinely self-contained — moving files **cannot** break asset paths. (The "minimal fix-ups if a relative asset path breaks" constraint is a non-issue for these files; the only relative paths are inside READMEs.)
> - `cyberpunk_hud_inventory_interface_dark.html` is **byte-identical** (SHA-256 match) to `cyberpunk_ui/index.html`. The `_light` file differs.
> - Repo is **119 MB** as laid out on disk, but only **~68 MB** of that is reference media; four `references/wip3out/*.mp4` are **14.7–30.5 MB each**. Largest single file 30.5 MB (under GitHub's 100 MB hard block but far past GitHub's 50 MB warning and infeasible for a gallery).
> - **No** mockup uses `window.top`, `window.parent`, `requestFullscreen`, `localStorage`, `navigator.clipboard`, `target="_blank"`, or `<iframe>`. So the feared top-level-assumption breakages are mostly **not present**. The real cross-window hazards are narrower (see Pitfall 8).
> - Audio: **18 of ~18** HTML files call `AudioContext`/`new Audio`/`.play()`, and all pair it with a gesture handler — so autoplay is gesture-gated already. The iframe-specific risk is subtler than "no gesture" (see Pitfall 7).
> - Fixed/vh sizing in `metro_ui/index.html` (5× `position:fixed`, 4× `100vh`), `yumeroom_2000…` (6× fixed, 6× across files), `industrial_telemetry…` (2× fixed). One `window.location.href` use in `metro_ui` (a copy-to-clipboard fallback — traps a wrong URL when iframed).
> - **Mojibake is in tracked-to-be text, not just prose:** `shoes_ui/README.md` line 1 title reads `VECTRA // TREAD �?" CARBON…`, `metro_ui/README.md` has 4 bad markers, `.gitattributes` and `.gitignore` **comments** contain `�?"` runs. HTML bodies are clean.
> - Known-broken link: `shoes_ui/README.md:36` points at `vectra-tread-landing.html`; the file is `index.html`.

---

## Critical Pitfalls

### Pitfall 1: Treating `git mv` as history preservation when there is no history to preserve

**What goes wrong:**
The project's central mechanism is "move via `git mv <file>.html <folder>/index.html` so per-mockup history follows the file." But **none of the mockups are committed yet**. `git mv` on an untracked file is just a file operation; it does not create history, and a subsequent commit is an *initial add* at the new path. If the reorganisation phase assumes "history is preserved by git mv" it will silently skip the one step that actually matters (committing current state *before* restructuring, so the tidy-up is a reviewable diff), and reviewers/AI consumers of the repo will see 17 "Added" files with no provenance.
Two compounding failures:
1. Moving files **before** any baseline commit means there is **no rollback point** — a bad manifest-driven move is only recoverable from the working tree/OS trash, not `git revert`.
2. If files are later re-added after being moved, GitHub commit history attributes them to the *reorganisation date*, defeating the "versioned catalogue" premise.

**Why it happens:**
The plan was written against a mental model of "an existing content repo with history." Reality is "greenfield import + a planning scaffold committed first." `git mv` is the correct tool *for tracked files*; the pitfall is applying the rule to the wrong precondition.

**How to avoid:**
- **Phase 0 / first task of Phase 1: commit the current layout verbatim** (`git add -A && git commit -m "chore: import existing mockups and references"`), *including* the known quirks, **before** any move. That single commit is the baseline and the real history root.
- Then `git mv` in **separate, reviewable commits per theme batch** (or per manifest run) so each batch is an isolated rename diff.
- Verify with `git log --follow <new-path>` after the first post-move commit — if `--follow` shows only one commit, the baseline commit didn't land first.
- Do **not** try to "preserve" history that never existed; instead, record provenance in the baseline commit message (date of import, source).
- Decide explicitly whether the untracked 119 MB (esp. the 4 large MP4s) should enter the baseline at all — see Pitfall 3. If they shouldn't, add them to `.gitignore`/move them **before** the baseline commit, not after (removing large blobs from history later is painful).

**Warning signs:**
- `git status` still shows `??` for every mockup when the reorganisation plan starts.
- `git log --follow` on a moved file returns exactly one commit.
- The "reorganisation" PR diff shows only adds/deletes with no renames (GitHub shows `renamed` only when similarity is detected *against a prior commit*).
- Someone proposes `git add -f` to force-track a folder mid-move "to be safe."

**Phase to address:**
**Phase 1 (Baseline + Reorganisation).** Explicitly gate: "no file is moved until the verbatim baseline commit exists." Record as a success criterion: `git log --follow` traces a moved mockup back to the baseline commit.

---

### Pitfall 2: Reorganising without a rollback/repeatability harness — half-moved state, orphaned folders, duplicate `index.html` collisions

**What goes wrong:**
Manually shuttling 17 files + 7 existing folders into theme folders produces a predictable mess: a theme folder that already has an `index.html` gets a second file dropped in and one silently wins; a mockup is *copied* instead of moved and now exists in two places; an "empty" folder is left behind with a stray README; a file is moved to a folder name that differs by one character from an existing convention (`neo-brutalism_ui` vs `neo-brutalist_ui`). With zero build tooling and a hand-run move script, there is no atomic undo.
Concrete collisions already latent in this repo:
- `cyberpunk_hud_inventory_interface_dark.html` is **byte-identical** to `cyberpunk_ui/index.html` — moving it into `cyberpunk_ui/` collides with the existing `index.html` (and duplicates it if renamed).
- `first_order_ui/` holds `first_order_bridge_tactical_console_dark-red_and_light-white.html` **and** `index.html` **and** a `.md` design-system file — so a root file named `imperial_bridge_tactical_console.html` conceptually belongs here but `index.html` is taken.
- `wipeout_enterprise_dashboard.html` **and** `wipeout_enterprise_dashboard_dark_mode.html` (the extra 17th file) both want a `wipeout_ui/` folder whose `index.html` slot can hold only one.

**Why it happens:**
Renames/copies across a large batch are error-prone by hand; the `index.html`-per-folder rule creates a **one-slot** target while several themes have **two** source files (light/dark variants, mode variants). The plan's "one theme = one folder" rule collides with real file multiplicity.

**How to avoid:**
- **Move, never copy.** Use `git mv` only; verify with a before/after file-count and SHA-256 manifest that every source byte exists at exactly one destination.
- **Pre-resolve multi-file themes explicitly** in the manifest *before* executing: for `cyberpunk_ui` the dark file is a duplicate (decide: delete or keep `index.html` + a `light.html` sibling — do not create a second `index.html`); for `wipeout_ui` pick which is `index.html` and name the other `dark.html`/`light.html`; the `first_order_ui` variant already demonstrates the `variant .html` sibling pattern — follow it.
- **Collision guard in the script:** refuse to write `index.html` if the destination exists unless the manifest declares the replace/rename.
- **Dry-run first:** run the Node move script in `--dry-run` (print planned src→dst, flag collisions) before any write; commit the dry-run output.
- **Idempotent, re-runnable:** the script should no-op when already applied (as Key Decision "Manifest + script drives moves" requires) so a half-run can simply be re-run rather than hand-repaired.
- **One theme batch per commit** so a botched batch is `git revert`-able.

**Warning signs:**
- Two `index.html` in one folder (Windows silently overwrites; you find out later).
- Source root still contains `.html` files after "reorganisation."
- File count before ≠ after (minus intentional deletions/ignored media).
- Folder names near-duplicates of each other (`*-ui`, `*_ui`, singular/plural drift).
- A move "worked" but `git status` shows `D` old + `??` new (copy, not `git mv`).

**Phase to address:**
**Phase 1 (Reorganisation)** for the moves; **Phase 4 (Manifest + script)** should be built *early enough* to be the executor, or at minimum its collision/dry-run logic must exist before the moves — recommend folding the move script into Phase 1 rather than treating it as a late phase.

---

### Pitfall 3: Committing ~68 MB of reference media (incl. four 15–30 MB MP4s) straight into the repo and Pages site

**What goes wrong:**
The natural reading of "reference images and videos are co-located with the mockups they informed" is to `git mv` the `references/` media into each theme folder. That:
1. Permanently bloats **git history** (Git keeps every version of a binary forever; the four Wipeout MP4s alone are 30.5 + 23.6 + 22.0 + 14.7 MB ≈ 91 MB, and re-sorting them later adds *another* full copy to history — total repo easily >200 MB).
2. Bloats the **published Pages site** — GitHub's doc limits: *published site ≤ 1 GB*, *source repo 1 GB recommended*, *files > 100 MB blocked*. You are under the hard block *today*, but every future re-sort compounds it, and a gallery page that lazy-loads these videos at full bitrate burns the **100 GB/month soft bandwidth** fast (30 MB per desktop visitor × a few thousand views).
3. Breaks the pages' loading experience: reference MP4s/videos referenced from the gallery or READMEs will be slow and will not "degrade gracefully" as the Constraints demand.

**Why it happens:**
"Co-locate reference assets" reads as "git mv them in." Nobody notices Git duplicates binaries across history, and Pages' 1 GB figure feels distant until the repo is 300 MB and Pages builds get slow (10-minute deployment timeout).

**How to avoid:**
- **Decide media policy before the baseline commit (Pitfall 1).** Pick one, and record it as a Key Decision:
  - **(A) Keep small stills in-repo** (`references/*.jpg/webp/png` that are actually referenced/linked from READMEs — the ~2–8 MB ones) and **keep large clips out** — host them externally (GitHub Release assets, or a `references/` folder excluded from the Pages site) and link them, or
  - **(B) Downscale/compress** the reference stills to web sizes (≤ ~300 KB) and **transcode** clips to small previews, checked before commit; never commit the 30 MB originals.
- **Never commit the four raw `wip3out/*.mp4`** unless the user has explicitly accepted a >100 MB repo; if they must live in-repo, add them **after** the baseline in a dedicated commit so they can be removed from history with a single `git filter-repo` if needed.
- **Separate "site payload" from "archive":** Pages serves everything in the branch. If media is for the archive but not the gallery, put it where Pages won't serve it (a `.gitignore`d local folder, or an external store) — *or* accept serving it.
- **Lazy-load** any media actually shown on the gallery: `loading="lazy"` on images, `preload="none"` + `poster` on `<video>`, never autoplay video.

**Warning signs:**
- `git count-objects -vH` / repo size climbing by tens of MB per commit.
- Pages deployment time creeping up; gallery first-load transfer > several MB before any interaction.
- A README shows a 3.7 MB `JORDANTRIANGLEPFc.png` (set to be "logged, not kept") as an inline image.
- `references/INDEX.md` lists files but they are still committed alongside it.

**Phase to address:**
**Phase 1 (Baseline)** sets the policy and excludes/commits deliberately; **Phase 3 (Pages gallery)** must lazy-load and must not embed the heavy assets; **Phase 2 (Reference matching)** tags which assets are referenced vs. archived.

---

### Pitfall 4: Jekyll quietly rewrites your README/`.md` files and (with `_`-prefixed paths) drops files → 404s and mangled "open the mockup" links

**What goes wrong:**
GitHub Pages runs **Jekyll by default** on a branch-published site. Consequences that bite this repo specifically:
- **`README.md` files get converted to `index.html`.** Every theme folder has (or will have) a `README.md`, *and* every theme folder has an `index.html`. Jekyll turns `README.md` → `index.html`, **colliding with the mockup's `index.html`**. The generator order is non-deterministic/`index.md`-first; when both exist, behaviour is "inconsistent results / race condition" per community reporting. Net effect: a theme folder's URL can serve the *README rendered as HTML* instead of the *mockup*, or flakily flip between deploys.
- **`_`-prefixed files/dirs are not published** (Jekyll treats them as special). If the manifest, `.planning/`, a `_partials/` gallery, or any underscore-named helper lands on the served branch, it is silently absent. `.nojekyll` is the documented fix.
- Markdown **links** written as `foo.md` or as `vectra-tread-landing.html` are **not** rewritten to real paths unless you use `jekyll-relative-links`; the already-broken `shoes_ui/README.md → vectra-tread-landing.html` proves the failure mode.

**Why it happens:**
People assume Pages serves files "as-is like a static server." It doesn't — it Jekyll-processes the branch first, and `README.md` → `index.html` is a footgun precisely because this repo uses `README.md` in every folder *and* `index.html` in every folder.

**How to avoid:**
- **Add an empty `.nojekyll` at the repo root as part of the baseline commit.** This disables Jekyll, so `README.md` stays `README.md` (no `index.html` collision), `.md` links render as raw markdown on Pages (acceptable — open mockup links should point to `index.html`, not READMEs), and `_`-paths are safe.
- **Canonical "open" link is always `…/<theme>_ui/` (directory → its `index.html`), never `…/README.md` and never a renamed file.** The gallery manifest should store folder slugs, not README paths.
- If markdown-on-Pages rendering is desired for READMEs, accept `.nojekyll` means they'll be served as plain text — so **do not link READMEs as user-facing pages**; link `index.html`.
- Fix `shoes_ui/README.md`'s dead link **while touching that file anyway** (strip the stale `vectra-tread-landing.html` reference or point it to `./` / `index.html`). Keep it minimal (Non-destructive constraint) — link text only.

**Warning signs:**
- A theme folder URL shows rendered markdown instead of the mockup (or vice versa) and behaves differently between deploys.
- Pages build log mentions `README.md` being processed / "conflict."
- A link to a file 404s on Pages but works on disk.
- Any underscore-prefixed folder in the manifest URL.

**Phase to address:**
**Phase 1** (add `.nojekyll`, fix the one known dead link, establish `index.html`-only canonical links); **Phase 3 (Gallery)** must build all links against folder slugs and verify them on the live Pages URL, not `file://`.

---

### Pitfall 5: Hand-rolling the gallery in HTML instead of generating it from the manifest → the index drifts, and the manifest becomes a lie

**What goes wrong:**
The stated design is "manifest + zero-dependency Node script rebuilds the Pages index." The common failure is to **also** hand-write/maintain `index.html` (or, worse, let the AI generate the gallery once and keep editing it in place). Within a few added mockups the hand-edited gallery and the manifest disagree: mockups missing from the gallery, gallery cards pointing at deleted paths, category counts wrong. Then "AI lands on the repo" gets an incomplete catalogue — the exact opposite of the Core Value.

**Why it happens:**
Generating a pretty gallery is easy to do once by hand; regenerating it from a script feels like overhead until the drift is already visible. Zero-build-tooling ("no bundlers, no deps") tempts people to "just edit the HTML."

**How to avoid:**
- **The generated `index.html` must be committed and tagged as generated** (e.g. a `<!-- GENERATED by scripts/build-index.js — do not edit -->` header) and be **byte-identical on re-run** (deterministic ordering: sort by folder slug/category).
- **Manifest is the single source of truth.** A `verify` mode in the script (`--check`) fails (non-zero exit) if `index.html` differs from a fresh render of the manifest → catches hand-edits before commit.
- **Reverse-check:** script also scans the tree for `<theme>_ui/index.html` folders **not** in the manifest and reports them (so a new folder can't be silently orphaned from the gallery).
- **Document the loop in the root README:** "add folder → add manifest entry → run `node scripts/build-index.js` → commit both."
- Keep it **zero-dependency, stock Node** (no `fs/promises` surprises, no `node:test` requirement unless you also gate Node version in README).

**Warning signs:**
- `git diff index.html` shows manual edits unrelated to a manifest change.
- A folder exists on disk but not in the manifest (or vice versa).
- Card count in gallery ≠ number of `<theme>_ui/index.html` on disk.
- Re-running the generator produces a non-empty diff (non-deterministic output).

**Phase to address:**
**Phase 4 (Manifest + generator).** Success criterion: `node scripts/build-index.js --check` is clean on a fresh clone and CI-freely (a pre-commit habit or a documented manual step, since there's no CI build).

---

### Pitfall 6: A heavy iframe gallery that freezes the page or fails on mobile — every preview is a full self-contained mockup with its own RAF loop, Web Audio, and CDN fetches

**What goes wrong:**
The "live iframe preview" is the showcase, but each mockup is an **entire app**: `requestAnimationFrame` animation loops, `AudioContext` instances, Tailwind CDN + Google Fonts loads (third-party network), `position:fixed`/`100vh` layout, and scrollbar styling. Put **all 17** in a single gallery page and:
- The page spawns **17 RAF loops + 17 network pipelines + possibly 17 AudioContexts** → jank, high CPU, mobile Safari thermal throttling, and the user's first paint blocked on 17 Tailwind CDN requests (Tailwind CDN is a JS JIT — slow).
- Each iframe is a **separate browsing context with its own layout viewport**; `position:fixed`/`100vh` in `metro_ui`, `yumeroom_2000…`, `industrial_telemetry…` position against the **iframe box**, not the screen — so fixed headers, full-height columns and 100vh sections get clipped or doubled inside a short thumbnail (typically 16:9 ~ 300 px tall).
- On **slow/offline** mobile, the Tailwind/Fonts CDN fails and the mockup renders unstyled behind a spinner — with no fallback because the iframe shows nothing, not an error.

**Why it happens:**
Embedding "one mockup" works great, so people assume "N mockups in a grid" is the same thing ×N. They forget each frame is a full app and that iframe viewport ≠ viewport.

**How to avoid:**
- **One iframe, not N.** The gallery is a **card grid of static info** (title, theme, palette, component count, "Open" link) + a **single preview iframe** shown on demand (click a card → that mockup loads into the large preview). This is the single biggest protection for performance and for the mobile constraint.
- If a multi-preview grid is insisted upon, **lazy-load iframes via `loading="lazy"`** and only mount on intersection — but expect `position:fixed` mocks to look broken in small frames regardless.
- **Give the preview a generous, realistic viewport** (≥ ~820 px tall, full content width) so `100vh`/`fixed` mocks render coherently. Document that thumbnails are a compromise for mocks designed at a specific viewport.
- **Provide a visible, always-present "Open mockup in new tab" link on every card** (Constraints: graceful degradation). This is the primary fallback when CDN/iframe fails; do not rely on the iframe to show errors.
- Consider a lightweight loading state in the preview shell and a short `title`/`explanation` so users understand the frame.

**Warning signs:**
- Gallery `Performance`/Lighthouse: high TBT, many long tasks, main-thread saturated before interaction.
- Mobile devices get hot / scroll stutters after the gallery loads.
- Fixed headers in the preview appear in the wrong place or duplicated.
- User reports "the preview is blank" while the "Open" link works — CDN blocked/offline.

**Phase to address:**
**Phase 3 (Pages gallery)** — make single-preview + cards the default architecture, lazy-load, add open-in-new-tab fallback. Verify on a phone and with DevTools network throttling.

---

### Pitfall 7: Assuming the iframe will be "just like opening the file" for audio/fullscreen/clipboard — or over-granting with `sandbox`/`allow` that breaks the mockups

**What goes wrong:**
Two opposite errors:
1. **Under-permissioning (breaks functionality):** The default `sandbox` and Permissions Policy block capabilities in frames. If the gallery wraps mockups in `<iframe sandbox>` (a tempting "security" move), it disables scripts, and `localStorage`/`AudioContext` throw / `play()` rejects. Audio: all 18 files use Web Audio and rely on a user gesture — that works **same-origin**, but if the iframe is ever served **cross-origin** (custom domain, or the gallery moved to another host), the `autoplay` feature default allowlist is `self` and the Web Audio context will never run unless the iframe has `allow="autoplay"`. Fullscreen: no mockup currently calls `requestFullscreen()`, but if one is added, cross-origin frames need `allow="fullscreen"` / `allowfullscreen`. Clipboard: `metro_ui` uses `window.location.href` in a copy fallback and `navigator.clipboard` patterns require `allow="clipboard-write"` in cross-origin frames.
2. **Over-permissioning / wrong knob:** Adding `sandbox` without `allow-scripts allow-same-origin` breaks everything; adding `allow-scripts allow-same-origin` **together** negates the sandbox's protection (can reach the parent origin). Copy-pasting an `allow="autoplay; fullscreen"` snippet from a video-player example grants permissions the mockups don't need.

**Key nuance for THIS repo:** The Pages gallery and the mockups are **same-origin** (`https://c-fu.github.io/kracked_designs/index.html` iframing `https://c-fu.github.io/kracked_designs/<theme>_ui/index.html`). Same-origin iframes are **not** blocked for fullscreen (default `self`) and autoplay is permitted **if** the user has gestured — so most `allow`/`allowfullscreen` scaffolding is **unnecessary here and often unnecessary noise**. The real trap is people adding them "to be safe" and the `sandbox` attribute breaking the demos.

**Why it happens:**
Most iframe guidance online is written for **cross-origin** embeds (YouTube, game portals). Copying it into a same-origin catalogue mis-applies the permissions model.

**How to avoid:**
- **Do not add `sandbox` to the mockup iframes.** They are first-party code; sandboxing them breaks scripts/storage/audio and buys nothing against your own content.
- **If you add `allow`/`allowfullscreen` at all, only add what a specific mockup needs, and confirm it's still same-origin.** For the current same-origin gallery, **no `allow` attributes are required**; add `allow="fullscreen"` **only** if a future mockup calls `requestFullscreen()` *and* the site moves cross-origin.
- **Gesture-gate audio in the shell:** since all mockups already attach a gesture handler, don't autostart anything; if you add a "start" overlay on the preview for reliability, keep it optional and never block the "Open" link.
- If the site ever gets a custom domain or is mirrored on another origin, revisit this pitfall explicitly (cross-origin → add `allow="autoplay; fullscreen; clipboard-write"` as needed).

**Warning signs:**
- Console: `play() failed because the user didn't interact`, `AudioContext was not allowed to start`, `SecurityError` on storage, or `requestFullscreen` `TypeError` — only appears on the deployed site, not `file://`.
- A mockup works opened directly but is silent/inert in the gallery (or vice versa).
- A `sandbox` attribute present without `allow-scripts`.

**Phase to address:**
**Phase 3 (Gallery)** — decide the embed security posture (no sandbox; no `allow` while same-origin), document the same-origin assumption, and verify audio + copy + any fullscreen on the real `*.github.io` URL.

---

### Pitfall 8: Iframe viewport ≠ window — top-level assumptions, `window.location`, and scrollbars behave differently inside the frame

**What goes wrong:**
A handful of mockups (and the gallery shell itself) make assumptions that are true top-level and subtly false in a frame:
- **`window.location.href` in a copy fallback** (`metro_ui/index.html:2017`) copies the **iframe's** URL on the deployed site — which is technically correct, but if the shell ever wraps or proxied the mockup, it'd be wrong. Low-risk today, but a known "looks fine, copies a weird URL" trap.
- **`position:fixed` + `100vh`** (Pitfall 6) are viewport-relative to the **iframe**, not the browser — fixed footers/headers may sit at the bottom of the thumbnail or overlap.
- **`::-webkit-scrollbar` styling** (in 5 files) only applies if the iframe actually scrolls; many gallery shells expect the page to scroll, but the mockup's `100vh` content means the **inner frame** scrolls and the **outer page doesn't move** → users scroll over the preview and the gallery beneath doesn't advance (scroll chaining), or the mockup is cropped.
- **`document.documentElement`** sizing (`yumeroom…`, `metro_ui`, `yumeroom_ui`) reflects the frame's document — fine for self-contained mocks, but any shell that tries to "measure" the mockup from the **parent** (e.g. auto-sizing the iframe via `scrollHeight`) is blocked by same-origin-in-name-only failures if ever moved cross-origin.

**Why it happens:**
You test by double-clicking the HTML (top-level window). The iframe is a different environment and nobody re-tests *inside* the gallery on a phone.

**How to avoid:**
- Treat each mockup's **intended viewport as documentation** (add it to the README template: "designed for ≥ 1280×800 desktop") and render the preview at that size.
- For the shell: prefer **one large, generously sized preview** (Pitfall 6) over cramped thumbnails, and **don't try to auto-measure** the mockup from the parent. If you must resize, do it explicitly from a manifest-provided height.
- For scroll: make the preview shell **the scroll container** at a fixed, tall height; document that inner scrollbars are intentional. Avoid embedding mockups in cells so short that their fixed/100vh elements dominate.
- Leave the `window.location.href` copy fallback alone (non-destructive) but **test it in the gallery**: the copied value should be the mockup's own Pages URL, which is desirable.
- **Re-test every core interaction on the live site inside the gallery on mobile**, not just desktop file://.

**Warning signs:**
- Fixed elements appear at the top-left of the thumbnail or clipped.
- Mouse wheel over a preview scrolls nothing / traps scroll.
- "Copy" yields the gallery URL instead of the mockup URL.
- Layout looks correct at full size but broken when embedded at 300 px tall.

**Phase to address:**
**Phase 3 (Gallery)**, with a Phase 1 documentation note (record intended viewport per mockup so the gallery can size correctly).

---

### Pitfall 9: "Fixing" mojibake / "tidying" HTML during the move — encoding corruption and non-destructive-constraint violations

**What goes wrong:**
The repo already has mojibake (`�?"`) in `shoes_ui/README.md`, `metro_ui/README.md`, `.gitattributes` comments, and `.gitignore` comments. A reorganisation that touches these files is a magnet for two failure modes:
1. **Accidental re-encoding:** Saving any text file through an editor/tool at the "wrong" encoding (e.g. Windows-1252 ↔ UTF-8 round-trip) **doubles the damage** — mojibake becomes *double* mojibake (`Ã¢â‚¬â€œ`), or a clean file becomes corrupt. Git's `.gitattributes` here sets `*.md text eol=lf` but **not** `working-tree-encoding`, so Git will happily normalise line-endings only — it will neither fix nor protect the character encoding.
2. **Scope creep into HTML:** While moving/copying, someone "fixes" an em-dash in a mockup body or tweaks styling — violating "no mockup's HTML may be edited for aesthetics."

**Why it happens:**
The mojibake is visible and ugly, so it *looks* like a trivial thing to clean. It is not trivial: it's an encoding problem, and fixing it wrong is worse than leaving it. Also, moving text files through `git mv` is safe; moving them through copy-paste/editor "save as UTF-8" is not.

**How to avoid:**
- **Do NOT wholesale "fix" mojibake unless it's an explicit, separate task with a known correct source encoding.** Determine the original encoding (likely UTF-8 text that was decoded as CP1252) and repair **only** with a deliberate conversion that you diff and visually verify; if uncertain, **leave it** and log it (it's already known).
- **For READMEs you're rewriting anyway** (the 16 reconstructed-prompt READMEs), write **fresh in UTF-8** rather than "repairing" — author correct em/en dashes directly; don't copy the corrupt bytes from the old files. Verify the written file opens as UTF-8 (`Get-Content -Encoding utf8` / `file`).
- **Add a guard:** `git diff --numstat` should show equal/small line deltas; a "move" that shows every line changed indicates re-encoding. Also a pre-commit `grep` for U+FFFD (`�`) in `.md` to flag new damage.
- **HTML: don't touch it.** `git mv` moves bytes untouched; verify with SHA-256 that each moved mockup is byte-identical to the source. Any SHA mismatch on an HTML file is a bug in the move, not an improvement.
- Consider adding `* text=auto` or explicit `working-tree-encoding=UTF-8` to `.gitattributes` **only after** confirming files are valid UTF-8; otherwise you'll move the corruption blindly.

**Warning signs:**
- `git diff` for a "moved" text file shows all lines changed (re-encoded) vs. a pure rename.
- A README now contains doubled `Ã¢â‚¬` sequences.
- HTML file SHA-256 changes across the move.
- A replacement character (`�`) count increases.

**Phase to address:**
**Phase 1 (moves — keep bytes untouched, verify SHA)** and **Phase 2 (README authoring — write UTF-8 fresh, don't repair)**. Explicitly out-of-scope: repairing existing mojibake in mockups/`shoes_ui`/`metro_ui` (log it as a known issue in `references/INDEX.md` or a TODO), unless the user asks for a dedicated cleanup task.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Reorganise before committing a verbatim baseline | Faster start; no "extra" commit | No rollback point; history attributed to reorg date; can't prove renames | Never — baseline commit first |
| Hand-edit the gallery `index.html` | No need to run the script | Manifest drift; gallery ≠ tree; AI consumers see stale catalogue | Only in the very first static prototype, before the generator exists |
| Commit the raw 4 large MP4s "for completeness" | Visual reference preserved | +91 MB history forever; Pages bandwidth/size bloat; painful to remove | Only if user explicitly accepts >100 MB repo — otherwise never |
| `sandbox` iframes "to be safe" | Feels secure | Breaks scripts/storage/audio; mockups inert in gallery | Never for first-party mockups |
| Copy instead of `git mv` | Slightly faster/more forgiving in Explorer | Duplicate content, lost rename detection, "where is the original?" | Never |
| Add `.nojekyll` "later" | Nothing to remember up front | README→index.html collisions + `_`-path 404s appear only after deploy | Never — add in baseline commit |
| Leave existing mojibake in READMEs alone | Zero risk | Ugly titles; but re-encoding risks double damage | Acceptable — but log it; do not "fix" by editor save |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| **GitHub Pages (branch deploy)** | Assuming static passthrough | Jekyll processes the branch: `README.md`→`index.html` collision with mockup `index.html`; `_` files dropped. Add root `.nojekyll`. |
| **GitHub Pages limits** | "119 MB is fine, it's under 1 GB" | 1 GB is *published site* + *repo*; 100 MB is a hard file block; 100 GB/month is soft bandwidth. Four MP4s ≈ 91 MB will compound with every re-sort. Exclude/lazy-load heavy media. |
| **Pages project-site URLs** | Writing absolute `/mockup.html` links | Project site lives under `/kracked_designs/`; use **relative** links (from a generated manifest), never root-absolute. |
| **iframe embedding (same-origin)** | Copying cross-origin `allow="autoplay; fullscreen"` snippets or adding `sandbox` | Same-origin: no `allow` needed; fullscreen default is `self`; audio gated by user gesture. Do not sandbox. |
| **Tailwind CDN + Google Fonts inside iframe** | Expecting them to load offline / fast | Each iframe re-fetches CDN; offline → unstyled. Gallery must offer "Open" link and lazy-load previews. |
| **Web Audio in iframe** | Autoplaying sounds on load | Mockups already gesture-gate; keep it; never autoplay in the shell preview. |
| **`window.location.href` copy fallback (`metro_ui`)** | Copying gallery URL instead of mockup URL | Same-origin iframe copies the mockup's own URL — correct; verify in deployed gallery. |
| **Windows + `git mv` + case/long paths** | Case-only folder renames lost; long paths fail | Use `git mv -f`/`git config core.ignorecase false` care; prefer distinct lowercase slugs; the existing all-lowercase `_ui` convention helps. |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| N full mockups iframed at once | 17 RAF loops, 17 CDNs, CPU pinned, mobile hot/slow | Single on-demand preview; lazy-load; cards otherwise | Immediately on mobile / mid-range laptops |
| Every iframe loads Tailwind CDN | 17 slow JIT script fetches block preview | Single preview; lazy-load; accept that each frame pays for CDN once only when opened | ~5+ frames visible simultaneously |
| `position:fixed`/`100vh` mocks in short thumbnail frames | Clipped fixed bars, doubled height, broken layout | Large realistic preview viewport (≥ ~800 px tall) | Any frame shorter than the mockup's design height |
| Heavy reference media in gallery (or bloating Pages) | Slow first load; Pages bandwidth/quota pressure; 10-min deploy timeout risk | Don't embed; compress/lazy-load; keep big MP4s out of the served site | First visitor on 3G; or a few thousand gallery views |
| Re-rendering the whole gallery per keystroke/filter | Jank when filtering | Static generated HTML; filter with CSS/show-hide, not re-render | Large catalogue with live search |
| Non-deterministic generator output | Every run "changes" index.html; noisy diffs | Sort keys; fixed formatting; `--check` mode | First time you re-run after any change |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Adding `sandbox allow-scripts allow-same-origin` "for safety" | Negates sandbox; false sense of security; may break storage/audio | Don't sandbox first-party content; understand the pair is unsafe together |
| Treating mojibake "fix" with an external online converter | Pastes private prompts/notes to a third-party service; may reintroduce corruption | Repair locally with known encoding; or rewrite fresh in UTF-8 |
| `git add -f` to force-commit ignored media/`.env` by accident | Leaks secrets (`git.env`, `.env` are gitignored *and* `-diff` in `.gitattributes`) into history | Never `git add -f` broadly; commit specific paths; audit `git status` before commit |
| Committing `git.env` (PAT holder) during a bulk `git add -A` | PAT leak, unrecoverable in history | Confirm `.gitignore` covers it (it does) and inspect staged list; prefer `git add -A -- ':!git.env'` style checks |
| Linking untrusted external videos/images in gallery | Referrer leakage / mixed content | Self-host small assets; `rel="noopener"` on external links |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Blank preview when CDN blocked / offline | Users think mockup is broken | Always-visible "Open mockup" link; loading/fallback text in preview shell |
| Cramped 300 px-tall thumbnails for 100vh mocks | Design looks bad, misrepresents work | One large preview; cards hold info not live frames |
| No filter/category in a 17+ card catalogue | Hard to find "the one that looks like X" | Category chips + palette swatches generated from manifest |
| README link dead (`vectra-tread-landing.html`) | Broken navigation; looks unmaintained | Fix to `index.html`/`./`; verify all links on deployed site |
| Mojibake in visible README titles (`VECTRA // TREAD �?" …`) | Looks sloppy / unprofessional | Rewrite reconstructed READMEs fresh; log legacy files |
| Auto-playing sound when previewing | Jarring; browser blocks anyway | Require click; gesture-gated audio only |

## "Looks Done But Isn't" Checklist

- [ ] **Baseline commit:** Every mockup/folder/reference is committed **verbatim before** any move — verify `git status` is clean before the first `git mv`.
- [ ] **Rename detection:** `git log --follow <new-path>` reaches the baseline commit for a moved mockup.
- [ ] **Byte fidelity:** SHA-256 of every moved HTML equals its original (no accidental edits/re-encoding).
- [ ] **No collisions:** Exactly one `index.html` per theme folder; variants named `<theme>/light.html` / `dark.html` siblings, not duplicate `index.html`.
- [ ] **No orphan duplicates:** `cyberpunk_hud_inventory_interface_dark.html` is resolved (duplicate of `cyberpunk_ui/index.html`) — not silently re-added.
- [ ] **The 17th file accounted for:** `wipeout_enterprise_dashboard_dark_mode.html` is placed (or deliberately dropped), not forgotten.
- [ ] **`.nojekyll` present at repo root** — and a theme folder URL serves the **mockup**, not the README.
- [ ] **Canonical links:** Gallery/README links point to `<theme>_ui/` or `<theme>_ui/index.html`, never `README.md` and never the stale `vectra-tread-landing.html`.
- [ ] **Every reference file is either referenced or logged:** compare `references/` + per-folder media against HTML/README references; unmatched → `references/INDEX.md`.
- [ ] **Unreferenced heavy assets decided:** the three `JORDANTRIANGLEPF*.png` (~10.5 MB) and the four Wipeout MP4s are either excluded/compressed or explicitly accepted (Pitfall 3).
- [ ] **Generator determinism:** `node scripts/build-index.js` twice → no diff; `--check` passes on fresh checkout.
- [ ] **Gallery on a real phone:** one preview, lazy-loaded, scroll doesn't trap, "Open" works, audio gesture-gated, no broken layout in fixed/100vh mocks.
- [ ] **Deployed-URL checks:** all links tested on `https://c-fu.github.io/kracked_designs/` (subpath), not `file://`; no 404s; no rendered-markdown-instead-of-mockup.
- [ ] **No mojibake regression:** new READMEs are valid UTF-8; `git diff` shows pure renames for moved text files; HTML `�` counts unchanged.
- [ ] **No secrets staged:** `git.env`/`.env` not in the commit; `git status --short` audited before each commit.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Organised before baseline commit | MEDIUM | Commit current state now; future moves have a root. Lost provenance acceptable if documented in commit message. |
| Half-moved / collision overwrote a file | LOW–MEDIUM | Re-run idempotent move script; recover overwritten file from git baseline or OS trash; add collision guard and re-run in dry-run first. |
| Large MP4s committed to history | HIGH | `git filter-repo --path references/wip3out/*.mp4 --invert-paths` (or BFG), force-push, remove from manifest; coordinate if already public/Pages-deployed. |
| README↔index.html Jekyll collision live | LOW | Add root `.nojekyll`; push; Pages rebuild; verify folder URL serves mockup. |
| Mojibake doubled by re-encoding | MEDIUM | Revert the encoding-touched commit; re-author fresh UTF-8 from the *pre-damage* version (baseline) or a clean source; do not re-open in the same editor. |
| `sandbox` broke mockups in gallery | LOW | Remove `sandbox` (and unneeded `allow`) from iframe; redeploy; re-verify audio/copy/fullscreen. |
| Gallery drifted from manifest | LOW | Run generator to overwrite `index.html`; adopt `--check` guard; add reverse-scan for unlisted folders. |
| Heavy gallery kills mobile | MEDIUM | Switch to single-preview architecture; lazy-load; test throttled; remove embedded video/images. |

## Pitfall-to-Phase Mapping

Phases assumed coarse (~4): **P1 Baseline + Reorganisation (moves, folders, `.nojekyll`, link fixes)** · **P2 Document (READMEs, prompts, reference matching/INDEX)** · **P3 Pages gallery (iframe preview, fallbacks)** · **P4 Manifest + zero-dep generator (repeatability)**.

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| No baseline → no history/rollback (P1) | P1 (first task) | Baseline commit exists; `git log --follow` reaches it; `git status` clean before moves |
| Move collisions / duplicates / half-move (P2) | P1 (dry-run + idempotent script early) | File-count & SHA manifest: each source byte at exactly one destination; one `index.html` per folder |
| Heavy media bloat (P3) | P1 (policy + exclusion) / P3 (lazy-load) | `git count-objects -vH` reasonable; Pages loads fast; big MP4s handled per decision |
| Jekyll README→index.html / `_` 404s (P4) | P1 | `.nojekyll` at root; theme folder URL serves mockup; no `_`-path 404s on deployed site |
| Gallery/manifest drift (P5) | P4 (and P3 consumes it) | `build-index.js --check` clean; folder scan == manifest == gallery count |
| Heavy iframe gallery / fixed-vh clipping (P6) | P3 | Single preview + lazy-load; mobile perf OK; fixed mocks render in large preview |
| iframe permissions: sandbox/allow audio-fullscreen (P7) | P3 | No `sandbox` on mockup iframes; audio/copy work on deployed URL; document same-origin assumption |
| Viewport / fixed / location-quirk mismatch (P8) | P3 (+ viewport doc from P2) | Preview viewport matches documented size; copy fallback yields mockup URL; mobile scroll OK |
| Mojibake corruption / editing HTML (P9) | P1 (byte-safe moves) + P2 (fresh UTF-8) | Moved HTML SHA unchanged; new READMEs valid UTF-8; `git diff` shows renames not rewrites; `�` count stable |
| Stale/broken links (`vectra-tread-landing.html`) (P4) | P1 (fix during touch) / P3 (verify) | Link checker on deployed URL returns 200 for every card/README link |

## Sources

- **Repo evidence (direct):** `git status --short`, `git log --oneline`, SHA-256 hashes (cyberpunk duplicate), file-size inventory (~119 MB, four 14.7–30.5 MB MP4s), relative-asset scan (zero local `src/href`), pattern scan (`window.top/parent`, `requestFullElement`, `localStorage`, `position:fixed`, `100vh`, `::-webkit-scrollbar`, `document.documentElement`, `window.location.href`), mojibake scan, `shoes_ui/README.md:36` dead link. HIGH confidence (observed, not inferred).
- **GitHub Docs — GitHub Pages limits** (1 GB published site, 1 GB recommended repo, 100 GB/mo soft bandwidth, 10-min deploy timeout, 100 MiB file block): https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits — HIGH.
- **GitHub Blog — Bypassing Jekyll on GitHub Pages (`.nojekyll`):** https://github.blog/news-insights/bypassing-jekyll-on-github-pages — HIGH.
- **Community reports of README.md→index.html conversion & index.md-vs-README conflicts on Pages** (e.g. https://tatsuya-nonogaki.github.io/Straypenguins-Tips-Inventory/GitHub/github-pages-md-link-behavior.html ; https://github.com/orgs/community/discussions/22400) — MEDIUM (consistent across multiple sources, not one canonical doc line).
- **MDN Permissions Policy — fullscreen** (default allowlist `self`; cross-origin needs `allow="fullscreen"`): https://github.com/mdn/content/blob/main/files/en-us/web/http/reference/headers/permissions-policy/fullscreen/index.md — HIGH.
- **Chrome for Developers — Autoplay policy** (iframe delegation via `allow="autoplay"`; cross-origin iframes need delegation; same-origin allowed by default; `NotAllowedError` on gestureless `play()`): https://developer.chrome.com/blog/autoplay — HIGH.
- **Chromium autoplay docs** (hosts embedding content: `allow="autoplay"` + prior user gesture): https://www.chromium.org/audio-video/autoplay — HIGH.
- **iframe `sandbox` semantics** (no scripts/storage; `allow-scripts`+`allow-same-origin` negation): multiple (https://testiframe.com/blog/iframe-sandbox-attribute, https://iframe-detector.com/iframe-sandbox-attribute) — MEDIUM.
- **iframe `allowfullscreen` / `allow="fullscreen"` requirement for cross-origin frames:** https://codeshack.io/references/html/allowfullscreen ; https://bugnet.io/blog/fix-html5-game-fullscreen-api-denied-cross-origin-iframe — MEDIUM (agrees with MDN).
- **Same-origin implication:** derived from the project-site URL (`https://c-fu.github.io/kracked_designs/<theme>_ui/`) — HIGH (architectural inference from documented same-origin policy).

---
*Pitfalls research for: static single-file HTML mockup catalogue on GitHub Pages*
*Researched: 2026-12-05*
