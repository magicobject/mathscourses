// Glossary pictures for the correlation and regression terms of Further Statistics. { '<term id>': '<svg ...>' }.
// Scatter data are fixed lists or built from a seeded generator, so every build draws the same picture. The correlation
// pictures are built to hit their stated r EXACTLY (the noise is made uncorrelated with x before it is mixed in), and
// each caption is the correlation recomputed from the points drawn. The regression line, its residuals and the mean
// point are computed by least squares (maths.mjs), never placed by eye.
import { canvas, compose, seededRandom, SYM } from './draw.mjs';
import { correlation, leastSquares } from './maths.mjs';

const { minus } = SYM;
const meanX = `x${SYM.bar}`;
const meanY = `y${SYM.bar}`;

// ---------- the product moment correlation coefficient: six scatter diagrams ----------
const dotProduct = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const unitVector = (values) => values.map((value) => value / Math.sqrt(dotProduct(values, values)));

/** Twelve points, centred and scaled to variance 1 in both directions, whose sample correlation is exactly `target`. */
function pointsWithCorrelation(target, seed, count = 12) {
  const random = seededRandom(seed);
  const xs = Array.from({ length: count }, (_, i) => i - (count - 1) / 2);
  const noise = Array.from({ length: count }, () => random() - 0.5);
  const noiseMean = noise.reduce((a, b) => a + b, 0) / count;
  const alongX = dotProduct(noise, xs) / dotProduct(xs, xs);
  const unrelated = noise.map((value, i) => value - noiseMean - alongX * xs[i]);
  const [ux, uz] = [unitVector(xs), unitVector(unrelated)];
  const scale = Math.sqrt(count);
  return ux.map((a, i) => [a * scale, (target * a + Math.sqrt(1 - target * target) * uz[i]) * scale]);
}
/** The same points on a U: y is x squared, centred and scaled, so the correlation is exactly 0 yet there is a pattern. */
function uShapedPoints(count = 12) {
  const xs = Array.from({ length: count }, (_, i) => i - (count - 1) / 2);
  const squares = xs.map((x) => x * x);
  const squareMean = squares.reduce((a, b) => a + b, 0) / count;
  const [ux, uy] = [unitVector(xs), unitVector(squares.map((v) => v - squareMean))];
  const scale = Math.sqrt(count);
  return ux.map((a, i) => [a * scale, uy[i] * scale]);
}
const signed = (value) => (value < -0.005 ? minus : '') + Math.abs(value).toFixed(2);

function correlationPanel({ id, points, words }) {
  const c = canvas({ id, width: 104, height: 124, x: [-2.6, 2.6], y: [-2.6, 2.6], pad: { left: 6, right: 6, top: 6, bottom: 40 } });
  c.seg(-2.6, 0, 2.6, 0, 'guide');
  c.seg(0, -2.6, 0, 2.6, 'guide');
  for (const [x, y] of points) c.dot(x, y, { size: 2.9 });
  c.pixelText(52, 98, `r = ${signed(correlation(points))}`, { cls: 'small nv' });
  c.pixelText(52, 116, words, { cls: 'small' });
  return c;
}
const productMomentCorrelation = compose({
  height: 250,
  placed: [
    { canvas: correlationPanel({ id: 'tf-pmcc-1', points: pointsWithCorrelation(0.95, 11), words: 'strongly up' }) },
    { canvas: correlationPanel({ id: 'tf-pmcc-2', points: pointsWithCorrelation(0.55, 12), words: 'weakly up' }), dx: 108 },
    { canvas: correlationPanel({ id: 'tf-pmcc-3', points: pointsWithCorrelation(0, 13), words: 'no pattern' }), dx: 216 },
    { canvas: correlationPanel({ id: 'tf-pmcc-4', points: pointsWithCorrelation(-0.55, 14), words: 'weakly down' }), dy: 126 },
    { canvas: correlationPanel({ id: 'tf-pmcc-5', points: pointsWithCorrelation(-0.95, 15), words: 'strongly down' }), dx: 108, dy: 126 },
    { canvas: correlationPanel({ id: 'tf-pmcc-6', points: uShapedPoints(), words: 'U-shaped' }), dx: 216, dy: 126 },
  ],
  ariaLabel: 'Six small scatter diagrams in two rows of three, each with its correlation coefficient written beneath it. The first two slope upwards, strongly and weakly; the third is a shapeless cloud; the fourth and fifth slope downwards, weakly and strongly; and the sixth forms a clear U shape yet has a coefficient of zero because the pattern is not a straight line.',
});

// ---------- one set of points for the regression pictures ----------
const DATA = [[1, 2.2], [2, 4.0], [3, 4.4], [4, 4.2], [5, 7.0], [6, 5.4], [7, 8.9], [8, 6.8], [9, 9.9]];
const FIT = leastSquares(DATA);
const lineAt = (x) => FIT.intercept + FIT.slope * x;
const residualOf = ([x, y]) => y - lineAt(x);

function scatterCanvas({ id, height = 224, top = 50, bottom = 44 }) {
  const c = canvas({ id, height, x: [0, 10.4], y: [0, 11.5], pad: { left: 14, right: 14, top, bottom } });
  c.axisX({ ticks: [] });
  c.axisY({});
  return c;
}

const leastSquaresRegressionLine = (() => {
  const c = scatterCanvas({ id: 'tf-least-squares-regression-line', height: 250, bottom: 58 });
  for (const point of DATA) c.seg(point[0], point[1], point[0], lineAt(point[0]), 'guide-red');
  c.path(lineAt, { from: 0.3, to: 10, cls: 'curve', samples: 2 });
  for (const [x, y] of DATA) c.dot(x, y, { size: 4 });
  c.legend([{ cls: 'curve', text: 'least squares line' }, { cls: 'guide-red', text: 'residuals (vertical gaps)' }], 14, 14);
  c.pixelText(160, 232, 'the line that makes the squared gaps smallest', { cls: 'small nv' });
  return c.done('A scatter diagram of nine points rising from left to right with a straight line drawn through the middle of them. A short dashed red vertical segment joins each point to the line.');
})();

const residual = (() => {
  const c = scatterCanvas({ id: 'tf-residual', height: 254, bottom: 56 });
  const above = DATA.reduce((best, point) => (residualOf(point) > residualOf(best) ? point : best));
  const below = DATA.reduce((best, point) => (residualOf(point) < residualOf(best) ? point : best));
  c.path(lineAt, { from: 0.3, to: 10, cls: 'curve', samples: 2 });
  for (const point of DATA) c.dot(point[0], point[1], { size: 3.4 });
  for (const point of [above, below]) {
    c.seg(point[0], point[1], point[0], lineAt(point[0]), 'guide-red');
    c.dot(point[0], lineAt(point[0]), { open: true, size: 4.2 });
  }
  c.text(above[0] - 0.3, (above[1] + lineAt(above[0])) / 2, '+', { cls: 'hi big', dy: 5, anchor: 'end' });
  c.text(below[0] + 0.3, (below[1] + lineAt(below[0])) / 2, minus, { cls: 'hi big', dy: 5, anchor: 'start' });
  c.pixelText(160, 226, '+ point above the line: residual positive', { cls: 'hi small' });
  c.pixelText(160, 244, `${minus} point below the line: residual negative`, { cls: 'hi small' });
  c.pixelText(160, 16, 'residual = observed y minus the', { cls: 'nv' });
  c.pixelText(160, 37, 'value the line predicts (open dot)', { cls: 'nv' });
  return c.done('A scatter diagram with a straight line through its points. Two of the points have a dashed red vertical segment down or up to an open dot on the line, the value the line predicts there. The point above the line has a positive residual and the point below it a negative one.');
})();

const residualSumOfSquares = (() => {
  const c = scatterCanvas({ id: 'tf-residual-sum-of-squares', height: 272, top: 72, bottom: 58 });
  for (const point of DATA) {
    const side = Math.abs(c.Y(point[1]) - c.Y(lineAt(point[0])));
    const topEdge = Math.min(c.Y(point[1]), c.Y(lineAt(point[0])));
    c.rectRegion(c.X(point[0]), topEdge, side, side, 'a', { outline: true });
  }
  c.path(lineAt, { from: 0.3, to: 10, cls: 'curve', samples: 2 });
  for (const [x, y] of DATA) c.dot(x, y, { size: 3.6 });
  c.pixelText(160, 16, 'a square on every residual:', { cls: 'nv' });
  c.pixelText(160, 37, 'the least squares line makes', { cls: 'nv' });
  c.pixelText(160, 58, 'their total area smallest', { cls: 'nv' });
  return c.done('A scatter diagram with a straight line through the points and a hatched square drawn on each vertical gap between a point and the line, whose side is the length of the gap. The total area of the squares is the residual sum of squares.');
})();

function variablesPicture({ id, focus }) {
  const c = canvas({ id, height: 244, x: [0, 10.4], y: [0, 11], pad: { left: 20, right: 14, top: 74, bottom: 50 } });
  c.axisX({ ticks: [], name: focus === 'explanatory' ? 'goes on the horizontal axis' : 'x', nameGap: 28 });
  c.axisY({ name: focus === 'explanatory' ? '' : 'goes on the vertical axis' });
  for (const [x, y] of DATA) c.dot(x, y, { size: 3.4 });
  c.path(lineAt, { from: 0.3, to: 10, cls: 'curve-b', samples: 2 });
  c.pixelText(160, 16, focus === 'explanatory' ? 'explanatory variable (x)' : 'response variable (y)', { cls: 'hi big' });
  c.pixelText(160, 37, focus === 'explanatory' ? 'set or chosen, or thought to affect y' : 'measured, to see how it responds to x', { cls: 'small nv' });
  return c;
}
const explanatoryVariable = variablesPicture({ id: 'tf-explanatory-variable', focus: 'explanatory' })
  .done('A scatter diagram with a dashed line through its points. The horizontal axis is labelled explanatory variable: the one that is set or chosen, or thought to cause the change in the vertical variable, the response.');
const responseVariable = variablesPicture({ id: 'tf-response-variable', focus: 'response' })
  .done('A scatter diagram with a dashed line through its points. The vertical axis is labelled response variable: the one that is measured to see how it responds to the variable on the horizontal axis.');

function predictionPicture({ id, outside, ariaLabel }) {
  const c = canvas({ id, height: 246, x: [0, 14], y: [0, 12], pad: { left: 14, right: 14, top: 56, bottom: 62 } });
  const [low, high] = [DATA[0][0] + 1.5, DATA[DATA.length - 1][0] + 1.5];
  const shifted = DATA.map(([x, y]) => [x + 1.5, y]);
  const fit = leastSquares(shifted);
  const predict = (x) => fit.intercept + fit.slope * x;
  c.raw(`<rect class="tf-wash" x="${c.X(low).toFixed(1)}" y="${c.Y(12).toFixed(1)}" width="${(c.X(high) - c.X(low)).toFixed(1)}" height="${(c.Y(0) - c.Y(12)).toFixed(1)}"/>`);
  c.axisX({ ticks: [], name: 'explanatory variable', nameGap: 26 });
  c.axisY({});
  c.path(predict, { from: low - 0.4, to: high + 0.4, cls: 'curve', samples: 2 });
  if (outside) c.path(predict, { from: high + 0.4, to: 13.6, cls: 'curve-b', samples: 2 });
  for (const [x, y] of shifted) c.dot(x, y, { size: 3.6 });
  c.arrow(low, 10.3, high, 10.3, { both: true, cls: 'line' });
  c.text((low + high) / 2, 10.3, 'range of the data', { cls: 'small nv', dy: -10 });
  const at = outside ? 12.3 : 7.5;
  c.dot(at, predict(at), { open: outside, size: 5 });
  c.seg(at, 0, at, predict(at), 'guide');
  c.pixelText(160, 16, outside ? 'outside the range of the data:' : 'inside the range of the data:', { cls: 'hi' });
  c.pixelText(160, 37, outside ? 'extrapolation, not to be trusted' : 'interpolation, usually reliable', { cls: 'hi' });
  return c.done(ariaLabel);
}
const interpolation = predictionPicture({
  id: 'tf-interpolation', outside: false,
  ariaLabel: 'A scatter diagram with a regression line and a shaded band marking the range of the data. A prediction is made at a point on the line that lies inside the band, with a dashed line dropping from it to the horizontal axis.',
});
const extrapolation = predictionPicture({
  id: 'tf-extrapolation', outside: true,
  ariaLabel: 'A scatter diagram with a regression line and a shaded band marking the range of the data. The line is continued as a dashed line beyond the data and a prediction is made at an open dot on it, outside the band, with a dashed line dropping from it to the horizontal axis.',
});

const sumsOfSquaresAndProducts = (() => {
  const points = [[1.2, 1.6], [2.1, 3.3], [3, 2.4], [4.2, 4.1], [5.1, 5.6], [6.2, 4.8], [7.1, 7.4], [8, 6.9]];
  const { meanX: mx, meanY: my } = leastSquares(points);
  const c = canvas({ id: 'tf-sums-of-squares-and-products', height: 290, x: [0, 9.2], y: [0, 9.2], pad: { left: 28, right: 14, top: 58, bottom: 54 } });
  const marked = points[6];
  c.rectRegion(c.X(mx), c.Y(marked[1]), c.X(marked[0]) - c.X(mx), c.Y(my) - c.Y(marked[1]), 'a', { outline: false });
  c.seg(mx, 0, mx, 9.2, 'guide');
  c.seg(0, my, 9.2, my, 'guide');
  c.axisX({ ticks: [[mx, meanX]], nameGap: 30 });
  c.axisY({ ticks: [[my, meanY]] });
  for (const [x, y] of points) c.dot(x, y, { size: 3.8 });
  c.text(8.6, 9.0, '+', { cls: 'big nv' });
  c.text(0.6, 0.5, '+', { cls: 'big nv' });
  c.text(0.6, 9.0, minus, { cls: 'big hi' });
  c.text(8.6, 0.5, minus, { cls: 'big hi' });
  c.pixelText(160, 16, 'each point gives a product of its two gaps', { cls: 'nv' });
  c.pixelText(160, 37, 'from the means: a plus, or a minus', { cls: 'nv' });
  c.pixelText(160, 282, 'Sxy adds these products up', { cls: 'small' });
  return c.done('A scatter diagram of eight points rising to the right, divided into four quarters by a dashed vertical line at the mean of x and a dashed horizontal line at the mean of y. A plus sign marks the top-right and bottom-left quarters and a minus sign the other two; one point has a hatched rectangle between it and the crossing point, whose sides are its two gaps.');
})();

export const FIGS = {
  'product-moment-correlation-coefficient': productMomentCorrelation,
  'least-squares-regression-line': leastSquaresRegressionLine,
  residual,
  'residual-sum-of-squares': residualSumOfSquares,
  'explanatory-variable': explanatoryVariable,
  'response-variable': responseVariable,
  interpolation,
  extrapolation,
  'sums-of-squares-and-products': sumsOfSquaresAndProducts,
};
