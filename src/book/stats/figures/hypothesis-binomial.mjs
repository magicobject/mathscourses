// Figures for the "Hypothesis tests with the binomial" topic page
// (src/pages/courses/a-level-statistics/hypothesis-binomial.html).
// Each is a bar chart of the distribution of X if the null hypothesis is true, drawn from n and p here, so a picture
// cannot disagree with the working on the page. The bars in a critical region are hatched by the figure library's
// distributionBars({ highlight }) (a pattern, not only a colour; data-highlight="true"), and a "critical region" label
// sits above each part of the region. Each description lists every bar's height to 4 decimal places and says which
// bars are hatched, so a reader who cannot see the picture has the same data. The question figure's title and
// description never name the significance level.
import { distributionBars, finish, frame } from '../figure-lib.mjs';
import { HATCH, picture, stroke, words as writeWords } from '../figure-extras.mjs';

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

/** "P(X = 0) is 0.0000, P(X = 1) is 0.0000, ..." for a description. */
const listBars = (table) => table.map(([x, probability]) => `P(X = ${x}) is ${probability.toFixed(4)}`).join(', ');

const LABEL_HALF_WIDTH = 86; // "critical region" at the small label size is about 170 units wide
const fmt = (n) => (Math.round(n * 100) / 100).toString();

/** The position of every bar, hatched or not, read back from the drawn svg: x -> { left, top, width, bottom }. */
function barBoxes(svg) {
  const boxes = new Map();
  for (const found of svg.matchAll(/<rect class="(?:stat-bar|bar-hatch)"[^>]* data-x="(\d+)" data-p="[^"]*" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"\/>/g)) {
    const [left, top, width, height] = found.slice(2).map(Number);
    boxes.set(Number(found[1]), { left, top, width, bottom: top + height });
  }
  return boxes;
}

/**
 * A bar chart of B(n, p) with the critical region hatched. `regions` is a list of [from, to] runs of x values;
 * `labelled` lists the x values that keep their tick label (the others are left unlabelled so that labels never
 * crowd together on a narrow screen; every bar keeps its tick mark).
 */
function regionChart(n, p, { regions, labelled, xlabel = 'Number of successes, x', id, title, descStart }) {
  const table = binomialTable(n, p);
  const inRegion = (x) => regions.some(([from, to]) => x >= from && x <= to);
  const hatched = regions.map(([from, to]) => (from === to ? `x = ${from}` : `x = ${from} to ${to}`)).join(', and ');
  const drawn = distributionBars({
    table,
    highlight: table.map(([x]) => x).filter(inRegion),
    xlabel,
    id,
    title,
    desc: `${descStart} The hatched bars, at ${hatched}, are the critical region. The heights are: ${listBars(table)}.`,
  });
  const boxes = barBoxes(drawn);
  if (boxes.size !== n + 1) throw new Error(`${id}: expected ${n + 1} bars`);
  // Keep the tick labels asked for, and drop the rest.
  const svg = drawn.replace(/<text class="svg-t small" data-tick-x="(\d+)"[^>]*>[^<]*<\/text>/g, (whole, x) => (labelled.includes(Number(x)) ? whole : ''));
  // A "critical region" label above each part of the region, clear of every bar under it, with a line down to the
  // region when the label has to sit well above the region's own bars.
  // The horizontal axis runs along the bottom of the plot, from its left edge to its right edge.
  const labels = [];
  const [plotLeft, plotRight] = /<line class="axis" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/.exec(drawn).slice(1).map(Number);
  const [lowest, highest] = [plotLeft + LABEL_HALF_WIDTH + 6, plotRight - LABEL_HALF_WIDTH];
  for (const [from, to] of regions) {
    const regionCentre = (boxes.get(from).left + boxes.get(to).left + boxes.get(to).width) / 2;
    const centre = Math.min(Math.max(regionCentre, lowest), highest);
    const under = [...boxes.values()].filter((box) => box.left + box.width >= centre - LABEL_HALF_WIDTH && box.left <= centre + LABEL_HALF_WIDTH);
    const baseline = Math.min(...under.map((box) => box.top)) - 14;
    const regionTop = Math.min(...table.filter(([x]) => x >= from && x <= to).map(([x]) => boxes.get(x).top));
    labels.push(`<text class="svg-t small" data-region-label="${from}-${to}" x="${fmt(centre)}" y="${fmt(baseline)}" text-anchor="middle">critical region</text>`);
    if (regionTop - baseline > 60) labels.push(`<line class="tick" x1="${fmt(regionCentre)}" y1="${fmt(baseline + 8)}" x2="${fmt(regionCentre)}" y2="${fmt(regionTop - 6)}"/>`);
  }
  return svg.replace('</svg>', `${labels.join('')}</svg>`);
}

/** A bracket over the hatched bars, a little above the tallest of them: they are too short to pick out at phone width. */
function bracketOverHatched(svg, id) {
  const bars = [...svg.matchAll(/<rect class="bar-hatch"([^>]*)>/g)].map(([, attributes]) => {
    const read = (name) => Number(new RegExp(` ${name}="([\\d.]+)"`).exec(attributes)[1]);
    return { left: read('x'), right: read('x') + read('width'), crown: read('y') };
  });
  if (bars.length === 0) throw new Error(`${id}: no hatched bars to bracket`);
  const left = Math.min(...bars.map((bar) => bar.left)) - 4;
  const right = Math.max(...bars.map((bar) => bar.right)) + 4;
  const foot = Math.min(...bars.map((bar) => bar.crown)) - 6;
  return `<polyline class="line" data-bracket="${id}" fill="none" points="${left},${foot} ${left},${foot - 14} ${right},${foot - 14} ${right},${foot}"/>`
    + `<text class="svg-t small" x="${left}" y="${foot - 28}" text-anchor="start">${bars.length === 1 ? 'this bar' : 'these bars'}</text>`;
}

/** The coin's distribution with the bars in `highlight` hatched, and `words` written above the plot. */
function coinChart(highlight, words, { id, title, what }) {
  const table = binomialTable(20, 0.5);
  const drawn = distributionBars({
    table,
    highlight,
    xlabel: 'Number of heads, x',
    xTickStep: 5,
    id,
    title,
    desc: `Twenty-one thin bars, one for each number of heads from 0 to 20 if the coin is fair, with P(X = x) on the vertical axis. The tallest bar is at x = 10. ${what} The heights are: ${listBars(table)}.`,
  });
  return drawn.replace('</svg>', `${bracketOverHatched(drawn, id)}<text class="svg-t small" data-chart-label="${id}" x="680" y="26" text-anchor="end">${words}</text></svg>`);
}

/** Small charts of the coin's distribution, one under another. Each has a title at the top left, and each of its `runs`
 * of hatched bars, { from, to, name }, has a bracket over it with the name above. */
function coinPanels(panels, { id, title, desc }) {
  const table = binomialTable(20, 0.5);
  const tallest = Math.max(...table.map(([, probability]) => probability));
  const [left, spacing, barWidth, rowHeight, plotHeight] = [44, 31.6, 18, 216, 130];
  const X = (x) => left + x * spacing;
  const markup = panels.map(({ name, runs }, row) => {
    const base = 40 + plotHeight + row * rowHeight;
    const Y = (probability) => base - (probability / tallest) * plotHeight;
    const isHatched = (x) => runs.some(({ from, to }) => x >= from && x <= to);
    const bars = table.map(([x, probability]) => `<rect ${isHatched(x) ? 'class="bar-hatch" fill="url(#hatch)" data-highlight="true"' : 'class="stat-bar"'} data-x="${x}" x="${fmt(X(x) - barWidth / 2)}" y="${fmt(Y(probability))}" width="${barWidth}" height="${fmt(base - Y(probability))}"/>`).join('');
    const ticks = [0, 5, 10, 15, 20].map((x) => stroke(X(x), base, X(x), base + 8, 'tick') + writeWords(X(x), base + 32, String(x), { size: 'small' })).join('');
    const brackets = runs.map(({ from, to, name: runName }) => {
      const foot = Math.min(Y(table[from][1]), Y(table[to][1])) - 6;
      const [start, end] = [X(from) - barWidth / 2, X(to) + barWidth / 2];
      return `<polyline class="line" fill="none" points="${fmt(start)},${fmt(foot)} ${fmt(start)},${fmt(foot - 12)} ${fmt(end)},${fmt(foot - 12)} ${fmt(end)},${fmt(foot)}"/>${writeWords((start + end) / 2, foot - 24, runName, { size: 'small' })}`;
    }).join('');
    return `<g data-panel="${row + 1}">${writeWords(10, 26 + row * rowHeight, name, { anchor: 'start', alt: true })}${bars}${stroke(X(0) - 16, base, X(20) + 16, base, 'axis')}${ticks}${brackets}</g>`;
  }).join('');
  const height = panels.length * rowHeight + 40;
  return picture('coinPanels', { id, title, desc, height }, markup + writeWords(360, height - 16, 'Number of heads, x', { alt: true }), HATCH);
}

/** The bolts' distribution, B(50, 0.06), from 0 to 12 only: the bars from 13 to 50 are too short to see. */
const BOLTS_SHOWN = 12;

export const FIGURES = {
  // ---- lesson 1: one tail or two ----
  'hypothesis-binomial-tails': () => coinPanels([
    { name: 'p is bigger: one tail', runs: [{ from: 15, to: 20, name: 'upper tail' }] },
    { name: 'p is smaller: one tail', runs: [{ from: 0, to: 5, name: 'lower tail' }] },
    { name: 'p is not equal: two tails', runs: [{ from: 0, to: 5, name: 'lower tail' }, { from: 15, to: 20, name: 'upper tail' }] },
  ], {
    id: 'hypothesis-binomial-tails',
    title: 'Three charts of the number of heads in 20 flips of a fair coin, with one tail or both tails hatched',
    desc: 'The same bar chart three times: the numbers of heads from 0 to 20, tallest at 10 and falling away evenly on both sides. In the first, for p is bigger, the bars at the right-hand end are hatched and named the upper tail. In the second, for p is smaller, the bars at the left-hand end are hatched and named the lower tail. In the third, for p is not equal, both ends are hatched.',
  }),

  // ---- lesson 2, worked example: a lower tail that is a large share of the distribution ----
  'hypothesis-binomial-bolts': () => {
    const table = binomialTable(50, 0.06);
    const p = frame('distributionBars', { xmin: -1, xmax: BOLTS_SHOWN + 1, ymax: 0.25, xticks: [0, 2, 4, 6, 8, 10, 12], yticks: [0.05, 0.1, 0.15, 0.2, 0.25], xlabel: 'Number of faulty bolts, x', ylabel: 'P(X = x)' });
    for (const [x, probability] of table.slice(0, BOLTS_SHOWN + 1)) {
      p.raw(`<rect ${x <= 1 ? 'class="bar-hatch" fill="url(#hatch)" data-highlight="true"' : 'class="stat-bar"'} data-x="${x}" data-p="${probability.toFixed(6)}" x="${fmt(p.X(x - 0.2))}" y="${fmt(p.Y(probability))}" width="${fmt(p.X(x + 0.2) - p.X(x - 0.2))}" height="${fmt(p.Y(0) - p.Y(probability))}"/>`);
    }
    p.raw(writeWords(680, 60, '1 or fewer: 0.1900', { anchor: 'end' }));
    return finish('distributionBars', p, {
      id: 'hypothesis-binomial-bolts',
      title: 'The distribution of the number of faulty bolts in a sample of 50 if the proportion is still 6%, with 0 and 1 hatched',
      desc: `Thirteen thin bars, one for each number of faulty bolts from 0 to 12, with P(X = x) on the vertical axis. The bars from 13 to 50 are left out: they are too short to see. The bars at 0 and 1 are hatched: together they are 0.1900, nearly a fifth of the whole distribution. The heights are: ${listBars(table.slice(0, BOLTS_SHOWN + 1))}.`,
    });
  },

  // ---- lesson 3: the critical region grows from the top until the next bar would take it over 5% ----
  'hypothesis-binomial-growing-region': () => {
    const table = binomialTable(20, 0.5);
    const tail = (from) => table.slice(from).reduce((total, [, probability]) => total + probability, 0).toFixed(4);
    return coinPanels([16, 15, 14].map((from) => ({ name: `${from} or more`, runs: [{ from, to: 20, name: tail(from) }] })), {
      id: 'hypothesis-binomial-growing-region',
      title: 'Three charts of the number of heads in 20 flips of a fair coin, with a growing upper tail hatched',
      desc: `The same bar chart three times: the numbers of heads from 0 to 20, tallest at 10. In the first, the bars from 16 to 20 are hatched and marked ${tail(16)}. In the second, the bars from 15 to 20 are hatched and marked ${tail(15)}. In the third, the bars from 14 to 20 are hatched and marked ${tail(14)}, which is more than 0.05.`,
    });
  },

  // ---- lesson 2: the observed bar on its own, then with every bar further out ----
  'hypothesis-binomial-one-bar': () => coinChart([15], 'exactly 15 heads', {
    id: 'hypothesis-binomial-one-bar',
    title: 'The distribution of the number of heads in 20 flips of a fair coin, with the bar for 15 heads hatched',
    what: 'Only the bar at x = 15 is hatched, with a bracket over it.',
  }),
  'hypothesis-binomial-p-value': () => coinChart([15, 16, 17, 18, 19, 20], '15 heads or more: the p-value', {
    id: 'hypothesis-binomial-p-value',
    title: 'The distribution of the number of heads in 20 flips of a fair coin, with the bars for 15 heads or more hatched',
    what: 'The bars at x = 15 to 20 are hatched, with one bracket over them: together they are the p-value.',
  }),

  // ---- lesson 3: the running coin example, B(20, 0.5), critical region X >= 15 for H1: p > 0.5 at 5% ----
  'hypothesis-binomial-coin-region': () => regionChart(20, 0.5, {
    regions: [[15, 20]],
    labelled: [0, 5, 10, 15, 20],
    id: 'hypothesis-binomial-coin-region',
    title: 'The distribution of the number of heads in 20 flips if the coin is fair, with the critical region hatched',
    descStart: 'Twenty-one thin bars, one for each number of heads from 0 to 20, with P(X = x) on the vertical axis. The bars are symmetrical about x = 10, the tallest, and are almost zero below 4 and above 16.',
  }),

  // ---- lesson 3, worked example: a lower critical region, B(25, 0.3) at 10%: X <= 4 ----
  'hypothesis-binomial-lights-region': () => regionChart(25, 0.3, {
    regions: [[0, 4]],
    labelled: [0, 4, 10, 15, 20, 25],
    xlabel: 'Number of cars that fail, x',
    id: 'hypothesis-binomial-lights-region',
    title: 'The distribution of the number of cars out of 25 that fail on lights if the proportion is still 30%, with a lower critical region hatched',
    descStart: 'Twenty-six thin bars, one for each number of cars from 0 to 25, with P(X = x) on the vertical axis. The tallest bar is at x = 7, and the bars are almost zero from 15 upwards.',
  }),

  // ---- lesson 4: the running dice example, B(30, 1/6), two-tailed at 10%: X <= 1 or X >= 10 ----
  'hypothesis-binomial-dice-regions': () => regionChart(30, 1 / 6, {
    regions: [[0, 1], [10, 30]],
    labelled: [0, 1, 5, 10, 15, 20, 25, 30],
    id: 'hypothesis-binomial-dice-regions',
    title: 'The distribution of the number of sixes in 30 rolls of a fair dice, with the two parts of a critical region hatched',
    descStart: 'Thirty-one thin bars, one for each number of sixes from 0 to 30, with P(X = x) on the vertical axis. The tallest bar is at x = 5. The bars have a longer tail to the right, and are almost zero from 13 upwards.',
  }),

  // ---- lesson 3 question: which significance level gives this critical region? (never named in the figure) ----
  'hypothesis-binomial-which-level': () => regionChart(12, 0.3, {
    regions: [[8, 12]],
    labelled: [0, 2, 4, 6, 8, 10, 12],
    id: 'hypothesis-binomial-which-level',
    title: 'The distribution of X with 12 trials and probability 0.3, with a critical region hatched',
    descStart: 'Thirteen thin bars, one for each number of successes from 0 to 12, with P(X = x) on the vertical axis. The tallest bar is at x = 3.',
  }),
};
