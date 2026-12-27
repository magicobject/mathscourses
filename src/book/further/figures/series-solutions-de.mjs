// Figures for the Further Pure "Series solutions and substitutions" page
// (src/pages/courses/further-pure/series-solutions-de.html).
//
// One lesson picture, drawn from the worked example of lesson 1: the solution of y' = x + y^2 with y(0) = 1, and the polynomials made
// from the first three and the first five terms of its Taylor series. The solution has no formula, so its curve is a Runge-Kutta
// solution of the equation (test-unit/further-series-solutions-de.test.mjs checks it against an independent, much finer solution);
// the two polynomials are written from the coefficients that the test recomputes with exact fractions.
import { plane } from '../../alevel/figure-lib.mjs';
import { yNameBesideAxis } from '../graph-marks.mjs';

/** The Taylor polynomials of the solution of y' = x + y^2, y(0) = 1: the series 1 + x + 3/2 x^2 + 4/3 x^3 + 17/12 x^4. */
export const threeTerms = (x) => 1 + x + 1.5 * x * x;
export const fiveTerms = (x) => 1 + x + 1.5 * x * x + (4 / 3) * x ** 3 + (17 / 12) * x ** 4;

const STEP = 1e-4;
const LAST_X = 0.82;
const slope = (x, y) => x + y * y;
const SOLUTION_TABLE = (() => {
  const values = [1];
  let y = 1;
  for (let index = 0; index * STEP < LAST_X; index += 1) {
    const x = index * STEP;
    const first = slope(x, y);
    const second = slope(x + STEP / 2, y + (STEP * first) / 2);
    const third = slope(x + STEP / 2, y + (STEP * second) / 2);
    const fourth = slope(x + STEP, y + STEP * third);
    y += (STEP * (first + 2 * second + 2 * third + fourth)) / 6;
    values.push(y);
  }
  return values;
})();
/** The solution of y' = x + y^2 with y(0) = 1, read from a Runge-Kutta table with step 0.0001 (linear between the table's points). */
export const solution = (x) => {
  const position = Math.min(Math.max(x, 0), LAST_X) / STEP;
  const below = Math.floor(position);
  const above = Math.min(below + 1, SOLUTION_TABLE.length - 1);
  return SOLUTION_TABLE[below] + (position - below) * (SOLUTION_TABLE[above] - SOLUTION_TABLE[below]);
};

export const FIGURES = {
  // ---- lesson 1: the series polynomials against the solution ----
  'series-solutions-de-curves': () => {
    const graph = plane({ xmin: -0.1, xmax: 0.9, ymin: -0.5, ymax: 6, xstep: 0.2, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.curve(solution, { from: 0, to: 0.8 });
    graph.curve(threeTerms, { cls: 'curve-b', from: 0, to: 0.8 });
    graph.curve(fiveTerms, { cls: 'curve-c', from: 0, to: 0.8 });
    graph.point(0, 1, { label: '(0, 1)', dx: 14, dy: 42 });
    graph.text(0.03, 5.5, 'solid: the solution', { anchor: 'start' });
    graph.text(0.03, 4.6, 'dotted: five terms', { anchor: 'start' });
    graph.text(0.03, 3.7, 'dashed: three terms', { anchor: 'start' });
    return yNameBesideAxis(graph.svg({
      id: 'series-solutions-de-curves',
      title: 'The solution of y prime equals x plus y squared with y equal to 1 at x equal to 0, and two polynomials from its Taylor series',
      desc: 'A graph with x from minus 0.1 to 0.9 and y from minus a half to 6. Three curves start together at the dot at 0, 1 and rise to the right. The solid curve is the solution, and it climbs faster and faster, reaching about 5.5 near x equal to 0.75. The dashed curve, made from three terms of the series, rises more slowly: by x equal to 0.6 it is at about 2.1 while the solution is near 3. The dotted curve, made from five terms, stays close to the solution for longer, but it also falls below it, ending at about 4 when x is 0.8. The solid curve leaves the top of the graph at about x equal to 0.77.',
    }));
  },
};
