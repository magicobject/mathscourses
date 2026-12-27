// The geometric distribution topic page (src/pages/courses/further-statistics/geometric.html): every answer key, every
// wrong-answer value, every faded blank and every worked number is recomputed here, from the numbers in the question,
// by formula or by adding up the distribution (not read back from the page), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fstats/figures/geometric.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/geometric.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/geometric.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { barsOf, hatchedValuesOf, textDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'geometric.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i += 1) c = (c * (n - r + i)) / i; return c; };
const binomialPmf = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);
const binomialCdf = (x, n, p) => { let total = 0; for (let i = 0; i <= x; i += 1) total += binomialPmf(i, n, p); return total; };
const geometricPmf = (x, p) => (1 - p) ** (x - 1) * p;
/** P(X <= x), by adding up the bars (not by the page's 1 - (1 - p)^x). */
const geometricCdf = (x, p) => { let total = 0; for (let i = 1; i <= x; i += 1) total += geometricPmf(i, p); return total; };
const geometricMore = (x, p) => 1 - geometricCdf(x, p);
/** Mean and variance by adding up the distribution far enough that the tail cannot matter. */
const LONG = 4000;
const geometricMean = (p) => { let total = 0; for (let x = 1; x <= LONG; x += 1) total += x * geometricPmf(x, p); return total; };
const geometricSquares = (p) => { let total = 0; for (let x = 1; x <= LONG; x += 1) total += x * x * geometricPmf(x, p); return total; };
const geometricVariance = (p) => geometricSquares(p) - geometricMean(p) ** 2;
/** The smallest n with P(X <= n) at least (or above) a target, found by counting up, not with logarithms. */
const smallestAtMost = (p, target, strict = false) => { let n = 1; while (strict ? !(geometricCdf(n, p) > target) : !(geometricCdf(n, p) >= target - 1e-12)) n += 1; return n; };
/** The largest n with P(X > n) at least a target. */
const largestMoreThan = (p, target) => { let n = 0; while (geometricMore(n + 1, p) >= target) n += 1; return n; };
/** The smallest c with P(X >= c) at most the level (the upper critical region for H1: p smaller). */
const upperCritical = (p, level) => { let c = 1; while (geometricMore(c - 1, p) > level) c += 1; return c; };
const fixed = (value, dp) => value.toFixed(dp);
const sig = (value, figures) => String(Number(value.toPrecision(figures)));
const exactText = (value) => String(Number(value.toFixed(9)));
const close = (a, b) => Math.abs(a - b) < 1e-9;

test('the formulas the page teaches agree with adding up the distribution', () => {
  for (const p of [0.04, 0.1, 0.125, 0.15, 0.2, 0.3, 0.4, 0.5, 0.9]) {
    assert.ok(Math.abs(geometricMean(p) - 1 / p) < 1e-6, `mean, p = ${p}`);
    assert.ok(Math.abs(geometricVariance(p) - (1 - p) / p ** 2) < 1e-5, `variance, p = ${p}`);
    assert.ok(Math.abs(geometricSquares(p) - (2 - p) / p ** 2) < 1e-5, `E(X^2), p = ${p}`);
    for (const x of [1, 3, 7]) assert.ok(close(geometricMore(x, p), (1 - p) ** x), `P(X > ${x}), p = ${p}`);
  }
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
const evenProbability = (p) => { let total = 0; for (let x = 2; x <= LONG; x += 2) total += geometricPmf(x, p); return total; };
/** The root of p(1 - p) = c above 0.5. */
const largerRoot = (c) => (1 + Math.sqrt(1 - 4 * c)) / 2;
const SAM = geometricCdf(4, 0.2);

/** dp: decimal places the key is written to (null: an exact value; 'sf3'/'dp2' written as a string key). */
const CASES = [
  // warm-up and recap
  { q: 'Y sim B(8, 0.3). Find P(Y=0)', dp: 4, keys: [binomialPmf(0, 8, 0.3)], wrongs: [1 - binomialPmf(0, 8, 0.3)] },
  { q: 'sum to infinity of 2+1.5', dp: null, keys: [2 / (1 - 0.75)], wrongs: roundedWrongForms(2 / 1.75, { fraction: '8/7', places: [4] }) },
  { q: 'Solve 0.8^n=0.35', dp: 3, keys: [Math.log(0.35) / Math.log(0.8)], wrongs: [-Math.log(0.35) / Math.log(0.8)] },
  { q: 'takes the values 1, 2 and 4', dp: null, keys: [1 * 0.5 + 2 * 0.3 + 4 * 0.2], wrongs: roundedWrongForms(7 / 3, { fraction: '7/3', places: [4] }) },
  { q: 'the test statistic is Y sim B(20, 0.15)', dp: 4, keys: [1 - binomialCdf(5, 20, 0.15)], wrongs: [1 - binomialCdf(6, 20, 0.15), binomialPmf(6, 20, 0.15)] },
  // lesson 1
  { q: '"Geo"(0.9). Find P(X=2)', dp: null, keys: [geometricPmf(2, 0.9)], wrongs: [0.9 ** 2] },
  // lesson 2
  { q: '"Geo"(0.25). Find P(X=3)', dp: 4, keys: [geometricPmf(3, 0.25)], wrongs: [0.75 ** 3 * 0.25] },
  { q: 'scratch-card game', dp: 4, keys: [geometricPmf(7, 0.1)], wrongs: [0.9 ** 7 * 0.1] },
  { q: '"Geo"(0.35). Find P(X=2)', dp: null, keys: [geometricPmf(2, 0.35)], wrongs: [0.35 ** 2] },
  // lesson 3
  { q: '"Geo"(0.1). Find P(X>4)', dp: null, keys: [geometricMore(4, 0.1)], wrongs: [geometricMore(3, 0.1), ...roundedWrongForms(geometricMore(5, 0.1), { places: [4] })] },
  { q: '"Geo"(0.15). Find P(X<=5)', dp: 4, keys: [geometricCdf(5, 0.15)], wrongs: [geometricMore(5, 0.15)] },
  { q: '"Geo"(0.55). Find P(X>=4)', dp: 4, keys: [geometricMore(3, 0.55)], wrongs: [geometricMore(4, 0.55)] },
  { q: '"Geo"(0.35). Find P(X<3)', dp: null, keys: [geometricCdf(2, 0.35)], wrongs: roundedWrongForms(geometricCdf(3, 0.35), { places: [4] }) },
  // lesson 4
  { q: '"Geo"(0.05). Find E(X)', dp: null, keys: [geometricMean(0.05)], wrongs: [0.05, 0.95 / 0.05] },
  { q: '"Geo"(0.3). Find Var(X)', dp: null, keys: [sig(geometricVariance(0.3), 3)], wrongs: [sig(0.7 / 0.3, 3)] },
  { q: '"Geo"(0.2). Find the standard deviation', dp: null, keys: [sig(Math.sqrt(geometricVariance(0.2)), 3)], wrongs: [exactText(geometricVariance(0.2))] },
  { q: '"Geo"(0.5). Find E(X^2)', dp: null, keys: [geometricSquares(0.5)], wrongs: [geometricMean(0.5) ** 2, geometricVariance(0.5)] },
  // lesson 5
  { q: 'smallest n such that P(X<=n)>=0.9. Type', dp: null, keys: [smallestAtMost(0.2, 0.9)], wrongs: [smallestAtMost(0.2, 0.9) - 1] },
  { q: 'lottery ticket', dp: null, keys: [smallestAtMost(0.03, 0.95)], wrongs: [smallestAtMost(0.03, 0.95) - 1] },
  { q: 'largest n such that P(X>n)>=0.2', dp: null, keys: [largestMoreThan(0.28, 0.2)], wrongs: [largestMoreThan(0.28, 0.2) + 1] },
  // lesson 6
  { q: 'first success is on trial 13', dp: 4, keys: [geometricMore(12, 0.2)], wrongs: [geometricMore(13, 0.2)] },
  { q: 'at the 1% level. The critical region', dp: null, keys: [upperCritical(0.35, 0.01)], wrongs: [upperCritical(0.35, 0.01) - 1] },
  // flip it
  { q: 'P(X>2)=0.36', dp: null, keys: [1 - Math.sqrt(0.36)], wrongs: [Math.sqrt(0.36)], check: () => assert.ok(close(geometricMore(2, 0.4), 0.36)) },
  { q: 'E(X)=6.25', dp: null, keys: [geometricPmf(2, 1 / 6.25)], wrongs: [(1 / 6.25) ** 2] },
  { q: 'P(X=2)=0.24 and p>0.5', dp: null, keys: [largerRoot(0.24)], wrongs: [1 - largerRoot(0.24)] },
  { q: 'Var(X)=0.3125', dp: null, keys: [0.8], wrongs: [], check: () => assert.ok(Math.abs(geometricVariance(0.8) - 0.3125) < 1e-9) },
  // mixed review
  { q: 'X equals its mean', dp: 4, keys: [geometricPmf(Math.round(geometricMean(0.125)), 0.125)], wrongs: [0.875 ** 8 * 0.125], check: () => assert.ok(Math.abs(geometricMean(0.125) - 8) < 1e-6) },
  { q: 'P(2<=X<=5)', dp: 4, keys: [geometricCdf(5, 0.4) - geometricCdf(1, 0.4)], wrongs: [geometricCdf(5, 0.4) - geometricCdf(2, 0.4)] },
  { q: '"Geo"(0.15). Find E(X^2)', dp: null, keys: [sig(geometricSquares(0.15), 3)], wrongs: [sig(geometricMean(0.15) ** 2, 3)] },
  { q: 'X is an even number', dp: 4, keys: [evenProbability(0.3)], wrongs: [1 - evenProbability(0.3)] },
  { q: 'W=3X-1', dp: null, keys: [9 * geometricVariance(0.5)], wrongs: [9 * geometricVariance(0.5) - 1, 3 * geometricVariance(0.5)] },
  // exam style
  { q: 'her first hit is on her', dp: 4, keys: [geometricPmf(3, 0.45)], wrongs: [0.55 ** 3 * 0.45] },
  { q: 'X is greater than its mean', dp: null, keys: [geometricMore(Math.floor(1 / 0.45), 0.45)], wrongs: roundedWrongForms(geometricMore(3, 0.45), { places: [4] }) },
  { q: 'on a given day, a call is answered within his first 4 calls', dp: null, keys: [SAM], wrongs: [1 - SAM] },
  { q: 'Sam needs help on 10 separate days', dp: 4, keys: [1 - binomialCdf(5, 10, SAM)], wrongs: [1 - binomialCdf(6, 10, SAM)] },
  { q: '[1 mark] Find E(X)', dp: 2, keys: [geometricMean(0.06)], wrongs: [] },
  { q: 'smallest number of wells', dp: null, keys: [smallestAtMost(0.06, 0.9)], wrongs: [smallestAtMost(0.06, 0.9) - 1] },
  { q: 'p-value of her result', dp: 4, keys: [geometricMore(21, 0.15)], wrongs: [geometricMore(22, 0.15)] },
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
    assert.deepEqual(question.keys, [...new Set(testCase.keys.map((value) => written(value, testCase.dp)))], 'the keys');
    for (const value of testCase.keys) {
      if (typeof value === 'string' || testCase.dp === null) continue;
      const scaled = Math.abs(value) * 10 ** testCase.dp;
      assert.ok(Math.abs((scaled - Math.floor(scaled)) - 0.5) / 10 ** testCase.dp > 1e-6, `${value} is near a rounding boundary`);
    }
    for (const value of testCase.keys) if (typeof value === 'number' && testCase.dp === null) assert.ok(Math.abs(Number(exactText(value)) - value) < 1e-6, `${value} is exact as written`);
    const expectedWrongs = testCase.wrongs.map((value) => written(value, testCase.dp));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const EXPECTED_BLANKS = [
  [exactText(geometricPmf(2, 0.3)), exactText(geometricPmf(3, 0.3))],
  [exactText(0.6 ** 3), exactText(geometricPmf(4, 0.4))],
  [fixed(geometricMore(4, 0.12), 4), fixed(geometricCdf(4, 0.12), 4)],
  [exactText(geometricMean(0.4)), exactText(geometricVariance(0.4)), sig(Math.sqrt(geometricVariance(0.4)), 3)],
  [fixed(Math.log(0.05) / Math.log(0.85), 2), String(smallestAtMost(0.15, 0.95, true))],
  ['11', fixed(geometricMore(11, 0.25), 4)],
  ['0.25', exactText(geometricMean(0.25))],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
  assert.ok(Math.abs(geometricVariance(0.25) - 12) < 1e-6, 'the flip-it faded example: variance 12 gives p = 0.25');
});

// ---- the numbers in the teaching text and the multiple-choice solutions ----------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const four = (value) => fixed(value, 4);
  const printed = [
    // lessons 1 and 2
    `{m:P(X=3)=0.3*0.3*0.7=${exactText(geometricPmf(3, 0.7))}}`, `=${four(geometricPmf(4, 1 / 6))}} to 4 decimal places`,
    `=0.482253*frac(1, 6)=${fixed(geometricPmf(5, 1 / 6), 6)}}`, `So {m:P(X=5)=${four(geometricPmf(5, 1 / 6))}}`,
    `=0.7225*0.15=${fixed(geometricPmf(3, 0.15), 6)}}, which is ${four(geometricPmf(3, 0.15))}`,
    // lesson 3
    `{m:P(X>3)=(frac(5, 6))^3=${four(geometricMore(3, 1 / 6))}}`, `{m:P(X>5)=0.8^5=${exactText(geometricMore(5, 0.2))}}`,
    `=0.49-0.117649=${fixed(geometricCdf(6, 0.3) - geometricCdf(2, 0.3), 6)}}, which is ${four(geometricCdf(6, 0.3) - geometricCdf(2, 0.3))}`,
    `{m:0.88^4=${fixed(geometricMore(4, 0.12), 6)}}`,
    // lesson 4
    `{m:Var(X)=frac(0.9, 0.1^2)=frac(0.9, 0.01)=${exactText(geometricVariance(0.1))}}`, `{m:sqrt(90)=${four(Math.sqrt(90))}}`,
    `{m:P(X>8)=0.875^8=${fixed(geometricMore(8, 0.125), 6)}}, which is ${four(geometricMore(8, 0.125))}`,
    `{m:sqrt(3.75)=${four(Math.sqrt(3.75))}}`,
    // lesson 5
    `=${fixed(Math.log(0.1) / Math.log(5 / 6), 2)}}`, `{m:P(X<=12)=1-(frac(5, 6))^12=${four(geometricCdf(12, 1 / 6))}}`, `{m:P(X<=13)=${four(geometricCdf(13, 1 / 6))}}`,
    `=${fixed(Math.log(0.01) / Math.log(0.92), 2)}}`, `{m:1-0.92^55=${four(geometricCdf(55, 0.08))}}`, `{m:1-0.92^56=${four(geometricCdf(56, 0.08))}}`, `{m:n=${smallestAtMost(0.08, 0.99)}}`,
    `=${fixed(Math.log(0.5) / Math.log(0.9), 2)}}`, `{m:0.9^6=${four(0.9 ** 6)}}`, `{m:0.9^7=${four(0.9 ** 7)}}`, `{m:n=${largestMoreThan(0.1, 0.5)}}`,
    `{m:1-0.85^18=${four(geometricCdf(18, 0.15))}}`, `{m:1-0.85^19=${four(geometricCdf(19, 0.15))}}`,
    `{m:1-0.8^11=${four(geometricCdf(11, 0.2))}}`, `{m:P(X<=10)=${four(geometricCdf(10, 0.2))}}`, `{m:0.72^4=${four(0.72 ** 4)}}`, `{m:0.72^5=${four(0.72 ** 5)}}`,
    `=${fixed(Math.log(0.2) / Math.log(0.72), 2)}}`, `=${fixed(Math.log(0.01) / Math.log(0.6), 2)}}`,
    // lesson 6
    `{m:P(X>=8)=P(X>7)=0.6^7=${four(geometricMore(7, 0.4))}}`, `{m:P(X<=2)=1-0.9^2=${exactText(geometricCdf(2, 0.1))}}`,
    `{m:c=${upperCritical(0.3, 0.05)}}`, `{m:P(X>=10)=0.7^9=${four(0.7 ** 9)}}`, `{m:P(X>=9)=0.7^8=${four(0.7 ** 8)}}`,
    `{m:1-0.96^2=${exactText(geometricCdf(2, 0.04))}}`, `{m:P(X=2)=${exactText(geometricPmf(2, 0.04))}}`, `=0.96^24*0.04} is much smaller, about ${fixed(geometricPmf(25, 0.04), 3)}`,
    `=${fixed(Math.log(0.01) / Math.log(0.65), 2)}}, which gives {m:c-1=${upperCritical(0.35, 0.01) - 1}}`, `{m:P(X>=12)=0.65^11=${four(geometricMore(11, 0.35))}}`, `{m:P(X>=11)=0.65^10=${four(geometricMore(10, 0.35))}}`,
    // flip it, spot the mistake
    '{m:1-p=0.7}', '{m:P(X=2)=0.8*0.2=0.16}', `{m:P(X=4)=0.8^3*0.2=${exactText(geometricPmf(4, 0.2))}}`, `=0.8^4*0.2=${four(0.8 ** 4 * 0.2)}}`,
    `{m:P(X>5)=0.4^5=${exactText(geometricMore(5, 0.6))}}`, `{m:E(X)=frac(1, 0.08)=${exactText(1 / 0.08)}}`, `=${fixed(Math.log(0.05) / Math.log(0.8), 2)}}`,
    `{m:1-0.8^13=${four(geometricCdf(13, 0.2))}}`, `{m:1-0.8^14=${four(geometricCdf(14, 0.2))}}`, `{m:1-0.9^21=${four(geometricCdf(21, 0.1))}}`, `{m:1-0.9^22=${four(geometricCdf(22, 0.1))}}`,
    `{m:n>=${fixed(Math.log(0.1) / Math.log(0.9), 2)}}`,
    // mixed review, exam style, why it works
    `{m:Var(X)=frac(0.85, 0.0225)=${fixed(geometricVariance(0.15), 3)}}`, `{m:P(X=8)=0.875^7*0.125=${fixed(geometricPmf(8, 0.125), 6)}}`,
    `{m:P(X<=4)=1-0.8^4=1-${exactText(geometricMore(4, 0.2))}=${exactText(SAM)}}`, `{m:Y sim B(10, ${exactText(SAM)})}`, `=1-${fixed(binomialCdf(5, 10, SAM), 6)}=${fixed(1 - binomialCdf(5, 10, SAM), 6)}}`,
    `{m:n>=${fixed(Math.log(0.1) / Math.log(0.94), 2)}}`, `{m:0.85^21}`, `=${fixed(geometricMore(21, 0.15), 6)}}`,
    `{m:E(X^2)=frac(1.9, 0.01)=${exactText(geometricSquares(0.1))}}`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
  assert.equal(smallestAtMost(1 / 6, 0.9), 13);
  assert.equal(smallestAtMost(0.2, 0.95), 14);
  assert.equal(smallestAtMost(0.1, 0.9), 22);
});

// ---- the tests for p (lesson 6 and exam question 4) ---------------------------------------------------------------
test('no p-value in lesson 6 or exam question 4 is within 0.005 of the level it is compared with', () => {
  const pValuesAndLevels = [
    [geometricMore(7, 0.4), 0.05], [geometricCdf(2, 0.1), 0.05], [geometricMore(11, 0.25), 0.05], [geometricMore(12, 0.2), 0.05],
    [geometricCdf(2, 0.04), 0.1], [geometricMore(21, 0.15), 0.05],
  ];
  for (const [pValue, level] of pValuesAndLevels) assert.ok(Math.abs(pValue - level) >= 0.005, `${pValue} against ${level}`);
});

test('no probability beside a critical value in lesson 6 is within 0.0005 of the level', () => {
  for (const [p, level] of [[0.3, 0.05], [0.35, 0.01]]) {
    const c = upperCritical(p, level);
    for (const probability of [geometricMore(c - 1, p), geometricMore(c - 2, p)]) assert.ok(Math.abs(probability - level) >= 0.0005, `Geo(${p}): ${probability} against ${level}`);
  }
});

// ---- mark schemes, board line, the page's claims, the figures ------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 10);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  assert.deepEqual([...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1])), [7, 5, 5, 6]);
});

test('the board line follows the syllabus: no AQA, and the test for p on Edexcel only', () => {
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /lesson 6, a hypothesis test for p, is on Edexcel Further Statistics 1 only/);
  assert.match(page, /<h2>6\. Testing a claim about p \[Edexcel\]<\/h2>/);
  assert.match(page, /<h3>Question 4 \(6 marks\) \[Edexcel\]<\/h3>/);
});

test('the conclusions use the course wording, never "accept" or "proves"', () => {
  assert.doesNotMatch(page, /accept \{m:H_0\}|accept H0|\bproves?\b/i);
  assert.ok((page.match(/There is evidence at the \d+% level to suggest that/gi) ?? []).length >= 3);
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

test('the figures are drawn from the formula, with the described heights', () => {
  for (const [name, p, largest] of [['geometric-half', 0.5, 10], ['geometric-fifth', 0.2, 25]]) {
    const svg = FIGURES[name]();
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(bars.length, largest);
    const shown = geometricCdf(largest, p);
    assert.ok(1 - shown < 0.004, `${name}: the part left out is small`);
    for (const [x, height] of bars) {
      assert.ok(Math.abs(height - geometricPmf(x, p) / shown) < 1e-6, `${name} bar ${x}`);
      assert.ok(svg.includes(`${x}: ${fixed(geometricPmf(x, p), 3)}`), `${name} desc lists ${x}`);
    }
  }
  const strip = FIGURES['geometric-strip']();
  assert.deepEqual([...strip.matchAll(/data-outcome="([FS?])"/g)].map((m) => m[1]), ['F', 'F', 'F', 'S']);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page points to the A-level page for the sum to infinity, and prints no statistical table', () => {
  assert.match(page, /<a href="\.\.\/a-level\/series-geometric\.html">Geometric sequences and series<\/a>/);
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

test('the added figures: three failures first, and three tails hatched on the page\u2019s own distributions', () => {
  assert.deepEqual(textDataOf(FIGURES['geometric-first-three-fail'](), 'outcome'), ['F', 'F', 'F', '?', '?', '?']);
  for (const [name, p, firstHatched] of [['more-than-three', 1 / 6, 4], ['p-value', 0.4, 8], ['critical-region', 0.3, 10]]) {
    const svg = FIGURES[`geometric-${name}`]();
    for (const [x, probability] of barsOf(svg)) assert.ok(isClose(probability, p * (1 - p) ** (x - 1), 0.001), `${name}: P(X = ${x}) is ${probability}`);
    const hatched = hatchedValuesOf(svg);
    assert.equal(hatched[0], firstHatched, name);
    assert.equal(hatched.at(-1), barsOf(svg).at(-1)[0], `${name}: hatched to the end`);
  }
});
