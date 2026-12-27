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
import { HATCH, picture, stroke, words, wordsOnHatch } from '../figure-extras.mjs';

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

const bars = (n, p, { id, title, descStart, highlight = [], xTickStep = 1, yStep, ymax }) => {
  const table = binomialTable(n, p);
  return distributionBars({
    table,
    highlight,
    xTickStep,
    yStep,
    ymax,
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

/**
 * B(n, p) with the normal curve of the same mean and variance over it, on an axis from `xmin` to `xmax`. The bars are
 * `barWidth` wide (1 makes touching blocks). The curve's area below `impossibleBelow`, if given, is hatched and named with the two lines of `belowLabel`.
 */
function curveOverBars(n, p, { xmin, xmax, ymax, yStep, xStep = 2, barWidth, impossibleBelow, belowLabel = ['impossible', 'counts'], id, title, descStart }) {
  const [mu, sigma] = [n * p, Math.sqrt(n * p * (1 - p))];
  const density = (y) => Math.exp(-(((y - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));
  const shown = binomialTable(n, p).filter(([x]) => x <= xmax);
  const xticks = Array.from({ length: Math.floor((xmax - Math.ceil(xmin / xStep) * xStep) / xStep) + 1 }, (_, i) => (Math.ceil(xmin / xStep) + i) * xStep);
  const yticks = Array.from({ length: Math.round(ymax / yStep) }, (_, i) => Math.round((i + 1) * yStep * 1000) / 1000);
  const plot = frame('normalCurve', { xmin, xmax, ymax, xticks, yticks, xlabel: 'Number of successes, x', ylabel: 'P(X = x)' });
  for (const [x, height] of shown) plot.raw(`<rect class="stat-bar" data-x="${x}" data-p="${Math.round(height * 1e6) / 1e6}" x="${plot.X(x - barWidth / 2).toFixed(2)}" y="${plot.Y(height).toFixed(2)}" width="${(plot.X(barWidth) - plot.X(0)).toFixed(2)}" height="${(plot.Y(0) - plot.Y(height)).toFixed(2)}"/>`);
  if (impossibleBelow !== undefined) plot.shade(density, () => 0, xmin, impossibleBelow, { cls: 'shade-hatch' }).raw(`<g class="shaded-region" data-from="${xmin}" data-to="${impossibleBelow}"></g>`);
  plot.curve(density, { samples: 400 });
  if (impossibleBelow !== undefined) {
    plot.raw(stroke(plot.X(impossibleBelow), plot.Y(density(impossibleBelow)), plot.X(impossibleBelow), plot.Y(0), 'line'));
    plot.raw(words(100, 150, belowLabel[0], { anchor: 'start' }) + words(100, 184, belowLabel[1], { anchor: 'start' }) + stroke(140, 196, plot.X(impossibleBelow - 0.35), plot.Y(density(impossibleBelow - 0.35) * 0.5), 'tick'));
  }
  return finish('normalCurve', plot, { id, title, desc: `${descStart} The heights of the bars are: ${listBars(shown)}.` }, ` data-mu="${Math.round(mu * 1e6) / 1e6}" data-sigma="${Math.round(sigma * 1e6) / 1e6}"`);
}

/**
 * Rows of five blocks 1 unit wide, for the continuity correction. Each row: `name` (the wording), `blocks` (the five
 * names), `wanted` (the positions, 0 to 4, of the hatched blocks) and `edges` ([{ before, name }]: a bold line just
 * before that block, with the boundary's name over it).
 */
export const CORRECTION_ROWS = (() => {
  const around = ['a \u2212 2', 'a \u2212 1', 'a', 'a + 1', 'a + 2'];
  const [below, above] = ['a \u2212 0.5', 'a + 0.5'];
  return [
    { name: 'at most a', blocks: around, wanted: [0, 1, 2], edges: [{ before: 3, name: above }] },
    { name: 'less than a', blocks: around, wanted: [0, 1], edges: [{ before: 2, name: below }] },
    { name: 'at least a', blocks: around, wanted: [2, 3, 4], edges: [{ before: 2, name: below }] },
    { name: 'more than a', blocks: around, wanted: [3, 4], edges: [{ before: 3, name: above }] },
    { name: 'exactly a', blocks: around, wanted: [2], edges: [{ before: 2, name: below }, { before: 3, name: above }] },
    { name: 'from a to b', blocks: ['a \u2212 1', 'a', '\u2026', 'b', 'b + 1'], wanted: [1, 2, 3], edges: [{ before: 1, name: below }, { before: 4, name: 'b + 0.5' }] },
  ];
})();
function blockStrips(rows, { id, title, desc }) {
  const [left, width, rowHeight, blockHeight] = [184, 102, 128, 56];
  const markup = rows.map(({ name, blocks, wanted, edges }, row) => {
    const top = 50 + row * rowHeight;
    const cells = blocks.map((text, i) => {
      const isWanted = wanted.includes(i);
      const x = left + i * width;
      return `<rect ${isWanted ? 'class="bar-hatch" fill="url(#hatch)" data-wanted="true"' : 'class="unit-cell"'} x="${x}" y="${top}" width="${width}" height="${blockHeight}"/>${(isWanted ? wordsOnHatch : words)(x + width / 2, top + 37, text, { size: 'small' })}`;
    }).join('');
    const lines = edges.map(({ before, name: value }) => stroke(left + before * width, top - 8, left + before * width, top + blockHeight + 12, 'curve') + words(left + before * width, top - 16, value, { alt: true })).join('');
    return `<g data-row="${name}">${name ? words(8, top + 36, name, { anchor: 'start' }) : ''}${cells}${lines}</g>`;
  }).join('');
  return picture('blockStrips', { id, title, desc, height: rows.length * rowHeight + 10 }, markup, HATCH);
}

/** Lesson 1's two charts of 50 trials share this vertical scale, so their spreads can be compared by eye. */
const FIFTY_TRIALS_SCALE = { xTickStep: 10, yStep: 0.05, ymax: 0.2 };

export const FIGURES = {
  // ---- lesson 1, worked example: 50 trials, two values of p, on one pair of scales ----
  'normal-binomial-fifty-half': () => bars(50, 0.5, {
    ...FIFTY_TRIALS_SCALE,
    id: 'normal-binomial-fifty-half',
    title: 'A bar chart of the binomial distribution with 50 trials and probability 0.5',
    descStart: 'Fifty-one thin bars, one for each number of successes from 0 to 50, with P(X = x) on the vertical axis, from 0 to 0.2. The tallest bar is at x = 25. The bars fall away evenly on both sides and are almost zero below 14 and above 36.',
  }),
  'normal-binomial-fifty-nine-tenths': () => bars(50, 0.9, {
    ...FIFTY_TRIALS_SCALE,
    id: 'normal-binomial-fifty-nine-tenths',
    title: 'A bar chart of the binomial distribution with 50 trials and probability 0.9, on the same scales',
    descStart: 'Fifty-one thin bars, one for each number of successes from 0 to 50, on the same scales as the chart for probability 0.5. The tallest bar is at x = 45. The bars are bunched near 50, taller and closer together, and are almost zero below 37.',
  }),

  // ---- lesson 2, worked example: bars piled up at the upper end ----
  'normal-binomial-left-tail': () => bars(45, 0.92, {
    xTickStep: 5,
    id: 'normal-binomial-left-tail',
    title: 'A bar chart of the binomial distribution with 45 trials and probability 0.92',
    descStart: 'Forty-six thin bars, one for each number of successes from 0 to 45, with P(X = x) on the vertical axis. The tallest bar is at x = 42. The bars pile up near 45, with a longer tail to the left, and are almost zero below 34.',
  }),

  // ---- lesson 2: the approximating curve over each chart ----
  'normal-binomial-symmetric-curve': () => curveOverBars(16, 0.5, {
    xmin: -0.8, xmax: 16.8, ymax: 0.25, yStep: 0.05, barWidth: 0.5,
    id: 'normal-binomial-symmetric-curve',
    title: 'The bars of the binomial distribution with 16 trials and probability 0.5, with a normal curve over them',
    descStart: 'The same seventeen bars, for 0 to 16 successes, with the normal curve with mean 8 and variance 4 drawn over them. The curve is highest at 8 and passes very close to the top of every bar.',
  }),
  'normal-binomial-skewed-curve': () => curveOverBars(16, 0.1, {
    xmin: -3, xmax: 8.5, ymax: 0.35, yStep: 0.05, xStep: 1, barWidth: 0.4, impossibleBelow: 0, belowLabel: ['area', 'below 0'],
    id: 'normal-binomial-skewed-curve',
    title: 'The bars of the binomial distribution with 16 trials and probability 0.1, with a normal curve that misses them',
    descStart: 'The bars for 0 to 8 successes, with the normal curve with mean 1.6 and variance 1.44 drawn over them. The bars from 9 to 16 are left out: they are too short to see. The curve is highest between the bars at 1 and 2. It passes well below the top of the bar at 0 and above the top of the bar at 3, and it carries on below 0. The area below 0 is hatched and labelled area below 0.',
  }),

  // ---- lesson 3: which blocks each wording wants, and where the boundary is ----
  'normal-binomial-correction-strips': () => blockStrips(CORRECTION_ROWS, {
    id: 'normal-binomial-correction-strips',
    title: 'Six rows of blocks, one for each kind of inequality, with the wanted blocks hatched and the boundaries marked',
    desc: 'Each row has five blocks 1 unit wide. In the first five rows they are for a minus 2, a minus 1, a, a plus 1 and a plus 2. At most a: the blocks up to a are hatched, and the boundary is at a plus 0.5. Less than a: the blocks up to a minus 1 are hatched, and the boundary is at a minus 0.5. At least a: the blocks from a are hatched, and the boundary is at a minus 0.5. More than a: the blocks from a plus 1 are hatched, and the boundary is at a plus 0.5. Exactly a: only the block for a is hatched, between a minus 0.5 and a plus 0.5. From a to b: the blocks from a to b are hatched, between a minus 0.5 and b plus 0.5.',
  }),
  'normal-binomial-more-than-28': () => blockStrips([{ name: 'X > 28', blocks: ['27', '28', '29', '30', '31'], wanted: [2, 3, 4], edges: [{ before: 2, name: '28.5' }] }], {
    id: 'normal-binomial-more-than-28',
    title: 'The blocks for 27 to 31, with those for more than 28 hatched',
    desc: 'Five blocks 1 unit wide, for 27, 28, 29, 30 and 31. The blocks for 29, 30 and 31 are hatched. A bold line between the blocks for 28 and 29 is marked 28.5.',
  }),
  'normal-binomial-flip-boundary': () => blockStrips([{ name: 'Y > 44.5', blocks: ['43', '44', '45', '46', '47'], wanted: [2, 3, 4], edges: [{ before: 2, name: '44.5' }] }], {
    id: 'normal-binomial-flip-boundary',
    title: 'The blocks for 43 to 47, with those to the right of 44.5 hatched',
    desc: 'Five blocks 1 unit wide, for 43, 44, 45, 46 and 47. A bold line between the blocks for 44 and 45 is marked 44.5. The blocks to the right of it, for 45, 46 and 47, are hatched.',
  }),

  // ---- lesson 4, worked example: a poor approximation ----
  'normal-binomial-poor': () => curveOverBars(40, 0.05, {
    xmin: -3, xmax: 8.5, ymax: 0.3, yStep: 0.05, xStep: 1, barWidth: 1, impossibleBelow: -0.5,
    id: 'normal-binomial-poor',
    title: 'The binomial distribution with 40 trials and probability 0.05 as blocks, with a normal curve that does not fit them',
    descStart: 'Nine touching blocks, for 0 to 8 successes, each 1 unit wide, with the normal curve with mean 2 and variance 1.9 drawn over them. The blocks from 9 to 40 are left out: they are too short to see. The blocks are lopsided, tallest at 1 and 2 with a long tail to the right. The curve is symmetrical about 2. It cuts through the blocks for 0 and 1 below their tops, and it carries on below the first block. The area below -0.5 is hatched and labelled impossible counts.',
  }),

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
