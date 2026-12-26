// Figures for the binomial distribution topic page (src/pages/courses/a-level-statistics/binomial.html).
// Each is a bar chart drawn from the binomial probabilities it shows, worked out here from n and p, so a picture cannot
// disagree with the working on the page. Each description lists every bar's height to 4 decimal places, so a reader
// who cannot see the picture has the same data. The question figure's title and description never name its p.
import { distributionBars } from '../figure-lib.mjs';
import { numberLines, describeRows } from '../number-lines.mjs';

/** n choose r, multiplied up one factor at a time so it stays a whole number for the small n used here. */
function choose(n, r) {
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return ways;
}

/** The table [[x, P(X = x)], ...] of B(n, p), for x = 0 to n. */
function binomialTable(n, p) {
  return Array.from({ length: n + 1 }, (_, x) => [x, choose(n, x) * p ** x * (1 - p) ** (n - x)]);
}

/** "P(X = 0) is 0.0319, P(X = 1) is 0.1373, ..." for a description. */
const listBars = (table) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(4)}`).join(', ');

// `highlight` hatches those bars, and `words` is then written above the plot to say what they are.
const bars = (n, p, { id, title, descStart, highlight = [], words = '' }) => {
  const table = binomialTable(n, p);
  const drawn = distributionBars({
    table,
    highlight,
    xlabel: 'Number of successes, x',
    id,
    title,
    desc: `${descStart} The heights are: ${listBars(table)}.`,
  });
  return words ? drawn.replace('</svg>', `<text class="svg-t small" data-chart-label="${id}" x="680" y="26" text-anchor="end">${words}</text></svg>`) : drawn;
};

const SIX_BARS = 'Six thin bars, one for each number of successes from 0 to 5, with P(X = x) on the vertical axis. The tallest bar is at x = 2.';

/** The table of words for a count of 5, as number lines from 0 to 10. */
const PHRASE_ROWS = [{ words: 'at most 5', from: 0, to: 5 }, { words: 'fewer than 5', from: 0, to: 4 }, { words: 'at least 5', from: 5, to: 10 }, { words: 'more than 5', from: 6, to: 10 }];

export const FIGURES = {
  // ---- lesson 2: the worked example's distribution, B(8, 0.35) (the worked example above gives its numbers) ----
  'binomial-eight-trials': () => bars(8, 0.35, {
    id: 'binomial-eight-trials',
    title: 'A bar chart of the binomial distribution with 8 trials and probability 0.35',
    descStart: 'Nine thin bars, one for each number of successes from 0 to 8, with P(X = x) on the vertical axis. The bars rise to the tallest at x = 3 and then fall, and they are almost zero at 7 and 8.',
  }),

  // ---- lesson 3: the running example B(5, 0.4), where P(X <= 1) is the first two bars ----
  'binomial-five-trials': () => bars(5, 0.4, {
    id: 'binomial-five-trials',
    title: 'A bar chart of the binomial distribution with 5 trials and probability 0.4',
    descStart: `${SIX_BARS} The bars at x = 0 and 1 are hatched: they make up P(X ≤ 1).`,
    highlight: [0, 1],
    words: 'P(X ≤ 1)',
  }),

  // ---- lesson 4: at least 2 as what is left when 0 and 1 are taken away ----
  'binomial-at-least': () => bars(5, 0.4, {
    id: 'binomial-at-least',
    title: 'The bars for at least 2 successes out of 5, and their complement',
    descStart: `${SIX_BARS} The bars at x = 2, 3, 4 and 5 are hatched: they are at least 2. The plain bars at 0 and 1 are the complement.`,
    highlight: [2, 3, 4, 5],
    words: 'at least 2: the rest is 0 and 1',
  }),

  // ---- lesson 5: between 2 and 3 as the bars up to 3 with those up to 1 taken away ----
  'binomial-between': () => bars(5, 0.4, {
    id: 'binomial-between',
    title: 'The bars for 2 or 3 successes out of 5',
    descStart: `${SIX_BARS} The bars at x = 2 and 3 are hatched: they are what is left of the bars 0 to 3 when the bars 0 and 1 are taken away.`,
    highlight: [2, 3],
    words: 'P(2 ≤ X ≤ 3)',
  }),

  // ---- lesson 4: the words in the table as number lines ----
  'binomial-number-lines': () => numberLines({
    rows: PHRASE_ROWS,
    id: 'binomial-number-lines',
    title: 'Number lines from 0 to 10 for at most 5, fewer than 5, at least 5 and more than 5',
    desc: `Four number lines from 0 to 10, with a filled dot on each value the phrase takes in. ${describeRows(PHRASE_ROWS)}.`,
  }),

  // ---- lesson 6: B(10, 0.4), whose mean is 4 ----
  'binomial-ten-trials': () => bars(10, 0.4, {
    id: 'binomial-ten-trials',
    title: 'A bar chart of the binomial distribution with 10 trials and probability 0.4',
    descStart: 'Eleven thin bars, one for each number of successes from 0 to 10, with P(X = x) on the vertical axis. The bars rise to the tallest at x = 4 and fall away on both sides, with a longer tail to the right.',
  }),

  // ---- mixed review question: which p? (the title and description give the heights, never p) ----
  'binomial-which-p': () => bars(6, 0.75, {
    id: 'binomial-which-p',
    title: 'A bar chart of a binomial distribution with 6 trials',
    descStart: 'Seven thin bars, one for each number of successes from 0 to 6, with P(X = x) on the vertical axis. The bars are low on the left and tall on the right.',
  }),
};
