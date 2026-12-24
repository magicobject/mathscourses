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
import { plane } from '../../alevel/figure-lib.mjs';

/** The ellipse x^2/9 + y^2/4 = 1 as (3 cos t, 2 sin t). */
export const ellipsePoint = (t) => [3 * Math.cos(t), 2 * Math.sin(t)];
export const ELLIPSE_POINTS = [[3, 0], [-3, 0], [0, 2], [0, -2]];

/** The hyperbola x^2/4 - y^2/9 = 1 as (2 cosh u, 3 sinh u) (right branch) and (-2 cosh u, 3 sinh u) (left branch). */
export const hyperbolaRightPoint = (u) => [2 * Math.cosh(u), 3 * Math.sinh(u)];
export const hyperbolaLeftPoint = (u) => [-2 * Math.cosh(u), 3 * Math.sinh(u)];
export const HYPERBOLA_POINTS = [[2, 0], [-2, 0]];
export const HYPERBOLA_ASYMPTOTE_SLOPE = 1.5;
/** A frame of 560 by 480 for 14 units by 12 units: 40 pixels to a unit both ways, so the gradient 3/2 looks like 3/2. */
export const HYPERBOLA_FRAME = { width: 640, height: 560, left: 40, right: 40, top: 40, bottom: 40 };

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

const bare = { ticks: false, tickLabels: false };

export const FIGURES = {
  // ---- lesson 1: an ellipse centred on the origin ----
  'conics-ellipse': () => {
    const graph = plane({ xmin: -5, xmax: 5, ymin: -3, ymax: 3, xstep: 1, ystep: 1, ...bare });
    graph.parametric((t) => ellipsePoint(t)[0], (t) => ellipsePoint(t)[1], 0, 2 * Math.PI);
    graph.point(3, 0, { label: '(3, 0)', dx: 12, dy: -14 });
    graph.point(-3, 0, { label: '(-3, 0)', dx: -12, dy: -14, anchor: 'end' });
    graph.point(0, 2, { label: '(0, 2)', dx: 12, dy: -14 });
    graph.point(0, -2, { label: '(0, -2)', dx: 12, dy: 30 });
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
    graph.text(-3.0, -5.6, 'y = 3x/2', { anchor: 'start' });
    graph.text(3.0, -5.6, 'y = -3x/2', { anchor: 'end' });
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
  // ---- lesson 2, question: which equation? (nothing in the picture says) ----
  'conics-which-conic': () => {
    const graph = plane({ xmin: -6, xmax: 6, ymin: -5, ymax: 5, xstep: 1, ystep: 1, ...bare });
    const largestParameter = 1.44;
    graph.parametric((u) => questionUpperPoint(u)[0], (u) => questionUpperPoint(u)[1], -largestParameter, largestParameter);
    graph.parametric((u) => questionLowerPoint(u)[0], (u) => questionLowerPoint(u)[1], -largestParameter, largestParameter);
    graph.point(0, 2, { label: '(0, 2)', dx: 12, dy: 30 });
    graph.point(0, -2, { label: '(0, -2)', dx: 12, dy: -14 });
    return graph.svg({
      id: 'conics-which-conic',
      title: 'A curve in two separate pieces, meeting the y-axis at the points 0, 2 and 0, minus 2',
      desc: 'A graph with x from minus 6 to 6 and y from minus 5 to 5. A curve in two separate pieces: one lies above the x-axis and one below it. The upper piece has its lowest point at the dot at 0, 2 and rises on both sides of it, and the lower piece has its highest point at the dot at 0, minus 2 and falls on both sides of it. The two pieces are mirror images of each other in the x-axis, and the curve never meets the x-axis.',
    });
  },
};
