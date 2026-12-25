// The KS2 right-answer praise (public/js/book-praise.mjs): warm, varied, short and never false.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KS2_PRAISE, ROUTES, routeTo, ks2Praise } from '../public/js/book-praise.mjs';

const allLines = Object.values(KS2_PRAISE).flat();

test('every route has at least two lines, and the routes are the ones book.mjs can reach', () => {
  assert.deepEqual(Object.keys(KS2_PRAISE).sort(), [...ROUTES].sort());
  for (const route of ROUTES) assert.ok(KS2_PRAISE[route].length >= 2, `${route} needs at least two lines to vary`);
});

test('every line is short, plain and different from every other line', () => {
  assert.equal(new Set(allLines).size, allLines.length, 'a line appears twice');
  for (const line of allLines) {
    assert.ok(line.split(/\s+/).length <= 12, `too long for a 7 to 11 year old: ${line}`);
    assert.doesNotMatch(line, /\b(just|simply|easy|easily|obviously|clearly)\b/i, line);
    assert.doesNotMatch(line, /\b(clever|genius|smart kid)\b/i, `praise the thinking, not the child: ${line}`);
    assert.match(line, /^[\x20-\x7e]+$/, `plain ASCII: ${line}`);
    assert.match(line, /[.!]$/, `ends a sentence: ${line}`);
  }
});

test('the route is the true one: the worked answer first, then a wrong answer, then a clue', () => {
  assert.equal(routeTo({ wrongAnswers: 0, usedClue: false, sawAnswer: false }), 'first-go');
  assert.equal(routeTo({ wrongAnswers: 0, usedClue: true, sawAnswer: false }), 'after-clues');
  assert.equal(routeTo({ wrongAnswers: 2, usedClue: false, sawAnswer: false }), 'after-a-slip');
  assert.equal(routeTo({ wrongAnswers: 1, usedClue: true, sawAnswer: false }), 'after-a-slip');
  assert.equal(routeTo({ wrongAnswers: 0, usedClue: true, sawAnswer: true }), 'after-the-answer');
});

test('no line claims a first go, or working alone, unless that is what happened', () => {
  const claimsNoHelp = /first go|on your own|first time/i;
  for (const route of ROUTES.filter((r) => r !== 'first-go')) {
    for (const line of KS2_PRAISE[route]) assert.doesNotMatch(line, claimsNoHelp, `${route}: ${line}`);
  }
  for (const line of [...KS2_PRAISE['first-go'], ...KS2_PRAISE['after-the-answer']]) assert.doesNotMatch(line, /clue|kept going|fixed|again|mistake/i, line);
});

test('the praise comes from the right route and changes from one right answer to the next', () => {
  const firstGo = { wrongAnswers: 0, usedClue: false, sawAnswer: false };
  const lines = [0, 1, 2, 3, 4, 5, 6, 7].map((turn) => ks2Praise(firstGo, turn, 12345));
  for (const line of lines) assert.ok(KS2_PRAISE['first-go'].includes(line));
  for (let i = 1; i < lines.length; i += 1) assert.notEqual(lines[i], lines[i - 1], 'two right answers in a row said the same thing');
  assert.equal(new Set(lines.slice(0, KS2_PRAISE['first-go'].length)).size, KS2_PRAISE['first-go'].length, 'every line gets its turn');
  assert.ok(KS2_PRAISE['after-a-slip'].includes(ks2Praise({ wrongAnswers: 1, usedClue: false, sawAnswer: false }, 0, 7)));
});

test('a bad turn or seed still gives a line', () => {
  const attempt = { wrongAnswers: 0, usedClue: true, sawAnswer: false };
  for (const [turn, seed] of [[-1, 0], [Number.NaN, 3], [2.5, -9]]) assert.ok(KS2_PRAISE['after-clues'].includes(ks2Praise(attempt, turn, seed)));
});

// ---- KS1 ----
import { readFileSync } from 'node:fs';
import { KS1_PRAISE, KS1_NUDGES, KS1_HERE_IS_WHY, KS1_STILL_STUCK, KS1_CLUE_AFTER_WRONG, ks1Praise, ks1Nudge, ks1OpensClue, ks1SpokenLines } from '../public/js/book-praise.mjs';
import { lintLine, allowedWordsFrom } from '../src/book/ks1/lint-lib.mjs';

const ks1Lines = Object.values(KS1_PRAISE).flat();
const ks1Words = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));

test('KS1: every route has at least two different lines', () => {
  assert.deepEqual(Object.keys(KS1_PRAISE).sort(), [...ROUTES].sort());
  for (const route of ROUTES) assert.ok(KS1_PRAISE[route].length >= 2, `${route} needs at least two lines to vary`);
  assert.equal(new Set(ks1Lines).size, ks1Lines.length, 'a line appears twice');
});

test('KS1: every line a child can be told passes the readability lint (word list, 8 words a sentence)', () => {
  for (const line of [...ks1Lines, ...KS1_NUDGES, KS1_HERE_IS_WHY, KS1_STILL_STUCK]) {
    assert.deepEqual(lintLine(line, { year: 1, allowedWords: ks1Words }), [], line);
    assert.doesNotMatch(line, /\b(clever|genius|smart)\b/i, `praise what the child did, not the child: ${line}`);
  }
});

test('KS1: praise is true of the route, and two right answers in a row never get the same line', () => {
  const firstGo = { wrongAnswers: 0, usedClue: false, sawAnswer: false };
  for (const seed of [0, 1, 7, 1234567]) {
    assert.ok(KS1_PRAISE['first-go'].includes(ks1Praise(firstGo, 0, seed)));
    assert.notEqual(ks1Praise(firstGo, 0, seed), ks1Praise(firstGo, 1, seed));
  }
  for (const line of KS1_PRAISE['after-a-slip']) assert.doesNotMatch(line, /first go/i, line);
  for (const line of KS1_PRAISE['after-clues']) assert.match(line, /clue/i, line);
  assert.ok(KS1_PRAISE['after-a-slip'].includes(ks1Praise({ wrongAnswers: 2, usedClue: true, sawAnswer: false }, 0, 3)));
});

test('KS1: a wrong answer is never "Not yet"; the second one says a clue is here, and the page opens it once', () => {
  for (const line of KS1_NUDGES) assert.match(line, /^Have another go\./, line);
  assert.equal(ks1Nudge(1, 0, 2), 'Have another go.');
  assert.equal(ks1Nudge(2, 0, 2), 'Have another go. Here is a clue.');
  assert.equal(ks1Nudge(2, 1, 2), 'Have another go. Look at the clues.', 'the child had opened one: nothing new opens, so none is promised');
  assert.equal(ks1Nudge(3, 1, 2), 'Have another go. Look at the clues.');
  assert.equal(ks1Nudge(3, 0, 0), 'Have another go.', 'no clue is spoken of where the question has none');
  assert.equal(KS1_CLUE_AFTER_WRONG, 2);
  assert.equal(ks1OpensClue(1, 0, 2), false);
  assert.equal(ks1OpensClue(2, 0, 2), true);
  assert.equal(ks1OpensClue(2, 1, 2), false, 'the child already opened one');
  assert.equal(ks1OpensClue(3, 0, 2), false, 'only once');
  assert.equal(ks1OpensClue(2, 0, 0), false, 'nothing to open');
});

test('KS1: the list for the recordings is every sentence, one each', () => {
  const spoken = ks1SpokenLines();
  assert.equal(new Set(spoken).size, spoken.length);
  for (const sentence of spoken) assert.equal(sentence.match(/[.!?]/g).length, 1, sentence);
  for (const expected of ['Yes!', 'You did it first go.', 'Here is why.', 'Have another go.', 'Here is a clue.', 'Need more help?', 'Ask a friend.']) assert.ok(spoken.includes(expected), expected);
});
