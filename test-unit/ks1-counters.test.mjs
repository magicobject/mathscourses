// The KS1 counters tool's logic: where each counter is, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countersWith, moved, onMatCount, inTrayCount, countersWords, counterLabel, safeTotal, DEFAULT_COUNTERS, MAX_COUNTERS } from '../public/js/ks1-counters.mjs';

test('the total is a whole number from 1 to 20, else 10', () => {
  assert.equal(safeTotal(6), 6);
  assert.equal(safeTotal(20), MAX_COUNTERS);
  for (const bad of [0, 21, -3, 2.5, Number.NaN, undefined]) assert.equal(safeTotal(bad), DEFAULT_COUNTERS);
});

test('counters start in the tray, or with the first few on the mat, and nonsense is safe', () => {
  assert.equal(countersWith(6).length, 6);
  assert.equal(onMatCount(countersWith(6)), 0);
  assert.deepEqual(countersWith(4, 2), [true, true, false, false]);
  assert.equal(onMatCount(countersWith(4, 99)), 4);
  assert.equal(onMatCount(countersWith(4, -1)), 0);
  assert.equal(onMatCount(countersWith(4, Number.NaN)), 0);
});

test('tapping moves a counter across and back, and a bad counter changes nothing', () => {
  const start = countersWith(5);
  const one = moved(start, 2);
  assert.equal(onMatCount(one), 1);
  assert.equal(inTrayCount(one), 4);
  assert.equal(one[2], true);
  assert.equal(onMatCount(moved(one, 2)), 0);
  assert.equal(moved(one, 5), one);
  assert.equal(moved(one, -1), one);
  assert.equal(onMatCount(start), 0, 'the original is not changed');
});

test('the words name both places', () => {
  assert.equal(countersWords(countersWith(6, 0)), '0 on the mat. 6 in the tray.');
  assert.equal(countersWords(countersWith(6, 2)), '2 on the mat. 4 in the tray.');
  assert.equal(countersWords(countersWith(6, 6)), '6 on the mat. 0 in the tray.');
});

test('the places can be named for another mission, and the sentences stay short', () => {
  const names = { mat: 'on this side', tray: 'on that side' };
  assert.equal(countersWords(countersWith(10, 6), names), '6 on this side. 4 on that side.');
  for (const on of [0, 3, 10]) for (const sentence of countersWords(countersWith(10, on)).split('. ')) assert.ok(sentence.split(' ').length <= 8, sentence);
});

test('a counter label says which counter (where it is is said by aria-pressed)', () => {
  assert.equal(counterLabel(0, 6), 'Counter 1 of 6');
  assert.equal(counterLabel(5, 6), 'Counter 6 of 6');
});
