// Figures for the Choosing a distribution topic page (src/pages/courses/a-level-statistics/choosing-model.html).
// Each is drawn from the numbers it shows: the bar charts from their probabilities (the binomial ones worked out here
// from n and p), the normal curve from its mean and standard deviation (normalCurve works out the curve itself), and
// the histogram from the practice data set's own values, which test-unit/stats-choosing-model.test.mjs counts again
// from the CSV. Each description gives the data, so a reader who cannot see the picture has the same information. The
// two question figures (the printed dice and the chart on 0 to 6) give their data and never the answer: whether the
// dice is fair, and which model the chart is, are the questions.
//
// Lesson 3 has no figure: it compares numbers from the calculator, and the bar charts of The normal approximation to
// the binomial already show the shapes it talks about. Lesson 4's chart hatches the bars that P(X >= 9) adds up, so a
// student sees why it is 1 minus the cumulative probability up to 8.
import { distributionBars, histogram, normalCurve } from '../figure-lib.mjs';

/** n choose r, multiplied up one factor at a time so it stays a whole number for the small n used here. */
function choose(n, r) {
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return ways;
}

/** The table [[x, P(X = x)], ...] of B(n, p), for x = 0 to n. */
export function binomialTable(n, p) {
  return Array.from({ length: n + 1 }, (_, x) => [x, choose(n, x) * p ** x * (1 - p) ** (n - x)]);
}

/** "P(X = 1) is 0.2000, ..." for a description. */
const listBars = (table, places = 4) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(places)}`).join(', ');

// Lesson 2: tmax_degC (the mean daily maximum temperature, in degrees Celsius) for the 30 Novembers at Oxford in the
// practice data set, 1991 to 2020, counted into classes 1 degree wide. The unit test counts them again from the CSV.
export const OXFORD_NOVEMBER_CLASSES = [[8, 9, 2], [9, 10, 7], [10, 11, 7], [11, 12, 8], [12, 13, 4], [13, 14, 2]];

// Lesson 2 question: the scores of 300 rolls of a dice made on a 3D printer (the page's own made-up data).
export const PRINTED_DICE_COUNTS = [31, 44, 50, 53, 55, 67];

// Lesson 4's worked example: the values that P(X >= 9) adds up, for B(17, 0.45).
export const AT_LEAST_NINE = [9, 10, 11, 12, 13, 14, 15, 16, 17];

export const FIGURES = {
  // ---- lesson 1: the spinner with 5 equal sectors, a discrete uniform model ----
  'choosing-model-uniform': () => distributionBars({
    table: [1, 2, 3, 4, 5].map((s) => [s, 0.2]),
    xlabel: 'Score on the spinner, s',
    ylabel: 'P(S = s)',
    id: 'choosing-model-uniform',
    title: 'A bar chart of the score on a spinner with 5 equal sectors',
    desc: 'Five thin bars, at the scores 1, 2, 3, 4 and 5, with P(S = s) on the vertical axis. Every bar has the same height, 0.2.',
  }),

  // ---- lesson 1: the number of bulbs that flower, B(12, 0.85) ----
  'choosing-model-binomial': () => {
    const table = binomialTable(12, 0.85);
    return distributionBars({
      table,
      xlabel: 'Number of bulbs that flower, f',
      ylabel: 'P(F = f)',
      id: 'choosing-model-binomial',
      title: 'A bar chart of the binomial distribution with 12 trials and probability 0.85',
      desc: `Thirteen thin bars, one for each number of bulbs from 0 to 12, with P(F = f) on the vertical axis. The bars are almost zero up to 6, then rise to the two tallest, at 10 and 11 (the bar at 11 is a little taller), and drop at 12 to a bar about half as tall as the bar at 11, a little shorter than the bar at 9. The chart has a long tail to the left. The heights are: ${listBars(table).replaceAll('X =', 'F =')}.`,
    });
  },

  // ---- lesson 1: the journey time, N(38, 2.5 squared) ----
  'choosing-model-normal': () => normalCurve({
    mu: 38,
    sigma: 2.5,
    xlabel: 'Journey time, t (minutes)',
    id: 'choosing-model-normal',
    title: 'The normal curve with mean 38 and standard deviation 2.5',
    desc: 'A smooth bell-shaped curve, highest at 38 minutes, with a dashed line down from the peak to the axis. It is symmetrical about that line. The axis is marked at 30.5, 33, 35.5, 38, 40.5, 43 and 45.5 minutes: the mean and 1, 2 and 3 standard deviations either side.',
  }),

  // ---- lesson 2: tmax_degC for the 30 Novembers at Oxford ----
  'choosing-model-oxford-november': () => histogram({
    classes: OXFORD_NOVEMBER_CLASSES,
    xlabel: 'tmax_degC, Oxford, November (degrees Celsius)',
    id: 'choosing-model-oxford-november',
    title: 'A histogram of tmax_degC for the 30 Novembers at Oxford, 1991 to 2020',
    desc: 'Six bars of equal width, 1 degree each, from 8 to 14 degrees Celsius, with frequency density on the vertical axis. The frequencies are 8 to 9 degrees: 2, 9 to 10 degrees: 7, 10 to 11 degrees: 7, 11 to 12 degrees: 8, 12 to 13 degrees: 4, 13 to 14 degrees: 2.',
  }),

  // ---- lesson 2 question: is the printed dice fair? (the answer is not described) ----
  'choosing-model-printed-dice': () => distributionBars({
    table: PRINTED_DICE_COUNTS.map((count, i) => [i + 1, count / 300]),
    xlabel: 'Score on the dice',
    ylabel: 'Proportion of rolls',
    id: 'choosing-model-printed-dice',
    title: 'A bar chart of the results of 300 rolls of a dice made on a 3D printer',
    desc: `Six thin bars, at the scores 1 to 6, with the proportion of the 300 rolls on the vertical axis. The numbers of rolls are: ${PRINTED_DICE_COUNTS.map((count, i) => `score ${i + 1}: ${count}`).join(', ')}.`,
  }),

  // ---- lesson 4: P(X >= 9) for B(17, 0.45), the bars 9 to 17 hatched ----
  'choosing-model-at-least': () => {
    const table = binomialTable(17, 0.45);
    return distributionBars({
      table,
      highlight: AT_LEAST_NINE,
      xlabel: 'x',
      id: 'choosing-model-at-least',
      title: 'A bar chart of the binomial distribution with 17 trials and probability 0.45, with the bars from 9 to 17 hatched',
      desc: `Eighteen thin bars, one for each whole number from 0 to 17, with P(X = x) on the vertical axis. The bars from 9 to 17 are hatched: they are the values that P(X >= 9) adds up. The bars from 0 to 8 are plain: they make up P(X <= 8). The heights are: ${listBars(table)}.`,
    });
  },

  // ---- flip it: a uniform model on 1 to 4 ----
  'choosing-model-flip-uniform': () => distributionBars({
    table: [1, 2, 3, 4].map((x) => [x, 0.25]),
    xlabel: 'x',
    id: 'choosing-model-flip-uniform',
    title: 'A bar chart with four bars, at 1, 2, 3 and 4',
    desc: 'Four thin bars, at x = 1, 2, 3 and 4, with P(X = x) on the vertical axis. Every bar has the same height, 0.25.',
  }),

  // ---- flip it question: which model is this chart? (the model is not named) ----
  'choosing-model-which-chart': () => {
    const table = binomialTable(6, 0.5);
    return distributionBars({
      table,
      xlabel: 'x',
      id: 'choosing-model-which-chart',
      title: 'A bar chart of a probability distribution on the whole numbers 0 to 6',
      desc: `Seven thin bars, one for each whole number from 0 to 6, with P(X = x) on the vertical axis. The heights are: ${listBars(table)}.`,
    });
  },
};
