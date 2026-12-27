// The KS1 part-whole tool's logic: the whole, the two parts, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { safeWhole, partsOf, moveOne, partWholeWords, moreLabel, groupLabel, DEFAULT_WHOLE, MAX_WHOLE, freeParts, changePart, makeWords, makeGroupLabel } from '../public/js/ks1-part-whole.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));

test('the whole is a whole number from 1 to 20, else 10', () => {
  assert.equal(safeWhole(7), 7);
  assert.equal(safeWhole(20), MAX_WHOLE);
  for (const bad of [0, 21, -1, 2.5, Number.NaN, undefined]) assert.equal(safeWhole(bad), DEFAULT_WHOLE);
});

test('the parts always make the whole, and nonsense is kept safe', () => {
  assert.deepEqual(partsOf(10, 6), { first: 6, second: 4 });
  assert.deepEqual(partsOf(10), { first: 0, second: 10 });
  assert.deepEqual(partsOf(10, 99), { first: 10, second: 0 });
  assert.deepEqual(partsOf(10, -4), { first: 0, second: 10 });
  assert.deepEqual(partsOf(10, Number.NaN), { first: 0, second: 10 });
  assert.deepEqual(partsOf(99, 3), { first: 3, second: 7 });
});

test('moving one across keeps the whole and stops at the edge', () => {
  const start = partsOf(10, 6);
  assert.deepEqual(moveOne(start, 1), { first: 7, second: 3 });
  assert.deepEqual(moveOne(start, 2), { first: 5, second: 5 });
  assert.deepEqual(start, { first: 6, second: 4 }, 'the original is not changed');
  const edge = partsOf(3, 3);
  assert.equal(moveOne(edge, 1), edge);
  const other = partsOf(3, 0);
  assert.equal(moveOne(other, 2), other);
  assert.equal(moveOne(start, 3), start);
  for (let whole = 1; whole <= MAX_WHOLE; whole++) {
    let parts = partsOf(whole, 0);
    for (let step = 0; step < 30; step++) { parts = moveOne(parts, step % 3 === 0 ? 2 : 1); assert.equal(parts.first + parts.second, whole); }
  }
});

test('the words say what moved, both parts and the whole, and which part is empty', () => {
  assert.equal(partWholeWords({ first: 7, second: 3 }, 1), 'One goes to part 1. 7 add 3 makes 10.');
  assert.equal(partWholeWords({ first: 10, second: 0 }, 1, false), 'Part 2 is empty. 10 add 0 makes 10.');
  assert.equal(partWholeWords({ first: 0, second: 10 }, 2, false), 'Part 1 is empty. 0 add 10 makes 10.');
  assert.equal(moreLabel(2), 'Move one to part 2');
  assert.equal(groupLabel({ first: 6, second: 4 }), 'The whole is 10. Part 1 is 6. Part 2 is 4.');
});

test('everything the tool says is short and on the word list', () => {
  const lines = [moreLabel(1), moreLabel(2), 'Whole', 'Part 1', 'Part 2', groupLabel({ first: 6, second: 4 }),
    partWholeWords({ first: 6, second: 4 }, 1), partWholeWords({ first: 0, second: 10 }, 1, false), partWholeWords({ first: 10, second: 0 }, 2, false)];
  for (const line of lines) assert.deepEqual(lintLine(line, { year: 1, allowedWords }), [], line);
});

test('a "make" tool keeps each part between 0 and the number, and the parts need not make it', () => {
  assert.deepEqual(freeParts(18, 9, 6), { first: 9, second: 6 });
  assert.deepEqual(freeParts(18, 99, Number.NaN), { first: 18, second: 0 });
  assert.deepEqual(changePart({ first: 9, second: 6 }, 2, 1, 18), { first: 9, second: 7 });
  assert.deepEqual(changePart({ first: 9, second: 6 }, 1, -1, 18), { first: 8, second: 6 });
  const full = { first: 18, second: 0 };
  assert.equal(changePart(full, 1, 1, 18), full);
  assert.equal(changePart(full, 2, -1, 18), full);
});

test('the words of a "make" tool name each part and never add them up', () => {
  assert.equal(makeWords({ first: 9, second: 6 }, 1, 1), 'Part 1 is 9. Part 2 is 6.');
  assert.equal(makeWords({ first: 0, second: 6 }, 1, -1, false), 'Part 1 is empty. Part 1 is 0. Part 2 is 6.');
  assert.equal(makeWords({ first: 18, second: 6 }, 1, 1, false), 'Part 1 is full. Part 1 is 18. Part 2 is 6.');
  assert.equal(makeGroupLabel({ first: 9, second: 6 }, 18), 'Make 18. Part 1 is 9. Part 2 is 6.');
});
