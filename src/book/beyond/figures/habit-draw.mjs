// Figures for habit-draw. The box is worked out once, by an oblique projection of its real corners, so every edge, triangle
// and right-angle mark in the three pictures agrees. The height is squashed to fit, and the caption says so.
import { TINT, arrow, dot, equal, frame, graph, poly, seg, text } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

const BOX = { width: 3, depth: 4, height: 12 };
const PICTURE = { width: 320, height: 372 };

/** Where a point of the box lands in the picture: across, back and up are measured in cm from the front left corner of the base. */
const project = (across, back, up) => [22 + across * 40 + back * 20, 330 - back * 23.5 - up * 18.5];

/** The eight corners. The base is A, B, C, D (front left, front right, back right, back left); the top is the same with a T. */
const corner = Object.fromEntries([['', 0], ['T', BOX.height]].flatMap(([suffix, up]) => [
  [`A${suffix}`, project(0, 0, up)],
  [`B${suffix}`, project(BOX.width, 0, up)],
  [`C${suffix}`, project(BOX.width, BOX.depth, up)],
  [`D${suffix}`, project(0, BOX.depth, up)],
]));

const HIDDEN_EDGES = [['D', 'A'], ['D', 'C'], ['D', 'DT']];
const SEEN_EDGES = [['A', 'B'], ['B', 'C'], ['A', 'AT'], ['B', 'BT'], ['C', 'CT'], ['AT', 'BT'], ['BT', 'CT'], ['CT', 'DT'], ['DT', 'AT']];

const join = (from, to, cls) => seg(...corner[from], ...corner[to], cls);
const outline = () => HIDDEN_EDGES.map(([from, to]) => join(from, to, 'guide')).join('') + SEEN_EDGES.map(([from, to]) => join(from, to, 'line')).join('');
const tinted = (...names) => poly(names.map((name) => corner[name]), { cls: 'shade', fill: TINT });

/** A point `length` pixels along the line from one corner towards another. */
function towards(from, to, length) {
  const [[x1, y1], [x2, y2]] = [corner[from], corner[to]];
  const share = length / Math.hypot(x2 - x1, y2 - y1);
  return [x1 + (x2 - x1) * share, y1 + (y2 - y1) * share];
}

/** The right-angle mark at corner `at`, with its sides along the two edges, so it leans the way the box does. */
function rightAngle(at, alongOne, alongTwo, size = 19) {
  const [x, y] = corner[at];
  const one = towards(at, alongOne, size);
  const two = towards(at, alongTwo, size);
  const far = [one[0] + two[0] - x, one[1] + two[1] - y];
  return seg(...one, ...far, 'tick') + seg(...far, ...two, 'tick');
}

/** A label beside the middle of the line joining two corners. */
function labelBeside(from, to, words, dx, dy, anchor = 'middle') {
  const [[x1, y1], [x2, y2]] = [corner[from], corner[to]];
  return text((x1 + x2) / 2 + dx, (y1 + y2) / 2 + dy, words, { anchor });
}

const widthLabel = () => labelBeside('A', 'B', '3 cm', 0, 30);
const depthLabel = () => labelBeside('B', 'C', '4 cm', 14, 20, 'start');
const heightLabel = () => labelBeside('C', 'CT', '12 cm', 10, 8, 'start');
const baseDiagonalLabel = () => labelBeside('A', 'C', 'd', -14, 34);

const picture = (number, id, title, desc, shapes) => `<div style="flex:1 1 190px;max-width:300px">${frame(id, title, desc, text(22, 32, String(number), { cls: 'big' }) + shapes, PICTURE)}</div>`;

function boxAndItsTriangles() {
  const wholeBox = picture(1, 'fig-draw-box-whole', 'Picture 1: the box and its corner-to-corner line',
    'A box seen from the front, the right and above, with its three hidden edges dashed. It is 3 cm wide, 4 cm deep and 12 cm tall. A line runs through the inside from the front left corner of the base to the back right corner of the top.',
    outline() + join('A', 'CT', 'curve') + widthLabel() + depthLabel() + heightLabel());
  const baseTriangle = picture(2, 'fig-draw-box-base', 'Picture 2: the right-angled triangle on the base',
    'The same box with a triangle on its base tinted. Two sides are the 3 cm and 4 cm edges, which meet at a marked right angle. The third side is the diagonal of the base, labelled d.',
    tinted('A', 'B', 'C') + outline() + join('A', 'B', 'curve') + join('B', 'C', 'curve') + join('A', 'C', 'curve') + rightAngle('B', 'A', 'C') + widthLabel() + depthLabel() + baseDiagonalLabel());
  const uprightTriangle = picture(3, 'fig-draw-box-upright', 'Picture 3: the right-angled triangle standing on the base diagonal',
    'The same box with an upright triangle inside it tinted. Its base is the diagonal d and its height is the 12 cm back right edge, and they meet at a marked right angle. Its longest side is the corner-to-corner line, labelled with a question mark.',
    tinted('A', 'C', 'CT') + outline() + join('A', 'C', 'curve') + join('C', 'CT', 'curve') + join('A', 'CT', 'curve') + rightAngle('C', 'A', 'CT') + heightLabel() + baseDiagonalLabel() + labelBeside('A', 'CT', '?', -50, 63));
  return `<figure class="figure-lg"><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px">${wholeBox}${baseTriangle}${uprightTriangle}</div>`
    + '<figcaption>1: the line to find. 2: a right-angled triangle on the base gives d. 3: d and the height make a second right-angled triangle, and the line to find is its longest side. Not drawn to scale.</figcaption></figure>';
}

/* The sketches: every curve is drawn from the function the page names. */

/** A thick stretch of the x-axis from a to b. */
const stretch = (p, a, b) => p.raw(`<line class="curve" x1="${p.X(a)}" y1="${p.Y(0)}" x2="${p.X(b)}" y2="${p.Y(0)}" style="stroke-width:11"/>`);

function quadraticInequality() {
  const p = graph({ xmin: -3.2, xmax: 5.2, ymin: -5.5, ymax: 8, grid: false, ticks: false, height: 380 });
  p.raw(`<rect class="shade" x="${p.X(-1)}" y="${p.Y(0) - 22}" width="${p.X(3) - p.X(-1)}" height="44"/>`);
  p.line(-1, 0, 3, 0, { cls: 'axis' }).line(0, -5.5, 0, 8, { cls: 'axis' });
  stretch(p, -1, 3);
  p.curve((x) => (x + 1) * (x - 3), { from: -2.3, to: 4.3 });
  p.point(-1, 0, { open: true }).point(3, 0, { open: true });
  p.text(-1, 0, '−1', { dx: -24, dy: 30 }).text(3, 0, '3', { dx: 20, dy: 30 });
  return wrap(p.svg({
    id: 'fig-draw-inequality-quadratic',
    title: 'The curve y = (x + 1)(x − 3) with the stretch of axis between its roots marked',
    desc: 'An upward U-shaped curve meets the x-axis at −1 and 3, marked with hollow dots. The stretch of the axis between them is drawn thick and tinted, where the curve is below the axis.',
  }), 'The thick stretch is where the curve is below the axis. Hollow dots: the roots are left out. Not drawn to scale up and down.');
}

function cubicInequality() {
  const p = graph({ xmin: -4.4, xmax: 3.4, ymin: -16, ymax: 14, grid: false, ticks: false, height: 400 });
  stretch(p, -4.1, -3);
  stretch(p, 0, 2);
  // an arrow head: the left-hand stretch carries on past the edge of the picture
  p.raw(`<polygon points="${p.X(-4.4)},${p.Y(0)} ${p.X(-4.05)},${p.Y(0) - 13} ${p.X(-4.05)},${p.Y(0) + 13}" style="fill:var(--strand,var(--navy))"/>`);
  p.curve((x) => x * (x - 2) * (x + 3), { from: -3.65, to: 2.75 });
  p.point(-3, 0).point(0, 0).point(2, 0);
  p.text(-3, 0, '−3', { dx: -20, dy: -18 }).text(0, 0, '0', { dx: 18, dy: -14 }).text(2, 0, '2', { dx: 18, dy: 30 });
  return wrap(p.svg({
    id: 'fig-draw-inequality-cubic',
    title: 'The curve y = x(x − 2)(x + 3) with the stretches of axis where it is on or below the axis',
    desc: 'The curve starts low on the left and ends high on the right, meeting the x-axis at −3, 0 and 2, marked with filled dots. The axis is drawn thick to the left of −3, with an arrow to show that it carries on, and between 0 and 2.',
  }), 'The thick stretches are where the curve is on or below the axis. Filled dots: the roots count. Not drawn to scale up and down.');
}

function modulusLevels() {
  const parabola = (x) => x * x - 4 * x;
  const fold = (x) => Math.abs(parabola(x));
  const p = graph({ xmin: -1.8, xmax: 7, ymin: -5, ymax: 8.6, grid: false, ticks: false, height: 460 });
  p.curve(parabola, { from: 0, to: 4, cls: 'guide' });
  for (const [k, count] of [[-2.2, 0], [0, 2], [2, 4], [4, 3], [6, 2]]) {
    p.raw(`<line class="line" x1="${p.X(-1.8)}" y1="${p.Y(k)}" x2="${p.X(5.4)}" y2="${p.Y(k)}" style="stroke-dasharray:9 7"/>`);
    p.text(5.8, k, String(count), { cls: 'alt', dy: -6 });
  }
  p.curve(fold, { from: -1.25, to: 5.25 });
  p.point(2, 4).point(0, 0).point(4, 0);
  for (const x of [2 - Math.sqrt(6), 2 - Math.sqrt(2), 2 + Math.sqrt(2), 2 + Math.sqrt(6)]) p.point(x, 2);
  for (const [k, root] of [[4, Math.sqrt(8)], [6, Math.sqrt(10)]]) p.point(2 - root, k).point(2 + root, k);
  p.text(2, 4, '(2, 4)', { cls: 'small', dy: -14 }).text(4, 0, '4', { cls: 'small', dx: 14, dy: 28 });
  p.text(5.8, 8.6, 'crossings', { cls: 'small', dy: 4 });
  return wrap(p.svg({
    id: 'fig-draw-modulus-levels',
    title: 'The graph of y = |x² − 4x| crossed by level lines at five heights',
    desc: 'Two arms come down to the x-axis at 0 and 4, with a hump between them whose top is (2, 4). The reflected part of the parabola is shown faintly below the axis. Five dashed level lines cross the picture, one below the axis, one along it, one below the top of the hump, one through the top and one above it, each labelled at the right with its number of crossings.',
  }), 'Slide y&nbsp;=&nbsp;k upwards: the number at the right is how many times the line meets the graph.');
}

function touchingLine() {
  const p = graph({ xmin: -2.4, xmax: 5.6, ymin: -6, ymax: 15, grid: false, ticks: false, height: 420 });
  p.curve((x) => x * x, { from: -2.2, to: 3.75 });
  p.curve((x) => 4 * x - 4, { from: -0.45, to: 4.4, cls: 'curve-b' });
  p.point(2, 4).text(2, 4, '(2, 4)', { cls: 'small', anchor: 'end', dx: -14, dy: -6 });
  p.point(0, -4).text(0, -4, '−4', { cls: 'small', dx: -28, dy: 6 });
  p.text(-1.9, 9, 'y = x^2', { cls: 'alt' }).text(3.15, 6, 'y = 4x − 4', { anchor: 'start', dx: 6, dy: 8 });
  return wrap(p.svg({
    id: 'fig-draw-touch',
    title: 'The parabola y = x squared and the line y = 4x − 4',
    desc: 'A solid U-shaped curve and a dashed rising line that meets the y-axis at −4. The line comes up to the curve at (2, 4) and stays below it on both sides. Not drawn to scale up and down.',
  }), 'The finished sketch: the line touches the curve and does not cross it. Not drawn to scale up and down.');
}

function threeCrossings() {
  const p = equal({ xmin: -2.4, xmax: 2.4, grid: false, ticks: false, height: 520 }); // equal scales: y = x is at 45 degrees
  p.curve((x) => x ** 3, { from: -1.32, to: 1.32 });
  p.curve((x) => x, { from: -1.75, to: 1.75, cls: 'curve-b' });
  for (const x of [-1, 0, 1]) p.point(x, x);
  p.text(1.32, 2.3, 'y = x^3', { cls: 'alt', anchor: 'end', dx: -12 }).text(1.75, 0.8, 'y = x', { anchor: 'end' });
  return wrap(p.svg({
    id: 'fig-draw-cubic',
    title: 'The curve y = x cubed and the straight line y = x',
    desc: 'A solid cubic curve, flat at the origin, and a dashed straight line through the origin. They meet at three marked points: one on the left, the origin and one on the right.',
  }), 'Near the origin the curve is flatter than the line; far out it is steeper. Each marked point is one solution.');
}

function hikerWalk() {
  const [sx, sy, perKm] = [100, 330, 30]; // one scale for both legs
  const [tx, ty, top] = [sx + 6 * perKm, sy, sy - 8 * perKm];
  const body = seg(sx, sy, tx, top, 'guide')
    + arrow(sx, sy, tx, ty, { colour: 'strand', width: 5 })
    + arrow(tx, ty, tx, top, { colour: 'strand', width: 5 })
    + seg(tx - 22, ty, tx - 22, ty - 22) + seg(tx - 22, ty - 22, tx, ty - 22)
    + dot(sx, sy)
    + text(sx, sy + 34, 'start', { cls: 'small' })
    + text((sx + tx) / 2, sy + 34, '6 km east', { cls: 'small' })
    + text(tx + 14, (ty + top) / 2, '8 km north', { cls: 'small', anchor: 'start' })
    + text((sx + tx) / 2 - 22, (sy + top) / 2 - 6, '?', { cls: 'big' });
  return wrap(frame('draw-hiker', 'The hiker’s walk: 6 km east, then 8 km north', 'An arrow 6 km to the east from the start, then an arrow 8 km to the north, with a right angle at the turn. A dashed line marked with a question mark runs straight from the start to the end of the walk.', body, { height: 390 }),
    'The walk is two sides of a right-angled triangle. The distance from the start is the third.');
}

export const FIGURES = {
  'habit-draw-box': boxAndItsTriangles,
  'habit-draw-inequality-quadratic': quadraticInequality,
  'habit-draw-inequality-cubic': cubicInequality,
  'habit-draw-modulus-levels': modulusLevels,
  'habit-draw-touch': touchingLine,
  'habit-draw-three-crossings': threeCrossings,
  'habit-draw-hiker': hikerWalk,
};
