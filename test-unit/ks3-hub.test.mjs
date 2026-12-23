// The KS3 hub describes only what is on it: the legend, the year counts and the card order come from the unit data
// (scripts/ks3-hub-lib.mjs). The helpers are tested with made-up units, and the built hub page is checked against the real ones.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orderForHub, yearCountText, renderLegend, isCheckUp, compactRanges, countQuestions } from '../scripts/ks3-hub-lib.mjs';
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

// ---------- round 3a (9 Dec 2026): check-up label, core questions ----------
test('the two "Ready for ...?" checks are check-ups, and no ordinary unit is', () => {
  assert.equal(isCheckUp({ id: 'y7-ready' }), true);
  assert.equal(isCheckUp({ id: 'y9-ready-gcse' }), true);
  assert.equal(isCheckUp({ id: 'y7-readiness-of-fractions' }), false);
  assert.equal(isCheckUp({ id: 'y7-negatives-calc' }), false);
});

test('compactRanges writes whole-number lists as short ranges', () => {
  assert.equal(compactRanges([1, 2, 3, 5, 7, 8]), '1-3,5,7-8');
  assert.equal(compactRanges([]), '');
});

test('questions after an "optional" heading are not core, until the next heading', () => {
  const page = [
    '<h2>Warm-up</h2><div class="q" data-qid="u-1"></div>',
    '<h2>1. Plain</h2><div class="q" data-qid="u-2"></div>',
    '<h2>2. Roots (optional, GCSE topic)</h2><div class="q" data-qid="u-3"></div>',
    '<h2>Check: roots (optional, GCSE topic)</h2><div class="q" data-qid="u-4"></div><div class="q" data-qid="u-5"></div>',
    '<h2>3. Plain again</h2><div class="q" data-qid="u-6"></div>',
  ].join('\n');
  assert.deepEqual(countQuestions(page), { total: 6, coreNumbers: [1, 2, 6] });
  assert.deepEqual(countQuestions('<h2>x</h2>'), { total: 0, coreNumbers: [] });
});

test('a question whose own text says "Optional, GCSE topic" is not core, but a note between questions changes nothing', () => {
  const page = [
    '<h2>Challenge</h2>',
    '<div class="q"><p class="qtext"><span class="qtag">Challenge</span> <b>Optional, GCSE topic.</b> Solve it.</p></div>',
    '<div class="q"><p class="qtext" data-say="Two">Two</p></div>',
    '<p class="muted"><b>Optional, GCSE topic.</b> A note about an example.</p>',
    '<div class="q"><p class="qtext">Three</p></div>',
  ].join('\n');
  assert.deepEqual(countQuestions(page), { total: 3, coreNumbers: [2, 3] });
});

test('the built hub: a check-up card says Check-up (not Number), and every live card carries its core question numbers', () => {
  const card = (id) => hub.match(new RegExp(`<li class="ks3-card [^"]*" data-unit="${id}"[\\s\\S]*?</li>`))[0];
  for (const id of ['y7-ready', 'y9-ready-gcse']) {
    assert.match(card(id), /<span class="ks3-strand ks3-checkup">Check-up<\/span>/, id);
    assert.doesNotMatch(card(id), />Number</, id);
  }
  assert.match(card('y7-negatives-calc'), />Number</, 'an ordinary Number unit keeps its strand');
  for (const u of units.filter((x) => x.status === 'live')) assert.match(card(u.id), /data-questions="\d+" data-core="[\d,-]+"/, u.id);
});
