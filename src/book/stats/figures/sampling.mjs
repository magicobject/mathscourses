// Figures for the "Populations and samples" topic page (src/pages/courses/a-level-statistics/sampling.html).
// The two charts are drawn from the practice data set itself (src/book/stats/data-set/met-office-stations-v1.csv), read
// here at build time, so a figure cannot disagree with the data or with the working on the page. The grids of numbered
// units show the sampling methods on small invented populations that no question uses. All are lesson figures: no
// question asks for a value they show.
import { readFileSync } from 'node:fs';
import { scatter, populationGrid, frame, finish } from '../figure-lib.mjs';
import { words } from '../figure-extras.mjs';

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

/** "3, 13, 23 and 33" */
const listed = (values) => `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;

/** A systematic sample of a list of `count`, drawn in rows of `interval`, so each start is one column. */
function systematicGrid(start, { id, title }) {
  const [count, interval] = [40, 10];
  const chosen = Array.from({ length: count / interval }, (_, i) => start + i * interval);
  return populationGrid({
    count,
    columns: interval,
    chosen,
    id,
    title,
    desc: `A list of ${count} members, numbered 1 to ${count}, drawn in rows of ${interval}. With an interval of ${interval} and a start of ${start}, members ${listed(chosen)} are ringed. They are all in one column, and no two of them are next to each other in the list.`,
  });
}

/** 8 clusters of 6 units, each a block 3 units wide and 2 deep, in a grid 12 units wide. */
const CLUSTER_GRID = { count: 48, columns: 12 };
const CLUSTERS = [1, 4, 7, 10, 25, 28, 31, 34].map((from, i) => ({ label: `Cluster ${i + 1}`, kind: 'cluster', from, to: from + 14 }));

/** The unit numbers in a cluster block, from its top-left unit. */
const unitsOf = ({ from }) => [0, 1, 2].map((i) => from + i).concat([0, 1, 2].map((i) => from + CLUSTER_GRID.columns + i));

/** Seven of 70 members, chosen by chance. No question on the page has 70 members. */
const RANDOM_SEVEN = [4, 17, 19, 32, 46, 55, 68];

/** Lesson 8's two samples of five Oxford Julys, by year. */
const JULY_SAMPLES = { A: [1991, 1997, 2003, 2009, 2015], B: [1994, 2000, 2006, 2012, 2018] };

/** All 30 Oxford Julys against the year: Sample A as large filled circles, Sample B as open squares, the rest small dots (class arrowhead: plain ink). */
function julyScatter({ id, title, desc }) {
  const julys = oxfordJulyMaxima();
  const mean = meanOf(julys.map((july) => july.value));
  const p = frame('julySamples', {
    xmin: 1990, xmax: 2020, ymin: 18, ymax: 29,
    xticks: [1990, 1995, 2000, 2005, 2010, 2015, 2020], yticks: [18, 20, 22, 24, 26, 28],
    xlabel: 'Year', ylabel: 'July maximum (degrees Celsius)',
  });
  const mark = (x, y, sample, data) => {
    if (sample === 'A') return `<circle class="pt" data-sample="A"${data} cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="10"/>`;
    if (sample === 'B') return `<rect class="pt-open" data-sample="B"${data} x="${(x - 9).toFixed(2)}" y="${(y - 9).toFixed(2)}" width="18" height="18"/>`;
    return `<circle class="arrowhead" data-sample="none"${data} cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="4"/>`;
  };
  p.raw(`<line class="guide" data-mean="${round2(mean)}" x1="${p.X(1990)}" y1="${p.Y(mean).toFixed(2)}" x2="${p.X(2020)}" y2="${p.Y(mean).toFixed(2)}"/>`);
  const sampleOf = (year) => Object.keys(JULY_SAMPLES).find((name) => JULY_SAMPLES[name].includes(year));
  for (const { year, value } of julys) p.raw(mark(p.X(year), p.Y(value), sampleOf(year), ` data-year="${year}" data-value="${value}"`));
  p.raw(words(p.X(2003), p.Y(24.5), 'Sample A') + words(p.X(2006) + 18, p.Y(27.1) + 8, 'Sample B', { anchor: 'start' }));
  p.raw(words(p.X(2004) + 4, p.Y(mean) - 8, 'mean', { anchor: 'start', size: 'small', alt: true }));
  return finish('julySamples', p, { id, title, desc });
}

export const FIGURES = {
  // ---- lesson 2: a simple random sample from a numbered list of 70 ----
  'sampling-random-grid': () => populationGrid({
    count: 70,
    columns: 10,
    chosen: RANDOM_SEVEN,
    id: 'sampling-random-grid',
    title: 'A simple random sample of 7 from a list of 70',
    desc: `A list of 70 members, numbered 1 to 70, drawn in rows of 10. Members ${listed(RANDOM_SEVEN)} are ringed. They are scattered unevenly: one row has two of them, and one row has none.`,
  }),

  // ---- lesson 8, worked example: the five values behind each sample mean ----
  'sampling-july-values': () => {
    const julys = oxfordJulyMaxima();
    const valuesOf = (name) => listed(JULY_SAMPLES[name].map((year) => julys.find((july) => july.year === year).value));
    return julyScatter({
      id: 'sampling-july-values',
      title: 'All 30 Oxford Julys, 1991 to 2020, with the two samples of five marked',
      desc: `One mark for the July maximum temperature of each year from 1991 to 2020, in degrees Celsius. In year order they are ${julys.map((july) => july.value).join(', ')}. The five years of Sample A are filled circles, with the values ${valuesOf('A')}. The five years of Sample B are open squares, with the values ${valuesOf('B')}. The other years are small dots. A dashed horizontal line at ${round2(meanOf(julys.map((july) => july.value)))} is the mean of all 30.`,
    });
  },

  // ---- lesson 3: a systematic sample from a list of 40, and the same list with another start ----
  'sampling-systematic-start-3': () => systematicGrid(3, { id: 'sampling-systematic-start-3', title: 'A systematic sample from a list of 40 with a start of 3' }),
  'sampling-systematic-start-7': () => systematicGrid(7, { id: 'sampling-systematic-start-7', title: 'A systematic sample from the same list of 40 with a start of 7' }),

  // ---- lesson 4: two strata, each sampled in proportion to its size ----
  'sampling-stratified-grid': () => populationGrid({
    count: 20,
    columns: 4,
    chosen: [2, 7, 12, 14, 19],
    groups: [{ label: 'Stratum A', kind: 'stratum', from: 1, to: 12 }, { label: 'Stratum B', kind: 'stratum', from: 13, to: 20 }],
    id: 'sampling-stratified-grid',
    title: 'A stratified sample of 5 from a population of 20 in two strata',
    desc: 'A population of 20 members, numbered 1 to 20. Stratum A is members 1 to 12 and stratum B is members 13 to 20, each outlined. Three members of stratum A are ringed (2, 7 and 12) and two members of stratum B are ringed (14 and 19).',
  }),

  // ---- lesson 6: one-stage and two-stage cluster samples of the same 8 clusters ----
  'sampling-cluster-one-stage': () => populationGrid({
    ...CLUSTER_GRID,
    chosen: [...unitsOf(CLUSTERS[1]), ...unitsOf(CLUSTERS[6])],
    groups: CLUSTERS,
    id: 'sampling-cluster-one-stage',
    title: 'A one-stage cluster sample: every member of two clusters',
    desc: `48 members in 8 clusters of 6, each cluster outlined. Clusters 2 and 7 are chosen, and all 6 members of each are ringed: ${listed([...unitsOf(CLUSTERS[1]), ...unitsOf(CLUSTERS[6])])}. No member of the other 6 clusters is ringed.`,
  }),
  'sampling-cluster-two-stage': () => populationGrid({
    ...CLUSTER_GRID,
    chosen: [5, 16, 31, 45],
    groups: CLUSTERS,
    id: 'sampling-cluster-two-stage',
    title: 'A two-stage cluster sample: some members of two clusters',
    desc: 'The same 48 members in 8 clusters of 6. Clusters 2 and 7 are chosen, and 2 members of each are ringed: 5 and 16 in cluster 2, and 31 and 45 in cluster 7. No member of the other 6 clusters is ringed.',
  }),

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
