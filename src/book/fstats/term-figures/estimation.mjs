// Glossary pictures for the sampling and estimation terms of Further Statistics. { '<term id>': '<svg ...>' }.
// The curves are exact: sample means of normal values are normal with standard deviation sigma / root n, and the mean
// of n exponential values has the gamma density drawn for the central limit theorem picture. Axes carry symbols (mu,
// theta, z) rather than numbers a question could ask for.
import { canvas, compose, seededRandom, SYM } from './draw.mjs';
import { normalPdf, exponentialPdf, gammaPdf } from './maths.mjs';

const { mu, sigma, theta, minus } = SYM;
const xBar = `x${SYM.bar}`;

const samplingDistribution = (() => {
  const sampleSize = 9;
  const c = canvas({ id: 'tf-sampling-distribution', height: 214, x: [-4, 4], y: [0, 1.4], pad: { left: 14, bottom: 52, top: 56 } });
  c.path((x) => normalPdf(x, 0, 1), { cls: 'curve-b' });
  c.path((x) => normalPdf(x, 0, 1 / Math.sqrt(sampleSize)), { cls: 'curve' });
  c.axisX({ ticks: [[0, mu]], name: 'value', nameGap: 40 });
  c.seg(0, 0, 0, 1.3, 'guide');
  c.legend([{ cls: 'curve-b', text: 'single values' }, { cls: 'curve', text: 'sample means: far less spread' }], 16, 16);
  return c.done('Two bell-shaped curves with the same centre. A low, wide dashed one is for single values from the population, and a tall, narrow solid one is for the means of samples, which cluster much more tightly round the population mean.');
})();

function cltPanel({ id, caption, second, build }) {
  const c = canvas({ id, width: 158, height: 190, x: [0, 1], y: [0, 1], pad: { left: 6, right: 6, top: 12, bottom: 64 } });
  build(c);
  c.pixelText(79, 150, caption, { cls: 'small nv' });
  c.pixelText(79, 168, second, { cls: 'small' });
  return c;
}
const centralLimitTheorem = (() => {
  const n = 16;
  const left = cltPanel({
    id: 'tf-central-limit-theorem-1', caption: 'population', second: 'skewed, not normal',
    build: (c) => {
      const scale = 0.9;
      const f = (u) => scale * exponentialPdf(u * 5, 1);
      c.fill(f, 0, 1);
      c.path(f, { from: 0, to: 1 });
      c.axisX({ ticks: [] });
    },
  });
  const right = cltPanel({
    id: 'tf-central-limit-theorem-2', caption: `means of samples of n`, second: 'close to normal',
    build: (c) => {
      const to = (u) => 0.25 + u * 1.5; // the means run 0.25 to 1.75 across the panel
      const scale = 1 / 1.7;
      const gamma = (u) => scale * gammaPdf(to(u), n, n);
      const normalCurve = (u) => scale * normalPdf(to(u), 1, 1 / Math.sqrt(n));
      c.fill(gamma, 0, 1);
      c.path(gamma, { from: 0, to: 1 });
      c.path(normalCurve, { from: 0, to: 1, cls: 'curve-b' });
      c.axisX({ ticks: [] });
    },
  });
  return compose({
    height: 190,
    placed: [{ canvas: left }, { canvas: right, dx: 162 }],
    ariaLabel: 'Two graphs side by side. On the left, a skewed curve that starts high and tails off to the right, for the population. On the right, a symmetrical bell shape for the means of many large samples from that population, with a dashed normal curve lying almost exactly on top of it.',
  });
})();

const standardError = (() => {
  const c = canvas({ id: 'tf-standard-error', height: 224, x: [-3, 3], y: [0, 1.75], pad: { left: 14, bottom: 52, top: 56 } });
  const curveFor = (sampleSize) => (x) => normalPdf(x, 0, 1 / Math.sqrt(sampleSize));
  c.path(curveFor(1), { cls: 'curve-c' });
  c.path(curveFor(4), { cls: 'curve-b' });
  c.path(curveFor(16));
  c.axisX({ ticks: [[0, mu]], name: 'sample mean', nameGap: 40 });
  c.seg(0, 0, 0, 1.6, 'guide');
  c.arrow(0, normalPdf(0.25, 0, 0.25), 0.25, normalPdf(0.25, 0, 0.25), { cls: 'line-red' });
  c.text(0.3, 1.15, 'SE', { cls: 'hi big halo', anchor: 'start' });
  c.legend([{ cls: 'curve', text: 'big sample: small SE' }, { cls: 'curve-b', text: 'smaller sample' }, { cls: 'curve-c', text: 'one value: SE = ' + sigma }], 16, 14);
  return c.done('Three bell-shaped curves of sample means, all centred on the population mean. The bigger the sample, the taller and narrower the curve; a red arrow marks one standard error, the standard deviation of the narrowest curve, from the centre to its side.');
})();

const bias = (() => {
  const gap = 1.1;
  const c = canvas({ id: 'tf-bias', height: 214, x: [-3.4, 4.2], y: [0, 0.5], pad: { left: 14, bottom: 52, top: 52 } });
  c.path((x) => normalPdf(x, gap, 1), { cls: 'curve-b' });
  c.axisX({ ticks: [[0, theta], [gap, 'E(T)']], name: 'value of the estimator', nameGap: 40 });
  c.seg(0, 0, 0, 0.45, 'guide');
  c.seg(gap, 0, gap, 0.42, 'guide');
  c.arrow(0, 0.2, gap, 0.2, { both: true, cls: 'line-red' });
  c.text(gap / 2, 0.2, 'bias', { cls: 'hi big halo', dy: -9 });
  c.pixelText(160, 14, 'the estimator is centred', { cls: 'nv' });
  c.pixelText(160, 32, `away from the true ${theta}`, { cls: 'nv' });
  return c.done('A bell-shaped curve for the values an estimator takes, drawn dashed, with a dashed line at the true value of the parameter and another at the mean of the curve. A red double arrow between the two lines is the bias.');
})();

const unbiased = (() => {
  const c = canvas({ id: 'tf-unbiased', height: 214, x: [-3.4, 3.4], y: [0, 0.5], pad: { left: 14, bottom: 52, top: 52 } });
  c.fill((x) => normalPdf(x), -3.4, 3.4);
  c.path((x) => normalPdf(x));
  c.axisX({ ticks: [[0, `E(T) = ${theta}`]], name: 'value of the estimator', nameGap: 40 });
  c.seg(0, 0, 0, 0.45, 'guide');
  c.dot(0, normalPdf(0));
  c.pixelText(160, 14, 'centred on the true value:', { cls: 'nv' });
  c.pixelText(160, 32, 'no bias', { cls: 'hi' });
  return c.done('A bell-shaped curve for the values an estimator takes, with a dashed line at its centre. The centre is labelled as equal to the true value of the parameter, so the estimator is not pulled to one side.');
})();

const confidenceInterval = (() => {
  const random = seededRandom(4);
  const standardNormal = () => Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random());
  const means = Array.from({ length: 15 }, standardNormal);
  const reach = 1.96;
  const c = canvas({ id: 'tf-confidence-interval', height: 306, x: [-3.6, 3.6], y: [0, 15], pad: { left: 14, right: 14, top: 38, bottom: 66 } });
  c.seg(0, 0, 0, 15.3, 'guide');
  c.text(0, 15.3, `true mean ${mu}`, { cls: 'nv', dy: -8 });
  means.forEach((sampleMean, i) => {
    const row = 14.2 - i;
    const misses = Math.abs(sampleMean) > reach;
    const look = misses ? 'line-red' : 'line';
    c.seg(sampleMean - reach, row, sampleMean + reach, row, look);
    c.seg(sampleMean - reach, row - 0.28, sampleMean - reach, row + 0.28, look);
    c.seg(sampleMean + reach, row - 0.28, sampleMean + reach, row + 0.28, look);
    c.dot(sampleMean, row, { open: misses });
  });
  c.legend([{ cls: 'line', text: 'catches the true mean' }, { cls: 'line-red', text: 'misses it' }], 96, 268);
  return c.done('Fifteen horizontal confidence intervals, one for each of fifteen samples, stacked above one another with a dashed vertical line for the true population mean. Most intervals cross the line; one, drawn in red with an open dot, misses it completely.');
})();

const confidenceLevel = (() => {
  const z = 1.96;
  const c = canvas({ id: 'tf-confidence-level', height: 224, x: [-3.6, 3.6], y: [0, 0.5], pad: { left: 14, bottom: 52, top: 52 } });
  c.fill((x) => normalPdf(x), -z, z);
  c.path((x) => normalPdf(x));
  c.axisX({ ticks: [[-z, `${minus}z`], [0, mu], [z, 'z']], name: 'sample mean', nameGap: 40 });
  c.seg(-z, 0, -z, normalPdf(z), 'guide');
  c.seg(z, 0, z, normalPdf(z), 'guide');
  c.text(0, 0.13, 'c %', { cls: 'hi big halo' });
  c.text(-2.75, 0.07, 'tail', { cls: 'small' });
  c.text(2.75, 0.07, 'tail', { cls: 'small' });
  c.pixelText(160, 14, 'the confidence level is the', { cls: 'nv' });
  c.pixelText(160, 32, 'central area between the limits', { cls: 'nv' });
  return c.done('A bell-shaped curve for the sample mean with its central part, between two marked limits either side of the middle, hatched and labelled as the confidence level percentage. The two small unshaded tails beyond the limits are marked.');
})();

function intervalOnLine({ id, caption, details }) {
  const c = canvas({ id, height: 170, x: [0, 10], y: [0, 1], pad: { left: 14, right: 14, top: 40, bottom: 20 } });
  const [lower, middle, upper] = [2.2, 5.4, 8.6];
  c.seg(0.2, 0.35, 9.8, 0.35, 'axis');
  c.seg(lower, 0.5, upper, 0.5, 'line');
  for (const x of [lower, upper]) c.seg(x, 0.35, x, 0.65, 'line');
  c.dot(middle, 0.5);
  c.seg(middle, 0.35, middle, 0.5, 'guide');
  details(c, { lower, middle, upper });
  c.pixelText(160, 16, caption, { cls: 'nv' });
  return c;
}
const confidenceLimits = intervalOnLine({
  id: 'tf-confidence-limits', caption: 'the two end values of the interval',
  details: (c, { lower, middle, upper }) => {
    c.text(lower, 0.35, 'lower limit', { cls: 'hi', dy: 26 });
    c.text(upper, 0.35, 'upper limit', { cls: 'hi', dy: 26 });
    c.text(middle, 0.5, `sample mean ${xBar}`, { cls: 'small', dy: -14 });
  },
}).done('A short horizontal interval drawn on a number line with a dot in the middle for the sample mean and an upright bar at each end. The left end is labelled the lower limit and the right end the upper limit.');
const widthOfInterval = intervalOnLine({
  id: 'tf-width-of-an-interval', caption: 'width = upper limit minus lower limit',
  details: (c, { lower, middle, upper }) => {
    c.arrow(lower, 0.17, upper, 0.17, { both: true, cls: 'line-red' });
    c.text(middle, 0.17, 'width', { cls: 'hi big', dy: 26 });
    c.text(middle, 0.5, 'half-width each side', { cls: 'small', dy: -14 });
  },
}).done('A short horizontal interval drawn on a number line with a dot in the middle, and a long red double arrow beneath it running from one end to the other, labelled as the width, with a note that the width is twice the half-width.');

export const FIGS = {
  'sampling-distribution': samplingDistribution,
  'central-limit-theorem': centralLimitTheorem,
  'standard-error': standardError,
  bias,
  unbiased,
  'confidence-interval': confidenceInterval,
  'confidence-level': confidenceLevel,
  'confidence-limits': confidenceLimits,
  'width-of-an-interval': widthOfInterval,
};
