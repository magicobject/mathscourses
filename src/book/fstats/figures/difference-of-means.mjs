// Figures for The comparing two means topic page (src/pages/courses/further-statistics/difference-of-means.html).
// Lesson 1: the curves of two sample means and of their difference, drawn from the worked example's numbers (the sample
// mean of X is N(10, 1), the sample mean of Y is N(7, 1), so their difference is N(3, 2)). The difference is solid, with
// the part below zero hatched, so the three curves differ by line style and the tail that means "Y beat X" is clear.
// The description prints no decimal and gives no answer to a question.
import { densityCurve } from '../figure-lib.mjs';

/** The worked example of lesson 1: the means and variances of the two sample means. */
export const MEAN_OF_X_SAMPLE_MEAN = 10;
export const MEAN_OF_Y_SAMPLE_MEAN = 7;
export const VARIANCE_OF_EACH_SAMPLE_MEAN = 1;
/** The difference of the two sample means: the means subtract, the variances add. */
export const DIFFERENCE_MEAN = MEAN_OF_X_SAMPLE_MEAN - MEAN_OF_Y_SAMPLE_MEAN;
export const DIFFERENCE_VARIANCE = 2 * VARIANCE_OF_EACH_SAMPLE_MEAN;

const normalDensity = (mean, variance) => (x) => Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

export const FIGURES = {
  'difference-of-means-curves': () => densityCurve({
    fn: normalDensity(DIFFERENCE_MEAN, DIFFERENCE_VARIANCE),
    second: normalDensity(MEAN_OF_X_SAMPLE_MEAN, VARIANCE_OF_EACH_SAMPLE_MEAN),
    third: normalDensity(MEAN_OF_Y_SAMPLE_MEAN, VARIANCE_OF_EACH_SAMPLE_MEAN),
    legend: ['Difference of the sample means', 'Sample mean of X', 'Sample mean of Y'],
    domain: [-4, 14],
    shade: [{ from: -4, to: 0 }],
    xticks: [-4, 0, 4, 8, 12],
    xlabel: 'Value of the sample mean, or of the difference',
    id: 'difference-of-means-curves',
    title: 'The curves of two sample means and of their difference, with the part of the difference below zero hatched',
    desc: 'Three bell-shaped curves. The two sample means give two curves of the same width, one further to the right than the other. Their difference is a single curve centred between zero and the other two, and it is wider and lower than either of them. A small hatched area in its left tail lies below zero: the case where the sample mean of Y is the larger.',
  }),
};
