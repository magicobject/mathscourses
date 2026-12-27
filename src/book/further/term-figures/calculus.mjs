// Pictures for the Further Pure calculus glossary terms (strand fp-calculus): { '<term id>': '<svg ...>' }.
// Keys are ids in ../glossary/calculus.mjs. Graphs are drawn from their functions with the A-level helpers (graph(), equal());
// pictures that are not graphs (a ring, a triangle) are drawn in pixels with frame(). Every number printed on a picture is
// computed from the same function that draws it. Source is plain ASCII: Greek letters and signs are built with fromCharCode.
import { graph, equal, frame, opts, text, seg, ring, poly, arrow, garrow, TINT } from '../../alevel/term-figures/draw.mjs';
import { withoutOriginLabel, unlabelledMinusOne } from './tick-labels.mjs';

const PI_SIGN = String.fromCharCode(0x3c0);
const THETA = String.fromCharCode(0x3b8);
const DELTA = String.fromCharCode(0x3b4);
const ROOT = String.fromCharCode(0x221a);
const LE = String.fromCharCode(0x2264);
const TO = String.fromCharCode(0x2192);
const PI = Math.PI;

const round = (n, places) => (Math.round(n * 10 ** places) / 10 ** places).toString();

/** A closed polygon on the plane `p` through points given in graph coordinates. */
const gpoly = (p, points, o) => p.raw(poly(points.map(([x, y]) => [p.X(x), p.Y(y)]), o));

/** An ellipse on the plane `p`, centre (cx, cy) in graph coordinates, half-widths rx and ry in graph units. */
const gellipse = (p, cx, cy, rx, ry, cls = 'line', from = 0, to = 2 * PI) => p.parametric((t) => cx + rx * Math.cos(t), (t) => cy + ry * Math.sin(t), from, to, { cls });

// ---------- Maclaurin series ----------

function maclaurinSeries() {
  const p = graph({ xmin: -4.2, xmax: 4.2, ymin: -2.6, ymax: 2.9, xstep: 1, ystep: 1, tickLabels: false });
  p.curve(Math.cos);
  p.curve((x) => 1 - (x * x) / 2, { cls: 'curve-b' });
  p.curve((x) => 1 - (x * x) / 2 + x ** 4 / 24, { cls: 'curve-c' });
  p.text(0, 2.3, 'y = cos x (solid)', { cls: 'alt' });
  p.text(0, 1.3, '1 - x^2/2 (dashed)', { cls: 'small' });
  p.text(0, -2.3, 'adding x^4/24: dotted', { cls: 'small tangent-t' });
  return p.svg(opts('maclaurin-series', 'Maclaurin polynomials copying cos x', 'The solid curve y equals cos x. A dashed parabola, 1 minus x squared over 2, and a dotted curve, which also adds x to the power 4 over 24, both lie on top of it near x equals 0. Further from 0 they peel away from the curve, the dashed one first. Each extra term of the Maclaurin series makes the copy good over a wider stretch.'));
}

function rangeOfValidity() {
  const p = graph({ xmin: -1.4, xmax: 2.6, ymin: -2.6, ymax: 3.2, xstep: 1, ystep: 1 });
  const partial = (terms) => (x) => { let s = 0; for (let r = 1; r <= terms; r += 1) s += ((-1) ** (r + 1) * x ** r) / r; return s; };
  p.curve((x) => Math.log(1 + x), { from: -0.97 });
  p.curve(partial(5), { cls: 'curve-b', from: -1 });
  p.curve(partial(6), { cls: 'curve-c', from: -1 });
  p.raw(`<line class="curve" x1="${p.X(-1)}" y1="${p.Y(0)}" x2="${p.X(1)}" y2="${p.Y(0)}" style="stroke-width:10"/>`);
  p.point(1, 0).point(-1, 0, { open: true });
  p.vline(1);
  p.text(2.55, 0.6, 'ln(1 + x)', { cls: 'alt', anchor: 'end' });
  p.text(0.12, -1.5, 'valid for', { cls: 'small', anchor: 'start' });
  p.text(0.12, -2.35, `-1 < x ${LE} 1`, { cls: 'small', anchor: 'start' });
  p.text(1.85, 2.8, '5 terms', { cls: 'small', anchor: 'middle' });
  p.text(1.85, -2.35, '6 terms', { cls: 'small tangent-t', anchor: 'middle' });
  return withoutOriginLabel(p.svg(opts('range-of-validity', 'The range of validity of the series of ln(1 + x)', 'The solid curve y equals ln of 1 plus x, with the sums of the first 5 terms (dashed) and the first 6 terms (dotted) of its series. A thick bar on the x-axis runs from just after minus 1 (an open dot) up to 1 (a filled dot): the range of validity. Inside it the sums lie close to the curve. To the right of the dashed line at x equals 1 the two sums swing apart, one shooting up and the other down, away from the curve.')));
}

// ---------- Taylor series and limits ----------

function taylorPolynomial() {
  const p = graph({ xmin: -0.5, xmax: 10.5, ymin: -0.6, ymax: 4.4, xstep: 1, ystep: 1 });
  p.curve(Math.sqrt, { from: 0 });
  p.curve((x) => 2 + (x - 4) / 4, { cls: 'tangent', from: 0 });
  p.curve((x) => 2 + (x - 4) / 4 - (x - 4) ** 2 / 64, { cls: 'curve-b', from: 0 });
  p.point(4, 2, { label: '(4, 2)', dx: -14, dy: -18, anchor: 'end' });
  p.text(9.9, 2.75, `y = ${ROOT}x`, { cls: 'alt', anchor: 'end', dy: 34 });
  p.text(10.2, 3.9, 'degree 1', { cls: 'small tangent-t', anchor: 'end' });
  p.text(6.2, 1.0, 'degree 2 (dashed)', { cls: 'small', anchor: 'start', dx: -20 });
  return p.svg(opts('taylor-polynomial', 'Taylor polynomials of the square root of x about x = 4', 'The solid curve y equals the square root of x, with a marked point at (4, 2). The degree 1 Taylor polynomial about x equals 4 is a straight red line, the tangent at that point. The degree 2 Taylor polynomial is a dashed curve that bends with the square root curve and stays close to it over a wider stretch on each side of 4. Far from 4 both pull away from the curve.'));
}

function standardLimits() {
  const p = graph({ xmin: -10, xmax: 10, ymin: -0.45, ymax: 1.35, xstep: 2, ystep: 0.5, tickLabels: false });
  p.curve((x) => (Math.abs(x) < 1e-9 ? NaN : Math.sin(x) / x), { samples: 401 });
  p.hline(1);
  p.point(0, 1, { open: true });
  p.text(0.6, 1.0, 'tends to 1', { cls: 'small', anchor: 'start', dy: -16 });
  p.text(9.8, 0.62, 'y = (sin x) / x', { cls: 'alt', anchor: 'end' });
  return p.svg(opts('standard-limits', 'The graph of sin x divided by x', 'The curve y equals sin x divided by x, in radians, for x from minus 10 to 10. It is a wave whose bumps die away on both sides. At x equals 0 the formula gives 0 over 0, so there is an open circle there, at height 1 on a dashed horizontal line: as x tends to 0 from either side, the curve tends to 1.'));
}

function lhopitalRule() {
  const p = graph({ xmin: -0.2, xmax: 2.6, ymin: -1.5, ymax: 2.2, xstep: 0.5, ystep: 0.5, tickLabels: false });
  const f = (x) => 2 * Math.log(x);
  const g = (x) => Math.exp(x - 1) - 1;
  p.curve(f, { from: 0.3 });
  p.curve(g, { cls: 'curve-b' });
  p.line(0.45, -1.1, 1.55, 1.1, { cls: 'tangent' });
  p.point(1, 0);
  p.text(1, 0, 'a', { cls: 'alt', dx: 14, dy: 30 });
  p.text(2.5, f(2.5), 'f', { cls: 'alt', anchor: 'end', dy: -14 });
  p.text(1.95, 2.0, 'g (dashed)', { cls: 'small', anchor: 'end' });
  p.text(1.55, 1.1, "gradient f'(a)", { cls: 'small tangent-t', anchor: 'end', dx: -12, dy: -6 });
  p.text(2.55, -0.85, 'near a, f/g is', { cls: 'small', anchor: 'end' });
  p.text(2.55, -1.35, "close to f'(a)/g'(a)", { cls: 'small', anchor: 'end' });
  return p.svg(opts('lhopital-rule', "The idea behind l'Hopital's rule", "Two curves, a solid f and a dashed g, both pass through the point x equals a on the x-axis, so f(a) and g(a) are both 0. The tangent to f at that point is drawn in red. Close to a, each curve is almost its tangent, so f(x) divided by g(x) is almost the ratio of the two gradients, f'(a) divided by g'(a)."));
}

// ---------- Improper integrals and mean value ----------

function improperIntegral() {
  const p = graph({ xmin: -0.4, xmax: 6.6, ymin: -0.25, ymax: 1.3, xstep: 1, ystep: 0.5 });
  const f = (x) => Math.exp(-x);
  const t = 2.5;
  p.shade(f, () => 0, 0, t);
  p.shade(f, () => 0, t, 6.6, { cls: 'shade-hatch' });
  p.curve(f);
  p.vline(t);
  p.text(t, 0, 't', { cls: 'alt', dy: 34 });
  p.text(0.3, 1.1, 'y = e^(-x)', { cls: 'alt', anchor: 'start' });
  p.text(3.1, 0.62, `let t ${TO} infinity`, { cls: 'small', anchor: 'start' });
  garrow(p, 3.2, 0.42, 5.6, 0.42, { colour: 'ink', width: 3 });
  return p.svg(opts('improper-integral', 'An integral that runs to infinity', 'The curve y equals e to the minus x, falling towards the x-axis but never reaching it. The region under it from x equals 0 up to a dashed line at x equals t is shaded: that is an ordinary integral. The region beyond t is hatched and goes on for ever to the right. An arrow pointing right says let t tend to infinity: the improper integral is the limit of the shaded area as t grows.'));
}

function oneSidedLimit() {
  const p = graph({ xmin: -0.3, xmax: 1.7, ymin: -0.55, ymax: 0.9, xstep: 0.5, ystep: 0.25 });
  p.curve((x) => x * Math.log(x), { from: 0.0005 });
  p.point(0, 0, { open: true });
  garrow(p, 1.0, -0.42, 0.12, -0.42, { colour: 'strand', width: 4 });
  p.text(0.56, -0.42, `x ${TO} 0+`, { cls: 'alt', dy: 32 });
  p.text(1.0, 0.25, 'y = x ln x', { cls: 'alt', anchor: 'end' });
  p.text(0.1, 0.78, 'ln x undefined', { cls: 'small', anchor: 'start' });
  p.text(0.1, 0.62, `for x ${LE} 0`, { cls: 'small', anchor: 'start' });
  return p.svg(opts('one-sided-limit', 'A limit from one side', 'The curve y equals x ln x, drawn only for positive x, because ln x is not defined for x less than or equal to 0. Near the origin it dips below the axis and then climbs back up towards an open circle at the origin. An arrow along the bottom points left towards 0, labelled x tends to 0 plus: x comes down to 0 through positive numbers only.'));
}

function orderOfGrowth() {
  const p = graph({ xmin: -0.3, xmax: 5.3, ymin: -1.4, ymax: 13, xstep: 1, ystep: 2 });
  p.curve(Math.exp);
  p.curve((x) => x * x, { cls: 'curve-b' });
  p.curve(Math.log, { cls: 'curve-c', from: 0.25 });
  p.text(2.25, 11.5, 'y = e^x', { cls: 'alt', anchor: 'end' });
  p.text(4.0, 8.0, 'y = x^2', { cls: '', anchor: 'start' });
  p.text(5.2, 2.6, 'y = ln x', { cls: 'small tangent-t', anchor: 'end' });
  return p.svg(opts('order-of-growth', 'An exponential, a power and a logarithm', 'Three curves for x from 0 to 5: the solid curve y equals e to the x shoots up fastest, the dashed curve y equals x squared rises more slowly, and the dotted curve y equals ln x creeps up slowest of all. As x tends to infinity the exponential grows faster than any power, and any positive power grows faster than the logarithm.'));
}

function meanValue() {
  const p = graph({ xmin: -0.3, xmax: 5.2, ymin: -0.3, ymax: 2.6, xstep: 1, ystep: 0.5 });
  const mean = 14 / 9;
  p.shade(Math.sqrt, () => 0, 1, 4);
  p.curve(Math.sqrt, { from: 0 });
  gpoly(p, [[1, 0], [4, 0], [4, mean], [1, mean]], { cls: 'tangent' });
  p.text(4.1, mean, 'mean value', { cls: 'small tangent-t', anchor: 'start', dy: -8 });
  p.text(4.1, mean, `= 14/9`, { cls: 'small tangent-t', anchor: 'start', dy: 18 });
  p.text(0.2, 2.35, `y = ${ROOT}x`, { cls: 'alt', anchor: 'start' });
  p.text(2.5, 0.6, 'same area', { cls: 'small' });
  return p.svg(opts('mean-value-of-function', 'The mean value of a function as the height of a rectangle', 'The curve y equals the square root of x. The region under it from x equals 1 to x equals 4 is shaded. A red rectangle on the same base, from 1 to 4, has height 14 over 9, about 1.56, chosen so that its area equals the shaded area. Its height is the mean value of the square root of x over that interval.'));
}

// ---------- Volumes of revolution ----------

function solidOfRevolution() {
  const p = equal({ xmin: -0.8, xmax: 5.6, cy: 0, ticks: false, grid: false });
  p.shade(Math.sqrt, () => 0, 0, 4);
  p.curve(Math.sqrt, { from: 0, to: 4 });
  p.curve((x) => -Math.sqrt(x), { cls: 'curve-b', from: 0, to: 4 });
  gellipse(p, 4, 0, 0.35, 2);
  gellipse(p, 2, 0, 0.25, Math.SQRT2, 'guide');
  const turn = (t) => [4.85 + 0.18 * Math.cos(t), 0.55 * Math.sin(t)];
  p.parametric((t) => turn(t)[0], (t) => turn(t)[1], -2.4, 2.0, { cls: 'line' });
  garrow(p, ...turn(2.0), ...turn(2.9), { colour: 'ink', width: 3 });
  p.text(5.12, 0, 'axis', { cls: 'small', anchor: 'start', dy: 34 });
  p.text(1.2, 1.6, 'region', { cls: 'small alt', anchor: 'middle', dy: -16 });
  return p.svg(opts('solid-of-revolution', 'A solid of revolution', 'A flat shaded region under the curve y equals the square root of x, from x equals 0 to x equals 4, above the x-axis. Its mirror image below the axis is dashed, and ellipses at x equals 2 and x equals 4 show the circles it sweeps out. A curved arrow round the x-axis, labelled axis, shows the region being turned through a full turn. The result is a solid shaped like a bowl lying on its side.'));
}

function discSlice() {
  const p = equal({ xmin: -0.6, xmax: 6.6, cy: 0, ticks: false, grid: false });
  const f = (x) => 1 + 0.03 * x * x;
  const a = 2.4;
  const w = 0.35;
  p.curve(f, { from: 0, to: 4.4 });
  p.curve((x) => -f(x), { cls: 'curve-b', from: 0, to: 4.4 });
  gpoly(p, [[a, -f(a)], [a + w, -f(a + w)], [a + w, f(a + w)], [a, f(a)]], { cls: 'line', fill: TINT });
  gellipse(p, a + w, 0, 0.22, f(a + w), 'line');
  gellipse(p, a, 0, 0.22, f(a), 'line', PI / 2, 3 * PI / 2);
  p.raw(arrow(p.X(a - 0.5), p.Y(0.06), p.X(a - 0.5), p.Y(f(a) - 0.06), { colour: 'red', width: 3 }));
  p.text(a - 0.6, f(a) / 2, 'radius y', { cls: 'small tangent-t', anchor: 'end' });
  p.text(a + w, -f(a + w), `thickness ${DELTA}x`, { cls: 'small', anchor: 'end', dy: 34 });
  p.text(6.5, 2.0, `volume ${String.fromCharCode(0x2248)} ${PI_SIGN}y^2 ${DELTA}x`, { cls: 'alt', anchor: 'end' });
  return p.svg(opts('disc-slice', 'A disc: one thin slice of a solid of revolution', 'A solid of revolution drawn from a curve and its dashed mirror image about the x-axis. One thin slice is picked out and shaded: it is almost a short cylinder, a disc, standing across the axis. A red arrow from the axis up to the curve marks its radius y, and its small width along the axis is labelled thickness delta x. Its volume is about pi y squared delta x.'));
}

function washer() {
  const cx = 160;
  const cy = 170;
  const outer = 130;
  const inner = 58;
  const ringPath = `<path class="line" fill-rule="evenodd" style="fill:${TINT}" d="M${cx - outer} ${cy} a${outer} ${outer} 0 1 0 ${2 * outer} 0 a${outer} ${outer} 0 1 0 ${-2 * outer} 0 Z M${cx - inner} ${cy} a${inner} ${inner} 0 1 0 ${2 * inner} 0 a${inner} ${inner} 0 1 0 ${-2 * inner} 0 Z"/>`;
  const body = ringPath
    + `<circle class="pt" cx="${cx}" cy="${cy}" r="6"/>`
    + arrow(cx, cy, cx + outer * Math.cos(-0.5), cy + outer * Math.sin(-0.5), { colour: 'strand', width: 4 })
    + arrow(cx, cy, cx + inner * Math.cos(2.2), cy + inner * Math.sin(2.2), { colour: 'red', width: 4 })
    + text(318, 70, 'outer radius y_1', { anchor: 'start', cls: 'small alt' })
    + text(318, 100, '(upper curve)', { anchor: 'start', cls: 'small' })
    + text(318, 250, 'inner radius y_2', { anchor: 'start', cls: 'small tangent-t' })
    + text(318, 280, '(lower curve)', { anchor: 'start', cls: 'small' })
    + text(cx, 340, `area = ${PI_SIGN}y_1^2 - ${PI_SIGN}y_2^2`, { cls: 'small' });
  return frame('washer', 'A washer', 'A flat ring, shaded, between a large outer circle and a smaller inner circle with the same centre. An arrow from the centre to the outer circle is labelled outer radius y 1, from the upper curve, and a red arrow to the inner circle is labelled inner radius y 2, from the lower curve. The area of the ring is pi y 1 squared minus pi y 2 squared.', body);
}

// ---------- Arc length and surface area ----------

function arcLengthElement() {
  const p = equal({ xmin: -0.4, xmax: 5.4, cy: 2.0, ticks: false, grid: false });
  const f = (x) => (x * x) / 6;
  const x0 = 2;
  const x1 = 3.6;
  p.curve(f, { from: 0, to: 5.2 });
  gpoly(p, [[x0, f(x0)], [x1, f(x0)], [x1, f(x1)]], { cls: 'guide', fill: TINT });
  p.line(x0, f(x0), x1, f(x1), { cls: 'tangent' });
  p.point(x0, f(x0)).point(x1, f(x1));
  p.text((x0 + x1) / 2, f(x0), 'dx', { cls: 'big', dy: 34 });
  p.text(x1, (f(x0) + f(x1)) / 2, 'dy', { cls: 'big', anchor: 'start', dx: 12, dy: 10 });
  p.text((x0 + x1) / 2, (f(x0) + f(x1)) / 2, 'ds', { cls: 'big tangent-t', anchor: 'end', dx: -12, dy: -8 });
  p.text(0.35, 3.6, 'ds^2 = dx^2 + dy^2', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('arc-length-element', 'A tiny piece of a curve and its length ds', 'A curve rising to the right. A small piece of it, between two marked points, is picked out and drawn as a red straight line labelled ds. Below it a right-angled triangle is completed with a dashed horizontal side dx and a dashed vertical side dy. By Pythagoras, ds squared equals dx squared plus dy squared. The pieces are drawn large here; in the integral they are tiny.'));
}

function cycloid() {
  const p = equal({ xmin: -0.6, xmax: 7.0, cy: 1.15, ticks: false, grid: false, ylabel: 'y' });
  p.parametric((t) => t - Math.sin(t), (t) => 1 - Math.cos(t), 0, 2 * PI, { cls: 'curve' });
  const t = 2.2;
  const centre = [t, 1];
  const point = [t - Math.sin(t), 1 - Math.cos(t)];
  gellipse(p, centre[0], centre[1], 1, 1, 'line');
  p.line(centre[0], centre[1], point[0], point[1], { cls: 'guide' });
  p.point(centre[0], centre[1]).point(point[0], point[1], { label: 'P', dx: -32, dy: -4 });
  garrow(p, centre[0] + 1.25, 1.55, centre[0] + 2.2, 1.55, { colour: 'ink', width: 3 });
  p.text(centre[0] + 1.3, 1.55, 'rolls', { cls: 'small', anchor: 'start', dy: 30 });
  p.text(PI, 2, 'highest point', { cls: 'small alt', anchor: 'start', dx: 14, dy: -12 });
  p.point(PI, 2);
  p.text(2 * PI, 0, '2' + PI_SIGN, { cls: 'small', dy: 34 });
  return p.svg(opts('cycloid', 'A cycloid', 'A wheel of radius 1 rolls to the right along the x-axis. A marked point P on its rim traces out one arch of a cycloid: the solid curve starts on the axis at the origin, rises to a highest point at height 2, the diameter of the wheel, and comes back down to the axis at x equals 2 pi, after one full turn of the wheel.'));
}

// ---------- Calculus of inverse trig functions ----------

function derivativeOfArctan() {
  const p = graph({ xmin: -5.5, xmax: 5.5, ymin: -2.1, ymax: 2.1, xstep: 1, ystep: 1, xtickFormat: unlabelledMinusOne, ytickFormat: unlabelledMinusOne });
  p.hline(PI / 2).hline(-PI / 2);
  p.curve(Math.atan);
  p.line(-1.3, -1.3, 1.3, 1.3, { cls: 'tangent' });
  p.text(-5.3, PI / 2, `y = ${PI_SIGN}/2`, { cls: 'small', anchor: 'start', dy: -10 });
  p.text(5.3, -PI / 2, `y = -${PI_SIGN}/2`, { cls: 'small', anchor: 'end', dy: 28 });
  p.text(5.3, 0.55, 'y = arctan x', { cls: 'alt', anchor: 'end' });
  p.text(-1.0, 0.8, 'gradient 1 at O', { cls: 'small tangent-t', anchor: 'end' });
  return withoutOriginLabel(p.svg(opts('derivative-of-arctan', 'The graph of arctan x and its gradient', 'The solid curve y equals arctan x, rising from left to right between two dashed horizontal lines at y equals minus pi over 2 and y equals pi over 2, which it approaches but never reaches. A red tangent at the origin has gradient 1. Away from the origin the curve flattens, so its gradient, 1 over 1 plus x squared, gets smaller but stays positive for every x.')));
}

function trigSubstitution() {
  const A = [70, 300];
  const B = [430, 300];
  const C = [430, 80];
  const angle = Math.atan2(A[1] - C[1], C[0] - A[0]);
  const arc = `<path class="line" d="M${A[0] + 70} ${A[1]} A70 70 0 0 0 ${A[0] + 70 * Math.cos(angle)} ${A[1] - 70 * Math.sin(angle)}"/>`;
  const body = poly([A, B, C], { cls: 'line', fill: TINT })
    + `<polyline class="line" points="${B[0] - 22},${B[1]} ${B[0] - 22},${B[1] - 22} ${B[0]},${B[1] - 22}" style="fill:none;stroke-width:2"/>`
    + arc
    + text(A[0] + 96, A[1] - 16, THETA, { cls: 'big alt' })
    + text((A[0] + C[0]) / 2 - 16, (A[1] + C[1]) / 2 - 16, 'a', { cls: 'big alt' })
    + text(B[0] + 18, (B[1] + C[1]) / 2 + 10, 'x', { cls: 'big', anchor: 'start' })
    + text((A[0] + B[0]) / 2, B[1] + 40, `${ROOT}(a^2 - x^2)`, {})
    + text(80, 60, `x = a sin ${THETA}`, { anchor: 'start', cls: 'alt' })
    + text(80, 96, `${ROOT}(a^2 - x^2) = a cos ${THETA}`, { anchor: 'start', cls: 'small' });
  return frame('trig-substitution', 'The triangle behind the substitution x = a sin theta', 'A right-angled triangle with hypotenuse a. The angle theta is at the left-hand corner. The side opposite theta is x, and the side next to it is the square root of a squared minus x squared, by Pythagoras. So x equals a sin theta, and the square root of a squared minus x squared equals a cos theta.', body);
}

// ---------- Partial fractions with a quadratic factor ----------

function irreducibleQuadratic() {
  const p = graph({ xmin: -4.2, xmax: 4.2, ymin: -7, ymax: 12, height: 400, xstep: 1, ystep: 2, tickLabels: false });
  p.curve((x) => x * x + 4);
  p.curve((x) => x * x - 4, { cls: 'curve-b' });
  p.point(-2, 0).point(2, 0);
  p.text(0, 9.8, 'y = x^2 + 4', { cls: 'alt' });
  p.text(0, 7.4, 'no real roots', { cls: 'small alt' });
  p.text(3.2, -3.2, 'y = x^2 - 4', { cls: 'small', anchor: 'middle' });
  p.text(0, -6.6, 'roots -2 and 2', { cls: 'small' });
  return p.svg(opts('irreducible-quadratic', 'An irreducible quadratic and one that factorises', 'Two parabolas. The solid one, y equals x squared plus 4, sits wholly above the x-axis and never meets it, so it has no real roots and cannot be split into real brackets: it is irreducible. The dashed one, y equals x squared minus 4, crosses the axis at the two marked points x equals minus 2 and x equals 2, so it factorises as (x minus 2)(x plus 2).'));
}

// ---------- Further numerical methods ----------

/** A rectangle on the plane `p` from (x1, 0) to (x2, height), drawn as a strip. */
function strip(p, x1, x2, height) {
  const pts = [[x1, 0], [x2, 0], [x2, height], [x1, height]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ');
  return p.raw(`<polygon class="shade strip" points="${pts}"/>`);
}

function midOrdinateRule() {
  const p = graph({ xmin: -0.3, xmax: 4.6, ymin: -0.4, ymax: 6.4, xstep: 1, ystep: 1 });
  const f = (x) => 1 + 0.3 * x * x;
  for (let k = 0; k < 4; k += 1) strip(p, k, k + 1, f(k + 0.5));
  p.curve(f, { from: 0, to: 4.4 });
  for (let k = 0; k < 4; k += 1) p.point(k + 0.5, f(k + 0.5));
  p.text(0.1, 5.7, 'heights at the middles', { cls: 'small', anchor: 'start' });
  return p.svg(opts('mid-ordinate-rule', 'The mid-ordinate rule', 'A rising curve over the interval from x equals 0 to x equals 4, cut into four strips of width 1. Each strip is drawn as a rectangle whose top is level with the curve at the middle of the strip, where a dot is marked. In each strip the curve pokes above one half of the top and dips below the other, so the errors partly cancel. The estimate is the total area of the four rectangles.'));
}

function simpsonsRule() {
  const p = graph({ xmin: -0.3, xmax: 2.5, ymin: -0.4, ymax: 3.6, xstep: 1, ystep: 1, tickLabels: false });
  const f = (x) => 1.6 + Math.sin(1.7 * x) + 0.2 * x;
  const y0 = f(0);
  const y1 = f(1);
  const y2 = f(2);
  // The parabola through (0, y0), (1, y1), (2, y2).
  const q = (x) => y0 * ((x - 1) * (x - 2)) / 2 - y1 * x * (x - 2) + y2 * (x * (x - 1)) / 2;
  p.shade(q, () => 0, 0, 2);
  p.curve(f, { from: 0, to: 2.35 });
  p.curve(q, { cls: 'curve-b', from: 0, to: 2 });
  for (const [x, y, name] of [[0, y0, 'y_0'], [1, y1, 'y_1'], [2, y2, 'y_2']]) {
    p.line(x, 0, x, y, { cls: 'line' });
    p.point(x, y);
    p.text(x, y / 2, name, { cls: 'alt', anchor: 'start', dx: 10 });
  }
  p.text(0.5, 0, 'h', { cls: 'small', dy: 32 }).text(1.5, 0, 'h', { cls: 'small', dy: 32 });
  p.text(2.45, 3.3, 'parabola (dashed)', { cls: 'small', anchor: 'end' });
  return p.svg(opts('simpsons-rule', "Simpson's rule on one pair of strips", "A solid curve over two strips of width h. Three ordinates are drawn, y 0, y 1 and y 2, at the two ends and in the middle, with a dot at the top of each. A dashed parabola passes through the three dots and follows the curve closely; the area under the parabola is shaded. Simpson's rule takes that area, h over 3 times (y 0 plus 4 y 1 plus y 2), as the estimate for this pair of strips."));
}

function improvedEuler() {
  const p = graph({ xmin: -0.15, xmax: 1.75, ymin: -0.3, ymax: 3.4, xstep: 0.5, ystep: 1 });
  // dy/dx = y, y = 1 at x = 0, one step of h = 1 (large, so the steps can be seen).
  const k1 = 1;
  const k2 = 1 * (1 + k1);
  const y1 = 1 + (k1 + k2) / 2;
  p.curve(Math.exp, { cls: 'curve-c', from: 0, to: 1 });
  p.line(0, 1, 1, 1 + k1, { cls: 'guide' });
  p.line(0.75, 2 - 0.5, 1.15, 2 + 0.3, { cls: 'tangent' });
  p.raw(arrow(p.X(0), p.Y(1), p.X(1), p.Y(y1), { colour: 'strand', width: 5 }));
  p.point(0, 1, { label: 'start', dx: 12, dy: 28 }).point(1, 1 + k1, { label: 'Euler point', dx: 14, dy: 26 }).point(1, Math.E);
  p.text(0.88, 3.15, 'averaged', { cls: 'small alt', anchor: 'end' }).text(0.88, 2.6, `step: ${round(y1, 2)}`, { cls: 'small alt', anchor: 'end' });
  p.text(1, Math.E, `exact: e = ${round(Math.E, 3)}`, { cls: 'small tangent-t', anchor: 'start', dx: 14, dy: -10 });
  p.text(0.7, 1.15, 'slope 2 here', { cls: 'small tangent-t', anchor: 'start' });
  return p.svg(opts('improved-euler-method', 'One step of the improved Euler method (averaging form)', 'One step of size 1 for dy by dx equals y, starting at the point (0, 1). A dashed line follows the starting gradient, 1, to the Euler point (1, 2). A short red line shows the gradient there, 2. The step actually taken, a solid arrow, uses the average of the two rises, 1.5, and lands at (1, 2.5). The dotted curve, the exact solution e to the x, reaches about 2.718, so the averaged step lands much closer than the Euler point.'));
}

function differenceFigure(id, title, desc, from, to) {
  const p = graph({ xmin: -0.3, xmax: 4.3, ymin: -0.5, ymax: 6.5, xstep: 1, ystep: 1, tickLabels: false });
  const f = (x) => (x * x) / 2;
  const xr = 2;
  p.curve(f, { from: 0, to: 3.6 });
  p.tangent(f, xr, { span: 1.4 });
  p.line(from, f(from), to, f(to), { cls: 'curve-b' });
  for (const [x, name] of [[xr - 1, 'x_(r-1)'], [xr, 'x_r'], [xr + 1, 'x_(r+1)']]) {
    p.line(x, 0, x, f(x), { cls: 'guide' });
    p.text(x, 0, name, { cls: 'small', dy: 34 });
  }
  p.point(from, f(from)).point(to, f(to));
  if (from !== xr && to !== xr) p.point(xr, f(xr), { open: true });
  p.text(0.25, 6.0, 'tangent at x_r (red)', { cls: 'small tangent-t', anchor: 'start' });
  p.text(0.25, 5.2, 'chord (dashed)', { cls: 'small', anchor: 'start' });
  return p.svg(opts(id, title, desc));
}

function forwardDifference() {
  return differenceFigure('forward-difference', 'A forward difference', 'A curve with three equally spaced x values marked: x r minus 1, x r and x r plus 1. A red tangent touches the curve at x r. A dashed chord joins the points of the curve at x r and x r plus 1. The forward difference is the gradient of that chord; here it is steeper than the tangent, so it overestimates the gradient at x r.', 2, 3);
}

function centralDifference() {
  return differenceFigure('central-difference', 'A central difference', 'A curve with three equally spaced x values marked: x r minus 1, x r and x r plus 1. A red tangent touches the curve at x r. A dashed chord joins the points of the curve at x r minus 1 and x r plus 1, one step either side. The central difference is the gradient of that chord, and the chord runs parallel to the tangent, so it gives the gradient at x r very closely.', 1, 3);
}

// ---------- The t-formulae ----------

function tanHalfAngle() {
  const p = equal({ xmin: -1.7, xmax: 1.9, cy: 0.1, ticks: false, grid: false });
  const theta = (70 * PI) / 180;
  const P = [Math.cos(theta), Math.sin(theta)];
  const t = Math.tan(theta / 2);
  gellipse(p, 0, 0, 1, 1, 'line');
  p.line(-1, 0, P[0], P[1], { cls: 'curve' });
  p.line(0, 0, P[0], P[1], { cls: 'line' });
  p.parametric((s) => 0.3 * Math.cos(s), (s) => 0.3 * Math.sin(s), 0, theta, { cls: 'line' });
  p.parametric((s) => -1 + 0.45 * Math.cos(s), (s) => 0.45 * Math.sin(s), 0, theta / 2, { cls: 'tangent' });
  p.point(-1, 0, { label: 'A', dx: -30, dy: 30 }).point(P[0], P[1], { label: 'P', dx: 12, dy: -10 });
  p.point(0, t, { label: 't', dx: -26, dy: -10, cls: 'alt' });
  p.text(0.32, 0.12, THETA, { cls: 'alt', anchor: 'start' });
  p.text(-0.52, 0.06, `${THETA}/2`, { cls: 'small tangent-t', anchor: 'start' });
  p.text(1.1, 1.05, `t = tan(${THETA}/2)`, { cls: 'alt', anchor: 'start', dx: -20 });
  return p.svg(opts('tan-half-angle-substitution', 'Where t = tan(theta/2) comes from', 'A circle of radius 1 centred at the origin O. A point P on the circle makes an angle theta at O with the positive x-axis. A line from the point A at (minus 1, 0), on the far side of the circle, also goes to P; it makes an angle of theta over 2 with the x-axis, half the angle at the centre. This line crosses the y-axis at height t, so its gradient is t, and t equals tan of theta over 2.'));
}

export const FIGS = {
  'maclaurin-series': maclaurinSeries(),
  'range-of-validity': rangeOfValidity(),
  'taylor-polynomial': taylorPolynomial(),
  'standard-limits': standardLimits(),
  'lhopital-rule': lhopitalRule(),
  'improper-integral': improperIntegral(),
  'one-sided-limit': oneSidedLimit(),
  'order-of-growth': orderOfGrowth(),
  'mean-value-of-function': meanValue(),
  'solid-of-revolution': solidOfRevolution(),
  'disc-slice': discSlice(),
  washer: washer(),
  'arc-length-element': arcLengthElement(),
  cycloid: cycloid(),
  'derivative-of-arctan': derivativeOfArctan(),
  'trig-substitution': trigSubstitution(),
  'irreducible-quadratic': irreducibleQuadratic(),
  'mid-ordinate-rule': midOrdinateRule(),
  'simpsons-rule': simpsonsRule(),
  'improved-euler-method': improvedEuler(),
  'forward-difference': forwardDifference(),
  'central-difference': centralDifference(),
  'tan-half-angle-substitution': tanHalfAngle(),
};
