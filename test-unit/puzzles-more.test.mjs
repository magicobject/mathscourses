// The second batch of puzzles under /games/: missing digits, code cracker and sudoku (docs/starters.md, "Puzzles").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeMissingDigits, solutionCount, digitsRight, nextHint as nextDigit, LEVEL_SETTINGS as digitLevels } from '../public/js/missing-digits-logic.mjs';
import { makeCodeCracker, mark, allCodes, codesFitting, clueText, codeRight, LEVEL_SETTINGS as codeLevels } from '../public/js/code-cracker-logic.mjs';
import { makeSudoku, search, squaresRight, LEVEL_SETTINGS as sudokuLevels } from '../public/js/sudoku-logic.mjs';

const SEEDS = Array.from({ length: 25 }, (_, i) => i * 7919 + 11);

test('every missing-digits addition is right, hides the stated number of digits, and has exactly one answer', () => {
  for (const level of Object.keys(digitLevels)) {
    for (const seed of SEEDS) {
      const puzzle = makeMissingDigits(level, seed);
      assert.equal(puzzle.sums.length, digitLevels[level].sums);
      for (const sum of puzzle.sums) {
        assert.equal(Number(sum.rows[0]) + Number(sum.rows[1]), Number(sum.rows[2]), `${level} ${seed}`);
        assert.equal(solutionCount(sum), 1, `${level} ${seed}`);
        const hidden = sum.hidden.flat().filter(Boolean).length;
        assert.ok(hidden >= 2 && hidden <= digitLevels[level].blanks, `${level} ${seed} hides ${hidden}`);
        assert.ok(sum.hidden.every((line) => line.filter(Boolean).length <= digitLevels[level].perNumber));
      }
    }
  }
  assert.deepEqual(makeMissingDigits('medium', 9), makeMissingDigits('medium', 9));
});

test('solutionCount notices an addition that can be finished in more than one way', () => {
  // ?? + 11 = 23 has one answer; 1? + 1? = 2? has several.
  assert.equal(solutionCount({ rows: ['12', '11', '23'], hidden: [[true, true], [false, false], [false, false]] }), 1);
  assert.equal(solutionCount({ rows: ['12', '11', '23'], hidden: [[false, true], [false, true], [false, true]] }), 2);
});

test('missing digits: checking and hints work through the sums in order', () => {
  const puzzle = makeMissingDigits('easy', 4);
  const blank = puzzle.sums.map((sum) => sum.rows.map((text) => [...text].map(() => '')));
  const first = nextDigit(puzzle, blank);
  assert.ok(first && puzzle.sums[first.sum].hidden[first.row][first.place]);
  const full = puzzle.sums.map((sum) => sum.rows.map((text) => [...text]));
  assert.equal(nextDigit(puzzle, full), null);
  assert.ok(digitsRight(puzzle, full).flat(2).every(Boolean));
  const wrong = puzzle.sums.map((sum) => sum.rows.map((text) => [...text]));
  const { sum, row, place } = first;
  wrong[sum][row][place] = String((Number(wrong[sum][row][place]) + 1) % 10);
  assert.equal(digitsRight(puzzle, wrong)[sum][row][place], false);
});

test('code cracker marks guesses, and every code has exactly one answer from its clues', () => {
  assert.deepEqual(mark([1, 2, 3], [1, 3, 5]), { placed: 1, misplaced: 1 });
  assert.deepEqual(mark([1, 2, 3], [4, 5, 6]), { placed: 0, misplaced: 0 });
  assert.deepEqual(mark([1, 2, 3], [3, 1, 2]), { placed: 0, misplaced: 3 });
  assert.equal(allCodes(3).length, 720);
  assert.equal(allCodes(4).length, 5040);
  for (const level of Object.keys(codeLevels)) {
    const everyCode = allCodes(codeLevels[level].length);
    for (const seed of SEEDS.slice(0, 12)) {
      const puzzle = makeCodeCracker(level, seed);
      assert.equal(puzzle.code.length, codeLevels[level].length);
      assert.equal(new Set(puzzle.code).size, puzzle.length, 'different digits');
      assert.ok(puzzle.clues.length >= 3 && puzzle.clues.length <= 8);
      let fitting = everyCode;
      for (const clue of puzzle.clues) {
        assert.equal(new Set(clue.guess).size, puzzle.length);
        assert.notEqual(clue.guess.join(), puzzle.code.join(), 'a clue never is the code');
        assert.deepEqual({ placed: clue.placed, misplaced: clue.misplaced }, mark(puzzle.code, clue.guess));
        fitting = codesFitting(fitting, clue);
      }
      assert.deepEqual(fitting, [puzzle.code], `${level} ${seed}`);
    }
  }
});

test('code cracker words and checking', () => {
  assert.equal(clueText({ guess: [1, 2, 3], placed: 0, misplaced: 0 }), 'None of these digits is in the code.');
  assert.equal(clueText({ guess: [1, 2, 3], placed: 1, misplaced: 2 }), '1 digit is right and in the right place, and 2 digits are right but in the wrong place.');
  assert.equal(clueText({ guess: [1, 2, 3], placed: 0, misplaced: 1 }), '1 digit is right but in the wrong place.');
  const puzzle = makeCodeCracker('easy', 3);
  const typed = puzzle.code.map(String);
  assert.deepEqual(codeRight(puzzle, typed), [true, true, true]);
  typed[1] = String((puzzle.code[1] + 1) % 10);
  assert.deepEqual(codeRight(puzzle, typed), [true, false, true]);
});

test('every sudoku is a valid grid with the stated number of givens and exactly one solution', () => {
  for (const level of Object.keys(sudokuLevels)) {
    const { size, boxRows, boxCols, givens } = sudokuLevels[level];
    for (const seed of SEEDS.slice(0, level === 'hard' ? 8 : 20)) {
      const puzzle = makeSudoku(level, seed);
      const group = (indices) => assert.deepEqual([...indices.map((i) => puzzle.solution[i])].sort((a, b) => a - b), Array.from({ length: size }, (_, i) => i + 1), `${level} ${seed}`);
      for (let r = 0; r < size; r += 1) group(Array.from({ length: size }, (_, c) => r * size + c));
      for (let c = 0; c < size; c += 1) group(Array.from({ length: size }, (_, r) => r * size + c));
      for (let br = 0; br < size; br += boxRows) for (let bc = 0; bc < size; bc += boxCols) group(Array.from({ length: size }, (_, k) => (br + Math.floor(k / boxCols)) * size + bc + (k % boxCols)));
      assert.equal(puzzle.given.filter(Boolean).length, givens, `${level} ${seed}`);
      const start = puzzle.solution.map((digit, i) => (puzzle.given[i] ? digit : 0));
      assert.equal(search(start, size, boxRows, boxCols, 2).count, 1, `${level} ${seed} one solution`);
    }
  }
  assert.deepEqual(makeSudoku('medium', 5), makeSudoku('medium', 5));
});

test('sudoku checking treats given squares as right and compares the rest with the solution', () => {
  const puzzle = makeSudoku('easy', 2);
  const typed = puzzle.solution.map((digit, i) => (puzzle.given[i] ? '' : String(digit)));
  assert.ok(squaresRight(puzzle, typed).every(Boolean));
  const blankIndex = puzzle.given.indexOf(false);
  typed[blankIndex] = '';
  assert.equal(squaresRight(puzzle, typed)[blankIndex], false);
});
