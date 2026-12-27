// Figures for the Further Pure "Graphs of modulus and reciprocal functions" page (src/pages/courses/further-pure/graphs-modulus-reciprocal.html).
//
// Every curve is drawn from its own function, and test-unit/further-graphs-modulus-reciprocal.test.mjs checks each picture against that
// function (the dots, the asymptotes, the corners). Most are lesson pictures and may give the numbers; the three "which-" ones belong
// to questions, so their titles, descriptions and labels never give a value that the question asks for.
//   1. y = |x^2 - 2x - 3| with y = x^2 - 2x - 3 dashed.
//   2. y = |(x - 4)/(x + 2)|, with the piece that is turned over dashed.
//   3. y = f(|x|) for f(x) = x^2 - 2x - 3, with the discarded left-hand part of f dashed.
//   4. y = 1/(2x - 3) with the line y = 2x - 3 dashed.
//   5. y = 1/(x^2 - 6x + 5) with the parabola dashed.
//   6. y = 1/(x^2 - 2x + 5) with the parabola dashed (no real roots).
//   7. y = (2x + 2)/(x - 3), the reciprocal of f(x) = (x - 3)/(2x + 2), with f dashed.
//   8. y = 1/(x - 2)^2 with the parabola y = (x - 2)^2 dashed (a root that is only touched).
//   9. y = |2x - 3| and the line y = x + 1.
//  10. (question) y = x^2 - 4x - 5 on its own.
//  11. (question) a cubic with three roots, on its own.
//  12. (question) y = |2x - 6| and the line y = x.
//  Also y = |x - 5| and the line y = 3x - 3, with the turned-over part of y = x - 5, where the line meets it but not the V.
// The numbers along the scales are written round the edge of the picture, where no curve runs, so that none is ever drawn through.
// Every label sits in empty space with a clear gap: test/further-graphs-modulus-reciprocal.spec.ts measures that in a browser,
// with a margin that allows for the text being a little wider than it is on the machine that drew it.
import { plane, label } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

export const quadraticWithTwoRoots = (x) => x * x - 2 * x - 3;
export const absoluteOfQuadratic = (x) => Math.abs(quadraticWithTwoRoots(x));
export const fractionWithZeroAtFour = (x) => (x - 4) / (x + 2);
export const absoluteOfFraction = (x) => Math.abs(fractionWithZeroAtFour(x));
export const quadraticAtModulusOfX = (x) => x * x - 2 * Math.abs(x) - 3;
export const straightLineThroughOneAndMinusOne = (x) => 2 * x - 3;
export const reciprocalOfStraightLine = (x) => 1 / straightLineThroughOneAndMinusOne(x);
export const quadraticWithRootsOneAndFive = (x) => x * x - 6 * x + 5;
export const reciprocalOfQuadraticWithRoots = (x) => 1 / quadraticWithRootsOneAndFive(x);
export const quadraticWithNoRoots = (x) => x * x - 2 * x + 5;
export const reciprocalOfQuadraticWithNoRoots = (x) => 1 / quadraticWithNoRoots(x);
export const fractionWithAsymptoteAtMinusOne = (x) => (x - 3) / (2 * x + 2);
export const reciprocalOfFraction = (x) => (2 * x + 2) / (x - 3);
export const perfectSquareRoot = (x) => (x - 2) * (x - 2);
export const reciprocalOfPerfectSquare = (x) => 1 / perfectSquareRoot(x);
export const absoluteOfLine = (x) => Math.abs(2 * x - 3);
export const lineAboveTheCorner = (x) => x + 1;
export const questionParabola = (x) => x * x - 4 * x - 5;
export const questionCubic = (x) => 0.5 * (x + 2) * (x - 1) * (x - 3);
export const questionAbsoluteLine = (x) => Math.abs(2 * x - 6);

/** The scale numbers, written along the bottom and left edges of the picture (outside the grid, so nothing is drawn through them). */
function edgeNumbers(graph, { xstep, ystep, skipX = [], skipY = [] }) {
  const bottom = graph.Y(graph.ymin) + 39;
  // the lowest number up the side is left out: it would sit right beside the first number along the bottom
  for (let y = Math.ceil(graph.ymin / ystep + 1e-9) * ystep; y <= graph.ymax + 1e-9; y += ystep) {
    if (Math.abs(y - graph.ymin) < 1e-9) continue;
    if (skipY.some((skipped) => Math.abs(skipped - y) < 1e-9)) continue;
    graph.raw(`<text class="svg-t small" x="${(graph.X(graph.xmin) - 16).toFixed(2)}" y="${(graph.Y(y) + 7).toFixed(2)}" text-anchor="end">${label(String(Math.round(y * 1000) / 1000))}</text>`);
  }
  for (let x = Math.ceil(graph.xmin / xstep) * xstep; x <= graph.xmax + 1e-9; x += xstep) {
    if (skipX.some((skipped) => Math.abs(skipped - x) < 1e-9)) continue;
    graph.raw(`<text class="svg-t small" x="${graph.X(x).toFixed(2)}" y="${bottom.toFixed(2)}" text-anchor="middle">${label(String(Math.round(x * 1000) / 1000))}</text>`);
  }
}

const picture = (window, steps) => plane({ ...window, ...steps, xlabel: 'x', ylabel: 'y', tickLabels: false });

/** Lesson 4: the V, the line under it, and the line that meets the V once and the turned-over part once. */
export const absoluteOfXMinusFive = (x) => Math.abs(x - 5);
export const xMinusFive = (x) => x - 5;
export const steepLine = (x) => 3 * x - 3;

export const FIGURES = {
  // ---- lesson 1: the part of the parabola below the axis is turned over ----
  'graphs-modulus-reciprocal-abs-quadratic': () => {
    const graph = picture({ xmin: -3, xmax: 5, ymin: -8, ymax: 8 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 4 });
    graph.curve(quadraticWithTwoRoots, { cls: 'curve-b', samples: 480 });
    graph.curve(absoluteOfQuadratic, { samples: 480 });
    graph.point(-1, 0, { label: '(-1, 0)', dx: -14, dy: 46, anchor: 'end' });
    graph.point(3, 0, { label: '(3, 0)', dx: 14, dy: 46 });
    graph.point(1, 4, { label: '(1, 4)', dx: 0, dy: -34, anchor: 'middle' });
    graph.point(1, -4, { label: '(1, -4)', dx: 0, dy: 46, anchor: 'middle' });
    graph.point(0, 3, { label: '(0, 3)', dx: -22, dy: -20, anchor: 'end' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-abs-quadratic',
      title: 'The curve y equals the modulus of (x squared minus 2x minus 3), drawn solid, with the parabola y equals x squared minus 2x minus 3 dashed',
      desc: 'A graph with x from minus 3 to 5 and y from minus 8 to 8. The dashed parabola opens upwards, crosses the x-axis at the dots at minus 1, 0 and 3, 0 and has its lowest point at the dot at 1, minus 4, below the axis. The solid curve follows the parabola where it is on or above the axis. Between the two dots the solid curve is the dashed cup turned over: it rises from the dot at minus 1, 0 to a highest point at the dot at 1, 4, crosses the y-axis at the dot at 0, 3, and falls to the dot at 3, 0. The solid curve has a sharp corner at each of the two dots on the axis and is never below the x-axis.',
    });
  },
  // ---- lesson 1: a fraction, with the piece below the axis turned over ----
  'graphs-modulus-reciprocal-abs-fraction': () => {
    const graph = picture({ xmin: -8, xmax: 10, ymin: -6, ymax: 6 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 2, ystep: 2, skipX: [-2] }); // x = -2 is named beside its line
    graph.vline(-2);
    graph.hline(1);
    graph.curve(fractionWithZeroAtFour, { from: -1.9999, to: 4, cls: 'curve-b', samples: 900 });
    graph.curve(absoluteOfFraction, { samples: 900 });
    graph.point(4, 0, { label: '(4, 0)', dx: 14, dy: 46 });
    graph.point(0, 2, { label: '(0, 2)', dx: 22, dy: -22 });
    graph.text(-2.9, -4.6, 'x = -2', { anchor: 'end' });
    graph.text(9.8, 1.9, 'y = 1', { anchor: 'end' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-abs-fraction',
      title: 'The curve y equals the modulus of (x minus 4) over (x plus 2), with its asymptotes x equal to minus 2 and y equal to 1, and the piece of y equals (x minus 4) over (x plus 2) that is turned over dashed',
      desc: 'A graph with x from minus 8 to 10 and y from minus 6 to 6. A dashed vertical line at x equal to minus 2 and a dashed horizontal line at y equal to 1. The solid curve is never below the x-axis. On the left of the vertical line it lies above the horizontal line and climbs steeply beside the vertical line. On the right of the vertical line it comes down from a great height beside the vertical line, crosses the y-axis at the dot at 0, 2, and reaches the x-axis at a sharp corner at the dot at 4, 0. It then rises and flattens out just below the horizontal line. The dashed curve below the x-axis shows the piece that was turned over: it is the mirror image of the solid curve between the vertical line and the corner.',
    });
  },
  // ---- lesson 1: the right-hand half is kept and mirrored ----
  'graphs-modulus-reciprocal-abs-inside': () => {
    const graph = picture({ xmin: -5, xmax: 5, ymin: -6, ymax: 8 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 4 });
    graph.curve(quadraticWithTwoRoots, { from: -2.6, to: 0, cls: 'curve-b', samples: 300 });
    graph.curve(quadraticAtModulusOfX, { samples: 600 });
    graph.point(3, 0, { label: '(3, 0)', dx: 14, dy: 46 });
    graph.point(-3, 0, { label: '(-3, 0)', dx: -14, dy: 46, anchor: 'end' });
    graph.point(0, -3, { label: '-3', dx: 20, dy: -20 }); // the y-intercept: a full pair does not fit between the axis and the curve on a phone
    graph.point(1, -4);
    graph.point(-1, -4);
    return graph.svg({
      id: 'graphs-modulus-reciprocal-abs-inside',
      title: 'The curve y equals x squared minus 2 times the modulus of x, minus 3, which is the right-hand half of y equals x squared minus 2x minus 3 and its mirror image in the y-axis',
      desc: 'A graph with x from minus 5 to 5 and y from minus 6 to 8. The solid curve is symmetrical about the y-axis and looks like the letter W. It crosses the x-axis at the dots at minus 3, 0 and 3, 0, has its two lowest points at the dots at minus 1, minus 4 and 1, minus 4, and has a sharp peak on the y-axis at the dot at 0, minus 3. The short dashed curve on the left shows the left-hand part of y equals x squared minus 2x minus 3, which is thrown away.',
    });
  },
  // ---- question: a parabola on its own (the question asks for the highest point of the modulus graph) ----
  'graphs-modulus-reciprocal-which-parabola': () => {
    const graph = picture({ xmin: -3, xmax: 7, ymin: -12, ymax: 8 }, { xstep: 1, ystep: 3 });
    edgeNumbers(graph, { xstep: 1, ystep: 3, skipY: [-6, 0, 6] }); // -9, -3 and 3: the question reads -9 off this side
    graph.curve(questionParabola, { samples: 480 });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-which-parabola',
      title: 'A parabola that opens upwards, crosses the x-axis twice and has its lowest point below the axis',
      desc: 'A graph with x from minus 3 to 7 and y from minus 12 to 8. A smooth curve shaped like a cup, open upwards. It comes down from the upper left, crosses the x-axis, falls to a lowest point below the axis, rises, crosses the x-axis a second time and climbs towards the upper right.',
    });
  },
  // ---- lesson 2: a straight line and its reciprocal ----
  'graphs-modulus-reciprocal-reciprocal-line': () => {
    const graph = picture({ xmin: -2, xmax: 5, ymin: -5, ymax: 5 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 2, skipX: [-1] });
    graph.vline(1.5);
    graph.curve(straightLineThroughOneAndMinusOne, { cls: 'curve-b' });
    graph.curve(reciprocalOfStraightLine, { from: -2, to: 1.499, samples: 900 });
    graph.curve(reciprocalOfStraightLine, { from: 1.501, to: 5, samples: 900 });
    graph.point(2, 1);
    graph.point(1, -1);
    graph.text(1.75, -4.2, 'x = 1.5', { anchor: 'start' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-reciprocal-line',
      title: 'The curve y equals 1 over (2x minus 3), with the line y equals 2x minus 3 dashed and the vertical asymptote x equal to 1.5',
      desc: 'A graph with x from minus 2 to 5 and y from minus 5 to 5. A dashed line rises steeply from the lower left to the upper right, crossing the x-axis at x equal to 1.5. A dashed vertical line stands at x equal to 1.5. The solid curve has two branches. The left branch is below the x-axis, close to the axis on the far left, and plunges downwards beside the vertical line, passing through the dot at 1, minus 1 where it meets the dashed line. The right branch comes down from a great height beside the vertical line, passes through the dot at 2, 1 where it meets the dashed line, and then runs close to the x-axis, above it.',
    });
  },
  // ---- lesson 2: a parabola with two roots and its reciprocal ----
  'graphs-modulus-reciprocal-reciprocal-quadratic': () => {
    const graph = picture({ xmin: -1, xmax: 7, ymin: -5, ymax: 5 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 2, skipX: [1, 5] }); // 1 and 5 are named beside their asymptotes
    graph.vline(1);
    graph.vline(5);
    graph.curve(quadraticWithRootsOneAndFive, { cls: 'curve-b', samples: 480 });
    graph.curve(reciprocalOfQuadraticWithRoots, { from: -1, to: 0.999, samples: 600 });
    graph.curve(reciprocalOfQuadraticWithRoots, { from: 1.001, to: 4.999, samples: 900 });
    graph.curve(reciprocalOfQuadraticWithRoots, { from: 5.001, to: 7, samples: 600 });
    graph.point(3, -4);
    graph.point(3, -0.25, { label: '(3, -1/4)', dx: 0, dy: 50, anchor: 'middle' });
    graph.text(1.25, 4.1, 'x = 1', { anchor: 'start' });
    graph.text(4.75, 4.1, 'x = 5', { anchor: 'end' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-reciprocal-quadratic',
      title: 'The curve y equals 1 over (x squared minus 6x plus 5), with the parabola y equals x squared minus 6x plus 5 dashed and the vertical asymptotes x equal to 1 and x equal to 5',
      desc: 'A graph with x from minus 1 to 7 and y from minus 5 to 5. The dashed parabola opens upwards and has its lowest point at the dot at 3, minus 4. Two dashed vertical lines stand at x equal to 1 and x equal to 5, where the parabola crosses the x-axis. The solid curve has three pieces. The left piece is above the x-axis and climbs steeply beside the first vertical line. The middle piece is below the x-axis, between the two vertical lines. It plunges downwards beside both of them and has a highest point at the dot at 3, minus one quarter, just below the axis. The right piece comes down from a great height beside the second vertical line and runs close to the x-axis, above it.',
    });
  },
  // ---- lesson 2: a parabola that never reaches the axis, and its reciprocal ----
  'graphs-modulus-reciprocal-reciprocal-no-roots': () => {
    const graph = picture({ xmin: -3, xmax: 5, ymin: -2, ymax: 8 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 2 });
    graph.curve(quadraticWithNoRoots, { cls: 'curve-b', samples: 480 });
    graph.curve(reciprocalOfQuadraticWithNoRoots, { samples: 480 });
    graph.point(1, 4, { label: '(1, 4)', dx: 30, dy: 46 });
    graph.point(1, 0.25, { label: '(1, 1/4)', dx: 22, dy: -24 });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-reciprocal-no-roots',
      title: 'The curve y equals 1 over (x squared minus 2x plus 5), with the parabola y equals x squared minus 2x plus 5 dashed; the parabola never meets the x-axis',
      desc: 'A graph with x from minus 3 to 5 and y from minus 2 to 8. The dashed parabola opens upwards and stays above the x-axis, with its lowest point at the dot at 1, 4. The solid curve is a low smooth hump above the x-axis, with its highest point at the dot at 1, one quarter, and it runs close to the axis on both sides. It has no break and no vertical asymptote.',
    });
  },
  // ---- question: a cubic on its own (the question asks for a value of x where the reciprocal has an asymptote) ----
  'graphs-modulus-reciprocal-which-cubic': () => {
    const graph = picture({ xmin: -4, xmax: 5, ymin: -8, ymax: 8 }, { xstep: 1, ystep: 2 });
    edgeNumbers(graph, { xstep: 1, ystep: 4, skipX: [-3] });
    graph.curve(questionCubic, { samples: 720 });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-which-cubic',
      title: 'A smooth curve with one bend that is a peak and one bend that is a dip, crossing the x-axis three times',
      desc: 'A graph with x from minus 4 to 5 and y from minus 8 to 8. A smooth curve comes up from the lower left, crosses the x-axis, rises to a peak, falls across the x-axis, dips to a lowest point below the axis, then rises and crosses the x-axis a third time on its way to the upper right.',
    });
  },
  // ---- lesson 3: a fraction and its reciprocal ----
  'graphs-modulus-reciprocal-reciprocal-fraction': () => {
    const graph = picture({ xmin: -7, xmax: 9, ymin: -5, ymax: 5 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 2, ystep: 2, skipX: [2] });
    graph.vline(-1);
    graph.vline(3);
    graph.hline(0.5);
    graph.hline(2);
    graph.curve(fractionWithAsymptoteAtMinusOne, { from: -7, to: -1.001, cls: 'curve-b', samples: 900 });
    graph.curve(fractionWithAsymptoteAtMinusOne, { from: -0.999, to: 9, cls: 'curve-b', samples: 900 });
    graph.curve(reciprocalOfFraction, { from: -7, to: 2.999, samples: 900 });
    graph.curve(reciprocalOfFraction, { from: 3.001, to: 9, samples: 900 });
    graph.text(-1.8, -4.4, 'x = -1', { anchor: 'end' });
    graph.text(3.8, -4.4, 'x = 3', { anchor: 'start' });
    graph.text(-5.4, 2.75, 'y = 2', { anchor: 'start' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-reciprocal-fraction',
      title: 'The curve y equals (2x plus 2) over (x minus 3), solid, which is 1 over the dashed curve y equals (x minus 3) over (2x plus 2), with the asymptotes x equal to minus 1, x equal to 3, y equal to 2 and y equal to a half',
      desc: 'A graph with x from minus 7 to 9 and y from minus 5 to 5. Two dashed vertical lines at x equal to minus 1 and x equal to 3, and two dashed horizontal lines at y equal to a half and y equal to 2. The dashed curve has two branches either side of the first vertical line and flattens out at the lower horizontal line. The solid curve has two branches either side of the second vertical line and flattens out at the upper horizontal line. The solid curve crosses the x-axis at x equal to minus 1, where the dashed curve has its vertical asymptote, and the dashed curve crosses the x-axis at x equal to 3, where the solid curve has its vertical asymptote.',
    });
  },
  // ---- lesson 3: a root that is only touched ----
  'graphs-modulus-reciprocal-reciprocal-touching': () => {
    const graph = picture({ xmin: -1, xmax: 5, ymin: -2, ymax: 6 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 2 });
    graph.vline(2);
    graph.curve(perfectSquareRoot, { cls: 'curve-b', samples: 480 });
    graph.curve(reciprocalOfPerfectSquare, { from: -1, to: 1.999, samples: 900 });
    graph.curve(reciprocalOfPerfectSquare, { from: 2.001, to: 5, samples: 900 });
    graph.point(1, 1);
    graph.point(3, 1);
    graph.text(2.25, -1.2, 'x = 2', { anchor: 'start' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-reciprocal-touching',
      title: 'The curve y equals 1 over (x minus 2) squared, with the parabola y equals (x minus 2) squared dashed and the vertical asymptote x equal to 2',
      desc: 'A graph with x from minus 1 to 5 and y from minus 2 to 6. The dashed parabola opens upwards and only touches the x-axis, at x equal to 2. A dashed vertical line stands at x equal to 2. The solid curve has two branches, both above the x-axis. Each climbs steeply beside the vertical line and runs close to the x-axis far away from it. They pass through the dots at 1, 1 and 3, 1, where they meet the parabola.',
    });
  },
  // ---- lesson 4: a V-shaped graph and a line ----
  'graphs-modulus-reciprocal-solve-line': () => {
    const graph = picture({ xmin: -2, xmax: 6, ymin: -2, ymax: 8 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 2 });
    graph.curve(absoluteOfLine, { samples: 480 });
    graph.line(-2, -1, 6, 7, { cls: 'curve-b' });
    graph.point(2 / 3, 5 / 3);
    graph.point(4, 5);
    return graph.svg({
      id: 'graphs-modulus-reciprocal-solve-line',
      title: 'The V-shaped curve y equals the modulus of (2x minus 3) and the line y equals x plus 1, which meet at two points',
      desc: 'A graph with x from minus 2 to 6 and y from minus 2 to 8. The solid V-shaped curve has its corner on the x-axis at x equal to 1.5, a steep falling arm on the left and a steep rising arm on the right. The dashed straight line rises gently from the lower left to the upper right. The line meets the left arm at the dot at two thirds, five thirds, and meets the right arm at the dot at 4, 5. Between the two dots the line is above the V.',
    });
  },
  // ---- lesson 4: the case that gives an answer which does not work ----
  'graphs-modulus-reciprocal-rejected': () => {
    const graph = plane({ width: 540, height: 610, left: 56, right: 40, top: 48, bottom: 62, xmin: -4, xmax: 9, ymin: -9, ymax: 9, xstep: 1, ystep: 1, tickLabels: false });
    numbersAtEdges(graph, { xstep: 2, ystep: 3 });
    graph.curve(xMinusFive, { cls: 'curve-c', from: -4, to: 5 });
    graph.curve(absoluteOfXMinusFive, { samples: 480 });
    graph.line(-2, steepLine(-2), 4, steepLine(4), { cls: 'curve-b' });
    graph.point(2, 3, { label: '(2, 3)', dx: 42, dy: 0 });
    graph.point(-1, -6, { open: true });
    graph.text(-0.8, -3, 'not on', { anchor: 'end' });
    graph.text(-1.2, -4.8, 'the V', { anchor: 'end' });
    graph.text(2.9, -4.4, 'y = x - 5', { anchor: 'start' });
    graph.text(4.8, 7.4, 'y = 3x - 3', { anchor: 'start' });
    graph.text(4.6, 4.9, 'y = |x - 5|', { anchor: 'start' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-rejected',
      title: 'The V-shaped graph y equals the modulus of (x minus 5) and the line y equals 3x minus 3, which meet once',
      desc: 'A graph with x from minus 4 to 9 and y from minus 9 to 9. The solid V has its corner on the x-axis at x equals 5. Below the axis, a dotted line shows the part of y equals x minus 5 that was turned over to make the left arm of the V. The dashed line y equals 3x minus 3 meets the left arm of the V at the dot at 2, 3. It also meets the dotted line, at an open circle at minus 1, minus 6, which is labelled not on the V.',
    });
  },
  // ---- question: a V-shaped graph and a line (the question asks where the V is below the line) ----
  'graphs-modulus-reciprocal-which-values': () => {
    const graph = picture({ xmin: -1, xmax: 9, ymin: -1, ymax: 9 }, { xstep: 1, ystep: 1 });
    edgeNumbers(graph, { xstep: 1, ystep: 2 });
    graph.curve(questionAbsoluteLine, { samples: 480 });
    graph.line(-1, -1, 9, 9, { cls: 'curve-b' });
    return graph.svg({
      id: 'graphs-modulus-reciprocal-which-values',
      title: 'A V-shaped solid curve and a dashed straight line that cross each other',
      desc: 'A graph with x from minus 1 to 9 and y from minus 1 to 9. A solid V-shaped curve with its corner on the x-axis, a steep falling arm on the left and a steep rising arm on the right. A dashed straight line rises from the lower left to the upper right at forty-five degrees. The line crosses the falling arm of the V on the left, passes inside the V, and crosses the rising arm of the V further to the right.',
    });
  },
};
