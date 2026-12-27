// Rules every University Maths page keeps (docs/university-maths-authoring.md), checked on the page sources, so that a new
// subject page is checked as soon as its file exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { matches, splitList } from '../public/js/book-answer.mjs';
import { STRANDS } from '../src/book/university/subjects.mjs';
import { LINTS, isMultipleChoice, plainText, questionsOf } from './support/ks3-lints.mjs';
import { PAGE_SOURCES, WRITTEN_SUBJECTS } from './support/university-pages.mjs';

const SUBJECT_HEADINGS = ['A puzzle to start with', 'The question behind it', 'Where you have met it at school', 'A taste', 'What it is used for', 'A little history', 'Where it can take you'];
const attribute = (html, name) => html.match(new RegExp(`${name}="([^"]*)"`))?.[1];

test('every subject page has the seven headings in order, with the puzzle before the plan of the page', () => {
  assert.ok(WRITTEN_SUBJECTS.length >= 1);
  for (const { id, strand, title, source } of WRITTEN_SUBJECTS) {
    assert.deepEqual([...source.matchAll(/<h2>\d\. ([^<]*)<\/h2>/g)].map((match) => match[1]), SUBJECT_HEADINGS, id);
    assert.ok(source.indexOf('<h2>1.') < source.indexOf('{roadmap}') && source.indexOf('{roadmap}') < source.indexOf('<h2>2.'), `${id}: {roadmap} goes between sections 1 and 2`);
    for (const token of ['{when}', '{words}', '{needs-and-leads-to}']) assert.ok(source.includes(token), `${id}: ${token}`);
    assert.ok(strand in STRANDS && source.includes(`class="book strand-${strand}"`), `${id}: the page has the colour of its area`);
    assert.ok(source.includes(`<h1>${title}</h1>`), `${id}: the heading is the subject's title`);
  }
});

test('every subject page has enough to try: typed answers, a choice, a backwards question, clues, and help for a wrong answer', () => {
  for (const { id, source } of WRITTEN_SUBJECTS) {
    const questions = questionsOf(source);
    assert.ok(questions.length >= 3, `${id}: ${questions.length} questions`);
    assert.ok(questions.some(isMultipleChoice) && questions.some((question) => !isMultipleChoice(question)), `${id}: both kinds of question`);
    assert.ok(questions.some((question) => question.split('>')[0].includes('data-reverse')), `${id}: no question marked data-reverse`);
    questions.forEach((question, index) => {
      const where = `${id}, question ${index + 1}`;
      assert.match(question, /<ol class="ladder"><li>/, `${where}: clues`);
      assert.match(question, /<div class="solution">/, `${where}: solution`);
      if (isMultipleChoice(question)) {
        assert.equal(question.split('data-correct').length - 1, 1, `${where}: one right option`);
        assert.equal(question.split('<li data-why=').length, question.split(/<li data-(?:why|correct)/).length - 1, `${where}: every wrong option says why`);
        return;
      }
      const answers = attribute(question, 'data-answers');
      const mode = attribute(question, 'data-mode');
      for (const answer of splitList(answers)) assert.equal(matches(answer, answers, mode), true, `${where}: its own answer is accepted`);
      const slips = [...question.matchAll(/data-if="([^"]*)"/g)].flatMap((match) => splitList(match[1]));
      assert.ok(slips.length > 0, `${where}: no message for a wrong answer`);
      for (const slip of slips) assert.equal(matches(slip, answers, mode), false, `${where}: "${slip}" is treated as a slip and as right`);
    });
  }
});

// The three-option rule is KS3's own; these pages give up to five, like the A-level books.
const { 'mc-options': _ks3OnlyRule, ...SHARED_LINTS } = LINTS;

test('the shared question checks find nothing wrong', () => {
  for (const { id, source } of WRITTEN_SUBJECTS) {
    for (const [name, lint] of Object.entries(SHARED_LINTS)) assert.deepEqual(lint(source), [], `${id}: ${name}`);
  }
});

test('no page uses a word that makes a stuck reader feel worse, or a claim the plan rules out', () => {
  for (const [file, source] of Object.entries(PAGE_SOURCES)) {
    const words = plainText(source);
    assert.doesNotMatch(words, /\b(just|simply|easy|easily|obviously|clearly)\b/i, file);
    assert.doesNotMatch(words, /\u00a3|\bper cent\b|%|\bsalar(y|ies)\b|\bUCAS\b|\bA\*/i, `${file}: no money, percentages or grades`);
    assert.doesNotMatch(words, /\b(Cambridge|Oxford|Warwick|Manchester|Edinburgh|Portsmouth|Sheffield|Durham|Bristol|Leeds|Imperial|St Andrews)\b/, `${file}: names a university`);
    assert.doesNotMatch(words, /\bI (?:am|was|have|had|did|think|found)\b(?! stuck)|\bmy (?:degree|students|university)\b/, `${file}: personal experience`);
  }
});

test('links stay on the site and lead to pages that exist', () => {
  const root = new URL('../src/pages/', import.meta.url);
  for (const [file, source] of Object.entries(PAGE_SOURCES)) {
    for (const [, href] of source.matchAll(/href="([^"#]+)/g)) {
      assert.doesNotMatch(href, /^(https?:)?\/\/|^mailto:/, `${file}: ${href}`);
      const target = new URL(href.endsWith('/') ? `${href}index.html` : href, new URL(`university/${file}`, root));
      assert.ok(existsSync(target), `${file}: ${href} does not exist`);
    }
  }
});

test('every source file of the section is plain ASCII', () => {
  const folders = ['src/pages/university/', 'src/book/university/', 'src/book/university/topics/', 'src/book/university/glossary/', 'src/book/university/figures/', 'src/book/university/figure-parts/', 'src/book/university/term-figures/'];
  for (const folder of folders) {
    const url = new URL(`../${folder}`, import.meta.url);
    for (const file of readdirSync(url).filter((name) => /\.(html|mjs)$/.test(name))) assert.doesNotMatch(readFileSync(new URL(file, url), 'utf8'), /[^\x00-\x7f]/, folder + file);
  }
});
