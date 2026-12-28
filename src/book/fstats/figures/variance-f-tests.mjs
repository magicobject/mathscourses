// Figures for The tests and intervals for variances topic page (src/pages/courses/further-statistics/variance-f-tests.html).
// Both curves are drawn from their own densities, and every marked value is the table's own (scripts/fstats-distributions.mjs,
// rounded as the tables round them). No description gives the answer to a question.
//  - Lesson 2: the chi-squared curve with 10 degrees of freedom, both tails of a 95% interval hatched.
//  - Lesson 4: an F curve with 6 and 10 degrees of freedom, its upper 5% tail hatched.
import { densityCurve } from '../figure-lib.mjs';
import { intervalRows } from '../diagram-lib.mjs';
import { chiSquaredUpper, fUpper, logGamma } from '../../../../scripts/fstats-distributions.mjs';

/** The chi-squared density with nu degrees of freedom. */
const chiSquaredDensity = (nu) => (x) => (x <= 0 ? 0 : Math.exp((nu / 2 - 1) * Math.log(x) - x / 2 - (nu / 2) * Math.log(2) - logGamma(nu / 2)));
/** The F density with nu1 and nu2 degrees of freedom. */
const fDensity = (nu1, nu2) => (x) => (x <= 0 ? 0 : Math.exp(
  logGamma((nu1 + nu2) / 2) - logGamma(nu1 / 2) - logGamma(nu2 / 2) + (nu1 / 2) * Math.log(nu1 / nu2)
  + (nu1 / 2 - 1) * Math.log(x) - ((nu1 + nu2) / 2) * Math.log(1 + (nu1 * x) / nu2)));

/** A chi-squared point as the table prints it (4 significant figures). */
const chiSquaredPoint = (tail, nu) => Number(chiSquaredUpper(tail, nu).toPrecision(4));
/** An F point as the table prints it (3 decimal places). */
const fPoint = (tail, nu1, nu2) => Number(fUpper(tail, nu1, nu2).toFixed(3));

export const INTERVAL_DEGREES_OF_FREEDOM = 10;
export const LOWER_INTERVAL_POINT = chiSquaredPoint(0.975, INTERVAL_DEGREES_OF_FREEDOM);
export const UPPER_INTERVAL_POINT = chiSquaredPoint(0.025, INTERVAL_DEGREES_OF_FREEDOM);
export const F_NUMERATOR_DEGREES_OF_FREEDOM = 6;
export const F_DENOMINATOR_DEGREES_OF_FREEDOM = 10;
export const F_FIVE_PERCENT_POINT = fPoint(0.05, F_NUMERATOR_DEGREES_OF_FREEDOM, F_DENOMINATOR_DEGREES_OF_FREEDOM);

/** Lesson 2's capsules: 15 degrees of freedom, s squared = 2.5, a 95% interval from the table's two points. */
export const CAPSULES_VARIANCE = 2.5;
export const CAPSULES_INTERVAL = { lower: (15 * CAPSULES_VARIANCE) / chiSquaredPoint(0.025, 15), upper: (15 * CAPSULES_VARIANCE) / chiSquaredPoint(0.975, 15) };
/** Lesson 3's screws: 10 degrees of freedom, s squared = 0.42 against a claimed variance of 1.5. */
export const SCREWS_STATISTIC = (10 * 0.42) / 1.5;

export const FIGURES = {
  'variance-f-tests-chi-squared': () => densityCurve({
    fn: chiSquaredDensity(INTERVAL_DEGREES_OF_FREEDOM),
    domain: [0, 30],
    shade: [{ from: 0, to: LOWER_INTERVAL_POINT }, { from: UPPER_INTERVAL_POINT, to: 30 }],
    marks: [{ x: LOWER_INTERVAL_POINT, label: String(LOWER_INTERVAL_POINT), anchor: 'end' }, { x: UPPER_INTERVAL_POINT, label: String(UPPER_INTERVAL_POINT) }],
    xticks: [0, 5, 10, 15, 20, 25, 30],
    xlabel: 'Value of chi-squared, 10 degrees of freedom',
    id: 'variance-f-tests-chi-squared',
    title: 'The chi-squared curve with 10 degrees of freedom, with a small area hatched at each end',
    desc: 'A curve for values from 0 to 30. It starts at 0, rises to a single peak a little below 10 and then falls slowly towards 0 on the right, so it is not symmetrical. Two dashed lines mark values, one near the left end and one in the long right-hand tail. The thin strip to the left of the first line and the thin tail to the right of the second line are hatched. Each hatched area has probability 0.025, and the unhatched area between the lines has probability 0.95.',
  }),

  'variance-f-tests-f-curve': () => densityCurve({
    fn: fDensity(F_NUMERATOR_DEGREES_OF_FREEDOM, F_DENOMINATOR_DEGREES_OF_FREEDOM),
    domain: [0, 8],
    shade: [{ from: F_FIVE_PERCENT_POINT, to: 8 }],
    marks: [{ x: F_FIVE_PERCENT_POINT, label: String(F_FIVE_PERCENT_POINT) }],
    xticks: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    xlabel: 'Value of F, 6 and 10 degrees of freedom',
    id: 'variance-f-tests-f-curve',
    title: 'An F curve with 6 and 10 degrees of freedom, with its upper tail hatched',
    desc: 'A curve for values from 0 to 8. It starts at 0, rises to a single peak a little below 1 and then falls slowly towards 0 on the right, so it is not symmetrical and never takes a negative value. A dashed line marks a value in the right-hand tail, and the thin tail to the right of it is hatched. The hatched area has probability 0.05.',
  }),

  // ---- lesson 2: the interval is not centred on the sample variance ----
  'variance-f-tests-interval': () => intervalRows({
    rows: [{ ...CAPSULES_INTERVAL, centre: CAPSULES_VARIANCE, name: '95% interval' }],
    from: 0,
    to: 7,
    ticks: [0, 1, 2, 3, 4, 5, 6, 7],
    xlabel: 'Variance (dot: sample variance)',
    id: 'variance-f-tests-interval',
    title: 'The 95% interval for the variance of the capsules, with the sample variance marked',
    desc: 'A number line with a solid segment for the interval, from about 1.4 to about 6. A dot at the sample variance, 2.5, is much nearer to the lower end than to the upper end.',
  }),

  // ---- lesson 3: a test statistic in the lower tail of a skewed curve ----
  'variance-f-tests-lower-region': () => densityCurve({
    fn: chiSquaredDensity(INTERVAL_DEGREES_OF_FREEDOM),
    domain: [0, 30],
    shade: [{ from: 0, to: LOWER_INTERVAL_POINT }, { from: UPPER_INTERVAL_POINT, to: 30 }],
    points: [SCREWS_STATISTIC],
    callouts: [{ x: 5.2, y: 0.015, text: `X^2 = ${Number(SCREWS_STATISTIC.toFixed(3))}`, to: [SCREWS_STATISTIC, chiSquaredDensity(INTERVAL_DEGREES_OF_FREEDOM)(SCREWS_STATISTIC)], anchor: 'start' }],
    xticks: [0, LOWER_INTERVAL_POINT, 10, 15, UPPER_INTERVAL_POINT, 25, 30],
    xlabel: 'Value of chi-squared, 10 degrees of freedom',
    id: 'variance-f-tests-lower-region',
    title: 'The chi-squared curve with 10 degrees of freedom, with the test statistic for the screws in its lower tail',
    desc: 'A curve that rises quickly to a peak and falls away slowly to the right. The two critical values, 3.247 and 20.48, are marked on the axis, and the area beyond each is hatched. The lower hatched tail is short, close to 0. A dot for the test statistic, 2.8, lies on the curve inside it.',
  }),
};
