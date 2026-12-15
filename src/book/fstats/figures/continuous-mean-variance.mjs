// Figures for the Mean and variance of a continuous random variable topic page
// (src/pages/courses/further-statistics/continuous-mean-variance.html). Each curve is drawn from the density worked on
// the page, and each marked value is computed from it, so a picture cannot disagree with the working. The descriptions
// give no number a question asks for.
import { densityCurve } from '../figure-lib.mjs';

/** Lesson 1's example: f(x) = x/2 for 0 <= x <= 2. */
export const balanceDensity = (x) => (x < 0 || x > 2 ? 0 : x / 2);
/** Its mean: the integral of x^2/2 from 0 to 2 is 8/6. */
export const BALANCE_MEAN = 4 / 3;

/** Lesson 6's worked example: a triangle rising to 1/3 at x = 1 and falling to 0 at x = 6. */
export const skewDensity = (x) => (x < 0 || x > 6 ? 0 : x <= 1 ? x / 3 : (6 - x) / 15);
/** Its mode is the peak; its median leaves half the area above it, (6 - m)^2/30 = 0.5; its mean is 7/3. */
export const SKEW_MODE = 1;
export const SKEW_MEDIAN = 6 - Math.sqrt(15);
export const SKEW_MEAN = 7 / 3;

/** Sets a mark's label to end (or start) beside its line, so two lines that are close do not run their labels together.
 * A label the library has already anchored at the start sits 8px right of its line; one anchored in the middle sits on it. */
const labelBeside = (svg, text, side) => svg.replace(
  new RegExp(`x="([\\d.]+)"( y="[\\d.]+" text-anchor=")(middle|start)(">${text}<)`),
  (_, x, attrs, anchor, rest) => {
    const lineX = Number(x) - (anchor === 'start' ? 8 : 0);
    return `x="${(lineX + (side === 'end' ? -6 : 6)).toFixed(1)}"${attrs}${side}${rest}`;
  },
);

export const FIGURES = {
  // ---- lesson 1: the mean as the balance point of a density ----
  'continuous-mean-variance-balance': () => densityCurve({
    fn: balanceDensity,
    domain: [0, 2],
    marks: [{ x: BALANCE_MEAN, label: 'mean' }],
    xticks: [0, 0.5, 1, 1.5, 2],
    xlabel: 'x',
    ylabel: 'f(x)',
    id: 'continuous-mean-variance-balance',
    title: 'A density that rises in a straight line, with its mean marked as the balance point',
    desc: 'The density is a straight line that starts at 0 at x = 0 and rises to its greatest height at x = 2. A dashed vertical line marks the mean, the point where the shape would balance on a pin. It is to the right of the middle of the interval, because more of the area is on the right.',
  }),

  // ---- lesson 6: a skewed density with its mode, median and mean ----
  'continuous-mean-variance-skew': () => {
    const svg = densityCurve({
      fn: skewDensity,
      domain: [0, 6],
      marks: [{ x: SKEW_MODE, label: 'mode' }, { x: SKEW_MEDIAN, label: 'median' }, { x: SKEW_MEAN, label: 'mean' }],
      xticks: [0, 1, 2, 3, 4, 5, 6],
      xlabel: 'x',
      ylabel: 'f(x)',
      id: 'continuous-mean-variance-skew',
      title: 'A skewed density with its mode, median and mean marked',
      desc: 'The density rises in a straight line from 0 at x = 0 to its highest point at x = 1, then falls in a straight line, more slowly, to 0 at x = 6, so it has a long tail on the right. Three dashed vertical lines are marked. The mode is at the highest point. The median and the mean are to its right, close together, with the mean the furthest from the peak.',
    });
    return labelBeside(labelBeside(labelBeside(svg, 'mode', 'end'), 'median', 'end'), 'mean', 'start');
  },
};
