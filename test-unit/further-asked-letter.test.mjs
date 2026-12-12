// Decision (12 Dec 2026, Further Pure clarity review batch 5, round 3): a question that asks for a letter ("Find k",
// "the value of k", "For which values of k") must use that letter in its own maths. A rename that changed the
// asked-for letter but not the equations (the planes held "ky" while the question asked for h) left questions
// that could not be answered; this test catches that.
// A question's maths is every {m:...} in its qtext, plus, for an exam part such as "(d)", its Question's set-up
// (from the "Question N" heading to the first part) and the qtexts of the parts before it, which may fix a value.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'further-pure');
const pageNames = readdirSync(pagesFolder).filter((name) => name.endsWith('.html'));

// Words in the maths shorthand that are names, not products of single-letter variables.
const MATHS_WORDS = new Set([
  'col', 'mat', 'dmat', 'frac', 'sqrt', 'root', 'abs', 'vec', 'hat', 'bar', 'det', 'adj', 'tr',
  'lambda', 'mu', 'alpha', 'beta', 'gamma', 'delta', 'theta', 'phi', 'pi', 'omega', 'sigma', 'rho', 'epsilon',
  'sin', 'cos', 'tan', 'sec', 'cosec', 'cot', 'arcsin', 'arccos', 'arctan',
  'sinh', 'cosh', 'tanh', 'sech', 'cosech', 'coth', 'arsinh', 'arcosh', 'artanh',
  'ln', 'log', 'exp', 'sum', 'int', 'lim', 'oo', 'arg', 'Re', 'Im', 'mod',
]);

const ASKED_LETTER = /(?:\bFind|\bvalues? of)\s+\{m:([a-z])\}/g;
const MATHS_FRAGMENT = /\{m:((?:[^{}]|\{[^{}]*\})*)\}/g;
const EXAM_PART = /^\s*<b>\([a-z]\)<\/b>/;
const QUESTION_HEADING = /<(?:h3|p)[^>]*>(?:<b>)?Question \d+/g;
const QUESTION_BLOCK = /<div class="q"[^>]*>\s*<p class="qtext">([\s\S]*?)<\/p>/g;
const FIRST_PART = /<div class="q"[^>]*>\s*<p class="qtext">\s*<b>\(a\)<\/b>/g;

// Questions whose letter is defined in words or by the page's topic, not in the question's maths: the page, a
// piece of the question's text, and why the letter is still clear.
const LETTER_DEFINED_ELSEWHERE = [
  {
    page: 'conics-focus-directrix.html',
    question: 'Find {m:e}',
    reason: 'e is the eccentricity on every question of this page, a named property of the conic, not an unknown in its equation',
  },
  {
    page: 't-formulae.html',
    question: 'gives two values of {m:t}',
    reason: 't is the page\'s own substitution, t = tan(theta/2), set up in the lesson',
  },
  {
    page: 'further-numerical-methods.html',
    question: 'equally spaced values of {m:x}',
    reason: 'the question describes a table of values; it does not ask for x',
  },
  {
    page: 'arc-length-surface-area.html',
    question: 'Find the value of {m:y} when {m:x=4}',
    reason: 'the curve is given through its arc length s; y is the curve\'s height, which the question asks the student to recover',
  },
];

function isLetterDefinedElsewhere(pageName, qtext) {
  return LETTER_DEFINED_ELSEWHERE.some((entry) => entry.page === pageName && qtext.includes(entry.question));
}

function lettersInMaths(text) {
  const letters = new Set();
  for (const [, maths] of text.matchAll(MATHS_FRAGMENT)) {
    for (const [word] of maths.matchAll(/[A-Za-z]+/g)) {
      if (MATHS_WORDS.has(word)) continue;
      for (const letter of word) letters.add(letter);
    }
  }
  return letters;
}

// Where a page has no "Question N" headings, a question starts at its part (a).
function examContextBefore(html, position) {
  const headings = [...html.matchAll(QUESTION_HEADING)].filter((heading) => heading.index < position);
  const firstParts = [...html.matchAll(FIRST_PART)].filter((part) => part.index <= position);
  const lastStart = (matches) => (matches.length === 0 ? -1 : matches[matches.length - 1].index);
  const start = headings.length > 0 ? lastStart(headings) : lastStart(firstParts);
  if (start < 0) return '';
  const firstPart = html.indexOf('<div class="q"', start);
  const earlierQtexts = [...html.slice(start, position).matchAll(QUESTION_BLOCK)].map(([, qtext]) => qtext);
  return html.slice(start, firstPart) + earlierQtexts.join(' ');
}

function questionsAskingForALetter(html) {
  const questions = [];
  for (const match of html.matchAll(QUESTION_BLOCK)) {
    const qtext = match[1];
    const askedLetters = [...qtext.matchAll(ASKED_LETTER)].map(([, letter]) => letter);
    if (askedLetters.length === 0) continue;
    const withoutAsks = qtext.replace(ASKED_LETTER, '');
    const examContext = EXAM_PART.test(qtext) ? examContextBefore(html, match.index) : '';
    questions.push({ qtext, askedLetters, mathsLetters: lettersInMaths(examContext + withoutAsks) });
  }
  return questions;
}

test('the asked-letter check finds a renamed unknown, and a letter written as a product such as ky', () => {
  const broken = '<div class="q" data-answers="6"><p class="qtext">The planes {m:2x+ky+2z=3} and {m:x=1} '
    + 'do not meet. Find {m:h}. Type only the number.</p></div>';
  const fixed = broken.replace('Find {m:h}', 'Find {m:k}');
  assert.equal(questionsAskingForALetter(broken)[0].mathsLetters.has('h'), false);
  assert.equal(questionsAskingForALetter(fixed)[0].mathsLetters.has('k'), true);
});

test('an exam part reads its letter from its Question set-up', () => {
  const html = '<h3>Question 2</h3><p>The planes {m:2x+y+kz=3} and {m:x=1}.</p>'
    + '<div class="q" data-answers="2"><p class="qtext"><b>(d)</b> Find {m:k}. Type only the number.</p></div>';
  assert.equal(questionsAskingForALetter(html)[0].mathsLetters.has('k'), true);
});

for (const pageName of pageNames) {
  test(`${pageName}: every question that asks for a letter uses it in its maths`, () => {
    const html = readFileSync(join(pagesFolder, pageName), 'utf8');
    for (const { qtext, askedLetters, mathsLetters } of questionsAskingForALetter(html)) {
      if (isLetterDefinedElsewhere(pageName, qtext)) continue;
      for (const letter of askedLetters) {
        assert.ok(mathsLetters.has(letter), `asks for ${letter} but its maths never uses it: ${qtext.trim()}`);
      }
    }
  });
}

test('every LETTER_DEFINED_ELSEWHERE entry still matches at least one question that asks for a letter', () => {
  for (const { page, question } of LETTER_DEFINED_ELSEWHERE) {
    const html = readFileSync(join(pagesFolder, page), 'utf8');
    const matches = questionsAskingForALetter(html).filter(({ qtext }) => qtext.includes(question));
    assert.ok(matches.length > 0, `${page}: "${question}" no longer matches a question; remove the entry`);
  }
});
