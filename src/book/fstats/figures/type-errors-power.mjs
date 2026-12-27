// Figures for the Type I and Type II errors, and power topic page (src/pages/courses/further-statistics/type-errors-power.html).
// Lesson 3: a pair of bar charts for one Poisson test, the first with the critical region hatched (a Type I error if H0
// is true) and the second with the values outside it hatched (a Type II error if the rate has really risen). Lesson 4:
// two normal curves for a test of a mean, the Type I area hatched one way and the Type II area the other. The bars are
// drawn from the Poisson formula, each divided by the total of the bars shown (the part left out is under 0.005), and
// the critical value comes from the engine (scripts/fstats-distributions.mjs), so a picture cannot disagree with the
// working on the page. No description prints a decimal or gives the answer to a question.
import { distributionBars, twoNormalCurves } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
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

/** Lesson 5: the pasta test with 9 packets and with 36, if the true mean is 497 g. */
export const POWER_ALTERNATIVE_MEAN = 497;
const PACKET_DEVIATION = 6;
export const pastaTest = (packets, level = NORMAL_LEVEL) => {
  const sigma = PACKET_DEVIATION / Math.sqrt(packets);
  return { sigma, critical: NORMAL_NULL.mu - normalUpper(level) * sigma };
};
/** The two curves on one pair of scales, so the pictures for 9 and 36 packets can be compared by eye. */
const pastaCurves = ({ packets, name, title, desc, callouts }) => {
  const { sigma, critical } = pastaTest(packets);
  return twoNormalCurves({
    nullCurve: { mu: NORMAL_NULL.mu, sigma },
    alternativeCurve: { mu: POWER_ALTERNATIVE_MEAN, sigma },
    critical,
    tail: 'lower',
    reach: 8 / sigma,
    ymax: 0.76,
    callouts,
    xlabel: 'Sample mean, in grams',
    xticks: [490, 495, POWER_ALTERNATIVE_MEAN, 500, 505],
    id: `type-errors-power-${name}`,
    title,
    desc,
  });
};
/** Lesson 6: the critical value of lesson 4's test at the 10% level. */
export const TEN_PERCENT_CRITICAL_VALUE = pastaTest(9, 0.1).critical;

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
    ymax: 0.38, // room for the critical value's name above the curves, and the same scale as the 10% picture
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
    reach: 2.2,
    ymax: 0.78,
    isCriticalMarked: false,
    spans: [
      { from: 0, to: Z_ALPHA, y: 0.48, label: 'z_(\u03b1)' },
      { from: Z_ALPHA, to: Z_ALPHA + Z_BETA, y: 0.48, label: 'z_(\u03b2)' },
      { from: 0, to: Z_ALPHA + Z_BETA, y: 0.62, label: '\u03b4' },
    ],
    callouts: [
      { x: 4.6, y: 0.4, text: 'area \u03b1', to: [2.1, 0.02] },
      { x: -1.6, y: 0.4, text: 'area \u03b2', to: [1.05, 0.03] },
    ],
    xlabel: 'Sample mean',
    xticks: [{ at: 0, text: '\u03bc_0' }, { at: Z_ALPHA, text: 'critical value' }, { at: Z_ALPHA + Z_BETA, text: '\u03bc_1' }],
    id: 'type-errors-power-distances',
    title: 'The distance between the two means, split into two distances at the critical value',
    desc: 'Two bell-shaped curves of the same width. The solid curve, for H0, is centred at the mean in H0 on the left. The dashed curve, for H1, is centred at the true mean on the right. The critical value lies between them. One arrow, labelled z alpha, runs from the mean in H0 to the critical value. A second, labelled z beta, runs from the critical value to the true mean. A third arrow above them, labelled delta, covers both. The small area alpha is under the solid curve beyond the critical value, and the area beta is under the dashed curve before it.',
  }),

  // ---- lesson 1: the four cases ----
  'type-errors-power-four-cases': () => {
    const s = sketch({
      figure: 'fourCases',
      height: 300,
      id: 'type-errors-power-four-cases',
      title: 'A grid of the four cases: what the test does against what is true',
      desc: 'A grid with two columns, H0 is true and H0 is false, and two rows, reject H0 and do not reject H0. Reject when true is a Type I error, hatched. Reject when false is right. Do not reject when true is right. Do not reject when false is a Type II error, hatched.',
    });
    s.text(320, 34, 'H_0 is true').text(570, 34, 'H_0 is false');
    [['reject H_0'], ['do not', 'reject H_0']].forEach((name, row) => {
      name.forEach((words, i) => s.text(180, 114 + row * 120 + (i - (name.length - 1) / 2) * 28, words, { anchor: 'end' }));
      [0, 1].forEach((column) => {
        const isError = row === column;
        s.box(196 + column * 250, 52 + row * 120, 244, 112, isError ? (row === 0 ? 'Type I error' : 'Type II error') : 'right', { look: isError ? 'hatched' : 'plain', data: { row: row + 1, column: column + 1 } });
      });
    });
    return s.svg();
  },

  // ---- lesson 5: a larger sample makes both curves narrower ----
  'type-errors-power-nine-packets': () => pastaCurves({
    packets: 9,
    name: 'nine-packets',
    title: 'The two curves for the pasta test with 9 packets',
    desc: 'Two wide bell-shaped curves, a solid one centred at 500 if H0 is true and a dashed one centred at 497 if the true mean is 497. They overlap a lot. The critical value is close to 497. The Type I area is a small tail of the solid curve, and the Type II area is more than half of the dashed curve.',
  }),
  'type-errors-power-thirty-six-packets': () => pastaCurves({
    packets: 36,
    name: 'thirty-six-packets',
    title: 'The two curves for the pasta test with 36 packets, on the same scales',
    desc: 'The same two centres, 500 and 497, but each curve is half as wide and twice as tall, so they overlap much less. The critical value has moved closer to 500. The Type I area is still 5% of the solid curve, and the Type II area is now a small tail of the dashed curve.',
  }),

  // ---- lesson 6: a higher level moves the critical value ----
  'type-errors-power-ten-percent': () => twoNormalCurves({
    nullCurve: NORMAL_NULL,
    alternativeCurve: NORMAL_ALTERNATIVE,
    critical: TEN_PERCENT_CRITICAL_VALUE,
    tail: 'lower',
    ymax: 0.38,
    xlabel: 'Sample mean, in grams',
    xticks: [490, 495, 500, 505],
    id: 'type-errors-power-ten-percent',
    title: 'The two curves of lesson 4, with the critical value moved for a 10% level',
    desc: 'The same two curves as in lesson 4, a solid one centred at 500 and a dashed one centred at 495. The critical value is now closer to 500. The Type I area under the solid curve is larger than it was, and the Type II area under the dashed curve is smaller.',
  }),
};
