/**
 * Theme preview page composer for kracked_designs.
 *
 * Pure module: `renderThemePreview(manifest, themeFile)` returns one complete
 * static HTML document (the token-only UI kit). The engine owns the
 * vocabulary - TOKEN_KEYS/CSS_VARS for names, themeEntries for manifest order,
 * renderThemeCss for the theme blocks, canonicalTokenValue for displayed
 * values - so this module owns only page structure, constant copy and KIT_CSS.
 *
 * No disk, no clock, no DOM: the two page scripts are deterministic text
 * composed with inlineScript, so the artifact gate still gets stable bytes.
 */

import {
  TOKEN_KEYS,
  TOKEN_SPEC,
  CSS_VARS,
  RADIUS_CAPS,
  themeEntries,
  renderThemeCss,
  canonicalTokenValue,
  MATRIX,
  contrastRatio,
  round2,
  THEME_GRAMMAR_JS,
  THEME_CONTRAST_JS,
  EFFECT_PATHS,
  EFFECT_VARS,
  EFFECT_CAPS,
  EFFECT_SPEC,
  EFFECT_DEFAULTS,
  EFFECTS_CSS,
  resolveEffects,
  curvaturePaint,
  REDUCE_EFFECTS_ATTRIBUTE,
  REDUCE_EFFECTS_FACTOR,
} from './themes.mjs';
import { inlineScript, SHARED_LINK_CSS } from './reader.mjs';
import { esc } from './html.mjs';
import { GENERATED_MARK } from './render.mjs';

/** The twenty kit sections, in the fixed UI-SPEC order (contrast matrix last). */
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
  'effects-box',
  'effects-crt',
  'effects-grain',
  'effects-motion',
  'tokens',
  'editor',
  'contrast',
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
  'effects-box': 'Box effects',
  'effects-crt': 'CRT effects',
  'effects-grain': 'Grain effects',
  'effects-motion': 'Motion effects',
  tokens: 'Tokens',
  editor: 'Token editor',
  contrast: 'Contrast matrix',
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
  'effects-box': 'Hard, soft and bevel treatments, plus the corner sample, in the active theme.',
  'effects-crt': 'Scanlines, phosphor glow, bloom and curvature over one text panel.',
  'effects-grain': 'Noise and vignette on one card.',
  'effects-motion': "One sample animated at the theme's kind, duration and swing.",
  tokens: 'All ten tokens, in schema order.',
  editor:
    'Edit any token; the kit and the contrast matrix update instantly. Edits stay in this page: switching themes or reloading discards them. Effects follow the selected theme, not these edits. The export covers tokens only.',
  contrast: 'The same engine that gates generation measures every pair, in every theme.',
});

/** Per-kind constant help copy (UI-SPEC Copywriting Contract). */
const EDITOR_HELP = Object.freeze({
  color: '6-digit hex, like #1a2b3c',
  length: '0 or a px/rem length, like 8px',
  font: 'Font stack ending in a generic family',
});

/** Per-kind constant error copy; the radius caps come from the engine. */
const EDITOR_ERRORS = Object.freeze({
  color: 'Enter a 6-digit hex colour, like #1a2b3c.',
  length: `Enter 0 or a px/rem length (px up to ${RADIUS_CAPS.px}, rem up to ${RADIUS_CAPS.rem}), like 8px.`,
  font: 'Enter a font stack ending in a generic family, like monospace.',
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
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,.kit-table-wrap:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
code,pre,kbd{font-family:var(--kd-font-mono)}
h1,h2,h3,p{margin:0}
.kit-skip{position:absolute;top:8px;left:8px;transform:translateY(-200%);background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:8px 16px;font-size:14px}
.kit-skip:focus-visible{transform:none}
.kit-head{max-width:1100px;margin:0 auto;padding:48px 24px 0}
.kit-head h1{font-size:32px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}
.kit-sub{margin-top:8px;color:var(--kd-text-muted);font-size:16px;max-width:70ch}
.kit-chrome{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;margin-top:32px;padding-bottom:16px;border-bottom:1px solid var(--kd-border)}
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
.kit-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0}
.kit-btn{display:inline-flex;align-items:center;gap:4px;padding:8px 16px;border:1px solid var(--kd-border);border-radius:var(--kd-radius);background:var(--kd-surface);color:var(--kd-text);font-family:var(--kd-font-sans);font-size:14px;font-weight:400;line-height:1.5;text-decoration:none;cursor:pointer}
.kit-btn:hover{background:color-mix(in srgb,var(--kd-surface) 80%,var(--kd-text))}
.kit-btn:active{background:color-mix(in srgb,var(--kd-surface) 60%,var(--kd-text))}
.kit-btn-primary{background:var(--kd-accent);border-color:var(--kd-accent);color:var(--kd-background)}
.kit-btn-primary:hover{background:color-mix(in srgb,var(--kd-accent) 80%,var(--kd-background))}
.kit-btn-primary:active{background:color-mix(in srgb,var(--kd-accent) 60%,var(--kd-background))}
.kit-btn-secondary{color:var(--kd-accent);border-color:var(--kd-accent)}
.kit-btn-secondary:hover{background:color-mix(in srgb,var(--kd-surface) 80%,var(--kd-accent))}
.kit-btn-ghost{background:transparent}
.kit-btn-ghost:hover{background:var(--kd-surface)}
.kit-btn[disabled]{opacity:0.5;cursor:not-allowed}
.kit-btn-sm{padding:4px 8px;font-size:12px}
.kit-btn-lg{padding:16px 24px;font-size:16px}
.kit-field{display:grid;gap:4px;min-width:0}
.kit-field > label,.kit-fieldset legend{font-size:14px;font-weight:600}
.kit-field input[type=text],.kit-field select,.kit-field textarea{padding:8px 12px;border:1px solid var(--kd-border);border-radius:var(--kd-radius);background:var(--kd-surface);color:var(--kd-text);font-family:var(--kd-font-sans);font-size:14px;max-width:100%}
.kit-field input[aria-invalid="true"]{border-color:var(--kd-accent)}
.kit-field input[type=checkbox],.kit-field input[type=radio],.kit-check input{accent-color:var(--kd-accent)}
.kit-help{font-size:12px;color:var(--kd-text-muted)}
.kit-error{font-size:12px;color:var(--kd-accent)}
.kit-grid-2{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));min-width:0}
.kit-fieldset{border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:16px;margin:0;display:grid;gap:8px}
.kit-checks{display:flex;flex-wrap:wrap;gap:16px;align-items:center}
.kit-check{display:flex;gap:8px;align-items:center;font-size:14px}
.kit-switch{appearance:none;width:48px;height:24px;margin:0;position:relative;flex:none;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) + 12px);cursor:pointer}
.kit-switch::before{content:"";position:absolute;top:4px;left:4px;width:16px;height:16px;border-radius:calc(var(--kd-radius) + 8px);background:var(--kd-text-muted)}
.kit-switch:checked{background:var(--kd-accent);border-color:var(--kd-accent)}
.kit-switch:checked::before{left:26px;background:var(--kd-background)}
.kit-cards{display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));min-width:0}
.kit-card{background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);padding:16px;display:grid;gap:8px;min-width:0}
.kit-card h3{font-size:14px;font-weight:600;line-height:1.3}
.kit-card p{font-size:14px;color:var(--kd-text-muted)}
.kit-card footer{border-top:1px solid var(--kd-border);padding-top:8px;font-size:14px}
.kit-stat-number{font-size:32px;font-weight:600;line-height:1.2}
.kit-badges{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.kit-badge{display:inline-flex;align-items:center;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);padding:4px 8px;font-size:12px;line-height:1.5}
.kit-badge-status{color:var(--kd-accent);border-color:var(--kd-accent)}
.kit-badge-count{background:var(--kd-accent);color:var(--kd-background);border-color:var(--kd-accent);font-family:var(--kd-font-mono)}
.kit-tag{border:1px dashed var(--kd-border);border-radius:calc(var(--kd-radius) / 2);padding:4px 8px;font-size:12px;color:var(--kd-text-muted)}
.kit-kbd{border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2);padding:4px 8px;font-size:12px;background:var(--kd-surface)}
.kit-chip{border:1px solid var(--kd-accent);border-radius:calc(var(--kd-radius) / 2);padding:4px 8px;font-size:12px;color:var(--kd-accent);font-family:var(--kd-font-mono)}
.kit-table-wrap{overflow-x:auto;max-width:100%;border:1px solid var(--kd-border);border-radius:var(--kd-radius);background:var(--kd-surface)}
.kit-table-wrap table{width:100%;min-width:640px;border-collapse:collapse;font-size:14px}
.kit-table-wrap caption{text-align:left;padding:16px;font-size:14px;font-weight:600;border-bottom:1px solid var(--kd-border)}
.kit-table-wrap th,.kit-table-wrap td{text-align:left;padding:8px 16px;border-bottom:1px solid var(--kd-border)}
.kit-table-wrap thead th{font-size:12px;color:var(--kd-text-muted);text-transform:uppercase}
.kit-table-wrap tbody tr:hover{background:color-mix(in srgb,var(--kd-surface) 80%,var(--kd-background))}
.kit-num{text-align:right;font-family:var(--kd-font-mono)}
.kit-table-wrap th.kit-num{text-align:right}
.kit-footnote{font-size:12px;color:var(--kd-text-muted)}
.kit-appbar{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;padding:8px 16px;border:1px solid var(--kd-border);border-radius:var(--kd-radius);background:var(--kd-surface);min-width:0}
.kit-brand{font-size:14px;font-weight:600}
.kit-appbar nav{display:flex;flex-wrap:wrap;gap:16px;font-size:14px;min-width:0}
.kit-appbar nav a{text-decoration:none}
.kit-appbar nav a[aria-current="page"]{color:var(--kd-accent);border-bottom:1px solid var(--kd-accent)}
.kit-appbar .kit-btn{text-decoration:none}
.kit-alert{display:flex;gap:16px;align-items:flex-start;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-left:4px solid var(--kd-accent);border-radius:var(--kd-radius);min-width:0}
.kit-alert-glyph{flex:none;border:1px solid var(--kd-accent);border-radius:calc(var(--kd-radius) / 2);padding:4px 8px;color:var(--kd-accent);font-family:var(--kd-font-mono);font-size:14px}
.kit-alert h3{font-size:14px;font-weight:600}
.kit-alert p{margin:8px 0;font-size:14px;color:var(--kd-text-muted)}
.kit-alert a{font-size:14px}
.kit-empty{display:grid;gap:8px;justify-items:start;padding:48px;border:1px dashed var(--kd-border);border-radius:var(--kd-radius);background:var(--kd-surface);min-width:0}
.kit-empty-glyph{color:var(--kd-text-muted);font-family:var(--kd-font-mono);font-size:16px}
.kit-empty h3{font-size:14px;font-weight:600}
.kit-empty p{font-size:14px;color:var(--kd-text-muted);max-width:60ch}
.kit-prompt{margin:0;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);overflow:hidden}
.kit-prompt figcaption{padding:8px 16px;border-bottom:1px solid var(--kd-border);color:var(--kd-text-muted);font-size:12px}
.kit-prompt pre{margin:0;padding:16px;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.kit-prompt code{font-family:var(--kd-font-mono)}
.kit-tip-wrap{position:relative;display:inline-flex;min-width:0}
.kit-tip{display:none;position:absolute;top:calc(100% + 8px);left:0;z-index:1;max-width:240px;padding:8px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);color:var(--kd-text-muted);font-size:12px}
.kit-tip-wrap:hover .kit-tip,.kit-tip-wrap:focus-within .kit-tip{display:block}
.kit-progress{display:grid;gap:8px;max-width:480px;min-width:0}
.kit-progress-label{display:flex;justify-content:space-between;gap:16px;font-size:14px}
.kit-progress-label span:last-child{font-family:var(--kd-font-mono)}
.kit-progress-track{height:8px;overflow:hidden;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.kit-progress-fill{display:block;width:64%;height:100%;background:var(--kd-accent)}
.kit-breadcrumb{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none;font-size:14px}
.kit-breadcrumb li{display:flex;align-items:center;gap:8px;min-width:0}
.kit-breadcrumb li + li::before{content:"\\203A";color:var(--kd-text-muted)}
.kit-breadcrumb a{text-decoration:none}
.kit-breadcrumb [aria-current="page"]{color:var(--kd-text-muted)}
.kit-tokens{display:grid;gap:8px;margin:0}
.kit-token{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:8px 0;border-bottom:1px solid var(--kd-border);min-width:0}
.kit-token dt{display:flex;align-items:center;gap:8px;min-width:0}
.kit-token dd{display:flex;align-items:center;gap:16px;margin:0;min-width:0}
.kit-token-name{font-size:12px;overflow-wrap:anywhere}
.kit-token-value{font-size:12px;color:var(--kd-text-muted);overflow-wrap:anywhere}
.kit-swatch{width:24px;height:24px;flex:none;border:1px solid var(--kd-border);border-radius:calc(var(--kd-radius) / 2)}
.kit-specimen{font-size:14px;overflow-wrap:anywhere}
.kit-swatch-background{background:var(--kd-background)}
.kit-swatch-surface{background:var(--kd-surface)}
.kit-swatch-border{background:var(--kd-border)}
.kit-swatch-text{background:var(--kd-text)}
.kit-swatch-textMuted{background:var(--kd-text-muted)}
.kit-swatch-accent{background:var(--kd-accent)}
.kit-swatch-accentAlt{background:var(--kd-accent-alt)}
.kit-swatch-radius{border-radius:var(--kd-radius)}
.kit-specimen-sans{font-family:var(--kd-font-sans)}
.kit-specimen-mono{font-family:var(--kd-font-mono)}
.kit-contrast{display:grid;gap:0;margin:0}
.kit-contrast-row{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:8px 0;border-bottom:1px solid var(--kd-border);min-width:0}
.kit-contrast-row dt{display:flex;align-items:center;gap:8px;min-width:0}
.kit-contrast-row dd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:0 0 0 auto;min-width:0}
.kit-contrast-pair{font-size:12px;overflow-wrap:anywhere}
.kit-contrast-role{font-size:12px;color:var(--kd-text-muted);overflow-wrap:anywhere}
.kit-contrast-ratio{flex:none;font-family:var(--kd-font-mono);font-size:14px}
.kit-contrast-badge{flex:none;display:inline-flex;align-items:center;border:1px solid var(--kd-accent);border-radius:calc(var(--kd-radius) / 2);padding:4px 8px;font-size:12px;font-weight:600;line-height:1.5;letter-spacing:.08em}
.kit-contrast-pass{color:var(--kd-accent);background:transparent}
.kit-contrast-fail{color:var(--kd-background);background:var(--kd-accent)}
.kit-editor-row input[type=text]{font-family:var(--kd-font-mono)}
.kit-export{border:1px solid var(--kd-border);border-radius:var(--kd-radius);min-width:0}
.kit-export summary{padding:8px 16px;font-size:14px;font-weight:600;line-height:1.5;cursor:pointer}
.kit-export summary:focus-visible{outline:2px solid var(--kd-accent-alt);outline-offset:4px}
.kit-export-body{display:grid;gap:16px;padding:16px;border-top:1px solid var(--kd-border);min-width:0}
.kit-export-body h3{font-size:14px;font-weight:600;line-height:1.3}
.kit-export-pre{margin:0;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);font-family:var(--kd-font-mono);font-size:12px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0}
html{scroll-padding-top:64px}
.theme-bar{position:sticky;top:0;z-index:10;
  background:var(--kd-background);border-bottom:1px solid var(--kd-border);
  font-family:var(--kd-font-sans);color:var(--kd-text)}
.theme-bar-inner{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;
  width:100%;max-width:1100px;margin-inline:auto;padding:8px 16px}
.theme-control{flex:1 1 auto;align-items:center;flex-wrap:wrap;gap:8px;min-width:0;max-width:100%}
.theme-control:not([hidden]){display:flex}
.theme-label{flex:none;font-size:12px;font-weight:600;line-height:1.5;letter-spacing:.08em;
  text-transform:uppercase;color:var(--kd-text-muted)}
#theme-select{flex:0 1 auto;min-width:0;max-width:100%;height:48px;padding:0 16px;
  font-family:var(--kd-font-sans);font-size:14px;font-weight:400;line-height:1.5;
  color:var(--kd-text);background-color:var(--kd-surface);
  border:1px solid var(--kd-border);border-radius:var(--kd-radius);cursor:pointer}
#theme-select:focus-visible{outline:2px solid var(--kd-accent);outline-offset:2px}
.effects-control{flex:none;align-items:center;gap:8px;min-height:48px;max-width:100%;font-size:14px;font-weight:400;line-height:1.5;color:var(--kd-text);cursor:pointer;user-select:none}
.effects-control:not([hidden]){display:inline-flex}
#reduce-effects{flex:none;width:16px;height:16px;margin:0;accent-color:var(--kd-accent);cursor:pointer}
#reduce-effects:focus-visible{outline:2px solid var(--kd-accent);outline-offset:2px}
.theme-noscript{margin:0;max-width:100%;font-size:14px;font-weight:400;line-height:1.5;
  color:var(--kd-text-muted);overflow-wrap:anywhere}
@media (max-width:640px){
html{scroll-padding-top:160px}
.kit-head{padding:32px 16px 0}
.kit-main{padding:24px 16px 48px}
.kit-chrome{flex-direction:column;align-items:stretch}
.kit-cards,.kit-grid-2{grid-template-columns:1fr}
.kit-btn,.kit-field input[type=text],.kit-field select,.kit-field textarea{min-height:48px}
.kit-empty{padding:24px}
.kit-alert{flex-direction:column}
.kit-token{flex-direction:column;align-items:flex-start}
.kit-token dd{width:100%}
.kit-contrast-row{flex-direction:column;align-items:flex-start}
.kit-contrast-row dd{margin-left:0;width:100%}
}
${SHARED_LINK_CSS}`;

/**
 * Preview-only stylesheet for the effect surfaces. A second constant, never
 * concatenated into KIT_CSS: token and effect variables only, no keyframes of
 * its own (the motion sample reuses EFFECTS_CSS's shared set), no asset.
 */
export const EFFECT_DEMO_CSS = `.kit-effects-wrap{display:grid;gap:8px;margin-top:16px;min-width:0}
.kit-effects-title{margin:0;font-size:14px;font-weight:600;line-height:1.5}
.kit-effects{display:grid;gap:0;margin:0}
.kit-effect{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;padding:8px 0;border-bottom:1px solid var(--kd-border);min-width:0}
.kit-effect dt{display:flex;align-items:center;gap:8px;min-width:0}
.kit-effect dd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin:0 0 0 auto;min-width:0}
.kit-effect-name{font-size:12px;overflow-wrap:anywhere}
.kit-effect-value{font-size:14px;font-family:var(--kd-font-mono);overflow-wrap:anywhere}
.kit-effect-cap{font-size:12px;color:var(--kd-text-muted);overflow-wrap:anywhere}
.kit-effect-var{font-size:12px;color:var(--kd-text-muted);overflow-wrap:anywhere}
.kit-fx-boxes{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));min-width:0}
.kit-fx-box{position:relative;isolation:isolate;z-index:2;display:flex;align-items:flex-end;min-height:64px;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius);min-width:0}
.kit-fx-box-hard{box-shadow:4px 4px 0 0 var(--kd-border);border-radius:0}
.kit-fx-box-soft{box-shadow:0 2px 8px color-mix(in srgb,var(--kd-border) 60%,transparent)}
.kit-fx-box-bevel{box-shadow:inset 2px 2px 0 0 color-mix(in srgb,var(--kd-text) 40%,transparent),inset -2px -2px 0 0 color-mix(in srgb,var(--kd-border) 60%,transparent)}
.kit-fx-box-corner{border-radius:calc(var(--kd-radius) * var(--kdfx-box-corner-rounded))}
.kit-fx-caption{font-size:12px;color:var(--kd-text-muted)}
.kit-fx-crt{position:relative;isolation:isolate;z-index:2;overflow:hidden;min-height:96px;padding:16px;background:var(--kd-background);border:1px solid var(--kd-border);border-radius:var(--kd-radius)}
.kit-fx-crt::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:repeating-linear-gradient(to bottom,transparent 0 3px,var(--kdfx-scanline-color) 3px 4px)}
.kit-fx-crt::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(ellipse at 50% 30%,var(--kdfx-bloom-color),transparent 70%)}
.kit-fx-crt-text{position:relative;margin:0;font-size:14px;text-shadow:0 0 var(--kdfx-glow-blur) var(--kdfx-glow-color)}
.kit-fx-curve{position:relative;isolation:isolate;z-index:2;display:grid;place-items:center;min-height:96px;padding:16px;background:var(--kd-background);border:1px solid var(--kd-border);border-radius:calc(var(--kdfx-curvature-radius) * 2);background-image:radial-gradient(ellipse at center,transparent calc(100% - var(--kdfx-curvature-radius)),var(--kdfx-curvature-shade) 100%);box-shadow:inset 2px 2px var(--kdfx-curvature-radius) var(--kdfx-curvature-highlight)}
.kit-fx-grain{position:relative;isolation:isolate;z-index:2;overflow:hidden;min-height:96px;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius)}
.kit-fx-grain::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(var(--kdfx-grain-color) 1px,transparent 1px),radial-gradient(var(--kdfx-grain-color) 1px,transparent 1px),radial-gradient(var(--kdfx-grain-color) 1px,transparent 1px);background-size:4px 4px,6px 6px,8px 8px}
.kit-fx-grain::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:radial-gradient(ellipse at center,transparent 55%,var(--kdfx-vignette-color) 100%)}
.kit-fx-grain-text{position:relative;margin:0;font-size:14px}
.kit-fx-motion{position:relative;isolation:isolate;z-index:2;display:grid;gap:16px;padding:16px;background:var(--kd-surface);border:1px solid var(--kd-border);border-radius:var(--kd-radius)}
.kit-fx-motion-band{display:block;height:16px;background:var(--kd-accent);border-radius:var(--kd-radius);animation-name:var(--kdfx-motion-name);animation-duration:var(--kdfx-motion-duration);animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.kit-fx-readout{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0;font-size:12px;color:var(--kd-text-muted);min-width:0}
.kit-fx-readout-item{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center;min-width:0;overflow-wrap:anywhere}
.kit-fx-readout code{font-size:12px;font-family:var(--kd-font-mono)}
@media (max-width:640px){
.kit-effect{flex-direction:column;align-items:flex-start}
.kit-effect dd{margin-left:0;width:100%}
.kit-fx-boxes{grid-template-columns:1fr}
}`;

/**
 * Preview-only reduced rule set (D-02): the presence selector pauses every
 * animation owned by the effects layer and tones every painted overlay to
 * REDUCE_EFFECTS_FACTOR of its composite alpha. `!important` is required
 * because CSS animations outrank normal author declarations: the animation is
 * genuinely paused, and the dim is the important override. No colour literal,
 * no custom property, no transition, no filter/transform.
 */
export const REDUCE_EFFECTS_CSS = `:root[${REDUCE_EFFECTS_ATTRIBUTE}]::before,
:root[${REDUCE_EFFECTS_ATTRIBUTE}] body::before,
:root[${REDUCE_EFFECTS_ATTRIBUTE}] body::after,
:root[${REDUCE_EFFECTS_ATTRIBUTE}]::after{opacity:${REDUCE_EFFECTS_FACTOR} !important}
:root[${REDUCE_EFFECTS_ATTRIBUTE}] body::before,
:root[${REDUCE_EFFECTS_ATTRIBUTE}] .kit-fx-motion-band{animation-play-state:paused}`;

/** The canonical display form of one resolved effect value (engine kind decides). */
export function formatEffectValue(path, value) {
  const [family, field] = path.split('.');
  return EFFECT_SPEC[family][field].kind === 'enum' ? value : String(round2(value));
}

/**
 * The one signature derivation, shared by the server render and the page.
 * Family order is each family's first appearance in `paths`; a family's
 * strength is the maximum of its numeric paths (0 for enum-only); a family is
 * active when any strength is > 0 or any enum differs from its default; the
 * signature is the active family with the strictly greatest positive strength,
 * else the first active family, else 'none'. Returns { signature, active }.
 * ES5-only body: its source text is serialized into the page verbatim.
 */
export function effectSignature(effectsByPath, paths, defaults) {
  var order = [];
  for (var i = 0; i < paths.length; i++) {
    var family = paths[i].split('.')[0];
    if (order.indexOf(family) === -1) {
      order.push(family);
    }
  }
  var strengths = {};
  for (var f = 0; f < order.length; f++) {
    strengths[order[f]] = 0;
  }
  for (var p = 0; p < paths.length; p++) {
    var path = paths[p];
    var owner = path.split('.')[0];
    var field = path.split('.')[1];
    var spec = defaults[owner] ? defaults[owner][field] : undefined;
    if (typeof spec !== 'number') {
      continue;
    }
    var value = effectsByPath ? Number(effectsByPath[path]) : 0;
    if (value > strengths[owner]) {
      strengths[owner] = value;
    }
  }
  var active = [];
  for (var a = 0; a < order.length; a++) {
    var name = order[a];
    var isActive = strengths[name] > 0;
    if (!isActive) {
      for (var q = 0; q < paths.length && !isActive; q++) {
        var candidate = paths[q];
        if (candidate.split('.')[0] !== name) {
          continue;
        }
        var authored = effectsByPath ? effectsByPath[candidate] : undefined;
        var neutral = defaults[name] ? defaults[name][candidate.split('.')[1]] : undefined;
        if (authored !== undefined && typeof neutral !== 'number' && String(authored) !== String(neutral)) {
          isActive = true;
        }
      }
    }
    if (isActive) {
      active.push(name);
    }
  }
  var signature = 'none';
  if (active.length > 0) {
    signature = active[0];
    var best = 0;
    for (var b = 0; b < active.length; b++) {
      if (strengths[active[b]] > best) {
        best = strengths[active[b]];
        signature = active[b];
      }
    }
  }
  return { signature: signature, active: active };
}

/**
 * The caption copy for one derivation result - the exact UI-SPEC strings.
 * ES5-only body with its own label map: serialized into the page verbatim.
 */
export function signatureText(signature, active) {
  var labels = { box: 'Box', crt: 'CRT', grain: 'Grain', motion: 'Motion' };
  if (signature === 'none' || active.length === 0) {
    return 'Signature: none \u00b7 flat by design';
  }
  var names = [];
  for (var i = 0; i < active.length; i++) {
    names.push(labels[active[i]]);
  }
  return 'Signature: ' + labels[signature] + ' \u00b7 active: ' + names.join(', ');
}

/** The applied cap text for one path, derived from EFFECT_SPEC/EFFECT_CAPS only. */
function capLabel(path) {
  const [family, field] = path.split('.');
  const spec = EFFECT_SPEC[family][field];
  if (spec.kind === 'enum') return spec.values.join('|');
  const cap = EFFECT_CAPS[path];
  // Fixed key order: alpha, blurPx, shadeAlpha, highlightAlpha, radiusPx, opacitySwing+maxHz.
  const parts = [];
  if (cap.alpha !== undefined) parts.push(`${cap.alpha}`);
  if (cap.blurPx !== undefined) parts.push(`${cap.blurPx}px`);
  if (cap.shadeAlpha !== undefined) parts.push(`${cap.shadeAlpha} shade`);
  if (cap.highlightAlpha !== undefined) parts.push(`${cap.highlightAlpha} highlight`);
  if (cap.radiusPx !== undefined) parts.push(`${cap.radiusPx}px`);
  if (cap.opacitySwing !== undefined) parts.push(`${cap.opacitySwing} swing`);
  if (cap.maxHz !== undefined) parts.push(`${cap.maxHz} Hz`);
  return `\u2264 ${parts.join(' \u00b7 ')}`;
}

/**
 * The caption copy for one resolved curvature strength - the UI-SPEC section 6
 * format. The strength is already resolved and rounded by the engine and the
 * paint fields come from curvaturePaint, so the display cannot lie after tuning.
 */
export function curvatureCaption(strength, paint) {
  return `Curvature: ${strength} (radius ${paint.radiusPx}px, shade ${paint.shade.a}, highlight ${paint.highlight.a})`;
}

/** One sample element per token: swatch for colours/radius, specimen for fonts. */
function renderTokenSample(token) {
  if (token === 'fontSans' || token === 'fontMono') {
    const kind = token === 'fontSans' ? 'sans' : 'mono';
    return `<span class="kit-specimen kit-specimen-${kind}" aria-hidden="true">Aa Bb Cc 0123</span>`;
  }
  return `<span class="kit-swatch kit-swatch-${token}" aria-hidden="true"></span>`;
}

/**
 * Effect path -> the extra derived custom properties it emits beyond its base
 * var (EFFECT_VARS). Only paths whose derivation splits into several paint
 * values are listed; the strip shows every name so the row stays honest.
 */
const EFFECT_DERIVED_VARS = Object.freeze({
  'crt.curvature': Object.freeze([
    '--kdfx-curvature-radius',
    '--kdfx-curvature-shade',
    '--kdfx-curvature-highlight',
  ]),
});

/** The ten-row token strip (D-03) plus the Effects parameter strip (D-02). */
function renderTokenStrip(defaultTokens, defaultEffects) {
  const rows = TOKEN_KEYS.map(
    (token) => `<div class="kit-token" data-token="${token}">
  <dt><code class="kit-token-name">${esc(CSS_VARS[token])}</code></dt>
  <dd>${renderTokenSample(token)}
    <code class="kit-token-value">${esc(canonicalTokenValue(token, defaultTokens[token]))}</code></dd>
</div>`,
  ).join('\n');
  const effectRows = EFFECT_PATHS.map((path) => {
    const [family, field] = path.split('.');
    const derivedVars = (EFFECT_DERIVED_VARS[path] ?? [])
      .map((name) => `\n    <code class="kit-effect-var">${esc(name)}</code>`)
      .join('');
    return `<div class="kit-effect" data-effect="${esc(path)}">
  <dt><code class="kit-effect-name">${esc(path)}</code></dt>
  <dd>
    <code class="kit-effect-value" data-effect-value="${esc(path)}">${esc(formatEffectValue(path, defaultEffects[family][field]))}</code>
    <span class="kit-effect-cap">${esc(capLabel(path))}</span>
    <code class="kit-effect-var">${esc(EFFECT_VARS[path])}</code>${derivedVars}
  </dd>
</div>`;
  }).join('\n');
  const defaultDisplay = Object.fromEntries(
    EFFECT_PATHS.map((path) => {
      const [family, field] = path.split('.');
      return [path, formatEffectValue(path, defaultEffects[family][field])];
    }),
  );
  const derived = effectSignature(defaultDisplay, EFFECT_PATHS, EFFECT_DEFAULTS);
  return `<dl class="kit-tokens">
${rows}
</dl>
<p class="kit-note kit-tokens-note">Values show the default theme. Swatches follow the active theme.</p>
<div class="kit-effects-wrap">
  <h3 class="kit-effects-title" id="effects-strip-title">Effect parameters</h3>
  <p class="kit-note" id="effects-strip-note">Resolved value, applied cap and emitted variable per path. Values follow the active theme.</p>
  <dl class="kit-effects" aria-labelledby="effects-strip-title" aria-describedby="effects-strip-note">
${effectRows}
  </dl>
  <p class="kit-note" id="effects-signature" data-signature="${esc(derived.signature)}" data-active="${esc(derived.active.join(', '))}">${esc(signatureText(derived.signature, derived.active))}</p>
</div>`;
}

/**
 * The Contrast matrix (D-03/D-04): one badge row per MATRIX pair. Every
 * per-theme ratio is baked here from the engine's own contrastRatio + round2;
 * the page script only parses these strings. The default theme's ratio and
 * verdict are server-rendered so the section is complete without JavaScript.
 */
function renderContrastSection(entries, defaultTokens) {
  const rows = MATRIX.map((pair) => {
    const ratios = entries
      .map((e) => `${e.key}:${round2(contrastRatio(e.tokens[pair.fg], e.tokens[pair.bg])).toFixed(2)}`)
      .join(',');
    const defaultRatio = round2(contrastRatio(defaultTokens[pair.fg], defaultTokens[pair.bg])).toFixed(2);
    const pass = Number(defaultRatio) >= pair.minRatio;
    return `<div class="kit-contrast-row" data-pair="${esc(pair.id)}" data-fg="${esc(pair.fg)}" data-bg="${esc(pair.bg)}" data-threshold="${esc(String(pair.minRatio))}" data-ratios="${esc(ratios)}">
  <dt><code class="kit-contrast-pair">${esc(pair.id)}</code></dt>
  <dd>
    <span class="kit-contrast-role">${esc(`${pair.role} \u2265 ${pair.minRatio}:1`)}</span>
    <span class="kit-contrast-ratio">${esc(`${defaultRatio}:1`)}</span>
    <span class="kit-contrast-badge ${pass ? 'kit-contrast-pass' : 'kit-contrast-fail'}">${pass ? 'PASS' : 'FAIL'}</span>
  </dd>
</div>`;
  }).join('\n');
  return `<dl class="kit-contrast" aria-describedby="contrast-note">
${rows}
</dl>
<p class="kit-note" id="contrast-note">Ratios follow the active theme. Without JavaScript they show the default theme.</p>`;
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

/** Family specimens for the four effect demo sections (D-01). */
const EFFECT_DEMO_SAMPLES = Object.freeze({
  box: () => `<div class="kit-fx-boxes">
  <div class="kit-fx-box kit-fx-box-hard"><span class="kit-fx-caption">hard</span></div>
  <div class="kit-fx-box kit-fx-box-soft"><span class="kit-fx-caption">soft</span></div>
  <div class="kit-fx-box kit-fx-box-bevel"><span class="kit-fx-caption">bevel</span></div>
  <div class="kit-fx-box kit-fx-box-corner"><span class="kit-fx-caption">corner</span></div>
</div>`,
  crt: (defaultTokens, defaultEffects) => {
    const paint = curvaturePaint(defaultTokens, defaultEffects.crt.curvature);
    return `<div class="kit-fx-crt">
  <p class="kit-fx-crt-text">Phosphor text under scanlines. Glow and bloom ride the same caps.</p>
</div>
<div class="kit-fx-curve"><span class="kit-fx-caption">curvature</span></div>
<p class="kit-fx-caption" id="curvature-caption" data-curvature-caption>${esc(curvatureCaption(defaultEffects.crt.curvature, paint))}</p>`;
  },
  grain: () => `<div class="kit-fx-grain">
  <p class="kit-fx-grain-text">Noise and vignette inside one card.</p>
</div>`,
  motion: () => `<div class="kit-fx-motion">
  <span class="kit-fx-motion-band" aria-hidden="true"></span>
  <p class="kit-fx-caption">Opacity-only motion at the theme's kind.</p>
</div>`,
});

/** The readout line for one family: every path it owns, derived from EFFECT_PATHS. */
function renderEffectReadout(family, defaultEffects) {
  const items = EFFECT_PATHS.filter((path) => path.split('.')[0] === family).map((path) => {
    const [, field] = path.split('.');
    const value = esc(formatEffectValue(path, defaultEffects[family][field]));
    return `<span class="kit-fx-readout-item">${esc(field)} <code data-effect-value="${esc(path)}">${value}</code></span>`;
  });
  return `<p class="kit-fx-readout">
  ${items.join('\n  ')}
</p>`;
}

/**
 * The Token editor (D-01): 10 engine-ordered fields, one reset action and the
 * export disclosure. Hidden in the artifact; the route reveals it only after
 * its wiring check passes. Values are the default theme's canonical tokens.
 */
function renderEditorSection(defaultTokens) {
  const fields = TOKEN_KEYS.map((token) => {
    const kind = TOKEN_SPEC[token].kind;
    return `<div class="kit-field kit-editor-row" data-token="${token}">
  <label for="editor-${token}"><code>${esc(CSS_VARS[token])}</code></label>
  <input id="editor-${token}" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" value="${esc(canonicalTokenValue(token, defaultTokens[token]))}" aria-describedby="editor-${token}-help editor-${token}-error">
  <p class="kit-help" id="editor-${token}-help">${esc(EDITOR_HELP[kind])}</p>
  <p class="kit-error" id="editor-${token}-error" aria-live="polite"></p>
</div>`;
  }).join('\n');
  return `<div class="kit-grid-2">
${fields}
</div>
<div class="kit-row">
  <button type="button" class="kit-btn kit-btn-secondary" id="editor-reset" disabled>Reset tokens</button>
  <p class="kit-help">Restores the selected theme's values.</p>
</div>
<details class="kit-export">
  <summary>Export the edited theme</summary>
  <div class="kit-export-body">
    <p class="kit-help">Select and copy. Nothing here is saved to themes.json.</p>
    <h3>themes.json entry</h3>
    <pre class="kit-export-pre" id="editor-export-json"></pre>
    <h3>CSS custom properties</h3>
    <pre class="kit-export-pre" id="editor-export-css"></pre>
  </div>
</details>`;
}

function renderSection(id, defaultTokens, defaultEffects, contrastDemo) {
  let demo;
  if (id === 'tokens') {
    demo = renderTokenStrip(defaultTokens, defaultEffects);
  } else if (id === 'editor') {
    demo = renderEditorSection(defaultTokens);
  } else if (id === 'contrast') {
    demo = contrastDemo;
  } else if (id.startsWith('effects-')) {
    const family = id.slice('effects-'.length);
    demo = `${EFFECT_DEMO_SAMPLES[family](defaultTokens, defaultEffects)}\n${renderEffectReadout(family, defaultEffects)}`;
  } else {
    demo = SECTION_SAMPLES[id]();
  }
  const hidden = id === 'editor' ? ' hidden' : '';
  return `<section class="kit-section" id="${id}" data-component="kit-${id}" aria-labelledby="${id}-title"${hidden}>
  <h2 id="${id}-title">${esc(SECTION_HEADINGS[id])}</h2>
  <p class="kit-note">${esc(SECTION_NOTES[id])}</p>
  <div class="kit-demo">
${demo}
  </div>
</section>`;
}

/**
 * The render-blocking pre-paint head script (D-01): reads the hash, accepts
 * exactly `#theme/<one segment>`, validates the decoded key against the baked
 * allowlist and sets `data-theme` on <html> only. No history, no storage, no
 * document.write; the whole body is guarded so the baked default survives any
 * failure.
 * @param {string[]} keys  theme keys, in manifest order
 */
function renderThemeHeadScript(keys) {
  return inlineScript(String.raw`var keys = ${JSON.stringify(keys)};
try {
  var hash = location.hash;
  if (hash.slice(0, 7) === "#theme/") {
    var parts = hash.slice(7).split("/");
    if (parts.length === 1 && parts[0] !== "") {
      var key = null;
      try {
        key = decodeURIComponent(parts[0]);
      } catch (e) {
        key = null;
      }
      if (key !== null && keys.indexOf(key) !== -1) {
        document.documentElement.setAttribute("data-theme", key);
      }
    }
  }
} catch (e) {}`);
}

/**
 * The theme's tokens shallow-copied with the page's edits assigned over them.
 * Pure over its parameters: the page runs this same source. Never mutates the
 * authored object, so reset and theme switch just drop the edits map.
 */
export function effectiveTokens(authored, editMap) {
  var merged = {};
  var keys = Object.keys(authored);
  for (var i = 0; i < keys.length; i++) {
    merged[keys[i]] = authored[keys[i]];
  }
  var edited = Object.keys(editMap);
  for (var j = 0; j < edited.length; j++) {
    merged[edited[j]] = editMap[edited[j]];
  }
  return merged;
}

/**
 * One themes.json entry as paste-ready text: the quoted key, then one
 * two-space-indented member per token in tokenKeys order. No outer braces.
 */
export function exportJsonEntry(key, tokens, tokenKeys) {
  var lines = [JSON.stringify(key) + ": {"];
  for (var i = 0; i < tokenKeys.length; i++) {
    var token = tokenKeys[i];
    var comma = i === tokenKeys.length - 1 ? "" : ",";
    lines.push("  " + JSON.stringify(token) + ": " + JSON.stringify(tokens[token]) + comma);
  }
  lines.push("}");
  return lines.join("\n");
}

/** The `--kd-*` declaration block for one token set, in tokenKeys order. */
export function exportCssBlock(tokens, tokenKeys, cssVars) {
  var lines = [];
  for (var i = 0; i < tokenKeys.length; i++) {
    var token = tokenKeys[i];
    lines.push(cssVars[token] + ": " + tokens[token] + ";");
  }
  return lines.join("\n");
}

/**
 * The body route (D-03..D-07): reveals the control only after the wiring
 * check, builds a null-prototype allowlist from the baked option values,
 * applies a theme by attribute write, pushes one entry per committed switch,
 * follows Back/Forward via popstate, and canonicalises only an invalid
 * explicit cold hash - every write through safeHistory. The token editor
 * rides the same IIFE: one router, one rows collection, one inline writer.
 */
const THEME_ROUTE_BODY = String.raw`var select = document.getElementById("theme-select");
  var control = select ? select.parentElement : null;
  var label = control ? control.querySelector("label") : null;
  var def = select ? select.getAttribute("data-default") : null;

  var effectsControl = document.querySelector(".effects-control");
  var reduceInput = document.getElementById("reduce-effects");
  var reduceWired = !!(effectsControl && reduceInput && reduceInput.type === "checkbox" && effectsControl.htmlFor === "reduce-effects" && reduceInput.checked === false && !document.documentElement.hasAttribute("data-reduce-effects"));
  if (reduceWired) {
    reduceInput.addEventListener("change", function () {
      if (reduceInput.checked) {
        document.documentElement.setAttribute("data-reduce-effects", "");
      } else {
        document.documentElement.removeAttribute("data-reduce-effects");
      }
    });
    effectsControl.hidden = false;
  }

  var wired = !!(select && control && label && def && select.options.length > 0);
  if (wired) {
    var hasDefault = false;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === def) {
        hasDefault = true;
      }
    }
    wired = hasDefault;
  }
  if (!wired) {
    return;
  }
  control.hidden = false;

  var rows = document.querySelectorAll(".kit-contrast-row");
  var effectValues = document.querySelectorAll("[data-effect-value]");
  var signatureEl = document.getElementById("effects-signature");
  var curvatureCaptionEl = document.querySelector("[data-curvature-caption]");
  var kit = document.getElementById("kit");
  var editorSection = document.getElementById("editor");
  var editorInputs = editorSection ? editorSection.querySelectorAll(".kit-editor-row input") : [];
  var resetButton = document.getElementById("editor-reset");
  var exportJson = document.getElementById("editor-export-json");
  var exportCss = document.getElementById("editor-export-css");

  var edits = Object.create(null);
  var editorWired = false;

  var allowed = Object.create(null);
  for (var j = 0; j < select.options.length; j++) {
    allowed[select.options[j].value] = true;
  }

  function parseThemeHash(hash) {
    if (typeof hash !== "string" || hash.slice(0, 7) !== "#theme/") {
      return null;
    }
    var parts = hash.slice(7).split("/");
    if (parts.length !== 1 || parts[0] === "") {
      return null;
    }
    try {
      return decodeURIComponent(parts[0]);
    } catch (e) {
      return null;
    }
  }

  function updateBadges(key) {
    if (rows.length === 0) {
      return;
    }
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var badge = row.querySelector(".kit-contrast-badge");
      var ratioEl = row.querySelector(".kit-contrast-ratio");
      if (!badge || !ratioEl) {
        continue;
      }
      var data = row.getAttribute("data-ratios");
      var threshold = row.getAttribute("data-threshold");
      if (!data || threshold === null) {
        continue;
      }
      var segments = data.split(",");
      var fallback = null;
      var chosen = null;
      for (var s = 0; s < segments.length; s++) {
        var sep = segments[s].indexOf(":");
        if (sep === -1) {
          continue;
        }
        var themeKey = segments[s].slice(0, sep);
        var ratio = segments[s].slice(sep + 1);
        if (themeKey === def) {
          fallback = ratio;
        }
        if (themeKey === key) {
          chosen = ratio;
        }
      }
      var value = chosen !== null ? chosen : fallback;
      if (value === null) {
        continue;
      }
      ratioEl.textContent = value + ":1";
      var pass = Number(value) >= Number(threshold);
      badge.classList.toggle("kit-contrast-pass", pass);
      badge.classList.toggle("kit-contrast-fail", !pass);
      badge.textContent = pass ? "PASS" : "FAIL";
    }
  }

  function updateEffects(key) {
    if (effectValues.length === 0) {
      return;
    }
    var current = KD_EFFECTS[key] || null;
    var fallback = KD_EFFECTS[def] || null;
    for (var e = 0; e < effectValues.length; e++) {
      var path = effectValues[e].getAttribute("data-effect-value");
      var value = current ? current[path] : undefined;
      if (value === undefined && fallback) {
        value = fallback[path];
      }
      if (typeof value === "string") {
        effectValues[e].textContent = value;
      }
    }
  }

  function updateCurvature(key) {
    if (!curvatureCaptionEl) {
      return;
    }
    var text = KD_CURVATURE[key] || KD_CURVATURE[def];
    if (typeof text === "string") {
      curvatureCaptionEl.textContent = text;
    }
  }

  function updateSignature(key) {
    if (!signatureEl) {
      return;
    }
    var current = KD_EFFECTS[key] || KD_EFFECTS[def] || null;
    var derived = effectSignature(current, KD_EFFECT_PATHS, KD_EFFECT_DEFAULTS);
    signatureEl.textContent = signatureText(derived.signature, derived.active);
    signatureEl.setAttribute("data-signature", derived.signature);
    signatureEl.setAttribute("data-active", derived.active.join(", "));
  }

  function refreshBadges(tokens) {
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      var fg = row.getAttribute("data-fg");
      var bg = row.getAttribute("data-bg");
      var threshold = row.getAttribute("data-threshold");
      var badge = row.querySelector(".kit-contrast-badge");
      var ratioEl = row.querySelector(".kit-contrast-ratio");
      if (!fg || !bg || threshold === null || !badge || !ratioEl) {
        continue;
      }
      var ratio = KD_CONTRAST.contrast(tokens[fg], tokens[bg]);
      if (ratio === null) {
        continue;
      }
      var text = KD_CONTRAST.round2(ratio).toFixed(2);
      ratioEl.textContent = text + ":1";
      var pass = Number(text) >= Number(threshold);
      badge.classList.toggle("kit-contrast-pass", pass);
      badge.classList.toggle("kit-contrast-fail", !pass);
      badge.textContent = pass ? "PASS" : "FAIL";
    }
  }

  function refreshExport(key) {
    var values = effectiveTokens(KD_THEMES[key], edits);
    exportJson.textContent = exportJsonEntry(key, values, KD_TOKEN_KEYS);
    exportCss.textContent = exportCssBlock(values, KD_TOKEN_KEYS, KD_CSS_VARS);
  }

  function clearOverrides() {
    for (var i = 0; i < KD_TOKEN_KEYS.length; i++) {
      kit.style.removeProperty(KD_CSS_VARS[KD_TOKEN_KEYS[i]]);
    }
  }

  function resetEditor() {
    clearOverrides();
    edits = Object.create(null);
    for (var i = 0; i < editorInputs.length; i++) {
      var input = editorInputs[i];
      var token = input.parentElement.getAttribute("data-token");
      input.value = KD_THEMES[select.value][token];
      input.removeAttribute("aria-invalid");
      var errorLine = document.getElementById("editor-" + token + "-error");
      if (errorLine) {
        errorLine.textContent = "";
      }
    }
    resetButton.disabled = true;
    refreshBadges(KD_THEMES[select.value]);
    refreshExport(select.value);
  }

  function syncEditor(key) {
    if (!editorWired) {
      return;
    }
    if (select.value !== key) {
      select.value = key;
    }
    resetEditor();
  }

  function onEditorInput(event) {
    var input = event.target;
    var row = input ? input.parentElement : null;
    var token = row ? row.getAttribute("data-token") : null;
    if (!token) {
      return;
    }
    var result;
    try {
      result = KD_GRAMMAR.check(token, input.value);
    } catch (e) {
      result = { ok: false };
    }
    var errorLine = document.getElementById("editor-" + token + "-error");
    if (!result.ok) {
      input.setAttribute("aria-invalid", "true");
      if (errorLine) {
        errorLine.textContent = KD_ERRORS[KD_KINDS[token]] || "";
      }
      return;
    }
    kit.style.setProperty(KD_CSS_VARS[token], result.value);
    input.removeAttribute("aria-invalid");
    if (errorLine) {
      errorLine.textContent = "";
    }
    if (result.value === KD_THEMES[select.value][token]) {
      delete edits[token];
    } else {
      edits[token] = result.value;
    }
    resetButton.disabled = Object.keys(edits).length === 0;
    refreshBadges(effectiveTokens(KD_THEMES[select.value], edits));
    refreshExport(select.value);
  }

  function onEditorBlur(event) {
    var input = event.target;
    if (!input || input.getAttribute("aria-invalid") === "true") {
      return;
    }
    var row = input.parentElement;
    var token = row ? row.getAttribute("data-token") : null;
    if (!token) {
      return;
    }
    input.value = KD_GRAMMAR.canonical(token, input.value);
  }

  function initEditor() {
    var complete = !!(editorSection && kit && resetButton && exportJson && exportCss && def && KD_THEMES[def]);
    if (complete) {
      complete = editorInputs.length === KD_TOKEN_KEYS.length && rows.length === 8;
    }
    if (complete) {
      var ids = Object.create(null);
      for (var i = 0; i < editorInputs.length; i++) {
        var id = editorInputs[i].id;
        if (!id || ids[id]) {
          complete = false;
        }
        ids[id] = true;
      }
      for (var t = 0; t < KD_TOKEN_KEYS.length; t++) {
        if (typeof KD_THEMES[def][KD_TOKEN_KEYS[t]] !== "string") {
          complete = false;
        }
      }
    }
    if (!complete) {
      return;
    }
    editorWired = true;
    editorSection.hidden = false;
    for (var b = 0; b < editorInputs.length; b++) {
      editorInputs[b].addEventListener("input", onEditorInput);
      editorInputs[b].addEventListener("blur", onEditorBlur);
    }
    resetButton.addEventListener("click", resetEditor);
    syncEditor(select.value);
  }

  function apply(key) {
    var next = allowed[key] ? key : def;
    document.documentElement.setAttribute("data-theme", next);
    updateBadges(next);
    updateEffects(next);
    updateCurvature(next);
    updateSignature(next);
    syncEditor(next);
    if (select.value !== next) {
      select.value = next;
    }
  }

  function safeHistory(fn) {
    try {
      fn();
    } catch (e) {}
  }

  function isExplicitThemeHash(hash) {
    return hash === "#theme" || hash.slice(0, 7) === "#theme/";
  }

  var coldKey = parseThemeHash(location.hash);
  if (coldKey !== null && allowed[coldKey]) {
    apply(coldKey);
  } else if (isExplicitThemeHash(location.hash)) {
    apply(def);
    safeHistory(function () { history.replaceState({ kd: "theme" }, "", location.pathname + location.search); });
  }

  initEditor();

  select.addEventListener("change", function () {
    var key = select.value;
    apply(key);
    var target = "#theme/" + encodeURIComponent(key);
    if (location.hash !== target) {
      safeHistory(function () { history.pushState({ kd: "theme", key: key }, "", target); });
    }
  });

  window.addEventListener("popstate", function () {
    var key = parseThemeHash(location.hash);
    if (key !== null) {
      apply(key);
    } else if (location.hash === "" || location.hash === "#" || isExplicitThemeHash(location.hash)) {
      apply(def);
    }
  });
})();`;

/**
 * Compose the body script: baked theme data, the serialized engine text, the
 * pure editor helpers and the route body, all inside one IIFE.
 * @param {{ key: string, tokens: object }[]} entries  themes in manifest order
 */
function renderThemeRouteScript(entries) {
  const themes = {};
  const effects = {};
  const curvature = {};
  for (const entry of entries) {
    themes[entry.key] = Object.fromEntries(
      TOKEN_KEYS.map((token) => [token, canonicalTokenValue(token, entry.tokens[token])]),
    );
    const resolved = resolveEffects(entry.key, entry.tokens.effects);
    effects[entry.key] = Object.fromEntries(
      EFFECT_PATHS.map((path) => {
        const [family, field] = path.split('.');
        return [path, formatEffectValue(path, resolved[family][field])];
      }),
    );
    curvature[entry.key] = curvatureCaption(
      resolved.crt.curvature,
      curvaturePaint(entry.tokens, resolved.crt.curvature),
    );
  }
  const kinds = Object.fromEntries(TOKEN_KEYS.map((token) => [token, TOKEN_SPEC[token].kind]));
  const data = [
    `var KD_THEMES = ${JSON.stringify(themes)};`,
    `var KD_EFFECTS = ${JSON.stringify(effects)};`,
    `var KD_CURVATURE = ${JSON.stringify(curvature)};`,
    `var KD_EFFECT_PATHS = ${JSON.stringify(EFFECT_PATHS)};`,
    `var KD_EFFECT_DEFAULTS = ${JSON.stringify(EFFECT_DEFAULTS)};`,
    `var KD_EFFECT_VARS = ${JSON.stringify(EFFECT_VARS)};`,
    `var KD_TOKEN_KEYS = ${JSON.stringify(TOKEN_KEYS)};`,
    `var KD_CSS_VARS = ${JSON.stringify(CSS_VARS)};`,
    `var KD_KINDS = ${JSON.stringify(kinds)};`,
    `var KD_ERRORS = ${JSON.stringify(EDITOR_ERRORS)};`,
    `var KD_GRAMMAR = ${THEME_GRAMMAR_JS};`,
    `var KD_CONTRAST = ${THEME_CONTRAST_JS};`,
  ].join('\n');
  const helpers = [effectiveTokens, exportJsonEntry, exportCssBlock, effectSignature, signatureText]
    .map((fn) => fn.toString())
    .join('\n\n');
  return `(function () {\n  "use strict";\n${data}\n\n${helpers}\n\n${THEME_ROUTE_BODY}`;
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
  const defaultEffects = resolveEffects(themeFile.defaultTheme, defaultTokens.effects);
  const contrastDemo = renderContrastSection(entries, defaultTokens);
  const css = `${renderThemeCss(manifest, themeFile)}\n${EFFECTS_CSS}\n${KIT_CSS}\n${EFFECT_DEMO_CSS}\n${REDUCE_EFFECTS_CSS}`;
  const headScript = renderThemeHeadScript(entries.map((entry) => entry.key));
  const options = entries
    .map(
      (entry) =>
        `<option value="${esc(entry.key)}"${entry.key === themeFile.defaultTheme ? ' selected' : ''}>${esc(entry.title)}</option>`,
    )
    .join('\n');
  const sections = SECTION_ORDER.map((id) => renderSection(id, defaultTokens, defaultEffects, contrastDemo)).join('\n');

  return `<!doctype html>
<html lang="en" data-theme="${esc(themeFile.defaultTheme)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>://kracked_designs \u2014 Theme preview</title>
<meta name="description" content="A token-only UI kit rendered from the active theme's design tokens.">
<!-- ${GENERATED_MARK} from themes.json. Edit the theme data, not this file. -->
${headScript}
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
  </div>
</header>
<div class="theme-bar">
<div class="theme-bar-inner">
  <div class="theme-control" hidden>
    <label class="theme-label" for="theme-select">Theme</label>
    <select id="theme-select" data-default="${esc(themeFile.defaultTheme)}">
${options}
    </select>
  </div>
  <label class="effects-control" for="reduce-effects" hidden>
    <input type="checkbox" id="reduce-effects">
    Reduce effects
  </label>
  <noscript>
    <p class="theme-noscript">Theme switching needs JavaScript. The default theme is shown.</p>
  </noscript>
</div>
</div>
<main id="kit" class="kit-main">
${sections}
</main>
${inlineScript(renderThemeRouteScript(entries))}
</body>
</html>
`;
}
