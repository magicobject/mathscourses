// One sample of each figure the Further Statistics library adds (src/book/fstats/figure-lib.mjs), shared by the unit
// test (test-unit/fstats-figures.test.mjs) and the browser spec (test/fstats-figures.spec.ts).
import { eventLine, barsWithMean, trialStrip, densityCurve, twoNormalCurves, comparisonBars, horizontalBars, intervalStack, pairedDots, scatterWithGuides, rankLine } from '../../src/book/fstats/figure-lib.mjs';
import { eventRows, intervalRows, sketch } from '../../src/book/fstats/diagram-lib.mjs';

// The chi-squared density with 4 degrees of freedom, written out here (the sample needs no library of its own).
const chiSquaredFour = (x) => (x <= 0 ? 0 : (x * Math.exp(-x / 2)) / 4);
const chiSquaredTwo = (x) => (x < 0 ? 0 : Math.exp(-x / 2) / 2);

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });

export const SAMPLES = {
  eventLine: () => eventLine({ length: 6, events: [0.4, 1.7, 2.1, 4.9], unitLabel: 'Time (minutes)', ...meta('el') }),
  barsWithMean: () => barsWithMean({ table: [[0, 0.1], [1, 0.3], [2, 0.4], [3, 0.2]], mark: { at: 1.7, label: 'mean 1.7' }, xlabel: 'x', ...meta('bm') }),
  trialStrip: () => trialStrip({ outcomes: ['F', 'F', 'S', '?'], ...meta('ts') }),
  densityCurve: () => densityCurve({ fn: chiSquaredFour, second: chiSquaredTwo, legend: ['4 degrees of freedom', '2 degrees of freedom'], domain: [0, 16], shade: [{ from: 9.488, to: 16 }], marks: [{ x: 9.488, label: 'critical value 9.488' }], xticks: [0, 4, 8, 12, 16], xlabel: 'Value of the statistic', ...meta('dc') }),
  twoNormalCurves: () => twoNormalCurves({ nullCurve: { mu: 0, sigma: 1 }, alternativeCurve: { mu: 2.5, sigma: 1 }, critical: 1.5, tail: 'upper', xlabel: 'Value of the statistic', xticks: [-4, -2, 0, 2, 4, 6], ...meta('tn') }),
  // the optional additions: a labelled vertical scale, a reading, a callout and a stretch of each axis
  densityCurveReading: () => densityCurve({ fn: (x) => (x < 1 || x > 3 ? NaN : x * x), domain: [0, 4], ymax: 10, xticks: [0, 1, { at: 2, text: 'c' }, 3, 4], yticks: [1, { at: 4, text: 'four' }, 9], readings: [{ x: 2 }], points: [3], callouts: [{ x: 1.2, y: 8, text: 'the curve', to: [2.5, 6.25] }], axisBands: [{ axis: 'x', from: 1, to: 2, label: 'x up to c' }, { axis: 'y', from: 1, to: 4 }], xlabel: 'x', ylabel: 'y', ...meta('dr') }),
  twoNormalDistances: () => twoNormalCurves({ nullCurve: { mu: 0, sigma: 1 }, alternativeCurve: { mu: 3, sigma: 1 }, critical: 1.75, reach: 2.6, ymax: 0.75, isCriticalMarked: false, spans: [{ from: 0, to: 1.75, y: 0.5, label: 'z_(\u03b1)' }, { from: 1.75, to: 3, y: 0.5, label: 'z_(\u03b2)' }, { from: 0, to: 3, y: 0.62, label: '\u03b4' }], callouts: [{ x: 4.4, y: 0.25, text: '\u03b1', to: [2, 0.02] }], xlabel: 'Sample mean', xticks: [{ at: 0, text: '\u03bc_0' }, { at: 1.75, text: 'c' }, { at: 3, text: '\u03bc_1' }], ...meta('td') }),
  comparisonBars: () => comparisonBars({ categories: ['0', '1', '2', '3 or more'], observed: [18, 25, 11, 6], expected: [16.2, 24.3, 13.5, 6], xlabel: 'Number of goals', ...meta('cb') }),
  horizontalBars: () => horizontalBars({ categories: ['Lectures, distinction', 'Lectures, merit', 'Online, pass'], values: [3.6, 0.4, 1.25], xlabel: 'Contribution', ...meta('hb') }),
  intervalStack: () => intervalStack({ mu: 50, intervals: [[48.1, 51.9], [49.4, 53.2], [52.3, 56.1], [46.2, 49.8]], xlabel: 'Value of the mean', ...meta('is') }),
  pairedDots: () => pairedDots({ pairs: [[12, 15], [9, 14], [16, 15]], labels: ['Before', 'After'], xlabel: 'Score', ...meta('pd') }),
  scatterWithGuides: () => scatterWithGuides({ points: [[1, 3], [2, 7], [4, 6], [5, 10]], line: [2, 1.5], meanLines: { x: 3, y: 6.5 }, meanPoint: true, residuals: true, lineOfXOnY: [-1, 0.6], lineLabels: [{ at: [5.5, 9], text: 'y on x' }], x: [0, 6, 1], y: [0, 12, 2], xlabel: 'x', ylabel: 'y', ...meta('sg') }),
  rankLine: () => rankLine({ values: [{ x: 3.5, group: 'second', rank: 3 }, { x: 6.2, group: 'first', rank: 1 }, { x: 9.8, group: 'first', rank: 4 }, { x: 4.4, group: 'second', rank: 2 }], centre: 5, labels: ['Above 5', 'Below 5'], xlabel: 'Value', ...meta('rl') }),
  // the second hatching, and the pictures of diagram-lib.mjs
  densityCurveTwoHatchings: () => densityCurve({ fn: () => 0.25, domain: [0, 4], ymax: 0.4, shade: [{ from: 0, to: 3 }], shadeOther: [{ from: 0, to: 1, isOver: true }, { from: 3, to: 4 }], xticks: [0, 1, 2, 3, 4], xlabel: 'x', ylabel: 'f(x)', ...meta('do') }),
  intervalRows: () => intervalRows({ rows: [{ lower: 2, upper: 4, centre: 3, name: '90%' }, { lower: 1, upper: 6, centre: 3.5, name: '99%' }], claim: { at: 5, label: 'claimed 5' }, from: 0, to: 10, ticks: [0, 5, 10], xlabel: 'Value of the mean', ...meta('ir') }),
  eventRows: () => eventRows({ rows: [{ name: 'Dots and rings', marks: [{ at: 1, shape: 'dot' }, { at: 3, shape: 'ring' }] }, { name: 'Diamonds and squares', marks: [{ at: 2, shape: 'diamond' }, { at: 4, shape: 'square' }] }], to: 6, ticks: [0, 2, 4, 6], xlabel: 'Time (hours)', ...meta('er') }),
  sketch: () => {
    const picture = sketch({ figure: 'sample', height: 240, ...meta('sk') });
    picture.box(40, 40, 160, 60, 'plain').box(240, 40, 160, 60, 'strong', { look: 'strong' }).box(440, 40, 200, 60, 'hatched', { look: 'hatched' });
    return picture.ring(30, 30, 380, 80).arrow(120, 116, 120, 160).bracket(240, 640, 130, 'a bracket').text(120, 190, 'an arrow').svg();
  },
};
