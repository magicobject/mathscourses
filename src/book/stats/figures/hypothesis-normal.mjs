// Figures for the "Testing a normal mean" topic page (src/pages/courses/a-level-statistics/hypothesis-normal.html).
// Each is a normal curve drawn by normalCurve() from the mean and standard deviation it shows, with the region the
// text talks about hatched. The cartons are the page's running example: one carton is N(500, 6 squared), and the mean
// of 9 cartons has standard deviation 6 / 3 = 2. The critical values are the ones the page states, to 2 decimal
// places; test-unit/stats-hypothesis-normal.test.mjs works them out again from the inverse normal.
// The question figure's title and description give its data (the mean, the standard deviation and where the hatching
// starts) but never the significance level: that is the question.
import { normalCurve } from '../figure-lib.mjs';

export const CARTONS = Object.freeze({ mu: 500, sigma: 6, n: 9 });
const MEAN_SD = CARTONS.sigma / Math.sqrt(CARTONS.n);

// The critical values the page states (lessons 3 and 4).
export const ONE_TAIL_CRITICAL = 496.71;
export const TWO_TAIL_CRITICALS = Object.freeze([496.08, 503.92]);

// The question figure: the sample mean has mean 45 and standard deviation 1, hatched from 47.33 up.
export const WHICH_LEVEL = Object.freeze({ mu: 45, sigma: 1, from: 47.33 });

const ticksText = (mu, sd) => [-3, -2, -1, 0, 1, 2, 3].map((k) => mu + k * sd).join(', ');

export const FIGURES = {
  // ---- lesson 1: one carton, P(X < 496) hatched ----
  'hypothesis-normal-one-carton': () => normalCurve({
    mu: CARTONS.mu,
    sigma: CARTONS.sigma,
    shade: [{ to: 496 }],
    xlabel: 'Volume of one carton, x (millilitres)',
    id: 'hypothesis-normal-one-carton',
    title: 'The normal curve for one carton, mean 500 and standard deviation 6, with the area below 496 hatched',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, CARTONS.sigma)} millilitres. The area under the curve to the left of 496 millilitres, two thirds of a standard deviation below the mean, is hatched.`,
  }),

  // ---- lesson 1: the mean of 9 cartons, P(sample mean < 496) hatched ----
  'hypothesis-normal-nine-cartons': () => normalCurve({
    mu: CARTONS.mu,
    sigma: MEAN_SD,
    shade: [{ to: 496 }],
    xlabel: 'Mean volume of 9 cartons (millilitres)',
    id: 'hypothesis-normal-nine-cartons',
    title: 'The normal curve for the mean of 9 cartons, mean 500 and standard deviation 2, with the area below 496 hatched',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, MEAN_SD)} millilitres. The area under the curve to the left of 496 millilitres, two standard deviations below the mean, is hatched: a thin tail on the left.`,
  }),

  // ---- lesson 3: the critical region for H1: mu < 500 at 5% ----
  'hypothesis-normal-cartons-region': () => normalCurve({
    mu: CARTONS.mu,
    sigma: MEAN_SD,
    shade: [{ to: ONE_TAIL_CRITICAL }],
    xlabel: 'Mean volume of 9 cartons (millilitres)',
    id: 'hypothesis-normal-cartons-region',
    title: 'The critical region for the mean of 9 cartons, in the lower tail',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, MEAN_SD)} millilitres. The area to the left of ${ONE_TAIL_CRITICAL} millilitres is hatched: this is the critical region.`,
  }),

  // ---- lesson 4: the two-tailed critical region at 5% ----
  'hypothesis-normal-cartons-two-tails': () => normalCurve({
    mu: CARTONS.mu,
    sigma: MEAN_SD,
    shade: [{ to: TWO_TAIL_CRITICALS[0] }, { from: TWO_TAIL_CRITICALS[1] }],
    xlabel: 'Mean volume of 9 cartons (millilitres)',
    id: 'hypothesis-normal-cartons-two-tails',
    title: 'The two-tailed critical region for the mean of 9 cartons',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, MEAN_SD)} millilitres. Two tails are hatched, the same size: the area to the left of ${TWO_TAIL_CRITICALS[0]} millilitres and the area to the right of ${TWO_TAIL_CRITICALS[1]} millilitres. Together they are the critical region.`,
  }),

  // ---- lesson 3 question: which significance level? ----
  'hypothesis-normal-which-level': () => normalCurve({
    mu: WHICH_LEVEL.mu,
    sigma: WHICH_LEVEL.sigma,
    shade: [{ from: WHICH_LEVEL.from }],
    xlabel: 'Sample mean',
    id: 'hypothesis-normal-which-level',
    title: 'A critical region in the upper tail of the distribution of a sample mean',
    desc: `A bell-shaped curve for the sample mean, highest at ${WHICH_LEVEL.mu}, with standard deviation ${WHICH_LEVEL.sigma} and the axis marked at ${ticksText(WHICH_LEVEL.mu, WHICH_LEVEL.sigma)}. The area to the right of ${WHICH_LEVEL.from} is hatched: this is the critical region.`,
  }),
};
