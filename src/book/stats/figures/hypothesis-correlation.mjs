// Figures for the "Testing correlation" topic page (src/pages/courses/a-level-statistics/hypothesis-correlation.html).
// Five figures show how r is distributed when rho = 0. Every other is a scatter diagram drawn from the pairs listed here (or, for the data-set figure, read from the
// practice data set at build time), and every description lists every pair, so a reader who cannot see the picture has
// the same data. A question figure's title and description describe the data, never the answer. The only line drawn
// on one is a GIVEN regression line, written on the page with the same intercept and gradient.
// test-unit/stats-hypothesis-correlation.test.mjs keeps its own copy of these pairs and recomputes every value of r and
// the regression line from them.
import { readFileSync } from 'node:fs';
import { scatter, frame, finish } from '../figure-lib.mjs';
import { stroke, words } from '../figure-extras.mjs';

const CSV = new URL('../data-set/met-office-stations-v1.csv', import.meta.url);

const pairs = (xs, ys) => xs.map((x, i) => [x, ys[i]]);
const listPairs = (points) => points.map(([x, y]) => `(${x}, ${y})`).join(', ');
/** Pairs written to exactly 3 decimal places, trailing zeros kept, as the description promises. */
const listPairsTo3dp = (points) => points.map(([x, y]) => `(${x.toFixed(3)}, ${y.toFixed(3)})`).join(', ');
const log10 = (value) => Math.round(Math.log10(value) * 1000) / 1000;

/** The made-up data sets on the page, as [x, y] pairs. */
export const DATA = {
  // Lessons 1 to 3: hours of training a week and the time for a 5 km run (minutes), 10 runners.
  runners: pairs([2, 3, 4, 5, 6, 7, 8, 9, 10, 12], [29.5, 31, 27, 28, 30.5, 25, 27.5, 24.5, 29.5, 24.5]),
  // Lesson 6: the length (centimetres) and the mass (grams) of 7 fish.
  fish: pairs([12, 15, 18, 21, 24, 27, 30], [23, 39, 73, 109, 173, 226, 328]),
  // Lesson 4: made-up pairs close to an arch, with almost no linear correlation.
  arch: pairs([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [9, 15, 22, 25, 29, 29, 30, 28, 26, 21, 16, 9]),
  // Lesson 6: y = 2 times 5 to the power x.
  powersOfFive: pairs([0, 1, 2, 3], [2, 10, 50, 250]),
  // When the test misleads: a made-up oval cloud, thickest in the middle, and a made-up pair of groups.
  oval: pairs(
    [10, 9.2, 10.9, 8.6, 11.5, 9.7, 10.4, 7.6, 12.3, 8.3, 11.8, 9.1, 11, 6.4, 13.6, 7.2, 12.9, 8.9, 11.2, 5.1, 14.8, 13.4, 6.8, 10.2],
    [10.3, 9.1, 10.6, 10.2, 9.7, 11.4, 8.8, 8.1, 11.9, 10.9, 8.9, 7.7, 12.4, 7.6, 12.6, 10, 10.1, 12.1, 7.6, 6.5, 13.7, 14.2, 5.9, 13],
  ),
  children: pairs([2.6, 3.9, 4.4, 5.5, 6.1, 7, 3.3, 5.1, 6.6, 4.7], [5.4, 7.1, 3.5, 5.1, 6.9, 5, 3.9, 6.6, 3.7, 5.6]),
  adults: pairs([11.4, 12.7, 13.2, 14.3, 14.9, 15.8, 12.1, 13.9, 15.4, 13.5], [14.4, 15.9, 12.6, 14.2, 16.1, 13.7, 12.8, 15.5, 12.5, 14.8]),
  // When the test misleads: the surface area of 12 ponds (square metres) and the number of dragonfly species seen.
  ponds: pairs([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 24], [14, 9, 12, 8, 13, 10, 15, 9, 12, 11, 10, 24]),
};

/** The fish's regression line of log y on log x, as the page gives it: log y = -1.82 + 2.92 log x. */
export const FISH_LINE = [-1.82, 2.92];

/** The clean data set's rows as objects, with the numbers as numbers. */
function readRows() {
  const [header, ...lines] = readFileSync(CSV, 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], /^-?\d+(\.\d+)?$/.test(cell) ? Number(cell) : cell])));
}

/** October (rainfall, sunshine) pairs at Lerwick, in year order. */
export function lerwickOctoberPairs() {
  return readRows().filter((row) => row.station === 'Lerwick' && row.month === 10).sort((a, b) => a.year - b.year).map((row) => [row.rain_mm, row.sun_hours]);
}

const fishLogPoints = () => DATA.fish.map(([x, y]) => [log10(x), log10(y)]);

// ---------- the distribution of r when rho = 0 (lesson 2) ----------

/** The height, as a share of the peak, of the distribution of r for n pairs from a population with rho = 0 (both
 * variables normal): (1 - r squared) to the power (n - 4) / 2. */
export const heightOfR = (r, n) => Math.max(0, 1 - r * r) ** ((n - 4) / 2);

/** The probability of r at or beyond `size` in one direction, by Simpson's rule. */
export function tailOfR(size, n) {
  const area = (from, to, strips = 2000) => {
    const h = (to - from) / strips;
    let total = heightOfR(from, n) + heightOfR(to, n);
    for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * heightOfR(from + i * h, n);
    return (total * h) / 3;
  };
  return area(size, 1) / area(-1, 1);
}

/** The distribution of r for `pairs` pairs with the critical region hatched: r at most -critical, and with two `tails`
 * also r at least critical. The level is checked against the area drawn. The sample's own r is a dot on the axis. */
function distributionOfR({ pairCount, critical, tails, percent, sampleR, id, title, desc }) {
  if (Math.abs(100 * tailOfR(critical, pairCount) - percent) > 0.01) throw new Error(`${id}: the tail beyond ${critical} is not ${percent}%`);
  const p = frame('distributionOfR', { xmin: -1, xmax: 1, ymax: 1.1, xticks: [-1, -0.5, 0, 0.5, 1], xlabel: 'Sample correlation coefficient, r', leftAxis: false, height: 420 });
  const height = (r) => heightOfR(r, pairCount);
  const sides = tails === 2 ? [-1, 1] : [-1];
  for (const side of sides) {
    const edge = side * critical;
    p.shade(height, () => 0, Math.min(edge, side), Math.max(edge, side), { cls: 'shade-hatch' });
    p.raw(`<g data-tail-from="${edge}" data-percent="${percent}">${stroke(p.X(edge), p.Y(0.5), p.X(edge), p.Y(0), 'line')}</g>`);
    const anchor = side < 0 ? 'end' : 'start';
    const clearOfSample = side * sampleR > critical ? 22 : 10; // the sample's own line may stand beside the edge
    p.raw(words(p.X(edge) + side * clearOfSample, p.Y(0.44), `${edge}`, { anchor }) + words(p.X(side * 0.84), p.Y(0.16), `${percent}%`, { alt: true }));
  }
  p.curve(height, { samples: 400 });
  const side = Math.sign(sampleR);
  p.raw(stroke(p.X(sampleR), p.Y(0.72), p.X(sampleR), p.Y(0), 'guide'));
  p.raw(`<circle class="pt" data-r="${sampleR}" cx="${p.X(sampleR).toFixed(2)}" cy="${p.Y(0).toFixed(2)}" r="4"/>`);
  p.raw(words(p.X(sampleR) + side * 4, p.Y(0.76), `r = ${sampleR}`, { anchor: side < 0 ? 'end' : 'start' }));
  return finish('distributionOfR', p, { id, title, desc }, ` data-pairs="${pairCount}"`);
}

/** The line of log y on x for y = 2 times 5 to the power x, as the page gives it: log y = 0.301 + 0.699x. */
export const POWERS_LINE = [0.301, 0.699];

/** The distribution of r for `pairCount` pairs with the p-value of a sample hatched: the area at and beyond sampleR, and
 * with two `tails` the matching area on the other side. `critical`, if given, is a dashed line. */
function pValueOfR({ pairCount, sampleR, tails, critical, tailText, id, title, desc }) {
  const p = frame('distributionOfR', { xmin: -1, xmax: 1, ymax: 1.1, xticks: [-1, -0.5, 0, 0.5, 1], xlabel: 'Sample correlation coefficient, r', leftAxis: false, height: 420 });
  const height = (r) => heightOfR(r, pairCount);
  const tail = tailOfR(Math.abs(sampleR), pairCount);
  for (const edge of tails === 2 ? [sampleR, -sampleR] : [sampleR]) {
    const side = Math.sign(edge);
    p.shade(height, () => 0, Math.min(edge, side), Math.max(edge, side), { cls: 'shade-hatch' });
    p.raw(`<g data-tail-from="${edge}" data-tail="${tail.toFixed(6)}">${stroke(p.X(edge), p.Y(0.62), p.X(edge), p.Y(0), 'line')}</g>`);
    p.raw(words(p.X(edge) + side * 8, p.Y(0.6), edge === sampleR ? `r = ${edge}` : `${edge}`, { anchor: side < 0 ? 'end' : 'start' }));
    p.raw(words(p.X(side * 0.84), p.Y(0.2), tailText, { alt: true }));
  }
  if (critical !== undefined) p.raw(stroke(p.X(critical), p.Y(0.9), p.X(critical), p.Y(0), 'guide') + words(p.X(critical) + 4, p.Y(0.93), `critical: ${critical}`, { anchor: 'end' }));
  p.curve(height, { samples: 400 });
  return finish('distributionOfR', p, { id, title, desc }, ` data-pairs="${pairCount}"`);
}

export const FIGURES = {
  // ---- lesson 3: the p-value as a tail, then as two equal tails ----
  'hypothesis-correlation-p-one-tail': () => pValueOfR({
    pairCount: 10, sampleR: -0.578, tails: 1, critical: -0.5494, tailText: '0.040',
    id: 'hypothesis-correlation-p-one-tail',
    title: 'How r varies from sample to sample of 10 pairs when rho = 0, with the area at and below -0.578 hatched',
    desc: 'A symmetrical hump on an axis for r from -1 to 1, highest at 0. A line at r = -0.578 marks the coach\u2019s sample. The area to its left is hatched and labelled 0.040. A dashed line a little to its right marks the critical value, -0.5494.',
  }),
  'hypothesis-correlation-p-two-tails': () => pValueOfR({
    pairCount: 22, sampleR: 0.41, tails: 2, tailText: '0.029',
    id: 'hypothesis-correlation-p-two-tails',
    title: 'How r varies from sample to sample of 22 pairs when rho = 0, with the areas beyond -0.41 and 0.41 hatched',
    desc: 'A symmetrical hump on an axis for r from -1 to 1, highest at 0. A line at r = 0.41 marks the critic\u2019s sample, and another at -0.41 is its mirror image. The area to the right of 0.41 and the area to the left of -0.41 are hatched. They are the same size, and each is labelled 0.029.',
  }),

  // ---- lesson 4, worked example: few pairs and many pairs on one axis ----
  'hypothesis-correlation-sample-size': () => {
    const surveys = [{ pairCount: 6, critical: 0.7293, sampleR: 0.71, floor: 1.35 }, { pairCount: 50, critical: 0.2353, sampleR: 0.25, floor: 0 }];
    const p = frame('distributionOfR', { xmin: -1, xmax: 1, ymax: 2.5, xticks: [-1, -0.5, 0, 0.5, 1], xlabel: 'Sample correlation coefficient, r', leftAxis: false, height: 640 });
    for (const { pairCount, critical, sampleR, floor } of surveys) {
      const curve = (r) => floor + heightOfR(r, pairCount);
      p.raw(`<g data-pairs="${pairCount}" data-critical="${critical}" data-sample="${sampleR}">`);
      p.shade(curve, () => floor, critical, 1, { cls: 'shade-hatch' }).curve(curve, { samples: 400 });
      if (floor > 0) p.raw(stroke(p.X(-1), p.Y(floor), p.X(1), p.Y(floor), 'tick'));
      p.raw(stroke(p.X(critical), p.Y(floor + 0.62), p.X(critical), p.Y(floor), 'line') + words(p.X(critical) + 10, p.Y(floor + 0.56), String(critical), { anchor: 'start' }));
      p.raw(stroke(p.X(sampleR), p.Y(floor + 0.92), p.X(sampleR), p.Y(floor), 'guide') + words(p.X(sampleR) + 8, p.Y(floor + 0.84), `r = ${sampleR}${sampleR > critical ? ': inside' : ''}`, { anchor: 'start', alt: true }));
      if (sampleR < critical) p.raw(words(p.X(sampleR) + 8, p.Y(floor + 1.02), 'outside', { anchor: 'start', alt: true }));
      p.raw(`<circle class="pt" cx="${p.X(sampleR).toFixed(2)}" cy="${p.Y(floor).toFixed(2)}" r="4"/>${words(p.X(-0.98), p.Y(floor + 0.84), `${pairCount} pairs`, { anchor: 'start' })}</g>`);
    }
    return finish('distributionOfR', p, {
      id: 'hypothesis-correlation-sample-size',
      title: 'How r varies when rho = 0, for samples of 6 pairs and for samples of 50 pairs, on one axis',
      desc: 'Two humps, one above the other and drawn to the same height, on the same axis for r from -1 to 1. Each has its upper 5% hatched. For 6 pairs the hump is wide: the hatching starts at 0.7293, and the sample, r = 0.71, is just outside it. For 50 pairs the hump is narrow: the hatching starts at 0.2353, and the sample, r = 0.25, is inside it.',
    });
  },

  // ---- lesson 4: a clear curve with almost no linear correlation ----
  'hypothesis-correlation-arch': () => scatter({
    points: DATA.arch,
    x: [0, 14, 2],
    y: [0, 35, 5],
    xlabel: 'x',
    ylabel: 'y',
    id: 'hypothesis-correlation-arch',
    title: 'Twelve points that rise and then fall along an arch',
    desc: `A scatter diagram of 12 points close to an arch. The horizontal axis is x, from 0 to 14, and the vertical axis is y, from 0 to 35. The points are ${listPairs(DATA.arch)}. They rise to the middle and then fall by about as much.`,
  }),

  // ---- when the test misleads: the cloud the table assumes, then two groups mixed ----
  'hypothesis-correlation-oval': () => scatter({
    points: DATA.oval,
    x: [0, 20, 5],
    y: [0, 20, 5],
    xlabel: 'x',
    ylabel: 'y',
    id: 'hypothesis-correlation-oval',
    title: 'Twenty-four points in an oval cloud that slopes upwards',
    desc: `A scatter diagram of 24 points in one oval cloud, sloping upwards. The points are thickest in the middle and thin out towards the edge. Both axes run from 0 to 20. The points are ${listPairs(DATA.oval)}.`,
  }),
  'hypothesis-correlation-two-groups': () => {
    const p = frame('scatter', { xmin: 0, xmax: 20, ymin: 0, ymax: 20, xticks: [0, 5, 10, 15, 20], yticks: [0, 5, 10, 15, 20], xlabel: 'x', ylabel: 'y' });
    for (const [group, centre, top] of [['children', 4.9, 8.6], ['adults', 13.6, 17.6]]) {
      p.raw(`<g data-group="${group}">${DATA[group].map(([x, y]) => `<circle class="pt" data-x="${x}" data-y="${y}" cx="${p.X(x).toFixed(2)}" cy="${p.Y(y).toFixed(2)}" r="6"/>`).join('')}${words(p.X(centre), p.Y(top), group, { alt: true })}</g>`);
    }
    return finish('scatter', p, {
      id: 'hypothesis-correlation-two-groups',
      title: 'Two separate groups of points, children at the bottom left and adults at the top right',
      desc: `A scatter diagram of 20 points in two separate groups. Both axes run from 0 to 20. The children are at the bottom left: ${listPairs(DATA.children)}. The adults are at the top right: ${listPairs(DATA.adults)}. Neither group slopes up or down on its own, and there are no points between the groups.`,
    });
  },

  // ---- lesson 6: an exponential curve, before and after taking the logarithm of y ----
  'hypothesis-correlation-powers-curve': () => scatter({
    points: DATA.powersOfFive,
    x: [0, 4, 1],
    y: [0, 300, 50],
    xlabel: 'x',
    ylabel: 'y',
    id: 'hypothesis-correlation-powers-curve',
    title: 'y against x for y = 2 times 5 to the power x',
    desc: `Four points on axes from 0 to 4 for x and from 0 to 300 for y: ${listPairs(DATA.powersOfFive)}. They rise faster and faster, along a curve.`,
  }),
  'hypothesis-correlation-powers-logs': () => scatter({
    points: DATA.powersOfFive.map(([x, y]) => [x, log10(y)]),
    line: POWERS_LINE,
    x: [0, 4, 1],
    y: [0, 3, 0.5],
    xlabel: 'x',
    ylabel: 'log y',
    id: 'hypothesis-correlation-powers-logs',
    title: 'log y against x for y = 2 times 5 to the power x, with a straight line through the points',
    desc: `The same four values of x, from 0 to 3, with log y on the vertical axis, from 0 to 3. The points are ${listPairs(DATA.powersOfFive.map(([x, y]) => [x, log10(y)]))}. They lie on a dashed straight line with intercept 0.301 and gradient 0.699.`,
  }),

  // ---- lesson 2: the coach's test, one tail ----
  'hypothesis-correlation-one-tail': () => distributionOfR({
    pairCount: 10, critical: 0.5494, tails: 1, percent: 5, sampleR: -0.578,
    id: 'hypothesis-correlation-one-tail',
    title: 'How r varies from sample to sample of 10 pairs when rho = 0, with the critical region hatched',
    desc: 'A symmetrical hump on an axis for r from -1 to 1, highest at 0 and falling to nothing at -1 and 1. A line at -0.5494 marks the critical value. The area to its left is hatched and labelled 5%. A dot on the axis, a little to the left of the line and inside the hatched tail, is labelled r = -0.578.',
  }),

  // ---- lesson 2, worked example: the teacher's test, two tails ----
  'hypothesis-correlation-two-tails': () => distributionOfR({
    pairCount: 16, critical: 0.4973, tails: 2, percent: 2.5, sampleR: 0.47,
    id: 'hypothesis-correlation-two-tails',
    title: 'How r varies from sample to sample of 16 pairs when rho = 0, with both parts of the critical region hatched',
    desc: 'A symmetrical hump on an axis for r from -1 to 1, highest at 0. Lines at -0.4973 and 0.4973 mark the critical values. The area to the left of the first and the area to the right of the second are hatched, and each is labelled 2.5%. A dot on the axis, a little to the left of the line at 0.4973 and outside the hatched tail, is labelled r = 0.47.',
  }),

  // ---- lesson 1: the running example ----
  'hypothesis-correlation-runners': () => scatter({
    points: DATA.runners,
    x: [0, 14, 2],
    y: [22, 32, 2],
    xlabel: 'Hours of training a week',
    ylabel: 'Time for 5 km (minutes)',
    id: 'hypothesis-correlation-runners',
    title: 'Time for a 5 km run against hours of training a week, for 10 runners',
    desc: `A scatter diagram with one point for each of 10 runners. The horizontal axis is the hours of training a week, from 0 to 14. The vertical axis is the time for a 5 km run, in minutes, from 22 to 32. The points, as (hours, minutes), are ${listPairs(DATA.runners)}. They drift downwards from left to right, with a lot of scatter.`,
  }),

  // ---- lesson 5: the data set ----
  'hypothesis-correlation-lerwick-october': () => {
    const points = lerwickOctoberPairs();
    return scatter({
      points,
      x: [40, 240, 40],
      y: [40, 130, 10],
      xlabel: 'Total rainfall (millimetres)',
      ylabel: 'Total sunshine (hours)',
      id: 'hypothesis-correlation-lerwick-october',
      title: 'Total sunshine against total rainfall, for the 30 Octobers at Lerwick, 1991 to 2020',
      desc: `A scatter diagram with one point for each October at Lerwick from 1991 to 2020. The horizontal axis is the total rainfall in the month, in millimetres, from 40 to 240. The vertical axis is the total sunshine in the month, in hours, from 40 to 130. The points, as (rainfall, sunshine) in year order, are ${listPairs(points)}. They form a loose cloud that drifts downwards from left to right.`,
    });
  },

  // ---- lesson 6: a power law, before and after taking logarithms ----
  'hypothesis-correlation-fish-curve': () => scatter({
    points: DATA.fish,
    x: [10, 30, 5],
    y: [0, 350, 50],
    xlabel: 'Length (centimetres)',
    ylabel: 'Mass (grams)',
    id: 'hypothesis-correlation-fish-curve',
    title: 'Mass against length, for 7 fish',
    desc: `A scatter diagram with one point for each of 7 fish. The horizontal axis is the length, in centimetres, from 10 to 30. The vertical axis is the mass, in grams, from 0 to 350. The points, as (length, mass), are ${listPairs(DATA.fish)}. They rise from left to right along a curve that is steeper on the right than on the left.`,
  }),
  'hypothesis-correlation-fish-logs': () => {
    const points = fishLogPoints();
    return scatter({
      points,
      line: FISH_LINE,
      x: [1, 1.5, 0.1],
      y: [1, 2.6, 0.2],
      xlabel: 'log x, where x is the length (centimetres)',
      ylabel: 'log y, where y is the mass (grams)',
      id: 'hypothesis-correlation-fish-logs',
      title: 'log y against log x for the 7 fish, with the given regression line',
      desc: `A scatter diagram of the same 7 fish after taking logarithms to base 10. The horizontal axis is log x, from 1 to 1.5, where x is the length in centimetres. The vertical axis is log y, from 1 to 2.6, where y is the mass in grams. The points, as (log x, log y) to 3 decimal places, are ${listPairsTo3dp(points)}. They lie very close to the dashed straight line log y = -1.82 + 2.92 log x.`,
    });
  },

  // ---- When the test misleads: a question figure ----
  'hypothesis-correlation-ponds': () => scatter({
    points: DATA.ponds,
    x: [0, 25, 5],
    y: [0, 25, 5],
    xlabel: 'Surface area (square metres)',
    ylabel: 'Dragonfly species seen',
    id: 'hypothesis-correlation-ponds',
    title: 'Dragonfly species seen against surface area, for 12 ponds',
    desc: `A scatter diagram with one point for each of 12 ponds. The horizontal axis is the surface area, in square metres, from 0 to 25. The vertical axis is the number of dragonfly species seen, from 0 to 25. The points, as (area, species), are ${listPairs(DATA.ponds)}.`,
  }),
};
