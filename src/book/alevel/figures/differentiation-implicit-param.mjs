// Figures for the Implicit and parametric differentiation topic page
// (src/pages/courses/a-level/differentiation-implicit-param.html).
//
// Every curve is drawn FROM its equation, and every tangent and normal is drawn from the gradient the page states, so a picture
// cannot disagree with the lessons. Each picture is a sketch: no grid and no scale numbers. What matters is marked on the picture
// itself, with its coordinates. Pictures of circles and ovals use the same scale on both axes, so a circle is round and a gradient
// looks like its number.
//
// The two exam pictures (q-hyperbola, q-nodal) show the curve only. They carry no point, no gradient and no coordinate.
//
// Angles are in radians throughout. test/alevel-differentiation-implicit-param.spec.ts reads CURVES and ITEMS to check each curve
// and each marked point against the page's own equations.
import { clearPlane as plane } from '../figure-lib.mjs';

const P = 'differentiation-implicit-param-';
const W = 600;
const LEFT = 64;
const RIGHT = 48;
const TOP = 44;
const BOTTOM = 52;
const plotW = W - LEFT - RIGHT;

/** The size and range of each picture, kept so a test can turn a pixel back into graph coordinates. */
export const GEOM = {};
/** The curves of each picture: { name, fx, fy, t0, t1 } (x and y as functions of a parameter) or { name, fn, from, to } (y as a function of x). */
export const CURVES = {};
/** What is marked on each picture: { name, kind: 'point', x, y, text } or { name, kind: 'line', x1, y1, x2, y2, gradient }. */
export const ITEMS = {};

const TWO_PI = 2 * Math.PI;

/** A plane with no grid and no scale numbers. With `equal`, the height is chosen so that both axes have the same scale. */
function sketch(id, { xmin, xmax, ymin, ymax, height, equal = false, xlabel = 'x', ylabel = 'y' }) {
  const h = equal ? Math.round(TOP + BOTTOM + (plotW * (ymax - ymin)) / (xmax - xmin)) : height;
  GEOM[id] = { width: W, height: h, left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM, xmin, xmax, ymin, ymax };
  CURVES[id] = [];
  ITEMS[id] = [];
  return plane({ grid: false, ticks: false, tickLabels: false, width: W, height: h, top: TOP, left: LEFT, right: RIGHT, bottom: BOTTOM, xmin, xmax, ymin, ymax, xlabel, ylabel });
}

/** A curve given by x = fx(t), y = fy(t). */
function drawParametric(p, id, name, fx, fy, t0, t1, cls = 'curve') {
  CURVES[id].push({ name, fx, fy, t0, t1 });
  p.parametric(fx, fy, t0, t1, { cls, samples: 600 });
}

/** A curve given by y = fn(x). */
function drawFunction(p, id, name, fn, from, to, cls = 'curve') {
  CURVES[id].push({ name, fn, from, to });
  p.curve(fn, { from, to, cls, samples: 600 });
}

/** A marked point with its coordinates beside it. */
function mark(p, id, x, y, text, { dx = 14, dy = -14, anchor = 'start' } = {}) {
  ITEMS[id].push({ name: text, kind: 'point', x, y, text });
  p.point(x, y, { label: text, dx, dy, anchor });
}

/** A straight piece of a given gradient through (x1, y1) and (x2, y2), drawn solid (a tangent) or dashed (a normal). */
function piece(p, id, name, x1, y1, x2, y2, cls = 'line') {
  ITEMS[id].push({ name, kind: 'line', x1, y1, x2, y2, gradient: (y2 - y1) / (x2 - x1) });
  p.line(x1, y1, x2, y2, { cls });
}

/** A word beside something in the picture, at graph coordinates. */
function words(p, x, y, text, { anchor = 'start', dx = 0, dy = 0 } = {}) {
  p.text(x, y, text, { cls: 'alt', anchor, dx, dy });
}

/** The oval a x^2 + b x y + c y^2 = d, as polar curve: r(theta)^2 = d / (a cos^2 + b cos sin + c sin^2). */
const ovalPoint = (a, b, c, d) => (theta) => {
  const r = Math.sqrt(d / (a * Math.cos(theta) ** 2 + b * Math.cos(theta) * Math.sin(theta) + c * Math.sin(theta) ** 2));
  return [r * Math.cos(theta), r * Math.sin(theta)];
};

const ovalOne = ovalPoint(1, 1, 1, 7); // x^2 + xy + y^2 = 7
const ovalTwo = ovalPoint(1, -2, 2, 4); // x^2 - 2xy + 2y^2 = 4
/** The two halves of x^2 + x y - y^2 = 5, for |x| at least 2: y = (x -+ sqrt(5x^2 - 20)) / 2. */
const hyperbolaUpper = (x) => (x + Math.sqrt(5 * x * x - 20)) / 2;
const hyperbolaLower = (x) => (x - Math.sqrt(5 * x * x - 20)) / 2;

export const FIGURES = {
  // ---- 1. the circle and its tangent at (3, 4) ----
  [`${P}circle`]: () => {
    const id = `${P}circle`;
    const p = sketch(id, { xmin: -6.4, xmax: 12.5, ymin: -6, ymax: 6.4, equal: true });
    drawParametric(p, id, 'circle', (t) => 5 * Math.cos(t), (t) => 5 * Math.sin(t), 0, TWO_PI);
    piece(p, id, 'tangent', 0.2, 4 + 0.75 * 2.8, 9.4, 4 - 0.75 * 6.4);
    mark(p, id, 3, 4, '(3, 4)', { dx: 14, dy: -20 });
    words(p, 6.0, 2.7, 'gradient -3/4');
    words(p, -5.6, 5.6, 'x^2 + y^2 = 25');
    return p.svg({
      id,
      title: 'The circle x squared plus y squared equals 25, with its tangent at the point (3, 4)',
      desc: 'A circle with its centre at the origin and radius 5. A straight tangent touches it at the point (3, 4), in the upper right. The tangent slopes down to the right and is labelled with the gradient -3/4.',
    });
  },

  // ---- 2. the tilted oval x^2 + xy + y^2 = 7 ----
  [`${P}ellipse`]: () => {
    const id = `${P}ellipse`;
    const p = sketch(id, { xmin: -4.4, xmax: 4.4, ymin: -4.2, ymax: 4.6, equal: true });
    drawParametric(p, id, 'oval', (t) => ovalOne(t)[0], (t) => ovalOne(t)[1], 0, TWO_PI);
    mark(p, id, 1, 2, '(1, 2)', { dx: 14, dy: -14 });
    mark(p, id, 2, 1, '(2, 1)', { dx: -16, dy: 30, anchor: 'end' });
    words(p, -4.2, 4.2, 'x^2 + xy + y^2 = 7');
    return p.svg({
      id,
      title: 'The curve x squared plus x y plus y squared equals 7, a tilted oval',
      desc: 'A closed oval centred on the origin, stretched along the line from the upper left to the lower right. Two points on it are marked, (1, 2) and (2, 1), close together on its upper right side.',
    });
  },

  // ---- 3. its tangent and normal at (1, 2) ----
  [`${P}tangent-normal`]: () => {
    const id = `${P}tangent-normal`;
    const p = sketch(id, { xmin: -4.4, xmax: 6.8, ymin: -4.2, ymax: 4.6, equal: true });
    drawParametric(p, id, 'oval', (t) => ovalOne(t)[0], (t) => ovalOne(t)[1], 0, TWO_PI);
    piece(p, id, 'tangent', -1.5, 2 + 0.8 * 2.5, 3.6, 2 - 0.8 * 2.6);
    piece(p, id, 'normal', -1.2, 2 - 1.25 * 2.2, 2.6, 2 + 1.25 * 1.6, 'curve-b');
    mark(p, id, 1, 2, '(1, 2)', { dx: 0, dy: 58, anchor: 'middle' });
    words(p, 3.8, 0.45, 'tangent');
    words(p, 2.9, 4.2, 'normal');
    return p.svg({
      id,
      title: 'The curve x squared plus x y plus y squared equals 7 with the tangent and the normal at the point (1, 2)',
      desc: 'The tilted oval with the point (1, 2) marked on its upper right side. A solid line, the tangent, touches the oval at that point and slopes down to the right. A dashed line, the normal, crosses the oval at that point at right angles to the tangent, and slopes up to the right.',
    });
  },

  // ---- 4. flat tangents of x^2 - 2xy + 2y^2 = 4 ----
  [`${P}stationary`]: () => {
    const id = `${P}stationary`;
    const p = sketch(id, { xmin: -4.4, xmax: 5.4, ymin: -3.6, ymax: 3.8, equal: true });
    drawParametric(p, id, 'oval', (t) => ovalTwo(t)[0], (t) => ovalTwo(t)[1], 0, TWO_PI);
    piece(p, id, 'flat top', 0.2, 2, 4.2, 2);
    piece(p, id, 'flat bottom', -4.2, -2, -0.2, -2);
    mark(p, id, 2, 2, '(2, 2)', { dx: 8, dy: -22 });
    mark(p, id, -2, -2, '(-2, -2)', { dx: -8, dy: 36, anchor: 'end' });
    words(p, 1.4, -2.3, 'x^2 - 2xy + 2y^2 = 4');
    return p.svg({
      id,
      title: 'The curve x squared minus 2 x y plus 2 y squared equals 4, with a flat tangent at each of two marked points',
      desc: 'A tilted oval. At the point (2, 2) at the top right the tangent is a flat horizontal line. At the point (-2, -2) at the bottom left the tangent is also a flat horizontal line.',
    });
  },

  // ---- 4b. the upright tangents of the same oval: the denominator of dy/dx, 2y - x, is 0 ----
  [`${P}vertical`]: () => {
    const id = `${P}vertical`;
    const p = sketch(id, { xmin: -4.8, xmax: 5.4, ymin: -3.2, ymax: 4.2, equal: true });
    drawParametric(p, id, 'oval', (t) => ovalTwo(t)[0], (t) => ovalTwo(t)[1], 0, TWO_PI);
    const [x, y] = [2 * Math.SQRT2, Math.SQRT2]; // where 2y - x = 0 meets the oval
    piece(p, id, 'upright right', x, y - 1.5, x, y + 1.5);
    piece(p, id, 'upright left', -x, -y - 1.5, -x, -y + 1.5);
    mark(p, id, x, y, '');
    mark(p, id, -x, -y, '');
    words(p, -4.7, 3.75, 'tangent vertical:');
    words(p, -4.7, 2.75, 'denominator 0');
    return p.svg({
      id,
      title: 'The curve x squared minus 2 x y plus 2 y squared equals 4, with a vertical tangent at each of two marked points',
      desc: 'The same tilted oval as the picture of its flat tangents. At the point furthest to the right, and at the point furthest to the left, the tangent is a vertical line. A note says: tangent vertical, denominator 0.',
    });
  },

  // ---- 5. x = t^2, y = 2t with its tangent at t = 2 ----
  [`${P}parabola`]: () => {
    const id = `${P}parabola`;
    const p = sketch(id, { xmin: -1.6, xmax: 9.2, ymin: -4.6, ymax: 4.8, equal: true });
    drawParametric(p, id, 'parabola', (t) => t * t, (t) => 2 * t, -2.2, 2.2);
    piece(p, id, 'tangent', 0.4, 4 + 0.5 * (0.4 - 4), 7.4, 4 + 0.5 * (7.4 - 4));
    mark(p, id, 4, 4, '(4, 4)', { dx: -14, dy: -18, anchor: 'end' });
    words(p, 4.6, 2.4, 'gradient 1/2');
    words(p, 3.2, -2.6, 'x = t^2, y = 2t');
    return p.svg({
      id,
      title: 'The curve x equals t squared, y equals 2 t, with its tangent at the point where t is 2',
      desc: 'A parabola lying on its side, opening to the right, with its lowest point at the left on the x-axis. A straight tangent touches it at the point (4, 4) in the upper half. The tangent slopes gently upwards to the right and is labelled with the gradient 1/2.',
    });
  },

  // ---- 5b. a small step in t moves the point along x = t^2, y = 2t: a run and a rise (here from t = 2 to t = 2.5) ----
  [`${P}step`]: () => {
    const id = `${P}step`;
    const [xmin, xmax, ymin, ymax] = [2.2, 9, 3, 5.8];
    const height = Math.round(TOP + BOTTOM + (plotW * (ymax - ymin)) / (xmax - xmin));
    GEOM[id] = { width: W, height, left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM, xmin, xmax, ymin, ymax };
    CURVES[id] = [];
    ITEMS[id] = [];
    const p = plane({ grid: false, ticks: false, tickLabels: false, axes: false, width: W, height, top: TOP, left: LEFT, right: RIGHT, bottom: BOTTOM, xmin, xmax, ymin, ymax });
    const [fx, fy] = [(t) => t * t, (t) => 2 * t];
    const [t, step] = [2, 0.5];
    const [x1, y1, x2, y2] = [fx(t), fy(t), fx(t + step), fy(t + step)];
    p.raw(`<polygon class="shade" points="${[[x1, y1], [x2, y1], [x2, y2]].map(([x, y]) => `${p.X(x)},${p.Y(y)}`).join(' ')}"/>`);
    drawParametric(p, id, 'parabola', fx, fy, 1.6, 2.85);
    for (const [name, ax, ay, bx, by] of [['run', x1, y1, x2, y1], ['rise', x2, y1, x2, y2]]) {
      ITEMS[id].push({ name, kind: 'line', x1: ax, y1: ay, x2: bx, y2: by });
      p.line(ax, ay, bx, by, { cls: 'line' });
    }
    for (const [name, x, y] of [['t', x1, y1], ['t + step', x2, y2]]) {
      ITEMS[id].push({ name, kind: 'point', x, y, text: '' });
      p.point(x, y, { label: '' });
    }
    words(p, x1, y1, 't', { anchor: 'end', dx: -12, dy: -12 });
    words(p, x2, y2, 't + \u03b4t', { anchor: 'end', dx: -10, dy: -16 });
    words(p, (x1 + x2) / 2, y1, '(dx/dt) \u03b4t', { anchor: 'middle', dy: 32 });
    words(p, x2, (y1 + y2) / 2, '(dy/dt) \u03b4t', { dx: 12, dy: 8 });
    return p.svg({
      id,
      title: 'A small step in t moves a point a little way along a curve, making a small run across and a small rise up',
      desc: 'Part of the curve x = t^2, y = 2t, rising to the right. Two points close together on it are marked t and t + \u03b4t, where \u03b4t is a small step in t. A small shaded right-angled triangle joins them. Its horizontal side, the run, is labelled (dx/dt) \u03b4t. Its vertical side, the rise, is labelled (dy/dt) \u03b4t.',
    });
  },

  // ---- 5c. x = 3 cos(t), y = 2 sin(t) with its tangent at t = pi/4 ----
  [`${P}sine-cosine`]: () => {
    const id = `${P}sine-cosine`;
    const p = sketch(id, { xmin: -3.8, xmax: 6.2, ymin: -2.8, ymax: 3.8, equal: true });
    const [fx, fy] = [(t) => 3 * Math.cos(t), (t) => 2 * Math.sin(t)];
    drawParametric(p, id, 'oval', fx, fy, 0, TWO_PI);
    const t = Math.PI / 4;
    const slope = (2 * Math.cos(t)) / (-3 * Math.sin(t)); // (dy/dt) / (dx/dt)
    const [x, y] = [fx(t), fy(t)];
    piece(p, id, 'tangent', x - 2, y - 2 * slope, x + 2.8, y + 2.8 * slope);
    mark(p, id, x, y, '');
    words(p, x, y, 't = \u03c0/4', { anchor: 'end', dx: 2, dy: 44 });
    words(p, 2.5, 2.2, 'gradient -2/3');
    words(p, -3.7, 3.6, 'x = 3 cos(t)');
    words(p, -3.7, 2.6, 'y = 2 sin(t)');
    return p.svg({
      id,
      title: 'The oval x equals 3 cos(t), y equals 2 sin(t), with its tangent at the point where t is pi over 4',
      desc: 'An oval centred on the origin, wider than it is tall. A point on its upper right side is marked t = \u03c0/4. A straight tangent touches the oval there and slopes down to the right. It is labelled with the gradient -2/3.',
    });
  },

  // ---- 6. x = t^2, y = t^3 - 3t ----
  [`${P}nodal`]: () => {
    const id = `${P}nodal`;
    const p = sketch(id, { xmin: -1.4, xmax: 6.4, ymin: -4.6, ymax: 4.6, height: 500 });
    drawParametric(p, id, 'nodal curve', (t) => t * t, (t) => t ** 3 - 3 * t, -2.2, 2.2);
    piece(p, id, 'flat top', 0.1, 2, 2.2, 2);
    piece(p, id, 'flat bottom', 0.1, -2, 2.2, -2);
    piece(p, id, 'upright', 0, -1.2, 0, 1.2);
    mark(p, id, 1, 2, '(1, 2)', { dx: 16, dy: -20 });
    mark(p, id, 1, -2, '(1, -2)', { dx: 16, dy: 36 });
    mark(p, id, 0, 0, '(0, 0)', { dx: 16, dy: 34 });
    words(p, 0.4, -4.2, 'x = t^2, y = t^3 - 3t');
    return p.svg({
      id,
      title: 'The curve x equals t squared, y equals t cubed minus 3 t, with three marked points',
      desc: 'A curve with a loop whose left end is at the origin, where the tangent is vertical. The two arms of the loop cross on the x-axis to the right of the origin and go off to the upper right and the lower right. Two points, (1, 2) and (1, -2), are marked on the line x = 1 and the tangent is flat at each.',
    });
  },

  // ---- 7. a quantity that decreases ----
  [`${P}decay`]: () => {
    const id = `${P}decay`;
    const fn = (t) => 80 * Math.exp(-t / 3);
    const p = sketch(id, { xmin: -0.8, xmax: 10, ymin: -12, ymax: 92, height: 460, xlabel: 't', ylabel: 'V' });
    drawFunction(p, id, 'volume', fn, 0, 9.5);
    const slope = -fn(3) / 3;
    piece(p, id, 'tangent', 0.8, fn(3) + slope * (0.8 - 3), 6.4, fn(3) + slope * (6.4 - 3));
    mark(p, id, 3, fn(3), '');
    words(p, 4.2, 66, 'V is the volume');
    words(p, 4.2, 54, 'gradient = dV/dt');
    return p.svg({
      id,
      title: 'The volume V of liquid in a tank against time t, falling, with a tangent that slopes downwards',
      desc: 'A curve that starts high at the left, on the V-axis, and falls steeply at first and then more and more gently towards the t-axis. A point on it is marked V, and a straight tangent through that point slopes downwards to the right. A note says that the gradient of the tangent is dV/dt.',
    });
  },

  // ---- exam 1: x^2 + xy - y^2 = 5 (the curve only) ----
  [`${P}q-hyperbola`]: () => {
    const id = `${P}q-hyperbola`;
    const p = sketch(id, { xmin: -7.5, xmax: 7.5, ymin: -7, ymax: 8, height: 520 });
    drawFunction(p, id, 'right upper', hyperbolaUpper, 2, 7.5);
    drawFunction(p, id, 'right lower', hyperbolaLower, 2, 7.5);
    drawFunction(p, id, 'left upper', hyperbolaUpper, -7.5, -2);
    drawFunction(p, id, 'left lower', hyperbolaLower, -7.5, -2);
    words(p, 1.5, -6.3, 'curve C');
    return p.svg({
      id,
      title: 'The curve C, in two separate pieces, one on the left and one on the right',
      desc: 'A curve in two pieces. The right-hand piece starts at a point on the right of the y-axis, opens towards the right, and has one arm going up and one going down. The left-hand piece is the same shape turned round, opening towards the left. The curve is labelled C.',
    });
  },

  // ---- exam 2: x = t^2 + 3, y = t^3 - 6t (the curve only) ----
  [`${P}q-nodal`]: () => {
    const id = `${P}q-nodal`;
    const p = sketch(id, { xmin: 0, xmax: 11, ymin: -7.5, ymax: 7.5, height: 500 });
    drawParametric(p, id, 'curve D', (t) => t * t + 3, (t) => t ** 3 - 6 * t, -2.6, 2.6);
    words(p, 6.4, -6.4, 'curve D');
    return p.svg({
      id,
      title: 'The curve D, which loops and crosses itself',
      desc: 'A curve that is symmetrical about the x-axis. It has a loop whose left end is on the x-axis. The two arms cross each other on the x-axis to the right of the loop, and then go off, one to the upper right and one to the lower right. The curve is labelled D.',
    });
  },
};
