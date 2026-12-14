// GCSE percentage-change.html: the multiple-choice solutions and the hint ladders match their own question.
// Written after a review found a question changed to 13% for 4 years whose hint and solution still said 5% and 3 years.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = join(root, 'src', 'pages', 'courses', 'gcse', 'percentage-change.html');
const html = readFileSync(pagePath, 'utf8');

/** Every div.q on the page, from its opening tag to the next question's opening tag (or the end of the page). */
const questionBlocks = [...html.matchAll(/<div class="q"([^>]*)>/g)].map((opening, index, openings) => ({
  attributes: opening[1],
  markup: html.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : html.length),
}));
/** Markup as plain text: tags removed, spaces collapsed. Entities are left as they are on both sides. */
const plainText = (markup) => markup.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const questionText = (question) => plainText(/<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? '');
/** What the question gives the student: its question text plus any exam-style facts list above it. */
const givenText = (question) => [question.markup.match(/<ul class="facts">([\s\S]*?)<\/ul>/)?.[1] ?? '', /<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? ''].map(plainText).join(' ');
const label = (question) => questionText(question).slice(0, 80);

test('the page has questions, and some are multiple choice', () => {
  assert.ok(questionBlocks.length > 30, `found ${questionBlocks.length} questions`);
  assert.ok(questionBlocks.some((question) => /data-type="mc"/.test(question.attributes)));
});

test('every multiple-choice solution contains the text of its correct option', () => {
  for (const question of questionBlocks.filter((block) => /data-type="mc"/.test(block.attributes))) {
    const correctOptions = [...question.markup.matchAll(/<li data-correct>([\s\S]*?)<\/li>/g)].map((option) => plainText(option[1]));
    assert.equal(correctOptions.length, 1, `one correct option: ${label(question)}`);
    const solution = /<div class="solution">([\s\S]*?)<\/div>/.exec(question.markup);
    assert.ok(solution, `solution: ${label(question)}`);
    // Case is ignored: an option starts with a capital letter, the same words mid-sentence do not.
    assert.ok(plainText(solution[1]).toLowerCase().includes(correctOptions[0].toLowerCase()), `the solution to "${label(question)}" does not contain its correct option "${correctOptions[0]}"`);
  }
});

test('every percentage in a hint ladder also appears in its question text (or the facts it gives)', () => {
  for (const question of questionBlocks) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(question.markup);
    if (!ladder) continue;
    const askedText = givenText(question);
    for (const percentage of plainText(ladder[1]).matchAll(/(\d+(?:\.\d+)?)%/g)) {
      if (percentage[1] === '100') continue; // 100% is the whole amount (100% + 5% = 105%), not a rate from the question
      assert.ok(new RegExp(`(^|[^\\d.])${percentage[1].replace('.', '\\.')}%`).test(askedText), `hint percentage ${percentage[0]} is not in the question "${label(question)}"`);
    }
  }
});
