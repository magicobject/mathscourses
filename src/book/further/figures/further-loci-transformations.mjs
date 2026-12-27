// Figures for the Further Pure "Further complex loci and transformations" page (src/pages/courses/further-pure/further-loci-transformations.html).
//
// Every curve is drawn from its own equation or from the map that makes it, and test-unit/further-loci-transformations.test.mjs checks each
// picture against the maps and the loci it shows, so a picture cannot disagree with the working. Each picture has the SAME scale on both
// axes (a circle must look like a circle). The lesson pictures show no tick numbers: the points that matter are labelled with short letters,
// and the page's caption gives the numbers. Every label sits clear of every curve, line and other label (test/further-loci-transformations.spec.ts
// measures that in a real browser, at 1280px and 320px, with a margin of 8px so a font that is a little wider on another machine still fits).
// The two question pictures write their scale numbers round the edge of the picture, where no curve runs, and never say where the curve is.
//   1. The circle |z + 2| = 1 and its image |w - 1 + 3i| = 2 under w = 2iz + 1 + i, with the two centres C and C'.
//   2. The line x = 2 and its image under w = 1/z: the circle with centre 1/4 and radius 1/4, with the points P and P'.
//   3. The circle |z - 6| = 2|z| (centre -2, radius 4), with the fixed points q = 0 and p = 6.
//   4. Three loci arg((z - 2)/(z + 2)) = theta on the same axes, for theta = pi/2, pi/4 and 3 pi/4: the arc above the real axis of the circle through
//      p = 2 and q = -2 that the angle fixes, with the angle marked at a point z, and the rest of the circle dotted. The last two also show the angle at the centre.
//   5. The line Re z = 2 and its image under w = z^2, the parabola u = 4 - v^2/16, with P(2, 2) and its image P'(0, 8).
//   6. (question) The circle |z + 2 - i| = 2, on axes with numbered edges.
//   7. (question) The parabola u = 9 - v^2/36, on axes with numbered edges.
//   8. The circle |z - 1| = 1 and its image under w = 1/z, the line u = 1/2; and the circle |z - 2| = 1 and its image, the circle with centre 2/3 and radius 1/3.
//   9. The four stages of w = 1 + 4/(z - 1) on the circle |z - 1| = 2: the circle, moved 1 to the left, sent through 1/z, then made 4 times as big and moved back.
//  10. The part of a ring 1 <= |z| <= 2, 0 <= arg z <= pi/3, and its image under w = z^2. The image is drawn from the squares of the points of the first.
import { plane, label } from '../../alevel/figure-lib.mjs';

// 540 units wide keeps the writing at 13px or more on a 320px phone
const WIDTH = 540;
const LEFT = 24;
const RIGHT = 48;
const TOP = 44;
const BOTTOM = 52;
const bare = { ticks: false, tickLabels: false };

/** A plane with the same scale along both axes: the height is worked out from the width and the two ranges. */
function equalPlane({ xmin, xmax, ymin, ymax, step, xlabel = 'x', ylabel = 'y', scaleNumbers = false, width = WIDTH, left = LEFT }) {
  const pixelsPerUnit = (width - left - RIGHT) / (xmax - xmin);
  const height = Math.round(TOP + BOTTOM + (ymax - ymin) * pixelsPerUnit);
  const styles = scaleNumbers ? { tickLabels: false } : bare;
  return plane({ xmin, xmax, ymin, ymax, xstep: step, ystep: step, width, height, left, right: RIGHT, top: TOP, bottom: BOTTOM, xlabel, ylabel, ...styles });
}

/** The scale numbers, written along the bottom and left edges of the picture (outside the grid, so nothing is drawn through them). */
function edgeNumbers(graph, { xstep, ystep }) {
  const lowerEdge = graph.Y(graph.ymin) + 46;
  // up the side first: the stylesheet lowers a centred number that follows a tick
  for (let y = Math.ceil(graph.ymin / ystep) * ystep; y <= graph.ymax + 1e-9; y += ystep) {
    graph.raw(`<text class="svg-t" x="${(graph.X(graph.xmin) - 18).toFixed(2)}" y="${(graph.Y(y) + 7).toFixed(2)}" text-anchor="end">${label(String(Math.round(y * 1000) / 1000))}</text>`);
  }
  for (let x = Math.ceil(graph.xmin / xstep) * xstep; x <= graph.xmax + 1e-9; x += xstep) {
    graph.raw(`<text class="svg-t" x="${graph.X(x).toFixed(2)}" y="${lowerEdge.toFixed(2)}" text-anchor="middle">${label(String(Math.round(x * 1000) / 1000))}</text>`);
  }
}

const TURN = 2 * Math.PI;

/** The circle with the given centre and radius, as a function of the angle. */
export const circlePoint = (centre, radius) => (angle) => [centre[0] + radius * Math.cos(angle), centre[1] + radius * Math.sin(angle)];

/** Lesson 1: w = 2iz + 1 + i sends the circle |z + 2| = 1 to the circle |w - 1 + 3i| = 2. */
export const SHIFT_TURN = { centre: [-2, 0], radius: 1, imageCentre: [1, -3], imageRadius: 2 };
/** Lesson 2: w = 1/z sends the line x = 2 to the circle with centre 1/4 and radius 1/4. P = 2 goes to P' = 1/2. */
export const INVERSE_LINE = { lineX: 2, imageCentre: [0.25, 0], imageRadius: 0.25, point: [2, 0], imagePoint: [0.5, 0] };
/** Lesson 4: |z - 6| = 2|z| is the circle with centre -2 and radius 4. q = 0 and p = 6. */
export const APOLLONIUS = { centre: [-2, 0], radius: 4, q: [0, 0], p: [6, 0], ends: [[-6, 0], [2, 0]] };
/** Lesson 4: arg((z - 2)/(z + 2)) = pi/4 is the arc of the circle with centre 2i and radius 2 sqrt 2 above the real axis, from -pi/4 round to 5 pi/4. */
export const ARC = { theta: Math.PI / 4, centre: [0, 2], radius: 2 * Math.SQRT2, p: [2, 0], q: [-2, 0], sample: [2 * Math.SQRT2, 2], from: -Math.PI / 4, to: (5 * Math.PI) / 4 };
/** Lesson 4: arg((z - 2)/(z + 2)) = pi/2 is the upper half of the circle with centre 0 and radius 2. The sample point is 60 degrees round from p. */
export const SEMICIRCLE = { theta: Math.PI / 2, centre: [0, 0], radius: 2, p: [2, 0], q: [-2, 0], sample: [1, Math.sqrt(3)], from: 0, to: Math.PI };
/** Lesson 4: arg((z - 2)/(z + 2)) = 3 pi/4 is the smaller arc, above the real axis, of the circle with centre -2i and radius 2 sqrt 2. The sample point is 70 degrees round. */
export const SMALL_ARC = { theta: (3 * Math.PI) / 4, centre: [0, -2], radius: 2 * Math.SQRT2, p: [2, 0], q: [-2, 0], sample: [2 * Math.SQRT2 * Math.cos((105 * Math.PI) / 180), 2 * Math.SQRT2 * Math.sin((105 * Math.PI) / 180) - 2], from: Math.PI / 4, to: (3 * Math.PI) / 4 };
/** Lesson 5: w = z^2 sends the line x = 2 to u = 4 - v^2/16. P = 2 + 2i goes to P' = 8i. */
export const SQUARE = { lineX: 2, vertex: 4, point: [2, 2], imagePoint: [0, 8], vRange: [-9, 9] };
export const squareImageHeight = (v) => 4 - (v * v) / 16;
/** Question 1: the circle with centre -2 + i and radius 2. */
export const QUESTION_CIRCLE = { centre: [-2, 1], radius: 2 };
/** Question 2: the parabola u = 9 - v^2/36, the image of Re z = 3 under w = z^2. */
export const QUESTION_PARABOLA = { vertex: 9, vRange: [-12, 12] };
export const questionParabolaHeight = (v) => 9 - (v * v) / 36;

/** Lesson 2: under w = 1/z the circle |z - 1| = 1, which passes through 0, goes to the line u = 1/2. P = 2 goes to P' = 1/2. */
export const INVERSE_CIRCLE_THROUGH_ORIGIN = { centre: [1, 0], radius: 1, imageLineX: 0.5, point: [2, 0], imagePoint: [0.5, 0] };
/** Lesson 2: under w = 1/z the circle |z - 2| = 1 goes to the circle with centre 2/3 and radius 1/3. The ends 1 and 3 of a diameter go to 1 and 1/3. */
export const INVERSE_CIRCLE = { centre: [2, 0], radius: 1, imageCentre: [2 / 3, 0], imageRadius: 1 / 3, ends: [[1, 0], [3, 0]], imageEnds: [[1, 0], [1 / 3, 0]] };

const inverseOf = ([x, y]) => [x / (x * x + y * y), -y / (x * x + y * y)];
/** Lesson 3: w = (z + 3)/(z - 1) = 1 + 4/(z - 1), one step at a time. */
export const MOBIUS_STEPS = [([x, y]) => [x - 1, y], inverseOf, ([x, y]) => [4 * x + 1, 4 * y]];
export const MOBIUS_START = { centre: [1, 0], radius: 2, points: { right: [3, 0], top: [1, 2] } };
/** The curve and the two marked points (3 and 1 + 2i at the start) after the first "count" steps: every point is sent through the steps, so nothing here is typed in. */
export function mobiusStage(count) {
  const carry = (point) => MOBIUS_STEPS.slice(0, count).reduce((moved, step) => step(moved), point);
  const start = circlePoint(MOBIUS_START.centre, MOBIUS_START.radius);
  const [right, top] = [MOBIUS_START.points.right, MOBIUS_START.points.top].map(carry);
  return { at: (angle) => carry(start(angle)), right, top };
}

/** Lesson 5: the region 1 <= |z| <= 2, 0 <= arg z <= pi/3. */
export const RING_PART = { inner: 1, outer: 2, angle: Math.PI / 3 };
const squareOf = ([x, y]) => [x * x - y * y, 2 * x * y];
/** The edge of the region, once round: out along the real axis, round the outer arc, in along the other edge and back round the inner arc. */
export function ringPartEdge({ inner, outer, angle }) {
  const count = 40;
  const along = (from, to) => Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
  const polar = (r, theta) => [r * Math.cos(theta), r * Math.sin(theta)];
  return [...along(inner, outer).map((r) => polar(r, 0)), ...along(0, angle).map((theta) => polar(outer, theta)), ...along(outer, inner).map((r) => polar(r, angle)), ...along(angle, 0).map((theta) => polar(inner, theta))];
}
export const ringPartImage = () => ringPartEdge(RING_PART).map(squareOf);

/** One picture of the four in "splitting into steps". All four have the same axes and the same scale. Each dot is labelled with the number it is at. */
function mobiusPicture(count, { xlabel, ylabel, id, title, desc, centre = null, right, top }) {
  const graph = equalPlane({ xmin: -2.5, xmax: 3.7, ymin: -2.4, ymax: 2.5, step: 1, width: 540, left: 24, xlabel, ylabel });
  const stage = mobiusStage(count);
  graph.parametric((t) => stage.at(t)[0], (t) => stage.at(t)[1], 0, TURN);
  // the centre is marked only while it moves with the circle: 1/z does not send the centre to the new centre, and 0 has no image
  if (centre !== null) graph.point(centre, 0, { label: String(centre), dx: centre === 0 ? -12 : 0, dy: 38, anchor: centre === 0 ? 'end' : 'middle' });
  graph.point(...stage.right, { dx: 14, dy: -14, ...right });
  graph.point(...stage.top, { dx: 14, dy: -14, ...top });
  return graph.svg({ id, title, desc }).replace(/<text[^>]*><\/text>/g, ''); // the middle two pictures have no names on their axes
}

/** The part of a ring with the given edge, shaded, with dashed lines from the origin that show its angle. */
function ringPicture(graph, edge, { inner, outer, angle }) {
  graph.raw(`<polygon class="shade" points="${edge.map(([x, y]) => `${graph.X(x).toFixed(2)},${graph.Y(y).toFixed(2)}`).join(' ')}"/><polygon class="curve" data-inner="${inner}" data-outer="${outer}" data-angle="${angle.toFixed(6)}" points="${edge.map(([x, y]) => `${graph.X(x).toFixed(2)},${graph.Y(y).toFixed(2)}`).join(' ')}"/>`);
  graph.line(0, 0, inner * Math.cos(angle), inner * Math.sin(angle), { cls: 'curve-b' });
}

/** The direction from one point to another, as an angle. */
const directionOf = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]);

/**
 * The angle at `corner` between the directions to `first` and `second`, marked with a small arc, or with a square corner when it is a right angle.
 * `size` is in graph units. The mark carries the angle it was drawn from.
 */
function angleMark(graph, { name, corner, first, second, size }) {
  const start = directionOf(corner, first);
  let turn = directionOf(corner, second) - start;
  while (turn > Math.PI) turn -= TURN;
  while (turn <= -Math.PI) turn += TURN;
  const at = (angle, distance = size) => [corner[0] + distance * Math.cos(angle), corner[1] + distance * Math.sin(angle)];
  const square = Math.abs(Math.abs(turn) - Math.PI / 2) < 1e-9;
  const points = square
    ? [at(start), at(start + turn / 2, size * Math.SQRT2), at(start + turn)]
    : Array.from({ length: 25 }, (_, index) => at(start + (turn * index) / 24));
  graph.raw(`<path class="line angle-mark" data-name="${name}" data-angle="${Math.abs(turn).toFixed(6)}" fill="none" d="M${points.map(([x, y]) => `${graph.X(x).toFixed(2)} ${graph.Y(y).toFixed(2)}`).join(' L')}"/>`);
}

/** The locus arg((z - p)/(z - q)) = theta: its arc solid, the rest of the circle dotted, and a point z with its segments to p and q and the angle between them. */
function angleLocus(graph, locus, { markSize, showCentre = false }) {
  const onCircle = circlePoint(locus.centre, locus.radius);
  graph.parametric((t) => onCircle(t)[0], (t) => onCircle(t)[1], locus.to, locus.from + TURN, { cls: 'guide-dot' });
  graph.parametric((t) => onCircle(t)[0], (t) => onCircle(t)[1], locus.from, locus.to);
  if (showCentre) {
    for (const end of [locus.p, locus.q]) graph.line(...locus.centre, ...end, { cls: 'curve-b' });
    angleMark(graph, { name: 'centre', corner: locus.centre, first: locus.p, second: locus.q, size: 0.45 });
  }
  for (const end of [locus.p, locus.q]) graph.line(...locus.sample, ...end, { cls: 'line' });
  angleMark(graph, { name: 'z', corner: locus.sample, first: locus.p, second: locus.q, size: markSize });
}

export const FIGURES = {
  // ---- lesson 1: a circle and its image under w = 2iz + 1 + i ----
  'further-loci-transformations-shift-turn': () => {
    const graph = equalPlane({ xmin: -4, xmax: 4, ymin: -6, ymax: 2, step: 1 });
    graph.parametric((t) => circlePoint(SHIFT_TURN.centre, SHIFT_TURN.radius)(t)[0], (t) => circlePoint(SHIFT_TURN.centre, SHIFT_TURN.radius)(t)[1], 0, TURN);
    graph.parametric((t) => circlePoint(SHIFT_TURN.imageCentre, SHIFT_TURN.imageRadius)(t)[0], (t) => circlePoint(SHIFT_TURN.imageCentre, SHIFT_TURN.imageRadius)(t)[1], 0, TURN);
    graph.point(-2, 0, { label: 'C', dx: -6, dy: 39, anchor: 'end' });
    graph.point(1, -3, { label: "C'", dx: 16, dy: 42 });
    return graph.svg({
      id: 'further-loci-transformations-shift-turn',
      title: 'A circle of radius 1 on the left of the picture, and its image under w equals 2i z plus 1 plus i, a larger circle of radius 2 below and to the right, with the two centres C and C dash',
      desc: 'A graph with x from minus 4 to 4 and y from minus 6 to 2, drawn to the same scale on both axes. A small circle of radius 1 has its centre, the dot C, at minus 2, 0 on the x-axis. A larger circle of radius 2 has its centre, the dot C dash, at 1, minus 3, below the x-axis and to the right of the y-axis. The two circles do not touch.',
    });
  },
  // ---- lesson 2: the line x = 2 and its image under w = 1/z ----
  'further-loci-transformations-inverse-line': () => {
    const graph = equalPlane({ xmin: -1, xmax: 3.5, ymin: -2, ymax: 2, step: 0.5 });
    graph.parametric((t) => circlePoint(INVERSE_LINE.imageCentre, INVERSE_LINE.imageRadius)(t)[0], (t) => circlePoint(INVERSE_LINE.imageCentre, INVERSE_LINE.imageRadius)(t)[1], 0, TURN);
    graph.vline(INVERSE_LINE.lineX, { cls: 'line' });
    graph.point(2, 0, { label: 'P', dx: 16, dy: 42 });
    graph.point(0.5, 0, { label: "P'", dx: 16, dy: 42 });
    graph.text(2, 1.6, 'x = 2', { anchor: 'start', dx: 16 });
    return graph.svg({
      id: 'further-loci-transformations-inverse-line',
      title: 'The vertical line x equals 2 and its image under w equals 1 over z, a small circle through the origin, with the point P on the line and its image P dash on the circle',
      desc: 'A graph with x from minus 1 to 3.5 and y from minus 2 to 2, drawn to the same scale on both axes. A vertical line crosses the x-axis at 2. A small circle with its centre on the x-axis, a quarter of the way along the first unit, passes through the origin and through the dot P dash at 0.5, 0. The dot P is on the vertical line, at 2, 0, on the x-axis.',
    });
  },
  // ---- lesson 2: a circle through the origin, and one that misses it, under w = 1/z ----
  'further-loci-transformations-inverse-circle-origin': () => {
    const { centre, radius, imageLineX, point, imagePoint } = INVERSE_CIRCLE_THROUGH_ORIGIN;
    const graph = equalPlane({ xmin: -0.6, xmax: 2.7, ymin: -1.35, ymax: 1.45, step: 1, width: 540, left: 24 });
    const onCircle = circlePoint(centre, radius);
    graph.parametric((t) => onCircle(t)[0], (t) => onCircle(t)[1], 0, TURN);
    graph.vline(imageLineX, { cls: 'curve-b' });
    graph.point(...point, { label: 'P', dx: 14, dy: -14 });
    graph.point(...imagePoint, { label: "P'", dx: 14, dy: -14 });
    graph.text(imageLineX, 1.25, 'image', { anchor: 'start', dx: 14 });
    return graph.svg({
      id: 'further-loci-transformations-inverse-circle-origin',
      title: 'A circle through the origin and its image under w equals 1 over z, a dashed vertical line, with the point P on the circle and its image P dash on the line',
      desc: 'A graph drawn to the same scale on both axes. A solid circle of radius 1 has its centre at 1, 0, so it passes through the origin. The dot P is on the circle at 2, 0, at the other end of the diameter from the origin. A dashed vertical line labelled image crosses the x-axis at the dot P dash, which is at one half, 0. The line cuts the circle twice.',
    });
  },
  'further-loci-transformations-inverse-circle': () => {
    const { centre, radius, imageCentre, imageRadius, ends, imageEnds } = INVERSE_CIRCLE;
    const graph = equalPlane({ xmin: -0.35, xmax: 3.45, ymin: -1.3, ymax: 1.3, step: 1, width: 540, left: 24 });
    const [onCircle, onImage] = [circlePoint(centre, radius), circlePoint(imageCentre, imageRadius)];
    graph.parametric((t) => onCircle(t)[0], (t) => onCircle(t)[1], 0, TURN);
    graph.parametric((t) => onImage(t)[0], (t) => onImage(t)[1], 0, TURN, { cls: 'curve-b' });
    graph.point(...ends[0], { label: 'A', dx: -14, dy: 74, anchor: 'middle' });
    graph.point(...ends[1], { label: 'B', dx: 12, dy: -14 });
    graph.point(...imageEnds[1], { label: "B'", dx: -8, dy: -14, anchor: 'end' });
    graph.text(imageCentre[0], imageRadius, 'image', { dy: -16 });
    return graph.svg({
      id: 'further-loci-transformations-inverse-circle',
      title: 'A circle that misses the origin and its image under w equals 1 over z, a smaller dashed circle between it and the origin, with the ends of a diameter marked on each',
      desc: 'A graph drawn to the same scale on both axes. A solid circle of radius 1 has its centre at 2, 0. The dots A at 1, 0 and B at 3, 0 are the ends of its diameter along the x-axis. A smaller dashed circle labelled image is on its left, between it and the origin. The two circles touch at A. The other end of the diameter of the smaller circle, on the x-axis at one third, 0, is the dot B dash.',
    });
  },
  // ---- lesson 3: the four stages of w = 1 + 4/(z - 1) ----
  'further-loci-transformations-steps-1': () => mobiusPicture(0, {
    xlabel: 'x', ylabel: 'y', centre: 1, right: { label: '3' }, top: { label: '1 + 2i' }, id: 'further-loci-transformations-steps-1',
    title: 'The circle with centre 1 and radius 2, with the points 3 and 1 + 2i marked on it',
    desc: 'A graph with x from minus 2.5 to 3.7 and y from minus 2.4 to 2.5, drawn to the same scale on both axes. A circle has its centre at 1, 0 and its radius is 2. The centre is a dot labelled 1. Two dots on the circle are labelled 3, on the right, and 1 + 2i, at the top.',
  }),
  'further-loci-transformations-steps-2': () => mobiusPicture(1, {
    xlabel: '', ylabel: '', centre: 0, right: { label: '2' }, top: { label: '2i' }, id: 'further-loci-transformations-steps-2',
    title: 'After the shift: the same circle moved 1 to the left, with its centre at the origin',
    desc: 'A graph on the same axes and to the same scale as the one before. A circle has its centre at the origin and its radius is 2. The centre is a dot labelled 0. The dot on the right is now labelled 2, and the dot at the top is now labelled 2i.',
  }),
  'further-loci-transformations-steps-3': () => mobiusPicture(2, {
    xlabel: '', ylabel: '', right: { label: '1/2' }, top: { label: '-i/2', dx: 16, dy: 34 }, id: 'further-loci-transformations-steps-3',
    title: 'After the map 1 over z: a much smaller circle, with its centre at the origin',
    desc: 'A graph on the same axes and to the same scale as the one before. A small circle has its centre at the origin and its radius is one half. The dot on the right is now labelled one half. The dot that was at the top is now at the bottom, labelled minus i over 2.',
  }),
  'further-loci-transformations-steps-4': () => mobiusPicture(3, {
    xlabel: 'u', ylabel: 'v', right: { label: '3' }, top: { label: '1 - 2i', dx: 14, dy: 34 }, id: 'further-loci-transformations-steps-4',
    title: 'After multiplying by 4 and adding 1: the circle with centre 1 and radius 2',
    desc: 'A graph on the same axes and to the same scale as the ones before, with the axes marked u and v. A circle has its centre at 1, 0 and its radius is 2. The dot on the right is labelled 3, and the dot at the bottom is labelled 1 minus 2i.',
  }),
  // ---- lesson 4: the circle |z - 6| = 2|z| ----
  'further-loci-transformations-apollonius': () => {
    const graph = equalPlane({ xmin: -8, xmax: 8, ymin: -5, ymax: 5, step: 2 });
    graph.parametric((t) => circlePoint(APOLLONIUS.centre, APOLLONIUS.radius)(t)[0], (t) => circlePoint(APOLLONIUS.centre, APOLLONIUS.radius)(t)[1], 0, TURN);
    graph.point(0, 0, { label: 'q', dx: 16, dy: 42 });
    graph.point(6, 0, { label: 'p', dx: 16, dy: 42 });
    return graph.svg({
      id: 'further-loci-transformations-apollonius',
      title: 'The circle of points twice as far from the point p as from the point q, with p and q on the x-axis and the circle crossing the x-axis at minus 6 and 2',
      desc: 'A graph with x from minus 8 to 8 and y from minus 5 to 5, drawn to the same scale on both axes. A circle has its centre on the x-axis to the left of the origin. It crosses the x-axis at minus 6 and at 2. The dot q is at the origin, inside the circle. The dot p is at 6, 0, outside the circle, on the x-axis.',
    });
  },
  // ---- lesson 4: the semicircle, arg((z - 2)/(z + 2)) = pi/2 ----
  'further-loci-transformations-semicircle': () => {
    const graph = equalPlane({ xmin: -5, xmax: 5, ymin: -3, ymax: 4, step: 1 });
    angleLocus(graph, SEMICIRCLE, { markSize: 0.35 });
    graph.point(...SEMICIRCLE.p, { label: 'p', dx: 16, dy: 42, open: true });
    graph.point(...SEMICIRCLE.q, { label: 'q', dx: -16, dy: 42, anchor: 'end', open: true });
    graph.point(...SEMICIRCLE.sample, { label: 'z', dx: 14, dy: -16 });
    graph.text(1.9, -2, 'not included', { anchor: 'start' });
    return graph.svg({
      id: 'further-loci-transformations-semicircle',
      title: 'The upper half of a circle of radius 2 centred on the origin, with a right angle at a point z on it between the segments to p and q',
      desc: 'A graph with x from minus 5 to 5 and y from minus 3 to 4, drawn to the same scale on both axes. The open dots p at 2, 0 and q at minus 2, 0 are on the x-axis, and are not on the locus. A solid semicircle joins them above the x-axis. The dot z is on it, up and to the right. Two straight segments join z to p and to q, and the angle between them at z has the square mark of a right angle. The lower half of the circle is dotted and labelled not included.',
    });
  },
  // ---- lesson 4: the larger arc, arg((z - 2)/(z + 2)) = pi/4 ----
  'further-loci-transformations-arc': () => {
    const graph = equalPlane({ xmin: -5, xmax: 5, ymin: -2, ymax: 6, step: 1 });
    angleLocus(graph, ARC, { markSize: 0.9, showCentre: true });
    graph.point(...ARC.p, { label: 'p', dx: 16, dy: 42, open: true });
    graph.point(...ARC.q, { label: 'q', dx: -16, dy: 42, anchor: 'end', open: true });
    graph.point(...ARC.sample, { label: 'z', dx: 18, dy: -14 });
    graph.point(...ARC.centre, { label: 'centre', dx: -14, dy: -14, anchor: 'end' });
    return graph.svg({
      id: 'further-loci-transformations-arc',
      title: 'An arc of a circle above the x-axis, more than half of the circle, with the angle at a point z on it and the angle at the centre, both between the segments to p and q',
      desc: 'A graph with x from minus 5 to 5 and y from minus 2 to 6, drawn to the same scale on both axes. The open dots p at 2, 0 and q at minus 2, 0 are on the x-axis, and are not on the locus. A solid arc leaves p, rises on the right, curves over a high point on the y-axis and comes down on the left to q. It is more than half of a circle, and the rest of the circle, below the x-axis, is dotted. The centre is the dot at 0, 2, above the x-axis and inside the arc. Dashed segments join it to p and to q, with the square mark of a right angle between them. The dot z is on the arc, on the right at height 2. Two solid segments join z to p and to q, and a small arc marks the angle between them, which is half of the angle at the centre.',
    });
  },
  // ---- lesson 4: the smaller arc, arg((z - 2)/(z + 2)) = 3 pi/4 ----
  'further-loci-transformations-small-arc': () => {
    const graph = equalPlane({ xmin: -5, xmax: 5, ymin: -5, ymax: 3, step: 1 });
    angleLocus(graph, SMALL_ARC, { markSize: 0.4, showCentre: true });
    graph.point(...SMALL_ARC.p, { label: 'p', dx: 22, dy: -14, open: true });
    graph.point(...SMALL_ARC.q, { label: 'q', dx: -22, dy: -14, anchor: 'end', open: true });
    graph.point(...SMALL_ARC.sample, { label: 'z', dx: -10, dy: -18, anchor: 'end' });
    graph.point(...SMALL_ARC.centre, { label: 'centre', dx: -14, dy: 34, anchor: 'end' });
    return graph.svg({
      id: 'further-loci-transformations-small-arc',
      title: 'A shallow arc of a circle above the x-axis, less than half of the circle, with a wide angle at a point z on it, and the centre of the circle below the x-axis',
      desc: 'A graph with x from minus 5 to 5 and y from minus 5 to 3, drawn to the same scale on both axes. The open dots p at 2, 0 and q at minus 2, 0 are on the x-axis, and are not on the locus. A solid shallow arc joins them just above the x-axis, less than 1 unit high. The rest of the circle, a large part below the x-axis, is dotted. The centre is the dot at 0, minus 2, below the x-axis. Dashed segments join it to p and to q, with the square mark of a right angle between them. The dot z is on the shallow arc, a little to the left of the y-axis. Two solid segments join z to p and to q, and a small arc marks the angle between them, which is wider than a right angle.',
    });
  },
  // ---- lesson 5: the line x = 2 and its image under w = z^2 ----
  'further-loci-transformations-square': () => {
    const graph = equalPlane({ xmin: -12, xmax: 6, ymin: -9, ymax: 9, step: 3 });
    const [low, high] = SQUARE.vRange;
    graph.parametric((t) => squareImageHeight(t), (t) => t, low, high);
    graph.vline(SQUARE.lineX, { cls: 'line' });
    graph.point(2, 2, { label: 'P', dx: -14, dy: -16, anchor: 'end' });
    graph.point(0, 8, { label: "P'", dx: 16, dy: -16 });
    graph.text(2, -7, 'line', { anchor: 'start', dx: 16 });
    graph.text(4.4, 3, 'image', { anchor: 'start' });
    return graph.svg({
      id: 'further-loci-transformations-square',
      title: 'The vertical line x equals 2 and its image under w equals z squared, a parabola opening to the left, with a point P on the line and its image P dash on the parabola',
      desc: 'A graph with x from minus 12 to 6 and y from minus 9 to 9, drawn to the same scale on both axes. A vertical line crosses the x-axis at 2. A parabola opens to the left, with its vertex on the x-axis at 4, to the right of the line, and it crosses the line twice, above and below the x-axis. The dot P is on the line at 2, 2. The dot P dash is on the parabola at 0, 8, on the y-axis.',
    });
  },
  // ---- lesson 5: a part of a ring and its image under w = z^2 ----
  'further-loci-transformations-ring-z': () => {
    const { outer, inner, angle } = RING_PART;
    const graph = equalPlane({ xmin: -0.35, xmax: 2.6, ymin: -0.35, ymax: 2.2, step: 1, width: 540, left: 24 });
    ringPicture(graph, ringPartEdge(RING_PART), RING_PART);
    angleMark(graph, { name: 'z', corner: [0, 0], first: [1, 0], second: [Math.cos(angle), Math.sin(angle)], size: 0.36 });
    graph.text(0.42 * Math.cos(0.45), 0.42 * Math.sin(0.45), '\u03c0/3', { anchor: 'start', dx: 4 });
    const [nearOuter, nearInner] = [circlePoint([0, 0], outer)(0.6), circlePoint([0, 0], inner)(0.6)];
    graph.text(...nearOuter, '|z| = 2', { anchor: 'start', dx: 12, dy: -8 });
    graph.text(...nearInner, '|z| = 1', { anchor: 'start', dx: 16, dy: 4 });
    return graph.svg({
      id: 'further-loci-transformations-ring-z',
      title: 'The region in the z-plane: a part of a ring between circles of radius 1 and 2, with an angle of pi over 3',
      desc: 'A graph drawn to the same scale on both axes, x and y. A shaded region has four edges. One is on the x-axis from 1 to 2. Two are arcs of circles with their centre at the origin, labelled modulus of z equals 1 and modulus of z equals 2. The fourth is a straight edge that points away from the origin. A dashed line carries it on to the origin, and the angle there between it and the x-axis is marked pi over 3.',
    });
  },
  'further-loci-transformations-ring-w': () => {
    const image = { inner: RING_PART.inner ** 2, outer: RING_PART.outer ** 2, angle: 2 * RING_PART.angle };
    const graph = equalPlane({ xmin: -2.6, xmax: 4.7, ymin: -0.8, ymax: 4.4, step: 1, width: 540, left: 24, xlabel: 'u', ylabel: 'v' });
    ringPicture(graph, ringPartImage(), image);
    angleMark(graph, { name: 'w', corner: [0, 0], first: [1, 0], second: [Math.cos(image.angle), Math.sin(image.angle)], size: 1.7 });
    // the hole is too small for the name of the angle, so its arc runs across the region, with an arrowhead at each end like a measure
    for (const [end, back] of [[0, 1], [image.angle, -1]]) {
      const at = (r, turned) => circlePoint([0, 0], r)(end + back * turned);
      graph.raw(`<polygon class="arrowhead" points="${[at(1.7, 0), at(1.8, 0.13), at(1.6, 0.13)].map(([x, y]) => `${graph.X(x).toFixed(2)},${graph.Y(y).toFixed(2)}`).join(' ')}"/>`);
    }
    graph.text(...circlePoint([0, 0], image.outer)(0.85), '|w| = 4', { anchor: 'start', dx: 12, dy: -8 });
    graph.text(image.inner, 0, '|w| = 1', { dy: 40 });
    graph.text(...circlePoint([0, 0], 1.7)(0.75), '2\u03c0/3', { anchor: 'start', dx: 14, dy: 0 });
    return graph.svg({
      id: 'further-loci-transformations-ring-w',
      title: 'The image in the w-plane: a part of a ring between circles of radius 1 and 4, with an angle of 2 pi over 3',
      desc: 'A graph drawn to the same scale on both axes, u and v, but to a smaller scale than the picture before. A shaded region has four edges. One is on the u-axis from 1 to 4. Two are arcs of circles with their centre at the origin, labelled modulus of w equals 1 and modulus of w equals 4. The fourth is a straight edge up and to the left, past the v-axis. A dashed line carries it on to the origin. An arc with an arrowhead at each end runs across the region from the positive u-axis to the straight edge, and is marked 2 pi over 3, the angle between them.',
    });
  },
  // ---- question figure: a circle on numbered axes ----
  'further-loci-transformations-which-circle': () => {
    const graph = equalPlane({ xmin: -6, xmax: 4, ymin: -3, ymax: 5, step: 1, left: 66, scaleNumbers: true });
    edgeNumbers(graph, { xstep: 1, ystep: 1 });
    const pointOnCircle = circlePoint(QUESTION_CIRCLE.centre, QUESTION_CIRCLE.radius);
    graph.parametric((t) => pointOnCircle(t)[0], (t) => pointOnCircle(t)[1], 0, TURN);
    return graph.svg({
      id: 'further-loci-transformations-which-circle',
      title: 'A circle drawn on a grid in the z-plane, with the numbers along the edges of the picture',
      desc: 'A graph with x from minus 6 to 4 and y from minus 3 to 5, drawn to the same scale on both axes, with a number at every unit along the lower and left edges. One circle lies on the left, close to the y-axis, and it does not go outside the picture.',
    });
  },
  // ---- question figure: a parabola on numbered axes ----
  'further-loci-transformations-which-parabola': () => {
    const graph = equalPlane({ xmin: -4, xmax: 12, ymin: -12, ymax: 12, step: 2, xlabel: 'u', ylabel: 'v', left: 80, scaleNumbers: true });
    edgeNumbers(graph, { xstep: 2, ystep: 4 });
    const [low, high] = QUESTION_PARABOLA.vRange;
    graph.parametric((t) => questionParabolaHeight(t), (t) => t, low, high);
    return graph.svg({
      id: 'further-loci-transformations-which-parabola',
      title: 'A curve in the w-plane that opens to the left, drawn on a grid with the numbers along the edges of the picture',
      desc: 'A graph with u from minus 4 to 12 and v from minus 12 to 12, drawn to the same scale on both axes, with a number every 2 units along the lower edge and every 4 units up the left edge. A smooth curve is symmetrical about the u-axis. It crosses the u-axis once, on the right, and its two ends go up and down to the left of that point.',
    });
  },
};
