// The sign test and Wilcoxon signed-rank test topic page (src/pages/courses/further-statistics/sign-wilcoxon.html):
// every answer key, wrong-answer value, faded blank, sign count, sum of ranks, p-value and z is recomputed here from the
// data in the question (not read back from the page). Sign-test probabilities come from the binomial engine
// (binomialCdf); signed-rank tail probabilities are counted from all 2^n sign patterns (signedRankCounts); critical
// values are the generated table's (signedRankCritical, normalUpper). Every decision keeps the course rules: a p-value
// at least 0.005 from its level, a statistic not within 2% of its critical value, and every table cell or critical
// region the page uses at least 0.0005 from its level on both sides of the discrete edge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { binomialCdf, signedRankCounts, signedRankCritical, normalUpper, normalCdf } from '../scripts/fstats-distributions.mjs';
import { FIGURES, BATTERY_HOURS, BATTERY_MEDIAN } from '../src/book/fstats/figures/sign-wilcoxon.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/sign-wilcoxon.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/sign-wilcoxon.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { barsOf, hatchedValuesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'sign-wilcoxon.html'), 'utf8');

// ---- independent working --------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const round = (value, places) => Number(value.toFixed(places));
/** Differences from a median, rounded to remove floating dust; zeros are kept here so a test can see them. */
const differencesFrom = (values, median) => values.map((v) => round(v - median, 6));
const pairDifferences = (first, second) => first.map((v, i) => round(v - second[i], 6));
/** Ranks of the sizes of non-zero differences (no two sizes are equal on this page, which a test checks). */
const ranksOfSizes = (differences) => differences.map((d) => differences.filter((e) => Math.abs(e) < Math.abs(d)).length + 1);
function signedRank(differences) {
  const nonZero = differences.filter((d) => d !== 0);
  const ranks = ranksOfSizes(nonZero);
  const plus = sum(ranks.filter((_, i) => nonZero[i] > 0));
  const minus = sum(ranks.filter((_, i) => nonZero[i] < 0));
  return { n: nonZero.length, plus, minus, T: Math.min(plus, minus), ranks };
}
/** Ranks of the signed differences, from the most negative: the slip of ranking the signed values. */
const signedValuePlusSum = (differences) => sum(differences.map((d) => differences.filter((e) => e < d).length + 1).filter((_, i) => differences[i] > 0));
/** P(W <= t) for n differences if H0 is true, counted from all 2^n equally likely sign patterns. */
const wilcoxonTail = (t, n) => sum(signedRankCounts(n).slice(0, t + 1)) / 2 ** n;
const lowerTail = (x, n) => binomialCdf(x, n, 0.5);
const upperTail = (x, n) => 1 - binomialCdf(x - 1, n, 0.5);
const exactlyBinomial = (x, n) => binomialCdf(x, n, 0.5) - binomialCdf(x - 1, n, 0.5);
const meanW = (n) => (n * (n + 1)) / 4;
const varianceW = (n) => (n * (n + 1) * (2 * n + 1)) / 24;
const zOf = (T, n, correction = 0.5) => (T + correction - meanW(n)) / Math.sqrt(varianceW(n));
const dp = (value, places) => value.toFixed(places);
const four = (value) => dp(value, 4);
const six = (value) => dp(value, 6);
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const exact = (value) => String(Number(value.toFixed(9)));
/** How far a value sits from a rounding boundary, as a fraction of the last digit kept (0.5 is the boundary). */
const boundaryGap = (value, digits, kind) => {
  const scale = kind === 'dp' ? 10 ** digits : 10 ** (digits - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5);
};

// ---- the data sets on the page ----------------------------------------------------------------------------------
const COMMUTE = [12, 45, 18, 22, 95, 15, 30, 20, 26];
const SEEDLINGS = [13.2, 16.1, 12.4, 14.8, 11.9, 15.6, 13.7, 12.2];
const FADED_SIGNS = [24, 31, 35, 28, 40, 33, 29, 37, 36];
const PLUS_COUNT = [14.2, 17.5, 15.8, 13.1, 16.4, 18.9, 12.7];
const FADED_RANKS = [2.6, -0.8, 4.1, -1.9, 3.3, 5.7];
const SEVEN_DIFFERENCES = [-3.4, 1.2, 5.5, -0.7, 2.9, 4.6, -6.1];
const PUZZLE_BEFORE = [21.5, 18.2, 26.0, 22.9, 19.6, 17.6, 27.1, 24.6, 20.2, 29.3];
const PUZZLE_AFTER = [17.3, 19.1, 18.5, 17.8, 17.0, 19.4, 18.8, 18.2, 16.9, 18.6];
const DOGS_BEFORE = [31.4, 29.8, 33.2, 30.5, 28.9, 32.6, 34.1];
const DOGS_AFTER = [29.1, 33.9, 27.6, 29.1, 29.4, 28.8, 27.2];
const MIXED = [131, 114, 128, 107, 137, 124, 119];
const WASHES = [33.4, 37.9, 39.2, 36.4, 41.1, 32.7, 40.5, 38.4, 42.0];
const FRIDGES_BEFORE = [78, 66, 82, 71, 69, 87, 75, 80];
const FRIDGES_AFTER = [71, 69, 70, 67, 78, 72, 65, 75];
/** The smallest number of plus signs of 17 that rejects at 5% one tail (Flip it): P(X >= 13) < 0.05 <= P(X >= 12). */
const SIGN_FLIP_CRITICAL_COUNT = 13;
const FAY = [2.7, -5.3, 1.1, -0.4, 3.6];
const LETTERS_EXAMPLE = [23, 18, 26];

const battery = signedRank(differencesFrom(BATTERY_HOURS, BATTERY_MEDIAN));
const puzzle = signedRank(pairDifferences(PUZZLE_BEFORE, PUZZLE_AFTER));
const dogs = signedRank(pairDifferences(DOGS_BEFORE, DOGS_AFTER));
const mixed = signedRank(differencesFrom(MIXED, 120));
const washes = signedRank(differencesFrom(WASHES, 34));
const fridges = signedRank(pairDifferences(FRIDGES_BEFORE, FRIDGES_AFTER));
const fadedRanks = signedRank(FADED_RANKS);
const seven = signedRank(SEVEN_DIFFERENCES);

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, '').replace(/&rsquo;/g, '’'),
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>\s*<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** keys and wrongs as the page must print them; accuracy: [digits, 'dp' | 'sf'] for a rounded key. */
const CASES = [
  // warm-up and recap
  { q: 'B(12, 0.5). Find P(X<=2)', keys: [four(lowerTail(2, 12))], wrongs: [four(exactlyBinomial(2, 12))], accuracy: [4, 'dp'] },
  { q: 'Find the median of 12, 7, 19', keys: ['13.5'], wrongs: ['12.5'] },
  { q: 'B(6, 0.5). Find P(X=3)', keys: [exact(exactlyBinomial(3, 6))], wrongs: ['0.5'] },
  // lesson 1
  { q: 'The values are 14.2, 17.5', keys: [String(PLUS_COUNT.filter((v) => v > 15).length)], wrongs: [String(PLUS_COUNT.filter((v) => v < 15).length)] },
  // lesson 2
  { q: 'uses 10 values, and 9 of them', keys: [four(upperTail(9, 10))], wrongs: [four(exactlyBinomial(9, 10))], accuracy: [4, 'dp'] },
  { q: 'Twelve values are compared', keys: [String(8 + 3)], wrongs: ['12'] },
  { q: 'uses 13 values, and 11 of them', keys: [four(upperTail(11, 13))], wrongs: [four(exactlyBinomial(11, 13))], accuracy: [4, 'dp'] },
  // lesson 3
  { q: 'Seven differences from the median', keys: [String(seven.plus)], wrongs: [String(signedValuePlusSum(SEVEN_DIFFERENCES))] },
  { q: 'For 9 non-zero differences, W', keys: [String(45 - 12)], wrongs: [String(36 - 12)] },
  // lesson 4
  { q: 'Seven dogs', keys: [String(dogs.T)], wrongs: [String(Math.max(dogs.plus, dogs.minus))] },
  { q: 'Fifteen pairs are compared', keys: [four(upperTail(11, 14))], wrongs: [four(upperTail(11, 15))], accuracy: [4, 'dp'] },
  // lesson 6
  { q: 'has 44 non-zero', keys: [exact(meanW(44))], wrongs: [exact(2 * meanW(44))] },
  { q: 'has 25 non-zero', keys: [exact(varianceW(25))], wrongs: [exact(4 * varianceW(25))] },
  { q: 'has 36 non-zero differences and T = 200', keys: [sf(zOf(200, 36))], wrongs: [sf(zOf(200, 36, 0))], accuracy: [3, 'sf'] },
  // flip it
  { q: 'with 8 differences rejects', keys: [four(wilcoxonTail(1, 8))], wrongs: [four(wilcoxonTail(0, 8))], accuracy: [4, 'dp'] },
  { q: 'A sign test with 17 values', keys: [String(SIGN_FLIP_CRITICAL_COUNT)], wrongs: [String(SIGN_FLIP_CRITICAL_COUNT - 1)] },
  { q: 'with 10 non-zero differences, rejects', keys: [String(55 - 10)], wrongs: [String(55 - 11)] },
  // mixed review
  { q: 'The median in H_0 is 120', keys: [String(mixed.T)], wrongs: [String(Math.max(mixed.plus, mixed.minus))] },
  { q: 'has 28 non-zero differences', keys: [sf(zOf(105, 28))], wrongs: [sf(zOf(105, 28, 0))], accuracy: [3, 'sf'] },
  { q: 'uses 7 values, and 6 are above', keys: [exact(upperTail(6, 7))], wrongs: [four(exactlyBinomial(6, 7))] },
  // exam style
  { q: 'For a sign test, find the probability, if the median is 6 years', keys: [four(upperTail(14, 19))], wrongs: [four(upperTail(14, 20))], accuracy: [4, 'dp'] },
  { q: 'Find the value of the Wilcoxon signed-rank statistic T. Type', keys: [String(washes.T)], wrongs: [String(Math.max(washes.plus, washes.minus))] },
  { q: 'Taking the fall, before minus after', keys: [String(fridges.T)], wrongs: [String(Math.max(fridges.plus, fridges.minus))] },
  { q: 'Using a normal approximation with a continuity correction, find z, to 3 significant figures. Type the answer', keys: [sf(zOf(236, 40))], wrongs: [sf(zOf(236, 40, 0))], accuracy: [3, 'sf'] },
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
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    for (const wrong of testCase.wrongs) assert.ok(!question.keys.includes(wrong), `wrong ${wrong} is also a key`);
    if (testCase.accuracy) {
      const [digits, kind] = testCase.accuracy;
      const unrounded = Number(testCase.keys[0]);
      assert.ok(boundaryGap(unrounded, digits, kind) > 0.001 || Number(unrounded.toFixed(12)) === unrounded, `${testCase.keys[0]} is near a rounding boundary`);
      if (kind === 'sf') assert.doesNotMatch(testCase.keys[0], /\.\d*0$/, 'no 3 s.f. key ends in 0');
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0].replace('-', '')), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0].replace('-', '')), 'the solution gives the key');
  });
}

test('every rounded key is clear of a rounding boundary in its unrounded value', () => {
  const unrounded = [lowerTail(2, 12), upperTail(9, 10), upperTail(11, 13), upperTail(11, 14), zOf(200, 36), wilcoxonTail(1, 8), zOf(105, 28), upperTail(14, 19), zOf(236, 40), lowerTail(2, 11), upperTail(7, 9), 5 / 128, 0.5 ** 6, zOf(236, 40, 0), upperTail(13, 17)];
  const places = [[4, 'dp'], [4, 'dp'], [4, 'dp'], [4, 'dp'], [3, 'sf'], [4, 'dp'], [3, 'sf'], [4, 'dp'], [3, 'sf'], [4, 'dp'], [4, 'dp'], [4, 'dp'], [4, 'dp'], [3, 'sf'], [4, 'dp']];
  unrounded.forEach((value, i) => assert.ok(boundaryGap(value, ...places[i]) > 0.001, `${value} is near a rounding boundary`));
});

// ---- the faded examples ---------------------------------------------------------------------------------------
test('every faded blank is recomputed', () => {
  const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
  assert.deepEqual(fadedBlanks, [
    [String(FADED_SIGNS.filter((v) => v > 30).length), String(FADED_SIGNS.filter((v) => v < 30).length)],
    [four(lowerTail(2, 11)), lowerTail(2, 11) < 0.05 ? 'is' : 'is not'],
    [String(fadedRanks.minus), String(fadedRanks.plus)],
    [four(upperTail(7, 9)), upperTail(7, 9) < 0.05 ? 'is' : 'is not'],
    [four(upperTail(6, 6)), '0'],
    [exact(meanW(24)), exact(varianceW(24))],
    [String(signedRankCounts(7).slice(0, 4).reduce((a, b) => a + b, 0)), four(wilcoxonTail(3, 7))],
  ]);
});

// ---- the numbers in the teaching text, solutions and check-lines -------------------------------------------------
test('the numbers printed in the lessons, worked examples and solutions are the recomputed ones', () => {
  const list = (values) => values.map((v) => (v < 0 ? `{m:${v}}` : String(v))).join(', ');
  const sizes = (differences) => differences.map(Math.abs).sort((a, b) => a - b).map((v) => (Number.isInteger(v) ? String(v) : v.toFixed(1))).join(', ');
  const letters = signedRank(differencesFrom(LETTERS_EXAMPLE, 20));
  const printed = [
    `their differences from 20 are 3, {m:-2} and 6`, `which add up to ${letters.plus}`,
    `pulls the mean up to about ${dp(sum(COMMUTE) / COMMUTE.length, 1)} minutes, while the median is ${[...COMMUTE].sort((a, b) => a - b)[4]}`,
    `the signs are ${SEEDLINGS.map((h) => (h > 15 ? '+' : '&minus;')).join(', ')}`,
    `There are ${SEEDLINGS.filter((h) => h > 15).length} plus signs and ${SEEDLINGS.filter((h) => h < 15).length} minus signs`,
    `{m:P(X<=2)=frac(1+8+28, 256)=frac(37, 256)=${six(lowerTail(2, 8))}}, which is ${four(lowerTail(2, 8))}`,
    `{m:P(X<=3)=${four(lowerTail(3, 15))}} and {m:P(X<=4)=${four(lowerTail(4, 15))}}`,
    `{m:2*${six(lowerTail(3, 15))}=${six(2 * lowerTail(3, 15))}}, which is ${four(2 * lowerTail(3, 15))}`,
    `{m:P(X<=2)=frac(1+11+55, 2048)=frac(67, 2048)=${six(lowerTail(2, 11))}}`,
    `{m:P(X>=9)=frac(10+1, 1024)=frac(11, 1024)=${six(upperTail(9, 10))}}`,
    `{m:P(X<=1)=frac(1+9, 512)=${six(lowerTail(1, 9))}}, which is ${four(lowerTail(1, 9))}`,
    `{m:P(X<=4)=${four(lowerTail(4, 16))}} and {m:P(X<=5)=${four(lowerTail(5, 16))}}`,
    `{m:P(X>=11)=frac(78+13+1, 8192)=frac(92, 8192)=${six(upperTail(11, 13))}}`,
    `The differences from 50 are ${list(differencesFrom(BATTERY_HOURS, 50)).replace(/, 14$/, ' and 14.0')}`,
    `In order of size: ${sizes(differencesFrom(BATTERY_HOURS, 50)).replace(/14$/, '14.0')}`,
    `W<sub>&minus;</sub> = ${battery.minus} and W<sub>+</sub> = 36 &minus; ${battery.minus} = ${battery.plus}`,
    `In order of size: ${sizes(SEVEN_DIFFERENCES)}.`, `so W<sub>+</sub> = ${seven.plus}. Then W<sub>&minus;</sub> = 28 &minus; ${seven.plus} = ${seven.minus}`,
    `The differences are ${list(pairDifferences(PUZZLE_BEFORE, PUZZLE_AFTER)).replace(/, ([^,]*)$/, ' and $1')}.`,
    `W<sub>&minus;</sub> = ${puzzle.minus} and W<sub>+</sub> = 55 &minus; ${puzzle.minus} = ${puzzle.plus}`,
    `{m:P(X>=7)=frac(36+9+1, 512)=frac(46, 512)=${six(upperTail(7, 9))}}`,
    `The differences are ${list(pairDifferences(DOGS_BEFORE, DOGS_AFTER))}.`, `W<sub>&minus;</sub> = ${dogs.minus} and W<sub>+</sub> = 28 &minus; ${dogs.minus} = ${dogs.plus}`,
    `{m:P(X>=11)=frac(364+91+14+1, 16384)=frac(470, 16384)=${six(upperTail(11, 14))}}`,
    `{m:P(X>=6)=frac(28+8+1, 256)=${four(upperTail(6, 8))}}`, `{m:P(T<=7)=${four(wilcoxonTail(battery.T, 8))}}`,
    `{m:0.5^6=frac(1, 64)=${six(0.5 ** 6)}}`,
    `on average half the total, ${meanW(30)}, goes to W<sub>+</sub>`,
    `Mean {m:frac(30*31, 4)=${meanW(30)}}. Variance {m:frac(30*31*61, 24)=${varianceW(30)}}`,
    `{m:z=frac(118+0.5-232.5, sqrt(2363.75))=frac(-114, ${six(Math.sqrt(varianceW(30)))})=${six(zOf(118, 30))}}, which is {m:${sf(zOf(118, 30))}}`,
    `{m:frac(600, 4)=150} and {m:25*49=1225}, so the standard deviation is {m:sqrt(1225)=35}`,
    `{m:frac(44*45, 4)=frac(1980, 4)=495}`, `{m:frac(25*26*51, 24)=frac(33150, 24)=1381.25}`,
    `Mean {m:frac(36*37, 4)=${meanW(36)}}, variance {m:frac(36*37*73, 24)=${varianceW(36)}}. {m:z=frac(200.5-333, sqrt(4051.5))=${six(zOf(200, 36))}}`,
    `{m:frac(3, 64)=${six(3 / 64)}}, which is ${four(3 / 64)}`, `{m:frac(5, 128)=${six(5 / 128)}}, which is ${four(5 / 128)}`,
    `{m:frac(2, 256)=0.0078125}`, `{m:P(X>=13)=frac(2380+680+136+17+1, 131072)=frac(3214, 131072)=${four(upperTail(13, 17))}}`, `{m:P(X>=12)=frac(3214+6188, 131072)=frac(9402, 131072)=${four(upperTail(12, 17))}}`,
    `The differences are ${list(differencesFrom(MIXED, 120))}.`, `W<sub>&minus;</sub> = ${mixed.minus} and W<sub>+</sub> = 28 &minus; ${mixed.minus} = ${mixed.plus}`,
    `{m:P(X<=3)=frac(1+12+66+220, 4096)=frac(299, 4096)=${six(lowerTail(3, 12))}}, which is ${four(lowerTail(3, 12))}`,
    `Mean {m:frac(28*29, 4)=${meanW(28)}}, variance {m:frac(28*29*57, 24)=${varianceW(28)}}. {m:z=frac(105.5-203, sqrt(1928.5))=${six(zOf(105, 28))}}`,
    `{m:P(X>=6)=frac(7+1, 128)=frac(8, 128)=0.0625}`,
    `{m:P(X>=14)=1-P(X<=13)=${six(upperTail(14, 19))}}`,
    `The differences are ${list(differencesFrom(WASHES, 34)).replace(/, 8$/, ', 8.0')}.`, `W<sub>&minus;</sub> = ${washes.minus} and W<sub>+</sub> = 45 &minus; ${washes.minus} = ${washes.plus}`,
    `The falls are ${list(pairDifferences(FRIDGES_BEFORE, FRIDGES_AFTER))}.`, `W<sub>&minus;</sub> = ${fridges.minus} and W<sub>+</sub> = 36 &minus; ${fridges.minus} = ${fridges.plus}`,
    `Mean {m:frac(40*41, 4)=${meanW(40)}}, variance {m:frac(40*41*81, 24)=${varianceW(40)}}. {m:z=frac(236.5-410, sqrt(5535))=${six(zOf(236, 40))}}`,
    `{m:1+2+3+4=10=frac(4*5, 2)}`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  assert.equal(normalCdf(-2).toFixed(4), '0.0228', 'the normal box example');
  // the faded Wilcoxon example and the letters example
  assert.deepEqual([letters.plus, letters.minus], [5, 1]);
  assert.deepEqual([fadedRanks.minus, fadedRanks.plus], [3, 18]);
  // W+ + W- = n(n + 1)/2 wherever both are printed, including the sums given in questions
  for (const [plus, minus, n] of [[battery.plus, battery.minus, 8], [98, 22, 15], [118, 347, 30], [41, 14, 10], [29, 37, 11], [584, 236, 40]]) assert.equal(plus + minus, (n * (n + 1)) / 2);
  // Fay's ranking of the signed values, and the right ranking of the sizes
  assert.deepEqual(FAY.map((d) => FAY.filter((e) => e < d).length + 1), [4, 1, 3, 2, 5]);
  assert.deepEqual(ranksOfSizes(FAY), [3, 5, 2, 1, 4]);
});

// ---- ties, zeros and the decisions ------------------------------------------------------------------------------
test('no data set has a zero difference or two differences of the same size, so no rank is tied', () => {
  const sets = [differencesFrom(BATTERY_HOURS, 50), FADED_RANKS, SEVEN_DIFFERENCES, pairDifferences(PUZZLE_BEFORE, PUZZLE_AFTER), pairDifferences(DOGS_BEFORE, DOGS_AFTER),
    differencesFrom(MIXED, 120), differencesFrom(WASHES, 34), pairDifferences(FRIDGES_BEFORE, FRIDGES_AFTER), FAY, differencesFrom(LETTERS_EXAMPLE, 20)];
  for (const differences of sets) {
    assert.ok(!differences.includes(0), String(differences));
    assert.equal(new Set(differences.map(Math.abs)).size, differences.length, `tied sizes in ${differences}`);
  }
  for (const [values, median] of [[SEEDLINGS, 15], [FADED_SIGNS, 30], [PLUS_COUNT, 15]]) assert.ok(!values.includes(median));
  // zeros appear only where a question teaches the rule
  const zeroQuestions = questions.filter((q) => /exactly 40|two values are equal|if the median is 6 years|equals the median in/.test(q.text));
  assert.equal(zeroQuestions.length, 4);
});

test('every critical value is the generated table\'s, every decision keeps the 2%, p-value and table-edge rules', () => {
  // [T, n, one-tail level of the column, the decision the page states]
  const wilcoxonDecisions = [[battery.T, 8, 0.05, 'keep'], [22, 15, 0.025, 'reject'], [puzzle.T, 10, 0.05, 'reject'], [washes.T, 9, 0.025, 'reject'], [fridges.T, 8, 0.025, 'keep'], [29, 11, 0.05, 'keep']];
  for (const [T, n, level, decision] of wilcoxonDecisions) {
    const critical = signedRankCritical(level, n);
    assert.equal(T <= critical ? 'reject' : 'keep', decision, `T = ${T}, n = ${n}`);
    assert.ok(Math.abs(T - critical) / Math.max(critical, 1) > 0.02, `T = ${T} is within 2% of ${critical}`);
    assert.ok(Math.abs(wilcoxonTail(T, n) - level) >= 0.005, `T = ${T}, n = ${n}: tail ${wilcoxonTail(T, n)} is within 0.005 of ${level}`);
  }
  // [p-value, level it is compared with, decision]
  const signDecisions = [[lowerTail(2, 8), 0.05, 'keep'], [lowerTail(2, 11), 0.05, 'reject'], [lowerTail(1, 9), 0.025, 'reject'], [upperTail(7, 9), 0.05, 'keep'],
    [lowerTail(3, 12), 0.05, 'keep'], [upperTail(14, 19), 0.05, 'reject'], [upperTail(6, 6), 0.05, 'reject'], [upperTail(6, 8), 0.05, 'keep'], [wilcoxonTail(battery.T, 8), 0.05, 'keep']];
  for (const [p, level, decision] of signDecisions) {
    assert.equal(p < level ? 'reject' : 'keep', decision, `p = ${p}`);
    assert.ok(Math.abs(p - level) >= 0.005, `p-value ${p} is within 0.005 of ${level}`);
  }
  // [z, critical value, decision]
  for (const [z, critical, decision] of [[zOf(118, 30), -normalUpper(0.05), 'reject'], [zOf(480, 50), -normalUpper(0.01), 'keep'], [zOf(236, 40), -normalUpper(0.025), 'reject']]) {
    assert.equal(z < critical ? 'reject' : 'keep', decision, `z = ${z}`);
    assert.ok(Math.abs(z - critical) / Math.abs(critical) > 0.02, `z = ${z} is within 2% of ${critical}`);
  }
  assert.equal(sf(zOf(480, 50)), '-1.52');
  // every signed-rank table cell the page reads or quotes, and its two sides of the discrete edge
  const cells = [[0.05, 8, 5], [0.05, 11, 13], [0.025, 11, 10], [0.01, 11, 7], [0.025, 15, 25], [0.01, 15, 19], [0.05, 10, 10], [0.05, 6, 2], [0.05, 7, 3], [0.01, 8, 1], [0.05, 5, 0],
    [0.025, 9, 5], [0.025, 8, 3], [0.05, 13, 21], [0.025, 13, 17], [0.01, 13, 12]];
  for (const [level, n, printed] of cells) {
    const critical = signedRankCritical(level, n);
    assert.equal(critical, printed, `row ${n}, ${level}`);
    // every cell the page uses, including the wrong options' cells, sits clear of the level on both sides
    assert.ok(level - wilcoxonTail(critical, n) >= 0.0005 && wilcoxonTail(critical + 1, n) - level >= 0.0005, `row ${n} at ${level}`);
  }
  // the sign-test critical regions: n = 15 two tails at 5%, n = 16 lower tail at 5%, n = 17 upper tail at 5%
  for (const [inside, outside, level] of [[lowerTail(3, 15), lowerTail(4, 15), 0.025], [lowerTail(4, 16), lowerTail(5, 16), 0.05], [upperTail(13, 17), upperTail(12, 17), 0.05]]) {
    assert.ok(level - inside >= 0.0005 && outside - level >= 0.0005, `${inside} and ${outside} against ${level}`);
  }
  // the normal percentage points quoted
  for (const [p, printed] of [[0.05, '1.6449'], [0.01, '2.3263'], [0.025, '1.96']]) assert.ok(page.includes(printed) && normalUpper(p).toFixed(printed.length - 2) === printed, printed);
  // the flip-it counts: patterns with W- at most the critical value
  assert.deepEqual([0, 1, 2].map((t) => signedRankCounts(6)[t]), [1, 1, 1]);
  assert.equal(wilcoxonTail(2, 6), 3 / 64);
  // the 5-difference question: only the empty set sums to 0, 1 pattern in 32
  assert.equal(signedRankCounts(5)[0], 1);
  assert.equal(wilcoxonTail(0, 5), 1 / 32);
  assert.equal(signedRankCritical(0.05, 5), 0);
  // the largest count that rejects with 17 values at 5% is 13
  assert.ok(upperTail(SIGN_FLIP_CRITICAL_COUNT, 17) < 0.05 && upperTail(SIGN_FLIP_CRITICAL_COUNT - 1, 17) > 0.05);
});

test('the Wilcoxon signed-rank table on the page agrees with the OCR A booklet entries recorded in the fixture', () => {
  const fixture = JSON.parse(readFileSync(join(import.meta.dirname, 'fixtures', 'fstats-critical-values.json'), 'utf8'));
  for (const [p, n, printed] of fixture.signedRankCritical.values) assert.equal(signedRankCritical(p, n) ?? null, printed, `${p}, n = ${n}`);
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['wilcoxon-signed-rank', 'normal-points']);
  assert.match(page, /<details class="table-box"><summary>The table of critical values of the Wilcoxon signed-rank statistic<\/summary>\s*\{table-wilcoxon-signed-rank\}\s*<\/details>/);
  // a table read is never a typed question
  for (const q of typed) assert.doesNotMatch(q.text, /Use the table/);
});

// ---- mark schemes, boards, letters, wording ------------------------------------------------------------------------
test('four exam questions, one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [5, 6, 6, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line and the board tags agree with the syllabus: OCR A everywhere, OCR MEI the one-sample signed-rank test', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^OCR A \(section 5\.07\) and OCR MEI \(it is in the major/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Edexcel/);
  const lessons = [...page.matchAll(/<h2>(\d\. [^<]*)<\/h2>/g)].map((m) => m[1]);
  assert.deepEqual(lessons, [
    '1. Tests that do not assume a normal population', '2. The sign test [OCR A]', '3. Ranking the differences: the Wilcoxon signed-rank test',
    '4. Paired samples [OCR A]', '5. Sign, Wilcoxon or t?', '6. Large samples: a normal approximation [OCR A]',
  ]);
  for (const n of [2, 4, 6]) assert.match(page, new RegExp(`<h2>${n}\\. [^<]*\\[OCR A\\]</h2>\\s*<p>This lesson is for OCR A\\. OCR MEI [^<]*skip it\\.</p>`));
  assert.match(page, /<h3>Question 1 \(5 marks\) \[OCR A\]<\/h3>/);
  assert.match(page, /<h3>Question 2 \(6 marks\)<\/h3>/, 'the one-sample signed-rank question is for both boards');
  assert.match(page, /<h3>Question 3 \(6 marks\) \[OCR A\]<\/h3>/);
  assert.match(page, /<h3>Question 4 \(6 marks\) \[OCR A\]<\/h3>/);
});

test('every letter is in the letters paragraph, after a number example, and keeps one meaning', () => {
  const letters = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(page)[1];
  assert.ok(letters.indexOf('For example') < letters.indexOf('{m:n}'), 'a number example comes before the letters');
  for (const letter of ['{m:n}', '{m:d}', '{m:k}', '{m:p}', '{m:X}', 'W<sub>+</sub>', 'W<sub>&minus;</sub>', '{m:T}', '{m:Z}', '{m:z}', '{m:H_0}', '{m:H_1}']) assert.ok(letters.includes(letter), letter);
  assert.match(letters, /\{m:T\} is the smaller of W<sub>\+<\/sub> and W<sub>&minus;<\/sub>/);
  // no other single maths letter is used on the page (k is the dummy rank in Why it works, p the binomial parameter)
  const used = new Set([...page.matchAll(/\{m:([^}]*)\}/g)].flatMap((m) => m[1].replace(/frac|sqrt|sim|nCr|N\(|B\(/g, ' ').match(/\b[A-Za-z]\b/g) ?? []));
  for (const letter of used) assert.ok(['n', 'd', 'X', 'T', 'Z', 'z', 'H', 'P', 'k', 'p'].includes(letter), `letter ${letter}`);
  assert.doesNotMatch(page, /\{m:t\}/, 't is never a letter of its own');
  // the review's wording fixes
  assert.match(page, /OCR A does not set tied ranks\./);
  assert.match(page, /If the data lean the other way, do not reject \{m:H_0\}\./);
  // every question that uses the sign test, pairs or the normal approximation outside a tagged lesson carries the board tag
  for (const start of ['The sizes of the files saved', 'On the same data, a signed-rank test rejects', 'A sign test with 17 values', 'A sign test of {m:H_1}: the median is less than the stated value, at the 5% level, uses 12', 'A signed-rank test has 28 non-zero', 'Twenty people rate their pain', 'A sign test of {m:H_1}: the median is more than the stated value uses 7 values']) {
    assert.ok(page.includes(`<p class="qtext">[OCR A] ${start}`), start);
  }
  // the fridges are numbered 1 to 8
  assert.match(page, /<th scope="col">Fridge<\/th>(<th scope="col">[1-8]<\/th>){8}/);
});

test('solutions state hypotheses about the population median, conclusions use the course wording, nothing is "accepted"', () => {
  // every stated H0 in a worked example, a solution or a key idea (a sentence that starts with it) is about a population median
  const workings = [...page.matchAll(/<div class="solution">[\s\S]*?<\/div>|<ol class="steps">[\s\S]*?<\/ol>/g)].map((m) => m[0]).join(' ');
  const hypotheses = [...workings.matchAll(/(?:^|>|\. )\{m:H_0\}: ([^.]*)\./g)].map((m) => m[1]);
  assert.ok(hypotheses.length >= 8, String(hypotheses.length));
  for (const h of hypotheses) assert.match(h, /^the population median/, h);
  for (const q of questions.filter((x) => /data-marks/.test(x.block) && /\{m:H_0\}:/.test(x.solution))) assert.match(q.solution, /\{m:H_0\}: the population median/);
  assert.ok((page.match(/There is evidence at the \d+(\.\d)?% level to suggest/gi) ?? []).length >= 3);
  assert.ok((page.match(/not enough evidence at the \d+(\.\d)?% level/gi) ?? []).length >= 3);
  assert.doesNotMatch(page, /accept \{m:H_0\}/i);
  assert.doesNotMatch(page, /\bprove[sd]?\b/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bbook\b/i, 'the course is never called a book');
});

test('the ladders never print an evaluated number', () => {
  for (const q of questions) {
    const ladder = /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(q.block)[1];
    // an "=" followed by a number is allowed only after a single letter being given a value, such as {m:n=12}
    for (const m of ladder.matchAll(/([^\s{}]*?)(?<![<>])=\s*-?\d/g)) assert.match(m[1], /(^|:)[A-Za-z]$/, `ladder of: ${q.text.slice(0, 60)} prints ${m[0]}`);
    for (const key of q.keys ?? []) if (key.length > 1) assert.ok(!ladder.includes(key), `the ladder prints the key ${key}`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.match(section, /\b(many|often)\b/i);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the page links back to its needs and every page whose ideas it uses, and forward to the rank-sum test', () => {
  for (const href of ['spearman-rank.html', 'paired-pooled-t.html', 't-tests.html', '../a-level-statistics/normal.html']) assert.ok(page.includes(`<a href="${href}">`), href);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['st:hypothesis-binomial', 'st:measures', 'st:normal']);
  assert.match(page, /Wilcoxon rank-sum test \[OCR A\]/);
  assert.ok(page.includes('{unlocks}'));
  assert.match(page, /<p><b>Enough of the normal distribution for this lesson\.<\/b>/);
});

test('the glossary terms are the page words this topic owns, and every term is used in the teaching text only', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n > 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('the figure is drawn from the page\'s data, and its description gives no sum and no decision', () => {
  const svg = FIGURES['sign-wilcoxon-batteries']();
  assert.ok(page.includes('{fig:sign-wilcoxon-batteries}'));
  assert.deepEqual([...svg.matchAll(/data-x="([\d.]+)" data-group="(\w+)" data-rank="(\d+)"/g)].map((m) => [Number(m[1]), m[2], Number(m[3])]),
    BATTERY_HOURS.map((x, i) => [x, x > 50 ? 'first' : 'second', battery.ranks[i]]));
  assert.ok(page.includes(BATTERY_HOURS.map((h) => (Number.isInteger(h) ? h.toFixed(1) : String(h))).join(', ').replace(/, (64\.0)$/, ' and $1')));
  const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
  assert.doesNotMatch(desc, /\b(7|29|36)\b|reject|W/);
});

test('the two sign-test charts hatch the tail and the critical region the page finds', () => {
  const hatchedTotal = (svg) => { const hatched = new Set(hatchedValuesOf(svg)); return barsOf(svg).filter(([x]) => hatched.has(x)).reduce((sum, [, p]) => sum + p, 0); };
  const seedlings = FIGURES['sign-wilcoxon-seedlings']();
  assert.deepEqual(hatchedValuesOf(seedlings), [0, 1, 2]);
  assert.ok(isClose(hatchedTotal(seedlings), 0.1445));
  const twoEnds = FIGURES['sign-wilcoxon-two-ends']();
  assert.deepEqual(hatchedValuesOf(twoEnds), [0, 1, 2, 3, 12, 13, 14, 15]);
  assert.ok(isClose(hatchedTotal(twoEnds), 0.0352, 1e-4));
});
