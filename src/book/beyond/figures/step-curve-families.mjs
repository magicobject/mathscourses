// Figures for step-curve-families. Every curve is drawn from the function the page names.
import { graph, arrow, frame, numline, seg, text } from '../../alevel/term-figures/draw.mjs';

const wrap = (svg, caption) => `<figure class="figure-lg">${svg}<figcaption>${caption}</figcaption></figure>`;

/** Where y = fn(x) meets the level k between lo and hi (the sign of fn - k differs at the ends), by bisection. */
function meets(fn, k, lo, hi) {
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (Math.sign(fn(mid) - k) === Math.sign(fn(lo) - k)) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** A level line with its count written above the left-hand end. */
const level = (p, k, words, { dy = -10, cls = 'line', end = false } = {}) => p.hline(k, { cls }).text(end ? p.xmax : p.xmin, k, words, { cls: 'small', anchor: end ? 'end' : 'start', dx: end ? -4 : 4, dy });

function slideParabola() {
  const p = graph({ xmin: -3.4, xmax: 6.6, ymin: -9, ymax: 8, grid: false, ticks: false, height: 420 });
  p.curve((x) => x * x - 4 * x, { from: -1.1, to: 5.1 });
  level(p, -7, 'no solutions', { cls: 'guide' });
  level(p, -4, 'one', { cls: 'guide' });
  level(p, 3, 'two', { cls: 'guide' });
  p.point(2, -4).point(2 - Math.sqrt(7), 3).point(2 + Math.sqrt(7), 3);
  p.text(2, -4, '(2, −4)', { cls: 'small', dy: 30, dx: 46 });
  p.raw(arrow(p.X(6.2), p.Y(-6), p.X(6.2), p.Y(5), { colour: 'red' })).text(6.2, 6.2, 'slide up', { cls: 'small', dx: -24 });
  return wrap(p.svg({
    id: 'fig-families-parabola',
    title: 'A level line slid up across the parabola y = x squared − 4x',
    desc: 'A parabola with its lowest point at (2, −4). Three dashed level lines: one below that point that misses the curve, one through it, and one above it that crosses the curve twice.',
  }), 'Slide the line y = k upwards and watch the number of meetings change at the lowest point.');
}

function slideCubic() {
  const fn = (x) => x ** 3 - 3 * x;
  const p = graph({ xmin: -3.4, xmax: 3.2, ymin: -5.4, ymax: 6.4, grid: false, ticks: false, height: 440 });
  p.raw(`<rect class="shade" x="${p.X(-3.4)}" y="${p.Y(2)}" width="${p.X(3.2) - p.X(-3.4)}" height="${p.Y(-2) - p.Y(2)}"/>`);
  // the tint is drawn over the axes, so draw them again on top of it
  p.line(-3.4, 0, 3.2, 0, { cls: 'axis' }).line(0, -5.4, 0, 6.4, { cls: 'axis' });
  p.curve(fn, { from: -2.3, to: 2.45 });
  level(p, 2, 'touches', { cls: 'guide' });
  level(p, -2, 'touches', { cls: 'guide', dy: 26 });
  p.hline(1, { cls: 'line' }).text(1, 1, '3 meetings', { cls: 'small', anchor: 'middle', dy: -8 });
  level(p, 4, '1 meeting');
  for (const [lo, hi] of [[-2, -1], [-1, 0], [1, 2.45]]) p.point(meets(fn, 1, lo, hi), 1);
  p.point(meets(fn, 4, 1, 2.45), 4).point(-1, 2).point(1, -2);
  return wrap(p.svg({
    id: 'fig-families-cubic',
    title: 'Level lines across the cubic y = x cubed − 3x',
    desc: 'The band between heights −2 and 2 is tinted. A line inside the band meets the curve three times, a line above it meets the curve once, and the dashed lines at the edges of the band touch the curve at its turning points.',
  }), 'The tinted band lies between the two turning heights.');
}

function twoDistances() {
  const X = (v) => 50 + ((v + 3) / 8) * 420;
  let s = numline({ y: 120, min: -3, max: 5, marks: [{ at: -1 }, { at: 3 }, { at: 1.4, open: true }] });
  s += text(X(1.4), 98, 'x');
  s += arrow(X(1.4), 66, X(-1), 66) + arrow(X(1.4), 66, X(3), 66);
  s += text((X(-1) + X(1.4)) / 2, 52, 'from −1', { cls: 'small' }) + text((X(1.4) + X(3)) / 2, 52, 'from 3', { cls: 'small' });
  s += seg(X(-1), 186, X(3), 186, 'line') + seg(X(-1), 176, X(-1), 196, 'line') + seg(X(3), 176, X(3), 196, 'line') + text((X(-1) + X(3)) / 2, 222, 'gap of 4');
  return wrap(frame('fig-families-distances', 'Two distances on a number line, from x to −1 and from x to 3',
    'A number line with fixed points at −1 and 3 and a point x between them. One arrow runs from x to −1 and another from x to 3. Together they cover the whole gap of 4 between the fixed points.', s, { height: 240 }),
  'While x is between the two points, the two distances add up to the gap between them.');
}

function flatBottom() {
  const fn = (x) => Math.abs(x - 3) + Math.abs(x + 1);
  const p = graph({ xmin: -3.6, xmax: 5.6, ymin: -1, ymax: 9.4, grid: false, ticks: false, height: 420 });
  p.curve(fn);
  p.hline(2, { cls: 'guide' }).hline(4, { cls: 'guide' }).hline(6, { cls: 'guide' });
  p.line(-1, 4, 3, 4, { cls: 'curve-c' });
  p.point(-1, 4).point(3, 4).point(-2, 6).point(4, 6);
  p.text(-1, 0, '−1', { cls: 'small', dy: 28 }).text(3, 0, '3', { cls: 'small', dy: 28 });
  p.text(1.1, 2, 'none', { dy: 26 }).text(1.1, 4, 'every x from −1 to 3', { dy: 26 }).text(1.1, 6, 'two', { dy: -10 });
  p.text(-3.6, 2, 'y = 2', { cls: 'small', anchor: 'start', dy: 26 }).text(-3.6, 4, 'y = 4', { cls: 'small', anchor: 'start', dy: 8 }).text(-3.6, 6, 'y = 6', { cls: 'small', anchor: 'start', dy: -8 });
  return wrap(p.svg({
    id: 'fig-families-flat',
    title: 'The graph of y = |x − 3| + |x + 1| with three level lines',
    desc: 'The graph is flat at height 4 from x = −1 to x = 3 and rises in a straight arm on each side. A level line below the flat part misses the graph, one along it lies on the graph for x from −1 to 3, and one above crosses both arms.',
  }), 'Level lines y = 2, y = 4 and y = 6, with what each one meets.');
}

function asymptotes() {
  const fn = (x) => (2 * x + 1) / (x - 1);
  const p = graph({ xmin: -5, xmax: 7, ymin: -5.5, ymax: 9.5, grid: false, ticks: false, height: 440 });
  p.curve(fn, { from: -5, to: 0.75 });
  p.curve(fn, { from: 1.35, to: 7 });
  p.vline(1, { cls: 'guide' }).hline(2, { cls: 'guide' });
  p.hline(5, { cls: 'line' }).hline(-1, { cls: 'line' });
  p.point(2, 5).point(0, -1);
  p.text(1, -5.5, 'x = 1', { cls: 'small', anchor: 'start', dx: 6, dy: -6 });
  p.text(-5, 2, 'y = 2', { cls: 'small', anchor: 'start', dx: 4, dy: -8 });
  p.text(7, 5, 'y = 5', { anchor: 'end', dy: -10 }).text(7, -1, 'y = −1', { anchor: 'end', dy: 28 });
  return wrap(p.svg({
    id: 'fig-families-fraction',
    title: 'The curve y = (2x + 1)/(x − 1) with its two asymptotes and two level lines',
    desc: 'The curve is in two pieces, separated by the dashed lines x = 1 and y = 2. The level line y = 5 meets the right-hand piece once and the level line y = −1 meets the left-hand piece once.',
  }), 'Neither piece ever reaches the height of the dashed line y = 2.');
}

function linesThroughOrigin() {
  const p = graph({ xmin: -4, xmax: 7.4, ymin: -6, ymax: 52, grid: false, ticks: false, height: 460 });
  p.curve((x) => x * x + 9, { from: -2.4, to: 6.5 });
  p.curve((x) => 7.5 * x, { from: -0.6, to: 6.8, cls: 'curve-b' });
  p.curve((x) => 6 * x, { from: -0.8, to: 7.2, cls: 'line' });
  p.curve((x) => 3 * x, { from: -1.6, to: 7.2, cls: 'guide' });
  p.point(3, 18).point(1.5, 11.25).point(6, 45);
  p.text(6, 45, 'crosses twice', { cls: 'small', anchor: 'end', dx: -18, dy: -6 });
  p.text(3, 18, 'touches', { cls: 'small', anchor: 'start', dx: 14, dy: 14 });
  p.text(7.2, 21.6, 'misses', { cls: 'small', anchor: 'end', dy: 64 });
  p.text(-4, 22, 'y = x^2 + 9', { cls: 'alt', anchor: 'start', dx: -20 });
  return wrap(p.svg({
    id: 'fig-families-fan',
    title: 'Three lines through the origin and the parabola y = x squared + 9',
    desc: 'A solid parabola above the x-axis and three straight lines through the origin. The shallowest line misses the parabola, the steepest crosses it at two marked points, and the one between touches it at one marked point.',
  }), 'As the line through the origin gets steeper it first misses, then touches, then crosses twice.');
}

export const FIGURES = {
  'step-curve-families-parabola': slideParabola,
  'step-curve-families-cubic': slideCubic,
  'step-curve-families-distances': twoDistances,
  'step-curve-families-flat': flatBottom,
  'step-curve-families-fraction': asymptotes,
  'step-curve-families-fan': linesThroughOrigin,
};
