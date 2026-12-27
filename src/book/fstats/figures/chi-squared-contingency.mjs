// Figures for the Chi-squared tests for association topic page (src/pages/courses/further-statistics/chi-squared-contingency.html).
// Each curve is drawn from the chi-squared density itself, and the marked critical value comes from the same function as
// the printed table (scripts/fstats-distributions.mjs, rounded to the table's 4 significant figures), so the picture
// cannot disagree with the table. The descriptions give no answer to a question.
import { comparisonBars, densityCurve, horizontalBars } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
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

/** Lesson 1's travel table (rows Year 7 and Year 11; columns walk, bus, car) and what no association predicts. */
export const TRAVEL = [[46, 48, 26], [44, 22, 14]];
export const TRAVEL_EXPECTED = TRAVEL.map((row) => row.map((_, j) => (add(row) * add(TRAVEL.map((r) => r[j]))) / add(TRAVEL.flat())));

const GRID = Object.freeze({ left: 118, top: 56, rowHeight: 84, gap: 30 });

/** A contingency table with its totals, its free cells hatched and the rest fixed by them, and an arrow from a total to
 * each cell it fixes: along the row for the last column, up the column for the last row. */
function freeCells({ rowNames, columnNames, rowTotals, columnTotals, ...meta }) {
  const [rows, columns] = [rowNames.length, columnNames.length];
  const cellWidth = (700 - GRID.left - GRID.gap * columns) / (columns + 1);
  const x = (j) => GRID.left + j * (cellWidth + GRID.gap);
  const y = (i) => GRID.top + i * (GRID.rowHeight + GRID.gap);
  const s = sketch({ figure: 'freeCells', height: y(rows) + 44, data: { rows, columns }, ...meta });
  [...columnNames, 'Total'].forEach((name, j) => s.text(x(j) + cellWidth / 2, 36, name));
  [...rowNames, 'Total'].forEach((name, i) => s.text(GRID.left - 12, i === rows ? y(rows) + 26 : y(i) + GRID.rowHeight / 2 + 8, name, { anchor: 'end' }));
  rowNames.forEach((_, i) => {
    columnNames.forEach((__, j) => {
      const isFree = i < rows - 1 && j < columns - 1;
      s.box(x(j), y(i), cellWidth, GRID.rowHeight, isFree ? 'free' : 'fixed', { look: isFree ? 'hatched' : 'plain', size: 'small', data: { cell: `${i + 1},${j + 1}`, free: String(isFree) } });
    });
    s.text(x(columns) + cellWidth / 2, y(i) + GRID.rowHeight / 2 + 8, rowTotals[i], { size: 'normal' });
    if (i < rows - 1) s.arrow(x(columns) + 6, y(i) + GRID.rowHeight / 2, x(columns) - GRID.gap + 4, y(i) + GRID.rowHeight / 2);
  });
  columnNames.forEach((_, j) => {
    s.text(x(j) + cellWidth / 2, y(rows) + 26, columnTotals[j], { size: 'normal' });
    s.arrow(x(j) + cellWidth / 2, y(rows) + 2, x(j) + cellWidth / 2, y(rows) - GRID.gap + 4);
  });
  s.text(x(columns) + cellWidth / 2, y(rows) + 26, rowTotals.reduce((total, value) => total + value, 0), { size: 'normal' });
  return s.svg();
}
const TRAVEL_ROW_TOTALS = TRAVEL.map(add);
const TRAVEL_COLUMN_TOTALS = TRAVEL[0].map((_, j) => add(TRAVEL.map((row) => row[j])));
const GRADES_ROW_TOTALS = GRADES.map(add);
const GRADES_COLUMN_TOTALS = GRADES[0].map((_, j) => add(GRADES.map((row) => row[j])));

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

  // ---- lesson 2: six gaps ----
  'chi-squared-contingency-gaps': () => comparisonBars({
    categories: ['Walk', 'Bus', 'Car', 'Walk', 'Bus', 'Car'],
    observed: TRAVEL.flat(),
    expected: TRAVEL_EXPECTED.flat(),
    xlabel: 'Left three: Year 7. Right three: Year 11',
    ylabel: 'Students',
    yStep: 10,
    id: 'chi-squared-contingency-gaps',
    title: 'Observed and expected numbers of students for the six cells of the travel table',
    desc: `Six pairs of bars: walk, bus and car for Year 7, then the same for Year 11. The solid bar is the observed number and the hatched bar the expected one. Observed: ${TRAVEL.flat().join(', ')}. Expected: ${TRAVEL_EXPECTED.flat().join(', ')}. The gaps for walking are the widest and the gaps for cars the narrowest.`,
  }),

  // ---- lesson 3: which cells are free once the totals are fixed ----
  'chi-squared-contingency-free-two': () => freeCells({
    rowNames: ['Year 7', 'Year 11'],
    columnNames: ['Walk', 'Bus', 'Car'],
    rowTotals: TRAVEL_ROW_TOTALS,
    columnTotals: TRAVEL_COLUMN_TOTALS,
    id: 'chi-squared-contingency-free-two',
    title: 'The travel table with its totals: which cells are free and which are fixed',
    desc: `A table with rows Year 7 and Year 11 and columns walk, bus and car. The row totals are ${TRAVEL_ROW_TOTALS.join(' and ')} and the column totals ${TRAVEL_COLUMN_TOTALS.join(', ')}. The Year 7 cells for walk and bus are hatched and say free. The other four say fixed: an arrow runs from the Year 7 total to the Year 7 car cell, and one from each column total to the Year 11 cell above it.`,
  }),
  'chi-squared-contingency-free-four': () => freeCells({
    rowNames: ['Row 1', 'Row 2', 'Row 3'],
    columnNames: ['Col 1', 'Col 2', 'Col 3'],
    rowTotals: GRADES_ROW_TOTALS,
    columnTotals: GRADES_COLUMN_TOTALS,
    id: 'chi-squared-contingency-free-four',
    title: 'A table with 3 rows and 3 columns: which cells are free and which are fixed',
    desc: `Three rows and three columns, with row totals ${GRADES_ROW_TOTALS.join(', ')} and column totals ${GRADES_COLUMN_TOTALS.join(', ')}. The first two cells of the first two rows are hatched and say free. The last cell of each of those rows is fixed by its row total, and the whole last row is fixed by the column totals, as arrows show.`,
  }),
};
