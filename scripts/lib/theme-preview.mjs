/**
 * Theme preview page composer for kracked_designs.
 *
 * Pure module: `renderThemePreview(manifest, themeFile)` returns one complete
 * static HTML document (the token-only UI kit). The engine owns the
 * vocabulary - TOKEN_KEYS/CSS_VARS for names, themeEntries for manifest order,
 * renderThemeCss for the theme blocks, canonicalTokenValue for displayed
 * values - so this module owns only page structure, constant copy and KIT_CSS.
 *
 * No disk, no clock, no DOM, no script: deterministic bytes for the artifact
 * gate.
 */

import { TOKEN_KEYS, CSS_VARS, themeEntries, renderThemeCss, canonicalTokenValue } from './themes.mjs';
import { esc } from './html.mjs';
import { GENERATED_MARK } from './render.mjs';

/** The fourteen kit sections, in the fixed UI-SPEC order (token strip last). */
export const SECTION_ORDER = Object.freeze([
  'type-scale',
  'buttons',
  'forms',
  'cards',
  'badges',
  'table',
  'header-nav',
  'alert',
  'empty-state',
  'prompt-block',
  'tooltip',
  'progress',
  'breadcrumb',
  'tokens',
]);

const SECTION_HEADINGS = Object.freeze({
  'type-scale': 'Type scale',
  buttons: 'Buttons',
  forms: 'Form controls',
  cards: 'Cards',
  badges: 'Badges & tags',
  table: 'Data table',
  'header-nav': 'Header & nav',
  alert: 'Alert',
  'empty-state': 'Empty state',
  'prompt-block': 'Prompt block',
  tooltip: 'Tooltip',
  progress: 'Progress',
  breadcrumb: 'Breadcrumb',
  tokens: 'Tokens',
});

const SECTION_NOTES = Object.freeze({
  'type-scale': 'The four sizes and two weights the kit is allowed to use.',
  buttons: 'Real buttons: hover, active, focus-visible and disabled.',
  forms: 'Real inputs with labels, help text and one invalid state.',
  cards: 'Surface, border and radius doing the work.',
  badges: 'Status, counts, tags and a keycap.',
  table: 'A caption, scoped headers and a local scroll container.',
  'header-nav': 'A sample app bar that wraps at 360px.',
  alert: 'One honest severity; the ten tokens have no semantic red.',
  'empty-state': 'What \u201cno components indexed\u201d looks like.',
  'prompt-block': 'The house prompt language in monospace.',
  tooltip: 'CSS-only: hover or focus the trigger.',
  progress: '64% indexed.',
  breadcrumb: 'Where the preview sits.',
  tokens: 'All ten tokens, in schema order.',
});

const SUBTITLE =
  "One UI kit, twenty-one themes. Every colour, radius and font on this page comes from the active theme's tokens.";

const PROMPT_EXCERPT =
  'Create a single-file HTML interface for a household inventory HUD. Dark graphite canvas, one signal green, a mono data face, dense tables and squared corners.';

/**
 * Kit stylesheet. Token-only by construction: every colour, radius and font is
 * a var(--kd-*) reference, no custom property is declared here and no theme
 * selector appears (the engine owns the theme blocks).
 */
export const KIT_CSS = `*{box-sizing:border-box}
body{margin:0;background:var(--kd-background);color:var(--kd-text);font-family:var(--kd-font-sans);font-size:16px;font-weight:400;line-height:1.5}
a{color:var(--kd-accent)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
code,pre,kbd{font-family:var(--kd-font-mono)}
h1,h2,h3,p{margin:0}
.kit-skip{position:absolute;top:8px;left:8px;transform:translateY(-200%);background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:8px 16px;font-size:14px}
.kit-skip:focus-visible{transform:none}
.kit-head{max-width:1100px;margin:0 auto;padding:48px 24px 0}
.kit-head h1{font-size:32px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}
.kit-sub{margin-top:8px;color:var(--kd-text-muted);font-size:16px;max-width:70ch}
.kit-chrome{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;margin-top:32px;padding-bottom:16px;border-bottom:1px solid var(--kd-border)}
.kit-back{font-size:14px}
.kit-theme-slot{display:flex;gap:8px;align-items:center;font-size:14px;max-width:100%}
.kit-theme-slot label{color:var(--kd-text-muted)}
.kit-theme-slot select{max-width:100%;min-width:0;padding:8px 12px;border:1px solid var(--kd-border);border-radius:var(--kd-radius);background:var(--kd-surface);color:var(--kd-text);font-family:var(--kd-font-sans);font-size:14px}
.kit-main{max-width:1100px;margin:0 auto;padding:32px 24px 64px}
.kit-section{margin-top:32px}
.kit-section > h2{margin:0 0 8px;padding-bottom:8px;font-size:16px;font-weight:600;line-height:1.3;border-bottom:1px solid var(--kd-border)}
.kit-note{margin:0 0 16px;color:var(--kd-text-muted);font-size:12px;line-height:1.5}
.kit-demo{display:grid;gap:16px;min-width:0}
.kit-demo > *{min-width:0}
.kit-display{font-size:32px;font-weight:600;line-height:1.2}
.kit-heading{font-size:16px;font-weight:600;line-height:1.3}
.kit-body{font-size:16px;font-weight:400;line-height:1.5}
.kit-label{font-size:14px;font-weight:400;line-height:1.5}
.kit-caption{font-size:12px;font-weight:400;line-height:1.5;color:var(--kd-text-muted)}
.kit-mono{font-family:var(--kd-font-mono);font-size:14px}
.kit-long-word{font-size:14px;color:var(--kd-text-muted);overflow-wrap:anywhere}
.kit-tokens{display:grid;gap:8px;margin:0}
.kit-token{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:8px 0;border-bottom:1px solid var(--kd-border);min-width:0}
.kit-token dt{display:flex;align-items:center;gap:8px;min-width:0}
.kit-token dd{display:flex;align-items:center;gap:16px;margin:0;min-width:0}
.kit-token-name{font-size:12px;overflow-wrap:anywhere}
.kit-token-value{font-size:12px;color:var(--kd-text-muted);overflow-wrap:anywhere}
.kit-swatch{width:24px;height:24px;flex:none;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.kit-specimen{font-size:14px}
@media (max-width:640px){
.kit-head{padding:32px 16px 0}
.kit-main{padding:24px 16px 48px}
}`;

/** One sample element per token: swatch for colours/radius, specimen for fonts. */
function renderTokenSample(token) {
  if (token === 'fontSans' || token === 'fontMono') {
    const kind = token === 'fontSans' ? 'sans' : 'mono';
    return `<span class="kit-specimen kit-specimen-${kind}" aria-hidden="true">Aa Bb Cc 0123</span>`;
  }
  return `<span class="kit-swatch kit-swatch-${token}" aria-hidden="true"></span>`;
}

/** The ten-row token strip (D-03): engine names, default values, no buttons. */
function renderTokenStrip(defaultTokens) {
  const rows = TOKEN_KEYS.map(
    (token) => `<div class="kit-token" data-token="${token}">
  <dt><code class="kit-token-name">${esc(CSS_VARS[token])}</code></dt>
  <dd>${renderTokenSample(token)}
    <code class="kit-token-value">${esc(canonicalTokenValue(token, defaultTokens[token]))}</code></dd>
</div>`,
  ).join('\n');
  return `<dl class="kit-tokens">
${rows}
</dl>
<p class="kit-note kit-tokens-note">Values show the default theme. Swatches follow the active theme.</p>`;
}

/** The kit's sample markup per section: constant copy, identical DOM per theme. */
const SECTION_SAMPLES = Object.freeze({
  'type-scale': () => `<p class="kit-display">Display 32/600 - Theme preview</p>
<p class="kit-heading">Heading 16/600 - Section title</p>
<p class="kit-body">Body 16/400 - the kit's default reading size, used for paragraphs and specimens.</p>
<p class="kit-label">Label 14/400 - controls, buttons, table cells</p>
<p class="kit-caption">Caption 12/400 - notes, help text and token values</p>
<p class="kit-mono">const tokens = TOKEN_KEYS; // ten values, one vocabulary</p>
<p class="kit-body">Inline <a href="index.html">link to the catalogue</a> and inline <code>renderThemeCss()</code> code.</p>
<p class="kit-long-word">a_very_long_theme_folder_name_without_any_break_opportunity_at_all_ui</p>`,
  buttons: () => `<div class="kit-row">
  <button type="button" class="kit-btn kit-btn-primary">Index components</button>
  <button type="button" class="kit-btn kit-btn-secondary">Open the component index</button>
  <button type="button" class="kit-btn kit-btn-ghost">Ghost action</button>
</div>
<div class="kit-row">
  <button type="button" class="kit-btn kit-btn-primary kit-btn-sm">Small</button>
  <button type="button" class="kit-btn kit-btn-primary">Medium</button>
  <button type="button" class="kit-btn kit-btn-primary kit-btn-lg">Large</button>
</div>
<div class="kit-row">
  <button type="button" class="kit-btn kit-btn-secondary"><span aria-hidden="true">+</span> New record</button>
  <button type="button" class="kit-btn kit-btn-primary" disabled>Index components</button>
</div>`,
  forms: () => `<div class="kit-grid-2">
  <div class="kit-field">
    <label for="kit-text">Theme title</label>
    <input id="kit-text" type="text" value="Imperial Console">
    <p class="kit-help">The display name used in the catalogue.</p>
  </div>
  <div class="kit-field">
    <label for="kit-select">Density</label>
    <select id="kit-select">
      <option>consumer</option>
      <option>enterprise</option>
    </select>
    <p class="kit-help">How dense the card grid reads.</p>
  </div>
</div>
<div class="kit-field">
  <label for="kit-textarea">Notes</label>
  <textarea id="kit-textarea" rows="3">Dense tables, squared corners, one accent.</textarea>
  <p class="kit-help">Free text, never rendered as markdown.</p>
</div>
<div class="kit-field">
  <label for="kit-invalid">Theme key</label>
  <input id="kit-invalid" type="text" value="Not A Key" aria-invalid="true" aria-describedby="kit-invalid-help kit-invalid-error">
  <p class="kit-help" id="kit-invalid-help">Used in #theme/&lt;key&gt; links.</p>
  <p class="kit-error" id="kit-invalid-error">Enter a kebab-case key, like gundam_ui.</p>
</div>
<fieldset class="kit-fieldset">
  <legend>Palette mode</legend>
  <label class="kit-check"><input type="radio" name="kit-mode" checked> Dark</label>
  <label class="kit-check"><input type="radio" name="kit-mode"> Light</label>
</fieldset>
<div class="kit-checks">
  <label class="kit-check"><input type="checkbox" checked> Remember this theme</label>
  <label class="kit-check"><input type="checkbox" disabled> Disabled checkbox</label>
  <label class="kit-check"><input type="checkbox" role="switch" class="kit-switch"> Live switching</label>
</div>
<div class="kit-field">
  <label for="kit-disabled">Disabled input</label>
  <input id="kit-disabled" type="text" value="Read only sample" disabled>
</div>`,
  cards: () => `<div class="kit-cards">
  <article class="kit-card">
    <h3>Imperial console</h3>
    <p>Dense briefing tables, a cold blue accent and squared corners. One theme, ten tokens.</p>
    <footer><a href="imperial_ui/">Open the theme</a></footer>
  </article>
  <article class="kit-card kit-stat">
    <p class="kit-stat-number">203</p>
    <p class="kit-caption">component records</p>
  </article>
</div>`,
  badges: () => `<div class="kit-badges">
  <span class="kit-badge kit-badge-status">live</span>
  <span class="kit-badge kit-badge-count">21</span>
  <span class="kit-tag">consumer</span>
  <span class="kit-tag">dark</span>
  <span class="kit-tag">dense</span>
  <kbd class="kit-kbd">Ctrl</kbd>
  <span class="kit-chip">CMP-04</span>
</div>`,
  table: () => `<div class="kit-table-wrap" role="region" tabindex="0" aria-label="Theme records table">
  <table>
    <caption>Theme records at a glance</caption>
    <thead>
      <tr><th scope="col">Theme</th><th scope="col">Status</th><th scope="col">Density</th><th scope="col" class="kit-num">Records</th></tr>
    </thead>
    <tbody>
      <tr><td>imperial_ui</td><td><span class="kit-badge kit-badge-status">live</span></td><td>enterprise</td><td class="kit-num">48</td></tr>
      <tr><td>gundam_ui</td><td><span class="kit-badge kit-badge-status">live</span></td><td>consumer</td><td class="kit-num">31</td></tr>
      <tr><td>metro_ui</td><td><span class="kit-badge kit-badge-status">live</span></td><td>enterprise</td><td class="kit-num">27</td></tr>
      <tr><td>wipeout_ui</td><td><span class="kit-badge kit-badge-status">live</span></td><td>consumer</td><td class="kit-num">19</td></tr>
      <tr><td>irix_ui</td><td><span class="kit-badge kit-badge-status">live</span></td><td>enterprise</td><td class="kit-num">12</td></tr>
    </tbody>
  </table>
</div>
<p class="kit-footnote">Showing 5 of 203 component records. <a href="components.html">Open the component index</a></p>`,
  'header-nav': () => `<div class="kit-appbar">
  <span class="kit-brand"><span aria-hidden="true">://</span>kracked_designs</span>
  <nav aria-label="Sample navigation">
    <a href="index.html" aria-current="page">Themes</a>
    <a href="components.html">Components</a>
    <a href="references/INDEX.md">References</a>
    <a href="theme-preview.html">Preview</a>
    <a href="index.html#grid">Grid</a>
  </nav>
  <a class="kit-btn kit-btn-primary" href="index.html">Browse the catalogue</a>
</div>`,
  alert: () => `<div class="kit-alert">
  <span class="kit-alert-glyph" aria-hidden="true">!</span>
  <div>
    <h3>Mockups stay frozen</h3>
    <p>Themes are authored from each mockup's palette and type stack. No mockup file is edited to fit a theme.</p>
    <a href="index.html">Browse the catalogue</a>
  </div>
</div>`,
  'empty-state': () => `<div class="kit-empty">
  <span class="kit-empty-glyph" aria-hidden="true">&#215;</span>
  <h3>No components indexed</h3>
  <p>This theme has no component records yet. The component index shows what every other theme ships.</p>
  <a class="kit-btn kit-btn-primary" href="components.html">Open the component index</a>
</div>`,
  'prompt-block': () => `<figure class="kit-prompt">
  <figcaption>Original prompt</figcaption>
  <pre><code>${esc(PROMPT_EXCERPT)}</code></pre>
</figure>`,
  tooltip: () => `<span class="kit-tip-wrap">
  <button type="button" class="kit-btn kit-btn-ghost" aria-describedby="kit-tip">Focus or hover me</button>
  <span id="kit-tip" class="kit-tip" role="tooltip">Supplementary hint; the trigger text carries the meaning.</span>
</span>`,
  progress: () => `<div class="kit-progress">
  <div class="kit-progress-label"><span>Components indexed</span><span>64%</span></div>
  <div class="kit-progress-track" role="progressbar" aria-label="Components indexed" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100"><span class="kit-progress-fill"></span></div>
</div>`,
  breadcrumb: () => `<nav aria-label="Breadcrumb">
  <ol class="kit-breadcrumb">
    <li><a href="index.html">Catalogue</a></li>
    <li><a href="components.html">Components</a></li>
    <li><a href="theme-preview.html" aria-current="page">Theme preview</a></li>
  </ol>
</nav>`,
});

function renderSection(id, defaultTokens) {
  const demo = id === 'tokens' ? renderTokenStrip(defaultTokens) : SECTION_SAMPLES[id]();
  return `<section class="kit-section" id="${id}" data-component="kit-${id}" aria-labelledby="${id}-title">
  <h2 id="${id}-title">${esc(SECTION_HEADINGS[id])}</h2>
  <p class="kit-note">${esc(SECTION_NOTES[id])}</p>
  <div class="kit-demo">
${demo}
  </div>
</section>`;
}

/**
 * Render the complete theme preview page.
 * @param {object} manifest  mockups.json manifest
 * @param {{ defaultTheme: string, themes: Record<string, object> }} themeFile  loadThemes result
 * @returns {string} one complete HTML document, LF, single trailing newline
 */
export function renderThemePreview(manifest, themeFile) {
  if (themeFile === undefined) {
    throw new Error('renderThemePreview requires a theme file (loadThemes result)');
  }
  const entries = themeEntries(manifest, themeFile);
  const defaultTokens = themeFile.themes[themeFile.defaultTheme];
  const css = `${renderThemeCss(manifest, themeFile)}\n${KIT_CSS}`;
  const options = entries
    .map(
      (entry) =>
        `<option value="${esc(entry.key)}"${entry.key === themeFile.defaultTheme ? ' selected' : ''}>${esc(entry.title)}</option>`,
    )
    .join('\n');
  const sections = SECTION_ORDER.map((id) => renderSection(id, defaultTokens)).join('\n');

  return `<!doctype html>
<html lang="en" data-theme="${esc(themeFile.defaultTheme)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>://kracked_designs \u2014 Theme preview</title>
<meta name="description" content="A token-only UI kit rendered from the active theme's design tokens.">
<!-- ${GENERATED_MARK} from themes.json. Edit the theme data, not this file. -->
<style>
${css}
</style>
</head>
<body>
<a class="kit-skip" href="#kit">Skip to the kit</a>
<header class="kit-head">
  <h1>Theme preview</h1>
  <p class="kit-sub">${esc(SUBTITLE)}</p>
  <div class="kit-chrome">
    <a class="kit-back" href="index.html">\u2190 Back to the catalogue</a>
    <div class="kit-theme-slot">
      <label for="theme-select">Theme</label>
      <select id="theme-select" data-default="${esc(themeFile.defaultTheme)}">
${options}
      </select>
    </div>
  </div>
</header>
<main id="kit" class="kit-main">
${sections}
</main>
</body>
</html>
`;
}
