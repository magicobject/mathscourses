// The Statistics figure library (docs/alevel-statistics-engine-design.md section 4, stage E2): every figure is drawn
// from its data, carries the data in data-* attributes, refuses bad data and an empty title or desc, and is
// deterministic (its output is pinned below, so a change to a figure's drawing is a deliberate one).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { histogram, boxPlot, cumulativeFrequency, scatter, normalCurve, distributionBars, tree, venn, populationGrid, HATCH_FILL, HATCH_STROKE } from '../src/book/stats/figure-lib.mjs';
import { SAMPLES } from '../test/support/stats-figure-samples.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const numbers = (svg, name) => attrs(svg, name).map(Number);


test('the histogram plots frequency density, so each bar\'s area is its frequency, and labels the class boundaries', () => {
  const svg = SAMPLES.histogram();
  assert.deepEqual(numbers(svg, 'data-fd'), [0.5, 2.4, 0.6]);
  assert.deepEqual(numbers(svg, 'data-f'), [5, 12, 9]);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [0, 10, 15, 30]);
  const bars = [...svg.matchAll(/<rect class="stat-bar"[^>]*width="([\d.]+)" height="([\d.]+)"/g)].map((m) => Number(m[1]) * Number(m[2]));
  assert.ok(Math.abs(bars[0] / 5 - bars[1] / 12) < 0.5 && Math.abs(bars[1] / 12 - bars[2] / 9) < 0.5, 'area is proportional to frequency');
  assert.match(svg, /data-axis="x"[^>]*>Time \(minutes\)</);
  assert.match(svg, /data-axis="y"[^>]*>Frequency density</);
  assert.doesNotMatch(svg, />O</, 'no origin "O"');
  assert.throws(() => histogram({ classes: [[0, 10, 5], [8, 15, 2]], xlabel: 'x', ...meta('h') }), /overlaps/);
  assert.throws(() => histogram({ classes: [[10, 10, 5]], xlabel: 'x', ...meta('h') }), /upper bound/);
});

test('a scale that does not start at 0 shows an axis break', () => {
  assert.match(histogram({ classes: [[150, 160, 4], [160, 180, 10]], xlabel: 'Height (cm)', ...meta('h') }), /data-break="x"/);
  assert.doesNotMatch(SAMPLES.histogram(), /data-break/);
});

test('the box plot carries its five values and its outliers, and refuses values out of order', () => {
  const svg = SAMPLES.boxPlot();
  assert.deepEqual(['data-min', 'data-q1', 'data-median', 'data-q3', 'data-max'].map((name) => numbers(svg, name)[0]), [12, 18, 23, 27, 35]);
  assert.deepEqual(numbers(svg, 'data-value'), [4, 48]);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [0, 10, 20, 30, 40, 50]);
  assert.throws(() => boxPlot({ min: 12, q1: 20, median: 18, q3: 27, max: 35, scale: { from: 0, to: 50, step: 10 }, xlabel: 'x', ...meta('b') }), /in order/);
  assert.throws(() => boxPlot({ min: 12, q1: 18, median: 23, q3: 27, max: 35, outliers: [20], scale: { from: 0, to: 50, step: 10 }, xlabel: 'x', ...meta('b') }), /between the whisker ends/);
  assert.throws(() => boxPlot({ min: 12, q1: 18, median: 23, q3: 27, max: 35, scale: { from: 20, to: 50, step: 10 }, xlabel: 'x', ...meta('b') }), /cover every value/);
});

test('the cumulative frequency graph plots each point and never falls', () => {
  const svg = SAMPLES.cumulativeFrequency();
  assert.deepEqual(numbers(svg, 'data-cf'), [0, 8, 26, 34, 40]);
  assert.throws(() => cumulativeFrequency({ points: [[20, 0], [30, 8], [40, 6]], xlabel: 'x', ...meta('c') }), /never fall/);
});

test('the scatter diagram plots each point and a given line only', () => {
  const svg = SAMPLES.scatter();
  assert.deepEqual(numbers(svg, 'data-x'), [1, 2, 4]);
  assert.deepEqual(numbers(svg, 'data-y'), [3, 4.5, 7]);
  assert.deepEqual([numbers(svg, 'data-line-a')[0], numbers(svg, 'data-line-b')[0]], [1.6, 1.4]);
  assert.doesNotMatch(scatter({ points: [[1, 1]], x: [0, 5, 1], y: [0, 5, 1], xlabel: 'x', ylabel: 'y', ...meta('s') }), /given-line/);
  assert.throws(() => scatter({ points: [[9, 1]], x: [0, 5, 1], y: [0, 5, 1], xlabel: 'x', ylabel: 'y', ...meta('s') }), /outside the axes/);
});

test('distribution bars are visibly separate, and the probabilities must add up to 1', () => {
  const svg = SAMPLES.distributionBars();
  assert.deepEqual(numbers(svg, 'data-p'), [0.2, 0.5, 0.3]);
  const bars = [...svg.matchAll(/<rect class="stat-bar"[^>]* x="([\d.]+)"[^>]* width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[1]) + Number(m[2])]);
  for (let i = 1; i < bars.length; i += 1) assert.ok(bars[i][0] - bars[i - 1][1] > 40, 'a clear gap between bars');
  assert.throws(() => distributionBars({ table: [[0, 0.2], [1, 0.5]], xlabel: 'x', ...meta('d') }), /add up to 0.7/);
});

test('the normal curve is hatched where shaded, has ticks at mu plus or minus whole sigmas, and marks its points of inflection', () => {
  const svg = SAMPLES.normalCurve();
  assert.deepEqual(numbers(svg, 'data-tick-x'), [38, 42, 46, 50, 54, 58, 62]);
  assert.match(svg, /class="shade-hatch" fill="url\(#n-hatch\)"/);
  assert.match(svg, /<pattern id="n-hatch"/);
  assert.deepEqual(numbers(svg, 'data-x'), [46, 54]);
  assert.match(svg, /data-from="54" data-to="66"/);
  assert.throws(() => normalCurve({ mu: 0, sigma: 0, ...meta('n') }), /sigma must be above 0/);
});

test('the tree has at most two stages whose branches add up to 1, and may print a word for a probability', () => {
  const svg = SAMPLES.tree();
  assert.deepEqual(numbers(svg, 'data-p'), [0.3, 0.4, 0.6, 0.7, 0.1, 0.9]);
  assert.match(svg, /data-path="2.2" data-p="0.9">[\s\S]*?>\?<\/text>/);
  assert.throws(() => tree({ first: [{ label: 'R', p: 0.3 }, { label: 'B', p: 0.6 }], ...meta('t') }), /add up to 1/);
  assert.throws(() => tree({ first: [{ label: 'R', p: 0.3 }, { label: 'B', p: 0.7 }], second: [[{ label: 'R', p: 1 }]], ...meta('t') }), /one set of second-stage branches/);
});

test('the Venn diagram shows each region\'s number, or a word in its place', () => {
  const svg = SAMPLES.venn();
  assert.deepEqual(attrs(svg, 'data-region'), ['onlyA', 'both', 'onlyB', 'neither']);
  assert.deepEqual(attrs(svg, 'data-value'), ['12', '5', 'unknown', '3']);
  assert.match(svg, /data-region="onlyB"[^>]*>x</);
  assert.throws(() => venn({ regions: { onlyA: 1, both: 2, onlyB: 3 }, ...meta('v') }), /neither/);
});

// WCAG relative luminance, for the colours the figures are drawn in.
const luminanceOf = (hex) => {
  const [red, green, blue] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrastOf = (first, second) => {
  const [lighter, darker] = [luminanceOf(first), luminanceOf(second)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};
const STATS_CSS = readFileSync(join(import.meta.dirname, '..', 'public', 'css', 'book-stats.css'), 'utf8');
const cssRule = (selector) => new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\{([^}]*)\\}`).exec(STATS_CSS)?.[1] ?? '';
const PAPER = '#f8f5ee';
const WHITE = '#ffffff';
const NAVY = '#0f2440';
const STRAND_COLOURS = ['#1a5bb0', '#6a3aa2', '#1c7338', '#ad1f5c']; // st-data, st-probability, st-distributions, st-testing

test('distribution bars can highlight some values: hatched, marked with data-highlight, never colour alone', () => {
  const svg = SAMPLES.distributionBarsHighlight();
  const highlighted = [...svg.matchAll(/<rect class="bar-hatch"([^>]*)>/g)].map((m) => m[1]);
  assert.equal(highlighted.length, 2);
  assert.deepEqual(numbers(svg, 'data-x'), [0, 1, 2, 3], 'every bar still carries its value');
  for (const tag of highlighted) {
    assert.match(tag, /data-highlight="true"/);
    assert.match(tag, /fill="url\(#dh-hatch\)"/, 'the hatch pattern fills the bar');
  }
  assert.deepEqual([...svg.matchAll(/data-highlight="true" data-x="([^"]*)"/g)].map((m) => Number(m[1])), [0, 1]);
  assert.match(svg, /<pattern id="dh-hatch"/);
  assert.equal([...svg.matchAll(/<rect class="stat-bar" /g)].length, 2, 'the others are plain bars');
  assert.doesNotMatch(SAMPLES.distributionBars(), /data-highlight|hatch/, 'no highlight: the output is unchanged');
  assert.throws(() => distributionBars({ table: [[0, 0.5], [1, 0.5]], highlight: [2], xlabel: 'x', ...meta('d') }), /highlight 2 is not one of the values/);
  // The stylesheet outlines a hatched bar in the strand colour and leaves its fill to the pattern.
  const rule = cssRule('.graph-svg .bar-hatch');
  assert.match(rule, /stroke:var\(--strand,var\(--navy\)\)/);
  assert.doesNotMatch(rule, /fill/);
  // Contrast (WCAG 1.4.11, 3:1 for a graphic): the stripes on their own fill and on the paper, the outline on the paper.
  assert.ok(contrastOf(HATCH_STROKE, HATCH_FILL) >= 3, `stripes on the fill: ${contrastOf(HATCH_STROKE, HATCH_FILL).toFixed(2)}`);
  assert.ok(contrastOf(HATCH_STROKE, PAPER) >= 3, `stripes on the paper: ${contrastOf(HATCH_STROKE, PAPER).toFixed(2)}`);
  for (const strand of [...STRAND_COLOURS, NAVY]) {
    assert.ok(contrastOf(strand, PAPER) >= 3 && contrastOf(strand, HATCH_FILL) >= 3, `outline ${strand}`);
  }
});

test('the population grid numbers every unit and marks the chosen ones with a shape and a fill', () => {
  const svg = SAMPLES.populationGrid();
  assert.deepEqual(numbers(svg, 'data-unit'), Array.from({ length: 40 }, (_, i) => i + 1));
  assert.deepEqual([...svg.matchAll(/data-unit="(\d+)" data-chosen="true"/g)].map((m) => Number(m[1])), [7, 18, 26, 33]);
  assert.equal([...svg.matchAll(/data-chosen="false"/g)].length, 36);
  assert.equal([...svg.matchAll(/<circle class="unit-mark"/g)].length, 4, 'a chosen unit is ringed by a filled circle (a shape, not only a colour)');
  assert.match(svg, /data-unit="7" data-chosen="true"><rect class="unit-cell"[^>]*\/><circle class="unit-mark"[^>]*\/><text class="svg-t small unit-number on-mark"[^>]*>7</);
  assert.match(svg, /data-unit="8" data-chosen="false"><rect class="unit-cell"[^>]*\/><text class="svg-t small unit-number"[^>]*>8</);
  assert.match(svg, /data-count="40" data-columns="10"/);
  assert.doesNotMatch(svg, /data-group/);
  // Contrast: a chosen number is white on the navy mark; any other number is ink on white.
  assert.match(cssRule('.graph-svg .unit-mark'), /fill:var\(--navy\)/);
  assert.match(cssRule('.graph-svg .svg-t.on-mark'), /fill:var\(--white\)/);
  assert.ok(contrastOf(WHITE, NAVY) >= 4.5, `white on navy: ${contrastOf(WHITE, NAVY).toFixed(2)}`);
  assert.ok(contrastOf(NAVY, WHITE) >= 3 && contrastOf(NAVY, PAPER) >= 3, 'the mark stands out from the cell and the paper');
});

test('the population grid outlines strata or clusters with their labels, and refuses a bad layout', () => {
  const strata = SAMPLES.populationGridStrata();
  assert.deepEqual(attrs(strata, 'data-group'), ['Year 12', 'Year 13']);
  assert.deepEqual(attrs(strata, 'data-group-kind'), ['stratum', 'stratum']);
  assert.deepEqual([attrs(strata, 'data-from'), attrs(strata, 'data-to')], [['1', '21'], ['20', '40']]);
  assert.match(strata, /class="svg-t alt group-label"[^>]*>Year 12</);
  const clusters = SAMPLES.populationGridClusters();
  assert.deepEqual(attrs(clusters, 'data-group'), ['Cluster A', 'Cluster B', 'Cluster C', 'Cluster D']);
  assert.match(clusters, /<rect class="group-outline cluster"/, 'a cluster outline is dashed, a stratum outline solid');
  assert.match(strata, /<rect class="group-outline stratum"/);
  const grid = (extra) => () => populationGrid({ count: 20, columns: 5, ...extra, ...meta('g') });
  assert.throws(grid({ chosen: [21] }), /unit 21 is not in the population/);
  assert.throws(grid({ chosen: [3, 3] }), /unit 3 is chosen twice/);
  assert.throws(grid({ groups: [{ label: 'A', kind: 'cluster', from: 3, to: 6 }] }), /must be a rectangle/);
  assert.throws(grid({ groups: [{ label: 'A', kind: 'cluster', from: 1, to: 7 }, { label: 'B', kind: 'cluster', from: 7, to: 13 }] }), /overlap/);
  assert.throws(grid({ groups: [{ label: 'A', kind: 'team', from: 1, to: 5 }] }), /stratum or cluster/);
  assert.throws(grid({ groups: [{ label: '', kind: 'stratum', from: 1, to: 5 }] }), /needs a label/);
  assert.throws(grid({ columns: 13 }), /columns/);
  assert.throws(() => populationGrid({ count: 4, columns: 2, id: 'g', title: 'A grid', desc: '' }), /desc must not be empty/);
  assert.match(cssRule('.graph-svg .group-outline.cluster'), /stroke-dasharray/);
});

test('every figure refuses an empty title or desc, has its title and desc linked, and fits a 720-wide viewBox', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const svg = draw();
    assert.match(svg, /^<svg class="graph-svg stats-fig"/, name);
    assert.match(svg, /role="img" aria-labelledby="([a-z]+)-t \1-d"/, name);
    assert.ok(Number(/viewBox="0 0 ([\d.]+)/.exec(svg)[1]) <= 720, name);
  }
  assert.throws(() => histogram({ classes: [[0, 1, 1]], xlabel: 'x', id: 'h', title: '', desc: 'd' }), /title must not be empty/);
  assert.throws(() => venn({ regions: { onlyA: 1, both: 2, onlyB: 3, neither: 4 }, id: 'v', title: 't', desc: ' ' }), /desc must not be empty/);
});

// Pinned output: a change here is a deliberate change to how a figure is drawn. Re-pin with the value the test prints.
const PINNED = {
  histogram: '69a1ffebb1db2fba',
  boxPlot: '63b1ba32af850f53',
  cumulativeFrequency: 'e64f7c707b9f4fdf',
  scatter: 'ac177b2a717f1001',
  distributionBars: '0a964156d4ee92bf',
  normalCurve: '0d4e1a31c8a308c9',
  tree: '9d1573356b51bdb5',
  venn: '75b3e11945c2b9d3',
  distributionBarsHighlight: '57ec6efaf208d769',
  populationGrid: 'd47e6a984e3e729e',
  populationGridStrata: 'fa032326e5ce5803',
  populationGridClusters: '62eb6decf1773f92',
};

test('every figure is deterministic and its output is pinned', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});

test('distributionBars can label every other value (xTickStep), so a long axis stays readable; every bar is still drawn', () => {
  const table = Array.from({ length: 11 }, (_, x) => [x, 1 / 11]);
  const every = distributionBars({ table, xlabel: 'x', id: 'every', title: 't', desc: 'd' });
  assert.deepEqual(numbers(every, 'data-tick-x'), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'by default every value has a tick');
  const second = distributionBars({ table, xTickStep: 2, xlabel: 'x', id: 'second', title: 't', desc: 'd' });
  assert.deepEqual(numbers(second, 'data-tick-x'), [0, 2, 4, 6, 8, 10]);
  assert.equal([...second.matchAll(/<rect class="stat-bar"/g)].length, 11);
  assert.throws(() => distributionBars({ table, xTickStep: 0, xlabel: 'x', id: 'z', title: 't', desc: 'd' }), /xTickStep/);
});

test('distributionBars takes ymax, so several charts can share one vertical scale', () => {
  const chart = (table, extra = {}) => distributionBars({ table, xlabel: 'x', id: 'shared', title: 't', desc: 'd', ...extra });
  const heightAt = (svg, x) => Number(new RegExp(`data-x="${x}"[^>]* height="([\\d.]+)"`).exec(svg)[1]);
  const low = [[0, 0.2], [1, 0.2], [2, 0.2], [3, 0.2], [4, 0.2]];
  const high = [[0, 0.1], [1, 0.1], [2, 0.6], [3, 0.1], [4, 0.1]];
  const perUnit = (table, x, extra) => heightAt(chart(table, extra), x) / table[x][1];
  assert.ok(Math.abs(perUnit(low, 2) - perUnit(high, 2)) > 50, 'on their own scales, equal probabilities have different heights');
  const shared = { ymax: 0.7, yStep: 0.1 };
  assert.ok(Math.abs(perUnit(low, 2, shared) - perUnit(high, 2, shared)) < 0.1, 'on one scale they have the same height');
  assert.deepEqual(numbers(chart(low, shared), 'data-tick-y'), numbers(chart(high, shared), 'data-tick-y'));
  assert.throws(() => chart(high, { ymax: 0.5 }), /ymax 0.5 is below the tallest bar, 0.6/);
  assert.throws(() => chart(high, { ymax: Number.NaN }), /ymax/);
  assert.throws(() => chart(high, { ymax: 2 }), /above 1/);
});

test('where the numbers under an axis are staggered, every long tick has its number', async () => {
  const { readdirSync } = await import('node:fs');
  const folder = new URL('../src/book/stats/figures/', import.meta.url);
  const orphans = [];
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.mjs'))) {
    const { FIGURES: drawings = {} } = await import(new URL(file, folder));
    for (const [id, draw] of Object.entries(drawings)) {
      const svg = draw();
      const numbered = new Set([...svg.matchAll(/data-tick-x="[^"]*" x="([\d.]+)"/g)].map((found) => found[1]));
      const long = [...svg.matchAll(/<line class="tick" x1="([\d.]+)" y1="([\d.]+)" x2="\1" y2="([\d.]+)"\/>/g)].filter((found) => Math.abs(found[3] - found[2] - 44) < 0.1);
      for (const [, x] of long) if (!numbered.has(x)) orphans.push(`${id} at ${x}`);
    }
  }
  assert.deepEqual(orphans, []);
});
