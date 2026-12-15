// Figures for The testing a mean with a large sample topic page (src/pages/courses/further-statistics/large-sample-tests.html).
// Lesson 3: the standard normal curve with the two tails of a two-tailed test at the 5% level hatched. The marked values
// come from the engine (scripts/fstats-distributions.mjs), so the picture cannot disagree with the text. The description
// prints no decimal and gives no answer to a question.
import { densityCurve } from '../figure-lib.mjs';
import { normalUpper } from '../../../../scripts/fstats-distributions.mjs';

/** The critical value of a two-tailed test at the 5% level: 2.5% in each tail. */
export const TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE = normalUpper(0.025);

const standardNormalDensity = (x) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);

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
};
