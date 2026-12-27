// The Poisson distribution topic page (src/pages/courses/further-statistics/poisson.html): every answer key, every
// wrong-answer value, every faded blank and every worked number is recomputed here, from the numbers in the question,
// by formula (not read back from the page's own generator), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { poissonPmf as libraryPmf } from '../scripts/fstats-distributions.mjs';
import { FIGURES } from '../src/book/fstats/figures/poisson.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/poisson.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/poisson.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { barsOf, numberDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'poisson.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const factorial = (n) => { let product = 1; for (let i = 2; i <= n; i += 1) product *= i; return product; };
const pmf = (x, lambda) => Math.exp(-lambda) * lambda ** x / factorial(x);
const cdf = (x, lambda) => { let total = 0; for (let i = 0; i <= x; i += 1) total += pmf(i, lambda); return total; };
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i += 1) c = (c * (n - r + i)) / i; return c; };
const binomialPmf = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);
const binomialCdf = (x, n, p) => { let total = 0; for (let i = 0; i <= x; i += 1) total += binomialPmf(i, n, p); return total; };
const fixed = (value, dp) => value.toFixed(dp);
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));

test('the independent formulae agree with the library\'s Poisson probabilities', () => {
  for (const [x, lambda] of [[0, 0.7], [3, 4], [10, 12], [2, 1.8], [6, 6]]) assert.ok(Math.abs(pmf(x, lambda) - libraryPmf(x, lambda)) < 1e-12, `Po(${lambda}) at ${x}`);
});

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

/** dp: decimal places the key is written to (null: an exact value). */
const CASES = [
  { q: 'takes the values 0, 1, 2 and 3, with probabilities', dp: null, keys: [0 * 0.1 + 1 * 0.4 + 2 * 0.3 + 3 * 0.2], wrongs: [(0 + 1 + 2 + 3) / 4] },
  { q: 'A spinner lands on red', dp: 4, keys: [binomialPmf(2, 8, 0.25)], wrongs: [0.25 ** 2 * 0.75 ** 6] },
  { q: 'Use your calculator to find', dp: 4, keys: [Math.exp(-1.5)], wrongs: [Math.exp(1.5)] },
  { q: 'A box holds 5 bulbs', dp: 4, keys: [1 - 0.8 ** 5], wrongs: [binomialPmf(1, 5, 0.2)] },
  { q: 'Solve e^t=7', dp: 3, keys: [Math.log(7)], wrongs: [Math.log10(7)] },
  { q: 'A rescue service receives 252 calls in 42 days', dp: null, keys: [252 / 42], wrongs: roundedWrongForms(42 / 252, { fraction: '1/6', places: [4] }) },
  { q: 'customers who enter a shop in a minute', dp: 4, keys: [pmf(2, 3.5)], wrongs: [Math.exp(-3.5) * 3.5 ** 2] },
  { q: 'Cars pass a speed camera', dp: 4, keys: [Math.exp(-0.7)], wrongs: ['1'] },
  { q: 'Find P(X=4), to 4 decimal places', dp: 4, keys: [pmf(4, 6)], wrongs: [Math.exp(-6) * 6 ** 4 / 4] },
  { q: 'long roll of ribbon', dp: 4, keys: [1 - Math.exp(-2.4)], wrongs: [Math.exp(-2.4), 2.4 * Math.exp(-2.4)] },
  { q: 'emails a person receives in an hour', dp: 4, keys: [cdf(3, 5)], wrongs: [cdf(4, 5), pmf(3, 5)] },
  { q: 'postbox collection', dp: 4, keys: [cdf(2, 4.6)], wrongs: [cdf(3, 4.6)] },
  { q: 'complaints in a morning', dp: 4, keys: [1 - cdf(4, 7)], wrongs: [1 - cdf(5, 7)] },
  { q: 'herons in a day', dp: 4, keys: [cdf(6, 4) - cdf(2, 4)], wrongs: [cdf(6, 4) - cdf(3, 4)] },
  { q: 'goals in a hockey match', dp: 4, keys: [1 - cdf(4, 3.8)], wrongs: [1 - cdf(3, 3.8)] },
  { q: 'Find the standard deviation of X, to 3 significant figures', dp: 2, keys: [Math.sqrt(6)], wrongs: ['6'] },
  { q: 'standard deviation 2.5', dp: 4, keys: [Math.exp(-(2.5 ** 2))], wrongs: [Math.exp(-2.5)] },
  { q: 'Find E(X^2)', dp: null, keys: [4 + 4 ** 2], wrongs: [4 ** 2, 4] },
  { q: 'visitors to a museum stall', dp: 4, keys: [1 - cdf(5, 5)], wrongs: [1 - cdf(4, 5)] },
  { q: 'exactly 10 letters arrive in 5 days', dp: 4, keys: [pmf(10, 2.4 * 5)], wrongs: [pmf(10, 2.4)] },
  { q: 'at least one email arrives in a 3 minute period', dp: 4, keys: [1 - Math.exp(-(42 * 3) / 60)], wrongs: ['1', '1.0000'] },
  { q: 'Misprints occur in a book', dp: 4, keys: [cdf(2, 0.35 * 12)], wrongs: [cdf(2, 0.35)] },
  { q: 'mean of 0.8 requests', dp: 4, keys: [1 - cdf(4, 0.8 * 6)], wrongs: [1 - cdf(4, 0.8)] },
  { q: 'Find P(X+Y=4)', dp: 4, keys: [pmf(4, 1.8 + 2.7)], wrongs: [pmf(4, 1.8)] },
  { q: 'online orders an hour', dp: 4, keys: [cdf(4, 3 + 5 / 2)], wrongs: [cdf(4, 3 + 5)] },
  { q: 'three kinds of fault', dp: 4, keys: [cdf(1, 1.2 + 2.3 + 1.9)], wrongs: [cdf(1, 1.2) * cdf(1, 2.3) * cdf(1, 1.9)] },
  { q: 'Find Var(3X)', dp: null, keys: [3 ** 2 * 2.8], wrongs: [3 * 2.8] },
  { q: 'X sim B(500, 0.008)', dp: 4, keys: [cdf(2, 500 * 0.008)], wrongs: [cdf(2, 0.008)] },
  { q: '250 metres of cable', dp: 4, keys: [pmf(4, 250 * 0.01)], wrongs: [binomialPmf(4, 250, 0.01)] },
  { q: 'very large field of plants', dp: 4, keys: [1 - cdf(5, 1000 * 0.004)], wrongs: [1 - cdf(6, 1000 * 0.004)] },
  { q: 'P(X=0)=0.04', dp: 3, keys: [-Math.log(0.04)], wrongs: [`-${fixed(-Math.log(0.04), 3)}`, -Math.log10(0.04)] },
  { q: 'P(X=2)=2P(X=3)', dp: null, keys: [3 / 2], wrongs: [0.25], check: () => {
    // lambda^2/2 = 2 lambda^3/6 at lambda = 1.5, and the slip (dropping 3!) solves lambda^2/2 = 2 lambda^3 at 0.25
    assert.ok(Math.abs(pmf(2, 1.5) - 2 * pmf(3, 1.5)) < 1e-12);
    assert.ok(Math.abs(0.25 ** 2 / 2 - 2 * 0.25 ** 3) < 1e-12);
  } },
  { q: 'the probability of at least one event is 0.9', dp: 3, keys: [-Math.log(1 - 0.9)], wrongs: [-Math.log(0.9)] },
  { q: 'above 0.99', dp: null, keys: [(() => { let n = 0; while (cdf(n, 2.2) <= 0.99) n += 1; return n; })()], wrongs: [5], check: () => assert.ok(cdf(5, 2.2) < 0.99 && cdf(6, 2.2) > 0.99) },
  { q: 'fewer than 3 customers arrive in 50 minutes', dp: 4, keys: [cdf(2, 2.2 * 2.5)], wrongs: [cdf(2, 2.2), cdf(3, 2.2 * 2.5)] },
  { q: 'Two independent checkouts', dp: 4, keys: [1 - cdf(5, 1.9 + 2.4)], wrongs: [1 - cdf(6, 1.9 + 2.4)] },
  { q: 'Var(X)=3.9', dp: 4, keys: [1 - cdf(5, 3.9)], wrongs: [1 - cdf(4, 3.9)] },
  { q: 'E(X^2)=30', dp: null, keys: [5], wrongs: [-6], check: () => { assert.equal(5 + 5 ** 2, 30); assert.equal(-6 + (-6) ** 2, 30); } },
  { q: 'at least one parcel arrives in a 20 minute period', dp: 4, keys: [1 - Math.exp(-3.3 * (20 / 60))], wrongs: [pmf(1, 1.1), Math.exp(-1.1)] },
  { q: 'at least 2 calls in a 5 minute period', dp: 4, keys: [1 - cdf(1, 12 * (5 / 60))], wrongs: [1 - cdf(1, 12)] },
  { q: 'fewer than 9 calls in one hour', dp: 4, keys: [cdf(8, 12)], wrongs: [cdf(9, 12)] },
  { q: 'Find P(T>=3)', dp: 4, keys: [1 - cdf(2, 0.9 + 0.7)], wrongs: [1 - cdf(3, 1.6)] },
  { q: 'Over 8 independent hours', dp: 4, keys: [binomialPmf(2, 8, Math.exp(-(0.9 + 0.7)))], wrongs: [binomialPmf(2, 8, 1 - Math.exp(-1.6))] },
  { q: 'Find lambda. Type the answer to 3 decimal places', dp: 3, keys: [-Math.log(0.2)], wrongs: [`-${fixed(-Math.log(0.2), 3)}`] },
  { q: 'at least 2 flaws', dp: 4, keys: [1 - 0.2 - 0.2 * -Math.log(0.2), 1 - cdf(1, 1.609)], wrongs: [1 - 0.2] },
  { q: 'at most 4 faulty tins', dp: 4, keys: [cdf(4, 300 * 0.01)], wrongs: [cdf(4, 0.01)] },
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

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q}`, () => {
    const question = typed.find((q) => q.text.includes(testCase.q));
    testCase.check?.();
    const expectedKeys = testCase.keys.map((value) => (testCase.dp === null ? exactText(Number(value)) : fixed(Number(value), testCase.dp)));
    assert.deepEqual(question.keys, [...new Set(expectedKeys)], 'the keys');
    testCase.keys.forEach((value) => {
      if (testCase.dp === null) return;
      const scaled = Math.abs(value) * 10 ** testCase.dp;
      const distanceFromBoundary = Math.abs((scaled - Math.floor(scaled)) - 0.5) / 10 ** testCase.dp;
      assert.ok(distanceFromBoundary > 1e-6, `${value} is within 1e-6 of a rounding boundary at ${testCase.dp} dp`);
    });
    const expectedWrongs = testCase.wrongs.flatMap((value) => (typeof value === 'string' ? [value] : [testCase.dp === null ? exactText(value) : fixed(value, testCase.dp)]));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
    if (testCase.dp !== null) assert.ok(question.solution.includes(question.keys[0]) || question.solution.includes(String(Number(question.keys[0]))), 'the solution ends on the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const minusLn = (p) => -Math.log(p);
const EXPECTED_BLANKS = [
  [String(78 / 52), String(45 / 36)],
  [fixed(Math.exp(-1.8), 4), String(1.8 ** 2 / 2), fixed(pmf(2, 1.8), 4)],
  ['2', fixed(cdf(2, 4.5), 4), fixed(1 - cdf(2, 4.5), 4)],
  [String(1.8 ** 2), fixed(cdf(3, 1.8 ** 2), 4)],
  ['1/3', String(18 / 3), fixed(cdf(5, 6), 4)],
  [String(2.2 + 1.3), fixed(pmf(3, 2.2 + 1.3), 4)],
  [String(80 * 0.03), fixed(cdf(2, 2.4), 4), fixed(1 - cdf(2, 2.4), 4)],
  [fixed(minusLn(0.3), 4), fixed(0.3 * minusLn(0.3), 4)],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
});

// ---- the numbers in the teaching text and the multiple-choice solutions ----------------------------------------
const printed = (value, dp = 5) => value.toFixed(dp);
test('the numbers printed in the worked examples, solutions and check-lines are the recomputed ones', () => {
  const expected = [
    // lesson 2 (the example first has 4 decimal places)
    pmf(3, 4), pmf(0, 4), Math.exp(-1.5), 1 - Math.exp(-1.5), pmf(2, 1.8),
    // lesson 3
    cdf(2, 2), cdf(4, 3.2), 1 - cdf(4, 3.2), cdf(3, 6.4), cdf(8, 6.4), cdf(4, 6.4), cdf(8, 6.4) - cdf(4, 6.4), cdf(2, 4.5), 1 - cdf(2, 4.5),
    // lesson 4
    pmf(2, 2.5), Math.sqrt(2.5), cdf(3, 3.24),
    // lesson 5
    pmf(0, 3), cdf(2, 3), cdf(1, 1.75), 1 - cdf(1, 1.75), cdf(5, 6),
    // lesson 6
    cdf(3, 3.5), pmf(6, 6), pmf(3, 3), pmf(3, 3.5),
    // lesson 7
    binomialPmf(2, 100, 0.02), pmf(2, 2), cdf(1, 2.6), cdf(2, 2.4), 1 - cdf(2, 2.4),
    // flip it, spot the mistake
    minusLn(0.15), minusLn(0.3), 0.3 * minusLn(0.3), pmf(5, 4.2), 1 - cdf(2, 3.5), pmf(2, 5 / 3), 1 - Math.exp(-2),
  ];
  for (const value of expected) assert.ok(page.includes(printed(value)), `${printed(value)} is printed on the page`);
  for (const value of [pmf(0, 2), pmf(1, 2), pmf(2, 2), pmf(3, 2), binomialPmf(12, 30, 0.4), pmf(12, 12)]) assert.ok(page.includes(fixed(value, 4)), `${fixed(value, 4)} is printed on the page`);
  // 4 decimal places, where the page rounds to them
  for (const value of [bcd1(), binomialCdf(1, 200, 0.013), 1 - binomialCdf(2, 80, 0.03), binomialCdf(4, 300, 0.01), binomialCdf(2, 500, 0.008), binomialPmf(4, 250, 0.01), 1 - binomialCdf(5, 1000, 0.004)]) {
    assert.ok(page.includes(fixed(value, 4)), `the exact binomial value ${fixed(value, 4)} is printed beside its approximation`);
  }
  function bcd1() { return binomialCdf(1, 200, 0.013); }
});

test('the example-first table for Po(2) and its sums are recomputed', () => {
  const rows = [...page.matchAll(/<tr><td>(\d)<\/td><td>(0\.\d{4})<\/td><td>(\d\.\d{4})<\/td><\/tr>/g)].map((m) => [Number(m[1]), m[2], m[3]]);
  assert.equal(rows.length, 9);
  let total = 0;
  let totalOfSquares = 0;
  for (const [x, probability, product] of rows) {
    assert.equal(probability, fixed(pmf(x, 2), 4), `P(X=${x})`);
    assert.equal(product, fixed(x * Number(probability), 4), `x * P(X=${x}) of the printed row`);
    total += x * Number(probability);
    totalOfSquares += x * x * Number(probability);
  }
  assert.ok(page.includes(fixed(total, 4)), 'the mean from the table');
  assert.ok(page.includes(fixed(totalOfSquares, 3)), 'E(X^2) from the table');
  assert.ok(page.includes(fixed(totalOfSquares - total ** 2, 2)), 'the variance from the table');
});

test('the limit table in Why it works: (1 - 3/n)^n tends to e^-3', () => {
  for (const n of [10, 100, 1000]) assert.ok(page.includes(`gives ${fixed((1 - 3 / n) ** n, 4)}`), `n = ${n}`);
  assert.ok(page.includes(fixed(Math.exp(-3), 4)));
});

test('the lift question\'s model gives a probability of about 0.0681 to 9 or more passengers', () => {
  assert.ok(page.includes(fixed(1 - cdf(8, 5), 4)));
});

test('flip it: the smallest n for Po(3.4) above 0.95 is 7, with the printed steps', () => {
  assert.ok(cdf(6, 3.4) < 0.95 && cdf(7, 3.4) > 0.95);
  for (const n of [5, 6, 7]) assert.ok(page.includes(`P(X<=${n})=${fixed(cdf(n, 3.4), 4)}`), `P(X<=${n})`);
  assert.ok(page.includes('the smallest {m:n} is 7'));
  assert.ok(Math.abs(pmf(1, 2) - pmf(2, 2)) < 1e-12, 'P(X=1) = P(X=2) at lambda = 2');
});

// ---- mark schemes, the page's claims, the figures ----------------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and a final line that names the answer', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 11);
  for (const q of marked) {
    const marks = Number(/data-marks="(\d+)"/.exec(q.block)[1]);
    assert.equal(q.markscheme.length, marks, q.text.slice(0, 50));
  }
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.block)[1]), 0), 8 + 7 + 5 + 5);
});

test('lesson 7 is for Edexcel only, the other boards are told to skip it, and the approximation is never called exact', () => {
  assert.match(page, /<h2>7\. Approximating a binomial \[Edexcel\]<\/h2>/);
  assert.match(page, /OCR A and OCR MEI exclude this lesson, and AQA does not list it/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Lesson 7[^.]*Edexcel Further Statistics 1 only: OCR A and OCR MEI exclude it and AQA does not list it/);
  assert.doesNotMatch(page, /approximation[^.<]*\b(is|are) exact\b/i);
  assert.match(page, /it would be wrong to call it exact/);
  assert.match(page, /close, not equal|close but not equal|close, but not equal/);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page words are the glossary ids, in order, and every term is defined once', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the figures are drawn from the Poisson formula, with the described heights', () => {
  const chart = (name, lambda, last, hatched = []) => {
    const svg = FIGURES[name]();
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(bars.length, last + 1, `${name}: ${last + 1} bars`);
    const total = Array.from({ length: last + 1 }, (_, x) => pmf(x, lambda)).reduce((a, b) => a + b, 0);
    for (const [x, p] of bars) assert.ok(Math.abs(p - pmf(x, lambda) / total) < 1e-6, `${name}: bar ${x}`);
    assert.ok(1 - total < 0.004, `${name}: the part left out is under 0.004`);
    for (const x of Array.from({ length: last + 1 }, (_, i) => i)) assert.ok(svg.includes(`${x}: ${fixed(pmf(x, lambda), 3)}`), `${name}: desc lists ${x}`);
    assert.equal([...svg.matchAll(/data-highlight="true"/g)].length, hatched.length, `${name}: hatched bars`);
    return svg;
  };
  chart('poisson-small-mean', 0.8, 5);
  chart('poisson-medium-mean', 3, 10);
  chart('poisson-large-mean', 8, 16);
  chart('poisson-cumulative', 3.2, 11, [0, 1, 2, 3, 4]);
  for (const [name, mean] of [['poisson-small-mean', 0.8], ['poisson-medium-mean', 3], ['poisson-large-mean', 8]]) assert.match(FIGURES[name](), new RegExp(`data-mark="${mean}"`));
  const events = FIGURES['poisson-events']();
  assert.deepEqual([...events.matchAll(/data-at="([\d.]+)"/g)].map((m) => Number(m[1])), [0.15, 0.4, 0.95, 1.3, 1.35, 1.8, 2.1, 2.5, 2.85]);
  assert.match(events, /data-length="3"/);
  // the cumulative figure's hatched bars are the ones whose total the worked example prints
  assert.ok(Math.abs(cdf(4, 3.2) - 0.78061) < 1e-5);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page says nothing about a Poisson table, and states the standard facts', () => {
  assert.match(TOPIC_EXTRAS.facts.calculator.use, /Poisson cumulative function/);
  assert.match(TOPIC_EXTRAS.facts.calculator.use, /No Poisson table is printed/);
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

test('the added figures: patterns of nine events, two streams on one line, two separate hours against a doubled one, and two binomials', () => {
  const poissonBar = (mean, x) => (x === 0 ? Math.exp(-mean) : (poissonBar(mean, x - 1) * mean) / x);
  const rowsOf = (svg) => { const at = numberDataOf(svg, 'at'); return Map.groupBy(at.keys(), (i) => numberDataOf(svg, 'event-row')[i]).values().map((indexes) => indexes.map((i) => at[i])).toArray(); };
  const patterns = rowsOf(FIGURES['poisson-patterns']());
  assert.deepEqual(patterns.map((times) => times.length), [9, 9, 9]);
  const varianceOfCounts = (times) => { const counts = [0, 1, 2, 3, 4, 5].map((hour) => times.filter((time) => Math.floor(time) === hour).length); return counts.reduce((sum, count) => sum + count * count, 0) / 6 - 1.5 * 1.5; };
  const [clustered, random, even] = patterns.map(varianceOfCounts);
  assert.ok(clustered > 2 && even < 0.5 && isClose(random, 1.5, 0.15), `variances ${clustered}, ${random}, ${even}`);
  const [ann, ben, both] = rowsOf(FIGURES['poisson-two-streams']());
  assert.deepEqual([ann.length, ben.length], [2, 3]);
  assert.deepEqual(both.toSorted((a, b) => a - b), [...ann, ...ben].toSorted((a, b) => a - b));
  const twoHours = barsOf(FIGURES['poisson-two-hours']());
  const doubled = barsOf(FIGURES['poisson-doubled-hour']());
  for (const [y, probability] of twoHours) assert.ok(isClose(probability, poissonBar(6, y), 0.001), `Y = ${y}`);
  for (const [w, probability] of doubled) { assert.equal(w % 2, 0); assert.ok(isClose(probability, poissonBar(3, w / 2), 0.001), `W = ${w}`); }
  const binomialBar = (n, p, x) => (x === 0 ? (1 - p) ** n : (binomialBar(n, p, x - 1) * (n - x + 1) * p) / (x * (1 - p)));
  for (const [name, n, p, first] of [['close-to-binomial', 100, 0.02, 0], ['far-from-binomial', 30, 0.4, 7]]) {
    const svg = FIGURES[`poisson-${name}`]();
    numberDataOf(svg, 'observed').forEach((height, i) => assert.ok(isClose(height, binomialBar(n, p, first + i)), `${name}: binomial at ${first + i}`));
    numberDataOf(svg, 'expected').forEach((height, i) => assert.ok(isClose(height, poissonBar(n * p, first + i)), `${name}: Poisson at ${first + i}`));
  }
});
