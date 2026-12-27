// Figures for The sample mean and the central limit theorem topic page (src/pages/courses/further-statistics/central-limit-theorem.html).
// Lesson 2 shows the exact distribution of the mean of 1, 2, 5 and 30 fair dice. Each is computed here by adding one die
// at a time to the table of totals (a convolution), so the pictures cannot disagree with the text. A description never
// gives a number a question asks for. The same four charts are drawn for a skewed population, the repairs. Lesson 3 draws one loaf and the mean of 4 loaves on the same
// scales, each from its own mean and standard deviation, with the area below the same weight hatched on each.
import { distributionBars, densityCurve, horizontalBars } from '../figure-lib.mjs';
import { normalCdf } from '../../../../scripts/fstats-distributions.mjs';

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

/** Lesson 3: the weight of one loaf in grams, the mean of 4 loaves (standard deviation 20 / sqrt(4)), and the weight asked about. */
export const ONE_LOAF = { mu: 800, sigma: 20 };
export const LOAVES_IN_SAMPLE = 4;
export const MEAN_OF_LOAVES = { mu: ONE_LOAF.mu, sigma: ONE_LOAF.sigma / Math.sqrt(LOAVES_IN_SAMPLE) };
export const LIGHT_WEIGHT = 790;
export const normalDensity = ({ mu, sigma }) => (x) => Math.exp(-(((x - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));
/** The probability of a value under 790 g, to 4 decimal places, as the page gives it. */
export const chanceUnderLightWeight = ({ mu, sigma }) => normalCdf((LIGHT_WEIGHT - mu) / sigma).toFixed(4);

// Both pictures have the same two scales, so the curves can be compared by eye.
const LOAF_PICTURE = {
  domain: [740, 860],
  ymax: normalDensity(MEAN_OF_LOAVES)(MEAN_OF_LOAVES.mu) * 1.15,
  xticks: [740, 760, LIGHT_WEIGHT, 800, 820, 840, 860],
  ylabel: 'Density',
};

/** Lesson 1's skewed population: the repairs a bicycle needs in a year, as [repairs, probability]. */
export const REPAIRS = [[0, 0.5], [1, 0.2], [2, 0.2], [4, 0.1]];
/** The exact distribution of the mean of `bicycles` values from it, built by adding one bicycle at a time. */
export function meanOfRepairsTable(bicycles) {
  let totals = new Map([[0, 1]]);
  for (let bicycle = 0; bicycle < bicycles; bicycle += 1) {
    const next = new Map();
    for (const [total, probability] of totals) for (const [repairs, chance] of REPAIRS) next.set(total + repairs, (next.get(total + repairs) ?? 0) + probability * chance);
    totals = next;
  }
  return [...totals].sort((a, b) => a[0] - b[0]).map(([total, probability]) => [total / bicycles, probability]);
}
const REPAIRS_DESCRIPTIONS = {
  1: 'Four bars, at 0, 1, 2 and 4. The bar at 0 is by far the tallest and the bar at 4 is the shortest, with a gap at 3: a long tail to the right.',
  2: 'Eight bars. The three tallest are at the left, at 0, 0.5 and 1, and the rest fall away to the right in a long uneven tail.',
  5: 'Twenty thin bars. There is now a hump, but it is to the left of the middle of the axis, with a longer tail on the right than on the left.',
  30: 'Many very thin bars in a narrow bell shape near 1. It is almost the same on both sides, with only a slightly longer tail on the right.',
};
const repairsBarsFor = (bicycles) => distributionBars({
  table: meanOfRepairsTable(bicycles),
  xlabel: bicycles === 1 ? 'Repairs to 1 bicycle' : `Mean repairs, ${bicycles} bicycles`,
  ylabel: 'Probability',
  xTickStep: bicycles,
  id: `central-limit-theorem-repairs-${bicycles}`,
  title: `A bar chart of the ${bicycles === 1 ? 'repairs to one bicycle' : `mean number of repairs to ${bicycles} bicycles`}`,
  desc: REPAIRS_DESCRIPTIONS[bicycles],
});

/** Lesson 5: the sample sizes whose standard errors the text compares. */
export const LOAF_SAMPLE_SIZES = [4, 16, 100, 400];

export const FIGURES = {
  ...Object.fromEntries([1, 2, 5, 30].map((dice) => [`central-limit-theorem-dice-${dice}`, () => barsFor(dice)])),
  // ---- lesson 3: the same weight, on the curve for one loaf and then on the curve for the mean of 4 loaves ----
  'central-limit-theorem-one-loaf': () => densityCurve({
    ...LOAF_PICTURE,
    fn: normalDensity(ONE_LOAF),
    shade: [{ from: 740, to: LIGHT_WEIGHT }],
    callouts: [{ x: 766, y: 0.028, text: `area ${chanceUnderLightWeight(ONE_LOAF)}`, to: [781, normalDensity(ONE_LOAF)(781) * 0.6] }],
    xlabel: 'Weight of one loaf, g',
    id: 'central-limit-theorem-one-loaf',
    title: 'The normal curve for the weight of one loaf, with the area under 790 g hatched',
    desc: 'A low, wide bell-shaped curve centred at 800. The area under it to the left of 790 is hatched and labelled. It is a large part of the left half of the curve.',
  }),
  'central-limit-theorem-mean-of-loaves': () => densityCurve({
    ...LOAF_PICTURE,
    fn: normalDensity(ONE_LOAF),
    second: normalDensity(MEAN_OF_LOAVES),
    legend: ['One loaf', 'Mean of 4'],
    shadeSecond: [{ from: 740, to: LIGHT_WEIGHT }],
    callouts: [{ x: 766, y: 0.028, text: `area ${chanceUnderLightWeight(MEAN_OF_LOAVES)}`, to: [786.5, normalDensity(MEAN_OF_LOAVES)(786.5) * 0.6] }],
    xlabel: 'Weight, g',
    id: 'central-limit-theorem-mean-of-loaves',
    title: 'The normal curve for the mean weight of 4 loaves, over the curve for one loaf, with the area under 790 g hatched',
    desc: 'Two bell-shaped curves, both centred at 800, on the same scales as the picture for one loaf. The solid curve is one loaf again. The dashed curve, for the mean of 4 loaves, is half as wide and twice as tall. The area under the dashed curve to the left of 790 is hatched and labelled. It is smaller than the area hatched for one loaf.',
  }),

  // ---- lesson 2: the same sequence for a skewed population ----
  ...Object.fromEntries([1, 2, 5, 30].map((bicycles) => [`central-limit-theorem-repairs-${bicycles}`, () => repairsBarsFor(bicycles)])),

  // ---- lesson 5: the standard error falls more and more slowly as the sample grows ----
  'central-limit-theorem-standard-errors': () => horizontalBars({
    categories: LOAF_SAMPLE_SIZES.map((loaves) => `${loaves} loaves`),
    values: LOAF_SAMPLE_SIZES.map((loaves) => ONE_LOAF.sigma / Math.sqrt(loaves)),
    xlabel: 'Standard error, g',
    id: 'central-limit-theorem-standard-errors',
    title: 'The standard error of the mean for samples of 4, 16, 100 and 400 loaves',
    desc: 'Four horizontal bars, each shorter than the one above it. They are 10 g for 4 loaves, 5 g for 16, 2 g for 100 and 1 g for 400. The first two differ by much more than the last two.',
  }),
};
