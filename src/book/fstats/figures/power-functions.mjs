// Figures for the Size and power functions topic page (src/pages/courses/further-statistics/power-functions.html).
// One figure only, as the sheet asks: the power functions of the two tests compared in lesson 4, drawn with
// densityCurve, the first solid and the second dashed. Both curves come from the binomial engine
// (scripts/fstats-distributions.mjs), so the picture cannot disagree with the working on the page. The other lessons
// have no figure on purpose: their power functions are short formulas and tables of values, and lesson 3 asks the
// reader to sketch one. No description prints a decimal or gives the answer to a question.
import { densityCurve } from '../figure-lib.mjs';
import { binomialCdf } from '../../../../scripts/fstats-distributions.mjs';

/** The two tests of lesson 4: H0 p = 0.2 against H1 p > 0.2, each with its number of trials and smallest count in the
 * critical region. */
export const NULL_PROBABILITY = 0.2;
export const TEST_A = { trials: 10, smallestRejected: 5 };
export const TEST_B = { trials: 20, smallestRejected: 8 };

/** The power function of an upper-tail binomial test: P(X >= smallestRejected) with X ~ B(trials, p). */
export const powerOf = ({ trials, smallestRejected }) => (p) => 1 - binomialCdf(smallestRejected - 1, trials, p);

export const FIGURES = {
  'power-functions-two-tests': () => densityCurve({
    fn: powerOf(TEST_A),
    second: powerOf(TEST_B),
    domain: [0, 1],
    xticks: [0, 0.2, 0.4, 0.6, 0.8, 1],
    ymax: 1.3,
    legend: ['Test A, 10 trials', 'Test B, 20 trials'],
    marks: [{ x: NULL_PROBABILITY, label: 'value in H0' }],
    xlabel: 'True probability, p',
    ylabel: 'Power',
    id: 'power-functions-two-tests',
    title: 'The power functions of two tests of the same null hypothesis, one solid and one dashed',
    desc: 'Two S-shaped curves that start at 0 on the left and rise to 1 on the right. A marked line shows the value in H0. At that line both curves are low and almost equal: they are the two sizes. To the right of it the dashed curve, for test B with 20 trials, rises sooner and more steeply than the solid curve, for test A with 10 trials, so test B has the higher power at every value that H1 allows.',
  }),
};
