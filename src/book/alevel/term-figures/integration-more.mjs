// More pictures for integration glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/integration.mjs. Every graph is drawn from its function with graph(); strips and rectangles
// are computed from the function too (heights are f at the left or right edge), so the sums printed in the notes are exact.
import { clearGraph as graph, graph as plainGraph, opts, unoutlined } from './draw.mjs';
import { HATCH_STROKE } from '../figure-lib.mjs';

const PI = Math.PI;
const square = (x) => x * x;

/** A rectangle on the plane `p` from (x1, 0) to (x2, height), as a strip with an outline. */
function strip(p, x1, x2, height, style = '') {
  const pts = [[x1, 0], [x2, 0], [x2, height], [x1, height]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ');
  return p.raw(`<polygon class="shade strip"${style ? ` style="${style}"` : ''} points="${pts}"/>`);
}

const piTicks = (x) => {
  const k = Math.round(x / (PI / 2));
  if (k === 0) return '0';
  if (k % 2 === 0) return `${k / 2 === 1 ? '' : k / 2}\u03c0`;
  return `${k === 1 ? '' : k}\u03c0/2`;
};

function integralFigure() {
  const f = (x) => 2 * x;
  // The line runs through the origin, so no "O" is written there.
  const p = graph({ xmin: -0.5, xmax: 3.9, ymin: -1, ymax: 10, xstep: 1, ystep: 2, height: 440, bottom: 90, origin: false });
  p.shade(f, () => 0, 1, 3);
  p.curve(f);
  // the limits start at the axis, so they do not run through the numbers below it
  p.line(1, 0, 1, 10, { cls: 'guide' }).line(3, 0, 3, 10, { cls: 'guide' });
  p.text(2.06, 0.8, 'integral = 8', { cls: 'alt' });
  p.text(2.5, 6, 'y = 2x', { cls: 'alt', anchor: 'end' });
  p.note(260, 414, 'from x = 1 to x = 3', { cls: 'small', anchor: 'middle' });
  return unoutlined(p.svg(opts('integral', 'An integral as an area', 'The straight line y equals 2x. The region under it and above the x-axis, between x equals 1 and x equals 3, is shaded. The value of the integral of 2x from 1 to 3 is the area of this region, which is 8.')));
}

function antiderivativeFigure() {
  const p = graph({ xmin: -1.6, xmax: 1.9, ymin: -5, ymax: 11, xstep: 1, ystep: 2 });
  p.curve((x) => x ** 3);
  p.curve((x) => 3 * x * x, { cls: 'curve-b' });
  p.line(0.3, 1 + 3 * -0.7, 1.7, 1 + 3 * 0.7, { cls: 'tangent' });
  p.point(1, 1).point(1, 3);
  p.text(1.0, 1, 'gradient 3', { cls: 'small tangent-t', anchor: 'start', dx: 14, dy: 38 });
  p.text(1, 3, 'height 3', { cls: 'small', anchor: 'end', dx: -12, dy: -8 });
  p.text(-0.45, -4.1, 'F(x) = x^3', { cls: 'alt', anchor: 'end' });
  p.text(-1.55, 10.2, 'f(x) = 3x^2', { cls: 'small', anchor: 'start' }).text(-1.55, 8.8, '(dashed)', { cls: 'small', anchor: 'start' });
  return p.svg(opts('antiderivative', 'An antiderivative and the function it comes from', 'The solid curve y equals x cubed and the dashed curve y equals 3 x squared. At x equals 1 a tangent is drawn to the cubic, with gradient 3, and a point is marked on the dashed curve at height 3. The gradient of the cubic at each point equals the height of the dashed curve there, so x cubed is an antiderivative of 3 x squared.'));
}

/** The curves y = x^2 + c; `solid` is the one drawn in full, the rest dotted. */
function family(id, title, desc, { cs, solid, notes, factory = graph }) {
  const p = factory({ xmin: -2.4, xmax: 2.6, ymin: -1, ymax: 11, xstep: 1, ystep: 2 });
  for (const c of cs) p.curve((x) => x * x + c, { cls: c === solid ? 'curve' : 'curve-c' });
  notes(p);
  return p.svg(opts(id, title, desc));
}

function stripFigure() {
  const p = graph({ xmin: -0.5, xmax: 3.5, ymin: -1, ymax: 11, xstep: 1, ystep: 2 });
  p.curve(square);
  strip(p, 2, 2.4, square(2));
  p.text(2.2, 0, 'width', { cls: 'small', dy: 62 });
  p.text(2.4, 1.8, 'height y', { cls: 'small alt', anchor: 'start', dx: 14 });
  p.text(0.2, 9.5, 'y = x^2', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('strip', 'A strip', 'The curve y equals x squared with one thin rectangle, a strip, standing on the x-axis from x equals 2 to x equals 2.4. Its height reaches up to the curve, labelled height y, and its small width is labelled below the axis. Many such strips side by side build up the area under the curve.'));
}

function sums(id, title, desc, { upper }) {
  const p = graph({ xmin: -0.4, xmax: 2.6, ymin: -0.5, ymax: 5.8, xstep: 0.5, ystep: 1 });
  const n = 4;
  const w = 2 / n;
  for (let k = 0; k < n; k += 1) strip(p, k * w, (k + 1) * w, square(upper ? (k + 1) * w : k * w));
  p.curve(square);
  p.text(0.1, 5.3, upper ? 'upper sum = 3.75' : 'lower sum = 1.75', { cls: 'alt', anchor: 'start' });
  p.text(0.1, 4.6, 'exact area = 8/3 \u2248 2.67', { cls: 'small', anchor: 'start' });
  return p.svg(opts(id, title, desc));
}

function integratingInY() {
  // The grid starts at the y-axis, and y = 1 and y = 4 are named on their lines, so the axis leaves those numbers out.
  const p = graph({ xmin: 0, xmax: 3, ymin: -0.5, ymax: 5, xstep: 1, ystep: 1, height: 400, origin: false, ytickFormat: (v) => (v === 1 || v === 4 ? '' : String(v)) });
  const pts = [];
  for (let k = 0; k <= 60; k += 1) { const y = 1 + (3 * k) / 60; pts.push([Math.sqrt(y), y]); }
  pts.push([0, 4], [0, 1]);
  p.raw(`<polygon class="shade" points="${pts.map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ')}"/>`);
  p.curve((x) => x * x, { from: 0 });
  p.raw(`<polygon class="shade strip" points="${[[0, 2], [Math.SQRT2, 2], [Math.SQRT2, 2.3], [0, 2.3]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ')}"/>`);
  p.hline(1).hline(4);
  p.text(1.82, 2.6, 'x = \u221ay', { cls: 'alt', anchor: 'start' });
  p.text(0.07, 2.55, 'one thin strip', { cls: 'small', anchor: 'start' });
  p.text(2.95, 4, 'y = 4', { cls: 'small', anchor: 'end', dy: -10 }).text(2.95, 1, 'y = 1', { cls: 'small', anchor: 'end', dy: -10 });
  return p.svg(opts('integrating-in-y', 'Integrating in y: horizontal strips', 'The region between the y-axis and the curve y equals x squared, for x at least 0, from the line y equals 1 up to the line y equals 4, is shaded. The curve is also x equals the square root of y. One thin horizontal strip is picked out, running from the y-axis across to the curve, where x equals the square root of y. Adding up strips like this, with dy, gives the area.'));
}

function fundamentalTheorem() {
  const p = graph({ xmin: -0.5, xmax: 3.2, ymin: -1, ymax: 7, xstep: 1, ystep: 2, height: 460, bottom: 100 });
  p.shade(square, () => 0, 0, 2);
  // the thin strip is striped with drawn lines: a pattern fill is blank in a term's pop-up
  p.shade(square, () => 0, 2, 2.3, { cls: 'shade strip' });
  for (let low = 0.15; low <= 3.9; low += 0.55) p.raw(`<line x1="${p.X(2).toFixed(1)}" y1="${p.Y(low).toFixed(1)}" x2="${p.X(2.3).toFixed(1)}" y2="${p.Y(low + 0.55).toFixed(1)}" style="stroke:${HATCH_STROKE};stroke-width:3"/>`);
  p.curve(square);
  p.line(2, 0, 2, 7, { cls: 'guide' });
  p.text(1.55, 0.55, 'A(x)', { cls: 'alt big' });
  p.text(0.2, 5.6, "A'(x) = f(x)", { cls: 'alt', anchor: 'start' });
  p.note(260, 424, 'striped strip: area \u2248 f(x) \u00d7 width', { cls: 'small', anchor: 'middle' });
  return unoutlined(p.svg(opts('fundamental-theorem-of-calculus', 'The area function and the fundamental theorem', 'The curve y equals x squared. The area under it from 0 up to a point x, here x equals 2, is shaded and labelled A of x. A thin striped strip is added just to the right of that point. Its area is about the height f of x times its width, so the area grows at a rate equal to f of x: the derivative of A is f. This links integrating and differentiating.')));
}

function slopeField() {
  const p = graph({ xmin: -3, xmax: 3, ymin: -3, ymax: 4, xstep: 1, ystep: 1 });
  const sx = p.X(1) - p.X(0);
  const sy = p.Y(0) - p.Y(1);
  let field = '';
  for (let x = -2.5; x <= 2.5; x += 0.5) {
    for (let y = -2.5; y <= 3.5; y += 0.5) {
      const slope = x - y;
      const px = sx;
      const py = -slope * sy;
      const len = Math.hypot(px, py);
      const dx = (px / len) * 11;
      const dy = (py / len) * 11;
      field += `<line class="guide" style="stroke-dasharray:none;stroke-width:3" x1="${(p.X(x) - dx).toFixed(1)}" y1="${(p.Y(y) - dy).toFixed(1)}" x2="${(p.X(x) + dx).toFixed(1)}" y2="${(p.Y(y) + dy).toFixed(1)}"/>`;
    }
  }
  p.raw(field);
  p.curve((x) => x - 1 + 2 * Math.exp(-x));
  p.point(0, 1);
  p.text(2.85, 3.6, 'dy/dx = x - y', { cls: 'alt', anchor: 'end' });
  return p.svg(opts('differential-equation', 'A differential equation as a field of slopes', 'A grid of short line segments, each showing the gradient that the differential equation dy by dx equals x minus y demands at that point. A solid curve through the marked point (0, 1) follows these gradients everywhere: at each point it runs along the little segment there. Solving the equation means finding the curves that do this.'));
}

function constantSolution() {
  const p = graph({ xmin: -1, xmax: 15, ymin: -10, ymax: 100, xstep: 3, ystep: 20, xlabel: 't', ylabel: 'V' });
  for (const v0 of [0, 20, 60, 80]) p.curve((t) => 40 + (v0 - 40) * Math.exp(-0.2 * t), { from: 0, to: 15 });
  p.line(0, 40, 15, 40, { cls: 'tangent' });
  p.text(14.8, 18, 'red line: V = 40, the constant solution', { cls: 'tangent-t small', anchor: 'end' });
  p.text(14.8, 94, 'every other solution closes in on 40', { cls: 'small', anchor: 'end' });
  return p.svg(opts('constant-solution', 'A constant solution', 'Four curves for V against t, each starting at a different value and all moving towards the same level. A red horizontal line at V equals 40 is the constant solution: it never changes, because the rate dV by dt is 0 there. The other curves, starting above or below, get closer and closer to this line as t grows.'));
}

function integralOfReciprocal() {
  const p = graph({ xmin: -0.4, xmax: 4.4, ymin: -0.6, ymax: 4, xstep: 1, ystep: 1 });
  p.shade((x) => 1 / x, () => 0, 1, 3);
  p.curve((x) => 1 / x, { from: 0.25 });
  p.vline(1).vline(3);
  p.text(3.1, 1.9, 'shaded area', { cls: 'alt small', anchor: 'start' }).text(3.1, 1.4, '= ln 3 \u2248 1.10', { cls: 'alt small', anchor: 'start' });
  p.text(3.1, 2.8, 'y = 1/x', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('integral-of-reciprocal', 'The area under 1 over x is a logarithm', 'The curve y equals 1 over x for x from 0.25 upwards. The area under it between x equals 1 and x equals 3 is shaded and labelled ln 3, about 1.10: the integral of 1 over x is the natural logarithm of x.'));
}

function integralOfSine() {
  const p = graph({ xmin: -0.5, xmax: 2 * PI + 0.5, ymin: -1.5, ymax: 1.5, xstep: PI / 2, ystep: 0.5, xtickFormat: piTicks });
  p.shade(Math.sin, () => 0, 0, PI);
  p.curve(Math.sin, { from: 0, to: 2 * PI });
  p.text(PI / 2, 0.35, 'area = 2', { cls: 'alt' });
  p.text(4.7, 1.2, 'y = sin(x)', { cls: 'alt' });
  return p.svg(opts('integral-of-sine-cosine', 'The area under one arch of sine', 'The curve y equals sin(x) from 0 to 2 pi. The first arch, above the x-axis from 0 to pi, is shaded and labelled area equals 2. This is the value of the integral of sin(x) from 0 to pi, found from minus cos(x).'));
}

function limitsFigure() {
  const f = (x) => 2 * x;
  const p = graph({ xmin: -0.5, xmax: 5, ymin: -3.5, ymax: 11, xstep: 1, ystep: 2 });
  p.shade(f, () => 0, 1, 3);
  p.curve(f);
  p.vline(1).vline(3);
  p.text(1, 0, 'lower limit', { cls: 'small alt', dy: 62 }).text(1, 0, 'x = 1', { cls: 'small alt', dy: 88 });
  p.text(3, 0, 'upper limit', { cls: 'small alt', dy: 62 }).text(3, 0, 'x = 3', { cls: 'small alt', dy: 88 });
  return p.svg(opts('limits-of-integration', 'The limits of an integral', 'The line y equals 2x with the area under it shaded between two dashed vertical lines. The line at x equals 1 is labelled lower limit and the line at x equals 3 is labelled upper limit: they are where the integration starts and stops.'));
}

function integrandFigure() {
  const f = (x) => 3 * x * x + 1;
  const p = graph({ xmin: -0.5, xmax: 2.7, ymin: -1.5, ymax: 15, xstep: 1, ystep: 3, height: 450 });
  p.shade(f, () => 0, 0, 2);
  p.curve(f);
  // from the axis up, so it does not run through the 2 below it
  p.line(2, 0, 2, 15, { cls: 'guide' });
  p.text(1.5, 11.6, 'integrand:', { cls: 'alt', anchor: 'end' }).text(1.5, 9.9, '3x\u00b2 + 1', { cls: 'alt', anchor: 'end' });
  p.text(1.45, 1.6, 'area = 10', { cls: 'alt' });
  return unoutlined(p.svg(opts('integrand', 'The integrand is the curve you integrate', 'The curve y equals 3 x squared plus 1, labelled integrand, with the area under it from x equals 0 to x equals 2 shaded. The integrand is the function drawn as the curve. Integrating it from 0 to 2 gives the shaded area, which is 10.')));
}

export const FIGS = {
  integral: integralFigure(),
  antiderivative: antiderivativeFigure(),
  // Drawn as before #861, without outlined labels: the outlines cut its lines.
  'constant-of-integration': family('constant-of-integration', 'The constant of integration moves the curve up or down', 'Three copies of the parabola y equals x squared plus c, for c equal to 0, 2 and 4. They are the same shape but each sits higher than the one before by the difference in c. The dotted curves are labelled c equals 0 and 2, and the solid curve, c equals 4, passes through the marked point (1, 5).', {
    cs: [0, 2, 4], solid: 4, factory: plainGraph,
    notes: (p) => { p.text(1.2, 0.5, 'c = 0', { cls: 'small', anchor: 'start' }).text(0.15, 1.25, 'c = 2', { cls: 'small', anchor: 'start' }).text(0.15, 3.25, 'c = 4', { cls: 'alt small', anchor: 'start' }); p.point(1, 5, { label: '(1, 5)', dx: 14, dy: 30, anchor: 'start' }); p.text(-2.35, 9.8, 'y = x^2 + c', { cls: 'alt', anchor: 'start' }); },
  }),
  'general-solution': family('general-solution', 'A general solution is a whole family of curves', 'A family of parabolas y equals x squared plus c for c equal to minus 2, 0, 2 and 4, all with the same shape, one above the other. The solid curve is c equals 0 and the dotted ones are other values of c. The general solution, with its constant c, stands for all of them at once.', {
    cs: [-2, 0, 2, 4], solid: 0,
    notes: (p) => { p.text(-2.35, 10, 'y = x^2 + c', { cls: 'alt', anchor: 'start' }); p.text(0.25, 8.2, 'one curve', { cls: 'small', anchor: 'start' }).text(0.25, 7.4, 'for every c', { cls: 'small', anchor: 'start' }); },
  }),
  // Drawn as before #861, without outlined labels: the outlines cut its lines.
  'initial-condition': family('initial-condition', 'An initial condition picks one curve from the family', 'The family of parabolas y equals x squared plus c, with the curves for c equal to 0 and 2 dotted. The solid curve, c equals 4, is the only one that passes through the marked point (1, 5). Knowing that y is 5 when x is 1 picks out this one curve.', {
    cs: [0, 2, 4], solid: 4, factory: plainGraph,
    notes: (p) => { p.point(1, 5, { label: '(1, 5)', dx: 14, dy: 30, anchor: 'start' }); p.text(-2.35, 10, 'y = x^2 + 4', { cls: 'alt', anchor: 'start' }); p.text(0.25, 8.2, 'the curve', { cls: 'small', anchor: 'start' }).text(0.25, 7.4, 'through (1, 5)', { cls: 'small', anchor: 'start' }); },
  }),
  strip: stripFigure(),
  'lower-sum': sums('lower-sum', 'A lower sum', 'The curve y equals x squared from 0 to 2 with four strips. Each strip has the height of the curve at its left edge, so every strip sits under the curve. Their total area, the lower sum, is 1.75, which is less than the exact area, 8 over 3.', { upper: false }),
  'upper-sum': sums('upper-sum', 'An upper sum', 'The curve y equals x squared from 0 to 2 with four strips. Each strip has the height of the curve at its right edge, so every strip reaches over the curve. Their total area, the upper sum, is 3.75, which is more than the exact area, 8 over 3.', { upper: true }),
  'integrating-in-y': integratingInY(),
  'fundamental-theorem-of-calculus': fundamentalTheorem(),
  'differential-equation': slopeField(),
  'constant-solution': constantSolution(),
  'integral-of-reciprocal': integralOfReciprocal(),
  'integral-of-sine-cosine': integralOfSine(),
  'limits-of-integration': limitsFigure(),
  integrand: integrandFigure(),
};
