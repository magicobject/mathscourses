// Shape, turning and clock pictures for KS1 mission pages: a turn with its arc, a solid whose hidden edges are dashed,
// a cube opened out, and a clock face with its minutes. Pure functions returning { body, width, height, title, desc };
// src/book/ks1/figures.mjs wraps them as SVG and reads the page tokens. `desc` says what is drawn.
import { DIRECTIONS } from '../../../public/js/ks1-shapes.mjs';
import { clockShapes, handWords } from '../../../public/js/ks1-draw.mjs';

const round = (value) => Number(value.toFixed(1));
const text = (x, y, words, cls = 'ks1-pic-number', anchor = 'middle') => `<text class="${cls}" x="${round(x)}" y="${round(y)}" text-anchor="${anchor}" dominant-baseline="central">${words}</text>`;
/** A point `radius` from a centre, `turn` of the way round clockwise from the top. */
const roundFrom = (cx, cy) => (turn, radius) => { const angle = (turn * 360 - 90) * Math.PI / 180; return [round(cx + radius * Math.cos(angle)), round(cy + radius * Math.sin(angle))]; };
const poly = (cls, points) => `<polygon class="${cls}" points="${points.map((point) => point.join(',')).join(' ')}"/>`;
const path = (cls, ...lines) => `<path class="${cls}" d="${lines.map(([a, b]) => `M${a.join(' ')} L${b.join(' ')}`).join(' ')}"/>`;

const TURNS = { quarter: { quarters: 1, words: 'a quarter turn' }, half: { quarters: 2, words: 'a half turn' }, 'three-quarter': { quarters: 3, words: '3 quarter turns' }, whole: { quarters: 4, words: 'a whole turn' } };
// Left and right are the Year 1 words for the same two ways round that Year 2 calls anticlockwise and clockwise.
const WAYS = { clockwise: { sign: 1, words: 'clockwise' }, right: { sign: 1, words: 'to the right' }, anticlockwise: { sign: -1, words: 'anticlockwise' }, left: { sign: -1, words: 'to the left' } };

/** The arrow at the start (dashed), the arrow at the end (solid) and a curved arrow round the outside from one to the other. */
export function turnShapes(from, size, way, { corner = false } = {}) {
  const start = DIRECTIONS.indexOf(from);
  if (start < 0 || !Object.hasOwn(TURNS, size) || !Object.hasOwn(WAYS, way)) throw new Error(`turn: cannot draw "${from}:${size}:${way}"`);
  if (corner && size !== 'quarter') throw new Error('turn: only a quarter turn has a square corner');
  const { quarters } = TURNS[size];
  const { sign } = WAYS[way];
  const end = (start + sign * quarters + 8) % 4;
  const c = 95;
  const at = roundFrom(c, c);
  const arrow = (direction, cls) => `<g transform="rotate(${direction * 90} ${c} ${c})">${poly(cls, [[c, 31], [c + 18, 56], [c + 7, 56], [c + 7, c - 12], [c - 7, c - 12], [c - 7, 56], [c - 18, 56]])}</g>`;
  // The arc starts and stops a little short of the arrows' own directions, so its arrowhead ends beside the solid arrow.
  const gap = quarters === 4 ? 0.055 : 0.02;
  const from1 = start / 4 + sign * gap;
  const to1 = start / 4 + sign * (quarters / 4 - gap - 0.035);
  const radius = 76;
  const [x1, y1] = at(from1, radius);
  const [x2, y2] = at(to1, radius);
  const tip = at(to1 + sign * 0.04, radius);
  const large = Math.abs(to1 - from1) > 0.5 ? 1 : 0;
  const body = (quarters === 4 ? '' : arrow(start, 'ks1-turn-start')) + arrow(end, 'ks1-arrow')
    + `<path class="ks1-turn-arc" d="M${x1} ${y1} A${radius} ${radius} 0 ${large} ${sign > 0 ? 1 : 0} ${x2} ${y2}"/>${poly('ks1-turn-head', [tip, at(to1, radius - 11), at(to1, radius + 11)])}`
    + (corner ? `<g transform="rotate(${(sign > 0 ? start : end) * 90} ${c} ${c})"><path class="ks1-corner-mark" d="M${c + 7} ${c - 30} H${c + 30} V${c - 7}"/></g>` : '')
    + `<circle class="ks1-clock-pin" cx="${c}" cy="${c}" r="6"/>`;
  const desc = `An arrow pointed ${from}. It made ${TURNS[size].words} ${WAYS[way].words}. Now it points ${DIRECTIONS[end]}.${corner ? ' A small square marks the corner between the two.' : ''}`;
  return { body, width: 190, height: 190, title: 'A turn', desc };
}

// A cube seen from the front, the right and above: 8 corners, 4 at the front and 4 at the back.
const CUBE = (() => {
  const [x, y, size, back] = [24, 62, 104, 44];
  const front = { tl: [x, y], tr: [x + size, y], br: [x + size, y + size], bl: [x, y + size] };
  const behind = Object.fromEntries(Object.entries(front).map(([name, [px, py]]) => [name, [px + back, py - back]]));
  return { front, behind };
})();
const middle = (...points) => [0, 1].map((axis) => points.reduce((sum, point) => sum + point[axis], 0) / points.length);

const CUBE_WORDS = 'A solid shape. All its faces are squares. The edges you cannot see are dashed. Corners: 4 at the front and 4 at the back. Edges: 4 at the front, 4 at the back, and 4 that go from front to back.';

/** A see-through cube. `mark` is '', 'face', 'edge', 'corner' (one of them marked and named) or 'names' (all six faces named). */
function cubeShapes(mark) {
  const { front: f, behind: b } = CUBE;
  let body = poly('ks1-shape', [f.tl, f.tr, f.br, f.bl]) + poly('ks1-shape ks1-shape-top', [f.tl, b.tl, b.tr, f.tr]) + poly('ks1-shape ks1-shape-side', [f.tr, b.tr, b.br, f.br]);
  if (mark === 'face') body += poly('ks1-shape ks1-marked-face', [f.tl, f.tr, f.br, f.bl]);
  // On the filled face ink dashes would be too faint to see, so that one picture leaves the hidden edges out.
  if (mark !== 'face') body += path('ks1-hidden-edge', [b.bl, b.tl], [b.bl, b.br], [b.bl, f.bl]);
  if (mark === 'edge') body += path('ks1-marked-edge', [f.tr, f.br]) + text(212, 92, 'edge', 'ks1-pic-word', 'start') + path('ks1-pointer', [[206, 92], [136, 92]]);
  if (mark === 'corner') body += `<circle class="ks1-marked-corner" cx="${f.tr[0]}" cy="${f.tr[1]}" r="9"/>` + text(212, 62, 'corner', 'ks1-pic-word', 'start') + path('ks1-pointer', [[206, 62], [142, 62]]);
  if (mark === 'face') body += text(212, 104, 'face', 'ks1-pic-word', 'start') + path('ks1-pointer', [[206, 104], [100, 104]]) + '<circle class="ks1-pointer-end" cx="100" cy="104" r="6"/>';
  if (!mark) return { body, width: 196, height: 178, title: 'A solid shape', desc: CUBE_WORDS };
  if (mark !== 'names') return { body, width: 290, height: 178, title: 'A solid shape', desc: `${mark === 'face' ? 'A solid shape. All its faces are squares.' : CUBE_WORDS} One ${mark} is marked with the word ${mark}.` };
  return namedCube();
}

/** The cube with all six faces named: the three seen faces on themselves, the three hidden ones on a line from a dot. */
function namedCube() {
  const move = ([x, y]) => [x + 74, y + 34];
  const f = Object.fromEntries(Object.entries(CUBE.front).map(([name, point]) => [name, move(point)]));
  const b = Object.fromEntries(Object.entries(CUBE.behind).map(([name, point]) => [name, move(point)]));
  let body = poly('ks1-shape', [f.tl, f.tr, f.br, f.bl]) + poly('ks1-shape ks1-shape-top', [f.tl, b.tl, b.tr, f.tr]) + poly('ks1-shape ks1-shape-side', [f.tr, b.tr, b.br, f.br]);
  body += path('ks1-hidden-edge', [b.bl, b.tl], [b.bl, b.br], [b.bl, f.bl]);
  const [topX, topY] = middle(f.tl, b.tl, b.tr, f.tr);
  body += text(topX - 5, topY, 'top', 'ks1-pic-word') + text(f.tl[0] + 75, f.tl[1] + 34, 'front', 'ks1-pic-word');
  const named = (word, [x, y], [tx, ty], anchor, hidden) => path(hidden ? 'ks1-pointer ks1-pointer-hidden' : 'ks1-pointer', [[x, y], [tx, ty]]) + `<circle class="${hidden ? 'ks1-pointer-end' : 'ks1-clock-pin'}" cx="${round(x)}" cy="${round(y)}" r="5"/>` + text(tx + (anchor === 'start' ? 6 : anchor === 'end' ? -6 : 0), ty + (anchor === 'middle' ? 13 : 0), word, 'ks1-pic-word', anchor);
  body += named('right', middle(f.tr, b.tr, b.br, f.br), [260, 126], 'start', false);
  body += named('left', middle(f.tl, b.tl, b.bl, f.bl), [58, 126], 'end', true);
  body += named('bottom', middle(f.bl, b.bl, b.br, f.br), [168, 222], 'middle', true);
  body += named('back', [b.tr[0] - 26, b.tr[1] + 14], [260, 34], 'start', true);
  return { body, width: 320, height: 248, title: 'A solid shape with its faces named', desc: 'A solid shape. All its faces are squares. You can see 3 faces: top, front and right. The other 3 are hidden: bottom, back and left.' };
}

/** A see-through pyramid with a square base. */
function pyramidShapes() {
  const top = [98, 12];
  const [frontLeft, frontRight, backRight, backLeft] = [[16, 132], [120, 160], [184, 116], [80, 88]];
  const body = poly('ks1-shape', [top, frontLeft, frontRight]) + poly('ks1-shape ks1-shape-side', [top, frontRight, backRight]) + path('ks1-hidden-edge', [backLeft, top], [backLeft, frontLeft], [backLeft, backRight]);
  return { body, width: 200, height: 172, title: 'A solid shape', desc: 'A solid shape with 1 square at the bottom and 4 triangles that meet at a point. The edges you cannot see are dashed.' };
}

export function wireShapes(name, mark = '') {
  if (!['', 'face', 'edge', 'corner', 'names'].includes(mark)) throw new Error(`wire: cannot mark "${mark}"`);
  if (name === 'cube') return cubeShapes(mark);
  if (name === 'pyramid' && !mark) return pyramidShapes();
  throw new Error(`wire: cannot draw "${name}${mark ? `:${mark}` : ''}"`);
}

/** A cube opened out flat into its six named squares. */
export function netShapes(name) {
  if (name !== 'cube') throw new Error(`net: only a cube can be opened out, got "${name}"`);
  const side = 78;
  const faces = [['top', 1, 0], ['left', 0, 1], ['front', 1, 1], ['right', 2, 1], ['back', 3, 1], ['bottom', 1, 2]];
  const body = faces.map(([word, column, row]) => `<rect class="ks1-shape${['top', 'right'].includes(word) ? ' ks1-shape-top' : ''}" x="${6 + column * side}" y="${6 + row * side}" width="${side}" height="${side}"/>${text(6 + (column + 0.5) * side, 6 + (row + 0.5) * side, word, 'ks1-pic-word ks1-net-word')}`).join('');
  return { body, width: 4 * side + 12, height: 3 * side + 12, title: 'A solid shape opened out', desc: `The shape opened out flat. Each face is a square with its name on it: ${faces.map(([word]) => word).join(', ')}.` };
}

const PAD = 38; // room round the clock face for the minutes
const MINUTE_RADIUS = 113;
const minuteNumbers = (list) => list.map(([place, minutes]) => { const [x, y] = roundFrom(100, 100)(place / 12, MINUTE_RADIUS); return text(x, y, minutes, 'ks1-pic-number ks1-minute'); }).join('');
/** Part of the face, tinted. With `band`, a thick line along its rim shows it without colour. */
const slice = (fromMinute, toMinute, { band = false } = {}) => {
  const at = roundFrom(100, 100);
  const [x1, y1] = at(fromMinute / 60, 91);
  const [x2, y2] = at(toMinute / 60, 91);
  const arc = `A91 91 0 ${toMinute - fromMinute > 30 ? 1 : 0} 1 ${x2} ${y2}`;
  return `<path class="ks1-clock-part" d="M100 100 L${x1} ${y1} ${arc} Z"/>${band ? `<path class="ks1-clock-band" d="M${x1} ${y1} ${arc}"/>` : ''}`;
};
/** Puts a layer on the clock face but under its numbers and hands. */
const underNumbers = (clock, layer) => clock.replace('<circle class="ks1-clock-face" cx="100" cy="100" r="94"/>', (face) => `${face}${layer}`);
const padded = (body) => ({ body: `<g transform="translate(${PAD} ${PAD})">${body}</g>`, width: 200 + 2 * PAD, height: 200 + 2 * PAD });

/** A clock face with the minutes counted in 5s round the outside, from 5 up to `upTo`, and only its long hand, on 12. */
export function minutesShapes(upTo) {
  if (!Number.isInteger(upTo) || upTo < 5 || upTo > 60 || upTo % 5 !== 0) throw new Error(`minutes: count up to 5 to 60 in fives, got ${upTo}`);
  const list = Array.from({ length: upTo / 5 }, (_, i) => [i + 1, (i + 1) * 5]);
  const face = clockShapes(12, 0).replace(/<line class="ks1-clock-hour"[^>]*>/, '');
  return { ...padded(face + minuteNumbers(list)), title: 'A clock with minutes', desc: `A clock. The long hand points at 12. Minutes are written outside the numbers: ${list.map(([place, minutes]) => `${minutes} by ${place}`).join(', ')}.` };
}

/** A clock face in two halves, "past" on the right and "to" on the left, the minutes counted from 12 down each side. */
export function pastToShapes() {
  const face = clockShapes(12, 0).replace(/<line class="ks1-clock-(?:hour|minute)"[^>]*>/g, '').replace(/<circle class="ks1-clock-pin"[^>]*>/, '');
  const fives = [1, 2, 3, 4, 5];
  const sides = [...fives.map((n) => [n, n * 5]), ...fives.map((n) => [12 - n, n * 5])];
  const body = underNumbers(face, slice(0, 30)) + '<line class="ks1-clock-split" x1="100" y1="36" x2="100" y2="164"/>' + text(134, 100, 'past', 'ks1-pic-word') + text(66, 100, 'to', 'ks1-pic-word') + minuteNumbers(sides);
  const side = (places) => places.map(([place, minutes]) => `${minutes} by ${place}`).join(', ');
  return { ...padded(body), title: 'A clock in 2 halves', desc: `A clock in 2 halves. The right half says past. Its minutes are ${side(sides.slice(0, 5))}. The left half says to. Its minutes are ${side(sides.slice(5))}.` };
}

/** A clock with the part the long hand has gone round shaded (`gone`), or the part still to go to 12
 *  (`togo`). `minutes` writes the minutes gone round the outside, counted in 5s. */
export function sweepShapes(hour, minute, sweep, { minutes = false } = {}) {
  if (!['gone', 'togo'].includes(sweep) || minute === 0) throw new Error(`clock: cannot shade "${sweep}" at ${minute} minutes`);
  const layer = sweep === 'gone' ? slice(0, minute, { band: true }) : slice(minute, 60, { band: true });
  const where = sweep === 'gone' ? `from 12 round to ${minute / 5}` : `from ${minute / 5} round to 12`;
  const face = underNumbers(clockShapes(hour, minute), layer);
  const desc = `${handWords(hour, minute)} The part ${where} is shaded.`;
  if (!minutes) return { body: face, width: 200, height: 200, title: 'A clock', desc };
  if (sweep !== 'gone' || minute % 5 !== 0) throw new Error('clock: only minutes gone by, in fives, can be written round it');
  const list = Array.from({ length: minute / 5 }, (_, i) => [i + 1, (i + 1) * 5]);
  return { ...padded(face + minuteNumbers(list)), title: 'A clock', desc: `${desc} The minutes are written round it in 5s, from 5 by the 1.` };
}
