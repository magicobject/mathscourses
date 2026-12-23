// The Hypothesis tests with the Poisson distribution topic page (src/pages/courses/further-statistics/hypothesis-poisson.html):
// every answer key, wrong-answer value, faded blank, critical region and worked number is recomputed here from the
// numbers in the question, by formula (not read back from the page), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fstats/figures/hypothesis-poisson.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/hypothesis-poisson.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/hypothesis-poisson.mjs';
import { isInPushIt } from './support/further-push-it.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'hypothesis-poisson.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
const pmf = (x, lambda) => Math.exp(-lambda) * lambda ** x / factorial(x);
const cdf = (x, lambda) => { let total = 0; for (let i = 0; i <= x; i += 1) total += pmf(i, lambda); return total; };
/** P(X >= x), as 1 minus the values below x. */
const atLeast = (x, lambda) => 1 - cdf(x - 1, lambda);
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i += 1) c = (c * (n - r + i)) / i; return c; };
const binomialCdf = (x, n, p) => { let total = 0; for (let i = 0; i <= x; i += 1) total += choose(n, i) * p ** i * (1 - p) ** (n - i); return total; };
/** The largest c with P(X <= c) at most the tail level (-1 if none). */
const lowerCritical = (lambda, tailLevel) => { let c = -1; while (cdf(c + 1, lambda) <= tailLevel) c += 1; return c; };
/** The smallest c with P(X >= c) at most the tail level. */
const upperCritical = (lambda, tailLevel) => { let c = 0; while (atLeast(c, lambda) > tailLevel) c += 1; return c; };
const fixed = (value, dp) => value.toFixed(dp);
const exactText = (value) => String(Number(value.toFixed(9)));

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);
const CAR_WASH = cdf(lowerCritical(7, 0.05), 7) + atLeast(upperCritical(7, 0.05), 7);

/** dp: decimal places the key is written to (null: an exact value). A string wrong is compared as written. */
const CASES = [
  // warm-up and recap
  { q: 'Y sim "Po"(3.5). Find P(Y<=2)', dp: 4, keys: [cdf(2, 3.5)], wrongs: [pmf(2, 3.5)] },
  { q: 'Emails arrive at random', dp: null, keys: [0.4 * 15], wrongs: [15 / 0.4] },
  { q: 'Y sim "Po"(2.8). Find P(Y>=5)', dp: 4, keys: [atLeast(5, 2.8)], wrongs: [atLeast(6, 2.8)] },
  { q: 'Y sim B(15, 0.3)', dp: 4, keys: [1 - binomialCdf(8, 15, 0.3)], wrongs: [choose(15, 9) * 0.3 ** 9 * 0.7 ** 6, 1 - binomialCdf(9, 15, 0.3)] },
  // lesson 1
  { q: 'Buses arrive at a stop', dp: null, keys: [1.5 * 5], wrongs: [1.5] },
  { q: '45 sign-ups in a 30-day month', dp: null, keys: [(45 / 30) * 7], wrongs: [45] },
  // lesson 2
  { q: 'lambda=5, H_1: lambda<5', dp: 4, keys: [cdf(1, 5)], wrongs: [pmf(1, 5)] },
  { q: 'lambda=3, H_1: lambda>3', dp: 4, keys: [atLeast(7, 3)], wrongs: [atLeast(8, 3)] },
  { q: 'Calls reach a help desk', dp: 4, keys: [atLeast(14, 0.8 * 10)], wrongs: [atLeast(15, 8)] },
  // lesson 3
  { q: 'lambda=9, H_1: lambda<9, at the 5% level', dp: null, keys: [lowerCritical(9, 0.05)], wrongs: [lowerCritical(9, 0.05) + 1] },
  { q: 'For the critical region X<=4', dp: 4, keys: [cdf(4, 10)], wrongs: [pmf(4, 10)] },
  { q: 'lambda=2.5, H_1: lambda>2.5, at the 1% level', dp: null, keys: [upperCritical(2.5, 0.01)], wrongs: [upperCritical(2.5, 0.01) - 1] },
  // lesson 4
  { q: 'lambda=10, H_1: lambda!=10', dp: 4, keys: [cdf(3, 10)], wrongs: [pmf(3, 10)] },
  { q: 'lambda=6.5, H_1: lambda!=6.5', dp: 4, keys: [cdf(2, 6.5) + atLeast(12, 6.5)], wrongs: [cdf(2, 6.5)], check: () => { assert.equal(lowerCritical(6.5, 0.05), 2); assert.equal(upperCritical(6.5, 0.05), 12); } },
  // the slip: the whole 5% in one tail
  { q: 'lambda=6.4, H_1: lambda!=6.4, at the 5% level', dp: null, keys: [upperCritical(6.4, 0.05 / 2)], wrongs: [upperCritical(6.4, 0.05)] },
  // flip it
  { q: 'lambda=3.4, H_1: lambda>3.4 uses the critical region', dp: 4, keys: [atLeast(8, 3.4)], wrongs: [atLeast(9, 3.4)] },
  { q: 'lambda=3.6, H_1: lambda>3.6 at the 1% level', dp: null, keys: [upperCritical(3.6, 0.01)], wrongs: [upperCritical(3.6, 0.01) - 1] },
  { q: 'Goals are scored at random', dp: null, keys: [upperCritical(1.8 * 5, 0.05)], wrongs: [upperCritical(9, 0.05) - 1] },
  // mixed review
  { q: 'A shop sells a magazine', dp: 4, keys: [cdf(9, 0.9 * 20)], wrongs: [atLeast(10, 18)] },
  { q: 'lambda=15, H_1: lambda<15, observed 8', dp: 4, keys: [cdf(8, 15)], wrongs: [pmf(8, 15)] },
  { q: 'lambda=9.5, H_1: lambda!=9.5', dp: null, keys: [upperCritical(9.5, 0.05)], wrongs: [upperCritical(9.5, 0.05) - 1] },
  // exam style
  { q: '[3 marks] Find the p-value', dp: 4, keys: [atLeast(15, 1.7 * 5)], wrongs: [atLeast(16, 8.5), pmf(15, 8.5)] },
  { q: 'actual significance level of the test', dp: 4, keys: [CAR_WASH], wrongs: ['0.1'] },
  { q: 'The critical region is X<=c. Find c. Type the answer', dp: null, keys: [lowerCritical(2 * 8, 0.05)], wrongs: [lowerCritical(16, 0.05) + 1] },
  { q: 'Write down the hypotheses, and find the probability in the tail', dp: 4, keys: [atLeast(10, 4.5)], wrongs: [atLeast(11, 4.5)] },
];

// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) {
    const matches = taught.filter((q) => q.text.includes(testCase.q));
    assert.equal(matches.length, 1, `"${testCase.q}" should match exactly one typed question, matched ${matches.length}`);
  }
});

const written = (value, dp) => (typeof value === 'string' ? value : dp === null ? exactText(value) : fixed(value, dp));
for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    testCase.check?.();
    assert.deepEqual(question.keys, testCase.keys.map((value) => written(value, testCase.dp)), 'the keys');
    for (const value of testCase.keys) {
      if (testCase.dp === null) continue;
      const scaled = Math.abs(value) * 10 ** testCase.dp;
      assert.ok(Math.abs((scaled - Math.floor(scaled)) - 0.5) / 10 ** testCase.dp > 1e-6, `${value} is near a rounding boundary`);
    }
    const expectedWrongs = testCase.wrongs.map((value) => written(value, testCase.dp));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const EXPECTED_BLANKS = [
  [exactText(0.3 * 20)],
  ['7', fixed(atLeast(8, 3.2), 4)],
  [String(lowerCritical(14, 0.05)), fixed(cdf(lowerCritical(14, 0.05), 14), 4)],
  ['18', fixed(atLeast(19, 11), 4)],
  [exactText(0.1 / 2), '10'],
  [fixed(cdf(1, 4.5), 4), '10'],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
  assert.ok(cdf(1, 4.5) > 0.05 && cdf(1, 4.5) <= 0.1, 'X <= 1 suits a 10% test but not a 5% one');
});

// ---- the numbers in the teaching text, solutions and mark schemes ------------------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const four = (value) => fixed(value, 4);
  const six = (value) => fixed(value, 6);
  const printed = [
    // warm-up and recap
    `{m:P(Y<=2)=${six(cdf(2, 3.5))}}`, `=1-${six(cdf(4, 2.8))}=${six(atLeast(5, 2.8))}}`, `=1-${six(binomialCdf(8, 15, 0.3))}=${six(1 - binomialCdf(8, 15, 0.3))}}`,
    // lesson 1
    '{m:3*4=12}', '{m:X sim "Po"(10)}', '{m:X sim "Po"(12)}', `{m:X sim "Po"(${exactText(0.7 * 6)})}`, '{m:0.3*20=6}', `{m:1.5*7=${exactText(1.5 * 7)}}`,
    // lesson 2
    `{m:P(X<=1)=${six(cdf(1, 6))}}, which is ${four(cdf(1, 6))}`, `=1-${six(cdf(10, 6))}=${six(atLeast(11, 6))}}, which is ${four(atLeast(11, 6))}`,
    `=1-${six(cdf(7, 3.2))}=${six(atLeast(8, 3.2))}}`, `{m:P(X<=1)=${six(cdf(1, 5))}}`, `=1-${six(cdf(6, 3))}=${six(atLeast(7, 3))}}`, `=1-${six(cdf(13, 8))}=${six(atLeast(14, 8))}}`,
    // lesson 3
    `=1-${six(cdf(7, 4))}=${four(atLeast(8, 4))}}`, `=1-${six(cdf(8, 4))}=${four(atLeast(9, 4))}}`, `{m:P(X<=8)=${four(cdf(8, 14))}}`, `{m:P(X<=7)=${six(cdf(7, 14))}}`,
    `{m:P(X<=3)=${four(cdf(3, 9))}} and {m:P(X<=4)=${four(cdf(4, 9))}}`, `{m:P(X<=4)=${six(cdf(4, 10))}}`, `{m:P(X>=7)=${four(atLeast(7, 2.5))}} and {m:P(X>=8)=1-P(X<=7)=${four(atLeast(8, 2.5))}}`,
    `actual significance level ${four(atLeast(12, 6.5))}`,
    // lesson 4
    `=1-${six(cdf(14, 8))}=${four(atLeast(15, 8))}}`, `{m:P(X<=5)=${four(cdf(5, 12))}} and {m:P(X<=6)=${four(cdf(6, 12))}}`,
    `{m:P(X>=20)=1-P(X<=19)=${four(atLeast(20, 12))}} and {m:P(X>=19)=${four(atLeast(19, 12))}}`, `{m:0.0203+0.0213=${four(cdf(5, 12) + atLeast(20, 12))}}`,
    `{m:1-P(X<=18)=1-${six(cdf(18, 11))}=${six(atLeast(19, 11))}}`, `{m:P(X<=3)=${six(cdf(3, 10))}}`,
    `{m:P(X<=2)=${six(cdf(2, 6.5))}} and {m:P(X>=12)=1-P(X<=11)=${six(atLeast(12, 6.5))}}`, `is {m:${six(cdf(2, 6.5) + atLeast(12, 6.5))}}`,
    `{m:P(X>=12)=${four(atLeast(12, 6.4))}}, which is at most 0.05`, `{m:P(X>=12)=1-P(X<=11)=${four(atLeast(12, 6.4))}} and {m:P(X>=13)=1-P(X<=12)=${four(atLeast(13, 6.4))}}`,
    // lesson 5
    `{m:P(X>=7)=1-P(X<=6)=${four(atLeast(7, 2.6))}}`, `${four(atLeast(7, 2.6))} is less than 0.05`,
    // flip it
    `=1-${six(cdf(9, 5))}=${four(atLeast(10, 5))}}`, `{m:P(X>=9)=1-P(X<=8)=${four(atLeast(9, 5))}}`, `{m:P(X>=5)=1-P(X<=4)=${four(atLeast(5, 2.4))}}`, `{m:P(X>=6)=1-P(X<=5)=${four(atLeast(6, 2.4))}}`,
    `{m:P(X<=1)=${six(cdf(1, 4.5))}}`, `=1-${six(cdf(7, 3.4))}=${six(atLeast(8, 3.4))}}`, `{m:P(X>=9)=${four(atLeast(9, 3.6))}} and {m:P(X>=10)=${four(atLeast(10, 3.6))}}`,
    `{m:P(X>=14)=${four(atLeast(14, 9))}} and {m:P(X>=15)=1-P(X<=14)=${four(atLeast(15, 9))}}`,
    // spot the mistake, mixed review
    `{m:P(X=2)=${four(pmf(2, 7.5))}}`, `{m:P(X<=2)=${four(cdf(2, 7.5))}}`, `{m:1-P(X<=8)=${four(atLeast(9, 3.5))}}`, `{m:1-P(X<=7)=${four(atLeast(8, 3.5))}}`, '{m:0.5*30=15}',
    `{m:P(X<=2)=${four(cdf(2, 8))}}`, `{m:P(X<=9)=${six(cdf(9, 18))}}`, `{m:P(X<=8)=${six(cdf(8, 15))}}`, `{m:P(X>=15)=${four(atLeast(15, 9.5))}} and {m:P(X>=16)=1-P(X<=15)=${four(atLeast(16, 9.5))}}`,
    // exam style
    `=1-${six(cdf(14, 8.5))}=${six(atLeast(15, 8.5))}}`, `{m:P(X<=2)=${four(cdf(2, 7))}}, {m:P(X<=3)=${four(cdf(3, 7))}}`, `{m:P(X>=13)=${four(atLeast(13, 7))}}, {m:P(X>=12)=${four(atLeast(12, 7))}}`,
    `=${six(cdf(2, 7))}+${six(atLeast(13, 7))}=${six(CAR_WASH)}}`, `{m:P(X<=9)=${four(cdf(9, 16))}} and {m:P(X<=10)=${four(cdf(10, 16))}}`,
    `=1-${six(cdf(9, 4.5))}=${six(atLeast(10, 4.5))}}`, `doubling to ${four(2 * atLeast(10, 4.5))}`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
  // the critical regions quoted in worked examples and the exam
  assert.equal(upperCritical(4, 0.05), 9);
  assert.equal(lowerCritical(14, 0.05), 7);
  assert.deepEqual([lowerCritical(12, 0.025), upperCritical(12, 0.025)], [5, 20]);
  assert.deepEqual([lowerCritical(7, 0.05), upperCritical(7, 0.05)], [2, 13]);
  assert.equal(upperCritical(6.4, 0.025), 13);
  assert.equal(upperCritical(5, 0.05), 10);
  assert.equal(upperCritical(2.4, 0.05), 6);
  assert.ok(cdf(9, 16) <= 0.05 && 11 > lowerCritical(16, 0.05), '11 faults are not in the critical region');
});

test('no p-value compared with a level is within 0.005 of it (every "a is less/more than b" on the page)', () => {
  const comparisons = [...page.matchAll(/(?<![=.\d])(0\.\d+) is (less|more) than (0\.\d+)/g)].map((m) => [Number(m[1]), m[2], Number(m[3])]);
  assert.ok(comparisons.length >= 15, `${comparisons.length} comparisons found`);
  for (const [pValue, word, level] of comparisons) {
    assert.ok(Math.abs(pValue - level) >= 0.005, `${pValue} against ${level}`);
    assert.equal(pValue < level, word === 'less', `${pValue} is ${word} than ${level}`);
  }
});

test('no probability beside a critical value is within 0.0005 of the tail level', () => {
  // every critical region the page finds or quotes: [lambda, level in that tail, tail]
  const regions = [
    [4, 0.05, 'upper'], [14, 0.05, 'lower'], [9, 0.05, 'lower'], [2.5, 0.01, 'upper'], [12, 0.025, 'lower'], [12, 0.025, 'upper'],
    [6.5, 0.05, 'lower'], [6.5, 0.05, 'upper'], [6.4, 0.025, 'upper'], [6.4, 0.05, 'upper'], [5, 0.05, 'upper'], [2.4, 0.05, 'upper'], [3.6, 0.01, 'upper'],
    [9, 0.05, 'upper'], [9.5, 0.05, 'upper'], [7, 0.05, 'lower'], [7, 0.05, 'upper'], [16, 0.05, 'lower'],
  ];
  for (const [lambda, level, tail] of regions) {
    const sides = tail === 'lower'
      ? [cdf(lowerCritical(lambda, level), lambda), cdf(lowerCritical(lambda, level) + 1, lambda)]
      : [atLeast(upperCritical(lambda, level), lambda), atLeast(upperCritical(lambda, level) - 1, lambda)];
    for (const probability of sides) assert.ok(Math.abs(probability - level) >= 0.0005, `Po(${lambda}) ${tail}: ${probability} against ${level}`);
  }
});

// ---- mark schemes, board line, conventions, the figures -----------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 9);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  assert.deepEqual([...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1])), [6, 6, 4, 5]);
});

test('the board line names AQA and Edexcel only', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^AQA and Edexcel Further Statistics 1\./);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /OCR|MEI/);
});

test('the conclusions use the course wording, and "accept" appears only in wrong options and warnings', () => {
  assert.ok((page.match(/There is evidence at the \d+% level to suggest that/gi) ?? []).length >= 5);
  assert.ok((page.match(/There is not enough evidence at the \d+% level to suggest that/gi) ?? []).length >= 3);
  for (const m of page.matchAll(/[^\n]*Accept \{m:H_0\}[^\n]*/gi)) assert.match(m[0], /data-why|Never write|Writing &ldquo;accept/, m[0].trim().slice(0, 80));
  assert.doesNotMatch(page, /\bproves?\b/i);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is used on the page', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the Poisson formula, with the tails or critical regions hatched', () => {
  for (const [name, lambda, largest, hatched] of [
    ['hypothesis-poisson-lower', 6, 15, [0, 1]],
    ['hypothesis-poisson-upper', 4, 12, [9, 10, 11, 12]],
    ['hypothesis-poisson-two', 12, 25, [0, 1, 2, 3, 4, 5, 20, 21, 22, 23, 24, 25]],
  ]) {
    const svg = FIGURES[name]();
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(bars.length, largest + 1);
    const shown = cdf(largest, lambda);
    assert.ok(1 - shown < 0.004, `${name}: the part left out is small`);
    for (const [x, height] of bars) {
      assert.ok(Math.abs(height - pmf(x, lambda) / shown) < 1e-6, `${name} bar ${x}`);
      assert.ok(svg.includes(`${x}: ${fixed(pmf(x, lambda), 3)}`), `${name} desc lists ${x}`);
    }
    assert.deepEqual([...svg.matchAll(/data-highlight="true" data-x="(\d+)"/g)].map((m) => Number(m[1])), hatched);
  }
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page prints no statistical table', () => {
  assert.doesNotMatch(page, /\{table-/);
});

test('every ladder says what to do and with what, and prints no evaluated number or set-up equation with a value in it', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.ok(ladders.length >= 10, 'the page has ladders');
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /(?<!G\(1)[)!]\s*=\s*-?\d+(?:\.\d+)?(?=\s*[},]|\.(?!\d))/, `a ladder prints the value of a function or factorial: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /\b[a-z]\s*[+*-]\s*[a-z0-9.]+\s*=\s*-?\d/, `a ladder prints an equation with its value in it: ${ladder.slice(0, 90)}`);
  }
});
