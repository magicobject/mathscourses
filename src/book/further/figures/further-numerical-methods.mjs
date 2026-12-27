// Figures for the Further Pure "Further numerical methods" page (src/pages/courses/further-pure/further-numerical-methods.html).
//
// Both are lesson pictures, so they may give the numbers. Every number is computed here from the function that defines the picture, and
// test-unit/further-numerical-methods.test.mjs draws the same pictures' numbers again from its own formulas.
//   1. The mid-ordinate rule: y = 1/x from 1 to 3 in four strips, each rectangle as tall as the curve at the middle of its strip.
//   2. Euler's method for y' = y, y(0) = 1, with h = 0.5: five points joined by straight pieces, below the dashed curve y = e^x.
import { plane } from '../../alevel/figure-lib.mjs';
import { yNameBesideAxis } from '../graph-marks.mjs';

const reciprocal = (x) => 1 / x;
/** The four strips of the mid-ordinate figure: [start, end, height at the middle]. */
export const MID_STRIPS = [1, 1.5, 2, 2.5].map((start) => [start, start + 0.5, reciprocal(start + 0.25)]);
/** The five points of Euler's method for y' = y from (0, 1) with h = 0.5. */
export const EULER_POINTS = Array.from({ length: 5 }, (_, step) => [0.5 * step, 1.5 ** step]);

// ---- lesson 1: tilting the flat edge of one rectangle into the tangent ----
export const TILT = Object.freeze({ from: 1, to: 2, middle: 1.5 });
/** The tangent to y = 1/x at the middle of the strip. */
export const tiltTangent = (x) => reciprocal(TILT.middle) - (x - TILT.middle) / TILT.middle ** 2;

// ---- lesson 2: two strips of y = e^x, and the parabola through the three ordinates ----
export const ORDINATES = Object.freeze([0, 1, 2].map((x) => Object.freeze([x, Math.exp(x)])));
export const throughThree = (x) => ORDINATES.reduce((total, [xi, yi], i) => total + yi * ORDINATES.reduce((product, [xj], j) => (i === j ? product : (product * (x - xj)) / (xi - xj)), 1), 0);

// ---- lesson 4: one step of the improved Euler method for y' = y ----
const STEP = 0.5;
const K1 = STEP * 1;
const K2 = STEP * (1 + K1);
export const IMPROVED_STEP = Object.freeze({ h: STEP, k1: K1, k2: K2, end: Object.freeze([STEP, 1 + (K1 + K2) / 2]) });

// ---- lesson 5: the two chords at x = 0 on y = e^x, with a large h: the curve bends enough for each chord to stand clear of it ----
export const DIFFERENCES = Object.freeze({ x: 0, h: 1 });

/** A small arrowhead at the pixel end of a line that runs from `from` to `to`, both in pixels. */
function headAt(graph, from, to, cls) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wing = (turn) => [to[0] - 16 * Math.cos(angle + turn), to[1] - 16 * Math.sin(angle + turn)];
  const [first, second] = [wing(0.45), wing(-0.45)];
  graph.raw(`<polygon class="${cls}" style="fill:var(--c-oops)" points="${[to, first, second].map((point) => point.map((value) => Math.round(value * 100) / 100).join(',')).join(' ')}"/>`);
}

export const FIGURES = {
  // ---- lesson 1: the mid-ordinate rule ----
  'further-numerical-methods-midordinate': () => {
    const graph = plane({ xmin: 0, xmax: 3.75, ymin: 0, ymax: 1.2, xstep: 0.5, ystep: 0.2, xlabel: 'x', ylabel: 'y' });
    for (const [start, end, height] of MID_STRIPS) {
      graph.shade(() => height, () => 0, start, end);
      graph.line(start, 0, start, height, { cls: 'line' });
      graph.line(start, height, end, height, { cls: 'line' });
      graph.line(end, 0, end, height, { cls: 'line' });
    }
    graph.curve(reciprocal, { from: 0.86, to: 3.4 });
    graph.text(1.75, 1.05, 'heights at the middles', { anchor: 'start' });
    return yNameBesideAxis(graph.svg({
      id: 'further-numerical-methods-midordinate',
      title: 'The curve y equals 1 over x from x equals 1 to 3, with four rectangles under it, each as tall as the curve at the middle of its strip',
      desc: 'A graph with x from 0 to 3.75 and y from 0 to 1.2. A curve falls from the top left, from height 1 at x equals 1 to height one third at x equals 3. Four shaded rectangles of width a half stand on the x-axis between 1 and 3. The top of each rectangle is flat, at the height of the curve above the middle of its strip, so the curve is above the rectangle at the left end of each strip and below it at the right end.',
    }));
  },
  // ---- lesson 3: Euler's method ----
  'further-numerical-methods-euler': () => {
    const graph = plane({ xmin: -0.25, xmax: 2.75, ymin: 0, ymax: 8, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.curve(Math.exp, { cls: 'curve-b', from: 0, to: 2.08 });
    EULER_POINTS.slice(1).forEach(([x, y], index) => graph.line(EULER_POINTS[index][0], EULER_POINTS[index][1], x, y, { cls: 'curve' }));
    for (const [x, y] of EULER_POINTS) graph.point(x, y);
    graph.text(0.15, 6.4, 'dashed: exact', { anchor: 'start' });
    graph.text(1.25, 1.0, 'solid: Euler', { anchor: 'start' });
    return yNameBesideAxis(graph.svg({
      id: 'further-numerical-methods-euler',
      title: 'Euler steps of length a half for the equation dy by dx equals y, starting at the point 0, 1, drawn under the exact curve y equals e to the x',
      desc: 'A graph with x from minus a quarter to 2.75 and y from 0 to 8. A dashed curve, y equals e to the x, starts at the dot at 0, 1 and rises steeply, reaching about 7.4 at x equals 2. A solid zigzag of five dots joined by straight pieces starts at the same dot and rises more slowly, through 1.5, 2.25 and 3.4 to a last dot at 2, 5.06. Each straight piece is steeper than the one before, but the zigzag stays below the dashed curve, and the gap between them grows from left to right.',
    }));
  },

  // ---- lesson 1: why the bend decides it ----
  'further-numerical-methods-tilt': () => {
    const { from, to, middle } = TILT;
    const height = reciprocal(middle);
    const graph = plane({ xmin: 0.8, xmax: 2.45, ymin: 0, ymax: 1.12, width: 520, height: 560, left: 30, grid: false, ticks: false, axes: false });
    graph.shade(tiltTangent, () => height, from, middle);
    graph.shade(() => height, tiltTangent, middle, to, { cls: 'shade-hatch' });
    graph.line(0.8, 0, 2.4, 0, { cls: 'axis' });
    graph.line(from, 0, from, tiltTangent(from), { cls: 'line' });
    graph.line(to, 0, to, height, { cls: 'line' });
    graph.line(from, height, to, height, { cls: 'guide' });
    graph.line(from, tiltTangent(from), to, tiltTangent(to), { cls: 'line' });
    graph.curve(reciprocal, { from: 0.93, to: 2.15 });
    graph.point(middle, height);
    for (const [x, words] of [[from, '1'], [middle, '1.5'], [to, '2']]) graph.text(x, 0, words, { dy: 34 });
    graph.line(middle, 0, middle, height, { cls: 'guide' });
    // the two small triangles and the thin sliver are too tight for words, so each word stands clear with a leader to its piece
    graph.text(1.22, 0.41, 'gained');
    graph.line(1.19, 0.505, 1.13, 0.72, { cls: 'guide' });
    graph.text(1.85, 0.85, 'lost');
    graph.line(1.84, 0.82, 1.82, 0.62, { cls: 'guide' });
    graph.text(1.55, 0.99, 'missed');
    graph.line(1.37, 0.995, 1.07, (reciprocal(1.07) + tiltTangent(1.07)) / 2, { cls: 'guide' });
    graph.text(2.05, 0.36, 'y = 1/x', { anchor: 'start' });
    return graph.svg({
      id: 'further-numerical-methods-tilt',
      title: 'One strip under y = 1 over x, with the flat top of its mid-ordinate rectangle tilted into the tangent at the middle',
      desc: 'One strip from x equals 1 to 2. The rectangle has the height of the curve at 1.5, and its flat top is dashed. A solid straight line, the tangent to the curve at that point, crosses the strip. Left of the middle it is above the flat top, and the small shaded triangle between them is labelled gained. Right of the middle it is below the flat top, and the small striped triangle between them is labelled lost. The two triangles are the same size. The curve lies above the tangent on both sides; the thin pieces between them are missed, and the one on the left is labelled missed.',
    });
  },

  // ---- lesson 2: a parabola through three ordinates ----
  'further-numerical-methods-parabola': () => {
    const graph = plane({ xmin: -0.7, xmax: 2.4, ymin: 0, ymax: 8, width: 520, height: 600, left: 20, right: 20, top: 30, bottom: 120, grid: false, axes: false, ticks: false });
    graph.line(-0.15, 0, 2.25, 0, { cls: 'axis' });
    for (const [x, y] of ORDINATES) graph.line(x, 0, x, y, { cls: 'line' });
    graph.line(...ORDINATES[0], ...ORDINATES[1], { cls: 'curve-b' });
    graph.line(...ORDINATES[1], ...ORDINATES[2], { cls: 'curve-b' });
    graph.curve(Math.exp, { from: 0, to: 2.03 });
    graph.curve(throughThree, { from: 0, to: 2.03, cls: 'curve-c' });
    for (const [x, y] of ORDINATES) graph.point(x, y);
    ORDINATES.forEach(([x], index) => {
      graph.text(x, 0, String(x), { dy: 34 });
      graph.text(x, 0, String([1, 4, 1][index]), { dy: 90 });
    });
    graph.text(-0.68, 0, 'weight', { anchor: 'start', dy: 90 });
    graph.text(0, 0.5, 'y_0', { anchor: 'end', dx: -10, dy: 8 });
    graph.text(1, 1.1, 'y_1', { anchor: 'start', dx: 10 });
    graph.text(2, 3.4, 'y_2', { anchor: 'start', dx: 10 });
    graph.text(-0.6, 7.3, 'solid: y = e^x', { anchor: 'start' });
    graph.text(-0.6, 6.5, 'dotted: parabola', { anchor: 'start' });
    graph.text(-0.6, 5.7, 'dashed: chords', { anchor: 'start' });
    return graph.svg({
      id: 'further-numerical-methods-parabola',
      title: 'Two strips under y = e to the x, with the parabola through three points of the curve and the two straight chords',
      desc: 'Three upright lines, the ordinates y 0, y 1 and y 2, stand at x equals 0, 1 and 2, each with a dot where it meets the solid curve y equals e to the x. Two dashed straight chords join the dots and lie above the curve. A dotted parabola through the three dots dips a little under the curve between the first two dots and rises a little over it between the last two. Under the ordinates are their weights in the rule: 1, 4 and 1.',
    });
  },

  // ---- lesson 4: the worked example "one big step" ----
  'further-numerical-methods-improved': () => {
    const { h, k1, k2, end } = IMPROVED_STEP;
    const graph = plane({ xmin: -0.2, xmax: 1.25, ymin: 0.75, ymax: 2.55, width: 520, height: 600, left: 20, right: 20, top: 20, bottom: 70, grid: false, axes: false, ticks: false });
    graph.line(-0.1, 0.75, 1.15, 0.75, { cls: 'axis' });
    for (const [x, words] of [[0, '0'], [h, '0.5'], [2 * h, '1']]) graph.text(x, 0.75, words, { dy: 34 });
    graph.line(0, 1, h, 1, { cls: 'guide' });
    graph.line(h, 1, h, 1 + k1, { cls: 'guide' });
    graph.line(h, 1 + k1, 2 * h, 1 + k1, { cls: 'guide' });
    graph.line(2 * h, 1 + k1, 2 * h, 1 + k1 + k2, { cls: 'guide' });
    graph.line(0, 1, h, 1 + k1, { cls: 'line' });
    graph.line(h, 1 + k1, 2 * h, 1 + k1 + k2, { cls: 'curve-c' });
    headAt(graph, [graph.X(h), graph.Y(1 + k1)], [graph.X(2 * h), graph.Y(1 + k1 + k2)], 'slope-head');
    // the step is much the heaviest line, and the exact curve, which all but lies on it, is thin and drawn over it
    graph.raw(`<line class="curve step" style="stroke-width:11" x1="${graph.X(0)}" y1="${graph.Y(1)}" x2="${graph.X(end[0])}" y2="${graph.Y(end[1])}"/>`);
    graph.curve(Math.exp, { from: 0, to: 0.93, cls: 'guide exact-curve' });
    graph.point(0, 1, { label: '(0, 1)', dx: -8, dy: 42 });
    graph.point(h, 1 + k1, { open: true });
    graph.point(...end);
    graph.text(...end, 'y_1', { anchor: 'end', dx: -14, dy: -18 });
    graph.text(h, 1 + k1 / 2, 'k_1', { anchor: 'start', dx: 12, dy: 8 });
    graph.text(2 * h, 1 + k1 + k2 / 2, 'k_2', { anchor: 'start', dx: 12, dy: 8 });
    graph.text(-0.18, 2.4, 'thin dashed: exact', { anchor: 'start' });
    graph.text(-0.18, 2.24, 'thin: first tangent', { anchor: 'start' });
    graph.text(-0.18, 2.08, 'dotted: end gradient', { anchor: 'start' });
    graph.text(-0.18, 1.92, 'very thick: the step', { anchor: 'start' });
    return graph.svg({
      id: 'further-numerical-methods-improved',
      title: 'One step of the improved Euler method for dy by dx = y, with the two rises k 1 and k 2',
      desc: 'A thin dashed curve, the exact solution, starts at the point (0, 1). A thin straight line, the first tangent, runs from (0, 1) to an open dot at (0.5, 1.5); its rise is labelled k 1. From that dot a dotted arrow goes on at the steeper gradient there, to x equals 1; its rise is labelled k 2. A very thick straight line, the step of the method, runs from (0, 1) to a dot at (0.5, 1.625), labelled y 1, just under the exact curve. Its rise is the average of k 1 and k 2.',
    });
  },

  // ---- lesson 5: forward and central differences ----
  'further-numerical-methods-differences': () => {
    const { x, h } = DIFFERENCES;
    const exp = Math.exp;
    const tangent = (at) => exp(x) * (1 + at - x);
    // the same scale on both axes, so that the angles between the lines are the true ones
    const graph = plane({ xmin: -1.25, xmax: 1.25, ymin: 0, ymax: 3.5, width: 520, height: 762, left: 20, right: 20, top: 20, bottom: 70, grid: false, axes: false, ticks: false });
    graph.line(-1.2, 0, 1.2, 0, { cls: 'axis' });
    for (const [at, words] of [[x - h, 'x \u2212 h'], [x, 'x'], [x + h, 'x + h']]) {
      graph.line(at, 0, at, exp(at), { cls: 'guide' });
      graph.text(at, 0, words, { dy: 34 });
    }
    graph.curve(exp, { from: -1.22, to: 1.2 });
    graph.line(-0.9, tangent(-0.9), 1.2, tangent(1.2), { cls: 'line' });
    graph.line(x, exp(x), x + h, exp(x + h), { cls: 'curve-b' });
    graph.line(x - h, exp(x - h), x + h, exp(x + h), { cls: 'curve-c' });
    for (const at of [x - h, x, x + h]) graph.point(at, exp(at));
    ['solid curve: y = e^x', 'straight line: tangent', 'dashed: forward chord', 'dotted: central chord'].forEach((words, index) => graph.text(-1.2, 3.35 - 0.23 * index, words, { anchor: 'start' }));
    return graph.svg({
      id: 'further-numerical-methods-differences',
      title: 'The tangent to y = e to the x at x, with the forward chord and the central chord, for a large h',
      desc: 'The curve y equals e to the x with dots above x minus h, x and x plus h. A solid straight line touches the curve at the middle dot: the tangent. A dashed chord joins the middle dot to the right-hand dot, the forward difference; it is clearly steeper than the tangent. A dotted chord joins the two outer dots, the central difference; it lies above the tangent and is nearly parallel to it.',
    });
  },
};
