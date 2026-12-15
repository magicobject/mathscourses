import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { FSTATS_TOPICS } from './support/fstats-pages';

// Checks that hold across the whole Further Statistics book (docs/further-statistics-plan.md, sections 6a and 10). They
// read the page sources, so they run on every live topic as soon as its page exists:
//  - numbered lessons (at least two, so the page has a roadmap), each followed by its own Check your knowledge set;
//  - at least 20 questions, one Flip it section, a "Help, I'm stuck!" ladder on every question;
//  - at least four exam-style questions (with data-marks), each with a mark scheme of one line per mark;
//  - "When this model fails" on the six named-model topics, "Where this is used at university" on every topic.
const PAGES = join(__dirname, '..', 'src', 'pages', 'courses', 'further-statistics');
const liveIds = FSTATS_TOPICS.map((p) => /\/([a-z0-9-]+)\.html$/.exec(p.path)![1]);
const source = (id: string) => readFileSync(join(PAGES, `${id}.html`), 'utf8');

const MIN_QUESTIONS = 20;
const MIN_EXAM_QUESTIONS = 4;
const MIN_CHECK_SET_QUESTIONS = 4;
const MAX_CHECK_SET_QUESTIONS = 6;
const NAMED_MODELS = ['discrete-uniform-binomial', 'poisson', 'geometric', 'negative-binomial', 'continuous-uniform', 'exponential-distribution'];

// Check sets written before the 4-to-6 rule was tightened (15 Dec 2026). Each is listed by page and heading so the rule
// still holds for every other set, and for every new page. Lengthen one of these and delete its line.
const SHORT_SETS_BEFORE_THE_RULE = new Set([
  'chi-squared-contingency: Check your knowledge: flip it', 'chi-squared-goodness-of-fit: Check your knowledge: flip it',
  'continuous-mean-variance: Check your knowledge: flip it', 'continuous-random-variables: Check your knowledge: flip it',
  'continuous-uniform: Check your knowledge: flip it', 'cumulative-distribution-functions: Check your knowledge: flip it',
  'expectation-variance: Check your knowledge: mixed review', 'hypothesis-poisson: Check your knowledge: flip it',
  'large-sample-tests: Check your knowledge: mixed review', 'product-moment-correlation: Check your knowledge: effect size [MEI]',
  'product-moment-correlation: Check your knowledge: flip it', 'regression: Check your knowledge: flip it',
  'spearman-rank: Check your knowledge: flip it', 't-tests: Check your knowledge: flip it', 't-tests: Check your knowledge: mixed review',
  'type-errors-power: Check your knowledge: flip it',
]);

const questionsOf = (html: string) => html.split(/(?=<div class="q[" ])/).slice(1);
const headingsOf = (html: string) => [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());

function structureProblems(id: string, html: string): string[] {
  const problems: string[] = [];
  const headings = headingsOf(html);
  const lessons = headings.map((h, i) => ({ h, i })).filter(({ h }) => /^\d+\.\s/.test(h));
  if (lessons.length < 2) problems.push(`${id}: ${lessons.length} numbered lessons (at least 2, for the roadmap)`);
  lessons.forEach(({ h, i }, n) => {
    if (h.split('.')[0] !== String(n + 1)) problems.push(`${id}: lesson "${h}" is out of order`);
    const nextLesson = lessons[n + 1]?.i ?? headings.length;
    const between = headings.slice(i + 1, nextLesson);
    if (!between.some((x) => /^Check your knowledge/i.test(x))) problems.push(`${id}: lesson "${h}" has no Check your knowledge set after it`);
  });
  if (!headings.some((h) => /^Check your knowledge: mixed review/i.test(h))) problems.push(`${id}: no "Check your knowledge: mixed review" set`);
  html.split(/(?=<h2)/).forEach((section) => {
    const heading = /^<h2[^>]*>([\s\S]*?)<\/h2>/.exec(section)?.[1].replace(/<[^>]+>/g, '').trim() ?? '';
    if (!/^Check your knowledge/i.test(heading)) return;
    const count = questionsOf(section).length;
    if (SHORT_SETS_BEFORE_THE_RULE.has(`${id}: ${heading}`)) return;
    if (count < MIN_CHECK_SET_QUESTIONS || count > MAX_CHECK_SET_QUESTIONS) problems.push(`${id}: "${heading}" has ${count} questions (${MIN_CHECK_SET_QUESTIONS} to ${MAX_CHECK_SET_QUESTIONS})`);
  });
  if (headings.filter((h) => /^Flip it/i.test(h)).length !== 1) problems.push(`${id}: needs exactly one Flip it section`);
  if (!headings.includes('Where this is used at university')) problems.push(`${id}: no "Where this is used at university" section`);
  if (NAMED_MODELS.includes(id) && !headings.includes('When this model fails')) problems.push(`${id}: no "When this model fails" section`);
  if (!html.includes('{page-facts}')) problems.push(`${id}: no {page-facts} (the roadmap and opening blocks)`);
  const questions = questionsOf(html);
  if (questions.length < MIN_QUESTIONS) problems.push(`${id}: ${questions.length} questions (at least ${MIN_QUESTIONS})`);
  let examQuestions = 0;
  questions.forEach((q, i) => {
    if (!/<ol class="ladder">/.test(q)) problems.push(`${id}: question ${i + 1} has no "Help, I'm stuck!" ladder`);
    const marks = Number(/data-marks="(\d+)"/.exec(q)?.[1] ?? 0);
    if (marks > 0) {
      examQuestions += 1;
      const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q)?.[1] ?? '';
      const lines = (scheme.match(/<li>/g) ?? []).length;
      if (lines !== marks) problems.push(`${id}: question ${i + 1} is worth ${marks} marks but its mark scheme has ${lines} lines`);
    }
  });
  if (examQuestions < MIN_EXAM_QUESTIONS) problems.push(`${id}: ${examQuestions} exam-style questions (at least ${MIN_EXAM_QUESTIONS})`);
  return problems;
}

test('the structure check finds what it is meant to find (a guard against it passing on nothing)', () => {
  const ladder = '<ol class="ladder"><li>a</li></ol>';
  const plain = `<div class="q" data-mode="value"><p class="qtext">x</p>${ladder}</div>`;
  const exam = `<div class="q" data-type="show" data-marks="2"><p class="qtext">x</p>${ladder}<ul class="markscheme"><li>M1</li><li>A1</li></ul></div>`;
  const good = [
    '{page-facts}{/page-facts}<h2>1. One</h2><h2>Check your knowledge: one</h2>',
    ...Array.from({ length: 4 }, () => plain),
    '<h2>2. Two</h2><h2>Check your knowledge: two</h2>',
    ...Array.from({ length: 4 }, () => plain),
    '<h2>Check your knowledge: mixed review</h2>',
    ...Array.from({ length: 4 }, () => plain),
    '<h2>Flip it</h2><h2>When this model fails</h2><h2>Where this is used at university</h2>',
    ...Array.from({ length: 8 }, () => plain),
    exam, exam, exam, exam,
  ].join('\n');
  expect(structureProblems('poisson', good)).toEqual([]);
  const bad = good.replace('<h2>Check your knowledge: mixed review</h2>', '<h2>Mixed</h2>').replace('<h2>Check your knowledge: two</h2>', '').replace('<h2>When this model fails</h2>', '').replace(ladder, '').replace('<li>A1</li>', '');
  expect(structureProblems('poisson', bad)).toEqual([
    'poisson: lesson "2. Two" has no Check your knowledge set after it',
    'poisson: no "Check your knowledge: mixed review" set',
    'poisson: no "When this model fails" section',
    'poisson: question 1 has no "Help, I\'m stuck!" ladder',
    'poisson: question 21 is worth 2 marks but its mark scheme has 1 lines',
  ]);
});

test('every live topic page has the structure of plan section 6a', () => {
  const problems = liveIds.flatMap((id) => structureProblems(id, source(id)));
  expect(problems).toEqual([]);
});
