// Figures for the Further Pure "Polar coordinates" page (src/pages/courses/further-pure/polar-coordinates.html).
//
// Every curve is drawn FROM its polar equation, r = f(theta): the figure samples the equation and plots (r cos theta, r sin theta), on a
// picture with the SAME scale on both axes (a circle must look like a circle) and a polar grid: circles about the pole and rays every
// 30 degrees. Only the part of a curve where r >= 0 is drawn, which is the convention the page teaches.
// The figures that sit beside a question have titles and descriptions that do not give the answer; the others may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';
import { moveOriginName, ticksWithout, withoutEmptyText, yNameBesideAxis } from '../graph-marks.mjs';
import { originNameClearOfCurves, scaleNumbersOnTop } from '../scale-numbers.mjs';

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
  cardioid: { x: [-1, 2.5], y: [-1.5, 1.5], radii: [1, 2], rayLength: 3, hideY: [-1] },
  limacon: { x: [-3, 5.6], y: [-4, 4], radii: [1, 2, 3, 4, 5], rayLength: 6 },
  loop: { x: [-1, 3.5], y: [-2, 2], radii: [1, 2, 3], rayLength: 4 },
  rose: { x: [-2.5, 2.5], y: [-2.5, 2.5], radii: [1, 2], rayLength: 3, hideX: [2] },
  spiral: { x: [-4.5, 4.5], y: [-4.5, 4.5], radii: [1, 2, 3, 4], rayLength: 6 },
  readLimacon: { x: [-2, 8], y: [-5, 5], radii: [1, 2, 3, 4, 5, 6, 7, 8], rayLength: 9 },
  readRose: { x: [-3.5, 3.5], y: [-3.5, 3.5], radii: [1, 2, 3, 4], rayLength: 4 },
  twoCurves: { x: [-1, 3.5], y: [-2, 2], radii: [1, 2, 3], rayLength: 4, hideY: [-1] },
  tangents: { x: [-1.5, 4.5], y: [-3, 3], radii: [1, 2, 3, 4], rayLength: 5, hideY: [-2] },
  triangle: { x: [-3.5, 5.2], y: [-1.1, 9], radii: [5, 8], rayLength: 11, width: 520, ticks: false },
  line: { x: [-2.9, 3.4], y: [-0.8, 4.4], radii: [], rayLength: 6, width: 520, ticks: false, axes: false },
  diameter: { x: [-0.7, 6.9], y: [-3.4, 4], radii: [], rayLength: 9, width: 520, ticks: false, axes: false },
});

/** The picture's height for a box: the same number of pixels per unit along both axes. */
export const heightFor = ({ x, y, width = WIDTH }) => {
  const unit = (width - MARGIN.left - MARGIN.right) / (x[1] - x[0]);
  return Math.round((unit * (y[1] - y[0]) + MARGIN.top + MARGIN.bottom) * 100) / 100;
};

const fmt = (value) => (Math.round(value * 100) / 100).toString();

/**
 * A plane with the polar grid drawn: rings (dashed) and rays every 30 degrees. A box may also say its `width` (a narrower picture has larger
 * words on a phone), `ticks: false` (no numbers along the axes), `axes: false` (no x and y axes: the figure draws its own initial line) and
 * `hideX`/`hideY` (scale numbers that a curve runs through, left out).
 */
export function polarPlane(box) {
  const { x, y, radii, rayLength, width = WIDTH, ticks = true, axes = true, hideX = [], hideY = [] } = box;
  const graph = plane({
    xmin: x[0], xmax: x[1], ymin: y[0], ymax: y[1], xstep: 1, ystep: 1,
    width, height: heightFor(box), ...MARGIN, grid: false, ticks, axes, xtickFormat: ticksWithout(...hideX), ytickFormat: ticksWithout(...hideY),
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

/** `originName` moves the O from where plane() writes it, before it is kept clear of the curves. */
export const finish = (graph, meta, originName = {}) => scaleNumbersOnTop(originNameClearOfCurves(moveOriginName(withoutEmptyText(graph.svg({ cls: 'graph-svg polar', ...meta })), originName)));

/**
 * A picture left as plane() writes it, with no label moved and no paper halo (class as-written, public/css/book-further.css):
 * tried elsewhere, its labels read as belonging to something else or covered an axis number. A line through a label that plainly
 * names the right thing is the smaller fault.
 */
const finishAsWritten = (graph, meta) => withoutEmptyText(graph.svg({ cls: 'graph-svg polar as-written', ...meta }));

// ---- the four-quarter picture: four small polar grids, each placed where its quarter lies in the plane ----

// ---- lesson 1 and 2 pictures with a triangle in them ----

/** The points of the worked example on the distance between two points: A = (5, pi/4) and B = (8, 7 pi/12). */
export const TRIANGLE = Object.freeze({ a: Object.freeze({ r: 5, theta: Math.PI / 4 }), b: Object.freeze({ r: 8, theta: (7 * Math.PI) / 12 }) });
/** The line r cos(theta - alpha) = h of the worked example, with the point P drawn on it `along` units from the foot of the perpendicular. */
export const POLAR_LINE = Object.freeze({ h: 2, alpha: Math.PI / 3, along: 4 });
/** The circle r = 2a cos(theta) of the worked example (2a = 6), with the point P drawn on it at angle `theta`. */
export const POLAR_CIRCLE = Object.freeze({ diameter: 6, theta: (2 * Math.PI) / 9 });

/** The point [x, y] at distance r from the pole, at angle theta. */
const cartesian = (r, theta) => [r * Math.cos(theta), r * Math.sin(theta)];

/** An arc about the pole of radius `radius`, from angle `from` to angle `to`: an angle mark. */
const angleArc = (graph, radius, from, to) => graph.parametric((t) => radius * Math.cos(t), (t) => radius * Math.sin(t), from, to, { cls: 'line', samples: 60 });

/** The small square that marks a right angle at `corner`, with its sides towards the points `first` and `second`. */
function rightAngle(graph, corner, first, second, size) {
  const step = (towards) => {
    const length = Math.hypot(towards[0] - corner[0], towards[1] - corner[1]);
    return [(size * (towards[0] - corner[0])) / length, (size * (towards[1] - corner[1])) / length];
  };
  const [u, v] = [step(first), step(second)];
  const points = [[corner[0] + u[0], corner[1] + u[1]], [corner[0] + u[0] + v[0], corner[1] + u[1] + v[1]], [corner[0] + v[0], corner[1] + v[1]]];
  graph.raw(`<path class="right-angle" style="fill:none;stroke:var(--ink);stroke-width:2.5" d="${points.map(([x, y], index) => `${index ? 'L' : 'M'}${fmt(graph.X(x))} ${fmt(graph.Y(y))}`).join(' ')}"/>`);
}

// ---- lesson 3: the family r = a + 2 cos(theta) ----

/** A scale rounded down to 2 decimal places, so that it is written and read back as the same number. */
const fmtUnit = (unit) => Math.floor(unit * 100) / 100;

/** The four members of the family r = a + b cos(theta) with b = 2, in the order a grows, with the case each one is. */
export const FAMILY = Object.freeze([
  { a: 1, b: 2, name: 'loop', column: 0, row: 0 },
  { a: 2, b: 2, name: 'cardioid', column: 1, row: 0 },
  { a: 3, b: 2, name: 'dimple', column: 0, row: 1 },
  { a: 5, b: 2, name: 'no dent', column: 1, row: 1 },
]);

/**
 * The layout in SVG units: four equal cells, two across. Each curve has its own scale (the same on both its axes), the largest that fits it in
 * its cell, so that the loop's corner and the dimple can be seen on a phone.
 */
const GRID = Object.freeze({ cellWidth: 270, heading: 96, drawingHeight: 300, padding: 20 });

/** The angles drawn: all of them, or, when a < b, only those where r is not negative. */
export const familyRange = ({ a, b }) => (a >= b ? [-Math.PI, Math.PI] : [-Math.acos(-a / b), Math.acos(-a / b)]);

/** One panel: the initial line, the pole, the curve, and (where there is no pole on the curve) the upright line touching its far left. */
function familyPanel({ a, b, name, column, row }) {
  const { cellWidth, heading, drawingHeight, padding } = GRID;
  const radius = (theta) => a + b * Math.cos(theta);
  const [from, to] = familyRange({ a, b });
  const points = Array.from({ length: CURVE_SAMPLES + 1 }, (_, sample) => {
    const theta = from + ((to - from) * sample) / CURVE_SAMPLES;
    return cartesian(radius(theta), theta);
  });
  const xMin = Math.min(0, ...points.map(([x]) => x));
  const xMax = Math.max(...points.map(([x]) => x));
  const halfHeight = Math.max(...points.map(([, y]) => Math.abs(y)));
  const unit = fmtUnit(Math.min((cellWidth - padding) / (xMax - xMin), (drawingHeight - padding) / (2 * halfHeight)));
  const left = column * cellWidth;
  const top = row * (heading + drawingHeight);
  const middle = left + cellWidth / 2;
  const pole = [middle - ((xMin + xMax) / 2) * unit, top + heading + drawingHeight / 2];
  const pixel = ([x, y]) => [pole[0] + x * unit, pole[1] - y * unit];
  const path = points.map((point, index) => `${index ? 'L' : 'M'}${pixel(point).map(fmt).join(' ')}`).join(' ');
  let out = `<g class="family-panel" data-a="${a}" data-b="${b}" data-pole="${pole.map(fmt)}" data-unit="${unit}">`;
  out += textAt([middle, top + 34], `r = ${a} + ${b}cos ${THETA}`);
  out += textAt([middle, top + 80], name, { cls: 'alt' });
  out += `<line class="axis" x1="${fmt(pole[0])}" y1="${fmt(pole[1])}" x2="${fmt(pole[0] + xMax * unit)}" y2="${fmt(pole[1])}"/>`;
  out += `<path class="curve" d="${path}"/>`;
  if (a > b) {
    // the least x on the curve, found from the samples: the dented curve touches the upright line twice, the other only once
    const thetas = Array.from({ length: CURVE_SAMPLES + 1 }, (_, sample) => (Math.PI * sample) / CURVE_SAMPLES);
    const farLeft = Math.min(...thetas.map((theta) => radius(theta) * Math.cos(theta)));
    const [x, y] = pixel([farLeft, 0]);
    out += `<line class="guide touching" style="stroke:var(--ink)" x1="${fmt(x)}" y1="${fmt(y - 0.42 * drawingHeight)}" x2="${fmt(x)}" y2="${fmt(y + 0.42 * drawingHeight)}"/>`;
  }
  // small and open, so that it does not hide the corner of the loop or the cusp
  out += `<circle class="pt-open" cx="${fmt(pole[0])}" cy="${fmt(pole[1])}" r="3.5"/>`;
  return `${out}</g>`;
}

function family({ id, title, desc }) {
  const width = 2 * GRID.cellWidth;
  const height = 2 * (GRID.heading + GRID.drawingHeight);
  return `<svg class="graph-svg polar-family" viewBox="0 0 ${fmt(width)} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${title}</title><desc id="${id}-d">${desc}</desc>${FAMILY.map(familyPanel).join('')}</svg>`;
}

const ALPHA = '\u03b1';
const PHI = '\u03c6';
const THETA = '\u03b8';
const PI_SIGN = '\u03c0';

/** The worked-example point of each quarter, with the rule that gives its angle from the acute angle. */
export const QUARTERS = Object.freeze([
  { quarter: 2, name: 'second quarter', x: -1, y: Math.sqrt(3), point: '(\u22121, \u221a3)', rule: `${THETA} = ${PI_SIGN} \u2212 ${PHI}`, column: 0, row: 0 },
  { quarter: 1, name: 'first quarter', x: 3, y: 3, point: '(3, 3)', rule: `${THETA} = ${PHI}`, column: 1, row: 0 },
  { quarter: 3, name: 'third quarter', x: -3, y: -4, point: '(\u22123, \u22124)', rule: `${THETA} = ${PHI} \u2212 ${PI_SIGN}`, column: 0, row: 1 },
  { quarter: 4, name: 'fourth quarter', x: 3, y: -3, point: '(3, \u22123)', rule: `${THETA} = \u2212${PHI}`, column: 1, row: 1 },
]);

/** Sizes in SVG units. OP has the same length in every panel, so each panel has its own scale (the same on both its axes). */
const PANEL = Object.freeze({ width: 300, height: 360, originY: 190, axis: 128, segment: 112, phiRadius: 36, thetaRadius: 60, thetaRadiusNarrow: 84 });

/** The pixel point `radius` units from `origin` in the direction `angle` (radians, anticlockwise from the initial line). */
const polarPixel = ([originX, originY], radius, angle) => [originX + radius * Math.cos(angle), originY - radius * Math.sin(angle)];
const pointText = (point) => point.map(fmt).join(' ');

/** The arc about `origin` from angle `from` to angle `to`, turning anticlockwise when `to` is the larger (less than a half turn). */
const arcPath = (origin, radius, from, to, className) => `<path class="${className}" d="M${pointText(polarPixel(origin, radius, from))} A${radius} ${radius} 0 0 ${to > from ? 0 : 1} ${pointText(polarPixel(origin, radius, to))}"/>`;

/** A filled arrowhead with its tip at `tip`, pointing in the pixel direction (dx, dy), of length `length`. */
const arrowHead = ([tipX, tipY], [dx, dy], length) => {
  const size = Math.hypot(dx, dy);
  const [ux, uy] = [dx / size, dy / size];
  const [baseX, baseY] = [tipX - length * ux, tipY - length * uy];
  const half = length * 0.45;
  return `<polygon class="arrowhead" points="${fmt(tipX)},${fmt(tipY)} ${fmt(baseX - half * uy)},${fmt(baseY + half * ux)} ${fmt(baseX + half * uy)},${fmt(baseY - half * ux)}"/>`;
};

const textAt = ([x, y], text, { anchor = 'middle', cls = '' } = {}) => `<text class="svg-t${cls ? ` ${cls}` : ''}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${text}</text>`;

/** One panel: the polar grid, the line OP, the acute angle phi against the x-axis, and theta turned from the initial line. */
function quarterPanel({ quarter, name, x, y, point, rule, column, row }) {
  const origin = [column * PANEL.width + PANEL.width / 2, row * PANEL.height + PANEL.originY];
  const [originX, originY] = origin;
  const radius = Math.hypot(x, y);
  const theta = Math.atan2(y, x);
  const nearerAxis = x > 0 ? 0 : Math.sign(y) * Math.PI;
  const unit = PANEL.segment / radius;
  let out = `<g class="quarter-panel" data-quarter="${quarter}" data-point="${x},${y}" data-origin="${originX},${originY}" data-unit="${fmt(unit)}">`;
  out += textAt([originX, row * PANEL.height + 30], name, { cls: 'alt' });
  for (let step = 0; step < 12; step += 1) out += `<line class="grid" x1="${originX}" y1="${originY}" x2="${pointText(polarPixel(origin, PANEL.axis, step * RAY_ANGLE_STEP)).replace(' ', '" y2="')}"/>`;
  for (let ring = 1; ring * unit <= PANEL.axis; ring += 1) out += `<circle class="guide" data-radius="${ring}" cx="${originX}" cy="${originY}" r="${fmt(ring * unit)}"/>`;
  out += `<line class="axis" x1="${originX - PANEL.axis}" y1="${originY}" x2="${originX + PANEL.axis}" y2="${originY}"/><line class="axis" x1="${originX}" y1="${originY + PANEL.axis - 8}" x2="${originX}" y2="${originY - PANEL.axis + 8}"/>`;
  out += arrowHead([originX + PANEL.axis + 8, originY], [1, 0], 14) + arrowHead([originX, originY - PANEL.axis], [0, -1], 14);
  // "x" and "y" sit on the side of their axis away from the point
  out += textAt([originX + PANEL.axis + 4, y > 0 ? originY + 28 : originY - 14], 'x', { anchor: 'end', cls: 'alt' });
  out += textAt([originX + (x > 0 ? -12 : 12), originY - PANEL.axis + 18], 'y', { anchor: x > 0 ? 'end' : 'start', cls: 'alt' });
  const tip = polarPixel(origin, PANEL.segment, theta);
  out += `<line class="curve" x1="${originX}" y1="${originY}" x2="${fmt(tip[0])}" y2="${fmt(tip[1])}"/>`;
  out += `<circle class="pt" cx="${fmt(tip[0])}" cy="${fmt(tip[1])}" r="7"/>`;
  // the point's name sits by the dot, held clear of the y axis and of the sides of the panel
  const labelOffset = Math.sign(x) * Math.min(Math.max(Math.abs(tip[0] - originX), 70), 82);
  out += textAt([originX + labelOffset, tip[1] + (y > 0 ? -16 : 34)], point);
  out += `<g class="angle-phi">${arcPath(origin, PANEL.phiRadius, nearerAxis, theta, 'curve')}`;
  const phiLabel = polarPixel(origin, PANEL.phiRadius + (Math.abs(theta - nearerAxis) < 0.6 ? 46 : 22), (nearerAxis + theta) / 2);
  out += `${textAt([phiLabel[0], phiLabel[1] + 9], PHI)}</g>`;
  const turning = Math.sign(theta);
  // in the first and fourth quarters theta covers the same angle as phi, so its arc is drawn further out
  const thetaRadius = Math.abs(theta) < Math.PI / 2 ? PANEL.thetaRadiusNarrow : PANEL.thetaRadius;
  const end = polarPixel(origin, thetaRadius, theta);
  out += `<g class="angle-theta">${arcPath(origin, thetaRadius, 0, theta - (turning * 12) / thetaRadius, 'curve-b')}`;
  out += arrowHead(end, [-Math.sin(theta) * turning, -Math.cos(theta) * turning], 16);
  const thetaLabel = polarPixel(origin, thetaRadius + 24, Math.abs(theta) > Math.PI / 2 ? theta * 0.4 : theta / 2);
  out += `${textAt([thetaLabel[0], thetaLabel[1] + 9], THETA)}</g>`;
  out += textAt([originX, row * PANEL.height + 350], rule);
  return `${out}</g>`;
}

/** The 2 by 2 picture: the panels sit where their quarters lie, second and first above, third and fourth below. */
function fourQuarters({ id, title, desc }) {
  const width = 2 * PANEL.width;
  const height = 2 * PANEL.height;
  const dividers = `<line class="grid" x1="${PANEL.width}" y1="0" x2="${PANEL.width}" y2="${height}"/><line class="grid" x1="0" y1="${PANEL.height}" x2="${width}" y2="${PANEL.height}"/>`;
  return `<svg class="graph-svg polar" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${title}</title><desc id="${id}-d">${desc}</desc>${dividers}${QUARTERS.map(quarterPanel).join('')}</svg>`;
}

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
    const picture = finish(graph, {
      id: 'polar-coordinates-point',
      title: 'The point P with polar coordinates 4 and pi over 3, on a grid of rings and rays',
      desc: 'A polar grid with the x axis (the initial line) along the bottom and the y axis up the side, from minus 1 to 5. Dashed rings are drawn at distances 1 to 5 from the origin, and faint rays every 30 degrees. The point P is on the ring of radius 4, on the ray 60 degrees (pi over 3) from the initial line. A solid line of length r joins the origin to P, and an arc marks the angle theta between the initial line and that line. Two dashed lines from P reach the axes at x equals 2 and y equals about 3.46.',
    });
    return yNameBesideAxis(picture);
  },

  // ---- lesson 1: the angle in each of the four quarters, with the worked-example points ----
  'polar-coordinates-quarters': () => fourQuarters({
    id: 'polar-coordinates-quarters',
    title: 'Four small polar grids, one for each quarter, showing how the angle is made from the acute angle',
    desc: 'Four panels, each placed where its quarter lies in the plane: second quarter top left, first quarter top right, third quarter bottom left, fourth quarter bottom right. Each panel has x and y axes over dashed rings one unit apart and faint rays every 30 degrees, and a solid line from the origin to one point: (-1, root 3), (3, 3), (-3, -4) and (3, -3). A solid arc marked phi is the acute angle between that line and the x axis. A dashed arc marked theta, with an arrowhead, turns from the initial line (the positive x axis) to the line: anticlockwise above the axis and clockwise below it. The rule under each panel is: theta = pi minus phi in the second quarter, theta = phi in the first, theta = phi minus pi in the third and theta = minus phi in the fourth.',
  }),

  // ---- lesson 1: the triangle made by the pole and two points (after the worked example, which gives the numbers) ----
  'polar-coordinates-triangle': () => {
    const graph = polarPlane(BOXES.triangle);
    const { a, b } = TRIANGLE;
    const pointA = cartesian(a.r, a.theta);
    const pointB = cartesian(b.r, b.theta);
    graph.line(0, 0, ...pointA, { cls: 'curve' });
    graph.line(0, 0, ...pointB, { cls: 'curve' });
    graph.line(...pointA, ...pointB, { cls: 'curve-b' });
    angleArc(graph, 1.3, a.theta, b.theta);
    graph.text(0.85, 2.55, `${PI_SIGN}/3`);
    graph.text(pointA[0] / 2 + 0.7, pointA[1] / 2 - 0.6, `${a.r}`);
    graph.text(pointB[0] / 2 - 0.6, pointB[1] / 2 - 0.4, `${b.r}`);
    graph.text((pointA[0] + pointB[0]) / 2 + 0.35, (pointA[1] + pointB[1]) / 2 + 0.45, 'd');
    graph.point(...pointA, { label: 'A', dx: 16, dy: -14 });
    graph.point(...pointB, { label: 'B', dx: -12, dy: -20, anchor: 'end' });
    graph.text(-0.55, -0.85, 'O');
    return finish(graph, {
      id: 'polar-coordinates-triangle',
      title: 'The triangle made by the pole O and the points A = (5, pi/4) and B = (8, 7pi/12)',
      desc: 'A polar grid with rings at distances 5 and 8. The point A is on the ring of radius 5 at angle pi over 4 and the point B on the ring of radius 8 at angle 7 pi over 12. Solid lines of lengths 5 and 8 run from the origin O to A and to B, with an arc marking the angle pi over 3 between them. The third side, from A to B, is dashed and labelled d.',
    });
  },

  // ---- lesson 2: the line r cos(theta - alpha) = h and its right-angled triangle ----
  'polar-coordinates-line': () => {
    const graph = polarPlane(BOXES.line);
    const { h, alpha, along } = POLAR_LINE;
    const foot = cartesian(h, alpha);
    const direction = [-Math.sin(alpha), Math.cos(alpha)];
    const point = [foot[0] + along * direction[0], foot[1] + along * direction[1]];
    const thetaP = Math.atan2(point[1], point[0]);
    graph.line(0, 0, 3.4, 0, { cls: 'axis' });
    graph.line(foot[0] - 10 * direction[0], foot[1] - 10 * direction[1], foot[0] + 10 * direction[0], foot[1] + 10 * direction[1], { cls: 'curve' });
    graph.line(0, 0, ...foot, { cls: 'line' });
    graph.line(0, 0, ...point, { cls: 'curve-b' });
    rightAngle(graph, foot, [0, 0], point, 0.26);
    angleArc(graph, 0.55, 0, alpha);
    angleArc(graph, 0.8, alpha, thetaP);
    graph.text(...cartesian(1.3, alpha * 0.3), ALPHA, { dy: 8 });
    graph.text(-0.06, 1.34, `${THETA} \u2212 ${ALPHA}`);
    graph.text(foot[0] * 0.62 + 0.46, foot[1] * 0.62 - 0.14, `${h}`);
    graph.text(point[0] / 2 - 0.4, point[1] / 2 - 0.3, 'r');
    graph.point(...point, { label: 'P', dx: 6, dy: -18 });
    graph.text(-0.35, -0.6, 'O');
    return finish(graph, {
      id: 'polar-coordinates-line',
      title: 'The line r cos(theta - alpha) = 2 with alpha = pi/3, and the right-angled triangle from the pole to a point P on it',
      desc: 'The initial line runs to the right from the pole O. A straight line, drawn solid and thick, slopes down to the right above the pole. The perpendicular from O to it has length 2 and makes the angle alpha with the initial line, and a small square marks the right angle where they meet. A point P on the line is joined to O by a dashed line of length r. The angle between the perpendicular and OP is marked theta minus alpha.',
    });
  },

  // ---- lesson 2: the circle r = 2a cos(theta) and the angle in a semicircle ----
  'polar-coordinates-diameter': () => {
    const graph = polarPlane(BOXES.diameter);
    const { diameter, theta } = POLAR_CIRCLE;
    const end = [diameter, 0];
    const point = cartesian(diameter * Math.cos(theta), theta);
    graph.parametric((t) => (diameter / 2) * (1 + Math.cos(t)), (t) => (diameter / 2) * Math.sin(t), 0, 2 * Math.PI, { cls: 'curve' });
    graph.line(0, 0, ...end, { cls: 'line' });
    graph.line(0, 0, ...point, { cls: 'curve-b' });
    graph.line(...point, ...end, { cls: 'line' });
    rightAngle(graph, point, [0, 0], end, 0.35);
    angleArc(graph, 1.1, 0, theta);
    graph.text(...cartesian(1.75, theta * 0.42), THETA, { dy: 8 });
    graph.text(diameter / 2, -0.7, `${diameter}`);
    graph.text(point[0] / 2 - 0.35, point[1] / 2 + 0.25, 'r');
    graph.point(...point, { label: 'P', dx: 6, dy: -16 });
    graph.point(...end, { label: 'A', dx: 16, dy: -12 });
    graph.text(-0.35, -0.55, 'O');
    return finish(graph, {
      id: 'polar-coordinates-diameter',
      title: 'The circle r = 6 cos theta, with its diameter OA on the initial line and a point P on the circle',
      desc: 'A circle through the pole O, with its centre on the initial line. Its diameter OA lies along the initial line and has length 6. A point P on the upper half of the circle is joined to O by a dashed line of length r and to A by a solid line, and a small square marks the right angle at P. The angle at O between OA and OP is marked theta.',
    });
  },

  // ---- lesson 3: the family r = a + 2 cos(theta) as a grows ----
  'polar-coordinates-family': () => family({
    id: 'polar-coordinates-family',
    title: 'Four curves r = a + 2 cos theta, for a = 1, 2, 3 and 5, each drawn to its own scale',
    desc: 'Four panels, each drawn to its own scale, with the initial line, a small open dot at the pole and one curve. First, r = 1 + 2 cos theta, a single loop that starts and ends at the pole, drawn only where r is not negative. Second, r = 2 + 2 cos theta, a cardioid with a cusp at the pole. Third, r = 3 + 2 cos theta, with a dimple: an upright dashed line touches its far left at two places and the curve dents in between them. Fourth, r = 5 + 2 cos theta, with no dent: the upright line touches its far left at one place only.',
  }),

  // ---- lesson 3: the cardioid r = 1 + cos(theta) ----
  'polar-coordinates-cardioid': () => {
    const box = BOXES.cardioid;
    const graph = polarPlane(box);
    drawCurve(graph, CURVES.cardioid, RANGES.cardioid);
    graph.point(2, 0, { label: '(2, 0)', dx: -12, dy: -14, anchor: 'end' });
    graph.point(0, 1, { label: '(1, \u03c0/2)', dx: 14, dy: -10 });
    graph.point(0, 0, { open: true });
    return finishAsWritten(graph, {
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
    const picture = finish(graph, {
      id: 'polar-coordinates-loop',
      title: 'The curve r equals 1 plus 2 cos theta, drawn only where r is not negative, for theta from minus 2 pi over 3 to 2 pi over 3',
      desc: 'A single rounded loop on a polar grid, symmetrical about the initial line. It starts at the origin, leaving along the ray at minus 120 degrees, sweeps round to the point at distance 3 on the positive x axis, where theta is 0, and comes back to the origin along the ray at 120 degrees (2 pi over 3). The origin is drawn as an open dot, because the curve passes through it at both ends.',
    }, { dx: -24 });
    return yNameBesideAxis(picture);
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
    graph.point(meetX, meetY, { label: '(3/2, \u03c0/3)', dx: 12, dy: -46 });
    graph.point(meetX, -meetY, { dx: 12, dy: 28 });
    graph.point(0, 0, { open: true });
    const picture = finish(graph, {
      id: 'polar-coordinates-two-curves',
      title: 'The cardioid r equals 1 plus cos theta and the circle r equals 3 cos theta, drawn together',
      desc: 'Two closed curves on a polar grid, both symmetrical about the initial line. The cardioid, drawn as a solid line, is heart-shaped, with a point at the origin. The circle, drawn as a dashed line, passes through the origin and reaches the point at distance 3 on the positive x axis. The curves cross at two points, one above and one below the initial line, at distance 3 over 2 from the origin and at angles pi over 3 and minus pi over 3. They also both pass through the origin.',
    });
    return yNameBesideAxis(picture);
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
    const picture = finish(graph, {
      id: 'polar-coordinates-tangents',
      title: 'The cardioid r equals 2 times 1 plus cos theta, with its two horizontal tangents and two vertical tangents drawn and five points marked',
      desc: 'The heart-shaped cardioid on a polar grid, symmetrical about the initial line, with its point at the origin and its widest part on the right. Two horizontal lines touch it, one at the top and one at the bottom, at height 3 root 3 over 2, about 2.6, above and below the initial line. They touch it at points A and B, where theta is pi over 3 and minus pi over 3 and r is 3. A vertical line touches the far right of the curve at C, at distance 4 on the initial line, and another vertical line touches the left side of the curve at x equal to minus one half, at the points D and E, where theta is 2 pi over 3 and minus 2 pi over 3 and r is 1. The origin is shown as an open dot, where the curve has its point.',
    });
    return yNameBesideAxis(picture);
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
    const picture = finishAsWritten(graph, {
      id: 'polar-coordinates-read-rose',
      title: 'A curve of equal petals meeting at the origin, on a polar grid with rings at distances 1 to 4',
      desc: 'A curve made of equal petals that all meet at the origin, drawn on a polar grid with dashed rings at distances 1 to 4. The petals are evenly spaced round the origin and all the same size. The curve is drawn only where r is not negative.',
    });
    return moveOriginName(picture, { dx: -8, dy: 10 });
  },
};
