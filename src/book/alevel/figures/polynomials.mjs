// Figures for the Polynomials and the factor theorem topic page (src/pages/courses/a-level/polynomials.html).
// Every curve is drawn from the polynomial that defines it, so a picture cannot disagree with the working.
// The two axes do not share a scale (a cubic is steep), so each picture is a sketch: the points that matter are
// labelled with their coordinates on the picture itself, and the equation sits in a band above the graph.
import { clearPlane as plane } from '../figure-lib.mjs';

/** A plane with no grid and no scale numbers. It leaves a band above the graph for the equation. */
const sketch = (opts) => plane({ grid: false, ticks: false, tickLabels: false, top: 96, height: 520, ...opts });

/** The equation (left) and a note (right) in the band above the graph. */
function band(p, left, right = '') {
  p.note(64, 50, left, { cls: 'alt' });
  if (right) p.note(672, 50, right, { anchor: 'end' });
}

/** Labels get a halo in the page colour, so a label that crosses an axis or a guide line stays readable. */
const finish = (p, meta) => p.svg(meta).replaceAll('<text class="svg-t', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round" class="svg-t');

/** @type {import('../figure-records').FigureMap} */
export const FIGURES = {
  // ---- 1. expanding: (2x - 1)(x^2 + 3x - 4) as a grid; each pair of like terms is joined ----
  'polynomials-grid': () => {
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: 500, height: 440 });
    const x = [80, 220, 360, 500 - 4];
    const y = [60, 160, 260];
    for (const at of x) p.raw(`<line class="line" x1="${at}" y1="${y[0]}" x2="${at}" y2="${y[2]}"/>`);
    for (const at of y) p.raw(`<line class="line" x1="${x[0]}" y1="${at}" x2="${x[3]}" y2="${at}"/>`);
    const centre = (i) => (x[i] + x[i + 1]) / 2;
    ['x^2', '3x', '-4'].forEach((t, i) => p.note(centre(i), 40, t, { cls: 'alt', anchor: 'middle' }));
    ['2x', '-1'].forEach((t, i) => p.note(44, 118 + 100 * i, t, { cls: 'alt', anchor: 'middle' }));
    [['2x^3', '6x^2', '-8x'], ['-x^2', '-3x', '4']].forEach((row, r) => row.forEach((t, i) => p.note(centre(i), 118 + 100 * r, t, { cls: 'big', anchor: 'middle' })));
    // a short diagonal through a shared corner joins the two cells that hold like terms
    const join = (cornerX, cls) => p.raw(`<line class="${cls}" x1="${cornerX + 32}" y1="${y[1] - 28}" x2="${cornerX - 32}" y2="${y[1] + 28}"/>`);
    join(x[1], 'tangent');
    join(x[2], 'curve-c');
    const total = (row, cls, text) => {
      p.raw(`<line class="${cls}" x1="60" y1="${row - 8}" x2="116" y2="${row - 8}"/>`);
      p.note(136, row, text);
    };
    total(320, 'tangent', '6x^2 - x^2 = 5x^2');
    total(368, 'curve-c', '-8x - 3x = -11x');
    p.note(250, 420, '2x^3 + 5x^2 - 11x + 4', { cls: 'alt', anchor: 'middle' });
    return finish(p, {
      id: 'polynomials-grid',
      title: 'A multiplication grid for (2x - 1)(x squared + 3x - 4)',
      desc: 'A grid with column headings x squared, 3x and -4 and row headings 2x and -1. The first row holds 2x cubed, 6x squared and -8x. The second row holds minus x squared, -3x and 4. A solid stroke joins 6x squared and minus x squared, which make 5x squared. A dotted stroke joins -8x and -3x, which make -11x. The answer is 2x cubed plus 5x squared minus 11x plus 4.',
    });
  },

  // ---- 4. only one real root: x^3 - 2x^2 - 2x - 3 = (x - 3)(x^2 + x + 1) ----
  'polynomials-one-root': () => {
    const f = (x) => x ** 3 - 2 * x ** 2 - 2 * x - 3;
    const p = sketch({ xmin: -2, xmax: 4, ymin: -10, ymax: 9, width: 540, top: 130, height: 540, left: 40, right: 40 });
    band(p, 'y = x^3 - 2x^2 - 2x - 3');
    p.curve(f);
    p.point(3, 0, { label: '(3, 0)', dx: -16, dy: -16, anchor: 'end' });
    return finish(p, {
      id: 'polynomials-one-root',
      title: 'The graph of y = x cubed - 2x squared - 2x - 3 crosses the x-axis once, at 3',
      desc: 'A cubic curve that rises from below, turns down again while still under the x-axis, falls to a low point, then rises and crosses the x-axis at the marked point (3, 0). Both turning points are below the axis, so there is only one crossing.',
    });
  },

  // ---- flip it: the same three roots, two curves; the point (0, 16) picks one ----
  'polynomials-stretch': () => {
    const f = (x) => (x + 2) * (x - 1) * (x - 4);
    const p = sketch({ xmin: -3, xmax: 5, ymin: -25, ymax: 30, width: 540, height: 620, top: 130, left: 40, right: 40 });
    [['curve-b', 'y = (x + 2)(x - 1)(x - 4)'], ['curve', 'y = 2(x + 2)(x - 1)(x - 4)']].forEach(([cls, text], i) => {
      const y = 36 + 40 * i;
      p.raw(`<line class="${cls}" x1="60" y1="${y - 8}" x2="116" y2="${y - 8}"/>`);
      p.note(132, y, text, { cls: 'alt' });
    });
    p.curve(f, { cls: 'curve-b' });
    p.curve((x) => 2 * f(x));
    p.point(-2, 0, { label: '-2', dx: -12, dy: -14, anchor: 'end' });
    p.point(1, 0, { label: '1', dx: 12, dy: -14 });
    p.point(4, 0, { label: '4', dx: -12, dy: -14, anchor: 'end' });
    p.point(0, 8, { label: '(0, 8)', dx: -16, dy: 26, anchor: 'end' });
    p.point(0, 16, { label: '(0, 16), given', dx: 16, dy: -8 });
    return finish(p, {
      id: 'polynomials-stretch',
      title: 'Two cubics with the roots -2, 1 and 4, and the point (0, 16) on one of them',
      desc: 'Two cubic curves cross the x-axis at the same three marked points, -2, 1 and 4. The dashed curve, y = (x + 2)(x - 1)(x - 4), meets the y-axis at (0, 8). The solid curve is twice as tall everywhere and meets the y-axis at (0, 16), which is labelled as the given point.',
    });
  },

  // ---- 3. the factor theorem: f(x) = x^3 + 2x^2 - 5x - 6 = (x - 2)(x + 1)(x + 3) ----
  'polynomials-cubic-roots': () => {
    const f = (x) => x ** 3 + 2 * x ** 2 - 5 * x - 6;
    const p = sketch({ xmin: -4.2, xmax: 3.4, ymin: -11, ymax: 9 });
    band(p, 'y = x^3 + 2x^2 - 5x - 6', 'not to scale');
    p.curve(f);
    p.point(-3, 0, { label: '(-3, 0)', dx: -16, dy: -16, anchor: 'end' });
    p.point(-1, 0, { label: '(-1, 0)', dx: 26, dy: -16 });
    p.point(2, 0, { label: '(2, 0)', dx: -16, dy: -16, anchor: 'end' });
    p.point(0, -6, { label: '(0, -6)', dx: -16, dy: 28, anchor: 'end' });
    return finish(p, {
      id: 'polynomials-cubic-roots',
      title: 'The graph of y = x cubed + 2x squared - 5x - 6 crosses the x-axis at -3, -1 and 2',
      desc: 'A cubic curve that rises from the lower left, crosses the x-axis at the marked point (-3, 0), reaches a high point, falls through (-1, 0) and (0, -6), reaches a low point below the axis, then rises through (2, 0) and keeps rising. The three x-intercepts are the roots, and each root gives a factor.',
    });
  },

  // ---- 3. f(p) is the height of the curve at x = p: height zero is a factor, any other height is the remainder ----
  'polynomials-remainder': () => {
    const f = (x) => x ** 3 + 2 * x ** 2 - 5 * x - 6;
    const p = sketch({ xmin: -4.2, xmax: 4.6, ymin: -18, ymax: 9, width: 540, height: 640, top: 130, left: 40, right: 40 });
    p.note(64, 50, 'y = f(x) = x^3 + 2x^2 - 5x - 6', { cls: 'alt' });
    p.curve(f);
    p.line(1, 0, 1, f(1), { cls: 'guide' });
    p.point(2, 0, { label: 'f(2) = 0', dx: -4, dy: -22, anchor: 'end' });
    p.point(1, f(1));
    [`f(1) = ${f(1)}:`, '(x - 1) is not', 'a factor'].forEach((line, i) => p.text(0, f(1), line, { anchor: 'start', dx: 14, dy: 48 + 46 * i }));
    return finish(p, {
      id: 'polynomials-remainder',
      title: 'The height of y = f(x) at x = 1 is -8, so x - 1 is not a factor',
      desc: `The cubic curve y = x cubed + 2x squared - 5x - 6. At x = 2 the curve is on the x-axis, so f(2) = 0. At x = 1 a dashed line drops from the x-axis to the point (1, ${f(1)}) on the curve. The height there is ${f(1)}, not 0, so x - 1 is not a factor.`,
    });
  },

  // ---- 4. a repeated root: f(x) = x^3 - 3x + 2 = (x - 1)^2 (x + 2) ----
  'polynomials-repeated': () => {
    const f = (x) => x ** 3 - 3 * x + 2;
    const p = sketch({ xmin: -3, xmax: 2.6, ymin: -5, ymax: 8 });
    band(p, 'y = x^3 - 3x + 2', 'not to scale');
    p.curve(f);
    p.point(-2, 0, { label: '(-2, 0)', dx: 18, dy: 32 });
    p.point(1, 0, { label: '(1, 0)', dx: 0, dy: 44, anchor: 'middle' });
    p.point(0, 2, { label: '(0, 2)', dx: 16, dy: -14 });
    return finish(p, {
      id: 'polynomials-repeated',
      title: 'The graph of y = x cubed - 3x + 2 crosses the x-axis at -2 and touches it at 1',
      desc: 'A cubic curve. It crosses the x-axis at the marked point (-2, 0), rises to a high point, falls to a low point that rests exactly on the x-axis at the marked point (1, 0), then rises again. The curve touches the axis at 1 without crossing it. It meets the y-axis at (0, 2).',
    });
  },

  // ---- flip it: the roots -1, 2 and 3 build y = (x + 1)(x - 2)(x - 3) ----
  'polynomials-flip': () => {
    const f = (x) => (x + 1) * (x - 2) * (x - 3);
    const p = sketch({ xmin: -2, xmax: 4, ymin: -5, ymax: 10 });
    band(p, 'y = (x + 1)(x - 2)(x - 3)', 'not to scale');
    p.curve(f);
    p.point(-1, 0, { label: '(-1, 0)', dx: -16, dy: -16, anchor: 'end' });
    p.point(2, 0, { label: '(2, 0)', dx: -14, dy: 34, anchor: 'end' });
    p.point(3, 0, { label: '(3, 0)', dx: 14, dy: 34 });
    p.point(0, 6, { label: '(0, 6)', dx: 16, dy: -16 });
    return finish(p, {
      id: 'polynomials-flip',
      title: 'The cubic with roots -1, 2 and 3 meets the y-axis at 6',
      desc: 'A cubic curve that rises through the marked point (-1, 0) on the x-axis, reaches a high point close to the right of the y-axis, passes through the marked point (0, 6) on the y-axis, falls through (2, 0), dips below the axis, and rises again through (3, 0). The three marked x-intercepts are the roots. The factors are built from them.',
    });
  },
};
