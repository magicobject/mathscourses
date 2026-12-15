// Figures for The continuous uniform (rectangular) distribution topic page
// (src/pages/courses/further-statistics/continuous-uniform.html). The rectangle is drawn from the density of the waiting
// time worked in lesson 2, and the hatched strip runs over the stretch of that worked example, so a picture cannot
// disagree with the working. The description gives no number a question asks for.
import { densityCurve } from '../figure-lib.mjs';

/** Lesson 2's worked example: a wait that is uniform from 0 to 12, so the density is 1/12 there and 0 elsewhere. */
export const WAIT_START = 0;
export const WAIT_END = 12;
export const waitDensity = (x) => (x < WAIT_START || x > WAIT_END ? 0 : 1 / (WAIT_END - WAIT_START));
/** The stretch the worked example finds the probability of: from the start of the interval up to 5. */
export const HATCHED_FROM = 0;
export const HATCHED_TO = 5;

export const FIGURES = {
  // ---- lesson 2: a rectangle density with part of its area hatched ----
  'continuous-uniform-rectangle': () => densityCurve({
    fn: waitDensity,
    domain: [-2, 14],
    shade: [{ from: HATCHED_FROM, to: HATCHED_TO }],
    xticks: [0, 2, 4, 6, 8, 10, 12],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'continuous-uniform-rectangle',
    title: 'A flat density from 0 to 12 with the area at its left-hand end hatched',
    desc: 'The density is a flat line at one height from x = 0 to x = 12, and 0 everywhere else, so the shape under it is a rectangle. A strip of the rectangle at the left-hand end, starting at x = 0, is hatched. Its area is the probability of a short wait.',
  }),
};
