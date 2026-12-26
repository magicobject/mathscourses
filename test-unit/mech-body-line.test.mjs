// Bodies joined in a line (src/book/mech/body-line.mjs): the string pulls both of its ends inwards and equally, every
// arrow starts at the body it acts on, the outline holds the bodies it names, and what would mislead is refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bodyLine } from '../src/book/mech/body-line.mjs';
import { SAMPLES } from '../test/support/mech-figure-samples.mjs';

const meta = { id: 'x', title: 'A figure', desc: 'What it shows, in words.' };
const pair = (extra = {}) => bodyLine({ bodies: [{ name: 'B' }, { name: 'A' }], links: [{ gap: 160, tension: 'T' }], ...meta, ...extra });

/** Every arrow along the line: its label, the body it is on, where it starts and where its tip is. */
const arrowsOf = (svg) => [...svg.matchAll(/data-force="([^"]*)" data-angle="[^"]*" data-kind="force" data-on="([^"]*)"[^>]*><line [^>]*x1="([\d.]+)" y1="([\d.]+)"[^>]*\/><polygon [^>]*points="([\d.]+),/g)]
  .map(([, name, on, startX, y, tipX]) => ({ name, on, startX: Number(startX), y: Number(y), tipX: Number(tipX) }));
const blocksOf = (svg) => [...svg.matchAll(/<g data-body="([^"]*)"[^>]*><rect class="body-block" x="([\d.]+)"[^>]*width="([\d.]+)"/g)].map(([, name, x, width]) => ({ name, left: Number(x), right: Number(x) + Number(width) }));

test('a string pulls the body behind forwards and the body in front back, with equal arrows', () => {
  const svg = pair();
  const [onB, onA] = arrowsOf(svg);
  const [b, a] = blocksOf(svg);
  assert.deepEqual([onB.on, onA.on], ['B', 'A']);
  assert.equal(onB.startX, b.right, 'T on B starts at B');
  assert.equal(onA.startX, a.left, 'T on A starts at A');
  assert.ok(onB.tipX > onB.startX && onA.tipX < onA.startX, 'each points towards the other body');
  assert.ok(Math.abs((onB.tipX - onB.startX) - (onA.startX - onA.tipX)) < 0.01, 'equal in size');
  assert.ok(onB.tipX < onA.tipX, 'and the two never meet');
});

test('resistances point back from their own body, on a line of their own below the string', () => {
  const svg = SAMPLES.bodyLineTrain();
  const blocks = blocksOf(svg);
  const resistances = arrowsOf(svg).filter(({ name }) => / N$/.test(name));
  assert.deepEqual(resistances.map(({ name }) => name), ['800 N', '800 N', '2400 N']);
  resistances.forEach((arrow, i) => { assert.equal(arrow.startX, blocks[i].left); assert.ok(arrow.tipX < arrow.startX); });
  const tension = arrowsOf(svg).find(({ name }) => name === 'T');
  assert.ok(resistances[0].y - tension.y >= 50);
  assert.ok(resistances[2].startX - resistances[2].tipX > resistances[0].startX - resistances[0].tipX, 'a bigger resistance is a longer arrow');
});

test('the system outline holds its bodies, and only the outside force crosses it', () => {
  const svg = SAMPLES.bodyLineSystem();
  const [x, width] = /<rect class="guide" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/.exec(svg).slice(1).map(Number);
  for (const block of blocksOf(svg)) assert.ok(block.left > x && block.right < x + width);
  const crossing = arrowsOf(svg).filter(({ startX, tipX }) => [x, x + width].some((side) => (startX - side) * (tipX - side) < 0));
  assert.deepEqual(crossing.map(({ name }) => name), ['3000 N']);
  assert.match(svg, /data-label="internal"/);
});

test('it refuses what would mislead', () => {
  assert.throws(() => pair({ bodies: [{ name: 'A' }], links: [] }), /at least two bodies/);
  assert.throws(() => pair({ links: [] }), /need 1 links/);
  assert.throws(() => pair({ bodies: [{ name: 'A' }, { name: 'A' }] }), /both named "A"/);
  assert.throws(() => pair({ links: [{ gap: 60, tension: 'T' }] }), /too narrow for its two arrows/);
  assert.throws(() => pair({ links: [{ gap: 600, tension: 'T' }] }), /more than 704/);
  assert.throws(() => pair({ bodies: [{ name: 'B', forces: [{ label: '3 N', direction: 'up' }] }, { name: 'A' }] }), /points left or right/);
  assert.throws(() => pair({ bodies: [{ name: 'B', forces: [{ label: '3 N', direction: 'right' }] }, { name: 'A' }] }), /no room for 3 N/);
  assert.throws(() => pair({ system: { from: 0, to: 2, label: 's' } }), /from one body to a later one/);
  assert.throws(() => pair({ bodies: [{ name: 'B' }, { name: 'A', forces: [{ label: '3 N', direction: 'left' }] }], system: { from: 0, to: 1, label: 's' } }), /look internal/);
  assert.throws(() => pair({ title: '' }), /title must not be empty/);
});
