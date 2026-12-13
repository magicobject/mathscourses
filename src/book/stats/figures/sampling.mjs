// Figures for the "Populations and samples" topic page (src/pages/courses/a-level-statistics/sampling.html).
// Both are drawn from the practice data set itself (src/book/stats/data-set/met-office-stations-v1.csv), read here at
// build time, so a figure cannot disagree with the data or with the working on the page. Both are lesson figures:
// no question asks for a value they show.
import { readFileSync } from 'node:fs';
import { scatter } from '../figure-lib.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

/** The clean data set's rows as objects, with the numbers as numbers. */
function readRows() {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], /^-?\d+(\.\d+)?$/.test(cell) ? Number(cell) : cell])));
}

const round2 = (value) => Math.round(value * 100) / 100;
const meanOf = (values) => values.reduce((total, value) => total + value, 0) / values.length;

/** Oxford's 30 July values of the mean daily maximum temperature, 1991 to 2020, in year order. */
export function oxfordJulyMaxima() {
  return readRows().filter((row) => row.station === 'Oxford' && row.month === 7).sort((a, b) => a.year - b.year).map((row) => ({ year: row.year, value: row.tmax_degC }));
}

/** The six systematic samples of five Julys (every 6th year), one for each starting year 1991 to 1996. */
export function julySampleMeans() {
  const julys = oxfordJulyMaxima();
  return [0, 1, 2, 3, 4, 5].map((start) => {
    const chosen = julys.filter((_, i) => i % 6 === start);
    return { startYear: julys[start].year, mean: round2(meanOf(chosen.map((j) => j.value))) };
  });
}

/** Oxford's first 24 rows (January 1991 to December 1992): row number and mean daily maximum temperature. */
export function oxfordFirstTwoYears() {
  return readRows().filter((row) => row.station === 'Oxford' && row.year <= 1992).sort((a, b) => a.year - b.year || a.month - b.month).map((row, i) => ({ row: i + 1, value: row.tmax_degC }));
}

export const FIGURES = {
  // ---- lesson 8: six samples from one population give six different means ----
  'sampling-july-means': () => {
    const samples = julySampleMeans();
    const populationMean = round2(meanOf(oxfordJulyMaxima().map((j) => j.value)));
    return scatter({
      points: samples.map((s) => [s.startYear, s.mean]),
      line: [populationMean, 0],
      x: [1990, 1997, 1],
      y: [20, 26, 1],
      xlabel: 'Year the sample starts',
      ylabel: 'Sample mean (degrees Celsius)',
      id: 'sampling-july-means',
      title: 'The means of six samples of five Oxford Julys, and the mean of all 30 Julys',
      desc: `One dot for each of six systematic samples of five Julys at Oxford, every sixth year, starting in 1991, 1992, 1993, 1994, 1995 and 1996. The sample means, in that order, are ${samples.map((s) => s.mean).join(', ')} degrees Celsius. A dashed horizontal line at ${populationMean} degrees Celsius is the mean of all 30 Julys. The dots lie on both sides of the line.`,
    });
  },

  // ---- lesson 8: the rows follow a yearly cycle, so every 12th row is the same month ----
  'sampling-oxford-cycle': () => {
    const rows = oxfordFirstTwoYears();
    return scatter({
      points: rows.map((r) => [r.row, r.value]),
      x: [0, 24, 6],
      y: [0, 25, 5],
      xlabel: 'Row number (January 1991 is row 1)',
      ylabel: 'Mean daily maximum (degrees Celsius)',
      id: 'sampling-oxford-cycle',
      title: 'Oxford, the first 24 rows of the data set: mean daily maximum temperature by row number',
      desc: `One dot for each month from January 1991 (row 1) to December 1992 (row 24). The values, in row order, are ${rows.map((r) => r.value).join(', ')} degrees Celsius. They rise to a peak in the summer and fall in the winter, then repeat the same pattern in the second year.`,
    });
  },
};
