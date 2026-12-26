// Figures for the Type I and Type II errors, and power topic page (src/pages/courses/further-statistics/type-errors-power.html).
// Lesson 3: a pair of bar charts for one Poisson test, the first with the critical region hatched (a Type I error if H0
// is true) and the second with the values outside it hatched (a Type II error if the rate has really risen). Lesson 4:
// two normal curves for a test of a mean, the Type I area hatched one way and the Type II area the other. The bars are
// drawn from the Poisson formula, each divided by the total of the bars shown (the part left out is under 0.005), and
// the critical value comes from the engine (scripts/fstats-distributions.mjs), so a picture cannot disagree with the
// working on the page. No description prints a decimal or gives the answer to a question.
import { distributionBars, twoNormalCurves } from '../figure-lib.mjs';
import { normalUpper } from '../../../../scripts/fstats-distributions.mjs';

/** The Poisson test of lesson 3: H0 rate, the rate if H1 is true, and the smallest count in the critical region. */
export const NULL_RATE = 5;
export const ALTERNATIVE_RATE = 8;
export const CRITICAL_COUNT = 10;
/** The normal test of lesson 4: mean and standard error if H0 is true, mean if H1 is true, and the level. */
export const NORMAL_NULL = { mu: 500, sigma: 2 };
export const NORMAL_ALTERNATIVE = { mu: 495, sigma: 2 };
export const NORMAL_LEVEL = 0.05;
/** Flip it: a one-tailed 5% test that finds the change with power 0.9, measured in standard errors from the mean in H0. */
export const PLANNED_LEVEL = 0.05;
export const PLANNED_TYPE_II = 0.1;
export const Z_ALPHA = normalUpper(PLANNED_LEVEL);
export const Z_BETA = normalUpper(PLANNED_TYPE_II);
export const NORMAL_CRITICAL_VALUE = NORMAL_NULL.mu - normalUpper(NORMAL_LEVEL) * NORMAL_NULL.sigma;

const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const poissonProbability = (x, lambda) => Math.exp(-lambda) * lambda ** x / factorial(x);
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** The bars for x = 0 to `largest`, each divided by the total of the bars shown so that they add up to 1. */
const barsFor = (lambda, largest) => {
  const truth = range(0, largest).map((x) => [x, poissonProbability(x, lambda)]);
  const total = truth.reduce((sum, [, probability]) => sum + probability, 0);
  return truth.map(([x, probability]) => [x, probability / total]);
};

export const FIGURES = {
  'type-errors-power-null': () => distributionBars({
    table: barsFor(NULL_RATE, 14),
    highlight: range(CRITICAL_COUNT, 14),
    xlabel: 'Count, x, if the rate has not changed',
    id: 'type-errors-power-null',
    title: 'A bar chart of the count if H0 is true, with the critical region hatched',
    desc: 'Fifteen thin bars, at x = 0 to 14, tallest at x = 4 and 5 and falling away on the right. The bars from x = 10 upwards are hatched: they are the critical region, and they are all very short. Their total is the probability of a Type I error.',
  }),
  'type-errors-power-alternative': () => distributionBars({
    table: barsFor(ALTERNATIVE_RATE, 20),
    highlight: range(0, CRITICAL_COUNT - 1),
    xlabel: 'Count, x, if the rate has risen',
    xTickStep: 2,
    id: 'type-errors-power-alternative',
    title: 'A bar chart of the count if H1 is true, with the values outside the critical region hatched',
    desc: 'Twenty-one thin bars, at x = 0 to 20, tallest at x = 7 and 8 and spread more widely to the right than the chart for H0. The bars from x = 0 to 9 are hatched: they are the values outside the critical region, and they hold most of the probability. Their total is the probability of a Type II error.',
  }),
  'type-errors-power-curves': () => twoNormalCurves({
    nullCurve: NORMAL_NULL,
    alternativeCurve: NORMAL_ALTERNATIVE,
    critical: NORMAL_CRITICAL_VALUE,
    tail: 'lower',
    xlabel: 'Sample mean, in grams',
    xticks: [490, 495, 500, 505],
    id: 'type-errors-power-curves',
    title: 'Two normal curves for the sample mean, one if H0 is true and one if H1 is true, with the two error areas hatched',
    desc: 'Two bell-shaped curves of the same width. The solid curve, for H0, is centred on the right. The dashed curve, for H1, is centred to its left, and the two overlap. A marked critical value lies between the two centres. The small area under the solid curve to the left of the marked value is hatched one way: it is the Type I error. The larger area under the dashed curve to the right of the marked value is hatched the other way: it is the Type II error.',
  }),
  // ---- Flip it: the distance between the two means, made of two distances that meet at the critical value ----
  'type-errors-power-distances': () => twoNormalCurves({
    nullCurve: { mu: 0, sigma: 1 },
    alternativeCurve: { mu: Z_ALPHA + Z_BETA, sigma: 1 },
    critical: Z_ALPHA,
    tail: 'upper',
    reach: 2.6,
    ymax: 0.78,
    isCriticalMarked: false,
    spans: [
      { from: 0, to: Z_ALPHA, y: 0.48, label: 'z_(\u03b1)' },
      { from: Z_ALPHA, to: Z_ALPHA + Z_BETA, y: 0.48, label: 'z_(\u03b2)' },
      { from: 0, to: Z_ALPHA + Z_BETA, y: 0.62, label: '\u03b4' },
    ],
    callouts: [
      { x: 4.6, y: 0.4, text: 'area \u03b1', to: [1.95, 0.025] },
      { x: -1.6, y: 0.4, text: 'area \u03b2', to: [1.25, 0.05] },
    ],
    xlabel: 'Sample mean',
    xticks: [{ at: 0, text: '\u03bc_0' }, { at: Z_ALPHA, text: 'critical value' }, { at: Z_ALPHA + Z_BETA, text: '\u03bc_1' }],
    id: 'type-errors-power-distances',
    title: 'The distance between the two means, split into two distances at the critical value',
    desc: 'Two bell-shaped curves of the same width. The solid curve, for H0, is centred at the mean in H0 on the left. The dashed curve, for H1, is centred at the true mean on the right. The critical value lies between them. One arrow, labelled z alpha, runs from the mean in H0 to the critical value. A second, labelled z beta, runs from the critical value to the true mean. A third arrow above them, labelled delta, covers both. The small area alpha is under the solid curve beyond the critical value, and the area beta is under the dashed curve before it.',
  }),
};
