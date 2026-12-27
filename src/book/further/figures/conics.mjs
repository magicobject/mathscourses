// Figures for the Further Pure "Conic sections" page (src/pages/courses/further-pure/conics.html).
//
// Every curve is drawn from its own equation or its own parametric form, and test-unit/further-conics.test.mjs checks each one against
// the equation it is drawn for, so a picture cannot disagree with the working. No figure shows tick numbers: a curve passes close to the
// numbers on the axes, so the points that matter are labelled with their coordinates instead, and every label sits clear of every curve,
// line and other label (test/further-conics.spec.ts measures that in a real browser, at 1280px and 320px).
// The first five are lesson pictures and may give the equation; the sixth belongs to a question, so its title and description say what
// the curve does and never what its equation is.
//   1. The ellipse x^2/9 + y^2/4 = 1, with the four points where it meets the axes.
//   2. The hyperbola x^2/4 - y^2/9 = 1, with its vertices and its two asymptotes y = +/- 3x/2.
//   3. The parabola y^2 = 8x, with the points (2, 4) and (2, -4).
//   4. The rectangular hyperbola xy = 4, with the points (1, 4), (2, 2) and (4, 1).
//   5. The ellipse (x - 3)^2/16 + (y + 1)^2/4 = 1, with its centre and its two end points on the line y = -1.
//   6. A question figure: y^2/4 - x^2/9 = 1, labelled only at its two points on the y-axis.
//   7. Lesson 4: the unit circle and its image under the stretch, and xy = 2 and its image after a turn of 45 degrees.
//   8. Lesson 5: three parallel lines and an ellipse (words on the lines and no numbers), and a line parallel to the axis of a parabola.
//   9. Lesson 1: a double cone cut four ways, each edge worked out from the cone and the sheet (../cone-lib.mjs).
import { plane } from '../../alevel/figure-lib.mjs';
import { drawCutCone, HEIGHT, RADIUS_PER_HEIGHT } from '../cone-lib.mjs';

/** The ellipse x^2/9 + y^2/4 = 1 as (3 cos t, 2 sin t). */
export const ellipsePoint = (t) => [3 * Math.cos(t), 2 * Math.sin(t)];
export const ELLIPSE_POINTS = [[3, 0], [-3, 0], [0, 2], [0, -2]];

/** The hyperbola x^2/4 - y^2/9 = 1 as (2 cosh u, 3 sinh u) (right branch) and (-2 cosh u, 3 sinh u) (left branch). */
export const hyperbolaRightPoint = (u) => [2 * Math.cosh(u), 3 * Math.sinh(u)];
export const hyperbolaLeftPoint = (u) => [-2 * Math.cosh(u), 3 * Math.sinh(u)];
export const HYPERBOLA_POINTS = [[2, 0], [-2, 0]];
export const HYPERBOLA_ASYMPTOTE_SLOPE = 1.5;
/** A frame of 560 by 480 for 14 units by 12 units: 40 pixels to a unit both ways, so the gradient 3/2 looks like 3/2. */
export const HYPERBOLA_FRAME = { width: 640, height: 600, left: 40, right: 40, top: 40, bottom: 80 };

/** The parabola y^2 = 8x as (2 t^2, 4 t). */
export const parabolaPoint = (t) => [2 * t * t, 4 * t];
export const PARABOLA_POINTS = [[2, 4], [2, -4]];

/** The rectangular hyperbola xy = 4: y = 4/x. */
export const rectangularHeight = (x) => 4 / x;
export const RECTANGULAR_POINTS = [[1, 4], [2, 2], [4, 1]];

/** The ellipse (x - 3)^2/16 + (y + 1)^2/4 = 1 as (3 + 4 cos t, -1 + 2 sin t). */
export const movedEllipsePoint = (t) => [3 + 4 * Math.cos(t), -1 + 2 * Math.sin(t)];
export const MOVED_ELLIPSE_POINTS = [[3, -1], [7, -1], [-1, -1]];

/** The question curve y^2/4 - x^2/9 = 1 as (3 sinh u, 2 cosh u) (upper branch) and (3 sinh u, -2 cosh u) (lower branch). */
export const questionUpperPoint = (u) => [3 * Math.sinh(u), 2 * Math.cosh(u)];
export const questionLowerPoint = (u) => [3 * Math.sinh(u), -2 * Math.cosh(u)];
export const QUESTION_POINTS = [[0, 2], [0, -2]];

/** Lesson 4: the matrix that stretches the unit circle, and the one that turns the plane through 45 degrees anticlockwise. */
export const STRETCH = [[3, 0], [0, 2]];
export const TURN = [[Math.SQRT1_2, -Math.SQRT1_2], [Math.SQRT1_2, Math.SQRT1_2]];
export const imageUnder = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];
export const unitCirclePoint = (t) => [Math.cos(t), Math.sin(t)];
/** The curve xy = 2 as (root 2 e^u, root 2 e^(-u)), and (-root 2 e^u, -root 2 e^(-u)) for the other piece. The point nearest the origin has u = 0. */
export const turnedCurvePoint = (u, side = 1) => [side * Math.SQRT2 * Math.exp(u), side * Math.SQRT2 * Math.exp(-u)];

/** Lesson 5: the ellipse x^2 + 4y^2 = 4 and three parallel lines y = x + k. The tangent has k^2 = 5; the other two only need k^2 below and above 5. */
export const LINE_ELLIPSE_K = { twoPoints: 0.4, tangent: Math.sqrt(5), misses: 3.4 };
export const lineEllipsePoint = (t) => [2 * Math.cos(t), Math.sin(t)];
/** Where y = x + k meets the ellipse: the roots of 5x^2 + 8kx + 4k^2 - 4 = 0. */
export const lineEllipseMeetings = (k) => {
  const discriminant = 80 - 16 * k * k;
  if (discriminant < -1e-9) return [];
  const root = Math.sqrt(Math.max(0, discriminant));
  const xs = root < 1e-6 ? [(-8 * k) / 10] : [(-8 * k - root) / 10, (-8 * k + root) / 10];
  return xs.map((x) => [x, x + k]);
};
/** Lesson 5: the parabola y^2 = 8x with its tangent y = x + 2, and the line y = 4 parallel to its axis. */
export const PARABOLA_LINES = { point: [2, 4], tangentIntercept: 2, parallelY: 4 };

const bare = { ticks: false, tickLabels: false };
/** A plane 540 wide with the same number of pixels per unit along both axes, and no numbers on them. */
function smallPlane([xmin, xmax], [ymin, ymax], options = {}) {
  const margin = { left: 40, right: 40, top: 44, bottom: 44 };
  const unit = (540 - margin.left - margin.right) / (xmax - xmin);
  return plane({ xmin, xmax, ymin, ymax, width: 540, height: Math.round((ymax - ymin) * unit + margin.top + margin.bottom), ...margin, grid: false, ...bare, ...options });
}
const fmt = (value) => (Math.round(value * 100) / 100).toString();

/** An arrow along a list of pixel points, in the red of the tangents, with its head at the last point. */
function arrowAlong(graph, points, name) {
  const [tipX, tipY] = points.at(-1);
  const [fromX, fromY] = points.at(-2);
  const length = Math.hypot(tipX - fromX, tipY - fromY);
  const [ux, uy] = [(tipX - fromX) / length, (tipY - fromY) / length];
  const base = [tipX - 11 * ux, tipY - 11 * uy];
  const body = [...points.filter(([x, y]) => Math.hypot(x - tipX, y - tipY) > 11), base];
  graph.raw(`<g data-moves="${name}"><path class="tangent" d="${body.map(([x, y], index) => `${index ? 'L' : 'M'}${fmt(x)} ${fmt(y)}`).join(' ')}"/><polygon class="arrowhead" style="fill:var(--c-oops)" points="${fmt(tipX)},${fmt(tipY)} ${fmt(tipX - 15 * ux - 8 * uy)},${fmt(tipY - 15 * uy + 8 * ux)} ${fmt(tipX - 15 * ux + 8 * uy)},${fmt(tipY - 15 * uy - 8 * ux)}"/></g>`);
}

/** Lesson 1: the four sheets that cut the cone. A side of the cone has the slope 1 / RADIUS_PER_HEIGHT, and the parabola's sheet has it too. */
const SIDE_SLOPE = 1 / RADIUS_PER_HEIGHT;
/** The part of the sheet z = height + slope x with x from `from` to `to` and y from -half to half. */
const slopingSheet = (height, slope, from, to, half) => [[from, -half], [to, -half], [to, half], [from, half]].map(([x, y]) => [x, y, height + slope * x]);
export const CONE_CUTS = Object.freeze([
  { name: 'circle', sheet: { slope: 0, height: 0.62 }, corners: slopingSheet(0.62, 0, -0.62, 0.62, 0.62) },
  { name: 'ellipse', sheet: { slope: -0.55, height: 0.55 }, corners: slopingSheet(0.55, -0.55, -0.72, 0.5, 0.62) },
  { name: 'parabola', sheet: { slope: -SIDE_SLOPE, height: 0.42 }, corners: slopingSheet(0.42, -SIDE_SLOPE, -0.42, 0.36, 0.68), side: [[RADIUS_PER_HEIGHT * HEIGHT, 0, -HEIGHT], [-RADIUS_PER_HEIGHT * HEIGHT, 0, HEIGHT]] },
  { name: 'hyperbola', sheet: { x: 0.24 }, corners: [[0.24, -0.66, -1.05], [0.24, -0.66, 1.05], [0.24, 0.66, 1.05], [0.24, 0.66, -1.05]] },
]);

export const FIGURES = {
  // ---- lesson 1: a double cone cut four ways ----
  'conics-four-cuts': () => {
    const canvas = plane({ width: 540, height: 760, left: 0, right: 0, top: 0, bottom: 0, axes: false, grid: false, ticks: false });
    CONE_CUTS.forEach(({ name, sheet, corners, side }, index) => {
      const [centreX, centreY] = [135 + 270 * (index % 2), 168 + 380 * Math.floor(index / 2)];
      drawCutCone(canvas, { name, centreX, centreY, unit: 122, sheet, corners, side });
      canvas.note(centreX, centreY + 188, name, { anchor: 'middle' });
    });
    return canvas.svg({
      id: 'conics-four-cuts',
      title: 'A double cone cut by a flat sheet in four ways, which give a circle, an ellipse, a parabola and a hyperbola',
      desc: 'Four pictures of the same double cone: two cones that meet at their points, one opening upwards and one opening downwards. In each, a flat sheet cuts the cone and the edge of the cut is drawn heavy, dashed where it goes round the far side. In the first the sheet is level and the edge is a circle. In the second the sheet is tilted a little and the edge is an ellipse, a closed oval. In the third the sheet is parallel to a side of the cone, which is marked with a dashed line, and the edge is a parabola, which stays in the upper cone and never closes. In the fourth the sheet is upright and cuts both cones, and the edge is a hyperbola, in two separate pieces.',
    });
  },

  // ---- lesson 1: an ellipse centred on the origin ----
  'conics-ellipse': () => {
    const graph = plane({ xmin: -5, xmax: 5, ymin: -3, ymax: 3, xstep: 1, ystep: 1, ...bare });
    graph.parametric((t) => ellipsePoint(t)[0], (t) => ellipsePoint(t)[1], 0, 2 * Math.PI);
    graph.point(3, 0, { label: '(3, 0)', dx: 12, dy: -14 });
    graph.point(-3, 0, { label: '(-3, 0)', dx: -12, dy: -14, anchor: 'end' });
    graph.point(0, 2, { label: '(0, 2)', dx: 12, dy: -14 });
    graph.point(0, -2, { label: '(0, -2)', dx: 12, dy: 40 });
    return graph.svg({
      id: 'conics-ellipse',
      title: 'The ellipse x squared over 9 plus y squared over 4 equals 1, with the four points where it meets the axes',
      desc: 'A graph with x from minus 5 to 5 and y from minus 3 to 3. A smooth closed oval is centred on the origin. It is wider than it is tall. It meets the x-axis at the dots at 3, 0 and minus 3, 0, and the y-axis at the dots at 0, 2 and 0, minus 2. The oval is the same on both sides of each axis.',
    });
  },

  // ---- lesson 1: a hyperbola with its asymptotes ----
  'conics-hyperbola': () => {
    const graph = plane({ xmin: -7, xmax: 7, ymin: -6, ymax: 6, xstep: 1, ystep: 1, ...HYPERBOLA_FRAME, ...bare });
    const largestParameter = Math.asinh(2); // where the curve reaches y = 6
    graph.parametric((u) => hyperbolaRightPoint(u)[0], (u) => hyperbolaRightPoint(u)[1], -largestParameter, largestParameter);
    graph.parametric((u) => hyperbolaLeftPoint(u)[0], (u) => hyperbolaLeftPoint(u)[1], -largestParameter, largestParameter);
    graph.straight(HYPERBOLA_ASYMPTOTE_SLOPE, 0, { cls: 'guide' });
    graph.straight(-HYPERBOLA_ASYMPTOTE_SLOPE, 0, { cls: 'guide' });
    graph.point(2, 0, { label: '(2, 0)', dx: 12, dy: -14 });
    graph.point(-2, 0, { label: '(-2, 0)', dx: -12, dy: -14, anchor: 'end' });
    graph.text(-4, -6, 'y = 3x/2', { dy: 40 }); // each name sits under the end of its own line, clear of the axis in any font
    graph.text(4, -6, 'y = -3x/2', { dy: 40 });
    return graph.svg({
      id: 'conics-hyperbola',
      title: 'The hyperbola x squared over 4 minus y squared over 9 equals 1, with its two vertices and its two asymptotes',
      desc: 'A graph with x from minus 7 to 7 and y from minus 6 to 6, with the same scale on both axes. A curve in two separate pieces: one branch opens to the right from the dot at 2, 0 and the other opens to the left from the dot at minus 2, 0. Two dashed straight lines cross at the origin, with gradients 3 over 2 and minus 3 over 2. Each branch bends towards the dashed lines and gets closer and closer to them without touching them. The curve never meets the y-axis.',
    });
  },

  // ---- lesson 1: a parabola ----
  'conics-parabola': () => {
    const graph = plane({ xmin: -1.5, xmax: 7.5, ymin: -6.5, ymax: 6.5, xstep: 1, ystep: 1, ...bare });
    graph.parametric((t) => parabolaPoint(t)[0], (t) => parabolaPoint(t)[1], -1.5, 1.5);
    graph.point(2, 4, { label: '(2, 4)', dx: -12, dy: -12, anchor: 'end' });
    graph.point(2, -4, { label: '(2, -4)', dx: -12, dy: 30, anchor: 'end' });
    graph.text(5.2, 5.6, 'y^2 = 8x', { anchor: 'start' });
    return graph.svg({
      id: 'conics-parabola',
      title: 'The parabola y squared equals 8x, with the points 2, 4 and 2, minus 4',
      desc: 'A graph with x from minus 1.5 to 7.5 and y from minus 6.5 to 6.5. A smooth curve like a sideways U starts at the origin and opens to the right, symmetrical about the x-axis, getting wider as it goes. The dots at 2, 4 and 2, minus 4 are on it, one above the axis and one below it, at the same distance from the y-axis.',
    });
  },

  // ---- lesson 1: a rectangular hyperbola ----
  'conics-rectangular': () => {
    const graph = plane({ xmin: -6, xmax: 6, ymin: -5, ymax: 5, xstep: 1, ystep: 1, height: 560, ...bare });
    graph.curve(rectangularHeight, { from: 0.8, to: 6, samples: 400 });
    graph.curve(rectangularHeight, { from: -6, to: -0.8, samples: 400 });
    graph.point(1, 4, { label: '(1, 4)', dx: 12, dy: -14 });
    graph.point(2, 2, { label: '(2, 2)', dx: 12, dy: -14 });
    graph.point(4, 1, { label: '(4, 1)', dx: 12, dy: -14 });
    graph.text(-5.8, -4.2, 'xy = 4', { anchor: 'start' });
    return graph.svg({
      id: 'conics-rectangular',
      title: 'The rectangular hyperbola x y equals 4, with the points 1, 4 and 2, 2 and 4, 1',
      desc: 'A graph with x from minus 6 to 6 and y from minus 5 to 5. A curve in two separate pieces: one in the top-right quarter of the graph and one in the bottom-left quarter, each a mirror image of the other through the origin. The piece in the top-right quarter falls from the dot at 1, 4 through the dot at 2, 2 to the dot at 4, 1, and gets closer and closer to the x-axis and the y-axis without touching either.',
    });
  },

  // ---- lesson 2, question: which equation? (nothing in the picture says) ----
  'conics-which-conic': () => {
    const graph = plane({ xmin: -6, xmax: 6, ymin: -5, ymax: 5, xstep: 1, ystep: 1, ...bare });
    const largestParameter = 1.44;
    graph.parametric((u) => questionUpperPoint(u)[0], (u) => questionUpperPoint(u)[1], -largestParameter, largestParameter);
    graph.parametric((u) => questionLowerPoint(u)[0], (u) => questionLowerPoint(u)[1], -largestParameter, largestParameter);
    graph.point(0, 2, { label: '(0, 2)', dx: 12, dy: 40 });
    graph.point(0, -2, { label: '(0, -2)', dx: 12, dy: -14 });
    return graph.svg({
      id: 'conics-which-conic',
      title: 'A curve in two separate pieces, meeting the y-axis at the points 0, 2 and 0, minus 2',
      desc: 'A graph with x from minus 6 to 6 and y from minus 5 to 5. A curve in two separate pieces: one lies above the x-axis and one below it. The upper piece has its lowest point at the dot at 0, 2 and rises on both sides of it, and the lower piece has its highest point at the dot at 0, minus 2 and falls on both sides of it. The two pieces are mirror images of each other in the x-axis, and the curve never meets the x-axis.',
    });
  },

  // ---- lesson 3: a moved ellipse ----
  'conics-moved-ellipse': () => {
    const graph = plane({ xmin: -3, xmax: 9, ymin: -4, ymax: 3, xstep: 1, ystep: 1, ...bare });
    graph.parametric((t) => movedEllipsePoint(t)[0], (t) => movedEllipsePoint(t)[1], 0, 2 * Math.PI);
    graph.point(3, -1, { label: '(3, -1)', dx: 12, dy: -14 });
    graph.point(7, -1, { label: '(7, -1)', dx: 12, dy: 30 });
    graph.point(-1, -1, { label: '(-1, -1)', dx: -12, dy: 30, anchor: 'end' });
    return graph.svg({
      id: 'conics-moved-ellipse',
      title: 'The ellipse x minus 3 all squared over 16 plus y plus 1 all squared over 4 equals 1, with its centre and its two end points on the line y equals minus 1',
      desc: 'A graph with x from minus 3 to 9 and y from minus 4 to 3. A smooth closed oval, wider than it is tall, is centred on the dot at 3, minus 1, which is to the right of the y-axis and below the x-axis. The dots at 7, minus 1 and minus 1, minus 1 are the right-hand and left-hand ends of the oval. The oval crosses the x-axis twice and the y-axis twice.',
    });
  },

  // ---- lesson 4: a circle stretched into an ellipse ----
  'conics-stretch': () => {
    const graph = smallPlane([-3.4, 3.4], [-2.5, 2.75]);
    const image = (t) => imageUnder(STRETCH, unitCirclePoint(t));
    graph.parametric((t) => unitCirclePoint(t)[0], (t) => unitCirclePoint(t)[1], 0, 2 * Math.PI, { cls: 'curve-b' });
    graph.parametric((t) => image(t)[0], (t) => image(t)[1], 0, 2 * Math.PI);
    const clear = 11; // the arrow stops short of each dot
    for (const [t, from, to] of [[0, { dx: 12, dy: 36 }, { dx: -20, dy: -20, anchor: 'end' }], [Math.PI / 2, { dx: 14, dy: -11 }, { dx: 14, dy: -14 }]]) {
      const [start, end] = [unitCirclePoint(t), image(t)].map((point) => point.map((value) => +value.toFixed(9)));
      const [x1, y1, x2, y2] = [graph.X(start[0]), graph.Y(start[1]), graph.X(end[0]), graph.Y(end[1])];
      const length = Math.hypot(x2 - x1, y2 - y1);
      const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
      arrowAlong(graph, [[x1, y1], [x2 - clear * ux, y2 - clear * uy]], `${start.join(',')} ${end.join(',')}`);
      graph.point(...start, { label: `(${start.join(', ')})`, ...from });
      graph.point(...end, { label: `(${end.join(', ')})`, ...to });
    }
    graph.text(-1.95, 0.2, 'circle');
    graph.text(-2.65, 1.65, 'image');
    return graph.svg({
      id: 'conics-stretch',
      title: 'The unit circle and its image, an ellipse, with arrows from two points of the circle to their images',
      desc: 'Axes x and y with the same scale on both. A dashed circle of radius 1, labelled circle, is centred on the origin. Round it is a solid oval, labelled image, with the same centre. It is wider than it is tall. An arrow along the x-axis goes from the dot at 1, 0 on the circle to the dot at 3, 0 on the oval. An arrow along the y-axis goes from the dot at 0, 1 on the circle to the dot at 0, 2 on the oval.',
    });
  },

  // ---- lesson 4: xy = 2 turned through 45 degrees ----
  'conics-turn': () => {
    const reach = 3.8;
    const graph = smallPlane([-reach, reach], [-reach - 0.8, reach]);
    for (const gradient of [1, -1]) graph.straight(gradient, 0, { cls: 'guide-dot' });
    const largest = Math.log(reach / Math.SQRT2); // where xy = 2 reaches the edge of the picture
    const imageLargest = Math.asinh(reach / 2 * Math.sqrt(1 - 4 / reach ** 2)); // where y^2 - x^2 = 4 reaches it
    for (const side of [1, -1]) graph.parametric((u) => turnedCurvePoint(u, side)[0], (u) => turnedCurvePoint(u, side)[1], -largest, largest, { cls: 'curve-b' });
    for (const side of [1, -1]) graph.parametric((u) => imageUnder(TURN, turnedCurvePoint(u, side))[0], (u) => imageUnder(TURN, turnedCurvePoint(u, side))[1], -imageLargest, imageLargest);
    const start = turnedCurvePoint(0);
    const end = imageUnder(TURN, start).map((value) => +value.toFixed(9));
    const [radius, startAngle, endAngle] = [Math.hypot(...start), Math.atan2(start[1], start[0]), Math.atan2(end[1], end[0])];
    const stop = endAngle - 11 / (graph.X(radius) - graph.X(0)); // the arrow stops short of the dot
    arrowAlong(graph, Array.from({ length: 61 }, (_, index) => startAngle + ((stop - startAngle) * index) / 60).map((angle) => [graph.X(radius * Math.cos(angle)), graph.Y(radius * Math.sin(angle))]), `${start.map((value) => +value.toFixed(6)).join(',')} ${end.join(',')}`);
    graph.point(...start);
    graph.point(...end);
    graph.text(2.1, 1.4, '(\u221a2, \u221a2)', { anchor: 'start', dy: 9 });
    graph.text(-0.2, 2.95, '(0, 2)', { anchor: 'end', dy: 9 });
    graph.text(0.53, 1.3, '45\u00b0', { dy: 9 });
    graph.text(-2.95, -1.35, 'xy = 2', { dy: 9 });
    graph.text(0.2, -4.15, 'y^2 - x^2 = 4', { anchor: 'start', dy: 9 });
    graph.text(3.2, 2.6, 'y = x', { anchor: 'start', dy: 9 });
    graph.text(3.0, -2.35, 'y = -x', { anchor: 'start', dy: 9 });
    return graph.svg({
      id: 'conics-turn',
      title: 'The curve x y equals 2 and its image after a turn of 45 degrees anticlockwise about the origin, the curve y squared minus x squared equals 4',
      desc: 'Axes x and y with the same scale on both. A dashed curve labelled x y = 2 has two pieces, one in the top right quarter and one in the bottom left quarter. A solid curve labelled y squared minus x squared = 4 also has two pieces, one above the x-axis and one below it. Two dotted lines, labelled y = x and y = minus x, cross at the origin, and the solid curve gets closer and closer to them. A curved arrow, labelled 45 degrees, goes anticlockwise from the dot at root 2, root 2 on the dashed curve to the dot at 0, 2 on the solid curve.',
    });
  },

  // ---- lesson 5: a line that cuts, touches or misses a conic (no numbers: the values of k are asked for below it) ----
  'conics-three-lines': () => {
    const graph = smallPlane([-3.7, 3.5], [-1.95, 2.35]);
    const { twoPoints, tangent, misses } = LINE_ELLIPSE_K;
    const across = (k, from, to, cls) => graph.line(from, from + k, to, to + k, { cls });
    graph.parametric((t) => lineEllipsePoint(t)[0], (t) => lineEllipsePoint(t)[1], 0, 2 * Math.PI);
    across(twoPoints, -2.1, 1.5, 'line');
    across(tangent, -3.2, -0.25, 'tangent');
    across(misses, -3.6, -1.15, 'line');
    for (const k of [twoPoints, tangent]) for (const [x, y] of lineEllipseMeetings(k)) graph.point(x, y);
    graph.text(1.75, 1.5, 'two points', { anchor: 'start', dy: 9 });
    graph.text(-3.05, -1.5, 'tangent', { cls: 'tangent-t' });
    graph.text(-1.7, 2.05, 'misses', { anchor: 'end' });
    return graph.svg({
      id: 'conics-three-lines',
      title: 'An oval and three parallel straight lines: one crosses it at two points, one touches it and one misses it',
      desc: 'Axes x and y with the same scale on both. An oval is centred on the origin. It is wider than it is tall. Three parallel lines slope up to the right. The lowest, labelled two points, crosses the oval at two dots. The next one up, labelled tangent, touches the oval at one dot on its upper left side. The highest, labelled misses, does not meet the oval at all.',
    });
  },

  // ---- lesson 5: a line that meets a parabola once and is not a tangent ----
  'conics-parallel-line': () => {
    const graph = smallPlane([-3, 8.6], [-4.8, 8.2]);
    const { point: [x, y], tangentIntercept, parallelY } = PARABOLA_LINES;
    graph.parametric((t) => parabolaPoint(t)[0], (t) => parabolaPoint(t)[1], -1.15, 1.95);
    graph.line(-3, parallelY, 8.4, parallelY, { cls: 'line' });
    graph.line(-3, -3 + tangentIntercept, 5.9, 5.9 + tangentIntercept, { cls: 'tangent' });
    graph.point(x, y);
    graph.text(1.25, 5.1, `(${x}, ${y})`, { dy: 9 });
    graph.text(4.6, 7.2, 'tangent', { cls: 'tangent-t', anchor: 'end', dy: 9 });
    graph.text(8.5, 3.15, 'meets once,', { anchor: 'end', dy: 9 });
    graph.text(8.5, 2.1, 'not a tangent', { anchor: 'end', dy: 9 });
    graph.text(3.2, -3.9, 'y^2 = 8x', { anchor: 'start', dy: 9 });
    return graph.svg({
      id: 'conics-parallel-line',
      title: 'The parabola y squared equals 8x with two lines through the point 2, 4: its tangent there, and a line parallel to the x-axis',
      desc: 'Axes x and y with the same scale on both. A parabola labelled y squared = 8x starts at the origin and opens to the right. Two straight lines go through the dot at 2, 4 on its upper half. One, labelled tangent, slopes up to the right, touches the parabola at the dot and stays outside it on both sides. The other is parallel to the x-axis and is labelled meets once, not a tangent. It passes from outside the parabola to inside it at the dot, and never meets it again.',
    });
  },
};
