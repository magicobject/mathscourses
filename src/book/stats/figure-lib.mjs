// Drawing helpers for the A-level Statistics course's figures (docs/alevel-statistics-engine-design.md, section 4).
// Built on the A-level plane() (which is not changed), used with its own axes and ticks turned off: statistics axes
// rarely cross at 0, so each figure draws its axis along the bottom (and left) edge, labels its own ticks at the
// values that matter (class boundaries, the quartiles, mu plus or minus a whole number of sigma), writes the axis
// name UNDER the axis, and marks a break in the axis when the scale does not start at 0.
//
// Every figure is drawn FROM its data and carries it in data-* attributes, so a test can read the figure back:
//   histogram({ classes: [[lo, hi, frequency], ...] })            bars of frequency DENSITY (data-lo/hi/f/fd)
//   boxPlot({ min, q1, median, q3, max, outliers, scale })        data-min/q1/median/q3/max; outliers data-value
//   cumulativeFrequency({ points: [[x, cf], ...] })               data-x/data-cf on each plotted point
//   scatter({ points: [[x, y], ...], line: [a, b] })               data-x/data-y; a GIVEN line y = a + bx (data-a/data-b)
//   distributionBars({ table: [[x, p], ...], highlight: [x, ...] }) thin, visibly separate bars (data-x/data-p); the
//                                                                 highlighted ones hatched (data-highlight="true"); ymax sets the top of the
//                                                                 scale, so several charts can share one
//   normalCurve({ mu, sigma, shade: [{ from, to }], inflection }) hatched shading (data-from/data-to), inflection points
//   tree({ first: [{ label, p }], second: [[{ label, p }], ...] })  at most two stages; data-p on each branch
//   venn({ labels: ['A', 'B'], regions: { onlyA, both, onlyB, neither } })  data-region on each number
//   populationGrid({ count, columns, chosen: [unit, ...], groups: [{ label, kind, from, to }] })  numbered units,
//                                                                 chosen ones ringed (data-unit/data-chosen), strata or
//                                                                 clusters outlined (data-group/-kind/-from/-to)
// Each returns the finished <svg>. Pass { id, title, desc }: svg() throws on an empty title or desc. A question figure's
// desc must give the data (or the page gives it in a table beside it) but never the answer. Output is deterministic.
import { plane, label, HATCH_FILL, HATCH_STROKE } from '../alevel/figure-lib.mjs';

export { HATCH_FILL, HATCH_STROKE };

const fmt = (n) => (Math.round(n * 100) / 100).toString();
const num = (n) => String(Math.round(n * 1e6) / 1e6);
const esc = (t) => String(t).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const WIDTH = 720;
const MARGIN = Object.freeze({ left: 88, right: 40, top: 40, bottom: 96 });

function requireMeta(name, { id, title, desc }) {
  if (!id || !/^[a-z0-9-]+$/.test(id)) throw new Error(`${name}: id must be lower-case letters, digits and hyphens`);
  if (!title || !String(title).trim()) throw new Error(`${name} "${id}": the title must not be empty`);
  if (!desc || !String(desc).trim()) throw new Error(`${name} "${id}": the desc must not be empty`);
}

function requireNumbers(name, values) {
  for (const [what, value] of Object.entries(values)) {
    if (!Number.isFinite(value)) throw new Error(`${name}: ${what} must be a number`);
  }
}

/** Steps from `from` to `to` (inclusive) at `step`, without floating drift. */
const stepsOf = (from, to, step) => {
  const out = [];
  for (let i = 0; from + i * step <= to + 1e-9; i += 1) out.push(Math.round((from + i * step) * 1e9) / 1e9);
  return out;
};

/**
 * A plot frame: plane() for the mapping and the svg() wrapper, with the axes drawn along the bottom and left edges.
 * `xticks` and `yticks` are the values to label. When the x scale starts above 0 the axis shows a zigzag break.
 * Exported, with finish(), for a topic's own figure file whose picture no helper below draws.
 */
export function frame(name, { xmin, xmax, ymin = 0, ymax, xticks, yticks = [], xlabel, ylabel = '', height = 460, xtickFormat = num, ytickFormat = num, leftAxis = true, staggerX = false, isNumbered = () => true }) {
  requireNumbers(name, { xmin, xmax, ymin, ymax });
  if (!(xmax > xmin) || !(ymax > ymin)) throw new Error(`${name}: each range must run upwards`);
  if (!xlabel) throw new Error(`${name}: the x-axis needs a name`);
  // Two rows of numbers need more room under the axis.
  const extraBelow = staggerX ? 32 : 0;
  const p = plane({ xmin, xmax, ymin, ymax, width: WIDTH, height: height + extraBelow, ...MARGIN, bottom: MARGIN.bottom + extraBelow, grid: false, axes: false, ticks: false });
  const bottom = p.Y(ymin);
  const left = p.X(xmin);
  p.raw(`<line class="axis" x1="${fmt(left)}" y1="${fmt(bottom)}" x2="${fmt(p.X(xmax))}" y2="${fmt(bottom)}"/>`);
  if (xmin > 0) {
    // The scale does not start at 0: a zigzag near the start of the axis says so.
    const at = left + 14;
    p.raw(`<polyline class="axis axis-break" data-break="x" points="${fmt(at - 8)},${fmt(bottom)} ${fmt(at - 4)},${fmt(bottom - 8)} ${fmt(at + 4)},${fmt(bottom + 8)} ${fmt(at + 8)},${fmt(bottom)}"/>`);
  }
  // Numbers too close to fit side by side on a phone go on two rows, every other one lower.
  // Only a tick with a number under it takes a place in the staggering; the others stay short.
  let numberedSoFar = 0;
  xticks.forEach((x) => {
    const hasNumber = isNumbered(x);
    const down = hasNumber && staggerX && numberedSoFar % 2 === 1 ? 36 : 0;
    if (hasNumber) numberedSoFar += 1;
    p.raw(`<line class="tick" x1="${fmt(p.X(x))}" y1="${fmt(bottom)}" x2="${fmt(p.X(x))}" y2="${fmt(bottom + 8 + down)}"/>`);
    if (hasNumber) p.raw(`<text class="svg-t small" data-tick-x="${num(x)}" x="${fmt(p.X(x))}" y="${fmt(bottom + 40 + down)}" text-anchor="middle">${label(xtickFormat(x))}</text>`);
  });
  p.raw(`<text class="svg-t alt" data-axis="x" x="${fmt((left + p.X(xmax)) / 2)}" y="${fmt(bottom + (staggerX ? 112 : 80))}" text-anchor="middle">${label(xlabel)}</text>`);
  if (leftAxis) {
    p.raw(`<line class="axis" x1="${fmt(left)}" y1="${fmt(bottom)}" x2="${fmt(left)}" y2="${fmt(p.Y(ymax))}"/>`);
    for (const y of yticks) {
      p.raw(`<line class="tick" x1="${fmt(left - 8)}" y1="${fmt(p.Y(y))}" x2="${fmt(left)}" y2="${fmt(p.Y(y))}"/>`);
      p.raw(`<text class="svg-t small" data-tick-y="${num(y)}" x="${fmt(left - 14)}" y="${fmt(p.Y(y) + 7)}" text-anchor="end">${label(ytickFormat(y))}</text>`);
    }
    if (ylabel) p.raw(`<text class="svg-t alt" data-axis="y" x="${fmt(left)}" y="${fmt(p.Y(ymax) - 14)}" text-anchor="start">${label(ylabel)}</text>`);
  }
  return p;
}

/** The finished <svg> of a frame(): its title and desc are checked, and data-figure says which kind of figure it is. */
export const finish = (name, p, meta, extra = '') => {
  requireMeta(name, meta);
  return p.svg(meta).replace('<svg class="graph-svg"', `<svg class="graph-svg stats-fig" data-figure="${name}"${extra}`);
};

const niceStep = (span, target = 6) => {
  const raw = span / target;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw);
};

/** Would two neighbouring numbers on a 720 wide axis from `from` to `to` run together at the size a phone shows them? */
const isCrowded = (ticks, from, to) => ticks.slice(1).some((tick, i) => {
  const room = ((tick - ticks[i]) * (720 - 128)) / (to - from);
  return room < ((num(tick).length + num(ticks[i]).length) / 2) * UNITS_PER_CHARACTER + 8;
});

/** A histogram with frequency density on the vertical axis, so the AREA of each bar is its frequency. */
export function histogram({ classes, xlabel, ylabel = 'Frequency density', yStep, id, title, desc }) {
  if (!Array.isArray(classes) || classes.length === 0) throw new Error('histogram: give at least one class');
  classes.forEach(([lo, hi, f], i) => {
    requireNumbers('histogram', { lo, hi, frequency: f });
    if (!(hi > lo)) throw new Error(`histogram: class ${i + 1} must have its upper bound above its lower bound`);
    if (f < 0) throw new Error(`histogram: class ${i + 1} has a negative frequency`);
    if (i > 0 && lo < classes[i - 1][1] - 1e-9) throw new Error(`histogram: class ${i + 1} overlaps the class before it`);
  });
  const bars = classes.map(([lo, hi, f]) => ({ lo, hi, f, fd: f / (hi - lo) }));
  const top = Math.max(...bars.map((b) => b.fd));
  const step = yStep ?? niceStep(top);
  const ymax = Math.ceil((top * 1.1) / step) * step;
  const bounds = [...new Set(bars.flatMap((b) => [b.lo, b.hi]))].sort((a, b) => a - b);
  const staggerX = isCrowded(bounds, bounds[0], bounds[bounds.length - 1]);
  const p = frame('histogram', { xmin: bounds[0], xmax: bounds[bounds.length - 1], ymax, xticks: bounds, yticks: stepsOf(step, ymax, step), xlabel, ylabel, staggerX });
  for (const b of bars) {
    p.raw(`<rect class="stat-bar" data-lo="${num(b.lo)}" data-hi="${num(b.hi)}" data-f="${num(b.f)}" data-fd="${num(b.fd)}" x="${fmt(p.X(b.lo))}" y="${fmt(p.Y(b.fd))}" width="${fmt(p.X(b.hi) - p.X(b.lo))}" height="${fmt(p.Y(0) - p.Y(b.fd))}"/>`);
  }
  return finish('histogram', p, { id, title, desc });
}

/** A box plot on a labelled scale. Whiskers run to min and max (the smallest and largest values that are not outliers). */
export function boxPlot({ min, q1, median, q3, max, outliers = [], scale, xlabel, id, title, desc }) {
  requireNumbers('boxPlot', { min, q1, median, q3, max });
  if (!(min <= q1 && q1 <= median && median <= q3 && q3 <= max)) throw new Error('boxPlot: the values must be in order: min <= q1 <= median <= q3 <= max');
  for (const value of outliers) {
    requireNumbers('boxPlot', { outlier: value });
    if (value >= min && value <= max) throw new Error(`boxPlot: the outlier ${value} lies between the whisker ends`);
  }
  const { from, to, step } = scale ?? {};
  requireNumbers('boxPlot', { 'scale.from': from, 'scale.to': to, 'scale.step': step });
  const lowest = Math.min(min, ...outliers);
  const highest = Math.max(max, ...outliers);
  if (lowest < from || highest > to) throw new Error('boxPlot: the scale must cover every value');
  const p = frame('boxPlot', { xmin: from, xmax: to, ymax: 1, xticks: stepsOf(from, to, step), xlabel, height: 300, leftAxis: false });
  const [yLow, yMid, yHigh] = [p.Y(0.3), p.Y(0.55), p.Y(0.8)];
  const parts = [
    `<line class="line" x1="${fmt(p.X(min))}" y1="${fmt(yMid)}" x2="${fmt(p.X(q1))}" y2="${fmt(yMid)}"/>`,
    `<line class="line" x1="${fmt(p.X(q3))}" y1="${fmt(yMid)}" x2="${fmt(p.X(max))}" y2="${fmt(yMid)}"/>`,
    ...[min, max].map((x) => `<line class="line" x1="${fmt(p.X(x))}" y1="${fmt(p.Y(0.42))}" x2="${fmt(p.X(x))}" y2="${fmt(p.Y(0.68))}"/>`),
    `<rect class="box" x="${fmt(p.X(q1))}" y="${fmt(yHigh)}" width="${fmt(p.X(q3) - p.X(q1))}" height="${fmt(yLow - yHigh)}"/>`,
    `<line class="line median" x1="${fmt(p.X(median))}" y1="${fmt(yHigh)}" x2="${fmt(p.X(median))}" y2="${fmt(yLow)}"/>`,
  ];
  p.raw(`<g class="box-plot" data-min="${num(min)}" data-q1="${num(q1)}" data-median="${num(median)}" data-q3="${num(q3)}" data-max="${num(max)}">${parts.join('')}</g>`);
  for (const value of outliers) {
    const x = p.X(value);
    p.raw(`<path class="line outlier" data-value="${num(value)}" d="M${fmt(x - 8)} ${fmt(yMid - 8)}L${fmt(x + 8)} ${fmt(yMid + 8)}M${fmt(x - 8)} ${fmt(yMid + 8)}L${fmt(x + 8)} ${fmt(yMid - 8)}"/>`);
  }
  return finish('boxPlot', p, { id, title, desc });
}

/** A cumulative frequency graph: the points (upper class bound, cumulative frequency) joined by straight lines. */
export function cumulativeFrequency({ points, xStep, yStep, xlabel, ylabel = 'Cumulative frequency', id, title, desc }) {
  if (!Array.isArray(points) || points.length < 2) throw new Error('cumulativeFrequency: give at least two points');
  points.forEach(([x, cf], i) => {
    requireNumbers('cumulativeFrequency', { x, cf });
    if (i > 0 && (x <= points[i - 1][0] || cf < points[i - 1][1])) throw new Error('cumulativeFrequency: x must rise and the cumulative frequency must never fall');
  });
  const xs = points.map(([x]) => x);
  const total = points[points.length - 1][1];
  const xstep = xStep ?? niceStep(xs[xs.length - 1] - xs[0]);
  const ystep = yStep ?? niceStep(total);
  const ymax = Math.ceil(total / ystep) * ystep;
  const p = frame('cumulativeFrequency', { xmin: xs[0], xmax: xs[xs.length - 1], ymax, xticks: stepsOf(xs[0], xs[xs.length - 1], xstep), yticks: stepsOf(ystep, ymax, ystep), xlabel, ylabel });
  p.raw(`<polyline class="curve" points="${points.map(([x, cf]) => `${fmt(p.X(x))},${fmt(p.Y(cf))}`).join(' ')}"/>`);
  for (const [x, cf] of points) p.raw(`<circle class="pt" data-x="${num(x)}" data-cf="${num(cf)}" cx="${fmt(p.X(x))}" cy="${fmt(p.Y(cf))}" r="6"/>`);
  return finish('cumulativeFrequency', p, { id, title, desc });
}

/** A scatter diagram, with a GIVEN regression line y = a + bx when `line` is [a, b] (the book never calculates one). */
export function scatter({ points, line = null, x: [xmin, xmax, xstep], y: [ymin, ymax, ystep], xlabel, ylabel, id, title, desc }) {
  if (!Array.isArray(points) || points.length === 0) throw new Error('scatter: give at least one point');
  for (const [px, py] of points) {
    requireNumbers('scatter', { x: px, y: py });
    if (px < xmin || px > xmax || py < ymin || py > ymax) throw new Error(`scatter: the point (${px}, ${py}) is outside the axes`);
  }
  const p = frame('scatter', { xmin, xmax, ymin, ymax, xticks: stepsOf(xmin, xmax, xstep), yticks: stepsOf(ymin, ymax, ystep), xlabel, ylabel });
  if (line) {
    const [a, b] = line;
    requireNumbers('scatter', { 'line a': a, 'line b': b });
    p.line(xmin, a + b * xmin, xmax, a + b * xmax, { cls: 'line given-line' });
    p.raw(`<g data-line-a="${num(a)}" data-line-b="${num(b)}"></g>`);
  }
  for (const [px, py] of points) p.raw(`<circle class="pt" data-x="${num(px)}" data-y="${num(py)}" cx="${fmt(p.X(px))}" cy="${fmt(p.Y(py))}" r="6"/>`);
  return finish('scatter', p, { id, title, desc });
}

/** A discrete distribution as thin bars, visibly separate (a discrete variable takes only these values). The bars at
 * the values in `highlight` (for example the x in P(X <= 1)) are hatched and carry data-highlight="true": a pattern,
 * not a colour, marks them. */
// xTickStep: label every value (1, the default) or every 2nd, 3rd... counting from the smallest, for a long axis.
// ymax: the top of the vertical scale. Give the same ymax and yStep to several charts to draw them on one scale.
export function distributionBars({ table, highlight = [], xlabel, ylabel = 'P(X = x)', yStep, ymax: givenTop, xTickStep = 1, numberedValues, id, title, desc }) {
  if (!Number.isInteger(xTickStep) || xTickStep < 1) throw new Error('distributionBars: xTickStep must be a whole number, 1 or more');
  if (!Array.isArray(table) || table.length === 0) throw new Error('distributionBars: give at least one value');
  for (const [x, prob] of table) {
    requireNumbers('distributionBars', { x, p: prob });
    if (prob < 0 || prob > 1) throw new Error(`distributionBars: P(X = ${x}) must be between 0 and 1`);
  }
  for (const value of highlight) {
    if (!table.some(([x]) => x === value)) throw new Error(`distributionBars: highlight ${value} is not one of the values`);
  }
  const sum = table.reduce((total, [, prob]) => total + prob, 0);
  if (Math.abs(sum - 1) > 1e-9) throw new Error(`distributionBars: the probabilities add up to ${sum}, not 1`);
  const xs = table.map(([x]) => x).sort((a, b) => a - b);
  const gap = Math.min(...xs.slice(1).map((x, i) => x - xs[i]), 1);
  const top = Math.max(...table.map(([, prob]) => prob));
  if (givenTop !== undefined) {
    requireNumbers('distributionBars', { ymax: givenTop });
    if (givenTop > 1) throw new Error(`distributionBars: ymax ${givenTop} is above 1, the largest probability`);
    if (givenTop < top) throw new Error(`distributionBars: ymax ${givenTop} is below the tallest bar, ${num(top)}`);
  }
  const step = yStep ?? niceStep(givenTop ?? top, 5);
  const ymax = givenTop ?? Math.ceil((top * 1.1) / step) * step;
  const xticks = xs.filter((_, i) => i % xTickStep === 0);
  const isNumbered = (x) => numberedValues === undefined || numberedValues.includes(x);
  const p = frame('distributionBars', { xmin: xs[0] - gap, xmax: xs[xs.length - 1] + gap, ymax, xticks, yticks: stepsOf(step, ymax, step), xlabel, ylabel, isNumbered, staggerX: isCrowded(xticks.filter(isNumbered), xs[0] - gap, xs[xs.length - 1] + gap) });
  const halfWidth = gap * 0.2; // bars 40% of the gap wide: always visibly separate
  for (const [x, prob] of table) {
    // A hatched bar's fill is an attribute (the pattern's id is per picture, so a stylesheet cannot name it).
    const look = highlight.includes(x) ? 'class="bar-hatch" fill="url(#hatch)" data-highlight="true"' : 'class="stat-bar"';
    p.raw(`<rect ${look} data-x="${num(x)}" data-p="${num(prob)}" x="${fmt(p.X(x - halfWidth))}" y="${fmt(p.Y(prob))}" width="${fmt(p.X(x + halfWidth) - p.X(x - halfWidth))}" height="${fmt(p.Y(0) - p.Y(prob))}"/>`);
  }
  return finish('distributionBars', p, { id, title, desc });
}

/** The normal curve N(mu, sigma squared) from mu - 4 sigma to mu + 4 sigma, ticks at mu + k sigma, hatched regions. */
export function normalCurve({ mu, sigma, shade = [], inflection = false, xlabel = 'x', id, title, desc }) {
  requireNumbers('normalCurve', { mu, sigma });
  if (!(sigma > 0)) throw new Error('normalCurve: sigma must be above 0');
  const density = (x) => Math.exp(-(((x - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI));
  const [xmin, xmax] = [mu - 4 * sigma, mu + 4 * sigma];
  const peak = density(mu);
  const ticks = [-3, -2, -1, 0, 1, 2, 3].map((k) => mu + k * sigma);
  const p = frame('normalCurve', { xmin, xmax, ymax: peak * 1.15, xticks: ticks, xlabel, leftAxis: false, height: 380 });
  for (const { from = xmin, to = xmax } of shade) {
    requireNumbers('normalCurve', { 'shade from': from, 'shade to': to });
    if (!(to > from)) throw new Error('normalCurve: a shaded region must run upwards');
    const [a, b] = [Math.max(from, xmin), Math.min(to, xmax)];
    p.shade(density, () => 0, a, b, { cls: 'shade-hatch' });
    p.raw(`<g class="shaded-region" data-from="${num(from)}" data-to="${num(to)}"></g>`);
  }
  p.curve(density, { samples: 400 });
  if (inflection) {
    for (const x of [mu - sigma, mu + sigma]) p.raw(`<circle class="pt inflection" data-x="${num(x)}" cx="${fmt(p.X(x))}" cy="${fmt(p.Y(density(x)))}" r="6"/>`);
  }
  p.raw(`<line class="guide" x1="${fmt(p.X(mu))}" y1="${fmt(p.Y(0))}" x2="${fmt(p.X(mu))}" y2="${fmt(p.Y(peak))}"/>`);
  return finish('normalCurve', p, { id, title, desc }, ` data-mu="${num(mu)}" data-sigma="${num(sigma)}"`);
}

const sumsToOne = (branches) => Math.abs(branches.reduce((total, b) => total + b.p, 0) - 1) < 1e-9;
// On a phone the text of a 720 wide picture is 27.2 units (book-stats.css), and a bold Source Sans character is about 0.55em
// wide: 15 units a character. A tree stays 720 wide, so a long label is written on two lines, not given a wider picture.
const UNITS_PER_CHARACTER = 15;
// Labels are written on one line when the tree has room, and on two (split at the most even space) when it has not.
const linesOf = (text, wrap) => {
  const whole = String(text);
  const words = whole.split(' ');
  if (!wrap || words.length < 2) return [whole];
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  return splits.reduce((best, split) => (Math.max(...split.map((l) => l.length)) < Math.max(...best.map((l) => l.length)) ? split : best));
};
const widestLabel = (branches, wrap) => Math.max(...branches.flatMap((b) => linesOf(b.label, wrap).map((line) => line.length * UNITS_PER_CHARACTER)));
const probabilityText = (b) => b.text ?? num(b.p);

/** A probability tree of one or two stages. `second[i]` holds the branches after `first[i]`. `text` may replace a
 * branch's printed probability (for example "?" or "1 - p"); data-p always holds the number. */
export function tree({ first, second = [], id, title, desc }) {
  if (!Array.isArray(first) || first.length < 2) throw new Error('tree: the first stage needs at least two branches');
  if (second.length && second.length !== first.length) throw new Error('tree: give one set of second-stage branches for each first-stage branch, or none');
  for (const stage of [first, ...second]) {
    for (const b of stage) {
      requireNumbers('tree', { p: b.p });
      if (!b.label) throw new Error('tree: every branch needs a label');
    }
    if (!sumsToOne(stage)) throw new Error('tree: the branches from one point must add up to 1');
  }
  const twoStages = second.length > 0;
  const rows = twoStages ? second.reduce((n, s) => n + s.length, 0) : first.length;
  let height = 0; // set once the labels are laid out: two-line labels need taller rows
  const width = twoStages ? 720 : 520;
  // Each end label ends inside the picture; the second stage starts clear of the widest first-stage label and is at least
  // 100 units long, room for its probability.
  const geometry = (wrap) => {
    const firstLabels = widestLabel(first, wrap);
    const endLabels = twoStages ? widestLabel(second.flat(), wrap) : firstLabels;
    const lastX = width - endLabels - 28;
    const firstX = twoStages ? Math.min(250, lastX - 100 - firstLabels - 24) : Math.min(360, lastX);
    return { wrap, lastX, firstX, secondStart: firstX + firstLabels + 24, fits: firstX >= 130 };
  };
  const oneLine = geometry(false);
  const { wrap, lastX, firstX, secondStart, fits } = oneLine.fits ? oneLine : geometry(true);
  if (!fits) throw new Error('tree: the labels are too long for the picture');
  height = Math.max(260, rows * (wrap ? 92 : 74) + 40);
  const xs = twoStages ? [30, firstX, lastX] : [40, firstX];
  const parts = [];
  const rowY = (i) => 30 + ((i + 0.5) * (height - 60)) / rows;
  let row = 0;
  first.forEach((b1, i) => {
    const children = twoStages ? second[i] : [];
    const y1 = twoStages ? children.reduce((s, _, j) => s + rowY(row + j), 0) / children.length : rowY(i);
    const y0 = height / 2;
    parts.push(branchSvg(xs[0], y0, xs[1], y1, b1, `${i + 1}`, wrap));
    children.forEach((b2, j) => {
      parts.push(branchSvg(secondStart, y1, xs[2], rowY(row), b2, `${i + 1}.${j + 1}`, wrap));
      row += 1;
    });
  });
  requireMeta('tree', { id, title, desc });
  return `<svg class="graph-svg stats-fig" data-figure="tree" viewBox="0 0 ${width} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${parts.join('')}</svg>`;
}

function branchLabel(x, y, text, wrap) {
  const lines = linesOf(text, wrap);
  if (lines.length === 1) return `<text class="svg-t alt" x="${fmt(x)}" y="${fmt(y)}" text-anchor="start">${label(text)}</text>`;
  // The space stays on the first line, so the text of the label reads as it is written.
  return `<text class="svg-t alt" x="${fmt(x)}" y="${fmt(y - 15)}" text-anchor="start"><tspan x="${fmt(x)}">${label(`${lines[0]} `)}</tspan><tspan x="${fmt(x)}" dy="30">${label(lines[1])}</tspan></text>`;
}

function branchSvg(x0, y0, x1, y1, branch, path, wrap) {
  const midX = (x0 + x1) / 2;
  const midY = (y0 + y1) / 2;
  const above = y1 <= y0;
  // A steep branch rises or falls across the width of its probability, so the probability stands further off it.
  const slant = (Math.abs(y1 - y0) / (x1 - x0)) * probabilityText(branch).length * 7;
  return `<g class="branch" data-path="${path}" data-p="${num(branch.p)}">`
    + `<line class="line" x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x1)}" y2="${fmt(y1)}"/>`
    + `<text class="svg-t small" x="${fmt(midX)}" y="${fmt(midY + (above ? -12 - slant : 28 + slant))}" text-anchor="middle">${label(probabilityText(branch))}</text>`
    + branchLabel(x1 + 10, y1 + 8, branch.label, wrap) + '</g>';
}

/** A two-set Venn diagram in a box (the whole sample space). Each region shows a number (a frequency or a probability),
 * or `text` in its place (for example "x"); data-region and data-value hold what it stands for. */
export function venn({ labels: [nameA, nameB] = ['A', 'B'], regions, id, title, desc }) {
  const names = ['onlyA', 'both', 'onlyB', 'neither'];
  for (const name of names) {
    const region = regions?.[name];
    if (region === undefined) throw new Error(`venn: give the region "${name}"`);
    if (typeof region !== 'object') requireNumbers('venn', { [name]: region });
  }
  requireMeta('venn', { id, title, desc });
  const shown = (name) => {
    const region = regions[name];
    return typeof region === 'object' ? { text: region.text, value: region.value ?? '' } : { text: num(region), value: num(region) };
  };
  const places = { onlyA: [235, 220], both: [360, 220], onlyB: [485, 220], neither: [640, 400] };
  const numbers = names.map((name) => {
    const { text, value } = shown(name);
    const [x, y] = places[name];
    return `<text class="svg-t" data-region="${name}" data-value="${esc(value)}" x="${x}" y="${y}" text-anchor="middle">${label(text)}</text>`;
  }).join('');
  return `<svg class="graph-svg stats-fig" data-figure="venn" viewBox="0 0 720 440" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>`
    + '<rect class="line" x="20" y="20" width="680" height="400"/>'
    + '<circle class="venn-set venn-a" cx="290" cy="212" r="150"/><circle class="venn-set venn-b" cx="430" cy="212" r="150"/>'
    + `<text class="svg-t alt" x="170" y="68" text-anchor="middle">${label(nameA)}</text><text class="svg-t alt" x="550" y="68" text-anchor="middle">${label(nameB)}</text>`
    + `${numbers}</svg>`;
}

const GRID = Object.freeze({ width: 720, side: 20, top: 12, bottom: 12, cellHeight: 56, maxCellWidth: 72, labelLane: 40, minColumns: 2, maxColumns: 12, maxUnits: 200 });

/**
 * A population as a grid of numbered units (1 to `count`, in rows of `columns`), for sampling. Each chosen unit is
 * ringed by a filled circle with its number in white, so a shape as well as a fill marks it. `groups` outline strata
 * (solid) or clusters (dashed), each a rectangle of units from its top-left unit `from` to its bottom-right unit `to`,
 * labelled above. data-unit and data-chosen on every unit; data-group, data-group-kind, data-from and data-to on
 * every group.
 */
export function populationGrid({ count, columns, chosen = [], groups = [], id, title, desc }) {
  const name = 'populationGrid';
  if (!Number.isInteger(count) || count < 1 || count > GRID.maxUnits) throw new Error(`${name}: count must be a whole number from 1 to ${GRID.maxUnits}`);
  if (!Number.isInteger(columns) || columns < GRID.minColumns || columns > GRID.maxColumns) throw new Error(`${name}: columns must be a whole number from ${GRID.minColumns} to ${GRID.maxColumns}`);
  const inPopulation = (unit) => Number.isInteger(unit) && unit >= 1 && unit <= count;
  const chosenUnits = new Set();
  for (const unit of chosen) {
    if (!inPopulation(unit)) throw new Error(`${name}: unit ${unit} is not in the population (1 to ${count})`);
    if (chosenUnits.has(unit)) throw new Error(`${name}: unit ${unit} is chosen twice`);
    chosenUnits.add(unit);
  }
  const rowOf = (unit) => Math.floor((unit - 1) / columns);
  const columnOf = (unit) => (unit - 1) % columns;
  const grouped = new Set();
  for (const group of groups) {
    if (!group.label || !String(group.label).trim()) throw new Error(`${name}: every group needs a label`);
    if (group.kind !== 'stratum' && group.kind !== 'cluster') throw new Error(`${name}: "${group.label}": a group's kind is stratum or cluster`);
    if (!inPopulation(group.from) || !inPopulation(group.to)) throw new Error(`${name}: "${group.label}": from and to must be units in the population`);
    if (rowOf(group.from) > rowOf(group.to) || columnOf(group.from) > columnOf(group.to)) throw new Error(`${name}: "${group.label}" must be a rectangle: from is its top-left unit, to its bottom-right unit`);
    for (let row = rowOf(group.from); row <= rowOf(group.to); row += 1) {
      for (let column = columnOf(group.from); column <= columnOf(group.to); column += 1) {
        const unit = row * columns + column + 1;
        if (grouped.has(unit)) throw new Error(`${name}: "${group.label}" and another group overlap at unit ${unit}`);
        grouped.add(unit);
      }
    }
  }
  requireMeta(name, { id, title, desc });

  const cellWidth = Math.min(GRID.maxCellWidth, (GRID.width - 2 * GRID.side) / columns);
  const left = (GRID.width - columns * cellWidth) / 2;
  const rows = rowOf(count) + 1;
  const rowsWithALabel = new Set(groups.map((group) => rowOf(group.from)));
  const rowTop = [];
  let y = GRID.top;
  for (let row = 0; row < rows; row += 1) {
    if (rowsWithALabel.has(row)) y += GRID.labelLane;
    rowTop.push(y);
    y += GRID.cellHeight;
  }
  const height = y + GRID.bottom;
  const markRadius = Math.min(cellWidth, GRID.cellHeight) / 2 - 6;

  const units = [];
  for (let unit = 1; unit <= count; unit += 1) {
    const x = left + columnOf(unit) * cellWidth;
    const top = rowTop[rowOf(unit)];
    const [centreX, centreY] = [x + cellWidth / 2, top + GRID.cellHeight / 2];
    const isChosen = chosenUnits.has(unit);
    units.push(`<g class="unit" data-unit="${unit}" data-chosen="${isChosen}">`
      + `<rect class="unit-cell" x="${fmt(x + 6)}" y="${fmt(top + 4)}" width="${fmt(cellWidth - 12)}" height="${fmt(GRID.cellHeight - 8)}"/>`
      + (isChosen ? `<circle class="unit-mark" cx="${fmt(centreX)}" cy="${fmt(centreY)}" r="${fmt(markRadius)}"/>` : '')
      + `<text class="svg-t small unit-number${isChosen ? ' on-mark' : ''}" x="${fmt(centreX)}" y="${fmt(centreY + 7)}" text-anchor="middle">${unit}</text></g>`);
  }
  const outlines = groups.map((group) => {
    const x = left + columnOf(group.from) * cellWidth + 3;
    const top = rowTop[rowOf(group.from)] - 2;
    const width = (columnOf(group.to) - columnOf(group.from) + 1) * cellWidth - 6;
    const bottom = rowTop[rowOf(group.to)] + GRID.cellHeight + 2;
    return `<g class="group" data-group="${esc(group.label)}" data-group-kind="${group.kind}" data-from="${group.from}" data-to="${group.to}">`
      + `<rect class="group-outline ${group.kind}" x="${fmt(x)}" y="${fmt(top)}" width="${fmt(width)}" height="${fmt(bottom - top)}"/>`
      + `<text class="svg-t alt group-label" x="${fmt(x + 4)}" y="${fmt(top - 8)}" text-anchor="start">${label(group.label)}</text></g>`;
  });
  return `<svg class="graph-svg stats-fig" data-figure="${name}" data-count="${count}" data-columns="${columns}" viewBox="0 0 ${GRID.width} ${fmt(height)}" role="img" aria-labelledby="${id}-t ${id}-d" xmlns="http://www.w3.org/2000/svg"><title id="${id}-t">${esc(title)}</title><desc id="${id}-d">${esc(desc)}</desc>${units.join('')}${outlines.join('')}</svg>`;
}
