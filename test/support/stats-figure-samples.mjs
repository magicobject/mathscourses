// One sample of each Statistics figure (src/book/stats/figure-lib.mjs), shared by the unit test
// (test-unit/stats-figures.test.mjs: data, refusals, pinned output) and the browser spec (test/stats-figures.spec.ts:
// axe, light and dark, at 320px), so the figures are checked in a page before any topic uses them.
import { histogram, boxPlot, cumulativeFrequency, scatter, distributionBars, normalCurve, tree, venn } from '../../src/book/stats/figure-lib.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });

export const SAMPLES = {
  histogram: () => histogram({ classes: [[0, 10, 5], [10, 15, 12], [15, 30, 9]], xlabel: 'Time (minutes)', ...meta('h') }),
  boxPlot: () => boxPlot({ min: 12, q1: 18, median: 23, q3: 27, max: 35, outliers: [4, 48], scale: { from: 0, to: 50, step: 10 }, xlabel: 'Mass (grams)', ...meta('b') }),
  cumulativeFrequency: () => cumulativeFrequency({ points: [[20, 0], [30, 8], [40, 26], [50, 34], [60, 40]], xlabel: 'Height (cm)', ...meta('c') }),
  scatter: () => scatter({ points: [[1, 3], [2, 4.5], [4, 7]], line: [1.6, 1.4], x: [0, 5, 1], y: [0, 8, 2], xlabel: 'x', ylabel: 'y', ...meta('s') }),
  distributionBars: () => distributionBars({ table: [[0, 0.2], [1, 0.5], [2, 0.3]], xlabel: 'x', ...meta('d') }),
  normalCurve: () => normalCurve({ mu: 50, sigma: 4, shade: [{ from: 54 }], inflection: true, xlabel: 'Mass (grams)', ...meta('n') }),
  tree: () => tree({ first: [{ label: 'R', p: 0.3 }, { label: 'not R', p: 0.7 }], second: [[{ label: 'L', p: 0.4 }, { label: 'not L', p: 0.6 }], [{ label: 'L', p: 0.1 }, { label: 'not L', p: 0.9, text: '?' }]], ...meta('t') }),
  venn: () => venn({ labels: ['A', 'B'], regions: { onlyA: 12, both: 5, onlyB: { text: 'x', value: 'unknown' }, neither: 3 }, ...meta('v') }),
};
