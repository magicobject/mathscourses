// Works out the answers on the Linear algebra page (src/pages/university/linear-algebra.html) by search, by repeating a
// map and by row reduction, not by the algebra on the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questionsOf } from './support/ks3-lints.mjs';
import { EXAMPLE_MAP, FIBONACCI_MAP, GENERAL_SQUARE, STRETCHED_DIRECTION, arrowsFrom, coverCounts } from '../src/book/university/figures/linear-algebra.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const page = PAGE_SOURCES['linear-algebra.html'];
const answerTo = (words) => {
  const found = questionsOf(page).filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return Number(found[0].match(/data-answers="([^";]*)/)[1]);
};
/** The totals of every row, column and diagonal of a square given as rows. */
const lineTotals = (square) => {
  const places = square.map((_, index) => index);
  const last = square.length - 1;
  return [...square, ...places.map((column) => square.map((row) => row[column])), places.map((i) => square[i][i]), places.map((i) => square[i][last - i])]
    .map((line) => line.reduce((sum, entry) => sum + entry, 0));
};
const isMagic = (square) => new Set(lineTotals(square)).size === 1;
const O = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
const A = [[0, 1, -1], [-1, 0, 1], [1, -1, 0]];
const B = [[-1, 1, 0], [1, 0, -1], [0, -1, 1]];
const FAMOUS = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
const mixture = (c, a, b) => O.map((row, i) => row.map((_, j) => c * O[i][j] + a * A[i][j] + b * B[i][j]));
const rankOf = (matrix) => {
  const rows = matrix.map((row) => [...row]);
  let rank = 0;
  for (let column = 0; column < rows[0].length; column += 1) {
    const pivot = rows.findIndex((row, index) => index >= rank && Math.abs(row[column]) > 1e-9);
    if (pivot < 0) continue;
    [rows[rank], rows[pivot]] = [rows[pivot], rows[rank]];
    for (let i = rank + 1; i < rows.length; i += 1) {
      const factor = rows[i][column] / rows[rank][column];
      rows[i] = rows[i].map((entry, j) => entry - factor * rows[rank][j]);
    }
    rank += 1;
  }
  return rank;
};
/** The dimension of the n by n magic squares: the cells, less the independent conditions "this line equals the first row". */
const dimensionOfMagicSquares = (n) => {
  const unitSquares = Array.from({ length: n * n }, (_, cell) => Array.from({ length: n }, (_row, i) => Array.from({ length: n }, (_column, j) => Number(i * n + j === cell))));
  const totals = unitSquares.map(lineTotals);
  const conditions = totals[0].slice(1).map((_, line) => totals.map((total) => total[line + 1] - total[0]));
  return n * n - rankOf(conditions);
};

test('the puzzle square: three numbers leave one magic square', () => {
  const found = [];
  for (let c = -20; c <= 20; c += 1) for (let a = -20; a <= 20; a += 1) for (let b = -20; b <= 20; b += 1) {
    const square = mixture(c, a, b);
    if (square[0][0] === 7 && square[0][1] === 18 && square[1][1] === 10) found.push(square);
  }
  assert.deepEqual(found, [[[7, 18, 5], [8, 10, 12], [15, 2, 13]]]);
  assert.ok(isMagic(found[0]) && lineTotals(found[0])[0] === 30);
  assert.equal(found[0][1][0], answerTo('middle of the left-hand column'));
});

test('the squares in the pictures are magic, and so is their sum', () => {
  const other = [[1, 8, 3], [6, 4, 2], [5, 0, 7]];
  const sum = FAMOUS.map((row, i) => row.map((entry, j) => entry + other[i][j]));
  assert.deepEqual([FAMOUS, other, sum].map((square) => [isMagic(square), lineTotals(square)[0]]), [[true, 15], [true, 12], [true, 27]]);
  assert.deepEqual(sum, [[3, 15, 9], [15, 9, 3], [9, 3, 15]]);
  assert.ok([O, A, B].every(isMagic));
});

test('O, A and B are a basis, and the famous square in terms of them', () => {
  assert.equal(rankOf([O, A, B].map((square) => square.flat())), 3);
  assert.equal(dimensionOfMagicSquares(3), 3);
  assert.deepEqual(mixture(5, answerTo('most famous magic square'), 3), FAMOUS);
});

test('4 by 4 magic squares have dimension 8', () => {
  assert.equal(dimensionOfMagicSquares(4), 8);
  assert.match(page, /4 by 4 magic squares has dimension 8/);
});

test('the one value of k that spoils the basis', () => {
  const spoilers = Array.from({ length: 201 }, (_, index) => index - 100).filter((k) => rankOf([[1, 2], [3, k]]) < 2);
  assert.deepEqual(spoilers, [answerTo('spoil a basis')]);
});

test('the Fibonacci map: five steps, the arrow it only stretches, and the formula', () => {
  const step = ([x, y]) => [y, x + y];
  let arrow = [0, 1];
  for (let count = 0; count < 5; count += 1) arrow = step(arrow);
  assert.equal(arrow[1], answerTo('apply the map five times'));
  let longRun = [0, 1];
  for (let count = 0; count < 60; count += 1) longRun = step(longRun);
  assert.equal((longRun[1] / longRun[0]).toFixed(2), String(answerTo('exactly the same direction')));
  const [p, q] = [(1 + Math.sqrt(5)) / 2, (1 - Math.sqrt(5)) / 2];
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map((n) => Math.round(((p ** n - q ** n) / Math.sqrt(5)) * 1e6) / 1e6), [1, 1, 2, 3, 5, 8, 13]);
});

test('the pictures of the proof: every cell is the same mixture of O, A and B, and the four lines cover the cells as counted', () => {
  for (const [c, a, b] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [5, -1, 3]]) {
    const fromPicture = GENERAL_SQUARE.map((row) => row.map((amounts) => amounts[0] * c + amounts[1] * a + amounts[2] * b));
    assert.deepEqual(fromPicture, mixture(c, a, b));
  }
  assert.deepEqual(coverCounts(), [[1, 1, 1], [1, 4, 1], [1, 1, 1]]);
});

test('the map in the picture is linear, sends the two arrows where the caption says, and is not an option of the question', () => {
  const add = (u, v) => u.map((entry, i) => entry + v[i]);
  assert.deepEqual(EXAMPLE_MAP([1, 0]), [2, 1]);
  assert.deepEqual(EXAMPLE_MAP([0, 1]), [-1, 1]);
  assert.deepEqual(EXAMPLE_MAP(add([3, -2], [1, 5])), add(EXAMPLE_MAP([3, -2]), EXAMPLE_MAP([1, 5])));
  assert.deepEqual(EXAMPLE_MAP([6, -4]), EXAMPLE_MAP([3, -2]).map((entry) => 2 * entry));
  assert.notDeepEqual(EXAMPLE_MAP([1, 0]), [0, 1]);
});

test('the Fibonacci arrows in the picture close in, from side to side, on a direction that the map only stretches', () => {
  const [across, up] = FIBONACCI_MAP([1, STRETCHED_DIRECTION]);
  assert.ok(Math.abs(up / across - STRETCHED_DIRECTION) < 1e-12);
  const arrows = arrowsFrom([0, 1], 5);
  assert.deepEqual(arrows, [[0, 1], [1, 1], [1, 2], [2, 3], [3, 5]]);
  const angleFromDirection = ([x, y]) => Math.atan2(y, x) - Math.atan(STRETCHED_DIRECTION);
  arrows.slice(1).forEach((arrow, index) => {
    const [before, after] = [angleFromDirection(arrows[index]), angleFromDirection(arrow)];
    assert.ok(before * after < 0 && Math.abs(after) < Math.abs(before));
  });
});
