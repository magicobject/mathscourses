// The A-level Statistics book's no-repeat rules (docs/alevel-statistics-plan.md section 7, docs/course-lessons.md
// sections 1 and 5), checked on every Statistics topic page from the first one:
//  1. no question repeats the data of a worked example, a faded example, a Key idea or an earlier question on the page
//     (the same numbers in the same order, the same expression, or the same problem text);
//  2. no question's answer is a number printed in the question itself;
//  3. no "Type it like" sample is the answer.
// A repeat that is intended (a running example asked something genuinely new) goes in ALLOWED_REUSE with its reason.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS } from '../src/book/stats/topics.mjs';
import { problemTextOf, setupOfProblem } from './support/faded-examples.mjs';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'a-level-statistics');

// { page, question: a piece of the question's text, rule: 'repeat' | 'answer-in-question', reason }
const ALLOWED_REUSE = [];

const TAG = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?>/gi;
const textOf = (html) => html.replace(TAG, ' ').replace(/&hellip;/g, ' ').replace(/\s+/g, ' ').trim();
const withoutTypedSample = (html) => html.replace(/Type it like <span class="typed">[\s\S]*?<\/span>\.?/g, ' ');

/** The numbers a text prints, in order, as strings ("1,200" and "&minus;3" read as 1200 and -3). */
export function numbersIn(text) {
  const plain = text.replace(/&minus;|−/g, '-').replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  return (plain.match(/-?\d+(?:\.\d+)?/g) ?? []).map((n) => String(Number(n)));
}

const containsRun = (haystack, needle) => {
  for (let start = 0; start + needle.length <= haystack.length; start += 1) {
    if (needle.every((value, i) => haystack[start + i] === value)) return true;
  }
  return false;
};

/** Everything that sets data on a page, in page order: examples, Key ideas and questions. */
export function settersOn(html) {
  const setters = [];
  const pattern = /<div class="(worked(?: faded)?|key|q)"[^>]*>([\s\S]*?)(?=<div class="(?:worked|key|q)[" ]|<\/section>)/g;
  for (const match of html.matchAll(pattern)) {
    const [, kind, body] = match;
    const line = html.slice(0, match.index).split('\n').length;
    if (kind === 'q') {
      const qtext = /<p class="qtext">([\s\S]*?)<\/p>/.exec(body)?.[1] ?? '';
      const answers = (/data-answers="([^"]*)"/.exec(match[0].slice(0, match[0].indexOf('>') + 1))?.[1] ?? '').split(';').filter(Boolean);
      const typed = [...qtext.matchAll(/<span class="typed">([\s\S]*?)<\/span>/g)].map((m) => textOf(m[1]));
      const problem = textOf(withoutTypedSample(qtext));
      setters.push({ kind, line, problem, setup: setupOfProblem(problem), numbers: numbersIn(problem), answers, typed });
    } else {
      const problem = kind === 'key' ? textOf(body) : problemTextOf(body);
      setters.push({ kind, line, problem, setup: setupOfProblem(problem), numbers: numbersIn(problem) });
    }
  }
  return setters;
}

/** A question repeats an earlier setter when it sets the same problem, the same expressions and numbers in the same
 * order, an expression holding two or more numbers (such as B(20, 0.3)) set again, or a run of three or more of the same
 * numbers in the same order (a data set copied from above). */
export function repeatsEarlier(question, earlier) {
  if (question.problem && question.problem === earlier.problem) return true;
  const isOneExpression = question.setup.length === 1 && question.setup[0].startsWith('{');
  if ((question.setup.length >= 2 || isOneExpression) && question.setup.join(' ') === earlier.setup.join(' ')) return true;
  // A distribution or other expression with two or more numbers in it, such as B(20, 0.3), set again.
  const expressionsWithData = question.setup.filter((part) => part.startsWith('{') && numbersIn(part).length >= 2);
  if (expressionsWithData.some((part) => earlier.setup.includes(part))) return true;
  return question.numbers.length >= 3 && containsRun(earlier.numbers, question.numbers);
}

const sameValue = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '');

/** Every broken rule on one page, as readable lines. */
export function noRepeatProblems(page, html, allowed = ALLOWED_REUSE) {
  const isAllowed = (question, rule) => allowed.some((entry) => entry.page === page && entry.rule === rule && question.problem.includes(entry.question));
  const problems = [];
  const setters = settersOn(html);
  setters.forEach((setter, index) => {
    if (setter.kind !== 'q') return;
    const where = `${page}:${setter.line}`;
    const repeated = setters.slice(0, index).find((earlier) => repeatsEarlier(setter, earlier));
    if (repeated && !isAllowed(setter, 'repeat')) problems.push(`${where} repeats the ${repeated.kind === 'q' ? 'question' : repeated.kind} at line ${repeated.line}: "${setter.problem.slice(0, 70)}"`);
    const numericAnswers = setter.answers.filter((answer) => /^-?\d+(?:\.\d+)?$/.test(answer.trim()));
    const printed = numericAnswers.find((answer) => setter.numbers.includes(String(Number(answer))));
    if (printed !== undefined && !isAllowed(setter, 'answer-in-question')) problems.push(`${where} prints its own answer ${printed}: "${setter.problem.slice(0, 70)}"`);
    const typedAnswer = setter.typed.find((sample) => setter.answers.some((answer) => sameValue(sample, answer)));
    if (typedAnswer !== undefined) problems.push(`${where} has the answer as its "Type it like" sample (${typedAnswer})`);
  });
  return problems;
}

// ---------- the detector ----------

const page = (...blocks) => `<section>${blocks.join('\n')}</section>`;
const worked = (problem) => `<div class="worked"><h3>Worked example</h3><p>${problem}</p><ol class="steps"><li>a</li></ol></div>`;
const key = (text) => `<div class="key"><p>${text}</p></div>`;
const question = (qtext, answers = '0.5') => `<div class="q" data-answers="${answers}" data-mode="value"><p class="qtext">${qtext}</p><ol class="ladder"><li>h</li></ol></div>`;

test('the detector flags a data set, an expression or a problem copied from above', () => {
  const data = 'The masses, in grams, are 12, 15, 15, 18 and 21. Find the mean.';
  assert.equal(noRepeatProblems('t', page(worked(data), question('Find the median of the masses 12, 15, 15, 18 and 21.', '15.5'))).length, 1);
  assert.equal(noRepeatProblems('t', page(key('{m:X~B(20, 0.3)} has mean 6.'), question('{m:X~B(20, 0.3)}. Find the variance.', '4.2'))).length, 1);
  assert.equal(noRepeatProblems('t', page(question('Find P(A) when P(A or B) is 0.7.', '0.25'), question('Find P(A) when P(A or B) is 0.7.', '0.25'))).length, 1);
});

test('the detector leaves new data alone, and does not count the "Type it like" sample as data', () => {
  const data = 'The masses, in grams, are 12, 15, 15, 18 and 21. Find the mean.';
  assert.deepEqual(noRepeatProblems('t', page(worked(data), question('The masses, in grams, are 11, 14, 17, 19 and 26. Find the mean. Type it like <span class="typed">2.5</span>.', '17.4'))), []);
});

test('the detector flags an answer printed in its own question and a "Type it like" sample that is the answer', () => {
  assert.deepEqual(noRepeatProblems('t', page(question('A bag has 3 red and 4 blue counters. How many red counters are there?', '3'))), [
    't:1 prints its own answer 3: "A bag has 3 red and 4 blue counters. How many red counters are there?"',
  ]);
  assert.deepEqual(noRepeatProblems('t', page(question('Find P(X = 2) when X ~ B(6, 0.5). Type it like <span class="typed">0.234</span>.', '0.234'))), [
    't:1 has the answer as its "Type it like" sample (0.234)',
  ]);
});

test('an allowed reuse is accepted only for its own page, rule and question', () => {
  const html = page(question('A bag has 3 red and 4 blue counters. How many red counters are there?', '3'));
  const allowed = [{ page: 't', question: 'How many red counters', rule: 'answer-in-question', reason: 'test' }];
  assert.deepEqual(noRepeatProblems('t', html, allowed), []);
  assert.equal(noRepeatProblems('u', html, allowed).length, 1);
});

// ---------- the real pages ----------

const topicIds = new Set(TOPICS.map((t) => t.id));
const livePages = existsSync(pagesFolder) ? readdirSync(pagesFolder).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')).filter((id) => topicIds.has(id)) : [];

test('every live Statistics topic page keeps the no-repeat rules', () => {
  const problems = livePages.flatMap((id) => noRepeatProblems(id, readFileSync(join(pagesFolder, `${id}.html`), 'utf8')));
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('every allowed reuse is still needed (an entry that no longer matches anything is removed)', () => {
  for (const entry of ALLOWED_REUSE) {
    assert.ok(entry.reason, `${entry.page}: an allowed reuse needs a reason`);
    const html = readFileSync(join(pagesFolder, `${entry.page}.html`), 'utf8');
    const withoutIt = noRepeatProblems(entry.page, html, ALLOWED_REUSE.filter((other) => other !== entry));
    assert.ok(withoutIt.length > noRepeatProblems(entry.page, html).length, `${entry.page}: "${entry.question}" is no longer needed`);
  }
});
