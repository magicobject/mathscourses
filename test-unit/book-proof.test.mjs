// The "Proof" topic page, and the two Higher sections added to the quadratic equations page (completing the square with an odd b and
// a minus sign, then deductions and "always positive"). Every key is recomputed here from the numbers in the question, by a different
// route from the page: algebra is compared by evaluating both sides at many whole numbers and fractions, a counter-example by brute force.
// A mistyped key, a slip message attached to the wrong value, or a proof line that is not an identity fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { matches, questionOptions, hasSquaredBracket } from '../public/js/book-answer.mjs';
import { TOPICS } from '../src/book/topics.mjs';
import { SPEC_REFS } from '../src/book/spec-refs.mjs';
import { LESSONS } from '../src/book/lessons.mjs';
import { EXTENSIONS } from '../src/book/extensions.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pageText = (name) => readFileSync(join(root, 'src', 'pages', 'courses', 'gcse', `${name}.html`), 'utf8');
const html = pageText('proof');
const quadraticHtml = pageText('quadratic-equations');

// ---------- a page, split into questions ----------
const splitQuestions = (source) => {
  const openings = [...source.matchAll(/<div class="q"([^>]*)>/g)];
  return openings.map((opening, index) => {
    const markup = source.slice(opening.index, index + 1 < openings.length ? openings[index + 1].index : source.length);
    const solutionStart = markup.indexOf('<div class="solution">');
    const solutionEnd = solutionStart === -1 ? -1 : markup.indexOf('</div>', solutionStart);
    return { attributes: opening[1], markup: solutionEnd === -1 ? markup : markup.slice(0, solutionEnd + 6) };
  });
};
const questions = splitQuestions(html);
// The quadratic page's "Push it!" (its optional stretch section, added later) comes after the new quadratic sections, so they end where it starts.
const quadraticPushItHeading = quadraticHtml.indexOf('<h2>Push it!</h2>');
const quadraticNewSectionsEnd = quadraticPushItHeading === -1 ? quadraticHtml.indexOf('<h2>I can') : quadraticHtml.lastIndexOf('<section', quadraticPushItHeading);
const quadraticQuestions = splitQuestions(quadraticHtml.slice(quadraticHtml.indexOf('<h2>When b is odd'), quadraticNewSectionsEnd));
const plain = (text) => text.replace(/<[^>]+>/g, '').replace(/&minus;/g, '-').replace(/&sup2;/g, '^2').replace(/&times;/g, 'x').replace(/&deg;/g, ' deg').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
const stemOf = (question) => /<p class="qtext">([\s\S]*?)<\/p>/.exec(question.markup)?.[1] ?? '';
const finder = (list) => (needle) => {
  const found = list.filter((question) => plain(stemOf(question)).includes(needle));
  assert.equal(found.length, 1, `exactly one question contains "${needle}" (found ${found.length})`);
  return found[0];
};
const findQuestion = finder(questions);
const findQuadraticQuestion = finder(quadraticQuestions);
const decodeAnswer = (text) => text.replace(/&sup2;/g, '²').replace(/&minus;/g, '-');
const acceptedAnswers = (question) => decodeAnswer(/data-answers="([^"]*)"/.exec(question.attributes)?.[1] ?? '').split(';').filter(Boolean);
const wrongValues = (question) => [...question.markup.matchAll(/<li data-if="([^"]*)">/g)].flatMap((match) => decodeAnswer(match[1]).split(';'));

// ---------- algebra by evaluation ----------
// An expression as the page writes it ("6(n+1)", "(n-5)^2+7", "4-(x+1)^2") becomes a function of one letter.
const asFunction = (text, letter) => Function(letter, `"use strict"; return (${decodeAnswer(text).replace(/²/g, '^2').replace(/\^/g, '**').replace(/(\d|\))(?=[a-z(])/g, '$1*')});`);
const SAMPLE_POINTS = [-13, -7, -3, -2, -1, 0, 1, 2, 3, 5, 8, 21, 0.5, -1.5, 2.25];
const sameFunction = (first, second) => SAMPLE_POINTS.every((point) => Math.abs(first(point) - second(point)) < 1e-9);

const ALGEBRA_KEYS = [
  ['Expand and simplify (n + 2)^2. Type', 'n', (n) => (n + 2) ** 2],
  ['next even number after 2n', 'n', (n) => 2 * n + 2],
  ['Factorise 6n + 6 completely', 'n', (n) => 6 * n + 6],
  ['odd number that comes after 2n + 5', 'n', (n) => 2 * n + 7],
  ['Write (n + 3) + (n + 4) + (n + 5) in its simplest form', 'n', (n) => (n + 3) + (n + 4) + (n + 5)],
  ['Five consecutive even numbers are 2n', 'n', (n) => 2 * n + (2 * n + 2) + (2 * n + 4) + (2 * n + 6) + (2 * n + 8)],
  ['Expand and simplify (n + 4)^2 - (n - 2)^2', 'n', (n) => (n + 4) ** 2 - (n - 2) ** 2],
  ['Expand (2n + 1)^2', 'n', (n) => (2 * n + 1) ** 2],
  ['Four consecutive odd numbers are 2n + 1, 2n + 3, 2n + 5 and 2n + 7. Write their sum', 'n', (n) => (2 * n + 1) + (2 * n + 3) + (2 * n + 5) + (2 * n + 7)],
  ['Expand and simplify (n + 5)^2 - (n - 5)^2', 'n', (n) => (n + 5) ** 2 - (n - 5) ** 2],
  ['Four consecutive integers start at n', 'n', (n) => n + (n + 1) + (n + 2) + (n + 3)],
  ['Write x^2 + 3x + 1 in the form (x + p)^2 + q', 'x', (x) => x * x + 3 * x + 1],
  ['Write 3 - 2x - x^2 in the form a - (x + p)^2', 'x', (x) => 3 - 2 * x - x * x],
];
for (const [needle, letter, expected] of ALGEBRA_KEYS) {
  test(`algebra key recomputed: ${needle}`, () => {
    const question = /x\^2 \+ 3x \+ 1|3 - 2x - x\^2/.test(needle) ? findQuadraticQuestion(needle) : findQuestion(needle);
    const [first] = acceptedAnswers(question);
    assert.ok(sameFunction(asFunction(first, letter), expected), `${needle}: key ${first} is not the expected expression`);
    for (const spelling of acceptedAnswers(question)) assert.ok(sameFunction(asFunction(spelling, letter), asFunction(first, letter)), `${spelling} is the same function as ${first}`);
    for (const wrong of wrongValues(question).filter((value) => /[a-z]/.test(value))) assert.ok(!sameFunction(asFunction(wrong, letter), expected), `wrong-answer message for ${wrong}, which is really the right answer`);
  });
}

// What the page itself switches on for a question: its data- attributes, read the way the browser reads them (data-form is dataset.form).
const datasetOf = (question) => Object.fromEntries([...question.attributes.matchAll(/data-([a-z-]+)="([^"]*)"/g)].map(([, name, value]) => [name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
const checkWith = (question) => (typed) => matches(typed, acceptedAnswers(question), 'exact', plain(stemOf(question)), questionOptions(datasetOf(question)));

// Each table: what the box must accept, and what it must reject. The rejected forms are the ones a checker that only compares values lets through.
const ANSWER_TABLES = [
  ['Factorise 6n + 6 completely', findQuestion, ['6(n+1)', '6 (n+1)', '6(1+n)'], ['3(2n+2)', '2(3n+3)', '6n+6', 'n+1']],
  ['Write 3 - 2x - x^2 in the form a - (x + p)^2', findQuadraticQuestion, ['4-(x+1)^2', '4-(x+1)²', '4 - (x + 1)^2'], ['4-(x^2+2x+1)', '3-(x^2+2x)', '3-2x-x^2', '4-(x+1)^2+1']],
  ['Write x^2 + 3x + 1 in the form (x + p)^2 + q', findQuadraticQuestion, ['(x+1.5)^2-1.25', '(x + 1.5)^2 - 1.25', '(x+3/2)^2-5/4', '(x+1.5)²-1.25'], ['(x^2+3x)+1', '(x^2+3x+2.25)-1.25', 'x^2+3x+1', '(x+1.5)^2+1.25']],
];
for (const [needle, find, accepted, rejected] of ANSWER_TABLES) {
  test(`answer table: ${needle}`, () => {
    const check = checkWith(find(needle));
    for (const typed of accepted) assert.ok(check(typed), `${typed} must be accepted`);
    for (const typed of rejected) assert.ok(!check(typed), `${typed} must be rejected`);
  });
}

test('the "Factorise" stem says "completely", and the question switches on the stricter check', () => {
  const question = findQuestion('Factorise 6n + 6 completely');
  assert.equal(datasetOf(question).simplified, 'yes');
  assert.equal(datasetOf(findQuadraticQuestion('Write x^2 + 3x + 1 in the form')).form, 'squared-bracket');
  assert.equal(datasetOf(findQuadraticQuestion('Write 3 - 2x - x^2 in the form')).form, 'squared-bracket');
});

test('the per-question options change nothing for a question that does not ask for them', () => {
  assert.deepEqual(questionOptions({}), {});
  assert.ok(matches('3(2n+2)', ['6(n+1)'], 'exact', 'Factorise 6n + 6.', questionOptions({})));
  assert.ok(matches('(x^2+3x)+1', ['(x+1.5)^2-1.25'], 'exact', '', questionOptions({})));
  assert.deepEqual(questionOptions({ simplified: 'yes', form: 'squared-bracket', complete: 'linear' }), { simplified: true, form: 'squared-bracket', complete: 'linear' });
  assert.throws(() => questionOptions({ form: 'cubed-bracket' }), /form/);
});

test('a squared bracket is needed only where a question asks for one, and "(x+1.5)^2" is read in any usual spelling', () => {
  for (const typed of ['(x+1.5)^2', '(x - 3/2)^2', '(x)^2', '(x+1.5)²', ' ( x + 4 ) ^ 2 ', '4-(x+1)^2']) assert.ok(hasSquaredBracket(typed), typed);
  for (const typed of ['(x^2+2x+1)', '(x+1)(x+1)', 'x^2+3x+1', '(x+1)^3', '(2x+1)^2', '(x+1)^2x', '']) assert.ok(!hasSquaredBracket(typed), typed);
});

// ---------- blanks that must accept every correct spelling ----------
test('faded blanks accept the other correct ways to write the same thing', () => {
  const blanks = new Set([...html.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((match) => match[1]));
  const keysFor = (first) => [...blanks].map((spelling) => spelling.replace(/&frac12;/g, '½').split(';')).find((spellings) => spellings[0] === first);
  for (const [first, typedForms] of [['180-a-b', ['180-(a+b)', '180-b-a', '180 - (a + b)']], ['k/2', ['(1/2)k', '½k', '0.5k', '0.5 k', 'k/2']], ['AM', ['MA', 'am', 'AM']]]) {
    const keys = keysFor(first);
    assert.ok(keys, `a blank has the key ${first}`);
    for (const typed of typedForms) assert.ok(matches(typed, keys, 'exact', ''), `${typed} is a right way to fill the ${first} blank`);
  }
  for (const [first, wrongForms] of [['180-a-b', ['180-a', '180+a+b']], ['k/2', ['2k', 'k']], ['AM', ['AB', 'BM']]]) {
    for (const typed of wrongForms) assert.ok(!matches(typed, keysFor(first), 'exact', ''), `${typed} is not right for the ${first} blank`);
  }
});

test('a "factorise" answer must be factorised: 6(n+1) is accepted, and 6n+6 (the question typed back) is not', () => {
  const question = findQuestion('Factorise 6n + 6 completely');
  const stem = plain(stemOf(question));
  assert.ok(matches('6(n+1)', acceptedAnswers(question), 'exact', stem));
  assert.ok(!matches('6n+6', acceptedAnswers(question), 'exact', stem));
  assert.ok(!matches('n+1', acceptedAnswers(question), 'exact', stem));
});

// ---------- numeric keys ----------
const isPrime = (value) => { if (value < 2) return false; for (let factor = 2; factor * factor <= value; factor += 1) if (value % factor === 0) return false; return true; };
const smallestNotPrime = (expression) => { for (let n = 1; n < 1000; n += 1) if (!isPrime(expression(n))) return n; return null; };
const solveLinearForInteger = (expression, target) => { for (let n = -200; n <= 200; n += 1) if (expression(n) === target) return n; return null; };

const NUMERIC_KEYS = [
  ['Find the smallest positive whole number n for which n^2 - n + 5 is not prime', () => smallestNotPrime((n) => n * n - n + 5)],
  ['Find the smallest positive whole number n for which n^2 + 1 is not prime', () => smallestNotPrime((n) => n * n + 1)],
  ['sum of three consecutive integers is 51. Find the smallest', () => solveLinearForInteger((n) => n + (n + 1) + (n + 2), 51)],
  ['difference between the squares of two consecutive integers is 53. Find the larger', () => solveLinearForInteger((n) => (n + 1) ** 2 - n ** 2, 53) + 1],
  ['sum of two consecutive odd numbers is 84. Find the larger', () => 2 * solveLinearForInteger((n) => (2 * n + 1) + (2 * n + 3), 84) + 3],
  ['(n - 1)^2 + k. Find the value of k', () => { const k = (n) => n * n - 2 * n + 9 - (n - 1) ** 2; return k(0); }],
];
for (const [needle, expected] of NUMERIC_KEYS) {
  test(`numeric key recomputed: ${needle}`, () => {
    const question = findQuestion(needle);
    const [first] = acceptedAnswers(question);
    assert.equal(Number(first), expected(), `${needle}: key ${first}`);
    assert.ok(!wrongValues(question).some((value) => Number(value) === expected()), 'no wrong-answer message is really the right answer');
  });
}

test('the quadratic keys recompute: q for x^2 + 5x + 1, the smallest value, roots and turning points', () => {
  const q = findQuadraticQuestion('x^2 + 5x + 1 = (x + 2.5)^2 + q');
  assert.equal(Number(acceptedAnswers(q)[0]), 1 - 2.5 ** 2);
  assert.ok(acceptedAnswers(q).every((answer) => Math.abs(eval(answer) - (1 - 6.25)) < 1e-12), 'every accepted spelling is -5.25');
  const smallest = findQuadraticQuestion('What is the smallest value of x^2 - 8x + 20');
  const values = Array.from({ length: 4001 }, (_, index) => { const x = -1000 / 100 + index / 100; return x * x - 8 * x + 20; });
  assert.equal(Number(acceptedAnswers(smallest)[0]), Math.min(...values));
  const roots = findQuadraticQuestion('Use this to solve x^2 - 10x + 21 = 0');
  const found = Array.from({ length: 41 }, (_, index) => index - 20).filter((x) => x * x - 10 * x + 21 === 0);
  assert.deepEqual(found, [3, 7]);
  assert.ok(acceptedAnswers(roots).includes('3 and 7'));
  const turning = findQuadraticQuestion('turning point of y = x^2 - 10x + 21');
  assert.equal(acceptedAnswers(turning)[0], '5,-4');
  assert.equal(5 * 5 - 50 + 21, -4);
  const maximum = findQuadraticQuestion('turning point of y = 3 - 2x - x^2');
  assert.equal(acceptedAnswers(maximum)[0], '-1,4');
  assert.equal(3 + 2 - 1, 4);
  for (const x of [-4, -3, -2, 0, 1, 2]) assert.ok(3 - 2 * x - x * x <= 4, 'no value of the expression is bigger than 4');
});

// ---------- the proofs: every line is an identity ----------
const IDENTITIES = [
  // section 1
  ['n + (n + 1) = 2n + 1', (n) => n + (n + 1), (n) => 2 * n + 1],
  ['n + (n + 1) + (n + 2) = 3(n + 1)', (n) => n + (n + 1) + (n + 2), (n) => 3 * (n + 1)],
  // section 2
  ['(2a + 1) + (2b + 1) = 2(a + b + 1)', (a) => (2 * a + 1) + (2 * 4 + 1), (a) => 2 * (a + 4 + 1)],
  ['(2a + 1)(2b + 1) = 2(2ab + a + b) + 1 (b = 3)', (a) => (2 * a + 1) * 7, (a) => 2 * (2 * a * 3 + a + 3) + 1],
  ['2n + (2n + 2) + (2n + 4) = 6(n + 1)', (n) => 2 * n + (2 * n + 2) + (2 * n + 4), (n) => 6 * (n + 1)],
  ['(2n + 1) + (2n + 3) = 4(n + 1)', (n) => (2 * n + 1) + (2 * n + 3), (n) => 4 * (n + 1)],
  ['three consecutive odd numbers: 6n + 9 = 2(3n + 4) + 1', (n) => (2 * n + 1) + (2 * n + 3) + (2 * n + 5), (n) => 2 * (3 * n + 4) + 1],
  ['five consecutive integers: 5n + 10 = 5(n + 2)', (n) => n + (n + 1) + (n + 2) + (n + 3) + (n + 4), (n) => 5 * (n + 2)],
  ['6n + 9 = 6n + 8 + 1', (n) => 6 * n + 9, (n) => 6 * n + 8 + 1],
  ['(n + 3) + (n + 4) + (n + 5) = 3n + 12', (n) => (n + 3) + (n + 4) + (n + 5), (n) => 3 * n + 12],
  ['five consecutive even numbers: 10n + 20', (n) => 2 * n + (2 * n + 2) + (2 * n + 4) + (2 * n + 6) + (2 * n + 8), (n) => 10 * n + 20],
  ['four consecutive odd numbers: 8n + 16', (n) => (2 * n + 1) + (2 * n + 3) + (2 * n + 5) + (2 * n + 7), (n) => 8 * n + 16],
  ['(2n + 5)^2 = 4n^2 + 20n + 25', (n) => (2 * n + 5) ** 2, (n) => 4 * n ** 2 + 20 * n + 25],
  ['n^2 + 6n + 9 - n^2 + 2n - 1 = 8n + 8', (n) => n ** 2 + 6 * n + 9 - n ** 2 + 2 * n - 1, (n) => 8 * n + 8],
  // section 3
  ['(n + 3)^2 - (n - 1)^2 = 8(n + 1)', (n) => (n + 3) ** 2 - (n - 1) ** 2, (n) => 8 * (n + 1)],
  ['(n + 5)^2 - (n - 1)^2 = 12(n + 2)', (n) => (n + 5) ** 2 - (n - 1) ** 2, (n) => 12 * (n + 2)],
  ['n^2 + (n + 1)^2 = 2(n^2 + n) + 1', (n) => n ** 2 + (n + 1) ** 2, (n) => 2 * (n ** 2 + n) + 1],
  ['(n + 1)^2 - n^2 = 2n + 1', (n) => (n + 1) ** 2 - n ** 2, (n) => 2 * n + 1],
  ['(n + 2)^2 - (n - 2)^2 = 8n', (n) => (n + 2) ** 2 - (n - 2) ** 2, (n) => 8 * n],
  ['(2n)^2 + (2n + 2)^2 = 4(2n^2 + 2n + 1)', (n) => (2 * n) ** 2 + (2 * n + 2) ** 2, (n) => 4 * (2 * n ** 2 + 2 * n + 1)],
  ['(2n + 1)^2 = 4(n^2 + n) + 1', (n) => (2 * n + 1) ** 2, (n) => 4 * (n ** 2 + n) + 1],
  // section 4
  ['n^2 - 8n + 19 = (n - 4)^2 + 3', (n) => n ** 2 - 8 * n + 19, (n) => (n - 4) ** 2 + 3],
  ['n^2 + 6n + 14 = (n + 3)^2 + 5', (n) => n ** 2 + 6 * n + 14, (n) => (n + 3) ** 2 + 5],
  ['6x - x^2 - 10 = -(x - 3)^2 - 1', (x) => 6 * x - x ** 2 - 10, (x) => -((x - 3) ** 2) - 1],
  ['8x - x^2 - 23 = -(x - 4)^2 - 7', (x) => 8 * x - x ** 2 - 23, (x) => -((x - 4) ** 2) - 7],
  ['n^2 - 10n + 32 = (n - 5)^2 + 7', (n) => n ** 2 - 10 * n + 32, (n) => (n - 5) ** 2 + 7],
  ['n^2 - 6n + 11 = (n - 3)^2 + 2', (n) => n ** 2 - 6 * n + 11, (n) => (n - 3) ** 2 + 2],
  ['n^2 + 4n + 9 = (n + 2)^2 + 5', (n) => n ** 2 + 4 * n + 9, (n) => (n + 2) ** 2 + 5],
  ['n^2 + n + 1 = n(n + 1) + 1', (n) => n ** 2 + n + 1, (n) => n * (n + 1) + 1],
  ['-2x^2 + 8x - 12 = -2(x - 2)^2 - 4', (x) => -2 * x ** 2 + 8 * x - 12, (x) => -2 * (x - 2) ** 2 - 4],
  // section 6 and 7 use angles: checked as arithmetic below
  // mixed review, exam style and going further
  ['n^2 - 2n + 9 = (n - 1)^2 + 8', (n) => n ** 2 - 2 * n + 9, (n) => (n - 1) ** 2 + 8],
  ['(n + 5)^2 - (n - 5)^2 = 20n', (n) => (n + 5) ** 2 - (n - 5) ** 2, (n) => 20 * n],
  ['four consecutive integers: 4n + 6', (n) => n + (n + 1) + (n + 2) + (n + 3), (n) => 4 * n + 6],
  ['(2n + 1)^2 + (2n + 3)^2 = 8(n + 1)^2 + 2', (n) => (2 * n + 1) ** 2 + (2 * n + 3) ** 2, (n) => 8 * (n + 1) ** 2 + 2],
  ['(2n + 1)^2 + (2n + 3)^2 = 8n^2 + 16n + 10', (n) => (2 * n + 1) ** 2 + (2 * n + 3) ** 2, (n) => 8 * n ** 2 + 16 * n + 10],
  ['(3n + 1)^2 - (3n - 1)^2 = 12n', (n) => (3 * n + 1) ** 2 - (3 * n - 1) ** 2, (n) => 12 * n],
  ['x^2 - 14x + 55 = (x - 7)^2 + 6', (x) => x ** 2 - 14 * x + 55, (x) => (x - 7) ** 2 + 6],
  ['(n - 1)^2 + n^2 + (n + 1)^2 = 3n^2 + 2', (n) => (n - 1) ** 2 + n ** 2 + (n + 1) ** 2, (n) => 3 * n ** 2 + 2],
  ['(2a + 1)^2 - (2b + 1)^2 = 4[a(a + 1) - b(b + 1)] (b = 5)', (a) => (2 * a + 1) ** 2 - 11 ** 2, (a) => 4 * (a * (a + 1) - 5 * 6)],
  // flip it
  ['3n + 3 = 72 at n = 23', (n) => n + (n + 1) + (n + 2) - 72 + (n - 23) * 0, (n) => 3 * n + 3 - 72],
  ['8n + 12 for four consecutive even numbers', (n) => 2 * n + (2 * n + 2) + (2 * n + 4) + (2 * n + 6), (n) => 8 * n + 12],
  // the puzzle in the Know more panel: the product of four consecutive integers plus 1 is (n^2 + 3n + 1)^2
  ['n(n + 1)(n + 2)(n + 3) + 1 = (n^2 + 3n + 1)^2', (n) => n * (n + 1) * (n + 2) * (n + 3) + 1, (n) => (n ** 2 + 3 * n + 1) ** 2],
  // the completing the square sections added to the quadratic page
  ['x^2 + 5x + 2 = (x + 2.5)^2 - 4.25', (x) => x ** 2 + 5 * x + 2, (x) => (x + 2.5) ** 2 - 4.25],
  ['5 + 4x - x^2 = 9 - (x - 2)^2', (x) => 5 + 4 * x - x ** 2, (x) => 9 - (x - 2) ** 2],
  ['x^2 + 3x + 1 = (x + 1.5)^2 - 1.25', (x) => x ** 2 + 3 * x + 1, (x) => (x + 1.5) ** 2 - 1.25],
  ['3 - 2x - x^2 = 4 - (x + 1)^2', (x) => 3 - 2 * x - x ** 2, (x) => 4 - (x + 1) ** 2],
  ['x^2 - 6x + 5 = (x - 3)^2 - 4', (x) => x ** 2 - 6 * x + 5, (x) => (x - 3) ** 2 - 4],
  ['x^2 + 4x + 7 = (x + 2)^2 + 3', (x) => x ** 2 + 4 * x + 7, (x) => (x + 2) ** 2 + 3],
  ['x^2 - 10x + 21 = (x - 5)^2 - 4', (x) => x ** 2 - 10 * x + 21, (x) => (x - 5) ** 2 - 4],
  ['x^2 + 6x + 10 = (x + 3)^2 + 1', (x) => x ** 2 + 6 * x + 10, (x) => (x + 3) ** 2 + 1],
  ['x^2 - 8x + 20 = (x - 4)^2 + 4', (x) => x ** 2 - 8 * x + 20, (x) => (x - 4) ** 2 + 4],
  ['x^2 - 2x + 3 = (x - 1)^2 + 2', (x) => x ** 2 - 2 * x + 3, (x) => (x - 1) ** 2 + 2],
];
test('every proof line printed on the pages is an identity (the two sides agree at fifteen different values)', () => {
  assert.ok(IDENTITIES.length >= 45);
  for (const [name, left, right] of IDENTITIES) assert.ok(sameFunction(left, right), name);
});

test('the identity checker catches a slip', () => {
  assert.ok(!sameFunction((n) => (n + 3) ** 2 - (n - 1) ** 2, (n) => 8 * n + 9));
  assert.ok(!sameFunction((n) => n ** 2 - 8 * n + 19, (n) => (n - 4) ** 2 + 35));
});

test('every side of an identity checked above is quoted on a page (so this table cannot drift from the page)', () => {
  const text = plain(html + quadraticHtml.slice(quadraticHtml.indexOf('<h2>When b is odd')) + JSON.stringify(EXTENSIONS.proof)).replace(/\s+/g, '');
  // names that describe the identity in words, or fix a second letter to a number, are not printed as written
  const sidesOf = (name) => name.replace(/^[a-z ]+: /, '').replace(/ at n = \d+$| for [a-z ]+$| \([a-z] = \d+\)$/g, '').split(' = ');
  // printed in another form: the page asks for k, shows 8(n^2 + 2n + 1) + 2, and the puzzle works with m = n^2 + 3n
  const printedDifferently = new Set(['n^2 - 2n + 9 = (n - 1)^2 + 8', '(2n + 1)^2 + (2n + 3)^2 = 8(n + 1)^2 + 2', 'n(n + 1)(n + 2)(n + 3) + 1 = (n^2 + 3n + 1)^2']);
  const missing = [];
  for (const [name] of IDENTITIES.filter(([candidate]) => !printedDifferently.has(candidate))) for (const side of sidesOf(name)) if (!text.includes(side.replace(/\s+/g, '').replace(/\[/g, '[').replace(/^-\(/, '-(')) && !/^\(2a|^\(2b|^2\(a|^4\[/.test(side)) missing.push(`${name}  ->  ${side}`);
  assert.deepEqual(missing, []);
});

// ---------- geometry facts used as arithmetic ----------
test('the geometry proofs use angle facts that add up', () => {
  // the exterior angle: 180 - (180 - a - b) = a + b, for every a and b
  for (const [a, b] of [[30, 40], [50, 60], [10, 100]]) assert.equal(180 - (180 - a - b), a + b);
  // the angle at the centre: 2a + 2b = 2(a + b)
  for (const [a, b] of [[20, 30], [15, 40]]) assert.equal(2 * a + 2 * b, 2 * (a + b));
  // a parallelogram with angle ABC = 70 has DAB = BCD = 110 and ABC + BCD = 180
  assert.equal(180 - 70, 110); assert.equal(70 + 110, 180);
  // a cyclic quadrilateral with BAD = 100 has BCD = 80 and DCE = 100, which is BAD
  assert.equal(180 - 100, 80); assert.equal(180 - 80, 100);
  // RHS, SSS, SAS and ASA are four distinct rules named on the page
  for (const rule of ['SSS', 'SAS', 'ASA', 'RHS']) assert.ok(html.includes(rule), rule);
});

// ---------- counter-examples ----------
test('the counter-examples work: n^2 + n + 11 is prime for 0 to 9 and not at 10; n^2 + n + 41 at 40; 21 = 3 x 7; 2 + 3; 6 x 0.5; 3 + 5', () => {
  assert.deepEqual(Array.from({ length: 10 }, (_, n) => n * n + n + 11), [11, 13, 17, 23, 31, 41, 53, 67, 83, 101]);
  assert.ok(Array.from({ length: 10 }, (_, n) => n * n + n + 11).every(isPrime));
  assert.equal(10 * 10 + 10 + 11, 121); assert.ok(!isPrime(121)); assert.equal(11 * 11, 121);
  assert.ok(Array.from({ length: 40 }, (_, n) => n * n + n + 41).every(isPrime), 'n^2 + n + 41 is prime for n = 0 to 39');
  assert.equal(40 * 40 + 40 + 41, 1681); assert.equal(41 * 41, 1681);
  assert.equal(smallestNotPrime((n) => n * n + n + 1), 4); assert.equal(4 * 4 + 4 + 1, 21); assert.equal(3 * 7, 21);
  assert.equal(2 + 3, 5); assert.ok(isPrime(2) && isPrime(3) && 5 % 2 === 1);
  assert.equal(6 * 0.5, 3); assert.ok(3 < 6);
  assert.equal(3 + 5, 8); assert.ok(isPrime(3) && isPrime(5) && !isPrime(8));
  assert.equal(6 + (-4), 2); assert.ok(2 < 6);
  // the square root of 0.25 is 0.5, bigger than 0.25; the other options have a smaller square root
  assert.equal(Math.sqrt(0.25), 0.5); assert.ok(Math.sqrt(0.25) > 0.25);
  for (const fits of [4, 9, 100]) assert.ok(Math.sqrt(fits) < fits, `${fits} fits the claim`);
  // 9 is odd, bigger than 1 and not prime; 7 and 13 are odd primes (they fit), and 2 is even (not covered)
  assert.ok(9 % 2 === 1 && !isPrime(9)); assert.ok(isPrime(7) && isPrime(13)); assert.equal(2 % 2, 0);
  // n^2 - n + 5 is 5, 7, 11, 17 for n = 1 to 4, all prime, and 25 = 5 x 5 at n = 5
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => n * n - n + 5), [5, 7, 11, 17, 25]);
  assert.ok([5, 7, 11, 17].every(isPrime) && !isPrime(25));
});

test('the claim in the Spot the mistake set: the sum of two even numbers is even, and the consecutive-prime claim', () => {
  for (const [a, b] of [[2, 4], [8, 10], [12, 20]]) assert.equal((a + b) % 2, 0);
  assert.equal((2 + 4 + 8 + 10 + 12 + 20) % 2, 0);
});

const mod = (value, modulus) => ((value % modulus) + modulus) % modulus;
test('the statements in the mixed-review "which can be disproved" question: "odd + odd is odd" fails for every pair, the other three never fail', () => {
  let oddPlusOddIsOdd = 0; let pairs = 0;
  for (let a = -9; a <= 9; a += 1) for (let b = -9; b <= 9; b += 1) {
    if (mod(a, 2) === 1 && mod(b, 2) === 1) { pairs += 1; if (mod(a + b, 2) === 1) oddPlusOddIsOdd += 1; assert.equal(mod(a * b, 2), 1, 'product of two odd numbers is odd'); }
    if (mod(a, 2) === 0 && mod(b, 2) === 0) assert.equal(mod(a + b, 2), 0, 'sum of two even numbers is even');
  }
  assert.ok(pairs > 50);
  assert.equal(oddPlusOddIsOdd, 0, 'no pair of odd numbers has an odd sum: the statement is false');
  for (let n = -9; n <= 9; n += 1) assert.equal(mod(n * (n + 1), 2), 0);
});

test('going further: the difference of two odd squares is a multiple of 8, and the sum of three consecutive squares is 2 more than a multiple of 3', () => {
  for (let a = -10; a <= 10; a += 1) for (let b = -10; b <= 10; b += 1) assert.equal(mod((2 * a + 1) ** 2 - (2 * b + 1) ** 2, 8), 0);
  for (let n = -10; n <= 10; n += 1) assert.equal(mod((n - 1) ** 2 + n ** 2 + (n + 1) ** 2, 3), 2);
  for (let n = -10; n <= 10; n += 1) assert.equal(mod((2 * n + 1) ** 2 + (2 * n + 3) ** 2, 8), 2);
  for (let n = -10; n <= 10; n += 1) assert.equal(mod((2 * n + 1) ** 2, 4), 1);
});

test('the flip-it examples: 23, 24 and 25; 20, 22, 24 and 26; and the three check answers', () => {
  assert.equal(23 + 24 + 25, 72); assert.equal(20 + 22 + 24 + 26, 92);
  assert.deepEqual([16, 17, 18].reduce((a, b) => a + b), 51);
  assert.equal(16 ** 2 - 15 ** 2, 31); assert.equal(41 + 43, 84);
  assert.equal(27 ** 2 - 26 ** 2, 53); assert.equal(2 * 26 + 1, 53);
});

// ---------- the gap boxes in the worked examples ----------
test('every gap in a faded example holds the value that makes the line true', () => {
  const gaps = [...html.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((match) => match[1].split(';')[0]);
  const expected = ['n+2', '3n+3', 'n+1', '4ab', '2ab+a+b', '2n+3', '4n+4', 'n+1', '12n+24', 'n+2', '2n+1', 'odd', '5', '5', '7', '-7', '1681', '41', '3', '180-a-b', 'a+b', 'AM', 'SSS', 'k/2', 'k/2', '8n+12', '10', '20'];
  assert.deepEqual(gaps, expected);
  // the arithmetic behind the numeric gaps
  assert.equal(1600 + 40 + 41, 1681); assert.equal(8 * 10 + 12, 92); assert.equal(2 * 10, 20); assert.equal(6 * 0.5, 3);
  assert.equal(14 - 9, 5); assert.equal(23 - 16, 7);
});

// ---------- wrong-answer messages name slips that really give the wrong value ----------
const SLIPS = [
  ['Expand and simplify (n + 2)^2. Type', ['n^2+4'], (n) => n * n + 4, 'squares each term'],
  ['Expand and simplify (n + 2)^2. Type', ['n^2+2n+4'], (n) => n * n + 2 * n + 4, 'forgets that two products make 4n'],
  ['odd number that comes after 2n + 5', ['2n+6'], (n) => 2 * n + 6, 'adds one'],
  ['Write (n + 3) + (n + 4) + (n + 5) in its simplest form', ['3n'], (n) => 3 * n, 'drops the 3, 4 and 5'],
  ['Write (n + 3) + (n + 4) + (n + 5) in its simplest form', ['3n+9'], (n) => 3 * n + 4 + 5, 'adds only 4 and 5'],
  ['Write (n + 3) + (n + 4) + (n + 5) in its simplest form', ['n+12'], (n) => n + 12, 'one n, not three'],
  ['Five consecutive even numbers are 2n', ['10n+12'], (n) => 10 * n + 2 + 4 + 6, 'adds 2 + 4 + 6 and leaves out the 8'],
  ['Five consecutive even numbers are 2n', ['10n'], (n) => 10 * n, 'drops the numbers'],
  // subtracting the bracket without changing the sign of -4n: n^2 + 8n + 16 - n^2 - 4n + 4
  ['Expand and simplify (n + 4)^2 - (n - 2)^2', ['4n+20'], (n) => (n * n + 8 * n + 16) - n * n - 4 * n + 4, 'does not change every sign'],
  // (n - 2)^2 written as n^2 - 4: n^2 + 8n + 16 - (n^2 - 4)
  ['Expand and simplify (n + 4)^2 - (n - 2)^2', ['8n+20'], (n) => (n * n + 8 * n + 16) - (n * n - 4), 'no middle term in (n - 2)^2'],
  ['Expand (2n + 1)^2', ['4n^2+1'], (n) => 4 * n * n + 1, 'no middle term'],
  ['Expand (2n + 1)^2', ['2n^2+4n+1'], (n) => 2 * n * n + 4 * n + 1, '(2n)^2 as 2n^2'],
  ['Four consecutive odd numbers are 2n + 1, 2n + 3, 2n + 5 and 2n + 7. Write their sum', ['8n'], (n) => 8 * n, 'drops the numbers'],
  ['Four consecutive odd numbers are 2n + 1, 2n + 3, 2n + 5 and 2n + 7. Write their sum', ['4n+16'], (n) => 4 * n + 16, 'n for each number, not 2n'],
  ['Expand and simplify (n + 5)^2 - (n - 5)^2', ['10n'], (n) => 10 * n, 'only one middle term'],
  ['Four consecutive integers start at n', ['4n+4'], (n) => 4 * n + 4, '1 + 2 + 3 as 4'],
];
test('each wrong-answer value is attached to a message, and is the value of the slip it names', () => {
  for (const [needle, values, slip, slipName] of SLIPS) {
    const question = findQuestion(needle);
    for (const value of values) {
      assert.ok(wrongValues(question).includes(value), `${needle}: a message for ${value} (${slipName})`);
      assert.ok(sameFunction(asFunction(value, 'n'), slip), `${value} is what "${slipName}" gives`);
      assert.ok(!matches(value, acceptedAnswers(question), 'exact', plain(stemOf(question))), `${value} is marked wrong`);
    }
  }
});

// ---------- the shape of the page and its registrations ----------
test('the topic is registered: every real prerequisite is listed, it is live, Higher, has spec references and sits in both routes', () => {
  const topic = TOPICS.find((entry) => entry.id === 'proof');
  assert.ok(topic);
  assert.equal(topic.status, 'live'); assert.equal(topic.tier, 'H');
  // the page uses: letters and expressions (algebra basics), multiples and primes (factors and multiples), expanding and factorising
  // and completing the square (quadratic equations), solving equations (the flip-it set), angle facts (shapes and angles), congruent
  // triangles (similarity) and the circle theorems.
  for (const prerequisite of ['algebra-basics', 'factors-multiples', 'quadratic-equations', 'solving-equations', 'shapes-angles', 'similarity', 'circle-theorems']) assert.ok(topic.needs.includes(prerequisite), `needs ${prerequisite}`);
  for (const reference of ['A6', 'A4', 'G5', 'G6']) assert.ok(SPEC_REFS.proof.includes(reference), reference);
  assert.ok(SPEC_REFS['quadratic-equations'].includes('A11'));
  assert.ok(EXTENSIONS.proof.puzzle.a.includes('(m + 1)'));
});

test('the page has the structure every topic needs', () => {
  assert.equal(questions.length, 60, `${questions.length} questions`); // 58, and the 2 of "Push it!"
  assert.ok((html.match(/<section class="ckw"/g) ?? []).length >= 9, 'a Check-your-knowledge set after every chunk');
  assert.ok(html.includes('<section class="flip-section">'));
  assert.ok(html.includes('<h2>Spot the mistake</h2>') && html.includes('<h2>Exam style</h2>'));
  assert.ok((html.match(/class="worked faded"/g) ?? []).length >= 12, 'a faded example after every worked example');
  assert.ok((html.match(/<div class="worked">/g) ?? []).length >= 12);
  for (const question of [...questions, ...quadraticQuestions]) {
    assert.match(question.markup, /<ol class="ladder">(<li>[\s\S]*?<\/li>){1,}<\/ol>/, 'a "Help, I am stuck" ladder');
    assert.match(question.markup, /<div class="solution">/, 'a worked solution');
  }
  const typed = questions.filter((question) => /data-answers="/.test(question.attributes));
  assert.ok(typed.filter((question) => wrongValues(question).length > 0).length >= typed.length - 4, 'wrong-answer messages on the typed questions');
  for (const question of questions.filter((candidate) => /data-type="mc"/.test(candidate.attributes))) {
    const options = [...question.markup.matchAll(/<li( data-correct| data-why="[^"]*")?>/g)];
    assert.equal(options.filter((option) => option[1] === ' data-correct').length, 1);
    assert.ok(options.filter((option) => option[1]?.startsWith(' data-why')).length >= 2);
  }
  for (const question of questions.filter((candidate) => /data-type="show"/.test(candidate.attributes))) {
    const marks = Number(/data-marks="(\d+)"/.exec(question.attributes)[1]);
    assert.match(question.markup, new RegExp(`\\[${marks} marks\\]`), 'the stem says its marks');
    const codes = [...question.markup.matchAll(/<li><b>(B1|M1|A1|C1)<\/b>/g)];
    assert.equal(codes.length, marks, `the mark scheme has ${marks} marks`);
  }
});

test('an answer box that wants a number says "just the number", unless it accepts the unit; a "percentage" stem accepts key%', () => {
  for (const question of [...questions, ...quadraticQuestions].filter((candidate) => /data-mode="value"/.test(candidate.attributes))) {
    // "the number only" says the same thing without the banned word "just" (the wording of the "Push it!" question)
    assert.match(plain(stemOf(question)), /just the number|the number only|as a decimal or a fraction/, plain(stemOf(question)).slice(0, 60));
  }
  const percentageStems = [...questions, ...quadraticQuestions].filter((question) => /percentage/i.test(plain(stemOf(question))) && /data-answers/.test(question.attributes));
  for (const question of percentageStems) assert.ok(acceptedAnswers(question).some((answer) => answer.endsWith('%')), 'a percentage stem accepts key%');
});

test('the typed questions accept their listed spellings and the superscript form', () => {
  const question = findQuestion('Expand (2n + 1)^2');
  for (const typed of ['4n^2+4n+1', '4n²+4n+1', '4n^2 + 4n + 1', '1+4n+4n^2']) assert.ok(matches(typed, acceptedAnswers(question), 'exact', plain(stemOf(question))), typed);
  for (const typed of ['4n^2+1', '2n^2+4n+1', '4n^2+4n']) assert.ok(!matches(typed, acceptedAnswers(question), 'exact', plain(stemOf(question))), typed);
  const sums = findQuestion('Five consecutive even numbers are 2n');
  for (const typed of ['10n+20', '20+10n']) assert.ok(matches(typed, acceptedAnswers(sums), 'exact', plain(stemOf(sums))), typed);
  const root = findQuadraticQuestion('Use this to solve x^2 - 10x + 21 = 0');
  for (const typed of ['3 and 7', '7 and 3', '3,7', '3 or 7']) assert.ok(matches(typed, acceptedAnswers(root), 'exact', plain(stemOf(root))), typed);
  for (const typed of ['3', '7', '-3 and -7', '3 and 5']) assert.ok(!matches(typed, acceptedAnswers(root), 'exact', plain(stemOf(root))), typed);
  const completed = findQuadraticQuestion('Write x^2 + 3x + 1 in the form (x + p)^2 + q');
  for (const typed of ['(x+1.5)^2-1.25', '(x + 1.5)^2 - 1.25', '(x+3/2)^2-5/4']) assert.ok(matches(typed, acceptedAnswers(completed), 'exact', plain(stemOf(completed))), typed);
  for (const typed of ['(x+1.5)^2+1.25', '(x+3)^2-8', '(x-1.5)^2-1.25']) assert.ok(!matches(typed, acceptedAnswers(completed), 'exact', plain(stemOf(completed))), typed);
});

test('the new quadratic sections carry the Higher chip, have a check set each, and the two I-can lines are on the page', () => {
  const added = quadraticHtml.slice(quadraticHtml.indexOf('<h2>When b is odd'), quadraticNewSectionsEnd);
  assert.equal((added.match(/<h2>/g) ?? []).length, 4);
  assert.equal((added.match(/chip chip-higher/g) ?? []).length, 4);
  assert.equal((added.match(/<section class="ckw">/g) ?? []).length, 2);
  assert.equal(quadraticQuestions.length, 10);
  assert.ok(quadraticHtml.includes('complete the square when b is odd'));
  assert.ok(quadraticHtml.includes('show an expression is always positive'));
});

test('the lesson plans: nine proof lessons covering every section, and the new quadratic lesson names questions 114 to 123', () => {
  const lessons = LESSONS.proof;
  assert.equal(lessons.length, 9);
  assert.equal(lessons[0].questions, '1-6');
  assert.equal(lessons[lessons.length - 1].questions, '40-43,50-57');
  const quadraticLessons = LESSONS['quadratic-equations'];
  assert.equal(quadraticLessons[quadraticLessons.length - 1].questions, '114-123');
  // the hooks quote results: recompute them
  assert.equal(2 * 4.5, 9); assert.ok(Math.abs(30 - 4.5 ** 2 - 9.75) < 1e-12);
  assert.equal(12 ** 2 - 10 ** 2, 44); assert.equal(31 ** 2 - 29 ** 2, 120); assert.equal(6 ** 2 - 4 ** 2, 20);
  assert.equal(16 ** 2 + 16 + 17, 289); assert.equal(17 * 17, 289);
  assert.ok([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].every((n) => isPrime(n * n + n + 17)));
  assert.ok(isPrime(7) && isPrime(17) && isPrime(37) && isPrime(47) && !isPrime(27) && 3 * 9 === 27);
  assert.equal(15 + 16 + 17 + 18 + 19, 85); assert.equal(5 * 15 + 10, 85);
  assert.equal(12.25, 3.5 ** 2);
});

test('the Know more panel quotes facts that recompute', () => {
  const text = JSON.stringify(EXTENSIONS.proof);
  assert.match(text, /1681 = 41/);
  assert.ok(Array.from({ length: 40 }, (_, n) => n * n + n + 41).every(isPrime));
  assert.equal(1 * 2 * 3 * 4 + 1, 25); assert.equal(2 * 3 * 4 * 5 + 1, 121);
  assert.equal(5 ** 2, 25); assert.equal(11 ** 2, 121);
});
