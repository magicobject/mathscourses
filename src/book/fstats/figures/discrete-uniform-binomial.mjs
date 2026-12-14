// Figures for The uniform and binomial distributions topic page (src/pages/courses/further-statistics/discrete-uniform-binomial.html).
// The bars are drawn from the models themselves (1/k for the uniform, the binomial formula for the binomial), so a
// picture cannot disagree with the working on the page. Each description lists the probabilities, to 3 decimal places,
// and never an answer to a question.
import { distributionBars, barsWithMean } from '../figure-lib.mjs';

const choose = (n, r) => { let ways = 1; for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i; return ways; };
const binomialProbability = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);

const DICE = Array.from({ length: 6 }, (_, i) => [i + 1, 1 / 6]);
const BINOMIAL_TRIALS = 10;
const BINOMIAL_P = 0.35;
const BINOMIAL = Array.from({ length: BINOMIAL_TRIALS + 1 }, (_, x) => [x, binomialProbability(x, BINOMIAL_TRIALS, BINOMIAL_P)]);
const listed = (table) => table.map(([x, probability]) => `${x}: ${probability.toFixed(3)}`).join(', ');

export const FIGURES = {
  // ---- lesson 1: every value equally likely ----
  'discrete-uniform-binomial-dice': () => distributionBars({
    table: DICE,
    xlabel: 'Score, x',
    id: 'discrete-uniform-binomial-dice',
    title: 'A bar chart of the score on a fair six-sided dice',
    desc: 'Six thin bars, at x = 1 to 6, all the same height, 1/6, which is about 0.167. Every score is equally likely.',
  }),

  // ---- lesson 3: the binomial balances at np ----
  'discrete-uniform-binomial-binomial-mean': () => barsWithMean({
    table: BINOMIAL,
    mark: { at: BINOMIAL_TRIALS * BINOMIAL_P, label: 'mean 3.5' },
    xlabel: 'Number of successes, x',
    id: 'discrete-uniform-binomial-binomial-mean',
    title: 'A bar chart of the binomial distribution B(10, 0.35), with its mean marked',
    desc: `Eleven thin bars, at x = 0 to 10, with a dashed line at the mean, 3.5. The tallest bars are at x = 3 and x = 4, and the bars on the right fade to almost nothing. The heights are, as x: P(X = x), ${listed(BINOMIAL)}.`,
  }),
};
