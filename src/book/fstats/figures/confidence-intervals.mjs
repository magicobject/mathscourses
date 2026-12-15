// Figures for The confidence intervals for a mean topic page (src/pages/courses/further-statistics/confidence-intervals.html).
// Lesson 4: twenty samples of the same size are taken from one population with a known standard deviation and a 95% interval
// is built from each. The intervals are computed here from the sample means listed below, so the picture cannot disagree
// with the text. Lesson 2: the normal curve of a standard normal variable with the central area hatched. No description
// gives a number a question asks for, and none prints a decimal.
import { intervalStack, densityCurve } from '../figure-lib.mjs';
import { normalUpper } from '../../../../scripts/fstats-distributions.mjs';

/** The population mean, the population standard deviation and the sample size behind the twenty intervals of lesson 4. */
export const POPULATION_MEAN = 50;
export const POPULATION_STANDARD_DEVIATION = 6;
export const SAMPLE_SIZE = 36;
/** The twenty sample means, in the order the intervals are drawn. One is far enough from the population mean to give an interval that misses. */
export const SAMPLE_MEANS = [50.6, 49.1, 51.3, 48.4, 50.2, 49.7, 52.4, 50.9, 48.2, 49.3, 51.1, 50.4, 48.8, 49.6, 50.7, 51.5, 48.6, 50.1, 49.4, 50.3];
export const NINETY_FIVE_PERCENT_Z = normalUpper(0.025);

/** The 95% interval from each sample mean: the mean less and plus z standard errors. */
export function twentyIntervals() {
  const halfWidth = NINETY_FIVE_PERCENT_Z * POPULATION_STANDARD_DEVIATION / Math.sqrt(SAMPLE_SIZE);
  return SAMPLE_MEANS.map((sampleMean) => [sampleMean - halfWidth, sampleMean + halfWidth]);
}

const standardNormalDensity = (x) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);

export const FIGURES = {
  'confidence-intervals-twenty': () => intervalStack({
    mu: POPULATION_MEAN,
    intervals: twentyIntervals(),
    xlabel: 'Value of the mean',
    mulabel: 'True mean',
    id: 'confidence-intervals-twenty',
    title: 'Twenty 95% confidence intervals from twenty samples, against the true mean',
    desc: 'Twenty horizontal intervals, one above the next, each with a different centre, and a dashed vertical line for the true mean. Almost every solid interval crosses the dashed line. One dashed interval, with an open circle at each end, lies wholly to one side of the line and misses the true mean.',
  }),
  'confidence-intervals-central-area': () => densityCurve({
    fn: standardNormalDensity,
    domain: [-4, 4],
    shade: [{ from: -NINETY_FIVE_PERCENT_Z, to: NINETY_FIVE_PERCENT_Z }],
    marks: [{ x: -NINETY_FIVE_PERCENT_Z, label: '\u2212z' }, { x: NINETY_FIVE_PERCENT_Z, label: 'z' }],
    xticks: [-4, -2, 0, 2, 4],
    xlabel: 'Value of the standard normal variable',
    id: 'confidence-intervals-central-area',
    title: 'The standard normal curve with its central area hatched, between minus z and z',
    desc: 'A symmetrical bell-shaped curve. The area under the curve in the middle, between a marked value minus z on the left and a marked value z on the right, is hatched. The two small tail areas outside the marked values are left clear. The hatched area is the part that gives the level of the interval.',
  }),
};
