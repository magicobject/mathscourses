// Figures for the "Kinematics with vectors" topic page (src/pages/courses/a-level-mechanics/vectors-kinematics.html).
// Three kinds of picture, all drawn from their data so a picture can never disagree with its numbers:
//  - xyFigure(): a particle in the plane, built here on the A-level plane() and label() helpers because the Mechanics
//    library has no xy-plane primitive. Its scale is the SAME on both axes (so a direction looks like the direction),
//    and its arrows use the library's line styles: a velocity is dashed, an acceleration is dotted with a double head,
//    a force is solid, so the three differ by more than colour. It carries its data in data-* attributes.
//  - motionGraph() for the two components of a velocity or an acceleration against time.
//  - forceDiagram() for the forces on a body and the acceleration they give.
// A figure on a worked example or a question carries the GIVEN data only: its title and description never say an answer.
import { plane, label } from '../../alevel/figure-lib.mjs';
import { forceDiagram, keyPlaces, motionGraph, withHalos } from '../figure-lib.mjs';

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const radians = (degrees) => (degrees * Math.PI) / 180;
const degreesOf = (dx, dy) => ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;

const WIDTH = 720;
const LEFT = 64;
const RIGHT = 126;
const TOP = 56;
const ARROWHEAD_LENGTH = 20;
const ARROWHEAD_HALF_WIDTH = 8;
const DOUBLE_HEAD_GAP = 12;
const MIN_SHAPE = 0.2; // height over width of the plotted area, so a figure is neither a sliver nor a tower
const MAX_SHAPE = 1.25;
const KINDS = Object.freeze(['velocity', 'acceleration', 'force']);
const KIND_WORDS = Object.freeze({ velocity: 'velocity', acceleration: 'acceleration', force: 'force' });

/** An arrow from pixel (x0, y0) to a tip at (x1, y1): solid (force), dashed (velocity) or dotted with a double head (acceleration). */
function arrowSvg(x0, y0, x1, y1, kind, data = '') {
  const length = Math.hypot(x1 - x0, y1 - y0);
  const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
  const head = (tipX, tipY) => {
    const [baseX, baseY] = [tipX - ux * ARROWHEAD_LENGTH, tipY - uy * ARROWHEAD_LENGTH];
    const points = [[tipX, tipY], [baseX - uy * ARROWHEAD_HALF_WIDTH, baseY + ux * ARROWHEAD_HALF_WIDTH], [baseX + uy * ARROWHEAD_HALF_WIDTH, baseY - ux * ARROWHEAD_HALF_WIDTH]];
    return { baseX, baseY, svg: `<polygon class="arrowhead ${kind === 'force' ? 'force-head' : 'motion-head'}" points="${points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ')}"/>` };
  };
  const isDouble = kind === 'acceleration';
  const front = head(x1, y1);
  const back = isDouble ? head(x1 - ux * DOUBLE_HEAD_GAP, y1 - uy * DOUBLE_HEAD_GAP) : front;
  const cls = kind === 'force' ? 'force-arrow' : 'motion-arrow';
  const extra = kind === 'velocity' ? ' velocity-arrow' : isDouble ? ' acceleration-arrow' : '';
  return `<g class="${cls}-group"${data}><line class="${cls}${extra}" x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(back.baseX)}" y2="${fmt(back.baseY)}"/>${isDouble ? back.svg : ''}${front.svg}</g>`;
}

/** The arc of an angle about (cx, cy) from direction `from` to direction `to` (anticlockwise, degrees), with its label. */
function arcSvg(cx, cy, { from, to, label: text, radius = 56 }) {
  const sweep = to - from;
  const [ax, ay] = [cx + radius * Math.cos(radians(from)), cy - radius * Math.sin(radians(from))];
  const [bx, by] = [cx + radius * Math.cos(radians(to)), cy - radius * Math.sin(radians(to))];
  const middle = from + sweep / 2;
  const [tx, ty] = [cx + (radius + 28) * Math.cos(radians(middle)), cy - (radius + 28) * Math.sin(radians(middle))];
  return `<g class="angle-group" data-from="${num(from)}" data-to="${num(to)}" data-label="${esc(text)}"><path class="angle-mark" d="M${fmt(ax)} ${fmt(ay)} A${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 0 ${fmt(bx)} ${fmt(by)}"/><text class="svg-t small" x="${fmt(tx)}" y="${fmt(ty + 7)}" text-anchor="middle">${label(text)}</text></g>`;
}

/**
 * A particle in the xy plane (x and y in metres). `x` and `y` are [min, max, step]; the axes cross at 0 and the scale is
 * the same on both. `path`: { fx, fy, from, to } the particle's path as functions of t. `points`: [{ x, y, label?, dx?, dy?,
 * anchor? }] dots. `vectors`: [{ at: [x, y], by: [across, up], kind, label, labelAt?: { dx, dy, anchor } }] arrows drawn
 * in the plane's own units. `guides`: [[x1, y1, x2, y2]] dashed lines (components, a path's extension). `angle`: { at,
 * from, to, label }. `words`: [{ x, y, text }] a name beside a guide. `key: true` adds a key of the arrow styles drawn.
 */
export function xyFigure({ x, y, axisUnit = 'm', path = null, points = [], vectors = [], guides = [], words = [], angle = null, key = false, unnumberedX = null, id, title, desc }) {
  const [xmin, xmax, xstep] = x;
  const [ymin, ymax, ystep] = y;
  const shape = (ymax - ymin) / (xmax - xmin);
  if (!(shape >= MIN_SHAPE && shape <= MAX_SHAPE)) throw new Error(`xyFigure "${id}": the plotted area is ${fmt(shape)} times as tall as it is wide, which is not between ${MIN_SHAPE} and ${MAX_SHAPE}`);
  if (!title?.trim() || !desc?.trim()) throw new Error(`xyFigure "${id}": give a title and a desc`);
  const [bottom, plotWidth] = [key ? 104 : 56, WIDTH - LEFT - RIGHT];
  const height = TOP + bottom + plotWidth * shape;
  const p = plane({ xmin, xmax, ymin, ymax, xstep, ystep, width: WIDTH, height, left: LEFT, right: RIGHT, top: TOP, bottom, xlabel: axisUnit ? `x (${axisUnit})` : 'x', ylabel: '' });
  // `unnumberedX` leaves one number off the x-axis, where lines run both above and below its tick. The tick stays.
  const withoutNumber = (svg) => (unnumberedX === null ? svg : svg.replace(new RegExp(`<text class="svg-t small"[^<]*text-anchor="middle">${unnumberedX}</text>`), ''));
  // The x axis's name stands a little further out than plane() puts it, clear of the last number at the size it is on a phone.
  const nameClearOfNumbers = (svg) => (xmin > 0 ? svg.replace(/<text[^<]*>O<\/text>/, '') : svg).replace(`x="${fmt(p.X(xmax) + 18)}" y="`, `x="${fmt(p.X(xmax) + 28)}" y="`);
  p.raw(`<text class="svg-t alt" data-axis="y" x="${fmt(p.X(Math.min(Math.max(0, xmin), xmax)) + 14)}" y="${fmt(p.Y(ymax) + 4)}" text-anchor="start">${axisUnit ? `y (${axisUnit})` : 'y'}</text>`);
  for (const [x1, y1, x2, y2] of guides) p.line(x1, y1, x2, y2, { cls: 'guide', clip: false });
  if (path) {
    const { fx, fy, from, to } = path;
    const samples = Array.from({ length: 121 }, (_, i) => { const t = from + ((to - from) * i) / 120; return [fx(t), fy(t)]; });
    p.raw(`<polyline class="curve" data-path="true" data-from="${num(from)}" data-to="${num(to)}" points="${samples.map(([px, py]) => `${fmt(p.X(px))},${fmt(p.Y(py))}`).join(' ')}"/>`);
  }
  if (angle) p.raw(arcSvg(p.X(angle.at[0]), p.Y(angle.at[1]), angle));
  const kinds = [];
  for (const vector of vectors) {
    if (!KINDS.includes(vector.kind)) throw new Error(`xyFigure "${id}": a vector's kind is velocity, acceleration or force, not "${vector.kind}"`);
    kinds.push(vector.kind);
    const [x0, y0] = [p.X(vector.at[0]), p.Y(vector.at[1])];
    const [x1, y1] = [p.X(vector.at[0] + vector.by[0]), p.Y(vector.at[1] + vector.by[1])];
    const direction = degreesOf(x1 - x0, y0 - y1);
    p.raw(arrowSvg(x0, y0, x1, y1, vector.kind, ` data-vector="${esc(vector.label)}" data-kind="${vector.kind}" data-across="${num(vector.by[0])}" data-up="${num(vector.by[1])}"`));
    const [cos, sin] = [Math.cos(radians(direction)), Math.sin(radians(direction))];
    const at = vector.labelAt ?? {};
    const labelX = x1 + 20 * cos + (at.dx ?? 0);
    const labelY = y1 - 20 * sin + (sin > 0.3 ? -6 : sin < -0.3 ? 24 : 8) + (at.dy ?? 0);
    p.raw(`<text class="svg-t ${vector.kind === 'force' ? '' : 'alt'}" x="${fmt(labelX)}" y="${fmt(labelY)}" text-anchor="${at.anchor ?? (cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle')}">${label(vector.label)}</text>`);
  }
  for (const point of points) {
    p.raw(`<circle class="pt" data-x="${num(point.x)}" data-y="${num(point.y)}" cx="${fmt(p.X(point.x))}" cy="${fmt(p.Y(point.y))}" r="7"/>`);
    if (point.label) p.raw(`<text class="svg-t small" x="${fmt(p.X(point.x) + (point.dx ?? 12))}" y="${fmt(p.Y(point.y) + (point.dy ?? -12))}" text-anchor="${point.anchor ?? 'start'}">${label(point.label)}</text>`);
  }
  for (const word of words) p.raw(`<text class="svg-t" x="${fmt(p.X(word.x))}" y="${fmt(p.Y(word.y))}" text-anchor="middle">${label(word.text)}</text>`);
  if (key && kinds.length > 0) {
    const present = KINDS.filter((kind) => kinds.includes(kind));
    p.raw(`<g class="key">${present.map((kind, index) => {
      const { x: keyX, sample, gap } = keyPlaces(present.map((name) => KIND_WORDS[name]))[index];
      return `<g class="key-item" data-key="${kind}">${arrowSvg(keyX, height - 16 - 8, keyX + sample, height - 16 - 8, kind)}<text class="svg-t small" x="${keyX + sample + gap}" y="${height - 16}" text-anchor="start">${KIND_WORDS[kind]}</text></g>`;
    }).join('')}</g>`);
  }
  return withHalos(withoutNumber(nameClearOfNumbers(p.svg({ id, title, desc })))).replace('<svg class="graph-svg"', `<svg class="graph-svg mech-fig" data-figure="xyPlane" data-shape="${num(shape)}"`);
}

/** The rules the page's figures draw, as functions of t in seconds. */
export const PATHS = {
  droneWorked: { fx: (t) => 3 * t, fy: (t) => 4 * t },
  start: { fx: (t) => 2 + 3 * t, fy: (t) => 7 - 2 * t },
  crossAxis: { fx: (t) => 9 - 3 * t, fy: (t) => 1 + 2 * t },
  introAccelerating: { fx: (t) => 3 * t + (t * t) / 2, fy: (t) => 2 * t - t * t },
  secondDegree: { fx: (t) => t * t + 2 * t, fy: (t) => t ** 3 - 3 * t },
  cubicWorked: { fx: (t) => t ** 3 + 3 * t, fy: (t) => 2 * t * t },
  forceWorked: { fx: (t) => 2 * t ** 3, fy: (t) => t * t - 4 * t },
  parabolaWorked: { fx: (t) => 3 * t, fy: (t) => t * t - 1 },
  parabolaFaded: { fx: (t) => t + 1, fy: (t) => 3 * t * t },
  questionCubic: { fx: (t) => t ** 3 + 5, fy: (t) => 4 * t * t },
  questionStraight: { fx: (t) => 4 + 2 * t, fy: (t) => -1 + 3 * t },
};

/** The two components of a vector against time, as the library's motionGraph with a second line. */
const componentGraph = ({ id, kind, first, second, x, y, title, desc, yName, yUnit }) => () => motionGraph({
  kind, points: first.points, lineLabel: first.label, second: { points: second.points, label: second.label }, x, y, yName, yUnit, tickHalo: true, id, title, desc,
});

/** The forces on a body, as the library's forceDiagram. */
const forceFigure = ({ id, body = 'block', bodyLabel = '', forces, marks = [], key = false, title, desc }) => () => withDirections(forceDiagram({ forces, marks, body, bodyLabel, spreadParallel: true, key, id, title, desc }));

/** Two small reference arrows, i to the right and j upwards, in the bottom left corner of a picture, so the directions the page's vectors are measured in are on it. */
function withDirections(svg) {
  const height = Number(/viewBox="0 0 [\d.]+ ([\d.]+)"/.exec(svg)[1]);
  const [x, y] = [34, height - 62]; // above the key's row
  const marks = `<g class="direction-marks" data-directions="i j">`
    + `<line class="axis" x1="${x}" y1="${y}" x2="${x + 46}" y2="${y}"/><polygon class="arrowhead" points="${x + 46},${y} ${x + 36},${y - 5} ${x + 36},${y + 5}"/>`
    + `<text class="svg-t alt" x="${x + 62}" y="${y + 8}" text-anchor="middle" font-weight="700">i</text>`
    + `<line class="axis" x1="${x}" y1="${y}" x2="${x}" y2="${y - 46}"/><polygon class="arrowhead" points="${x},${y - 46} ${x - 5},${y - 36} ${x + 5},${y - 36}"/>`
    + `<text class="svg-t alt" x="${x}" y="${y - 56}" text-anchor="middle" font-weight="700">j</text></g>`;
  return svg.replace('</svg>', `${marks}</svg>`);
}

const xy = (spec) => () => xyFigure(spec);
const angleOf = (across, up) => Math.round(degreesOf(across, up) * 100) / 100;

export const FIGURES = {
  // ---- lesson 1: position, velocity and speed ----
  'vectors-kinematics-intro-drone': xy({
    id: 'vectors-kinematics-intro-drone', x: [0, 12, 2], y: [0, 14, 2], path: { ...PATHS.droneWorked, from: 1, to: 3 },
    points: [{ x: 3, y: 4, label: '1 s', dx: 12, dy: 22 }, { x: 6, y: 8, label: '2 s', dx: 12, dy: 22 }, { x: 9, y: 12, label: '3 s', dx: 12, dy: 22 }],
    vectors: [{ at: [0, 0], by: [3, 4], kind: 'velocity', label: 'v', labelAt: { dx: -34, dy: -10 } }], key: true,
    title: 'The path of a drone that starts at the origin and moves with a constant velocity, with its position marked each second',
    desc: 'A graph of y against x, in metres, with equal scales on both axes. A straight line rises to the right from the point where the drone is after 1 second. Dots mark where the drone is after 1, 2 and 3 seconds. A dashed arrow from the origin towards the first dot is labelled v.',
  }),
  'vectors-kinematics-worked-start': xy({
    id: 'vectors-kinematics-worked-start', x: [0, 16, 2], y: [-4, 10, 2], points: [{ x: 2, y: 7, label: 't = 0', dx: -12, dy: -14, anchor: 'end' }],
    vectors: [{ at: [2, 7], by: [3, -2], kind: 'velocity', label: 'v', labelAt: { dy: 18 } }], key: true,
    title: 'A particle at the point 2 across and 7 up, moving with a constant velocity that points to the right and downwards',
    desc: 'A graph of y against x, in metres, with equal scales. A dot at the point where x is 2 and y is 7 is labelled t = 0. A dashed arrow from the dot points to the right and down. It is labelled v.',
  }),
  'vectors-kinematics-worked-direction': xy({
    id: 'vectors-kinematics-worked-direction', axisUnit: '', x: [-8, 4, 2], y: [0, 14, 2], guides: [[-5, 0, -5, 12], [0, 12, -5, 12]],
    vectors: [{ at: [0, 0], by: [-5, 12], kind: 'velocity', label: 'v', labelAt: { dx: -8, dy: -2 } }], angle: { at: [0, 0], from: 0, to: angleOf(-5, 12), label: 'θ', radius: 48 }, key: true,
    title: 'A velocity vector that points up and to the left, with its components marked by dashed guide lines and the angle from the positive x-axis marked',
    desc: 'A graph of y against x with equal scales. A dashed arrow from the origin points up and to the left. A dashed line drops from its tip to the x-axis, 12 up, and another runs from its tip across to the y-axis, 5 to the left. An arc from the positive x-axis to the arrow is labelled theta.',
  }),
  'vectors-kinematics-worked-crossing': xy({
    id: 'vectors-kinematics-worked-crossing', x: [-2, 12, 2], y: [0, 12, 2], guides: [[9, 1, 0, 7], [0, 7, -2, 25 / 3]], points: [{ x: 9, y: 1, label: 'start', dx: 12, dy: 24 }],
    vectors: [{ at: [9, 1], by: [-3, 2], kind: 'velocity', label: 'v', labelAt: { dx: -6, dy: -6 } }], key: true,
    title: 'A particle that starts at the point 9 across and 1 up and moves up and to the left towards the y-axis',
    desc: 'A graph of y against x, in metres, with equal scales. A dot at the point where x is 9 and y is 1 is labelled start. A dashed arrow from it points up and to the left. A dashed guide line continues the same direction across the y-axis.',
  }),
  'vectors-kinematics-faded-start': xy({
    id: 'vectors-kinematics-faded-start', x: [-6, 8, 2], y: [-2, 12, 2], points: [{ x: -3, y: 4, label: 't = 0', dx: -12, dy: -14, anchor: 'end' }],
    vectors: [{ at: [-3, 4], by: [2, 5], kind: 'velocity', label: 'v', labelAt: { dx: -34, dy: 130, anchor: 'end' } }], key: true,
    title: 'A particle at the point 3 to the left of the y-axis and 4 up, moving up and to the right',
    desc: 'A graph of y against x with equal scales. A dot at the point where x is minus 3 and y is 4 is labelled t = 0. A dashed arrow from the dot points steeply up and to the right. It is labelled v.',
  }),
  'vectors-kinematics-question-start': xy({
    id: 'vectors-kinematics-question-start', x: [0, 16, 2], y: [-2, 12, 2], points: [{ x: 4, y: -1, label: 't = 0', dx: 0, dy: 50 }],
    vectors: [{ at: [4, -1], by: [2, 3], kind: 'velocity', label: 'v', labelAt: { dx: -6, dy: -2 } }], key: true,
    title: 'A particle that starts just below the x-axis and moves up and to the right with a constant velocity',
    desc: 'A graph of y against x, in metres, with equal scales. A dot at the point where x is 4 and y is minus 1 is labelled t = 0. A dashed arrow from the dot points up and to the right and is labelled v.',
  }),
  // ---- lesson 2: constant acceleration ----
  'vectors-kinematics-intro-accelerating': xy({
    id: 'vectors-kinematics-intro-accelerating', axisUnit: '', x: [-2, 10, 2], y: [-6, 6, 2],
    vectors: [{ at: [0, 0], by: [3, 2], kind: 'velocity', label: 'u', labelAt: { dy: -4 } }, { at: [0, 0], by: [1, -2], kind: 'acceleration', label: 'a', labelAt: { dx: 8 } }], key: true,
    title: 'A particle at the origin with an initial velocity that points up and to the right and an acceleration that points down and slightly right',
    desc: 'A graph of y against x with equal scales. From the origin, a dashed arrow labelled u points up and to the right. A dotted arrow with a double head, labelled a, points down and slightly to the right.',
  }),
  'vectors-kinematics-accelerating-path': xy({
    id: 'vectors-kinematics-accelerating-path', x: [0, 28, 4], y: [-16, 8, 4],
    path: { ...PATHS.introAccelerating, from: 0, to: 4 },
    points: [0, 1, 2, 3, 4].map((t) => ({ x: PATHS.introAccelerating.fx(t), y: PATHS.introAccelerating.fy(t), ...(t === 4 ? { label: 't = 4', dx: 14, dy: -10 } : {}) })),
    vectors: [{ at: [0, 0], by: [3, 2], kind: 'velocity', label: 'u' }, { at: [20, -8], by: [7, -6], kind: 'velocity', label: 'v', labelAt: { dx: -24, dy: 0 } }],
    guides: [[0, 0, 20, -8]], words: [{ x: 9, y: -5.6, text: 's' }],
    title: 'The path of the particle for 4 seconds, bending down and to the right',
    desc: 'A graph of y against x in metres with equal scales. A curved path starts at the origin, rises slightly and then bends downwards, with a dot at each second from 0 to 4 seconds. The last dot is at 20 across and 8 below the x axis. A dashed arrow labelled u at the origin points up and to the right along the path. A longer dashed arrow labelled v at the last dot points down and to the right along the path, 7 across and 6 down. A thin dashed straight line labelled s joins the origin to the last dot.',
  }),
  'vectors-kinematics-worked-two-vectors': xy({
    id: 'vectors-kinematics-worked-two-vectors', axisUnit: '', x: [-4, 10, 2], y: [-6, 6, 2],
    vectors: [{ at: [0, 0], by: [6, -4], kind: 'velocity', label: 'u', labelAt: { dy: 6 } }, { at: [0, 0], by: [-2, 3], kind: 'acceleration', label: 'a', labelAt: { dx: -6 } }], key: true,
    title: 'A particle at the origin with an initial velocity that points down and to the right and an acceleration that points up and to the left',
    desc: 'A graph of y against x with equal scales. From the origin, a dashed arrow labelled u points down and to the right. A dotted arrow with a double head, labelled a, points up and to the left.',
  }),
  'vectors-kinematics-worked-change': xy({
    id: 'vectors-kinematics-worked-change', unnumberedX: 10, axisUnit: '', x: [0, 16, 2], y: [-8, 4, 2],
    vectors: [{ at: [0, 0], by: [2, -7], kind: 'velocity', label: 'u', labelAt: { dx: 10, dy: 4 } }, { at: [0, 0], by: [14, 2], kind: 'velocity', label: 'v', labelAt: { dy: -6 } }, { at: [2, -7], by: [12, 9], kind: 'velocity', label: 'v \u2212 u', labelAt: { dx: -206, dy: 196, anchor: 'start' } }], key: true,
    title: 'Two velocity arrows from the origin, at the start and 3 seconds later, and the arrow from the tip of the first to the tip of the second',
    desc: 'A graph of y against x with equal scales. From the origin a short dashed arrow labelled u points down and slightly right, and a long dashed arrow labelled v points almost along the x-axis to the right and a little up. A third dashed arrow, labelled v minus u, goes from the tip of u to the tip of v and closes the triangle.',
  }),
  'vectors-kinematics-worked-components': componentGraph({
    id: 'vectors-kinematics-worked-components', kind: 'velocity-time', first: { label: 'i part', points: [[0, 8], [5, 18]] }, second: { label: 'j part', points: [[0, 12], [5, -8]] },
    x: [0, 6, 1], y: [-10, 20, 5], yName: 'v', yUnit: 'm s^-1',
    title: 'The two parts of a particle’s velocity against time: the i part rises steadily and the j part falls steadily',
    desc: 'A graph with time in seconds across and the parts of the velocity in metres per second up. A solid line labelled i part starts at 8 and rises to 18 at 5 seconds. A dashed line labelled j part starts at 12 and falls below the time axis to minus 8 at 5 seconds.',
  }),
  'vectors-kinematics-worked-position': xy({
    id: 'vectors-kinematics-worked-position', x: [11, 24, 2], y: [0, 8, 2], points: [{ x: 18, y: 1, label: 't = 0', dx: 12, dy: -14 }],
    vectors: [{ at: [18, 1], by: [4, 2], kind: 'velocity', label: 'u', labelAt: { dy: -4 } }, { at: [18, 1], by: [-1, 1], kind: 'acceleration', label: 'a', labelAt: { dx: -6 } }], key: true,
    title: 'A particle that starts near the x-axis, far to the right of the origin, with an initial velocity and an acceleration',
    desc: 'A graph of y against x, in metres, with equal scales. A dot at the point where x is 18 and y is 1 is labelled t = 0. From the dot, a dashed arrow labelled u points up and to the right, and a dotted arrow with a double head, labelled a, points up and to the left.',
  }),
  'vectors-kinematics-faded-accelerating': xy({
    id: 'vectors-kinematics-faded-accelerating', axisUnit: '', x: [-4, 12, 2], y: [-6, 8, 2],
    vectors: [{ at: [0, 0], by: [10, -4], kind: 'velocity', label: 'u', labelAt: { dy: 6 } }, { at: [0, 0], by: [-2, 6], kind: 'acceleration', label: 'a', labelAt: { dx: -6 } }], key: true,
    title: 'A particle at the origin with an initial velocity that points right and down and an acceleration that points up and to the left',
    desc: 'A graph of y against x with equal scales. From the origin, a dashed arrow labelled u points to the right and down. A dotted arrow with a double head, labelled a, points steeply up and to the left.',
  }),
  'vectors-kinematics-question-velocity': xy({
    id: 'vectors-kinematics-question-velocity', axisUnit: '', x: [-2, 10, 2], y: [-4, 6, 2],
    vectors: [{ at: [0, 0], by: [5, 4], kind: 'velocity', label: 'u', labelAt: { dy: -4 } }, { at: [0, 0], by: [2, -1], kind: 'acceleration', label: 'a', labelAt: { dx: 8 } }], key: true,
    title: 'A particle at the origin with an initial velocity that points up and to the right and an acceleration that points right and slightly down',
    desc: 'A graph of y against x with equal scales. From the origin, a dashed arrow labelled u points up and to the right. A dotted arrow with a double head, labelled a, points to the right and slightly down.',
  }),
  'vectors-kinematics-question-displacement': xy({
    id: 'vectors-kinematics-question-displacement', axisUnit: '', x: [-2, 10, 2], y: [-6, 6, 2],
    vectors: [{ at: [0, 0], by: [2, -3], kind: 'velocity', label: 'u', labelAt: { dx: 8 } }, { at: [0, 0], by: [1, 2], kind: 'acceleration', label: 'a', labelAt: { dx: 8 } }], key: true,
    title: 'A particle at the origin with an initial velocity that points down and right and an acceleration that points up and right',
    desc: 'A graph of y against x with equal scales. From the origin, a dashed arrow labelled u points down and to the right. A dotted arrow with a double head, labelled a, points up and to the right.',
  }),

  // ---- lesson 3: variable acceleration ----
  'vectors-kinematics-intro-path': xy({
    id: 'vectors-kinematics-intro-path', x: [0, 14, 2], y: [0, 14, 2], path: { fx: (t) => t * t, fy: (t) => 4 * t, from: 0, to: 3 },
    points: [{ x: 0, y: 0, label: 'O', dx: 12, dy: 24 }, { x: 9, y: 12, label: 't = 3', dx: -12, dy: -14, anchor: 'end' }],
    title: 'The curved path of a particle that starts at the origin and moves faster to the right as time goes on',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at the origin and rises to the right, bending so that it becomes flatter. A dot at the end of the curve is labelled t = 3.',
  }),
  'vectors-kinematics-worked-cubic': xy({
    id: 'vectors-kinematics-worked-cubic', x: [0, 40, 5], y: [0, 24, 4], path: { ...PATHS.cubicWorked, from: 0, to: 3 },
    points: [{ x: 14, y: 8, label: 't = 2', dx: 12, dy: 28 }],
    title: 'The path of a particle that starts at the origin and curves upwards, with its position at 2 seconds marked',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at the origin and rises to the right, getting steeper. A dot on the curve is labelled t = 2.',
  }),
  'vectors-kinematics-worked-acceleration': componentGraph({
    id: 'vectors-kinematics-worked-acceleration', kind: 'acceleration-time', first: { label: 'i part', points: [[0, 0], [2, 12]] }, second: { label: 'j part', points: [[0, -4], [2, -4]] },
    x: [0, 3, 1], y: [-8, 16, 4], yName: 'a', yUnit: 'm s^-2',
    title: 'The two parts of a particle’s acceleration against time: the i part grows steadily from zero and the j part stays the same, below the axis',
    desc: 'A graph with time in seconds across and the parts of the acceleration in metres per second squared up. A solid line labelled i part starts at 0 and rises. A dashed horizontal line labelled j part stays at minus 4.',
  }),
  'vectors-kinematics-worked-rest': componentGraph({
    id: 'vectors-kinematics-worked-rest', kind: 'velocity-time', first: { label: 'i part', points: [[0, 3], [0.5, 1.25], [1, 0], [1.5, -0.75], [2, -1], [2.5, -0.75], [3, 0], [3.5, 1.25], [4, 3]] }, second: { label: 'j part', points: [[0, -2], [4, 6]] },
    x: [0, 5, 1], y: [-4, 8, 2], yName: 'v', yUnit: 'm s^-1',
    title: 'The two parts of a particle’s velocity against time: the i part dips below the axis and comes back, and the j part rises steadily',
    desc: 'A graph with time in seconds across and the parts of the velocity in metres per second up. A solid line labelled i part starts at 3, falls to the axis, dips below it and rises again. A dashed line labelled j part starts below the axis and rises steadily.',
  }),
  'vectors-kinematics-faded-path': xy({
    id: 'vectors-kinematics-faded-path', x: [0, 12, 2], y: [-3, 9, 2], path: { ...PATHS.secondDegree, from: 0, to: 2.5 },
    points: [{ x: 8, y: 2, label: 't = 2', dx: 12, dy: 24 }],
    title: 'The path of a particle that starts at the origin, dips below the x-axis and then climbs',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at the origin, dips below the x-axis, then turns and climbs to the right. A dot on the curve is labelled t = 2.',
  }),
  'vectors-kinematics-question-differentiate': xy({
    id: 'vectors-kinematics-question-differentiate', x: [0, 16, 2], y: [0, 16, 2], path: { fx: (t) => 4 * t ** 3 - t, fy: (t) => 5 * t * t + 2, from: 0, to: 1.5 },
    points: [{ x: 3, y: 7, label: 't = 1', dx: 12, dy: 24 }],
    title: 'The path of a particle that starts a little above the x-axis and moves up and to the right, with its position at 1 second marked',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts just above the x-axis and rises to the right, getting steeper. A dot on the curve is labelled t = 1.',
  }),
  'vectors-kinematics-question-cubic': xy({
    id: 'vectors-kinematics-question-cubic', x: [0, 16, 2], y: [0, 18, 2], path: { ...PATHS.questionCubic, from: 0, to: 2 },
    points: [{ x: 13, y: 16, label: 't = 2', dx: -12, dy: 28, anchor: 'end' }],
    title: 'The path of a particle that starts at a point on the x-axis and curves steeply upwards, with its position at 2 seconds marked',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts on the y-axis side at the x-axis and rises steeply. A dot at the end of the curve is labelled t = 2.',
  }),

  // ---- lesson 4: force and acceleration ----
  'vectors-kinematics-intro-force': forceFigure({
    id: 'vectors-kinematics-intro-force', bodyLabel: '2 kg', forces: [{ label: 'F', angle: angleOf(12, -6) }, { label: 'a', angle: angleOf(12, -6), kind: 'acceleration' }], marks: [{ from: -angleOf(12, 6), to: 0, label: 'θ', at: [406, 226.17], radius: 50, labelOffset: 20 }], key: true,
    title: 'A 2 kilogram puck with the resultant force on it and its acceleration, drawn side by side along the same direction',
    desc: 'A block labelled 2 kg. A solid arrow labelled F and a dotted arrow with a double head labelled a both point down and to the right, in the same direction, side by side. An arc marks the angle between them and the direction of i, and small arrows in the corner show the directions of i and j.',
  }),
  'vectors-kinematics-worked-force-path': xy({
    id: 'vectors-kinematics-worked-force-path', x: [0, 36, 4], y: [-8, 4, 4], path: { ...PATHS.forceWorked, from: 0, to: 2.5 },
    points: [{ x: 16, y: -4, label: 't = 2', dx: 0, dy: 34, anchor: 'middle' }],
    title: 'The path of a particle that dips below the x-axis and then moves faster and faster to the right, with its position at 2 seconds marked',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at the origin, falls below the x-axis and runs to the right, almost flat, with its lowest point at the dot labelled t = 2.',
  }),
  'vectors-kinematics-worked-constant-force': forceFigure({
    id: 'vectors-kinematics-worked-constant-force', bodyLabel: '5 kg', forces: [{ label: 'F', angle: angleOf(3, -4) }], marks: [{ from: -angleOf(3, 4), to: 0, label: 'θ' }],
    title: 'A 5 kilogram particle with one force on it, pointing down and to the right',
    desc: 'A block labelled 5 kg. A solid arrow labelled F points down and to the right, with an arc marking its angle below the direction of i. Small arrows in the corner show the directions of i and j.',
  }),
  'vectors-kinematics-faded-forces': forceFigure({
    id: 'vectors-kinematics-faded-forces', bodyLabel: '6 kg', forces: [{ label: 'P', angle: angleOf(11, 4), length: 1.2 }, { label: 'Q', angle: angleOf(7, -10), length: 1.2 }], marks: [{ from: 0, to: angleOf(11, 4), label: 'α' }, { from: -angleOf(7, 10), to: 0, label: 'β' }],
    title: 'A 6 kilogram particle with two forces on it, one pointing right and slightly up and one pointing down and to the right',
    desc: 'A block labelled 6 kg. A solid arrow labelled P points to the right and slightly up. A solid arrow labelled Q points down and to the right. Arcs mark the angle each makes with the direction of i. Small arrows in the corner show the directions of i and j.',
  }),
  'vectors-kinematics-question-force': xy({
    id: 'vectors-kinematics-question-force', x: [-12, 4, 4], y: [0, 14, 2], axisUnit: '',
    vectors: [{ at: [0, 0], by: [-9, 12], kind: 'force', label: 'F' }], key: true,
    title: 'A force drawn from the origin that points up and to the left, with the x-axis and the y-axis',
    desc: 'A graph of y against x with equal scales. A solid arrow labelled F starts at the origin and points up and to the left: 9 to the left and 12 up.',
  }),


  // ---- lesson 5: the path ----
  'vectors-kinematics-worked-curve': xy({
    id: 'vectors-kinematics-worked-curve', x: [0, 10, 2], y: [-2, 10, 2], path: { ...PATHS.parabolaWorked, from: 0, to: 3 },
    points: [{ x: 0, y: -1, label: 't = 0', dx: 12, dy: 22 }],
    title: 'The path of a particle that starts just below the x-axis and curves upwards to the right',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at a point just below the x-axis, on the y-axis, and rises to the right, getting steeper. A dot at its start is labelled t = 0.',
  }),
  'vectors-kinematics-faded-curve': xy({
    id: 'vectors-kinematics-faded-curve', x: [0, 10, 2], y: [0, 12, 2], path: { ...PATHS.parabolaFaded, from: 0, to: 2 },
    points: [{ x: 1, y: 0 }],
    title: 'The path of a particle that starts on the x-axis and curves steeply upwards to the right',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at a point on the x-axis and rises to the right, getting steeper. A dot marks its start.',
  }),
  'vectors-kinematics-question-curve': xy({
    id: 'vectors-kinematics-question-curve', x: [0, 16, 2], y: [-6, 12, 2], path: { fx: (t) => t + 3, fy: (t) => t * t - 5, from: 0, to: 3 },
    points: [{ x: 3, y: -5, label: 't = 0', dx: 12, dy: 24 }],
    title: 'The path of a particle that starts below the x-axis and curves upwards to the right',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at a point below the x-axis and rises to the right, getting steeper. A dot at its start is labelled t = 0.',
  }),

  // ---- flip it and mixed review ----
  'vectors-kinematics-flip-speed': xy({
    id: 'vectors-kinematics-flip-speed', x: [0, 20, 4], y: [0, 20, 4], path: { fx: (t) => 2 * t * t, fy: (t) => 6 * t, from: 0, to: 3 },
    points: [{ x: 8, y: 12, label: 't = 2', dx: 12, dy: 28 }],
    title: 'The path of a particle that starts at the origin and moves up and to the right, with its position at 2 seconds marked',
    desc: 'A graph of y against x, in metres, with equal scales. A curve starts at the origin and rises to the right, getting flatter. A dot on the curve is labelled t = 2.',
  }),
  'vectors-kinematics-flip-forces': forceFigure({
    id: 'vectors-kinematics-flip-forces', bodyLabel: '2 kg', forces: [{ label: 'Q', angle: angleOf(4, -7), length: 1.1 }, { label: 'a', angle: angleOf(3, -1), kind: 'acceleration', length: 0.8 }], marks: [{ from: -angleOf(4, 7), to: 0, label: 'β' }], key: true,
    title: 'A 2 kilogram particle with one known force on it and its acceleration',
    desc: 'A block labelled 2 kg. A solid arrow labelled Q points steeply down and to the right, with an arc marking its angle below the direction of i. A dotted arrow with a double head labelled a points down and to the right, at a shallower angle. Small arrows in the corner show the directions of i and j.',
  }),

  'vectors-kinematics-review-journey': xy({
    id: 'vectors-kinematics-review-journey', x: [0, 24, 4], y: [-4, 24, 4], points: [{ x: 4, y: -2, label: 'A', dx: 12, dy: -14 }, { x: 20, y: 22, label: 'B', dx: 12, dy: 8 }], guides: [[4, -2, 20, 22]],
    title: 'A particle that moves in a straight line from the point A, low and to the left, to the point B, high and to the right',
    desc: 'A graph of y against x, in metres, with equal scales. A dot labelled A is near the x-axis on the left. A dot labelled B is high up on the right. A dashed straight line joins them.',
  }),
};
