// Figures for The sample mean and the central limit theorem topic page (src/pages/courses/further-statistics/central-limit-theorem.html).
// Lesson 2 shows the exact distribution of the mean of 1, 2, 5 and 30 fair dice. Each is computed here by adding one die
// at a time to the table of totals (a convolution), so the pictures cannot disagree with the text. A description never
// gives a number a question asks for, and prints no decimal.
import { distributionBars } from '../figure-lib.mjs';

const FACES = [1, 2, 3, 4, 5, 6];

/** The exact distribution of the total of `dice` fair dice, as a Map from total to probability. */
export function totalOfDice(dice) {
  let totals = new Map([[0, 1]]);
  for (let roll = 0; roll < dice; roll += 1) {
    const next = new Map();
    for (const [total, probability] of totals) for (const face of FACES) next.set(total + face, (next.get(total + face) ?? 0) + probability / 6);
    totals = next;
  }
  return totals;
}

/** P(mean score = m) for the mean of `dice` fair dice, as [[m, probability], ...] in increasing order of m. */
export const meanOfDiceTable = (dice) => [...totalOfDice(dice)].sort((a, b) => a[0] - b[0]).map(([total, probability]) => [total / dice, probability]);

const DESCRIPTIONS = {
  1: 'Six bars of equal height, at the scores 1 to 6. The chart is flat, with no peak, because every score of a single die is equally likely.',
  2: 'Eleven bars. They rise in equal steps to a single tallest bar in the middle, then fall in equal steps, so the chart is a triangle. The middle is the most likely and the two ends are the least likely.',
  5: 'Twenty-six thin bars. The chart is a smooth hump, highest in the middle and falling away on both sides. The ends are very low, and the shape is much rounder than the triangle for two dice.',
  30: 'A hundred and fifty-one very thin bars. They form a smooth, symmetrical bell shape that is high in the middle and tails off on both sides. Every bar is close to the outline of a normal curve, and the chart is narrower than for five dice.',
};
const COUNT_WORDS = { 1: 'one die', 2: 'two dice', 5: 'five dice', 30: 'thirty dice' };

const barsFor = (dice) => distributionBars({
  table: meanOfDiceTable(dice),
  xlabel: `Mean score of ${dice === 1 ? '1 die' : `${dice} dice`}`,
  ylabel: 'Probability',
  xTickStep: dice === 1 ? 1 : dice,
  id: `central-limit-theorem-dice-${dice}`,
  title: `A bar chart of the mean score of ${COUNT_WORDS[dice]}`,
  desc: DESCRIPTIONS[dice],
});

export const FIGURES = Object.fromEntries([1, 2, 5, 30].map((dice) => [`central-limit-theorem-dice-${dice}`, () => barsFor(dice)]));
