// Figures for the Further Pure "The t-formulae" page (src/pages/courses/further-pure/t-formulae.html).
//
// Both curves are checked against an independent calculation in test-unit/further-t-formulae.test.mjs. The first is a lesson picture
// and may give its numbers; the second belongs to a question, so its title and description say what the curve looks like and never
// where its highest point is.
//   1. t = tan(theta / 2) for theta from 0 to just under 180 degrees, with the vertical line theta = 180 that the curve never reaches.
//   2. (question figure) y = sin(theta) written in terms of t, that is y = 2t / (1 + t^2), for t from 0 to 5.
import { plane } from '../../alevel/figure-lib.mjs';
import { rightTriangle } from '../figure-lib.mjs';

const RADIANS_PER_DEGREE = Math.PI / 180;
const THETA = String.fromCharCode(0x3b8); // the Greek letter theta, written so that this file stays plain ASCII

/** t = tan(theta / 2), with theta in degrees. */
export const halfAngleTangent = (thetaDegrees) => Math.tan((thetaDegrees * RADIANS_PER_DEGREE) / 2);

/** The curve y = 2t / (1 + t^2), which is sin(theta) when t = tan(theta / 2). */
export const sineAgainstT = (t) => (2 * t) / (1 + t * t);

/** The value of t for which the two triangles are drawn: between 0 and 1, so that theta is acute. */
export const T_DRAWN = 0.5;

export const FIGURES = {
  // ---- lesson 1: why t is undefined at 180 degrees ----
  't-formulae-tan-half': () => {
    const graph = plane({ xmin: 0, xmax: 260, ymin: 0, ymax: 6, xstep: 60, ystep: 1, xlabel: THETA, ylabel: 't' });
    graph.curve(halfAngleTangent, { from: 0, to: 179.9, samples: 720 });
    graph.vline(180);
    graph.point(90, 1, { label: '(90, 1)', dx: 12, dy: 30 });
    graph.text(186, 4.2, 'undefined', { anchor: 'start' });
    graph.text(186, 3.0, 'at 180', { anchor: 'start' });
    return graph.svg({
      id: 't-formulae-tan-half',
      title: 'The graph of t equals tan of theta over 2 for theta from 0 to 180 degrees, with a vertical line at theta equal to 180',
      desc: 'A graph with theta in degrees from 0 to 260 and t from 0 to 6. A curve starts at the origin and rises, passing through the dot at 90, 1. It then climbs more and more steeply and leaves the top of the graph at about theta equal to 161, before it reaches the dashed line at 180. A dashed vertical line at theta equal to 180 is the line the curve never reaches, so t is undefined there.',
    });
  },
  // ---- question: where is sin theta greatest? (nothing in the picture says) ----
  't-formulae-sine-against-t': () => {
    const graph = plane({ xmin: 0, xmax: 5, ymin: 0, ymax: 1.25, xstep: 1, ystep: 0.5, xlabel: 't', ylabel: `sin ${THETA}` });
    graph.curve(sineAgainstT, { from: 0, to: 5, samples: 500 });
    return graph.svg({
      id: 't-formulae-sine-against-t',
      title: 'The value of sin theta plotted against t, for t from 0 to 5',
      desc: 'A graph with t from 0 to 5 and the value of sine theta from 0 to 1.25. A smooth curve starts at the origin, rises to a highest point, and then falls gradually, getting closer to the t-axis without touching it by the right-hand edge of the graph.',
    });
  },

  // ---- lesson 1: where 1 + t^2 comes from ----
  't-formulae-half-angle-triangle': () => rightTriangle({
    id: 't-formulae-half-angle-triangle', across: 1, up: T_DRAWN,
    sides: { across: '1', up: 't', slope: '\u221a(1 + t\u00b2)' }, angles: { a: `${THETA}/2` }, reach: { a: 210 },
    title: 'A right-angled triangle with angle theta over 2, adjacent side 1 and opposite side t',
    desc: 'A right-angled triangle with one acute angle marked theta over 2. The side next to that angle has length 1, the side opposite it has length t, and the longest side has length the square root of 1 plus t squared. A small square marks the right angle.',
  }),
  't-formulae-angle-triangle': () => rightTriangle({
    id: 't-formulae-angle-triangle', across: 1 - T_DRAWN ** 2, up: 2 * T_DRAWN, acrossPixels: 270,
    sides: { across: '1 \u2212 t^2', up: '2t', slope: '1 + t^2' }, angles: { a: THETA }, reach: { a: 100 },
    title: 'A right-angled triangle with angle theta, opposite side 2t, adjacent side 1 minus t squared and longest side 1 plus t squared',
    desc: 'A right-angled triangle with one acute angle marked theta. The side opposite that angle has length 2t, the side next to it has length 1 minus t squared, and the longest side has length 1 plus t squared. A small square marks the right angle.',
  }),
};
