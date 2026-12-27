// Figures for the Further Pure "Taylor series and limits" page (src/pages/courses/further-pure/taylor-series-limits.html).
//
// The one figure is a lesson picture, so it may give the numbers. It shows y = ln x with its Taylor polynomials about x = 1
// of degree 1 (the tangent) and degree 3. test-unit/further-taylor-series-limits.test.mjs checks that each polynomial really
// is the Taylor polynomial of ln x about 1, by measuring the derivatives of ln x numerically, and that the picture is accurate
// near x = 1 and drifts away further out.
import { plane } from '../../alevel/figure-lib.mjs';
import { numbersAtEdges } from '../graph-marks.mjs';

export const lnCurve = (x) => Math.log(x);
/** The tangent to y = ln x at x = 1: the degree 1 Taylor polynomial. */
export const lnDegreeOne = (x) => x - 1;
/** The degree 3 Taylor polynomial of ln x about x = 1. */
export const lnDegreeThree = (x) => (x - 1) - ((x - 1) ** 2) / 2 + ((x - 1) ** 3) / 3;

// ---- lesson 4: two functions that are 0 at 0, and their tangents there ----
export const exponentialLessOne = (x) => Math.exp(2 * x) - 1;
export const sineThree = (x) => Math.sin(3 * x);
/** The curves and their tangents at 0, each drawn from -END to END. */
export const END = 0.65;

export const FIGURES = {
  // ---- lesson 1: ln x and two Taylor polynomials about x = 1 ----
  'taylor-series-limits-ln': () => {
    const graph = plane({ xmin: -0.5, xmax: 3, ymin: -2.5, ymax: 1.5, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: 'y', tickLabels: false });
    numbersAtEdges(graph, { xstep: 1, ystep: 1 });
    graph.curve(lnCurve, { from: 0.12, to: 3 });
    graph.curve(lnDegreeOne, { cls: 'curve-c', from: -0.5, to: 2.5 });
    graph.curve(lnDegreeThree, { cls: 'curve-b', from: 0.12, to: 3 });
    graph.point(1, 0, { label: '(1, 0)', dx: 14, dy: 42 });
    graph.text(1.62, -0.6, 'solid: y = ln x', { anchor: 'start' });
    graph.text(1.62, -1.15, 'dashed: degree 3', { anchor: 'start' });
    graph.text(1.62, -1.7, 'dotted: degree 1', { anchor: 'start' });
    return graph.svg({
      id: 'taylor-series-limits-ln',
      title: 'The graph of y equals ln x with its Taylor polynomials of degree 1 and degree 3 about x equals 1',
      desc: 'A graph with x from minus a half to 3 and y from minus 2.5 to 1.5. The solid curve y equals ln x rises through the dot at 1, 0 and flattens out to the right, bending downwards all the way. The dotted straight line, the degree 1 polynomial, touches the curve at that dot and lies above it everywhere else. The dashed curve, the degree 3 polynomial, also touches the curve at the dot and stays very close to it on both sides, but it too lies above the solid curve on both sides, and the gap grows the further away from the dot you look, most of all on the left where the solid curve falls steeply.',
    });
  },

  'taylor-series-limits-slopes': () => {
    const graph = plane({ xmin: -0.75, xmax: 1.45, ymin: -2.1, ymax: 2.9, width: 540, height: 620, left: 20, right: 20, top: 40, bottom: 30, grid: false, ticks: false, axes: false });
    graph.line(-0.75, 0, 0.8, 0, { cls: 'axis' });
    graph.line(0, -2.1, 0, 2.7, { cls: 'axis' });
    graph.text(0.8, 0, 'x', { cls: 'alt', anchor: 'start', dx: 10, dy: 8 });
    graph.text(0, 2.7, 'y', { cls: 'alt', dy: -12 });
    for (const slope of [2, 3]) graph.line(-END, -slope * END, END, slope * END, { cls: 'guide' });
    graph.curve(exponentialLessOne, { from: -END, to: END });
    graph.curve(sineThree, { from: -END, to: END, cls: 'curve-c' });
    graph.point(0, 0);
    for (const [y, words] of [[exponentialLessOne(END), 'y = e\u00b2\u02e3 \u2212 1'], [3 * END, 'y = 3x'], [2 * END, 'y = 2x'], [sineThree(END), 'y = sin 3x']]) graph.text(END, y, words, { anchor: 'start', dx: 14, dy: words === 'y = sin 3x' ? 18 : 6 });
    return graph.svg({
      id: 'taylor-series-limits-slopes',
      title: 'The curves y = e to the 2x minus 1 and y = sin 3x through the origin, with their tangents y = 2x and y = 3x',
      desc: 'Both curves pass through the origin, marked with a dot. The solid curve y equals e to the 2x minus 1 bends upwards. The dotted curve y equals sin 3x bends over towards level at each end. Two dashed straight lines through the origin are their tangents there: y equals 2x touches the first curve and the steeper line y equals 3x touches the second. Very close to the origin each curve can hardly be told from its tangent.',
    });
  },
};
