// Guards added after the independent check of the first GCSE review fixes (December 2026):
//  - a right answer must never also be listed as a wrong-answer slip on the same question;
//  - a wrong-option reason or slip message must not describe the slip as "as just" something (it reads as a put-down).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pagesDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'gcse');
const pageFiles = readdirSync(pagesDir).filter((file) => file.endsWith('.html'));
const readPage = (file) => readFileSync(join(pagesDir, file), 'utf8');

// "just" is fine in "not just the blue ones"; "as just 2" is the put-down form.
const JUST_AS_A_SLIP = /\bas just\b/i;
// A ";" that ends an entity such as &lt; is not a separator.
const splitTokens = (value) => value.split(/(?<!&#?\w+);/).map((token) => token.trim()).filter(Boolean);

// Every question's opening tag and the markup that follows it, up to the next question.
function questionsOf(html) {
  const openings = [...html.matchAll(/<div class="q"([^>]*)>/g)];
  return openings.map((opening, index) => {
    const end = index + 1 < openings.length ? openings[index + 1].index : html.length;
    return { attributes: opening[1], body: html.slice(opening.index, end) };
  });
}

test('no question lists its own right answer as a wrong-answer slip', () => {
  const found = [];
  for (const file of pageFiles) {
    for (const question of questionsOf(readPage(file))) {
      const answers = /data-answers="([^"]*)"/.exec(question.attributes);
      if (!answers) continue;
      const rightAnswers = splitTokens(answers[1]);
      for (const slip of question.body.matchAll(/<li data-if="([^"]*)"/g)) {
        for (const token of splitTokens(slip[1])) {
          if (rightAnswers.includes(token)) found.push(`${file}: "${token}" is both an answer and a slip`);
        }
      }
    }
  }
  assert.deepEqual(found, []);
});

test('wrong-answer messages and reasons do not describe a slip with "as just"', () => {
  const found = [];
  for (const file of pageFiles) {
    for (const [lineIndex, line] of readPage(file).split('\n').entries()) {
      for (const attribute of line.matchAll(/data-why="([^"]*)"/g)) {
        if (JUST_AS_A_SLIP.test(attribute[1])) found.push(`${file}:${lineIndex + 1}: ${attribute[1]}`);
      }
      for (const slip of line.matchAll(/<li data-if="[^"]*">([^<]*)/g)) {
        if (JUST_AS_A_SLIP.test(slip[1])) found.push(`${file}:${lineIndex + 1}: ${slip[1]}`);
      }
    }
  }
  assert.deepEqual(found, []);
});
