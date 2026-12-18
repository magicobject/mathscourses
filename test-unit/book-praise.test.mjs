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
