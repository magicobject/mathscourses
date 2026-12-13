// Figures for The normal approximation to the binomial topic page
// (src/pages/courses/a-level-statistics/normal-binomial.html).
// Each is drawn from the numbers it shows: the bar charts from n and p (worked out here, so a picture cannot disagree
// with the working on the page), the normal curve from its mean and standard deviation (normalCurve works out the curve
// itself). Each bar chart's description lists every bar's height to 4 decimal places, so a reader who cannot see the
// picture has the same data. The question figure's title and description give the heights and never the shape: the
// shape is the question.
//
// Lesson 1 (the mean and variance) and lesson 4 (comparing with the exact value) have no figure: lesson 1 is
// arithmetic with n and p, and lesson 4's worked examples use standard deviations such as 3.7947, whose curve would be
// marked at awkward values; the lesson 2 and 3 pictures already show the shapes it compares.
import { distributionBars, normalCurve } from '../figure-lib.mjs';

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

/** "P(X = 0) is 0.0000, P(X = 1) is 0.0002, ..." for a description. */
const listBars = (table) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(4)}`).join(', ');

const bars = (n, p, { id, title, descStart, highlight = [], xTickStep = 1 }) => {
  const table = binomialTable(n, p);
  return distributionBars({
    table,
    highlight,
    xTickStep,
    xlabel: 'Number of successes, x',
    id,
    title,
    desc: `${descStart} The heights are: ${listBars(table)}.`,
  });
};

// The values whose bars are hatched in the lesson 3 picture: P(X <= 7) for B(16, 0.5).
export const AT_MOST_SEVEN = [0, 1, 2, 3, 4, 5, 6, 7];

export const FIGURES = {
  // ---- lesson 2: n large enough and p = 0.5, so the bars make a symmetrical hump ----
  'normal-binomial-symmetric': () => bars(16, 0.5, {
    id: 'normal-binomial-symmetric',
    title: 'A bar chart of the binomial distribution with 16 trials and probability 0.5',
    descStart: 'Seventeen thin bars, one for each number of successes from 0 to 16, with P(X = x) on the vertical axis. The tallest bar is at x = 8. The bars fall away the same on both sides of it, so the chart is symmetrical about 8, and the bars near 0 and near 16 are almost zero.',
  }),

  // ---- lesson 2: the same n with p = 0.1, so the bars are piled up near 0 ----
  'normal-binomial-skewed': () => bars(16, 0.1, {
    id: 'normal-binomial-skewed',
    title: 'A bar chart of the binomial distribution with 16 trials and probability 0.1',
    descStart: 'Seventeen thin bars, one for each number of successes from 0 to 16, with P(X = x) on the vertical axis. The tallest bar is at x = 1; the next tallest are at 2 and then at 0. From x = 2 the bars get shorter, and they are almost zero from x = 6 on. The chart is not symmetrical: it has a long tail to the right.',
  }),

  // ---- lesson 3: P(X <= 7) for B(16, 0.5) is the hatched bars at 0 to 7 ----
  'normal-binomial-at-most-bars': () => bars(16, 0.5, {
    id: 'normal-binomial-at-most-bars',
    title: 'The binomial distribution with 16 trials and probability 0.5, with the bars from 0 to 7 hatched',
    descStart: 'Seventeen thin bars, one for each number of successes from 0 to 16, with P(X = x) on the vertical axis. The bars at x = 0, 1, 2, 3, 4, 5, 6 and 7 are hatched: together they are P(X is at most 7). The bars from 8 to 16 are plain.',
    highlight: AT_MOST_SEVEN,
  }),

  // ---- lesson 3: the approximating normal curve N(8, 4), with the area to the left of 7.5 hatched ----
  'normal-binomial-at-most-curve': () => normalCurve({
    mu: 8,
    sigma: 2,
    shade: [{ to: 7.5 }],
    xlabel: 'y',
    id: 'normal-binomial-at-most-curve',
    title: 'The normal curve with mean 8 and standard deviation 2, with the area to the left of 7.5 hatched',
    desc: 'A bell-shaped curve, highest at 8, with a dashed line down from the peak to the axis. The axis is marked at 2, 4, 6, 8, 10, 12 and 14: the mean and 1, 2 and 3 standard deviations either side. The area under the curve to the left of 7.5 is hatched: all of the curve below 7.5, which is half a unit to the left of the mean.',
  }),

  // ---- lesson 2 question: is a normal curve a good model for this distribution? (the shape is not described) ----
  'normal-binomial-which-fit': () => bars(24, 0.1, {
    id: 'normal-binomial-which-fit',
    xTickStep: 2, // 25 values: labelling every one would make the numbers overlap on a phone
    title: 'A bar chart of a binomial distribution with 24 trials',
    descStart: 'Twenty-five thin bars, one for each number of successes from 0 to 24, with P(X = x) on the vertical axis.',
  }),
};
