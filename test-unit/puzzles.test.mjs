// The puzzles under /games/: magic square, number pyramid, cross-number and what they share (docs/starters.md, "Puzzles").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankOf, parseLevelCode, levelCode, ordinal, isPrime, LEVEL_IDS } from '../public/js/puzzle-common.mjs';
import { makeMagicSquare, magicTotal, cellsRight, firstUnfinished, LEVEL_SETTINGS as magicLevels } from '../public/js/magic-square-logic.mjs';
import { makeNumberPyramid, coefficients, pyramidFromBase, bricksRight, nextHint, LEVEL_SETTINGS as pyramidLevels } from '../public/js/number-pyramid-logic.mjs';
import { makeCrossNumber, clueValue, clueText, squaresRight, LEVEL_SETTINGS as crossLevels } from '../public/js/cross-number-logic.mjs';

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 3);

test('rankOf counts independent equations', () => {
  assert.equal(rankOf([[1, 0], [0, 1]]), 2);
  assert.equal(rankOf([[1, 2], [2, 4]]), 1);
  assert.equal(rankOf([[1, 1, 0], [0, 1, 1], [1, 2, 1]]), 2);
});

test('puzzle codes round-trip and bad ones are refused', () => {
  assert.deepEqual(parseLevelCode(levelCode('medium', 48213)), { level: 'medium', seed: 48213 });
  for (const bad of ['', 'easy', 'easy-', 'hard-x', 'expert-5', 'easy-1234567890']) assert.equal(parseLevelCode(bad), null, bad);
  assert.deepEqual([...LEVEL_IDS], ['easy', 'medium', 'hard']);
});

test('ordinal and isPrime', () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd']);
  assert.deepEqual([1, 2, 3, 4, 9, 11, 97, 91].map(isPrime), [false, true, true, false, false, true, true, false]);
});

test('every magic square is magic, with distinct positive numbers, and the same seed makes the same one', () => {
  for (const level of Object.keys(magicLevels)) {
    for (const seed of SEEDS) {
      const puzzle = makeMagicSquare(level, seed);
      assert.equal(magicTotal(puzzle.cells), puzzle.total, `${level} ${seed}`);
      assert.equal(new Set(puzzle.cells).size, 9);
      assert.ok(puzzle.cells.every((cell) => cell >= 1));
      assert.equal(puzzle.given.filter(Boolean).length, magicLevels[level].givens);
      assert.equal(puzzle.showTotal, level === 'easy');
    }
  }
  assert.deepEqual(makeMagicSquare('hard', 99), makeMagicSquare('hard', 99));
});

test('a magic square has one solution: any other square with the same givens would not be magic', () => {
  // Brute-force a small case: every square with these givens that is magic must be the puzzle's own.
  for (const seed of SEEDS.slice(0, 15)) {
    const puzzle = makeMagicSquare('easy', seed);
    const free = puzzle.given.flatMap((given, index) => (given ? [] : [index]));
    const limit = Math.max(...puzzle.cells) + 1;
    let found = 0;
    const cells = puzzle.cells.map((cell, index) => (puzzle.given[index] ? cell : 0));
    const walk = (i) => {
      if (i === free.length) { if (magicTotal(cells) !== null && new Set(cells).size === 9) found += 1; return; }
      for (let value = 1; value <= limit; value += 1) { cells[free[i]] = value; walk(i + 1); }
    };
    walk(0);
    assert.equal(found, 1, `seed ${seed}`);
  }
});

test('magic square checking and hints', () => {
  const puzzle = makeMagicSquare('medium', 5);
  const empty = new Array(9).fill(null);
  assert.ok(cellsRight(puzzle, empty).every((right, i) => right === puzzle.given[i]));
  assert.ok(cellsRight(puzzle, puzzle.cells).every(Boolean));
  assert.equal(firstUnfinished(puzzle, puzzle.cells), -1);
  const first = firstUnfinished(puzzle, empty);
  assert.equal(puzzle.given[first], false);
});

test('pyramid coefficients and bricks', () => {
  assert.deepEqual(pyramidFromBase([1, 2, 3]), [[1, 2, 3], [3, 5], [8]]);
  assert.deepEqual(coefficients(4, 3, 0), [1, 3, 3, 1]);
  assert.deepEqual(coefficients(4, 1, 2), [0, 0, 1, 1]);
});

test('every number pyramid is built from its bottom row, has just enough givens, and has one solution', () => {
  for (const level of Object.keys(pyramidLevels)) {
    for (const seed of SEEDS) {
      const puzzle = makeNumberPyramid(level, seed);
      assert.equal(puzzle.rows, pyramidLevels[level].rows);
      assert.deepEqual(puzzle.values, pyramidFromBase(puzzle.values[0]));
      assert.equal(puzzle.given.flat().filter(Boolean).length, puzzle.rows);
      assert.ok(!puzzle.given[0].every(Boolean), 'not just the bottom row');
      const base = puzzle.values[0];
      assert.ok(base.every((brick) => brick >= pyramidLevels[level].base[0] && brick <= pyramidLevels[level].base[1]));
    }
  }
  assert.deepEqual(makeNumberPyramid('hard', 4), makeNumberPyramid('hard', 4));
});

test('a number pyramid has exactly one solution (the givens determine the bottom row)', () => {
  for (const seed of SEEDS.slice(0, 20)) {
    const puzzle = makeNumberPyramid('easy', seed);
    const rows = puzzle.rows;
    const equations = [];
    puzzle.given.forEach((line, row) => line.forEach((given, column) => { if (given) equations.push([...coefficients(rows, row, column), puzzle.values[row][column]]); }));
    assert.equal(rankOf(equations.map((equation) => equation.slice(0, rows))), rows);
    // every bottom row of small numbers matching the givens is the puzzle's own
    let matches = 0;
    const base = new Array(rows).fill(1);
    const walk = (i) => {
      if (i === rows) {
        const values = pyramidFromBase(base);
        if (puzzle.given.every((line, r) => line.every((given, c) => !given || values[r][c] === puzzle.values[r][c]))) matches += 1;
        return;
      }
      for (let v = 0; v <= 40; v += 1) { base[i] = v; walk(i + 1); }
    };
    walk(0);
    assert.equal(matches, 1, `seed ${seed}`);
  }
});

test('pyramid checking and hints', () => {
  const puzzle = makeNumberPyramid('medium', 8);
  const blank = puzzle.values.map((line) => line.map(() => null));
  assert.ok(bricksRight(puzzle, blank).every((line, r) => line.every((right, c) => right === puzzle.given[r][c])));
  assert.ok(bricksRight(puzzle, puzzle.values).flat().every(Boolean));
  assert.equal(nextHint(puzzle, puzzle.values), null);
  assert.ok(nextHint(puzzle, blank));
});

test('every clue is exact: working it out again gives the answer', () => {
  for (const level of Object.keys(crossLevels)) {
    for (const seed of SEEDS) {
      const puzzle = makeCrossNumber(level, seed);
      for (const entry of puzzle.entries) {
        assert.equal(clueValue(entry.clue), entry.value, `${level} ${seed} ${entry.text}`);
        assert.equal(clueText(entry.clue), entry.text);
        assert.ok(Number.isInteger(entry.value) && entry.value > 0);
      }
    }
  }
});

test('every cross-number grid is consistent: the digits spell each answer, no repeats, no leading zero, one piece', () => {
  for (const level of Object.keys(crossLevels)) {
    const { size, maxRun } = crossLevels[level];
    for (const seed of SEEDS) {
      const puzzle = makeCrossNumber(level, seed);
      assert.equal(puzzle.size, size);
      assert.equal(new Set(puzzle.entries.map((entry) => entry.value)).size, puzzle.entries.length, 'no two answers the same');
      for (const entry of puzzle.entries) {
        assert.ok(entry.length >= 2 && entry.length <= maxRun);
        let spelled = '';
        for (let i = 0; i < entry.length; i += 1) spelled += puzzle.digits[entry.row + (entry.direction === 'down' ? i : 0)][entry.column + (entry.direction === 'across' ? i : 0)];
        assert.equal(spelled, String(entry.value));
        assert.notEqual(spelled[0], '0');
      }
      // every white square is in at least one answer, and numbers appear once on each start square
      const covered = new Set();
      for (const entry of puzzle.entries) for (let i = 0; i < entry.length; i += 1) covered.add(`${entry.row + (entry.direction === 'down' ? i : 0)},${entry.column + (entry.direction === 'across' ? i : 0)}`);
      const whites = puzzle.digits.flatMap((line, r) => line.flatMap((d, c) => (d === null ? [] : [`${r},${c}`])));
      assert.deepEqual([...covered].sort(), whites.sort());
      assert.ok(puzzle.entries.every((entry) => puzzle.labels[entry.row][entry.column] === entry.label));
    }
  }
  assert.deepEqual(makeCrossNumber('hard', 21), makeCrossNumber('hard', 21));
});

test('cross-number checking', () => {
  const puzzle = makeCrossNumber('easy', 12);
  const typed = puzzle.digits.map((line) => line.map((digit) => (digit === null ? '' : String(digit))));
  assert.ok(squaresRight(puzzle, typed).flat().every(Boolean));
  const [first] = puzzle.entries;
  typed[first.row][first.column] = String((Number(typed[first.row][first.column]) % 9) + 1);
  assert.equal(squaresRight(puzzle, typed)[first.row][first.column], false);
});

test('the harder cross-number levels use the harder clue kinds, and the easy level does not', () => {
  const kinds = (level) => new Set(SEEDS.flatMap((seed) => makeCrossNumber(level, seed).entries.map((entry) => entry.clue.kind)));
  assert.ok([...kinds('easy')].every((kind) => ['sum', 'difference', 'product', 'double', 'half'].includes(kind)));
  assert.ok(kinds('medium').has('percent') && kinds('medium').has('prime'));
  assert.ok(kinds('hard').has('multiplyAdd') && kinds('hard').has('lcm') && kinds('hard').has('hcf'));
});
