// The Further Statistics drawing tools for pictures that are not graphs (src/book/fstats/diagram-lib.mjs): they refuse
// words that overlap or leave the picture, carry their data in data-* attributes, and never tell two things apart by
// colour alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventRows, intervalRows, sketch, textWidth } from '../src/book/fstats/diagram-lib.mjs';
import { comparisonBars, densityCurve } from '../src/book/fstats/figure-lib.mjs';
import { hatchedStretchesOf, numberDataOf, textDataOf } from '../test/support/fstats-figure-readings.mjs';

const meta = (id) => ({ id, title: 'A figure', desc: 'What it shows, in words.' });
const blank = (extra = {}) => sketch({ figure: 'sample', height: 200, ...meta('s'), ...extra });

test('a sketch needs an id, a title, a description and a height', () => {
  assert.throws(() => blank({ id: 'Bad id' }), /id must be/);
  assert.throws(() => blank({ title: ' ' }), /title/);
  assert.throws(() => blank({ desc: '' }), /desc/);
  assert.throws(() => blank({ height: 0 }), /height/);
  assert.match(blank().svg(), /role="img" aria-labelledby="s-t s-d"/);
});

test('a sketch refuses words that overlap, run off the picture or do not fit their box', () => {
  assert.throws(() => blank().text(100, 100, 'first words').text(110, 104, 'second words'), /"second words" overlaps "first words"/);
  assert.throws(() => blank().text(4, 100, 'off the left edge'), /runs off the picture/);
  assert.throws(() => blank().text(300, 199, 'too low'), /runs off the picture/);
  assert.throws(() => blank().box(10, 10, 40, 40, 'far too wide'), /wider than its box/);
  assert.ok(textWidth('wide words', 'big') > textWidth('wide words', 'small'));
});

test('a sketch refuses a look or a shape it does not have, and an arrow too short to see', () => {
  assert.throws(() => blank().box(10, 10, 100, 40, '', { look: 'red' }), /plain, strong or hatched/);
  assert.throws(() => blank().marker(10, 10, 'star'), /dot, ring, square or diamond/);
  assert.throws(() => blank().arrow(10, 10, 15, 10), /too short/);
});

test('a hatched box brings its own pattern, named after the picture, and puts its words on a plain plate', () => {
  const hatched = blank().box(10, 10, 200, 60, 'words', { look: 'hatched' }).svg();
  assert.match(hatched, /<pattern id="s-hatch"/);
  assert.match(hatched, /fill="url\(#s-hatch\)"/);
  assert.match(hatched, /class="box plate"/);
  assert.doesNotMatch(blank().box(10, 10, 200, 60, 'words').svg(), /<pattern/);
});

test('a number line puts each value in its place and refuses a tick off its end', () => {
  const place = blank().numberLine({ y: 100, from: 0, to: 10, ticks: [0, 5, 10], name: 'Value' });
  assert.deepEqual([place(0), place(5), place(10)], [40, 360, 680]);
  assert.throws(() => blank().numberLine({ y: 100, from: 0, to: 10, ticks: [12] }), /off the number line/);
  assert.throws(() => blank().numberLine({ y: 100, from: 3, to: 3, ticks: [] }), /upwards/);
});

test('interval rows carry their ends, and say whether the claimed value is missed', () => {
  const scale = { from: 0, to: 10, ticks: [0, 5, 10], xlabel: 'Value', ...meta('rows') };
  const svg = intervalRows({ ...scale, rows: [{ lower: 2, upper: 4, centre: 3, name: 'A' }, { lower: 4, upper: 8, name: 'B' }], claim: { at: 5, label: 'claimed' } });
  assert.deepEqual([numberDataOf(svg, 'lower'), numberDataOf(svg, 'upper'), numberDataOf(svg, 'centre')], [[2, 4], [4, 8], [3]]);
  assert.deepEqual(textDataOf(svg, 'miss'), ['true', 'false']);
  assert.throws(() => intervalRows({ ...scale, rows: [] }), /1 to 4/);
  assert.throws(() => intervalRows({ ...scale, rows: [{ lower: 4, upper: 2, name: 'A' }] }), /upwards/);
  assert.throws(() => intervalRows({ ...scale, rows: [{ lower: 2, upper: 11, name: 'A' }] }), /inside the number line/);
  assert.throws(() => intervalRows({ ...scale, rows: [{ lower: 2, upper: 4, centre: 5, name: 'A' }] }), /centre/);
  assert.throws(() => intervalRows({ ...scale, rows: [{ lower: 2, upper: 4 }] }), /name/);
  assert.throws(() => intervalRows({ ...scale, rows: [{ lower: 2, upper: 4, name: 'A' }], claim: { at: 5 } }), /label/);
});

test('event rows put each event on its own line, on a scale that may start above 0', () => {
  const scale = { from: 10, to: 20, ticks: [10, 20], xlabel: 'Score', ...meta('events') };
  const svg = eventRows({ ...scale, rows: [{ name: 'Before', marks: [{ at: 12, shape: 'dot' }] }, { name: 'After', marks: [{ at: 15, shape: 'ring' }, { at: 19, shape: 'ring' }] }] });
  assert.deepEqual([numberDataOf(svg, 'event-row'), numberDataOf(svg, 'at')], [[1, 2, 2], [12, 15, 19]]);
  assert.throws(() => eventRows({ ...scale, rows: [{ name: 'Before', marks: [{ at: 9, shape: 'dot' }] }] }), /outside 10 to 20/);
  assert.throws(() => eventRows({ ...scale, rows: [] }), /1 to 4/);
});

test('comparison bars can name two distributions in place of observed and expected', () => {
  const bars = (extra) => comparisonBars({ categories: ['0', '1'], observed: [3, 4], expected: [2, 5], xlabel: 'x', ...meta('bars'), ...extra });
  assert.match(bars({}), />Observed<[\s\S]*>Expected</);
  const named = bars({ keyNames: ['B(30, 0.4)', 'Po(12)'] });
  assert.ok(named.includes('>B(30, 0.4)<') && named.includes('>Po(12)<') && !named.includes('>Observed<'));
  assert.throws(() => bars({ keyNames: ['only one'] }), /key name/);
});

test('a second hatching under the same curve runs the other way, with no background when it crosses the first', () => {
  const curve = (shadeOther) => densityCurve({ fn: () => 0.25, domain: [0, 4], shade: [{ from: 0, to: 3 }], shadeOther, xticks: [0, 4], xlabel: 'x', ...meta('other') });
  const crossing = curve([{ from: 0, to: 1, isOver: true }]);
  assert.deepEqual([hatchedStretchesOf(crossing), hatchedStretchesOf(crossing, 'shaded-region-other')], [[[0, 3]], [[0, 1]]]);
  assert.match(crossing, /<pattern id="other-hatch-c"[^>]*rotate\(-45\)"><line/);
  assert.match(curve([{ from: 3, to: 4 }]), /<pattern id="other-hatch-b"[^>]*rotate\(-45\)"><rect/);
  assert.throws(() => curve([{ from: 2, to: 1 }]), /upwards/);
  assert.throws(() => curve([{ from: 3, to: 5 }]), /outside the domain/);
});
