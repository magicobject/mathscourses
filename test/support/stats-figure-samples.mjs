// One sample of each Statistics figure (src/book/stats/figure-lib.mjs), shared by the unit test
// (test-unit/stats-figures.test.mjs: data, refusals, pinned output) and the browser spec (test/stats-figures.spec.ts:
// axe, light and dark, at 320px), so the figures are checked in a page before any topic uses them.
import { histogram, boxPlot, cumulativeFrequency, scatter, distributionBars, normalCurve, tree, venn, populationGrid } from '../../src/book/stats/figure-lib.mjs';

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
  distributionBarsHighlight: () => distributionBars({ table: [[0, 0.1], [1, 0.3], [2, 0.4], [3, 0.2]], highlight: [0, 1], xlabel: 'x', ...meta('dh') }),
  populationGrid: () => populationGrid({ count: 40, columns: 10, chosen: [7, 18, 26, 33], ...meta('pg') }),
  populationGridStrata: () => populationGrid({ count: 40, columns: 10, chosen: [3, 12, 25, 31, 38], groups: [{ label: 'Year 12', kind: 'stratum', from: 1, to: 20 }, { label: 'Year 13', kind: 'stratum', from: 21, to: 40 }], ...meta('ps') }),
  populationGridClusters: () => populationGrid({ count: 24, columns: 6, chosen: [4, 5, 6, 10, 11, 12], groups: [{ label: 'Cluster A', kind: 'cluster', from: 1, to: 9 }, { label: 'Cluster B', kind: 'cluster', from: 4, to: 12 }, { label: 'Cluster C', kind: 'cluster', from: 13, to: 21 }, { label: 'Cluster D', kind: 'cluster', from: 16, to: 24 }], ...meta('pc') }),
};
