// A grid entry that is exactly equal to the key is right whichever way it is written (0.5 for 1/2, 2/4 for 1/2),
// compared with exact rational arithmetic. A rounded decimal for a fraction that does not terminate is not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, matrixNearly, matrixCellStates, rightValueWrongForm } from '../public/js/book-answer.mjs';
import { exactFraction, sameExactValue } from '../public/js/book-answer-matrix.mjs';

const matrix = (typed, key) => matches(typed, [key], 'matrix');

test('exactFraction reads whole numbers, terminating decimals and fractions exactly, and nothing else', () => {
  assert.deepEqual(exactFraction('0.5'), { numerator: 1n, denominator: 2n });
  assert.deepEqual(exactFraction('-0.25'), { numerator: -1n, denominator: 4n });
  assert.deepEqual(exactFraction(' 2 / 4 '), { numerator: 1n, denominator: 2n });
  assert.deepEqual(exactFraction('.5'), { numerator: 1n, denominator: 2n });
  assert.deepEqual(exactFraction('3'), { numerator: 3n, denominator: 1n });
  for (const notExact of ['', 'x', '1/0', 'sqrt(2)', '1/2/3', '50%', '1e3', '0.5.1', '1 1/2']) assert.equal(exactFraction(notExact), null, notExact);
});

test('sameExactValue: equal values only, with no floating-point tolerance', () => {
  assert.ok(sameExactValue('0.5', '1/2'));
  assert.ok(sameExactValue('-0.25', '-1/4'));
  assert.ok(sameExactValue('2/4', '1/2'));
  assert.ok(sameExactValue('2.0', '2'));
  assert.ok(!sameExactValue('0.333', '1/3'));
  assert.ok(!sameExactValue('0.67', '2/3'));
  assert.ok(!sameExactValue('0.3333333333', '1/3'));
  assert.ok(!sameExactValue('0.1000000000000001', '1/10'));
  assert.ok(!sameExactValue('sqrt(2)', 'sqrt(2)'), 'only plain numbers are compared here');
});

test('a grid box holding an equal decimal or an unsimplified fraction is right', () => {
  assert.ok(matrix('0.5, 0 | 0, 1', '1/2, 0 | 0, 1'));
  assert.ok(matrix('-0.25 | 3', '-1/4 | 3'));
  assert.ok(matrix('2/4, 0 | 0, 1', '1/2, 0 | 0, 1'));
  assert.ok(matrix('1/2, 0 | 0, 1', '0.5, 0 | 0, 1'));
  assert.ok(matrix('3, -1 | 0, 2.0', '3, -1 | 0, 2'));
  assert.equal(matrixNearly('2/4, 0 | 0, 1', ['1/2, 0 | 0, 1']), null);
  assert.deepEqual(matrixCellStates('0.5, 0', ['1/2, 0']).states, [['right', 'right']]);
});

test('a rounded decimal for a fraction that does not terminate is not right, in a grid or anywhere', () => {
  assert.ok(!matrix('0.333, 0', '1/3, 0'));
  assert.ok(!matrix('0.67, 0', '2/3, 0'));
  assert.deepEqual(matrixCellStates('0.333, 0', ['1/3, 0']).states, [['wrong', 'right']]);
  assert.equal(matrixNearly('0.333, 0', ['1/3, 0']), null);
});

test('a surd is still compared as before: the grid has no new way to match it', () => {
  assert.ok(matrix('sqrt(3)/2, 0', 'sqrt(3)/2, 0'));
  assert.ok(!matrix('0.866, 0', 'sqrt(3)/2, 0'));
});

test('an exact-mode question (one that asks for a form) still wants its form', () => {
  assert.ok(!matches('0.5', ['1/2'], 'exact'));
  assert.ok(!matches('2/4', ['1/2'], 'exact'));
  assert.ok(rightValueWrongForm('0.5', ['1/2']));
  assert.ok(matches('0.5', ['1/2'], 'value'));
  assert.ok(!matches('0.333', ['1/3'], 'value'));
});
