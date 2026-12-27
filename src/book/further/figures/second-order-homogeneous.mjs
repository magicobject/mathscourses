// Figures for the Further Pure "Second-order equations: the auxiliary equation" page
// (src/pages/courses/further-pure/second-order-homogeneous.html).
//
// Every curve is a solution that test-unit/further-second-order-homogeneous.test.mjs checks against its differential equation
// numerically (the second derivative found by a central difference), so a wrong curve could not agree with the equation it is
// drawn for. The first three are lesson pictures and may give the numbers; the fourth belongs to a question, so its title and
// description say what the curve does and never what the answer is.
//   1. y'' + 3y' + 2y = 0 (roots -1 and -2): two solutions through (0, 2), one never crossing the axis and one crossing once.
//   2. y'' + 4y' + 4y = 0 (repeated root -2): the solutions (1 + 3x)e^(-2x) and (1 - 3x)e^(-2x).
//   3. y'' + 2y' + 5y = 0 (roots -1 +/- 2i): the solution e^(-x) cos 2x inside its envelope, the curves y = +/- e^(-x).
//   4. A solution y = 2e^(-0.4x) sin 3x of y'' + 0.8y' + 9.16y = 0 (roots -0.4 +/- 3i), with its first two crossings marked.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

/** A solution of y'' + 3y' + 2y = 0 that stays above the x-axis for x > 0: it starts at (0, 2). */
export const realRootsStaying = (x) => 4 * Math.exp(-x) - 2 * Math.exp(-2 * x);
/** A solution of y'' + 3y' + 2y = 0 that also starts at (0, 2) and crosses the x-axis once, at x = ln 3. */
export const realRootsCrossing = (x) => -Math.exp(-x) + 3 * Math.exp(-2 * x);
/** The x-value where realRootsCrossing is zero. */
export const REAL_ROOTS_CROSSING_X = Math.log(3);

/** The solutions (1 + 3x)e^(-2x) and (1 - 3x)e^(-2x) of y'' + 4y' + 4y = 0. */
export const repeatedRootRising = (x) => (1 + 3 * x) * Math.exp(-2 * x);
export const repeatedRootCrossing = (x) => (1 - 3 * x) * Math.exp(-2 * x);
/** The x-value where repeatedRootCrossing is zero. */
export const REPEATED_ROOT_CROSSING_X = 1 / 3;

/** The solution e^(-x) cos 2x of y'' + 2y' + 5y = 0, and the envelope e^(-x) that holds it in. */
export const complexRootsSolution = (x) => Math.exp(-x) * Math.cos(2 * x);
export const complexRootsEnvelope = (x) => Math.exp(-x);

/** The solution e^x cos 2x of y'' - 2y' + 5y = 0, its envelope e^x, and the solution cos 3x of y'' + 9y = 0. */
export const growingSolution = (x) => Math.exp(x) * Math.cos(2 * x);
export const growingEnvelope = (x) => Math.exp(x);
export const steadySwing = (x) => Math.cos(3 * x);

/** The solution 2e^(-0.4x) sin 3x of y'' + 0.8y' + 9.16y = 0, which crosses the x-axis at pi/3 and 2pi/3. */
export const crossingsSolution = (x) => 2 * Math.exp(-0.4 * x) * Math.sin(3 * x);
export const CROSSING_XS = [Math.PI / 3, (2 * Math.PI) / 3];

export const FIGURES = {
  // ---- lesson 5: two different real roots, both negative ----
  'second-order-homogeneous-real-roots': () => {
    const graph = plane({ xmin: -0.5, xmax: 4, ymin: -1, ymax: 3, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.curve(realRootsStaying, { from: 0, to: 4 });
    graph.curve(realRootsCrossing, { cls: 'curve-b', from: 0, to: 4 });
    graph.point(0, 2, { label: '(0, 2)', dx: 14, dy: -10 });
    graph.point(REAL_ROOTS_CROSSING_X, 0, { label: '(1.10, 0)', dx: 12, dy: -14 });
    graph.text(1.4, 1.4, 'A = 4, B = -2', { anchor: 'start' });
    graph.text(2.1, -0.55, 'A = -1, B = 3', { anchor: 'start' });
    return graph.svg({
      id: 'second-order-homogeneous-real-roots',
      title: 'Two solutions of the equation y double-prime plus 3y-prime plus 2y equals 0, both starting at the point 0, 2 and tending to 0',
      desc: 'A graph with x from minus a half to 4 and y from minus 1 to 3. Two curves of the form y equals A times e to the minus x plus B times e to the minus 2x both start at the dot at 0, 2. The solid curve, with A equal to 4 and B equal to minus 2, falls steadily towards the x-axis and stays above it. The dashed curve, with A equal to minus 1 and B equal to 3, falls more steeply, crosses the x-axis once at the dot at 1.10, 0, dips a little below it, and then rises back towards the axis. Both curves get closer and closer to y equals 0.',
    });
  },
  // ---- lesson 5: a repeated root ----
  'second-order-homogeneous-repeated-root': () => {
    const graph = plane({ xmin: -0.5, xmax: 4, ymin: -1, ymax: 2, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.curve(repeatedRootRising, { from: 0, to: 4 });
    graph.curve(repeatedRootCrossing, { cls: 'curve-b', from: 0, to: 4 });
    graph.point(0, 1, { label: '(0, 1)', dx: 14, dy: -40 });
    graph.point(REPEATED_ROOT_CROSSING_X, 0, { label: '(0.33, 0)', dx: 12, dy: -14 });
    graph.text(1.0, 0.95, 'A = 1, B = 3', { anchor: 'start' });
    graph.text(1.6, -0.45, 'A = 1, B = -3', { anchor: 'start' });
    return graph.svg({
      id: 'second-order-homogeneous-repeated-root',
      title: 'Two solutions of the equation y double-prime plus 4y-prime plus 4y equals 0, with a repeated root, both starting at the point 0, 1',
      desc: 'A graph with x from minus a half to 4 and y from minus 1 to 2. Two curves of the form y equals A plus Bx, all times e to the minus 2x, both start at the dot at 0, 1. The solid curve, with A equal to 1 and B equal to 3, rises to a low peak a little above 1 near x equal to a sixth, and then falls towards the x-axis without crossing it. The dashed curve, with A equal to 1 and B equal to minus 3, falls through the dot at 0.33, 0, dips below the axis to a shallow minimum, and then rises back towards the axis. Both curves get closer and closer to y equals 0.',
    });
  },
  // ---- lesson 5: complex roots, oscillating inside an envelope ----
  'second-order-homogeneous-complex-roots': () => {
    const graph = plane({ xmin: -0.5, xmax: 5, ymin: -1.5, ymax: 1.5, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.curve(complexRootsEnvelope, { cls: 'curve-c', from: 0, to: 5 });
    graph.curve((x) => -complexRootsEnvelope(x), { cls: 'curve-c', from: 0, to: 5 });
    graph.curve(complexRootsSolution, { from: 0, to: 5 });
    graph.point(0, 1, { label: '(0, 1)', dx: 14, dy: -10 });
    graph.text(2.4, 1.1, 'y = e^(-x) cos 2x', { anchor: 'start' });
    return graph.svg({
      id: 'second-order-homogeneous-complex-roots',
      title: 'The solution y equals e to the minus x times cos 2x of the equation y double-prime plus 2y-prime plus 5y equals 0, between the curves y equals plus and minus e to the minus x',
      desc: 'A graph with x from minus a half to 5 and y from minus 1.5 to 1.5. Two dotted curves, y equals e to the minus x above the axis and y equals minus e to the minus x below it, start at 1 and minus 1 and close in on the x-axis. The solid curve starts at the dot at 0, 1, and oscillates up and down about the x-axis, touching each dotted curve in turn, with its swings shrinking towards zero. It crosses the axis every half of pi, which is about 1.57.',
    });
  },
  // ---- lesson 5: p > 0, the swings grow ----
  'second-order-homogeneous-growing': () => {
    const graph = plane({ xmin: -0.3, xmax: 3.6, ymin: -28, ymax: 28, width: 520, height: 500, left: 20, right: 40, top: 48, bottom: 24, grid: false, ticks: false });
    for (const sign of [1, -1]) graph.curve((x) => sign * growingEnvelope(x), { cls: 'curve-c', from: 0, to: 3.3 });
    graph.curve(growingSolution, { from: 0, to: 3.3 });
    graph.point(0, 1);
    graph.text(0.2, 22, 'y = e\u02e3 cos 2x', { anchor: 'start' });
    return graph.svg({
      id: 'second-order-homogeneous-growing',
      title: 'The solution y equals e to the x times cos 2x, swinging more and more between the curves y equals plus and minus e to the x',
      desc: 'Axes x and y without scale numbers. Two dotted curves, one above the x-axis and one below it, move apart from the axis to the right. A solid curve starts at a dot on the positive y-axis and swings between them, further from the axis on each swing.',
    });
  },
  // ---- lesson 5: p = 0, the swings stay the same ----
  'second-order-homogeneous-no-real-part': () => {
    const graph = plane({ xmin: -0.4, xmax: 4.6, ymin: -2, ymax: 2.2, width: 520, height: 420, left: 20, right: 40, top: 48, bottom: 24, grid: false, ticks: false });
    for (const height of [1, -1]) graph.line(0, height, 4.2, height, { cls: 'guide-dot' });
    graph.curve(steadySwing, { from: 0, to: 4.2 });
    graph.point(0, 1);
    graph.text(0, 1, '1', { anchor: 'end', dx: -12, dy: 8 });
    graph.text(0, -1, '\u22121', { anchor: 'end', dx: -12, dy: 8 });
    graph.text(1, 1.55, 'y = cos 3x', { anchor: 'start' });
    return graph.svg({
      id: 'second-order-homogeneous-no-real-part',
      title: 'The solution y equals cos 3x, swinging between 1 and minus 1',
      desc: 'Axes x and y. Two dotted level lines are at y equals 1 and y equals minus 1. A solid curve starts at a dot at height 1 on the y-axis and swings between the two lines, reaching each of them on every swing.',
    });
  },
  // ---- lesson 5, question: how far apart are two crossings? (no value of q is given anywhere in the picture) ----
  'second-order-homogeneous-crossings': () => {
    const graph = plane({ xmin: -0.5, xmax: 3.5, ymin: -2.2, ymax: 2.2, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.curve(crossingsSolution, { from: 0, to: 3.5 });
    graph.point(CROSSING_XS[0], 0, { label: 'x = 1.05', dx: 12, dy: -16 });
    graph.point(CROSSING_XS[1], 0, { label: 'x = 2.09', dx: 12, dy: 46 });
    return graph.svg({
      id: 'second-order-homogeneous-crossings',
      title: 'A curve that oscillates with falling height and crosses the x-axis at x equal to 1.05 and again at x equal to 2.09',
      desc: 'A graph with x from minus a half to 3.5 and y from minus 2.2 to 2.2. A curve starts at the origin, rises to a peak above 1.5, and falls back through the first dot on the x-axis, labelled x equals 1.05. It dips to a trough below the axis, then rises through the second dot, labelled x equals 2.09, and climbs to a smaller peak before falling again. Each swing is smaller than the one before.',
    });
  },
};
