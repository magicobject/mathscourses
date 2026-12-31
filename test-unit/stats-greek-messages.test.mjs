// The wrong-answer messages of the A-level Statistics book write a Greek letter as its symbol, as the lesson beside them
// does: "2 cos &theta;", never "2 cos theta". A sentence that introduces a letter, "(the Greek letter theta)", may name it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PAGES = join(dirname(fileURLToPath(import.meta.url)), '../src/pages/courses/a-level-statistics');
const LETTER_NAMES = 'alpha|beta|gamma|delta|epsilon|zeta|eta|theta|iota|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|upsilon|phi|chi|psi|omega';
// Lower case or with a capital first letter: "PI" is the particular integral. A letter name may touch a digit ("2pi").
const capitalised = LETTER_NAMES.replace(/\b[a-z]/g, (first) => first.toUpperCase());
const SPELLED_OUT_LETTER = new RegExp(`(?<![A-Za-z])(${LETTER_NAMES}|${capitalised})(?![A-Za-z])`);

/** The message as a student reads it: {m:...} and MathML draw the symbol themselves, and an entity is a symbol already. */
const readableText = (message) => message
  .replace(/\{m:[^}]*\}/g, ' ')
  .replace(/<math[\s\S]*?<\/math>/g, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&\w+;/g, ' ')
  .replace(/the Greek (capital )?letter \w+/g, ' ');

const messagesIn = (html) => [
  ...[...html.matchAll(/data-why="([^"]*)"/g)].map((m) => m[1]),
  ...[...html.matchAll(/<li\s[^>]*data-if=[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
];
const spelledOutIn = (html) => messagesIn(html).filter((message) => SPELLED_OUT_LETTER.test(readableText(message)));

test('no wrong-answer message spells out a Greek letter', () => {
  const pages = readdirSync(PAGES, { recursive: true }).map(String).filter((file) => file.endsWith('.html'));
  let messageCount = 0;
  for (const page of pages) {
    const html = readFileSync(join(PAGES, page), 'utf8');
    messageCount += messagesIn(html).length;
    assert.deepEqual(spelledOutIn(html), [], `${page}: write the symbol, for example &theta;`);
  }
  assert.ok(messageCount > 100, `the messages were found (${messageCount})`);
});

test('the check notices a spelled-out letter, and leaves symbols and a named introduction alone', () => {
  for (const faulty of ['<li data-why="It is 2 cos theta.">', '<li data-why="Pi cancels.">', '<li data-why="Use 2pi.">', '<li data-if="3">Multiply by omega.</li>']) {
    assert.equal(spelledOutIn(faulty).length, 1, faulty);
  }
  for (const fine of ['<li data-why="It is 2 cos &theta;.">', '<li data-if="3">Use {m:2pi}.</li>', '<li data-if="3">Leave out the PI.</li>', '<li data-why="&rho; (the Greek letter rho) is the density.">']) {
    assert.deepEqual(spelledOutIn(fine), [], fine);
  }
});
