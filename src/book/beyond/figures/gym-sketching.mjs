// Figures for gym-sketching. Every curve is drawn from the function the page names (see docs/diagrams-review/beyond.md).
import { graph, arrow } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

/** An arrow head on the end of a curve, pointing the way the curve is heading as it leaves the picture. */
function endArrow(p, fn, x, forwards) {
  const step = forwards ? 0.02 : -0.02;
  const [x1, y1, x2, y2] = [p.X(x - step), p.Y(fn(x - step)), p.X(x), p.Y(fn(x))];
  const len = Math.hypot(x2 - x1, y2 - y1);
  p.raw(arrow(x2 - ((x2 - x1) / len) * 18, y2 - ((y2 - y1) / len) * 18, x2, y2, { colour: 'strand', width: 4.5 }));
}

/** Where y = fn(x) meets the level k between lo and hi (the sign of fn - k differs at the ends), by bisection. */
function meets(fn, k, lo, hi) {
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (Math.sign(fn(mid) - k) === Math.sign(fn(lo) - k)) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

function cubicFromRoots() {
  const fn = (x) => (x + 1) * (x - 2) * (x - 4);
  const p = graph({ xmin: -2, xmax: 5.4, ymin: -16, ymax: 16, grid: false, ticks: false, height: 400 });
  p.curve(fn, { from: -1.6, to: 4.75 });
  endArrow(p, fn, -1.6, false);
  endArrow(p, fn, 4.75, true);
  for (const [x, name, dx] of [[-1, '−1', -30], [2, '2', 16], [4, '4', 18]]) p.point(x, 0).text(x, 0, name, { dx, dy: x === 2 ? -14 : 30 });
  p.point(0, fn(0)).text(0, fn(0), '8', { dx: -22, dy: 0 });
  p.text(-1.05, -9, '−', { cls: 'big' }).text(1.0, 2.6, '+', { cls: 'big' }).text(3.05, -2.2, '−', { cls: 'big' }).text(4.95, 2.6, '+', { cls: 'big' });
  return wrap(p.svg({
    id: 'fig-sketch-roots',
    title: 'A cubic drawn from its factors: y = (x + 1)(x − 2)(x − 4)',
    desc: 'The curve starts low on the left and ends high on the right. It crosses the x-axis at −1, 2 and 4 and the y-axis at 8. A plus or minus sign marks each stretch between the roots.',
  }), 'Roots, then the y-intercept, then the ends; the sign alternates between the roots. Not drawn to scale up and down.');
}

function touchAndCross() {
  const fn = (x) => (x - 1) ** 2 * (x + 3);
  const p = graph({ xmin: -4.4, xmax: 3.2, ymin: -16, ymax: 18, grid: false, ticks: false, height: 400 });
  p.curve(fn, { from: -3.55, to: 2.55 });
  endArrow(p, fn, -3.55, false);
  endArrow(p, fn, 2.55, true);
  p.point(-3, 0).text(-3, 0, '−3', { dx: -22, dy: -12 });
  p.point(1, 0).text(1, 0, '1', { dy: 30 });
  p.point(0, fn(0)).text(0, fn(0), '3', { dx: 20, dy: -6 });
  p.text(-3, 0, 'crosses', { cls: 'alt', dx: 46, dy: 42 });
  p.text(1, 0, 'touches', { cls: 'alt', dx: 62, dy: 30 });
  return wrap(p.svg({
    id: 'fig-sketch-touch',
    title: 'A touch and a cross: y = (x − 1)²(x + 3)',
    desc: 'The curve starts low on the left, crosses the x-axis at −3, rises past the y-axis at 3, comes down to touch the axis at 1 and turns back up to the right.',
  }), 'A single factor crosses the axis. A squared factor touches it and turns back.');
}

function cubicAndLines() {
  const fn = (x) => x ** 3 - 3 * x;
  const p = graph({ xmin: -2.8, xmax: 3.2, ymin: -4.5, ymax: 7, grid: false, ticks: false, height: 420 });
  p.curve(fn, { from: -2.25, to: 2.55 });
  p.hline(1, { cls: 'line' }).hline(5, { cls: 'line' });
  p.point(-1, 2).point(1, -2).text(-1, 2, '(−1, 2)', { dy: -16 }).text(1, -2, '(1, −2)', { dy: 34 });
  for (const [lo, hi] of [[-2, -1], [-1, 0], [1, 2.55]]) p.point(meets(fn, 1, lo, hi), 1);
  p.point(meets(fn, 5, 1, 2.55), 5);
  p.text(-2.8, 1, 'y = 1', { anchor: 'start', dx: 4, dy: -10 }).text(-2.8, 5, 'y = 5', { anchor: 'start', dx: 4, dy: -10 });
  p.text(1.2, 1, '3 meetings', { cls: 'alt small', dx: -20, dy: -10 }).text(1.2, 5, '1 meeting', { cls: 'alt small', dx: -20, dy: -10 });
  return wrap(p.svg({
    id: 'fig-sketch-cubic-lines',
    title: 'The curve y = x cubed − 3x with two level lines',
    desc: 'The curve has a peak at (−1, 2) and a dip at (1, −2). The level line y = 1 lies between them and meets the curve three times. The level line y = 5 is above the peak and meets the curve once.',
  }), 'Compare the height of the line with the turning-point heights.');
}

function parabolaAndModulus() {
  const p = graph({ xmin: -2.2, xmax: 2.2, ymin: -0.6, ymax: 3.4, grid: true, height: 380 });
  p.curve((x) => x * x);
  p.curve((x) => Math.abs(x), { cls: 'curve-b' });
  p.point(-1, 1).point(0, 0).point(1, 1);
  p.text(1.6, 3.0, 'y = x^2', { cls: 'alt', anchor: 'end' }).text(2.15, 1.05, 'y = |x|', { anchor: 'end' });
  return wrap(p.svg({
    id: 'fig-sketch-modulus',
    title: 'The parabola y = x squared and the V-shape y = |x|',
    desc: 'A solid parabola and a dashed V-shape, both through the origin, meeting at three marked points.',
  }), 'Each meeting point of the two graphs is one solution.');
}

const twoToThe = (x) => 2 ** x;
const square = (x) => x * x;

/** The root of fn between lo and hi, where fn changes sign, by halving the interval. */
function rootBetween(fn, lo, hi) {
  let [a, b] = [lo, hi];
  for (let i = 0; i < 60; i += 1) {
    const mid = (a + b) / 2;
    if (Math.sign(fn(mid)) === Math.sign(fn(a))) a = mid; else b = mid;
  }
  return (a + b) / 2;
}

function exponentialAndParabola() {
  const negativeRoot = rootBetween((x) => twoToThe(x) - square(x), -1, 0);
  const p = graph({ xmin: -2, xmax: 5.3, ymin: -2, ymax: 33, ystep: 10, height: 420 });
  p.curve(square, { to: 5 });
  p.curve(twoToThe, { to: 5, cls: 'curve-b' });
  for (const x of [negativeRoot, 2, 4]) p.point(x, square(x));
  p.text(negativeRoot, square(negativeRoot), negativeRoot.toFixed(2).replace('-', '−'), { cls: 'small', dx: -4, dy: -26 });
  for (const x of [2, 4]) p.text(x, square(x), `(${x}, ${square(x)})`, { cls: 'small', anchor: 'end', dx: -12, dy: -10 });
  p.text(4.6, twoToThe(4.6), 'y = 2^x', { anchor: 'end', dx: -14, dy: -6 }).text(5.3, 12, 'y = x^2', { cls: 'alt', anchor: 'end', dx: 36 });
  return wrap(p.svg({
    id: 'fig-sketch-exponential',
    title: 'The curves y = 2 to the power x and y = x squared from x = −2 to x = 5',
    desc: 'A solid parabola has its lowest point at the origin. A dashed exponential curve stays above the x-axis and climbs steeply on the right, where it runs very close to the parabola. The meeting points are marked.',
  }), `The whole view. The meeting on the left is at about x&nbsp;=&nbsp;${negativeRoot.toFixed(2).replace('-', '−')}. Between x&nbsp;=&nbsp;2 and x&nbsp;=&nbsp;4 the curves run so close together that it is hard to see which is above.`);
}

function exponentialAndParabolaMagnified() {
  const p = graph({ xmin: 1.5, xmax: 4.5, ymin: 2, ymax: 20, ystep: 4, height: 560, axes: false });
  p.raw(`<rect class="box" x="${p.X(p.xmin)}" y="${p.Y(p.ymax)}" width="${p.w}" height="${p.h}" style="fill:none"/>`);
  p.curve(square, { to: Math.sqrt(p.ymax) }); // each curve stops where it reaches the top edge
  p.curve(twoToThe, { to: Math.log2(p.ymax), cls: 'curve-b' });
  for (const x of [2, 4]) p.point(x, square(x));
  p.text(2, 4, '(2, 4)', { cls: 'small', anchor: 'start', dx: 14, dy: 26 }).text(4, 16, '(4, 16)', { cls: 'small', anchor: 'end', dx: -16, dy: -4 });
  p.text(3, square(3), 'y = x^2', { cls: 'alt', anchor: 'end', dx: -18, dy: -10 }).text(3, twoToThe(3), 'y = 2^x', { anchor: 'start', dx: 22, dy: 22 });
  return wrap(p.svg({
    id: 'fig-sketch-exponential-magnified',
    title: 'The same two curves magnified between x = 1.5 and x = 4.5',
    desc: 'The solid parabola lies above the dashed exponential curve between the marked points (2, 4) and (4, 16). Before x = 2 and after x = 4 the dashed curve is the higher one.',
  }), 'The part from x&nbsp;=&nbsp;1.5 to x&nbsp;=&nbsp;4.5, magnified, with the vertical scale stretched to open up the gap. The parabola (solid) is above the exponential (dashed) between 2 and 4, and below it on either side. The edges of this picture are not the axes.');
}

function movedParabola() {
  const p = graph({ xmin: -3, xmax: 6.6, ymin: -1.6, ymax: 12, grid: false, ticks: false, height: 420 });
  p.curve((x) => x * x, { from: -2.9, to: 3.05, cls: 'curve-b' });
  p.curve((x) => (x - 3) ** 2 + 2, { from: 0.25, to: 5.75 });
  p.point(0, 0).point(3, 2);
  p.raw(arrow(p.X(0), p.Y(0), p.X(3), p.Y(0), { colour: 'red' }));
  p.raw(arrow(p.X(3), p.Y(0), p.X(3), p.Y(2) + 9, { colour: 'red' }));
  p.text(1.5, 0, '3 right', { cls: 'small', dy: 28 }).text(3, 1, '2 up', { cls: 'small', anchor: 'start', dx: 12, dy: 8 });
  p.text(3, 2, '(3, 2)', { cls: 'small', dy: -18 }).text(0, 0, '(0, 0)', { cls: 'small', anchor: 'end', dx: -12, dy: 28 });
  p.text(-2.4, 8.6, 'y = x^2', { anchor: 'start', dx: 12 }).text(6.4, 10.6, 'y = (x − 3)^2 + 2', { cls: 'alt', anchor: 'end' });
  return wrap(p.svg({
    id: 'fig-sketch-moved',
    title: 'The parabola y = x squared and its moved copy y = (x − 3) squared + 2',
    desc: 'A dashed parabola with its lowest point at (0, 0) and a solid parabola of the same shape with its lowest point at (3, 2). Arrows lead from the first lowest point 3 to the right and then 2 up to the second.',
  }), 'Track one point: the lowest point goes 3 right and 2 up, and every other point does the same.');
}

export const FIGURES = {
  'gym-sketching-roots': cubicFromRoots,
  'gym-sketching-touch-cross': touchAndCross,
  'gym-sketching-cubic-lines': cubicAndLines,
  'gym-sketching-modulus': parabolaAndModulus,
  'gym-sketching-exponential': exponentialAndParabola,
  'gym-sketching-exponential-magnified': exponentialAndParabolaMagnified,
  'gym-sketching-moved': movedParabola,
};
