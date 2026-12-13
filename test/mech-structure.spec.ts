import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { MECH_TOPICS } from './support/mech-pages';

// Checks that hold across the whole Mechanics book rather than one page (docs/alevel-statistics-engine-design.md,
// section 6). They read the page sources, so they run on every live topic as soon as its page exists:
//  - minimum counts: Check-your-knowledge sets, questions, a Flip it section, a "Help, I'm stuck!" ladder on every question;
//  - every topic names its assumptions in a "Modelling assumptions" section (DfE OT3) and is built round figures: at least
//    MIN_FIGURES drawn by src/book/mech/figure-lib.mjs (a {fig:...} token), because mechanics is solved from a diagram;
//  - a question worth N marks has a mark scheme of exactly N lines.
const PAGES = join(__dirname, '..', 'src', 'pages', 'courses', 'a-level-mechanics');
const liveIds = MECH_TOPICS.map((p) => /\/([a-z0-9-]+)\.html$/.exec(p.path)![1]);
const source = (id: string) => readFileSync(join(PAGES, `${id}.html`), 'utf8');

const MIN_CHECK_SETS = 3;
const MIN_QUESTIONS = 20;
const MIN_FIGURES = 3;

const questionsOf = (html: string) => html.split(/(?=<div class="q[" ])/).slice(1);
const headingsOf = (html: string) => [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());

function structureProblems(id: string, html: string): string[] {
  const problems: string[] = [];
  const headings = headingsOf(html);
  const checkSets = headings.filter((h) => /^Check your knowledge/i.test(h)).length;
  if (checkSets < MIN_CHECK_SETS) problems.push(`${id}: ${checkSets} Check your knowledge sets (at least ${MIN_CHECK_SETS})`);
  if (!headings.some((h) => /^Flip it/i.test(h))) problems.push(`${id}: no Flip it section`);
  if (!headings.some((h) => /^Modelling assumptions$/i.test(h))) problems.push(`${id}: no "Modelling assumptions" section`);
  const figures = (html.match(/\{fig:[a-z0-9-]+\}/g) ?? []).length;
  if (figures < MIN_FIGURES) problems.push(`${id}: ${figures} figures (at least ${MIN_FIGURES})`);
  const questions = questionsOf(html);
  if (questions.length < MIN_QUESTIONS) problems.push(`${id}: ${questions.length} questions (at least ${MIN_QUESTIONS})`);
  questions.forEach((q, i) => {
    if (!/<ol class="ladder">/.test(q)) problems.push(`${id}: question ${i + 1} has no "Help, I'm stuck!" ladder`);
    const marks = Number(/data-marks="(\d+)"/.exec(q)?.[1] ?? 0);
    if (marks > 0) {
      const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q)?.[1] ?? '';
      const lines = (scheme.match(/<li>/g) ?? []).length;
      if (lines !== marks) problems.push(`${id}: question ${i + 1} is worth ${marks} marks but its mark scheme has ${lines} lines`);
    }
  });
  return problems;
}

test('the structure check finds what it is meant to find (a guard against it passing on nothing)', () => {
  const ladder = '<ol class="ladder"><li>a</li></ol>';
  const good = [
    '<h2>Check your knowledge 1</h2><h2>Check your knowledge 2</h2><h2>Check your knowledge 3</h2><h2>Flip it</h2><h2>Modelling assumptions</h2><p>{fig:a-one} {fig:a-two} {fig:a-three}</p>',
    ...Array.from({ length: 19 }, () => `<div class="q" data-mode="value"><p class="qtext">x</p>${ladder}</div>`),
    `<div class="q" data-type="show" data-marks="2"><p class="qtext">x</p>${ladder}<ul class="markscheme"><li>M1</li><li>A1</li></ul></div>`,
  ].join('\n');
  expect(structureProblems('good', good)).toEqual([]);
  const bad = good.replace('<h2>Flip it</h2>', '').replace('<h2>Modelling assumptions</h2>', '').replace('{fig:a-three}', '').replace(ladder, '').replace('<li>A1</li>', '');
  expect(structureProblems('bad', bad)).toEqual([
    'bad: no Flip it section',
    'bad: no "Modelling assumptions" section',
    'bad: 2 figures (at least 3)',
    'bad: question 1 has no "Help, I\'m stuck!" ladder',
    'bad: question 20 is worth 2 marks but its mark scheme has 1 lines',
  ]);
});

test('every live topic page has the minimum structure, names its assumptions and is built round figures', () => {
  const problems = liveIds.flatMap((id) => structureProblems(id, source(id)));
  expect(problems).toEqual([]);
});
