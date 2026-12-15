// Figures for the Chi-squared goodness of fit tests topic page (src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html).
// The curve is drawn from the chi-squared density itself, and the marked critical value comes from the same function as
// the printed table (scripts/fstats-distributions.mjs, rounded to the table's 4 significant figures). The expected bars
// come from the Poisson probabilities, so the picture cannot disagree with the worked example. No description gives an
// answer to a question.
import { comparisonBars, densityCurve } from '../figure-lib.mjs';
import { chiSquaredUpper, poissonCdf, poissonPmf } from '../../../../scripts/fstats-distributions.mjs';

/** Gamma at a whole number or a half (all a chi-squared density with whole degrees of freedom needs). */
const gammaOfHalves = (a) => (a === 0.5 ? Math.sqrt(Math.PI) : a === 1 ? 1 : (a - 1) * gammaOfHalves(a - 1));
/** The chi-squared density with nu degrees of freedom. */
const chiSquaredDensity = (nu) => (x) => (x <= 0 ? (nu === 2 ? 0.5 : 0) : (x ** (nu / 2 - 1) * Math.exp(-x / 2)) / (2 ** (nu / 2) * gammaOfHalves(nu / 2)));
/** A critical value as the table prints it (4 significant figures). */
const tableValue = (p, nu) => Number(chiSquaredUpper(p, nu).toPrecision(4));
const roundTo2 = (value) => Math.round(value * 100) / 100;

const FIVE_PERCENT_THREE = tableValue(0.05, 3);

// Lesson 5's home goals: 120 matches, Po(1.4), classes 0 to 3 and 4 or more.
const GOAL_MATCHES = 120;
const GOAL_RATE = 1.4;
export const GOALS_OBSERVED = [31, 38, 30, 14, 7];
export const GOALS_EXPECTED = [0, 1, 2, 3].map((goals) => roundTo2(GOAL_MATCHES * poissonPmf(goals, GOAL_RATE)))
  .concat(roundTo2(GOAL_MATCHES * (1 - poissonCdf(3, GOAL_RATE))));

export const FIGURES = {
  // ---- lesson 2: the 5% critical region with 3 degrees of freedom ----
  'chi-squared-goodness-of-fit-tail': () => densityCurve({
    fn: chiSquaredDensity(3),
    domain: [0, 14],
    shade: [{ from: FIVE_PERCENT_THREE, to: 14 }],
    marks: [{ x: FIVE_PERCENT_THREE, label: `5% critical value ${FIVE_PERCENT_THREE}` }],
    xticks: [0, 2, 4, 6, 8, 10, 12, 14],
    xlabel: 'Value of chi-squared, 3 degrees of freedom',
    id: 'chi-squared-goodness-of-fit-tail',
    title: `The chi-squared curve with 3 degrees of freedom, with the tail beyond ${FIVE_PERCENT_THREE} hatched`,
    desc: `A curve for values from 0 to 14 that starts at 0, rises steeply to a peak at 1 and then falls slowly towards 0. A dashed line marks the critical value ${FIVE_PERCENT_THREE}, and the thin tail to the right of it is hatched: it has probability 0.05. A value of the statistic in the hatched tail is significant at the 5% level.`,
  }),

  // ---- lesson 5: observed and expected home goals ----
  'chi-squared-goodness-of-fit-goals': () => comparisonBars({
    categories: ['0', '1', '2', '3', '4 or more'],
    observed: GOALS_OBSERVED,
    expected: GOALS_EXPECTED,
    xlabel: 'Home goals in a match',
    ylabel: 'Matches',
    yStep: 10,
    id: 'chi-squared-goodness-of-fit-goals',
    title: 'Observed and expected numbers of matches for each number of home goals',
    desc: 'Pairs of bars for 0, 1, 2, 3, and 4 or more home goals. In each pair the solid bar is the observed number of matches and the hatched bar is the number a Poisson model with rate 1.4 expects. The tallest pair is for 1 goal and the bars get shorter from 2 goals on. In every pair the two bars are close in height, the largest gap being for 1 goal.',
  }),
};
