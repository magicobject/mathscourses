// The Chi-squared goodness of fit tests topic page (src/pages/courses/further-statistics/chi-squared-goodness-of-fit.html):
// every answer key, wrong-answer value, faded blank, expected frequency, contribution, X squared and critical value is
// recomputed here from the counts and the model in the question, by formula (not read back from the page). The
// critical values are checked against the generated table (scripts/fstats-distributions.mjs), and every decision
// against the 2% rule of plan section 7.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chiSquaredUpper, chiSquaredCdf } from '../scripts/fstats-distributions.mjs';
import { FIGURES, GOALS_EXPECTED, GOALS_OBSERVED } from '../src/book/fstats/figures/chi-squared-goodness-of-fit.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/chi-squared-goodness-of-fit.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/chi-squared-goodness-of-fit.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, textDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'chi-squared-goodness-of-fit.html'), 'utf8');

// ---- independent formulae -------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const choose = (n, r) => factorial(n) / (factorial(r) * factorial(n - r));
const poissonP = (lambda, k) => (Math.exp(-lambda) * lambda ** k) / factorial(k);
const poissonAtMost = (lambda, k) => sum(Array.from({ length: k + 1 }, (_, i) => poissonP(lambda, i)));
const binomialP = (n, p, k) => choose(n, k) * p ** k * (1 - p) ** (n - k);
const geometricP = (p, k) => (1 - p) ** (k - 1) * p;
/** Probabilities for the classes 0..last-1 and "last or more" of a Poisson model. */
const poissonClasses = (lambda, last) => { const head = Array.from({ length: last }, (_, k) => poissonP(lambda, k)); return [...head, 1 - sum(head)]; };
const ratioProbabilities = (parts) => parts.map((part) => part / sum(parts));
const expectedOf = (observed, probabilities) => probabilities.map((p) => p * sum(observed));
const chiSquared = (observed, expected, { divideByObserved = false } = {}) => sum(observed.map((o, i) => (o - expected[i]) ** 2 / (divideByObserved ? o : expected[i])));
const tableText = (p, nu) => chiSquaredUpper(p, nu).toPrecision(4);
const tableValue = (p, nu) => Number(tableText(p, nu));
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => value.toFixed(places);
const exact = (value) => String(Number(value.toFixed(9)));
const roundedExpected = (expected) => expected.map((e) => Number(e.toFixed(2)));
const nearBoundary = (value, figures) => {
  const scale = 10 ** (figures - 1 - Math.floor(Math.log10(Math.abs(value))));
  const scaled = Math.abs(value) * scale;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5) < 1e-6;
};

// ---- the data sets on the page ----------------------------------------------------------------------------------
const SPINNER = { observed: [66, 41, 27, 16], probabilities: [0.4, 0.3, 0.2, 0.1] };
const DIE = { observed: [12, 27, 14, 29, 16, 22], probabilities: Array(6).fill(1 / 6) };
const PLANTS = { observed: [101, 24, 25, 10], probabilities: ratioProbabilities([9, 3, 3, 1]) };
const KINDS = { observed: [41, 108, 51], probabilities: ratioProbabilities([1, 2, 1]) };
const THREE_CLASSES = { observed: [52, 24, 24], probabilities: [0.5, 0.3, 0.2] };
const CALLS = { observed: [36, 24, 27, 33, 30], probabilities: Array(5).fill(1 / 5) };
const SEEDS = [14, 30, 55, 46, 15];
const SEEDS_MEAN = sum(SEEDS.map((trays, grew) => trays * grew)) / sum(SEEDS);
const SEEDS_P = SEEDS_MEAN / 4;
const SEEDS_FIT = { observed: SEEDS, probabilities: [0, 1, 2, 3, 4].map((k) => binomialP(4, SEEDS_P, k)) };
const GIRLS = { observed: [12, 27, 31, 10], probabilities: [0, 1, 2, 3].map((k) => binomialP(3, 0.5, k)) };
const GOALS = { observed: GOALS_OBSERVED, probabilities: poissonClasses(1.4, 4) };
const GOALS_MEAN = (31 * 0 + 38 * 1 + 30 * 2 + 14 * 3) / 120; // the "4 or more" matches make the mean 1.4 with the stated total
const ATTEMPTS = { observed: [112, 40, 16, 32], probabilities: [1, 2, 3].map((k) => geometricP(0.5, k)).concat(0.5 ** 3) };
const ERRORS = [45, 31, 16, 6, 1, 1];
const ERRORS_MEAN = sum(ERRORS.map((pages, errors) => pages * errors)) / 100;
const ERRORS_COMBINED = { observed: [45, 31, 16, 6 + 1 + 1], probabilities: poissonClasses(0.9, 3) };
const RATIO_112 = { observed: [22, 38, 60], probabilities: ratioProbabilities([1, 1, 2]) };
const MEALS = { observed: [115, 38, 52, 45], probabilities: ratioProbabilities([2, 1, 1, 1]) };
const EMAILS = { observed: [18, 30, 27, 15, 10], probabilities: poissonClasses(1.8, 4) };
const DARTS = { observed: [44, 26, 23, 67], probabilities: [1, 2, 3].map((k) => geometricP(0.25, k)).concat(0.75 ** 3) };
const statisticOf = (fit, options) => chiSquared(fit.observed, expectedOf(fit.observed, fit.probabilities), options);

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

/** keys and wrongs as the page must print them; figures/places: the rounding asked for; fit: a data set whose X squared
 * is the key, so the rounded-expected-frequency route and the rule of 5 are checked too. */
const CASES = [
  // warm-up and recap
  { q: 'Y sim "Po"(2.6). Find P(Y=3)', keys: [sf(poissonP(2.6, 3))], wrongs: [sf(poissonAtMost(2.6, 3))], figures: 3 },
  { q: 'Y sim B(6, 0.35). Find P(Y=1)', keys: [sf(binomialP(6, 0.35, 1))], wrongs: [sf(0.35 * 0.65 ** 5)], figures: 3 },
  { q: 'Y sim "Geo"(0.2). Find P(Y>3)', keys: [exact(0.8 ** 3)], wrongs: [exact(geometricP(0.2, 4))] },
  { q: 'A test for association has a 3 by 5 table', keys: [String((3 - 1) * (5 - 1))], wrongs: [String(3 * 5)] },
  // lesson 1
  { q: 'a class probability 0.35, and there are 260', keys: [exact(0.35 * 260)], wrongs: ['0.35'] },
  { q: 'Out of 100 observations, the observed frequencies are 52, 24 and 24', keys: [sf(statisticOf(THREE_CLASSES))], wrongs: [sf(statisticOf(THREE_CLASSES, { divideByObserved: true }))], figures: 3, fit: THREE_CLASSES },
  // lesson 2
  { q: 'A call centre takes 150 calls', keys: [exact(statisticOf(CALLS))], wrongs: roundedWrongForms(statisticOf(CALLS, { divideByObserved: true }), { fraction: '205/66' }), fit: CALLS },
  { q: 'ratio 5 : 2 : 1. There are 240', keys: [exact((2 / 8) * 240)], wrongs: [exact(240 / 3)] },
  { q: 'ratio 5 : 3 : 2 : 2 : 1. How many degrees', keys: [String(5 - 1)], wrongs: [String(5)] },
  // lesson 3
  { q: 'fitted to data in 7 classes, with lambda estimated', keys: [String(7 - 1 - 1)], wrongs: [String(7 - 1)] },
  { q: 'probability of success, 0.3, given by a theory', keys: [String(7 - 1)], wrongs: [String(7 - 1 - 1)] },
  // lesson 4
  { q: 'B(6, p) is fitted to some data whose mean is 1.8', keys: [exact(1.8 / 6)], wrongs: ['1.8'] },
  { q: 'B(3, 0.4) is fitted to 125 observations', keys: [exact(125 * binomialP(3, 0.4, 2))], wrongs: [exact(125 * 0.4 ** 2 * 0.6)] },
  { q: 'B(7, p) is fitted to data in 8 classes', keys: [String(8 - 1 - 1)], wrongs: [String(8 - 1)] },
  // lesson 5
  { q: '"Po"(1.5) is fitted to 200 observations', keys: [dp(200 * (1 - poissonAtMost(1.5, 2)), 2)], wrongs: [dp(200 * poissonP(1.5, 3), 2)], places: 2 },
  { q: '"Po"(2.4) is fitted to 150 observations', keys: [dp(150 * poissonP(2.4, 1), 2)], wrongs: [dp(poissonP(2.4, 1), 2)], places: 2 },
  // lesson 6
  { q: 'whose mean is 2.5. Estimate the probability of success', keys: [exact(1 / 2.5)], wrongs: ['2.5'] },
  { q: '"Geo"(0.4) is fitted to 250 observations', keys: [exact(250 * 0.6 ** 3)], wrongs: [exact(250 * geometricP(0.4, 4))] },
  // lesson 7
  { q: 'rate estimated from the data is fitted in 6 classes', keys: [String(5 - 1 - 1)], wrongs: [String(6 - 1 - 1)] },
  { q: '"Po"(1.2) is fitted to 90 observations', keys: [dp(90 * (1 - poissonAtMost(1.2, 3)), 2)], wrongs: [dp(90 * poissonP(1.2, 4), 2)], places: 2 },
  // flip it
  { q: 'A fit gives X^2=4.5', keys: [exact(50 + Math.sqrt((4.5 - 2.5) * 50))], wrongs: [exact(50 - Math.sqrt((4.5 - 2.5) * 50))] },
  { q: 'has 12 classes and 10 degrees of freedom', keys: [String(12 - 1 - 10)], wrongs: [String(12 - 10)] },
  // mixed review
  { q: 'uniform model is fitted to 135 observations', keys: [exact(135 / 5)], wrongs: [exact(1 / 5)] },
  { q: 'ratio 1 : 1 : 2. Of 120 seen', keys: [sf(statisticOf(RATIO_112))], wrongs: [sf(statisticOf(RATIO_112, { divideByObserved: true }))], figures: 3, fit: RATIO_112 },
  { q: 'fitted in 8 classes, and the last three', keys: [String(6 - 1 - 1)], wrongs: [String(6)] },
  // exam style
  { q: 'Find the value of the chi-squared statistic. Type', keys: [sf(statisticOf(MEALS))], wrongs: [sf(statisticOf(MEALS, { divideByObserved: true }))], figures: 3, fit: MEALS },
  { q: 'Find the expected frequency of 2 emails', keys: [dp(100 * EMAILS.probabilities[2], 2)], wrongs: [dp(EMAILS.probabilities[2], 2)], places: 2 },
  { q: 'expected frequency of the class 4 or more. Type the answer to 2', keys: [dp(100 * EMAILS.probabilities[4], 2)], wrongs: [dp(100 * poissonP(1.8, 4), 2)], places: 2 },
  { q: 'expected frequency of the class 4 or more, exactly', keys: [exact(160 * 0.75 ** 3)], wrongs: [exact(160 * geometricP(0.25, 4))] },
  { q: 'statistic for a test of the model', keys: [sf(statisticOf(DARTS))], wrongs: [sf(statisticOf(DARTS, { divideByObserved: true }))], figures: 3, fit: DARTS },
  { q: '[1 mark] Estimate p, exactly', keys: [exact(1 / 5)], wrongs: ['1'] },
  { q: 'After the combining in (b), how many degrees', keys: [String(4 - 1 - 1)], wrongs: [String(4 - 1)] },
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
    const value = Number(testCase.keys[0]);
    if (testCase.figures) assert.ok(!nearBoundary(value, testCase.figures), `${value} is near a rounding boundary`);
    if (testCase.places) assert.ok(!nearBoundary(value, testCase.places + 1 + Math.floor(Math.log10(value))), `${value} is near a rounding boundary`);
    if (testCase.fit) {
      const expected = expectedOf(testCase.fit.observed, testCase.fit.probabilities);
      assert.equal(sf(chiSquared(testCase.fit.observed, roundedExpected(expected))), sf(statisticOf(testCase.fit)), 'the rounded-expected-frequency route agrees');
      assert.ok(Math.min(...expected) >= 5, 'every expected frequency is at least 5');
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

// ---- the faded examples ---------------------------------------------------------------------------------------
const fadedBlanks = [...page.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((m) => [...m[1].matchAll(/<span class="blank" data-answers="([^"]*)"/g)].map((b) => b[1]));
test('every faded blank is recomputed', () => {
  const kindsExpected = expectedOf(KINDS.observed, KINDS.probabilities);
  const binomialFour = [0, 1, 2].map((k) => 100 * binomialP(4, 0.2, k));
  assert.deepEqual(fadedBlanks, [
    [exact(0.15 * 80), exact(80 - 40 - 20 - 0.15 * 80)],
    [exact(kindsExpected[1]), exact(statisticOf(KINDS))],
    [String(5 - 1 - 1)],
    [exact(80 * binomialP(3, 0.5, 1)), sf(statisticOf(GIRLS))],
    [dp(100 * (1 - poissonAtMost(2, 3)), 2), String(5 - 1)],
    [exact(100 * geometricP(0.3, 2)), exact(100 * 0.7 ** 2)],
    [dp(100 - sum(binomialFour), 2), String(3 - 1)],
    [exact(5.1 - 3.3), exact(20 - Math.sqrt((5.1 - 3.3) * 20))],
  ]);
  assert.ok(100 - sum(binomialFour) < 5, 'the 3-or-more class needs combining');
  assert.deepEqual(binomialFour.map((e) => dp(e, 2)), ['40.96', '40.96', '15.36']);
  assert.ok(!nearBoundary(statisticOf(GIRLS), 3));
});

// ---- the numbers in the teaching text, solutions and mark schemes ------------------------------------------------
test('the numbers printed in the lessons, worked examples, solutions and check-lines are the recomputed ones', () => {
  const contributions = (fit) => fit.observed.map((o, i) => (o - expectedOf(fit.observed, fit.probabilities)[i]) ** 2 / expectedOf(fit.observed, fit.probabilities)[i]);
  const six = (value) => dp(value, 6);
  const printed = [
    // lesson 1 spinner
    `{m:frac(6^2, 60)=0.6}, {m:frac(4^2, 45)=${six(16 / 45)}}, {m:frac(3^2, 30)=0.3} and {m:frac(1^2, 15)=${six(1 / 15)}}, so {m:X^2=${six(statisticOf(SPINNER))}}, which is ${sf(statisticOf(SPINNER))}`,
    // lesson 2 die and plants
    `The contributions are ${contributions(DIE).map((c) => exact(c)).slice(0, 5).join(', ')} and ${exact(contributions(DIE)[5])}, so {m:X^2=${exact(statisticOf(DIE))}}`,
    `{m:frac(9, 16)*160=${exact(PLANTS.probabilities[0] * 160)}}`,
    `{m:frac(11^2, 90)=${six(121 / 90)}}, {m:frac(6^2, 30)=1.2}, {m:frac(5^2, 30)=${six(25 / 30)}} and 0, so {m:X^2=${six(statisticOf(PLANTS))}}, which is ${sf(statisticOf(PLANTS))}`,
    `The contributions are ${contributions(KINDS).map((c) => exact(c)).join(', ').replace(/, (?=[^,]*$)/, ' and ')}`,
    // lesson 4 seeds and girls
    `{m:0*14+1*30+2*55+3*46+4*15=${sum(SEEDS.map((trays, grew) => trays * grew))}}, so the mean is {m:frac(338, 160)=${exact(SEEDS_MEAN)}}, and {m:p=frac(${exact(SEEDS_MEAN)}, 4)=${exact(SEEDS_P)}}`,
    `7.93, 35.51, 59.62, 44.49, 12.45`,
    `The contributions are ${contributions(SEEDS_FIT).map((c) => dp(c, 3)).join(', ').replace(/, (?=[^,]*$)/, ' and ')}. They add up to {m:X^2=${dp(statisticOf(SEEDS_FIT), 4)}}, which is ${sf(statisticOf(SEEDS_FIT))}`,
    `{m:X^2=0.4+0.3+${six(1 / 30)}+0=${six(statisticOf(GIRLS))}}`,
    // lesson 5 goals
    `${GOALS_EXPECTED.slice(0, 4).map((e) => dp(e, 2)).join(', ')}. For 4 or more: {m:120(1-P(G<=3))=${dp(GOALS_EXPECTED[4], 2)}}`,
    `The contributions are ${contributions(GOALS).map((c) => dp(c, 3)).join(', ').replace(/, (?=[^,]*$)/, ' and ')}. They add up to {m:X^2=${dp(statisticOf(GOALS), 4)}}, which is ${sf(statisticOf(GOALS))}`,
    `{m:P(C<=3)=${six(poissonAtMost(2, 3))}}`,
    // lesson 6 attempts
    `The contributions are ${contributions(ATTEMPTS).map((c) => exact(c)).slice(0, 3).join(', ')} and ${exact(contributions(ATTEMPTS)[3])}, so {m:X^2=${exact(statisticOf(ATTEMPTS))}}`,
    // lesson 7 errors
    `${[0, 1, 2, 3, 4].map((k) => dp(100 * poissonP(0.9, k), 2)).join(', ')} and ${dp(100 * (1 - poissonAtMost(0.9, 4)), 2)} for 5 or more`,
    `observed ${ERRORS_COMBINED.observed[3]}, expected ${dp(100 * ERRORS_COMBINED.probabilities[3], 2)}`,
    `The contributions are ${contributions(ERRORS_COMBINED).map((c) => dp(c, 3)).join(', ').replace(/, (?=[^,]*$)/, ' and ')}, so {m:X^2=${dp(statisticOf(ERRORS_COMBINED), 4)}}, which is ${statisticOf(ERRORS_COMBINED).toPrecision(3)}`,
    // flip it worked example
    `{m:(O-40)^2=1.6*40=64}`,
    // check questions and exam solutions
    `{m:P(Y=3)=${six(poissonP(2.6, 3))}}`, `{m:P(Y=1)=6*0.35*0.65^5=${six(binomialP(6, 0.35, 1))}}`,
    `{m:P(Y=2)=3*0.4^2*0.6=${exact(binomialP(3, 0.4, 2))}}`,
    `{m:0.6^3=${exact(0.6 ** 3)}}, so {m:E=250*${exact(0.6 ** 3)}=${exact(250 * 0.6 ** 3)}}`,
    `{m:P(Y<=2)=${six(poissonAtMost(1.5, 2))}}, so {m:E=200*${six(1 - poissonAtMost(1.5, 2))}`,
    `{m:P(Y=1)=2.4e^(-2.4)=${six(poissonP(2.4, 1))}}`,
    `{m:P(Y<=3)=${six(poissonAtMost(1.2, 3))}}, so {m:E=90*${six(1 - poissonAtMost(1.2, 3))}`,
    `There are 4 parts, so the expected frequencies are ${expectedOf(RATIO_112.observed, RATIO_112.probabilities).join(', ').replace(/, (?=[^,]*$)/, ' and ')}. {m:X^2=${contributions(RATIO_112).map((c) => six(c).replace(/0+$/, '').replace(/\.$/, '')).join('+')}=${six(statisticOf(RATIO_112))}}, which is ${sf(statisticOf(RATIO_112))}`,
    `The contributions are ${contributions(MEALS).map((c) => exact(c)).slice(0, 3).join(', ')} and ${exact(contributions(MEALS)[3])}`,
    `{m:P(M=2)=frac(e^(-1.8)*1.8^2, 2)=${six(EMAILS.probabilities[2])}}`,
    `{m:P(M<=3)=${six(poissonAtMost(1.8, 3))}}, so {m:E=100*${six(EMAILS.probabilities[4])}`,
    `The contributions are ${contributions(DARTS).map((c) => six(c).replace(/0+$/, '').replace(/\.$/, '')).slice(0, 3).join(', ')} and ${six(contributions(DARTS)[3])}, so {m:X^2=${six(statisticOf(DARTS))}}`,
    `with expected frequency ${exact(100 * (1 - sum([0, 1, 2].map((k) => binomialP(5, 0.2, k)))))}`,
    `The expected frequencies for 3, 4 and 5 cracked eggs are ${[3, 4, 5].map((k) => exact(100 * binomialP(5, 0.2, k))).join(', ').replace(/, (?=[^,]*$)/, ' and ')}`,
    `The chi-squared statistic is ${sf(statisticOf(EMAILS))}.`,
  ];
  for (const text of printed) assert.ok(page.includes(text), `the page should print: ${text}`);
  // a stated mean of data with an open last class comes from the full records, and the page says so each time
  for (const mean of ['is 1.4 goals', 'is 2 attempts', 'is 0.9 errors a page', 'is 1.8 emails an hour']) assert.ok(page.includes(`The mean, worked out from the full records, ${mean}`), mean);
  // A stated mean must be possible: counting every "k or more" observation as exactly k gives at most that mean.
  assert.ok(GOALS_MEAN + (7 * 4) / 120 <= 1.4 + 1e-12, 'goals: mean 1.4');
  assert.ok(ERRORS_MEAN <= 0.9 + 1e-12, 'errors: mean 0.9, counting 5 or more as 5');
  assert.ok(sum(ATTEMPTS.observed.map((n, i) => n * (i + 1))) / 200 <= 2, 'attempts: mean 2, so p = 1/2');
  assert.ok(sum(EMAILS.observed.map((n, i) => n * i)) / 100 <= 1.8, 'emails: mean 1.8');
  // lesson 7: only 3, 4 and 5 or more fall below 5 before combining, and merging just those is enough
  assert.ok(100 * ERRORS_COMBINED.probabilities[3] >= 5 && 100 * poissonP(0.9, 2) >= 5);
  assert.equal(sf(chiSquared(ERRORS_COMBINED.observed, roundedExpected(expectedOf(ERRORS_COMBINED.observed, ERRORS_COMBINED.probabilities)))), sf(statisticOf(ERRORS_COMBINED)));
  assert.deepEqual([0, 1, 2, 3, 4].map((k) => 100 * poissonP(0.9, k) < 5).concat(100 * (1 - poissonAtMost(0.9, 4)) < 5), [false, false, false, true, true, true]);
});

test('every critical value quoted on the page is the generated table\'s value', () => {
  const quoted = new Set([...page.replace(/\{table-[a-z-]+\}/g, '').matchAll(/critical value (?:is |with \d degrees of freedom is )?(\d+\.\d+)/g)].map((m) => m[1]));
  const fromTable = new Set([[0.05, 1], [0.05, 2], [0.05, 3], [0.05, 4], [0.05, 5], [0.01, 3], [0.1, 2]].map(([p, nu]) => tableText(p, nu)));
  for (const value of quoted) assert.ok(fromTable.has(value), `critical value ${value} is not one of the table's`);
  assert.ok(quoted.size >= 6, [...quoted].join(' '));
  assert.deepEqual([tableText(0.05, 3), tableText(0.05, 5), tableText(0.01, 3), tableText(0.1, 2)], ['7.815', '11.07', '11.34', '4.605']);
});

test('no statistic is within 2% of the critical value it is compared with, and the expected frequencies meet the rule of 5', () => {
  // [statistic, level, degrees of freedom] for every decision the page makes from a statistic
  const decisions = [
    [statisticOf(SPINNER), 0.05, 3], [statisticOf(DIE), 0.05, 5], [statisticOf(PLANTS), 0.05, 3],
    [statisticOf(KINDS), 0.05, 2], [8.9, 0.05, 3], [statisticOf(SEEDS_FIT), 0.05, 3],
    [13.2, 0.01, 3], [statisticOf(GOALS), 0.05, 3], [statisticOf(ATTEMPTS), 0.05, 2],
    [statisticOf(ERRORS_COMBINED), 0.05, 2], [3.6, 0.1, 2], [statisticOf(MEALS), 0.05, 3],
    [statisticOf(EMAILS), 0.05, 3],
  ];
  for (const [statistic, level, nu] of decisions) {
    const critical = tableValue(level, nu);
    assert.ok(Math.abs(statistic - critical) / critical > 0.02, `${statistic} against ${critical}`);
    // the statistic's own p-value is not within 0.005 of the level either, so the decision is clear both ways
    const pValue = 1 - chiSquaredCdf(statistic, nu);
    assert.ok(Math.abs(pValue - level) >= 0.005, `${statistic} with ${nu} degrees of freedom: p-value ${pValue} against ${level}`);
  }
  for (const fit of [SPINNER, DIE, PLANTS, KINDS, THREE_CLASSES, CALLS, SEEDS_FIT, GIRLS, GOALS, ATTEMPTS, ERRORS_COMBINED, RATIO_112, MEALS, EMAILS, DARTS]) {
    assert.ok(Math.min(...expectedOf(fit.observed, fit.probabilities)) >= 5, JSON.stringify(fit.observed));
    assert.ok(Math.abs(sum(fit.probabilities) - 1) < 1e-12, 'the probabilities add up to 1');
  }
});

test('the data tables on the page are the data sets above, and no two data sets are the same', () => {
  const tables = [...page.matchAll(/<table class="data-table">([\s\S]*?)<\/table>/g)].map((m) => [...m[1].matchAll(/<tr><th scope="row">[^<]*<\/th>((?:<td>[^<]*<\/td>)+)<\/tr>/g)]
    .map((row) => [...row[1].matchAll(/<td>([^<]*)<\/td>/g)].map((cell) => Number(cell[1]))));
  assert.deepEqual(tables, [[SPINNER.observed], [DIE.observed], [SEEDS], [GOALS.observed], [ATTEMPTS.observed], [ERRORS]]);
  const all = [SPINNER, DIE, PLANTS, KINDS, THREE_CLASSES, CALLS, { observed: SEEDS }, GIRLS, GOALS, ATTEMPTS, { observed: ERRORS }, RATIO_112, MEALS, EMAILS, DARTS].map((fit) => JSON.stringify(fit.observed));
  assert.equal(new Set(all).size, all.length, 'every data set is new');
});

test('every exam part has one mark-scheme line per mark, and the marks add up to the question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 11);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [7, 7, 5, 5]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
});

test('the board line names the three boards, and the board-only lessons say who can skip them', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 1, OCR A and OCR MEI \(it is in the minor/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA/);
  assert.match(page, /<h2>6\. Fitting a geometric distribution \[Edexcel, OCR A\]<\/h2>\s*<p>This lesson is for Edexcel Further Statistics 1 and OCR A\. OCR MEI does not fit a geometric distribution/);
  assert.match(page, /<h2>7\. Combining classes<\/h2>\s*<p>OCR MEI does not ask for decisions about combining/);
  assert.match(page, /<h3>Question 3 \(5 marks\) \[Edexcel, OCR A\]<\/h3>/);
});

test('the conclusions use the course wording, "accept" appears only in wrong options, and Yates is not used', () => {
  assert.ok((page.match(/There is evidence at the \d+% level to suggest that/gi) ?? []).length >= 2);
  assert.ok((page.match(/not enough evidence at the \d+% level to suggest/gi) ?? []).length >= 6);
  assert.doesNotMatch(page, /accept \{m:H_0\}/i);
  assert.doesNotMatch(page, /\bproves?\b/i);
  assert.doesNotMatch(page, /\{m:X(?!\^2)|\bX sim/, 'the modelled variable takes a context letter, never X');
});

test('the degrees-of-freedom multiple-choice questions are recomputed, and none repeats lesson 3\'s worked example', () => {
  const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const mc = (text) => questions.find((q) => q.keys === null && q.text.includes(text));
  const options = (q) => [.../<ul class="options">([\s\S]*?)<\/ul>/.exec(q.block)[1].matchAll(/<li( data-correct)?[^>]*>([^<]*)<\/li>/g)].map((m) => ({ correct: Boolean(m[1]), text: m[2] }));
  const ninePoisson = options(mc('lambda estimated has 9 classes'));
  assert.deepEqual(ninePoisson.map((o) => o.text), [WORDS[9 - 1 - 1], WORDS[9 - 1], WORDS[9 - 1 - 2]]);
  assert.ok(ninePoisson[0].correct);
  assert.match(mc('lambda estimated has 9 classes').solution, new RegExp(`nu=9-1-1=${9 - 1 - 1}`));
  const tenClasses = mc('A test has 8 degrees of freedom and 10 classes');
  assert.equal(10 - 1 - 8, 1, 'one parameter was estimated');
  assert.match(tenClasses.block, /<li data-correct>One parameter was estimated from the data<\/li>/);
  assert.match(tenClasses.block, new RegExp(`10 classes give ${10 - 1} degrees of freedom`));
  assert.match(tenClasses.block, new RegExp(`10 &minus; 1 &minus; 2 = ${10 - 1 - 2}`));
  // lesson 3's worked example fits 6 classes with lambda estimated (4 degrees of freedom): no question asks it again
  for (const q of questions) assert.doesNotMatch(q.text, /6 classes[^.]*4 degrees|4 degrees of freedom and 6 classes|lambda estimated has 6 classes/, q.text.slice(0, 80));
  // the warm-up's Geo(0.2) and 0.8 cubed are not asked again in lesson 6
  assert.equal(questions.filter((q) => q.text.includes('"Geo"(0.2)')).length, 1);
});

test('every probability on the page names its variable, and the letters note lists every letter used', () => {
  assert.doesNotMatch(page, /\bP\((?:\d|<=|>=|<|>)/, 'no bare P(2) or P(<=3)');
  const letters = /<b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(page)[1];
  const used = new Set([...page.matchAll(/\bP\(([A-Z])/g)].map((m) => m[1]));
  for (const letter of used) assert.ok(letters.includes(`{m:${letter}}`), `the letters note names ${letter}`);
  assert.match(letters, /the columns of the table are headed by percentages/);
});

test('the university paragraph is 40 to 80 words, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
});

test('the glossary terms are the page words this topic owns, and every term is used on the page', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of GLOSSARY_ENTRIES.map((entry) => entry.id)) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('the page prints the chi-squared table once, inside a box, and no other table', () => {
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['chi-squared']);
  assert.match(page, /<details[^>]*><summary>The table of the chi-squared distribution<\/summary>\s*\{table-chi-squared\}\s*<\/details>/);
});

test('the figures: the tail is the table\'s 5% value with 3 degrees of freedom, and the goals bars are the Poisson fit', () => {
  const tail = FIGURES['chi-squared-goodness-of-fit-tail']();
  assert.match(tail, new RegExp(`data-mark="${tableText(0.05, 3)}"`));
  assert.match(tail, new RegExp(`class="shaded-region" data-from="${tableText(0.05, 3)}" data-to="14"`));
  // the peak of the 3-degree curve is at 1, as the description says
  const density = (x) => Math.sqrt(x) * Math.exp(-x / 2) / (2 ** 1.5 * (Math.sqrt(Math.PI) / 2));
  assert.ok(density(1) > density(0.95) && density(1) > density(1.05));
  assert.match(tail, /peak at 1/);
  assert.deepEqual(GOALS_EXPECTED.map((e) => dp(e, 2)), expectedOf(GOALS.observed, GOALS.probabilities).map((e) => dp(e, 2)));
  const bars = FIGURES['chi-squared-goodness-of-fit-goals']();
  for (const [i, o] of GOALS.observed.entries()) assert.match(bars, new RegExp(`data-category="${i + 1}" data-observed="${o}"`));
  // the description says the largest gap is for 1 goal
  const gaps = GOALS.observed.map((o, i) => Math.abs(o - GOALS_EXPECTED[i]));
  assert.equal(gaps.indexOf(Math.max(...gaps)), 1);
  for (const name of Object.keys(FIGURES)) assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
});

test('the typing errors before and after combining: the small classes add up to one that is at least 5', () => {
  const [before, after] = ['before', 'after'].map((name) => FIGURES[`chi-squared-goodness-of-fit-${name}`]());
  const [heights, combined] = [before, after].map((svg) => numberDataOf(svg, 'expected'));
  assert.deepEqual([heights, combined].map((list) => Math.round(list.reduce((sum, height) => sum + height, 0))), [100, 100]);
  assert.deepEqual(heights.slice(0, 3), combined.slice(0, 3));
  assert.ok(isClose(heights.slice(3).reduce((sum, height) => sum + height, 0), combined[3], 0.02));
  assert.deepEqual(textDataOf(before, 'small'), heights.map((height) => String(height < 5)));
  assert.ok(combined.every((height) => height >= 5));
});

test('the die picture draws the counts of the table, against a flat model with the same total', () => {
  const figure = FIGURES['chi-squared-goodness-of-fit-die']();
  const observed = numberDataOf(figure, 'observed');
  assert.deepEqual(observed, [12, 27, 14, 29, 16, 22]);
  assert.equal(observed.reduce((total, count) => total + count, 0), 120);
  assert.deepEqual(numberDataOf(figure, 'expected'), [20, 20, 20, 20, 20, 20]);
});
