// The KS1 number line tool's logic: the range, where the marker is, hops, and the words said after every change.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeRange, safeJump, safeStart, hopSpot, numbersOn, keySpot, lineWords, numberLabel, DEFAULT_MIN, DEFAULT_MAX } from '../public/js/ks1-number-line.mjs';

const range = { min: 0, max: 20 };

test('the range is whole numbers, short enough, else 0 to 20', () => {
  assert.deepEqual(safeRange(0, 10), { min: 0, max: 10 });
  assert.deepEqual(safeRange(20, 30), { min: 20, max: 30 });
  assert.deepEqual(safeRange(0, 100), { min: 0, max: 100 });
  for (const [low, high] of [[5, 5], [10, 2], [0, 101], [-1, 5], [0.5, 4], [Number.NaN, 4], [undefined, undefined]]) assert.deepEqual(safeRange(low, high), { min: DEFAULT_MIN, max: DEFAULT_MAX });
});

test('a jump is 1, 2, 5 or 10, else 1', () => {
  for (const good of [1, 2, 5, 10]) assert.equal(safeJump(good), good);
  for (const bad of [0, 3, -1, 2.5, Number.NaN, undefined]) assert.equal(safeJump(bad), 1);
});

test('the marker starts on the line, and nonsense starts it at the first number', () => {
  assert.equal(safeStart(7, range), 7);
  assert.equal(safeStart(99, range), 20);
  assert.equal(safeStart(-4, range), 0);
  assert.equal(safeStart(Number.NaN, { min: 5, max: 9 }), 5);
});

test('hops go on and back by the jump, and stop at the ends of the line', () => {
  assert.equal(hopSpot(3, 1, 1, range), 4);
  assert.equal(hopSpot(3, -1, 2, range), 1);
  assert.equal(hopSpot(3, 1, 5, range), 8);
  assert.equal(hopSpot(18, 1, 10, range), 20);
  assert.equal(hopSpot(2, -1, 5, range), 0);
  assert.equal(hopSpot(5, 1, 3, range), 6, 'a bad jump is a jump of 1');
});

test('the numbers on the line run in order from the start to the end', () => {
  assert.deepEqual(numbersOn({ min: 3, max: 6 }), [3, 4, 5, 6]);
  assert.equal(numbersOn(range).length, 21);
});

test('the words say where the marker is, how far it hopped, and why a hop stopped', () => {
  assert.equal(lineWords(7), 'Now on 7.');
  assert.equal(lineWords(7, 5, range), 'Hop on 2. Now on 7.');
  assert.equal(lineWords(3, 8, range), 'Hop back 5. Now on 3.');
  assert.equal(lineWords(20, 20, range), 'That is the end of the line. Now on 20.');
  assert.equal(lineWords(0, 0, range), 'That is the start of the line. Now on 0.');
  for (const sentence of lineWords(12, 2, range).split('. ')) assert.ok(sentence.split(' ').length <= 8, sentence);
});

test('a number label says the number (where the marker is is said by aria-current)', () => {
  assert.equal(numberLabel(0), 'Number 0');
  assert.equal(numberLabel(20), 'Number 20');
});

test('the arrow keys, Home and End move along the line and stop at its ends', () => {
  assert.equal(keySpot(7, 'ArrowRight', range), 8);
  assert.equal(keySpot(7, 'ArrowUp', range), 8);
  assert.equal(keySpot(7, 'ArrowLeft', range), 6);
  assert.equal(keySpot(7, 'ArrowDown', range), 6);
  assert.equal(keySpot(7, 'Home', range), 0);
  assert.equal(keySpot(7, 'End', range), 20);
  assert.equal(keySpot(0, 'ArrowLeft', range), null);
  assert.equal(keySpot(20, 'ArrowRight', range), null);
  for (const other of ['Enter', ' ', 'Tab', 'a']) assert.equal(keySpot(7, other, range), null);
});
