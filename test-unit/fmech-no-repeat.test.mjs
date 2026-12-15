// The Further Mechanics book's no-repeat rules (docs/further-mechanics-plan.md section 8, docs/course-lessons.md
// sections 1 and 5), checked on every Further Mechanics topic page from the first one. The detector is the A-level
// Mechanics book's (test-unit/mech-no-repeat.test.mjs), copied rather than shared so that a Further Mechanics change
// never touches the Mechanics tests (moving the copies onto one support module is a backlog item for the owner):
//  1. no question repeats the data of a worked example, a faded example, a Key idea or an earlier question on the page
//     (the same numbers in the same order, the same expression, or the same problem text);
//  2. no question's answer is a number printed in the question itself;
//  3. no "Type it like" sample is the answer.
//  4. no faded example's blank has its answer printed later in the same step;
//  5. no multiple-choice question's right option is, word for word, a sentence or expression printed earlier on the page
//     outside the questions;
//  6. no rung of a question's "Help, I'm stuck!" ladder prints the question's key (plan section 6e);
//  7. no two typed questions in one check set (a section.ckw, its recap included) have the same key;
//  8. a question that asks for "3 significant figures" has a key written to 3 significant figures (7.00, not 7).
// A repeat that is intended (a running example asked something genuinely new) goes in ALLOWED_REUSE with its reason.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOPICS } from '../src/book/fmech/topics.mjs';
import { problemTextOf, setupOfProblem } from './support/faded-examples.mjs';

const pagesFolder = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'pages', 'courses', 'further-mechanics');

// { page, question: a piece of the question's (or, for a blank, the step's) text,
//   rule: 'repeat' | 'answer-in-question' | 'blank-answer-shown' | 'choice-printed-earlier', reason }
const ALLOWED_REUSE = [];

// Rule 7 found these two repeated keys on pages reviewed earlier. They are not fixed here (another change owns those
// pages); each entry is removed when its page is fixed, and the test below fails if an entry is no longer needed.
const PENDING_REPEATED_KEYS = [
  { page: 'momentum-impulse', key: '2', reason: 'two questions in one check set share the key 2; to be changed on that page' },
  { page: 'work-kinetic-energy', key: '10', reason: 'two questions in one check set share the key 10; to be changed on that page' },
];
const isPendingRepeatedKey = (problem) => PENDING_REPEATED_KEYS.some((entry) => problem.startsWith(`${entry.page}:`) && problem.includes(`has the key ${entry.key},`));

const TAG = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?>/gi;
const textOf = (html) => html.replace(TAG, ' ').replace(/&hellip;/g, ' ').replace(/\s+/g, ' ').trim();
const withoutTypedSample = (html) => html.replace(/Type it like <span class="typed">[\s\S]*?<\/span>\.?/g, ' ');
// The marks label ("[2 marks]") and the accuracy asked for ("to 3 significant figures", "to 4 decimal places") are not
// data: two exam parts that share only them are not repeats, and an answer of 3 is not printed by them.
const withoutMarksAndAccuracy = (text) => text.replace(/\[\d+ marks?\]/gi, ' ').replace(/\bto (?:\d+|one|two|three|four) (?:significant figures?|decimal places?|s\.f\.|d\.p\.)/gi, ' ');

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
      const data = withoutMarksAndAccuracy(problem);
      setters.push({ kind, line, problem, setup: setupOfProblem(data), numbers: numbersIn(data), answers, typed });
    } else {
      const problem = kind === 'key' ? textOf(body) : problemTextOf(body);
      const data = withoutMarksAndAccuracy(problem);
      setters.push({ kind, line, problem, setup: setupOfProblem(data), numbers: numbersIn(data) });
    }
  }
  return setters;
}

/** A question repeats an earlier setter when it sets the same problem, the same expressions and numbers in the same
 * order, an expression holding two or more numbers (such as B(20, 0.3)) set again, or a run of three or more of the same
 * numbers in the same order (a data set copied from above). */
export function repeatsEarlier(question, earlier) {
  if (question.problem && question.problem === earlier.problem) return true;
  // One expression on its own is data only when it holds a number (B(20, 0.3)); a lone {m:X} or {m:r} is a name.
  const isOneExpression = question.setup.length === 1 && question.setup[0].startsWith('{') && numbersIn(question.setup[0]).length > 0;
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
  for (const { line, step, answer } of blankAnswersShownLater(html)) {
    if (!isAllowed({ problem: step }, 'blank-answer-shown')) problems.push(`${page}:${line} a faded blank's answer ${answer} is printed later in the same step: "${step.slice(0, 70)}"`);
  }
  for (const { line, problem, option } of choicesPrintedEarlier(html)) {
    if (!isAllowed({ problem }, 'choice-printed-earlier')) problems.push(`${page}:${line} the right option is printed earlier on the page: "${option.slice(0, 70)}"`);
  }
  return problems;
}

// ---------- answers shown before the student gives them ----------
// (a) A faded example's blank whose answer is printed later in the same step ("n = ___ because there are 15 trials").
// (b) A multiple-choice question whose right option is, word for word, a sentence or expression printed earlier on the
//     page outside the questions (in a lesson, a Key idea, a worked or faded example or a caption).

const ENTITIES = { '&ldquo;': '"', '&rdquo;': '"', '&lsquo;': "'", '&rsquo;': "'", '&amp;': '&', '&nbsp;': ' ', '&ndash;': '-', '&mdash;': '-', '&minus;': '-' };
const QUESTION_BLOCK = /<div class="q"[^>]*>[\s\S]*?(?=<div class="(?:worked|key|q)[" ]|<\/section>)/g;
const lineAt = (html, index) => html.slice(0, index).split('\n').length;

/** Text compared word for word: tags dropped, entities read, maths written without spaces, words in lower case
 * (maths keeps its case: P and p differ), no full stop at the end, no "It is" in front. */
export function normalisedStatement(html) {
  const pieces = textOf(html.replace(/&[a-z]+;/g, (entity) => ENTITIES[entity] ?? entity)).split(/(\{md?:[^{}]*\})/);
  return pieces
    .map((piece) => (piece.startsWith('{') ? `{m:${piece.replace(/^\{md?:/, '').replace(/\s+/g, '')}` : piece.toLowerCase()))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s*[.,;:!?]+$/, '')
    .replace(/^(?:it is|it's|they are) /, '');
}

/** The blanks of each faded example whose answer is printed after the blank in the same step. */
export function blankAnswersShownLater(html) {
  const found = [];
  for (const block of html.matchAll(/<div class="worked faded"[^>]*>([\s\S]*?)(?=<div class="(?:worked|key|q)[" ]|<\/section>)/g)) {
    const steps = block[1].replace(/<details[\s\S]*?<\/details>/g, '');
    for (const step of steps.matchAll(/<(li|p)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      const blanks = [...step[2].matchAll(/<span class="blank" data-answers="([^"]*)">[\s\S]*?<\/span>/g)];
      for (const blank of blanks) {
        const after = step[2].slice(blank.index + blank[0].length).replace(/<span class="blank"[^>]*>[\s\S]*?<\/span>/g, ' ')
          .replace(/\(type [^()]* or [^()]*\)/g, ' '); // an instruction listing the choices, such as (type are or are not)
        const afterText = textOf(after);
        const shown = blank[1].split(';').filter(Boolean).find((answer) => (/^-?\d+(?:\.\d+)?$/.test(answer.trim())
          ? numbersIn(afterText).includes(String(Number(answer)))
          : answer.trim().length >= 2 && afterText.replace(/\s+/g, '').toLowerCase().includes(answer.replace(/\s+/g, '').toLowerCase())));
        if (shown !== undefined) found.push({ line: lineAt(html, block.index + block[0].indexOf(step[0])), step: textOf(step[2]), answer: shown });
      }
    }
  }
  return found;
}

/** Every sentence, quoted sentence, whole line and maths expression printed outside the question blocks, normalised. */
function statementsOutsideQuestions(html) {
  const outside = html.replace(QUESTION_BLOCK, ' ');
  const lines = outside.replace(/<(?:p|li|h[1-6]|figcaption|summary|td|th|dt|dd)\b[^>]*>|<\/(?:p|li|h[1-6]|figcaption|summary|td|th|dt|dd)>|<br\s*\/?>/g, '\n').split('\n');
  const statements = new Set();
  for (const line of lines) {
    const text = textOf(line);
    if (!text) continue;
    statements.add(normalisedStatement(text));
    for (const sentence of text.split(/(?<=[.!?])\s+(?=[A-Z{"])/)) statements.add(normalisedStatement(sentence));
    for (const expression of text.match(/\{md?:[^{}]*\}/g) ?? []) statements.add(normalisedStatement(expression));
    for (const quoted of text.matchAll(/&ldquo;([\s\S]*?)&rdquo;/g)) statements.add(normalisedStatement(quoted[1])); // a sentence quoted in a sentence
  }
  statements.delete('');
  return statements;
}

/** The multiple-choice questions whose right option is printed earlier on the page outside the questions. */
export function choicesPrintedEarlier(html) {
  const found = [];
  for (const question of html.matchAll(QUESTION_BLOCK)) {
    if (!/^<div class="q"[^>]*data-type="mc"/.test(question[0])) continue;
    // The closing tag ends the last question block above, which would otherwise run to the end of the slice.
    const earlier = statementsOutsideQuestions(`${html.slice(0, question.index)}</section>`);
    for (const option of question[0].matchAll(/<li data-correct[^>]*>([\s\S]*?)<\/li>/g)) {
      const statement = normalisedStatement(option[1]);
      if (earlier.has(statement)) {
        const qtext = /<p class="qtext">([\s\S]*?)<\/p>/.exec(question[0])?.[1] ?? '';
        found.push({ line: lineAt(html, question.index), problem: textOf(qtext), option: textOf(option[1]) });
      }
    }
  }
  return found;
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

const faded = (steps) => `<div class="worked faded"><h3>Now you finish it</h3><p>A dice is rolled.</p><ol class="steps">${steps.map((step) => `<li>${step}</li>`).join('')}</ol><details class="check-line"><summary>Check my answer</summary><p>So n = 15.</p></details></div>`;
const blank = (answers) => `<span class="blank" data-answers="${answers}">___</span>`;
const choice = (qtext, right, wrong = 'Something else') => `<div class="q" data-type="mc"><p class="qtext">${qtext}</p><ul class="options"><li data-correct>${right}</li><li data-why="w">${wrong}</li></ul></div>`;

test('the detector flags a faded blank whose answer is printed later in the same step, and only later in that step', () => {
  assert.deepEqual(noRepeatProblems('t', page(faded([`The number of trials is {m:n=}${blank('15')}, one for each of the 15 questions.`]))), [
    't:1 a faded blank\'s answer 15 is printed later in the same step: "The number of trials is {m:n=} ___ , one for each of the 15 questions."',
  ]);
  assert.equal(noRepeatProblems('t', page(faded([`A success has probability {m:p=}${blank('0.25')}, so {m:1-p=0.75}. The probability is {m:0.25}.`]))).length, 1);
  assert.equal(noRepeatProblems('t', page(faded([`The sample is a ${blank('census')}, a census of every member.`]))).length, 1, 'a word answer');
  // Printed before the blank, in another step, or in the check-line: not this rule.
  assert.deepEqual(noRepeatProblems('t', page(faded([`There are 15 questions, so {m:n=}${blank('15')}.`, `And {m:p=}${blank('0.25')}.`, 'One in 4 is 0.25.']))), []);
  // An instruction that lists the choices, such as (type are or are not), gives nothing away.
  assert.deepEqual(noRepeatProblems('t', page(faded([`So A and B ${blank('are')} mutually exclusive (type are or are not).`]))), []);
  // Another blank's answer later in the step is not printed text.
  assert.deepEqual(noRepeatProblems('t', page(faded([`{m:n=}${blank('15')} and {m:15p=}${blank('3.75')}.`]))), ['t:1 a faded blank\'s answer 15 is printed later in the same step: "{m:n=} ___ and {m:15p=} ___ ."']);
});

test('the detector flags a multiple-choice right option printed word for word earlier on the page outside the questions', () => {
  const lesson = '<p>A census is when every member of the population is included. A sample is part of it.</p>';
  assert.deepEqual(noRepeatProblems('t', page(lesson, choice('What is a census?', 'When every member of the population is included'))), []);
  assert.deepEqual(noRepeatProblems('t', page(lesson, choice('What is a census?', 'A census is when every member of the population is included.'))), [
    't:2 the right option is printed earlier on the page: "A census is when every member of the population is included."',
  ]);
  // An expression: maths spacing does not matter, its letter case does, and "It is" in front is ignored.
  const key = '<div class="key"><p>{m:P(X=3)=nCr(7, 3)*0.2^3*0.8^4}, and the mean is {m:np}.</p></div>';
  assert.equal(noRepeatProblems('t', page(key, choice('Which is the mean?', 'It is {m:n p}'))).length, 1);
  // A sentence quoted inside another sentence counts as printed.
  const quoting = '<p>&ldquo;Not independent&rdquo; is not enough. &ldquo;People share colds, so the trials are not independent&rdquo; says why.</p>';
  assert.equal(noRepeatProblems('t', page(quoting, choice('Criticise the model.', 'People share colds, so the trials are not independent'))).length, 1);
  assert.deepEqual(noRepeatProblems('t', page(key, choice('Which is the mean?', 'It is {m:nP}'))), []);
  // Text inside an earlier question (its options, hints, solutions) is not counted, nor text after the question.
  assert.deepEqual(noRepeatProblems('t', page(choice('Pick one.', 'A simple random sample'), choice('Pick another.', 'A simple random sample', 'A census'))), []);
  assert.deepEqual(noRepeatProblems('t', page(choice('What is a census?', 'Every member is included'), '<p>Every member is included.</p>')), []);
});

test('normalisedStatement reads entities, drops tags and a closing full stop, and keeps the case of maths', () => {
  assert.equal(normalisedStatement('It is <b>the &ldquo;whole&rdquo; list</b>.'), 'the "whole" list');
  assert.equal(normalisedStatement('{md:X sim B(10,  0.3)}'), '{m:XsimB(10,0.3)}');
  assert.notEqual(normalisedStatement('{m:P}'), normalisedStatement('{m:p}'));
});

test('the marks label and the accuracy asked for are not data: exam parts that share only them are not repeats', () => {
  const part = (letter, task) => question(`<b>(${letter})</b> [2 marks] ${task}, to 3 significant figures. Type the number only.`, '0.123');
  assert.deepEqual(noRepeatProblems('t', page(part('a', 'Find the mean of X'), part('b', 'Find the variance of X'))), []);
  assert.deepEqual(noRepeatProblems('t', page(question('[1 mark] Find P(A), to 4 decimal places.', '0.5'), question('[1 mark] Find P(B), to 4 decimal places.', '0.5'))), []);
  // The answer 3 is not "printed in the question" by "to 3 significant figures" or "[3 marks]".
  assert.deepEqual(noRepeatProblems('t', page(question('[3 marks] How many values lie above the mean? Give your answer as a whole number, to 3 significant figures.', '3'))), []);
  // A lone letter such as {m:X} or {m:r} is a name, not data: two questions that share only it are not repeats.
  assert.deepEqual(noRepeatProblems('t', page(question('[2 marks] State two conditions for a binomial model of {m:X}.', '0'), question('[1 mark] Find the mean of {m:X}, exactly.', '6'))), []);
  // Real data is still compared: the same distribution, or the same data set, is still a repeat.
  assert.equal(noRepeatProblems('t', page(part('a', 'For {m:X sim B(20, 0.3)}, find P(X=4)'), part('b', 'For {m:X sim B(20, 0.3)}, find P(X=5)'))).length, 1);
  assert.equal(noRepeatProblems('t', page(worked('The times are 12, 15, 18 and 21 minutes, to 2 decimal places.'), question('[2 marks] The times are 12, 15, 18 and 21. Find the median.', '16.5'))).length, 1);
});

// ---------- rule 6: a ladder rung never prints the key ----------

/** Every question whose ladder prints one of its numeric keys, as readable lines. */
export function ladderProblems(id, html) {
  const problems = [];
  for (const match of html.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"[\s\S]*?<ol class="ladder">([\s\S]*?)<\/ol>/g)) {
    const keys = [...new Set(match[1].split(';').map((key) => key.trim()).filter((key) => /^-?\d+(?:\.\d+)?$/.test(key)).map((key) => String(Number(key))))];
    const rungNumbers = numbersIn(textOf(match[2]));
    for (const key of keys) {
      if (rungNumbers.includes(key)) problems.push(`${id}: a ladder rung prints the key ${key}`);
    }
  }
  return problems;
}

test('rule 6 catches a rung that prints the key, and passes a rung that says what to do', () => {
  const q = (answers, rung) => `<div class="q" data-answers="${answers}" data-mode="value"><p class="qtext">Find the speed.</p><ol class="ladder"><li>${rung}</li></ol></div>`;
  assert.equal(ladderProblems('t', q('4.5;4.50', 'The speed comes out as 4.5.')).length, 1);
  assert.deepEqual(ladderProblems('t', q('4.5', 'Write the momentum of each particle before the collision, with its sign.')), []);
  assert.deepEqual(ladderProblems('t', q('3i+2j', 'Add the i parts, then the j parts.')), [], 'a vector key is not a number');
});

// ---------- rules 7 and 8: keys in one check set, and keys written to the accuracy asked ----------

const keyValue = (key) => String(Number(key.trim()));
const isNumberKey = (key) => /^-?\d+(?:\.\d+)?$/.test(key.trim());
/** The significant figures a number key is written with: the digits, without a sign, point or leading zeros. */
export const significantFiguresWritten = (key) => key.trim().replace(/^-/, '').replace('.', '').replace(/^0+/, '').length;

/** Every check set (section.ckw) in which two typed questions have the same number as their key. */
export function repeatedKeyProblems(id, html) {
  const problems = [];
  for (const section of html.matchAll(/<section class="ckw">([\s\S]*?)<\/section>/g)) {
    const seen = new Map();
    for (const opening of section[1].matchAll(/<div class="q"[^>]*data-answers="([^"]*)"[^>]*>/g)) {
      const keys = [...new Set(opening[1].split(';').filter(isNumberKey).map(keyValue))];
      if (keys.length === 0) continue;
      const line = lineAt(html, section.index + section[0].indexOf(opening[0], opening.index));
      for (const key of keys) {
        if (seen.has(key)) problems.push(`${id}:${line} has the key ${key}, already the key of the question at line ${seen.get(key)} in the same check set`);
      }
      for (const key of keys) seen.set(key, line);
    }
  }
  return problems;
}

/** Every question that asks for 3 significant figures whose key is written with fewer. */
export function shortSignificantFigureProblems(id, html) {
  const problems = [];
  for (const match of html.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"[^>]*>[\s\S]*?<p class="qtext">([\s\S]*?)<\/p>/g)) {
    if (!/to 3 significant figures/.test(match[2])) continue;
    const keys = match[1].split(';').filter(isNumberKey);
    if (keys.length > 0 && !keys.some((key) => significantFiguresWritten(key) >= 3)) {
      problems.push(`${id}:${lineAt(html, match.index)} asks for 3 significant figures but its key is written ${keys.join(' or ')}`);
    }
  }
  return problems;
}

test('rule 7 flags two questions in one check set with the same key, and rule 8 a short key for 3 significant figures', () => {
  const set = (...keys) => `<section class="ckw">${keys.map((k) => question('Find it.', k)).join('')}</section>`;
  assert.equal(repeatedKeyProblems('t', set('4', '7', '4')).length, 1);
  assert.equal(repeatedKeyProblems('t', set('-4', '4', '0.5')).length, 0, 'a minus sign makes a different key');
  assert.equal(repeatedKeyProblems('t', `${set('4')}${set('4')}`).length, 0, 'a different check set may repeat a key');
  assert.equal(repeatedKeyProblems('t', set('4.0', '4')).length, 1, '4.0 and 4 are the same key');
  const asked = (key) => question('Find it, to 3 significant figures.', key);
  assert.equal(shortSignificantFigureProblems('t', asked('7')).length, 1);
  assert.equal(shortSignificantFigureProblems('t', asked('2.8')).length, 1);
  assert.equal(shortSignificantFigureProblems('t', asked('0.5')).length, 1);
  assert.equal(shortSignificantFigureProblems('t', asked('7.00')).length, 0);
  assert.equal(shortSignificantFigureProblems('t', asked('26.1')).length, 0);
  assert.equal(shortSignificantFigureProblems('t', asked('0.0123')).length, 0);
  assert.equal(shortSignificantFigureProblems('t', asked('120')).length, 0);
  assert.equal(shortSignificantFigureProblems('t', asked('7;7.00')).length, 0, 'one key written in full is enough');
  assert.equal(shortSignificantFigureProblems('t', question('Find it, exactly.', '7')).length, 0, 'only a question asking for 3 significant figures');
});

// ---------- the real pages ----------

const topicIds = new Set(TOPICS.map((t) => t.id));
const livePages = existsSync(pagesFolder) ? readdirSync(pagesFolder).filter((f) => f.endsWith('.html')).map((f) => f.replace(/\.html$/, '')).filter((id) => topicIds.has(id)) : [];

test('every live Further Mechanics topic page keeps the no-repeat rules', () => {
  const problems = livePages.flatMap((id) => {
    const html = readFileSync(join(pagesFolder, `${id}.html`), 'utf8');
    return [...noRepeatProblems(id, html), ...ladderProblems(id, html), ...repeatedKeyProblems(id, html).filter((problem) => !isPendingRepeatedKey(problem)), ...shortSignificantFigureProblems(id, html)];
  });
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('every pending repeated key is still there (an entry whose page has been fixed is removed)', () => {
  for (const entry of PENDING_REPEATED_KEYS) {
    const html = readFileSync(join(pagesFolder, `${entry.page}.html`), 'utf8');
    assert.ok(repeatedKeyProblems(entry.page, html).some(isPendingRepeatedKey), `${entry.page}: key ${entry.key} is no longer repeated, so remove its entry`);
  }
});

test('every allowed reuse is still needed (an entry that no longer matches anything is removed)', () => {
  for (const entry of ALLOWED_REUSE) {
    assert.ok(entry.reason, `${entry.page}: an allowed reuse needs a reason`);
    const html = readFileSync(join(pagesFolder, `${entry.page}.html`), 'utf8');
    const withoutIt = noRepeatProblems(entry.page, html, ALLOWED_REUSE.filter((other) => other !== entry));
    assert.ok(withoutIt.length > noRepeatProblems(entry.page, html).length, `${entry.page}: "${entry.question}" is no longer needed`);
  }
});
