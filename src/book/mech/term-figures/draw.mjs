// Drawing helpers for the A-level Mechanics glossary pictures (src/book/mech/term-figures.mjs). These pictures are 320
// units wide with text of 14 to 16 units, so they read large on the glossary page and in the pop-up. The mechanics
// figure library (../figure-lib.mjs) draws 720 wide for worked examples, so it cannot be used here; these helpers keep
// its conventions instead (docs/alevel-mechanics-plan.md, section 8): a force is a SOLID arrow that starts on the body
// and points the way the force acts; a velocity is DASHED and an acceleration DOTTED with a double head; the ground is
// hatched; the weight points straight down. Angles are in degrees, anticlockwise from the right (90 is up). Styles are
// in public/css/book-mech.css under `.term-big`. Output is deterministic.
import { label } from '../../alevel/figure-lib.mjs';

const round = (n) => String(Math.round(n * 10) / 10);
const radians = (degrees) => (degrees * Math.PI) / 180;
const escapeAttribute = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export const WIDTH = 320;
const HEAD_LENGTH = 11;
const HEAD_HALF_WIDTH = 4.5;
const DOUBLE_HEAD_GAP = 7;
const HATCH_FILL = '#e4eefb'; // the A-level hatch pair, as in the larger figures: stripes #5f7299 on #e4eefb 4.12:1
const HATCH_STROKE = '#5f7299';

/** A point `distance` from (x, y) in direction `angle`. */
export const polar = (x, y, distance, angle) => [x + distance * Math.cos(radians(angle)), y - distance * Math.sin(radians(angle))];

/** The finished picture (`top` crops empty space above the drawing; the picture is `height - top` tall). `description` becomes the aria-label: it says what is drawn and never what a question would ask. */
export function picture({ id, height, description, body, withHatch = false, top = -10 }) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`term figure id "${id}" must be lower-case letters, digits and hyphens`);
  if (!description || !description.trim()) throw new Error(`term figure "${id}" needs a description`);
  const defs = withHatch
    ? `<defs><pattern id="tf-${id}-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="${HATCH_FILL}"/><line x1="0" y1="0" x2="0" y2="7" stroke="${HATCH_STROKE}" stroke-width="1.8"/></pattern></defs>`
    : '';
  return `<svg class="graph-svg term-svg term-big" data-term-figure-id="${id}" viewBox="0 ${top} ${WIDTH} ${height - top}" role="img" aria-label="${escapeAttribute(description)}" xmlns="http://www.w3.org/2000/svg">${defs}${body.join('')}</svg>`;
}

/** The area pattern's fill, for a shaded region. */
export const hatchFill = (id) => `url(#tf-${id}-hatch)`;

/** Text at (x, y). `anchor` is 'start', 'middle' or 'end'; `cls` adds 'small', 'big' or 'alt' (the strand colour). */
export const text = (x, y, words, { anchor = 'middle', cls = '' } = {}) =>
  `<text class="svg-t${cls ? ` ${cls}` : ''}" x="${round(x)}" y="${round(y)}" text-anchor="${anchor}">${label(words)}</text>`;

/** A straight line of the given class: 'line', 'string', 'guide' (dashed), 'ground', 'support'. */
export const line = (x0, y0, x1, y1, cls = 'line') => `<line class="${cls}" x1="${round(x0)}" y1="${round(y0)}" x2="${round(x1)}" y2="${round(y1)}"/>`;

/**
 * An arrow from (x0, y0) to a tip at (x1, y1). `kind` is 'force' (solid, ink), 'velocity' (dashed, strand colour) or
 * 'acceleration' (dotted, double head), so a force differs from a motion arrow by its line as well as its colour.
 */
export function arrow(x0, y0, x1, y1, kind = 'force') {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const unitX = (x1 - x0) / length;
  const unitY = (y1 - y0) / length;
  const head = (tipX, tipY) => {
    const baseX = tipX - unitX * HEAD_LENGTH;
    const baseY = tipY - unitY * HEAD_LENGTH;
    const corners = [[tipX, tipY], [baseX - unitY * HEAD_HALF_WIDTH, baseY + unitX * HEAD_HALF_WIDTH], [baseX + unitY * HEAD_HALF_WIDTH, baseY - unitX * HEAD_HALF_WIDTH]];
    return { baseX, baseY, svg: `<polygon class="arrowhead ${kind === 'force' ? 'force-head' : 'motion-head'}" points="${corners.map(([x, y]) => `${round(x)},${round(y)}`).join(' ')}"/>` };
  };
  const isDouble = kind === 'acceleration';
  const front = head(x1, y1);
  const back = isDouble ? head(x1 - unitX * DOUBLE_HEAD_GAP, y1 - unitY * DOUBLE_HEAD_GAP) : front;
  const shaft = kind === 'force' ? 'force-arrow' : `motion-arrow${isDouble ? ' acceleration-arrow' : ''}`;
  return `<g class="${kind === 'force' ? 'force-arrow-group' : 'motion-arrow-group'}"><line class="${shaft}" x1="${round(x0)}" y1="${round(y0)}" x2="${round(back.baseX)}" y2="${round(back.baseY)}"/>${isDouble ? back.svg : ''}${front.svg}</g>`;
}

/** An arrow of `length` from (x, y) in direction `angle`. */
export const arrowFrom = (x, y, angle, length, kind = 'force') => {
  const [tipX, tipY] = polar(x, y, length, angle);
  return arrow(x, y, tipX, tipY, kind);
};

/** The ground: a line from x0 to x1 at height y with hatching below it, left out near the x positions in `gaps`. */
export function ground(x0, x1, y, gaps = []) {
  const strokes = [];
  for (let x = x0 + 14; x <= x1 + 6; x += 16) {
    if (gaps.every((gap) => Math.abs(x - 7 - gap) > 11)) strokes.push(line(x, y + 2, x - 9, y + 12, 'ground-hatch'));
  }
  return `<g class="surface">${line(x0, y, x1, y, 'ground')}${strokes.join('')}</g>`;
}

/** A ceiling at height y: the line with hatching above it. */
export function ceiling(x0, x1, y) {
  const strokes = [];
  for (let x = x0 + 14; x <= x1 + 6; x += 16) strokes.push(line(x - 9, y - 12, x, y - 2, 'ground-hatch'));
  return `<g class="surface">${line(x0, y, x1, y, 'ground')}${strokes.join('')}</g>`;
}

/** A block centred on (cx, cy). `name` is written inside it: in the middle, or in its lower left corner when `nameInCorner` is set, so an arrow from the centre does not cross it. `tilt` turns it anticlockwise by that many degrees. */
export function block(cx, cy, width, height, { name = '', tilt = 0, nameInCorner = false } = {}) {
  const turn = tilt ? ` transform="rotate(${round(-tilt)} ${round(cx)} ${round(cy)})"` : '';
  const inside = !name ? '' : nameInCorner ? text(cx - width / 2 + 7, cy + height / 2 - 7, name, { anchor: 'start', cls: 'small' }) : text(cx, cy + 5, name, { cls: 'small' });
  return `<g${turn}><rect class="body-block" x="${round(cx - width / 2)}" y="${round(cy - height / 2)}" width="${width}" height="${height}"/>${inside}</g>`;
}

/** A particle: a solid dot. */
export const dot = (x, y, radius = 5.5) => `<circle class="body-particle" cx="${round(x)}" cy="${round(y)}" r="${radius}"/>`;

/** An angle arc about (cx, cy) from direction `from` to direction `to` (the short way), with its label beyond the middle. */
export function angleArc(cx, cy, radius, from, to, name = '', { labelDistance = 15 } = {}) {
  const turn = ((((to - from) % 360) + 540) % 360) - 180;
  const [startX, startY] = polar(cx, cy, radius, from);
  const [endX, endY] = polar(cx, cy, radius, from + turn);
  const sweep = turn > 0 ? 0 : 1; // the page's y runs down, so an anticlockwise turn is sweep 0
  const arc = `<path class="angle-mark" d="M${round(startX)} ${round(startY)} A${radius} ${radius} 0 0 ${sweep} ${round(endX)} ${round(endY)}"/>`;
  if (!name) return arc;
  const [labelX, labelY] = polar(cx, cy, radius + labelDistance, from + turn / 2);
  return `${arc}${text(labelX, labelY + 5, name)}`;
}

/** A small square marking a right angle at (x, y) between directions `from` and `to`. */
export function rightAngleMark(x, y, from, to, size = 11) {
  const [ax, ay] = polar(x, y, size, from);
  const [bx, by] = polar(x, y, size, to);
  return `<polyline class="angle-mark" points="${round(ax)},${round(ay)} ${round(ax + bx - x)},${round(ay + by - y)} ${round(bx)},${round(by)}"/>`;
}

/** A dimension line from (x0, y0) to (x1, y1) with a head each end, so it names a length or a distance. */
export function dimension(x0, y0, x1, y1) {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const unitX = (x1 - x0) / length;
  const unitY = (y1 - y0) / length;
  const head = (tipX, tipY, sign) => {
    const baseX = tipX + sign * unitX * 8;
    const baseY = tipY + sign * unitY * 8;
    return `<polygon class="arrowhead force-head" points="${round(tipX)},${round(tipY)} ${round(baseX - unitY * 3.5)},${round(baseY + unitX * 3.5)} ${round(baseX + unitY * 3.5)},${round(baseY - unitX * 3.5)}"/>`;
  };
  return `<g class="dimension">${line(x0, y0, x1, y1, 'dim-line')}${head(x0, y0, 1)}${head(x1, y1, -1)}</g>`;
}

/** A smooth curve through y = fn(x) from `from` to `to` in picture units, as a path of short segments. */
export function curvePath(fn, from, to, cls = 'curve', step = 2) {
  const points = [];
  for (let x = from; x <= to + 1e-9; x += step) points.push(`${round(x)} ${round(fn(x))}`);
  return `<path class="${cls}" d="M${points.join(' L')}"/>`;
}

/** The two axes of a graph, with arrowheads and names. The origin is at (originX, originY); the axes run right by `width` and up by `height`. */
export function axes(originX, originY, width, height, xName, yName) {
  const head = (tipX, tipY, rightward) => rightward
    ? `<polygon class="arrowhead" points="${tipX},${tipY} ${tipX - 9},${tipY - 4} ${tipX - 9},${tipY + 4}"/>`
    : `<polygon class="arrowhead" points="${tipX},${tipY} ${tipX - 4},${tipY + 9} ${tipX + 4},${tipY + 9}"/>`;
  return [
    line(originX, originY, originX + width, originY, 'axis'), head(originX + width, originY, true),
    line(originX, originY, originX, originY - height, 'axis'), head(originX, originY - height, false),
    text(originX + width + 2, originY + 20, xName, { anchor: 'end' }),
    text(originX + 8, originY - height - 4, yName, { anchor: 'start' }),
  ].join('');
}

export { round };

/** A label just beyond the tip (x, y) of an arrow that points in direction `angle`, anchored so it never sits on the arrow. */
export function labelBeyond(x, y, angle, words, { gap = 12, cls = '' } = {}) {
  const [baseX, baseY] = polar(x, y, gap, angle);
  const cos = Math.cos(radians(angle));
  const sin = Math.sin(radians(angle));
  const anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle';
  const lift = sin > 0.35 ? -2 : sin < -0.35 ? 12 : 5;
  return text(baseX, baseY + lift, words, { anchor, cls });
}

/** A force arrow of `length` from (x, y) in direction `angle`, with its label beyond the tip (or, for an arrow that lies along a string, to its `side`). */
export function labelledForce(x, y, angle, length, words, kind = 'force', side = null) {
  const [tipX, tipY] = polar(x, y, length, angle);
  const placed = side === 'right' ? text(tipX + 12, tipY + 6, words, { anchor: 'start' }) : side === 'left' ? text(tipX - 12, tipY + 6, words, { anchor: 'end' }) : labelBeyond(tipX, tipY, angle, words);
  return `${arrow(x, y, tipX, tipY, kind)}${placed}`;
}

/** A turning arrow: an arc about (cx, cy) of `radius` from direction `from` to direction `to`, going clockwise or anticlockwise, with a head. */
export function turnArrow(cx, cy, radius, from, to, { clockwise = true } = {}) {
  const [startX, startY] = polar(cx, cy, radius, from);
  const [endX, endY] = polar(cx, cy, radius, to);
  const sweep = clockwise ? 1 : 0;
  const bigArc = (clockwise ? (((from - to) % 360) + 360) % 360 : (((to - from) % 360) + 360) % 360) > 180 ? 1 : 0;
  const travel = clockwise ? to - 90 : to + 90; // the direction the point is moving as it arrives at `to`
  const [tipX, tipY] = polar(endX, endY, 7, travel);
  const [baseX, baseY] = polar(endX, endY, -5, travel);
  const [sideX, sideY] = polar(0, 0, 5.5, travel + 90);
  const head = `<polygon class="turn-head" points="${round(tipX)},${round(tipY)} ${round(baseX + sideX)},${round(baseY + sideY)} ${round(baseX - sideX)},${round(baseY - sideY)}"/>`;
  return `<path class="turn-arrow" d="M${round(startX)} ${round(startY)} A${radius} ${radius} 0 ${bigArc} ${sweep} ${round(endX)} ${round(endY)}"/>${head}`;
}

/** A triangular support (a pivot) with its apex at (x, y). */
export const pivot = (x, y, size = 16) => `<polygon class="support-triangle" points="${round(x)},${round(y)} ${round(x - size)},${round(y + size * 1.4)} ${round(x + size)},${round(y + size * 1.4)}"/>`;
