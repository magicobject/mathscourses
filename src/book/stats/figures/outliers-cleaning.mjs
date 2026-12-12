// Figures for the "Outliers and cleaning data" topic page (src/pages/courses/a-level-statistics/outliers-cleaning.html).
// Three box plots with their outliers marked by crosses. The Oxford March one is drawn from the practice data set itself
// (src/book/stats/data-set/met-office-stations-v1.csv), read here at build time, with the quartile rule taught in
// Location and spread (the median of each half, leaving out the median when the count is odd), so the figure cannot
// disagree with the data or with the working on the page.
import { readFileSync } from 'node:fs';
import { boxPlot } from '../figure-lib.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

/** The values of one column for one station and month, all 30 years, from the clean data set. */
export function monthlyValues(station, month, columnName) {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  const at = names.indexOf(columnName);
  return lines.map((line) => line.split(',')).filter((cells) => cells[0] === station && Number(cells[2]) === month).map((cells) => Number(cells[at]));
}

const medianOfSorted = (sorted) => {
  const middle = sorted.length / 2;
  return sorted.length % 2 ? sorted[Math.floor(middle)] : (sorted[middle - 1] + sorted[middle]) / 2;
};

/** The quartiles by the median-of-each-half rule, the 1.5 x IQR fences, and the box plot's whisker ends and outliers. */
export function boxPlotSummary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  const q1 = medianOfSorted(sorted.slice(0, half));
  const q3 = medianOfSorted(sorted.slice(sorted.length - half));
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const kept = sorted.filter((v) => v >= lowerFence && v <= upperFence);
  const round = (v) => Math.round(v * 1e6) / 1e6;
  return {
    min: kept[0], q1: round(q1), median: round(medianOfSorted(sorted)), q3: round(q3), max: kept[kept.length - 1],
    outliers: sorted.filter((v) => v < lowerFence || v > upperFence),
  };
}

export const FIGURES = {
  // ---- lesson 2: the commuters' cycling times from lesson 1, with the one outlier marked ----
  'outliers-cleaning-commute': () => boxPlot({
    min: 17, q1: 19.5, median: 22.5, q3: 25.5, max: 28, outliers: [47],
    scale: { from: 15, to: 50, step: 5 },
    xlabel: 'Time to cycle to work (minutes)',
    id: 'outliers-cleaning-commute',
    title: 'Box plot of the 12 cycling times, with one outlier marked',
    desc: 'A box plot on a scale from 15 to 50 minutes. The lower whisker starts at 17. The box runs from the lower quartile, 19.5, to the upper quartile, 25.5, with the median at 22.5. The upper whisker ends at 28, the largest time that is not an outlier. A cross at 47 marks the outlier, well to the right of the whisker.',
  }),

  // ---- check your knowledge, lesson 2: a box plot with two outliers (the question asks for the range) ----
  'outliers-cleaning-clinic': () => boxPlot({
    min: 12, q1: 18, median: 21, q3: 25, max: 33, outliers: [41, 46],
    scale: { from: 10, to: 50, step: 5 },
    xlabel: 'Waiting time (minutes)',
    id: 'outliers-cleaning-clinic',
    title: 'Box plot of the waiting times at a clinic',
    desc: 'A box plot on a scale from 10 to 50 minutes. The lower whisker starts at 12. The box runs from 18 to 25, with the median at 21. The upper whisker ends at 33. Two crosses, at 41 and at 46, mark outliers to the right of the upper whisker.',
  }),

  // ---- lesson 4: Oxford's 30 March values of the mean daily maximum temperature, from the data set ----
  'outliers-cleaning-oxford-march': () => {
    const summary = boxPlotSummary(monthlyValues('Oxford', 3, 'tmax_degC'));
    return boxPlot({
      ...summary,
      scale: { from: 6, to: 15, step: 1 },
      xlabel: 'Mean daily maximum temperature (degrees Celsius)',
      id: 'outliers-cleaning-oxford-march',
      title: 'Box plot of the mean daily maximum temperature in March at Oxford, 1991 to 2020',
      desc: `A box plot of the 30 March values on a scale from 6 to 15 degrees Celsius. The lower whisker starts at ${summary.min}. The box runs from the lower quartile, ${summary.q1}, to the upper quartile, ${summary.q3}, with the median at ${summary.median}. The upper whisker ends at ${summary.max}. One cross, at ${summary.outliers.join(' and ')}, marks an outlier well to the left of the lower whisker.`,
    });
  },
};
