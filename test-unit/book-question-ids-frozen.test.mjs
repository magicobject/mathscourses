// Saved progress (ticks, review dates, exam marks) is stored against ids like "inequalities-12",
// numbered in page order by addQuestionIds in scripts/book-lib.mjs. Adding a question in front of an
// existing one would move every later student's progress onto the wrong question, so new questions
// go at the end, before "I can...". This freezes the order of the questions a page already had, in every
// course (KS2, KS3, GCSE, A-level, Further Pure, A-level Statistics and Mechanics, Further Statistics).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allQuestionPageKeys, fixturePath, questionTextsOfKey } from '../scripts/question-id-freeze-lib.mjs';

const frozen = JSON.parse(readFileSync(fixturePath, 'utf8'));

for (const [page, texts] of Object.entries(frozen)) {
  test(`${page}: the questions it already had keep their place (and so their saved progress)`, () => {
    assert.deepEqual(questionTextsOfKey(page).slice(0, texts.length), texts);
  });
}

test('every page with questions is frozen (run node scripts/freeze-question-ids.mjs for a new page)', () => {
  assert.deepEqual(allQuestionPageKeys().filter((key) => !(key in frozen)), []);
});
