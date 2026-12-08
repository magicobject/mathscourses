// Figures for the Further Pure "Inverse hyperbolic functions" page (src/pages/courses/further-pure/inverse-hyperbolic.html).
//
// Both pictures are lesson pictures and carry no question, so their descriptions may give the numbers. They are drawn from the
// logarithm forms the page derives; test-unit/further-inverse-hyperbolic.test.mjs checks the curves against inverses found by
// searching for the input of sinh, cosh and tanh built from e^x, so a wrong form could not agree with itself.
//   1. y = sinh(x) and y = arsinh(x), with the line y = x between them and one pair of dots that swap their coordinates.
//   2. y = arcosh(x) from (1, 0), the dotted mirror-image branch that is not part of arcosh, and y = artanh(x) between x = -1 and x = 1.
import { plane } from '../../alevel/figure-lib.mjs';

export const sinh = (x) => (Math.exp(x) - Math.exp(-x)) / 2;
export const arsinh = (x) => Math.log(x + Math.sqrt(x * x + 1));
export const arcosh = (x) => Math.log(x + Math.sqrt(x * x - 1));
export const artanh = (x) => 0.5 * Math.log((1 + x) / (1 - x));

/** The marked pair of dots in the first picture: sinh(ln 2) is 3/4, so (ln 2, 3/4) is on sinh and (3/4, ln 2) is on arsinh. */
export const MARKED_INPUT = Math.LN2;
export const MARKED_OUTPUT = 3 / 4;

export const FIGURES = {
  // ---- lesson 1: an inverse is the reflection in y = x ----
  'inverse-hyperbolic-arsinh-graph': () => {
    const graph = plane({ xmin: -4, xmax: 4, ymin: -4, ymax: 4, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.straight(1, 0, { cls: 'guide' });
    graph.curve(sinh, { cls: 'curve-b' });
    graph.curve(arsinh);
    graph.point(MARKED_INPUT, MARKED_OUTPUT);
    graph.point(MARKED_OUTPUT, MARKED_INPUT);
    graph.text(-3.9, -2.2, 'y = sinh x', { anchor: 'start' });
    graph.text(2, 0.5, 'y = sinh^-1 x', { anchor: 'start' });
    graph.text(-3.9, -3.1, 'y = x', { anchor: 'start' });
    return graph.svg({
      id: 'inverse-hyperbolic-arsinh-graph',
      title: 'The graphs of y equals sinh x and y equals inverse sinh x, with the line y equals x between them',
      desc: 'A graph with both axes from minus 4 to 4. The sinh curve is a dashed S shape through the origin that climbs steeply on the right and falls steeply on the left. The inverse sinh curve is a solid S shape through the origin that rises slowly: it is the mirror image of the sinh curve in the dotted line y equals x. Two dots are marked, one on each curve, where the first dot at x equals ln 2 and y equals 3 over 4 on the sinh curve swaps its coordinates with the second dot on the inverse sinh curve.',
    });
  },
  // ---- lesson 3: arcosh and artanh ----
  'inverse-hyperbolic-arcosh-artanh-graph': () => {
    const graph = plane({ xmin: -3, xmax: 3, ymin: -3, ymax: 3, xstep: 1, ystep: 1, xlabel: 'x', ylabel: 'y' });
    graph.vline(1);
    graph.vline(-1);
    graph.curve((x) => -arcosh(x), { cls: 'curve-c', from: 1, to: 3 });
    graph.curve(arcosh, { from: 1, to: 3 });
    graph.curve(artanh, { cls: 'curve-b', from: -0.9999, to: 0.9999 });
    graph.point(1, 0, { label: '(1, 0)', dx: 16, dy: -14 });
    graph.text(1.7, 2.3, 'y = cosh^-1 x', { anchor: 'start' });
    graph.text(1.7, -2.1, 'y = -cosh^-1 x', { anchor: 'start' });
    graph.text(-2.9, 1.2, 'y = tanh^-1 x', { anchor: 'start' });
    graph.text(1.05, 2.7, 'x = 1', { anchor: 'start' });
    graph.text(-1.05, 2.7, 'x = -1', { anchor: 'end' });
    return graph.svg({
      id: 'inverse-hyperbolic-arcosh-artanh-graph',
      title: 'The graphs of y equals inverse cosh x and y equals inverse tanh x, with the lines x equals 1 and x equals minus 1',
      desc: 'A graph with both axes from minus 3 to 3 and two vertical dashed lines at x equals minus 1 and x equals 1. The inverse cosh curve is solid. It starts at the dot at 1, 0, leaves the x-axis steeply and then rises more slowly to the right. A dotted curve below it, the mirror image in the x-axis, is not part of inverse cosh. The inverse tanh curve is dashed. It lies between the two vertical lines, passes through the origin, rises steeply as it nears x equals 1 and falls steeply as it nears x equals minus 1, without reaching either line.',
    });
  },
};
