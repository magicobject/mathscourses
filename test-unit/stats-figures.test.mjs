// The Statistics figure library (docs/alevel-statistics-engine-design.md section 4, stage E2): every figure is drawn
// from its data, carries the data in data-* attributes, refuses bad data and an empty title or desc, and is
// deterministic (its output is pinned below, so a change to a figure's drawing is a deliberate one).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { histogram, boxPlot, cumulativeFrequency, scatter, normalCurve, distributionBars, tree, venn } from '../src/book/stats/figure-lib.mjs';
import { SAMPLES } from '../test/support/stats-figure-samples.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const numbers = (svg, name) => attrs(svg, name).map(Number);


test('the histogram plots frequency density, so each bar\'s area is its frequency, and labels the class boundaries', () => {
  const svg = SAMPLES.histogram();
  assert.deepEqual(numbers(svg, 'data-fd'), [0.5, 2.4, 0.6]);
  assert.deepEqual(numbers(svg, 'data-f'), [5, 12, 9]);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [0, 10, 15, 30]);
  const bars = [...svg.matchAll(/<rect class="bar"[^>]*width="([\d.]+)" height="([\d.]+)"/g)].map((m) => Number(m[1]) * Number(m[2]));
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
  const bars = [...svg.matchAll(/<rect class="bar"[^>]* x="([\d.]+)"[^>]* width="([\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[1]) + Number(m[2])]);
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
  histogram: '73cdbfb2c270f425',
  boxPlot: 'fa47f2c104930df0',
  cumulativeFrequency: '68d8bf0a361df75a',
  scatter: 'd99bc3db37ad16e7',
  distributionBars: 'fb2c4abb4dbe6b13',
  normalCurve: '9d1a5e9f3e03a60d',
  tree: 'bee5a7422115396c',
  venn: '75b3e11945c2b9d3',
};

test('every figure is deterministic and its output is pinned', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});
