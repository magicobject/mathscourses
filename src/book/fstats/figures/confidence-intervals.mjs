// Figures for The confidence intervals for a mean topic page (src/pages/courses/further-statistics/confidence-intervals.html).
// Lesson 4: twenty samples of the same size are taken from one population with a known standard deviation and a 95% interval
// is built from each. The intervals are computed here from the sample means listed below, so the picture cannot disagree
// with the text. Lesson 2: the normal curve of a standard normal variable with the central area hatched. No description
// gives a number a question asks for. The other pictures are the worked examples' own intervals on a number line.
import { intervalStack, densityCurve } from '../figure-lib.mjs';
import { intervalRows, sketch } from '../diagram-lib.mjs';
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

/** Lesson 1's kettles: the sample mean and two standard errors each side of it, in seconds. */
export const KETTLES = { sampleMean: 142, halfWidth: 6 };
/** An interval for a mean with a known standard deviation: the table's z times the standard error, each side of the mean. */
const intervalFor = ({ sampleMean, deviation, size, z }) => ({ lower: sampleMean - z * deviation / Math.sqrt(size), upper: sampleMean + z * deviation / Math.sqrt(size), centre: sampleMean });
/** Lesson 3's bolts, at three levels, and lesson 7's two claims. */
export const BOLT_INTERVALS = [{ level: 90, z: 1.645 }, { level: 95, z: 1.96 }, { level: 99, z: 2.576 }].map(({ level, z }) => ({ ...intervalFor({ sampleMean: 25.4, deviation: 0.12, size: 30, z }), name: `${level}%` }));
export const CEREAL = { claimed: 500, ...intervalFor({ sampleMean: 494.8, deviation: 12, size: 50, z: 1.96 }) };
export const BUS_WAIT = { claimed: 12, ...intervalFor({ sampleMean: 11.4, deviation: 3.2, size: 64, z: 1.96 }) };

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

  // ---- lesson 1: the parts of an interval ----
  'confidence-intervals-parts': () => {
    const { sampleMean, halfWidth } = KETTLES;
    const [lower, upper] = [sampleMean - halfWidth, sampleMean + halfWidth];
    const s = sketch({
      figure: 'intervalParts',
      height: 260,
      data: { lower, upper },
      id: 'confidence-intervals-parts',
      title: 'The interval for the kettles, with its centre, its two limits and its half-width named',
      desc: 'A number line with a solid segment from 136 to 148. A dot at its centre, 142, is labelled sample mean. The left end is labelled lower limit and the right end upper limit. Two equal brackets, one each side of the dot, are each labelled half-width.',
    });
    const place = s.numberLine({ y: 176, from: 130, to: 154, ticks: [130, lower, sampleMean, upper, 154], name: 'Boiling time (seconds)' });
    const y = 64;
    s.line(place(lower), y, place(upper), y, { look: 'curve', data: { lower, upper } });
    for (const end of [lower, upper]) s.line(place(end), y - 10, place(end), y + 10, { look: 'curve' });
    s.marker(place(sampleMean), y, 'dot', { data: { centre: sampleMean } });
    s.text(place(lower) - 6, y - 26, 'lower limit').text(place(sampleMean), y - 26, 'sample mean').text(place(upper) + 6, y - 26, 'upper limit');
    s.bracket(place(lower) + 3, place(sampleMean) - 3, y + 34, 'half-width').bracket(place(sampleMean) + 3, place(upper) - 3, y + 34, 'half-width');
    return s.svg();
  },

  // ---- lesson 3: more confidence, a wider interval ----
  'confidence-intervals-levels': () => intervalRows({
    rows: BOLT_INTERVALS,
    from: 25.3,
    to: 25.5,
    ticks: [25.3, 25.35, 25.4, 25.45, 25.5],
    xlabel: 'Mean length (mm)',
    id: 'confidence-intervals-levels',
    title: 'The 90%, 95% and 99% intervals from one sample of bolts, one under the other',
    desc: 'Three segments with the same centre, the sample mean of 25.4 mm. The 90% interval is the shortest, the 95% interval is longer, and the 99% interval is the longest.',
  }),

  // ---- lesson 7: a claim outside the interval, and a claim inside it ----
  'confidence-intervals-claim-outside': () => intervalRows({
    rows: [{ ...CEREAL, name: '95% interval' }],
    claim: { at: CEREAL.claimed, label: 'claim' },
    from: 490,
    to: 502,
    ticks: [490, 492, 494, 496, 498, 500, 502],
    xlabel: 'Mean mass (g)',
    id: 'confidence-intervals-claim-outside',
    title: 'The interval for the cereal boxes, with the claimed mean outside it',
    desc: 'A number line in grams with a solid segment for the 95% interval and a dot at its centre. A dashed upright line at the claimed mean, 500, stands to the right of the whole segment and does not cross it.',
  }),
  'confidence-intervals-claim-inside': () => intervalRows({
    rows: [{ ...BUS_WAIT, name: '95% interval' }],
    claim: { at: BUS_WAIT.claimed, label: 'claim' },
    from: 10,
    to: 13,
    ticks: [10, 10.5, 11, 11.5, 12, 12.5, 13],
    xlabel: 'Mean wait (minutes)',
    id: 'confidence-intervals-claim-inside',
    title: 'The interval for the wait at the bus stop, with the claimed mean inside it',
    desc: 'A number line in minutes with a solid segment for the 95% interval and a dot at its centre. A dashed upright line at the claimed mean, 12, crosses the segment near its upper end.',
  }),
};
