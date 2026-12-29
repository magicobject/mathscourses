import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { keyPlan, withDigit, rubbedOut } from '../public/js/ks1-number-keys.mjs';

test('small answers get the numbers to tap; bigger ones get the digits', () => {
  assert.deepEqual(keyPlan(['7']).keys, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(keyPlan(['7']).kind, 'pick');
  assert.equal(keyPlan(['10']).keys.length, 11);
  assert.equal(keyPlan(['12']).keys.length, 21);
  assert.equal(keyPlan(['7'], ['13']).keys.length, 21, 'a slip the mission has words for can still be tapped');
  assert.deepEqual(keyPlan(['45']), { kind: 'digits', keys: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] });
  assert.equal(keyPlan(['7'], ['70']).kind, 'digits');
  assert.equal(keyPlan(['1/2']), null, 'not a whole number: the box alone');
  assert.equal(keyPlan([]), null);
});

test('digits are tapped in order, three at most, and rubbed out one at a time', () => {
  assert.equal(withDigit('', 4), '4');
  assert.equal(withDigit('4', 5), '45');
  assert.equal(withDigit('0', 7), '7');
  assert.equal(withDigit('100', 1), '100');
  assert.equal(rubbedOut('45'), '4');
  assert.equal(rubbedOut(''), '');
});

test('every typed question of every live mission gets number buttons', () => {
  const root = new URL('../src/book/ks1/missions/', import.meta.url);
  let seen = 0;
  for (const id of readdirSync(root)) {
    const file = new URL(`${id}/page.html`, root);
    if (!existsSync(file)) continue;
    for (const [, attributes] of readFileSync(file, 'utf8').matchAll(/<div class="q"([^>]*data-mode="value"[^>]*)>/g)) {
      seen += 1;
      assert.notEqual(keyPlan(/data-answers="([^"]*)"/.exec(attributes)[1].split(';')), null, `${id}: an answer that is not a whole number needs its own keys`);
    }
  }
  assert.ok(seen > 200);
});
