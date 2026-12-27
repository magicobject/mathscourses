// Figures for the Size and power functions topic page (src/pages/courses/further-statistics/power-functions.html).
// Lesson 3 draws the two power functions it is about: the beekeeper's, with the points its table gives, and the
// coastguard's, read across from a power of 0.5. Lesson 4 draws the power functions of the two tests it compares, the
// first solid and the second dashed. Every curve comes from the binomial and Poisson engine
// (scripts/fstats-distributions.mjs), so no picture can disagree with the working on the page. Lesson 1 has
// the same critical region under three true probabilities. No description gives the answer to a question.
import { densityCurve, distributionBars } from '../figure-lib.mjs';
import { binomialPmf } from '../../../../scripts/fstats-distributions.mjs';
import { binomialCdf, poissonCdf } from '../../../../scripts/fstats-distributions.mjs';

/** The two tests of lesson 4: H0 p = 0.2 against H1 p > 0.2, each with its number of trials and smallest count in the
 * critical region. */
export const NULL_PROBABILITY = 0.2;
export const TEST_A = { trials: 10, smallestRejected: 5 };
export const TEST_B = { trials: 20, smallestRejected: 8 };

/** The power function of an upper-tail binomial test: P(X >= smallestRejected) with X ~ B(trials, p). */
export const powerOf = ({ trials, smallestRejected }) => (p) => 1 - binomialCdf(smallestRejected - 1, trials, p);

/** The beekeeper's test of lesson 2: H0 p = 0.25, 5 hives, rejecting if 4 or more swarm; and the values lesson 3 plots. */
export const HIVE_TEST = { trials: 5, smallestRejected: 4 };
export const HIVE_VALUES = [0.25, 0.5, 0.75, 1];
/** The coastguard's test of lesson 2: H0 lambda = 5, rejecting if there is at most 1 call-out in the month. */
export const COASTGUARD_NULL_MEAN = 5;
export const COASTGUARD_LARGEST_REJECTED = 1;
export const coastguardPower = (lambda) => (lambda <= 0 ? 1 : poissonCdf(COASTGUARD_LARGEST_REJECTED, lambda));
/** The mean at which the coastguard's test has a power of 0.5, found by halving an interval (the power falls as lambda rises). */
export const HALF_POWER_MEAN = (() => {
  let [low, high] = [0, COASTGUARD_NULL_MEAN];
  for (let i = 0; i < 60; i += 1) { const middle = (low + high) / 2; if (coastguardPower(middle) > 0.5) low = middle; else high = middle; }
  return (low + high) / 2;
})();

/** The florist's test of lessons 1 and 2: 20 roses, rejecting H0 if 5 or more wilt, at three true probabilities. */
export const ROSE_TEST = { trials: 20, smallestRejected: 5 };
const ROSE_DESCRIPTIONS = {
  0.1: 'The tallest bars are at 1 and 2. The hatched bars, from 5 upwards, are small: together they are the size of the test.',
  0.2: 'The tallest bar is at 4. The hatched bars, from 5 upwards, are now a large part of the whole, but less than half.',
  0.3: 'The tallest bar is at 6. Most of the distribution is now in the hatched bars, from 5 upwards.',
};
const rosesBarsFor = (probability) => {
  const counts = Array.from({ length: ROSE_TEST.trials + 1 }, (_, x) => x);
  return distributionBars({
    table: counts.map((x) => [x, binomialPmf(x, ROSE_TEST.trials, probability)]),
    highlight: counts.filter((x) => x >= ROSE_TEST.smallestRejected),
    xlabel: `Roses that wilt, x, if p = ${probability}`,
    xTickStep: 5,
    yStep: 0.05,
    ymax: 0.35, // one scale for the three charts, so their bars can be compared
    id: `power-functions-roses-${probability * 10}`,
    title: `A bar chart of the number of roses that wilt if the true probability is ${probability}, with the critical region hatched`,
    desc: `Bars for 0 to 20 roses. ${ROSE_DESCRIPTIONS[probability]}`,
  });
};

export const FIGURES = {
  // ---- lesson 3: a rising power function, through the points worked out for it ----
  'power-functions-rising': () => densityCurve({
    fn: powerOf(HIVE_TEST),
    domain: [0, 1],
    ymax: 1.15,
    xticks: [0, ...HIVE_VALUES],
    yticks: [0, 1], // no more: the next question asks where the power reaches 0.5
    points: HIVE_VALUES,
    callouts: [{ x: 0.3, y: 0.42, text: 'the size, at the value in H0', to: [0.25, 0.04] }],
    xlabel: 'True probability, p',
    ylabel: 'Power',
    id: 'power-functions-rising',
    title: 'The power function of the beekeeper\u2019s test, an upper-tail test',
    desc: 'An S-shaped curve that starts at 0 on the left, stays low at first, then climbs to 1 at the right-hand edge. Four dots mark the points worked out in the text. The first, at the value in H0, is close to the axis and is labelled as the size of the test.',
  }),
  // ---- lesson 3: a falling power function, read across from a power and down to the mean ----
  'power-functions-falling': () => densityCurve({
    fn: coastguardPower,
    domain: [0, 6],
    ymax: 1.15,
    xticks: [0, 1, 2, 3, 4, 5, 6],
    yticks: [0, 0.5, 1],
    readings: [{ x: HALF_POWER_MEAN }],
    points: [COASTGUARD_NULL_MEAN],
    callouts: [{ x: 4.6, y: 0.4, text: 'the size, at the mean in H0', to: [5, 0.07] }],
    axisBands: [{ axis: 'x', from: 0, to: HALF_POWER_MEAN }],
    xlabel: 'True mean, \u03bb',
    ylabel: 'Power',
    id: 'power-functions-falling',
    title: 'The power function of the coastguard\u2019s test, a lower-tail test, read across from a power of one half',
    desc: 'A curve that starts at 1 on the left and falls towards 0 as the true mean rises. A dashed line runs across from a power of one half to the curve and down to the axis, between 1 and 2. The stretch of the axis to the left of it, where the power is at least one half, is drawn thick. A dot at the mean in H0, low on the right, is labelled as the size of the test.',
  }),
  'power-functions-two-tests': () => densityCurve({
    fn: powerOf(TEST_A),
    second: powerOf(TEST_B),
    domain: [0, 1],
    xticks: [0, 0.2, 0.4, 0.6, 0.8, 1],
    ymax: 1.3,
    legend: ['Test A, 10 trials', 'Test B, 20 trials'],
    marks: [{ x: NULL_PROBABILITY, label: 'value in H0' }],
    xlabel: 'True probability, p',
    ylabel: 'Power',
    id: 'power-functions-two-tests',
    title: 'The power functions of two tests of the same null hypothesis, one solid and one dashed',
    desc: 'Two S-shaped curves that start at 0 on the left and rise to 1 on the right. A marked line shows the value in H0. At that line both curves are low and almost equal: they are the two sizes. To the right of it the dashed curve, for test B with 20 trials, rises sooner and more steeply than the solid curve, for test A with 10 trials, so test B has the higher power from about 21 in 100 upwards.',
  }),

  // ---- lesson 2: one critical region under three true values ----
  ...Object.fromEntries([0.1, 0.2, 0.3].map((probability) => [`power-functions-roses-${probability * 10}`, () => rosesBarsFor(probability)])),
};
