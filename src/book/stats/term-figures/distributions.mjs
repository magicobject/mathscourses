// Glossary pictures for the binomial and normal distributions. { '<term id>': '<svg ...>' }.
// Every bar and curve is drawn from its formula, and a shaded area is the area its label names.
import { canvas, compose, SYM } from '../../fstats/term-figures/draw.mjs';
import { binomialPmf, normalPdf, normalUpper } from '../../fstats/term-figures/maths.mjs';
import { FIGS as sharedDiscrete } from '../../fstats/term-figures/discrete.mjs';

const { mu, sigma, minus } = SYM;
const wholeNumbers = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// ---------- discrete distributions ----------
const TRIALS = 10;
const SUCCESS_PROBABILITY = 0.4;
const binomialBar = (x) => binomialPmf(x, TRIALS, SUCCESS_PROBABILITY);
function binomialCanvas({ id, kind = () => '', height = 220, top = 60 }) {
  const c = canvas({ id, height, x: [-0.7, TRIALS + 0.7], y: [0, 0.28], pad: { left: 16, right: 14, top, bottom: 46 } });
  for (const x of wholeNumbers(0, TRIALS)) c.bar(x, binomialBar(x), { kind: kind(x) });
  c.axisX({ ticks: wholeNumbers(0, TRIALS).map((x) => [x, x % 2 ? '' : String(x)]), name: 'number of successes' });
  return c;
}
const binomialDistribution = binomialCanvas({ id: 'tf-binomial-distribution' })
  .pixelText(160, 18, 'a fixed number of trials, each with the', { cls: 'nv' })
  .pixelText(160, 38, 'same probability of success', { cls: 'nv' })
  .done('Bars for a binomial distribution, one for each possible number of successes. The bars rise to a peak near the mean and fall away on both sides, with a gap between each bar and the next.');
const cumulativeProbability = binomialCanvas({ id: 'tf-cumulative-probability', kind: (x) => (x <= 3 ? 'a' : '') })
  .pixelText(160, 18, 'at most this value:', { cls: 'nv' })
  .pixelText(160, 38, 'add all the hatched bars', { cls: 'nv' })
  .done('Bars for a discrete distribution. The bars from the smallest value up to and including a chosen value are hatched: the cumulative probability is the total of the hatched bars.');
const PROBABILITIES = [0.1, 0.3, 0.4, 0.2];
const probabilityDistribution = (() => {
  const c = canvas({ id: 'tf-probability-distribution', height: 214, x: [0.4, 4.6], y: [0, 0.5], pad: { left: 40, right: 16, top: 48, bottom: 46 } });
  PROBABILITIES.forEach((probability, i) => c.bar(i + 1, probability, { halfWidth: 0.25 }));
  c.axisX({ ticks: PROBABILITIES.map((_, i) => [i + 1, String(i + 1)]), name: 'value of X' });
  c.axisY({ name: 'probability', ticks: [0.1, 0.2, 0.3, 0.4].map((value) => [value, value.toFixed(1)]) });
  c.pixelText(196, 16, 'the bars add up to 1', { cls: 'nv' });
  return c.done('Bars for a probability distribution, one for each value the random variable can take, with probability up the vertical axis. A note says that the heights of the bars add up to one.');
})();

// ---------- the normal curve ----------
function normalCanvas({ id, height = 210, top = 52, bottom = 44, xmin = -3.5, xmax = 3.5 }) {
  return canvas({ id, height, x: [xmin, xmax], y: [0, 0.43], pad: { left: 14, right: 14, top, bottom } });
}
const curve = (x) => normalPdf(x);
const normalDistribution = (() => {
  const c = normalCanvas({ id: 'tf-normal-distribution' });
  c.fill(curve, -1, 1).path(curve);
  c.seg(0, 0, 0, curve(0), 'guide');
  c.axisX({ ticks: [[-1, `${mu} ${minus} ${sigma}`], [0, mu], [1, `${mu} + ${sigma}`]] });
  c.text(0, 0.13, 'about 68%', { cls: 'nv halo' });
  c.pixelText(160, 18, 'symmetrical about the mean', { cls: 'nv' });
  return c.done('A symmetrical bell-shaped curve with its peak at the mean. The area within one standard deviation of the mean is hatched, and it is about two thirds of the whole area.');
})();
const pointOfInflection = (() => {
  const c = normalCanvas({ id: 'tf-point-of-inflection', top: 58 });
  c.path(curve);
  for (const at of [-1, 1]) c.seg(at, 0, at, curve(at), 'guide').dot(at, curve(at));
  c.axisX({ ticks: [[-1, `${mu} ${minus} ${sigma}`], [0, mu], [1, `${mu} + ${sigma}`]] });
  c.text(1.3, 0.31, 'the bend', { cls: 'hi', anchor: 'start' }).text(1.3, 0.31, 'changes here', { cls: 'hi', anchor: 'start', dy: 18 });
  c.pixelText(160, 18, 'one standard deviation each side', { cls: 'nv' });
  return c.done('A normal curve with a dot on each side of the peak, one standard deviation from the mean. At each dot the curve changes the way it bends, from arching over near the peak to flattening out in the tail.');
})();
const tail = (() => {
  const c = normalCanvas({ id: 'tf-tail' });
  c.fill(curve, 1.5, 3.5).fill(curve, -3.5, -1.5, { kind: 'b' }).path(curve);
  c.axisX({ ticks: [[0, 'mean']] });
  c.text(2.5, 0.12, 'upper tail').text(-2.5, 0.12, 'lower tail');
  c.pixelText(160, 18, 'the two ends, where values are rare', { cls: 'nv' });
  return c.done('A bell-shaped curve with the area at each end hatched. The end on the left is labelled lower tail and the end on the right is labelled upper tail.');
})();
const Z_EXAMPLE = 1.5;
const zValue = (() => {
  const c = normalCanvas({ id: 'tf-z-value', height: 226, bottom: 60 });
  c.path(curve);
  c.seg(0, 0, 0, curve(0), 'guide').seg(Z_EXAMPLE, 0, Z_EXAMPLE, 0.2, 'guide');
  c.arrow(0, 0.17, Z_EXAMPLE, 0.17, { cls: 'line-red' });
  c.text(Z_EXAMPLE + 0.2, 0.22, 'z standard', { cls: 'hi', anchor: 'start', dy: -2 }).text(Z_EXAMPLE + 0.2, 0.22, 'deviations', { cls: 'hi', anchor: 'start', dy: 16 });
  c.axisX({ ticks: [[0, mu], [Z_EXAMPLE, 'x']] });
  c.pixelText(160, 18, 'how far x is above the mean', { cls: 'nv' });
  return c.done('A normal curve with a dashed line at the mean and another at a value x to its right. An arrow from the mean to x is labelled z standard deviations: the z-value counts how many of them fit in that distance.');
})();
const standardising = (() => {
  const [mean, spread] = [100, 15];
  const c = normalCanvas({ id: 'tf-standardising', height: 236, bottom: 78 });
  c.path(curve);
  for (const z of [-2, -1, 0, 1, 2]) c.seg(z, 0, z, curve(z), 'guide');
  c.axisX({ ticks: [-2, -1, 0, 1, 2].map((z) => [z, String(mean + z * spread)]) });
  const zRow = c.Y(0) + 40;
  c.pixelSeg(c.X(-3.5), zRow, c.X(3.5), zRow, 'axis');
  for (const z of [-2, -1, 0, 1, 2]) c.pixelSeg(c.X(z), zRow, c.X(z), zRow + 6, 'tick').pixelText(c.X(z), zRow + 21, z < 0 ? `${minus}${-z}` : String(z), { cls: 'small hi' });
  c.pixelText(c.X(-3.4), c.Y(0) + 21, 'x', { cls: 'nv', anchor: 'start' }).pixelText(c.X(-3.4), zRow + 21, 'z', { cls: 'hi', anchor: 'start' });
  c.pixelText(160, 18, 'the same curve, measured from the', { cls: 'nv' }).pixelText(160, 38, 'mean in standard deviations', { cls: 'nv' });
  return c.done('One normal curve above two scales. The upper scale shows the original values, and the lower scale shows the same places as z-values, with zero under the mean and one unit for each standard deviation.');
})();
const standardNormal = (() => {
  const c = normalCanvas({ id: 'tf-standard-normal-distribution' });
  c.path(curve).seg(0, 0, 0, curve(0), 'guide');
  c.axisX({ ticks: [-3, -2, -1, 0, 1, 2, 3].map((z) => [z, z < 0 ? `${minus}${-z}` : String(z)]) });
  c.pixelText(160, 18, 'mean 0, standard deviation 1', { cls: 'nv' });
  return c.done('The standard normal curve: a symmetrical bell shape on a scale of z-values, with its peak above zero and almost all of its area within three units on each side.');
})();
const inverseNormal = (() => {
  const c = normalCanvas({ id: 'tf-inverse-normal-function', top: 56 });
  const wanted = 0.8;
  c.fill(curve, -3.5, wanted).path(curve);
  c.seg(wanted, 0, wanted, curve(wanted), 'guide-red');
  c.axisX({ ticks: [[wanted, 'value?']] });
  c.text(-0.5, 0.1, 'known area', { cls: 'nv halo' });
  c.pixelText(160, 18, 'area to the left in, value out', { cls: 'nv' });
  return c.done('A normal curve with the area to the left of a dashed line hatched and labelled as known. The value on the axis below the line is marked with a question mark: the inverse normal function finds it.');
})();
const percentagePoint = (() => {
  const c = normalCanvas({ id: 'tf-percentage-point', top: 56 });
  const z = normalUpper(0.1);
  c.fill(curve, -3.5, z).path(curve);
  c.seg(z, 0, z, curve(z), 'guide');
  c.axisX({ ticks: [[0, '0'], [z, 'z']] });
  c.text(0, 0.1, 'probability p', { cls: 'nv halo' });
  c.pixelText(160, 18, 'the table gives z for a known p', { cls: 'nv' });
  return c.done('A standard normal curve with the area to the left of a value z hatched and labelled probability p. The table of percentage points gives the value z for a known probability.');
})();

// ---------- a binomial approximated by a normal ----------
const APPROXIMATED = { trials: 20, probability: 0.5 };
const approximatedMean = APPROXIMATED.trials * APPROXIMATED.probability;
const approximatedSpread = Math.sqrt(approximatedMean * (1 - APPROXIMATED.probability));
const approximatedCurve = (x) => normalPdf(x, approximatedMean, approximatedSpread);
const normalApproximation = (() => {
  const c = canvas({ id: 'tf-normal-approximation', height: 214, x: [2, 18], y: [0, 0.19], pad: { left: 14, right: 14, top: 46, bottom: 44 } });
  for (const x of wholeNumbers(3, 17)) c.bar(x, binomialPmf(x, APPROXIMATED.trials, APPROXIMATED.probability), { halfWidth: 0.5 });
  c.path(approximatedCurve, { cls: 'line-red' });
  c.axisX({ ticks: [5, 10, 15].map((x) => [x, String(x)]), name: 'number of successes' });
  c.pixelText(160, 18, 'same mean, same variance', { cls: 'nv' });
  return c.done('Touching bars for a binomial distribution with a smooth normal curve drawn over them. The curve has the same mean and variance and runs very close to the tops of the bars.');
})();
const continuityCorrection = (() => {
  const c = canvas({ id: 'tf-continuity-correction', height: 236, x: [9.3, 15.7], y: [0, 0.19], pad: { left: 14, right: 14, top: 68, bottom: 44 } });
  const lastWanted = 12;
  const boundary = lastWanted + 0.5;
  for (const x of wholeNumbers(10, 15)) c.bar(x, binomialPmf(x, APPROXIMATED.trials, APPROXIMATED.probability), { halfWidth: 0.5, kind: x <= lastWanted ? 'a' : '' });
  c.path(approximatedCurve, { cls: 'line-red' });
  c.seg(boundary, 0, boundary, 0.185, 'guide-red');
  c.axisX({ ticks: wholeNumbers(10, 15).map((x) => [x, String(x)]) });
  c.text(boundary, 0.185, 'cut at 12.5', { cls: 'hi', dy: -6, anchor: 'start', dx: -6 });
  c.pixelText(160, 18, 'to include 12, take in its whole bar', { cls: 'nv' });
  return c.done('Touching bars centred on whole numbers with a normal curve over them. The bars that are wanted are hatched, and a dashed line cuts the curve at the far edge of the last one, half a unit beyond its centre, so that the whole bar is included.');
})();

const discretePanel = (() => {
  const c = canvas({ id: 'tf-discrete-panel', width: 156, height: 150, x: [0.3, 5.7], y: [0, 0.45], pad: { left: 8, right: 8, top: 40, bottom: 34 } });
  [0.1, 0.2, 0.4, 0.2, 0.1].forEach((probability, i) => c.bar(i + 1, probability, { halfWidth: 0.12 }));
  return c.axisX({ ticks: [1, 2, 3, 4, 5].map((x) => [x, String(x)]) }).pixelText(78, 18, 'discrete', { cls: 'nv' });
})();
const continuousPanel = (() => {
  const c = canvas({ id: 'tf-continuous-panel', width: 156, height: 150, x: [-3.2, 3.2], y: [0, 0.45], pad: { left: 8, right: 8, top: 40, bottom: 34 } });
  return c.path(curve).axisX({ ticks: [] }).pixelText(78, 18, 'continuous', { cls: 'nv' });
})();
const discreteRandomVariable = compose({
  height: 154, placed: [{ canvas: discretePanel }, { canvas: continuousPanel, dx: 164 }],
  ariaLabel: 'Two small graphs side by side. On the left, thin separate bars stand on whole numbers with gaps between them: a discrete random variable. On the right, one smooth curve has no gaps: a continuous random variable.',
});
const continuousRandomVariable = (() => {
  const c = normalCanvas({ id: 'tf-continuous-random-variable' });
  c.fill(curve, 0.3, 1.4).path(curve);
  c.axisX({ ticks: [[0.3, 'a'], [1.4, 'b']] });
  c.text(1.6, 0.27, 'P(a < X < b)', { cls: 'hi', anchor: 'start' });
  c.pixelText(160, 18, 'probability is an area under the curve', { cls: 'nv' });
  return c.done('A smooth curve with the area between two values on the axis hatched. The hatched area is the probability that the random variable lies between those two values.');
})();

export const FIGS = {
  'discrete-random-variable': discreteRandomVariable,
  'continuous-random-variable': continuousRandomVariable,
  'probability-distribution': probabilityDistribution,
  'cumulative-probability': cumulativeProbability,
  'discrete-uniform-distribution': sharedDiscrete['discrete-uniform-distribution'],
  'binomial-distribution': binomialDistribution,
  'normal-distribution': normalDistribution,
  'point-of-inflection': pointOfInflection,
  tail,
  'z-value': zValue,
  standardising,
  'standard-normal-distribution': standardNormal,
  'inverse-normal-function': inverseNormal,
  'percentage-point': percentagePoint,
  'normal-approximation': normalApproximation,
  'continuity-correction': continuityCorrection,
};
