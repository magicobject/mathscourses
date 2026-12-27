// Figures for the "Testing a normal mean" topic page (src/pages/courses/a-level-statistics/hypothesis-normal.html).
// Each is a normal curve drawn by normalCurve() from the mean and standard deviation it shows, with the region the
// text talks about hatched. The cartons are the page's running example: one carton is N(500, 6 squared), and the mean
// of 9 cartons has standard deviation 6 / 3 = 2. The critical values are the ones the page states, to 2 decimal
// places; test-unit/stats-hypothesis-normal.test.mjs works them out again from the inverse normal.
// The question figure's title and description give its data (the mean, the standard deviation and where the hatching
// starts) but never the significance level: that is the question.
import { finish, frame, normalCurve } from '../figure-lib.mjs';
import { drawOver, levelArrow, picture, stroke, words } from '../figure-extras.mjs';

export const CARTONS = Object.freeze({ mu: 500, sigma: 6, n: 9 });
const MEAN_SD = CARTONS.sigma / Math.sqrt(CARTONS.n);

// The critical values the page states (lessons 3 and 4).
export const ONE_TAIL_CRITICAL = 496.71;
export const TWO_TAIL_CRITICALS = Object.freeze([496.08, 503.92]);

// The question figure: the sample mean has mean 45 and standard deviation 1, hatched from 47.33 up.
export const WHICH_LEVEL = Object.freeze({ mu: 45, sigma: 1, from: 47.33 });

const ticksText = (mu, sd) => [-3, -2, -1, 0, 1, 2, 3].map((k) => mu + k * sd).join(', ');

// Lesson 2: the mean of the customer's 9 cartons.
export const OBSERVED_MEAN = 496.3;

/** A finished picture of the mean of 9 cartons with a dashed line at the customer's mean, 496.3, and its value above. */
function withObservedMean(svg) {
  const [left, base, right] = /<line class="axis" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)"/.exec(svg).slice(1).map(Number);
  const x = left + ((OBSERVED_MEAN - (CARTONS.mu - 4 * MEAN_SD)) / (8 * MEAN_SD)) * (right - left);
  return drawOver(svg, `<g data-observed="${OBSERVED_MEAN}">${stroke(x, base - 100, x, base, 'guide')}${words(x + 8, base - 110, `${OBSERVED_MEAN}`, { anchor: 'end' })}</g>`);
}

export const FIGURES = {
  // ---- lesson 1: one carton and the mean of 9 cartons on one scale ----
  'hypothesis-normal-one-scale': () => {
    const density = (sd) => (x) => Math.exp(-(((x - CARTONS.mu) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI));
    const p = frame('normalCurve', { xmin: 482, xmax: 518, ymax: 0.215, xticks: [482, 488, 494, 500, 506, 512, 518], xlabel: 'Volume (millilitres)', leftAxis: false, height: 460 });
    p.curve(density(CARTONS.sigma), { samples: 400 }).curve(density(MEAN_SD), { samples: 400, cls: 'curve-b' });
    p.raw(words(p.X(503.4), p.Y(0.15), 'mean of 9', { anchor: 'start' }) + words(p.X(507.4), p.Y(0.055), 'one carton', { anchor: 'start' }));
    return finish('normalCurve', p, {
      id: 'hypothesis-normal-one-scale',
      title: 'The curve for one carton and the curve for the mean of 9 cartons, on the same axes',
      desc: 'Two bell-shaped curves, both highest at 500 millilitres, on one axis from 482 to 518. The solid curve, for one carton, has standard deviation 6: it is low and wide. The dashed curve, for the mean of 9 cartons, has standard deviation 2: it is three times as tall and three times as narrow.',
    }, ` data-sigmas="${CARTONS.sigma} ${MEAN_SD}"`);
  },

  // ---- lesson 2: the p-value, P(sample mean at most 496.3) ----
  'hypothesis-normal-p-value': () => withObservedMean(normalCurve({
    mu: CARTONS.mu,
    sigma: MEAN_SD,
    shade: [{ to: OBSERVED_MEAN }],
    xlabel: 'Mean volume of 9 cartons (millilitres)',
    id: 'hypothesis-normal-p-value',
    title: 'The p-value for the mean of 9 cartons, as an area in the lower tail',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, MEAN_SD)} millilitres. A dashed line marks the customer\u2019s mean, ${OBSERVED_MEAN} millilitres. The small area to its left is hatched.`,
  })),

  // ---- lesson 4: a close-up of the two critical values and the customer's mean ----
  'hypothesis-normal-close-up': () => {
    const X = (value) => 60 + (value - 495.5) * 300;
    const axis = 130;
    const reach = (critical, y) => `<g data-reject-to="${critical}">${levelArrow(X(critical), X(495.5), y)}${stroke(X(critical), y - 12, X(critical), y + 12, 'line')}</g>`;
    const ticks = [495.5, 496, 496.5, 497, 497.5].map((value) => stroke(X(value), axis, X(value), axis + 8, 'tick') + words(X(value), axis + 32, `${value}`, { size: 'small' })).join('');
    const marks = [[TWO_TAIL_CRITICALS[0], 40], [ONE_TAIL_CRITICAL, 40]].map(([value, rise]) => stroke(X(value), axis - rise, X(value), axis, 'line') + words(X(value), axis - rise - 10, `${value}`)).join('');
    return picture('closeUp', {
      id: 'hypothesis-normal-close-up',
      title: 'A close-up of the axis from 495.5 to 497.5, with the two critical values and the customer\u2019s mean',
      desc: `A number line from 495.5 to 497.5 millilitres. Lines mark ${TWO_TAIL_CRITICALS[0]} and ${ONE_TAIL_CRITICAL}, and a dashed line with a dot marks the customer\u2019s mean, ${OBSERVED_MEAN}, between them. Below it are two arrows that run to the left. The one-tailed test rejects at ${ONE_TAIL_CRITICAL} or less, and that arrow passes under ${OBSERVED_MEAN}. The lower part of the two-tailed test rejects at ${TWO_TAIL_CRITICALS[0]} or less, and that arrow does not reach ${OBSERVED_MEAN}.`,
      height: 390,
    }, stroke(X(495.5), axis, X(497.5), axis, 'axis') + ticks + marks
      + `<g data-observed="${OBSERVED_MEAN}">${stroke(X(OBSERVED_MEAN), axis - 78, X(OBSERVED_MEAN), 330, 'guide')}<circle class="pt" cx="${X(OBSERVED_MEAN).toFixed(2)}" cy="${axis}" r="7"/>${words(X(OBSERVED_MEAN), axis - 90, `${OBSERVED_MEAN}`, { alt: true })}</g>`
      + reach(ONE_TAIL_CRITICAL, 206) + words(X(ONE_TAIL_CRITICAL) + 16, 213, 'one-tailed: reject', { anchor: 'start', size: 'small' })
      + reach(TWO_TAIL_CRITICALS[0], 290) + words(X(OBSERVED_MEAN) + 16, 297, 'two-tailed: reject (lower part)', { anchor: 'start', size: 'small' }));
  },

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
  'hypothesis-normal-cartons-region': () => withObservedMean(normalCurve({
    mu: CARTONS.mu,
    sigma: MEAN_SD,
    shade: [{ to: ONE_TAIL_CRITICAL }],
    xlabel: 'Mean volume of 9 cartons (millilitres)',
    id: 'hypothesis-normal-cartons-region',
    title: 'The critical region for the mean of 9 cartons, in the lower tail',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, MEAN_SD)} millilitres. The area to the left of ${ONE_TAIL_CRITICAL} millilitres is hatched: this is the critical region. A dashed line marks the customer\u2019s mean, ${OBSERVED_MEAN} millilitres, inside it.`,
  })),

  // ---- lesson 4: the two-tailed critical region at 5% ----
  'hypothesis-normal-cartons-two-tails': () => withObservedMean(normalCurve({
    mu: CARTONS.mu,
    sigma: MEAN_SD,
    shade: [{ to: TWO_TAIL_CRITICALS[0] }, { from: TWO_TAIL_CRITICALS[1] }],
    xlabel: 'Mean volume of 9 cartons (millilitres)',
    id: 'hypothesis-normal-cartons-two-tails',
    title: 'The two-tailed critical region for the mean of 9 cartons',
    desc: `A bell-shaped curve, highest at 500 millilitres, with the axis marked at ${ticksText(CARTONS.mu, MEAN_SD)} millilitres. Two tails are hatched, the same size: the area to the left of ${TWO_TAIL_CRITICALS[0]} millilitres and the area to the right of ${TWO_TAIL_CRITICALS[1]} millilitres. Together they are the critical region. A dashed line marks the customer\u2019s mean, ${OBSERVED_MEAN} millilitres, just to the right of the lower tail.`,
  })),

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
