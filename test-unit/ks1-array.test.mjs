// The KS1 array tool's logic: rows and columns, turning it round, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { safeMax, safeCount, totalOf, changeOne, turnIt, shapeWords, arrayWords, buttonLabel, groupLabel, DEFAULT_MAX } from '../public/js/ks1-array.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));

test('the most per line is a whole number from 1 to 10, else 10', () => {
  assert.equal(safeMax(7), 7);
  for (const bad of [0, 11, -1, 2.5, Number.NaN, undefined]) assert.equal(safeMax(bad), DEFAULT_MAX);
});

test('a count is kept between 1 and the most, and nonsense gives the fallback', () => {
  assert.equal(safeCount(4, 10), 4);
  assert.equal(safeCount(99, 10), 10);
  assert.equal(safeCount(0, 10), 1);
  assert.equal(safeCount(Number.NaN, 10, 3), 3);
  assert.equal(safeCount(2.5, 10, 2), 2);
});

test('the total is rows times columns', () => {
  assert.equal(totalOf({ rows: 3, columns: 4 }), 12);
  assert.equal(totalOf({ rows: 1, columns: 1 }), 1);
});

test('adding or taking a row or column changes one line, stops at the edges and never changes the original', () => {
  const start = { rows: 3, columns: 4 };
  assert.deepEqual(changeOne(start, 'row', 1), { rows: 4, columns: 4 });
  assert.deepEqual(changeOne(start, 'column', -1), { rows: 3, columns: 3 });
  assert.deepEqual(start, { rows: 3, columns: 4 });
  const one = { rows: 1, columns: 2 };
  assert.equal(changeOne(one, 'row', -1), one);
  const full = { rows: 10, columns: 2 };
  assert.equal(changeOne(full, 'row', 1, 10), full);
  assert.equal(changeOne(start, 'diagonal', 1), start);
  assert.equal(changeOne(start, 'row', 2), start);
});

test('turning it swaps rows and columns, keeps the total, and a square stays the same', () => {
  const shape = { rows: 3, columns: 4 };
  const turned = turnIt(shape);
  assert.deepEqual(turned, { rows: 4, columns: 3 });
  assert.equal(totalOf(turned), totalOf(shape));
  assert.deepEqual(turnIt(turned), shape);
  const square = { rows: 3, columns: 3 };
  assert.equal(turnIt(square), square);
  const tall = { rows: 8, columns: 2 };
  assert.equal(turnIt(tall, 5), tall);
});

test('the words say the shape and the total, with plain singular and plural', () => {
  assert.equal(shapeWords({ rows: 3, columns: 4 }), '3 rows of 4. 12 in all.');
  assert.equal(shapeWords({ rows: 1, columns: 5 }), '1 row of 5. 5 in all.');
  assert.equal(arrayWords({ rows: 4, columns: 4 }, 'row-add'), 'One more row. 4 rows of 4. 16 in all.');
  assert.equal(arrayWords({ rows: 3, columns: 3 }, 'column-take'), 'One fewer column. 3 rows of 3. 9 in all.');
  assert.equal(arrayWords({ rows: 4, columns: 3 }, 'turn'), 'Now 4 rows of 3. 12 in all.');
  assert.equal(arrayWords({ rows: 3, columns: 3 }, 'turn', false), 'It is the same. 3 rows of 3. 9 in all.');
  assert.equal(arrayWords({ rows: 10, columns: 2 }, 'row-add', false), 'It is full. 10 rows of 2. 20 in all.');
  assert.equal(arrayWords({ rows: 1, columns: 2 }, 'row-take', false), 'That is the last row. 1 row of 2. 2 in all.');
  assert.equal(buttonLabel('column-add'), 'Add a column');
  assert.equal(buttonLabel('row-take'), 'Take a row');
  assert.equal(buttonLabel('turn'), 'Turn it');
  assert.equal(groupLabel({ rows: 2, columns: 3 }), 'The array. 2 rows of 3. 6 in all.');
});

test('everything the tool says is short and on the word list', () => {
  const lines = ['row-add', 'row-take', 'column-add', 'column-take', 'turn'].map(buttonLabel);
  for (const shape of [{ rows: 1, columns: 1 }, { rows: 3, columns: 4 }, { rows: 10, columns: 10 }]) {
    lines.push(groupLabel(shape));
    for (const action of ['row-add', 'row-take', 'column-add', 'column-take', 'turn']) for (const moved of [true, false]) lines.push(arrayWords(shape, action, moved));
  }
  for (const line of lines) assert.deepEqual(lintLine(line, { year: 2, allowedWords }), [], line);
});
