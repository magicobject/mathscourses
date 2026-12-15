import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { FMECH_TOPICS } from './support/fmech-pages';

// Checks that hold across the whole Further Mechanics book (docs/further-mechanics-plan.md, sections 6a and 10). They
// read the page sources, so they run on every live topic as soon as its page exists:
//  - numbered lessons (at least two, so the page has a roadmap), each followed by its own Check your knowledge set;
//  - at least 20 questions, one Flip it section, a "Help, I'm stuck!" ladder on every question;
//  - at least four exam-style questions (with data-marks), each with a mark scheme of one line per mark;
//  - at least three figures;
//  - "Modelling assumptions", "Why it works" and "Where this is used at university" on every topic.
const PAGES = join(__dirname, '..', 'src', 'pages', 'courses', 'further-mechanics');
const liveIds = FMECH_TOPICS.map((p) => /\/([a-z0-9-]+)\.html$/.exec(p.path)![1]);
const source = (id: string) => readFileSync(join(PAGES, `${id}.html`), 'utf8');

const MIN_QUESTIONS = 20;
const MIN_EXAM_QUESTIONS = 4;
const MIN_CHECK_SET_QUESTIONS = 4;
const MAX_CHECK_SET_QUESTIONS = 6;
const MIN_FIGURES = 3;
const REQUIRED_SECTIONS = ['Modelling assumptions', 'Why it works', 'Where this is used at university'];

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
    if (count < MIN_CHECK_SET_QUESTIONS || count > MAX_CHECK_SET_QUESTIONS) problems.push(`${id}: "${heading}" has ${count} questions (${MIN_CHECK_SET_QUESTIONS} to ${MAX_CHECK_SET_QUESTIONS})`);
  });
  if (headings.filter((h) => /^Flip it/i.test(h)).length !== 1) problems.push(`${id}: needs exactly one Flip it section`);
  for (const section of REQUIRED_SECTIONS) if (!headings.includes(section)) problems.push(`${id}: no "${section}" section`);
  const figures = (html.match(/\{fig:[a-z0-9-]+\}/g) ?? []).length;
  if (figures < MIN_FIGURES) problems.push(`${id}: ${figures} figures (at least ${MIN_FIGURES})`);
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
    '<h2>Flip it</h2><h2>Modelling assumptions</h2><h2>Why it works</h2><h2>Where this is used at university</h2>{fig:a-one}{fig:a-two}{fig:a-three}',
    ...Array.from({ length: 8 }, () => plain),
    exam, exam, exam, exam,
  ].join('\n');
  expect(structureProblems('power', good)).toEqual([]);
  const bad = good.replace('<h2>Check your knowledge: mixed review</h2>', '<h2>Mixed</h2>').replace('<h2>Check your knowledge: two</h2>', '').replace('<h2>Why it works</h2>', '').replace('{fig:a-three}', '').replace(ladder, '').replace('<li>A1</li>', '');
  expect(structureProblems('power', bad)).toEqual([
    'power: lesson "2. Two" has no Check your knowledge set after it',
    'power: no "Check your knowledge: mixed review" set',
    'power: no "Why it works" section',
    'power: 2 figures (at least 3)',
    'power: question 1 has no "Help, I\'m stuck!" ladder',
    'power: question 21 is worth 2 marks but its mark scheme has 1 lines',
  ]);
});

test('every live topic page has the structure of plan section 6a', () => {
  const problems = liveIds.flatMap((id) => structureProblems(id, source(id)));
  expect(problems).toEqual([]);
});
