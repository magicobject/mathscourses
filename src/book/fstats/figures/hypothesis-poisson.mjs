// Figures for the Hypothesis tests with the Poisson distribution topic page (src/pages/courses/further-statistics/hypothesis-poisson.html).
// The bars are drawn from the Poisson formula itself, and the hatched bars are a p-value's tail or a critical region, so
// a picture cannot disagree with the working on the page. Each chart shows the values of x that carry almost all of the
// probability (the part left out is under 0.004); distributionBars needs its bars to total 1, so every bar is divided by
// the total of the bars shown, a change too small to see. Each description lists the true probabilities, to 3 decimal
// places, and never an answer to a question.
import { distributionBars } from '../figure-lib.mjs';

const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const poissonProbability = (x, lambda) => Math.exp(-lambda) * lambda ** x / factorial(x);

/** The bars for x = 0 to `largest`, each divided by the total of the bars shown so that they add up to 1. */
const barsFor = (lambda, largest) => {
  const true_ = Array.from({ length: largest + 1 }, (_, x) => [x, poissonProbability(x, lambda)]);
  const total = true_.reduce((sum, [, probability]) => sum + probability, 0);
  return { bars: true_.map(([x, probability]) => [x, probability / total]), listed: true_.map(([x, probability]) => `${x}: ${probability.toFixed(3)}`).join(', ') };
};
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const LOWER = barsFor(6, 15);
const UPPER = barsFor(4, 12);
const TWO = barsFor(12, 25);

export const FIGURES = {
  // ---- lesson 2: a lower-tail p-value ----
  'hypothesis-poisson-lower': () => distributionBars({
    table: LOWER.bars,
    highlight: [0, 1],
    xlabel: 'Number of accidents in a year, x',
    id: 'hypothesis-poisson-lower',
    title: 'A bar chart of Po(6), with the bars for 0 and 1 hatched',
    desc: `Sixteen thin bars, at x = 0 to 15, rising to the tallest at x = 5 and 6, then falling. The bars at x = 0 and x = 1 are hatched: they make the lower tail. The heights are, as x: P(X = x), ${LOWER.listed}.`,
  }),

  // ---- lesson 3: an upper-tail critical region ----
  'hypothesis-poisson-upper': () => distributionBars({
    table: UPPER.bars,
    highlight: range(9, 12),
    xlabel: 'Count, x',
    id: 'hypothesis-poisson-upper',
    title: 'A bar chart of Po(4), with the critical region from x = 9 upwards hatched',
    desc: `Thirteen thin bars, at x = 0 to 12, tallest at x = 3 and 4. The bars from x = 9 upwards are hatched: they are the critical region, and they are all very short. The heights are, as x: P(X = x), ${UPPER.listed}.`,
  }),

  // ---- lesson 4: a two-tailed critical region ----
  'hypothesis-poisson-two': () => distributionBars({
    table: TWO.bars,
    highlight: [...range(0, 5), ...range(20, 25)],
    xlabel: 'Count, x',
    xTickStep: 2,
    id: 'hypothesis-poisson-two',
    title: 'A bar chart of Po(12), with both tails of a critical region hatched',
    desc: `Twenty-six thin bars, at x = 0 to 25, tallest at x = 11 and 12. The bars from 0 to 5 and from 20 upwards are hatched: they are the two parts of the critical region. The heights are, as x: P(X = x), ${TWO.listed}.`,
  }),
};
