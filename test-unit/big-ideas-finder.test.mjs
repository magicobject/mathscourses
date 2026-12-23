// The search on the Big Ideas hub. Run with: node --test test-unit/big-ideas-finder.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesSearch } from '../public/js/big-ideas-finder.mjs';
import { renderIdeaMap } from '../scripts/build-big-ideas-hub.mjs';
import { BIG_IDEAS_PAGES } from '../src/pages/big-ideas/pages.mjs';

test('every typed word must begin a word of the page, in any order and any case', () => {
  const text = 'Which three sticks make a triangle? Proof ages 8 to 12';
  assert.ok(matchesSearch(text, ''));
  assert.ok(matchesSearch('Mobius strip', 'Möbius'));
  assert.ok(matchesSearch(text, 'TRIANG stick'));
  assert.ok(!matchesSearch(text, 'angle'));
  assert.ok(!matchesSearch(text, 'triangle binary'));
  assert.ok(matchesSearch('0.999... equals 1.', '0.999'));
});

test('every card on the hub carries its age band and its search words', () => {
  const map = renderIdeaMap();
  assert.equal(map.split('data-search="').length - 1, BIG_IDEAS_PAGES.length);
  assert.equal(map.split('data-band="').length - 1, BIG_IDEAS_PAGES.length);
});
