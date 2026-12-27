// Figures for The negative binomial distribution topic page (src/pages/courses/further-statistics/negative-binomial.html).
// The bars are drawn from the formula nCr(x - 1, r - 1) p^r (1 - p)^(x - r) itself, so a picture cannot disagree with the
// working on the page. A negative binomial variable has no largest value, so each chart stops where the probability left
// out is under 0.004; distributionBars needs its bars to total 1, so every bar is divided by the total of the bars shown,
// a change too small to see. A probability that is exactly half way (0.1875) is rounded up, so it reads 0.188, not 0.187. Each description lists the true probabilities, to 3 decimal places, and never an answer to a question.
import { distributionBars, trialStrip } from '../figure-lib.mjs';
import { sketch } from '../diagram-lib.mjs';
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

/** Lesson 1's seven trials, used again in lessons 3 and 4: the third success is on trial 7. */
export const SEVEN_TRIALS = ['F', 'S', 'F', 'F', 'S', 'F', 'S'];
/** The number of trials in each wait: from just after one success up to and including the next. */
export const waitsIn = (trials) => trials.join('').split('S').slice(0, -1).map((failures) => failures.length + 1);
/** A row of trials, a success in a box with a thick border as well as its letter. */
const trialBoxes = (s, x, y, side, trials) => trials.forEach((outcome, i) => s.box(x + i * side, y, side - 6, side - 6, outcome, { look: outcome === 'S' ? 'strong' : 'plain', data: { trial: i + 1, outcome } }));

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

  // ---- lesson 3: the wait for the third success, cut after each success ----
  'negative-binomial-three-waits': () => {
    const side = 88;
    const waits = waitsIn(SEVEN_TRIALS);
    const s = sketch({
      figure: 'waits',
      height: 160,
      data: { waits: waits.join(',') },
      id: 'negative-binomial-three-waits',
      title: 'Seven trials cut into three waits, each ending in a success',
      desc: 'Seven boxes: F, S, F, F, S, F, S. A bracket under the first two is labelled W1 = 2, a bracket under the next three is labelled W2 = 3, and a bracket under the last two is labelled W3 = 2. Every bracket ends at a success.',
    });
    trialBoxes(s, 54, 14, side, SEVEN_TRIALS);
    let before = 0;
    waits.forEach((wait, i) => {
      s.bracket(54 + before * side, 54 + (before + wait) * side - 6, 116, `W_${i + 1} = ${wait}`);
      before += wait;
    });
    return s.svg();
  },

  // ---- lesson 4: what is fixed and what is counted ----
  'negative-binomial-three-models': () => {
    const s = sketch({
      figure: 'threeModels',
      height: 372,
      id: 'negative-binomial-three-models',
      title: 'Three rows of trials: binomial, geometric and negative binomial',
      desc: 'Three rows of boxes. Binomial: seven trials, fixed in advance, with successes in any places, and the successes are counted. Geometric: the row stops at the first success, here trial 4, and the trials are counted. Negative binomial with r = 3: the row stops at the third success, here trial 7, and the trials are counted.',
    });
    const rows = [
      { name: 'Binomial: 7 trials fixed, count the S', trials: ['F', 'S', 'F', 'F', 'S', 'F', 'F'] },
      { name: 'Geometric: stop at the 1st S, count the trials', trials: ['F', 'F', 'F', 'S'] },
      { name: 'Negative binomial: stop at the 3rd S, count the trials', trials: SEVEN_TRIALS },
    ];
    rows.forEach(({ name, trials }, i) => {
      s.text(20, 28 + i * 122, name, { anchor: 'start' });
      trialBoxes(s, 20, 42 + i * 122, 68, trials);
    });
    return s.svg();
  },
};
