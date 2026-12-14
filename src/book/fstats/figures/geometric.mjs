// Figures for The geometric distribution topic page (src/pages/courses/further-statistics/geometric.html).
// The bars are drawn from the formula (1 - p)^(x - 1) p itself, so a picture cannot disagree with the working on the
// page. A geometric variable has no largest value, so each chart stops where the probability left out, (1 - p)^largest,
// is under 0.004; distributionBars needs its bars to total 1, so every bar is divided by the total of the bars shown, a
// change too small to see. Each description lists the true probabilities, to 3 decimal places, and never an answer to a question.
import { distributionBars, trialStrip } from '../figure-lib.mjs';

/** The bars for x = 1 to `largest`, each divided by the total of the bars shown so that they add up to 1. */
const barsFor = (p, largest) => {
  const true_ = Array.from({ length: largest }, (_, i) => [i + 1, (1 - p) ** i * p]);
  const total = true_.reduce((sum, [, probability]) => sum + probability, 0);
  return { bars: true_.map(([x, probability]) => [x, probability / total]), listed: true_.map(([x, probability]) => `${x}: ${probability.toFixed(3)}`).join(', ') };
};

const HALF = barsFor(0.5, 10);
const FIFTH = barsFor(0.2, 25);

export const FIGURES = {
  // ---- lesson 1: three failures, then the first success ----
  'geometric-strip': () => trialStrip({
    outcomes: ['F', 'F', 'F', 'S'],
    id: 'geometric-strip',
    title: 'Four trials in a row: failure, failure, failure, success',
    desc: 'Four boxes numbered 1 to 4. Boxes 1, 2 and 3 hold F, for a failure. Box 4 holds S, for a success, and has a thicker border. The first success is on trial 4.',
  }),

  // ---- lesson 2: the bars always fall from x = 1 ----
  'geometric-half': () => distributionBars({
    table: HALF.bars,
    xlabel: 'Trial of the first success, x',
    id: 'geometric-half',
    title: 'A bar chart of the geometric distribution Geo(0.5)',
    desc: `Ten thin bars, at x = 1 to 10, each half the height of the one before. The tallest is at x = 1. The heights are, as x: P(X = x), ${HALF.listed}. Values above 10 have a total probability of about 0.001 and are not drawn.`,
  }),
  'geometric-fifth': () => distributionBars({
    table: FIFTH.bars,
    xlabel: 'Trial of the first success, x',
    xTickStep: 2,
    id: 'geometric-fifth',
    title: 'A bar chart of the geometric distribution Geo(0.2)',
    desc: `Twenty-five thin bars, at x = 1 to 25, each 0.8 times the height of the one before, so they fall slowly in a long tail to the right. The tallest is at x = 1. The heights are, as x: P(X = x), ${FIFTH.listed}. Values above 25 have a total probability of about 0.004 and are not drawn.`,
  }),
};
