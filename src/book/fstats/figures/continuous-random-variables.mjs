// Figures for the Continuous random variables and density functions topic page
// (src/pages/courses/further-statistics/continuous-random-variables.html). Each curve is drawn from the density on the
// page, and the histogram's bars are the call lengths in lesson 1, so a picture cannot disagree with the working. The
// descriptions give no answer to a question.
import { densityCurve, histogram } from '../figure-lib.mjs';

/** Lesson 1 and 2's running example: the length of a phone call, X minutes, f(x) = 3x(4 - x)/32 for 0 <= x <= 4. */
export const callDensity = (x) => (x < 0 || x > 4 ? 0 : (3 * x * (4 - x)) / 32);
/** Lesson 1: the 100 calls in four classes of 1 minute (lower bound, upper bound, number of calls). */
export const CALL_CLASSES = [[0, 1, 16], [1, 2, 34], [2, 3, 34], [3, 4, 16]];
export const CALL_TOTAL = CALL_CLASSES.reduce((total, [, , count]) => total + count, 0);
/** Lesson 4's triangular density: f(x) = x/4 for 0 <= x <= 2 and (4 - x)/4 for 2 < x <= 4. */
export const triangleDensity = (x) => (x < 0 || x > 4 ? 0 : x <= 2 ? x / 4 : (4 - x) / 4);
/** Lesson 5's worked example: f(x) = x^2(6 - x)/108 for 0 <= x <= 6. */
export const modeDensity = (x) => (x < 0 || x > 6 ? 0 : (x * x * (6 - x)) / 108);

const CALL_LABEL = 'Length of call, x (minutes)';

export const FIGURES = {
  // ---- lesson 1: the 100 calls as a histogram whose total area is 1 ----
  'continuous-random-variables-histogram': () => histogram({
    classes: CALL_CLASSES.map(([low, high, count]) => [low, high, count / CALL_TOTAL]),
    xlabel: CALL_LABEL,
    ylabel: 'Proportion per minute',
    id: 'continuous-random-variables-histogram',
    title: 'A histogram of the lengths of 100 calls, drawn so that its total area is 1',
    desc: 'Four bars, each 1 minute wide, for 0 to 1, 1 to 2, 2 to 3 and 3 to 4 minutes. The two middle bars are the tallest, at 0.34, and the two outer bars are lower, at 0.16. The area of each bar is the proportion of the calls in that class, and the four areas add up to 1.',
  }),

  // ---- lesson 1: the smooth curve the bars settle onto ----
  'continuous-random-variables-curve': () => densityCurve({
    fn: callDensity,
    domain: [0, 4],
    xticks: [0, 1, 2, 3, 4],
    xlabel: CALL_LABEL,
    ylabel: 'f(x)',
    id: 'continuous-random-variables-curve',
    title: 'The density curve f(x) = 3x(4 - x)/32 for the length of a call',
    desc: 'A smooth hump for x from 0 to 4. It starts at 0 at x = 0, rises to its highest point, 0.375, at x = 2, and falls back to 0 at x = 4, the same shape on both sides. It follows the upper edges of the four histogram bars, and the whole area under it is 1.',
  }),

  // ---- lesson 2: a probability is an area under the curve ----
  'continuous-random-variables-area': () => densityCurve({
    fn: callDensity,
    domain: [0, 4],
    shade: [{ from: 1, to: 3 }],
    xticks: [0, 1, 2, 3, 4],
    xlabel: CALL_LABEL,
    ylabel: 'f(x)',
    id: 'continuous-random-variables-area',
    title: 'The density curve for the length of a call, with the area between x = 1 and x = 3 hatched',
    desc: 'The same hump for x from 0 to 4. The region under the curve between x = 1 and x = 3 is hatched: its area is the probability that a call lasts between 1 and 3 minutes. It is most of the area, because the curve is highest in the middle.',
  }),

  // ---- lesson 4: a density in two pieces ----
  'continuous-random-variables-pieces': () => densityCurve({
    fn: triangleDensity,
    domain: [0, 4],
    shade: [{ from: 1, to: 3 }],
    marks: [{ x: 2, label: 'the join, x = 2' }],
    xticks: [0, 1, 2, 3, 4],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'continuous-random-variables-pieces',
    title: 'A triangular density made of two straight pieces that meet at x = 2',
    desc: 'A triangle on the x-axis from 0 to 4. The first piece, f(x) = x/4, rises in a straight line from 0 at x = 0 to 0.5 at x = 2. The second piece, f(x) = (4 - x)/4, falls in a straight line from 0.5 at x = 2 to 0 at x = 4. A dashed line marks the join at x = 2. The region from x = 1 to x = 3 is hatched, and it crosses the join, so it is found from both pieces.',
  }),

  // ---- lesson 5: the mode is where the density is highest ----
  'continuous-random-variables-mode': () => densityCurve({
    fn: modeDensity,
    domain: [0, 6],
    marks: [{ x: 4, label: 'highest point' }],
    xticks: [0, 1, 2, 3, 4, 5, 6],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'continuous-random-variables-mode',
    title: 'The density f(x) = x squared times (6 - x), divided by 108, with its highest point marked',
    desc: 'A curve for x from 0 to 6. It starts flat at 0, rises slowly and then faster, reaches its highest point at x = 4, and falls steeply back to 0 at x = 6. The highest point is nearer the right-hand end than the left. A dashed line marks the highest point, where the curve is flat for an instant.',
  }),
};
