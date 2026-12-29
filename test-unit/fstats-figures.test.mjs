// The Further Statistics figure library (stage E4): what it adds to the Statistics figures is drawn from its data,
// carries the data in data-* attributes, refuses bad data and an empty title or desc, and is deterministic (pinned).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as fstats from '../src/book/fstats/figure-lib.mjs';
import * as stats from '../src/book/stats/figure-lib.mjs';
import { eventLine, barsWithMean, trialStrip, densityCurve, twoNormalCurves, comparisonBars, horizontalBars, intervalStack, pairedDots, scatterWithGuides, rankLine } from '../src/book/fstats/figure-lib.mjs';
import { SAMPLES } from '../test/support/fstats-figure-samples.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const attrs = (svg, name) => [...svg.matchAll(new RegExp(`${name}="([^"]*)"`, 'g'))].map((m) => m[1]);
const numbers = (svg, name) => attrs(svg, name).map(Number);

test('the library re-exports the Statistics figures it reuses, the very same functions', () => {
  for (const name of ['distributionBars', 'normalCurve', 'scatter', 'histogram']) assert.equal(fstats[name], stats[name], name);
});

test('the event line has a mark at each event time and a tick for every whole unit', () => {
  const svg = SAMPLES.eventLine();
  assert.deepEqual(numbers(svg, 'data-at'), [0.4, 1.7, 2.1, 4.9]);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [0, 1, 2, 3, 4, 5, 6]);
  assert.match(svg, /data-events="4"/);
  assert.match(svg, /data-axis="x"[^>]*>Time \(minutes\)</);
  assert.match(svg, /<polygon class="event-mark"/, 'a shape, not only a colour');
  assert.match(eventLine({ length: 3, events: [], unitLabel: 'u', ...meta('none') }), /data-events="0"/);
  assert.throws(() => eventLine({ length: 3, events: [3.5], unitLabel: 'u', ...meta('e') }), /outside/);
  assert.throws(() => eventLine({ length: 0, events: [], unitLabel: 'u', ...meta('e') }), /length/);
  assert.deepEqual(numbers(eventLine({ length: 6, events: [], unitLabel: 'u', tickEvery: 3, ...meta('t') }), 'data-tick-x'), [0, 3, 6], 'ticks every tickEvery');
  assert.throws(() => eventLine({ length: 6, events: [], unitLabel: 'u', tickEvery: 0, ...meta('t') }), /tickEvery/);
  assert.throws(() => eventLine({ length: 3, events: [], ...meta('e') }), /unit label/);
  assert.throws(() => eventLine({ length: 3, events: [], unitLabel: 'u', id: 'e', title: ' ', desc: 'd' }), /title/);
  assert.throws(() => eventLine({ length: 3, events: [], unitLabel: 'u', id: 'e', title: 't', desc: '' }), /desc/);
});

test('barsWithMean draws every bar and a dashed line at the mark, between the right two bars', () => {
  const svg = SAMPLES.barsWithMean();
  assert.deepEqual(numbers(svg, 'data-x'), [0, 1, 2, 3]);
  assert.deepEqual(numbers(svg, 'data-mark'), [1.7]);
  const centre = (x) => {
    const [, left, width] = new RegExp(`data-x="${x}" data-p="[^"]*" x="([\\d.]+)" y="[\\d.]+" width="([\\d.]+)"`).exec(svg).map(Number);
    return left + width / 2;
  };
  const lineX = Number(/class="guide mean-mark"[^>]*x1="([\d.]+)"/.exec(svg)[1]);
  const expected = centre(1) + 0.7 * (centre(2) - centre(1));
  assert.ok(Math.abs(lineX - expected) < 0.02, `line at ${lineX}, expected ${expected}`);
  assert.match(svg, /class="svg-t small mean-label"[^>]*>mean 1\.7</);
  assert.throws(() => barsWithMean({ table: [[0, 0.5], [1, 0.5]], mark: { at: 2, label: 'm' }, xlabel: 'x', ...meta('m') }), /outside/);
  assert.throws(() => barsWithMean({ table: [[0, 0.5], [1, 0.5]], xlabel: 'x', ...meta('m') }), /mark/);
  assert.throws(() => barsWithMean({ table: [[0, 0.5], [1, 0.5]], marks: [], xlabel: 'x', ...meta('m') }), /mark/);
  assert.throws(() => barsWithMean({ table: [[0, 0.5], [1, 0.5]], marks: [{ at: 0, label: 'a' }, { at: 2, label: 'b' }], xlabel: 'x', ...meta('m') }), /outside/);
  assert.throws(() => barsWithMean({ table: [[0, 0.5], [1, 0.5]], mark: { at: 0, label: 'a' }, marks: [{ at: 1, label: 'b' }], xlabel: 'x', ...meta('m') }), /not both/);
  assert.throws(() => barsWithMean({ table: [[0, 1]], mark: { at: 0, label: 'm' }, xlabel: 'x', ...meta('m') }), /two bars/);
  assert.throws(() => barsWithMean({ table: [[0, 0.5], [1, 0.5]], mark: { at: 0.5, label: 'm' }, xlabel: 'x', id: 'm', title: '', desc: 'd' }), /title/);
});

test('the trial strip has one box per trial, in order, with its outcome, and a success box that is not only a colour', () => {
  const svg = SAMPLES.trialStrip();
  assert.deepEqual(numbers(svg, 'data-trial'), [1, 2, 3, 4]);
  assert.deepEqual(attrs(svg, 'data-outcome'), ['F', 'F', 'S', '?']);
  assert.deepEqual(numbers(svg, 'data-label'), [1, 2, 3, 4]);
  assert.match(svg, /data-trials="4"/);
  assert.equal((svg.match(/class="curve trial-success"/g) ?? []).length, 1, 'the success box has its own, thicker border');
  assert.match(svg, />S<\/text>/);
  assert.match(trialStrip({ outcomes: ['F', 'S'], labels: ['first', 'second'], ...meta('l') }), /data-label="2"[^>]*>second</);
  assert.throws(() => trialStrip({ outcomes: ['F', 'X'], ...meta('x') }), /F, S or \?/);
  assert.throws(() => trialStrip({ outcomes: [], ...meta('x') }), /1 to 12/);
  assert.throws(() => trialStrip({ outcomes: ['F'], labels: ['a', 'b'], ...meta('x') }), /one label/);
  assert.throws(() => trialStrip({ outcomes: ['F'], id: 'x', title: '', desc: 'd' }), /title/);
});

test('the density curve draws each curve in its own line style, hatches the area asked for and marks the value', () => {
  const svg = SAMPLES.densityCurve();
  assert.match(svg, /data-figure="densityCurve" data-curves="2"/);
  assert.equal((svg.match(/<path class="curve"/g) ?? []).length, 1, 'the first curve is solid');
  assert.equal((svg.match(/<path class="curve-b"/g) ?? []).length, 1, 'the second curve is dashed');
  assert.match(svg, /class="shaded-region" data-from="9.488" data-to="16"/);
  assert.match(svg, /<polygon class="shade-hatch" fill="url\(#dc-hatch\)"/, 'the area is hatched, not only coloured');
  assert.deepEqual(numbers(svg, 'data-mark'), [9.488]);
  assert.match(svg, /class="svg-t small mark-label"[^>]*>critical value 9\.488</);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [0, 4, 8, 12, 16]);
  assert.deepEqual(numbers(svg, 'data-legend'), [1, 2]);
  assert.match(svg, />4 degrees of freedom</);
  assert.match(svg, /data-axis="x"[^>]*>Value of the statistic</);
  const one = (x) => (x < 0 || x > 1 ? 0 : 1);
  assert.match(densityCurve({ fn: one, domain: [0, 1], xlabel: 'x', ...meta('u') }), /data-curves="1"/);
  assert.match(densityCurve({ fn: one, second: one, third: one, domain: [0, 1], xlabel: 'x', ...meta('u') }), /<path class="curve-c"/);
  assert.match(densityCurve({ fn: one, domain: [0, 1], xlabel: 'x', ylabel: 'f(x)', ...meta('u') }), /data-axis="y"/);
  assert.throws(() => densityCurve({ fn: one, domain: [1, 0], xlabel: 'x', ...meta('u') }), /domain/);
  assert.throws(() => densityCurve({ fn: one, domain: [0, 1], ...meta('u') }), /x-axis/);
  assert.throws(() => densityCurve({ fn: one, third: one, domain: [0, 1], xlabel: 'x', ...meta('u') }), /second curve/);
  assert.throws(() => densityCurve({ fn: one, second: one, legend: ['a'], domain: [0, 1], xlabel: 'x', ...meta('u') }), /legend/);
  assert.throws(() => densityCurve({ fn: one, domain: [0, 1], shade: [{ from: 0.5, to: 2 }], xlabel: 'x', ...meta('u') }), /outside/);
  assert.throws(() => densityCurve({ fn: one, domain: [0, 1], marks: [{ x: 3, label: 'c' }], xlabel: 'x', ...meta('u') }), /outside/);
  assert.throws(() => densityCurve({ fn: one, domain: [0, 1], marks: [{ x: 0.5 }], xlabel: 'x', ...meta('u') }), /label/);
  assert.throws(() => densityCurve({ fn: one, domain: [0, 1], xlabel: 'x', id: 'u', title: '', desc: 'd' }), /title/);
});

test('two normal curves hatch the Type I area under the first curve and the Type II area under the second, the other way', () => {
  const svg = SAMPLES.twoNormalCurves();
  assert.match(svg, /data-figure="twoNormalCurves" data-curves="2"/);
  assert.equal((svg.match(/<polygon class="shade-hatch" fill="url\(#tn-hatch\)"/g) ?? []).length, 1, 'the Type I area');
  assert.equal((svg.match(/<polygon class="shade-hatch-b" fill="url\(#tn-hatch-b\)"/g) ?? []).length, 1, 'the Type II area');
  assert.match(svg, /patternTransform="rotate\(-45\)"/, 'hatched the other way');
  assert.match(svg, /class="shaded-region" data-from="1.5" data-to="6.5"/);
  assert.match(svg, /class="shaded-region-b" data-from="-4" data-to="1.5"/);
  assert.deepEqual(numbers(svg, 'data-mark'), [1.5]);
  assert.match(svg, /data-legend="2"/);
  const lower = twoNormalCurves({ nullCurve: { mu: 10, sigma: 2 }, alternativeCurve: { mu: 6, sigma: 2 }, critical: 8, tail: 'lower', xlabel: 'x', ...meta('lo') });
  assert.match(lower, /class="shaded-region" data-from="-2" data-to="8"/, 'the lower tail is the Type I area');
  assert.match(lower, /class="shaded-region-b" data-from="8" data-to="18"/);
  const curve = { mu: 0, sigma: 1 };
  assert.throws(() => twoNormalCurves({ nullCurve: curve, alternativeCurve: curve, critical: 9, xlabel: 'x', ...meta('t') }), /outside the picture/);
  assert.throws(() => twoNormalCurves({ nullCurve: { mu: 0, sigma: 0 }, alternativeCurve: curve, critical: 1, xlabel: 'x', ...meta('t') }), /standard deviation/);
  assert.throws(() => twoNormalCurves({ nullCurve: curve, alternativeCurve: curve, critical: 1, tail: 'both', xlabel: 'x', ...meta('t') }), /tail/);
  assert.throws(() => twoNormalCurves({ nullCurve: curve, alternativeCurve: curve, critical: 1, xlabel: 'x', id: 't', title: '', desc: 'd' }), /title/);
  assert.throws(() => densityCurve({ fn: (x) => x, domain: [0, 1], shadeSecond: [{ from: 0, to: 1 }], xlabel: 'x', ...meta('u') }), /second curve/);
});

/** The pixel positions of two ticks on an axis turn a value into a pixel, so a drawn position can be checked. */
const pixelScale = (svg, axis, from, to) => {
  const at = (value) => Number(new RegExp(`data-tick-${axis}="${value}" x="([\\d.]+)" y="([\\d.]+)"`).exec(svg)[axis === 'x' ? 1 : 2]) - (axis === 'y' ? 7 : 0);
  return (value) => at(from) + ((value - from) / (to - from)) * (at(to) - at(from));
};

test('a density curve can carry a labelled vertical scale, a reading, a callout and a stretch of each axis, each where its numbers say', () => {
  const svg = SAMPLES.densityCurveReading();
  assert.deepEqual(numbers(svg, 'data-tick-y'), [1, 4, 9]);
  assert.match(svg, /data-tick-y="4"[^>]*>four</, 'a tick can be named by its text');
  assert.match(svg, /data-tick-x="2"[^>]*>c</);
  const [X, Y] = [pixelScale(svg, 'x', 0, 4), pixelScale(svg, 'y', 1, 9)];
  const dot = /data-reading-x="2" data-reading-y="4" cx="([\d.]+)" cy="([\d.]+)"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs(dot[0] - X(2)) < 0.02 && Math.abs(dot[1] - Y(4)) < 0.02, 'the dot is on the curve');
  assert.equal((svg.match(/<line class="guide"/g) ?? []).length, 2, 'a dashed line to each axis');
  const point = /data-point-x="3" data-point-y="9" cx="([\d.]+)" cy="([\d.]+)"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs(point[0] - X(3)) < 0.02 && Math.abs(point[1] - Y(9)) < 0.02);
  assert.throws(() => densityCurve({ fn: (x) => x, domain: [0, 1], points: [2], xlabel: 'x', ...meta('u') }), /point/);
  const band = /data-band="x" data-from="1" data-to="2" x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs(band[0] - X(1)) < 0.02 && Math.abs(band[2] - X(2)) < 0.02 && Math.abs(band[1] - Y(0)) < 0.02);
  assert.match(svg, /data-band-label="x"[^>]*>x up to c</);
  assert.match(svg, /data-callout-to="2.5,6.25"/);
  assert.match(svg, /data-callout="true"[^>]*>the curve</);
  // the curve is drawn only where the function has a value: from x = 1 to x = 3
  const xs = [.../<path class="curve" d="([^"]*)"/.exec(svg)[1].matchAll(/[ML]([\d.]+) /g)].map((m) => Number(m[1]));
  assert.ok(Math.min(...xs) >= X(1) - 0.02 && Math.max(...xs) <= X(3) + 0.02);
  const plain = { fn: (x) => x, domain: [0, 1], xlabel: 'x', ...meta('u') };
  assert.doesNotMatch(densityCurve(plain), /data-tick-y|data-reading|data-callout|data-band|data-span/, 'nothing is added unless asked for');
  assert.throws(() => densityCurve({ ...plain, yticks: [5] }), /height tick/);
  assert.throws(() => densityCurve({ ...plain, xticks: [{ at: 0.5 }] }), /tick/);
  assert.throws(() => densityCurve({ ...plain, readings: [{ x: 2 }] }), /reading/);
  assert.throws(() => densityCurve({ ...plain, readings: [{ x: 0.5, curve: 2 }] }), /reading/);
  assert.throws(() => densityCurve({ ...plain, axisBands: [{ axis: 'z', from: 0, to: 1 }] }), /axis band/);
  assert.throws(() => densityCurve({ ...plain, axisBands: [{ axis: 'x', from: 1, to: 0 }] }), /axis band/);
  assert.throws(() => densityCurve({ ...plain, callouts: [{ x: 0.5, y: 0.5, text: 'a', to: [4, 4] }] }), /callout/);
  assert.throws(() => densityCurve({ ...plain, callouts: [{ x: 0.5, y: 0.5, to: [0.5, 0.2] }] }), /callout/);
  assert.throws(() => densityCurve({ ...plain, spans: [{ from: 0, to: 1, y: 0.5 }] }), /label/);
  assert.throws(() => densityCurve({ ...plain, spans: [{ from: 0, to: 3, y: 0.5, label: 'd' }] }), /distance/);
});

test('two normal curves can carry labelled distances, each running between the values it names', () => {
  const svg = SAMPLES.twoNormalDistances();
  assert.deepEqual(numbers(svg, 'data-span'), [1.75, 1.25, 3], 'the two parts add up to the whole');
  const X = pixelScale(svg, 'x', 0, 3);
  const spans = [...svg.matchAll(/data-span="[^"]*" data-from="([^"]*)" data-to="([^"]*)" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  for (const [from, to, x1, x2] of spans) assert.ok(Math.abs(x1 - X(from)) < 0.02 && Math.abs(x2 - X(to)) < 0.02, `${from} to ${to}`);
  assert.equal((svg.match(/<polygon class="arrowhead"/g) ?? []).length, 6, 'an arrowhead at each end');
  assert.match(svg, /class="shaded-region" data-from="1.75" data-to="5.6"/, 'the picture runs 2.6 standard deviations beyond the means');
  assert.doesNotMatch(svg, /critical value/, 'the critical value is named by its tick');
  assert.throws(() => twoNormalCurves({ nullCurve: { mu: 0, sigma: 1 }, alternativeCurve: { mu: 3, sigma: 1 }, critical: 1.75, reach: 0, xlabel: 'x', ...meta('t') }), /reach/);
});

test('comparison bars put an observed bar beside a hatched expected bar for every category, with a key', () => {
  const svg = SAMPLES.comparisonBars();
  assert.match(svg, /data-figure="comparisonBars" data-categories="4"/);
  assert.deepEqual(numbers(svg, 'data-observed'), [18, 25, 11, 6]);
  assert.deepEqual(numbers(svg, 'data-expected'), [16.2, 24.3, 13.5, 6]);
  assert.deepEqual(numbers(svg, 'data-label'), [1, 2, 3, 4]);
  assert.match(svg, /data-label="4"[^>]*>3 or more</);
  assert.equal((svg.match(/class="bar-hatch" fill="url\(#cb-hatch\)" data-category/g) ?? []).length, 4, 'every expected bar is hatched');
  assert.match(svg, /data-key="observed"[\s\S]*>Observed<[\s\S]*data-key="expected"[\s\S]*>Expected</);
  const height = (tag) => Number(/height="([\d.]+)"/.exec(tag)[1]);
  const [observedFour, expectedFour] = [/<rect [^>]*data-category="4" data-observed[^>]*>/.exec(svg)[0], /<rect [^>]*data-category="4" data-expected[^>]*>/.exec(svg)[0]];
  assert.equal(height(observedFour), height(expectedFour), 'equal frequencies, equal bars');
  assert.throws(() => comparisonBars({ categories: ['a'], observed: [1], expected: [1], xlabel: 'x', ...meta('c') }), /2 to 10/);
  assert.throws(() => comparisonBars({ categories: ['a', 'b'], observed: [1], expected: [1, 2], xlabel: 'x', ...meta('c') }), /one observed/);
  assert.throws(() => comparisonBars({ categories: ['a', 'b'], observed: [1, -2], expected: [1, 2], xlabel: 'x', ...meta('c') }), /frequency/);
  assert.throws(() => comparisonBars({ categories: ['a', 'b'], observed: [1, 2], expected: [1, 2], ...meta('c') }), /x-axis/);
  assert.throws(() => comparisonBars({ categories: ['a', 'b'], observed: [1, 2], expected: [1, 2], xlabel: 'x', id: 'c', title: 't', desc: ' ' }), /desc/);
});

test('horizontal bars draw one bar per category, its length the value on the axis, with the name to its left', () => {
  const svg = SAMPLES.horizontalBars();
  assert.match(svg, /data-figure="horizontalBars" data-categories="3"/);
  assert.deepEqual(numbers(svg, 'data-value'), [3.6, 0.4, 1.25]);
  assert.deepEqual(numbers(svg, 'data-tick-x'), [0, 1, 2, 3, 4]);
  // each bar ends where its value sits on the axis, read back from two ticks
  const tickX = (value) => Number(new RegExp(`data-tick-x="${value}" x="([\\d.]+)"`).exec(svg)[1]);
  const perUnit = tickX(4) - tickX(3);
  for (const [i, value] of [3.6, 0.4, 1.25].entries()) {
    const bar = new RegExp(`data-category="${i + 1}" data-value="[\\d.]+" x="([\\d.]+)" y="([\\d.]+)" width="([\\d.]+)"`).exec(svg).slice(1).map(Number);
    assert.equal(bar[0], tickX(0), 'every bar starts at 0');
    assert.ok(Math.abs(bar[2] - value * perUnit) < 0.02, `bar ${i + 1} is ${value} long`);
  }
  // the first category is at the top, and each name is to the left of the bars
  const tops = [1, 2, 3].map((i) => Number(new RegExp(`data-category="${i}"[^>]* y="([\\d.]+)"`).exec(svg)[1]));
  assert.deepEqual([...tops].sort((a, b) => a - b), tops);
  assert.match(svg, /data-label="1" x="[\d.]+"[^>]*text-anchor="end">Lectures, distinction</);
  assert.ok(Number(/data-label="1" x="([\d.]+)"/.exec(svg)[1]) < tickX(0));
  assert.match(svg, /data-axis="x"[^>]*>Contribution</);
  assert.throws(() => horizontalBars({ categories: ['a'], values: [1], xlabel: 'x', ...meta('h') }), /2 to 12/);
  assert.throws(() => horizontalBars({ categories: ['a', 'b'], values: [1], xlabel: 'x', ...meta('h') }), /one value/);
  assert.throws(() => horizontalBars({ categories: ['a', 'b'], values: [1, -1], xlabel: 'x', ...meta('h') }), /0 or more/);
  assert.throws(() => horizontalBars({ categories: ['a', 'b'], values: [0, 0], xlabel: 'x', ...meta('h') }), /every value is 0/);
  assert.throws(() => horizontalBars({ categories: ['a', 'b'], values: [1, 2], ...meta('h') }), /x-axis/);
  assert.throws(() => horizontalBars({ categories: ['a', 'b'], values: [1, 2], xlabel: 'x', id: 'h', title: 't', desc: ' ' }), /desc/);
});

test('scatterWithGuides adds mean lines, the mean point, residuals to the given line and a line of x on y, each where its numbers say', () => {
  const svg = SAMPLES.scatterWithGuides();
  assert.match(svg, /data-figure="scatterWithGuides"/);
  assert.deepEqual(numbers(svg, 'data-mean-x'), [3]);
  assert.deepEqual(numbers(svg, 'data-mean-y'), [6.5]);
  assert.match(svg, /data-mean-point="3,6.5"/);
  assert.match(svg, />mean of x = 3</);
  assert.match(svg, />mean of y = 6.5</);
  // each residual is the point's y minus the line 2 + 1.5x, and runs from the point to the line
  assert.deepEqual(numbers(svg, 'data-residual'), [-0.5, 2, -2, 0.5]);
  const pixel = (attribute, value) => Number(new RegExp(`data-tick-${attribute}="${value}" x="([\\d.]+)" y="([\\d.]+)"`).exec(svg)[attribute === 'x' ? 1 : 2]) - (attribute === 'y' ? 7 : 0);
  const [x0, x6, y0, y12] = [pixel('x', 0), pixel('x', 6), pixel('y', 0), pixel('y', 12)];
  const X = (x) => x0 + (x / 6) * (x6 - x0);
  const Y = (y) => y0 + (y / 12) * (y12 - y0);
  const residual = /data-x="2" data-residual="2" x1="([\d.]+)" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs(residual[0] - X(2)) < 0.02 && Math.abs(residual[1] - Y(7)) < 0.02 && Math.abs(residual[2] - Y(5)) < 0.02, residual.join(' '));
  const meanX = Number(/data-mean-x="3" x1="([\d.]+)"/.exec(svg)[1]);
  assert.ok(Math.abs(meanX - X(3)) < 0.02);
  assert.match(svg, /class="curve line-x-on-y" data-line-c="-1" data-line-d="0.6"/);
  assert.match(svg, /class="line given-line"/, 'the given line of y on x is still drawn');
  assert.match(svg, />y on x</);
  const plain = scatterWithGuides({ points: [[1, 1], [2, 2]], x: [0, 3, 1], y: [0, 3, 1], xlabel: 'x', ylabel: 'y', ...meta('p') });
  assert.doesNotMatch(plain, /mean-line|residual|line-x-on-y/);
  assert.throws(() => scatterWithGuides({ points: [[1, 1]], residuals: true, x: [0, 3, 1], y: [0, 3, 1], xlabel: 'x', ...meta('p') }), /given line/);
  assert.throws(() => scatterWithGuides({ points: [[1, 1]], meanLines: { x: 9, y: 1 }, x: [0, 3, 1], y: [0, 3, 1], xlabel: 'x', ...meta('p') }), /inside the axes/);
  assert.throws(() => scatterWithGuides({ points: [[1, 1]], meanPoint: true, x: [0, 3, 1], y: [0, 3, 1], xlabel: 'x', ...meta('p') }), /meanLines/);
  assert.throws(() => scatterWithGuides({ points: [[1, 1]], lineOfXOnY: [1, 0], x: [0, 3, 1], y: [0, 3, 1], xlabel: 'x', ...meta('p') }), /d not 0/);
  assert.throws(() => scatterWithGuides({ points: [[1, 1]], x: [0, 3, 1], y: [0, 3, 1], xlabel: 'x', id: 'p', title: '', desc: 'd' }), /title/);
});

test('an interval stack draws one row per interval, dashes a miss with open end marks, and keeps the true mean as a dashed line', () => {
  const svg = SAMPLES.intervalStack();
  assert.match(svg, /data-figure="intervalStack" data-intervals="4"/);
  assert.deepEqual(numbers(svg, 'data-lower'), [48.1, 49.4, 52.3, 46.2]);
  assert.deepEqual(numbers(svg, 'data-upper'), [51.9, 53.2, 56.1, 49.8]);
  assert.deepEqual(attrs(svg, 'data-miss'), ['false', 'false', 'true', 'true'], 'a row misses when 50 is outside it');
  assert.match(svg, /data-mark="50"/);
  assert.equal([...svg.matchAll(/<circle class="pt-open" data-end="miss"/g)].length, 4, 'two open circles on each missing row');
  assert.equal([...svg.matchAll(/data-end="hit"/g)].length, 4, 'an upright end mark on each end of a hit');
  assert.match(svg, /class="curve-b" data-row="3"/, 'a miss is the dashed curve');
  assert.match(svg, /class="curve" data-row="1"/, 'a hit is the solid curve');
  assert.match(svg, /data-axis="x"[^>]*>Value of the mean</);
  // each row ends where its limits sit on the axis, read back from two ticks
  const tickX = (value) => Number(new RegExp(`data-tick-x="${value}" x="([\\d.]+)"`).exec(svg)[1]);
  const perUnit = (tickX(52) - tickX(50)) / 2;
  const row = /data-row="1" data-lower="48.1" data-upper="51.9" data-miss="false" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/.exec(svg).slice(1).map(Number);
  assert.ok(Math.abs(row[0] - (tickX(50) - 1.9 * perUnit)) < 0.02 && Math.abs(row[1] - (tickX(50) + 1.9 * perUnit)) < 0.02);
  assert.throws(() => intervalStack({ mu: 'a', intervals: [[1, 2], [2, 3]], xlabel: 'x', ...meta('i') }), /mu must be a number/);
  assert.throws(() => intervalStack({ mu: 2, intervals: [[1, 2]], xlabel: 'x', ...meta('i') }), /2 to 30/);
  assert.throws(() => intervalStack({ mu: 2, intervals: [[1, 2], [3, 3]], xlabel: 'x', ...meta('i') }), /running upwards/);
  assert.throws(() => intervalStack({ mu: 2, intervals: [[1, 2], [2, 3]], ...meta('i') }), /x-axis/);
  assert.throws(() => intervalStack({ mu: 2, intervals: [[1, 2], [2, 3]], xlabel: 'x', id: 'i', title: 't', desc: ' ' }), /desc/);
});

test('paired dots draw one row per pair, a filled dot for the first value and an open dot for the second, joined', () => {
  const svg = SAMPLES.pairedDots();
  assert.match(svg, /data-figure="pairedDots" data-pairs="3"/);
  assert.deepEqual(numbers(svg, 'data-first'), [12, 9, 16]);
  assert.deepEqual(numbers(svg, 'data-second'), [15, 14, 15]);
  assert.deepEqual(numbers(svg, 'data-pair'), [1, 2, 3]);
  assert.equal([...svg.matchAll(/<circle class="pt" cx/g)].length, 3, 'a filled dot for each first value');
  assert.equal([...svg.matchAll(/<circle class="pt-open" cx/g)].length, 3, 'an open dot for each second value: shape, not only colour');
  assert.match(svg, /data-key="first"[^>]*\/><text[^>]*>Before</);
  assert.match(svg, /data-key="second"[^>]*\/><text[^>]*>After</);
  assert.match(svg, /data-axis="x"[^>]*>Score</);
  const tickX = (value) => Number(new RegExp(`data-tick-x="${value}" x="([\\d.]+)"`).exec(svg)[1]);
  const row = /data-pair="1" data-first="12" data-second="15" x1="([\d.]+)" y1="[\d.]+" x2="([\d.]+)"/.exec(svg).slice(1).map(Number);
  const perUnit = (tickX(16) - tickX(8)) / 8;
  assert.ok(Math.abs(row[0] - (tickX(8) + 4 * perUnit)) < 0.02 && Math.abs(row[1] - (tickX(8) + 7 * perUnit)) < 0.02, 'each dot sits at its value');
  assert.throws(() => pairedDots({ pairs: [[1, 2]], labels: ['a', 'b'], xlabel: 'x', ...meta('p') }), /2 to 20/);
  assert.throws(() => pairedDots({ pairs: [[1, 2], [3]], labels: ['a', 'b'], xlabel: 'x', ...meta('p') }), /two numbers/);
  assert.throws(() => pairedDots({ pairs: [[1, 2], [3, 4]], labels: ['a'], xlabel: 'x', ...meta('p') }), /label/);
  assert.throws(() => pairedDots({ pairs: [[1, 2], [3, 4]], labels: ['a', 'b'], ...meta('p') }), /x-axis/);
  assert.throws(() => pairedDots({ pairs: [[1, 2], [3, 4]], labels: ['a', 'b'], xlabel: 'x', id: 'p', title: 't', desc: '' }), /desc/);
});

test('a rank line puts each value on the line with its rank above it, a dot or a square for its group, and a dashed centre', () => {
  const svg = SAMPLES.rankLine();
  assert.match(svg, /data-figure="rankLine" data-values="4"/);
  assert.deepEqual(numbers(svg, 'data-x'), [3.5, 6.2, 9.8, 4.4]);
  assert.deepEqual(numbers(svg, 'data-rank'), [3, 1, 4, 2]);
  assert.deepEqual(attrs(svg, 'data-group'), ['second', 'first', 'first', 'second']);
  assert.equal([...svg.matchAll(/<circle class="pt" data-x=/g)].length, 2, 'a filled dot for each value in the first group');
  assert.equal([...svg.matchAll(/<rect class="pt-open" data-x=/g)].length, 2, 'an open square for each value in the second group: shape, not only colour');
  assert.match(svg, /data-key="first"[^>]*\/><text[^>]*>Above 5</);
  assert.match(svg, /data-key="second"[^>]*\/><text[^>]*>Below 5</);
  assert.match(svg, /<line class="guide" data-centre="5"/);
  assert.match(svg, /data-rank-of="9.8"[^>]*>4</);
  const tickX = (value) => Number(new RegExp(`data-tick-x="${value}" x="([\\d.]+)"`).exec(svg)[1]);
  const dotX = Number(/data-x="6.2" data-group="first" data-rank="1" cx="([\d.]+)"/.exec(svg)[1]);
  assert.ok(Math.abs(dotX - (tickX(6) + 0.1 * (tickX(8) - tickX(6)))) < 0.02, 'each marker sits at its value');
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }], labels: ['a', 'b'], xlabel: 'x', ...meta('r') }), /2 to 20/);
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }, { x: 2, group: 'third', rank: 2 }], labels: ['a', 'b'], xlabel: 'x', ...meta('r') }), /first or second/);
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }, { x: 2, group: 'second' }], labels: ['a', 'b'], xlabel: 'x', ...meta('r') }), /rank/);
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }, { x: 2, group: 'second', rank: 2 }], centre: 'a', labels: ['a', 'b'], xlabel: 'x', ...meta('r') }), /centre/);
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }, { x: 2, group: 'second', rank: 2 }], labels: ['a'], xlabel: 'x', ...meta('r') }), /label/);
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }, { x: 2, group: 'second', rank: 2 }], labels: ['a', 'b'], ...meta('r') }), /name/);
  assert.throws(() => rankLine({ values: [{ x: 1, group: 'first', rank: 1 }, { x: 2, group: 'second', rank: 2 }], labels: ['a', 'b'], xlabel: 'x', id: 'r', title: '', desc: 'd' }), /title/);
});

const PINNED = {
  eventLine: '1cfd7bf430aae96e',
  barsWithMean: '57a7b788a7045fbf',
  trialStrip: '5e0337bdfc97164d',
  densityCurve: 'd20be44d6f10617b',
  densityCurveReading: 'cac2e3b3de0df665',
  twoNormalDistances: 'e6e7664e54a50b50',
  comparisonBars: 'ef2596489cfbb84c',
  horizontalBars: 'fab027d0c8a8bf54',
  intervalStack: 'fa05b3bc3bab1aa9',
  pairedDots: '713316736b89ca12',
  scatterWithGuides: '738441425943568a',
  twoNormalCurves: '6eab2d77da2847a1',
  rankLine: '28c5f1b4784de5b7',
  densityCurveTwoHatchings: 'd357e152d71e2957',
  intervalRows: '758abea703582128',
  eventRows: 'f0b05949855fc51f',
  sketch: '766a54397fe16cb1',
};

test('every added figure is deterministic and its output is pinned', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});

test('barsWithMean places several marks on the scale of the bars, each named over its own line, row 2 lower than row 1', () => {
  const svg = barsWithMean({ table: [[0, 0.5], [1, 0.5]], marks: [{ at: 0.25, label: 'a', row: 2 }, { at: 0.7, label: 'b' }], xlabel: 'x', ...meta('m') });
  const read = (tag, name) => Number(new RegExp(` ${name}="([^"]*)"`).exec(tag)[1]);
  const [first, second] = [...svg.matchAll(/<rect [^>]*data-x="[^"]*"[^>]*>/g)].map(([tag]) => read(tag, 'x') + read(tag, 'width') / 2);
  const lines = [...svg.matchAll(/<line class="guide mean-mark"[^>]*>/g)].map(([tag]) => tag);
  const names = [...svg.matchAll(/<text class="svg-t small mean-label"[^>]*>/g)].map(([tag]) => tag);
  assert.equal(lines.length, 2);
  [0.25, 0.7].forEach((at, i) => {
    assert.ok(Math.abs(read(lines[i], 'x1') - (first + at * (second - first))) < 0.05, `the line for ${at} is on the scale`);
    assert.equal(read(names[i], 'x'), read(lines[i], 'x1'));
  });
  assert.ok(Math.abs(read(names[0], 'y') - read(names[1], 'y') - 28) < 0.05);
});

test('no glossary picture holds an empty path (a hatched shape too small for a stripe is left unstriped)', async () => {
  const { readdirSync } = await import('node:fs');
  const folder = new URL('../src/book/fstats/term-figures/', import.meta.url);
  const empty = [];
  let checked = 0;
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.mjs') && name !== 'draw.mjs')) {
    const exported = Object.values(await import(new URL(file, folder)));
    for (const [term, picture] of exported.flatMap((table) => Object.entries(table ?? {}))) {
      checked += 1;
      if (JSON.stringify(picture).includes('d=\\"\\"')) empty.push(term);
    }
  }
  assert.ok(checked > 50, `only ${checked} pictures were looked at`);
  assert.deepEqual(empty, []);
});

test('the name of the mean of x stands beside its line, and a bar number the dashed line would strike is lifted above it', async () => {
  const { FIGURES: correlation } = await import('../src/book/fstats/figures/product-moment-correlation.mjs');
  const quadrants = correlation['product-moment-correlation-quadrants']();
  const lineX = Number(/data-mean-x="[^"]*" x1="([\d.]+)"/.exec(quadrants)[1]);
  const [, textX, anchor] = /class="svg-t small mean-label" x="([\d.]+)" y="[\d.]+" text-anchor="(\w+)">mean of x/.exec(quadrants);
  assert.ok(anchor === 'end' ? Number(textX) < lineX : Number(textX) > lineX, `${anchor} at ${textX}, line at ${lineX}`);
  const { FIGURES: goodness } = await import('../src/book/fstats/figures/chi-squared-goodness-of-fit.mjs');
  const bars = goodness['chi-squared-goodness-of-fit-before']();
  const guideY = Number(/<line class="guide"[^>]* y1="([\d.]+)"/.exec(bars)[1]);
  const numbers = [...bars.matchAll(/class="svg-t small bar-value" x="[\d.]+" y="([\d.]+)"[^>]*>([\d.]+)</g)];
  assert.equal(numbers.length, 6, 'one number for each bar');
  for (const [, y, number] of numbers) {
    assert.ok(guideY - Number(y) <= -26 || guideY - Number(y) >= 6, `the line runs through ${number}: line ${guideY}, foot ${y}`);
  }
});
