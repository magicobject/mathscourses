// The KS1 balance tool's logic: the two sides, how they compare, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { safeMax, safeCount, balanceOf, changeOne, verdictWords, changeText, dotsFor, balanceWords, changeLabel, groupLabel, DEFAULT_MAX, MAX_MAX } from '../public/js/ks1-balance.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));

test('the most a side holds is a whole number from 1 to 20, else 10', () => {
  assert.equal(safeMax(7), 7);
  assert.equal(safeMax(20), MAX_MAX);
  for (const bad of [0, 21, -1, 2.5, Number.NaN, undefined]) assert.equal(safeMax(bad), DEFAULT_MAX);
});

test('a count is kept between 0 and the most, and nonsense gives 0', () => {
  assert.equal(safeCount(4, 10), 4);
  assert.equal(safeCount(99, 10), 10);
  assert.equal(safeCount(-3, 10), 0);
  assert.equal(safeCount(Number.NaN, 10), 0);
  assert.equal(safeCount(2.5, 10), 0);
});

test('the sides are the same, or one has more', () => {
  assert.equal(balanceOf({ left: 3, right: 3 }), 'same');
  assert.equal(balanceOf({ left: 0, right: 0 }), 'same');
  assert.equal(balanceOf({ left: 5, right: 3 }), 'left-more');
  assert.equal(balanceOf({ left: 3, right: 5 }), 'right-more');
});

test('adding or taking one changes one side, stops at the edges and never changes the original', () => {
  const start = { left: 3, right: 5 };
  assert.deepEqual(changeOne(start, 'left', 1), { left: 4, right: 5 });
  assert.deepEqual(changeOne(start, 'right', -1), { left: 3, right: 4 });
  assert.deepEqual(start, { left: 3, right: 5 });
  const empty = { left: 0, right: 2 };
  assert.equal(changeOne(empty, 'left', -1), empty);
  const full = { left: 10, right: 2 };
  assert.equal(changeOne(full, 'left', 1, 10), full);
  assert.deepEqual(changeOne(full, 'left', 1, 12), { left: 11, right: 2 });
  assert.equal(changeOne(start, 'middle', 1), start);
  assert.equal(changeOne(start, 'left', 2), start);
});

test('the words say what happened, both sides and how they compare', () => {
  assert.equal(balanceWords({ left: 4, right: 5 }, 'left', 1), 'One more on the left side. The left side has 4. The right side has 5. The right side has more.');
  assert.equal(balanceWords({ left: 5, right: 5 }, 'left', 1), 'One more on the left side. The left side has 5. The right side has 5. The sides are the same. 5 is the same as 5.');
  assert.equal(balanceWords({ left: 3, right: 4 }, 'right', -1), 'One fewer on the right side. The left side has 3. The right side has 4. The right side has more.');
  assert.equal(balanceWords({ left: 0, right: 2 }, 'left', -1, false), 'The left side has 0. It has no more to take. The right side has more.');
  assert.equal(balanceWords({ left: 10, right: 2 }, 'left', 1, false), 'The left side has 10. It is full. The left side has more.');
  assert.equal(changeLabel('right', 1), 'Add one to the right side');
  assert.equal(changeLabel('left', -1), 'Take one from the left side');
  assert.equal(changeText(1), 'Add one');
  assert.equal(changeText(-1), 'Take one');
  assert.equal(groupLabel({ left: 3, right: 5 }), 'The left side has 3. The right side has 5. The right side has more.');
  assert.equal(verdictWords({ left: 2, right: 2 }), 'The sides are the same. 2 is the same as 2.');
});

test('the dots come in groups of five', () => {
  assert.equal(dotsFor(0), '');
  assert.equal(dotsFor(3), '\u25CF\u25CF\u25CF');
  assert.equal(dotsFor(5), '\u25CF'.repeat(5));
  assert.equal(dotsFor(12), `${'\u25CF'.repeat(5)} ${'\u25CF'.repeat(5)} \u25CF\u25CF`);
});

test('everything the tool says is short and on the word list', () => {
  const states = [{ left: 3, right: 5 }, { left: 5, right: 5 }, { left: 0, right: 10 }];
  const lines = ['Left side', 'Right side', changeText(1), changeText(-1), ...['left', 'right'].flatMap((s) => [changeLabel(s, 1), changeLabel(s, -1)])];
  for (const sides of states) {
    lines.push(groupLabel(sides));
    for (const side of ['left', 'right']) for (const change of [1, -1]) for (const moved of [true, false]) lines.push(balanceWords(sides, side, change, moved));
  }
  for (const line of lines) assert.deepEqual(lintLine(line, { year: 1, allowedWords }), [], line);
});
