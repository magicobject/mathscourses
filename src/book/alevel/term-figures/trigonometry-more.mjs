// More pictures for trigonometry glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/trigonometry.mjs. Graphs are drawn from their functions with graph() (angles in degrees on the
// x-axis); triangles and the compass are drawn in pixel coordinates (y measured down) with the helpers of draw.mjs.
import { frame, clearGraph as graph, graph as plainGraph, opts, text, seg, ring, poly, TINT } from './draw.mjs';

const RAD = Math.PI / 180;
const THETA = '\u03b8';
const DEG = '\u00b0';
const sinDeg = (x) => Math.sin(x * RAD);
const degTicks = (v) => `${v}${DEG}`;

/** A graph of angles in degrees from -30 to 390 (one full turn with room at each end). */
const turn = (o = {}, factory = graph) => factory({ xmin: -30, xmax: 390, ymin: -1.5, ymax: 1.5, xstep: 90, ystep: 0.5, xtickFormat: degTicks, ...o });

/** A square corner mark at (x, y) for a right angle between directions (ux, uy) and (vx, vy). */
const corner = (x, y, ux, uy, vx, vy, s = 18) => poly([[x + ux * s, y + uy * s], [x + ux * s + vx * s, y + uy * s + vy * s], [x + vx * s, y + vy * s]], { cls: 'line', fill: 'none' }).replace('<polygon', '<polyline').replace(/ style="[^"]*"/, ' style="fill:none"');

/** A right-angled triangle with the angle theta at A (bottom left) and the right angle at B (bottom right). */
function rightTriangle(id, title, desc, { A, adj, opp, labels, bottom }) {
  const B = [A[0] + adj, A[1]];
  const C = [B[0], A[1] - opp];
  const angle = Math.atan2(opp, adj);
  let body = poly([A, B, C], { cls: 'line', fill: TINT }) + corner(B[0], B[1], -1, 0, 0, -1);
  body += `<path class="line" d="M${A[0] + 58} ${A[1]} A58 58 0 0 0 ${(A[0] + 58 * Math.cos(angle)).toFixed(1)} ${(A[1] - 58 * Math.sin(angle)).toFixed(1)}" style="fill:none"/>`;
  body += text(A[0] + 84, A[1] - 10, THETA, { cls: 'alt' });
  body += text((A[0] + B[0]) / 2, A[1] + 34, labels.adj, { cls: 'alt' });
  body += text(B[0] + 16, (B[1] + C[1]) / 2 + 8, labels.opp, { cls: 'alt', anchor: 'start' });
  body += text((A[0] + C[0]) / 2 - 18, (A[1] + C[1]) / 2 - 14, labels.hyp, { cls: 'alt', anchor: 'end' });
  body += text(260, bottom, labels.caption, { cls: 'big' });
  return frame(id, title, desc, body, { height: 384 });
}

function bearingFigure() {
  const cx = 180;
  const cy = 182;
  const r = 116;
  const a = 72 * RAD;
  const bx = cx + 170 * Math.sin(a);
  const by = cy - 170 * Math.cos(a);
  const arcEnd = [cx + 66 * Math.sin(a), cy - 66 * Math.cos(a)];
  const body = ring(cx, cy, r, { cls: 'guide' })
    + seg(cx, cy, cx, cy - r - 8, 'line') + seg(cx, cy, cx + r + 8, cy, 'guide') + seg(cx, cy, cx, cy + r + 8, 'guide') + seg(cx, cy, cx - r, cy, 'guide')
    + seg(cx, cy, bx, by, 'curve')
    + `<path class="line" d="M${cx} ${cy - 66} A66 66 0 0 1 ${arcEnd[0].toFixed(1)} ${arcEnd[1].toFixed(1)}" style="fill:none"/>`
    + text(cx, cy - r - 20, 'N  000\u00b0') + text(cx + r + 14, cy + 8, '090\u00b0', { anchor: 'start' }) + text(cx, cy + r + 34, '180\u00b0') + text(cx - r - 7, cy + 8, '270\u00b0', { anchor: 'end' })
    + text(cx + 100, cy - 74, '072\u00b0', { cls: 'alt', anchor: 'start' })
    + `<circle class="pt" cx="${cx}" cy="${cy}" r="8"/><circle class="pt" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="8"/>`
    + text(cx - 16, cy + 32, 'A', { cls: 'big' }) + text(bx + 10, by - 12, 'B', { cls: 'big', anchor: 'start' })
    + text(445, 250, 'measured', { cls: 'small' }) + text(445, 276, 'clockwise', { cls: 'small' }) + text(445, 302, 'from north', { cls: 'small' })
    + text(260, 366, 'the bearing of B from A is 072\u00b0', { cls: 'alt' });
  return frame('bearing', 'A bearing', 'A compass drawn at point A with north at the top, marked 000, east 090, south 180 and west 270 degrees. A thick line leaves A towards a point B, a little north of east. An arc runs clockwise from the north line to this line and is labelled 072 degrees: the bearing of B from A is measured clockwise from north.', body, { height: 384 });
}

function includedAngle() {
  const A = [110, 280];
  const B = [440, 280];
  const C = [260, 70];
  const ang = Math.atan2(A[1] - C[1], C[0] - A[0]);
  const body = poly([A, B, C], { cls: 'line', fill: 'none' })
    + `<path class="curve" d="M${A[0] + 64} ${A[1]} A64 64 0 0 0 ${(A[0] + 64 * Math.cos(ang)).toFixed(1)} ${(A[1] - 64 * Math.sin(ang)).toFixed(1)}" style="stroke-width:6;fill:${TINT}"/>`
    + text(A[0] - 18, A[1] + 22, 'A', { cls: 'big alt' }) + text(B[0] + 16, B[1] + 22, 'B', { cls: 'big' }) + text(C[0], C[1] - 14, 'C', { cls: 'big' })
    + text((A[0] + B[0]) / 2, A[1] + 38, 'side c') + text((A[0] + C[0]) / 2 - 22, (A[1] + C[1]) / 2 - 6, 'side b', { anchor: 'end' }) + text((B[0] + C[0]) / 2 + 22, (B[1] + C[1]) / 2 - 6, 'side a', { anchor: 'start' })
    + text(285, 236, 'included angle A', { cls: 'alt', anchor: 'middle' }) + text(260, 350, 'the angle between sides b and c', { cls: 'small' });
  return frame('included-angle', 'The included angle', 'A triangle ABC with its sides marked a, b and c. The corner at A is drawn with a thick arc between the two sides that meet there, b and c. That angle, A, is the included angle of sides b and c. Side a, opposite it, is not one of the sides that make the angle.', body, { height: 372 });
}

function quadrants() {
  // No O: it would sit beside -1 and read as -10. The quadrant numbers are well away from the points' names.
  const p = graph({ xmin: -5, xmax: 5, ymin: -4, ymax: 4, xstep: 1, ystep: 1, height: 400, origin: false });
  p.text(1.7, 2.9, '1', { cls: 'big alt' }).text(-1.7, 2.9, '2', { cls: 'big alt' }).text(-1.7, -3.2, '3', { cls: 'big alt' }).text(1.7, -3.2, '4', { cls: 'big alt' });
  p.point(3, 2, { label: '(3, 2)', dx: 12, dy: -10, anchor: 'start' }).point(-3, 2, { label: '(-3, 2)', dx: -12, dy: -10, anchor: 'end' });
  p.point(-3, -2, { label: '(-3, -2)', dx: -12, dy: 26, anchor: 'end' }).point(3, -2, { label: '(3, -2)', dx: 12, dy: 26, anchor: 'start' });
  return p.svg(opts('quadrant', 'The four quadrants', 'The x-axis and y-axis split the grid into four quarters, numbered 1 to 4 going anticlockwise from the top right: 1 top right, 2 top left, 3 bottom left and 4 bottom right. One point is marked in each quarter: (3, 2), (-3, 2), (-3, -2) and (3, -2).'));
}

function identityGraph() {
  const p = turn({ ymin: -0.4, ymax: 1.5 });
  p.curve((x) => sinDeg(x) ** 2, { from: 0, to: 360, cls: 'curve-b' });
  p.curve((x) => Math.cos(x * RAD) ** 2, { from: 0, to: 360, cls: 'curve-c' });
  p.line(0, 1, 360, 1, { cls: 'curve' });
  p.text(180, 1.28, 'sin^2(x) + cos^2(x) = 1', { cls: 'alt' });
  p.text(90, 0.15, 'cos^2(x)', { cls: 'small' }).text(180, 0.15, 'sin^2(x)', { cls: 'small' });
  return p.svg(opts('trigonometric-identity', 'An identity is true for every angle', 'Three curves for angles from 0 to 360 degrees. The dashed curve is sin squared x, which rises and falls between 0 and 1. The dotted curve is cos squared x, which does the opposite. Their total, the thick line, is always exactly 1 whatever the angle: a flat line at height 1. This is the identity sin squared plus cos squared equals 1.'));
}

// Drawn as before #861, without outlined labels: the outlines cut its lines.
function equationGraph() {
  const p = turn({ ymin: -1.5, ymax: 1.5 }, plainGraph);
  p.curve((x) => sinDeg(2 * x), { from: 0, to: 360 });
  p.hline(0.5, { cls: 'curve-b' });
  for (const x of [15, 75, 195, 255]) p.point(x, 0.5, { label: `${x}${DEG}`, dx: 0, dy: -16, anchor: 'middle', cls: 'small' });
  p.text(300, 0.5, 'y = 0.5', { cls: 'small', anchor: 'start', dx: 14, dy: -8 });
  p.text(180, -1.3, 'y = sin(2x)', { cls: 'alt' });
  return p.svg(opts('trigonometric-equation', 'Solving a trigonometric equation on a graph', 'The graph of y equals sin(2x) for angles from 0 to 360 degrees, which has two complete waves. A dashed horizontal line at y equals 0.5 cuts the curve at four marked points, at 15, 75, 195 and 255 degrees. These four angles are the solutions of sin(2x) equals 0.5 in this range.'));
}

// Drawn as before #861, without outlined labels: the outlines cut its lines.
function quadraticTrig() {
  const p = turn({ ymin: -1.5, ymax: 1.5 }, plainGraph);
  p.curve(sinDeg, { from: 0, to: 360 });
  p.hline(0.5, { cls: 'curve-b' }).hline(-1, { cls: 'curve-c' });
  for (const x of [30, 150]) p.point(x, 0.5, { label: `${x}${DEG}`, dx: 0, dy: -16, anchor: 'middle', cls: 'small' });
  p.point(270, -1, { label: `270${DEG}`, dx: 0, dy: -16, anchor: 'middle', cls: 'small' });
  p.text(330, 0.5, 'sin(x) = 1/2', { cls: 'small', dy: -12 });
  p.text(60, -1, 'sin(x) = -1', { cls: 'small', dy: -12 });
  return p.svg(opts('trig-quadratic', 'The two roots of a trig quadratic', 'The graph of y equals sin(x) from 0 to 360 degrees. A dashed line at y equals 1 over 2 cuts it at 30 and 150 degrees, and a dotted line at y equals minus 1 just touches the bottom of the curve at 270 degrees. The three marked angles 30, 150 and 270 are the solutions of the quadratic in sin(x).'));
}

function rejectedValue() {
  const p = turn({ ymin: -2.5, ymax: 2.5, ystep: 1 });
  p.curve(sinDeg, { from: 0, to: 360 });
  p.hline(2, { cls: 'curve-c' }).hline(-1, { cls: 'curve-b' });
  p.point(270, -1, { label: `kept: 270${DEG}`, dx: 0, dy: 34, anchor: 'middle', cls: 'small' });
  p.text(190, 2, 'sin(x) = 2: never happens, so rejected', { cls: 'small', dy: -12 });
  p.text(60, -1, 'sin(x) = -1', { cls: 'small', dy: 26 });
  return p.svg(opts('rejected-value', 'A rejected value', 'The graph of y equals sin(x) from 0 to 360 degrees, which never goes above 1 or below minus 1. A dotted line at y equals 2 lies above the curve and never meets it, so sin(x) equals 2 has no solution and is rejected. A dashed line at y equals minus 1 touches the curve once, at the marked point at 270 degrees, which is kept.'));
}

function tangentIdentity() {
  return rightTriangle('tangent-identity', 'tan is sin over cos', 'A right-angled triangle with angle theta at the bottom left and its longest side, the hypotenuse, marked 1. The side next to the angle is cos(theta) and the side opposite it is sin(theta). Dividing the opposite by the adjacent gives tan(theta) equals sin(theta) over cos(theta).', {
    A: [70, 290], adj: 330 * Math.cos(35 * RAD), opp: 330 * Math.sin(35 * RAD), labels: { adj: 'cos(\u03b8)', opp: 'sin(\u03b8)', hyp: '1', caption: 'tan(\u03b8) = sin(\u03b8) \u00f7 cos(\u03b8)' }, bottom: 366,
  });
}

function tanSec() {
  return rightTriangle('tan-sec-identity', '1 + tan squared = sec squared', 'A right-angled triangle with angle theta at the bottom left. The side next to the angle is 1, the side opposite is tan(theta) and the hypotenuse is sec(theta). Pythagoras on this triangle gives 1 plus tan squared theta equals sec squared theta.', {
    A: [70, 290], adj: 250, opp: 250 * Math.tan(38 * RAD), labels: { adj: '1', opp: 'tan(\u03b8)', hyp: 'sec(\u03b8)', caption: '1 + tan^2(\u03b8) = sec^2(\u03b8)' }, bottom: 366,
  });
}

function cotCosec() {
  return rightTriangle('cot-cosec-identity', '1 + cot squared = cosec squared', 'A right-angled triangle with angle theta at the bottom left. The side opposite the angle is 1, the side next to it is cot(theta) and the hypotenuse is cosec(theta). Pythagoras on this triangle gives 1 plus cot squared theta equals cosec squared theta.', {
    A: [70, 290], adj: 250 / Math.tan(38 * RAD), opp: 250, labels: { adj: 'cot(\u03b8)', opp: '1', hyp: 'cosec(\u03b8)', caption: '1 + cot^2(\u03b8) = cosec^2(\u03b8)' }, bottom: 366,
  });
}

function inTermsOfPi() {
  const cx = 260;
  const cy = 280;
  const r = 190;
  const rays = [[0, '0'], [30, '\u03c0/6'], [45, '\u03c0/4'], [60, '\u03c0/3'], [90, '\u03c0/2'], [120, '2\u03c0/3'], [135, '3\u03c0/4'], [150, '5\u03c0/6'], [180, '\u03c0']];
  let body = `<path class="curve" d="M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}" style="fill:none"/>` + seg(cx - r, cy, cx + r, cy, 'line');
  for (const [d, t] of rays) {
    const a = d * RAD;
    const x = cx + r * Math.cos(a);
    const y = cy - r * Math.sin(a);
    body += seg(cx, cy, x, y, d === 0 || d === 180 ? 'line' : 'guide');
    const lx = cx + (r + 18) * Math.cos(a);
    const ly = cy - (r + 18) * Math.sin(a);
    body += text(lx, ly + (d === 90 ? 0 : 8) - (d > 0 && d < 180 ? 6 : 0), t, { cls: 'alt', anchor: Math.cos(a) > 0.2 ? 'start' : Math.cos(a) < -0.2 ? 'end' : 'middle' });
  }
  body += text(cx, cy + 40, '\u03c0 radians = 180\u00b0', { cls: 'alt' }) + text(cx, cy + 74, 'exact angles are left in terms of \u03c0', { cls: 'small' });
  return frame('in-terms-of-pi', 'Angles in terms of pi', 'A half circle with nine rays from its centre, spaced round from the right-hand end to the left-hand end. They are labelled in radians as exact multiples of pi: 0, pi over 6, pi over 4, pi over 3, pi over 2, 2 pi over 3, 3 pi over 4, 5 pi over 6 and pi. The note says pi radians is 180 degrees.', body, { height: 372 });
}

// Drawn as before #861, without outlined labels: the outlines cut its lines.
function inverseComposite() {
  const p = plainGraph({ xmin: -180, xmax: 360, ymin: -110, ymax: 110, xstep: 90, ystep: 45, xtickFormat: degTicks, ytickFormat: degTicks });
  p.curve((x) => x, { from: -90, to: 90, cls: 'curve-b' });
  p.curve((x) => Math.asin(sinDeg(x)) / RAD, { samples: 720 });
  p.point(150, 30, { label: `(150${DEG}, 30${DEG})`, dx: 14, dy: -14, anchor: 'start' });
  p.text(355, 100, 'y = sin^-1(sin(x))', { cls: 'alt', anchor: 'end' });
  return p.svg(opts('trig-inverse-composite', 'The inverse sine of a sine', 'The graph of y equals the inverse sine of sin(x), for angles from minus 180 to 360 degrees. It is a zigzag that never goes above 90 or below minus 90 degrees. Between minus 90 and 90 degrees it follows the straight line y equals x, drawn dashed. Beyond that it turns back. The point (150, 30) is marked: the inverse sine of sin(150 degrees) is 30 degrees.'));
}

function doubleAngle() {
  const p = turn({ ymin: -1.5, ymax: 1.5 });
  p.curve(sinDeg, { from: 0, to: 360, cls: 'curve-b' });
  p.curve((x) => sinDeg(2 * x), { from: 0, to: 360 });
  p.text(315, 1.3, 'sin(2x): two waves', { cls: 'alt small', anchor: 'middle' });
  p.text(270, -1.33, 'sin(x) (dashed)', { cls: 'small' });
  return p.svg(opts('double-angle-formulae', 'Doubling the angle doubles the speed', 'Two sine curves for angles from 0 to 360 degrees. The dashed curve is sin(x), with one full wave. The solid curve is sin(2x), which goes through two full waves in the same range: doubling the angle makes the curve repeat twice as fast.'));
}

function provingIdentity() {
  const p = graph({ xmin: -135, xmax: 315, ymin: -4, ymax: 4, xstep: 90, ystep: 1, xtickFormat: degTicks, top: 70 });
  p.curve((x) => Math.tan(x * RAD), { samples: 720 });
  p.curve((x) => Math.sin(2 * x * RAD) / (1 + Math.cos(2 * x * RAD)), { cls: 'curve-c', samples: 720 });
  p.note(24, 32, 'the two sides draw the same curve', { cls: 'alt small' });
  return p.svg(opts('proving-an-identity', 'Two sides of an identity give the same curve', 'Two curves drawn on top of each other: y equals tan(x) (solid) and y equals sin(2x) over 1 plus cos(2x) (dotted). They follow exactly the same path, with the same breaks where tan(x) has no value, because the two expressions are identical.'));
}

export const FIGS = {
  bearing: bearingFigure(),
  'included-angle': includedAngle(),
  quadrant: quadrants(),
  'trigonometric-identity': identityGraph(),
  'trigonometric-equation': equationGraph(),
  'tangent-identity': tangentIdentity(),
  'tan-sec-identity': tanSec(),
  'cot-cosec-identity': cotCosec(),
  'trig-quadratic': quadraticTrig(),
  'rejected-value': rejectedValue(),
  'in-terms-of-pi': inTermsOfPi(),
  'trig-inverse-composite': inverseComposite(),
  'double-angle-formulae': doubleAngle(),
  'proving-an-identity': provingIdentity(),
};
