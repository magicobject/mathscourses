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
//   4. The arc of arg((z - 2)/(z + 2)) = pi/4: the part of the circle with centre 2i and radius 2 sqrt 2 above the real axis, with p, q and a point z.
//   5. The line Re z = 2 and its image under w = z^2, the parabola u = 4 - v^2/16, with P(2, 2) and its image P'(0, 8).
//   6. (question) The circle |z + 2 - i| = 2, on axes with numbered edges.
//   7. (question) The parabola u = 9 - v^2/36, on axes with numbered edges.
import { plane, label } from '../../alevel/figure-lib.mjs';

const WIDTH = 720;
const LEFT = 64;
const RIGHT = 48;
const TOP = 44;
const BOTTOM = 52;
const bare = { ticks: false, tickLabels: false };

/** A plane with the same scale along both axes: the height is worked out from the width and the two ranges. */
function equalPlane({ xmin, xmax, ymin, ymax, step, xlabel = 'x', ylabel = 'y', scaleNumbers = false }) {
  const pixelsPerUnit = (WIDTH - LEFT - RIGHT) / (xmax - xmin);
  const height = Math.round(TOP + BOTTOM + (ymax - ymin) * pixelsPerUnit);
  const styles = scaleNumbers ? { tickLabels: false } : bare;
  return plane({ xmin, xmax, ymin, ymax, xstep: step, ystep: step, width: WIDTH, height, left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM, xlabel, ylabel, ...styles });
}

/** The scale numbers, written along the bottom and left edges of the picture (outside the grid, so nothing is drawn through them). */
function edgeNumbers(graph, { xstep, ystep }) {
  const lowerEdge = graph.Y(graph.ymin) + 36;
  for (let x = Math.ceil(graph.xmin / xstep) * xstep; x <= graph.xmax + 1e-9; x += xstep) {
    graph.raw(`<text class="svg-t small" x="${graph.X(x).toFixed(2)}" y="${lowerEdge.toFixed(2)}" text-anchor="middle">${label(String(Math.round(x * 1000) / 1000))}</text>`);
  }
  for (let y = Math.ceil(graph.ymin / ystep) * ystep; y <= graph.ymax + 1e-9; y += ystep) {
    graph.raw(`<text class="svg-t small" x="${(graph.X(graph.xmin) - 10).toFixed(2)}" y="${(graph.Y(y) + 7).toFixed(2)}" text-anchor="end">${label(String(Math.round(y * 1000) / 1000))}</text>`);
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
export const ARC = { centre: [0, 2], radius: 2 * Math.SQRT2, p: [2, 0], q: [-2, 0], sample: [2 * Math.SQRT2, 2], from: -Math.PI / 4, to: (5 * Math.PI) / 4 };
/** Lesson 5: w = z^2 sends the line x = 2 to u = 4 - v^2/16. P = 2 + 2i goes to P' = 8i. */
export const SQUARE = { lineX: 2, vertex: 4, point: [2, 2], imagePoint: [0, 8], vRange: [-9, 9] };
export const squareImageHeight = (v) => 4 - (v * v) / 16;
/** Question 1: the circle with centre -2 + i and radius 2. */
export const QUESTION_CIRCLE = { centre: [-2, 1], radius: 2 };
/** Question 2: the parabola u = 9 - v^2/36, the image of Re z = 3 under w = z^2. */
export const QUESTION_PARABOLA = { vertex: 9, vRange: [-12, 12] };
export const questionParabolaHeight = (v) => 9 - (v * v) / 36;

export const FIGURES = {
  // ---- lesson 1: a circle and its image under w = 2iz + 1 + i ----
  'further-loci-transformations-shift-turn': () => {
    const graph = equalPlane({ xmin: -5, xmax: 5, ymin: -6, ymax: 3, step: 1 });
    graph.parametric((t) => circlePoint(SHIFT_TURN.centre, SHIFT_TURN.radius)(t)[0], (t) => circlePoint(SHIFT_TURN.centre, SHIFT_TURN.radius)(t)[1], 0, TURN);
    graph.parametric((t) => circlePoint(SHIFT_TURN.imageCentre, SHIFT_TURN.imageRadius)(t)[0], (t) => circlePoint(SHIFT_TURN.imageCentre, SHIFT_TURN.imageRadius)(t)[1], 0, TURN);
    graph.point(-2, 0, { label: 'C', dx: -12, dy: 40, anchor: 'end' });
    graph.point(1, -3, { label: "C'", dx: 16, dy: 42 });
    return graph.svg({
      id: 'further-loci-transformations-shift-turn',
      title: 'A circle of radius 1 on the left of the picture, and its image under w equals 2i z plus 1 plus i, a larger circle of radius 2 below and to the right, with the two centres C and C dash',
      desc: 'A graph with x from minus 5 to 5 and y from minus 6 to 3, drawn to the same scale on both axes. A small circle of radius 1 has its centre, the dot C, at minus 2, 0 on the x-axis. A larger circle of radius 2 has its centre, the dot C dash, at 1, minus 3, below the x-axis and to the right of the y-axis. The two circles do not touch.',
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
  // ---- lesson 4: the arc arg((z - 2)/(z + 2)) = pi/4 ----
  'further-loci-transformations-arc': () => {
    const graph = equalPlane({ xmin: -5, xmax: 5, ymin: -2, ymax: 6, step: 1 });
    const pointOnArc = circlePoint(ARC.centre, ARC.radius);
    graph.parametric((t) => pointOnArc(t)[0], (t) => pointOnArc(t)[1], ARC.from, ARC.to);
    graph.line(2, 0, ARC.sample[0], ARC.sample[1], { cls: 'guide' });
    graph.line(-2, 0, ARC.sample[0], ARC.sample[1], { cls: 'guide' });
    graph.point(2, 0, { label: 'p', dx: 16, dy: 42, open: true });
    graph.point(-2, 0, { label: 'q', dx: -16, dy: 42, anchor: 'end', open: true });
    graph.point(ARC.sample[0], ARC.sample[1], { label: 'z', dx: 18, dy: -14 });
    return graph.svg({
      id: 'further-loci-transformations-arc',
      title: 'An arc of a circle above the x-axis that starts at the point p, ends at the point q, and has a point z on it joined by dashed segments to p and to q',
      desc: 'A graph with x from minus 5 to 5 and y from minus 2 to 6, drawn to the same scale on both axes. The open dots p at 2, 0 and q at minus 2, 0 are on the x-axis, and are not on the locus. A smooth arc leaves p, rises on the right, curves over a high point on the y-axis and comes down on the left to q. It is more than half of a circle. The dot z is on the arc, on the right at height 2. Two dashed segments join z to p and to q.',
    });
  },
  // ---- lesson 5: the line x = 2 and its image under w = z^2 ----
  'further-loci-transformations-square': () => {
    const graph = equalPlane({ xmin: -12, xmax: 6, ymin: -9, ymax: 9, step: 3 });
    const [low, high] = SQUARE.vRange;
    graph.parametric((t) => squareImageHeight(t), (t) => t, low, high);
    graph.vline(SQUARE.lineX, { cls: 'line' });
    graph.point(2, 2, { label: 'P', dx: 16, dy: -16 });
    graph.point(0, 8, { label: "P'", dx: 16, dy: -16 });
    graph.text(2, -7, 'line', { anchor: 'start', dx: 16 });
    graph.text(4.4, 3, 'image', { anchor: 'start' });
    return graph.svg({
      id: 'further-loci-transformations-square',
      title: 'The vertical line x equals 2 and its image under w equals z squared, a parabola opening to the left, with a point P on the line and its image P dash on the parabola',
      desc: 'A graph with x from minus 12 to 6 and y from minus 9 to 9, drawn to the same scale on both axes. A vertical line crosses the x-axis at 2. A parabola opens to the left, with its vertex on the x-axis at 4, to the right of the line, and it crosses the line twice, above and below the x-axis. The dot P is on the line at 2, 2. The dot P dash is on the parabola at 0, 8, on the y-axis.',
    });
  },
  // ---- question figure: a circle on numbered axes ----
  'further-loci-transformations-which-circle': () => {
    const graph = equalPlane({ xmin: -6, xmax: 4, ymin: -3, ymax: 5, step: 1, scaleNumbers: true });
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
    const graph = equalPlane({ xmin: -10, xmax: 12, ymin: -12, ymax: 12, step: 2, xlabel: 'u', ylabel: 'v', scaleNumbers: true });
    edgeNumbers(graph, { xstep: 2, ystep: 2 });
    const [low, high] = QUESTION_PARABOLA.vRange;
    graph.parametric((t) => questionParabolaHeight(t), (t) => t, low, high);
    return graph.svg({
      id: 'further-loci-transformations-which-parabola',
      title: 'A curve in the w-plane that opens to the left, drawn on a grid with the numbers along the edges of the picture',
      desc: 'A graph with u from minus 10 to 12 and v from minus 12 to 12, drawn to the same scale on both axes, with a number every 2 units along the lower and left edges. A smooth curve is symmetrical about the u-axis. It crosses the u-axis once, on the right, and its two ends go up and down to the left of that point.',
    });
  },
};
