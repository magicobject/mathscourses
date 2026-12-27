// Figures for the Discrete probability distributions topic page
// (src/pages/courses/a-level-statistics/discrete-distributions.html).
// Each is a bar chart drawn from the table it shows, so a picture cannot disagree with the working on the page. Each
// description lists every bar's height, so a reader who cannot see the picture has the same data. The question figure's
// title and description give the heights but never the formula the question asks for.
import { distributionBars, tree } from '../figure-lib.mjs';
import { numberLines, describeRows } from '../number-lines.mjs';

/** "P(X = 0) is 0.125, P(X = 1) is 0.375, ..." for a description. */
const listBars = (table, letter) => table.map(([value, probability]) => `P(${letter} = ${value}) is ${Number(probability.toFixed(4))}`).join(', ');

/** Three fair coins: the number of heads, from the 8 equally likely outcomes. */
const THREE_COINS = [[0, 1 / 8], [1, 3 / 8], [2, 3 / 8], [3, 1 / 8]];
/** Lesson 4's worked example table. */
const CUMULATIVE_TABLE = [[1, 0.12], [2, 0.2], [3, 0.31], [4, 0.23], [5, 0.14]];
/** A fair spinner numbered 1 to 8. */
const SPINNER = Array.from({ length: 8 }, (_, i) => [i + 1, 1 / 8]);
/** Two fair dice: the larger score D, with 2d - 1 of the 36 pairs giving D = d. */
const LARGER_SCORE = Array.from({ length: 6 }, (_, i) => [i + 1, (2 * (i + 1) - 1) / 36]);
/** The mixed-review chart: P(X = x) = (5 - x)/10 for x = 1 to 4. */
const WHICH_FORMULA = [[1, 0.4], [2, 0.3], [3, 0.2], [4, 0.1]];

/** Lesson 4's opening example: X takes 0 to 4. */
const PHRASE_TABLE = [[0, 0.08], [1, 0.22], [2, 0.35], [3, 0.25], [4, 0.1]];

/** The opening example's chart with the values a phrase takes in hatched, and the phrase written above the plot. */
function phraseChart(highlight, words, { id, title, what }) {
  const drawn = distributionBars({
    table: PHRASE_TABLE,
    highlight,
    xlabel: 'x',
    yStep: 0.1,
    id,
    title,
    desc: `Five thin bars, at x = 0 to 4, with P(X = x) on the vertical axis. ${what} The heights are: ${listBars(PHRASE_TABLE, 'X')}.`,
  });
  return drawn.replace('</svg>', `<text class="svg-t small" data-chart-label="${id}" x="680" y="26" text-anchor="end">${words}</text></svg>`);
}

/** The table of words and symbols, as number lines from 0 to 10. */
const PHRASE_ROWS = [{ words: 'at most 4', from: 0, to: 4 }, { words: 'less than 4', from: 0, to: 3 }, { words: 'at least 4', from: 4, to: 10 }, { words: 'more than 4', from: 5, to: 10 }];

export const FIGURES = {
  // ---- lesson 1, worked example: a part goes through check A and then check B; Y counts the passes ----
  'discrete-distributions-two-checks': () => tree({
    first: [{ label: 'pass A', p: 0.9 }, { label: 'fail A', p: 0.1 }],
    second: [
      [{ label: 'pass B, Y = 2', p: 0.8 }, { label: 'fail B, Y = 1', p: 0.2 }],
      [{ label: 'pass B, Y = 1', p: 0.8 }, { label: 'fail B, Y = 0', p: 0.2 }],
    ],
    id: 'discrete-distributions-two-checks',
    title: 'A tree diagram for the two checks, with the value of Y at the end of each path',
    desc: 'First check: pass A with probability 0.9 or fail A with probability 0.1. After each of them, pass B with probability 0.8 or fail B with probability 0.2. Passing both gives Y = 2. Passing A only gives Y = 1, and so does passing B only. Failing both gives Y = 0.',
  }),

  // ---- lesson 4: what each phrase takes in, on the opening example ----
  'discrete-distributions-at-most': () => phraseChart([0, 1, 2], 'at most 2', {
    id: 'discrete-distributions-at-most',
    title: 'The bars that make up at most 2',
    what: 'The bars at x = 0, 1 and 2 are hatched: they are the values that are at most 2.',
  }),
  'discrete-distributions-between': () => phraseChart([2, 3, 4], 'more than 1, at most 4', {
    id: 'discrete-distributions-between',
    title: 'The bars that make up the values more than 1 and at most 4',
    what: 'The bars at x = 2, 3 and 4 are hatched: they are the values more than 1 and at most 4.',
  }),
  'discrete-distributions-at-least': () => phraseChart([3, 4], 'at least 3: the bars left over', {
    id: 'discrete-distributions-at-least',
    title: 'The bars that make up at least 3',
    what: 'The bars at x = 3 and 4 are hatched: they are the values at least 3, which are the bars left when those at most 2 are taken away.',
  }),
  'discrete-distributions-number-lines': () => numberLines({
    rows: PHRASE_ROWS,
    id: 'discrete-distributions-number-lines',
    title: 'Number lines from 0 to 10 for at most 4, less than 4, at least 4 and more than 4',
    desc: `Four number lines from 0 to 10, with a filled dot on each value the phrase takes in. ${describeRows(PHRASE_ROWS)}.`,
  }),

  // ---- lesson 1: the number of heads when three fair coins are tossed ----
  'discrete-distributions-three-coins': () => distributionBars({
    table: THREE_COINS,
    xlabel: 'Number of heads, x',
    id: 'discrete-distributions-three-coins',
    title: 'A bar chart of the number of heads when three fair coins are tossed',
    desc: `Four thin bars, at x = 0, 1, 2 and 3, with P(X = x) on the vertical axis. The two middle bars are three times as tall as the two outer bars. The heights are: ${listBars(THREE_COINS, 'X')}.`,
  }),

  // ---- lesson 4: the worked example's table, where P(X <= 3) is the first three bars ----
  'discrete-distributions-cumulative': () => distributionBars({
    table: CUMULATIVE_TABLE,
    xlabel: 'x',
    id: 'discrete-distributions-cumulative',
    title: 'A bar chart of a distribution with values 1 to 5',
    desc: `Five thin bars, at x = 1 to 5, with P(X = x) on the vertical axis. The tallest bar is at x = 3. The heights are: ${listBars(CUMULATIVE_TABLE, 'X')}.`,
  }),

  // ---- lesson 5: a discrete uniform distribution, a fair spinner numbered 1 to 8 ----
  'discrete-distributions-uniform-spinner': () => distributionBars({
    table: SPINNER,
    xlabel: 'Score on the spinner, x',
    id: 'discrete-distributions-uniform-spinner',
    title: 'A bar chart of the score on a fair spinner numbered 1 to 8',
    desc: `Eight thin bars, at x = 1 to 8, all the same height, with P(X = x) on the vertical axis. Each height is one eighth. The heights are: ${listBars(SPINNER, 'X')}.`,
  }),

  // ---- lesson 6: the larger score when two fair dice are rolled ----
  'discrete-distributions-larger-score': () => distributionBars({
    table: LARGER_SCORE,
    xlabel: 'The larger score, d',
    ylabel: 'P(D = d)',
    id: 'discrete-distributions-larger-score',
    title: 'A bar chart of the larger score when two fair dice are rolled',
    desc: `Six thin bars, at d = 1 to 6, with P(D = d) on the vertical axis. Each bar is taller than the one before it, by the same amount each time. The heights are 1, 3, 5, 7, 9 and 11 thirty-sixths: ${listBars(LARGER_SCORE, 'D')}.`,
  }),

  // ---- mixed review question: which formula? (the title and description give the heights, never the formula) ----
  'discrete-distributions-which-formula': () => distributionBars({
    table: WHICH_FORMULA,
    xlabel: 'x',
    id: 'discrete-distributions-which-formula',
    title: 'A bar chart of a distribution with values 1 to 4',
    desc: `Four thin bars, at x = 1 to 4, with P(X = x) on the vertical axis. The bars get shorter from left to right. The heights are: ${listBars(WHICH_FORMULA, 'X')}.`,
  }),
};
