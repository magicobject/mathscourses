// Figures for the Further Pure "Further numerical methods" page (src/pages/courses/further-pure/further-numerical-methods.html).
//
// Both are lesson pictures, so they may give the numbers. Every number is computed here from the function that defines the picture, and
// test-unit/further-numerical-methods.test.mjs draws the same pictures' numbers again from its own formulas.
//   1. The mid-ordinate rule: y = 1/x from 1 to 3 in four strips, each rectangle as tall as the curve at the middle of its strip.
//   2. Euler's method for y' = y, y(0) = 1, with h = 0.5: five points joined by straight pieces, above the dashed curve y = e^x.
import { plane } from '../../alevel/figure-lib.mjs';

const reciprocal = (x) => 1 / x;
/** The four strips of the mid-ordinate figure: [start, end, height at the middle]. */
export const MID_STRIPS = [1, 1.5, 2, 2.5].map((start) => [start, start + 0.5, reciprocal(start + 0.25)]);
/** The five points of Euler's method for y' = y from (0, 1) with h = 0.5. */
export const EULER_POINTS = Array.from({ length: 5 }, (_, step) => [0.5 * step, 1.5 ** step]);

export const FIGURES = {
  // ---- lesson 1: the mid-ordinate rule ----
  'further-numerical-methods-midordinate': () => {
    const graph = plane({ xmin: 0, xmax: 3.75, ymin: 0, ymax: 1.2, xstep: 0.5, ystep: 0.2, xlabel: 'x', ylabel: 'y' });
    for (const [start, end, height] of MID_STRIPS) {
      graph.shade(() => height, () => 0, start, end);
      graph.line(start, 0, start, height, { cls: 'line' });
      graph.line(start, height, end, height, { cls: 'line' });
      graph.line(end, 0, end, height, { cls: 'line' });
    }
    graph.curve(reciprocal, { from: 0.86, to: 3.4 });
    graph.text(1.75, 1.05, 'heights at the middles', { anchor: 'start' });
    return graph.svg({
      id: 'further-numerical-methods-midordinate',
      title: 'The curve y equals 1 over x from x equals 1 to 3, with four rectangles under it, each as tall as the curve at the middle of its strip',
      desc: 'A graph with x from 0 to 3.75 and y from 0 to 1.2. A curve falls from the top left, from height 1 at x equals 1 to height one third at x equals 3. Four shaded rectangles of width a half stand on the x-axis between 1 and 3. The top of each rectangle is flat, at the height of the curve above the middle of its strip, so the curve is above the rectangle at the left end of each strip and below it at the right end.',
    });
  },
  // ---- lesson 3: Euler's method ----
  'further-numerical-methods-euler': () => {
    const graph = plane({ xmin: -0.25, xmax: 2.75, ymin: 0, ymax: 8, xstep: 0.5, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.curve(Math.exp, { cls: 'curve-b', from: 0, to: 2.08 });
    EULER_POINTS.slice(1).forEach(([x, y], index) => graph.line(EULER_POINTS[index][0], EULER_POINTS[index][1], x, y, { cls: 'curve' }));
    for (const [x, y] of EULER_POINTS) graph.point(x, y);
    graph.text(0.15, 6.4, 'dashed: exact', { anchor: 'start' });
    graph.text(1.25, 1.0, 'solid: Euler', { anchor: 'start' });
    return graph.svg({
      id: 'further-numerical-methods-euler',
      title: 'Euler steps of length a half for the equation dy by dx equals y, starting at the point 0, 1, drawn under the exact curve y equals e to the x',
      desc: 'A graph with x from minus a quarter to 2.75 and y from 0 to 8. A dashed curve, y equals e to the x, starts at the dot at 0, 1 and rises steeply, reaching about 7.4 at x equals 2. A solid zigzag of five dots joined by straight pieces starts at the same dot and rises more slowly, through 1.5, 2.25 and 3.4 to a last dot at 2, 5.06. Each straight piece is steeper than the one before, but the zigzag stays below the dashed curve, and the gap between them grows from left to right.',
    });
  },
};
