// The densities the glossary pictures draw, written from their formulas. Probabilities of the discrete models and the
// tail areas come from scripts/fstats-distributions.mjs (the same library that makes the statistical tables); the
// densities below are tested against numerical integration in test-unit/fstats-term-figures.test.mjs.
import { logGamma, normalCdf, normalUpper } from '../../../../scripts/fstats-distributions.mjs';

export { normalCdf, normalUpper };
export { poissonPmf, binomialPmf, geometricPmf, negativeBinomialPmf, chiSquaredUpper, tUpper, fUpper, chiSquaredCdf, tCdf, fCdf } from '../../../../scripts/fstats-distributions.mjs';

export const normalPdf = (x, mean = 0, sd = 1) => Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
export const exponentialPdf = (x, rate) => (x < 0 ? 0 : rate * Math.exp(-rate * x));
export const gammaPdf = (x, shape, rate) => (x <= 0 ? 0 : Math.exp(shape * Math.log(rate) + (shape - 1) * Math.log(x) - rate * x - logGamma(shape)));
export const chiSquaredPdf = (x, nu) => gammaPdf(x, nu / 2, 0.5);
export const tPdf = (t, nu) => Math.exp(logGamma((nu + 1) / 2) - logGamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) - ((nu + 1) / 2) * Math.log(1 + (t * t) / nu));
export const fPdf = (x, d1, d2) => (x <= 0 ? 0 : Math.exp(0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) - Math.log(x) - (logGamma(d1 / 2) + logGamma(d2 / 2) - logGamma((d1 + d2) / 2))));
/** The density of Beta(a, b) on 0 to 1. */
export const betaPdf = (x, a, b) => (x <= 0 || x >= 1 ? 0 : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + logGamma(a + b) - logGamma(a) - logGamma(b)));

/** The value x in [lo, hi] where the increasing function `cdf` reaches `target` (bisection). */
export function inverse(cdf, target, lo, hi) {
  let [a, b] = [lo, hi];
  for (let i = 0; i < 80; i += 1) { const mid = (a + b) / 2; if (cdf(mid) < target) a = mid; else b = mid; }
  return (a + b) / 2;
}

/** The area under fn between a and b (Simpson's rule). */
export function integrate(fn, a, b, steps = 2000) {
  const step = (b - a) / steps;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < steps; i += 1) sum += fn(a + i * step) * (i % 2 ? 4 : 2);
  return (sum * step) / 3;
}

/** The sample correlation coefficient of paired values. */
export function correlation(points) {
  const n = points.length;
  const mx = points.reduce((s, p) => s + p[0], 0) / n;
  const my = points.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0; let sxx = 0; let syy = 0;
  for (const [px, py] of points) { sxy += (px - mx) * (py - my); sxx += (px - mx) ** 2; syy += (py - my) ** 2; }
  return sxy / Math.sqrt(sxx * syy);
}

/** The least squares line y = a + bx through the points. */
export function leastSquares(points) {
  const n = points.length;
  const mx = points.reduce((s, p) => s + p[0], 0) / n;
  const my = points.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0; let sxx = 0;
  for (const [px, py] of points) { sxy += (px - mx) * (py - my); sxx += (px - mx) ** 2; }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, meanX: mx, meanY: my };
}
