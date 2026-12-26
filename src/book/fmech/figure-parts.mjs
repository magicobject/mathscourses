// Small drawing parts shared by the topic figure files of the Further Mechanics course (src/book/fmech/figures/): dimension
// lines at any angle, angle arcs, right-angle marks, hatched surfaces, dots and crosses. A picture that figure-lib.mjs has no
// kind for (a rod on a peg, a sector, a solid seen from the side) is put together from these in the topic's own file, so
// figure-lib.mjs and its pinned digests stay as they are. Positions are drawing units (y runs down the page); a caller works
// them out from the numbers in the text. Every colour and line style is a class of public/css/book-mech.css,
// book-fmech.css or book-alevel.css, so no new colour pairing is introduced.
import { label } from '../alevel/figure-lib.mjs';
import { DRAWING_HELPERS } from '../mech/figure-lib.mjs';
import { largerTextOnPhones } from './figure-lib.mjs';

const { fmt, esc, wrap, arrowSvg } = DRAWING_HELPERS;
export { fmt, esc, arrowSvg };

export const toRadians = (degrees) => (degrees * Math.PI) / 180;
export const toDegrees = (radians) => (radians * 180) / Math.PI;

/** The point `distance` from [x, y] in the direction `angle` (degrees anticlockwise from the right). */
export const pointAlong = ([x, y], distance, angle) => [x + distance * Math.cos(toRadians(angle)), y - distance * Math.sin(toRadians(angle))];

/** A finished figure: titled, described, with the larger phone text. `data` is the text of its data-* attributes. */
export function sketch(name, meta, width, height, parts, data = '', defs = '') {
  return largerTextOnPhones(wrap(name, meta, width, height, parts.flat(Infinity).join(''), data ? ` ${data}` : '', defs));
}

/** A text label with its baseline at [x, y]. */
export function words([x, y], text, { anchor = 'middle', small = false, alt = false } = {}) {
  return `<text class="svg-t${small ? ' small' : ''}${alt ? ' alt' : ''}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${label(text)}</text>`;
}

/**
 * An arrow from `from`, `length` long in the direction `angle`. `kind` is 'force' (solid), 'velocity' (dashed) or
 * 'acceleration' (dotted, double head). Its label is put at the tip plus `labelBy` = [dx, dy, anchor].
 */
export function namedArrow(from, angle, length, name, labelBy, { kind = 'force', small = false } = {}) {
  const tip = pointAlong(from, length, angle);
  const direction = ((angle % 360) + 360) % 360;
  const [dx, dy, anchor] = labelBy;
  return arrowSvg(...from, ...tip, { kind, data: ` data-kind="${kind}" data-${kind}="${esc(name)}" data-angle="${fmt(direction)}"` })
    + words([tip[0] + dx, tip[1] + dy], name, { anchor, small });
}

export const guideLine = ([x1, y1], [x2, y2]) => `<line class="guide" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
export const solidLine = ([x1, y1], [x2, y2], cls = 'axis') => `<line class="${cls}" x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}"/>`;
export const polygonOf = (points, cls, data = '') => `<polygon class="${cls}"${data ? ` ${data}` : ''} points="${points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}"/>`;
export const curveThrough = (points, cls) => `<polyline class="${cls}" fill="none" points="${points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}"/>`;
export const dot = ([x, y], radius = 9) => `<circle class="body-particle" cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(radius)}"/>`;
export const cross = ([x, y], name) => `<path class="mark-cross" data-mark="${esc(name)}" d="M ${fmt(x - 10)} ${fmt(y - 10)} L ${fmt(x + 10)} ${fmt(y + 10)} M ${fmt(x - 10)} ${fmt(y + 10)} L ${fmt(x + 10)} ${fmt(y - 10)}"/>`;

/**
 * A dimension line between the points `from` and `to`, moved sideways by `offset` (to the left of the direction from -> to
 * when positive), with a tick at each end and a dashed guide back to each point. The label sits at the middle, moved by
 * `labelBy` = [dx, dy, anchor]. `guideGap` leaves the start of each guide clear of the body: one number, or [at from, at to].
 */
export function dimension(from, to, offset, text, labelBy, { guideGap = 0, guides = true } = {}) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const [alongX, alongY] = [(to[0] - from[0]) / length, (to[1] - from[1]) / length];
  const [sideX, sideY] = [alongY, -alongX]; // to the left of from -> to on the page
  const moved = ([x, y], by) => [x + sideX * by, y + sideY * by];
  const tick = (point) => solidLine(moved(point, offset - 8), moved(point, offset + 8), 'tick');
  const [gapFrom, gapTo] = Array.isArray(guideGap) ? guideGap : [guideGap, guideGap];
  const guideTo = (point, gap) => (guides && Math.abs(offset) > gap ? guideLine(moved(point, Math.sign(offset) * gap), moved(point, offset)) : '');
  const [a, b] = [moved(from, offset), moved(to, offset)];
  const [dx, dy, anchor] = labelBy;
  return `<g class="dimension" data-label="${esc(text)}">${guideTo(from, gapFrom)}${guideTo(to, gapTo)}${solidLine(a, b)}${tick(from)}${tick(to)}`
    + `${words([(a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy], text, { anchor, small: true })}</g>`;
}

/** An arc about `centre` from direction `from` to `to` (degrees), with its label `labelRadius` out along `labelAngle` (the middle, unless given). */
export function angleArc(centre, radius, from, to, text, { labelRadius = radius + 28, labelAngle = (from + to) / 2, anchor = 'middle' } = {}) {
  const [x1, y1] = pointAlong(centre, radius, from);
  const [x2, y2] = pointAlong(centre, radius, to);
  const [tx, ty] = pointAlong(centre, labelRadius, labelAngle);
  return `<g class="angle-group" data-from="${fmt(from)}" data-to="${fmt(to)}" data-label="${esc(text)}"><path class="angle-mark" d="M${fmt(x1)} ${fmt(y1)} A${fmt(radius)} ${fmt(radius)} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 0 : 1} ${fmt(x2)} ${fmt(y2)}"/>`
    + `${words([tx, ty + 8], text, { anchor, small: true })}</g>`;
}

/** The small square that marks a right angle at `corner`, between the directions `first` and `first + 90` (degrees). */
export function rightAngleMark(corner, first, size = 16) {
  const a = pointAlong(corner, size, first);
  const b = pointAlong(a, size, first + 90);
  const c = pointAlong(corner, size, first + 90);
  return `<polyline class="angle-mark" data-right-angle="true" points="${[a, b, c].map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}"/>`;
}

/** A spring lying along the page from x = `fromX` to x = `toX` at height `y`: the same number of turns at any length. */
export function coil(fromX, toX, y, { lead = 14, turns = 9, halfWidth = 13 } = {}) {
  const pitch = (toX - fromX - 2 * lead) / (2 * turns);
  const bends = Array.from({ length: 2 * turns - 1 }, (_, bend) => `L ${fmt(fromX + lead + pitch * (bend + 1))} ${fmt(y + (bend % 2 === 0 ? halfWidth : -halfWidth))}`);
  return `<path class="line spring-path" fill="none" data-from="${fmt(fromX)}" data-to="${fmt(toX)}" d="M ${fmt(fromX)} ${fmt(y)} L ${fmt(fromX + lead)} ${fmt(y)} ${bends.join(' ')} L ${fmt(toX - lead)} ${fmt(y)} L ${fmt(toX)} ${fmt(y)}"/>`;
}

/** A fixed surface: a line from `from` to `to` hatched on the side of `hatch` = [dx, dy]. */
export function surface(from, to, hatch) {
  const steps = Math.max(1, Math.floor(Math.hypot(to[0] - from[0], to[1] - from[1]) / 18));
  const marks = Array.from({ length: steps + 1 }, (_, step) => {
    const start = [from[0] + ((to[0] - from[0]) * step) / steps, from[1] + ((to[1] - from[1]) * step) / steps];
    return solidLine(start, [start[0] + hatch[0], start[1] + hatch[1]], 'ground-hatch');
  });
  return `<g class="surface">${solidLine(from, to, 'ground')}${marks.join('')}</g>`;
}
