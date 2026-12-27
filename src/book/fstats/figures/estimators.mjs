// Figures for The estimating a mean and a variance topic page (src/pages/courses/further-statistics/estimators.html).
// Lesson 2 compares two estimators of the mean of a bag of four tokens numbered 1 to 4, from two tokens drawn with
// replacement: the mean of the two, and the larger of the two. Each bar chart is computed here by listing all sixteen
// equally likely pairs, so the pictures cannot disagree with the text. A dashed line marks the population mean. A
// description never gives a number a question asks for, and prints no decimal. The rest
// compare two normal curves, and list the nine samples of size 2 behind the divisor n - 1.
import { barsWithMean, densityCurve } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';

const TOKENS = [1, 2, 3, 4];

/** The distribution of an estimator over every ordered pair of tokens, as [[value, probability], ...] in increasing order. */
export function estimatorTable(estimator) {
  const counts = new Map();
  for (const first of TOKENS) for (const second of TOKENS) {
    const value = estimator(first, second);
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  const pairs = TOKENS.length ** 2;
  return [...counts].sort((a, b) => a[0] - b[0]).map(([value, count]) => [value, count / pairs]);
}

export const meanOfPair = (first, second) => (first + second) / 2;
export const largerOfPair = (first, second) => Math.max(first, second);
export const POPULATION_MEAN = TOKENS.reduce((total, token) => total + token, 0) / TOKENS.length;

/** Lesson 2's two unbiased estimators: one observation, and the mean of 4, from a population with variance 20. */
export const ONE_OBSERVATION_VARIANCE = 20;
export const MEAN_OF_FOUR_VARIANCE = ONE_OBSERVATION_VARIANCE / 4;
/** Their curves for a normal population, measured from its mean. */
const centredNormal = (variance) => (x) => Math.exp(-(x * x) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

/** Lesson 3: the population 1, 3 and 8, and the nine samples of two values, each with its two estimates of the variance. */
export const THREE_VALUES = [1, 3, 8];
export const TRUE_MEAN = THREE_VALUES.reduce((total, value) => total + value, 0) / THREE_VALUES.length;
export const TRUE_VARIANCE = THREE_VALUES.reduce((total, value) => total + Math.pow(value - TRUE_MEAN, 2), 0) / THREE_VALUES.length;
export const NINE_SQUARE_SUMS = THREE_VALUES.flatMap((first) => THREE_VALUES.map((second) => Math.pow(first - second, 2) / 2));
/** The sample of the first picture: 1 and 3. */
export const SAMPLE_OF_TWO = [1, 3];

export const FIGURES = {
  'estimators-sample-mean': () => barsWithMean({
    table: estimatorTable(meanOfPair),
    mark: { at: POPULATION_MEAN, label: 'Population mean' },
    xlabel: 'Mean of the two tokens',
    ylabel: 'Probability',
    xTickStep: 2,
    id: 'estimators-sample-mean',
    title: 'A bar chart of the mean of two tokens drawn from a bag of four',
    desc: 'Seven bars. They rise in equal steps to a single tallest bar in the middle, then fall in equal steps, so the chart is a symmetrical triangle. A dashed vertical line marks the population mean, and it runs through the middle of the tallest bar.',
  }),
  'estimators-sample-larger': () => barsWithMean({
    table: estimatorTable(largerOfPair),
    mark: { at: POPULATION_MEAN, label: 'Population mean' },
    xlabel: 'Larger of the two tokens',
    ylabel: 'Probability',
    id: 'estimators-sample-larger',
    title: 'A bar chart of the larger of two tokens drawn from a bag of four',
    desc: 'Four bars that rise from left to right, so the lowest value is the least likely and the highest value is the most likely. The chart is not symmetrical. A dashed vertical line marks the population mean, and it runs through the gap between the two middle bars, with the heavier bars to its right.',
  }),

  // ---- lesson 2: two unbiased estimators, one with the smaller spread ----
  'estimators-two-unbiased': () => densityCurve({
    fn: centredNormal(MEAN_OF_FOUR_VARIANCE),
    second: centredNormal(ONE_OBSERVATION_VARIANCE),
    legend: ['Mean of 4 values', 'One value'],
    domain: [-14, 14],
    ymax: 0.24,
    xticks: [{ at: 0, text: 'true mean, \u03bc' }],
    xlabel: 'Value of the estimator',
    ylabel: 'Density',
    id: 'estimators-two-unbiased',
    title: 'The curves of two unbiased estimators of the same mean',
    desc: 'Two bell-shaped curves centred on the same place, the true mean. The solid one, for the mean of 4 values, is tall and narrow. The dashed one, for one value, is low and twice as wide.',
  }),

  // ---- lesson 3: the sample mean sits among its own values, so the deviations from it are the smallest there are ----
  'estimators-deviations': () => {
    const s = sketch({
      figure: 'deviations',
      height: 290,
      data: { 'sample-mean': (SAMPLE_OF_TWO[0] + SAMPLE_OF_TWO[1]) / 2, 'true-mean': TRUE_MEAN },
      id: 'estimators-deviations',
      title: 'A sample of two values, 1 and 3, with the distance from each to the sample mean and to the true mean',
      desc: 'A number line from 0 to 9 with dots at the two sample values, 1 and 3. The sample mean, 2, lies between them, and an arrow of length 1 runs to it from each dot. The true mean, 4, lies to the right of both. The arrows to it are 3 long and 1 long. The squares of the first two add up to 2 and the squares of the second two add up to 10.',
    });
    const place = s.numberLine({ y: 210, from: 0, to: 9, ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], name: 'Value' });
    const [low, high] = SAMPLE_OF_TWO;
    const sampleMean = (low + high) / 2;
    s.text(place(sampleMean) - 10, 30, 'sample mean').text(place(TRUE_MEAN) + 20, 30, 'true mean');
    for (const mean of [sampleMean, TRUE_MEAN]) s.line(place(mean), 40, place(mean), 210, { look: 'guide' });
    for (const [from, to, y] of [[low, sampleMean, 70], [high, sampleMean, 70], [low, TRUE_MEAN, 120], [high, TRUE_MEAN, 150]]) s.arrow(place(from), y, place(to), y, { data: { from, to } });
    s.text(place(TRUE_MEAN) + 24, 78, 'squares: 1 + 1 = 2', { anchor: 'start' });
    s.text(place(TRUE_MEAN) + 24, 142, 'squares: 9 + 1 = 10', { anchor: 'start' });
    for (const value of SAMPLE_OF_TWO) s.marker(place(value), 210, 'dot', { data: { value } });
    return s.svg();
  },
  'estimators-two-divisors': () => {
    const s = sketch({
      figure: 'twoDivisors',
      height: 420,
      data: { variance: TRUE_VARIANCE },
      id: 'estimators-two-divisors',
      title: 'The nine estimates of the variance from each formula, with the average of each nine and the true variance',
      desc: 'Two rows of nine dots on one number line. In the top row, found by dividing by n minus 1, the dots spread out to about 25, and their average, marked by a diamond, is on the dashed line at the true variance. In the bottom row, found by dividing by n, every dot is half as far from 0, and the diamond is half way from 0 to the dashed line.',
    });
    const place = s.numberLine({ y: 340, from: 0, to: 25, ticks: [0, 5, 10, 15, 20, 25], name: 'Estimate of the variance' });
    s.text(place(TRUE_VARIANCE), 26, 'true variance');
    s.line(place(TRUE_VARIANCE), 36, place(TRUE_VARIANCE), 340, { look: 'guide', data: { 'true-variance': TRUE_VARIANCE } });
    [{ name: 'divide by n - 1', divisor: 1, y: 160 }, { name: 'divide by n', divisor: 2, y: 296 }].forEach(({ name, divisor, y }) => {
      const estimates = NINE_SQUARE_SUMS.map((sum) => sum / divisor);
      s.text(680, y - 74, name, { anchor: 'end' });
      s.line(40, y, 680, y);
      const stacked = new Map();
      for (const estimate of estimates) {
        const below = stacked.get(estimate) ?? 0;
        stacked.set(estimate, below + 1);
        s.marker(place(estimate), y - 12 - below * 20, 'dot', { data: { divisor, estimate } });
      }
      const average = estimates.reduce((total, estimate) => total + estimate, 0) / estimates.length;
      s.marker(place(average), y, 'diamond', { data: { divisor, average } });
      s.text(place(average) + 14, y + 25, 'average', { anchor: 'start' });
    });
    return s.svg();
  },
};
