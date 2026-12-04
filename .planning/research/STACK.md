# Stack Research

**Domain:** Static catalogue site + zero-dependency build tooling for a curated set of single-file HTML UI mockups, hosted on GitHub Pages (project site)
**Researched:** 2026-12-05
**Confidence:** HIGH

## TL;DR — the prescriptive answer

| Layer | Choice |
|-------|--------|
| Hosting | **GitHub Pages, "Deploy from a branch" → `master` / `(root)`**, plus a committed **`.nojekyll`** at repo root |
| Catalogue page | **One hand-written `index.html`** (vanilla HTML + inline CSS + a small vanilla `<script type="module">`). No framework, no Tailwind for the catalogue itself. |
| Catalogue data | **`catalogue.json`** (schema + manifest) and **`gallery.js`** (committed "baked data" that the page reads without `fetch`). Both generated. |
| Preview surface | **One lazy `<iframe>`** at a time (never N iframes) + **Fullscreen API on the iframe's container `div`** + **URL/history driven by `history.pushState` / `location.hash`** |
| Node tooling | **Stock Node.js ESM (`.mjs`) using only built-ins**: `node:fs/promises`, `node:path`, `node:url`, `node:process`, `node:util.parseArgs`, `node:child_process` (for `git mv`). Absolute floor: **Node 18**; canonical: **Node ≥ 22.18 / 24 / 26** (see Version Compatibility). |
| Validation | Built-in **`node:test`** + **`node --check`** for syntax of generated `<script>` payloads |

Everything below explains *why*, with the decisive facts verified against official docs on 2026-12-05.

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| GitHub Pages (branch deploy from root) | n/a (GitHub-hosted) | Static hosting | Project site at `https://c-fu.github.io/kracked_designs/`; root deploy means every `<subject>_ui/index.html` is immediately a live URL (`/kracked_designs/gundam_ui/`) with no rewrite rules. Docs explicitly support publishing from `/(root)` of any branch. |
| `.nojekyll` (empty file at repo root) | n/a | Disable Jekyll processing | **Verified:** GitHub Pages "optionally runs the files through a build process" (Jekyll). Jekyll is not officially supported on Windows, and default Jekyll also *excludes* files/folders starting with `_`, `.`, `#` and `node_modules/`. A committed `.nojekyll` makes Pages serve the repo **byte-for-byte** — no Liquid pass over mockup HTML, no dependency on Ruby, no silent file exclusions, and no 10-builds/hour branch-build quota pressure. |
| Vanilla HTML/CSS/JS (`index.html`) | HTML Living Standard | The catalogue page itself | The deliverable is *one* page with a card grid, a viewer, keyboard nav and deep links. That's a few hundred lines. A framework adds a toolchain the project has explicitly ruled out, and gains nothing on a 25–40 item static list. |
| Vanilla ES modules (`<script type="module">`) | ES2022+ | Catalogue interactivity | Native modules give you `import`/`export` for splitting `viewer.js` / `manifest` logic without a bundler; true module scope for clean state; deferred execution by default. |
| Fullscreen API (`Element.requestFullscreen()`) | Living Standard | "Fullscreen" viewer control | **Verified (MDN):** requires *transient user activation* (a click/keypress — fine, it's a button), gated by Permissions-Policy `fullscreen` whose default allowlist is `self` (same-origin nested frames allowed). **Do not** call it on the `<iframe>` itself (see pitfall); call it on the wrapper `div` so the back/next/fullscreen chrome stays visible. Handle the rejected Promise (`fullscreenerror`/`TypeError`) and the `fullscreenchange` event. |
| History API (`history.pushState` / `popstate`) + `location.hash` | Living Standard | Deep-linkable viewer state | **Verified (MDN):** `pushState(state, "", url)` with a *same-origin* URL; `popstate` fires on Back/Forward; the **initial** page-load entry has no state, so seed it with `history.replaceState(...)`. Recommend **hash-based routing** (`#/gundam_ui`, `#/gundam_ui?full`) because it works identically on Pages, via `file://` local preview and in a local static server — whereas `pushState` to clean paths breaks under `file://` and needs a 404 fallback on real servers. |
| Stock Node.js (ESM) | Node 18 minimum, 22.18+/24/26 canonical | Manifest verification, gallery rebuild, file moves | See **Version Compatibility** for why 22.18 is the practical floor for type-stripping and `--experimental-strip-types` history. |

### Supporting Libraries

**None.** Zero npm packages is a hard project constraint and is achievable without loss. The full toolchain decomposition:

| Built-in module | Purpose | When to Use |
|-----------------|---------|-------------|
| `node:fs/promises` (`readFile`, `writeFile`, `readdir`, `mkdir`, `stat`, `rename`, `cp`, `access`) | Read/write JSON + HTML, walk theme folders, check existence | Every script |
| `node:path` (`join`, `dirname`, `relative`, `posix.join`, `sep`) | Build **portable** relative paths | Critically: never store Windows `\` separators in `catalogue.json` or `src` attributes — normalise with `path.posix` so the manifest is valid on Linux CI/GitHub. |
| `node:url` (`fileURLToPath`, `pathToFileURL`) | Convert `import.meta.url` → path | ESM entrypoints |
| `node:process` (`argv`, `exitCode`, `cwd`) | CLI args, exit codes for `node:test` / pre-commit | All CLIs |
| `node:util` (`parseArgs`) | Tiny `--check`, `--rebuild`, `--dry-run`, `--fix` flags | Each CLI (`node --help`-style parsing, no minimist) |
| `node:child_process` (`execFileSync('git', ['mv', ...])`) | History-preserving moves | `reorganize.mjs` only. Use `execFile` (not `exec`) so paths with spaces/quotes are safe; verify the file isn't tracked first and fall back to `fs.rename` only with `--allow-untracked`. |
| `node:crypto` (`createHash('sha1')`) | Optional content hash / cache-busting query (`?v=<hash>`) for the iframe | Nice-to-have: append `?v=` so a mockup edit bypasses stale GitHub Pages CDN caches |
| `node:assert/strict` + `node:test` | Built-in test runner and assertions | `node --test` — **zero deps**, works in Node 18+ |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Node.js (local) | Run all `scripts/*.mjs` | Use **ESM** (`"type":"module"` in a minimal root `package.json` **or** `.mjs` extension). Recommend `.mjs` extension so stock Node runs them from any directory root with no `package.json` at all. |
| `node --check file.mjs` (and `.js` chunks) | Syntax-check generated JS and scripts | No deps; can be wired into `npm` absent — just a `node` invocation in a Makefile/ps1/bash guard. |
| `node --test` | Unit tests for manifest validators, slug derivation, gallery renderer | Node's test runner is stable and dependency-free; works for a repo with zero `node_modules`. |
| `git mv` (via `execFileSync`) | Moves that preserve per-mockup history | Required by project constraint. Do moves **before** the rebuild step, in the same commit. |
| GitHub Actions (`actions/checkout@v6`, `configure-pages@v5`, `upload-pages-artifact@v4`, `deploy-pages@v4`) | **Optional** CI validation + deploy | Only if you outgrow branch deploys. `upload-pages-artifact` requires a tar < 10 GB; `deploy-pages` needs `pages: write` + `id-token: write`. **Not recommended initially** — branch deploy is simpler and satisfies the "no build step in CI" constraint (see below). |
| Local static server (`npx serve`, `python -m http.server`, `npx http-server`) | Preview catalogue locally | Not a dependency — run any zero-config server you have. Avoid `file://` for final QA (iframe origin rules and `fetch` behave differently); hash routing keeps the *catalogue* working under `file://` but `fetch()` does not. |

## Installation

```bash
# There is nothing to install. Clone, then:

node --version          # Expect >= 22.18 (works down to 18 — see Version Compatibility)
node scripts/build.mjs  # (planned name) verifies catalogue.json + regenerates gallery.js + index.html
node --test             # runs scripts/*.test.mjs
```

Root `package.json` (optional convenience only — no dependencies):

```json
{
  "name": "kracked-designs-catalogue",
  "private": true,
  "type": "module",
  "engines": { "node": ">=18" },
  "scripts": {
    "check": "node scripts/check.mjs",
    "build": "node scripts/build.mjs",
    "test": "node --test"
  }
}
```

> If the root `package.json` is omitted entirely, `.mjs` extensions suffice. Adding it is useful for `engines` documentation and `npm test` muscle memory; it does **not** introduce npm packages.

---

## GitHub Pages facts (verified 2026-12-05, docs.github.com)

These drive the architecture, so record them:

| Fact | Source | Design consequence |
|------|--------|--------------------|
| Source repository **recommended** ≤ 1 GB; **published site** ≤ 1 GB | Pages limits | Repo is ~119 MB today (105 MB of it `references/` media, 5 of the 16 largest files are `.mp4` totaling ~91 MB). Comfortable, but the catalogue must **not** embed or thumbnail the heavy media — link to it only. |
| Soft bandwidth limit **100 GB/month** | Pages limits | With ~25 mockups, each iframe load re-downloads **Tailwind Play CDN (~400 KB)** + Google Fonts per mockup. That is the real budget driver, not the HTML. See PITFALLS: throttle iframe loads, prefetch only on intent. |
| Soft limit **10 builds/hour** — *but* "does not apply if you build and publish your site with a custom GitHub Actions workflow" | Pages limits | Branch deploys share a 10/hour ceiling **per Pages builder**. Commits that touch `.planning/`, docs, or a README each trigger a rebuild. `.nojekyll` doesn't remove the quota but removes the Jekyll step; if you start hitting the limit, batch pushes or add `paths-ignore`. |
| Deploys **time out after 10 minutes** | Pages limits | Another argument against a build step in CI: a 100 MB upload/deploy is fine, but a Jekyll build over 105 MB of `references/` media wastes time and risk. |
| Branch deploy supports `/(root)` on *any* branch | Publishing source docs | Matches the project: one Pages site per repo, root publish, folders already URL-addressable. |
| Pages **optionally runs files through Jekyll** | What is GitHub Pages? | This is the default. `_config.yml` is optional; if absent, Jekyll still processes. `.nojekyll` opts out. |
| Jekyll **not officially supported on Windows** | Jekyll on GitHub Pages | Even if you *did* use Jekyll, local build parity is poor on this machine. Another reason to use `.nojekyll`. |
| Custom workflow requires artifact tar < 10 GB, `pages: write`, `id-token: write` | Using custom workflows | Not needed now; documented for the escape hatch. |
| Commits pushed by a workflow using `GITHUB_TOKEN` do **not** trigger a Pages build | Publishing source docs | **Important if** you ever auto-commit `gallery.js` from CI — it won't trigger redeploy. Plan to keep generation local/committed, or use a PAT (which contradicts zero-secret hygiene). |
| `gh-pages` branches: "Most external CI workflows […] commit the build output to the `gh-pages` branch […] and typically include a `.nojekyll`" | Publishing source docs | Confirms `gh-pages` branch is legacy CI-driven. **Do not** adopt it — you'd duplicate the repo and lose "root = URL". |

---

## The live-preview viewer — exact approach (this is the risky part)

### 1. Never render N iframes

**Verified (MDN `<iframe>`):** "every `<iframe>` in a page requires increased memory and other computing resources." Each mockup pulls Tailwind Play CDN + fonts; a 25-card grid with live iframes would pull the Tailwind CDN 25× on load.

**Use exactly one `<iframe>`**, created/reused for the currently selected mockup, in one of two layouts:

- **Card grid is static** (title, palette swatches, tags, thumbnail image — preferably an OG-ish screenshot or a CSS gradient, **not** a live frame).
- **Viewer is a separate region** (side panel on desktop, modal/sheet on mobile) containing the single iframe.

Two viable variants — recommend **B**, keep **A** for a future "all-live" mode:

| Variant | Description | Verdict |
|---------|-------------|---------|
| A. Lazy one-at-a-time in-grid | Each card contains an iframe with `loading="lazy"`; browser defers off-screen ones. | OK, but with 25 cards the first scroll still spins up many Tailwind loads, and `loading="lazy"`'s distance heuristic is not a guarantee. Use only if the catalogue stays < ~12 items. |
| **B. Single viewer iframe (recommended)** | Grid has no iframes. Clicking a card sets `src` on the one viewer iframe; back/next change `src`. | 1 Tailwind load at a time; deterministic bandwidth; simple. |
| C. IntersectionObserver "swap-in" | Placeholder `<div>` per card; on intersect, insert iframe; on exit, remove. | Best of A and B if you truly want in-grid previews. More code and more edge cases (scroll thrash, focus). Defer. |

**Iframe element (recommended attributes):**

```html
<iframe
  id="preview"
  title="Live preview: Gundam UI"        <!-- required for a11y -->
  src="about:blank"                       <!-- start empty; never load all -->
  loading="lazy"                          <!-- helps only if it ever starts off-screen -->
  referrerpolicy="strict-origin-when-cross-origin"
  allow="fullscreen 'self'"               <!-- explicit; see Fullscreen note -->
  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
></iframe>
```

> **`sandbox` decision:** the mockups are same-origin with the catalogue (both under `c-fu.github.io/kracked_designs/`). **MDN warns that using both `allow-scripts` + `allow-same-origin` on a *same-origin* embed lets the embedded document remove its own sandbox — so it is "no more secure than not using sandbox at all."** Since these are first-party, versioned, reviewed files, the *honest* choice is **omit `sandbox`** and rely on review + the fact that the mockups contain no `window.top`/`parent.*`/`window.open`/`postMessage` code today (verified by grep across all 25 HTML files: **zero** hits). If, later, third-party mockups are added, switch to `sandbox` *with* `allow-same-origin` **only if** you move those files to a separate origin/repo so same-origin XSS escalation is impossible.

**`window.parent` sanity check (verified in repo):** the concern "a mockup's JS grabs window parent context and breaks the gallery" is **not currently real** — 0/25 files reference `parent`/`top`/`frameElement`/`window.open`. But `framebusting` in a cross-origin context would *break the gallery* (a 140 KB mockup could navigate the top frame). Keep the validator asserting **no** `top.location` / `parent.location` / `window.top` assignments, so regressions are caught before deploy. That's a 5-line regex in `check.mjs` and is the cheapest insurance you can buy.

**Iframe + fullscreen interplay:** a mockup that itself calls `requestFullscreen()` works — *if* its parent chain allows fullscreen, which it does because MDN says "normal, short-lived user-triggered transient activation can propagate to the parent frame's `allowfullscreen` value." Translated: **you get mockup-initiated fullscreen for free in the same-origin iframe**, even with no `sandbox`, as long as nothing in the chain omits it.

### 2. Fullscreen: target the wrapper, not the frame

```js
const stage = document.getElementById('viewer-stage'); // div containing the iframe + topbar with back/next/fullscreen
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await stage.requestFullscreen({ navigationUI: 'hide' });
  } catch (err) {
    console.warn('Fullscreen unavailable:', err.name, err.message); // stays in-page; not fatal
  }
}
document.addEventListener('fullscreenchange', () => {
  document.body.classList.toggle('is-fullscreen', !!document.fullscreenElement);
});
```

- **Verified (MDN):** `requestFullscreen()` returns a Promise that rejects with `TypeError` if the element/document isn't permitted fullscreen or isn't fully active; rejections are routine (iOS Safari < 16.4, embedded WebViews) — **handle them**, show the "Open mockup ↗" fallback.
- **Verified (MDN):** `allowfullscreen` on the iframe is the legacy alias of `allow="fullscreen *"`. Add it if a mockup needs to fullscreen *itself*, but for the catalogue's own fullscreen button you need nothing on the iframe — only transient user activation (which a click provides).
- Fullscreening the wrapper means back/next/fullscreen buttons remain usable inside fullscreen; **fullscreening the iframe alone** hides your own chrome and strands the user. Don't do that.

### 3. Deep links: hash routing, pushState, popstate

**Verified (MDN History API):**
- `history.pushState(state, "", url)` — *url must be same-origin*.
- `popstate` fires on Back/Forward; `event.state` is the object passed to `pushState`.
- The entry created by the *initial page load* has **no state**, so seed it with `history.replaceState(initialState, "", location.href)` on `DOMContentLoaded`.

**Recommended URL shape (hash):**

```
/kracked_designs/#/gundam_ui                         → viewer open on gundam_ui
/kracked_designs/#/gundam_ui/full                    → same, fullscreen requested (best-effort)
/kracked_designs/#/gundam_ui?cmp=CMP-03              → future: scroll/select a component
/kracked_designs/                                    → grid only
```

- Why hash over path: search-engine- and Pages-safe, never 404s on reload, works under `file://` and any static server, and needs no GitHub Pages 404.html fallback. Deep-link one-click "send me this mockup" is the stated core value.
- **Implement a single `route()` function** that reads the hash and reconciles state — **bidirectional**: clicking a card calls `pushState` (so Back returns to the grid); a direct load of `#/x` on cold start must open the viewer *without* adding a duplicate history entry (`replaceState`). A one-way hashchange handler that only opens the viewer will make Back feel broken.
- `popstate`/`hashchange`: pick **one** — `popstate` fires for both `pushState` and hash changes and is sufficient; listening to both double-fires in Chrome. Use `popstate` only.
- Make the card link a real `<a href="#/gundam_ui">` — that gives middle-click/cmd-click/copy-link for free, and JS only needs to `preventDefault` when it wants the SPA transition. This is the single biggest code-savings / accessibility win.

### 4. Offline / degraded behaviour (hard constraint from PROJECT.md)

"When iframe preview fails (offline font/CDN, slow load), users still get a clear 'open mockup' link."

- **`<noscript>`**: render the grid as plain `<a href="../gundam_ui/">` opens. Because card markup is static HTML generated by the build script (see below), the catalogue is *useful with JS off* — that's a real answer, not just a fallback.
- **Per-card "Open ↗"** always visible. Never depend on JS for navigation.
- **Iframe load watchdog:** start a 8–10 s timer; if the mockup hasn't signalled loaded, show an in-frame message (overlay `<div>` outside the iframe — you cannot style the cross-document error page) "Taking too long? Open the mockup ↗". `iframe.onload` fires even on failure (MDN: "the `load` event is always triggered even if the iframe content fails to load"), so use the timer + the fact that the mockup's own `<title>`/body is char white-ish — not a reliable signal. The timer + overlay is.
- **Don't** use `iframe.onerror` — **MDN: user agents do not fire `error` on `<iframe>`s** (local-network probing mitigation). Only `onload`.

### 5. Thumbnails without a build step in CI

Do not generate screenshots in CI (needs headless Chrome + the Play CDN online; contradicts "no build step in CI"). Options, in order of preference:

1. **No images**: card = title + tags + a CSS-only "palette chip row" derived from the mockup's `:root` CSS variables (regex-parseable). Zero assets, fast, on-brand for a design catalogue.
2. **Committed, manually captured screenshots**, resized to ~600 px wide / WebP, stored under `catalogue/thumbs/<slug>.webp`, referenced from `catalogue.json` (optional `thumb` field). Validator warns if missing but does not fail.
3. **`<img loading="lazy" decoding="async">`** for whichever of the above; never a live iframe grid.

## Recommended tooling architecture (`scripts/`)

```
catalogue.json              ← single source of truth: metadata + groups + schema version
gallery.js                  ← generated, committed: window.__CATALOGUE__ = {...} (no fetch needed)
index.html                  ← generated card grid region + hand-maintained shell/CSS/JS modules,
                              OR hand-written shell with <script src="gallery.js"> and JS-rendered grid
scripts/
  lib/manifest.mjs          ← schema validate; load/derive slugs; resolve paths (posix)
  lib/render.mjs            ← pure string functions: renderCard(), renderGrid() (testable)
  lib/scan.mjs              ← fs.walk: find every */index.html, cross-check against manifest
  build.mjs                 ← parseArgs → validate → scan → write gallery.js → write index.html → --check exit code
  reorganize.mjs            ← reads moves[] from catalogue.json, runs `git mv` via execFileSync, dry-run by default
  lib/*.test.mjs            ← node:test
```

**Why `gallery.js` instead of `fetch('catalogue.json')`:**

- `fetch()` of a local JSON fails under `file://` (CORS/opaque origin) — students/curators cloning and double-clicking the page get an empty grid. A `<script src="gallery.js">` assigns `window.__CATALOGUE__` and works from `file://`, any static server, and Pages.
- No request waterfall: the grid is in the same parse as the page.
- Still data-driven: `catalogue.json` remains the hand-editable source; `gallery.js` is generated and committed precisely so it survives a Pages branch deploy that runs *no build*.
- **Why both?** `catalogue.json` is for humans/other tools/lint; `gallery.js` is for the browser with zero server. `build.mjs --check` fails if they drift. This dual-artifact pattern is exactly what the branch-deploy constraint demands.

**Why generate cards as static HTML rather than JS-rendering them:**

- Works with `<noscript>`; instant first paint; search engines + GitHub link-preview always see the catalogue.
- `renderCard()` becomes a pure function trivially unit-testable in `node:test`.
- The viewer interaction layer (`viewer.js`) stays tiny and separate from data.

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Branch deploy from `master` root + `.nojekyll` | **GitHub Actions deploy** (`upload-pages-artifact` + `deploy-pages`) | If you ever want to generate on-the-fly, run tests as a gate, or need paths not representable in repo. Adds a workflow file and 2-step deploy; contradicts "no build step in CI". Not now. |
| `.nojekyll` (no Jekyll) | **Jekyll with `layout: none` / `jekyll-readme-index`** | Never for this repo. Jekyll isn't Windows-supported for local parity, is slow over 105 MB of media, and its default `_`/`.git` exclusions would silently hide files (e.g. `.planning/` — which is fine — but also any future folder starting `_`). |
| Vanilla JS + hash routing | **React / Vue / Svelte SPA** | Only if the viewer grows into an app (component inspector, side-by-side compare, filtering, auth). Today: 25–40 cards, 1 iframe, 3 buttons. A framework is 40× the code for the same result and breaks "stock Node, zero deps". |
| Hash routing | **`pushState` clean URLs** (`/gundam_ui`, `/browse/gundam_ui`) | If SEO/shareability of path UI matters *and* you control a server rewrite (you don't — static Pages). Clean URLs on Pages need a `404.html` copy of `index.html` and are a documented SPA workaround — more failure surface than a `#`. |
| Hash routing | **`?mockup=slug` query string** | Acceptable, works with `pushState` to the same-origin `?q=`  URL and survives reloads; slightly uglier but equally valid if you prefer `#/` avoidance. Pick **one**; do not mix. |
| Static generated cards | **`fetch('catalogue.json')` + JS render** | Only if you guarantee the catalogue is always served over HTTP(S) (Pages is) and you're OK with a blank grid offline/`file://`. That defeats the offline constraint. |
| `git mv` via `execFileSync` | **`fs.rename`** | Only for untracked scratch files; never for the one-theme-one-folder reorganisation, where history is a hard requirement. |
| Nothing installed | **`lodash` / `chalk` / `commander` / `prettier`** | Never as runtime deps (constraint). `chalk` is unnecessary — fine in only 1–2 CLIs, use raw ANSI escapes if you must. `parseArgs` covers `commander`. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **`gh-pages` branch deploys / `gh-pages` npm tool** | Duplicates the repo, forces you to publish *compiled output* rather than source, loses "every folder is a URL", and the docs describe it as the legacy external-CI workaround. Also can't be done with zero deps (the `gh-pages` tool is an npm package). | Branch deploy from `/(root)` on `master`. |
| **Vite / Webpack / esbuild / Rollup** | Any bundler needs `node_modules`, a dev server, and a production build committed. The page is 1 file. | `<!-- exact source -->` and load `.mjs` modules natively. |
| **Tailwind for the catalogue UI** | The mockups' Tailwind is the thing being shown. Tailwind Play CDN re-scans the DOM and injects `<style>` at runtime, can flash on load, and emits a console warning "should not be used in production" (verified in official docs). Using it for the *catalogue* doubles the source of truth and adds a runtime CDN dependency to the one page that must degrade offline. | Hand-written ~200-line CSS with custom properties in `index.html`. |
| **Upgrading the mockups from `https://cdn.tailwindcss.com` (v3 Play CDN)** to `@tailwindcss/browser@4` for the catalogue project | **Verified:** v4's Play CDN is `https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4` (latest `4.3.5`) and is configured via `@theme {}` CSS, **not** `tailwind.config = {...}`. Every mockup in this repo uses the **v3** script and at least `gundam_ui` uses `tailwind.config`. Swapping the script tag would silently break `tailwind.config`-based theme extensions. | **Leave the mockup CDN tags exactly as-is** (non-destructive constraint). Document the pin in READMEs if you want reproducibility. For *new* mockups in future, prefer pinning to a specific version (`cdn.tailwindcss.com/3.4.x` if available) — but do not retro-edit existing files. |
| **Web Components / shadow DOM for the catalogue** | Shadow DOM isolates the iframe-stage CSS you control anyway; a custom element adds lifecycle bugs for a 3-method viewer. Also offers zero benefit directed at a plain iframe swap. | Plain `<div class="viewer">` + functions. |
| **`iframe.srcdoc` to inline the mockup** | `srcdoc` re-parses the whole document as an attribute string; any `"` in the mockup must be escaped, the mockup's relative URLs resolve against the *parent* URL (not the folder), and Tailwind CDN + font loading order changes. Guaranteed source of "works standalone, broken in catalogue" bugs. | `src="<relative path>"`. |
| **Per-card live iframes** | N × (Tailwind ~400 KB + fonts) per page load; kills the 100 GB/soft bandwidth budget and mobile RAM. | Single viewer iframe (variant B). |
| **`iframe.onerror` for load failure** | **Verified (MDN):** `error` is deliberately never fired on iframes (local-network probing mitigation). | Load timeout + "Open ↗" overlay. |
| **`sandbox="allow-scripts allow-same-origin"` on the same-origin iframe** | **Verified (MDN):** same-origin + both tokens = sandbox is removable by the embedded doc = no security gain. Creates false assurance. | Omit `sandbox` for first-party mockups; isolate third-party ones in a separate origin if ever added. |
| **`window.parent` / `top`-aware catalogue JS** | Cross-origin top-navigation is restricted by "framebusting intervention" (requires sticky activation); assuming parent access makes the viewer brittle in embedded previews. | All state in the werkzeug top document; never read into the iframe. |
| **Committing `.planning/` into the published site** | It's served at `/kracked_designs/.planning/...` (Pages serves dotfiles). No auth, no secrets today (`git.env` is gitignored), but it leaks roadmap and research. | `.nojekyll` does **not** exclude dotfolders. Move planning out of the Pages tree at the next milestone, or accept it consciously as an open-by-design artefact and scrub `git.env` hygiene. Flag for roadmap. |
| **`node_modules`-based validators (ajv, jsonschema)** | Adds deps and a `package-lock.json` for what is ~40 lines of hand checks: required fields, slug regex, folder existence, `index.html` presence, unique keys. | `node:assert` structural validation in `lib/manifest.mjs`. |
| **`npm i -D lighthouse` / axe in repo** | Heavy deps. | Run Lighthouse CLI via `npx` ad hoc, never commit. |
| **A source `style.css` regenerated into inline CSS** | Adds a build output to review and a sourcemap story for 200 lines. | Inline the CSS in `index.html`; the whole point is one file. |

## Stack Patterns by Variant

**If the catalogue stays ≤ 12 mockups:**
- Use in-grid live iframes with `loading="lazy"` (Variant A) for the "moodboard feel", keep the single viewer iframe as the click target.
- Because 12 × Tailwind load is ~5 MB of bandwidth per scroll-to-bottom; tolerable at this scale.

**If the catalogue grows past ~40 mockups or media ever crosses ~300 MB:**
- Split Pages: keep `index.html` + `gallery.js` in `master` root deploy; move `references/` videos behind GitHub **Releases** assets (Pages docs text explicitly suggests "making use of other GitHub features such as releases").
- Because `references/wip3out/*.mp4` (~91 MB) is 76% of the repo and need not be served by Pages at all.

**If mobile UX is prioritised:**
- Use the modal/sheet viewer with the single iframe at full width; back/next as swipe gestures (Pointer Events) *plus* visible buttons (never gesture-only).
- Because iframe content intercepts touch inside itself; gestures must live on the wrapper, above the iframe, or on the perimeter.

**If the author adds an automated screenshot pipeline later:**
- Do it in a local `scripts/shoot.mjs` using Playwright *via `npx` ad hoc* (not a dependency), commit the resulting `catalogue/thumbs/*.webp`.
- Because CI screenshotting is a build step in CI (constraint) and requires network to the Play CDN.

## Version Compatibility

| Component | Compatible With | Notes |
|-----------|-----------------|-------|
| Node 18.0 | stock ESM, `node:test`, `parseArgs`, `fs/promises` | **Absolute floor.** `node:test` stable 18.x; `util.parseArgs` stable 18.11. But **type-stripping and `--experimental-strip-types` do not exist**, so **write plain `.mjs` JavaScript**, not `.ts`. |
| Node 22.18+ | `node --experimental-strip-types` **enabled by default** (no flag) | **Verified (Node CLI docs, current release line).** If you ever *must* ship `.ts` under zero deps, 22.18 is the floor where `tsx`-like flag-free running *works*. Still recommend `.mjs` to keep Node 18–22.17 working. |
| Node 24 / 26 (current LTS/main in Dec 2026) | All of the above | The machine has **v26.13.1**. Everything here runs there unchanged. Document `engines.node: ">=18"` to protect older clones. |
| `actions/checkout@v6`, `configure-pages@v5`, `upload-pages-artifact@v4`, `deploy-pages@v4` | GitHub-hosted runners | Current majors per official docs (Dec 2026). Artifact tar < 10 GB; needs `pages: write` + `id-token: write`. |
| `@tailwindcss/browser` **4.3.5** | v4 Play CDN | **Latest verified** on npm 2026-12-05. Uses `@theme {}` not `tailwind.config`. **Do not** swap existing mockups (v3 Play CDN) — see What NOT to Use. |
| Tailwind 3 Play CDN (`cdn.tailwindcss.com`) used by all 25 mockups | Their embedded `tailwind.config` | Official docs say Play CDN is "for development purposes only, and is not intended for production". It still works on Pages, unversioned (floating latest v3). This is an accepted risk of immutable mockups; document it, don't fix it. |
| Google Fonts `css2` URLs used by 25/25 mockups | All modern browsers | Each mockup adds ~3–6 font families. Font bytes load per iframe; pre-warm via `<link rel="preconnect">` inside the mockups is already present in most. |
| `.gitattributes` `*.html text eol=lf` | Generated `index.html` + `gallery.js` | Keep output LF so Pages serves stable bytes and diffs don't churn on Windows. |
| Root path `/kracked_designs/` | All relative links | **Never hard-code `/` at the start of `href`/`src`** — project Pages are served under the repo subpath. Build with `path.posix.relative` from the file's location; validator greps for `src="/"`/`href="/` and fails. |

## Sources

- GitHub Docs — **GitHub Pages limits** (1 GB repo/site, 10-min deploy timeout, 100 GB/month soft bandwidth, 10 builds/hour soft, Actions exception, 429 rate limits): https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits — HIGH
- GitHub Docs — **Configuring a publishing source** (branch + `/(root)`, Actions alternative, workflow-pushed commits don't trigger a build, symlinks need Actions): https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site — HIGH
- GitHub Docs — **What is GitHub Pages?** (project site URL `https://<owner>.github.io/<repo>`; "optionally runs the files through a build process"): https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages — HIGH
- GitHub Docs — **About GitHub Pages and Jekyll** (default Jekyll build; excluded `_`, `.`, `#`, `node_modules`, `vendor`, `~`; unsupported on Windows): https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/about-github-pages-and-jekyll — HIGH
- GitHub Docs — **Troubleshooting Jekyll build errors** (UTF-8, colons in filenames, symlink requirement): https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/troubleshooting-jekyll-build-errors-for-github-pages-sites — HIGH
- GitHub Docs — **Using custom workflows** (`configure-pages@v5`, `upload-pages-artifact@v4`, `deploy-pages@v4`, permissions, tar < 10 GB): https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages — HIGH
- `https://pages.github.com/versions.json` (current Jekyll 3.10.0, Ruby 3.3.4, github-pages 232) — HIGH
- MDN — **`<iframe>`** (`loading=lazy`; `allowfullscreen` legacy alias; sandbox same-origin+scripts warning; `error` never fires; `load` always fires; N iframes cost memory; top-navigation framebusting): https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe — HIGH
- MDN — **`Element.requestFullscreen()`** (transient activation; Promise rejection/`TypeError`; permissive default allowlist `self`; Permissions-Policy `fullscreen`; `fullscreenchange`/`fullscreenerror`): https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen — HIGH
- MDN — **Working with the History API** (`pushState` state+same-origin url; `popstate` on Back/Forward; `replaceState` to seed the initial entry): https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API — HIGH
- Node.js — **Command-line API** (`--experimental-strip-types` default-on from 22.18; `--watch`; `--check`): https://nodejs.org/api/cli.html — HIGH
- Tailwind CSS — **Play CDN docs** (v4 uses `@tailwindcss/browser@4`, `@theme {}`; "development purposes only"): https://tailwindcss.com/docs/installation/play-cdn — HIGH
- npm registry — `@tailwindcss/browser` latest **4.3.5**, `tailwindcss` 4.1.0/4.3.5 packument, verified 2026-12-05: https://registry.npmjs.org/@tailwindcss/browser/latest — HIGH
- Repository inspection (local, 2026-12-05): 25 HTML files, all `charset=UTF-8`; all 25 load `https://cdn.tailwindcss.com`; all 25 load `fonts.googleapis.com`; **0** references to `window.parent`/`top`/`frameElement`/`window.open`/`localStorage`/`history.*State`; **0** `X-Frame-Options`/`frame-ancestors`; repo size **119.2 MB** of which `references/` = 105.5 MB, `shoes_ui` = 11.1 MB; 4 Wipeout `.mp4` = 91 MB; `data-component` present in 3 of 7 existing folders (gundam 8, yumeroom 8, yumeroom root 7) — **makes `data-component` count a conditional manifest field, not a required one** — HIGH
- Local `node --version` = **v26.13.1**, `git` = 2.55.0.windows.5, remote `https://github.com/C-Fu/kracked_designs.git`, branch `master` — HIGH

---

*Stack research for: curated single-file HTML mockup catalogue + live-preview gallery on GitHub Pages*
*Researched: 2026-12-05*
