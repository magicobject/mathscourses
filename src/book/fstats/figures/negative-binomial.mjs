// Figures for The negative binomial distribution topic page (src/pages/courses/further-statistics/negative-binomial.html).
// The bars are drawn from the formula nCr(x - 1, r - 1) p^r (1 - p)^(x - r) itself, so a picture cannot disagree with the
// working on the page. A negative binomial variable has no largest value, so each chart stops where the probability left
// out is under 0.004; distributionBars needs its bars to total 1, so every bar is divided by the total of the bars shown,
// a change too small to see. A probability that is exactly half way (0.1875) is rounded up, so it reads 0.188, not 0.187. Each description lists the true probabilities, to 3 decimal places, and never an answer to a question.
import { distributionBars, trialStrip } from '../figure-lib.mjs';
import { negativeBinomialPmf } from '../../../../scripts/fstats-distributions.mjs';

/** The bars for x = r to `largest`, each divided by the total of the bars shown so that they add up to 1. */
const barsFor = (r, p, largest) => {
  const xs = Array.from({ length: largest - r + 1 }, (_, i) => r + i);
  const trueBars = xs.map((x) => [x, negativeBinomialPmf(x, r, p)]);
  const total = trueBars.reduce((sum, [, probability]) => sum + probability, 0);
  return { bars: trueBars.map(([x, probability]) => [x, probability / total]), listed: trueBars.map(([x, probability]) => `${x}: ${(probability + 1e-12).toFixed(3)}`).join(', ') };
};

const HALF = barsFor(3, 0.5, 15);
const SMALL = barsFor(3, 0.15, 60);

export const FIGURES = {
  // ---- lesson 1: the third success is on trial 7 ----
  'negative-binomial-strip-seven': () => trialStrip({
    outcomes: ['F', 'S', 'F', 'F', 'S', 'F', 'S'],
    id: 'negative-binomial-strip-seven',
    title: 'Seven trials in a row, with successes on trials 2, 5 and 7',
    desc: 'Seven boxes numbered 1 to 7. Boxes 2, 5 and 7 hold S, for a success, and have a thicker border. Boxes 1, 3, 4 and 6 hold F, for a failure. The third success is on trial 7.',
  }),

  // ---- lesson 2: the last success is fixed, the earlier ones can go anywhere ----
  'negative-binomial-strip-last': () => trialStrip({
    outcomes: ['?', '?', '?', '?', 'S'],
    id: 'negative-binomial-strip-last',
    title: 'Five trials: the first four are not yet known, and trial 5 is the third success',
    desc: 'Five boxes numbered 1 to 5. Boxes 1 to 4 hold a question mark, because two of them are successes and two are failures, in any places. Box 5 holds S, for the third success, and has a thicker border.',
  }),

  // ---- lesson 2: the bars rise to a peak and then fall ----
  'negative-binomial-three-half': () => distributionBars({
    table: HALF.bars,
    xlabel: 'Trial of the third success, x',
    id: 'negative-binomial-three-half',
    title: 'A bar chart of the negative binomial distribution NB(3, 0.5)',
    desc: `Thirteen thin bars, at x = 3 to 15. The bars rise from x = 3 to equal peaks at x = 4 and x = 5, then fall in a short tail to the right. The heights are, as x: P(X = x), ${HALF.listed}. Values above 15 have a total probability of about 0.004 and are not drawn.`,
  }),
  'negative-binomial-three-small': () => distributionBars({
    table: SMALL.bars,
    xlabel: 'Trial of the third success, x',
    xTickStep: 5,
    id: 'negative-binomial-three-small',
    title: 'A bar chart of the negative binomial distribution NB(3, 0.15)',
    desc: `Fifty-eight thin bars, at x = 3 to 60. The bars rise slowly to a low, wide peak and fall in a long tail to the right. The heights are, as x: P(X = x), ${SMALL.listed}. Values above 60 have a total probability of about 0.004 and are not drawn.`,
  }),
};
