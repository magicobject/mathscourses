// The Further Statistics figure library (stage E4): what it adds to the Statistics figures is drawn from its data,
// carries the data in data-* attributes, refuses bad data and an empty title or desc, and is deterministic (pinned).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as fstats from '../src/book/fstats/figure-lib.mjs';
import * as stats from '../src/book/stats/figure-lib.mjs';
import { eventLine, barsWithMean, trialStrip, densityCurve, comparisonBars, horizontalBars } from '../src/book/fstats/figure-lib.mjs';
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

const PINNED = {
  eventLine: '1cfd7bf430aae96e',
  barsWithMean: '72c4fa369f441ab1',
  trialStrip: '5e0337bdfc97164d',
  densityCurve: 'd20be44d6f10617b',
  comparisonBars: '3d7d114908fdbbd3',
  horizontalBars: 'fab027d0c8a8bf54',
};

test('every added figure is deterministic and its output is pinned', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});
