// Decision (owner, 8 Dec 2026): every Further Pure topic's "Exam style" section has at least
// FOUR exam questions. A question is a stem, usually in several parts, worth about 8 to 12
// marks; a lettered part is not a question.
//
// Pages mark questions in two ways, and both are read here (no extra markup is needed):
//  - newer pages head each question "Question N" (an h3 or a bold stem);
//  - older pages have only the parts, each a `div.q` whose question text opens with a
//    label: "(a)" starts a new question, "(b)", "(c)" ... continue it, and a part with no
//    label at all is a single-part question.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MINIMUM_QUESTIONS = 4;

const pagesDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'further-pure');
const topicFiles = readdirSync(pagesDir).filter((file) => file.endsWith('.html') && file !== 'index.html');

// Pages whose exam section is still short of MINIMUM_QUESTIONS, with the questions to be
// written. The list may only shrink: a page that has reached the minimum must be removed
// (the test below fails if it is left in).
const STILL_TO_RAISE = new Set([
  'argand-modulus-argument.html',
  'hyperbolic-calculus.html',
  'hyperbolic-functions.html',
  'improper-integrals-mean-value.html',
  'integrating-factor.html',
  'inverse-hyperbolic.html',
  'inverse-trig-calculus.html',
  'method-of-differences.html',
  'polar-area.html',
  'polar-coordinates.html',
]);

function examSectionOf(html) {
  const start = html.indexOf('<section class="exam-section">');
  assert.notEqual(start, -1, 'no exam section');
  return html.slice(start, html.indexOf('</section>', start));
}

export function countExamQuestions(html) {
  const examSection = examSectionOf(html);
  const numberedStems = examSection.match(/<(?:h3|b)>Question \d+\b/g);
  if (numberedStems) return numberedStems.length;
  const questionTexts = examSection.match(/<p class="qtext">.*$/gm) ?? [];
  return questionTexts.filter((text) => {
    const partLabel = /<b>\(([a-z]+)\)<\/b>/.exec(text);
    return partLabel === null || partLabel[1] === 'a';
  }).length;
}

const questionCounts = new Map(topicFiles.map((file) => [file, countExamQuestions(readFileSync(join(pagesDir, file), 'utf8'))]));

test('the question counter finds both ways of marking questions', () => {
  assert.equal(countExamQuestions('<section class="exam-section"><h3>Question 1 (10 marks)</h3><h3>Question 2 (10 marks)</h3></section>'), 2);
  assert.equal(countExamQuestions('<section class="exam-section"><p class="qtext"><b>(a)</b> x</p>\n<p class="qtext"><b>(b)</b> y</p>\n<p class="qtext">[3 marks] single</p>\n</section>'), 2);
});

test('every Further Pure topic has an exam section', () => {
  assert.ok(topicFiles.length >= 30);
});

test(`every Further Pure exam section has at least ${MINIMUM_QUESTIONS} questions, except those still to raise`, () => {
  const tooFew = topicFiles
    .filter((file) => !STILL_TO_RAISE.has(file) && questionCounts.get(file) < MINIMUM_QUESTIONS)
    .map((file) => `${file}: ${questionCounts.get(file)}`);
  assert.deepEqual(tooFew, []);
});

test('STILL_TO_RAISE only lists pages that exist and are still short, so it only ever shrinks', () => {
  const unknown = [...STILL_TO_RAISE].filter((file) => !questionCounts.has(file));
  assert.deepEqual(unknown, []);
  const alreadyFixed = [...STILL_TO_RAISE].filter((file) => questionCounts.get(file) >= MINIMUM_QUESTIONS);
  assert.deepEqual(alreadyFixed, [], 'these pages now have enough questions: remove them from STILL_TO_RAISE');
});
