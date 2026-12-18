// The starters' games (docs/starters.md): the Target Number rules, scoring and solver, the tune, and the word-search maker.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROUND_SECONDS } from '../public/js/target-number.mjs';
import { dealNumbers, dealTarget, evaluateWorking, scoreFor, bestAnswer, shuffled, LOWEST_TARGET, HIGHEST_TARGET, LARGE_NUMBERS } from '../public/js/target-number-logic.mjs';
import { tuneNotes } from '../public/js/target-number-music.mjs';
import { makePuzzle, answerCells, occurrences, seededRandom, parsePuzzleCode, puzzleCode, lineBetween, wordSelected, GRID_SIZE, WORDS_PER_PUZZLE, LEVELS } from '../public/js/word-search-logic.mjs';
import { buildWordBank, TOPIC_LABELS } from '../src/starters/word-bank.mjs';
import { GLOSSARY } from '../src/book/glossary.mjs';

const BANK = buildWordBank();
const TOPIC_IDS = Object.keys(TOPIC_LABELS);
const poolFor = (topic) => BANK.filter((entry) => topic === 'mixed' || entry.topic === topic).map((entry) => entry.word);

const steady = (seed) => seededRandom(seed);

test('the deal gives six numbers: the chosen count of distinct large ones, the rest small', () => {
  for (let large = 0; large <= 4; large += 1) {
    for (let seed = 1; seed <= 25; seed += 1) {
      const numbers = dealNumbers(large, steady(seed));
      assert.equal(numbers.length, 6);
      const bigOnes = numbers.filter((n) => LARGE_NUMBERS.includes(n));
      assert.equal(bigOnes.length, large);
      assert.equal(new Set(bigOnes).size, large, 'no large number twice');
      for (const n of numbers.filter((x) => !LARGE_NUMBERS.includes(x))) assert.ok(n >= 1 && n <= 10);
      for (let value = 1; value <= 10; value += 1) assert.ok(numbers.filter((n) => n === value).length <= 2, 'a small number at most twice');
    }
  }
  assert.throws(() => dealNumbers(5), RangeError);
  assert.throws(() => dealNumbers(-1), RangeError);
});

test('the target is always 101 to 999, and the shuffle keeps every item', () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    const target = dealTarget(steady(seed));
    assert.ok(target >= LOWEST_TARGET && target <= HIGHEST_TARGET);
  }
  assert.equal(dealTarget(() => 0), 101);
  assert.equal(dealTarget(() => 0.9999999), 999);
  assert.deepEqual(shuffled([1, 2, 3, 4, 5], steady(3)).sort(), [1, 2, 3, 4, 5]);
});

test('working is read by the game’s rules', () => {
  const board = [100, 6, 3, 75, 50, 25];
  assert.deepEqual(evaluateWorking('(100 + 6) × 3', board), { ok: true, value: 318 });
  assert.deepEqual(evaluateWorking('100 + 6 * 3', board), { ok: true, value: 118 }, 'times before plus, and * and x are accepted');
  assert.deepEqual(evaluateWorking('100 x 6 ÷ 3', board), { ok: true, value: 200 });
  assert.equal(evaluateWorking('100 − 75 − 25', board).ok, false, 'the − sign is read too');
  assert.equal(evaluateWorking('100 - 75 - 25', board).ok, false, 'a step reaching zero is not allowed');
  assert.equal(evaluateWorking('6 - 100', board).ok, false, 'no negatives');
  assert.equal(evaluateWorking('100 ÷ 3', board).ok, false, 'no fractions');
  assert.equal(evaluateWorking('100 ÷ 0', board).ok, false);
  assert.equal(evaluateWorking('6 + 6', board).ok, false, 'a number used twice when it is on the board once');
  assert.equal(evaluateWorking('7 + 1', board).ok, false, 'a number that is not on the board');
  assert.equal(evaluateWorking('', board).ok, false);
  assert.equal(evaluateWorking('100 +', board).ok, false);
  assert.equal(evaluateWorking('(100 + 6', board).ok, false);
  assert.equal(evaluateWorking('100 + 6)', board).ok, false);
  assert.equal(evaluateWorking('100 6', board).ok, false);
  assert.equal(evaluateWorking('100 ^ 2', board).ok, false);
  assert.equal(evaluateWorking('-5 + 100', board).ok, false, 'no minus sign in front of a number');
  assert.equal(evaluateWorking('6 + eval(1)', board).ok, false, 'nothing is ever run');
  assert.deepEqual(evaluateWorking('6 + 6', [6, 6, 1, 2, 3, 4]), { ok: true, value: 12 }, 'a number that is on the board twice can be used twice');
});

test('scoring: 10 on the target, 7 within 5, 5 within 10, otherwise 0', () => {
  assert.equal(scoreFor(500, 500), 10);
  assert.equal(scoreFor(495, 500), 7);
  assert.equal(scoreFor(505, 500), 7);
  assert.equal(scoreFor(494, 500), 5);
  assert.equal(scoreFor(490, 500), 5);
  assert.equal(scoreFor(489, 500), 0);
});

test('the best answer is a real working that makes its value, and finds a known exact solution', () => {
  const numbers = [100, 25, 50, 75, 3, 6];
  const best = bestAnswer(numbers, 952);
  assert.equal(best.difference, 0, '952 is a famous solvable target for these numbers');
  const check = evaluateWorking(best.working, numbers);
  assert.deepEqual(check, { ok: true, value: 952 });
  for (let seed = 1; seed <= 12; seed += 1) {
    const random = steady(seed);
    const board = dealNumbers(seed % 5, random);
    const target = dealTarget(random);
    const answer = bestAnswer(board, target);
    const reread = evaluateWorking(answer.working, board);
    assert.equal(reread.ok, true, `${answer.working} on ${board} is a legal working`);
    assert.equal(reread.value, answer.value);
    assert.equal(answer.difference, Math.abs(answer.value - target));
  }
  assert.equal(bestAnswer([7, 1, 1, 1, 1, 1], 7).working, '7', 'a number already on the board needs no sum');
});

test('the tune lasts as long as the round, with a bell at the end and no note outside it', () => {
  const notes = tuneNotes(ROUND_SECONDS);
  assert.ok(notes.length > 200);
  const bells = notes.filter((note) => note.time === ROUND_SECONDS);
  assert.equal(bells.length, 3);
  for (const note of notes) {
    assert.ok(note.time >= 0 && note.time <= ROUND_SECONDS);
    assert.ok(note.frequency > 50 && note.frequency < 3000);
    assert.ok(note.gain > 0 && note.gain < 0.5 && note.duration > 0);
    if (note.time !== ROUND_SECONDS) assert.ok(note.time < ROUND_SECONDS);
  }
  assert.equal(notes.filter((note) => note.frequency === 1500 || note.frequency === 900).length, ROUND_SECONDS * 2, 'a tick on every beat');
});

test('the word bank is the glossary’s one-word terms, each with its meaning, and every topic has plenty', () => {
  assert.ok(BANK.length > 100);
  const ids = new Set(GLOSSARY.map((entry) => entry.id));
  for (const entry of BANK) {
    assert.match(entry.word, /^[A-Z]{4,13}$/, entry.word);
    assert.ok(ids.has(entry.id), `${entry.word} links to a glossary entry that exists`);
    assert.ok(entry.definition.length > 10 && !/[{}]/.test(entry.definition), `${entry.word} has a plain definition`);
    assert.ok(entry.topic in TOPIC_LABELS);
  }
  assert.equal(new Set(BANK.map((entry) => entry.word)).size, BANK.length, 'no word twice');
  for (const topic of TOPIC_IDS) assert.ok(poolFor(topic).length >= 18, `${topic} has ${poolFor(topic).length} words`);
  for (const left of ['EXPLAIN', 'HENCE', 'SKETCH', 'WAGE']) assert.ok(!BANK.some((entry) => entry.word === left), `${left} is not a word to hunt for`);
});

test('the maker hides twelve of a topic’s words, each exactly once, in directions the level allows', () => {
  for (const topic of [...TOPIC_IDS, 'mixed']) {
    for (const level of Object.keys(LEVELS)) {
      for (let seed = 1; seed <= 12; seed += 1) {
        const pool = poolFor(topic);
        const puzzle = makePuzzle(pool, topic, level, seed * 977);
        assert.equal(puzzle.grid.length, GRID_SIZE);
        for (const line of puzzle.grid) { assert.equal(line.length, GRID_SIZE); for (const cell of line) assert.match(cell, /^[A-Z]$/); }
        assert.equal(puzzle.words.length, Math.min(WORDS_PER_PUZZLE, pool.length), `${topic} ${level} ${seed}`);
        for (const placement of puzzle.placements) {
          assert.ok(pool.includes(placement.word));
          assert.equal(occurrences(puzzle.grid, placement.word, LEVELS[level]), 1, `${placement.word} appears once in ${topic}-${level}-${seed * 977}`);
          for (let i = 0; i < placement.word.length; i += 1) assert.equal(puzzle.grid[placement.row + placement.rowStep * i][placement.column + placement.columnStep * i], placement.word[i]);
          assert.ok(LEVELS[level].some(([r, c]) => r === placement.rowStep && c === placement.columnStep), 'only directions the level allows');
        }
        assert.ok(answerCells(puzzle.placements).size >= 12 * 3);
      }
    }
  }
});

test('puzzles are random from the seed, and a different seed gives a different choice of words', () => {
  const pool = poolFor('mixed');
  const choices = new Set();
  for (let seed = 1; seed <= 30; seed += 1) choices.add(makePuzzle(pool, 'mixed', 'easier', seed * 131).words.join());
  assert.ok(choices.size >= 28, 'the words vary from puzzle to puzzle');
});

test('the same code makes the same puzzle, and codes are read strictly', () => {
  const pool = poolFor('shape');
  const first = makePuzzle(pool, 'shape', 'harder', 48213);
  assert.deepEqual(makePuzzle(pool, 'shape', 'harder', 48213), first);
  assert.notDeepEqual(makePuzzle(pool, 'shape', 'harder', 48214).grid, first.grid);
  assert.equal(puzzleCode(first), 'shape-harder-48213');
  assert.deepEqual(parsePuzzleCode('shape-harder-48213', TOPIC_IDS), { topic: 'shape', level: 'harder', seed: 48213 });
  assert.deepEqual(parsePuzzleCode('mixed-easier-7', TOPIC_IDS), { topic: 'mixed', level: 'easier', seed: 7 });
  for (const bad of ['', 'cooking-easier-1', 'shape-medium-1', 'shape-easier-', 'shape-easier-1234567890', '<script>', 'shape-easier-1;x']) assert.equal(parsePuzzleCode(bad, TOPIC_IDS), null, bad);
});

test('selecting letters: only a straight line counts, and a word reads either way', () => {
  assert.equal(lineBetween({ row: 2, column: 2 }, { row: 2, column: 2 }), null);
  assert.equal(lineBetween({ row: 0, column: 0 }, { row: 1, column: 2 }), null, 'a knight’s move is not a line');
  assert.deepEqual(lineBetween({ row: 0, column: 0 }, { row: 0, column: 2 }), [{ row: 0, column: 0 }, { row: 0, column: 1 }, { row: 0, column: 2 }]);
  assert.deepEqual(lineBetween({ row: 3, column: 3 }, { row: 1, column: 1 }).length, 3, 'up and to the left');
  assert.deepEqual(lineBetween({ row: 0, column: 4 }, { row: 3, column: 1 }).at(-1), { row: 3, column: 1 }, 'down and to the left');
  const pool = poolFor('mixed');
  const puzzle = makePuzzle(pool, 'mixed', 'harder', 99);
  for (const placement of puzzle.placements) {
    const end = { row: placement.row + placement.rowStep * (placement.word.length - 1), column: placement.column + placement.columnStep * (placement.word.length - 1) };
    const start = { row: placement.row, column: placement.column };
    assert.equal(wordSelected(puzzle.grid, lineBetween(start, end), puzzle.words), placement.word, 'dragged from the first letter');
    assert.equal(wordSelected(puzzle.grid, lineBetween(end, start), puzzle.words), placement.word, 'dragged from the last letter');
  }
  assert.equal(wordSelected(puzzle.grid, lineBetween({ row: 0, column: 0 }, { row: 0, column: 1 }), puzzle.words), null);
});

test('the game pages are built under Teachers, linked from the Teachers page and not from the starters, and send nothing anywhere', () => {
  for (const name of ['index', 'target-number', 'word-search']) {
    const html = readFileSync(new URL(`../public/games/${name}.html`, import.meta.url), 'utf8');
    assert.match(html, /href="\.\.\/teachers\.html"/, `${name} links back to the Teachers page`);
    assert.doesNotMatch(html, /<(?:script|img|iframe|audio|source|link rel="stylesheet")\b[^>]*\b(?:src|href)="(?:https?:)?\/\//, `${name} loads nothing from another host`);
  }
  const teachers = readFileSync(new URL('../public/teachers.html', import.meta.url), 'utf8');
  assert.match(teachers, /href="games\/"/);
  const starters = readFileSync(new URL('../public/starters/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(starters, /games\//, 'the lesson starters page no longer has Games');
  assert.equal(ROUND_SECONDS, 60, 'the round is sixty seconds');
  const logic = readFileSync(new URL('../public/js/target-number-logic.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(logic, /\beval\s*\(|new Function|localStorage|fetch\(/, 'the game never runs text, stores anything or sends anything');
});
