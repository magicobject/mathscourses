// The KS3 hub describes only what is on it: the legend, the year counts and the card order come from the unit data
// (scripts/ks3-hub-lib.mjs). The helpers are tested with made-up units, and the built hub page is checked against the real ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orderForHub, yearCountText, renderLegend } from '../scripts/ks3-hub-lib.mjs';
import { loadUnits, YEARS } from '../src/book/ks3/load.mjs';

const unit = (id, number, extra = {}) => ({ id, number, status: 'live', preview: false, ...extra });

test('the legend is empty when no card carries a chip', () => {
  assert.equal(renderLegend([unit('y7-a', 1), unit('y7-b', 2)]), '');
});

test('the legend explains "Coming soon" only while a unit is planned, and "Optional, GCSE topic" only while a unit has it', () => {
  const planned = renderLegend([unit('y7-a', 1), unit('y7-b', 2, { status: 'planned' })]);
  assert.match(planned, /Coming soon/);
  assert.doesNotMatch(planned, /Optional, GCSE topic/);
  const preview = renderLegend([unit('y7-a', 1, { preview: true })]);
  assert.match(preview, /Optional, GCSE topic/);
  assert.doesNotMatch(preview, /Coming soon/);
  assert.match(renderLegend([unit('y7-a', 1, { preview: true }), unit('y7-b', 2, { status: 'planned' })]), /Coming soon[\s\S]*Optional, GCSE topic/);
});

test('the year count is a plain count when every unit is live, and "x of y" while some are not', () => {
  assert.equal(yearCountText([unit('y7-a', 1), unit('y7-b', 2)]), '2 units');
  assert.equal(yearCountText([unit('y7-a', 1), unit('y7-b', 2, { status: 'planned' })]), '1 of 2 units ready');
  assert.equal(yearCountText([unit('y7-a', 1, { status: 'planned' })]), '0 of 1 units ready');
});

test('cards run in unit-number order with the "Ready for Year N?" check first', () => {
  const ordered = orderForHub([unit('y7-c', 3), unit('y7-ready', 5), unit('y7-a', 1), unit('y7-b', 2)]);
  assert.deepEqual(ordered.map((u) => u.id), ['y7-ready', 'y7-a', 'y7-b', 'y7-c']);
  // "Ready for GCSE?" closes Year 9, so it stays where its number puts it.
  assert.deepEqual(orderForHub([unit('y9-ready-gcse', 3), unit('y9-a', 1), unit('y9-b', 2)]).map((u) => u.id), ['y9-a', 'y9-b', 'y9-ready-gcse']);
});

const units = await loadUnits();
const hub = readFileSync(new URL('../public/courses/ks3/index.html', import.meta.url), 'utf8');

test('the built hub: the legend, the year counts and every card agree with the unit data', () => {
  const anyPlanned = units.some((u) => u.status !== 'live');
  const anyPreview = units.some((u) => u.preview);
  assert.equal(/class="ks3-soon"/.test(hub), anyPlanned, 'a "Coming soon" chip is on a card only for a planned unit');
  assert.equal(hub.includes('<span class="ks3-key">Coming soon</span>'), anyPlanned, 'the legend explains "Coming soon" only if a card has it');
  assert.equal(hub.includes('ks3-key ks3-key-tag'), anyPreview, 'the legend explains "Optional, GCSE topic" only if a card has it');
  for (const year of YEARS) {
    const inYear = units.filter((u) => u.year === year);
    assert.ok(hub.includes(`<p class="ks3-count">${yearCountText(inYear)}</p>`), `Year ${year} count`);
  }
  assert.doesNotMatch(hub, /units ready/, 'while every unit is live there is no "x of y units ready"');
});

test('the built hub: each year lists its cards in unit-number order, the entry check first, and every card says "Unit N"', () => {
  for (const year of YEARS) {
    const section = hub.match(new RegExp(`<section class="ks3-year ks3-y${year}"[\\s\\S]*?</section>`))[0];
    const cards = [...section.matchAll(/<li class="ks3-card [^"]*" data-unit="([^"]+)"[\s\S]*?<\/li>/g)];
    const expected = orderForHub(units.filter((u) => u.year === year));
    assert.deepEqual(cards.map((m) => m[1]), expected.map((u) => u.id), `Year ${year} card order`);
    for (const [card, id] of cards.map((m) => [m[0], m[1]])) {
      const number = units.find((u) => u.id === id).number;
      assert.match(card, new RegExp(`<span class="ks3-unit-number">Unit ${number}</span>`), `${id} shows its unit number`);
    }
  }
  assert.ok(hub.indexOf('data-unit="y7-ready"') < hub.indexOf('data-unit="y7-place-value-decimals"'), 'Ready for Year 7? leads Year 7');
});

test('the built hub: the year chips come first; the grown-ups line comes after the last year, not above the cards', () => {
  const at = (needle) => hub.indexOf(needle);
  assert.ok(at('aria-label="Jump to a year"') < at('class="ks3-year ks3-y7"'), 'year chips before the first card');
  assert.ok(at('class="ks3-year ks3-y9"') < at('id="grown-ups"'), 'Parent, carer or teacher? is below the cards');
  assert.ok(at('id="grown-ups"') < at('id="onward-title"'));
});
