// The negative binomial distribution topic page (src/pages/courses/further-statistics/negative-binomial.html): every
// answer key, wrong-answer value, faded blank and printed number is recomputed here, from the numbers in the question,
// by counting (nCr by multiplication) or by adding up the distribution, and never read back from the page. The engine's
// negativeBinomialPmf (scripts/fstats-distributions.mjs) is checked against the independent formula. The page's figures
// are read back from their data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES } from '../src/book/fstats/figures/negative-binomial.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/negative-binomial.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/negative-binomial.mjs';
import { negativeBinomialPmf } from '../scripts/fstats-distributions.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, textDataOf } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'negative-binomial.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const choose = (n, r) => { let c = 1; for (let i = 1; i <= r; i += 1) c = (c * (n - r + i)) / i; return c; };
const binomialPmf = (x, n, p) => choose(n, x) * p ** x * (1 - p) ** (n - x);
const binomialCdf = (x, n, p) => { let total = 0; for (let i = 0; i <= x; i += 1) total += binomialPmf(i, n, p); return total; };
const geometricPmf = (x, p) => (1 - p) ** (x - 1) * p;
const nbPmf = (x, r, p) => (x < r ? 0 : choose(x - 1, r - 1) * p ** r * (1 - p) ** (x - r));
/** P(X <= x), by adding up the bars. */
const nbCdf = (x, r, p) => { let total = 0; for (let i = r; i <= x; i += 1) total += nbPmf(i, r, p); return total; };
const LONG = 3000;
const nbMean = (r, p) => { let total = 0; for (let x = r; x <= LONG; x += 1) total += x * nbPmf(x, r, p); return total; };
const nbSquares = (r, p) => { let total = 0; for (let x = r; x <= LONG; x += 1) total += x * x * nbPmf(x, r, p); return total; };
const nbVariance = (r, p) => nbSquares(r, p) - nbMean(r, p) ** 2;
const fixed = (value, places) => value.toFixed(places);
const sig = (value, figures) => String(Number(value.toPrecision(figures)));
const exactText = (value) => String(Number(value.toFixed(9)));
const close = (a, b, tolerance = 1e-9) => Math.abs(a - b) < tolerance;

test('the formulas the page teaches agree with adding up the distribution, and the engine agrees with them', () => {
  for (const [r, p] of [[1, 0.3], [2, 0.25], [3, 0.5], [4, 0.4], [6, 0.3], [5, 0.8]]) {
    assert.ok(Math.abs(nbMean(r, p) - r / p) < 1e-6, `mean, NB(${r}, ${p})`);
    assert.ok(Math.abs(nbVariance(r, p) - (r * (1 - p)) / p ** 2) < 1e-5, `variance, NB(${r}, ${p})`);
    assert.ok(Math.abs(nbCdf(LONG, r, p) - 1) < 1e-9, `the probabilities add to 1, NB(${r}, ${p})`);
    for (const x of [r, r + 1, r + 4, r + 9]) assert.ok(close(nbPmf(x, r, p), negativeBinomialPmf(x, r, p)), `engine, NB(${r}, ${p}) at ${x}`);
    for (const x of [r, r + 3, r + 7]) assert.ok(close(nbCdf(x, r, p), 1 - binomialCdf(r - 1, x, p)), `P(X <= x) = P(Y >= r), NB(${r}, ${p}) at ${x}`);
  }
  for (const x of [1, 2, 5]) assert.ok(close(nbPmf(x, 1, 0.3), geometricPmf(x, 0.3)), 'NB(1, p) is geometric');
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
const RAVI = nbCdf(4, 3, 0.35);
const RAVI_ROUNDED = Number(RAVI.toFixed(4));
const ravi10 = (p) => 1 - binomialCdf(1, 10, p);

/** dp: decimal places the key is written to (null: exact; strings are written as given). */
const CASES = [
  // warm-up and recap
  { q: 'Find nCr(7, 3)', dp: null, keys: [choose(7, 3)], wrongs: [7 * 6 * 5] },
  { q: '"Geo"(0.8). Find P(X=3)', dp: null, keys: [geometricPmf(3, 0.8)], wrongs: [0.2 ** 3 * 0.8] },
  { q: '"Geo"(0.02). Find E(X)', dp: null, keys: [50], wrongs: [0.02, 0.98 / 0.02], check: () => assert.ok(Math.abs(nbMean(1, 0.02) - 50) < 1e-6) },
  { q: 'Y sim B(5, 0.3). Find P(Y=2)', dp: null, keys: [binomialPmf(2, 5, 0.3)], wrongs: [0.3 ** 2 * 0.7 ** 3] },
  { q: 'Var(X)=3 and Var(Y)=5', dp: null, keys: [8], wrongs: [2] },
  // lesson 1
  { q: '5 successes have happened', dp: null, keys: [9 - 5], wrongs: [5] },
  // lesson 2
  { q: '"NB"(3, 0.25). Find P(X=5)', dp: 4, keys: [nbPmf(5, 3, 0.25)], wrongs: [choose(5, 2) * 0.25 ** 3 * 0.75 ** 2] },
  { q: 'street fundraiser', dp: 4, keys: [nbPmf(4, 2, 0.3)], wrongs: [0.3 ** 2 * 0.7 ** 2] },
  { q: '"NB"(2, 0.9). Find P(X=3)', dp: null, keys: [nbPmf(3, 2, 0.9)], wrongs: [0.9 ** 2 * 0.1] },
  // lesson 3
  { q: '"NB"(6, 0.15). Find E(X)', dp: null, keys: [nbMean(6, 0.15)], wrongs: [6 * 0.15, (6 * 0.85) / 0.15] },
  { q: '"NB"(3, 0.4). Find Var(X)', dp: null, keys: [nbVariance(3, 0.4)], wrongs: [(3 * 0.6) / 0.4, 3 / 0.4 ** 2] },
  { q: '"NB"(4, 0.4). Find the standard deviation', dp: null, keys: [sig(Math.sqrt(nbVariance(4, 0.4)), 3)], wrongs: [exactText(nbVariance(4, 0.4))] },
  { q: '"NB"(2, 0.25). Find E(X^2)', dp: null, keys: [nbSquares(2, 0.25)], wrongs: [nbMean(2, 0.25) ** 2, nbVariance(2, 0.25)] },
  // lesson 4
  { q: '"NB"(3, 0.55). Find P(X<=5)', dp: 4, keys: [nbCdf(5, 3, 0.55)], wrongs: [1 - binomialCdf(3, 5, 0.55), 1 - binomialCdf(1, 5, 0.55)] },
  { q: 'A choir needs 3 tenors', dp: 4, keys: [nbPmf(7, 3, 0.3)], wrongs: [choose(7, 2) * 0.3 ** 3 * 0.7 ** 4] },
  // flip it
  { q: 'E(X)=20 and Var(X)=80', dp: null, keys: [20 / (20 + 80)], wrongs: [20 / 80, 80 / 20] },
  { q: 'E(X)=18 and Var(X)=18. Find r', dp: null, keys: [(18 / (18 + 18)) * 18], wrongs: [0.5, 18] },
  { q: 'E(X)=12 and Var(X)=4', dp: 4, keys: [0.75 ** 9], wrongs: [0.75 ** 8], check: () => { assert.ok(close(nbMean(9, 0.75), 12, 1e-6)); assert.ok(close(nbVariance(9, 0.75), 4, 1e-6)); } },
  // mixed review
  { q: '"NB"(5, 0.45). Find P(X=7)', dp: 4, keys: [nbPmf(7, 5, 0.45)], wrongs: [choose(7, 4) * 0.45 ** 5 * 0.55 ** 2] },
  { q: 'V=2X+5', dp: null, keys: [sig(4 * nbVariance(3, 0.6), 3)], wrongs: [sig(2 * nbVariance(3, 0.6), 3), sig(4 * nbVariance(3, 0.6) + 5, 3)] },
  { q: '"NB"(2, 0.45). Find P(X<=4)', dp: 4, keys: [nbCdf(4, 2, 0.45)], wrongs: [1 - binomialCdf(2, 4, 0.45)] },
  { q: '"NB"(6, 0.8). Find the probability that the 6th success', dp: 4, keys: [nbPmf(7, 6, 0.8)], wrongs: [0.8 ** 6 * 0.2] },
  // exam style
  { q: 'Find the probability that she checks exactly 6 items', dp: 4, keys: [nbPmf(6, 2, 0.15)], wrongs: [choose(6, 1) * 0.15 ** 2 * 0.85 ** 4] },
  { q: 'Find the variance of X. Type the answer to 3 significant figures', dp: null, keys: [sig(nbVariance(2, 0.15), 3)], wrongs: [sig((2 * 0.85) / 0.15, 3)] },
  { q: 'Find the probability that he needs at most 4 shots', dp: 4, keys: [RAVI], wrongs: [1 - binomialCdf(1, 4, 0.35)] },
  { q: 'on at least 2 of these days', dp: 4, keys: [ravi10(RAVI), ravi10(RAVI_ROUNDED)], wrongs: [1 - binomialCdf(2, 10, RAVI_ROUNDED)] },
  { q: 'Find p. Type the answer, then', dp: null, keys: [0.5], wrongs: [1], check: () => assert.ok(close(nbMean(7, 0.5), 14, 1e-6) && close(nbVariance(7, 0.5), 14, 1e-6)) },
  { q: 'Find P(X=9)', dp: 4, keys: [nbPmf(9, 7, 0.5)], wrongs: [choose(9, 6) * 0.5 ** 9] },
  { q: 'Find the variance of X. Type the exact answer', dp: null, keys: [nbVariance(3, 0.25)], wrongs: [(3 * 0.75) / 0.25, 3 / 0.25 ** 2] },
  { q: 'needs more than 5 spins', dp: 4, keys: [1 - nbCdf(5, 3, 0.25)], wrongs: [nbCdf(5, 3, 0.25)] },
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
    for (const key of question.keys) assert.ok(!/\.\d*0$/.test(key) || testCase.dp !== null, `${key} has a trailing zero`);
    if (question.markscheme.length > 0) assert.ok(question.keys.some((key) => question.markscheme.at(-1).includes(key)), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

test('a 3 significant figure key is not within 0.001 of a rounding boundary', () => {
  for (const [value, figures] of [[Math.sqrt(nbVariance(4, 0.4)), 3], [nbVariance(2, 0.15), 3], [4 * nbVariance(3, 0.6), 3], [nbVariance(6, 0.3), 3], [Math.sqrt(nbVariance(6, 0.3)), 3], [Math.sqrt(nbVariance(4, 0.25)), 3]]) {
    const step = 10 ** (Math.floor(Math.log10(value)) - figures + 1);
    const remainder = (value / step) % 1;
    assert.ok(Math.abs(remainder - 0.5) * step > 0.001, `${value} is near a rounding boundary`);
  }
});

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
const EXPECTED_BLANKS = [
  ['2', '0.2', '8'],
  [String(choose(3, 1)), exactText(nbPmf(4, 2, 0.6))],
  [exactText(nbMean(6, 0.3)), sig(nbVariance(6, 0.3), 3), sig(Math.sqrt(nbVariance(6, 0.3)), 3)],
  [fixed(binomialCdf(1, 5, 0.3), 4), fixed(nbCdf(5, 2, 0.3), 4)],
  [exactText(25 / (25 + 37.5)), exactText((25 / (25 + 37.5)) * 25)],
];
test('every faded blank is recomputed', () => {
  assert.deepEqual(fadedBlanks, EXPECTED_BLANKS);
  assert.ok(close(nbVariance(10, 0.4), 37.5, 1e-6) && close(nbMean(10, 0.4), 25, 1e-6), 'the flip-it faded example: mean 25 and variance 37.5 give p = 0.4 and r = 10');
});

// ---- the numbers in the teaching text and the multiple-choice solutions ----------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const four = (value) => fixed(value, 4);
  const six = (value) => fixed(value, 6);
  const printed = [
    // box and warm-up
    `{m:P(Y=2)=6*0.5^2*0.5^2=${exactText(binomialPmf(2, 4, 0.5))}}`, `{m:nCr(7, 3)=frac(7*6*5, 3*2*1)=frac(210, 6)=${choose(7, 3)}}`,
    `{m:P(X=3)=0.2^2*0.8=0.04*0.8=${exactText(geometricPmf(3, 0.8))}}`, `{m:E(X)=frac(1, 0.02)=50}`, `=10*0.09*0.343=${exactText(binomialPmf(2, 5, 0.3))}}`,
    // lesson 2
    `{m:nCr(4, 2)=6}`, `{m:P(X=5)=6*0.5^5=frac(6, 32)=${exactText(nbPmf(5, 3, 0.5))}}`,
    `=10*0.008*0.512=${exactText(nbPmf(6, 3, 0.2))}}`, `So {m:P(X=6)=${four(nbPmf(6, 3, 0.2))}}`,
    `=1*0.2401*1=${exactText(nbPmf(4, 4, 0.7))}}`, `{m:P(X=4)=3*0.6^2*0.4^2=}`, `so {m:P(X=4)=3*0.36*0.16=${exactText(nbPmf(4, 2, 0.6))}}`,
    `=6*0.015625*0.5625=${six(nbPmf(5, 3, 0.25)).replace(/0+$/, '')}`.slice(0, 40), `=3*0.09*0.49=${exactText(nbPmf(4, 2, 0.3))}}`, `=2*0.81*0.1=${exactText(nbPmf(3, 2, 0.9))}}`,
    // lesson 3
    `{m:Var(X)=frac(4*0.75, 0.25^2)=frac(3, 0.0625)=${nbVariance(4, 0.25).toFixed(0)}}`, `{m:sqrt(48)=${four(Math.sqrt(48))}}`,
    `mean {m:frac(1, 0.2)=5} and variance {m:frac(0.8, 0.2^2)=20}`, `{m:5+5+5=15}`, `{m:20+20+20=60}`, `{m:frac(3, 0.2)=15} and {m:frac(3*0.8, 0.04)=60}`,
    `{m:Var(X)=frac(6*0.7, 0.3^2)=frac(4.2, 0.09)=}`, `{m:Var(X)=46.667}`, `{m:sqrt(46.667)=${four(Math.sqrt(nbVariance(6, 0.3)))}}`,
    `{m:Var(X)=frac(3*0.6, 0.4^2)=frac(1.8, 0.16)=${exactText(nbVariance(3, 0.4))}}`, `{m:Var(X)=frac(4*0.6, 0.4^2)=frac(2.4, 0.16)=15}, so the standard deviation is {m:sqrt(15)=${four(Math.sqrt(15))}}`,
    `{m:E(X)=frac(2, 0.25)=8} and {m:Var(X)=frac(2*0.75, 0.0625)=24}, so {m:E(X^2)=24+8^2=${exactText(nbSquares(2, 0.25))}}`,
    // lesson 4
    `{m:P(Y<=3)=${six(binomialCdf(3, 7, 0.4))}}, so {m:P(X<=7)=1-${six(binomialCdf(3, 7, 0.4))}=${six(nbCdf(7, 4, 0.4))}}`, `So {m:P(X<=7)=${four(nbCdf(7, 4, 0.4))}}`,
    `{m:0.7^5=${exactText(0.7 ** 5)}} and {m:5*0.3*0.7^4=${exactText(5 * 0.3 * 0.7 ** 4)}}, so {m:P(Y<=1)=${exactText(binomialCdf(1, 5, 0.3))}}`, `{m:P(X<=5)=1-0.52822=${exactText(nbCdf(5, 2, 0.3))}}`,
    `{m:P(Y<=2)=${six(binomialCdf(2, 5, 0.55))}}, so {m:P(X<=5)=${six(nbCdf(5, 3, 0.55))}}`, `=15*0.027*0.2401=${exactText(nbPmf(7, 3, 0.3))}}`,
    // flip it
    `so {m:1-p=3p} and {m:p=0.25}`, `{m:r=p E(X)=0.25*28=7}`, `{m:frac(7, 0.25)=28} and {m:frac(7*0.75, 0.0625)=84}`, `{m:3-3p=2p} and {m:p=0.6}`, `{m:r=0.6*15=9}`,
    `{m:1=2.5p} gives {m:p=0.4}`, `{m:frac(10*0.6, 0.16)=37.5}`, `{m:P(X=9)=0.75^9=${six(0.75 ** 9)}}`, `{m:p=frac(10, 22)=${four(10 / 22)}} and {m:r=p*10=${fixed(100 / 22, 3)}}`,
    // spot the mistake
    `=6*0.091125*0.3025=${six(nbPmf(5, 3, 0.45))}}`, `{m:E(X)=frac(r, p)=frac(5, 0.25)=20}`, `=4*0.1225*0.274625=${six(nbPmf(5, 2, 0.35))}}`, `=10*0.042875*0.274625=${six(nbPmf(6, 3, 0.35))}}`,
    `{m:nCr(6, 3)*0.35^3*0.65^3=${four(binomialPmf(3, 6, 0.35))}}`, `{m:nCr(5, 2)*0.35^3*0.65^3=${four(nbPmf(6, 3, 0.35))}}`, `which is ${four(nbPmf(6, 3, 0.35))}.`, `P(X=5)=nCr(5, 2)*0.45^3*0.55^2=${four(choose(5, 2) * 0.45 ** 3 * 0.55 ** 2)}}`, `P(X=5)=nCr(4, 1)*0.35^2*0.65^4=${four(4 * 0.35 ** 2 * 0.65 ** 4)}}`,
    // mixed review and exam style
    `=15*0.018453*0.3025=${six(nbPmf(7, 5, 0.45))}}`, `{m:Var(X)=frac(3*0.4, 0.36)=${fixed(nbVariance(3, 0.6), 4)}}, so {m:Var(V)=4*${fixed(nbVariance(3, 0.6), 4)}=${fixed(4 * nbVariance(3, 0.6), 4)}}`,
    `{m:P(Y<=1)=0.55^4+4*0.45*0.55^3=${six(binomialCdf(1, 4, 0.45))}}`, `=6*0.262144*0.2=${six(nbPmf(7, 6, 0.8))}}`, `{m:frac(0.25*12, 1)}`.slice(0, 0),
    `=5*0.0225*0.522006=${six(nbPmf(6, 2, 0.15))}}`, `{m:Var(X)=frac(2*0.85, 0.15^2)=frac(1.7, 0.0225)=${fixed(nbVariance(2, 0.15), 3)}}`,
    `=0.111475+0.015006=${six(RAVI)}}`, `{m:D sim B(10, 0.1265)}, and {m:P(D>=2)=1-P(D<=1)=1-${six(binomialCdf(1, 10, RAVI_ROUNDED))}=${six(ravi10(RAVI_ROUNDED))}}`,
    `{m:P(X=9)=nCr(8, 6)*0.5^7*0.5^2=28*0.5^9=${six(nbPmf(9, 7, 0.5))}}`, `{m:Var(X)=frac(3*0.75, 0.25^2)=frac(2.25, 0.0625)=36}`,
    `{m:P(Y<=2)=0.75^5+5*0.25*0.75^4+10*0.25^2*0.75^3=${six(binomialCdf(2, 5, 0.25))}}`,
  ].filter((text) => text.length > 0);
  assert.deepEqual(printed.filter((text) => !page.includes(text)), [], 'every recomputed number is printed on the page');
});

// ---- mark schemes, board line, the page's claims, the figures ------------------------------------------------------
test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 10);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  assert.deepEqual([...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1])), [7, 5, 5, 6]);
});

test('the board line follows the syllabus: Edexcel Further Statistics 1 only, in the page and in the facts', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 1 only/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR|MEI/);
  assert.match(page, /This page is for Edexcel Further Statistics 1 only\. AQA, OCR A and OCR MEI do not list it, so students of those boards can skip it\./);
});

test('the page links the pages whose ideas it uses, and makes no claim about a next page', () => {
  assert.match(page, /<a href="\.\.\/a-level-statistics\/binomial\.html">/);
  assert.match(page, /<a href="linear-combinations\.html">/);
  assert.doesNotMatch(page, /\bnext (page|topic)\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i);
  assert.doesNotMatch(page, /\d!/);
});

test('the university paragraph is 40 to 80 words, names no institution, has no link and is hedged', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /often/);
});

test('the page words are the glossary ids, in order, and every term is used on the page', () => {
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('no ladder prints an evaluated number: a step is a formula or a hint, never a value that earns a mark', () => {
  for (const q of questions) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)?.[1] ?? '';
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, q.text.slice(0, 50));
  }
});

test('the figures are drawn from the formula, with the described heights', () => {
  for (const [name, r, p, largest] of [['negative-binomial-three-half', 3, 0.5, 15], ['negative-binomial-three-small', 3, 0.15, 60]]) {
    const svg = FIGURES[name]();
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.equal(bars.length, largest - r + 1);
    const shown = nbCdf(largest, r, p);
    assert.ok(1 - shown < 0.004, `${name}: the part left out is small`);
    for (const [x, height] of bars) {
      assert.ok(Math.abs(height - nbPmf(x, r, p) / shown) < 1e-6, `${name} bar ${x}`);
      assert.ok(svg.includes(`${x}: ${fixed(nbPmf(x, r, p), 3)}`), `${name} desc lists ${x}`);
    }
  }
  assert.deepEqual([...FIGURES['negative-binomial-strip-seven']().matchAll(/data-outcome="([FS?])"/g)].map((m) => m[1]), ['F', 'S', 'F', 'F', 'S', 'F', 'S']);
  assert.deepEqual([...FIGURES['negative-binomial-strip-last']().matchAll(/data-outcome="([FS?])"/g)].map((m) => m[1]), ['?', '?', '?', '?', 'S']);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the page prints no statistical table', () => {
  assert.doesNotMatch(page, /\{table-/);
});

// ---- the review fixes ----------------------------------------------------------------------------------------
test('the review fixes: the card bound, the Dan slip, the 7th-trial expression, and the letters D and V', () => {
  const nonHeartsInPack = 52 - 13;
  assert.match(page, new RegExp(`at most ${nonHeartsInPack + 3} cards can be needed`), '39 non-hearts then the 3rd heart is card 42');
  assert.match(page, /The probability of success is 0\.35, and Dan used it/);
  assert.doesNotMatch(page, /The probability of success is 0\.2, and Dan/);
  // NB(4, p), P(X=7): the 7th trial is the 4th success, so choose 3 of the first 6, with 7 - 4 = 3 failures
  assert.equal(choose(6, 3), 20);
  assert.ok(page.includes('{m:X sim "NB"(4, p)}. Which expression is {m:P(X=7)}?'));
  assert.ok(page.includes('<li data-correct>{m:nCr(6, 3) p^4 (1-p)^3}</li>'));
  assert.ok(page.includes('{m:nCr(7, 4) p^4 (1-p)^3}') && page.includes('{m:nCr(6, 3) p^4 (1-p)^4}'));
  assert.match(page, /In the mixed review, \{m:V\} is the new variable/);
  assert.match(page, /\{m:D\} is the number of days/);
  assert.doesNotMatch(page, /\{m:W=2X\+5\}/);
  assert.match(page, />Combining random variables</);
  assert.match(page, /in the numerator and in the denominator/);
});

test('the seven trials are cut after each success, and the waits add up to seven', () => {
  const svg = FIGURES['negative-binomial-three-waits']();
  const outcomes = textDataOf(svg, 'outcome');
  assert.deepEqual(outcomes, textDataOf(FIGURES['negative-binomial-strip-seven'](), 'outcome'));
  const successes = outcomes.flatMap((outcome, i) => (outcome === 'S' ? [i + 1] : []));
  const waits = textDataOf(svg, 'waits')[0].split(',').map(Number);
  assert.deepEqual(waits, successes.map((trial, i) => trial - (successes[i - 1] ?? 0)));
  assert.equal(waits.reduce((sum, wait) => sum + wait, 0), 7);
});
