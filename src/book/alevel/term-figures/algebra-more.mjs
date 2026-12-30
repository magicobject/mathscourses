// More pictures for algebra glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/algebra.mjs. Graphs are drawn from their functions with graph() (a 520 by 360 plane);
// diagrams (Venn pictures, flow boxes, mapping diagrams) are drawn with the pixel helpers of draw.mjs.
import { frame, clearGraph as graph, graph as plainGraph, opts, text, ring, rect, seg, dot, arrow, garrow, numline, box, TINT } from './draw.mjs';

const SQRT3 = Math.sqrt(3);
const DEG = Math.PI / 180;
const MINUS = '\u2212';

// ---------- graphs ----------

function quadraticFormula() {
  const f = (x) => x * x - 2 * x - 2; // a = 1, b = -2, c = -2: the axis is x = 1 and each root is sqrt(12)/2 = sqrt(3) from it
  // No axis numbers: the formula is about any quadratic. The space above y = 6, right of the dashed line, holds the words.
  const p = graph({ xmin: -2, xmax: 4, ymin: -4, ymax: 9, xstep: 1, ystep: 1, height: 440, tickLabels: false });
  p.vline(1);
  p.curve(f);
  // dashed drops from the arrow tips, so each arrow is seen to reach its root
  for (const root of [1 - SQRT3, 1 + SQRT3]) p.line(root, 0, root, 5, { cls: 'guide' });
  garrow(p, 1, 5, 1 + SQRT3 - 0.03, 5, { width: 4 });
  garrow(p, 1, 5, 1 - SQRT3 + 0.03, 5, { width: 4 });
  p.point(1 - SQRT3, 0, { label: 'root', dx: -8, dy: 58, anchor: 'end' }).point(1 + SQRT3, 0, { label: 'root', dx: 8, dy: 58, anchor: 'start' });
  p.text(1.15, 6.4, '\u00b1\u221a(b^2 - 4ac) / 2a', { cls: 'alt', anchor: 'start' });
  p.text(1, 8.2, 'x = -b / 2a', { cls: 'alt', anchor: 'start', dx: 10 });
  return p.svg(opts('quadratic-formula', 'The quadratic formula on a graph', 'A parabola that opens upwards and crosses the x-axis at two points, both marked as roots. A dashed vertical line through the middle of the parabola is labelled x equals minus b over 2a. Two arrows run from that line, one each way, to points above the two roots, with a dashed line dropping from each arrow tip to its root; they are labelled plus or minus the square root of b squared minus 4ac, over 2a: the roots are the same distance either side of the line.'));
}

function pointOfIntersection() {
  // Left out: y = -1 and 6 and x = 5, whose numbers a line would run through.
  const p = graph({ xmin: -1, xmax: 5, ymin: -1.5, ymax: 8.5, xstep: 1, ystep: 1, height: 380, origin: false, xtickFormat: (v) => (v === 5 ? '' : String(v).replace('-', '\u2212')), ytickFormat: (v) => (v === -1 || v === 6 ? '' : String(v)) });
  p.curve((x) => 2 * x - 1);
  p.curve((x) => (12 - 3 * x) / 2, { cls: 'curve-b' });
  p.point(2, 3, { label: '(2, 3)', dx: 34, dy: 7 });
  p.text(3.2, 6.1, 'y = 2x - 1', { cls: 'alt', anchor: 'end' });
  p.text(0.3, 7.4, '3x + 2y = 12', { anchor: 'start' });
  return p.svg(opts('point-of-intersection', 'A point of intersection', 'Two straight lines, y equals 2x minus 1 (solid) and 3x plus 2y equals 12 (dashed), drawn on one grid. They cross at one point, marked and labelled (2, 3). Its coordinates fit both equations.'));
}

function criticalValues() {
  const f = (x) => x * x - x - 6;
  // -2 and 3 are named beside their points, on the line of the x numbers, so the axis leaves them out. The names
  // take the places of -3 and 4, whose ticks go too, so that each name is nearest its own point.
  // The two expressions are written under the grid, clear of the curve and the numbers.
  const p = graph({ xmin: -3.5, xmax: 4.5, ymin: -8, ymax: 8, xstep: 1, ystep: 4, height: 470, bottom: 110, origin: false, omittedXTicks: [-3, 4], xtickFormat: (v) => (v === -2 || v === 3 ? '' : String(v).replace('-', MINUS)) });
  p.shade(() => 0, f, -2, 3);
  p.curve(f);
  p.point(-2, 0, { label: 'x = -2', dx: -6, dy: 32, anchor: 'end' }).point(3, 0, { label: 'x = 3', dx: 6, dy: 32, anchor: 'start' });
  p.note(260, 420, 'curve: y = x\u00b2 - x - 6', { cls: 'alt small', anchor: 'middle' });
  p.note(260, 452, 'shaded: x\u00b2 - x - 6 < 0', { cls: 'alt small', anchor: 'middle' });
  return p.svg(opts('critical-values', 'Critical values on a graph', 'The parabola y equals x squared minus x minus 6 crosses the x-axis at x equals minus 2 and x equals 3. These two points, marked as the critical values, are where the curve changes from above the axis to below it. The part of the curve below the axis, between them, is shaded with its region.'));
}

function boundary() {
  const p = graph({ xmin: -3, xmax: 4, ymin: -6, ymax: 8, xstep: 1, ystep: 2 });
  p.raw(`<polygon class="shade" style="fill-opacity:.7" points="${[[-2.5, -6], [4, 7], [4, 8], [-3, 8], [-3, -6]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ')}"/>`);
  p.curve((x) => 2 * x - 1, { cls: 'curve-b' });
  p.text(-1.6, 5.6, 'y > 2x - 1', { cls: 'alt' });
  p.text(2.1, -3.0, 'boundary', { cls: 'alt', anchor: 'start' });
  p.line(2.4, -2.6, 1.5, 2.0, { cls: 'guide' });
  return p.svg(opts('boundary', 'A boundary line of a region', 'The line y equals 2x minus 1 is drawn dashed across the grid. The region above the line, which holds the points that satisfy y greater than 2x minus 1, is shaded. The dashed line is the boundary: it separates the shaded points from the others, and it is dashed because the inequality is strict.'));
}

function polynomial() {
  const f = (x) => (x + 1) * (x - 1) * (x - 2); // x^3 - 2x^2 - x + 2
  const p = graph({ xmin: -1.6, xmax: 2.6, ymin: -6, ymax: 6, xstep: 1, ystep: 2 });
  p.curve(f);
  p.text(0.25, 4.7, 'y = x^3 - 2x^2 - x + 2', { cls: 'alt', anchor: 'start' });
  p.text(2.55, -4.9, 'one smooth curve', { anchor: 'end' });
  return p.svg(opts('polynomial', 'The graph of a polynomial', 'The graph of the cubic y equals x cubed minus 2x squared minus x plus 2. It is one smooth, unbroken curve that crosses the x-axis three times, with no gaps, sharp corners or asymptotes.'));
}

function endBehaviour() {
  // Every other x number, and no O, so that no number is on the curve where it passes the origin.
  const p = graph({ xmin: -5, xmax: 5, ymin: -9, ymax: 9, xstep: 1, ystep: 3, origin: false, xtickFormat: (v) => (v % 2 === 0 ? String(v).replace('-', MINUS) : '') });
  p.curve((x) => x * x * x);
  p.text(-2.5, -6.1, 'left end', { cls: 'alt', anchor: 'end' }).text(-2.5, -7.8, 'goes down', { cls: 'alt', anchor: 'end' });
  p.text(2.5, 7.9, 'right end', { cls: 'alt', anchor: 'start' }).text(2.5, 6.2, 'goes up', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('end-behaviour', 'The ends of a graph', 'The cubic y equals x cubed. At the far left the curve heads down, off the bottom of the picture, and at the far right it heads up, off the top. Each end is labelled.'));
}

function multiplicity() {
  const f = (x) => (x + 3) * (x - 1) * (x - 1);
  const p = graph({ xmin: -3.5, xmax: 2.4, ymin: -12, ymax: 12, xstep: 1, ystep: 4, height: 430, bottom: 122, xtickFormat: (v) => (v === -3 ? '' : String(v).replace('-', '\u2212')) });
  p.curve(f);
  p.point(-3, 0, { label: 'crosses', dx: 0, dy: -18, anchor: 'end' }).point(1, 0, { label: 'touches', dx: 8, dy: 58, anchor: 'middle' });
  p.text(-3, 0, '\u22123', { cls: 'small', anchor: 'start', dx: 9, dy: 30 });
  p.note(260, 384, 'x = -3: multiplicity 1', { cls: 'alt small', anchor: 'middle' });
  p.note(260, 414, 'x = 1: multiplicity 2', { cls: 'alt small', anchor: 'middle' });
  return p.svg(opts('multiplicity', 'A root that crosses and a root that touches', 'The curve y equals x plus 3, times x minus 1 all squared. At x equals minus 3 the curve goes straight through the x-axis and the point is labelled crosses, with multiplicity 1. At x equals 1 the curve comes down to the axis, touches it and turns back, labelled touches, with multiplicity 2.'));
}

function branch() {
  const p = graph({ xmin: -4, xmax: 4, ymin: -4, ymax: 4, xstep: 1, ystep: 2, xtickFormat: (v) => (v < 0 && v > -4 ? '' : String(v).replace('-', '\u2212')), ytickFormat: (v) => (v < 0 ? '' : String(v)) });
  for (const y of [-2, -4]) p.text(0, y, `\u2212${-y}`, { cls: 'small', anchor: 'start', dx: 12, dy: 8 });
  p.curve((x) => 1 / x);
  p.text(2.1, 3.0, 'one branch', { cls: 'alt', anchor: 'start' });
  p.text(-3.9, -2.7, 'the other', { cls: 'alt', anchor: 'start' }).text(-3.9, -3.5, 'branch', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('branch', 'The two branches of y = 1/x', 'The graph of y equals 1 over x, which has a break at x equals 0. One piece, the first branch, lies in the top right of the grid and the other, the second branch, lies in the bottom left. The pieces are separate: the curve never joins them.'));
}

function restrictedDomain() {
  const p = graph({ xmin: -3, xmax: 3, ymin: -1, ymax: 9, xstep: 1, ystep: 1 });
  p.curve((x) => x * x, { cls: 'curve-b', to: 0 });
  p.curve((x) => x * x, { from: 0 });
  p.point(0, 0, { label: '', open: false });
  p.line(0, 0, 3, 0, { cls: 'curve' });
  p.text(-1.4, 8.4, 'removed', { cls: 'small' });
  p.text(0.3, 8.6, 'domain', { cls: 'alt', anchor: 'start' }).text(0.3, 7.5, 'x \u2265 0', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('restricted-domain', 'A restricted domain', 'The parabola y equals x squared. The left half, for x less than 0, is drawn dashed and labelled removed. The right half, for x greater than or equal to 0, is drawn solid, and the part of the x-axis under it is drawn thick and labelled domain x at least 0. With only this half kept, each output comes from just one input.'));
}

function largestDomain() {
  const p = graph({ xmin: -1, xmax: 10, ymin: -1, ymax: 4, xstep: 1, ystep: 1 });
  p.curve((x) => Math.sqrt(x - 3), { from: 3 });
  p.line(3, 0, 10, 0, { cls: 'curve' });
  p.point(3, 0, { label: 'starts at x = 3', dx: -6, dy: 58, anchor: 'start' });
  p.text(6.2, 3.3, 'y = \u221a(x - 3)', { cls: 'alt', anchor: 'start' });
  p.text(8.4, 0.6, 'domain', { cls: 'small alt' });
  return p.svg(opts('largest-domain', 'The largest possible domain', 'The graph of y equals the square root of x minus 3. The curve starts at the point (3, 0) and rises to the right. It has no points to the left of x equals 3, because the root of a negative number is not real. The part of the x-axis from 3 onwards, under the curve, is drawn thick: that is the domain.'));
}

function horizontalLineTest() {
  // y = 4 is named on its line, so the axis leaves that number out. The grid is wider than the curve, to hold that name.
  const p = graph({ xmin: -3.6, xmax: 3.6, ymin: -1, ymax: 9, xstep: 1, ystep: 2, height: 440, bottom: 92, origin: false, ytickFormat: (v) => (v === 4 ? '' : String(v)) });
  p.curve((x) => x * x);
  p.hline(4, { cls: 'curve-b' });
  p.point(-2, 4, { label: '', dx: 0 }).point(2, 4, { label: '', dx: 0 });
  p.text(3.55, 4, 'y = 4', { cls: 'small', anchor: 'end', dy: -14 });
  p.note(260, 424, 'the line meets the curve twice', { cls: 'alt', anchor: 'middle' });
  return p.svg(opts('horizontal-line-test', 'The horizontal line test', 'The parabola y equals x squared with the dashed horizontal line y equals 4 drawn across it. The line meets the curve at two marked points, x equals minus 2 and x equals 2. A function fails the test, and is not one-to-one, when a horizontal line can meet its graph more than once.'));
}

const sineOf = (x) => Math.sin(x * DEG);
function stretchGraph(id, title, desc, extra) {
  const p = graph({ xmin: -30, xmax: 390, ymin: -2.5, ymax: 2.5, xstep: 90, ystep: 1, xtickFormat: (v) => `${v}\u00b0` });
  p.curve(sineOf, { from: 0, to: 360, cls: 'curve-b' });
  p.curve((x) => 2 * sineOf(x), { from: 0, to: 360 });
  extra(p);
  return p.svg(opts(id, title, desc));
}

function cornerPoint() {
  const p = graph({ xmin: -1, xmax: 5, ymin: -1, ymax: 7, xstep: 1, ystep: 1 });
  p.curve((x) => Math.abs(2 * x - 4));
  p.point(2, 0, { label: 'corner (2, 0)', dx: 0, dy: 62, anchor: 'middle' });
  p.text(3.7, 6.2, 'y = |2x - 4|', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('corner-point', 'The corner of a modulus graph', 'The V-shaped graph of y equals the modulus of 2x minus 4. The two arms meet at a sharp point on the x-axis, marked and labelled the corner, at (2, 0).'));
}

function caseSplit() {
  const p = graph({ xmin: -1, xmax: 5, ymin: -3, ymax: 5, xstep: 1, ystep: 1 });
  p.vline(2);
  p.curve((x) => Math.abs(x - 2));
  p.curve((x) => 2 * x - 5, { cls: 'curve-b' });
  p.point(3, 1, { label: '(3, 1)', dx: -14, dy: -20, anchor: 'end' });
  p.text(0.5, 4.1, 'x < 2', { cls: 'alt', anchor: 'middle' }).text(3.5, 4.1, 'x \u2265 2', { cls: 'alt', anchor: 'middle' });
  return p.svg(opts('case-split', 'Two cases for a modulus equation', 'A dashed vertical line at x equals 2 splits the grid into a case x less than 2, on the left, and a case x at least 2, on the right. The V-shaped graph of y equals the modulus of x minus 2 has a different straight arm in each case. The straight dashed line y equals 2x minus 5 meets only the right-hand arm, at the marked point (3, 1).'));
}

function excludedValue() {
  // x = -2 and x = 2 are named by the dashed lines' own labels. The curve runs below the axis left of -2, so -4 and -3 are
  // written above it; it also crosses the places of "1" on the y-axis and "O".
  const shown = (v) => String(v).replace('-', '\u2212');
  const p = graph({ xmin: -5, xmax: 5, ymin: -4, ymax: 4, xstep: 1, ystep: 1, height: 440, origin: false, xtickFormat: (v) => ([1, 3, 4, 5].includes(v) ? shown(v) : ''), ytickFormat: (v) => (v === 1 ? '' : shown(v)) });
  p.vline(-2).vline(2);
  // sampled finely, so that the steep pieces beside x = 2 run to the edge of the grid
  p.curve((x) => (x - 3) / (x * x - 4), { samples: 4000 });
  for (const x of [-4, -3]) p.text(x, 0, shown(x), { cls: 'small', dy: -14 });
  p.text(-2.15, 3.4, 'x = -2', { cls: 'alt', anchor: 'end' }).text(1.82, -3.5, 'x = 2', { cls: 'alt', anchor: 'end' });
  return p.svg(opts('excluded-value', 'Excluded values and vertical gaps', 'The graph of y equals x minus 3, over x squared minus 4. Two dashed vertical lines at x equals minus 2 and x equals 2 mark the excluded values, where the denominator is zero. The curve is in three separate pieces and never reaches either dashed line.'));
}

function leadingTerm() {
  const p = graph({ xmin: -3.5, xmax: 3.5, ymin: -30, ymax: 45, xstep: 1, ystep: 15 });
  p.curve((x) => x ** 3, { cls: 'curve-b' });
  p.curve((x) => x ** 3 - 3 * x);
  p.text(-3.4, 38, 'y = x^3 - 3x', { cls: 'alt', anchor: 'start' });
  p.text(3.4, -22, 'y = x^3 (dashed)', { anchor: 'end' });
  return p.svg(opts('leading-term', 'The leading term sets the overall shape', 'Two curves on one grid: y equals x cubed minus 3x (solid) and y equals its leading term x cubed alone (dashed). Near the middle the solid curve wiggles and the dashed one does not, but far to the left and right they almost coincide, because the leading term is far bigger than the others when x is large.'));
}

// Drawn as before #861, without outlined labels: the outlines cut its lines.
function remainderTheorem() {
  const f = (x) => x ** 3 + 2 * x * x - 5 * x - 6;
  const p = plainGraph({ xmin: -3.5, xmax: 2.5, ymin: -12, ymax: 12, xstep: 1, ystep: 4 });
  p.curve(f);
  p.line(1, 0, 1, f(1), { cls: 'guide' });
  p.point(1, f(1), { label: 'f(1) = \u22128', dx: 14, dy: -10, anchor: 'start' });
  p.text(-3.4, 10, 'y = f(x)', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('remainder-theorem', 'The remainder is the value of f at a', 'The graph of f of x equals x cubed plus 2x squared minus 5x minus 6. A dashed vertical line at x equals 1 runs from the x-axis down to the curve, ending at a marked point labelled f(1) equals minus 8. The height of the curve at x equals 1 is the remainder when f is divided by x minus 1.'));
}

// Drawn as before #861, without outlined labels: the outlines cut its lines.
function sketchFigure() {
  const f = (x) => (x + 2) * (x - 1) * (x - 3);
  const p = plainGraph({ xmin: -2.6, xmax: 3.6, ymin: -13, ymax: 12, grid: false, ticks: false, tickLabels: false });
  p.curve(f);
  p.point(-2, 0, { label: '(-2, 0)', dx: -10, dy: 34, anchor: 'end' });
  p.point(1, 0, { label: '(1, 0)', dx: 4, dy: -16, anchor: 'start' });
  p.point(3, 0, { label: '(3, 0)', dx: 10, dy: 34, anchor: 'start' });
  p.point(0, 6, { label: '(0, 6)', dx: 12, dy: -6, anchor: 'start' });
  return p.svg(opts('sketch', 'A sketch with its key points', 'A sketch of a cubic curve with no scale on the axes. It starts at the bottom left, crosses the x-axis at three marked points (-2, 0), (1, 0) and (3, 0), crosses the y-axis at the marked point (0, 6) and finishes at the top right. Only the shape and the marked key points matter.'));
}

function constantTerm() {
  const f = (x) => x ** 3 - 2 * x + 5;
  const p = graph({ xmin: -3, xmax: 2.5, ymin: -8, ymax: 16, xstep: 1, ystep: 4 });
  p.curve(f);
  p.point(0, 5, { label: '(0, 5)', dx: 14, dy: -10, anchor: 'start' });
  p.text(-2.9, 13, 'y = x^3 - 2x + 5', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('constant-term', 'The constant term is where the curve meets the y-axis', 'The curve y equals x cubed minus 2x plus 5. It crosses the y-axis at the marked point (0, 5). The constant term of the expression, with no x in it, is the height at which the curve meets the y-axis.'));
}

function linearEquation() {
  const p = graph({ xmin: -1, xmax: 6, ymin: -2, ymax: 8, xstep: 1, ystep: 1 });
  p.curve((x) => (12 - 3 * x) / 2);
  p.point(4, 0, { label: '(4, 0)', dx: 10, dy: -16, anchor: 'start' }).point(0, 6, { label: '(0, 6)', dx: 14, dy: -8, anchor: 'start' });
  p.text(2.6, 4.5, '3x + 2y = 12', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('linear-equation', 'A linear equation is a straight line', 'The straight line 3x plus 2y equals 12 on a grid. It crosses the y-axis at (0, 6) and the x-axis at (4, 0), both marked. Every point on the line fits the equation.'));
}

// ---------- pixel diagrams ----------

function surdFigure() {
  const s = 190;
  const x0 = 165;
  const y0 = 50;
  const body = rect(x0, y0, s, s, { rx: 0, fill: TINT })
    + text(x0 + s / 2, y0 + s / 2 + 10, 'area = 2', { cls: 'big alt' })
    + text(x0 + s / 2, y0 + s + 38, 'side = \u221a2', { cls: 'big' })
    + text(x0 - 18, y0 + s / 2 + 8, '\u221a2', { cls: 'big', anchor: 'end' })
    + text(260, 330, 'exact: left as a root, not as a decimal');
  return frame('surd', 'A surd as the side of a square', 'A square whose area is 2. Each side is the square root of 2, written on the left and underneath. The square root of 2 cannot be written exactly as a decimal, so it is left as a root: that is a surd.', body);
}

function intersectionFigure() {
  const clip = '<defs><clipPath id="tf-intersection-clip"><circle cx="330" cy="170" r="120"/></clipPath></defs>';
  const body = clip
    + ring(190, 170, 120)
    + `<g clip-path="url(#tf-intersection-clip)">${ring(190, 170, 120, { cls: 'curve', fill: TINT })}</g>`
    + ring(330, 170, 120)
    + text(118, 160, 'x > 1') + text(404, 160, 'x < 4')
    + text(260, 162, 'both', { cls: 'alt' }) + text(260, 194, '1 < x < 4', { cls: 'alt small' })
    + text(260, 335, 'A \u2229 B: only what is in both');
  return frame('intersection', 'The intersection of two sets', 'Two overlapping circles. The left one holds the numbers x greater than 1 and the right one holds the numbers x less than 4. The part where the circles overlap is shaded: it holds the numbers that are in both, which are the numbers between 1 and 4. That shaded part is the intersection.', body);
}

function elementOf() {
  const body = rect(10, 10, 500, 340, { rx: 10 })
    + ring(210, 170, 120, { cls: 'curve', fill: TINT })
    + text(210, 78, 'A', { cls: 'big alt' })
    + dot(160, 150, 9) + text(160, 134, '1') + dot(250, 135, 9) + text(250, 120, '2') + dot(200, 220, 9) + text(200, 206, '3')
    + dot(410, 200, 9) + text(410, 184, '5')
    + text(210, 335, '3 \u2208 A  (3 is in A)') + text(410, 240, '5 \u2209 A', { cls: 'small' });
  return frame('element-of', 'Is a member of', 'A circle labelled A holds the numbers 1, 2 and 3. The number 5 is drawn outside the circle. The note says 3 is an element of A, and 5 is not an element of A.', body);
}

function indexFigure() {
  const body = text(260, 190, '2^5', { size: 150, cls: 'alt' })
    + seg(215, 70, 215, 80, 'guide') + text(215, 56, 'base') + seg(350, 72, 380, 72, 'guide') + text(422, 80, 'index')
    + text(260, 275, '2 \u00d7 2 \u00d7 2 \u00d7 2 \u00d7 2 = 32')
    + text(260, 330, 'five copies of the base, multiplied', { cls: 'small' });
  return frame('index', 'Base and index', 'The power 2 to the 5. The big 2 is marked as the base and the small raised 5 is marked as the index. Underneath, the working shows five copies of 2 multiplied together, which equal 32.', body);
}

function mappingDiagram() {
  const ins = [-2, -1, 1, 2];
  const outs = { 1: 235, 4: 110 };
  const inY = (k) => 80 + k * 62;
  let body = text(120, 38, 'inputs', { cls: 'small' }) + text(400, 38, 'outputs', { cls: 'small' })
    + rect(80, 52, 80, 260, { rx: 40 }) + rect(360, 52, 80, 260, { rx: 40 });
  ins.forEach((v, k) => {
    body += text(120, inY(k) + 8, v < 0 ? `${MINUS}${-v}` : String(v));
    body += arrow(150, inY(k), 365, outs[v * v], { width: 3 });
  });
  body += text(400, outs[4] + 8, '4') + text(400, outs[1] + 8, '1') + text(260, 346, 'each input has one arrow out', { cls: 'small' });
  return frame('mapping-diagram', 'A mapping diagram', 'Two ovals. The left one holds the inputs minus 2, minus 1, 1 and 2, and the right one holds the outputs 1 and 4. One arrow leaves each input: minus 2 and 2 both go to 4, and minus 1 and 1 both go to 1. This shows the rule x goes to x squared.', body);
}

function functionMachine() {
  const body = box(70, 140, 100, 64, '3') + text(70, 100, 'input', { cls: 'small' })
    + arrow(125, 140, 190, 140) + box(260, 140, 140, 84, '2x + 1', { fill: TINT, cls: 'alt' }) + text(260, 76, 'f', { cls: 'big' })
    + arrow(335, 140, 395, 140) + box(450, 140, 100, 64, '7') + text(450, 100, 'output', { cls: 'small' })
    + text(260, 260, 'f(3) = 2 \u00d7 3 + 1 = 7') + text(260, 308, 'one input, exactly one output', { cls: 'small' });
  return frame('function', 'A function as a machine', 'A machine drawn as a box labelled f, with the rule 2x plus 1 inside. The input 3 goes in on the left and the output 7 comes out on the right. Under it, the working f(3) equals 2 times 3 plus 1, equals 7. Each input gives exactly one output.', body, { height: 340 });
}

function mappingNotFunction() {
  const body = text(120, 36, 'inputs', { cls: 'small' }) + text(400, 36, 'outputs', { cls: 'small' })
    + text(120, 100, '4') + text(120, 230, '9')
    + arrow(140, 94, 370, 66, { width: 3 }) + arrow(140, 100, 370, 134, { width: 3 }) + arrow(140, 224, 370, 196, { width: 3 }) + arrow(140, 232, 370, 264, { width: 3 })
    + text(400, 74, '2') + text(400, 142, '\u22122') + text(400, 204, '3') + text(400, 272, '\u22123')
    + text(260, 307, 'one input with two outputs:', { cls: 'small' }) + text(260, 333, 'a mapping, not a function', { cls: 'small' });
  return frame('mapping', 'A mapping that is not a function', 'Inputs 4 and 9 on the left and outputs on the right. From 4 two arrows leave, to 2 and to minus 2. From 9 two arrows leave, to 3 and to minus 3. This is the mapping x goes to plus or minus the square root of x. It is a mapping, but not a function, because an input has two outputs.', body, { height: 340 });
}

function compositeFlow() {
  const body = box(50, 120, 70, 64, 'x') + arrow(88, 120, 178, 120) + text(133, 98, 'f', { cls: 'big alt' })
    + box(240, 120, 120, 64, '2x + 1', { fill: TINT }) + arrow(305, 120, 372, 120) + text(338, 98, 'g', { cls: 'big alt' })
    + box(440, 120, 124, 64, '(2x+1)^2')
    + text(260, 228, 'f(x) = 2x + 1', {}) + text(260, 264, 'g(x) = x^2', {})
    + text(260, 322, 'gf(x): do f first, then g', { cls: 'alt' });
  return frame('composite-function', 'A composite function as two steps', 'A row of three boxes joined by arrows. The first box holds x. An arrow labelled f leads to a box holding 2x plus 1. An arrow labelled g leads to a box holding 2x plus 1, all squared. So the composite function gf of x is found by applying f first and then g.', body, { height: 350 });
}

export const FIGS = {
  surd: surdFigure(),
  'quadratic-formula': quadraticFormula(),
  'point-of-intersection': pointOfIntersection(),
  'critical-values': criticalValues(),
  boundary: boundary(),
  polynomial: polynomial(),
  'end-behaviour': endBehaviour(),
  multiplicity: multiplicity(),
  branch: branch(),
  'restricted-domain': restrictedDomain(),
  'largest-domain': largestDomain(),
  'horizontal-line-test': horizontalLineTest(),
  'scale-factor': stretchGraph('scale-factor', 'A stretch with scale factor 2', 'Two sine curves on one grid. The dashed curve is y equals sin(x). The solid curve is y equals 2 sin(x): every height is multiplied by the scale factor 2, so it rises to 2 and falls to minus 2 where the dashed curve reaches 1 and minus 1.', (p) => {
    p.text(110, 2.25, 'scale factor 2', { cls: 'alt', anchor: 'middle' });
    p.point(90, 2, { label: '', dx: 0 }).point(90, 1, { label: '', dx: 0 });
  }),
  'invariant-point': stretchGraph('invariant-point', 'Points that do not move', 'The dashed curve y equals sin(x) and the solid curve y equals 2 sin(x), which is the first one stretched upwards by 2. Three points on the x-axis, at 0, 180 and 360 degrees, are marked: both curves pass through them, so they stay where they are. They are invariant points.', (p) => {
    for (const x of [0, 180, 360]) p.point(x, 0, { label: '', dx: 0 });
    p.text(270, 1.6, 'these points stay put', { cls: 'alt', anchor: 'middle' });
  }),
  'corner-point': cornerPoint(),
  'case-split': caseSplit(),
  'excluded-value': excludedValue(),
  'leading-term': leadingTerm(),
  'remainder-theorem': remainderTheorem(),
  sketch: sketchFigure(),
  'constant-term': constantTerm(),
  'linear-equation': linearEquation(),
  intersection: intersectionFigure(),
  'element-of': elementOf(),
  index: indexFigure(),
  'mapping-diagram': mappingDiagram(),
  function: functionMachine(),
  mapping: mappingNotFunction(),
  'composite-function': compositeFlow(),
  tolerance: frame('tolerance', 'A tolerance around a target', 'A number line from 49.4 to 50.6 with a thick stretch from 49.6 to 50.4 and filled circles at both ends of the stretch. A circle at 50 in the middle is labelled target. A measurement is allowed anywhere on the thick stretch, which is 0.4 either side of the target.', numline({ y: 150, min: 49.4, max: 50.6, step: 0.2, ranges: [{ from: 49.6, to: 50.4 }], marks: [{ at: 49.6 }, { at: 50.4 }, { at: 50, label: 'target' }] }) + text(260, 250, 'allowed: 49.6 \u2264 L \u2264 50.4', { cls: 'alt' }) + text(260, 290, 'within 0.4 of 50', { cls: 'small' }), { height: 330 }),
  'strict-inequality': frame('strict-inequality', 'Strict and not strict', 'Two number lines. On the top one, x less than 3, the thick stretch stops at an open circle on 3, which is not included. On the bottom one, x less than or equal to 3, it stops at a filled circle on 3, which is included.', text(260, 40, 'x < 3  (strict)', { cls: 'alt' }) + numline({ y: 100, min: -2, max: 6, ranges: [{ from: -2, to: 3 }], marks: [{ at: 3, open: true }] }) + text(260, 214, 'x \u2264 3  (not strict)', { cls: 'alt' }) + numline({ y: 274, min: -2, max: 6, ranges: [{ from: -2, to: 3 }], marks: [{ at: 3 }] }), { height: 340 }),
};
