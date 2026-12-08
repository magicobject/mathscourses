// Figures for the Further Pure "Taylor series and limits" page (src/pages/courses/further-pure/taylor-series-limits.html).
//
// The one figure is a lesson picture, so it may give the numbers. It shows y = ln x with its Taylor polynomials about x = 1
// of degree 1 (the tangent) and degree 3. test-unit/further-taylor-series-limits.test.mjs checks that each polynomial really
// is the Taylor polynomial of ln x about 1, by measuring the derivatives of ln x numerically, and that the picture is accurate
// near x = 1 and drifts away further out.
import { plane } from '../../alevel/figure-lib.mjs';

export const lnCurve = (x) => Math.log(x);
/** The tangent to y = ln x at x = 1: the degree 1 Taylor polynomial. */
export const lnDegreeOne = (x) => x - 1;
/** The degree 3 Taylor polynomial of ln x about x = 1. */
export const lnDegreeThree = (x) => (x - 1) - ((x - 1) ** 2) / 2 + ((x - 1) ** 3) / 3;

export const FIGURES = {
  // ---- lesson 1: ln x and two Taylor polynomials about x = 1 ----
  'taylor-series-limits-ln': () => {
    const graph = plane({ xmin: -0.5, xmax: 3, ymin: -2.5, ymax: 1.5, xstep: 0.5, ystep: 0.5, xlabel: 'x', ylabel: 'y' });
    graph.curve(lnCurve, { from: 0.12, to: 3 });
    graph.curve(lnDegreeOne, { cls: 'curve-c', from: -0.5, to: 2.5 });
    graph.curve(lnDegreeThree, { cls: 'curve-b', from: 0.12, to: 3 });
    graph.point(1, 0, { label: '(1, 0)', dx: 14, dy: 22 });
    graph.text(1.55, 0.22, 'solid: y = ln x', { anchor: 'start' });
    graph.text(1.55, 0.02, 'dashed: degree 3', { anchor: 'start' });
    graph.text(1.55, -0.18, 'dotted: degree 1', { anchor: 'start' });
    return graph.svg({
      id: 'taylor-series-limits-ln',
      title: 'The graph of y equals ln x with its Taylor polynomials of degree 1 and degree 3 about x equals 1',
      desc: 'A graph with x from minus a half to 3 and y from minus 2.5 to 1.5. The solid curve y equals ln x rises through the dot at 1, 0 and flattens out to the right, bending downwards all the way. The dotted straight line, the degree 1 polynomial, touches the curve at that dot and lies above it everywhere else. The dashed curve, the degree 3 polynomial, also touches the curve at the dot and stays very close to it on both sides, but it too lies above the solid curve on both sides, and the gap grows the further away from the dot you look, most of all on the left where the solid curve falls steeply.',
    });
  },
};
