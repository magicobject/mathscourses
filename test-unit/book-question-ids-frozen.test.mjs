// Saved progress (ticks, review dates, exam marks) is stored against ids like "inequalities-12",
// numbered in page order by addQuestionIds in scripts/book-lib.mjs. Adding a question in front of an
// existing one would move every later student's progress onto the wrong question, so new questions
// go at the end, before "I can...". This freezes the order of the questions a page already had.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const frozen = JSON.parse(readFileSync(new URL('./fixtures/question-ids.json', import.meta.url), 'utf8'));
const questionTexts = (html) => [...html.matchAll(/<div class="q"[^>]*>([\s\S]*?)<\/p>/g)]
  .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80));

for (const [page, texts] of Object.entries(frozen)) {
  test(`${page}: the questions it already had keep their place (and so their saved progress)`, () => {
    const now = questionTexts(readFileSync(new URL(`../src/pages/courses/gcse/${page}.html`, import.meta.url), 'utf8'));
    assert.deepEqual(now.slice(0, texts.length), texts);
  });
}
