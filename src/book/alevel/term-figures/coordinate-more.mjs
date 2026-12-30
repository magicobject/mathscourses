// More pictures for coordinate-geometry glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/coordinate.mjs. Every curve is drawn from its equation or its parametric equations.
import { clearGraph as graph, clearEqual as equal, opts, TINT } from './draw.mjs';

const TWO_PI = 2 * Math.PI;

function generalForm() {
  const p = graph({ xmin: -4, xmax: 5, ymin: -2, ymax: 5, xstep: 1, ystep: 1 });
  p.curve((x) => (2 / 3) * x + 1); // 2x - 3y + 3 = 0
  p.line(0, 1, 3, 1, { cls: 'guide' }).line(3, 1, 3, 3, { cls: 'guide' });
  p.text(1.5, 1, 'across 3', { cls: 'small', dy: 28 }).text(3, 2, 'up 2', { cls: 'small', anchor: 'start', dx: 12 });
  p.text(0.3, 4.5, '2x - 3y + 3 = 0', { cls: 'alt', anchor: 'start' });
  p.point(-1.5, 0, { label: '(-1.5, 0)', dx: -8, dy: -16, anchor: 'end' }).point(0, 1, { label: '(0, 1)', dx: -34, dy: -10, anchor: 'end' });
  return p.svg(opts('general-form-of-a-line', 'A line in the form ax + by + c = 0', 'The straight line 2x minus 3y plus 3 equals 0, which is the line y equals two thirds x plus 1. It crosses the x-axis at (-1.5, 0) and the y-axis at (0, 1), both marked. A dashed step of 3 across and 2 up shows its gradient of two thirds.'));
}

function circumcircle() {
  const p = equal({ xmin: -5.5, xmax: 12.5, cy: 4, ticks: false, grid: false });
  p.parametric((t) => 3 + 5 * Math.cos(t), (t) => 4 + 5 * Math.sin(t), 0, TWO_PI, { cls: 'curve-b' });
  p.raw(`<polygon class="line" style="fill:${TINT};fill-opacity:.6" points="${[[0, 0], [6, 0], [0, 8]].map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ')}"/>`);
  p.point(0, 0, { label: 'P', dx: -22, dy: 30, anchor: 'middle' }).point(6, 0, { label: 'Q', dx: 14, dy: 30, anchor: 'middle' }).point(0, 8, { label: 'R', dx: -22, dy: -4, anchor: 'middle' });
  p.point(3, 4, { label: 'centre (3, 4)', dx: 16, dy: 6, anchor: 'start' });
  p.raw(`<polyline class="line" style="fill:none" points="${p.X(0) + 20},${p.Y(0)} ${p.X(0) + 20},${p.Y(0) - 20} ${p.X(0)},${p.Y(0) - 20}"/>`);
  return p.svg(opts('circumcircle', 'A circumcircle', 'A right-angled triangle PQR with P at the origin, Q at (6, 0) and R at (0, 8), shaded. A dashed circle passes through all three corners. Its centre, marked at (3, 4), is the midpoint of the side QR, which is a diameter.'));
}

function circlesMeet() {
  const p = equal({ xmin: -6.5, xmax: 12.5, cy: 0, ticks: false, grid: false });
  p.parametric((t) => 5 * Math.cos(t), (t) => 5 * Math.sin(t), 0, TWO_PI);
  p.parametric((t) => 6 + 3 * Math.cos(t), (t) => 3 * Math.sin(t), 0, TWO_PI, { cls: 'curve-b' });
  const meetX = 13 / 3;
  const meetY = Math.sqrt(56) / 3;
  p.line(0, 0, 6, 0, { cls: 'guide' }).line(0, 0, meetX, meetY, { cls: 'guide' }).line(6, 0, meetX, meetY, { cls: 'guide' });
  p.text(2.0, 1.45, '5', { cls: 'alt', dx: -14 }).text(5.4, 1.75, '3', { cls: 'alt', dx: 18 }).text(3, 0, '6', { dy: 30 });
  p.point(meetX, meetY).point(meetX, -meetY);
  p.point(0, 0, {}).point(6, 0, {});
  p.text(0, 0, 'A', { dy: -14, dx: -18 }).text(6, 0, 'B', { dy: -14, dx: 18 });
  p.text(8.2, -3.2, 'the circles', { cls: 'small alt', anchor: 'start' }).text(8.2, -4.2, 'cross twice', { cls: 'small alt', anchor: 'start' });
  return p.svg(opts('circles-meet', 'Two circles that cross', 'A circle of radius 5 centred at A and a dashed circle of radius 3 centred at B, with A and B 6 apart on a line. The circles overlap and cross at two marked points, one above and one below the line AB. Dashed lines join A and B to the upper crossing point, forming a triangle with sides 5, 3 and 6.'));
}

function eliminateParameter() {
  const p = equal({ xmin: -6.2, xmax: 6.2, cy: 0, ticks: false, grid: false, top: 48, bottom: 100 });
  const t0 = 0.9;
  p.parametric((t) => 3 * Math.cos(t), (t) => 3 * Math.sin(t), 0, TWO_PI);
  p.line(0, 0, 3 * Math.cos(t0), 3 * Math.sin(t0), { cls: 'guide' });
  p.point(3 * Math.cos(t0), 3 * Math.sin(t0), { label: 'one value of t', dx: 14, dy: -12, anchor: 'start' });
  p.note(32, 290, 'x = 3 cos(t),   y = 3 sin(t)', { cls: 'alt' });
  p.note(32, 330, 'cos^2(t) + sin^2(t) = 1,  so  x^2 + y^2 = 9', { cls: '' });
  return p.svg(opts('eliminate-parameter', 'Removing the parameter', 'A circle of radius 3 centred at the origin, drawn from the pair of equations x equals 3 cos(t) and y equals 3 sin(t). One point is marked, for one value of t. Underneath, the working uses cos squared plus sin squared equals 1 to remove t and leave the single equation x squared plus y squared equals 9.'));
}

function parameterRange() {
  const p = graph({ xmin: -2, xmax: 5, ymin: -1, ymax: 6, xstep: 1, ystep: 1 });
  p.curve((x) => (x - 1) ** 2, { cls: 'curve-b' });
  p.parametric((t) => t + 1, (t) => t * t, 0, 2);
  p.point(1, 0, { label: 't = 0', dx: -12, dy: 56, anchor: 'middle' }).point(3, 4, { label: 't = 2', dx: -14, dy: -14, anchor: 'end' });
  p.text(-1.9, 5.4, 'whole curve (dashed)', { cls: 'small', anchor: 'start' });
  p.text(3.1, 1.8, '0 \u2264 t \u2264 2', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('parameter-range', 'The parameter range picks the part of the curve', 'The parabola y equals x minus 1, squared, drawn dashed. Only one piece of it is drawn solid, the piece from the point (1, 0), marked t equals 0, to the point (3, 4), marked t equals 2. The range of values of t decides which part of the curve is drawn.'));
}

function selfIntersection() {
  const p = graph({ xmin: -18, xmax: 12, ymin: -50, ymax: 50, xstep: 6, ystep: 25 });
  p.parametric((t) => t * t - 16, (t) => t ** 3 - 16 * t, -5, 5);
  p.point(0, 0);
  p.line(-10, -33, -0.7, -1.5, { cls: 'guide' });
  p.text(-17.5, -34, 'crosses itself:', { cls: 'alt', anchor: 'start' }).text(-17.5, -43, 't = 4 and t = -4', { cls: 'alt small', anchor: 'start' });
  return p.svg(opts('self-intersection', 'A curve that crosses itself', 'A curve drawn from x equals t squared minus 16 and y equals t cubed minus 16t. It forms a loop on the left and its two ends spread out to the right. The curve passes through the origin twice, once for t equals 4 and once for t equals minus 4, so it crosses itself there. The crossing point is marked.'));
}

function ellipseFigure() {
  // The same scale both ways, stopping short of 5 across and 4 up. The curve runs level through 3 and upright through 4,
  // so those four numbers sit just outside it, beside their ticks. No "O", which would crowd the -1. The equation goes
  // under the graph.
  const atEnd = (end) => (v) => (Math.abs(v) === end ? '' : String(v).replace('-', '\u2212'));
  const p = equal({ xmin: -4.9, xmax: 4.9, cy: 0, xstep: 1, ystep: 1, height: 460, bottom: 91, origin: false, xtickFormat: atEnd(4), ytickFormat: atEnd(3) });
  p.parametric((t) => 4 * Math.cos(t), (t) => 3 * Math.sin(t), 0, TWO_PI);
  p.point(4, 0, {}).point(0, 3, {});
  p.text(4, 0, '4', { cls: 'small', anchor: 'start', dx: 9, dy: 32 }).text(-4, 0, '-4', { cls: 'small', anchor: 'end', dx: -9, dy: 32 });
  p.text(0, 3, '3', { cls: 'small', anchor: 'end', dx: -12, dy: -9 }).text(0, -3, '-3', { cls: 'small', anchor: 'end', dx: -12, dy: 25 });
  p.note(260, 440, 'x\u00b2/16 + y\u00b2/9 = 1', { cls: 'alt', anchor: 'middle' });
  return p.svg(opts('ellipse', 'An ellipse', 'An oval curve centred at the origin, 8 units wide and 6 units tall. It meets the x-axis at x equals 4 and minus 4 and the y-axis at y equals 3 and minus 3. Its equation, x squared over 16 plus y squared over 9 equals 1, is written underneath, outside the curve.'));
}

function trajectory() {
  const p = graph({ xmin: -4, xmax: 44, ymin: -2, ymax: 16, xstep: 12, ystep: 4 });
  p.parametric((t) => 12 * t, (t) => 16 * t - 5 * t * t, 0, 3.2);
  for (const t of [0, 1, 2, 3]) p.point(12 * t, 16 * t - 5 * t * t, { label: `t = ${t}`, dx: t === 1 ? -14 : 14, dy: -14, anchor: t === 1 ? 'end' : 'start' });
  p.text(30, 14.8, 'the ball\'s path', { cls: 'alt' });
  return p.svg(opts('trajectory', 'The trajectory of a ball', 'The path of a ball thrown from the origin, drawn from x equals 12t and y equals 16t minus 5t squared. It rises in a smooth arch to a peak and falls back towards the ground. Four points on the path are marked and labelled with the times t equals 0, 1, 2 and 3 seconds.'));
}

export const FIGS = {
  'general-form-of-a-line': generalForm(),
  circumcircle: circumcircle(),
  'circles-meet': circlesMeet(),
  'eliminate-parameter': eliminateParameter(),
  'parameter-range': parameterRange(),
  'self-intersection': selfIntersection(),
  ellipse: ellipseFigure(),
  trajectory: trajectory(),
};
