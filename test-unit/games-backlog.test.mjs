// The games backlog round: the tada, the richer tune, evenly spread and crossing word-search words, the speed definition.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tadaNotes } from '../public/js/celebrate.mjs';
import { tuneNotes } from '../public/js/target-number-music.mjs';
import { ROUND_CHOICES } from '../public/js/target-number.mjs';
import { makePuzzle, LEVELS } from '../public/js/word-search-logic.mjs';
import { buildWordBank } from '../src/starters/word-bank.mjs';

test('the tada is a short run up and a held chord, all inside a few seconds', () => {
  const notes = tadaNotes();
  assert.ok(notes.length >= 7);
  for (const note of notes) {
    assert.ok(note.frequency > 100 && note.frequency < 3000 && note.gain > 0 && note.gain < 0.5 && note.duration > 0);
    assert.ok(note.time + note.duration < 2);
  }
});

test('every round length has a tune that ends with the bell and gets a heartbeat drum in its last ten seconds', () => {
  assert.deepEqual(ROUND_CHOICES, [30, 60, 90]);
  for (const seconds of ROUND_CHOICES) {
    const notes = tuneNotes(seconds);
    assert.equal(notes.filter((note) => note.time === seconds).length, 3, 'a three-note bell at the end');
    const drums = notes.filter((note) => note.frequency === 60);
    assert.equal(drums.length, 20, 'one drum on each of the 20 beats in the last ten seconds');
    assert.ok(drums.every((note) => note.time >= seconds - 10 && note.time < seconds));
    assert.equal(notes.filter((note) => note.frequency === 1500 || note.frequency === 900).length, seconds * 2, 'a tick on every beat');
    assert.ok(notes.some((note) => note.wave === 'triangle' && note.gain === 0.17), 'the tune is there');
  }
});

test('word-search words use every direction the level allows, evenly, and often cross', () => {
  const pool = buildWordBank().map((entry) => entry.word);
  for (const level of ['easier', 'harder']) {
    const counts = new Map();
    let crossings = 0;
    for (let seed = 1; seed <= 60; seed += 1) {
      const puzzle = makePuzzle(pool, 'mixed', level, seed);
      assert.equal(puzzle.placements.length, 12);
      const cells = new Map();
      for (const p of puzzle.placements) {
        const key = `${p.rowStep},${p.columnStep}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
        for (let i = 0; i < p.word.length; i += 1) { const cell = `${p.row + p.rowStep * i},${p.column + p.columnStep * i}`; cells.set(cell, (cells.get(cell) ?? 0) + 1); }
      }
      crossings += [...cells.values()].filter((n) => n > 1).length;
    }
    assert.equal(counts.size, LEVELS[level].length, `${level}: every direction is used`);
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    for (const [direction, n] of counts) assert.ok(n / total < (level === 'easier' ? 0.45 : 0.2), `${level}: ${direction} is ${n}/${total}`);
    assert.ok(crossings > 60, `${level}: words cross (${crossings})`);
  }
});

test('the speed definition says speed and velocity are different things', () => {
  const speed = buildWordBank().find((entry) => entry.word === 'SPEED');
  assert.ok(speed);
  assert.match(speed.definition, /velocity/);
  assert.match(speed.definition, /direction/);
});
