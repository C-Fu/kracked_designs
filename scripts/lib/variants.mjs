/**
 * Per-theme variant listings for kracked_designs.
 *
 * Pure module: `renderVariantsPage(manifest, entry)` returns one complete
 * static HTML document string. The CLI writes it through the artifact
 * registry. Deterministic: same manifest, byte-identical output.
 */

import { GENERATED_MARK, esc, orderedPages } from './render.mjs';
import { renderReferenceSection } from './references.mjs';
import { pageTheme, renderPageThemeCss } from './themes.mjs';
import {
  READER_CSS,
  renderReaderShell,
  renderTemplateStore,
  inlineScript,
  READER_CORE_JS,
  README_ROUTE_JS,
  readmeTemplateEntries,
  readmeAnchorAttrs,
} from './reader.mjs';

const BASE_CSS = `*{box-sizing:border-box}
body{margin:0;background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);line-height:1.5}
a{color:var(--kd-accent)}
a:hover{text-decoration:underline}
a:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
::selection{background:var(--kd-accent);color:var(--kd-background)}
.page{max-width:1180px;margin:0 auto;padding:24px 24px 48px}
h1{font-size:32px;font-weight:600;line-height:1.2;margin:16px 0 8px;overflow-wrap:break-word}
.subtitle{font-size:16px;line-height:1.5;color:var(--kd-text-muted);margin:0 0 16px;overflow-wrap:break-word}
.prompt{font-size:14px;line-height:1.5;color:var(--kd-text-muted);border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:16px;margin:0 0 16px;overflow-wrap:break-word}
.meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 32px;font-size:12px;line-height:1.5}
.badge{border:1px solid var(--kd-border);border-radius:4px;padding:4px 8px;color:var(--kd-text-muted);font-size:12px;line-height:1.5}
.rows{border-top:1px solid var(--kd-border)}
.row{display:flex;flex-wrap:wrap;gap:16px;padding:16px;border-bottom:1px solid var(--kd-border);background:var(--kd-surface)}
.row-identity{flex:1 1 280px;min-width:0}
h2{font-size:16px;font-weight:600;line-height:1.3;margin:0 0 8px;overflow-wrap:break-word}
.mono{font-family:var(--kd-font-mono);font-size:16px;font-weight:400;line-height:1.5;color:var(--kd-text-muted);overflow-wrap:break-word}
.default-badge{color:var(--kd-text);border:1px solid var(--kd-border);background:var(--kd-surface);border-radius:4px;padding:4px 8px;font-size:12px;font-weight:400;line-height:1.5}
.swatches{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}
.sw{width:16px;height:16px;border-radius:4px;background:var(--c);border:1px solid var(--kd-border)}
.tags{display:flex;gap:8px;flex-wrap:wrap}
.tag{border:1px solid var(--kd-border);border-radius:4px;padding:4px 8px;font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.actions{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;font-size:14px;line-height:1.5}
.actions a{text-decoration:none}
.actions a:hover{text-decoration:underline}
.empty{border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:16px;background:var(--kd-surface)}
.empty-body{font-size:14px;line-height:1.5;color:var(--kd-text-muted);margin:8px 0 0}
@media (max-width:640px){
  .page{padding:16px 16px 48px}
}`;

const REFS_CSS = `.refs{margin:0 0 32px}
.refs-head{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:baseline;margin:0 0 16px}
.refs-head h2{margin:0}
.refs-preview{font-size:14px;font-weight:400;line-height:1.5}
.ref-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--kd-border)}
.ref{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;padding:16px;background:var(--kd-surface);border-bottom:1px solid var(--kd-border);min-width:0}
.ref-open{display:block;flex:0 1 auto;min-width:0;max-width:100%;border-radius:4px}
.ref-img{display:block;max-width:100%;height:auto;border:1px solid var(--kd-border);border-radius:4px;background:var(--kd-background)}
.ref-meta{display:flex;flex-direction:column;gap:8px;flex:1 1 240px;min-width:0}
.ref-name{font-family:var(--kd-font-mono);font-size:12px;font-weight:400;line-height:1.5;color:var(--kd-text-muted);overflow-wrap:anywhere}
.ref-type{font-size:12px;font-weight:400;line-height:1.5;color:var(--kd-text-muted);border:1px solid var(--kd-border);border-radius:4px;padding:4px 8px;white-space:nowrap}
.ref-source{flex:1 1 240px;min-width:0;margin:0;font-size:14px;font-weight:400;line-height:1.5;color:var(--kd-text-muted);overflow-wrap:break-word}
.ref-clip{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-height:48px;text-decoration:none}
.ref-clip .ref-name{text-decoration:underline dotted;text-underline-offset:2px}
.ref-play{font-size:12px;line-height:1.5;color:var(--kd-text-muted)}
.ref-open:hover .ref-img{border-color:var(--kd-accent-alt)}
@media (max-width:640px){
  .ref-meta,.ref-source{flex-basis:100%}
}`;

/** The full variants stylesheet: page rules plus the reference section. */
export const VARIANTS_CSS = `${BASE_CSS}
${REFS_CSS}`;

function resolveEntry(manifest, entry) {
  if (manifest && Array.isArray(manifest.mockups)) {
    const found = manifest.mockups.find((e) => e && e.folder === entry.folder);
    if (found) return found;
  }
  return entry;
}

export function renderVariantsPage(manifest, entry, readmes = {}, referenceAssets = {}, themeFile = undefined) {
  const resolved = resolveEntry(manifest, entry);
  const effectCss = renderPageThemeCss(themeFile, resolved.folder);
  const themeAttr = effectCss
    ? ` data-theme="${esc(pageTheme(themeFile, resolved.folder))}"`
    : '';
  const pages = orderedPages(resolved);
  const title = resolved.title;
  const readmeLabel = `Open the ${title} README`;
  const entries = readmeTemplateEntries([resolved.folder], readmes, {
    linkBaseFor: () => '',
    rawFor: () => 'README.md',
  });
  const baked = new Set(entries.map((e) => e.key));
  const readmeAttrs = readmeAnchorAttrs(resolved.folder, '', baked);
  const referenceSection = renderReferenceSection(resolved, referenceAssets);
  // A reference-less theme keeps its pre-phase bytes: the shared stylesheet is
  // emitted without the .refs block when there is nothing for it to style.
  const pageCss = referenceSection ? VARIANTS_CSS : BASE_CSS;

  const header = `<header>
    <p><a class="back" href="../index.html"><span aria-hidden="true">&#8592;</span> Back to catalogue</a></p>
    <h1>${esc(title)}</h1>
    <p class="subtitle">${esc(resolved.subtitle)}</p>
    <blockquote class="prompt">${esc(resolved.prompt)}</blockquote>
    <div class="meta">
      <span class="badge">${esc(resolved.density)}</span>
      <a href="README.md"${readmeAttrs} aria-label="${esc(readmeLabel)}">README <span aria-hidden="true">&#8599;</span></a>
    </div>
  </header>`;

  let listing;
  if (pages.length === 0) {
    listing = `<section class="empty">
      <h2>This theme has no catalogued variants</h2>
      <p class="empty-body">Live themes always list at least one variant on this page. Browse every theme from the catalogue instead.</p>
    </section>`;
  } else {
    const rows = pages
      .map((page) => {
        const swatches =
          resolved.palette && resolved.palette.length > 0
            ? `<div class="swatches">${resolved.palette
                .map(
                  (hex) =>
                    `<span class="sw" style="--c:${esc(hex)}" title="${esc(hex)}" aria-hidden="true"></span>`,
                )
                .join('')}</div>`
            : '';
        const tags =
          resolved.tags && resolved.tags.length > 0
            ? `<div class="tags">${resolved.tags
                .map((t) => `<span class="tag">${esc(t)}</span>`)
                .join('')}</div>`
            : '';
        const badge = page.default
          ? ` <span class="default-badge">Default</span>`
          : '';
        const previewHref = esc(`../index.html#/${resolved.folder}/${page.path}`);
        const previewLabel = `Preview ${page.label} \u2014 ${page.variant} in the catalogue viewer`;
        const openLabel = `Open ${page.label} mockup file`;
        return `<article class="row">
      <div class="row-identity">
        <h2>${esc(page.label)} <span class="variant mono">${esc(page.variant)}</span>${badge}</h2>
        ${swatches}
        ${tags}
      </div>
      <div class="actions">
        <a href="${previewHref}" aria-label="${esc(previewLabel)}">Preview</a>
        <a href="${esc(page.path)}" aria-label="${esc(openLabel)}">Open</a>
        <a href="README.md"${readmeAttrs} aria-label="${esc(readmeLabel)}">README</a>
      </div>
    </article>`;
      })
      .join('\n');
    listing = `<main class="rows">\n${rows}\n</main>`;
  }

  const readerRegion =
    entries.length > 0
      ? `${renderTemplateStore(entries)}
${renderReaderShell({ catalogueHref: '../index.html' })}
${inlineScript(READER_CORE_JS, README_ROUTE_JS)}`
      : '';

  return `<!doctype html>
<html lang="en"${themeAttr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} variants \u2014 kracked_designs</title>
<!-- ${GENERATED_MARK} from mockups.json. Edit the manifest, not this file. -->
<style>
${pageCss}
${effectCss ? `${effectCss}\n` : ''}${READER_CSS}
</style>
</head>
<body>
<div class="page">
${header}
${referenceSection ? `${referenceSection}\n` : ''}${listing}
</div>
${readerRegion}
</body>
</html>
`;
}
