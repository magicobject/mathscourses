// Figures for the Chi-squared goodness of fit tests topic page (src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html).
// The curve is drawn from the chi-squared density itself, and the marked critical value comes from the same function as
// the printed table (scripts/fstats-distributions.mjs, rounded to the table's 4 significant figures). The expected bars
// come from the Poisson probabilities, so the picture cannot disagree with the worked example. No description gives an
// answer to a question.
import { comparisonBars, densityCurve } from '../figure-lib.mjs';
import { frame, finish } from '../../stats/figure-lib.mjs';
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

// Lesson 7's proofreader: 100 pages, Po(0.9), classes 0 to 4 and 5 or more, then the last three joined.
const PAGES = 100;
const ERROR_RATE = 0.9;
const pagesExpected = (probability) => PAGES * probability;
export const ERRORS_BEFORE = [0, 1, 2, 3, 4].map((errors) => ({ name: String(errors), expected: pagesExpected(poissonPmf(errors, ERROR_RATE)) }))
  .concat({ name: '5 or more', expected: pagesExpected(1 - poissonCdf(4, ERROR_RATE)) });
export const ERRORS_AFTER = ERRORS_BEFORE.slice(0, 3).concat({ name: '3 or more', expected: pagesExpected(1 - poissonCdf(2, ERROR_RATE)) });
const SMALLEST_EXPECTED = 5;

/** One bar for each class, its expected frequency above it, with a dashed line at 5. A bar below the line is hatched. */
function expectedBars({ classes, ...meta }) {
  const p = frame('expectedBars', { xmin: 0, xmax: classes.length, ymax: 45, xticks: [], yticks: [5, 10, 20, 30, 40], xlabel: 'Errors on a page', ylabel: 'Expected pages' });
  const halfWidth = 0.32;
  classes.forEach(({ name, expected }, i) => {
    const isSmall = expected < SMALLEST_EXPECTED;
    const look = isSmall ? 'class="bar-hatch" fill="url(#hatch)"' : 'class="stat-bar"';
    p.raw(`<rect ${look} data-expected="${roundTo2(expected)}" data-small="${isSmall}" x="${roundTo2(p.X(i + 0.5 - halfWidth))}" y="${roundTo2(p.Y(expected))}" width="${roundTo2(p.X(halfWidth) - p.X(-halfWidth))}" height="${roundTo2(p.Y(0) - p.Y(expected))}"/>`);
    // A number that the dashed line at the smallest expected value would run through stands just above that line instead.
    const lineAboveFoot = p.Y(expected) - 9 - p.Y(SMALLEST_EXPECTED); // how far the line is above the number's foot
    const isStruck = lineAboveFoot > -6 && lineAboveFoot < 26;
    p.text(i + 0.5, isStruck ? SMALLEST_EXPECTED : expected, expected.toFixed(2), { cls: 'small bar-value', dy: -9 });
    p.text(i + 0.5, 0, name, { cls: 'small', dy: 32 });
  });
  p.line(0, SMALLEST_EXPECTED, classes.length, SMALLEST_EXPECTED, { cls: 'guide' });
  return finish('expectedBars', p, meta, ` data-classes="${classes.length}"`);
}

/** Lesson 2's die, rolled 120 times: how often each face came up. */
export const DIE_ROLLS = [12, 27, 14, 29, 16, 22];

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

  // ---- lesson 7: three classes below 5, then joined into one above it ----
  'chi-squared-goodness-of-fit-before': () => expectedBars({
    classes: ERRORS_BEFORE,
    id: 'chi-squared-goodness-of-fit-before',
    title: 'The six expected frequencies for the errors, with a dashed line at 5',
    desc: `Six bars with their heights printed above them: ${ERRORS_BEFORE.map(({ name, expected }) => `${name} errors, ${expected.toFixed(2)}`).join('; ')}. A dashed line is drawn at 5. The first three bars reach above it. The last three are below it and are hatched; the bar for 3 errors only just misses.`,
  }),
  'chi-squared-goodness-of-fit-after': () => expectedBars({
    classes: ERRORS_AFTER,
    id: 'chi-squared-goodness-of-fit-after',
    title: 'The four expected frequencies after the last three classes are joined, with a dashed line at 5',
    desc: `Four bars: ${ERRORS_AFTER.map(({ name, expected }) => `${name} errors, ${expected.toFixed(2)}`).join('; ')}. Every bar now reaches above the dashed line at 5.`,
  }),

  // ---- lesson 2: a flat model against uneven counts ----
  'chi-squared-goodness-of-fit-die': () => comparisonBars({
    categories: ['1', '2', '3', '4', '5', '6'],
    observed: DIE_ROLLS,
    expected: DIE_ROLLS.map(() => 20),
    xlabel: 'Face of the die',
    yStep: 10,
    id: 'chi-squared-goodness-of-fit-die',
    title: 'Observed and expected frequencies for the six faces of a die rolled 120 times',
    desc: `Six pairs of bars, one for each face. The hatched expected bars are all the same height, 20. The solid observed bars are uneven: ${DIE_ROLLS.join(', ')}. Three are below 20 and three are above it.`,
  }),
};
