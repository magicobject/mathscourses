// Figures for The testing a mean with a large sample topic page (src/pages/courses/further-statistics/large-sample-tests.html).
// Lesson 3: the standard normal curve with the two tails of a two-tailed test at the 5% level hatched. The marked values
// come from the engine (scripts/fstats-distributions.mjs), so the picture cannot disagree with the text. The worked
// examples of the p-value and of a lower-tailed test are drawn the same way. No description answers a question.
import { densityCurve } from '../figure-lib.mjs';
import { intervalRows } from '../diagram-lib.mjs';
import { normalUpper } from '../../../../scripts/fstats-distributions.mjs';

/** The critical value of a two-tailed test at the 5% level: 2.5% in each tail. */
export const TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE = normalUpper(0.025);

const standardNormalDensity = (x) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);

/** Lesson 3's worked examples: the page-loading statistic (two tails) and the glow-stick statistic (lower tail). */
export const PAGES_STATISTIC = (2.6 - 2.4) / (0.9 / Math.sqrt(100));
export const GLOW_STICK_STATISTIC = (7.75 - 8) / (0.9 / Math.sqrt(81));
export const ONE_TAILED_FIVE_PERCENT_CRITICAL_VALUE = normalUpper(0.05);

/** Lesson 5's worked example: 80 players, and a claimed mean of 0.25 seconds. */
export const REACTION_TIMES = { mean: 0.262, s: 0.052, players: 80, claimed: 0.25 };
const REACTION_HALF_WIDTH = (1.96 * REACTION_TIMES.s) / Math.sqrt(REACTION_TIMES.players);

export const FIGURES = {
  'large-sample-tests-critical-region': () => densityCurve({
    fn: standardNormalDensity,
    domain: [-4, 4],
    shade: [{ from: -4, to: -TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE }, { from: TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE, to: 4 }],
    marks: [
      { x: -TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE, label: `\u2212${TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE.toFixed(2)}` },
      { x: TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE, label: TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE.toFixed(2) },
    ],
    xticks: [-4, -2, 0, 2, 4],
    xlabel: 'Value of the test statistic',
    id: 'large-sample-tests-critical-region',
    title: 'The standard normal curve with both tails hatched, the critical region of a two-tailed test',
    desc: 'A symmetrical bell-shaped curve. The small areas in the two tails, beyond a marked value on the left and a marked value on the right, are hatched. They are the critical region. The large area in the middle is left clear. A test statistic that falls in a hatched tail leads to rejecting the null hypothesis.',
  }),

  // ---- lesson 3: a two-tailed p-value is two equal areas ----
  'large-sample-tests-p-value': () => densityCurve({
    fn: standardNormalDensity,
    domain: [-4, 4],
    shade: [{ from: -4, to: -PAGES_STATISTIC }, { from: PAGES_STATISTIC, to: 4 }],
    points: [PAGES_STATISTIC],
    xticks: [-4, { at: -PAGES_STATISTIC, text: '\u22122.222' }, 0, { at: PAGES_STATISTIC, text: '2.222' }, 4],
    callouts: [
      { x: -2.9, y: 0.16, text: 'half the p-value', to: [-2.4, 0.01] },
      { x: 2.9, y: 0.16, text: 'half the p-value', to: [2.4, 0.01] },
    ],
    xlabel: 'Value of the test statistic',
    id: 'large-sample-tests-p-value',
    title: 'The standard normal curve with the areas beyond the test statistic and beyond its negative hatched',
    desc: 'A bell-shaped curve centred at 0. A dot marks the test statistic, 2.222, and the small area to the right of it is hatched. The matching area to the left of minus 2.222 is hatched too. Each is labelled half the p-value.',
  }),

  // ---- lesson 3: a one-tailed test has its critical region at one end only ----
  'large-sample-tests-lower-tail': () => densityCurve({
    fn: standardNormalDensity,
    domain: [-4, 4],
    shade: [{ from: -4, to: -ONE_TAILED_FIVE_PERCENT_CRITICAL_VALUE }],
    marks: [{ x: -ONE_TAILED_FIVE_PERCENT_CRITICAL_VALUE, label: `\u2212${ONE_TAILED_FIVE_PERCENT_CRITICAL_VALUE.toFixed(3)}` }],
    points: [GLOW_STICK_STATISTIC],
    xticks: [-4, -2, 0, 2, 4],
    callouts: [{ x: -3.1, y: 0.16, text: 'z = \u22122.5', to: [GLOW_STICK_STATISTIC, 0.03] }],
    xlabel: 'Value of the test statistic',
    id: 'large-sample-tests-lower-tail',
    title: 'The standard normal curve with only its lower tail hatched, and the test statistic inside that tail',
    desc: 'A bell-shaped curve centred at 0. A dashed line marks the critical value, minus 1.645, and the area to the left of it is hatched. A dot for the test statistic, minus 2.5, lies further left, inside the hatched tail. The upper tail is not hatched.',
  }),

  // ---- lesson 5: a claimed value outside the interval is a claim that the test rejects ----
  'large-sample-tests-claim-outside': () => intervalRows({
    rows: [{ lower: REACTION_TIMES.mean - REACTION_HALF_WIDTH, upper: REACTION_TIMES.mean + REACTION_HALF_WIDTH, centre: REACTION_TIMES.mean, name: '95% interval' }],
    claim: { at: REACTION_TIMES.claimed, label: 'claimed 0.25' },
    from: 0.245,
    to: 0.275,
    ticks: [0.25, 0.26, 0.27],
    xlabel: 'Mean reaction time, seconds',
    id: 'large-sample-tests-claim-outside',
    title: 'The 95% interval for the mean reaction time, with the claimed mean outside it',
    desc: 'A segment on a number line, with a dot at the sample mean in its centre. A dashed line marks the claimed mean, 0.25. It is a little to the left of the lower end of the interval, so the claim is outside.',
  }),
};
