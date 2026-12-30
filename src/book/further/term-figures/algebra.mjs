// Pictures for the Further Pure algebra glossary terms (glossary/algebra.mjs): { '<term id>': '<svg ...>' }.
// Graphs are drawn from their functions (graph() and equal() in ../../alevel/term-figures/draw.mjs); the conics use equal(), which keeps the
// same scale on both axes so that a right angle looks like one. Everything else is drawn in pixels with frame().
import { graph, equal, frame, opts, text, seg, dot, rect, numline, TINT } from '../../alevel/term-figures/draw.mjs';

const noFill = 'style="fill:none"';

/** A path through the points (graph coordinates) that keeps only the part inside the picture. */
function insidePath(p, points, cls = 'curve') {
  let d = '';
  let pen = false;
  for (const [x, y] of points) {
    const ok = Number.isFinite(x) && Number.isFinite(y) && x >= p.xmin && x <= p.xmax && y >= p.ymin && y <= p.ymax;
    if (ok) { d += `${pen ? 'L' : 'M'}${p.X(x).toFixed(1)} ${p.Y(y).toFixed(1)} `; pen = true; } else { pen = false; }
  }
  p.raw(`<path class="${cls}" d="${d.trim()}" ${noFill}/>`);
}

// ---- roots and coefficients ----

/** The frame of a graph with `lines` lines of key or equation under its plot, and the writer of those lines. */
const marginFor = (lines) => ({ height: 360 + 32 * lines, bottom: 52 + 32 * lines });
const writeUnder = (p, lines) => lines.forEach(([line, cls], row) => p.note(260, 348 + 32 * row, line, { cls, anchor: 'middle' }));

function rootsSumAndProduct() {
  const p = graph({ xmin: -1, xmax: 6, ymin: -3, ymax: 6, grid: false, ticks: false });
  p.curve((x) => (x - 1) * (x - 4));
  p.point(1, 0, { label: '\u03b1', dx: -4, dy: 30, anchor: 'middle' });
  p.point(4, 0, { label: '\u03b2', dx: 4, dy: 30, anchor: 'middle' });
  p.text(2.6, 5.5, 'y = x^2 - 5x + 4', { cls: 'alt' });
  p.text(2.6, 4.2, '\u03b1 + \u03b2 = 5', {});
  p.text(2.6, 2.9, '\u03b1\u03b2 = 4', {});
  return p.svg(opts('roots-sum-and-product', 'The roots of a quadratic and its coefficients', 'The curve y equals x squared minus 5x plus 4 crosses the x-axis at two points marked alpha and beta. Beside it, the sum of the two roots is written as 5 and their product as 4, which are minus the coefficient of x and the constant term.'));
}

// ---- sums of series ----

function standardSums() {
  const rows = 4;
  const cols = 5;
  const x0 = 120;
  const y0 = 60;
  const step = 52;
  let body = '';
  for (let i = 1; i <= rows; i += 1) {
    for (let j = 1; j <= cols; j += 1) body += dot(x0 + (j - 1) * step, y0 + (i - 1) * step, 10, j <= i ? 'pt' : 'pt-open');
    body += text(x0 - 46, y0 + (i - 1) * step + 7, String(i), { cls: 'small' });
  }
  body += text(260, 300, 'filled dots: 1 + 2 + 3 + 4', { cls: '' });
  body += text(260, 332, 'whole rectangle: 4 \u00d7 5, so the sum is half of it', { cls: 'small' });
  return frame('standard-sums', 'Adding the whole numbers with a rectangle of dots', 'A rectangle of dots with 4 rows and 5 columns. In row 1 one dot is filled, in row 2 two are filled, in row 3 three and in row 4 four, so the filled dots make a staircase. The empty dots make an identical staircase upside down, so the filled dots are half of the 4 by 5 rectangle.', body);
}

// ---- method of differences ----

function telescopingSeries() {
  const pieces = ['+1', '\u22121/2', '+1/2', '\u22121/3', '+1/3', '\u22121/4', '+1/4', '\u22121/5'];
  const w = 54;
  const gap = 58;
  const x0 = 38;
  const cy = 170;
  let body = '';
  const centre = (i) => x0 + w / 2 + i * gap;
  pieces.forEach((t, i) => {
    const survives = i === 0 || i === pieces.length - 1;
    body += rect(centre(i) - w / 2, cy - 24, w, 48, { fill: survives ? TINT : '' }) + text(centre(i), cy + 8, t, { cls: 'small' });
  });
  for (const [a, b] of [[1, 2], [3, 4], [5, 6]]) {
    const xa = centre(a);
    const xb = centre(b);
    body += `<path class="curve" d="M${xa} ${cy - 28} Q${(xa + xb) / 2} ${cy - 84} ${xb} ${cy - 28}" ${noFill}/>`;
    body += seg(xa - 18, cy + 18, xa + 18, cy - 18, 'curve').replace('class="curve"', 'class="curve" style="stroke:var(--c-oops);stroke-width:3"');
    body += seg(xb - 18, cy + 18, xb + 18, cy - 18, 'curve').replace('class="curve"', 'class="curve" style="stroke:var(--c-oops);stroke-width:3"');
  }
  body += text(260, 60, 'pairs that cancel', { cls: 'small' });
  body += text(centre(0), cy + 62, 'left', { cls: 'small' }) + text(centre(7), cy + 62, 'left', { cls: 'small' });
  body += text(260, 262, '(1 \u2212 1/2) + (1/2 \u2212 1/3) + (1/3 \u2212 1/4) + (1/4 \u2212 1/5)', { cls: 'small' });
  body += text(260, 306, '= 1 \u2212 1/5', {});
  return frame('telescoping-series', 'A telescoping series', 'Eight pieces written in a row: plus 1, minus one half, plus one half, minus one third, plus one third, minus one quarter, plus one quarter and minus one fifth. Curved lines join each minus piece to the equal plus piece after it, and those three pairs are crossed out. Only the first piece, 1, and the last piece, minus one fifth, are left.', body);
}

// ---- rational inequalities ----

function signDiagram() {
  const min = -4;
  const max = 6;
  const x0 = 50;
  const x1 = 470;
  const X = (v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
  let body = numline({ y: 110, min, max, step: 1, ranges: [{ from: -4, to: -1 }, { from: 3, to: 6 }], marks: [{ at: -1, open: true, label: '' }, { at: 3, open: false, label: '' }] });
  body += text(X(-2.5), 190, '+', { cls: 'big' }) + text(X(1), 190, '\u2212', { cls: 'big' }) + text(X(4.5), 190, '+', { cls: 'big' });
  body += text(X(-1), 232, 'excluded', { cls: 'small' }) + text(X(3), 232, 'included', { cls: 'small' });
  body += text(260, 290, 'sign of (x \u2212 3)/(x + 1)', { cls: '' });
  body += text(260, 330, 'thick parts: where it is \u2265 0', { cls: 'small' });
  return frame('sign-diagram', 'A sign diagram', 'A number line with the critical values minus 1 and 3 marked. Minus 1 is an open dot and 3 is a filled dot. The fraction x minus 3 over x plus 1 is plus to the left of minus 1, minus between minus 1 and 3, and plus to the right of 3. The two stretches where it is plus, or zero, are drawn thick.', body);
}

// ---- graphs of rational functions ----

function verticalAsymptote() {
  const p = graph({ xmin: -2, xmax: 6, ymin: -6, ymax: 6, grid: false, ticks: false });
  p.curve((x) => 3 / (x - 2));
  p.vline(2);
  p.text(2.15, -5.2, 'x = 2', { cls: 'alt', anchor: 'start' });
  p.text(2.9, 5, 'y = 3/(x - 2)', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('vertical-asymptote', 'A vertical asymptote', 'The curve y equals 3 over x minus 2 has two branches, one on each side of the dashed vertical line x equals 2. The right-hand branch climbs steeply upwards as it comes close to the line, and the left-hand branch plunges downwards, but neither ever touches it.'));
}

function horizontalAsymptote() {
  const p = graph({ xmin: -4, xmax: 10, ymin: -3, ymax: 7, grid: false, ticks: false, ...marginFor(1) });
  p.curve((x) => (2 * x + 1) / (x - 3));
  p.vline(3);
  p.hline(2);
  p.text(9.7, 2, 'y = 2', { cls: 'alt', anchor: 'end', dy: 30 });
  p.text(3.2, -2.4, 'x = 3', { cls: 'small', anchor: 'start' });
  writeUnder(p, [['y = (2x + 1)/(x - 3)', 'alt']]);
  return p.svg(opts('horizontal-asymptote', 'A horizontal asymptote', 'The curve y equals 2x plus 1 over x minus 3. Far to the right and far to the left it flattens out and gets closer and closer to the dashed horizontal line y equals 2. A dashed vertical line, x equals 3, is also drawn, where the curve is split into two branches.'));
}

function obliqueAsymptote() {
  const p = graph({ xmin: -3, xmax: 6, ymin: -6, ymax: 10, grid: false, ticks: false, ...marginFor(1) });
  p.curve((x) => (x * x + 1) / (x - 1));
  p.straight(1, 1);
  p.vline(1);
  p.text(5.8, 2.2, 'y = x + 1', { cls: 'alt', anchor: 'end' });
  writeUnder(p, [['y = (x^2 + 1)/(x - 1)', 'alt']]);
  return p.svg(opts('oblique-asymptote', 'An oblique asymptote', 'The curve y equals x squared plus 1 over x minus 1, in two branches either side of the dashed vertical line x equals 1. Far from the vertical line each branch gets closer and closer to the sloping straight line y equals x plus 1, drawn as a solid line.'));
}

function graphBranch() {
  const p = graph({ xmin: -5, xmax: 5, ymin: -4, ymax: 4, grid: false, ticks: false });
  p.curve((x) => x / (x * x - 4), { samples: 600 });
  p.vline(-2);
  p.vline(2);
  p.text(-3.4, -1.7, '1', { cls: 'big alt' });
  p.text(0.55, 2.4, '2', { cls: 'big alt' });
  p.text(3.4, 2.2, '3', { cls: 'big alt' });
  return p.svg(opts('graph-branch', 'The branches of a graph', 'The curve y equals x over x squared minus 4, cut into three separate pieces by the two dashed vertical lines x equals minus 2 and x equals 2. The pieces are numbered 1 for the left, 2 for the middle and 3 for the right.'));
}

function holeInGraph() {
  const p = graph({ xmin: -3, xmax: 5, ymin: -2, ymax: 6, grid: false, ticks: false });
  p.straight(1, 1, { cls: 'curve' });
  p.point(1, 2, { open: true, label: 'hole at (1, 2)', dx: 14, dy: 28 });
  p.text(-2.8, 5.2, 'y = (x^2 - 1)/(x - 1)', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('hole-in-graph', 'A hole in a graph', 'A straight line rising to the right, with one point on it shown as an open circle. The point is missing from the graph, because the fraction is not defined there, although the line carries on through the gap on both sides.'));
}

function rangeByDiscriminant() {
  const p = graph({ xmin: -5, xmax: 5, ymin: -1, ymax: 1, grid: false, ticks: false });
  p.curve((x) => x / (x * x + 1));
  p.hline(0.5);
  p.hline(-0.5);
  p.point(1, 0.5, { label: '', dx: 0, dy: 0 });
  p.point(-1, -0.5, { label: '', dx: 0, dy: 0 });
  p.text(-4.8, 0.62, 'y = 1/2', { cls: 'alt', anchor: 'start' });
  p.text(4.8, -0.62, 'y = -1/2', { cls: 'alt', anchor: 'end' });
  p.text(0, 0.9, 'y = x/(x^2 + 1)', { cls: 'alt' });
  return p.svg(opts('range-by-discriminant', 'The range of a rational function', 'The curve y equals x over x squared plus 1, which rises to a highest point and falls to a lowest point. Two dashed horizontal lines, y equals one half and y equals minus one half, touch the highest and lowest points. The curve never goes above the top line or below the bottom line, so those lines bound its range.'));
}

// ---- modulus and reciprocal graphs ----

function modulusOfAFunction() {
  const p = graph({ xmin: -4, xmax: 4, ymin: -5, ymax: 8, grid: false, ticks: false, ...marginFor(2) });
  p.curve((x) => x * x - 4, { cls: 'curve-b' });
  p.curve((x) => Math.abs(x * x - 4));
  p.point(-2, 0, { label: '', dx: 0, dy: 0 });
  p.point(2, 0, { label: '', dx: 0, dy: 0 });
  p.text(0, 4.7, '(0, 4)', { cls: 'small', anchor: 'start', dx: 10 });
  writeUnder(p, [['solid: y = |f(x)|', 'alt'], ['dashed: y = f(x)', 'alt']]);
  return p.svg(opts('modulus-of-a-function', 'The graph of y = |f(x)|', 'A dashed upward parabola, f of x equals x squared minus 4, which dips below the x-axis between minus 2 and 2. The solid curve, y equals the modulus of f of x, is the same parabola except that the dip below the axis has been turned over into a bump above the axis, with a peak at the point (0, 4) and sharp corners at minus 2 and 2.'));
}

function reciprocalOfAFunction() {
  const p = graph({ xmin: -5, xmax: 5, ymin: -5, ymax: 5, grid: false, ticks: false, ...marginFor(2) });
  p.curve((x) => x * x - 4, { cls: 'curve-b' });
  p.curve((x) => 1 / (x * x - 4), { samples: 700 });
  p.vline(-2);
  p.vline(2);
  p.text(-1.9, -4.5, 'x = -2', { cls: 'small', anchor: 'end' });
  p.text(2.1, -4.5, 'x = 2', { cls: 'small', anchor: 'start' });
  writeUnder(p, [['dashed: y = f(x)', 'alt'], ['solid: y = 1/f(x)', 'alt']]);
  return p.svg(opts('reciprocal-of-a-function', 'The graph of y = 1/f(x)', 'A dashed upward parabola, f of x equals x squared minus 4, crossing the x-axis at minus 2 and 2. The solid curve y equals 1 over f of x has a vertical asymptote at each of those two crossing points. Between them it is a downward-opening piece below the axis, with a highest point where the parabola has its lowest. Outside them it lies above the axis and flattens towards it.'));
}

function graphCorner() {
  const p = graph({ xmin: -1, xmax: 5, ymin: -1.4, ymax: 4, grid: false, ticks: false });
  p.curve((x) => Math.abs(x - 2));
  p.point(2, 0, {});
  p.text(2, -0.85, 'corner', { cls: 'alt' });
  p.text(-0.8, 3.4, 'y = |x - 2|', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('graph-corner', 'A corner on a graph', 'The graph of y equals the modulus of x minus 2, a V shape. It comes down in a straight line to the point (2, 0) on the x-axis and goes up again in a straight line at a different slope. The point where the direction changes suddenly is marked and labelled corner.'));
}

function fOfModX() {
  const p = graph({ xmin: -4, xmax: 4, ymin: -6, ymax: 5, grid: false, ticks: false, ...marginFor(2) });
  p.curve((x) => 2 * x - 4, { from: -3, to: 0, cls: 'curve-b' });
  p.curve((x) => 2 * Math.abs(x) - 4);
  p.point(0, -4, { label: '(0, -4)', dx: 14, dy: 28 });
  writeUnder(p, [['solid: y = f(|x|)', 'alt'], ['dashed: left of f, dropped', 'small']]);
  return p.svg(opts('f-of-mod-x', 'The graph of y = f(|x|)', 'For f of x equal to 2x minus 4, the solid graph of y equals f of the modulus of x is a V shape with its point at (0, minus 4), crossing the x-axis at minus 2 and 2. Its right-hand half is the original line and its left-hand half is the mirror image in the y-axis. The original left-hand part of f is drawn dashed to show it has been dropped.'));
}

// ---- conics ----

function conicSection() {
  // Three conics side by side, each in its own box of the picture.
  const cx = [90, 260, 430];
  const cy = 170;
  let body = '';
  body += `<path class="curve" d="${Array.from({ length: 41 }, (_, i) => { const t = -1.6 + (3.2 * i) / 40; return `${i ? 'L' : 'M'}${(cx[0] - 40 + 40 * t * t).toFixed(1)} ${(cy + 55 * t).toFixed(1)}`; }).join(' ')}" ${noFill}/>`;
  body += `<ellipse class="curve" cx="${cx[1]}" cy="${cy}" rx="62" ry="40" ${noFill}/>`;
  for (const s of [-1, 1]) {
    body += `<path class="curve" d="${Array.from({ length: 41 }, (_, i) => { const u = -1.3 + (2.6 * i) / 40; return `${i ? 'L' : 'M'}${(cx[2] + s * 28 * Math.cosh(u)).toFixed(1)} ${(cy + 45 * Math.sinh(u)).toFixed(1)}`; }).join(' ')}" ${noFill}/>`;
  }
  body += text(cx[0], 292, 'parabola', { cls: '' }) + text(cx[1], 292, 'ellipse', { cls: '' }) + text(cx[2], 292, 'hyperbola', { cls: '' });
  body += text(cx[1], 60, 'a circle is a special ellipse', { cls: 'small' });
  return frame('conic-section', 'The three kinds of conic', 'Three curves side by side. A parabola, a single open curve like a U on its side. An ellipse, a closed oval. A hyperbola, made of two separate open branches facing away from each other. They are the three shapes made when a flat plane cuts a cone.', body);
}

const PARA = { xmin: -2.4, xmax: 4.6 };
const parabolaFigure = (extra, id, title, desc) => {
  const p = equal({ ...PARA, cy: 0, grid: false, ticks: false });
  p.parametric((t) => t * t, (t) => 2 * t, -1.12, 1.12);
  extra(p);
  return p.svg(opts(id, title, desc));
};

function standardParabola() {
  return parabolaFigure((p) => {
    p.vline(-1);
    p.point(1, 0, { label: 'focus (a, 0)', dx: 12, dy: 30, anchor: 'start' });
    p.text(-1.1, -1.9, 'x = -a', { cls: 'small', anchor: 'end' });
    p.text(2.0, 1.6, 'y^2 = 4ax', { cls: 'alt', anchor: 'start' });
  }, 'standard-parabola', 'The standard parabola y squared = 4ax', 'A parabola opening to the right with its vertex at the origin and the x-axis as its axis of symmetry. The focus is marked on the axis at (a, 0), and the dashed vertical line x equals minus a, the directrix, is on the other side of the vertex at the same distance.');
}

function conicFocus() {
  return parabolaFigure((p) => {
    p.vline(-1);
    p.line(1, 0, 1, 2, { cls: 'line' });
    p.line(1, 2, -1, 2, { cls: 'line' });
    p.point(1, 0, { label: 'S', dx: 10, dy: 28, anchor: 'start' });
    p.point(1, 2, { label: 'P', dx: 20, dy: 10, anchor: 'start' });
    p.point(-1, 2, { label: 'M', dx: -12, dy: -6, anchor: 'end' });
    p.text(-0.5, 1.45, 'PM', { cls: 'alt' });
    p.text(1.38, 1.0, 'PS', { cls: 'alt', anchor: 'start' });
  }, 'conic-focus', 'The focus of a conic', 'A parabola with its focus S marked on the axis, a dashed vertical directrix, and a point P on the curve. A line joins P to the focus S and a perpendicular line joins P to the point M on the directrix. The two lines PS and PM are drawn the same length.');
}

function latusRectum() {
  return parabolaFigure((p) => {
    p.line(1, -2, 1, 2, { cls: 'line' });
    p.point(1, 0, { label: 'S', dx: 12, dy: 28, anchor: 'start' });
    p.point(1, 2, {});
    p.point(1, -2, {});
    p.text(1.2, 1.0, 'latus rectum', { cls: 'small', anchor: 'start' });
    p.text(1.2, 0.55, 'length 4a', { cls: 'small', anchor: 'start' });
  }, 'latus-rectum', 'The latus rectum of a parabola', 'A parabola y squared equals 4ax with its focus S on the axis. A vertical chord through the focus, at right angles to the axis, is drawn from one side of the curve to the other, with a point at each end. It is labelled latus rectum, with length 4a.');
}

function conicTangent() {
  const p = equal({ ...PARA, cy: 0, grid: false, ticks: false });
  p.parametric((t) => t * t, (t) => 2 * t, -1.12, 1.12);
  p.straight(1, 1, { cls: 'tangent' });
  p.point(1, 2, { label: 'P', dx: 22, dy: 8, anchor: 'start' });
  p.text(-2.2, 0.3, 'tangent', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('conic-tangent', 'A tangent to a conic', 'A parabola opening to the right and a straight line touching it at one point P and nowhere else. The line follows the direction of the curve at P, and the curve lies on one side of it. This is the tangent at P.'));
}

function conicNormal() {
  const p = equal({ ...PARA, cy: 0, grid: false, ticks: false });
  p.parametric((t) => t * t, (t) => 2 * t, -1.12, 1.12);
  p.straight(1, 1, { cls: 'guide' });
  p.straight(-1, 3, { cls: 'curve-b' });
  p.point(1, 2, { label: 'P', dx: 22, dy: 8, anchor: 'start' });
  p.text(2.4, -0.9, 'normal', { cls: 'alt', anchor: 'start' });
  p.text(-2.2, 0.3, 'tangent', { cls: 'small', anchor: 'start' });
  return p.svg(opts('conic-normal', 'A normal to a conic', 'A parabola with the tangent at a point P drawn as a dashed line and, through the same point P, a second line at right angles to the tangent, labelled normal. The normal crosses the axis of the parabola and carries on beyond it.'));
}

function focalChord() {
  const p = equal({ xmin: -3, xmax: 7.2, cy: 0, grid: false, ticks: false });
  p.parametric((t) => t * t, (t) => 2 * t, -1.6, 1.6);
  p.line(2.25, 3, 4 / 9, -4 / 3, { cls: 'line' });
  p.point(1, 0, { label: 'S', dx: 12, dy: 28, anchor: 'start' });
  p.point(2.25, 3, { label: 'P', dx: 20, dy: 10, anchor: 'start' });
  p.point(4 / 9, -4 / 3, { label: 'Q', dx: 18, dy: 8, anchor: 'start' });
  p.text(3.3, 0.8, 'focal chord PQ', { cls: 'small', anchor: 'start' });
  return p.svg(opts('focal-chord', 'A focal chord', 'A parabola opening to the right with its focus S on the axis. A straight line joins two points P and Q of the parabola, one above the axis and one below, and passes exactly through the focus S. This chord through the focus is a focal chord.'));
}

function standardEllipse() {
  const p = equal({ xmin: -6.5, xmax: 6.5, cy: 0, grid: false, ticks: false });
  p.parametric((t) => 5 * Math.cos(t), (t) => 3 * Math.sin(t), 0, 2 * Math.PI);
  p.line(0, 0, 5, 0, { cls: 'line' });
  p.line(0, 0, 0, 3, { cls: 'line' });
  p.point(5, 0, { label: '(5, 0)', dx: 4, dy: 30, anchor: 'start' });
  p.point(0, 3, { label: '(0, 3)', dx: 12, dy: -8, anchor: 'start' });
  p.text(2.5, 0.55, 'a', { cls: 'alt' });
  p.text(-0.45, 1.5, 'b', { cls: 'alt' });
  p.text(-6.3, 3.9, 'x^2/25 + y^2/9 = 1', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('standard-ellipse', 'The standard ellipse', 'A closed oval centred on the origin, wider than it is tall. It crosses the x-axis at (5, 0) and the y-axis at (0, 3). The distance from the centre to the right-hand end is marked a and the distance from the centre to the top is marked b.'));
}

function hyperbolaFigure() {
  const p = equal({ xmin: -9, xmax: 9, cy: 0, grid: false, ticks: false, ...marginFor(1) });
  for (const s of [-1, 1]) p.parametric((u) => s * 5 * Math.cosh(u), (u) => 4 * Math.sinh(u), -1.15, 1.15);
  p.straight(0.8, 0, { cls: 'guide' });
  p.straight(-0.8, 0, { cls: 'guide' });
  p.point(5, 0, { label: '(5, 0)', dx: -10, dy: 30, anchor: 'end' }); // between the branches, clear of both
  p.point(-5, 0, { label: '(-5, 0)', dx: 10, dy: 30, anchor: 'start' });
  p.text(8.8, 5.3, 'asymptotes', { cls: 'small', anchor: 'end' });
  writeUnder(p, [['x^2/25 - y^2/16 = 1', 'alt']]);
  return p.svg(opts('hyperbola', 'The standard hyperbola', 'A hyperbola made of two separate branches, one opening to the right with its vertex at (5, 0) and one opening to the left with its vertex at (minus 5, 0). Two dashed straight lines through the origin, the asymptotes, are drawn, and each branch gets closer and closer to them without touching.'));
}

function rectangularHyperbola() {
  const p = equal({ xmin: -6, xmax: 6, cy: 0, grid: false, ticks: false });
  p.curve((x) => 4 / x, { samples: 600 });
  p.point(2, 2, { label: '(c, c)', dx: 12, dy: -10, anchor: 'start' });
  p.point(-2, -2, { label: '(-c, -c)', dx: -12, dy: 30, anchor: 'end' });
  p.text(-5.8, 3.4, 'xy = c^2', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('rectangular-hyperbola', 'The rectangular hyperbola', 'A hyperbola with one branch in the top right quarter of the picture and one in the bottom left. Both branches get closer and closer to the two axes, which are its asymptotes and are at right angles. The two nearest points to the origin are marked (c, c) and (minus c, minus c).'));
}

function translatedConic() {
  const p = equal({ xmin: -4.5, xmax: 8.5, cy: -0.5, grid: false, ticks: false });
  p.parametric((t) => 3 * Math.cos(t), (t) => 2 * Math.sin(t), 0, 2 * Math.PI, { cls: 'curve-b' });
  p.parametric((t) => 3 + 3 * Math.cos(t), (t) => -1 + 2 * Math.sin(t), 0, 2 * Math.PI);
  p.point(3, -1, { label: '(3, -1)', dx: 14, dy: 8, anchor: 'start' });
  p.text(-4.3, 3.2, 'dashed: x^2/9 + y^2/4 = 1', { cls: 'small', anchor: 'start' });
  return p.svg(opts('translated-conic', 'A translated conic', 'An ellipse drawn dashed and centred on the origin, and the same ellipse drawn solid after it has been moved 3 units to the right and 1 unit down. The new centre is marked at (3, minus 1). The shape and size are unchanged; only the position has moved.'));
}

function eccentricityFigure() {
  const p = equal({ xmin: -9, xmax: 3.5, cy: 0, grid: false, ticks: false, axes: false });
  const directrixX = 2;
  const conic = (e, cls) => {
    const pts = [];
    for (let i = 0; i <= 1400; i += 1) {
      const theta = -Math.PI + (2 * Math.PI * i) / 1400;
      const denominator = 1 + e * Math.cos(theta);
      if (denominator <= 1e-6) { pts.push([NaN, NaN]); continue; }
      const r = (e * directrixX) / denominator;
      pts.push([r * Math.cos(theta), r * Math.sin(theta)]);
    }
    insidePath(p, pts, cls);
  };
  conic(0.5, 'curve');
  conic(1, 'curve-b');
  conic(2, 'curve-c');
  p.vline(directrixX);
  p.point(0, 0, { label: 'S', dx: -8, dy: 28, anchor: 'end' });
  p.text(directrixX, p.ymax, 'directrix', { cls: 'small', dy: -10 });
  p.text(-8.8, 3.7, 'e = 1/2: ellipse', { cls: 'small', anchor: 'start' });
  p.text(-8.8, 2.55, 'e = 1: parabola', { cls: 'small', anchor: 'start' });
  p.text(-8.8, 1.4, 'e = 2: hyperbola', { cls: 'small', anchor: 'start' });
  return p.svg(opts('eccentricity', 'How the eccentricity changes the shape', 'Three curves that all share one focus S and one dashed vertical directrix to its right. With e equal to one half the curve is a small closed oval around the focus. With e equal to 1 it is a parabola that opens to the left. With e equal to 2 it is one branch of a hyperbola, which opens more widely to the left.'));
}

function fociAndDirectrices() {
  const p = equal({ xmin: -8, xmax: 8, cy: 0, grid: false, ticks: false });
  p.parametric((t) => 5 * Math.cos(t), (t) => 3 * Math.sin(t), 0, 2 * Math.PI);
  p.vline(6.25);
  p.vline(-6.25);
  p.point(4, 0, { label: 'S', dx: -4, dy: 30, anchor: 'end' });
  p.point(-4, 0, { label: "S'", dx: 4, dy: 30, anchor: 'start' });
  p.text(6.0, 3.9, 'x = 25/4', { cls: 'small', anchor: 'end' });
  p.text(-6.0, 3.9, 'x = -25/4', { cls: 'small', anchor: 'start' });
  return p.svg(opts('foci-and-directrices', 'The foci and directrices of an ellipse', 'An ellipse centred on the origin, wider than it is tall. Two points on the x-axis inside the ellipse, one on each side of the centre and at equal distances from it, are marked as the foci S and S dash. Two dashed vertical lines, one outside each end of the ellipse, are the directrices, at equal distances from the centre.'));
}

export const FIGS = {
  'roots-sum-and-product': rootsSumAndProduct(),
  'standard-sums': standardSums(),
  'telescoping-series': telescopingSeries(),
  'sign-diagram': signDiagram(),
  'vertical-asymptote': verticalAsymptote(),
  'horizontal-asymptote': horizontalAsymptote(),
  'oblique-asymptote': obliqueAsymptote(),
  'graph-branch': graphBranch(),
  'hole-in-graph': holeInGraph(),
  'range-by-discriminant': rangeByDiscriminant(),
  'modulus-of-a-function': modulusOfAFunction(),
  'reciprocal-of-a-function': reciprocalOfAFunction(),
  'graph-corner': graphCorner(),
  'f-of-mod-x': fOfModX(),
  'conic-section': conicSection(),
  'standard-parabola': standardParabola(),
  'standard-ellipse': standardEllipse(),
  hyperbola: hyperbolaFigure(),
  'rectangular-hyperbola': rectangularHyperbola(),
  'translated-conic': translatedConic(),
  'conic-focus': conicFocus(),
  eccentricity: eccentricityFigure(),
  'foci-and-directrices': fociAndDirectrices(),
  'latus-rectum': latusRectum(),
  'conic-tangent': conicTangent(),
  'conic-normal': conicNormal(),
  'focal-chord': focalChord(),
};
