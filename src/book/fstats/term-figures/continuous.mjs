// Glossary pictures for the continuous-variable terms of Further Statistics. { '<term id>': '<svg ...>' }.
// Every curve is drawn from its density or distribution function (maths.mjs), and every marked value (a quartile, the
// mean, the mode) is computed, not placed by eye. Axes carry letters (a, b, t, mu) where a number would give away an
// answer; the aria-label describes the picture and never states a value a question could ask for.
import { canvas, compose, SYM } from './draw.mjs';
import { normalPdf, exponentialPdf, betaPdf, inverse, integrate } from './maths.mjs';

const { mu, sigma, lambda, minus } = SYM;

// The running example density: f(x) = 6x(1 - x) on 0 to 1 (area 1), with F(x) = 3x^2 - 2x^3.
const hump = (x) => (x < 0 || x > 1 ? 0 : 6 * x * (1 - x));
const humpCdf = (x) => 3 * x * x - 2 * x * x * x;
// A lopsided density: f(x) = 12x^2(1 - x), mode 2/3, mean 3/5, F(x) = 4x^3 - 3x^4.
const lopsided = (x) => (x < 0 || x > 1 ? 0 : 12 * x * x * (1 - x));
const lopsidedCdf = (x) => 4 * x ** 3 - 3 * x ** 4;

const continuousRandomVariable = (() => {
  const c = canvas({ id: 'tf-continuous-random-variable', height: 190, x: [-0.4, 7.2], y: [0, 1], pad: { left: 14, right: 14, top: 8, bottom: 8 } });
  // top: a discrete variable, separate dots at whole numbers
  c.pixelText(160, 22, 'discrete: only separate values', { cls: 'nv' });
  c.seg(-0.2, 0.72, 7, 0.72, 'axis');
  for (let x = 0; x <= 6; x += 1) c.dot(x, 0.72);
  // bottom: a continuous variable, every value in an interval
  c.pixelText(160, 108, 'continuous: every value in between', { cls: 'nv' });
  c.seg(-0.2, 0.3, 7, 0.3, 'axis');
  c.seg(0, 0.3, 6, 0.3, 'curve');
  c.dot(0, 0.3);
  c.dot(6, 0.3);
  c.dot(3.7, 0.3, { open: true });
  c.text(3.7, 0.3, 'any value, such as 3.7', { cls: 'small hi', dy: 28 });
  return c.done('Two number lines. The upper one has separate dots at whole numbers only. The lower one has an unbroken thick line between two end dots, with an open dot on it showing that any value in between can occur.');
})();

const probabilityDensityFunction = (() => {
  const [a, b] = [0.25, 0.6];
  const c = canvas({ id: 'tf-probability-density-function', height: 248, x: [-0.12, 1.15], y: [0, 1.8], pad: { left: 20, bottom: 62, top: 66 } });
  c.fill(hump, a, b);
  c.path(hump, { from: 0, to: 1 });
  c.axisX({ ticks: [[0, '0'], [a, 'a'], [b, 'b'], [1, '1']], name: 'value of X', nameGap: 44 });
  c.axisY({ name: 'f(x)' });
  c.seg(a, 0, a, hump(a), 'guide');
  c.seg(b, 0, b, hump(b), 'guide');
  c.pixelText(160, 16, 'shaded area = P(a < X < b)', { cls: 'hi' });
  c.pixelText(160, 37, 'whole area under the curve = 1', { cls: 'nv' });
  return c.done('A smooth hump-shaped curve above a number line, the probability density function. The region under it between two marked values a and b is hatched, and the labels say that this area is the probability and that the whole area is one.');
})();

const modeOfDensity = (() => {
  const mode = 2 / 3;
  const c = canvas({ id: 'tf-mode-of-a-density', height: 236, x: [-0.12, 1.15], y: [0, 2.3], pad: { left: 20, bottom: 40, top: 62 } });
  c.path(lopsided, { from: 0, to: 1 });
  c.axisX({ ticks: [[0, '0'], [mode, 'mode'], [1, '1']] });
  c.axisY({ name: 'f(x)' });
  c.seg(mode, 0, mode, lopsided(mode), 'guide');
  c.seg(mode - 0.2, lopsided(mode), mode + 0.2, lopsided(mode), 'line-red');
  c.dot(mode, lopsided(mode));
  c.pixelText(160, 16, 'highest point of the curve', { cls: 'nv' });
  c.pixelText(160, 37, 'gradient 0 there', { cls: 'hi' });
  return c.done('A lopsided hump-shaped density curve with its highest point marked by a dot, a short flat red line touching the curve at that point to show that the gradient is zero, and a dashed line dropping from the dot to the x axis where the mode is read.');
})();

const cumulativeDistributionFunction = (() => {
  const at = 0.4;
  const top = canvas({ id: 'tf-cumulative-distribution-function-1', height: 150, x: [-0.12, 1.15], y: [0, 1.7], pad: { left: 40, top: 24, bottom: 28 } });
  top.fill(hump, 0, at);
  top.path(hump, { from: 0, to: 1 });
  top.axisX({ ticks: [[at, 'x']] });
  top.axisY({ name: 'f' });
  top.text(0.5, 1.62, 'area to the left of x', { cls: 'hi', anchor: 'start' });
  top.seg(at, 0, at, hump(at), 'guide');
  const bottom = canvas({ id: 'tf-cumulative-distribution-function-2', height: 170, x: [-0.12, 1.15], y: [0, 1.15], pad: { left: 40, top: 14, bottom: 40 } });
  bottom.path(humpCdf, { from: 0, to: 1 });
  bottom.seg(-0.12, 0, 0, 0, 'curve');
  bottom.seg(1, 1, 1.15, 1, 'curve');
  bottom.axisX({ ticks: [[at, 'x']], name: 'value of X', nameGap: 38 });
  bottom.axisY({ name: 'F', ticks: [[0, '0'], [1, '1']] });
  bottom.seg(0, humpCdf(at), at, humpCdf(at), 'guide');
  bottom.seg(at, 0, at, humpCdf(at), 'guide');
  bottom.dot(at, humpCdf(at));
  bottom.text(0.52, 0.28, 'F(x) = that area', { cls: 'hi', anchor: 'start' });
  return compose({
    height: 324,
    placed: [{ canvas: top }, { canvas: bottom, dy: 152 }],
    ariaLabel: 'Two graphs one above the other sharing the same horizontal scale. The upper one is a density curve with the area to the left of a marked value hatched. The lower one is the cumulative distribution function, a curve rising from nothing up to certainty, with a dot at the same marked value whose height equals that area.',
  });
})();

const quartile = (() => {
  const [q1, q2, q3] = [0.25, 0.5, 0.75].map((target) => inverse(humpCdf, target, 0, 1));
  const c = canvas({ id: 'tf-quartile', height: 232, x: [-0.12, 1.15], y: [0, 1.9], pad: { left: 20, bottom: 56, top: 52 } });
  c.fill(hump, 0, q1);
  c.fill(hump, q2, q3);
  c.path(hump, { from: 0, to: 1 });
  c.axisX({ ticks: [[q1, 'Q1'], [q2, 'Q2'], [q3, 'Q3']], name: 'value of X', nameGap: 40 });
  c.axisY({ name: 'f(x)' });
  for (const q of [q1, q2, q3]) c.seg(q, 0, q, hump(q), 'guide');
  const centres = [[0, q1], [q1, q2], [q2, q3], [q3, 1]];
  centres.forEach(([from, to]) => {
    const middle = (from + to) / 2;
    c.text(middle, hump(middle) * 0.4, '25%', { cls: 'hi small halo' });
  });
  c.pixelText(160, 16, 'the three quartiles split the area', { cls: 'nv' });
  c.pixelText(160, 37, 'into four equal quarters', { cls: 'nv' });
  return c.done('A hump-shaped density curve with three dashed vertical lines, the lower quartile, the median and the upper quartile, dividing the area under the curve into four parts, each labelled as a quarter of the probability; alternate parts are hatched.');
})();

const percentile = (() => {
  const target = 0.7;
  const at = inverse(humpCdf, target, 0, 1);
  const c = canvas({ id: 'tf-percentile', height: 226, x: [-0.12, 1.15], y: [0, 1.2], pad: { left: 44, bottom: 56, top: 34 } });
  c.path(humpCdf, { from: 0, to: 1 });
  c.seg(1, 1, 1.15, 1, 'curve');
  c.axisX({ ticks: [[at, 'x']], name: 'value of X', nameGap: 40 });
  c.axisY({ name: 'F(x)', ticks: [[0, '0'], [target, 'p/100'], [1, '1']] });
  c.seg(0, target, at, target, 'guide');
  c.seg(at, target, at, 0, 'guide');
  c.arrow(0.05, target + 0.04, at - 0.04, target + 0.04, { cls: 'line-red' });
  c.dot(at, target);
  c.text(at + 0.07, 0.3, 'pth percentile', { cls: 'hi', anchor: 'start' });
  c.pixelText(160, 16, 'read across from p/100,', { cls: 'nv' });
  c.pixelText(160, 37, 'then down to the value', { cls: 'nv' });
  return c.done('The cumulative distribution curve rising from nothing up to certainty. A dashed line runs across from a chosen probability on the vertical axis to the curve and then down to the horizontal axis, where the percentile is read.');
})();

const expectationContinuous = (() => {
  const mean = integrate((x) => x * lopsided(x), 0, 1);
  const c = canvas({ id: 'tf-expectation-of-a-continuous-random-variable', height: 232, x: [-0.12, 1.15], y: [0, 2.2], pad: { left: 20, bottom: 66, top: 40 } });
  c.fill(lopsided, 0, 1);
  c.path(lopsided, { from: 0, to: 1 });
  c.axisX({ ticks: [[0, '0'], [1, '1']], name: 'x', nameGap: 54, labelGap: 32 });
  c.axisY({ name: 'f(x)' });
  const [px, py] = [c.X(mean), c.Y(0)];
  c.raw(`<polygon class="tf-fulcrum" points="${px.toFixed(1)},${py + 1} ${(px - 10).toFixed(1)},${py + 17} ${(px + 10).toFixed(1)},${py + 17}"/>`);
  c.seg(mean, 0, mean, 2.0, 'guide');
  c.text(mean - 0.04, 2.02, 'E(X): the mean,', { cls: 'hi', anchor: 'end' });
  c.text(mean - 0.04, 2.02, 'where it balances', { cls: 'hi', anchor: 'end', dy: 20 });
  return c.done('A lopsided density curve with its area hatched, resting on a small triangle placed at the mean on the horizontal axis, as if the shape would balance there, with a dashed line from the triangle up through the shape.');
})();

const varianceOfRandomVariable = (() => {
  const c = canvas({ id: 'tf-variance-of-a-random-variable', height: 214, x: [-5, 5], y: [0, 0.5], pad: { left: 14, bottom: 52, top: 54 } });
  c.path((x) => normalPdf(x, 0, 1), { cls: 'curve' });
  c.path((x) => normalPdf(x, 0, 2), { cls: 'curve-b' });
  c.axisX({ ticks: [[0, mu]], name: 'value of X', nameGap: 40 });
  c.seg(0, 0, 0, 0.42, 'guide');
  c.legend([{ cls: 'curve', text: 'small variance: tight' }, { cls: 'curve-b', text: 'large variance: spread out' }], 18, 14);
  c.text(0.2, 0.44, 'same mean', { cls: 'hi', anchor: 'start' });
  return c.done('Two bell-shaped curves centred on the same mean. The solid one is tall and narrow, for a small variance, and the dashed one is low and wide, for a large variance, so the values are more spread out.');
})();

const standardDeviation = (() => {
  const c = canvas({ id: 'tf-standard-deviation-of-a-random-variable', height: 214, x: [-3.4, 3.4], y: [0, 0.46], pad: { left: 14, bottom: 52, top: 30 } });
  c.fill((x) => normalPdf(x), -1, 1);
  c.path((x) => normalPdf(x));
  c.axisX({ ticks: [[-1, `${mu}${minus}${sigma}`], [0, mu], [1, `${mu}+${sigma}`]], name: 'value of X', nameGap: 40 });
  for (const x of [-1, 0, 1]) c.seg(x, 0, x, normalPdf(x), 'guide');
  c.dot(-1, normalPdf(1));
  c.dot(1, normalPdf(1));
  c.arrow(0, 0.2, 1, 0.2, { cls: 'line-red' });
  c.arrow(0, 0.2, -1, 0.2, { cls: 'line-red' });
  c.text(0.5, 0.2, sigma, { cls: 'hi big', dy: -9 });
  c.text(-0.5, 0.2, sigma, { cls: 'hi big', dy: -9 });
  c.pixelText(160, 16, 'one standard deviation either side', { cls: 'nv' });
  return c.done('A bell-shaped curve with a dashed line at the mean and two more at equal distances either side. Red arrows from the mean to each side line are labelled with the Greek letter sigma, the standard deviation, and dots mark the points on the curve above them.');
})();

function skewPanel({ id, a, b, caption, second }) {
  const c = canvas({ id, width: 106, height: 180, x: [0, 1], y: [0, 3.0], pad: { left: 4, right: 4, top: 10, bottom: 52 } });
  c.fill((x) => betaPdf(x, a, b), 0, 1);
  c.path((x) => betaPdf(x, a, b), { from: 0.001, to: 0.999 });
  c.axisX({ ticks: [] });
  c.pixelText(53, 150, caption, { cls: 'small nv' });
  c.pixelText(53, 168, second, { cls: 'small' });
  return c;
}
const skewness = compose({
  height: 180,
  placed: [
    { canvas: skewPanel({ id: 'tf-skewness-1', a: 5, b: 2, caption: 'negative skew', second: 'tail on the left' }) },
    { canvas: skewPanel({ id: 'tf-skewness-2', a: 3.5, b: 3.5, caption: 'no skew', second: 'symmetrical' }), dx: 107 },
    { canvas: skewPanel({ id: 'tf-skewness-3', a: 2, b: 5, caption: 'positive skew', second: 'tail on the right' }), dx: 214 },
  ],
  ariaLabel: 'Three density curves side by side. The left one has its long tail stretching to the left, the middle one is symmetrical, and the right one has its long tail stretching to the right.',
});

const continuousUniform = (() => {
  const [a, b, cLow, dHigh, height] = [2, 6, 3, 4.6, 0.25];
  const c = canvas({ id: 'tf-continuous-uniform-distribution', height: 214, x: [0.8, 7.4], y: [0, 0.42], pad: { left: 20, bottom: 56, top: 36 } });
  c.fill(() => height, cLow, dHigh);
  c.seg(0.8, 0, a, 0, 'curve');
  c.seg(a, 0, a, height, 'curve');
  c.seg(a, height, b, height, 'curve');
  c.seg(b, height, b, 0, 'curve');
  c.seg(b, 0, 7.4, 0, 'curve');
  c.axisX({ ticks: [[a, 'a'], [cLow, 'c'], [dHigh, 'd'], [b, 'b']], name: 'value of X', nameGap: 40 });
  c.axisY({ name: 'f(x)' });
  c.pixelText(160, 16, 'flat: every value equally dense', { cls: 'nv' });
  c.text(4, 0.29, 'height = 1/(b' + minus + 'a)', { cls: 'nv' });
  c.text(4, 0.36, 'shaded area = P(c < X < d)', { cls: 'hi' });
  return c.done('A flat-topped rectangular density: zero outside an interval from a to b and constant across it, with its height marked on the vertical axis as one over the width. Part of the rectangle between two values c and d is hatched as a probability.');
})();

const exponentialDistribution = (() => {
  const t = 1.5;
  const c = canvas({ id: 'tf-exponential-distribution', height: 214, x: [-0.3, 5.2], y: [0, 1.25], pad: { left: 18, bottom: 56, top: 36 } });
  c.fill((x) => exponentialPdf(x, 1), t, 5);
  c.path((x) => exponentialPdf(x, 1), { from: 0, to: 5 });
  c.axisX({ ticks: [[0, '0'], [t, 't']], name: 'time until the next event', nameGap: 42 });
  c.axisY({ name: 'f(x)' });
  c.seg(t, 0, t, exponentialPdf(t, 1), 'guide');
  c.pixelText(160, 20, `f(x) = ${lambda}e^(${minus}${lambda}x)`, { cls: 'nv big' });
  c.pixelText(236, 130, 'P(wait longer', { cls: 'hi small' });
  c.pixelText(236, 147, 'than t)', { cls: 'hi small' });
  return c.done('A curve that starts at its highest point and falls away smoothly towards the axis, the density of the time until an event. The area under it to the right of a marked time t is hatched as the chance of waiting longer than t.');
})();

const rateParameter = (() => {
  const c = canvas({ id: 'tf-rate-parameter', height: 214, x: [-0.3, 4.2], y: [0, 2.2], pad: { left: 18, bottom: 52, top: 30 } });
  c.path((x) => exponentialPdf(x, 0.5), { from: 0, to: 4, cls: 'curve-b' });
  c.path((x) => exponentialPdf(x, 1), { from: 0, to: 4 });
  c.path((x) => exponentialPdf(x, 2), { from: 0, to: 4, cls: 'curve-c' });
  c.axisX({ ticks: [[0, '0']], name: 'time until the next event', nameGap: 40 });
  c.axisY({ name: 'f(x)' });
  c.legend([{ cls: 'curve-c', text: `large ${lambda}: events often` }, { cls: 'curve', text: `middle ${lambda}` }, { cls: 'curve-b', text: `small ${lambda}: events rare` }], 130, 66);
  return c.done('Three curves of the same falling shape that start at different heights. The highest one, drawn dotted, falls away quickest, for a large rate; a solid one is in the middle; and the lowest, dashed, falls away slowest, for a small rate.');
})();

const lackOfMemory = (() => {
  const s = 1.6;
  const waitAhead = 1.4;
  const top = canvas({ id: 'tf-lack-of-memory-1', height: 188, x: [-0.2, 5.2], y: [0, 1.3], pad: { left: 40, top: 28, bottom: 56 } });
  top.fill((x) => exponentialPdf(x, 1), s, 5);
  top.path((x) => exponentialPdf(x, 1), { from: 0, to: 5 });
  top.axisX({ ticks: [[0, '0'], [s, 's'], [s + waitAhead, 's + t']], name: 'time from the start', nameGap: 46 });
  top.pixelText(160, 16, 'already waited s without an event', { cls: 'nv' });
  top.seg(s, 0, s, exponentialPdf(s, 1), 'guide');
  top.seg(s + waitAhead, 0, s + waitAhead, exponentialPdf(s + waitAhead, 1), 'guide');
  const bottom = canvas({ id: 'tf-lack-of-memory-2', height: 188, x: [-0.2, 5.2], y: [0, 1.3], pad: { left: 40, top: 28, bottom: 56 } });
  bottom.fill((x) => exponentialPdf(x, 1), 0, 3.4, { kind: 'b' });
  bottom.path((x) => exponentialPdf(x, 1), { from: 0, to: 3.4 });
  bottom.axisX({ ticks: [[0, '0'], [waitAhead, 't']], name: 'time still to wait, from s', nameGap: 46 });
  bottom.seg(waitAhead, 0, waitAhead, exponentialPdf(waitAhead, 1), 'guide');
  bottom.pixelText(160, 16, 'the wait ahead: the same curve again', { cls: 'hi' });
  return compose({
    height: 378,
    placed: [{ canvas: top }, { canvas: bottom, dy: 190 }],
    ariaLabel: 'Two copies of the same falling exponential curve. The upper one is drawn from time zero with the part after a time s hatched. The lower one starts again at s and shows the time still to wait, on the same scale with a time t marked, and it has exactly the same shape as the first, so the time already waited makes no difference.',
  });
})();

const linearCoding = (() => {
  const [scale, shift] = [2, 3];
  const c = canvas({ id: 'tf-linear-coding', height: 224, x: [-4, 9], y: [0, 0.46], pad: { left: 14, bottom: 52, top: 52 } });
  c.path((x) => normalPdf(x, 0, 1), { cls: 'curve-b' });
  c.path((x) => normalPdf(x, shift, scale), { cls: 'curve' });
  c.axisX({ ticks: [[0, 'E(X)'], [shift, 'E(aX+b)']], name: 'value', nameGap: 40 });
  c.seg(0, 0, 0, 0.4, 'guide');
  c.seg(shift, 0, shift, normalPdf(shift, shift, scale), 'guide');
  c.legend([{ cls: 'curve-b', text: 'X' }, { cls: 'curve', text: 'aX + b' }], 16, 14);
  c.arrow(0, 0.1, shift, 0.1, { cls: 'line-red' });
  c.text(-4, 0.40, 'mean moves', { cls: 'hi small', anchor: 'start' });
  c.text(-4, 0.325, 'to aE(X)+b', { cls: 'hi small', anchor: 'start' });
  c.text(8.9, 0.27, 'a stretches', { cls: 'hi small', anchor: 'end' });
  c.text(8.9, 0.205, 'the spread', { cls: 'hi small', anchor: 'end' });
  return c.done('Two bell-shaped curves. A dashed narrow one for the original variable and a solid wider one, shifted to the right, for the coded variable: a red arrow shows the whole curve moving along by the added constant, and the wider spread shows the effect of multiplying.');
})();

const linearCombination = (() => {
  const [meanX, sdX, meanY, sdY] = [2, 1, 4, 1.5];
  const [meanSum, sdSum] = [meanX + meanY, Math.sqrt(sdX ** 2 + sdY ** 2)];
  const c = canvas({ id: 'tf-linear-combination', height: 292, x: [-2, 12], y: [0, 0.46], pad: { left: 14, bottom: 76, top: 62 } });
  c.path((x) => normalPdf(x, meanX, sdX), { cls: 'curve-b' });
  c.path((x) => normalPdf(x, meanY, sdY), { cls: 'curve-c' });
  c.path((x) => normalPdf(x, meanSum, sdSum));
  c.axisX({ ticks: [[meanX, 'E(X)'], [meanY, 'E(Y)'], [meanSum, 'E(X+Y)']], name: 'value', nameGap: 42 });
  c.legend([{ cls: 'curve-b', text: 'X' }, { cls: 'curve-c', text: 'Y' }, { cls: 'curve', text: 'X + Y (independent)' }], 8, 14);
  c.pixelText(160, 284, 'means add, variances add', { cls: 'small nv' });
  return c.done('Three bell-shaped curves: a dashed one for a variable X, a dotted one centred further right for an independent variable Y, and a solid one, centred furthest right and the lowest and widest, for their sum, whose mean is the sum of the means and whose spread is greater than either.');
})();

const transformation = (() => {
  const h = (x) => x * x;
  const [x0, y0] = [2.1, h(2.1)];
  const c = canvas({ id: 'tf-transformation-of-a-random-variable', height: 258, x: [0, 3], y: [0, 9.5], pad: { left: 26, right: 14, top: 70, bottom: 52 } });
  c.axisX({ ticks: [[x0, 'x']], name: 'X', nameGap: 40 });
  c.axisY({ name: 'Y = h(X)', ticks: [[y0, 'y']] });
  c.path(h, { from: 0, to: 3 });
  c.seg(x0, 0, x0, y0, 'guide');
  c.seg(0, y0, x0, y0, 'guide');
  c.rectRegion(c.X(0) + 1, c.Y(0) - 9, c.X(x0) - c.X(0), 9, 'a');
  c.rectRegion(c.X(0) + 1, c.Y(y0), 9, c.Y(0) - c.Y(y0), 'b');
  c.dot(x0, y0);
  c.pixelText(160, 16, 'Y is at most y exactly when X is', { cls: 'nv' });
  c.pixelText(160, 37, 'at most the matching x: same probability', { cls: 'nv' });
  return c.done('A rising curve for the function that turns X into Y. A dashed line goes up from a marked x on the horizontal axis to the curve and across to the vertical axis. The stretch of the horizontal axis up to x is hatched one way and the matching stretch of the vertical axis up to y is hatched the other way, showing the two events are the same.');
})();

export const FIGS = {
  'linear-combination': linearCombination,
  'transformation-of-a-random-variable': transformation,
  'continuous-random-variable': continuousRandomVariable,
  'probability-density-function': probabilityDensityFunction,
  'mode-of-a-density': modeOfDensity,
  'cumulative-distribution-function': cumulativeDistributionFunction,
  quartile,
  percentile,
  'expectation-of-a-continuous-random-variable': expectationContinuous,
  'variance-of-a-random-variable': varianceOfRandomVariable,
  'standard-deviation-of-a-random-variable': standardDeviation,
  skewness,
  'continuous-uniform-distribution': continuousUniform,
  'exponential-distribution': exponentialDistribution,
  'rate-parameter': rateParameter,
  'lack-of-memory': lackOfMemory,
  'linear-coding': linearCoding,
};
