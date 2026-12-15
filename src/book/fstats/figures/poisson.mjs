// Figures for The Poisson distribution topic page (src/pages/courses/further-statistics/poisson.html).
// The bars are drawn from the Poisson formula itself, so a picture cannot disagree with the working on the page. Each
// chart shows the values of x that carry almost all of the probability (the part left out is under 0.004 in each
// chart); distributionBars needs its bars to total 1, so every bar is divided by the total of the bars shown, a change
// too small to see. Each description lists the true probabilities, to 3 decimal places, and never an answer to a question.
import { eventLine, barsWithMean, distributionBars } from '../figure-lib.mjs';

const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const poissonProbability = (x, lambda) => Math.exp(-lambda) * lambda ** x / factorial(x);

/** The bars for x = 0 to `largest`, each divided by the total of the bars shown so that they add up to 1. */
const barsFor = (lambda, largest) => {
  const true_ = Array.from({ length: largest + 1 }, (_, x) => [x, poissonProbability(x, lambda)]);
  const total = true_.reduce((sum, [, probability]) => sum + probability, 0);
  return { bars: true_.map(([x, probability]) => [x, probability / total]), listed: true_.map(([x, probability]) => `${x}: ${probability.toFixed(3)}`).join(', ') };
};

const EMAIL_TIMES = [0.15, 0.4, 0.95, 1.3, 1.35, 1.8, 2.1, 2.5, 2.85];
const SMALL = barsFor(0.8, 5);
const MEDIUM = barsFor(3, 10);
const LARGE = barsFor(8, 16);
const CUMULATIVE = barsFor(3.2, 11);

export const FIGURES = {
  // ---- lesson 1: events one at a time, at random ----
  'poisson-events': () => eventLine({
    length: 3,
    events: EMAIL_TIMES,
    unitLabel: 'Time (hours)',
    id: 'poisson-events',
    title: 'Nine emails arriving at random times over three hours',
    desc: 'A time line from 0 to 3 hours with a diamond for each email, at 0.15, 0.4, 0.95, 1.3, 1.35, 1.8, 2.1, 2.5 and 2.85 hours. The emails come one at a time, with no fixed gap between them: some are close together and some are far apart.',
  }),

  // ---- lesson 3: a cumulative probability is the sum of the first few bars ----
  'poisson-cumulative': () => distributionBars({
    table: CUMULATIVE.bars,
    highlight: [0, 1, 2, 3, 4],
    xlabel: 'Number of customers, x',
    xTickStep: 1,
    id: 'poisson-cumulative',
    title: 'A bar chart of the Poisson distribution with mean 3.2, with the bars for 0 to 4 hatched',
    desc: `Twelve thin bars, at x = 0 to 11, with P(X = x) on the vertical axis. The bars at x = 0, 1, 2, 3 and 4 are hatched: together they are P(X <= 4). The tallest bars are at x = 3 and x = 2. The heights are, as x: P(X = x), ${CUMULATIVE.listed}.`,
  }),

  // ---- lesson 4: the shape for three means, each with its mean marked ----
  'poisson-small-mean': () => barsWithMean({
    table: SMALL.bars,
    mark: { at: 0.8, label: 'mean 0.8' },
    xlabel: 'x',
    id: 'poisson-small-mean',
    title: 'A bar chart of the Poisson distribution with mean 0.8',
    desc: `Six thin bars, at x = 0 to 5, with a dashed line at the mean, 0.8. The bars fall away from x = 0 and x = 1 is almost as tall. The heights are, as x: P(X = x), ${SMALL.listed}.`,
  }),
  'poisson-medium-mean': () => barsWithMean({
    table: MEDIUM.bars,
    mark: { at: 3, label: 'mean 3' },
    xlabel: 'x',
    id: 'poisson-medium-mean',
    title: 'A bar chart of the Poisson distribution with mean 3',
    desc: `Eleven thin bars, at x = 0 to 10, with a dashed line at the mean, 3. The bars at x = 2 and x = 3 are the tallest and equal, and there is a longer tail to the right. The heights are, as x: P(X = x), ${MEDIUM.listed}.`,
  }),
  'poisson-large-mean': () => barsWithMean({
    table: LARGE.bars,
    mark: { at: 8, label: 'mean 8' },
    xlabel: 'x',
    xTickStep: 2,
    id: 'poisson-large-mean',
    title: 'A bar chart of the Poisson distribution with mean 8',
    desc: `Seventeen thin bars, at x = 0 to 16, with a dashed line at the mean, 8. The shape is close to symmetrical about the mean, with the tallest bars at x = 7 and x = 8. The heights are, as x: P(X = x), ${LARGE.listed}.`,
  }),
};
