// Figures for the Further Pure "Focus, directrix and eccentricity" page (src/pages/courses/further-pure/conics-focus-directrix.html).
//
// Every curve is drawn from its own equation, and test-unit/further-conics-focus-directrix.test.mjs checks each one against the
// focus-directrix rule (PS = e times PM) at many points, and against its Cartesian equation, so a picture cannot disagree with the
// working. Each picture has the SAME scale on both axes (a parabola must look like a parabola, and a right angle like a right angle).
// No figure shows tick numbers: the points that matter are labelled with short letters, and the page's caption gives the numbers. Every
// label sits clear of every curve, line and other label (test/further-conics-focus-directrix.spec.ts measures that in a real browser, at
// 1280px and 320px). All but the last are lesson pictures and may give the numbers; the last belongs to a question, so its title and
// description say what the picture shows and never what kind of curve it is or what its eccentricity is.
//   First, the set-up with no curve, and three curves with one focus and one directrix, worked out from PS = e PM.
//   1. The parabola y^2 = 28x, with its focus S(7, 0), directrix x = -7 and the point P(7, 14) where PS and PM are both 14.
//   2. The ellipse x^2/100 + y^2/64 = 1, with foci S(6, 0) and S'(-6, 0), both directrices x = +/- 50/3 and the point P(6, 32/5).
//   3. The hyperbola x^2/36 - y^2/64 = 1, with focus S(10, 0), directrix x = 18/5 and the point P(10, 32/3).
//   4. The parabola y^2 = 6x, with its tangent 2y = x + 6 and normal y + 2x = 18 at P(6, 6), meeting the x-axis at T(-6, 0) and N(9, 0).
//   5. The rectangular hyperbola xy = 9, with the tangent x + 4y = 12 at P(6, 3/2), meeting the axes at (12, 0) and (0, 3).
//   6. A question figure: a closed curve with a focus S(9, 0), a directrix x = 25, and a point P(0, 12) with PS = 15 and PM = 25 marked.
//   7. The ellipse x^2/169 + y^2/144 = 1 with both directrices and the line M'PM across, for the sum of the distances to the foci.
//   8. The parabola y^2 = 28x with the focal chord PQ and the tangents at its ends, which meet at R on the directrix.
import { plane } from '../../alevel/figure-lib.mjs';

const WIDTH = 720;
const LEFT = 64;
const RIGHT = 48;
const TOP = 44;
const BOTTOM = 52;
const bare = { ticks: false, tickLabels: false };

/** A plane with the same scale along both axes: the height is worked out from the width and the two ranges. */
function equalPlane({ xmin, xmax, ymin, ymax, step }) {
  const pixelsPerUnit = (WIDTH - LEFT - RIGHT) / (xmax - xmin);
  const height = Math.round(TOP + BOTTOM + (ymax - ymin) * pixelsPerUnit);
  return plane({ xmin, xmax, ymin, ymax, xstep: step, ystep: step, width: WIDTH, height, left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM, ...bare });
}

/** The set-up alone: a point S, a line, a point P and the foot M of the perpendicular from P to the line. */
export const SET_UP = { focus: [2, 0], directrixX: -2, point: [3.4, 3], foot: [-2, 3] };

/** One focus S(2, 0) and one directrix x = -2, with a curve for each value of e. */
export const ONE_FOCUS = { focus: [2, 0], directrixX: -2 };
/** The point of the curve with eccentricity e in the direction `angle` from S: PS = r and PM = 4 + r cos(angle), so PS = e PM gives r. */
export const oneFocusPoint = (e, angle) => {
  const r = (e * (ONE_FOCUS.focus[0] - ONE_FOCUS.directrixX)) / (1 - e * Math.cos(angle));
  return [ONE_FOCUS.focus[0] + r * Math.cos(angle), r * Math.sin(angle)];
};
/** Each curve with the smallest angle drawn: a curve that goes on for ever is cut off near y = 6.8. */
export const ONE_FOCUS_CURVES = [{ e: 0.5, from: 0, cls: 'curve' }, { e: 1, from: 1.075, cls: 'curve-b' }, { e: 2, from: 1.66, cls: 'curve-c' }];

/** The parabola y^2 = 28x as (7 t^2, 14 t). */
export const lessonParabolaPoint = (t) => [7 * t * t, 14 * t];
export const LESSON_PARABOLA = { focus: [7, 0], directrixX: -7, point: [7, 14], foot: [-7, 14], tRange: [-1.15, 1.15] };

/** The ellipse x^2/100 + y^2/64 = 1 as (10 cos t, 8 sin t). */
export const lessonEllipsePoint = (t) => [10 * Math.cos(t), 8 * Math.sin(t)];
export const LESSON_ELLIPSE = { focus: [6, 0], otherFocus: [-6, 0], directrixX: 50 / 3, point: [6, 32 / 5], foot: [50 / 3, 32 / 5] };

/** The hyperbola x^2/36 - y^2/64 = 1 as (+/- 6 cosh u, 8 sinh u). */
export const lessonHyperbolaRightPoint = (u) => [6 * Math.cosh(u), 8 * Math.sinh(u)];
export const lessonHyperbolaLeftPoint = (u) => [-6 * Math.cosh(u), 8 * Math.sinh(u)];
export const LESSON_HYPERBOLA = { focus: [10, 0], directrixX: 18 / 5, point: [10, 32 / 3], foot: [18 / 5, 32 / 3], uRange: [-1.12, 1.12] };

/** The parabola y^2 = 6x as (3 t^2 / 2, 3 t), its tangent and its normal at the point with t = 2. */
export const tangentParabolaPoint = (t) => [1.5 * t * t, 3 * t];
export const TANGENT_PARABOLA = { point: [6, 6], tangentGradient: 0.5, tangentIntercept: 3, normalGradient: -2, normalIntercept: 18, tangentMeetsAxis: [-6, 0], normalMeetsAxis: [9, 0], focus: [1.5, 0], tRange: [-2.4, 2.4] };

/** The rectangular hyperbola xy = 9: y = 9/x, its tangent x + 4y = 12 at P(6, 3/2). */
export const rectangularHeight = (x) => 9 / x;
export const RECTANGULAR = { point: [6, 1.5], tangentGradient: -0.25, tangentIntercept: 3, xIntercept: [12, 0], yIntercept: [0, 3], xRange: [1.05, 15] };

/** The ellipse x^2/169 + y^2/144 = 1 as (13 cos t, 12 sin t), with both foci, both directrices and the point P of the worked example. */
export const sumEllipsePoint = (t) => [13 * Math.cos(t), 12 * Math.sin(t)];
export const SUM_ELLIPSE = { a: 13, e: 5 / 13, focus: [5, 0], otherFocus: [-5, 0], directrixX: 169 / 5, point: [5, 144 / 13] };

/** The focal chord of y^2 = 28x = 4ax (a = 7) from the point with t = 2 to the point with t = -1/2, and where the two tangents t y = x + a t^2 meet. */
export const FOCAL_CHORD = { a: 7, t1: 2, t2: -1 / 2 };
export const focalParabolaPoint = (t) => [FOCAL_CHORD.a * t * t, 2 * FOCAL_CHORD.a * t];
export const whereTangentsMeet = (first, second) => [FOCAL_CHORD.a * first * second, FOCAL_CHORD.a * (first + second)];

/** A plane 540 wide with the same number of pixels per unit along both axes, and no numbers on them. */
function smallPlane([xmin, xmax], [ymin, ymax], options = {}) {
  const margin = { left: 40, right: 40, top: 44, bottom: 44 };
  const unit = (540 - margin.left - margin.right) / (xmax - xmin);
  return plane({ xmin, xmax, ymin, ymax, width: 540, height: Math.round((ymax - ymin) * unit + margin.top + margin.bottom), ...margin, grid: false, ...bare, ...options });
}
const fmt = (value) => (Math.round(value * 100) / 100).toString();

/** A small square in the corner at `corner` between the directions towards two other points. */
function rightAngle(graph, corner, first, second, size) {
  const [one, two] = [first, second].map(([x, y]) => { const length = Math.hypot(x - corner[0], y - corner[1]); return [((x - corner[0]) * size) / length, ((y - corner[1]) * size) / length]; });
  const points = [[corner[0] + one[0], corner[1] + one[1]], [corner[0] + one[0] + two[0], corner[1] + one[1] + two[1]], [corner[0] + two[0], corner[1] + two[1]]];
  graph.raw(`<path class="line" style="stroke-width:2.5" data-right-angle="${corner.join(',')}" d="${points.map(([x, y], index) => `${index ? 'L' : 'M'}${fmt(graph.X(x))} ${fmt(graph.Y(y))}`).join(' ')}"/>`);
}

/** The question curve x^2/225 + y^2/144 = 1 as (15 cos t, 12 sin t). */
export const questionCurvePoint = (t) => [15 * Math.cos(t), 12 * Math.sin(t)];
export const QUESTION_CURVE = { focus: [9, 0], directrixX: 25, point: [0, 12], foot: [25, 12] };

export const FIGURES = {
  // ---- lesson 1: the rule before any curve ----
  'conics-focus-directrix-set-up': () => {
    const { focus: [focusX, focusY], directrixX, point: [pointX, pointY] } = SET_UP;
    const unit = 74;
    const [xmin, xmax, ymin, ymax] = [-4, 5, -1.2, 4.2];
    const graph = plane({ xmin, xmax, ymin, ymax, width: Math.round(112 + (xmax - xmin) * unit), height: Math.round(96 + (ymax - ymin) * unit), left: LEFT, right: RIGHT, top: TOP, bottom: BOTTOM, axes: false, grid: false, ...bare });
    graph.vline(directrixX, { cls: 'line' });
    graph.line(directrixX, pointY, pointX, pointY, { cls: 'guide' });
    graph.line(focusX, focusY, pointX, pointY, { cls: 'curve' });
    const corner = 0.3;
    graph.line(directrixX + corner, pointY, directrixX + corner, pointY - corner, { cls: 'line' });
    graph.line(directrixX, pointY - corner, directrixX + corner, pointY - corner, { cls: 'line' });
    graph.point(focusX, focusY, { label: 'S', dx: 18, dy: 28 });
    graph.point(pointX, pointY, { label: 'P', dx: 18, dy: -10 });
    graph.point(directrixX, pointY, { label: 'M', dx: -18, dy: -10, anchor: 'end' });
    graph.text((directrixX + pointX) / 2, pointY, 'PM', { dy: -16 });
    graph.text((focusX + pointX) / 2, (focusY + pointY) / 2, 'PS', { anchor: 'start', dx: 20, dy: 14 });
    graph.text(directrixX, -0.9, 'directrix', { anchor: 'end', dx: -14 });
    return graph.svg({
      id: 'conics-focus-directrix-set-up',
      title: 'A fixed point S, a fixed line called the directrix, and a point P with its distances to both',
      desc: 'There are no axes and no curve. An upright line on the left is labelled directrix. A dot S is to the right of it. A dot P is higher up, further to the right. A solid segment from S to P is labelled PS. A dashed segment goes straight across from P to the dot M on the directrix and is labelled PM. It meets the directrix at a right angle, which is marked.',
    });
  },
  // ---- lesson 1: one focus, one directrix, three values of e ----
  'conics-focus-directrix-three-curves': () => {
    const graph = equalPlane({ xmin: -5, xmax: 9, ymin: -7, ymax: 7, step: 2 });
    for (const { e, from, cls } of ONE_FOCUS_CURVES) graph.parametric((angle) => oneFocusPoint(e, angle)[0], (angle) => oneFocusPoint(e, angle)[1], from, 2 * Math.PI - from, { cls });
    graph.vline(ONE_FOCUS.directrixX, { cls: 'line' });
    graph.point(2, 0, { label: 'S', dx: 12, dy: 34 });
    graph.text(-2, -6.4, 'directrix', { anchor: 'end', dx: -14 });
    graph.text(1.45, 5.9, 'e = 2', { anchor: 'start' });
    graph.text(4.6, 5, 'e = 1', { anchor: 'start' });
    graph.text(5.6, 2.2, 'e = 1/2', { anchor: 'start' });
    return graph.svg({
      id: 'conics-focus-directrix-three-curves',
      title: 'Three curves with the same focus S and the same directrix: an ellipse, a parabola and part of a hyperbola',
      desc: 'A graph with x from minus 5 to 9 and y from minus 7 to 7, drawn to the same scale on both axes. The focus S is the dot at 2, 0 and the directrix is the vertical line at x equals minus 2. Three curves go round S, all to the right of the directrix. The solid curve, labelled e = 1/2, is a closed oval, an ellipse, and crosses the x-axis at 0.67 and 6. The dashed curve, labelled e = 1, is a parabola. It crosses the x-axis at 0, halfway between the directrix and S, and opens to the right. The dotted curve, labelled e = 2, is one branch of a hyperbola. It crosses the x-axis at minus 0.67, nearest to the directrix, and opens more widely than the parabola.',
    });
  },
  // ---- lesson 1: the parabola y^2 = 28x ----
  'conics-focus-directrix-parabola': () => {
    const graph = equalPlane({ xmin: -14, xmax: 20, ymin: -17, ymax: 17, step: 4 });
    const [low, high] = LESSON_PARABOLA.tRange;
    graph.parametric((t) => lessonParabolaPoint(t)[0], (t) => lessonParabolaPoint(t)[1], low, high);
    graph.vline(LESSON_PARABOLA.directrixX, { cls: 'line' });
    graph.line(7, 0, 7, 14, { cls: 'guide' });
    graph.line(-7, 14, 7, 14, { cls: 'guide' });
    graph.point(7, 0, { label: 'S', dx: 14, dy: 36 });
    graph.point(7, 14, { label: 'P', dx: 18, dy: 34 });
    graph.point(-7, 14, { label: 'M', dx: -16, dy: -14, anchor: 'end' });
    graph.text(7, 7, '14', { anchor: 'end', dx: -14, dy: 8 });
    graph.text(-3.5, 14, '14', { dy: -14 });
    graph.text(-7, -14, 'directrix', { anchor: 'end', dx: -14 });
    return graph.svg({
      id: 'conics-focus-directrix-parabola',
      title: 'The parabola y squared equals 28x, with its focus S, its directrix, and a point P at the same distance from both',
      desc: 'A graph with x from minus 14 to 20 and y from minus 17 to 17, drawn to the same scale on both axes. A parabola opens to the right with its vertex at the origin. A vertical line at x equals minus 7 is the directrix. The focus S is the dot at 7, 0 on the x-axis. The point P is the dot at 7, 14 on the curve, straight above S. A dashed segment from S up to P is 14 long, and a dashed segment from P across to the point M at minus 7, 14 on the directrix is also 14 long.',
    });
  },
  // ---- lesson 2: the ellipse x^2/100 + y^2/64 = 1 ----
  'conics-focus-directrix-ellipse': () => {
    const graph = equalPlane({ xmin: -21, xmax: 21, ymin: -10, ymax: 10, step: 3 });
    graph.parametric((t) => lessonEllipsePoint(t)[0], (t) => lessonEllipsePoint(t)[1], 0, 2 * Math.PI);
    graph.vline(LESSON_ELLIPSE.directrixX, { cls: 'line' });
    graph.vline(-LESSON_ELLIPSE.directrixX, { cls: 'line' });
    graph.line(6, 0, 6, 6.4, { cls: 'guide' });
    graph.line(6, 6.4, 50 / 3, 6.4, { cls: 'guide' });
    graph.point(6, 0, { label: 'S', dx: 14, dy: 36 });
    graph.point(-6, 0, { label: "S'", dx: -14, dy: 36, anchor: 'end' });
    graph.point(6, 6.4, { label: 'P', dx: 12, dy: -14 });
    graph.point(50 / 3, 6.4, { label: 'M', dx: -16, dy: -14, anchor: 'end' });
    graph.text(50 / 3, -8.4, 'directrix', { anchor: 'end', dx: -14 });
    return graph.svg({
      id: 'conics-focus-directrix-ellipse',
      title: 'The ellipse x squared over 100 plus y squared over 64 equals 1, with its two foci, its two directrices and a point P with the distances to a focus and a directrix marked',
      desc: 'A graph with x from minus 21 to 21 and y from minus 10 to 10, drawn to the same scale on both axes. A smooth closed oval is centred on the origin. It is wider than it is tall. There are two foci, the dots S at 6, 0 and S dash at minus 6, 0 on the x-axis. There are two vertical lines, the directrices, outside the oval at x equal to plus and minus 50 over 3. The point P is the dot on the upper part of the oval at 6, 6.4, straight above S. A dashed segment joins S to P, and a dashed segment joins P across to the point M on the right directrix.',
    });
  },
  // ---- lesson 2: the hyperbola x^2/36 - y^2/64 = 1 ----
  'conics-focus-directrix-hyperbola': () => {
    const graph = equalPlane({ xmin: -13, xmax: 13, ymin: -12, ymax: 12, step: 2 });
    const [low, high] = LESSON_HYPERBOLA.uRange;
    graph.parametric((u) => lessonHyperbolaRightPoint(u)[0], (u) => lessonHyperbolaRightPoint(u)[1], low, high);
    graph.parametric((u) => lessonHyperbolaLeftPoint(u)[0], (u) => lessonHyperbolaLeftPoint(u)[1], low, high);
    graph.vline(LESSON_HYPERBOLA.directrixX, { cls: 'line' });
    graph.line(10, 0, 10, 32 / 3, { cls: 'guide' });
    graph.line(18 / 5, 32 / 3, 10, 32 / 3, { cls: 'guide' });
    graph.point(10, 0, { label: 'S', dx: 14, dy: 36 });
    graph.point(10, 32 / 3, { label: 'P', dx: 14, dy: 34 });
    graph.point(18 / 5, 32 / 3, { label: 'M', dx: -16, dy: -12, anchor: 'end' });
    graph.text(18 / 5, -11.2, 'directrix', { anchor: 'start', dx: 14 });
    return graph.svg({
      id: 'conics-focus-directrix-hyperbola',
      title: 'The hyperbola x squared over 36 minus y squared over 64 equals 1, with a focus S on its right-hand branch, a directrix, and a point P with the distances to both marked',
      desc: 'A graph with x from minus 13 to 13 and y from minus 12 to 12, drawn to the same scale on both axes. A hyperbola has two branches, one opening to the right and one opening to the left, symmetrical about both axes. A vertical line, the directrix, crosses the x-axis between the origin and the right-hand branch, at x equal to 3.6. The focus S is the dot at 10, 0 on the x-axis, inside the right-hand branch. The point P is the dot at 10, 10.67 on the right-hand branch, straight above S. A dashed segment joins S to P, and a dashed segment joins P across to the point M on the directrix.',
    });
  },
  // ---- lesson 3: a tangent and a normal to y^2 = 6x ----
  'conics-focus-directrix-tangent-normal': () => {
    const graph = equalPlane({ xmin: -9, xmax: 13, ymin: -9, ymax: 9, step: 3 });
    const [low, high] = TANGENT_PARABOLA.tRange;
    graph.parametric((t) => tangentParabolaPoint(t)[0], (t) => tangentParabolaPoint(t)[1], low, high);
    graph.straight(0.5, 3, { cls: 'tangent' });
    graph.straight(-2, 18, { cls: 'curve-b' });
    graph.point(6, 6, { label: 'P', dx: -34, dy: -8, anchor: 'end' });
    graph.point(-6, 0, { label: 'T', dx: -10, dy: -16, anchor: 'end' });
    graph.point(1.5, 0, { label: 'S', dx: 14, dy: 38 });
    graph.point(9, 0, { label: 'N', dx: -10, dy: 38, anchor: 'end' });
    graph.text(-6.5, 3, 'tangent', { anchor: 'end', dx: -10, dy: -22 });
    graph.text(11.5, -5, 'normal', { anchor: 'end', dx: -24, dy: 8 });
    return graph.svg({
      id: 'conics-focus-directrix-tangent-normal',
      title: 'The parabola y squared equals 6x with its tangent and its normal at the point P, which meet the x-axis at T and N',
      desc: 'A graph with x from minus 9 to 13 and y from minus 9 to 9, drawn to the same scale on both axes. A parabola opens to the right with its vertex at the origin. A solid straight line, the tangent, touches the parabola at the dot P at 6, 6 and rises gently to the right. It crosses the x-axis at the dot T at minus 6, 0. A dashed straight line, the normal, crosses the tangent at P at a right angle and slopes steeply downwards to the right. It crosses the x-axis at the dot N at 9, 0. The focus S is the dot at 1.5, 0, between T and N.',
    });
  },
  // ---- lesson 4: the rectangular hyperbola xy = 9 with its tangent at (6, 3/2) ----
  'conics-focus-directrix-rectangular': () => {
    const graph = equalPlane({ xmin: -3, xmax: 15, ymin: -2, ymax: 8, step: 1 });
    const [from, to] = RECTANGULAR.xRange;
    graph.curve(rectangularHeight, { from, to });
    graph.straight(RECTANGULAR.tangentGradient, RECTANGULAR.tangentIntercept, { cls: 'tangent' });
    graph.point(6, 1.5, { label: 'P', dx: 14, dy: -14 });
    graph.point(12, 0, { label: '(12, 0)', dx: 0, dy: 40, anchor: 'middle' });
    graph.point(0, 3, { label: '(0, 3)', dx: -14, dy: 28, anchor: 'end' });
    return graph.svg({
      id: 'conics-focus-directrix-rectangular',
      title: 'The rectangular hyperbola x y equals 9 with its tangent at the point P, and the two points where the tangent meets the axes',
      desc: 'A graph with x from minus 3 to 15 and y from minus 2 to 8, drawn to the same scale on both axes. A smooth curve in the top right part of the graph falls steeply from the top left, flattens out, and gets closer and closer to the x-axis as it goes right. A straight line, the tangent, touches the curve at the dot P at 6, 1.5. The line falls to the right, crossing the y-axis at the dot at 0, 3 and the x-axis at the dot at 12, 0. Together with the two axes it makes a triangle.',
    });
  },
  // ---- question figure: a focus, a directrix and a point P with two distances ----
  'conics-focus-directrix-which-conic': () => {
    const graph = equalPlane({ xmin: -18, xmax: 28, ymin: -14, ymax: 14, step: 4 });
    graph.parametric((t) => questionCurvePoint(t)[0], (t) => questionCurvePoint(t)[1], 0, 2 * Math.PI);
    graph.vline(QUESTION_CURVE.directrixX, { cls: 'line' });
    graph.line(0, 12, 9, 0, { cls: 'guide' });
    graph.line(0, 12, 25, 12, { cls: 'guide' });
    graph.point(9, 0, { label: 'S', dx: 14, dy: 36 });
    graph.point(0, 12, { label: 'P', dx: -14, dy: -16, anchor: 'end' });
    graph.text(4.5, 6, '15', { anchor: 'end', dx: -22, dy: 4 });
    graph.text(12.5, 12, '25', { dy: -14 });
    graph.text(25, -11, 'directrix', { anchor: 'end', dx: -14 });
    return graph.svg({
      id: 'conics-focus-directrix-which-conic',
      title: 'A closed curve with a focus S, a straight line called the directrix, and a point P on the curve with its distance to S marked 15 and its distance to the directrix marked 25',
      desc: 'A graph with x from minus 18 to 28 and y from minus 14 to 14, drawn to the same scale on both axes. A smooth closed curve is centred on the origin. A vertical line, the directrix, is to the right of the curve. The focus S is the dot on the x-axis inside the curve, to the right of the origin. The point P is the dot at the top of the curve, on the y-axis. A dashed segment from P down to S is marked 15, and a dashed segment from P straight across to the directrix is marked 25.',
    });
  },
  // ---- lesson 2: both directrices at once ----
  'conics-focus-directrix-both': () => {
    const { focus, otherFocus, directrixX, point: [x, y] } = SUM_ELLIPSE;
    const graph = smallPlane([-37, 37], [-25, 17], { axes: false });
    graph.parametric((t) => sumEllipsePoint(t)[0], (t) => sumEllipsePoint(t)[1], 0, 2 * Math.PI);
    for (const side of [1, -1]) {
      graph.line(side * directrixX, -24, side * directrixX, 17, { cls: 'line' });
      graph.line(x, y, side * directrixX, y, { cls: 'curve-b' });
      rightAngle(graph, [side * directrixX, y], [x, y], [side * directrixX, -25], 2.4);
    }
    for (const [focusX, focusY] of [focus, otherFocus]) graph.line(x, y, focusX, focusY, { cls: 'line' });
    graph.point(...focus, { label: 'S', dx: 0, dy: 40, anchor: 'middle' });
    graph.point(...otherFocus, { label: "S'", dx: 0, dy: 40, anchor: 'middle' });
    graph.point(x, y, { label: 'P', dx: 0, dy: -20, anchor: 'middle' });
    graph.point(directrixX, y, { label: 'M', dx: 14, dy: 8 });
    graph.point(-directrixX, y, { label: "M'", dx: -14, dy: 8, anchor: 'end' });
    // the whole width between the directrices, measured under the ellipse
    const level = graph.Y(-18);
    const [left, right] = [graph.X(-directrixX) + 3, graph.X(directrixX) - 3];
    graph.raw(`<g data-width="${+(2 * directrixX).toFixed(6)}"><line class="line" style="stroke-width:2.5" x1="${fmt(left)}" y1="${fmt(level)}" x2="${fmt(right)}" y2="${fmt(level)}"/>${[[left, 1], [right, -1]].map(([tip, way]) => `<polygon class="arrowhead" points="${fmt(tip)},${fmt(level)} ${fmt(tip + 13 * way)},${fmt(level - 6)} ${fmt(tip + 13 * way)},${fmt(level + 6)}"/>`).join('')}</g>`);
    graph.text(0, -18, '2a/e', { dy: 36 });
    for (const side of [1, -1]) graph.text(side * directrixX, -25, 'directrix', { dy: 34 });
    return graph.svg({
      id: 'conics-focus-directrix-both',
      title: 'An ellipse with both foci and both directrices, and a point P joined to each focus and straight across to each directrix',
      desc: "An oval is halfway between two upright lines, each labelled directrix. Inside it, side by side, are the two foci, the dots S' on the left and S on the right. A dot P is on the upper part of the oval. Solid segments join P to S and to S'. A dashed line goes straight across the picture through P. It meets the left directrix at the dot M' and the right directrix at the dot M, at right angles, which are marked. Under the oval, a double arrow from one directrix to the other is labelled 2a over e.",
    });
  },
  // ---- lesson 5: a focal chord and the tangents at its ends ----
  'conics-focus-directrix-focal-chord': () => {
    const { a, t1, t2 } = FOCAL_CHORD;
    const [P, Q, R] = [focalParabolaPoint(t1), focalParabolaPoint(t2), whereTangentsMeet(t1, t2)];
    const graph = smallPlane([-14, 32], [-13.5, 30.5]);
    graph.line(-a, -12.5, -a, 30.5, { cls: 'line' });
    graph.parametric((t) => focalParabolaPoint(t)[0], (t) => focalParabolaPoint(t)[1], -0.62, 2.1);
    graph.line(...P, ...Q, { cls: 'curve-b' });
    const tangentAt = (t, fromX, toX) => graph.line(fromX, fromX / t + a * t, toX, toX / t + a * t, { cls: 'tangent' });
    tangentAt(t1, -a, 31.5);
    tangentAt(t2, -a, 4.2);
    rightAngle(graph, R, P, Q, 2.2);
    graph.point(a, 0, { label: 'S', dx: 14, dy: 34 });
    graph.point(...P, { label: 'P', dx: -10, dy: -18, anchor: 'end' });
    graph.point(...Q, { label: 'Q', dx: 20, dy: 14 });
    graph.point(...R, { label: 'R', dx: -18, dy: 8, anchor: 'end' });
    graph.text(6, 21.5, 'tangent', { cls: 'tangent-t' });
    graph.text(5.6, -13, 'tangent', { cls: 'tangent-t', anchor: 'start' });
    graph.text(-a, -13.5, 'directrix', { dy: 32 });
    return graph.svg({
      id: 'conics-focus-directrix-focal-chord',
      title: 'A parabola with a chord PQ through the focus S, and the tangents at P and Q, which meet at right angles at a point R on the directrix',
      desc: 'Axes x and y with the same scale on both. A parabola opens to the right from the origin. An upright line on the left is labelled directrix. A dashed chord joins the dot P, high on the parabola, to the dot Q, below the x-axis, and passes through the focus, the dot S on the x-axis. Two solid lines, each labelled tangent, touch the parabola at P and at Q. They meet at the dot R on the directrix, where a small square marks the right angle between them.',
    });
  },
};
