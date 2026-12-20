// The KS1 readability lint (docs/ks1-word-list.md): sentence length, banned words, and the word list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lintLine, allowedWordsFrom, wordsOf, sentencesOf, BANNED_WORDS } from '../src/book/ks1/lint-lib.mjs';
import { loadMissions } from '../src/book/ks1/load.mjs';

const allowedWords = allowedWordsFrom(readFileSync(new URL('../docs/ks1-word-list.md', import.meta.url), 'utf8'));
const lint = (text, extra = {}) => lintLine(text, { year: 1, allowedWords, ...extra });

test('the word list is read from the document: everyday, instruction and maths words are in, prose is not', () => {
  for (const word of ['because', 'count', 'bird', 'tap', 'away', 'triangle', 'pictogram', 'o\'clock']) assert.ok(allowedWords.has(word), word);
  for (const word of ['everyday', 'lint', 'phase']) assert.ok(!allowedWords.has(word), word);
});

test('a short sentence of listed words passes', () => {
  assert.deepEqual(lint('Count the birds.'), []);
  assert.deepEqual(lint('How many birds are there?', { kind: 'qtext' }), []);
  assert.deepEqual(lint('Tap the answer. Well done!'), []);
});

test('a long sentence, a word outside the list and a banned word are each named', () => {
  assert.match(lint('Count the birds and then count the cats and then tap the answer.')[0], /words; the most is 8/);
  assert.match(lint('Count the elephants.')[0], /"elephants" is not in the word list/);
  for (const word of BANNED_WORDS) assert.match(lint(`This is ${word} to do.`).join(' '), new RegExp(`"${word}" is not allowed`));
});

test('a question text may be longer than a spoken sentence, up to twelve words', () => {
  const twelve = 'How many of the birds in the tree are on the floor?';
  assert.equal(wordsOf(twelve).length, 12);
  assert.deepEqual(lint(twelve, { kind: 'qtext' }), []);
  assert.equal(lint(twelve).length, 1);
});

test('a plain plural of a listed word is fine', () => {
  assert.deepEqual(lint('Count the birds and the hats.'), []);
});

test('numerals up to 100 are fine and larger ones are not', () => {
  assert.deepEqual(lint('Count to 100.'), []);
  assert.match(lint('Count to 101.')[0], /beyond Year 1/);
});

test('a numeral with an s, as in counting in 5s, is one numeral word', () => {
  assert.deepEqual(lint('Count in 5s.'), []);
  assert.deepEqual(lint('Count in 10s.'), []);
  assert.match(lint('Count in 101s.')[0], /beyond Year 1/);
});

test('sentences split the way the Listen button splits them', () => {
  assert.deepEqual(sentencesOf('Look. How many? Tap one!'), ['Look.', 'How many?', 'Tap one!']);
});

test('no hub line uses a banned word', async () => {
  // Only the banned words are checked here: hub lines are written for the grown-up too, and the full lint is applied
  // to mission pages when they are written (a later stage).
  for (const mission of await loadMissions()) {
    for (const word of BANNED_WORDS) assert.ok(!wordsOf(mission.kid).includes(word), `${mission.id} kid uses "${word}"`);
  }
});
