// More pictures for numerical-methods glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/numerical.mjs. Curves are drawn from their functions with graph() and equal(); the numbers in
// the iteration boxes are computed here from the formula, not typed.
import { frame, clearGraph as graph, clearEqual as equal, opts, text, seg, arrow, box, TINT, unoutlined } from './draw.mjs';

const GOLDEN = (1 + Math.sqrt(5)) / 2;
const square = (x) => x * x;
const fixed = (v) => v.toFixed(4);

/** A rectangle from (x1, 0) up to `height` on plane p, drawn as an outlined strip (optionally with its own style). */
function strip(p, x1, x2, height, style = '') {
  const pts = [[x1, 0], [x2, 0], [x2, height], [x1, height]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ');
  return p.raw(`<polygon class="shade strip"${style ? ` style="${style}"` : ''} points="${pts}"/>`);
}

function continuousFigure() {
  const p = graph({ xmin: -3, xmax: 3, ymin: -4, ymax: 7, xstep: 1, ystep: 2, height: 430, bottom: 122 });
  p.curve((x) => x * x - 3);
  p.note(260, 384, 'no gaps, no jumps:', { cls: 'alt', anchor: 'middle' });
  p.note(260, 414, 'drawn without lifting the pen', { cls: 'alt small', anchor: 'middle' });
  return p.svg(opts('continuous-function', 'A continuous function', 'The curve y equals x squared minus 3, one smooth unbroken curve with no gaps or jumps. It can be drawn from one end to the other without lifting the pen, which is what makes a function continuous.'));
}

function jumpFigure() {
  const p = graph({ xmin: -1, xmax: 5, ymin: -4, ymax: 4, xstep: 1, ystep: 1 });
  p.curve((x) => x - 3, { from: 0, to: 2 });
  p.curve((x) => x - 1, { from: 2, to: 4 });
  p.point(2, -1, { open: true, label: '(2, \u22121) not included', dx: 0, dy: 36, anchor: 'start' }).point(2, 1);
  p.text(0.1, 2.5, '(2, 1) is included', { anchor: 'start' });
  p.line(2, -1, 2, 1, { cls: 'guide' });
  p.text(2.1, 0, 'jump', { cls: 'alt', anchor: 'start', dx: 8, dy: -8 });
  return p.svg(opts('jump-discontinuity', 'A jump discontinuity', 'A graph made of two straight pieces. The first, y equals x minus 3, runs from x equals 0 up to x equals 2 and ends in an open circle at (2, -1), which is not included. The second, y equals x minus 1, starts at a filled dot at (2, 1) and runs on to x equals 4. A dashed line marks the jump from height -1 to height 1 at x equals 2.'));
}

function tableOfValues() {
  const f = (x) => x ** 3 - 4 * x + 1;
  const p = graph({ xmin: -3.4, xmax: 3.2, ymin: -16, ymax: 18, xstep: 1, ystep: 4, height: 410, bottom: 102 });
  for (const [a, b] of [[-3, -2], [0, 1], [1, 2]]) {
    p.raw(`<rect class="shade" style="fill-opacity:${Math.abs(a) % 2 ? 0.75 : 0.25}" x="${p.X(a).toFixed(1)}" y="${p.Y(18).toFixed(1)}" width="${(p.X(b) - p.X(a)).toFixed(1)}" height="${(p.Y(-16) - p.Y(18)).toFixed(1)}"/>`);
  }
  p.curve(f);
  for (let x = -3; x <= 3; x += 1) p.point(x, f(x));
  p.note(260, 390, 'a root in each shaded band', { cls: 'alt small', anchor: 'middle' });
  return p.svg(opts('table-of-values', 'A table of values and sign changes', 'The curve y equals x cubed minus 4x plus 1 with a dot at each whole number of x from minus 3 to 3. Three vertical bands are shaded, between minus 3 and minus 2, between 0 and 1, and between 1 and 2. In each one the dots go from one side of the x-axis to the other, so the sign changes and there is a root in each band.'));
}

function rearrangeToZero() {
  const root = 1.3066; // e^x = 5 - x
  // The dotted curve crosses the y-axis at -4, so that number is left out, and crosses below the 1 on the x-axis, so the 1 is
  // written above its tick instead
  const p = graph({ xmin: -1, xmax: 3, ymin: -6, ymax: 8, xstep: 1, ystep: 2, height: 540, bottom: 90, xtickFormat: (v) => (v === 1 ? '' : String(v).replace('-', '\u2212')), ytickFormat: (v) => (v === -4 ? '' : String(v).replace('-', '\u2212')) });
  p.curve(Math.exp);
  p.curve((x) => 5 - x, { cls: 'curve-b' });
  p.curve((x) => Math.exp(x) + x - 5, { cls: 'curve-c' });
  p.line(root, 0, root, Math.exp(root), { cls: 'guide' });
  p.point(root, Math.exp(root)).point(root, 0);
  p.text(1, 0, '1', { cls: 'small', dy: -12 });
  p.text(1.55, 6.5, 'y = e^x', { cls: 'alt', anchor: 'end' });
  p.text(3.15, 3.25, 'y = 5 - x', { anchor: 'end' });
  p.note(260, 510, 'f(x) = e^x + x - 5 (dotted)', { anchor: 'middle' });
  return unoutlined(p.svg(opts('rearrange-to-zero', 'Two curves meeting is one curve crossing the axis', 'Three curves: y equals e to the x (solid), y equals 5 minus x (dashed), and f of x equals e to the x plus x minus 5 (dotted), which is the difference of the first two. The first two curves meet at a marked point. A dashed vertical line drops from it to the x-axis, where the third curve crosses the axis at the same x. Moving every term to one side turns where two graphs meet into a root.')));
}

function iterationChain() {
  const g = (x) => Math.cbrt(x + 1);
  const xs = [1.3];
  for (let n = 0; n < 3; n += 1) xs.push(g(xs[n]));
  let body = text(260, 36, 'x_(n+1) = (x_n + 1)^(1/3)', { cls: 'alt' });
  xs.forEach((v, i) => {
    const cx = 60 + i * 104;
    body += box(cx, 130, 88, 62, i === 0 ? '1.3' : fixed(v), { cls: 'small', fill: i === 0 ? TINT : '' }) + text(cx, 196, `x_${i}`, { cls: 'small' });
    if (i < xs.length - 1) body += arrow(cx + 46, 130, cx + 58 + 8, 130, { width: 3 });
  });
  body += arrow(60 + 3 * 104 + 46, 130, 60 + 3 * 104 + 78, 130, { width: 3 }) + text(60 + 3 * 104 + 100, 138, '\u2026', { cls: 'big' });
  body += text(260, 270, 'each answer is used as the next input', { cls: 'small' }) + text(260, 306, 'the values settle towards 1.3247', { cls: 'alt small' });
  return frame('iteration', 'An iteration', 'A row of four boxes joined by arrows, labelled x0 to x3: 1.3, then 1.3200, 1.3238 and 1.3245, followed by dots. Each is found by putting the one before into the same rule, the cube root of the number plus 1. The values settle towards 1.3247.', body, { height: 330 });
}

function iterativeFormula() {
  const body = box(70, 120, 90, 62, 'x_n', { fill: TINT }) + arrow(118, 120, 168, 120)
    + box(278, 120, 190, 62, '(x_n + 1)^(1/3)') + arrow(376, 120, 420, 120)
    + box(470, 120, 80, 62, 'x_(n+1)', { fill: TINT })
    + seg(470, 152, 470, 220, 'line') + seg(470, 220, 70, 220, 'line') + arrow(70, 220, 70, 154, { width: 3.5 })
    + text(270, 262, 'feed the answer back in as the next input', { cls: 'small' })
    + text(260, 40, 'x^3 = x + 1 rearranged as x = (x + 1)^(1/3)', { cls: 'alt small' });
  return frame('iterative-formula', 'An iterative formula as a loop', 'A box x sub n, an arrow to a box holding the rule, the cube root of x sub n plus 1, and an arrow to a box x sub n plus 1. A line leads from the output box round underneath and back up into the input box, showing that each answer is fed back in as the next input. The rule comes from rearranging x cubed equals x plus 1.', body, { height: 296 });
}

function startingValue() {
  const f = (x) => x ** 3 - x - 1;
  const root = 1.3247179572;
  const p = graph({ xmin: 0.2, xmax: 2.4, ymin: -3, ymax: 6, xstep: 0.5, ystep: 1, xtickFormat: (v) => (v === 1 ? '' : String(v)) });
  p.curve(f);
  p.point(1, f(1), { label: 'f(1) = \u22121', dx: -12, dy: 36, anchor: 'end' }).point(2, f(2), { label: 'f(2) = 5', dx: -14, dy: -4, anchor: 'end' });
  p.point(root, 0, { label: 'root', dx: -2, dy: -16, anchor: 'end' });
  p.point(1.5, 0, { open: true, label: 'x\u2080 = 1.5', dx: 6, dy: 62, anchor: 'middle' });
  return p.svg(opts('starting-value', 'Choosing a starting value', 'The curve y equals x cubed minus x minus 1 crosses the x-axis once, at the marked root, about 1.32. The curve is below the axis at x equals 1, where f is minus 1, and above it at x equals 2, where f is 5, so the root lies between 1 and 2. A starting value x0 equals 1.5 is marked on the axis inside that interval, close to the root.'));
}

function leftRight() {
  const p = graph({ xmin: -0.4, xmax: 2.6, ymin: -0.5, ymax: 6.6, xstep: 0.5, ystep: 1 });
  const n = 4;
  const w = 2 / n;
  for (let k = 0; k < n; k += 1) strip(p, k * w, (k + 1) * w, square((k + 1) * w), 'fill:none;stroke:var(--ink-soft);stroke-width:2.5;stroke-dasharray:7 5');
  for (let k = 0; k < n; k += 1) strip(p, k * w, (k + 1) * w, square(k * w));
  p.curve(square);
  p.text(0.1, 6.0, 'dashed: right rectangles (over)', { cls: 'small', anchor: 'start' });
  p.text(0.1, 5.3, 'filled: left rectangles (under)', { cls: 'alt small', anchor: 'start' });
  return p.svg(opts('left-and-right-rectangles', 'Left and right rectangles', 'The curve y equals x squared from 0 to 2, which only rises, with four strips. The left rectangles, filled, take the height of the curve at the left edge of each strip, so they lie under the curve. The right rectangles, drawn with dashed outlines, take the height at the right edge, so they stand over the curve. The area is between the two totals.'));
}

function errorOfAnEstimate() {
  const chord = (x) => (x <= 1 ? x : 3 * x - 2);
  const p = graph({ xmin: -0.4, xmax: 2.6, ymin: -0.8, ymax: 5, xstep: 0.5, ystep: 1 });
  p.raw(`<polygon class="shade" style="fill-opacity:.7" points="${[[0, 0], [1, 1], [2, 4], [2, 0]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ')}"/>`);
  p.shade(chord, square, 0, 2, { cls: 'shade-hatch' });
  p.line(0, 0, 1, 1, { cls: 'line' }).line(1, 1, 2, 4, { cls: 'line' }).line(1, 0, 1, 1, { cls: 'guide' }).line(2, 0, 2, 4, { cls: 'guide' });
  p.curve(square);
  p.text(0.1, 4.6, 'estimate 3 \u2212 exact 8/3', { cls: 'small', anchor: 'start' });
  p.text(0.1, 3.85, 'error = +1/3: too big', { cls: 'alt small', anchor: 'start' });
  p.text(0.1, 3.1, 'striped sliver = error', { cls: 'small', anchor: 'start' });
  return p.svg(opts('error-of-an-estimate', 'The error of an estimate', 'The curve y equals x squared from 0 to 2 with the trapezium rule, two strips, drawn over it. The two straight chords lie above the curve, so the trapezia are a little too big. The small gap between the chords and the curve is shaded with stripes: it is the error, an over-estimate. The estimate is 3, the exact area is 8 over 3, and the error is plus one third.'));
}

function gradientTest() {
  const g = (x) => 1 + 1 / x;
  const slope = -1 / (GOLDEN * GOLDEN);
  const p = equal({ xmin: -0.3, xmax: 4.3, cy: 1.9, xstep: 1, ystep: 1 });
  p.line(-0.3, -0.3, 4.3, 4.3, { cls: 'guide-dot' });
  p.curve(g, { from: 0.3 });
  p.line(0.9, GOLDEN - (0.9 - GOLDEN), 1.9, GOLDEN - (1.9 - GOLDEN), { cls: 'curve-c' });
  p.line(0.8, GOLDEN + slope * (0.8 - GOLDEN), 2.6, GOLDEN + slope * (2.6 - GOLDEN), { cls: 'tangent' });
  p.point(GOLDEN, GOLDEN);
  p.text(3.75, 3.2, 'y = x', { cls: 'small', anchor: 'start' });
  p.text(4.25, 1.05, 'tangent: gradient \u22120.38', { cls: 'tangent-t small', anchor: 'end' });
  p.text(4.25, 0.7, 'dotted: gradient \u22121', { cls: 'tangent-t small', anchor: 'end' });
  return p.svg(opts('gradient-test', 'The gradient test', 'The curve y equals 1 plus 1 over x, which falls as x increases, and the dotted straight line y equals x, which rises. They cross at a marked point where x is about 1.618. A tangent to the curve there has gradient about minus 0.38. For comparison a dotted line of gradient minus 1 is drawn through the same point. The tangent is flatter than that line, so its gradient lies between minus 1 and 1 and the iteration converges.'));
}

function iterationRearrangement() {
  const p = equal({ xmin: -0.3, xmax: 4.3, cy: 1.9, xstep: 1, ystep: 1 });
  p.line(-0.3, -0.3, 4.3, 4.3, { cls: 'guide-dot' });
  p.curve((x) => Math.sqrt(x + 1), { from: -0.3 });
  p.curve((x) => 1 + 1 / x, { from: 0.3, cls: 'curve-b' });
  p.point(GOLDEN, GOLDEN, { label: 'root 1.618', dx: 16, dy: 50, anchor: 'start' });
  p.text(3.75, 3.2, 'y = x', { cls: 'small', anchor: 'start' });
  p.text(4.25, 2.55, 'y = \u221a(x + 1)', { cls: 'alt small', anchor: 'end' });
  p.text(0.8, 2.9, 'y = 1 + 1/x', { cls: 'small', anchor: 'start' });
  return p.svg(opts('iteration-rearrangement', 'Two rearrangements of the same equation', 'The dotted line y equals x and two curves: y equals the square root of x plus 1 (solid) and y equals 1 plus 1 over x (dashed). Both come from rearranging x squared minus x minus 1 equals 0, and both meet the line y equals x at the same marked point, x about 1.618, which is the root. Each rearrangement gives a different iterative formula for the same root.'));
}

export const FIGS = {
  'continuous-function': continuousFigure(),
  'jump-discontinuity': jumpFigure(),
  'table-of-values': tableOfValues(),
  'rearrange-to-zero': rearrangeToZero(),
  iteration: iterationChain(),
  'iterative-formula': iterativeFormula(),
  'starting-value': startingValue(),
  'left-and-right-rectangles': leftRight(),
  'error-of-an-estimate': errorOfAnEstimate(),
  'gradient-test': gradientTest(),
  'iteration-rearrangement': iterationRearrangement(),
};
