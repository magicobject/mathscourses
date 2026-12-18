// The reading scales and logic puzzles under /games/ (docs/starters.md, "Puzzles").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeReadingScales, formatThousandths, parseThousandths, answersRight, LEVEL_SETTINGS as scaleLevels } from '../public/js/reading-scales-logic.mjs';
import { makeLogicPuzzle, allAnswers, countFitting, clueHolds, clueText, itemsRight, LEVEL_SETTINGS as logicLevels } from '../public/js/logic-puzzle-logic.mjs';

const SEEDS = Array.from({ length: 40 }, (_, i) => i * 7919 + 5);

test('thousandths are written and read back exactly, with decimals and negatives', () => {
  assert.deepEqual([2500, -50, 0, 100000, -1000, 125, 1000].map(formatThousandths), ['2.5', '-0.05', '0', '100', '-1', '0.125', '1']);
  assert.equal(parseThousandths('2.5'), 2500);
  assert.equal(parseThousandths(' -0.05 '), -50);
  assert.equal(parseThousandths('\u22120.5'), -500);
  assert.equal(parseThousandths('.25'), 250);
  for (const bad of ['', 'x', '1/2', '1.2.3', '--1', '- 1']) assert.equal(parseThousandths(bad), null, bad);
  for (const value of [0, 7, -7, 125, -2400, 99999]) assert.equal(parseThousandths(formatThousandths(value)), value);
});

test('every reading scales question has its arrow on a mark between the ends, and the answer is that mark', () => {
  for (const level of Object.keys(scaleLevels)) {
    for (const seed of SEEDS) {
      const puzzle = makeReadingScales(level, seed);
      assert.equal(puzzle.questions.length, scaleLevels[level].questions);
      assert.equal(new Set(puzzle.questions.map((q) => `${q.low},${q.step},${q.divisions}`)).size, puzzle.questions.length, 'scales differ within a puzzle');
      for (const q of puzzle.questions) {
        assert.ok(q.mark >= 1 && q.mark <= q.divisions - 1);
        assert.equal(q.answer, q.low + q.mark * q.step);
      }
    }
  }
  assert.deepEqual(makeReadingScales('hard', 4), makeReadingScales('hard', 4));
  const hardAnswers = SEEDS.flatMap((seed) => makeReadingScales('hard', seed).questions.map((q) => q.answer));
  assert.ok(hardAnswers.some((value) => value < 0), 'hard has negative answers');
  assert.ok(SEEDS.flatMap((seed) => makeReadingScales('medium', seed).questions).some((q) => q.answer % 1000 !== 0), 'medium has decimals');
});

test('reading scales checking', () => {
  const puzzle = makeReadingScales('medium', 3);
  const typed = puzzle.questions.map((q) => formatThousandths(q.answer));
  assert.ok(answersRight(puzzle, typed).every(Boolean));
  typed[2] = '';
  assert.equal(answersRight(puzzle, typed)[2], false);
});

test('every logic puzzle has exactly one answer and no clue can be taken away, and every clue is true of the answer', () => {
  for (const level of Object.keys(logicLevels)) {
    const { people, categories } = logicLevels[level];
    const answers = allAnswers(people, categories);
    for (const seed of SEEDS) {
      const puzzle = makeLogicPuzzle(level, seed);
      assert.equal(puzzle.people, people);
      assert.equal(countFitting(answers, puzzle.clues), 1, `${level} ${seed}`);
      assert.ok(puzzle.clues.every((clue) => clueHolds(puzzle.answer, clue)));
      for (const clue of puzzle.clues) assert.ok(countFitting(answers, puzzle.clues.filter((other) => other !== clue)) > 1, `${level} ${seed}: a clue is not needed`);
      for (const order of puzzle.answer) assert.deepEqual([...order].sort(), Array.from({ length: people }, (_, i) => i), 'nobody shares');
    }
  }
  assert.deepEqual(makeLogicPuzzle('hard', 8), makeLogicPuzzle('hard', 8));
});

test('logic puzzle clues read as sentences and checking compares each choice', () => {
  assert.equal(clueText({ a: { cat: -1, item: 0 }, b: { cat: 1, item: 2 }, same: true }), 'Asha drinks juice.');
  assert.equal(clueText({ a: { cat: 0, item: 1 }, b: { cat: -1, item: 1 }, same: false }), 'Ben does not have the dog.');
  assert.equal(clueText({ a: { cat: 0, item: 3 }, b: { cat: 1, item: 0 }, same: true }), 'The one who has the fish drinks tea.');
  assert.equal(clueText({ a: { cat: 2, item: 0 }, b: { cat: 1, item: 1 }, same: false }), 'The one who eats an apple does not drink milk.');
  const puzzle = makeLogicPuzzle('easy', 6);
  const typed = Array.from({ length: puzzle.people }, (_, p) => puzzle.answer.map((order) => String(order[p])));
  assert.ok(itemsRight(puzzle, typed).flat().every(Boolean));
  typed[0][1] = '';
  assert.equal(itemsRight(puzzle, typed)[0][1], false);
});
