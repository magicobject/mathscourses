// Glossary pictures for sampling, data diagrams, averages and spread, and bivariate data. { '<term id>': '<svg ...>' }.
// Bar heights are frequency divided by class width, quartiles come from the data drawn: nothing is placed by eye.
import { canvas, compose, SYM } from '../../fstats/term-figures/draw.mjs';
import { normalPdf } from '../../fstats/term-figures/maths.mjs';
import { FIGS as shared } from '../../fstats/term-figures/bivariate.mjs';
import { FIGS as sharedDiscrete } from '../../fstats/term-figures/discrete.mjs';
import { FIGS as sharedContinuous } from '../../fstats/term-figures/continuous.mjs';
import { FIGS as sharedTesting } from '../../fstats/term-figures/testing.mjs';

const sharedPicture = (id) => {
  const svg = { ...sharedDiscrete, ...sharedContinuous, ...shared, ...sharedTesting }[id];
  if (!svg) throw new Error(`no Further Statistics picture for "${id}"`);
  return svg;
};

// ---------- sampling: thirty members of a population, five rows of six ----------
const COLUMNS = 6;
const ROWS = 5;
const memberAt = (index) => ({ px: 60 + (index % COLUMNS) * 40, py: 62 + Math.floor(index / COLUMNS) * 28 });
const allMembers = Array.from({ length: COLUMNS * ROWS }, (_, index) => index);

/** Every member as an open ring; the chosen ones as larger filled dots, so they differ by more than colour. */
function samplingPicture({ id, chosen, caption, below = '', ariaLabel, decorate = () => {} }) {
  const c = canvas({ id, height: below ? 224 : 200, x: [0, 1], y: [0, 1] });
  c.pixelText(160, 20, caption, { cls: 'nv' });
  c.raw('<rect class="tf-box" x="34" y="40" width="252" height="156" rx="8"/>');
  decorate(c);
  for (const index of allMembers) {
    const { px, py } = memberAt(index);
    c.pixelDot(px, py, chosen.includes(index) ? { size: 7.5 } : { open: true, size: 5 });
  }
  if (below) c.pixelText(160, 216, below, { cls: 'small' });
  return c.done(ariaLabel);
}
const sample = samplingPicture({
  id: 'tf-sample', chosen: [2, 7, 11, 16, 19, 27], caption: 'population: every dot', below: 'sample: the filled dots',
  ariaLabel: 'A box of open dots standing for a whole population. A few of the dots, scattered about the box, are larger and filled in: they are the sample.',
});
const systematicSample = samplingPicture({
  id: 'tf-systematic-sample', chosen: allMembers.filter((index) => index % 5 === 2), caption: 'every fifth member of the list', below: 'read along the rows from the top left',
  ariaLabel: 'Rows of dots standing for an ordered list. Starting from one near the beginning, every fifth dot along the rows is filled in, so the chosen members are evenly spaced through the list.',
});
// Two strata: the first two columns (10 members) and the other four (20 members); a fifth of each is 2 and 4.
const STRATIFIED = [1, 18, 3, 11, 14, 28];
const stratifiedSample = samplingPicture({
  id: 'tf-stratified-sample', chosen: STRATIFIED, caption: 'the same fraction of each stratum', below: 'left: 2 out of 10, right: 4 out of 20',
  decorate: (c) => c.raw('<rect class="tf-wash" x="35" y="41" width="85" height="154"/><line class="line" x1="120" y1="40" x2="120" y2="196"/>'),
  ariaLabel: 'A population split by a line into two strata, one twice as big as the other. The same fraction of the dots is filled in on each side, so the bigger stratum gives twice as many members to the sample.',
});
const clusterSample = samplingPicture({
  id: 'tf-cluster-sample', chosen: allMembers.filter((index) => [1, 3].includes(Math.floor(index / COLUMNS))), caption: 'choose whole clusters at random', below: 'here each row is a cluster',
  decorate: (c) => { for (let row = 0; row < ROWS; row += 1) c.raw(`<rect class="${[1, 3].includes(row) ? 'tf-box-hi' : 'tf-box'}" x="42" y="${49 + row * 28}" width="236" height="26" rx="6"/>`); },
  ariaLabel: 'A population arranged in rows, each row outlined as a separate cluster. Two of the clusters are shaded and every dot in them is filled in; no dot is chosen from the other clusters.',
});

// ---------- grouped data: one set of classes for the histogram pictures ----------
const CLASSES = [
  { from: 0, to: 10, frequency: 10 }, { from: 10, to: 15, frequency: 15 }, { from: 15, to: 20, frequency: 20 },
  { from: 20, to: 30, frequency: 20 }, { from: 30, to: 50, frequency: 10 },
];
const density = ({ from, to, frequency }) => frequency / (to - from);
const BOUNDARIES = [0, 10, 15, 20, 30, 50];
const boundaryTicks = BOUNDARIES.map((value) => [value, String(value)]);

function histogramCanvas({ id, hatched = () => false, height = 236, top = 54 }) {
  const c = canvas({ id, height, x: [0, 50], y: [0, 4.4], pad: { left: 34, right: 16, top, bottom: 46 } });
  for (const group of CLASSES) {
    const [leftEdge, rightEdge, topEdge] = [c.X(group.from), c.X(group.to), c.Y(density(group))];
    if (hatched(group)) c.rectRegion(leftEdge, topEdge, rightEdge - leftEdge, c.Y(0) - topEdge, 'a');
    else c.raw(`<rect class="tf-bar" x="${leftEdge.toFixed(2)}" y="${topEdge.toFixed(2)}" width="${(rightEdge - leftEdge).toFixed(2)}" height="${(c.Y(0) - topEdge).toFixed(2)}"/>`);
  }
  c.axisX({ ticks: boundaryTicks, name: 'value', nameGap: 40 });
  c.axisY({ name: 'frequency density', ticks: [1, 2, 3, 4].map((value) => [value, String(value)]) });
  return c;
}
const histogram = histogramCanvas({ id: 'tf-histogram' })
  .pixelText(160, 18, 'area of a bar shows its frequency', { cls: 'nv' })
  .done('A histogram with five touching bars of different widths. The vertical axis is labelled frequency density, and a note says that the area of a bar shows its frequency.');
const isExampleClass = (group) => group.from === 20;
const frequencyDensity = (() => {
  const c = histogramCanvas({ id: 'tf-frequency-density', hatched: isExampleClass, height: 256, top: 74 });
  c.pixelText(160, 16, 'frequency density (height)', { cls: 'nv' });
  c.pixelText(160, 36, `= frequency ${SYM.divide} class width`, { cls: 'nv' });
  c.seg(0, 2, 20, 2, 'guide-red');
  c.arrow(33, 0, 33, 2, { both: true, cls: 'line-red' });
  c.text(35, 1.6, 'height', { cls: 'hi', anchor: 'start' });
  return c.done('A histogram with one bar hatched. An arrow marks the height of that bar, and a dashed line runs from its top to the vertical axis: the height is the frequency density, which is the frequency divided by the class width.');
})();
const classWidth = (() => {
  const c = histogramCanvas({ id: 'tf-class-width', hatched: isExampleClass });
  c.arrow(20, 2.5, 30, 2.5, { both: true, cls: 'line-red' });
  c.text(31, 2.5, 'class width', { cls: 'hi', anchor: 'start', dy: 5 });
  c.pixelText(160, 18, 'from boundary to boundary', { cls: 'nv' });
  return c.done('A histogram with one bar hatched. A double-headed arrow above it runs from the lower class boundary to the upper class boundary and is labelled class width.');
})();
const classMidpoint = (() => {
  const c = histogramCanvas({ id: 'tf-class-midpoint', hatched: isExampleClass });
  c.seg(25, 0, 25, 2.45, 'guide-red');
  c.dot(25, 0);
  c.text(25.5, 2.7, 'midpoint', { cls: 'hi', anchor: 'start' });
  c.pixelText(160, 18, 'halfway between the boundaries', { cls: 'nv' });
  return c.done('A histogram with one bar hatched. A dashed line goes up the middle of that bar from a dot on the axis halfway between its two class boundaries, labelled midpoint.');
})();
const EQUAL_FREQUENCIES = [4, 9, 14, 11, 5];
const frequencyPolygon = (() => {
  const c = canvas({ id: 'tf-frequency-polygon', height: 226, x: [0, 50], y: [0, 16], pad: { left: 34, right: 16, top: 46, bottom: 46 } });
  EQUAL_FREQUENCIES.forEach((frequency, i) => c.seg(10 * i + 5, 0, 10 * i + 5, frequency, 'guide'));
  EQUAL_FREQUENCIES.slice(1).forEach((frequency, i) => c.seg(10 * i + 5, EQUAL_FREQUENCIES[i], 10 * i + 15, frequency, 'curve'));
  EQUAL_FREQUENCIES.forEach((frequency, i) => c.dot(10 * i + 5, frequency));
  c.axisX({ ticks: [0, 10, 20, 30, 40, 50].map((value) => [value, String(value)]), name: 'value' });
  c.axisY({ name: 'frequency', ticks: [[5, '5'], [10, '10'], [15, '15']] });
  c.pixelText(200, 18, 'points at the midpoints', { cls: 'nv' });
  return c.done('A frequency polygon: a point above the midpoint of each class at the height of its frequency, with straight lines joining each point to the next.');
})();

// ---------- cumulative frequency, from the same classes ----------
const running = CLASSES.reduce((points, { to, frequency }) => [...points, [to, points.at(-1)[1] + frequency]], [[0, 0]]);
const TOTAL = running.at(-1)[1];
/** The value with `count` of the data below it, by linear interpolation in its class. */
const valueAt = (count) => {
  const next = running.findIndex(([, below]) => below >= count);
  const [[x0, y0], [x1, y1]] = [running[next - 1], running[next]];
  return x0 + ((count - y0) / (y1 - y0)) * (x1 - x0);
};
function cumulativeCanvas({ id, top = 48, left = 40 }) {
  const c = canvas({ id, height: 236, x: [0, 50], y: [0, TOTAL + 5], pad: { left, right: 16, top, bottom: 46 } });
  c.axisX({ ticks: boundaryTicks, name: 'value', nameGap: 40 });
  running.slice(1).forEach(([x, y], i) => c.seg(running[i][0], running[i][1], x, y, 'curve'));
  for (const [x, y] of running) c.dot(x, y, { size: 4 });
  return c;
}
const cumulativeFrequency = cumulativeCanvas({ id: 'tf-cumulative-frequency' })
  .axisY({ name: 'cumulative frequency', ticks: [[25, '25'], [50, '50'], [75, '75']] })
  .pixelText(180, 16, 'plotted at the upper boundaries', { cls: 'nv' })
  .done('A cumulative frequency graph that starts on the horizontal axis and climbs from left to right, never falling. Each point is plotted at the upper boundary of its class and straight lines join the points.');
const percentilePicture = (() => {
  const count = 0.8 * TOTAL;
  const c = cumulativeCanvas({ id: 'tf-percentile', left: 52 });
  c.axisY({ name: 'cumulative frequency', ticks: [[count, '80%'], [TOTAL, '100%']] });
  c.arrow(0, count, valueAt(count), count, { cls: 'line-red' });
  c.arrow(valueAt(count), count, valueAt(count), 0, { cls: 'line-red' });
  c.text(valueAt(count) + 1.5, 14, 'read the', { cls: 'hi', anchor: 'start' });
  c.text(valueAt(count) + 1.5, 14, 'percentile here', { cls: 'hi', anchor: 'start', dy: 19 });
  c.pixelText(180, 16, 'across to the graph, then down', { cls: 'nv' });
  return c.done('A cumulative frequency graph. An arrow goes across from a percentage of the total on the vertical axis to the graph, and a second arrow goes down to the horizontal axis, where the percentile is read.');
})();
const linearInterpolation = (() => {
  const c = canvas({ id: 'tf-linear-interpolation', height: 240, x: [0, 10], y: [0, 10], pad: { left: 66, right: 22, top: 50, bottom: 50 } });
  const fraction = 0.4;
  const [x0, x1, y0, y1] = [2, 9, 2, 9];
  const [atX, atY] = [x0 + fraction * (x1 - x0), y0 + fraction * (y1 - y0)];
  for (const [x, y] of [[x0, y0], [x1, y1]]) { c.seg(x, 0, x, y, 'guide'); c.seg(0, y, x, y, 'guide'); }
  c.seg(x0, y0, x1, y1, 'curve');
  c.dot(x0, y0); c.dot(x1, y1);
  c.arrow(0, atY, atX, atY, { cls: 'line-red' });
  c.arrow(atX, atY, atX, 0, { cls: 'line-red' });
  c.axisX({ ticks: [[x0, 'class starts'], [x1, 'class ends']] });
  c.axisY({ ticks: [[y0, 'before'], [atY, 'wanted'], [y1, 'after']] });
  c.pixelText(160, 16, 'the same fraction of the way up', { cls: 'nv' });
  c.pixelText(160, 36, 'and along', { cls: 'nv' });
  return c.done('One class of a cumulative frequency graph, a straight line between two points. An arrow goes across from the wanted position to the line and another goes down to the axis: the value is the same fraction of the way along the class as the position is of the way up.');
})();

// ---------- box plots: the summary is worked out from this ordered list ----------
const ORDERED = [4, 7, 9, 11, 12, 14, 15, 17, 20, 22, 27];
const [SMALLEST, LOWER_QUARTILE, MEDIAN, UPPER_QUARTILE, LARGEST] = [0, 2, 5, 8, 10].map((index) => ORDERED[index]);
const BOX_Y = 1;
const HALF_BOX = 0.42;
function boxCanvas({ id, height = 190, xmax = 30, whiskerEnd = LARGEST, top = 58, bottom = 40 }) {
  const c = canvas({ id, height, x: [0, xmax], y: [0, 2], pad: { left: 18, right: 18, top, bottom } });
  c.axisX({ ticks: Array.from({ length: Math.floor(xmax / 10) + 1 }, (_, i) => [10 * i, String(10 * i)]) });
  c.raw(`<rect class="tf-bar" x="${c.X(LOWER_QUARTILE)}" y="${c.Y(BOX_Y + HALF_BOX)}" width="${c.X(UPPER_QUARTILE) - c.X(LOWER_QUARTILE)}" height="${c.Y(BOX_Y - HALF_BOX) - c.Y(BOX_Y + HALF_BOX)}"/>`);
  c.seg(MEDIAN, BOX_Y - HALF_BOX, MEDIAN, BOX_Y + HALF_BOX, 'curve');
  c.seg(SMALLEST, BOX_Y, LOWER_QUARTILE, BOX_Y);
  c.seg(UPPER_QUARTILE, BOX_Y, whiskerEnd, BOX_Y);
  for (const end of [SMALLEST, whiskerEnd]) c.seg(end, BOX_Y - 0.25, end, BOX_Y + 0.25);
  return c;
}
const boxPlot = (() => {
  const c = boxCanvas({ id: 'tf-box-plot', height: 214, top: 74 });
  const name = (value, row, text, anchor = 'middle') => {
    const labelY = [16, 38, 60][row];
    c.pixelText(c.X(value), labelY, text, { cls: 'small', anchor });
    c.pixelSeg(c.X(value), labelY + 5, c.X(value), c.Y(BOX_Y + (value === SMALLEST || value === LARGEST ? 0.25 : HALF_BOX)) - 3, 'guide');
  };
  name(MEDIAN, 0, 'median');
  name(LOWER_QUARTILE, 1, 'lower quartile');
  name(UPPER_QUARTILE, 1, 'upper quartile');
  name(SMALLEST, 2, 'smallest');
  name(LARGEST, 2, 'largest');
  return c.done('A box plot above a number line, with its five values named: the smallest value, the lower quartile, the median, the upper quartile and the largest value. The box runs between the quartiles and the whiskers reach out to the ends.');
})();
const quartile = (() => {
  const c = boxCanvas({ id: 'tf-quartile', height: 196, top: 52 });
  const edges = [SMALLEST, LOWER_QUARTILE, MEDIAN, UPPER_QUARTILE, LARGEST];
  for (let i = 0; i < 4; i += 1) c.text((edges[i] + edges[i + 1]) / 2, BOX_Y - HALF_BOX, '25%', { cls: 'hi', dy: 20 });
  c.text(LOWER_QUARTILE, BOX_Y + HALF_BOX, 'Q_1', { cls: 'nv', dy: -8 }).text(MEDIAN, BOX_Y + HALF_BOX, 'Q_2', { cls: 'nv', dy: -8 }).text(UPPER_QUARTILE, BOX_Y + HALF_BOX, 'Q_3', { cls: 'nv', dy: -8 });
  c.pixelText(160, 18, 'a quarter of the data in each part', { cls: 'nv' });
  return c.done('A box plot with the three quartiles named above it. A quarter of the data is marked in each of the four parts: the left whisker, the two halves of the box and the right whisker.');
})();
const spreadArrow = (id, from, to, text, ariaLabel) => {
  const c = boxCanvas({ id, height: 176, top: 46 });
  c.seg(from, 0.4, from, 1.75, 'guide').seg(to, 0.4, to, 1.75, 'guide');
  c.arrow(from, 1.75, to, 1.75, { both: true, cls: 'line-red' });
  c.text((from + to) / 2, 1.75, text, { cls: 'hi', dy: -12 });
  return c.done(ariaLabel);
};
const interquartileRange = spreadArrow('tf-interquartile-range', LOWER_QUARTILE, UPPER_QUARTILE, 'interquartile range', 'A box plot with a double-headed arrow above it that runs from the lower quartile to the upper quartile, the length of the box, labelled interquartile range.');
const rangePicture = spreadArrow('tf-range', SMALLEST, LARGEST, 'range', 'A box plot with a double-headed arrow above it that runs from the smallest value to the largest value, the full length of the plot, labelled range.');
const FENCE = UPPER_QUARTILE + 1.5 * (UPPER_QUARTILE - LOWER_QUARTILE);
const OUTLIER = 43;
function outlierCanvas(id) {
  const c = boxCanvas({ id, height: 200, xmax: 50, top: 58 });
  c.pixelSeg(c.X(OUTLIER) - 5, c.Y(BOX_Y) - 5, c.X(OUTLIER) + 5, c.Y(BOX_Y) + 5, 'line-red').pixelSeg(c.X(OUTLIER) - 5, c.Y(BOX_Y) + 5, c.X(OUTLIER) + 5, c.Y(BOX_Y) - 5, 'line-red');
  c.seg(FENCE, 0, FENCE, 1.85, 'guide-red');
  return c;
}
const outlier = outlierCanvas('tf-outlier')
  .text(OUTLIER, BOX_Y, 'outlier', { cls: 'hi', dy: 24 })
  .pixelText(160, 18, 'a cross beyond the limit', { cls: 'nv' })
  .text(FENCE, 1.85, 'limit', { cls: 'small', dy: -6 })
  .done('A box plot with a cross standing alone far to the right of the right-hand whisker, beyond a dashed line marking the limit. The cross is labelled outlier.');
const fence = (() => {
  const c = outlierCanvas('tf-fence');
  c.arrow(UPPER_QUARTILE, 1.7, FENCE, 1.7, { both: true });
  c.text((UPPER_QUARTILE + FENCE) / 2, 1.7, `1.5 ${SYM.times} IQR`, { cls: 'nv', dy: -11 });
  c.text(FENCE + 1, 1.7, 'upper fence', { cls: 'hi', anchor: 'start', dy: -11 });
  return c.done('A box plot with a dashed vertical line to its right labelled upper fence. An arrow from the upper quartile to the fence shows that it is one and a half interquartile ranges away. A cross beyond the fence is an outlier.');
})();

// ---------- spread, time and bivariate data ----------
const standardDeviation = (() => {
  const c = canvas({ id: 'tf-standard-deviation', height: 224, x: [-6, 6], y: [0, 0.45], pad: { left: 14, bottom: 40, top: 62 } });
  c.path((x) => normalPdf(x, 0, 1));
  c.path((x) => normalPdf(x, 0, 2.2), { cls: 'curve-b' });
  c.axisX({ ticks: [[0, 'mean']] });
  c.legend([{ cls: 'curve', text: 'small standard deviation' }, { cls: 'curve-b', text: 'large standard deviation' }], 60, 18);
  return c.done('Two bell-shaped curves with the same mean. The solid one, with a small standard deviation, is tall and narrow; the dashed one, with a large standard deviation, is low and wide.');
})();
const MONTHLY = [4, 5, 7, 9, 12, 15, 17, 16, 14, 11, 7, 5, 4, 6, 7, 10, 13, 15, 18, 17, 14, 10, 8, 5];
const timeSeries = (() => {
  const c = canvas({ id: 'tf-time-series-graph', height: 200, x: [0, 24], y: [0, 20], pad: { left: 20, right: 16, top: 34, bottom: 44 } });
  MONTHLY.slice(1).forEach((value, i) => c.seg(i + 0.5, MONTHLY[i], i + 1.5, value, 'curve'));
  MONTHLY.forEach((value, i) => c.dot(i + 0.5, value, { size: 3 }));
  c.axisX({ ticks: [], name: `time ${SYM.arrowRight}`, nameGap: 26 }).axisY({ name: 'temperature' });
  return c.done('A graph with time along the horizontal axis and temperature up the vertical axis. The points are joined in order and rise and fall in the same pattern twice.');
})();
const SCATTER = [[1, 2.2], [2, 4], [3, 4.4], [4, 4.2], [5, 7], [6, 5.4], [7, 8.9], [8, 6.8], [9, 9.9]];
const scatterDiagram = (() => {
  const c = canvas({ id: 'tf-scatter-diagram', height: 220, x: [0, 10.4], y: [0, 11], pad: { left: 24, right: 14, top: 48, bottom: 40 } });
  const [exampleX, exampleY] = SCATTER[4];
  c.seg(exampleX, 0, exampleX, exampleY, 'guide').seg(0, exampleY, exampleX, exampleY, 'guide');
  for (const [x, y] of SCATTER) c.dot(x, y);
  c.axisX({ ticks: [], name: 'first variable', nameGap: 24 }).axisY({ name: 'second variable' });
  c.pixelText(160, 16, 'one point for each pair of values', { cls: 'nv' });
  return c.done('A scatter diagram with a point for each pair of values. Dashed lines from one of the points to the two axes show the pair of values it stands for. The points rise from left to right.');
})();
const correlationPanel = (id, points, words) => {
  const c = canvas({ id, width: 104, height: 130, x: [0, 10], y: [0, 10], pad: { left: 10, right: 6, top: 8, bottom: 34 } });
  c.seg(0, 0, 10, 0, 'axis').seg(0, 0, 0, 10, 'axis');
  for (const [x, y] of points) c.dot(x, y, { size: 3.2 });
  return c.pixelText(54, 120, words, { cls: 'small nv' });
};
const RISING = [[1, 1.4], [2, 3], [3, 2.6], [4, 4.6], [5, 4.4], [6, 6.6], [7, 6.2], [8, 8.4], [9, 8.2]];
const correlation = compose({
  height: 134,
  placed: [
    { canvas: correlationPanel('tf-correlation-1', RISING, 'positive') },
    { canvas: correlationPanel('tf-correlation-2', RISING.map(([x, y]) => [x, 10 - y]), 'negative'), dx: 108 },
    { canvas: correlationPanel('tf-correlation-3', [[1.5, 3], [1.5, 7], [3, 5], [5, 1.5], [5, 5], [5, 8.5], [7, 5], [8.5, 3], [8.5, 7]], 'none'), dx: 216 },
  ],
  ariaLabel: 'Three small scatter diagrams side by side. In the first the points rise from left to right, positive correlation; in the second they fall, negative correlation; in the third they are spread about with no pattern, no correlation.',
});

// This course says "vertical distances", not "residuals", which it does not teach.
const RESIDUALS_KEY = 'residuals (vertical gaps)';
const leastSquaresPicture = sharedPicture('least-squares-regression-line');
if (!leastSquaresPicture.includes(RESIDUALS_KEY)) throw new Error('regression-line: the key of the shared picture has changed');
const regressionLine = leastSquaresPicture.replace(RESIDUALS_KEY, 'vertical distances');

export const FIGS = {
  sample,
  'systematic-sample': systematicSample,
  'stratified-sample': stratifiedSample,
  'cluster-sample': clusterSample,
  histogram,
  'frequency-density': frequencyDensity,
  'class-boundary': sharedPicture('class-boundary'),
  'class-width': classWidth,
  'class-midpoint': classMidpoint,
  'cumulative-frequency': cumulativeFrequency,
  'linear-interpolation': linearInterpolation,
  'frequency-polygon': frequencyPolygon,
  'box-plot': boxPlot,
  'time-series-graph': timeSeries,
  skewness: sharedPicture('skewness'),
  range: rangePicture,
  quartile,
  'interquartile-range': interquartileRange,
  percentile: percentilePicture,
  'standard-deviation': standardDeviation,
  outlier,
  fence,
  'scatter-diagram': scatterDiagram,
  correlation,
  'product-moment-correlation-coefficient': sharedPicture('product-moment-correlation-coefficient'),
  'regression-line': regressionLine,
  'explanatory-variable': sharedPicture('explanatory-variable'),
  'response-variable': sharedPicture('response-variable'),
  interpolation: sharedPicture('interpolation'),
  extrapolation: sharedPicture('extrapolation'),
};
