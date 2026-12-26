// BIG-59: the letter chart on the secret messages page is a count of the passage printed above it. This recounts the
// passage from the page and checks every bar, every number and the description against it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/pages/big-ideas/secret-messages.html', import.meta.url), 'utf8');
const passage = page.match(/<p id="counted-passage">([^<]+)<\/p>/)[1];
const alphabet = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const countOf = Object.fromEntries(alphabet.map((letter) => [letter, [...passage.toUpperCase()].filter((c) => c === letter).length]));
const WIDTH_OF_ONE = 6;

test('each bar and each number is the count of that letter in the printed passage', () => {
  for (const letter of alphabet) {
    const shown = page.match(new RegExp(`<text data-count="${letter}"[^>]*>(\\d+)`))[1];
    assert.equal(Number(shown), countOf[letter], `the number for ${letter}`);
    const width = page.match(new RegExp(`<rect data-letter="${letter}"[^>]* width="(\\d+)"`))?.[1] ?? 0;
    assert.equal(Number(width), countOf[letter] * WIDTH_OF_ONE, `the bar for ${letter}`);
  }
});

test('each letter, bar and number share a row, in alphabetical order, and only E has the heavy bar', () => {
  alphabet.forEach((letter, row) => {
    const baseline = 16 + row * 18;
    assert.match(page, new RegExp(`y="${baseline}" text-anchor="middle" font-weight="700">${letter}</text>`), `the letter ${letter}`);
    assert.match(page, new RegExp(`<text data-count="${letter}" x="\\d+" y="${baseline}"`), `the number for ${letter}`);
    if (countOf[letter]) assert.match(page, new RegExp(`<rect data-letter="${letter}" x="24" y="${baseline - 12}"`), `the bar for ${letter}`);
  });
  assert.deepEqual([...page.matchAll(/<rect data-letter="(\w)"[^>]* stroke-width="2.5"/g)].map((found) => found[1]), ['E']);
});

test('the description gives the same counts', () => {
  const said = alphabet.map((letter) => `${letter} ${countOf[letter]}`).join(', ');
  assert.ok(page.includes(`The counts are: ${said}.`));
});

test('E is clearly the commonest letter, and it alone is marked so', () => {
  const others = alphabet.filter((letter) => letter !== 'E').map((letter) => countOf[letter]);
  assert.ok(countOf.E >= 1.5 * Math.max(...others), 'E leads by a wide margin');
  assert.equal(page.split(', the most</text>').length - 1, 1);
  assert.match(page, /<text data-count="E"[^>]*>\d+, the most<\/text>/);
});
