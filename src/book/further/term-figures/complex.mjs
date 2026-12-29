// Pictures for the Further Pure "Complex numbers" glossary terms (strand fp-complex): { '<term id>': '<svg ...>' }.
// Every picture is an Argand diagram with the same scale on both axes (so a right angle looks like one), drawn with the A-level
// helpers (../../alevel/term-figures/draw.mjs) and styled by public/css/book-alevel.css. Shapes are told apart by line style as well
// as by colour: solid for the thing being defined, dashed or dotted for helpers.
import { equal, opts, garrow } from '../../alevel/term-figures/draw.mjs';
import { withoutOriginLabel } from './tick-labels.mjs';

const THETA = '\u03b8';
const PI = '\u03c0';
const ALPHA = '\u03b1';
const BETA = '\u03b2';
const OMEGA = '\u03c9';
const MODULUS_BARS = '|';
const TURN = 2 * Math.PI;
const TWO_LINE_MARGIN = 100;
const TALL = TWO_LINE_MARGIN - 52;

const imaginaryTick = (y) => (y === 1 ? 'i' : y === -1 ? '-i' : `${y}i`);

/** An Argand diagram: x runs from xmin to xmax, the imaginary axis is centred on cy, and the vertical ticks read i, 2i, 3i. */
function argand({ xmin, xmax, cy, height = 360, ...rest }) {
  return equal({ xmin, xmax, cy, height, xlabel: 'Re', ylabel: 'Im', grid: false, ytickFormat: imaginaryTick, ...rest });
}

/** A curved arc of the circle with centre (cx, cy) and radius r, from angle from to angle to (radians). */
const arc = (p, cx, cy, r, from, to, cls = 'line') => p.parametric((t) => cx + r * Math.cos(t), (t) => cy + r * Math.sin(t), from, to, { cls, samples: 90 });

/** A whole circle. */
const circle = (p, cx, cy, r, cls = 'curve') => arc(p, cx, cy, r, 0, TURN, cls);

/** A small square marking a right angle at (x, y), between the unit directions u and v. */
function rightAngle(p, x, y, u, v, size = 0.2) {
  const a = [x + size * u[0], y + size * u[1]];
  const b = [x + size * (u[0] + v[0]), y + size * (u[1] + v[1])];
  const c = [x + size * v[0], y + size * v[1]];
  p.line(a[0], a[1], b[0], b[1]).line(b[0], b[1], c[0], c[1]);
}

/** The axes drawn again on top of a shaded region, so the shading never hides them. */
function axesOnTop(p) {
  p.line(p.xmin, 0, p.xmax, 0, { cls: 'axis' }).line(0, p.ymin, 0, p.ymax, { cls: 'axis' });
}

/**
 * One or two lines of explanation in the margin under the picture (the margin is free of axis labels). Two lines need the taller
 * margin of a picture built with { bottom: TWO_LINE_MARGIN, height: ... + TWO_LINE_MARGIN - 52 }. Each line is [text, extra class].
 */
function footnote(p, lines) {
  const bottomOfPlot = 44 + p.h;
  lines.forEach(([text, extra], index) => {
    const baseline = bottomOfPlot + (lines.length === 1 ? 36 : 34 + 30 * index);
    p.note(lines.length === 1 ? 70 : 36, baseline, text, { cls: extra });
  });
}

const point = (modulus, angle) => [modulus * Math.cos(angle), modulus * Math.sin(angle)];

export const FIGS = {};
const add = (id, p, title, desc) => { FIGS[id] = p.svg(opts(id, title, desc)); };
const addWithoutOrigin = (id, p, title, desc) => { add(id, p, title, desc); FIGS[id] = withoutOriginLabel(FIGS[id]); };

// ---- complex-arithmetic ----

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1.5 });
  p.line(3, 0, 3, 2, { cls: 'guide' }).line(0, 2, 3, 2, { cls: 'guide' });
  garrow(p, 0, 0, 3, 2, { colour: 'strand', width: 5 });
  p.point(3, 2, { label: 'z = 3 + 2i', dx: 0, dy: -16, anchor: 'middle' });
  p.text(1.5, 0, '3 across', { cls: 'small', dy: -14 }).text(3, 1, '2 up', { cls: 'small', dx: 14, anchor: 'start' });
  add('argand-diagram', p, 'The Argand diagram', 'A plane with a horizontal real axis marked Re and a vertical imaginary axis marked Im, both on the same scale. The number 3 plus 2i is the point 3 across and 2 up, with an arrow from the origin to it and dashed lines down to the real axis and across to the imaginary axis.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1.5 });
  p.line(3, 0, 3, 2, { cls: 'guide' });
  p.line(0, 0, 3, 0, { cls: 'curve' });
  p.point(3, 2, { label: 'z = 3 + 2i', dy: -16, anchor: 'middle' });
  p.text(1.5, 0, 'Re z = 3', { cls: 'big alt', dy: -18 });
  add('real-part', p, 'The real part', 'On an Argand diagram the number 3 plus 2i is shown as a point. A dashed line drops from it straight down to the real axis, and the stretch of the real axis from the origin to that foot is drawn thick and labelled as the real part.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1.5 });
  p.line(0, 2, 3, 2, { cls: 'guide' });
  p.line(0, 0, 0, 2, { cls: 'curve' });
  p.point(3, 2, { label: 'z = 3 + 2i', dy: -16, anchor: 'middle' });
  p.text(0, 1, 'Im z = 2', { cls: 'big alt', dx: 16, anchor: 'start' });
  add('imaginary-part', p, 'The imaginary part', 'On an Argand diagram the number 3 plus 2i is shown as a point. A dashed line goes straight across from it to the imaginary axis, and the stretch of the imaginary axis from the origin to that point is drawn thick and labelled as the imaginary part.');
}

{
  const p = argand({ xmin: -2, xmax: 6, cy: 0, height: 440 });
  p.line(2, -3, 2, 3, { cls: 'guide' });
  garrow(p, 0, 0, 2, 3, { colour: 'strand', width: 5 });
  garrow(p, 0, 0, 2, -3, { colour: 'red', width: 5 });
  p.point(2, 3, { label: 'z = 2 + 3i', dx: 14, dy: -8 });
  p.point(2, -3, { label: 'z^(*) = 2 - 3i', dx: 14, dy: 28 });
  addWithoutOrigin('complex-conjugate', p, 'The complex conjugate', 'The number 2 plus 3i and its conjugate 2 minus 3i drawn as arrows from the origin. They are mirror images of each other in the real axis: the dashed line joining the two points is crossed at right angles by the real axis.');
}

// ---- argand-modulus-argument ----

{
  const p = argand({ xmin: -6, xmax: 14, cy: 7.5, height: 560, ticks: false });
  p.line(8, 0, 8, 15, { cls: 'guide' });
  rightAngle(p, 8, 0, [-1, 0], [0, 1], 0.7);
  garrow(p, 0, 0, 8, 15, { colour: 'strand', width: 5 });
  p.point(8, 15, { label: 'z', dx: 12, dy: -10 });
  p.text(4, 11, `${MODULUS_BARS}z${MODULUS_BARS} = 17`, { cls: 'big alt', anchor: 'end' });
  p.text(4, 0, '8', { cls: 'small', dy: -14 }).text(8, 7.5, '15', { cls: 'small', dx: 14, anchor: 'start' });
  add('complex-modulus', p, 'The modulus', 'The number 8 plus 15i drawn as an arrow from the origin. The length of the arrow is the modulus. It is the longest side of a right-angled triangle whose other sides run 8 across and 15 up, and its length is labelled 17.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1.5 });
  p.line(0, 0, 4.6, 0, { cls: 'curve' });
  garrow(p, 0, 0, 3, 2, { colour: 'ink', width: 5 });
  arc(p, 0, 0, 1.1, 0, Math.atan2(2, 3));
  p.point(3, 2, { label: 'z = 3 + 2i', dy: -16, anchor: 'middle' });
  p.text(1.5, 0.45, THETA, { cls: 'big alt' });
  p.text(3.8, 0, 'start here', { cls: 'small', dy: -16 });
  add('complex-argument', p, 'The argument', 'The number 3 plus 2i drawn as an arrow from the origin. The positive real axis is drawn thick, and a curved arc is drawn anticlockwise from it to the arrow. The angle of that arc is the argument, labelled with the Greek letter theta.');
}

{
  const p = argand({ xmin: -2.4, xmax: 2.4, cy: 0, ticks: false, height: 360 + TALL, bottom: TWO_LINE_MARGIN });
  garrow(p, 0, 0, -1, -1, { colour: 'ink', width: 5 });
  arc(p, 0, 0, 0.5, 0, -0.75 * Math.PI, 'curve');
  arc(p, 0, 0, 0.8, 0, 1.25 * Math.PI, 'curve-b');
  p.point(-1, -1, { label: 'z = -1 - i', dx: -14, dy: 30, anchor: 'end' }); // left of the point: the axis would run through a minus sign
  footnote(p, [[`solid: -3${PI}/4 (principal)`, 'alt'], [`dashed: 5${PI}/4 (not principal)`, '']]);
  add('principal-argument', p, 'The principal argument', 'The number minus 1 minus i drawn as an arrow in the lower left of the Argand diagram. A solid arc runs clockwise from the positive real axis to the arrow, three quarters of a half turn, and is marked as the principal argument. A dashed arc runs anticlockwise the long way round to the same arrow and is marked as an argument that is not the principal one.');
}

{
  const angle = Math.atan2(1.8, 2.4);
  const p = argand({ xmin: -1, xmax: 4, cy: 1.2, ticks: false });
  p.line(2.4, 0, 2.4, 1.8, { cls: 'guide' });
  rightAngle(p, 2.4, 0, [-1, 0], [0, 1]);
  garrow(p, 0, 0, 2.4, 1.8, { colour: 'strand', width: 5 });
  arc(p, 0, 0, 0.8, 0, angle);
  p.point(2.4, 1.8, { label: 'z', dx: 12, dy: -10 });
  p.text(1.2, 0.9, 'r', { cls: 'big alt', dx: -12, dy: -8, anchor: 'end' });
  p.text(1.2, 0, 'r cos ' + THETA, { cls: 'small', dy: 34 }).text(2.4, 0.9, 'r sin ' + THETA, { cls: 'small', dx: 14, anchor: 'start' });
  p.text(1.1, 0.27, THETA, { cls: 'big' });
  add('modulus-argument-form', p, 'Modulus-argument form', 'A number drawn as an arrow from the origin with length r and angle theta from the positive real axis. A dashed vertical line and the real axis make a right-angled triangle, whose horizontal side is r cos theta and whose vertical side is r sin theta.');
}

{
  const angle = Math.atan2(1.8, 2.4);
  const p = argand({ xmin: -1, xmax: 4, cy: 1.2, ticks: false });
  garrow(p, 0, 0, 2.4, 1.8, { colour: 'strand', width: 5 });
  arc(p, 0, 0, 0.8, 0, angle);
  p.point(2.4, 1.8, { label: 'z', dx: 12, dy: -10 });
  p.text(1.2, 0.9, 'r', { cls: 'big alt', dx: -12, dy: -8, anchor: 'end' });
  p.text(1.1, 0.27, THETA, { cls: 'big' });
  footnote(p, [[`z = r e^(i${THETA})`, 'big alt']]);
  add('exponential-form', p, 'Exponential form', 'A number drawn as an arrow from the origin with length r, the modulus, and angle theta from the positive real axis, the argument. The number is written r times e to the power i theta.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1.7 });
  const z = [3, 1];
  const w = [1, 2];
  p.line(z[0], z[1], z[0] + w[0], z[1] + w[1], { cls: 'guide' }).line(w[0], w[1], z[0] + w[0], z[1] + w[1], { cls: 'guide' });
  garrow(p, 0, 0, z[0], z[1], { colour: 'strand', width: 5 });
  garrow(p, 0, 0, w[0], w[1], { colour: 'ink', width: 5 });
  garrow(p, 0, 0, z[0] + w[0], z[1] + w[1], { colour: 'red', width: 5 });
  p.text(1.5, 0.5, 'z', { cls: 'big alt', dy: -16 }).text(0.5, 1, 'w', { cls: 'big', dx: 16, anchor: 'start' });
  p.point(4, 3, { label: 'z + w', dx: 12, dy: -8 });
  add('complex-addition', p, 'Adding complex numbers as arrows', 'Two numbers z and w drawn as arrows from the origin. Dashed lines complete a parallelogram. The diagonal from the origin to the opposite corner, drawn in red, is the sum z plus w.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1.7 });
  garrow(p, 1, 1, 4, 3, { colour: 'red', width: 5 });
  p.point(1, 1, { label: 'w', dx: -14, dy: 26, anchor: 'end' });
  p.point(4, 3, { label: 'z', dx: 12, dy: -10 });
  p.text(2.5, 2, `${MODULUS_BARS}z - w${MODULUS_BARS}`, { cls: 'big tangent-t', dx: -16, dy: -16, anchor: 'end' });
  add('distance-between-complex-numbers', p, 'The distance between two complex numbers', 'Two points w and z on the Argand diagram, with a red arrow from w to z. The length of that arrow, labelled as the modulus of z minus w, is the distance between the two points.');
}

{
  const unitCircleBoard = () => argand({ xmin: -1.6, xmax: 1.6, cy: 0, height: 440, ticks: false });
  const theta = Math.PI / 3;
  {
    const p = unitCircleBoard();
    circle(p, 0, 0, 1);
    p.line(Math.cos(theta), 0, Math.cos(theta), Math.sin(theta), { cls: 'guide' });
    garrow(p, 0, 0, Math.cos(theta), Math.sin(theta), { colour: 'ink', width: 5 });
    arc(p, 0, 0, 0.28, 0, theta);
    p.point(Math.cos(theta), Math.sin(theta), { label: `e^(i${THETA})`, dx: 12, dy: -14 });
    p.text(0.25, 0, 'cos ' + THETA, { cls: 'small', dy: 34 }).text(0.5, 0.43, 'sin ' + THETA, { cls: 'small', dx: 14, anchor: 'start' });
    p.text(0.38, 0.2, THETA, { cls: 'small' });
    p.text(1, 0, '1', { cls: 'small', dy: 32 }).text(-1, 0, '-1', { cls: 'small', dy: 32 });
    add('eulers-formula', p, "Euler's formula", 'The unit circle on the Argand diagram, with an arrow from the origin to the point at angle theta. Its horizontal distance across is cos theta and its height is sin theta, so the point is cos theta plus i sin theta, which is e to the power i theta. Its distance from the origin is 1.');
  }
  {
    const p = unitCircleBoard();
    circle(p, 0, 0, 1, 'guide');
    arc(p, 0, 0, 1, 0, Math.PI, 'curve');
    p.point(1, 0, { label: '1', dx: 14, dy: 34 });
    p.point(-1, 0, { label: `e^(i${PI}) = -1`, dx: -26, dy: 36, anchor: 'start' });
    p.text(0, 0.4, `half turn: ${PI}`, { cls: 'small' });
    add('eulers-relation', p, "Euler's relation", 'The unit circle on the Argand diagram. A thick arc runs anticlockwise from the point 1 on the positive real axis, over the top, to the point minus 1 on the negative real axis. That half turn, an angle of pi, ends at minus 1.');
  }
}

// ---- complex-roots ----

{
  const p = argand({ xmin: -1.6, xmax: 1.6, cy: 0, height: 440, ticks: false });
  circle(p, 0, 0, 1);
  const corners = [0, 1, 2, 3, 4, 5].map((k) => point(1, (k * Math.PI) / 3));
  corners.forEach((corner, k) => p.line(corner[0], corner[1], corners[(k + 1) % 6][0], corners[(k + 1) % 6][1], { cls: 'guide' }));
  const names = ['1', OMEGA, `${OMEGA}^2`, `${OMEGA}^3`, `${OMEGA}^4`, `${OMEGA}^5`];
  corners.forEach(([x, y], k) => {
    const [lx, ly] = point(1.27, (k * Math.PI) / 3);
    p.point(x, y);
    p.text(lx, ly, names[k], { cls: 'small', dy: k % 3 === 0 ? -12 : 7, dx: k === 0 ? 8 : 0 });
  });
  add('roots-of-unity', p, 'Roots of unity', 'The six sixth roots of unity on the Argand diagram: six dots equally spaced round the unit circle, starting at 1 on the positive real axis. Going anticlockwise they are labelled 1, omega, omega squared and so on up to omega to the fifth. Dashed lines join them into a regular hexagon.');
}

{
  const p = argand({ xmin: -7, xmax: 7, cy: 0, height: 440, ticks: false });
  circle(p, 0, 0, 5, 'guide');
  const top = point(5, (2 * Math.PI) / 3);
  const bottom = point(5, (-2 * Math.PI) / 3);
  p.line(5, 0, top[0], top[1], { cls: 'curve' }).line(top[0], top[1], bottom[0], bottom[1], { cls: 'curve' }).line(bottom[0], bottom[1], 5, 0, { cls: 'curve' });
  p.point(5, 0, { label: '5', dx: 12, dy: -12 });
  p.point(top[0], top[1], { label: `5e^(2${PI}i/3)`, dx: 0, dy: -18, anchor: 'middle' });
  p.point(bottom[0], bottom[1], { label: `5e^(4${PI}i/3)`, dx: 0, dy: 36, anchor: 'middle' });
  footnote(p, [['z^3 = 125', 'big alt']]);
  add('complex-nth-root', p, 'The cube roots of 125', 'The three cube roots of 125 on the Argand diagram: the number 5 on the positive real axis and two more points, one above and one below the real axis, all on a circle of radius 5 about the origin. They are equally spaced round the circle, and joined by straight lines they make an equilateral triangle.');
}

{
  const p = argand({ xmin: -6, xmax: 6, cy: 0, height: 440, ticks: false });
  circle(p, 0, 0, 4, 'guide');
  const corners = [[4, 0], [0, 4], [-4, 0], [0, -4]];
  corners.forEach(([x, y], k) => p.line(x, y, corners[(k + 1) % 4][0], corners[(k + 1) % 4][1], { cls: 'curve' }));
  p.point(4, 0, { label: 'z_0', dx: 16, dy: -12 });
  p.point(0, 4, { label: `z_0 ${OMEGA}`, dx: 16, dy: -4 });
  p.point(-4, 0, { label: `z_0 ${OMEGA}^2`, dx: -16, dy: -12, anchor: 'end' });
  p.point(0, -4, { label: `z_0 ${OMEGA}^3`, dx: 16, dy: 22 });
  p.text(2, 2, '4\u221a2', { cls: 'small', anchor: 'end', dx: -10, dy: 20 });
  add('root-polygon', p, 'A regular polygon of roots', 'The four fourth roots of 256 on the Argand diagram: the points 4, 4i, minus 4 and minus 4i, equally spaced on a circle about the origin and joined into a square whose side is 4 root 2. Each corner is labelled as the first corner times a power of omega, which turns it on to the next corner anticlockwise.');
}

{
  const start = Math.atan2(1, 2);
  const turn = Math.PI / 3;
  const radius = Math.hypot(2, 1);
  const p = argand({ xmin: -1, xmax: 4, cy: 1.2 });
  arc(p, 0, 0, radius, start, start + turn, 'guide');
  arc(p, 0, 0, 0.9, start, start + turn, 'line');
  const end = point(radius, start + turn);
  garrow(p, 0, 0, 2, 1, { colour: 'ink', width: 5 });
  garrow(p, 0, 0, end[0], end[1], { colour: 'strand', width: 5 });
  p.point(2, 1, { label: 'z', dx: 14, dy: -6 });
  p.point(end[0], end[1], { label: `z e^(i${ALPHA})`, dx: 14, dy: -8 });
  p.text(0.65, 1.05, ALPHA, { cls: 'big alt' });
  add('rotation-by-complex-multiplication', p, 'Rotation by multiplying', 'The number z drawn as an arrow from the origin, and a second arrow of the same length that is turned anticlockwise from it by the angle alpha. The second arrow is z multiplied by e to the power i alpha. A dotted arc shows that the tip moves round a circle about the origin.');
}

// ---- de-moivre ----

{
  const p = argand({ xmin: -5, xmax: 2, cy: 1, height: 360, ticks: false });
  const powers = [[1, 1], [0, 2], [-2, 2], [-4, 0]];
  powers.forEach(([x, y]) => p.line(0, 0, x, y, { cls: 'guide' }));
  p.line(1, 1, 0, 2, { cls: 'curve' }).line(0, 2, -2, 2, { cls: 'curve' }).line(-2, 2, -4, 0, { cls: 'curve' });
  p.point(1, 1, { label: 'z', dx: 12, dy: -8 });
  p.point(0, 2, { label: 'z^2', dx: 12, dy: -10 });
  p.point(-2, 2, { label: 'z^3', dx: 0, dy: -18, anchor: 'middle' });
  p.point(-4, 0, { label: 'z^4', dx: -2, dy: -18, anchor: 'end' });
  footnote(p, [[`each step: length \u00d7 \u221a2, turn ${PI}/4`, '']]);
  add('power-of-complex-number', p, 'Powers of a complex number', 'The powers z, z squared, z cubed and z to the fourth of the number 1 plus i, drawn as points on the Argand diagram and joined in order. They spiral out from the origin and anticlockwise: each power is farther from the origin than the one before, by a factor of the square root of two, and is turned on by one eighth of a full turn.');
}

{
  const theta = Math.PI / 8;
  const p = argand({ xmin: -1.6, xmax: 1.6, cy: 0, height: 440, ticks: false });
  circle(p, 0, 0, 1, 'guide');
  const first = point(1, theta);
  const cubed = point(1, 3 * theta);
  p.line(0, 0, first[0], first[1], { cls: 'line' }).line(0, 0, cubed[0], cubed[1], { cls: 'line' });
  arc(p, 0, 0, 0.4, 0, theta, 'line');
  arc(p, 0, 0, 0.68, 0, 3 * theta, 'curve-b');
  p.point(first[0], first[1], { label: 'z', dx: 12, dy: 8 });
  p.point(cubed[0], cubed[1], { label: 'z^3', dx: 12, dy: -10 });
  p.text(0.55, 0.03, THETA, { cls: 'small' }).text(0.62, 0.5, '3' + THETA, { cls: 'small', dx: -14 });
  footnote(p, [[`z = cos ${THETA} + i sin ${THETA}`, 'alt']]);
  add('de-moivres-theorem', p, "De Moivre's theorem", 'The unit circle with a point z at angle theta and the point z cubed at angle three theta, both joined to the origin. A solid arc marks the angle theta and a dashed arc marks three theta: cubing a point on the unit circle multiplies its angle by 3 and leaves its distance from the origin at 1.');
}

// ---- argand-modulus-argument: products ----

{
  const p = argand({ xmin: -1, xmax: 3, cy: 1.5, height: 440, ticks: false });
  const first = point(2, Math.PI / 6);
  const second = point(1.5, Math.PI / 4);
  const product = point(3, (5 * Math.PI) / 12);
  garrow(p, 0, 0, first[0], first[1], { colour: 'strand', width: 5 });
  garrow(p, 0, 0, second[0], second[1], { colour: 'ink', width: 5 });
  garrow(p, 0, 0, product[0], product[1], { colour: 'red', width: 5 });
  p.point(first[0], first[1], { label: 'z_1', dx: 12, dy: 8 });
  p.point(second[0], second[1], { label: 'z_2', dx: -12, dy: -10, anchor: 'end' });
  p.point(product[0], product[1], { label: 'z_1 z_2', dx: 12, dy: -8 });
  footnote(p, [['lengths multiply, angles add', '']]);
  add('modarg-product-quotient', p, 'Multiplying in modulus-argument form', 'Three arrows from the origin: z one, z two and their product. The product arrow is longer than either, because the lengths are multiplied here, and it points in a direction that is the angle of z one plus the angle of z two.');
}

// ---- complex-loci ----

{
  const p = argand({ xmin: -2, xmax: 4, cy: 1, height: 440 });
  circle(p, 1, 1, 2);
  const z = point(2, 0.9);
  p.line(1, 1, 1 + z[0], 1 + z[1], { cls: 'line' });
  p.point(1, 1, { label: 'a', dx: -8, dy: 28, anchor: 'end' });
  p.point(1 + z[0], 1 + z[1], { label: 'z', dx: 12, dy: -10 });
  p.text(1 + z[0] / 2, 1 + z[1] / 2, 'r', { cls: 'big alt', dx: -14, anchor: 'end' });
  footnote(p, [[`${MODULUS_BARS}z - a${MODULUS_BARS} = r`, 'big alt']]);
  addWithoutOrigin('circle-locus', p, 'A circle locus', 'A circle on the Argand diagram with its centre marked a. A point z on the circle is joined to the centre by a straight segment labelled r. Every point z that is the same distance r from a lies on this circle.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 2, height: 440 });
  p.line(1, 1, 3.5, 1, { cls: 'guide' });
  p.line(1, 1, 7, 7, { cls: 'curve' });
  arc(p, 1, 1, 1, 0, Math.PI / 4);
  p.point(1, 1, { label: 'a', open: true, dx: -14, dy: 28, anchor: 'end' });
  p.point(3, 3, { label: 'z', dx: 12, dy: 18 });
  p.text(2.4, 1.55, THETA, { cls: 'big alt' });
  footnote(p, [[`arg(z - a) = ${THETA}`, 'big alt']]);
  add('half-line-locus', p, 'A half-line locus', 'A half-line that starts at the point a, drawn as an open dot because a is not included, and goes up and to the right. A dashed line from a runs parallel to the real axis, and an arc between it and the half-line shows the angle theta. Every point z on the half-line has this direction from a.');
}

{
  // the locus line runs through 5i and -i crowds -1, so those two numbers are left off
  const p = argand({ xmin: -3, xmax: 5, cy: 2, height: 440, right: 64, ytickFormat: (y) => (y === 5 || y === -1 ? '' : imaginaryTick(y)) });
  const a = [-1, 1];
  const b = [3, 3];
  const midpoint = [1, 2];
  const along = [2 / Math.sqrt(5), 1 / Math.sqrt(5)];
  const across = [-1 / Math.sqrt(5), 2 / Math.sqrt(5)];
  p.line(a[0], a[1], b[0], b[1], { cls: 'guide' });
  p.straight(-2, 4, { cls: 'curve' });
  rightAngle(p, midpoint[0], midpoint[1], along, across, 0.3);
  for (const fraction of [0.25, 0.75]) {
    const x = a[0] + fraction * 4;
    const y = a[1] + fraction * 2;
    p.line(x - 0.12 * across[0], y - 0.12 * across[1], x + 0.12 * across[0], y + 0.12 * across[1], { cls: 'line' });
  }
  p.point(a[0], a[1], { label: 'a', dx: -12, dy: -12, anchor: 'end' });
  p.point(b[0], b[1], { label: 'b', dx: 12, dy: -12 });
  p.text(0.15, 4.6, 'locus', { cls: 'big alt', anchor: 'start' });
  addWithoutOrigin('perpendicular-bisector-locus', p, 'A perpendicular bisector locus', 'Two points a and b joined by a dashed segment. A solid straight line crosses the segment at its midpoint at a right angle, and a small tick on each half of the segment shows that the two halves are equal. Every point of this line is the same distance from a as from b.');
}

{
  const p = argand({ xmin: -1, xmax: 5, cy: 1 });
  p.line(2, p.ymin, 2, p.ymax, { cls: 'curve' });
  p.line(p.xmin, 1, p.xmax, 1, { cls: 'curve-b' });
  p.text(2, 2.55, 'Re z = 2', { cls: 'big alt', dx: 14, anchor: 'start' });
  p.text(4.2, 1, 'Im z = 1', { cls: 'big', dy: -14 });
  add('real-imaginary-part-locus', p, 'Loci of a real part and an imaginary part', 'Two straight lines on the Argand diagram. A solid vertical line crosses the real axis at 2 and is labelled that the real part of z is 2. A dashed horizontal line crosses the imaginary axis at i and is labelled that the imaginary part of z is 1.');
}

{
  const p = argand({ xmin: -2, xmax: 4, cy: 1, height: 440, ticks: false });
  const centre = [1, 1];
  const radius = 2;
  p.shade((x) => centre[1] + Math.sqrt(Math.max(0, radius * radius - (x - centre[0]) ** 2)), (x) => centre[1] - Math.sqrt(Math.max(0, radius * radius - (x - centre[0]) ** 2)), centre[0] - radius, centre[0] + radius);
  axesOnTop(p);
  circle(p, centre[0], centre[1], radius);
  p.point(centre[0], centre[1], { label: 'a', dx: 12, dy: -10 });
  p.line(centre[0], centre[1], centre[0] + radius, centre[1], { cls: 'line' });
  p.text(2, 1, 'r', { cls: 'big alt', dy: -14 });
  footnote(p, [[`${MODULUS_BARS}z - a${MODULUS_BARS} \u2264 r`, 'big alt']]);
  add('disc', p, 'A disc', 'A circle on the Argand diagram with its centre marked a and a radius drawn to the right. The circle is a solid line and the whole inside of it is shaded: every point that is no further than r from a.');
}

{
  const p = argand({ xmin: -1, xmax: 7, cy: 1, height: 360, ticks: false });
  p.shade(() => p.ymax, () => p.ymin, 3, p.xmax);
  axesOnTop(p);
  p.line(3, p.ymin, 3, p.ymax, { cls: 'curve-b' });
  p.text(5, 1, 'Re z > 3', { cls: 'big alt' });
  footnote(p, [['dashed: the line is not included', '']]);
  add('half-plane', p, 'A half-plane', 'A dashed vertical line crossing the real axis at 3, with everything to the right of it shaded. The dashed line means the line itself is not part of the region, so the shaded region is the points whose real part is greater than 3.');
}

{
  const apex = [0.5, 0];
  const lowAngle = Math.PI / 6;
  const highAngle = (2 * Math.PI) / 3;
  const p = argand({ xmin: -2, xmax: 4, cy: 1.5, height: 440, ticks: false });
  const lowEnd = [p.xmax, apex[1] + (p.xmax - apex[0]) * Math.tan(lowAngle)];
  const highEnd = [apex[0] + (p.ymax - apex[1]) / Math.tan(highAngle), p.ymax];
  const corners = [apex, lowEnd, [p.xmax, p.ymax], highEnd];
  p.raw(`<polygon class="shade" points="${corners.map(([x, y]) => `${p.X(x).toFixed(1)},${p.Y(y).toFixed(1)}`).join(' ')}"/>`);
  axesOnTop(p);
  p.line(apex[0], apex[1], lowEnd[0], lowEnd[1], { cls: 'curve-b' }).line(apex[0], apex[1], highEnd[0], highEnd[1], { cls: 'curve-b' });
  p.line(apex[0], apex[1], 3, 0, { cls: 'guide' });
  arc(p, apex[0], apex[1], 1, 0, lowAngle);
  arc(p, apex[0], apex[1], 1.6, 0, highAngle);
  p.point(apex[0], apex[1], { label: 'a', open: true, dx: -12, dy: 28, anchor: 'end' });
  p.text(apex[0] + 1.35 * Math.cos(0.18), apex[1] + 1.35 * Math.sin(0.18), ALPHA, { cls: 'small' });
  p.text(apex[0] + 2.0 * Math.cos(1.2), apex[1] + 2.0 * Math.sin(1.2), BETA, { cls: 'small' });
  footnote(p, [[`${ALPHA} < arg(z - a) < ${BETA}`, 'big alt']]);
  add('wedge-region', p, 'A wedge region', 'A shaded wedge on the Argand diagram with its point at a. It lies between two dashed half-lines that start at a, one at the angle alpha and one at the larger angle beta, both measured anticlockwise from a direction parallel to the real axis. The dashed edges mean the boundary is not included.');
}

// ---- further-loci-transformations ----

{
  const p = argand({ xmin: -1.5, xmax: 6.5, cy: 2, height: 440 + TALL, bottom: TWO_LINE_MARGIN, ticks: false });
  circle(p, 1, 0, 1, 'curve-b');
  circle(p, 3, 3, 2, 'curve');
  p.point(1, 0).point(3, 3);
  footnote(p, [['dashed: the circle in the z-plane', ''], ['solid: its image in the w-plane', 'alt']]);
  add('linear-complex-map', p, 'A linear map of a circle', 'Two separate circles on one Argand diagram. A small dashed circle low down on the left is the starting locus in the z-plane. A larger solid circle, with twice the radius and its centre up and to the right of the first, is its image in the w-plane under a map that enlarges, turns and shifts.');
}

{
  const p = argand({ xmin: -0.4, xmax: 2.4, cy: 0, height: 440 + TALL, bottom: TWO_LINE_MARGIN, ticks: false });
  p.line(2, p.ymin, 2, p.ymax, { cls: 'curve-b' });
  circle(p, 0.25, 0, 0.25, 'curve');
  p.point(0, 0, { open: true });
  p.point(2, 1, { label: 'z', dx: 12, dy: -8 });
  p.point(0.4, -0.2, { label: 'w = 1/z', dx: 14, dy: 22 });
  p.text(0.5, 0, '1/2', { cls: 'small', dx: 6, dy: -12, anchor: 'start' });
  footnote(p, [['dashed: Re z = 2 (z-plane)', ''], ['solid: its image, without the origin', 'alt']]);
  add('reciprocal-map', p, 'The reciprocal map', 'A dashed vertical line crossing the real axis at 2 is a starting locus in the z-plane. A small solid circle with its centre a quarter of the way along the real axis from 0 to 1, so that it passes through 1 over 2 on the real axis, is its image under w equals one over z. The origin, which is on the circle, is shown as an open point because it is not part of the image. One point z on the line, 2 plus i, and its image w on the circle are marked.');
}

{
  const z = point(1.5, Math.PI / 6);
  const w = point(2.25, Math.PI / 3);
  const p = argand({ xmin: -1, xmax: 3, cy: 1.1, height: 360, ticks: false });
  arc(p, 0, 0, 1.5, 0, Math.PI / 6, 'guide');
  arc(p, 0, 0, 0.7, 0, Math.PI / 6);
  arc(p, 0, 0, 1.0, 0, Math.PI / 3, 'curve-b');
  garrow(p, 0, 0, z[0], z[1], { colour: 'ink', width: 5 });
  garrow(p, 0, 0, w[0], w[1], { colour: 'strand', width: 5 });
  p.point(z[0], z[1], { label: 'z', dx: 12, dy: 20 });
  p.point(w[0], w[1], { label: 'w = z^2', dx: 14, dy: -8 });
  footnote(p, [['modulus squared, angle doubled', '']]);
  add('squaring-map', p, 'The squaring map', 'A number z drawn as an arrow from the origin, and its square w as a longer arrow, because the modulus is squared. The square points in a direction twice as far round from the positive real axis as z does, because the angle is doubled. A solid arc marks the angle of z and a dashed arc marks the angle of w.');
}

{
  const p = argand({ xmin: -1, xmax: 7, cy: 0, height: 360, ticks: false });
  circle(p, 4, 0, 2);
  p.line(4, 2, 0, 0, { cls: 'guide' }).line(4, 2, 3, 0, { cls: 'guide' });
  p.point(0, 0, { label: 'p', dx: -12, dy: -14, anchor: 'end' });
  p.point(3, 0, { label: 'q', dx: 0, dy: -16, anchor: 'middle' });
  p.point(4, 2, { label: 'z', dx: 12, dy: -8 });
  footnote(p, [[`${MODULUS_BARS}z - p${MODULUS_BARS} = 2${MODULUS_BARS}z - q${MODULUS_BARS}`, 'big alt']]);
  add('distance-ratio-locus', p, 'A distance-ratio locus', 'Two points p and q on the real axis, with p at the origin and q three units along. A circle that does not have p or q as its centre is drawn, and a point z on it is joined to p and to q by dashed segments. The segment to p is twice as long as the segment to q, and this holds for every point of the circle.');
}

{
  const p = argand({ xmin: -2, xmax: 2, cy: 0, height: 360, ticks: false });
  arc(p, 0, 0, 1, Math.PI, TURN, 'curve');
  arc(p, 0, 0, 1, 0, Math.PI, 'guide');
  const z = point(1, (250 * Math.PI) / 180);
  p.line(z[0], z[1], -1, 0, { cls: 'line' }).line(z[0], z[1], 1, 0, { cls: 'line' });
  arc(p, z[0], z[1], 0.3, Math.atan2(0 - z[1], 1 - z[0]), Math.atan2(0 - z[1], -1 - z[0]));
  p.point(-1, 0, { label: 'p', open: true, dx: 0, dy: -16, anchor: 'middle' });
  p.point(1, 0, { label: 'q', open: true, dx: 0, dy: -16, anchor: 'middle' });
  p.point(z[0], z[1], { label: 'z', dx: -6, dy: 34, anchor: 'end' });
  p.text(z[0], z[1] + 0.58, THETA, { cls: 'small' });
  footnote(p, [[`arg((z - p)/(z - q)) = ${THETA}`, 'big alt']]);
  add('arc-locus', p, 'An arc locus', 'Two points p and q on the real axis, drawn as open dots. A solid arc runs below the real axis from p to q, and a dotted arc above is not part of the locus. A point z on the solid arc is joined to p and to q, and the angle theta between those two segments at z is marked. This angle is the same at every point of the solid arc.');
}

export default FIGS;
