// The KS1 place value tool's logic: tens and ones, swapping 10 ones for 1 ten, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { safeMax, safeState, totalOf, change, stateWords, placeValueWords, buttonLabel, groupLabel, ACTIONS, DEFAULT_MAX } from '../public/js/ks1-place-value.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));

test('the biggest number is a whole number from 10 to 100, else 100', () => {
  assert.equal(safeMax(20), 20);
  for (const bad of [9, 101, -1, 25.5, Number.NaN, undefined]) assert.equal(safeMax(bad), DEFAULT_MAX);
});

test('the total is tens times ten plus ones', () => {
  assert.equal(totalOf({ tens: 3, ones: 4 }), 34);
  assert.equal(totalOf({ tens: 10, ones: 0 }), 100);
  assert.equal(totalOf({ tens: 0, ones: 0 }), 0);
});

test('a start state is cleaned: nonsense gives the fallback, ones stop at 20 and the number at the biggest', () => {
  assert.deepEqual(safeState({ tens: 4, ones: 7 }), { tens: 4, ones: 7 });
  assert.deepEqual(safeState({ tens: Number.NaN, ones: -2 }), { tens: 2, ones: 3 });
  assert.deepEqual(safeState({ tens: 1, ones: 99 }), { tens: 1, ones: 20 });
  assert.deepEqual(safeState({ tens: 9, ones: 9 }, 50), { tens: 5, ones: 0 });
  assert.deepEqual(safeState({ tens: 1, ones: 15 }, 20), { tens: 1, ones: 10 });
});

test('adding or taking a ten or a one changes one place, stops at the edges and never changes the original', () => {
  const start = { tens: 3, ones: 4 };
  assert.deepEqual(change(start, 'ten-add'), { tens: 4, ones: 4 });
  assert.deepEqual(change(start, 'one-take'), { tens: 3, ones: 3 });
  assert.deepEqual(start, { tens: 3, ones: 4 });
  const empty = { tens: 0, ones: 0 };
  assert.equal(change(empty, 'ten-take'), empty);
  assert.equal(change(empty, 'one-take'), empty);
  const full = { tens: 10, ones: 0 };
  assert.equal(change(full, 'ten-add'), full);
  assert.equal(change(full, 'one-add'), full);
  const roomy = { tens: 1, ones: 9 };
  assert.deepEqual(change(roomy, 'one-add', 20), { tens: 1, ones: 10 });
  const atTwenty = { tens: 1, ones: 10 };
  assert.equal(change(atTwenty, 'one-add', 20), atTwenty);
  assert.equal(change(start, 'nonsense'), start);
});

test('swapping keeps the number the same, and cannot happen without enough to swap', () => {
  const swappedUp = change({ tens: 2, ones: 13 }, 'swap-up');
  assert.deepEqual(swappedUp, { tens: 3, ones: 3 });
  assert.equal(totalOf(swappedUp), 33);
  const swappedDown = change({ tens: 3, ones: 3 }, 'swap-down');
  assert.deepEqual(swappedDown, { tens: 2, ones: 13 });
  assert.equal(totalOf(swappedDown), 33);
  const few = { tens: 2, ones: 9 };
  assert.equal(change(few, 'swap-up'), few);
  const none = { tens: 0, ones: 4 };
  assert.equal(change(none, 'swap-down'), none);
  const tooMany = { tens: 1, ones: 15 };
  assert.equal(change(tooMany, 'swap-down'), tooMany);
});

test('every reachable state keeps ones from 0 to 20 and the number inside the biggest', () => {
  for (const max of [20, 50, 100]) {
    const seen = new Set();
    const queue = [safeState({ tens: 1, ones: 2 }, max)];
    while (queue.length) {
      const state = queue.pop();
      const key = `${state.tens},${state.ones}`;
      if (seen.has(key)) continue;
      seen.add(key);
      assert.ok(state.tens >= 0 && state.ones >= 0 && state.ones <= 20 && totalOf(state) <= max, `${key} at ${max}`);
      for (const action of ACTIONS) queue.push(change(state, action, max));
    }
  }
});

test('the words say the tens, the ones and the number, with plain singular and plural', () => {
  assert.equal(stateWords({ tens: 3, ones: 4 }), '3 tens and 4 ones. 34 in all.');
  assert.equal(stateWords({ tens: 1, ones: 1 }), '1 ten and 1 one. 11 in all.');
  assert.equal(stateWords({ tens: 0, ones: 0 }), '0 tens and 0 ones. 0 in all.');
  assert.equal(placeValueWords({ tens: 3, ones: 3 }, 'swap-up'), '10 ones are the same as 1 ten. 3 tens and 3 ones. 33 in all.');
  assert.equal(placeValueWords({ tens: 2, ones: 13 }, 'swap-down'), '1 ten is the same as 10 ones. 2 tens and 13 ones. 33 in all.');
  assert.equal(placeValueWords({ tens: 4, ones: 4 }, 'ten-add'), 'One more ten. 4 tens and 4 ones. 44 in all.');
  assert.equal(placeValueWords({ tens: 3, ones: 3 }, 'one-take'), 'One fewer one. 3 tens and 3 ones. 33 in all.');
  assert.equal(placeValueWords({ tens: 2, ones: 9 }, 'swap-up', false), 'There are not 10 ones. 2 tens and 9 ones. 29 in all.');
  assert.equal(placeValueWords({ tens: 0, ones: 4 }, 'swap-down', false), 'There is no ten to swap. 0 tens and 4 ones. 4 in all.');
  assert.equal(placeValueWords({ tens: 10, ones: 0 }, 'ten-add', false), 'It is full. 10 tens and 0 ones. 100 in all.');
  assert.equal(placeValueWords({ tens: 0, ones: 0 }, 'one-take', false), 'There are no ones to take. 0 tens and 0 ones. 0 in all.');
  assert.equal(buttonLabel('ten-add'), 'Add a ten');
  assert.equal(buttonLabel('one-take'), 'Take a one');
  assert.equal(buttonLabel('swap-up'), 'Swap 10 ones for 1 ten');
  assert.equal(buttonLabel('swap-down'), 'Swap 1 ten for 10 ones');
  assert.equal(groupLabel({ tens: 2, ones: 3 }), 'The number. 2 tens and 3 ones. 23 in all.');
});

test('everything the tool says is short and on the word list', () => {
  const lines = ACTIONS.map(buttonLabel);
  for (const state of [{ tens: 0, ones: 0 }, { tens: 3, ones: 4 }, { tens: 1, ones: 1 }, { tens: 2, ones: 13 }, { tens: 10, ones: 0 }]) {
    lines.push(groupLabel(state));
    for (const action of ACTIONS) for (const moved of [true, false]) lines.push(placeValueWords(state, action, moved));
  }
  for (const line of lines) assert.deepEqual(lintLine(line, { year: 2, allowedWords }), [], line);
});
