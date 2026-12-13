// Figures for the binomial distribution topic page (src/pages/courses/a-level-statistics/binomial.html).
// Each is a bar chart drawn from the binomial probabilities it shows, worked out here from n and p, so a picture cannot
// disagree with the working on the page. Each description lists every bar's height to 4 decimal places, so a reader
// who cannot see the picture has the same data. The question figure's title and description never name its p.
import { distributionBars } from '../figure-lib.mjs';

/** n choose r, multiplied up one factor at a time so it stays a whole number for the small n used here. */
function choose(n, r) {
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return ways;
}

/** The table [[x, P(X = x)], ...] of B(n, p), for x = 0 to n. */
function binomialTable(n, p) {
  return Array.from({ length: n + 1 }, (_, x) => [x, choose(n, x) * p ** x * (1 - p) ** (n - x)]);
}

/** "P(X = 0) is 0.0319, P(X = 1) is 0.1373, ..." for a description. */
const listBars = (table) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(4)}`).join(', ');

const bars = (n, p, { id, title, descStart }) => {
  const table = binomialTable(n, p);
  return distributionBars({
    table,
    xlabel: 'Number of successes, x',
    id,
    title,
    desc: `${descStart} The heights are: ${listBars(table)}.`,
  });
};

export const FIGURES = {
  // ---- lesson 2: the worked example's distribution, B(8, 0.35) (the worked example above gives its numbers) ----
  'binomial-eight-trials': () => bars(8, 0.35, {
    id: 'binomial-eight-trials',
    title: 'A bar chart of the binomial distribution with 8 trials and probability 0.35',
    descStart: 'Nine thin bars, one for each number of successes from 0 to 8, with P(X = x) on the vertical axis. The bars rise to the tallest at x = 3 and then fall, and they are almost zero at 7 and 8.',
  }),

  // ---- lesson 3: the running example B(5, 0.4), where P(X <= 1) is the first two bars ----
  'binomial-five-trials': () => bars(5, 0.4, {
    id: 'binomial-five-trials',
    title: 'A bar chart of the binomial distribution with 5 trials and probability 0.4',
    descStart: 'Six thin bars, one for each number of successes from 0 to 5, with P(X = x) on the vertical axis. The tallest bar is at x = 2.',
  }),

  // ---- lesson 6: B(10, 0.4), whose mean is 4 ----
  'binomial-ten-trials': () => bars(10, 0.4, {
    id: 'binomial-ten-trials',
    title: 'A bar chart of the binomial distribution with 10 trials and probability 0.4',
    descStart: 'Eleven thin bars, one for each number of successes from 0 to 10, with P(X = x) on the vertical axis. The bars rise to the tallest at x = 4 and fall away on both sides, with a longer tail to the right.',
  }),

  // ---- mixed review question: which p? (the title and description give the heights, never p) ----
  'binomial-which-p': () => bars(6, 0.75, {
    id: 'binomial-which-p',
    title: 'A bar chart of a binomial distribution with 6 trials',
    descStart: 'Seven thin bars, one for each number of successes from 0 to 6, with P(X = x) on the vertical axis. The bars are low on the left and tall on the right.',
  }),
};
