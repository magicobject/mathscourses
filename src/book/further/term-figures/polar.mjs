// Pictures for the Further Pure polar glossary (fp-polar): { '<term id>': '<svg ...>' }. Keys are ids of terms in
// ../glossary/polar.mjs. Curves are drawn from their polar equations on a plane with the same scale on both axes, so a
// circle looks like a circle. The pole is the origin and the initial line is the positive x-axis. Greek letters are built
// from character codes so the source stays plain ASCII.
import { equal, frame, opts, text, seg, dot, arrow, poly, TINT, SOLID } from '../../alevel/term-figures/draw.mjs';

const THETA = String.fromCharCode(0x3b8);
const ALPHA = String.fromCharCode(0x3b1);
const BETA = String.fromCharCode(0x3b2);
const PI = String.fromCharCode(0x3c0);
const DELTA = String.fromCharCode(0x3b4);
const DEG = String.fromCharCode(0xb0);
const rad = (degrees) => (degrees * Math.PI) / 180;
const f = (n) => (Math.round(n * 100) / 100).toString();

/** The page points of the polar curve r = fn(t) for t from t0 to t1. */
const curvePoints = (p, fn, t0, t1, steps = 200) => Array.from({ length: steps + 1 }, (_, i) => {
  const t = t0 + ((t1 - t0) * i) / steps;
  return [p.X(fn(t) * Math.cos(t)), p.Y(fn(t) * Math.sin(t))];
});

/** The polar curve r = fn(t) on a graph. */
const drawCurve = (p, fn, t0, t1, cls = 'curve') => p.parametric((t) => fn(t) * Math.cos(t), (t) => fn(t) * Math.sin(t), t0, t1, { cls });

/** A closed shape as raw SVG: the given page points, filled. */
const fill = (points, colour = TINT, opacity = 1) => `<polygon points="${points.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" style="fill:${colour};fill-opacity:${opacity};stroke:none"/>`;

/** A shaded sector-shaped region between the pole and the curve, for t from t0 to t1. */
const sectorRegion = (p, fn, t0, t1, colour, opacity) => fill([[p.X(0), p.Y(0)], ...curvePoints(p, fn, t0, t1)], colour, opacity);

const poleDot = (p) => p.raw(dot(p.X(0), p.Y(0), 7));

// ---------------------------------------------------------------------------------------------------------------------

function polarCoordinates() {
  const o = [100, 290];
  const r = 250;
  const angle = 40;
  const px = o[0] + r * Math.cos(rad(angle));
  const py = o[1] - r * Math.sin(rad(angle));
  const arcEnd = [o[0] + 70 * Math.cos(rad(angle)), o[1] - 70 * Math.sin(rad(angle))];
  const body = arrow(o[0], o[1], 490, o[1], { colour: 'ink', width: 4 })
    + seg(o[0], o[1], px, py, 'curve')
    + `<path class="line" d="M${o[0] + 70} ${o[1]} A70 70 0 0 0 ${f(arcEnd[0])} ${f(arcEnd[1])}"/>`
    + dot(o[0], o[1], 8) + dot(px, py, 8)
    + text(o[0] - 8, o[1] + 40, 'pole', { anchor: 'middle' })
    + text(380, o[1] + 40, 'initial line', {})
    + text(o[0] + 108, o[1] - 26, THETA, { cls: 'big' })
    + text((o[0] + px) / 2 - 16, (o[1] + py) / 2 - 12, 'r', { cls: 'big alt', anchor: 'end' })
    + text(px + 14, py - 6, `P (r, ${THETA})`, { anchor: 'start' });
  return frame('polar-coordinates', 'Polar coordinates',
    'A point P found from a fixed point called the pole. A line from the pole to P has length r. The angle theta is measured anticlockwise from the initial line, a half-line from the pole to the right. The point has polar coordinates r and theta.', body);
}

function polarCartesianConversion() {
  const o = [90, 292];
  const r = 270;
  const angle = 35;
  const px = o[0] + r * Math.cos(rad(angle));
  const py = o[1] - r * Math.sin(rad(angle));
  const body = arrow(o[0], o[1], 470, o[1], { colour: 'ink', width: 4 })
    + seg(o[0], o[1], px, py, 'curve')
    + seg(px, py, px, o[1], 'tangent') + seg(o[0], o[1], px, o[1], 'guide')
    + `<path class="line" d="M${o[0] + 70} ${o[1]} A70 70 0 0 0 ${f(o[0] + 70 * Math.cos(rad(angle)))} ${f(o[1] - 70 * Math.sin(rad(angle)))}"/>`
    + seg(px - 16, o[1], px - 16, o[1] - 16) + seg(px - 16, o[1] - 16, px, o[1] - 16)
    + dot(px, py, 8)
    + text(o[0] + 104, o[1] - 24, THETA, { cls: 'big' })
    + text((o[0] + px) / 2 - 14, (o[1] + py) / 2 - 14, 'r', { cls: 'big alt', anchor: 'end' })
    + text((o[0] + px) / 2, o[1] + 40, 'x = r cos ' + THETA, { cls: 'alt' })
    + text(px + 14, (o[1] + py) / 2 + 8, 'y = r sin ' + THETA, { cls: 'tangent-t', anchor: 'start' })
    + text(px + 14, py - 8, '(x, y)', { anchor: 'start' });
  return frame('polar-cartesian-conversion', 'Converting between polar and Cartesian coordinates',
    'A right-angled triangle. The hypotenuse from the pole to a point has length r and makes angle theta with the initial line. The side along the initial line is x, equal to r cos theta, and the upright side is y, equal to r sin theta.', body);
}

function cardioid() {
  const p = equal({ xmin: -1.0, xmax: 2.8, cy: 0, height: 480, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  const r = (t) => 1 + Math.cos(t);
  drawCurve(p, r, 0, 2 * Math.PI);
  poleDot(p);
  p.raw(dot(p.X(2), p.Y(0), 7));
  p.text(0, 0, 'pole: the cusp', { anchor: 'start', dx: -6, dy: 44 });
  p.text(2, 0, 'r = 2', { anchor: 'start', dx: 6, dy: -16 });
  p.note(24, 42, `r = 1 + cos ${THETA}`, { cls: 'big alt' });
  return p.svg(opts('cardioid', 'A cardioid',
    'The heart-shaped curve r equals 1 plus cosine theta, drawn about the pole. It is widest on the initial line, where r is 2, and comes to a point, a cusp, at the pole.'));
}

function limacon() {
  const p = equal({ xmin: -1.6, xmax: 3.6, cy: 0, height: 500, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  const r = (t) => 1.5 + Math.cos(t);
  drawCurve(p, r, 0, 2 * Math.PI);
  poleDot(p);
  p.raw(dot(p.X(-0.5), p.Y(0), 6));
  p.text(-0.5, 0, 'dimple', { anchor: 'end', dx: -14, dy: 8 });
  p.note(24, 42, `r = 1.5 + cos ${THETA}`, { cls: 'big alt' });
  p.note(24, 76, 'a = 1.5 is between b and 2b', { cls: 'small' });
  return p.svg(opts('limacon', 'A limacon with a dimple',
    'The curve r equals 1.5 plus cosine theta. It is rounded, with a small dent, a dimple, on the left near the pole. This is the shape when a is between b and 2b.'));
}

function roseCurve() {
  const p = equal({ xmin: -1.4, xmax: 1.4, cy: 0, height: 460, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  const r = (t) => Math.cos(3 * t);
  drawCurve(p, r, 0, Math.PI);
  poleDot(p);
  p.line(0, 0, 1, 0, { cls: 'tangent' });
  p.raw(dot(p.X(1), p.Y(0), 6));
  p.text(0.5, 0, 'a', { cls: 'big tangent-t', dy: 36 });
  p.note(24, 42, `r = a cos 3${THETA}`, { cls: 'big alt' });
  p.note(24, 76, '3 petals, each of length a', {});
  return p.svg(opts('rose-curve', 'A rose curve with three petals',
    'The curve r equals a cosine of three theta, which looks like a flower with three petals. Each petal has length a, shown in red along the first petal. The petals meet at the pole.'));
}

function archimedeanSpiral() {
  const p = equal({ xmin: -14, xmax: 14, cy: 0, height: 480, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  drawCurve(p, (t) => t, 0, 4 * Math.PI);
  poleDot(p);
  p.raw(dot(p.X(2 * Math.PI), p.Y(0), 6) + dot(p.X(4 * Math.PI), p.Y(0), 6));
  p.text(2 * Math.PI, 0, '2' + PI, { dy: 34 });
  p.text(4 * Math.PI, 0, '4' + PI, { dy: 34 });
  p.note(24, 42, `r = ${THETA}`, { cls: 'big alt' });
  p.note(24, 76, 'equal gaps between the turns', { cls: 'small' });
  return p.svg(opts('archimedean-spiral', 'An Archimedean spiral',
    'The spiral r equals theta, winding anticlockwise out from the pole. Where it crosses the initial line to the right, the distances from the pole are 0, 2 pi and 4 pi, so the turns are equally far apart.'));
}

function tangentAtThePole() {
  const p = equal({ xmin: -2.2, xmax: 4.4, cy: 0, height: 480, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  drawCurve(p, (t) => 3 * Math.cos(t), 0, Math.PI);
  p.line(0, -2.3, 0, 2.3, { cls: 'tangent' });
  poleDot(p);
  p.note(24, 76, 'tangent at the pole:', { cls: 'tangent-t' });
  p.note(24, 108, `${THETA} = ${PI}/2`, { cls: 'tangent-t' });
  p.text(0, 0, 'pole', { anchor: 'end', dx: -14, dy: 36 });
  p.note(24, 42, `r = 3 cos ${THETA}`, { cls: 'big alt' });
  return p.svg(opts('tangent-at-the-pole', 'A tangent at the pole',
    'The circle r equals 3 cosine theta, which passes through the pole. A red straight line touches the circle at the pole and runs straight up and down. It is the line theta equals pi over 2, the angle at which r is 0.'));
}

/** The curve r = 2 + cos(t) with half-lines at two angles, used by the polar area pictures. */
function areaBase(height = 380) {
  const p = equal({ xmin: -2.4, xmax: 4.6, cy: 0.3, height: 470, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  return { p, r: (t) => 2 + Math.cos(t) };
}

function polarAreaFormula() {
  const { p, r } = areaBase();
  const t0 = rad(20);
  const t1 = rad(100);
  p.raw(sectorRegion(p, r, t0, t1, TINT, 1));
  drawCurve(p, r, 0, Math.PI, 'curve-b');
  drawCurve(p, r, t0, t1, 'curve');
  p.line(0, 0, 3.0 * Math.cos(t0), 3.0 * Math.sin(t0), { cls: 'guide', clip: false });
  p.line(0, 0, 2.4 * Math.cos(t1), 2.4 * Math.sin(t1), { cls: 'guide', clip: false });
  poleDot(p);
  p.text(3.1 * Math.cos(t0), 3.1 * Math.sin(t0), ALPHA, { cls: 'big', dx: 14, dy: 8 });
  p.text(2.5 * Math.cos(t1), 2.5 * Math.sin(t1), BETA, { cls: 'big', dx: -6, dy: -4 });
  p.note(24, 40, `area = 1/2 integral of r^2 d${THETA}`, { cls: 'alt' });
  p.note(24, 72, `from ${THETA} = ${ALPHA} to ${THETA} = ${BETA}`, {});
  return p.svg(opts('polar-area-formula', 'The area enclosed by a polar curve',
    'A polar curve drawn from the pole, with two half-lines from the pole at angles alpha and beta. The shaded region lies between the two half-lines and the curve. Its area is one half of the integral of r squared with respect to theta, from alpha to beta.'));
}

function thinSector() {
  const { p, r } = areaBase();
  const start = 20;
  const end = 100;
  let spokes = '';
  for (let d = start; d <= end; d += 10) spokes += seg(p.X(0), p.Y(0), p.X(r(rad(d)) * Math.cos(rad(d))), p.Y(r(rad(d)) * Math.sin(rad(d))), 'guide');
  p.raw(sectorRegion(p, r, rad(start), rad(end), TINT, 1));
  p.raw(spokes);
  p.raw(sectorRegion(p, r, rad(60), rad(70), SOLID, 0.45));
  drawCurve(p, r, rad(start), rad(end), 'curve');
  poleDot(p);
  p.text(r(rad(65)) * Math.cos(rad(65)) * 0.55, r(rad(65)) * Math.sin(rad(65)) * 0.55, 'r', { cls: 'big tangent-t', dx: 26, dy: -2 });
  p.note(24, 40, 'many thin sectors', { cls: 'alt' });
  p.note(24, 72, `one has angle ${DELTA}${THETA}`, {});
  p.note(24, 104, `and area about 1/2 r^2 ${DELTA}${THETA}`, {});
  return p.svg(opts('thin-sector', 'A thin sector',
    'The region under a polar curve cut into thin slices by half-lines from the pole, a small angle apart. One slice is shaded darker. It is nearly a sector of a circle with radius r and a small angle, so its area is about one half of r squared times that angle.'));
}

function petal() {
  const p = equal({ xmin: -1.4, xmax: 1.4, cy: 0, height: 420, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  const r = (t) => Math.cos(2 * t);
  p.raw(sectorRegion(p, r, -Math.PI / 4, Math.PI / 4, TINT, 1));
  drawCurve(p, r, -Math.PI / 4, Math.PI / 4, 'curve');
  drawCurve(p, r, (3 * Math.PI) / 4, (5 * Math.PI) / 4, 'curve');
  p.line(0, 0, 1.2 * Math.cos(Math.PI / 4), 1.2 * Math.sin(Math.PI / 4), { cls: 'guide', clip: false });
  p.line(0, 0, 1.2 * Math.cos(Math.PI / 4), -1.2 * Math.sin(Math.PI / 4), { cls: 'guide', clip: false });
  poleDot(p);
  p.text(0.55, 0, 'one petal', { cls: 'alt', dy: 8 });
  p.text(0.85, 0.85, 'r = 0', { cls: 'small', anchor: 'start', dx: 4 });
  p.text(0.85, -0.85, 'r = 0', { cls: 'small', anchor: 'start', dx: 4, dy: 14 });
  p.note(24, 42, `r = cos 2${THETA}`, { cls: 'big alt' });
  return p.svg(opts('petal', 'One petal of a rose curve',
    'The curve r equals cosine of two theta, drawn where r is not negative, which gives two petals. The petal on the right is shaded. It lies between the two dashed half-lines at 45 degrees above and below the initial line, where r is zero, and these give the limits of integration for its area.'));
}

function innerLoop() {
  const p = equal({ xmin: -1.2, xmax: 3.4, cy: 0, height: 480, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  const r = (t) => 1 + Math.SQRT2 * Math.cos(t);
  p.raw(fill(curvePoints(p, r, (3 * Math.PI) / 4, (5 * Math.PI) / 4), SOLID, 0.4));
  drawCurve(p, r, 0, 2 * Math.PI);
  poleDot(p);
  p.text(0.3, 0, 'inner loop', { cls: 'tangent-t', anchor: 'start', dx: 40, dy: 60 });
  p.note(24, 42, `r = 1 + \u221a2 cos ${THETA}`.replace('\\u221a', String.fromCharCode(0x221a)), { cls: 'big alt' });
  return p.svg(opts('inner-loop', 'The inner loop of a limacon',
    'A limacon with a small loop inside its large loop, passing through the pole. The small loop is shaded. It is traced for the angles between the two angles where r is zero, where r is negative.'));
}

function areaBetweenTwoPolarCurves() {
  const p = equal({ xmin: -1.2, xmax: 2.8, cy: 0, height: 460, top: 120, ticks: false, grid: false, xlabel: '', ylabel: '' });
  const outer = (t) => 1 + Math.cos(t);
  const inner = () => 1;
  const t0 = -Math.PI / 2;
  const t1 = Math.PI / 2;
  p.raw(fill([...curvePoints(p, outer, t0, t1), ...curvePoints(p, inner, t1, t0)], TINT, 1));
  drawCurve(p, outer, 0, 2 * Math.PI);
  drawCurve(p, inner, 0, 2 * Math.PI, 'curve-b');
  poleDot(p);
  p.text(1.8, 0, 'R', { cls: 'big alt', dx: 12, dy: -18 });
  p.text(0.9, 0.2, 'r', { cls: 'big', dx: -6, dy: 4, anchor: 'end' });
  p.note(24, 40, 'area = 1/2 integral of', { cls: 'alt' });
  p.note(24, 72, `(R^2 - r^2) d${THETA}`, { cls: 'alt' });
  return p.svg(opts('area-between-two-polar-curves', 'The area between two polar curves',
    'A cardioid, drawn solid, around a circle that goes through its right-hand side, drawn dashed. They meet where the angle is plus and minus 90 degrees. The shaded region lies inside the cardioid and outside the circle. Its area is one half of the integral of R squared minus r squared with respect to theta.'));
}

export const FIGS = {
  'polar-coordinates': polarCoordinates(),
  'polar-cartesian-conversion': polarCartesianConversion(),
  'cardioid': cardioid(),
  'limacon': limacon(),
  'rose-curve': roseCurve(),
  'archimedean-spiral': archimedeanSpiral(),
  'tangent-at-the-pole': tangentAtThePole(),
  'polar-area-formula': polarAreaFormula(),
  'thin-sector': thinSector(),
  'petal': petal(),
  'inner-loop': innerLoop(),
  'area-between-two-polar-curves': areaBetweenTwoPolarCurves(),
};
