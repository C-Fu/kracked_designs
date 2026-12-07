/**
 * Shared README reader drawer.
 *
 * One implementation for every page: the drawer shell, the ordered template
 * store, the scoped CSS and the script strings composed by inlineScript().
 * Pure string builders - no page renderer imports this module yet.
 */

import { esc } from './html.mjs';

/** Root token set shared verbatim with render.mjs, variants.mjs and components.mjs. */
export const READER_CSS = `:root{--bg:#0e1013; --panel:#15191d; --line:#262d34; --text:#e8ecf0; --dim:#8d99a6; --accent:#b8ff66; --accent-2:#67d0ff; --radius:10px; --mono:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,monospace; --sans:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;}
.reader{position:fixed;inset:0 0 0 auto;margin:0;padding:0;border:0;border-left:1px solid var(--line);width:min(720px,100vw);max-width:100vw;height:100dvh;max-height:100dvh;background:var(--panel);color:var(--text);font-family:var(--sans);line-height:1.5}
.reader::backdrop{background:rgba(6,8,10,.66)}
.reader-panel{display:flex;flex-direction:column;height:100%;min-height:0}
.reader-bar{flex:none;display:flex;align-items:center;gap:8px;padding:8px 16px 8px 24px;border-bottom:1px solid var(--line);background:var(--panel)}
.reader-title{margin:0;flex:1 1 auto;min-width:0;font-size:16px;font-weight:600;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.reader-badge{flex:0 1 auto;min-width:0;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--mono);font-size:12px;font-weight:400;line-height:1.5;color:var(--dim);border:1px solid var(--line);border-radius:4px;padding:4px 8px}
.reader-close{flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:48px;min-height:48px;padding:0;background:transparent;color:var(--text);border:1px solid transparent;border-radius:var(--radius);font:inherit;font-size:16px;cursor:pointer}
.reader-close:hover{border-color:var(--line)}
.reader-close:focus-visible{outline:2px solid var(--accent-2);outline-offset:4px}
.reader-body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px 24px 48px}
@media (max-width:640px){
  .reader{inset:0;width:100vw;border-left:0}
  .reader-bar{padding:8px 8px 8px 16px}
  .reader-body{padding:16px 16px 48px}
}`;

/**
 * The one drawer shell emitted per page.
 *
 * @param {{ catalogueHref?: string }} [options]
 * @returns {string}
 */
export function renderReaderShell(options = {}) {
  const catalogueHref = options.catalogueHref ?? 'index.html';
  return `<dialog class="reader" id="reader" aria-labelledby="reader-title" data-reader-state="content" data-catalogue="${esc(catalogueHref)}">
  <div class="reader-panel">
    <header class="reader-bar">
      <h2 class="reader-title" id="reader-title">README</h2>
      <span class="reader-badge" id="reader-badge"></span>
      <button class="reader-close" id="reader-close" type="button" autofocus aria-label="Close README" title="Close README (Esc)"><span aria-hidden="true">✕</span></button>
    </header>
    <div class="reader-body" id="reader-body"></div>
  </div>
</dialog>`;
}
