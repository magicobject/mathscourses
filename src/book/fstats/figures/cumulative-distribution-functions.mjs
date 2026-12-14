// Figures for the Cumulative distribution functions, medians and quartiles topic page
// (src/pages/courses/further-statistics/cumulative-distribution-functions.html). The curves are drawn from the density and
// cumulative distribution function worked in lesson 5, and the median line is placed where F reaches 0.5, so a picture
// cannot disagree with the working. The description gives no number a question asks for.
import { densityCurve } from '../figure-lib.mjs';

/** Lesson 5's worked example: f(x) = (x + 1)/4 for 0 <= x <= 2. */
export const medianDensity = (x) => (x < 0 || x > 2 ? 0 : (x + 1) / 4);
/** Its cumulative distribution function: F(x) = (x^2 + 2x)/8 for 0 <= x <= 2. */
export const medianCumulative = (x) => (x <= 0 ? 0 : x >= 2 ? 1 : (x * x + 2 * x) / 8);
/** The value where F = 0.5: the positive root of m^2 + 2m - 4 = 0. */
export const MEDIAN_OF_EXAMPLE = -1 + Math.sqrt(5);

export const FIGURES = {
  // ---- lesson 5: f and F on one x-scale, the median marked where F reaches 0.5 ----
  'cumulative-distribution-functions-median': () => densityCurve({
    fn: medianDensity,
    second: medianCumulative,
    legend: ['density f(x)', 'cumulative F(x)'],
    domain: [0, 2],
    marks: [{ x: MEDIAN_OF_EXAMPLE, label: 'median' }],
    xticks: [0, 0.5, 1, 1.5, 2],
    xlabel: 'x',
    ylabel: 'f(x) and F(x)',
    id: 'cumulative-distribution-functions-median',
    title: 'A density and its cumulative distribution function on one scale, with the median marked',
    desc: 'The solid line is the density, a straight line rising from 0.25 at x = 0 to 0.75 at x = 2. The dashed line is the cumulative distribution function, a curve that starts at 0 at x = 0, rises more steeply as x grows, and reaches 1 at x = 2. A dashed vertical line marks the median, where the cumulative curve is at half of its final height.',
  }),
};
