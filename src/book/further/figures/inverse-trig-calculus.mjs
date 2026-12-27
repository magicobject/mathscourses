// Figures for the Further Pure "Calculus of inverse trig functions" page (src/pages/courses/further-pure/inverse-trig-calculus.html).
//
// The picture is drawn FROM the function it shows: y = arcsin(x) for x from -1 to 1, the two end points (1, pi/2) and (-1, -pi/2), and
// the tangent at the origin, whose gradient is 1 / sqrt(1 - 0) = 1. It carries no question, so its description may give the numbers.
import { plane } from '../../alevel/figure-lib.mjs';
import { moveOriginName, ticksWithout, withoutEmptyText } from '../graph-marks.mjs';
import { rightTriangle } from '../figure-lib.mjs';

/** The derivative of arcsin at x, for x strictly between -1 and 1. */
export const arcsinGradient = (x) => 1 / Math.sqrt(1 - x * x);

/** The two end points of the graph, as [x, y]. */
export const END_POINTS = Object.freeze([[-1, -Math.PI / 2], [1, Math.PI / 2]]);

/** x as a fraction of a in the two substitution triangles of lesson 5. */
export const SUBSTITUTIONS = Object.freeze({ sine: 0.6, tan: 0.75 });

/** How far either side of the origin the tangent is drawn. */
export const TANGENT_HALF_WIDTH = 0.6;

const piOverTwoLabel = (value) => {
  const halves = Math.round(value / (Math.PI / 2));
  if (halves === 0) return '0';
  return `${halves < 0 ? '-' : ''}${Math.abs(halves) === 1 ? '' : String(Math.abs(halves))}\u03c0/2`;
};

/** The shapes of the two triangles (the letter x stands for any length that makes the triangle). */
export const TRIANGLES = Object.freeze({ complement: Object.freeze({ across: 4, up: 3 }), reciprocal: Object.freeze({ across: 4, up: 3 }) });

export const FIGURES = {
  // ---- lesson 1: the graph of arcsin, steepening towards its ends ----
  'inverse-trig-calculus-arcsin-graph': () => {
    const graph = plane({ xmin: -1.5, xmax: 1.5, ymin: -2, ymax: 2, xstep: 0.5, ystep: Math.PI / 2, xlabel: 'x', ylabel: 'y', xtickFormat: ticksWithout(-0.5, 0.5), ytickFormat: (value) => (value < -1 ? '' : piOverTwoLabel(value)) });
    graph.curve(Math.asin, { from: -1, to: 1 });
    graph.tangent(Math.asin, 0, { span: TANGENT_HALF_WIDTH });
    graph.point(-1, -Math.PI / 2, { label: '(-1, -\u03c0/2)', dx: 12, dy: 24 });
    graph.point(1, Math.PI / 2, { label: '(1, \u03c0/2)', dx: -12, anchor: 'end' });
    const picture = graph.svg({
      id: 'inverse-trig-calculus-arcsin-graph',
      title: 'The graph of y equals arcsin x for x from minus 1 to 1, with its tangent at the origin',
      desc: 'A graph with x along the bottom, from minus 1.5 to 1.5, and y up the side, from minus 2 to 2, marked in halves of pi. The curve rises from the point minus 1, minus pi over 2, through the origin, to the point 1, pi over 2. It is steep near both ends and flatter in the middle. A tangent line through the origin has gradient 1. Near each end point the curve is almost vertical.',
    });
    return moveOriginName(withoutEmptyText(picture), { dx: 36, dy: 8 });
  },

  // ---- lesson 1: the two triangles the text describes ----
  'inverse-trig-calculus-complement': () => rightTriangle({
    id: 'inverse-trig-calculus-complement', across: TRIANGLES.complement.across, up: TRIANGLES.complement.up,
    sides: { across: '', up: 'x', slope: '1' }, angles: { a: 'arcsin x', c: 'arccos x' }, reach: { a: 180, c: 140 },
    title: 'A right-angled triangle with longest side 1 and one side x, with arcsin x and arccos x marked',
    desc: 'A right-angled triangle. Its longest side has length 1 and one of the other sides has length x. The angle opposite the side x is labelled arcsin x, and the other acute angle, next to the side x, is labelled arccos x. A small square marks the right angle.',
  }),
  'inverse-trig-calculus-reciprocal': () => rightTriangle({
    id: 'inverse-trig-calculus-reciprocal', across: TRIANGLES.reciprocal.across, up: TRIANGLES.reciprocal.up,
    sides: { across: '1', up: 'x', slope: '' }, angles: { a: 'arctan x', c: 'arctan(1/x)' }, reach: { a: 180, c: 165 },
    title: 'A right-angled triangle with shorter sides 1 and x, with arctan x and arctan of 1 over x marked',
    desc: 'A right-angled triangle whose two shorter sides have lengths 1 and x. The angle opposite the side x is labelled arctan x, and the other acute angle, opposite the side 1, is labelled arctan of 1 over x. A small square marks the right angle.',
  }),

  // ---- lesson 5: each substitution makes the awkward expression one side of a triangle (drawn with x = 0.6 a, and x = 0.75 a) ----
  'inverse-trig-calculus-sine-substitution': () => rightTriangle({
    id: 'inverse-trig-calculus-sine-substitution', across: Math.sqrt(1 - SUBSTITUTIONS.sine * SUBSTITUTIONS.sine), up: SUBSTITUTIONS.sine,
    sides: { across: '\u221a(a\u00b2 \u2212 x\u00b2)', up: 'x', slope: 'a' }, angles: { a: '\u03b8' },
    title: 'A right-angled triangle for the substitution x equals a sine theta',
    desc: 'A right-angled triangle. Its longest side has length a. The side opposite the angle theta has length x, and the third side, next to theta, has length the square root of a squared minus x squared. A small square marks the right angle.',
  }),
  'inverse-trig-calculus-tan-substitution': () => rightTriangle({
    id: 'inverse-trig-calculus-tan-substitution', across: 1, up: SUBSTITUTIONS.tan,
    sides: { across: 'a', up: 'x', slope: '\u221a(a\u00b2 + x\u00b2)' }, angles: { a: '\u03b8' },
    title: 'A right-angled triangle for the substitution x equals a tan theta',
    desc: 'A right-angled triangle. The side next to the angle theta has length a and the side opposite theta has length x. The longest side has length the square root of a squared plus x squared. A small square marks the right angle.',
  }),
};
