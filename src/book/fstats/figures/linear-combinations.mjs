// Figures for The Combining random variables topic page (src/pages/courses/further-statistics/linear-combinations.html).
// The bars of lesson 3 are the totals of two fair dice, counted from the 36 equally likely pairs, so the picture cannot
// disagree with the text. The three curves of lesson 5 are drawn from their own normal densities, with the mean and
// variance of X minus Y worked out by the rules of lessons 1 and 2. No description gives a number a question asks for.
import { distributionBars, densityCurve } from '../figure-lib.mjs';

/** Lesson 3: P(T = t) for the total t of two fair dice, found by counting the pairs. */
export const DICE_TOTAL_TABLE = Array.from({ length: 11 }, (_, i) => {
  const total = i + 2;
  let pairs = 0;
  for (let first = 1; first <= 6; first += 1) for (let second = 1; second <= 6; second += 1) if (first + second === total) pairs += 1;
  return [total, pairs / 36];
});

/** Lesson 3: P(2X = d) for double the score of one fair die: each of the six doubles is equally likely. */
export const DOUBLED_DIE_TABLE = Array.from({ length: 6 }, (_, i) => [2 * (i + 1), 1 / 6]);

/** Lesson 5: two independent normal variables, as (mean, variance), and their difference. */
export const MACHINE_X = { mean: 12, variance: 4 };
export const MACHINE_Y = { mean: 8, variance: 2.25 };
export const MACHINE_DIFFERENCE = { mean: MACHINE_X.mean - MACHINE_Y.mean, variance: MACHINE_X.variance + MACHINE_Y.variance };
export const normalDensity = ({ mean, variance }) => (x) => Math.exp(-((x - mean) ** 2) / (2 * variance)) / Math.sqrt(2 * Math.PI * variance);

export const FIGURES = {
  // ---- lesson 3: the total of two dice ----
  'linear-combinations-dice-total': () => distributionBars({
    table: DICE_TOTAL_TABLE,
    xlabel: 'Total of two dice, T',
    ylabel: 'Probability',
    id: 'linear-combinations-dice-total',
    title: 'A bar chart of the total of two fair dice',
    desc: 'Eleven bars, at the totals 2 to 12. The bars rise in equal steps from the shortest at 2 up to the tallest in the middle, then fall in equal steps to the shortest at 12. The chart is a triangle with a flat top of a single bar, and it is symmetrical about the middle bar. A total of 2 or 12 is the least likely.',
  }),

  // ---- lesson 3: double the score of one die, on the same two scales as the total of two dice ----
  'linear-combinations-doubled-die': () => distributionBars({
    table: DOUBLED_DIE_TABLE,
    xlabel: 'Double one die, 2X',
    ylabel: 'Probability',
    id: 'linear-combinations-doubled-die',
    title: 'A bar chart of double the score of one fair die',
    desc: 'Six bars of equal height, at the even numbers from 2 to 12, on the same scales as the chart for the total of two dice. There is no peak in the middle: 2 and 12 are as likely as any other value, so the values are more spread out than the totals.',
  }),

  // ---- lesson 5: X, Y and X minus Y ----
  'linear-combinations-difference': () => densityCurve({
    fn: normalDensity(MACHINE_X),
    second: normalDensity(MACHINE_Y),
    third: normalDensity(MACHINE_DIFFERENCE),
    legend: ['X', 'Y', 'X minus Y'],
    domain: [-4, 18],
    xticks: [-4, 0, 4, 8, 12, 16],
    xlabel: 'Value',
    ylabel: 'Density',
    id: 'linear-combinations-difference',
    title: 'Three normal curves: X, Y and the difference X minus Y',
    desc: 'Three bell-shaped curves on one axis. The curve for X is centred at 12 and the curve for Y is centred at 8, and Y is a little narrower and taller. The curve for X minus Y is centred at 4, well to the left of both, and it is the widest and the lowest of the three: the difference varies more than either variable alone.',
  }),
};
