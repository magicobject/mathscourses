// Figures for The comparing two means topic page (src/pages/courses/further-statistics/difference-of-means.html).
// Lesson 1: the curves of two sample means and of their difference, drawn from the worked example's numbers (the sample
// mean of X is N(10, 1), the sample mean of Y is N(7, 1), so their difference is N(3, 2)). The difference is solid, with
// the part below zero hatched, so the three curves differ by line style and the tail that means "Y beat X" is clear.
// The last lesson has the two intervals of its worked example on one number line. No description answers a question.
import { densityCurve } from '../figure-lib.mjs';
import { intervalRows } from '../diagram-lib.mjs';

/** The worked example of lesson 1: the means and variances of the two sample means. */
export const MEAN_OF_X_SAMPLE_MEAN = 10;
export const MEAN_OF_Y_SAMPLE_MEAN = 7;
export const VARIANCE_OF_EACH_SAMPLE_MEAN = 1;
/** The difference of the two sample means: the means subtract, the variances add. */
export const DIFFERENCE_MEAN = MEAN_OF_X_SAMPLE_MEAN - MEAN_OF_Y_SAMPLE_MEAN;
export const DIFFERENCE_VARIANCE = 2 * VARIANCE_OF_EACH_SAMPLE_MEAN;

const normalDensity = (mean, variance) => (x) => Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

/** Lesson 4's second worked example: the difference of the sample means is 2.2, with a standard error of 1. */
export const METHODS_DIFFERENCE = 2.2;
export const METHODS_INTERVALS = [{ level: 95, z: 1.96 }, { level: 99, z: 2.576 }].map(({ level, z }) => ({ lower: METHODS_DIFFERENCE - z, upper: METHODS_DIFFERENCE + z, centre: METHODS_DIFFERENCE, name: `${level}% interval` }));

export const FIGURES = {
  'difference-of-means-curves': () => densityCurve({
    fn: normalDensity(DIFFERENCE_MEAN, DIFFERENCE_VARIANCE),
    second: normalDensity(MEAN_OF_X_SAMPLE_MEAN, VARIANCE_OF_EACH_SAMPLE_MEAN),
    third: normalDensity(MEAN_OF_Y_SAMPLE_MEAN, VARIANCE_OF_EACH_SAMPLE_MEAN),
    legend: ['Difference of the sample means', 'Sample mean of X', 'Sample mean of Y'],
    domain: [-4, 14],
    ymax: 0.55, // room for the legend above the curves
    shade: [{ from: -4, to: 0 }],
    xticks: [-4, 0, 4, 8, 12],
    xlabel: 'Value of the sample mean, or of the difference',
    id: 'difference-of-means-curves',
    title: 'The curves of two sample means and of their difference, with the part of the difference below zero hatched',
    desc: 'Three bell-shaped curves. The two sample means give two curves of the same width, one further to the right than the other. Their difference is a single curve centred between zero and the other two, and it is wider and lower than either of them. A small hatched area in its left tail lies below zero: the case where the sample mean of Y is the larger.',
  }),

  // ---- lesson 4: 0 is outside the 95% interval and inside the 99% interval ----
  'difference-of-means-levels': () => intervalRows({
    rows: METHODS_INTERVALS,
    claim: { at: 0, label: 'no difference' },
    from: -1,
    to: 6,
    ticks: [-1, 0, 1, 2, 3, 4, 5, 6],
    xlabel: 'Difference of the means',
    id: 'difference-of-means-levels',
    title: 'The 95% and the 99% intervals for the difference between the two methods, with 0 marked',
    desc: 'Two segments, one under the other, both centred on 2.2. A dashed upright line at 0 is labelled no difference. The 95% interval starts just to the right of the line. The 99% interval is wider and its left end crosses the line.',
  }),
};
