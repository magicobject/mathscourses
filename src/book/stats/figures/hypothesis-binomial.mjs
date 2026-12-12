// Figures for the "Hypothesis tests with the binomial" topic page
// (src/pages/courses/a-level-statistics/hypothesis-binomial.html).
// Each is a bar chart of the distribution of X if the null hypothesis is true, drawn from n and p here, so a picture
// cannot disagree with the working on the page. The bars in a critical region are hatched (a pattern, not only a
// colour) and carry data-region="critical", and a "critical region" label sits above each part of the region. Each
// description lists every bar's height to 4 decimal places and says which bars are hatched, so a reader who cannot see
// the picture has the same data. The question figure's title and description never name the significance level.
//
// The figure library's distributionBars() has no way to mark some bars, so the hatching and the labels are added here
// to its finished <svg> (a library option would be better: see the topic's report).
import { distributionBars, HATCH_FILL, HATCH_STROKE } from '../figure-lib.mjs';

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

/** The position of every bar, read back from the drawn svg: x -> { left, top, width, bottom }. */
function barBoxes(svg) {
  const boxes = new Map();
  for (const found of svg.matchAll(/<rect class="bar" data-x="(\d+)" data-p="[^"]*" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"\/>/g)) {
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
function regionChart(n, p, { regions, labelled, id, title, descStart }) {
  const table = binomialTable(n, p);
  const inRegion = (x) => regions.some(([from, to]) => x >= from && x <= to);
  const hatched = regions.map(([from, to]) => (from === to ? `x = ${from}` : `x = ${from} to ${to}`)).join(', and ');
  const drawn = distributionBars({
    table,
    xlabel: 'Number of successes, x',
    id,
    title,
    desc: `${descStart} The hatched bars, at ${hatched}, are the critical region. The heights are: ${listBars(table)}.`,
  });
  const boxes = barBoxes(drawn);
  if (boxes.size !== n + 1) throw new Error(`${id}: expected ${n + 1} bars`);
  // Keep the tick labels asked for, and drop the rest; mark the bars in the critical region.
  const svg = drawn
    .replace(/<text class="svg-t small" data-tick-x="(\d+)"[^>]*>[^<]*<\/text>/g, (whole, x) => (labelled.includes(Number(x)) ? whole : ''))
    .replace(/<rect class="bar" data-x="(\d+)" /g, (whole, x) => (inRegion(Number(x)) ? `<rect class="bar" data-region="critical" data-x="${x}" ` : whole));
  // A hatched copy of each critical bar, drawn over it.
  const overlays = table.filter(([x]) => inRegion(x)).map(([x]) => {
    const box = boxes.get(x);
    return `<rect class="critical-hatch" data-x="${x}" x="${fmt(box.left)}" y="${fmt(box.top)}" width="${fmt(box.width)}" height="${fmt(box.bottom - box.top)}" fill="url(#${id}-hatch)"/>`;
  });
  // A "critical region" label above each part of the region, clear of every bar under it, with a line down to the
  // region when the label has to sit well above the region's own bars.
  // The horizontal axis runs along the bottom of the plot, from its left edge to its right edge.
  const [plotLeft, plotRight] = /<line class="axis" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/.exec(drawn).slice(1).map(Number);
  const [lowest, highest] = [plotLeft + LABEL_HALF_WIDTH + 6, plotRight - LABEL_HALF_WIDTH];
  for (const [from, to] of regions) {
    const regionCentre = (boxes.get(from).left + boxes.get(to).left + boxes.get(to).width) / 2;
    const centre = Math.min(Math.max(regionCentre, lowest), highest);
    const under = [...boxes.values()].filter((box) => box.left + box.width >= centre - LABEL_HALF_WIDTH && box.left <= centre + LABEL_HALF_WIDTH);
    const baseline = Math.min(...under.map((box) => box.top)) - 14;
    const regionTop = Math.min(...table.filter(([x]) => x >= from && x <= to).map(([x]) => boxes.get(x).top));
    overlays.push(`<text class="svg-t small" data-region-label="${from}-${to}" x="${fmt(centre)}" y="${fmt(baseline)}" text-anchor="middle">critical region</text>`);
    if (regionTop - baseline > 60) overlays.push(`<line class="tick" x1="${fmt(regionCentre)}" y1="${fmt(baseline + 8)}" x2="${fmt(regionCentre)}" y2="${fmt(regionTop - 6)}"/>`);
  }
  const pattern = `<pattern id="${id}-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="${HATCH_FILL}"/><line x1="0" y1="0" x2="0" y2="12" stroke="${HATCH_STROKE}" stroke-width="3"/></pattern>`;
  return svg.replace('<defs>', `<defs>${pattern}`).replace('</svg>', `${overlays.join('')}</svg>`);
}

export const FIGURES = {
  // ---- lesson 3: the running coin example, B(20, 0.5), critical region X >= 15 for H1: p > 0.5 at 5% ----
  'hypothesis-binomial-coin-region': () => regionChart(20, 0.5, {
    regions: [[15, 20]],
    labelled: [0, 5, 10, 15, 20],
    id: 'hypothesis-binomial-coin-region',
    title: 'The distribution of the number of heads in 20 flips if the coin is fair, with the critical region hatched',
    descStart: 'Twenty-one thin bars, one for each number of heads from 0 to 20, with P(X = x) on the vertical axis. The bars are symmetrical about x = 10, the tallest, and are almost zero below 4 and above 16.',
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
