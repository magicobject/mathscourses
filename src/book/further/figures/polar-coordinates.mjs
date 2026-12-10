// Figures for the Further Pure "Polar coordinates" page (src/pages/courses/further-pure/polar-coordinates.html).
//
// Every curve is drawn FROM its polar equation, r = f(theta): the figure samples the equation and plots (r cos theta, r sin theta), on a
// picture with the SAME scale on both axes (a circle must look like a circle) and a polar grid: circles about the pole and rays every
// 30 degrees. Only the part of a curve where r >= 0 is drawn, which is the convention the page teaches.
// The figures that sit beside a question have titles and descriptions that do not give the answer; the others may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';

const WIDTH = 720;
const MARGIN = Object.freeze({ left: 64, right: 48, top: 44, bottom: 52 });
const RAY_ANGLE_STEP = Math.PI / 6;
const RING_SAMPLES = 360;
const CURVE_SAMPLES = 600;

/** The equations the figures draw, so the unit test can check each picture against the same function. */
export const CURVES = Object.freeze({
  cardioid: (theta) => 1 + Math.cos(theta),
  limacon: (theta) => 3 + 2 * Math.cos(theta),
  loop: (theta) => 1 + 2 * Math.cos(theta),
  rose: (theta) => 2 * Math.cos(3 * theta),
  spiral: (theta) => theta / 3,
  readLimacon: (theta) => 4 + 3 * Math.cos(theta),
  readRose: (theta) => 3 * Math.cos(4 * theta),
  circle: (theta) => 3 * Math.cos(theta),
  tangentCardioid: (theta) => 2 * (1 + Math.cos(theta)),
});

/** The ranges of theta that are drawn (r >= 0 on every one), per figure. */
export const RANGES = Object.freeze({
  cardioid: [[-Math.PI, Math.PI]],
  limacon: [[-Math.PI, Math.PI]],
  loop: [[-2 * Math.PI / 3, 2 * Math.PI / 3]],
  rose: [[-Math.PI / 6, Math.PI / 6], [Math.PI / 2, 5 * Math.PI / 6], [7 * Math.PI / 6, 3 * Math.PI / 2]],
  spiral: [[0, 4 * Math.PI]],
  readLimacon: [[-Math.PI, Math.PI]],
  readRose: [-1, 0, 1, 2].map((turn) => [turn * Math.PI / 2 - Math.PI / 8, turn * Math.PI / 2 + Math.PI / 8]),
  circle: [[-Math.PI / 2, Math.PI / 2]],
  tangentCardioid: [[-Math.PI, Math.PI]],
});

/** The picture's box in graph units (x then y), the radii of the dashed rings and the length of the rays, per figure. */
export const BOXES = Object.freeze({
  point: { x: [-1, 5], y: [-1, 5], radii: [1, 2, 3, 4, 5], rayLength: 7 },
  cardioid: { x: [-1, 2.5], y: [-1.5, 1.5], radii: [1, 2], rayLength: 3 },
  limacon: { x: [-3, 5.5], y: [-4, 4], radii: [1, 2, 3, 4, 5], rayLength: 6 },
  loop: { x: [-1, 3.5], y: [-2, 2], radii: [1, 2, 3], rayLength: 4 },
  rose: { x: [-2.5, 2.5], y: [-2.5, 2.5], radii: [1, 2], rayLength: 3 },
  spiral: { x: [-4.5, 4.5], y: [-4.5, 4.5], radii: [1, 2, 3, 4], rayLength: 6 },
  readLimacon: { x: [-2, 8], y: [-5, 5], radii: [1, 2, 3, 4, 5, 6, 7, 8], rayLength: 9 },
  readRose: { x: [-3.5, 3.5], y: [-3.5, 3.5], radii: [1, 2, 3, 4], rayLength: 4 },
  twoCurves: { x: [-1, 3.5], y: [-2, 2], radii: [1, 2, 3], rayLength: 4 },
  tangents: { x: [-1.5, 4.5], y: [-3, 3], radii: [1, 2, 3, 4], rayLength: 5 },
});

/** The picture's height for a box: the same number of pixels per unit along both axes. */
export const heightFor = ({ x, y }) => {
  const unit = (WIDTH - MARGIN.left - MARGIN.right) / (x[1] - x[0]);
  return Math.round((unit * (y[1] - y[0]) + MARGIN.top + MARGIN.bottom) * 100) / 100;
};

const fmt = (value) => (Math.round(value * 100) / 100).toString();

/** A plane with the polar grid drawn: rings (dashed) and rays every 30 degrees. */
export function polarPlane(box) {
  const { x, y, radii, rayLength } = box;
  const graph = plane({
    xmin: x[0], xmax: x[1], ymin: y[0], ymax: y[1], xstep: 1, ystep: 1,
    width: WIDTH, height: heightFor(box), ...MARGIN, grid: false,
  });
  for (let step = 0; step < 12; step += 1) {
    const angle = step * RAY_ANGLE_STEP;
    graph.line(0, 0, rayLength * Math.cos(angle), rayLength * Math.sin(angle), { cls: 'grid' });
  }
  for (const radius of radii) {
    // a ring is drawn only where it is inside the picture, so no ring pokes out of the grid
    let path = '';
    let isPenDown = false;
    for (let sample = 0; sample <= RING_SAMPLES; sample += 1) {
      const angle = (2 * Math.PI * sample) / RING_SAMPLES;
      const px = radius * Math.cos(angle);
      const py = radius * Math.sin(angle);
      const isInside = px >= x[0] && px <= x[1] && py >= y[0] && py <= y[1];
      if (!isInside) { isPenDown = false; continue; }
      path += `${isPenDown ? 'L' : 'M'}${fmt(graph.X(px))} ${fmt(graph.Y(py))} `;
      isPenDown = true;
    }
    if (path) graph.raw(`<path class="guide" d="${path.trim()}"/>`);
  }
  return graph;
}

/** The curve r = f(theta) for each range of theta, in the given class. */
export function drawCurve(graph, equation, ranges, cls = 'curve') {
  for (const [from, to] of ranges) {
    graph.parametric((theta) => equation(theta) * Math.cos(theta), (theta) => equation(theta) * Math.sin(theta), from, to, { cls, samples: CURVE_SAMPLES });
  }
}

export const finish = (graph, meta) => graph.svg({ cls: 'graph-svg polar', ...meta });

export const FIGURES = {
  // ---- lesson 1: a point from its distance and its angle ----
  'polar-coordinates-point': () => {
    const box = BOXES.point;
    const graph = polarPlane(box);
    const radius = 4;
    const angle = Math.PI / 3;
    const px = radius * Math.cos(angle);
    const py = radius * Math.sin(angle);
    graph.line(0, 0, px, py, { cls: 'curve' });
    graph.line(px, 0, px, py, { cls: 'tangent' });
    graph.line(0, py, px, py, { cls: 'tangent' });
    graph.parametric((t) => 1.2 * Math.cos(t), (t) => 1.2 * Math.sin(t), 0, angle, { cls: 'line', samples: 60 });
    graph.text(1.55, 0.5, '\u03b8', { cls: 'alt' });
    graph.text(0.85, 2.2, 'r', { cls: 'alt', anchor: 'end' });
    graph.point(px, py, { label: 'P', dx: 14, dy: -8 });
    return finish(graph, {
      id: 'polar-coordinates-point',
      title: 'The point P with polar coordinates 4 and pi over 3, on a grid of rings and rays',
      desc: 'A polar grid with the x axis (the initial line) along the bottom and the y axis up the side, from minus 1 to 5. Dashed rings are drawn at distances 1 to 5 from the origin, and faint rays every 30 degrees. The point P is on the ring of radius 4, on the ray 60 degrees (pi over 3) from the initial line. A solid line of length r joins the origin to P, and an arc marks the angle theta between the initial line and that line. Two dashed lines from P reach the axes at x equals 2 and y equals about 3.46.',
    });
  },

  // ---- lesson 3: the cardioid r = 1 + cos(theta) ----
  'polar-coordinates-cardioid': () => {
    const box = BOXES.cardioid;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.cardioid, RANGES.cardioid);
    graph.point(2, 0, { label: '(2, 0)', dx: -12, dy: -14, anchor: 'end' });
    graph.point(0, 1, { label: '(1, \u03c0/2)', dx: 14, dy: -10 });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-coordinates-cardioid',
      title: 'The cardioid r equals 1 plus cos theta, drawn on a polar grid',
      desc: 'A heart-shaped closed curve on a polar grid with dashed rings at distances 1 and 2. It is symmetrical about the initial line. It is furthest from the origin, at distance 2, on the positive x axis, where theta is 0. It passes through the point at distance 1 straight above the origin, where theta is pi over 2, and returns to the origin where theta is pi, with a point (a cusp) there. The curve is above and below the initial line in equal measure.',
    });
  },

  // ---- lesson 3: a limacon with a dimple, r = 3 + 2 cos(theta) ----
  'polar-coordinates-limacon': () => {
    const box = BOXES.limacon;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.limacon, RANGES.limacon);
    graph.point(5, 0, { label: '(5, 0)', dx: 12, dy: -14 });
    graph.point(-1, 0, { label: '(1, \u03c0)', dx: -12, dy: -14, anchor: 'end' });
    return finish(graph, {
      id: 'polar-coordinates-limacon',
      title: 'The limacon r equals 3 plus 2 cos theta, a rounded closed curve with a small dent on the left',
      desc: 'A closed curve on a polar grid with dashed rings at distances 1 to 5. It is symmetrical about the initial line. It is furthest from the origin, at distance 5, on the positive x axis, where theta is 0, and nearest, at distance 1, on the negative x axis, where theta is pi. The curve never reaches the origin. Near the negative x axis it has a slight dent (a dimple), and everywhere else it is rounded.',
    });
  },

  // ---- lesson 3: a limacon with a loop, r = 1 + 2 cos(theta), drawn where r >= 0 ----
  'polar-coordinates-loop': () => {
    const box = BOXES.loop;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.loop, RANGES.loop);
    graph.point(3, 0, { label: '(3, 0)', dx: 12, dy: -14 });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-coordinates-loop',
      title: 'The curve r equals 1 plus 2 cos theta, drawn only where r is not negative, for theta from minus 2 pi over 3 to 2 pi over 3',
      desc: 'A single rounded loop on a polar grid, symmetrical about the initial line. It starts at the origin, leaving along the ray at minus 120 degrees, sweeps round to the point at distance 3 on the positive x axis, where theta is 0, and comes back to the origin along the ray at 120 degrees (2 pi over 3). The origin is drawn as an open dot, because the curve passes through it at both ends.',
    });
  },

  // ---- lesson 4: the rose r = 2 cos(3 theta), three petals when r >= 0 ----
  'polar-coordinates-rose': () => {
    const box = BOXES.rose;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.rose, RANGES.rose);
    graph.point(2, 0, { label: '(2, 0)', dx: 12, dy: -14 });
    graph.point(2 * Math.cos(2 * Math.PI / 3), 2 * Math.sin(2 * Math.PI / 3), { label: '(2, 2\u03c0/3)', dx: -12, dy: -12, anchor: 'end' });
    return finish(graph, {
      id: 'polar-coordinates-rose',
      title: 'The rose r equals 2 cos 3 theta, three petals each of length 2, drawn where r is not negative',
      desc: 'Three petals, all meeting at the origin, on a polar grid with dashed rings at distances 1 and 2. One petal points along the positive x axis, and its tip is at distance 2, where theta is 0. The other two petals point to the upper left, along the ray 120 degrees (2 pi over 3), and to the lower left, along the ray 240 degrees (4 pi over 3). The three petals are the same size and are spaced evenly round the origin.',
    });
  },

  // ---- lesson 4: the Archimedean spiral r = theta / 3 ----
  'polar-coordinates-spiral': () => {
    const box = BOXES.spiral;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.spiral, RANGES.spiral);
    graph.point(2 * Math.PI / 3, 0, { dx: 10, dy: -14 });
    graph.point(4 * Math.PI / 3, 0, { dx: 10, dy: -14 });
    return finish(graph, {
      id: 'polar-coordinates-spiral',
      title: 'The spiral r equals theta over 3, for theta from 0 to 4 pi: two turns, winding outwards',
      desc: 'A spiral on a polar grid with dashed rings at distances 1 to 4. It starts at the origin and winds anticlockwise, getting further from the origin all the time, for two complete turns. Each time it crosses the positive x axis it is further out, by the same gap each turn: it crosses at about 2.09, after one turn, and at about 4.19, after two turns. The gap between neighbouring turns is the same all the way round.',
    });
  },

  // ---- lesson 5: two curves meet, r = 1 + cos(theta) and r = 3 cos(theta) ----
  'polar-coordinates-two-curves': () => {
    const box = BOXES.twoCurves;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.cardioid, RANGES.cardioid);
    drawCurve(graph, CURVES.circle, RANGES.circle, 'curve-b');
    const meetX = 1.5 * Math.cos(Math.PI / 3);
    const meetY = 1.5 * Math.sin(Math.PI / 3);
    graph.point(meetX, meetY, { label: '(3/2, \u03c0/3)', dx: 12, dy: -14 });
    graph.point(meetX, -meetY, { dx: 12, dy: 28 });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-coordinates-two-curves',
      title: 'The cardioid r equals 1 plus cos theta and the circle r equals 3 cos theta, drawn together',
      desc: 'Two closed curves on a polar grid, both symmetrical about the initial line. The cardioid, drawn as a solid line, is heart-shaped, with a point at the origin. The circle, drawn as a dashed line, passes through the origin and reaches the point at distance 3 on the positive x axis. The curves cross at two points, one above and one below the initial line, at distance 3 over 2 from the origin and at angles pi over 3 and minus pi over 3. They also both pass through the origin.',
    });
  },

  // ---- lesson 6: the tangents to r = 2(1 + cos(theta)) that are parallel or perpendicular to the initial line ----
  'polar-coordinates-tangents': () => {
    const box = BOXES.tangents;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.tangentCardioid, RANGES.tangentCardioid);
    const radius = CURVES.tangentCardioid;
    const xAt = (theta) => radius(theta) * Math.cos(theta);
    const yAt = (theta) => radius(theta) * Math.sin(theta);
    const parallelAngle = Math.PI / 3; // dy/dtheta = 0 here
    const perpendicularAngle = (2 * Math.PI) / 3; // dx/dtheta = 0 here, and at theta = 0
    const top = yAt(parallelAngle);
    const right = xAt(0);
    const left = xAt(perpendicularAngle);
    // horizontal tangents (parallel to the initial line) at the greatest and least y
    graph.line(-0.8, top, 3.8, top, { cls: 'tangent' });
    graph.line(-0.8, -top, 3.8, -top, { cls: 'tangent' });
    // vertical tangents (perpendicular to the initial line) at the least and greatest x; the one at the right stops short of the "4" under the axis
    graph.line(left, -1.5, left, 1.5, { cls: 'tangent' });
    graph.line(right, 0, right, 1.3, { cls: 'tangent' });
    graph.line(right, -1.3, right, -0.45, { cls: 'tangent' });
    graph.point(xAt(parallelAngle), top, { label: 'A', dx: 14, dy: -14 });
    graph.point(xAt(parallelAngle), -top, { label: 'B', dx: 14, dy: 38 });
    graph.point(right, 0, { label: 'C', dx: 16, dy: -14 });
    graph.point(left, yAt(perpendicularAngle), { label: 'D', dx: -16, dy: -6, anchor: 'end' });
    graph.point(left, -yAt(perpendicularAngle), { label: 'E', dx: -16, dy: 22, anchor: 'end' });
    graph.point(0, 0, { open: true });
    return finish(graph, {
      id: 'polar-coordinates-tangents',
      title: 'The cardioid r equals 2 times 1 plus cos theta, with its two horizontal tangents and two vertical tangents drawn and five points marked',
      desc: 'The heart-shaped cardioid on a polar grid, symmetrical about the initial line, with its point at the origin and its widest part on the right. Two horizontal lines touch it, one at the top and one at the bottom, at height 3 root 3 over 2, about 2.6, above and below the initial line. They touch it at points A and B, where theta is pi over 3 and minus pi over 3 and r is 3. A vertical line touches the far right of the curve at C, at distance 4 on the initial line, and another vertical line touches the left side of the curve at x equal to minus one half, at the points D and E, where theta is 2 pi over 3 and minus 2 pi over 3 and r is 1. The origin is shown as an open dot, where the curve has its point.',
    });
  },

  // ---- beside a question (flip it): r = a + b cos(theta), to be read off the picture ----
  'polar-coordinates-read-limacon': () => {
    const box = BOXES.readLimacon;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.readLimacon, RANGES.readLimacon);
    return finish(graph, {
      id: 'polar-coordinates-read-limacon',
      title: 'A closed curve on a polar grid, symmetrical about the initial line, with rings marked at distances 1 to 8',
      desc: 'A closed curve on a polar grid with dashed rings at distances 1 to 8, and numbers along the x axis. It is symmetrical about the initial line, rounded, and never reaches the origin. It crosses the positive x axis once, to the right of the origin, and the negative x axis once, to the left of the origin.',
    });
  },

  // ---- beside a question (lesson 4): r = a cos(n theta), to be read off the picture ----
  'polar-coordinates-read-rose': () => {
    const box = BOXES.readRose;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.readRose, RANGES.readRose);
    return finish(graph, {
      id: 'polar-coordinates-read-rose',
      title: 'A curve of equal petals meeting at the origin, on a polar grid with rings at distances 1 to 4',
      desc: 'A curve made of equal petals that all meet at the origin, drawn on a polar grid with dashed rings at distances 1 to 4. The petals are evenly spaced round the origin and all the same size. The curve is drawn only where r is not negative.',
    });
  },
};
