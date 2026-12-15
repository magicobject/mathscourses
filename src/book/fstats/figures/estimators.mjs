// Figures for The estimating a mean and a variance topic page (src/pages/courses/further-statistics/estimators.html).
// Lesson 2 compares two estimators of the mean of a bag of four tokens numbered 1 to 4, from two tokens drawn with
// replacement: the mean of the two, and the larger of the two. Each bar chart is computed here by listing all sixteen
// equally likely pairs, so the pictures cannot disagree with the text. A dashed line marks the population mean. A
// description never gives a number a question asks for, and prints no decimal.
import { barsWithMean } from '../figure-lib.mjs';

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
};
