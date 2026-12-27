// Figures for The Poisson distribution topic page (src/pages/courses/further-statistics/poisson.html).
// The bars are drawn from the Poisson formula itself, so a picture cannot disagree with the working on the page. Each
// chart shows the values of x that carry almost all of the probability (the part left out is under 0.004 in each
// chart); distributionBars needs its bars to total 1, so every bar is divided by the total of the bars shown, a change
// too small to see. The descriptions list true probabilities to 3 decimal places, and never an answer to a question.
// The time lines are typed event times, not probabilities.
import { eventLine, barsWithMean, distributionBars, comparisonBars } from '../figure-lib.mjs';
import { eventRows } from '../diagram-lib.mjs';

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

// Lesson 4: nine events in the same six hours, three ways. Counting each hour's events, the mean is 1.5 in every row, and the
// variance of the six counts is about 2.6, about 1.6 and about 0.3.
export const EVENT_PATTERNS = [
  { name: 'In clusters: variance above the mean', times: [0.4, 0.66, 0.92, 3.05, 3.31, 3.57, 3.83, 5.2, 5.46] },
  { name: 'At random: variance equal to the mean', times: [0.55, 1.1, 1.5, 1.85, 3.2, 3.75, 5.1, 5.45, 5.9] },
  { name: 'Evenly spaced: variance below the mean', times: [0.2, 0.87, 1.53, 2.2, 2.87, 3.53, 4.2, 4.87, 5.53] },
];
// Lesson 6: one hour of texts to two phones. The means are 2 and 3 an hour, and this hour has exactly those numbers.
export const ANN_MINUTES = [14, 45];
export const BEN_MINUTES = [6, 27, 53];
const asMarks = (times, shape) => times.map((at) => ({ at, shape }));

/** Lesson 6: W = 2X for X with a Poisson distribution of mean 3, on 0 to 16: a bar at each even number only. */
const ONE_HOUR = barsFor(3, 8);
export const DOUBLED_TABLE = Array.from({ length: 17 }, (_, value) => [value, value % 2 === 0 ? ONE_HOUR.bars[value / 2][1] : 0]);
const TWO_HOURS = barsFor(6, 16);

// Lesson 7: the two binomial distributions beside the Poisson distributions with the same means.
const choose = (n, r) => (r === 0 ? 1 : (choose(n, r - 1) * (n - r + 1)) / r);
const binomialProbability = (x, n, p) => choose(n, x) * Math.pow(p, x) * Math.pow(1 - p, n - x);
const listTo3 = (xs, probabilityOf) => xs.map((x) => `${x}: ${probabilityOf(x).toFixed(3)}`).join(', ');
const RARE_VALUES = [0, 1, 2, 3, 4, 5, 6];
const COMMON_VALUES = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const rareBinomial = (x) => binomialProbability(x, 100, 0.02);
const commonBinomial = (x) => binomialProbability(x, 30, 0.4);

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

  // ---- lesson 4: what a variance above, equal to or below the mean looks like ----
  'poisson-patterns': () => eventRows({
    rows: EVENT_PATTERNS.map(({ name, times }) => ({ name, marks: asMarks(times, 'diamond') })),
    to: 6,
    ticks: [0, 1, 2, 3, 4, 5, 6],
    xlabel: 'Time (hours)',
    id: 'poisson-patterns',
    title: 'Nine events in six hours, in clusters, at random and evenly spaced',
    desc: 'Three time lines from 0 to 6 hours, one under the other, each with nine diamonds. On the first the diamonds are bunched in three groups with long gaps between them: the variance of the counts is above the mean. On the second they are scattered with no pattern: the variance equals the mean. On the third the gaps are all nearly the same: the variance is below the mean.',
  }),

  // ---- lesson 6: two streams of events make one ----
  'poisson-two-streams': () => eventRows({
    rows: [
      { name: 'Ann: mean 2 an hour', marks: asMarks(ANN_MINUTES, 'diamond') },
      { name: 'Ben: mean 3 an hour', marks: asMarks(BEN_MINUTES, 'ring') },
      { name: 'Together: mean 5 an hour', marks: [...asMarks(ANN_MINUTES, 'diamond'), ...asMarks(BEN_MINUTES, 'ring')] },
    ],
    to: 60,
    ticks: [0, 10, 20, 30, 40, 50, 60],
    xlabel: 'Time (minutes)',
    id: 'poisson-two-streams',
    title: 'One hour of texts to Ann, to Ben, and to both together',
    desc: `Three time lines from 0 to 60 minutes. Ann\u2019s has two diamonds, at ${ANN_MINUTES.join(' and ')} minutes. Ben\u2019s has three rings, at ${BEN_MINUTES.join(', ')} minutes. The third line, both together, has the same two diamonds and three rings at the same times: five texts.`,
  }),

  // ---- lesson 6: two separate hours against one hour doubled ----
  'poisson-two-hours': () => barsWithMean({
    table: TWO_HOURS.bars,
    mark: { at: 6, label: 'mean 6' },
    xlabel: 'Calls in two separate hours, y',
    ylabel: 'P(Y = y)',
    xTickStep: 2,
    yStep: 0.125,
    id: 'poisson-two-hours',
    title: 'A bar chart of the Poisson distribution with mean 6',
    desc: `Seventeen thin bars, one at every whole number from 0 to 16, with a dashed line at the mean, 6. The bars rise to their tallest at 5 and 6 and fall away on both sides.`,
  }),
  'poisson-doubled-hour': () => barsWithMean({
    table: DOUBLED_TABLE,
    mark: { at: 6, label: 'mean 6' },
    xlabel: 'Double the calls in one hour, w',
    ylabel: 'P(W = w)',
    xTickStep: 2,
    yStep: 0.125,
    id: 'poisson-doubled-hour',
    title: 'A bar chart of double a Poisson variable with mean 3',
    desc: 'The same scales, with a dashed line at the same mean, 6. There are bars only at the even numbers 0, 2, 4, up to 16, and none at the odd numbers. More of the probability is far from the mean than in the chart of two separate hours: the bars at 0, 2, 12 and 14 are taller here.',
  }),

  // ---- lesson 7: a close approximation and a poor one ----
  'poisson-close-to-binomial': () => comparisonBars({
    categories: RARE_VALUES,
    observed: RARE_VALUES.map(rareBinomial),
    expected: RARE_VALUES.map((x) => poissonProbability(x, 2)),
    keyNames: ['B(100, 0.02)', 'Po(2)'],
    xlabel: 'x',
    ylabel: 'P(X = x)',
    yStep: 0.1,
    id: 'poisson-close-to-binomial',
    title: 'The binomial distribution B(100, 0.02) beside the Poisson distribution with mean 2',
    desc: `Pairs of bars at x = 0 to 6. In every pair the solid binomial bar and the hatched Poisson bar are almost the same height. Binomial: ${listTo3(RARE_VALUES, rareBinomial)}. Poisson: ${listTo3(RARE_VALUES, (x) => poissonProbability(x, 2))}.`,
  }),
  'poisson-far-from-binomial': () => comparisonBars({
    categories: COMMON_VALUES,
    observed: COMMON_VALUES.map(commonBinomial),
    expected: COMMON_VALUES.map((x) => poissonProbability(x, 12)),
    keyNames: ['B(30, 0.4)', 'Po(12)'],
    xlabel: 'x',
    ylabel: 'P(X = x)',
    yStep: 0.05,
    id: 'poisson-far-from-binomial',
    title: 'The binomial distribution B(30, 0.4) beside the Poisson distribution with mean 12',
    desc: `Pairs of bars at x = 7 to 16. Near 12 the solid binomial bars are clearly taller than the hatched Poisson bars, and at 7 and 16 the Poisson bars are the taller ones: the Poisson distribution is more spread out.`,
  }),
};
