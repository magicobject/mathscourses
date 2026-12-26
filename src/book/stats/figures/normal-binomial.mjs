// Figures for The normal approximation to the binomial topic page
// (src/pages/courses/a-level-statistics/normal-binomial.html).
// Each is drawn from the numbers it shows: the bar charts from n and p (worked out here, so a picture cannot disagree
// with the working on the page), the normal curve from its mean and standard deviation. Each bar chart's description lists every bar's height to 4 decimal places, so a reader who cannot see the
// picture has the same data. The question figure's title and description give the heights and never the shape: the
// shape is the question.
//
// Lesson 1 (the mean and variance) and lesson 4 (comparing with the exact value) have no figure: lesson 1 is
// arithmetic with n and p, and lesson 4's worked examples use standard deviations such as 3.7947, whose curve would be
// marked at awkward values; the lesson 2 and 3 pictures already show the shapes it compares.
import { distributionBars, frame, finish } from '../figure-lib.mjs';
import { stroke, words } from '../figure-extras.mjs';

/** n choose r, multiplied up one factor at a time so it stays a whole number for the small n used here. */
function choose(n, r) {
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return ways;
}

/** The table [[x, P(X = x)], ...] of B(n, p), for x = 0 to n. */
export function binomialTable(n, p) {
  return Array.from({ length: n + 1 }, (_, x) => [x, choose(n, x) * p ** x * (1 - p) ** (n - x)]);
}

/** "P(X = 0) is 0.0000, P(X = 1) is 0.0002, ..." for a description. */
const listBars = (table) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(4)}`).join(', ');

const bars = (n, p, { id, title, descStart, highlight = [], xTickStep = 1 }) => {
  const table = binomialTable(n, p);
  return distributionBars({
    table,
    highlight,
    xTickStep,
    xlabel: 'Number of successes, x',
    id,
    title,
    desc: `${descStart} The heights are: ${listBars(table)}.`,
  });
};

// The values whose bars are hatched in the lesson 3 picture: P(X <= 7) for B(16, 0.5).
export const AT_MOST_SEVEN = [0, 1, 2, 3, 4, 5, 6, 7];

/**
 * B(16, 0.5) as touching blocks 1 unit wide, each centred on its whole number, on the scale shared by lesson 3's two
 * pictures. The whole numbers are under their blocks and the tick marks are at the edges between the blocks. `hatched`
 * lists the blocks to hatch; the rest are plain, and all are outlines only when `outline` is true.
 */
function unitBlocks(kind, { hatched = [], outline = false, xlabel }) {
  const table = binomialTable(16, 0.5);
  const p = frame(kind, { xmin: -0.5, xmax: 16.5, ymax: 0.25, xticks: [], yticks: [0.05, 0.1, 0.15, 0.2, 0.25], xlabel, ylabel: outline ? '' : 'P(X = x)' });
  const blocks = table.map(([x, height]) => {
    const look = outline ? 'class="tick" fill="none"' : hatched.includes(x) ? 'class="bar-hatch" fill="url(#hatch)" data-highlight="true"' : 'class="stat-bar"';
    return `<rect ${look} data-x="${x}" data-p="${Math.round(height * 1e6) / 1e6}" x="${p.X(x - 0.5).toFixed(2)}" y="${p.Y(height).toFixed(2)}" width="${(p.X(x + 0.5) - p.X(x - 0.5)).toFixed(2)}" height="${(p.Y(0) - p.Y(height)).toFixed(2)}"/>`;
  }).join('');
  const numbers = table.map(([x]) => stroke(p.X(x + 0.5), p.Y(0), p.X(x + 0.5), p.Y(0) + 8, 'tick') + words(p.X(x), p.Y(0) + 32, `${x}`, { size: 'small' })).join('');
  return { p, blocks: blocks + numbers };
}

/** A bold upright line at `at`, with its value above it. */
const edgeLine = (p, at) => `<g data-edge="${at}">${stroke(p.X(at), p.Y(0.218), p.X(at), p.Y(0), 'line')}${words(p.X(at) + 4, p.Y(0.225), `${at}`, { anchor: 'start' })}</g>`;

export const FIGURES = {
  // ---- lesson 2: n large enough and p = 0.5, so the bars make a symmetrical hump ----
  'normal-binomial-symmetric': () => bars(16, 0.5, {
    id: 'normal-binomial-symmetric',
    title: 'A bar chart of the binomial distribution with 16 trials and probability 0.5',
    descStart: 'Seventeen thin bars, one for each number of successes from 0 to 16, with P(X = x) on the vertical axis. The tallest bar is at x = 8. The bars fall away the same on both sides of it, so the chart is symmetrical about 8, and the bars near 0 and near 16 are almost zero.',
  }),

  // ---- lesson 2: the same n with p = 0.1, so the bars are piled up near 0 ----
  'normal-binomial-skewed': () => bars(16, 0.1, {
    id: 'normal-binomial-skewed',
    title: 'A bar chart of the binomial distribution with 16 trials and probability 0.1',
    descStart: 'Seventeen thin bars, one for each number of successes from 0 to 16, with P(X = x) on the vertical axis. The tallest bar is at x = 1; the next tallest are at 2 and then at 0. From x = 2 the bars get shorter, and they are almost zero from x = 6 on. The chart is not symmetrical: it has a long tail to the right.',
  }),

  // ---- lesson 3: P(X <= 7) for B(16, 0.5) is the hatched bars at 0 to 7 ----
  'normal-binomial-at-most-bars': () => bars(16, 0.5, {
    id: 'normal-binomial-at-most-bars',
    title: 'The binomial distribution with 16 trials and probability 0.5, with the bars from 0 to 7 hatched',
    descStart: 'Seventeen thin bars, one for each number of successes from 0 to 16, with P(X = x) on the vertical axis. The bars at x = 0, 1, 2, 3, 4, 5, 6 and 7 are hatched: together they are P(X is at most 7). The bars from 8 to 16 are plain.',
    highlight: AT_MOST_SEVEN,
  }),

  // ---- lesson 3: the same distribution as blocks 1 unit wide: the hatched blocks end at 7.5 ----
  'normal-binomial-at-most-blocks': () => {
    const { p, blocks } = unitBlocks('unitBlocks', { hatched: AT_MOST_SEVEN, xlabel: 'Number of successes, x' });
    p.raw(blocks + edgeLine(p, 7.5));
    return finish('unitBlocks', p, {
      id: 'normal-binomial-at-most-blocks',
      title: 'The same binomial distribution as touching blocks 1 unit wide, with the blocks for 0 to 7 hatched',
      desc: `Seventeen touching blocks, one for each number of successes from 0 to 16, each 1 unit wide and centred on its whole number. The blocks for 0 to 7 are hatched. The block for 7 runs from 6.5 to 7.5, and a bold line at 7.5 marks where the hatching ends and the plain block for 8 begins. The heights are the same as in the bar chart: ${listBars(binomialTable(16, 0.5))}.`,
    });
  },

  // ---- lesson 3: the approximating normal curve N(8, 4) over the blocks, with the area to the left of 7.5 hatched ----
  'normal-binomial-at-most-curve': () => {
    const [mu, sigma] = [8, 2];
    const density = (y) => Math.exp(-(((y - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));
    const { p, blocks } = unitBlocks('normalCurve', { outline: true, xlabel: 'y' });
    p.shade(density, () => 0, -0.5, 7.5, { cls: 'shade-hatch' }).raw('<g class="shaded-region" data-from="-0.5" data-to="7.5"></g>');
    p.raw(blocks).curve(density, { samples: 400 });
    p.raw(`<g data-uncorrected="7">${stroke(p.X(7), p.Y(0.218), p.X(7), p.Y(0), 'guide')}${words(p.X(7) - 4, p.Y(0.225), '7', { anchor: 'end' })}</g>${edgeLine(p, 7.5)}`);
    return finish('normalCurve', p, {
      id: 'normal-binomial-at-most-curve',
      title: 'The normal curve with mean 8 and standard deviation 2 over the blocks, with the area to the left of 7.5 hatched',
      desc: 'The outlines of the seventeen blocks, on the same scale as before, with a bell-shaped curve, highest at 8, drawn over them. The curve passes close to the middle of each block at its height. The area under the curve to the left of 7.5 is hatched, up to a bold line at 7.5, the end of the block for 7. A dashed line at 7 runs down the middle of the block for 7: stopping there would leave out half of that block.',
    }, ` data-mu="${mu}" data-sigma="${sigma}"`);
  },

  // ---- lesson 2 question: is a normal curve a good model for this distribution? (the shape is not described) ----
  'normal-binomial-which-fit': () => bars(24, 0.1, {
    id: 'normal-binomial-which-fit',
    xTickStep: 2, // 25 values: labelling every one would make the numbers overlap on a phone
    title: 'A bar chart of a binomial distribution with 24 trials',
    descStart: 'Twenty-five thin bars, one for each number of successes from 0 to 24, with P(X = x) on the vertical axis.',
  }),
};
