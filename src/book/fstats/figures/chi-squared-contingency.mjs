// Figures for the Chi-squared tests for association topic page (src/pages/courses/further-statistics/chi-squared-contingency.html).
// Each curve is drawn from the chi-squared density itself, and the marked critical value comes from the same function as
// the printed table (scripts/fstats-distributions.mjs, rounded to the table's 4 significant figures), so the picture
// cannot disagree with the table. The descriptions give no answer to a question.
import { densityCurve, horizontalBars } from '../figure-lib.mjs';
import { chiSquaredUpper } from '../../../../scripts/fstats-distributions.mjs';

/** Gamma at a whole number or a half (all a chi-squared density with whole degrees of freedom needs). */
const gammaOfHalves = (a) => (a === 0.5 ? Math.sqrt(Math.PI) : a === 1 ? 1 : (a - 1) * gammaOfHalves(a - 1));
/** The chi-squared density with nu degrees of freedom. */
const chiSquaredDensity = (nu) => (x) => (x <= 0 ? (nu === 2 ? 0.5 : 0) : (x ** (nu / 2 - 1) * Math.exp(-x / 2)) / (2 ** (nu / 2) * gammaOfHalves(nu / 2)));
/** The table's 5% critical value, as printed (4 significant figures). */
const tableValue = (p, nu) => Number(chiSquaredUpper(p, nu).toPrecision(4));

const FIVE_PERCENT_FOUR = tableValue(0.05, 4);

/** Lesson 4's grades table (rows lectures, online, mixed; columns distinction, merit, pass) and the contribution
 * (O - E) squared over E of each cell, worked out from the counts, never typed. */
export const GRADES = [[22, 15, 13], [18, 26, 16], [10, 19, 31]];
const GRADE_ROWS = ['Lectures', 'Online', 'Mixed'];
const GRADE_COLUMNS = ['distinction', 'merit', 'pass'];
const add = (values) => values.reduce((total, value) => total + value, 0);
export const GRADES_CONTRIBUTIONS = GRADES.map((row, i) => row.map((observed, j) => {
  const expected = (add(row) * add(GRADES.map((r) => r[j]))) / add(GRADES.flat());
  return (observed - expected) ** 2 / expected;
}));

export const FIGURES = {
  // ---- lesson 3: how the distribution changes with the degrees of freedom ----
  'chi-squared-contingency-shapes': () => densityCurve({
    fn: chiSquaredDensity(2),
    second: chiSquaredDensity(4),
    third: chiSquaredDensity(8),
    legend: ['2 degrees of freedom', '4 degrees of freedom', '8 degrees of freedom'],
    domain: [0, 20],
    xticks: [0, 4, 8, 12, 16, 20],
    xlabel: 'Value of chi-squared',
    id: 'chi-squared-contingency-shapes',
    title: 'Three chi-squared curves, with 2, 4 and 8 degrees of freedom',
    desc: 'Three curves for values from 0 to 20. The solid curve, 2 degrees of freedom, starts at its highest point at 0 and falls steadily. The dashed curve, 4 degrees of freedom, starts at 0, rises to a peak at 2 and falls slowly. The dotted curve, 8 degrees of freedom, is lower and wider, with its peak at 6. With more degrees of freedom the curve moves to the right and spreads out.',
  }),

  // ---- lesson 4: the 5% critical region with 4 degrees of freedom ----
  'chi-squared-contingency-tail': () => densityCurve({
    fn: chiSquaredDensity(4),
    domain: [0, 16],
    shade: [{ from: FIVE_PERCENT_FOUR, to: 16 }],
    marks: [{ x: FIVE_PERCENT_FOUR, label: `5% critical value ${FIVE_PERCENT_FOUR}` }],
    xticks: [0, 4, 8, 12, 16],
    xlabel: 'Value of chi-squared, 4 degrees of freedom',
    id: 'chi-squared-contingency-tail',
    title: `The chi-squared curve with 4 degrees of freedom, with the tail beyond ${FIVE_PERCENT_FOUR} hatched`,
    desc: `A curve for values from 0 to 16 that starts at 0, rises to a peak at 2 and then falls towards 0. A dashed line marks the critical value ${FIVE_PERCENT_FOUR}, and the thin tail to the right of it is hatched: it has probability 0.05. A value of the statistic in the hatched tail is significant at the 5% level.`,
  }),

  // ---- lesson 7: which cells give most of X squared ----
  'chi-squared-contingency-contributions': () => horizontalBars({
    categories: GRADE_ROWS.flatMap((row) => GRADE_COLUMNS.map((column) => `${row}, ${column}`)),
    values: GRADES_CONTRIBUTIONS.flat(),
    xlabel: 'Contribution to X^2',
    id: 'chi-squared-contingency-contributions',
    title: 'The nine contributions to X squared for the grades table, one bar for each cell',
    desc: 'Nine horizontal bars, one for each way of teaching and grade, in the order lectures, online, mixed and, within each, distinction, merit, pass. The length of a bar is that cell\u2019s contribution to X squared, read on the axis below. Three bars are much longer than the other six: lectures and distinction, mixed and distinction, and mixed and pass. The bar for online and distinction is so short it can hardly be seen.',
  }),
};
