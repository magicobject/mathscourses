// The Further Statistics figure library (stage E4): what it adds to the Statistics figures is drawn from its data,
// carries the data in data-* attributes, refuses bad data and an empty title or desc, and is deterministic (pinned).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as fstats from '../src/book/fstats/figure-lib.mjs';
import * as stats from '../src/book/stats/figure-lib.mjs';
import { eventLine, barsWithMean, trialStrip } from '../src/book/fstats/figure-lib.mjs';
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

const PINNED = {
  eventLine: '1cfd7bf430aae96e',
  barsWithMean: '72c4fa369f441ab1',
  trialStrip: '5e0337bdfc97164d',
};

test('every added figure is deterministic and its output is pinned', () => {
  for (const [name, draw] of Object.entries(SAMPLES)) {
    const first = draw();
    assert.equal(draw(), first, `${name} is deterministic`);
    const digest = createHash('sha256').update(first).digest('hex').slice(0, 16);
    assert.equal(digest, PINNED[name], `${name} digest`);
  }
});
