// Figures for the Expectation and variance topic page (src/pages/courses/further-statistics/expectation-variance.html).
// Each is a bar chart drawn from the table it shows, with its mean marked, so a picture cannot disagree with the working
// on the page. Each description lists every bar's height, so a reader who cannot see the picture has the same data.
import { barsWithMean } from '../figure-lib.mjs';

/** "P(X = 0) is 0.5, P(X = 1) is 0.3, ..." for a description. */
const listBars = (table) => table.map(([value, probability]) => `P(X = ${value}) is ${Number(probability.toFixed(4))}`).join(', ');

/** Lesson 1's worked example: the prize in pounds, mean 1.25. */
const PRIZE = [[0, 0.5], [1, 0.3], [3, 0.15], [10, 0.05]];
/** Lesson 2: two distributions on the values 1 to 5 with the same mean, 3. Variances 0.4 and 2.4. */
const CLOSE_TO_MEAN = [[1, 0], [2, 0.2], [3, 0.6], [4, 0.2], [5, 0]];
const FAR_FROM_MEAN = [[1, 0.3], [2, 0], [3, 0.4], [4, 0], [5, 0.3]];

/** Lesson 4: the miles in a taxi journey, and the fare 3 + 2X in pounds, on one scale from 0 to 12. */
export const TAXI_MILES = [[1, 0.4], [2, 0.4], [4, 0.2]];
export const TAXI_FARES = TAXI_MILES.map(([miles, probability]) => [3 + 2 * miles, probability]);
const onSharedScale = (table) => Array.from({ length: 13 }, (_, value) => [value, table.find(([x]) => x === value)?.[1] ?? 0]);
const meanOf = (table) => Number(table.reduce((total, [value, probability]) => total + value * probability, 0).toFixed(6));
const listFares = TAXI_FARES.map(([value, probability]) => `P(Y = ${value}) is ${probability}`).join(', ');

/** Lesson 6's worked example: a distribution whose mode, median and mean all differ. */
export const THREE_AVERAGES = [[1, 0.3], [2, 0.25], [3, 0.15], [4, 0.2], [5, 0.1]];

export const FIGURES = {
  // ---- lesson 1: the bars balance at the mean ----
  'expectation-variance-balance': () => barsWithMean({
    table: PRIZE,
    mark: { at: 1.25, label: 'mean 1.25' },
    xlabel: 'Prize, x (pounds)',
    id: 'expectation-variance-balance',
    title: 'A bar chart of the prize in a game, with its mean marked',
    desc: `Four thin bars, at x = 0, 1, 3 and 10, with P(X = x) on the vertical axis. The bar at 0 is the tallest and the bar at 10 is the shortest. A dashed vertical line marks the mean, 1.25, between the bars at 1 and 3, nearer the tall bars. The heights are: ${listBars(PRIZE)}.`,
  }),

  // ---- lesson 2: the same mean, a different spread ----
  'expectation-variance-close': () => barsWithMean({
    table: CLOSE_TO_MEAN,
    mark: { at: 3, label: 'mean 3' },
    xlabel: 'x',
    id: 'expectation-variance-close',
    title: 'A bar chart with a small spread around its mean of 3',
    desc: `Bars at x = 1 to 5. The bar at 3 is tall and the bars at 2 and 4 are short, with none at 1 and 5. A dashed vertical line marks the mean, 3. The variance is 0.4. The heights are: ${listBars(CLOSE_TO_MEAN)}.`,
  }),
  'expectation-variance-far': () => barsWithMean({
    table: FAR_FROM_MEAN,
    mark: { at: 3, label: 'mean 3' },
    xlabel: 'x',
    id: 'expectation-variance-far',
    title: 'A bar chart with a large spread around its mean of 3',
    desc: `Bars at x = 1 to 5. The bars at 1 and 5 are the same height, and the bar at 3 is a little taller, with none at 2 and 4. A dashed vertical line marks the mean, 3. The variance is 2.4. The heights are: ${listBars(FAR_FROM_MEAN)}.`,
  }),

  // ---- lesson 4: adding 3 slides the bars along, multiplying by 2 moves them apart ----
  'expectation-variance-miles': () => barsWithMean({
    table: onSharedScale(TAXI_MILES),
    mark: { at: meanOf(TAXI_MILES), label: `mean ${meanOf(TAXI_MILES)}` },
    xlabel: 'Miles, x',
    id: 'expectation-variance-miles',
    title: 'A bar chart of the number of miles in a taxi journey, on a scale from 0 to 12',
    desc: `Three thin bars, close together at the left of the scale. A dashed line marks the mean, ${meanOf(TAXI_MILES)}. The heights are: ${listBars(TAXI_MILES)}.`,
  }),
  'expectation-variance-fares': () => barsWithMean({
    table: onSharedScale(TAXI_FARES),
    mark: { at: meanOf(TAXI_FARES), label: `mean ${meanOf(TAXI_FARES)}` },
    xlabel: 'Fare in pounds, y',
    ylabel: 'P(Y = y)',
    id: 'expectation-variance-fares',
    title: 'A bar chart of the fare for the same journeys, on the same scale from 0 to 12',
    desc: `The same three bars, with the same heights, further to the right and twice as far apart. A dashed line marks the mean, ${meanOf(TAXI_FARES)}. The heights are: ${listFares}.`,
  }),

  // ---- lesson 6: the mode, the median and the mean of one lopsided distribution ----
  'expectation-variance-three-averages': () => barsWithMean({
    table: THREE_AVERAGES,
    marks: [{ at: 1, label: 'mode', row: 2 }, { at: 2, label: 'median', row: 2 }, { at: meanOf(THREE_AVERAGES), label: `mean ${meanOf(THREE_AVERAGES)}`, row: 1 }],
    xlabel: 'Value, x',
    yStep: 0.2,
    id: 'expectation-variance-three-averages',
    title: 'A bar chart of a lopsided distribution with its mode, median and mean marked',
    desc: `Five bars at x = 1 to 5. The tallest is at the left, at 1. The heights are: ${THREE_AVERAGES.map(([x, p]) => `P(X = ${x}) is ${p}`).join(', ')}. Three dashed lines mark the mode, 1, the median, 2, and the mean, ${meanOf(THREE_AVERAGES)}, from left to right.`,
  }),
};
