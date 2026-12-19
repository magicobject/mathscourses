// Glossary pictures for the discrete-variable terms of Further Statistics. { '<term id>': '<svg ...>' }.
// Bars come from the real probabilities (scripts/fstats-distributions.mjs). A picture marks the thing the word names and
// puts no value on the axis that a question could ask for: the aria-label describes the picture, it never answers.
import { canvas, compose, SYM } from './draw.mjs';
import { poissonPmf, binomialPmf, geometricPmf } from './maths.mjs';

const { lambda } = SYM;
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const tickList = (values) => values.map((v) => [v, String(v)]);

/** A fulcrum (a triangle under the axis) at graph x. */
function fulcrum(c, at) {
  const [px, py] = [c.X(at), c.Y(0)];
  return c.raw(`<polygon class="tf-fulcrum" points="${px},${py + 1} ${px - 9},${py + 15} ${px + 9},${py + 15}"/>`);
}

const discreteUniform = (() => {
  const c = canvas({ id: 'tf-discrete-uniform-distribution', x: [0.3, 6.7], y: [0, 0.25], height: 200, pad: { left: 16, bottom: 52 } });
  for (const x of range(1, 6)) c.bar(x, 1 / 6, { halfWidth: 0.36 });
  c.axisX({ ticks: tickList(range(1, 6)), name: 'value of X', nameGap: 42 });
  c.axisY({ name: 'probability' });
  c.seg(0.3, 1 / 6, 6.7, 1 / 6, 'guide');
  c.text(3.5, 0.215, 'every value equally likely', { cls: 'nv' });
  return c.done('A row of bars of equal height, one for each whole-number value from the smallest up to the largest, with a dashed line across their tops: every value has the same probability.');
})();

const meanOfBinomial = (() => {
  const [n, p] = [12, 0.35];
  const c = canvas({ id: 'tf-mean-of-a-binomial', x: [-0.7, 12.7], y: [0, 0.27], height: 214, pad: { left: 16, bottom: 62 } });
  for (const x of range(0, n)) c.bar(x, binomialPmf(x, n, p), { halfWidth: 0.4 });
  c.axisX({ ticks: tickList(range(0, n).filter((x) => x % 2 === 0)), name: 'number of successes', nameGap: 52, labelGap: 31 });
  c.axisY({ name: 'probability' });
  fulcrum(c, n * p);
  c.seg(n * p, 0, n * p, 0.255, 'guide');
  c.text(n * p + 0.3, 0.24, 'mean = np', { cls: 'hi', anchor: 'start' });
  c.text(8.2, 0.17, `B(n, p): n = ${n}`, { cls: 'nv', anchor: 'start' });
  return c.done('Bars for a binomial distribution of successes in a fixed number of trials, with a dashed line and a balance triangle at its mean, labelled n times p.');
})();

function binomialSpreadPanel({ id, p, n, caption }) {
  const c = canvas({ id, width: 320, height: 134, x: [-0.7, 12.7], y: [0, 0.55], pad: { left: 16, right: 14, top: 34, bottom: 22 } });
  for (const x of range(0, n)) c.bar(x, binomialPmf(x, n, p), { halfWidth: 0.4 });
  c.axisX({ ticks: [] });
  const spread = Math.sqrt(n * p * (1 - p));
  c.arrow(n * p - spread, 0.5, n * p + spread, 0.5, { both: true });
  c.seg(n * p, 0, n * p, 0.5, 'guide');
  c.pixelText(16, 17, caption, { cls: 'nv', anchor: 'start' });
  return c;
}
const varianceOfBinomial = compose({
  height: 276,
  placed: [
    { canvas: binomialSpreadPanel({ id: 'tf-variance-of-a-binomial-1', p: 0.5, n: 12, caption: 'p = 0.5: widest spread' }) },
    { canvas: binomialSpreadPanel({ id: 'tf-variance-of-a-binomial-2', p: 0.9, n: 12, caption: 'p = 0.9: narrow spread' }), dy: 136 },
  ],
  ariaLabel: 'Two sets of bars for binomial distributions with the same number of trials. The top set, for a success probability of one half, is wide; the bottom set, for a high success probability, is narrow. An arrow above each shows one standard deviation either side of its mean.',
});

const poissonDistribution = (() => {
  const mean = 3.5;
  const c = canvas({ id: 'tf-poisson-distribution', x: [-0.7, 12.7], y: [0, 0.25], height: 210, pad: { left: 16, bottom: 56 } });
  for (const x of range(0, 12)) c.bar(x, poissonPmf(x, mean), { halfWidth: 0.4 });
  c.axisX({ ticks: tickList(range(0, 12).filter((x) => x % 2 === 0)), name: 'number of events in the interval', nameGap: 44 });
  c.axisY({ name: 'probability' });
  c.text(12.4, 0.2, `Po(${lambda})`, { cls: 'big nv', anchor: 'end' });
  c.text(12.4, 0.16, `mean ${lambda}`, { cls: 'nv', anchor: 'end' });
  return c.done('Bars for a Poisson distribution, the number of events in a fixed interval: a hump near the mean that falls away more slowly on the right than on the left.');
})();

const rate = (() => {
  const c = canvas({ id: 'tf-rate', x: [0, 6], y: [0, 1], height: 180, pad: { left: 14, right: 14, top: 38, bottom: 50 } });
  const events = [[0.2, 0.7], [1.15, 1.4, 1.65, 1.9], [2.2, 2.55, 2.85], [3.1, 3.5, 3.9], [4.1, 4.4, 4.7, 4.95], [5.3, 5.75]];
  events.forEach((_, i) => { if (i % 2 === 0) c.raw(`<rect class="tf-wash" x="${c.X(i).toFixed(1)}" y="${c.Y(0.95).toFixed(1)}" width="${(c.X(1) - c.X(0)).toFixed(1)}" height="${(c.Y(0.05) - c.Y(0.95)).toFixed(1)}"/>`); });
  c.axisX({ ticks: tickList(range(0, 6)), name: 'time (units of time)', at: 0.05, nameGap: 42 });
  events.forEach((inUnit, i) => {
    for (const at of inUnit) c.dot(at, 0.38);
    c.text(i + 0.5, 0.95, String(inUnit.length), { cls: 'big nv', dy: -6 });
  });
  c.pixelText(160, 16, 'events in each unit of time', { cls: 'nv' });
  return c.done('A time line divided into equal units of time with a dot for each event. The number of events in each unit is written above it; the numbers differ a little but centre on one average, the rate.');
})();

const additiveProperty = (() => {
  const make = (id, mean) => {
    const c = canvas({ id, width: 92, height: 200, x: [-0.8, 12.8], y: [0, 0.36], pad: { left: 6, right: 6, top: 14, bottom: 50 } });
    for (const x of range(0, 12)) c.bar(x, poissonPmf(x, mean), { halfWidth: 0.42 });
    c.axisX({ ticks: [[0, '0'], [6, '6'], [12, '12']] });
    return c;
  };
  const [a, b] = [1.5, 2.5];
  const first = make('tf-additive-property-1', a);
  const second = make('tf-additive-property-2', b);
  const sum = make('tf-additive-property-3', a + b);
  first.pixelText(46, 194, 'Po(a)', { cls: 'nv' });
  second.pixelText(46, 194, 'Po(b)', { cls: 'nv' });
  sum.pixelText(46, 194, 'Po(a + b)', { cls: 'nv' });
  const operators = canvas({ id: 'tf-additive-property-ops', width: 320, height: 200, x: [0, 1], y: [0, 1], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  operators.pixelText(103, 88, '+', { cls: 'big' });
  operators.pixelText(217, 88, '=', { cls: 'big' });
  return compose({
    height: 200,
    placed: [{ canvas: first }, { canvas: second, dx: 114 }, { canvas: sum, dx: 228 }, { canvas: operators }],
    ariaLabel: 'Three small bar charts side by side joined by a plus sign and an equals sign: the number of events from one Poisson source, plus the number from a second independent source, equals the number in total, which is again a Poisson shape with the two means added.',
  });
})();

const geometricDistribution = (() => {
  const p = 0.3;
  const c = canvas({ id: 'tf-geometric-distribution', x: [0.2, 10.8], y: [0, 0.34], height: 210, pad: { left: 16, bottom: 56 } });
  for (const x of range(1, 10)) c.bar(x, geometricPmf(x, p), { halfWidth: 0.4 });
  c.axisX({ ticks: tickList(range(1, 10)), name: 'trial on which the first success comes', nameGap: 44 });
  c.axisY({ name: 'probability' });
  c.text(10.5, 0.24, 'always falling', { cls: 'nv', anchor: 'end' });
  c.text(10.5, 0.24, 'from the first trial', { cls: 'nv', anchor: 'end', dy: 20 });
  return c.done('Bars for a geometric distribution: the tallest bar is for the first trial and each bar after it is shorter than the one before, in a steady geometric decline.');
})();

/** A row of trial boxes. `outcomes`: 'F', 'S' or '?'; `emphasis` is the index of the box to ring in red. */
function trialRow({ id, outcomes, emphasis, notes }) {
  const boxSize = 36;
  const gap = outcomes.length > 5 ? 6 : 12;
  const rowWidth = outcomes.length * boxSize + (outcomes.length - 1) * gap;
  const c = canvas({ id, height: 170, x: [0, 320], y: [0, 170], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const startX = (320 - rowWidth) / 2;
  outcomes.forEach((outcome, i) => {
    const bx = startX + i * (boxSize + gap);
    const look = i === emphasis ? 'tf-box-red' : outcome === 'S' ? 'tf-box-hi' : 'tf-box';
    c.raw(`<rect class="${look}" x="${bx}" y="62" width="${boxSize}" height="${boxSize}" rx="5"/>`);
    c.pixelText(bx + boxSize / 2, 87, outcome, { cls: 'big' });
    c.pixelText(bx + boxSize / 2, 118, String(i + 1), { cls: 'small' });
  });
  c.pixelText(startX, 142, 'trial number', { cls: 'small', anchor: 'start' });
  notes(c, { startX, boxSize, gap });
  return c;
}

const firstSuccess = (() => {
  const c = trialRow({
    id: 'tf-first-success', outcomes: ['F', 'F', 'F', 'S', '?'], emphasis: 3,
    notes: (canvasHere, { startX, boxSize, gap }) => {
      const stepSize = boxSize + gap;
      canvasHere.pixelSeg(startX, 52, startX + 3 * stepSize - gap, 52, 'line');
      canvasHere.pixelText(startX + (3 * stepSize - gap) / 2, 40, 'failures first', { cls: 'nv' });
      canvasHere.pixelText(startX + 3 * stepSize + boxSize / 2, 40, 'first success', { cls: 'hi' });
      canvasHere.pixelText(startX + 3 * stepSize + boxSize / 2, 142, 'stop counting', { cls: 'hi' });
    },
  });
  return c.done('A row of numbered trial boxes. The early boxes are failures marked F, then one box marked S is ringed in red as the first success, where counting stops; a final box marked with a question mark has not happened yet.');
})();

const negativeBinomial = (() => {
  const c = trialRow({
    id: 'tf-negative-binomial-distribution', outcomes: ['F', 'S', 'F', 'S', 'F', 'F', 'S'], emphasis: 6,
    notes: (canvasHere, { startX, boxSize, gap }) => {
      const stepSize = boxSize + gap;
      canvasHere.pixelText(startX + 6 * stepSize + boxSize / 2, 40, 'r-th success', { cls: 'hi', anchor: 'end', dx: boxSize / 2 });
      canvasHere.pixelText(startX + 6 * stepSize + boxSize / 2, 22, 'stop counting', { cls: 'hi', anchor: 'end', dx: boxSize / 2 });
      canvasHere.pixelText(startX, 22, 'earlier successes in blue', { cls: 'nv', anchor: 'start' });
    },
  });
  return c.done('A row of seven numbered trial boxes with failures marked F and successes marked S. The successes before the last are shaded blue, and the final success, the one that ends the count, is ringed in red.');
})();

const arrangement = (() => {
  const c = canvas({ id: 'tf-arrangement', height: 196, x: [0, 320], y: [0, 196], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const shape = (kind, cx, cy) => {
    if (kind === 0) return `<circle class="tf-sq" cx="${cx}" cy="${cy}" r="9"/>`;
    if (kind === 1) return `<rect class="tf-sq-open" x="${cx - 8}" y="${cy - 8}" width="16" height="16"/>`;
    return `<polygon class="tf-sq-open" points="${cx},${cy - 10} ${cx + 10},${cy + 8} ${cx - 10},${cy + 8}"/>`;
  };
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  orders.forEach((order, i) => {
    const gx = 22 + (i % 2) * 150;
    const gy = 52 + Math.floor(i / 2) * 46;
    c.raw(`<rect class="tf-box" x="${gx - 14}" y="${gy - 18}" width="122" height="38" rx="6"/>`);
    order.forEach((kind, j) => c.raw(shape(kind, gx + 14 + j * 40, gy)));
  });
  c.pixelText(160, 16, 'a different order is a different arrangement', { cls: 'nv' });
  return c.done('Three different shapes, a filled circle, a square and a triangle, lined up in every possible order, each order in its own box.');
})();

const selection = (() => {
  const c = canvas({ id: 'tf-selection', height: 230, x: [0, 320], y: [0, 230], pad: { left: 0, right: 0, top: 0, bottom: 0 } });
  const centre = [160, 124];
  const points = range(0, 4).map((i) => [centre[0] + 72 * Math.sin((i * 2 * Math.PI) / 5), centre[1] - 72 * Math.cos((i * 2 * Math.PI) / 5)]);
  for (let i = 0; i < 5; i += 1) for (let j = i + 1; j < 5; j += 1) c.pixelSeg(points[i][0], points[i][1], points[j][0], points[j][1], 'guide');
  'ABCDE'.split('').forEach((letter, i) => {
    c.raw(`<circle class="tf-sq-open" cx="${points[i][0].toFixed(1)}" cy="${points[i][1].toFixed(1)}" r="13"/>`);
    c.pixelText(points[i][0], points[i][1] + 5, letter, { cls: 'big' });
  });
  c.pixelText(160, 16, 'each line joins one pair chosen', { cls: 'nv' });
  c.pixelText(160, 37, 'A to B is the same pair as B to A', { cls: 'nv' });
  return c.done('Five lettered circles arranged in a ring with a dashed line joining every pair of them. Each line is one possible pair chosen from the five, and the order of the two letters does not matter.');
})();

const expectation = (() => {
  const probabilities = [0.05, 0.1, 0.2, 0.3, 0.25, 0.1];
  const mean = probabilities.reduce((total, q, i) => total + (i + 1) * q, 0);
  const c = canvas({ id: 'tf-expectation', x: [0.3, 6.7], y: [0, 0.4], height: 222, pad: { left: 16, bottom: 66 } });
  probabilities.forEach((q, i) => c.bar(i + 1, q, { halfWidth: 0.36 }));
  c.axisX({ ticks: tickList(range(1, 6)), name: 'value of X', nameGap: 56, labelGap: 31 });
  c.axisY({ name: 'probability' });
  fulcrum(c, mean);
  c.seg(mean, 0, mean, 0.345, 'guide');
  c.text(mean - 0.15, 0.335, 'E(X): the balance point', { cls: 'hi', anchor: 'end' });
  return c.done('Bars for a discrete random variable standing on a line, with a triangle placed under the line at the mean so that the bars would balance on it like a see-saw, and a dashed line up from it.');
})();

const modeOfDistribution = (() => {
  const probabilities = [0.08, 0.17, 0.3, 0.22, 0.15, 0.08];
  const c = canvas({ id: 'tf-mode-of-a-distribution', x: [0.3, 6.7], y: [0, 0.4], height: 200, pad: { left: 16, bottom: 52 } });
  probabilities.forEach((q, i) => c.bar(i + 1, q, { halfWidth: 0.36, kind: q === Math.max(...probabilities) ? 'a' : '' }));
  c.axisX({ ticks: tickList(range(1, 6)), name: 'value of X', nameGap: 42 });
  c.axisY({ name: 'probability' });
  c.text(3, 0.335, 'mode: the tallest bar', { cls: 'hi' });
  return c.done('Bars for a discrete distribution with the single tallest bar hatched and labelled as the mode, the most likely value.');
})();

const medianOfDistribution = (() => {
  const probabilities = [0.08, 0.14, 0.2, 0.21, 0.17, 0.12, 0.08];
  const cumulative = probabilities.map((_, i) => probabilities.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const medianValue = cumulative.findIndex((total) => total >= 0.5) + 1;
  const c = canvas({ id: 'tf-median-of-a-distribution', x: [0, 8], y: [0, 1.08], height: 220, pad: { left: 34, bottom: 52 } });
  c.axisX({ ticks: tickList(range(1, 7)), name: 'value of X', nameGap: 42 });
  c.axisY({ name: 'running total', ticks: [[0, '0'], [0.5, '0.5'], [1, '1']] });
  c.seg(0, 0.5, 8, 0.5, 'guide');
  cumulative.forEach((total, i) => {
    c.seg(i + 1, total, i + 2, total, 'curve');
    if (i + 1 < 7) c.seg(i + 2, total, i + 2, cumulative[i + 1], 'guide');
    c.dot(i + 1, total);
  });
  c.seg(medianValue, 0, medianValue, cumulative[medianValue - 1], 'guide');
  c.text(medianValue - 0.15, 0.7, 'median', { cls: 'hi', anchor: 'end' });
  return c.done('A step graph of the running total of probability against the value of the variable, rising in steps up to its top, with a dashed horizontal line at one half. The first step that reaches that line is marked as the median.');
})();

export const FIGS = {
  'discrete-uniform-distribution': discreteUniform,
  'mean-of-a-binomial': meanOfBinomial,
  'variance-of-a-binomial': varianceOfBinomial,
  'poisson-distribution': poissonDistribution,
  rate,
  'additive-property': additiveProperty,
  'geometric-distribution': geometricDistribution,
  'first-success': firstSuccess,
  'negative-binomial-distribution': negativeBinomial,
  arrangement,
  selection,
  expectation,
  'mode-of-a-distribution': modeOfDistribution,
  'median-of-a-distribution': medianOfDistribution,
};
