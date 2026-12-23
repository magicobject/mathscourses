// The uniform and binomial distributions topic page (src/pages/courses/further-statistics/discrete-uniform-binomial.html):
// every answer key, every wrong-answer value, every faded blank and every worked number is recomputed here, from the
// numbers in the question, by formula (not read back from the page), and the page's figures are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fstats/figures/discrete-uniform-binomial.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/discrete-uniform-binomial.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/discrete-uniform-binomial.mjs';
import { isInPushIt } from './support/further-push-it.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'discrete-uniform-binomial.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i += 1) c = (c * (n - r + i)) / i; return c; };
const binomialPmf = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);
const binomialCdf = (x, n, p) => { let total = 0; for (let i = 0; i <= x; i += 1) total += binomialPmf(i, n, p); return total; };
/** The uniform on 1 to k, by adding up its table (not by the page's formulas). */
const uniformMean = (k) => { let total = 0; for (let x = 1; x <= k; x += 1) total += x / k; return total; };
const uniformVariance = (k) => { let squares = 0; for (let x = 1; x <= k; x += 1) squares += (x * x) / k; return squares - uniformMean(k) ** 2; };
/** The binomial mean and variance, by adding up its table. */
const binomialMean = (n, p) => { let total = 0; for (let x = 0; x <= n; x += 1) total += x * binomialPmf(x, n, p); return total; };
const binomialVariance = (n, p) => { let squares = 0; for (let x = 0; x <= n; x += 1) squares += x * x * binomialPmf(x, n, p); return squares - binomialMean(n, p) ** 2; };
const fixed = (value, dp) => value.toFixed(dp);
/** An exact value written as the page writes it (no floating point dust). */
const exactText = (value) => String(Number(value.toFixed(9)));
/** n and p from a mean and a variance. */
const fromMeanAndVariance = (mean, variance) => { const p = 1 - variance / mean; return { n: mean / p, p }; };

test('the formulas the page teaches agree with adding up the tables', () => {
  for (const k of [4, 6, 7, 12, 13, 24, 50]) {
    assert.ok(Math.abs(uniformMean(k) - (k + 1) / 2) < 1e-9, `uniform mean, k = ${k}`);
    assert.ok(Math.abs(uniformVariance(k) - (k * k - 1) / 12) < 1e-9, `uniform variance, k = ${k}`);
  }
  for (const [n, p] of [[3, 0.4], [40, 0.15], [50, 0.3], [24, 0.3], [10, 0.35]]) {
    assert.ok(Math.abs(binomialMean(n, p) - n * p) < 1e-9, `binomial mean B(${n}, ${p})`);
    assert.ok(Math.abs(binomialVariance(n, p) - n * p * (1 - p)) < 1e-9, `binomial variance B(${n}, ${p})`);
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

const warmMean = 1 * 0.2 + 2 * 0.5 + 3 * 0.3;
const warmSquares = 1 * 0.2 + 4 * 0.5 + 9 * 0.3;
/** Whole numbers strictly between the mean minus and plus one standard deviation, for the uniform on 1 to k. */
const uniformWithinOneSd = (k) => {
  const [mean, sd] = [(k + 1) / 2, Math.sqrt((k * k - 1) / 12)];
  let count = 0;
  for (let x = 1; x <= k; x += 1) if (x > mean - sd && x < mean + sd) count += 1;
  return count / k;
};
const binomialWithinOneSd = (n, p) => {
  const [mean, sd] = [n * p, Math.sqrt(n * p * (1 - p))];
  let total = 0;
  for (let x = 0; x <= n; x += 1) if (x > mean - sd && x < mean + sd) total += binomialPmf(x, n, p);
  return total;
};
const uniformBelowMeanMinusSd = (k) => {
  const limit = (k + 1) / 2 - Math.sqrt((k * k - 1) / 12);
  let count = 0;
  for (let x = 1; x <= k; x += 1) if (x < limit) count += 1;
  return count / k;
};
/** The root of p(1 - p) = c below 0.5. */
const smallerRoot = (c) => (1 - Math.sqrt(1 - 4 * c)) / 2;

/** dp: decimal places the key is written to (null: an exact value). */
const CASES = [
  // warm-up and recap
  { q: 'takes the values 1, 2 and 3', dp: null, keys: [warmSquares - warmMean ** 2], wrongs: [warmSquares] },
  { q: 'X sim B(10, 0.3). Find P(X=3)', dp: 4, keys: [binomialPmf(3, 10, 0.3)], wrongs: [0.3 ** 3 * 0.7 ** 7] },
  { q: 'sum(x=1, 20) x', dp: null, keys: [20 * 21 / 2], wrongs: [20 * 21] },
  { q: 'E(X)=4. Find E(3X-2)', dp: null, keys: [3 * 4 - 2], wrongs: [3 * 4] },
  { q: 'Var(X)=5. Find Var(3X-2)', dp: null, keys: [3 ** 2 * 5], wrongs: [3 ** 2 * 5 - 2, 3 * 5] },
  { q: 'sum(x=1, 10) x^2', dp: null, keys: [Array.from({ length: 10 }, (_, i) => (i + 1) ** 2).reduce((a, b) => a + b, 0)], wrongs: [55] },
  // lesson 1
  { q: 'uniform distribution on 1 to 25', dp: null, keys: [7 / 25], wrongs: [6 / 25] },
  { q: 'uniform distribution on 1 to 40', dp: null, keys: [10 / 40], wrongs: [9 / 40] },
  { q: 'P(X=x)=0.0625', dp: null, keys: [1 / 0.0625], wrongs: [] },
  // lesson 2
  { q: 'uniform distribution on 1 to 7', dp: null, keys: [uniformVariance(7)], wrongs: [(7 - 1) ** 2 / 12] },
  { q: 'uniform distribution on 1 to 30', dp: null, keys: [uniformMean(30)], wrongs: [30 / 2] },
  { q: 'A whole number D is chosen at random from 0', dp: null, keys: [uniformMean(28) - 1], wrongs: [uniformMean(28), uniformMean(27)] },
  { q: 'uniform distribution on 1 to 13', dp: 2, keys: [Math.sqrt(uniformVariance(13))], wrongs: [exactText(uniformVariance(13))] },
  { q: 'spinner numbered 1 to 17', dp: null, keys: [3 ** 2 * uniformVariance(17)], wrongs: [3 * uniformVariance(17)] },
  // lesson 3
  { q: 'X sim B(60, 0.35)', dp: null, keys: [binomialMean(60, 0.35)], wrongs: [60 * 0.65] },
  { q: '30 questions, each with 4 options', dp: null, keys: [binomialMean(30, 0.25)], wrongs: [30 * 0.75] },
  { q: 'X sim B(20, 0.45)', dp: 4, keys: [binomialPmf(20 * 0.45, 20, 0.45)], wrongs: [binomialCdf(9, 20, 0.45)] },
  { q: 'B(n, 0.15) and E(X)=4.8', dp: null, keys: [4.8 / 0.15], wrongs: [] },
  // lesson 4
  { q: 'X sim B(45, 0.2)', dp: null, keys: [binomialVariance(45, 0.2)], wrongs: [45 * 0.2 - 0.2, 45 * 0.2] },
  { q: 'X sim B(18, 0.5)', dp: 2, keys: [Math.sqrt(binomialVariance(18, 0.5))], wrongs: ['4.5'] },
  { q: 'X sim B(12, 0.25). Find E(X^2)', dp: null, keys: [binomialVariance(12, 0.25) + 3 ** 2], wrongs: [3 ** 2, 12 * 0.25 * 0.75] },
  { q: 'X sim B(35, 0.4)', dp: 4, keys: [binomialWithinOneSd(35, 0.4)], wrongs: [binomialCdf(17, 35, 0.4) - binomialCdf(10, 35, 0.4)], check: () => assert.ok(Math.abs(binomialWithinOneSd(35, 0.4) - (binomialCdf(16, 35, 0.4) - binomialCdf(11, 35, 0.4))) < 1e-12) },
  // lesson 5
  { q: 'mean 10 and variance 8', dp: null, keys: [fromMeanAndVariance(10, 8).n], wrongs: [10 / (8 / 10)] },
  { q: 'mean 15 and variance 3.75', dp: null, keys: [fromMeanAndVariance(15, 3.75).p], wrongs: [3.75 / 15] },
  { q: 'mean 5 and standard deviation 2', dp: null, keys: [fromMeanAndVariance(5, 2 ** 2).p], wrongs: [fromMeanAndVariance(5, 2).p] },
  // flip it
  { q: 'E(X)=30.5', dp: null, keys: [2 * 30.5 - 1], wrongs: [2 * 30.5], check: () => assert.equal(uniformMean(60), 30.5) },
  { q: 'Var(X)=52', dp: null, keys: [Math.sqrt(12 * 52 + 1)], wrongs: [12 * 52 + 1], check: () => assert.ok(Math.abs(uniformVariance(25) - 52) < 1e-9) },
  { q: 'B(n, 0.15) and Var(X)=5.1', dp: null, keys: [5.1 / (0.15 * 0.85)], wrongs: [5.1 / 0.15] },
  { q: 'X sim B(16, p)', dp: null, keys: [smallerRoot(3 / 16)], wrongs: [1 - smallerRoot(3 / 16)], check: () => { assert.ok(16 * 0.25 < 8 && 16 * 0.75 >= 8); assert.ok(Math.abs(16 * 0.75 * 0.25 - 3) < 1e-12); } },
  // mixed review
  { q: 'uniform distribution on 1 to 80', dp: null, keys: [uniformBelowMeanMinusSd(80)], wrongs: [18 / 80] },
  { q: 'X sim B(15, 0.4)', dp: 4, keys: [1 - binomialCdf(15 * 0.4, 15, 0.4)], wrongs: [1 - binomialCdf(5, 15, 0.4)] },
  { q: 'numbered 21 to 28', dp: null, keys: [uniformVariance(28 - 20)], wrongs: [uniformVariance(28)] },
  { q: 'mean 9 and standard deviation 2.4', dp: null, keys: [fromMeanAndVariance(9, 2.4 ** 2).n], wrongs: [] },
  { q: 'uniform distribution on 1 to 19', dp: null, keys: [2 ** 2 * uniformVariance(19)], wrongs: [2 ** 2 * uniformVariance(19) + 3, 2 * uniformVariance(19)] },
  // exam style
  { q: 'Find Var(X). Type the answer to 2 decimal places', dp: 2, keys: [uniformVariance(24)], wrongs: [String(24 ** 2 / 12)] },
  { q: 'within one standard deviation of its mean. Type the answer', dp: 4, keys: [uniformWithinOneSd(24)], wrongs: [] },
  { q: 'Find p. Type the answer', dp: null, keys: [fromMeanAndVariance(7.2, 5.04).p], wrongs: [5.04 / 7.2] },
  { q: 'Find n. Type the answer', dp: null, keys: [fromMeanAndVariance(7.2, 5.04).n], wrongs: [] },
  { q: 'Find P(X=7)', dp: 4, keys: [binomialPmf(7, 24, 0.3)], wrongs: [] },
  { q: 'Find E(S)', dp: null, keys: [4 * binomialMean(20, 0.2) - 20], wrongs: [4 * binomialMean(20, 0.2)], check: () => { for (let x = 0; x <= 20; x += 1) assert.equal(3 * x - (20 - x), 4 * x - 20); } },
  { q: 'Find Var(S)', dp: null, keys: [4 ** 2 * binomialVariance(20, 0.2)], wrongs: [4 * binomialVariance(20, 0.2)] },
  { q: '[2 marks] Find Var(X). Type the answer, then', dp: null, keys: [uniformVariance(5)], wrongs: [] },
  { q: 'Y is less than its mean', dp: 4, keys: [binomialCdf(55 * 0.2 - 1, 55, 0.2)], wrongs: [binomialCdf(11, 55, 0.2)] },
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
      if (testCase.dp === null) {
        assert.ok(Math.abs(Number(exactText(value)) - value) < 1e-9, `${value} is exact as written`);
        return;
      }
      const scaled = Math.abs(value) * 10 ** testCase.dp;
      const distanceFromBoundary = Math.abs((scaled - Math.floor(scaled)) - 0.5) / 10 ** testCase.dp;
      assert.ok(distanceFromBoundary > 1e-6, `${value} is within 1e-6 of a rounding boundary at ${testCase.dp} dp`);
    });
    const expectedWrongs = testCase.wrongs.flatMap((value) => (typeof value === 'string' ? [value] : [testCase.dp === null ? exactText(value) : fixed(value, testCase.dp)]));
    assert.deepEqual(question.wrongs, expectedWrongs, 'the wrong-answer values');
    for (const wrong of expectedWrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key.replace('-', '&minus;')) || question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]) || question.solution.includes(String(Number(question.keys[0]))), 'the solution gives the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const multiplesOfThreeTo20 = Array.from({ length: 20 }, (_, i) => i + 1).filter((x) => x % 3 === 0).length;
const EXPECTED_BLANKS = [
  [String(multiplesOfThreeTo20), exactText(multiplesOfThreeTo20 / 20), exactText(5 / 20)],
  [exactText(uniformMean(20)), exactText(uniformVariance(20)), fixed(Math.sqrt(uniformVariance(20)), 2)],
  [exactText(binomialMean(28, 0.25)), fixed(binomialPmf(7, 28, 0.25), 4)],
  [exactText(binomialVariance(80, 0.05)), fixed(Math.sqrt(binomialVariance(80, 0.05)), 2)],
  [exactText(3.84 / 4.8), exactText(fromMeanAndVariance(4.8, 3.84).p), exactText(fromMeanAndVariance(4.8, 3.84).n)],
  [exactText(2 * 9.5 - 1), fixed(uniformVariance(18), 2)],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
});

// ---- the numbers in the teaching text and the multiple-choice solutions ----------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const printed = [
    // the standard sums box
    '{m:1+2+3+4=10}', '{m:frac(4*5, 2)=10}', '{m:1+4+9+16=30}', '{m:frac(4*5*9, 6)=30}',
    // lesson 1
    `frac(3, 8)=${exactText(3 / 8)}}`, `frac(4, 8)=${exactText(4 / 8)}}`,
    // lesson 2: the dice, the 12-sided dice, the tickets
    `frac(21, 6)=${exactText(uniformMean(6))}}`, `which is ${fixed(uniformVariance(6), 4)}`, `frac(143, 12)=${fixed(uniformVariance(12), 4)}}`,
    `=${fixed(Math.sqrt(uniformVariance(12)), 3)}}, which is ${fixed(Math.sqrt(uniformVariance(12)), 2)}`, `{m:E(T)=25.5+100=${exactText(uniformMean(50) + 100)}}`,
    `{m:Var(X)=frac(2500-1, 12)=${exactText(uniformVariance(50))}}`, `{m:sqrt(33.25)=${fixed(Math.sqrt(33.25), 4)}}`,
    // lesson 3: the table of B(3, 0.4)
    ...[0, 1, 2, 3].map((x) => `<td>${x}</td><td>${exactText(binomialPmf(x, 3, 0.4))}</td><td>${exactText(x * binomialPmf(x, 3, 0.4))}</td>`),
    `=${exactText(binomialMean(3, 0.4))}}. Now notice`, `{m:E(G)=250*0.82=${exactText(250 * 0.82)}}`, `{m:250*0.18=${exactText(250 * 0.18)}}`,
    `{m:P(X=7)=${fixed(binomialPmf(7, 28, 0.25), 6)}}`, `about ${Math.round(100 * (1 - binomialPmf(7, 28, 0.25)))}% of the time`,
    // lesson 4
    `=${exactText(9 * 0.064 + 4 * 0.288 + 0.432)}}. So`, `=2.16-1.44=${exactText(binomialVariance(3, 0.4))}}`,
    `{m:sqrt(10.5)=${fixed(Math.sqrt(10.5), 4)}}`, `{m:sqrt(6)=${fixed(Math.sqrt(6), 3)}}`,
    `=${fixed(binomialCdf(17, 25, 0.6), 6)}-${fixed(binomialCdf(12, 25, 0.6), 6)}=${fixed(binomialWithinOneSd(25, 0.6), 6)}}`, `the probability is ${fixed(binomialWithinOneSd(25, 0.6), 4)}`,
    `{m:sqrt(3.8)=${fixed(Math.sqrt(3.8), 4)}}`, `{m:sqrt(4.5)=${fixed(Math.sqrt(4.5), 4)}}`, `{m:sqrt(8.4)=${fixed(Math.sqrt(8.4), 3)}}`, `The range is ${fixed(14 - Math.sqrt(8.4), 3)} to ${fixed(14 + Math.sqrt(8.4), 3)}`,
    `=${fixed(binomialWithinOneSd(35, 0.4), 6)}}, which is`, `{m:sqrt(14)=${fixed(Math.sqrt(14), 4)}}`,
    // lesson 5
    `{m:n=frac(6, 0.3)=${exactText(6 / 0.3)}}`, '{m:30*0.4*0.6=7.2}', '{m:36*0.5*0.5=9}', '{m:24*0.2*0.8=3.84}',
    // flip it
    '{m:k=27}', '{m:k=11}', `{m:n=frac(12, 0.24)=${exactText(12 / 0.24)}}`, '{m:(p-0.2)(p-0.8)=0}', `=${fixed(uniformVariance(18), 4)}}, which is 26.92`,
    // spot the mistake, mixed review
    `=${exactText(uniformVariance(10))}}. Ann`, `{m:Var(X)=8*0.6=${exactText(binomialVariance(20, 0.4))}}`, `{m:frac(16+1, 2)-1=${exactText(uniformMean(16) - 1)}}`,
    `{m:sqrt(4.8)=${fixed(Math.sqrt(4.8), 3)}}`, `{m:24*0.25*0.75=${exactText(binomialVariance(24, 0.25))}}`, `changes the variance to ${exactText(binomialVariance(24, 0.25))}, not 7.5`, `{m:1-p=frac(7.5, 6)=${exactText(7.5 / 6)}}`, `{m:Var(X)=frac(64-1, 12)=${exactText(uniformVariance(8))}}`,
    `B(6, 1) has variance 6 &times; 1 &times; 0 = ${exactText(binomialVariance(6, 1))}, not 8`, `B(7, 1) has variance 7 &times; 1 &times; 0 = ${exactText(binomialVariance(7, 1))}, not 5`,
    `{m:Var(X)=frac(6400-1, 12)=${exactText(uniformVariance(80))}}`, `{m:sqrt(533.25)=${fixed(Math.sqrt(533.25), 3)}}`, `{m:40.5-23.092=${fixed(40.5 - Math.sqrt(533.25), 3)}}`,
    `=1-${fixed(binomialCdf(6, 15, 0.4), 6)}=${fixed(1 - binomialCdf(6, 15, 0.4), 6)}}`,
    // exam style
    `{m:sqrt(47.9167)=${fixed(Math.sqrt(uniformVariance(24)), 3)}}`, `The range is ${fixed(12.5 - Math.sqrt(uniformVariance(24)), 3)} to ${fixed(12.5 + Math.sqrt(uniformVariance(24)), 3)}`,
    `=${fixed(binomialPmf(7, 24, 0.3), 6)}}, which is`, `=${fixed(binomialCdf(10, 55, 0.2), 6)}}, which is`,
    // why it works
    `{m:3*10=${3 * choose(5, 3)}}`, `{m:5*6=${5 * choose(4, 2)}}`, `=${exactText(2 * binomialPmf(2, 3, 0.4) + 6 * binomialPmf(3, 3, 0.4))}}, and {m:3*2*0.4^2=${exactText(3 * 2 * 0.16)}}`,
  ];
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
  assert.equal(3 * choose(5, 3), 5 * choose(4, 2), 'the counting fact with n = 5, x = 3');
  // the range in the worked example and the check question
  assert.ok(15 - Math.sqrt(6) > 12 && 15 - Math.sqrt(6) < 13 && 15 + Math.sqrt(6) > 17 && 15 + Math.sqrt(6) < 18);
  assert.ok(14 - Math.sqrt(8.4) > 11 && 14 - Math.sqrt(8.4) < 12 && 14 + Math.sqrt(8.4) > 16 && 14 + Math.sqrt(8.4) < 17);
  assert.equal(uniformWithinOneSd(24), 14 / 24);
});

test('the multiple-choice options and claims that carry numbers are right', () => {
  assert.equal(24 * 0.25, 6);
  assert.ok(Math.abs(12 * 0.6 - 7.2) < 1e-12 && Math.abs(30 * 0.3 - 9) < 1e-12);
  assert.ok(8 / 6 > 1, 'mean 6 and variance 8 needs 1 - p above 1');
  const noWholeN = fromMeanAndVariance(7, 5);
  assert.ok(Math.abs(noWholeN.n - 24.5) < 1e-9, 'mean 7 and variance 5 gives n = 24.5');
  assert.ok(Math.abs(2.4 / 0.4 - 6) < 1e-12 && Math.abs(2.4 / 0.6 - 4) < 1e-12 && Math.abs(2.4 * 0.6 - 1.44) < 1e-12);
  assert.deepEqual([binomialVariance(20, 0.5), binomialVariance(20, 0.9), binomialVariance(40, 0.1)].map((v) => fixed(v, 6)), ['5.000000', '1.800000', '3.600000']);
});

// ---- mark schemes, board line, the page's claims, the figures ------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 12);
  for (const q of marked) {
    const marks = Number(/data-marks="(\d+)"/.exec(q.block)[1]);
    assert.equal(q.markscheme.length, marks, q.text.slice(0, 50));
  }
  const totals = [...page.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>/g)].map((m) => Number(m[1]));
  assert.deepEqual(totals, [6, 6, 5, 5]);
  assert.equal(marked.reduce((sum, q) => sum + Number(/data-marks="(\d+)"/.exec(q.block)[1]), 0), 22);
});

test('the board line follows the syllabus: uniform on every board, binomial mean and variance not in AQA\'s content', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA and OCR MEI ask you to be able to derive its mean and variance/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA prints them in its formulae booklet but does not list them in its content/);
  assert.match(page, /AQA and OCR MEI may ask for this derivation/);
});

test('the letters: k for the uniform, n for the binomial trials, never the other way round', () => {
  assert.doesNotMatch(page, /\{m:frac\(n\+1, 2\)\}|\{m:frac\(n\^2-1, 12\)\}/, 'the uniform formulas use k');
  assert.match(page, /on this page \{m:n\} is kept for the number of trials/);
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

test('the figures are drawn from the models, with the described heights', () => {
  const dice = FIGURES['discrete-uniform-binomial-dice']();
  const diceBars = [...dice.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(diceBars.map(([x]) => x), [1, 2, 3, 4, 5, 6]);
  for (const [, p] of diceBars) assert.ok(Math.abs(p - 1 / 6) < 1e-6);
  const binomial = FIGURES['discrete-uniform-binomial-binomial-mean']();
  const bars = [...binomial.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(bars.length, 11);
  for (const [x, p] of bars) {
    assert.ok(Math.abs(p - binomialPmf(x, 10, 0.35)) < 1e-6, `bar ${x}`);
    assert.ok(binomial.includes(`${x}: ${fixed(binomialPmf(x, 10, 0.35), 3)}`), `desc lists ${x}`);
  }
  assert.match(binomial, /data-mark="3.5"/);
  assert.equal(binomialMean(10, 0.35).toFixed(9), '3.500000000');
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page prints no statistical table, and points to the standard sums it needs', () => {
  assert.doesNotMatch(page, /\{table-/);
  assert.match(page, /<a href="\.\.\/further-pure\/sums-of-series\.html">Standard sums<\/a>/);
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
