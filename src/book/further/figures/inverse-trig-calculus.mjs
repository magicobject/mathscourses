// Figures for the Further Pure "Calculus of inverse trig functions" page (src/pages/courses/further-pure/inverse-trig-calculus.html).
//
// The picture is drawn FROM the function it shows: y = arcsin(x) for x from -1 to 1, the two end points (1, pi/2) and (-1, -pi/2), and
// the tangent at the origin, whose gradient is 1 / sqrt(1 - 0) = 1. It carries no question, so its description may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';

/** The derivative of arcsin at x, for x strictly between -1 and 1. */
export const arcsinGradient = (x) => 1 / Math.sqrt(1 - x * x);

/** The two end points of the graph, as [x, y]. */
export const END_POINTS = Object.freeze([[-1, -Math.PI / 2], [1, Math.PI / 2]]);

/** How far either side of the origin the tangent is drawn. */
export const TANGENT_HALF_WIDTH = 0.6;

const piOverTwoLabel = (value) => {
  const halves = Math.round(value / (Math.PI / 2));
  if (halves === 0) return '0';
  return `${halves < 0 ? '-' : ''}${Math.abs(halves) === 1 ? '' : String(Math.abs(halves))}\u03c0/2`;
};

export const FIGURES = {
  // ---- lesson 1: the graph of arcsin, steepening towards its ends ----
  'inverse-trig-calculus-arcsin-graph': () => {
    const graph = plane({ xmin: -1.5, xmax: 1.5, ymin: -2, ymax: 2, xstep: 0.5, ystep: Math.PI / 2, xlabel: 'x', ylabel: 'y', ytickFormat: piOverTwoLabel });
    graph.curve(Math.asin, { from: -1, to: 1 });
    graph.tangent(Math.asin, 0, { span: TANGENT_HALF_WIDTH });
    graph.point(-1, -Math.PI / 2, { label: '(-1, -\u03c0/2)', dx: 12, dy: 24 });
    graph.point(1, Math.PI / 2, { label: '(1, \u03c0/2)', dx: -12, anchor: 'end' });
    return graph.svg({
      id: 'inverse-trig-calculus-arcsin-graph',
      title: 'The graph of y equals arcsin x for x from minus 1 to 1, with its tangent at the origin',
      desc: 'A graph with x along the bottom, from minus 1.5 to 1.5, and y up the side, from minus 2 to 2, marked in halves of pi. The curve rises from the point minus 1, minus pi over 2, through the origin, to the point 1, pi over 2. It is steep near both ends and flatter in the middle. A tangent line through the origin has gradient 1. Near each end point the curve is almost vertical.',
    });
  },
};
