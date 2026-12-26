// Pictures for Calculus and differential equations (src/pages/university/calculus.html), used on the page as
// {fig:calculus-...}. The regions are drawn from the function on the page: f(x, y) = (y - x^2)(y - 3x^2).
import { TINT, arrow, dot, equal, frame, garrow, graph, opts, rect, ring, seg, text } from '../../alevel/term-figures/draw.mjs';

const lowerCurve = (x) => x ** 2;
const upperCurve = (x) => 3 * x ** 2;
const TOP = 3;

/** The ground of the fog puzzle seen from above: it is below 0 only between the two parabolas. */
function fog() {
  const picture = graph({ xmin: -2, xmax: 2, ymin: -1, ymax: TOP, grid: false, ticks: false, height: 420 });
  picture.shade((x) => Math.min(upperCurve(x), TOP), (x) => Math.min(lowerCurve(x), TOP), -Math.sqrt(TOP), Math.sqrt(TOP));
  picture.curve(lowerCurve).curve(upperCurve);
  picture.straight(1, 0, { cls: 'guide' }).straight(-2, 0, { cls: 'guide' });
  picture.point(0, 0).text(0.35, -0.5, 'you', { anchor: 'start' });
  for (const side of [1, -1]) picture.text(side * 1.24, 2.45, 'below', { cls: 'small' });
  for (const [x, y] of [[0, 2.45], [1.35, 0.4], [-1.35, 0.4]]) picture.text(x, y, 'above', { cls: 'small' });
  const description = 'A map seen from above, with you at the origin. Two curves, y = x squared and y = 3 x squared, touch at the origin and open upwards. The strip between them is shaded and labelled below. The rest is labelled above. Two dashed straight lines through the origin start outside the shaded strip.';
  return `<figure class="figure-lg">${picture.svg(opts('calculus-fog', 'The ground around you, seen from above', description))}<figcaption>The curves are {m:y=x^2} and {m:y=3x^2}. Between them the ground is below 0, and outside them it is above 0. The dashed lines are two of the straight paths you tried.</figcaption></figure>`;
}

/** The height of the surface in the non-example. */
export const saddleHeight = (x, y) => x ** 2 - y ** 2;

/** One slice of the saddle: the height along one axis, in the line style that the same curve has on the surface. */
function slice({ id, title, description, heading, height, lineStyle, axisName }) {
  const picture = graph({ width: 340, height: 316, left: 34, right: 40, top: 92, bottom: 20, xmin: -1.15, xmax: 1.15, ymin: -1.15, ymax: 1.15, grid: false, ticks: false, xlabel: axisName, ylabel: 'height' });
  picture.curve(height, { from: -1, to: 1, cls: lineStyle }).point(0, 0);
  picture.note(170, 32, heading, { anchor: 'middle' });
  return picture.svg(opts(id, title, description)).replace('<svg ', '<svg style="flex:1 1 250px;max-width:350px;margin:0" ');
}

function saddleSlices() {
  const alongX = slice({ id: 'calculus-saddle-x', heading: 'along the x-axis', axisName: 'x', height: (x) => saddleHeight(x, 0), lineStyle: 'curve',
    title: 'The height as you walk along the x-axis', description: 'A graph of height against x. The curve is a dip: it is level at the origin and rises on both sides.' });
  const alongY = slice({ id: 'calculus-saddle-y', heading: 'along the y-axis', axisName: 'y', height: (y) => saddleHeight(0, y), lineStyle: 'curve-b',
    title: 'The height as you walk along the y-axis', description: 'A graph of height against y. The curve is the top of a hill: it is level at the origin and falls on both sides.' });
  return `<figure class="figure-lg"><div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center">${alongX}${alongY}</div><figcaption>Two walks through the same point. On one you go down into a dip and up again. On the other you go over the top of a hill.</figcaption></figure>`;
}

const PATCHES_PER_SIDE = 16;
const VIEW = { turn: (-25 * Math.PI) / 180, tilt: (36 * Math.PI) / 180, stretch: 0.6, scale: 140, centre: [210, 160] };

/** Where a point of the surface lands in the picture, seen from above and to one side, and how far away it is. */
function lookAt(x, y, height) {
  const across = x * Math.cos(VIEW.turn) - y * Math.sin(VIEW.turn);
  const away = x * Math.sin(VIEW.turn) + y * Math.cos(VIEW.turn);
  return {
    point: [VIEW.centre[0] + VIEW.scale * across, VIEW.centre[1] - VIEW.scale * (away * Math.sin(VIEW.tilt) + height * VIEW.stretch * Math.cos(VIEW.tilt))],
    away,
  };
}

/** The saddle in small patches, painted from the furthest to the nearest so that near ones hide what is behind them. */
function saddleSurface() {
  const place = (index) => -1 + (2 * index) / PATCHES_PER_SIDE;
  const at = (x, y) => lookAt(x, y, saddleHeight(x, y));
  const list = (points) => points.map(({ point }) => point.map((value) => Math.round(value * 10) / 10).join(',')).join(' ');
  const pieces = [];
  for (let i = 0; i < PATCHES_PER_SIDE; i += 1) {
    for (let j = 0; j < PATCHES_PER_SIDE; j += 1) {
      const corners = [at(place(i), place(j)), at(place(i + 1), place(j)), at(place(i + 1), place(j + 1)), at(place(i), place(j + 1))];
      const middle = lookAt(place(i + 0.5), place(j + 0.5), 0).away;
      pieces.push({ away: middle, svg: `<polygon points="${list(corners)}" style="fill:${TINT};stroke:var(--ink-soft);stroke-width:.8"/>` });
    }
    const patch = 2 / PATCHES_PER_SIDE;
    const alongX = [at(place(i), 0), at(place(i + 1), 0)];
    const alongY = [at(0, place(i)), at(0, place(i + 1))];
    pieces.push({ away: Math.min(...alongX.map(({ away }) => away)) - patch, svg: `<polyline class="curve" points="${list(alongX)}"/>` });
    if (i % 2 === 0) pieces.push({ away: Math.min(...alongY.map(({ away }) => away)) - patch, svg: `<polyline class="curve-b" style="stroke-dasharray:none" points="${list(alongY)}"/>` });
  }
  const surface = pieces.sort((one, other) => other.away - one.away).map(({ svg }) => svg).join('');
  const [px, py] = at(0, 0).point;
  const levelPoint = `<circle class="pt" cx="${px}" cy="${py}" r="8"/>`;
  const [[xEndAcross, xEndDown], [yEndAcross, yEndDown]] = [at(-1, 0).point, at(0, -1).point];
  const axisNames = text(xEndAcross - 18, xEndDown - 4, 'x', { cls: 'big alt' }) + text(yEndAcross - 10, yEndDown + 36, 'y', { cls: 'big' });
  const description = 'The surface seen from above and to one side, shaped like a saddle. A solid curve along the x-axis dips to the middle and rises at both ends. A dashed curve along the y-axis crosses it there. It falls away towards you at the near end, and out of sight behind the surface at the far end. A dot marks the level point where they cross.';
  const svg = frame('calculus-saddle-surface', 'The surface with height x squared minus y squared', description, surface + levelPoint + axisNames, { width: 420, height: 350 });
  return `<figure class="figure-lg">${svg.replace('<svg ', '<svg style="max-width:560px" ')}<figcaption>The whole surface, with the same two walks drawn on it. At the dot it is level, and yet it is neither the highest point nor the lowest.</figcaption></figure>`;
}

/** Two pictures side by side, or one above the other on a phone, on the paper colour. */
const pair = (pictures, caption) => `<figure class="figure-lg"><div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center">${pictures.map((svg) => svg.replace('<svg ', '<svg style="flex:1 1 250px;max-width:380px;margin:0;background:var(--paper);border-radius:12px" ')).join('')}</div><figcaption>${caption}</figcaption></figure>`;

/** The curved path of the first question, and one of the straight paths. */
export const curvedPath = (x) => 2 * x ** 2;
export const straightPath = (x) => x;
export const isInStrip = (x, y) => y > lowerCurve(x) && y < upperCurve(x);
export const CLOSE_UP_REACH = 0.32;

/** The strip of low ground with the two paths on it, as far as `reach` on each side of you. */
function pathsOnStrip({ id, title, description, heading, reach, yMin, yMax }) {
  const picture = graph({ width: 360, height: 400, left: 16, right: 44, top: 92, bottom: 16, xmin: -reach, xmax: reach, ymin: yMin, ymax: yMax, grid: false, ticks: false });
  const stripEnd = Math.min(reach, Math.sqrt(yMax));
  picture.shade((x) => Math.min(upperCurve(x), yMax), (x) => Math.min(lowerCurve(x), yMax), -stripEnd, stripEnd);
  picture.curve(lowerCurve).curve(upperCurve);
  picture.line(0, 0, reach, straightPath(reach), { cls: 'curve-b' });
  picture.curve(curvedPath, { from: 0, to: Math.min(reach, 1), cls: 'tangent' });
  if (reach >= 1) picture.note(picture.X(1.13), picture.Y(curvedPath(1)) - 18, 'path', { anchor: 'middle', cls: 'small tangent-t' });
  picture.point(0, 0).note(164, 32, heading, { anchor: 'middle' });
  return picture.svg(opts(id, title, description));
}

const hiddenPath = () => pair([
  pathsOnStrip({ id: 'calculus-path-whole', heading: 'the map', reach: 1.3, yMin: -0.4, yMax: 2.6, title: 'The curved path on the map',
    description: 'The map again, with the shaded strip between its two curves. A curved path leaves the origin and stays in the middle of the strip. A dashed straight path leaves the origin as well.' }),
  pathsOnStrip({ id: 'calculus-path-close', heading: 'close to you', reach: CLOSE_UP_REACH, yMin: -0.05, yMax: 0.33, title: 'The same two paths close to the origin',
    description: 'The same map magnified near the origin. The strip narrows to nothing at the origin. The curved path is still inside it. The dashed straight path is above the strip, outside it.' }),
], 'The curved path, drawn in red, stays in the middle of the shaded strip however close to you it is. The straight one (dashed) starts outside it, as every straight path does.');

const HILL = { across: 2.5, up: 1.7 };
/** A smooth hill with its top at the origin. Its contours are ellipses. */
export const hillHeight = (x, y) => Math.exp(-((x / HILL.across) ** 2 + (y / HILL.up) ** 2) / 2);
export const HILL_POINT = [-2, -1.15];
/** The two partial derivatives of the hill, worked out by hand. */
export const hillSlopes = (x, y) => [(-x / HILL.across ** 2) * hillHeight(x, y), (-y / HILL.up ** 2) * hillHeight(x, y)];

function hillMap() {
  const [px, py] = HILL_POINT;
  const [eastSlope, northSlope] = hillSlopes(px, py);
  const arrowScale = 8.2;
  const [tipX, tipY] = [px + arrowScale * eastSlope, py + arrowScale * northSlope];
  const picture = equal({ width: 380, height: 380, left: 12, right: 12, top: 12, bottom: 12, xmin: -3.7, xmax: 2.1, cy: 0.1, grid: false, ticks: false, axes: false });
  const steepness = Math.hypot(px / HILL.across, py / HILL.up);
  for (const size of [0.35, 0.7, 1.05, 1.4, 1.75].map((step) => (step / 1.05) * steepness)) {
    picture.parametric((t) => size * HILL.across * Math.cos(t), (t) => size * HILL.up * Math.sin(t), 0, 2 * Math.PI, { cls: 'uni-contour' });
  }
  picture.line(tipX, py, tipX, tipY, { cls: 'guide' }).line(px, tipY, tipX, tipY, { cls: 'guide' });
  garrow(picture, px, py, tipX, py, { colour: 'ink', width: 4 });
  garrow(picture, px, py, px, tipY, { colour: 'ink', width: 4 });
  garrow(picture, px, py, tipX, tipY, { colour: 'strand', width: 6 });
  picture.point(px, py).raw(dot(picture.X(0), picture.Y(0), 6, 'arrowhead'));
  picture.text(0, 0, 'top', { anchor: 'start', dx: 12, dy: 8 });
  picture.text(tipX, py, '\u2202f/\u2202x', { anchor: 'start', dx: 6, dy: 12 }).text(px, tipY, '\u2202f/\u2202y', { anchor: 'middle', dx: -12, dy: -10 });
  picture.text(tipX, tipY, 'gradient', { cls: 'alt', anchor: 'start', dx: -20, dy: -14 });
  return picture.svg(opts('calculus-hill-map', 'A hill seen from above, with the gradient at one point',
    'A contour map of a hill: ovals, one inside another, with the top marked in the middle and the outer ones running off the edge of the picture. At a point on one contour, an arrow points east, labelled partial f by partial x, and a longer arrow points north, labelled partial f by partial y. Together they make a third arrow, labelled gradient. It crosses the contour at a right angle and points to higher ground.'))
    .replaceAll('class="uni-contour"', 'style="stroke:var(--ink-soft);stroke-width:1.8;fill:none"');
}

function hillSlice() {
  const [px, py] = HILL_POINT;
  const alongEast = (x) => hillHeight(x, py);
  const picture = graph({ width: 380, height: 380, left: 26, right: 26, top: 60, bottom: 66, xmin: -5, xmax: 4, ymin: 0, ymax: 1, grid: false, ticks: false, axes: false });
  picture.line(-5, 0, 4, 0, { cls: 'axis' }).curve(alongEast).tangent(alongEast, px, { span: 1.7 }).point(px, alongEast(px));
  picture.text(-0.5, 0, 'walking east', { dy: 40 }).text(px, alongEast(px), 'slope \u2202f/\u2202x', { cls: 'tangent-t', dx: -6, dy: -92 });
  return picture.svg(opts('calculus-hill-slice', 'The same hill cut along the line going east',
    'An ordinary curve: the height of the ground as you walk east through the marked point. It rises to a peak and falls again. A tangent is drawn at the marked point, and its slope is labelled partial f by partial x.'));
}

const hill = () => pair([hillMap(), hillSlice()], 'First, a hill seen from above. The gradient crosses the contour at a right angle and points uphill. Then the same hill cut along the walk east. On that cut, the partial derivative is an ordinary gradient.');

const ROOM = 20;
/** The cooling equation of the page, with time in minutes. */
export const coolingRate = (temperature) => -(temperature - ROOM) / 20;
export const drinkAfter = (startTemperature) => (minutes) => ROOM + (startTemperature - ROOM) * Math.exp(-minutes / 20);

function slopeField() {
  const picture = graph({ width: 420, height: 420, left: 52, right: 44, top: 56, bottom: 26, xmin: 0, xmax: 60, ymin: 0, ymax: 100, grid: false, ticks: false, xlabel: 't', ylabel: 'T' });
  const markHalfLength = 11;
  for (let minutes = 4; minutes <= 58; minutes += 6) {
    for (let temperature = 5; temperature <= 95; temperature += 10) {
      const [across, down] = [picture.X(1) - picture.X(0), (picture.Y(1) - picture.Y(0)) * coolingRate(temperature)];
      const length = Math.hypot(across, down);
      const [dx, dy] = [(across / length) * markHalfLength, (down / length) * markHalfLength];
      const [x, y] = [picture.X(minutes), picture.Y(temperature)];
      picture.raw(`<line x1="${(x - dx).toFixed(1)}" y1="${(y - dy).toFixed(1)}" x2="${(x + dx).toFixed(1)}" y2="${(y + dy).toFixed(1)}" style="stroke:var(--ink-soft);stroke-width:2.4;stroke-linecap:round"/>`);
    }
  }
  picture.hline(ROOM, { cls: 'curve-b' }).curve(drinkAfter(95)).curve(drinkAfter(58));
  picture.text(0, ROOM, String(ROOM), { anchor: 'end', dx: -8, dy: 9 }).text(60, ROOM, 'the room', { anchor: 'end', dy: 36 });
  const svg = picture.svg(opts('calculus-slope-field', 'What the cooling equation says at every moment',
    'Temperature T against time t, covered with short marks. Each mark has the slope that the equation gives there. High up the marks fall steeply. Nearer the dashed level line at 20, the temperature of the room, they are almost flat, and below the line they rise gently. Two solid curves start at different temperatures and follow the marks. Both fall steeply at first and then level off towards the dashed line.'));
  return `<figure class="figure-lg">${svg.replace('<svg ', '<svg style="max-width:560px;background:var(--paper);border-radius:12px" ')}<figcaption>The equation gives a slope at every point. Start anywhere and follow the marks: that is a solution. Two drinks are shown, one hotter at the start than the other.</figcaption></figure>`;
}

const humpHeight = (x) => Math.exp(-(x ** 2));

function hump() {
  const picture = graph({ width: 420, height: 250, left: 14, right: 40, top: 56, bottom: 20, xmin: -2.7, xmax: 2.7, ymin: 0, ymax: 1.12, grid: false, ticks: false });
  picture.shade(humpHeight).curve(humpHeight);
  const svg = picture.svg(opts('calculus-hump', 'The graph of y = e to the minus x squared', 'A smooth hump, highest where it crosses the y-axis and the same on both sides. It gets closer and closer to the x-axis but never touches it. The area under it is shaded.'));
  return `<figure class="figure-lg">${svg.replace('<svg ', '<svg style="max-width:560px" ')}<figcaption>The hump goes on for ever on both sides, getting thinner all the time. The shaded area is the one you want.</figcaption></figure>`;
}

const RING_RADIUS = 84;
const RING_THICKNESS = 18;

function hillRings() {
  const [cx, cy] = [170, 170];
  const circles = [1, 2, 3, 4, 5, 6, 7, 8].map((step) => step * RING_THICKNESS + RING_RADIUS % RING_THICKNESS).reverse();
  const tinted = `<circle cx="${cx}" cy="${cy}" r="${RING_RADIUS + RING_THICKNESS / 2}" style="fill:none;stroke:${TINT};stroke-width:${RING_THICKNESS}"/>`;
  const soft = circles.map((radius) => `<circle cx="${cx}" cy="${cy}" r="${radius}" style="fill:none;stroke:var(--ink-soft);stroke-width:1.4"/>`).join('');
  const edges = ring(cx, cy, RING_RADIUS) + ring(cx, cy, RING_RADIUS + RING_THICKNESS);
  const labels = arrow(cx, cy, cx + RING_RADIUS, cy, { colour: 'strand' }) + dot(cx, cy, 6) + text(cx + 40, cy - 12, 'r', { cls: 'big alt' }).replace('<text ', '<text style="paint-order:stroke;stroke:var(--paper);stroke-width:7px" ');
  const thickness = seg(cx + RING_RADIUS + RING_THICKNESS / 2, cy - 4, 312, 72, 'line') + text(326, 62, 'dr', { cls: 'big' });
  return frame('calculus-hill-rings', 'The round hill from above, cut into rings', 'Circles with the same centre, seen from above. One thin ring is tinted. The distance from the centre to the ring is labelled r, and the thickness of the ring is labelled dr.',
    soft + tinted + edges + labels + thickness, { width: 360, height: 340 });
}

function unrolledRing() {
  const [left, top, long, tall, shiftX, shiftY] = [20, 120, 250, 100, 18, -14];
  const right = left + long;
  const face = (points, fill) => `<polygon class="line" points="${points.map((point) => point.join(',')).join(' ')}" style="fill:${fill};stroke-linejoin:round"/>`;
  const slab = rect(left, top, long, tall, { rx: 0, cls: 'line', fill: TINT })
    + face([[left, top], [left + shiftX, top + shiftY], [right + shiftX, top + shiftY], [right, top]], 'var(--white)')
    + face([[right, top], [right + shiftX, top + shiftY], [right + shiftX, top + tall + shiftY], [right, top + tall]], 'var(--white)');
  const labels = text(left + long / 2, top + tall + 38, '2\u03c0r', { cls: 'big' }) + text(right + shiftX + 8, top + 52, 'e^(-r^2)', { cls: 'big', anchor: 'start' })
    + text(right + shiftX + 2, top + shiftY - 14, 'dr', { cls: 'big', anchor: 'middle' });
  return frame('calculus-unrolled-ring', 'The ring unrolled into a strip', 'A long thin upright strip. Its length is labelled 2 pi r, its height is labelled e to the minus r squared, and its small thickness is labelled dr.',
    slab + labels, { width: 380, height: 300 });
}

const rings = () => pair([hillRings(), unrolledRing()], 'The hill from above, with one ring tinted, and then that ring unrolled. (Not to scale: {m:dr} is far thinner.)');

export const FIGURES = {
  'calculus-hidden-path': hiddenPath, 'calculus-hill': hill, 'calculus-slope-field': slopeField, 'calculus-hump': hump, 'calculus-rings': rings,
  'calculus-fog': fog, 'calculus-saddle-slices': saddleSlices, 'calculus-saddle-surface': saddleSurface };
