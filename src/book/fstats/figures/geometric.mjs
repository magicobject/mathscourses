// Figures for The geometric distribution topic page (src/pages/courses/further-statistics/geometric.html).
// The bars are drawn from the formula (1 - p)^(x - 1) p itself, so a picture cannot disagree with the working on the
// page. A geometric variable has no largest value, so each chart stops where the probability left out, (1 - p)^largest,
// is under 0.004; distributionBars needs its bars to total 1, so every bar is divided by the total of the bars shown, a
// change too small to see. The descriptions list true probabilities to 3 decimal places, and never an answer to a question.
import { barsWithMean, distributionBars, trialStrip } from '../figure-lib.mjs';

/** The bars for x = 1 to `largest`, each divided by the total of the bars shown so that they add up to 1. */
const barsFor = (p, largest) => {
  const true_ = Array.from({ length: largest }, (_, i) => [i + 1, (1 - p) ** i * p]);
  const total = true_.reduce((sum, [, probability]) => sum + probability, 0);
  return { bars: true_.map(([x, probability]) => [x, probability / total]), listed: true_.map(([x, probability]) => `${x}: ${probability.toFixed(3)}`).join(', ') };
};

const HALF = barsFor(0.5, 10);
const FIFTH = barsFor(0.2, 25);

const wholeNumbers = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
// Lesson 3: rolls of a dice until the first six. Lesson 6: the basketball player, and the critical region.
const DICE = barsFor(1 / 6, 31);
const SHOTS = barsFor(0.4, 14);
const REGION = barsFor(0.3, 17);
/** The first value c of the 5% critical region X >= c when p = 0.3: the smallest with 0.7 to the power c - 1 at most 0.05. */
export const REGION_START = wholeNumbers(1, 17).find((c) => Math.pow(0.7, c - 1) <= 0.05);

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

  // ---- lesson 3: more than 3 rolls means the first 3 all fail ----
  'geometric-first-three-fail': () => trialStrip({
    outcomes: ['F', 'F', 'F', '?', '?', '?'],
    id: 'geometric-first-three-fail',
    title: 'Six rolls in a row: three failures, then three rolls that could be anything',
    desc: 'Six boxes numbered 1 to 6. Boxes 1, 2 and 3 hold F, for a failure. Boxes 4, 5 and 6 hold a question mark: they can be failures or successes.',
  }),
  'geometric-more-than-three': () => barsWithMean({
    table: DICE.bars,
    highlight: wholeNumbers(4, 31),
    mark: { at: 4, label: 'P(X > 3) starts here' },
    xlabel: 'Roll of the first six, x',
    xTickStep: 3,
    id: 'geometric-more-than-three',
    title: 'A bar chart of the geometric distribution Geo(1/6), with every bar beyond x = 3 hatched',
    desc: `Thirty-one thin bars, at x = 1 to 31, falling slowly from the tallest at x = 1. The bars at 1, 2 and 3 are solid. A dashed line marks 4, and every bar from there on is hatched: together they are P(X > 3). The heights are, as x: P(X = x), ${DICE.listed}. Values above 31 have a total probability of about 0.004 and are not drawn.`,
  }),

  // ---- lesson 6: the p-value and the critical region ----
  'geometric-p-value': () => barsWithMean({
    table: SHOTS.bars,
    highlight: wholeNumbers(8, 14),
    mark: { at: 8, label: 'observed value 8' },
    xlabel: 'Shot of the first score, x',
    id: 'geometric-p-value',
    title: 'A bar chart of the geometric distribution Geo(0.4), with the bars from x = 8 on hatched',
    desc: `Fourteen thin bars, at x = 1 to 14, falling from the tallest at x = 1. A dashed line marks the observed value, 8. The bars from 8 on are hatched and very short: together they are the p-value, P(X >= 8). Values above 14 have a total probability of about 0.001 and are not drawn.`,
  }),
  'geometric-critical-region': () => barsWithMean({
    table: REGION.bars,
    highlight: wholeNumbers(REGION_START, 17),
    mark: { at: REGION_START, label: `region starts at ${REGION_START}` },
    xlabel: 'Trial of the first success, x',
    id: 'geometric-critical-region',
    title: 'A bar chart of the geometric distribution Geo(0.3), with the critical region hatched',
    desc: `Seventeen thin bars, at x = 1 to 17, falling from the tallest at x = 1. A dashed line marks x = ${REGION_START}, where the critical region starts, and the bars from there on are hatched. The heights are, as x: P(X = x), ${REGION.listed}. Values above 17 have a total probability of about 0.002 and are not drawn.`,
  }),
};
