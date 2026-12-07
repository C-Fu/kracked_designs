/**
 * HTML escaping - the single boundary for text nodes and attribute values.
 *
 * Leaf module: imports nothing, so every renderer (catalogue, markdown, reader)
 * can depend on it without forming a cycle.
 */

/** Escaping for text nodes and attribute values. */
export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
