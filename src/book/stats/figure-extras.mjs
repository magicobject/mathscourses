// Small drawing pieces that more than one Statistics topic uses on top of the figure library (figure-lib.mjs), kept
// here so that the library, which the Further Statistics book shares, stays as it is. Every piece returns SVG markup in
// the picture's own units and uses only classes already styled in book-alevel.css and book-stats.css.
import { label, HATCH_FILL, HATCH_STROKE } from '../alevel/figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();

/** A word on the picture. `size` is '' (the normal label) or 'small'; `alt` gives it the strand colour. */
export function words(x, y, text, { anchor = 'middle', size = '', alt = false } = {}) {
  return `<text class="svg-t${size ? ` ${size}` : ''}${alt ? ' alt' : ''}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;
}

/** A straight line from (x1, y1) to (x2, y2): `cls` is a line class of the stylesheet (line, guide, tick, axis, curve). */
export function stroke(x1, y1, x2, y2, cls = 'line') {
  return `<line class="${cls}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
}

/** A level arrow from (from, y) to (to, y), pointing at `to`. */
export function levelArrow(from, to, y) {
  if (from === to) throw new Error('levelArrow: the arrow needs a length');
  const way = Math.sign(to - from);
  const neck = to - way * 14;
  return stroke(from, y, neck, y, 'line')
    + `<polygon class="arrowhead" points="${fmt(to)},${fmt(y)} ${fmt(neck)},${fmt(y - 8)} ${fmt(neck)},${fmt(y + 8)}"/>`;
}

/** A level measuring bar with an end mark at each side, from x1 to x2 at height y. */
export function levelSpan(x1, x2, y) {
  return stroke(x1, y, x2, y, 'tick') + stroke(x1, y - 9, x1, y + 9, 'tick') + stroke(x2, y - 9, x2, y + 9, 'tick');
}

/** An upright measuring bar with an end mark at each end, from y1 to y2 at x. */
export function uprightSpan(x, y1, y2) {
  return stroke(x, y1, x, y2, 'tick') + stroke(x - 9, y1, x + 9, y1, 'tick') + stroke(x - 9, y2, x + 9, y2, 'tick');
}

/** A finished figure with more markup drawn on top of it. */
export function drawOver(svg, markup) {
  if (!svg.endsWith('</svg>')) throw new Error('drawOver: give a finished svg');
  return `${svg.slice(0, -'</svg>'.length)}${markup}</svg>`;
}

const escaped = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** A picture with no axes of its own (a close-up, a set of panels, blocks drawn to scale): `markup` in a 720-wide frame,
 * with the same class, role, title and desc as every figure the library draws. A pattern named url(#hatch) in the
 * markup needs `hatch`, a <pattern> with id="hatch"; both get an id of the picture's own. */
export function picture(kind, { id, title, desc, height }, markup, hatch = '') {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error(`${kind}: id must be lower-case letters, digits and hyphens`);
  if (!String(title ?? '').trim()) throw new Error(`${kind} "${id}": the title must not be empty`);
  if (!String(desc ?? '').trim()) throw new Error(`${kind} "${id}": the desc must not be empty`);
  if (markup.includes('url(#hatch)') && !hatch) throw new Error(`${kind} "${id}": the hatch pattern is missing`);
  const defs = hatch ? `<defs>${hatch.replace('id="hatch"', `id="${id}-hatch"`)}</defs>` : '';
  return `<svg class="graph-svg stats-fig" data-figure="${kind}" viewBox="0 0 720 ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${escaped(title)}</title><desc id="${id}-d">${escaped(desc)}</desc>${defs}${markup.replaceAll('url(#hatch)', `url(#${id}-hatch)`)}</svg>`;
}

/** The library's hatch, for picture(). */
export const HATCH = `<pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${HATCH_FILL}"/><line x1="0" y1="0" x2="0" y2="12" stroke="${HATCH_STROKE}" stroke-width="3"/></pattern>`;

/** A word on top of a hatched region, with an edge in the page's paper colour (#f8f5ee) so that the stripes stop short of
 * its letters: ink #1a202c on the paper is well over 4.5:1, and the edge keeps the paper round every letter. */
export function wordsOnHatch(x, y, text, options = {}) {
  return words(x, y, text, options).replace('<text ', '<text stroke="#f8f5ee" stroke-width="9" stroke-linejoin="round" paint-order="stroke" ');
}

/** P(Z < z) for the standard normal, from the series for the area between 0 and z (good to 1e-12 for |z| up to 6). */
export function normalBelow(z) {
  let [term, total] = [z, z];
  for (let k = 1; Math.abs(term) > 1e-17; k += 1) { term *= (-z * z) / (2 * k); total += term / (2 * k + 1); }
  return 0.5 + total / Math.sqrt(2 * Math.PI);
}

/** The z with P(Z < z) = p, by halving the interval from -6 to 6. */
export function zBelow(p) {
  if (!(p > 0 && p < 1)) throw new Error('zBelow: the probability must be between 0 and 1');
  let [low, high] = [-6, 6];
  for (let i = 0; i < 60; i += 1) { const middle = (low + high) / 2; if (normalBelow(middle) < p) low = middle; else high = middle; }
  return (low + high) / 2;
}
