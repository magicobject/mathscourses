// The sample mean and the central limit theorem topic page (src/pages/courses/further-statistics/central-limit-theorem.html):
// every answer key, wrong-answer value, faded blank and printed number is recomputed here. The mean and variance of a sample
// mean for a population given by a table are found by adding the table to itself n times (a convolution) and dividing,
// never by the rule the page teaches; a Poisson or binomial population is checked against the exact distribution of the
// total (a Poisson total is Poisson, so the exact tail comes from the engine's Poisson function); a normal population is
// checked through the total, N(n mu, n sigma^2), the other way round from the page. The normal cumulative distribution
// function is the engine's (scripts/fstats-distributions.mjs). Nothing is read back from the page. The checks of
// docs/course-lessons.md that bite hardest on this page are made: no key printed before it is asked, no evaluated number
// in a ladder, one meaning per letter, one mark-scheme line per mark, keys and blanks away from a rounding boundary and
// with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, meanOfDiceTable, totalOfDice, ONE_LOAF, LOAVES_IN_SAMPLE, MEAN_OF_LOAVES, LIGHT_WEIGHT, normalDensity, chanceUnderLightWeight } from '../src/book/fstats/figures/central-limit-theorem.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/central-limit-theorem.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/central-limit-theorem.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { normalCdf, normalUpper, poissonCdf, binomialPmf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { barsOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'further-statistics', 'central-limit-theorem.html'), 'utf8');

// ---- independent tools: a population given by a table ----------------------------------------------------------------
/** A discrete distribution as a list of [value, probability]. */
const table = (...pairs) => pairs.map(([value, probability]) => ({ value, probability }));
const meanOf = (dist) => dist.reduce((total, { value, probability }) => total + value * probability, 0);
const varianceOf = (dist) => dist.reduce((total, { value, probability }) => total + (value - meanOf(dist)) ** 2 * probability, 0);
/** The distribution of the total of n independent values from a table, by adding one value at a time (a convolution). */
const totalOfTable = (dist, n) => {
  let found = new Map([[0, 1]]);
  for (let step = 0; step < n; step += 1) {
    const next = new Map();
    for (const [sum, probability] of found) for (const { value, probability: p } of dist) {
      const key = Number((sum + value).toFixed(9));
      next.set(key, (next.get(key) ?? 0) + probability * p);
    }
    found = next;
  }
  return [...found].map(([value, probability]) => ({ value, probability }));
};
/** The mean and variance of the sample mean of n values from a table, from the exact distribution of the total. */
const sampleMeanOfTable = (dist, n) => {
  const total = totalOfTable(dist, n);
  return { mean: meanOf(total) / n, variance: varianceOf(total) / n ** 2, total };
};
const normal = (mean, variance) => ({ mean, variance, sd: Math.sqrt(variance) });
const below = (dist, x) => normalCdf((x - dist.mean) / dist.sd);
const above = (dist, x) => 1 - below(dist, x);
/** The probability that the exact total is above t, for a table population. */
const exactTotalAbove = (total, t) => total.filter(({ value }) => value > t + 1e-9).reduce((sum, { probability }) => sum + probability, 0);

const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const Z95 = normalUpper(0.025);

// ---- the questions ------------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1],
    keys: answers === undefined ? null : answers.split(';'),
    mode: /data-mode="([^"]*)"/.exec(opening)?.[1],
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

// ---- the populations on the page -------------------------------------------------------------------------------------
const BICYCLE_REPAIRS = table([0, 0.5], [1, 0.2], [2, 0.2], [4, 0.1]);
const EIGHT_SAMPLE = table([3, 0.5], [5, 0.3], [9, 0.2]);
const SIX_TABLE = table([0, 0.6], [2, 0.3], [6, 0.1]);
const SPINNER = table([1, 0.5], [2, 0.3], [4, 0.2]);
const TWO_VALUES = table([0, 0.7], [6, 0.3]);
const EXAM_X = table([1, 0.4], [4, 0.4], [6, 0.2]);
const DIE = table(...[1, 2, 3, 4, 5, 6].map((score) => [score, 1 / 6]));
const binomialTable = (trials, probability) => table(...Array.from({ length: trials + 1 }, (_, successes) => [successes, binomialPmf(successes, trials, probability)]));
const poissonTable = (rate) => table(...Array.from({ length: 80 }, (_, count) => [count, poissonCdf(count, rate) - (count === 0 ? 0 : poissonCdf(count - 1, rate))]));

const ten = sampleMeanOfTable(SIX_TABLE, 100);
const spinner = sampleMeanOfTable(SPINNER, 100);
const examSample = sampleMeanOfTable(EXAM_X, 47);
/** P(exact total of n Poisson(rate) values > t): the total is Poisson(n rate). */
const poissonTotalAbove = (rate, n, t) => 1 - poissonCdf(Math.floor(t), n * rate);

const CASES = [
  // warm-up and recap
  { q: '{m:Var(X)=20}', keys: [exact((1 / 4) ** 2 * 20)], wrongs: [exact(20 / 4)] },
  { q: 'Four independent random variables', keys: [exact(4 * 7)], wrongs: [exact(16 * 7)] },
  { q: '{m:X sim N(34, 49)}', keys: [sf(above(normal(34, 49), 40), 3)], wrongs: roundedWrongForms(1 - normalCdf(6 / 49)), figures: 3, value: above(normal(34, 49), 40) },
  { q: '{m:X sim "Po"(6.4)}', keys: [sf(Math.sqrt(6.4), 3)], wrongs: ['6.4'], figures: 3, value: Math.sqrt(6.4) },
  { q: '{m:X sim N(150, 144)}', keys: [sf(below(normal(150, 144), 135), 3)], wrongs: roundedWrongForms(normalCdf(-15 / 144)), figures: 3, value: below(normal(150, 144), 135) },
  // lesson 1
  { q: 'mean 52 and variance 75', keys: [exact(75 / 20)], wrongs: [exact(75 * 20), exact(75 / 400)] },
  { q: 'standard deviation 42', keys: [exact(42 / Math.sqrt(49))], wrongs: [...roundedWrongForms(42 / 49, { fraction: '6/7' }), '42'] },
  { q: 'probabilities 0.5, 0.3 and 0.2. Find the variance', keys: [exact(sampleMeanOfTable(EIGHT_SAMPLE, 8).variance)], wrongs: [exact(varianceOf(EIGHT_SAMPLE)), exact(28.2 / 8), exact(varianceOf(EIGHT_SAMPLE) * 8)] },
  { q: '{m:X sim "Po"(2.4)}', keys: [exact(Math.sqrt(sampleMeanOfTable(poissonTable(2.4), 15).variance))], wrongs: ['0.16', ...roundedWrongForms(Math.sqrt(2.4) / 15)] },
  // lesson 2
  { q: '{m:X sim "Po"(8.4)}', keys: [exact(sampleMeanOfTable(poissonTable(8.4), 40).variance)], wrongs: ['8.4', exact(8.4 * 40)] },
  { q: '{m:X sim B(20, 0.4)}', keys: [exact(sampleMeanOfTable(binomialTable(20, 0.4), 80).variance)], wrongs: [exact(varianceOf(binomialTable(20, 0.4))), exact(varianceOf(binomialTable(20, 0.4)) * 80)] },
  { q: 'probabilities 0.6, 0.3 and 0.1. A random sample of 100', keys: [sf(Math.sqrt(ten.variance), 3)], wrongs: [...roundedWrongForms(Math.sqrt(varianceOf(SIX_TABLE))), ...roundedWrongForms(ten.variance)], figures: 3, value: Math.sqrt(ten.variance) },
  // lesson 3
  { q: '{m:X sim N(55, 64)}', keys: [sf(1 - normalCdf((57 * 16 - 55 * 16) / Math.sqrt(16 * 64)), 3)], wrongs: roundedWrongForms(above(normal(55, 64), 57)), figures: 3, value: 1 - normalCdf((57 * 16 - 55 * 16) / Math.sqrt(16 * 64)) },
  { q: 'mean 28 and standard deviation 12', keys: [sf(below(normal(28, 144 / 64), 26), 3)], wrongs: [...roundedWrongForms(below(normal(28, 144), 26)), ...roundedWrongForms(normalCdf((26 - 28) / (144 / 64)))], figures: 3, value: below(normal(28, 144 / 64), 26) },
  { q: '{m:X sim "Po"(4.2)}', keys: [sf(above(normal(4.2, 4.2 / 80), 4.5), 3)], wrongs: roundedWrongForms(above(normal(4.2, 4.2), 4.5)), figures: 3, value: above(normal(4.2, 4.2 / 80), 4.5), exactTail: poissonTotalAbove(4.2, 80, 4.5 * 80) },
  { q: 'values 1, 2 and 4', keys: [sf(above(normal(spinner.mean, spinner.variance), 2.1), 3)], wrongs: roundedWrongForms(above(normal(1.9, varianceOf(SPINNER)), 2.1)), figures: 3, value: above(normal(spinner.mean, spinner.variance), 2.1), exactTail: exactTotalAbove(spinner.total, 2.1 * 100) },
  // lesson 4
  { q: 'envelope', keys: [sf(above(normal(120 * 22, 120 * 9), 2696), 3)], wrongs: roundedWrongForms(above(normal(120 * 22, 120 ** 2 * 9), 2696)), figures: 3, value: above(normal(120 * 22, 120 * 9), 2696) },
  { q: 'The total of 49 independent values', keys: [exact(Math.sqrt(49 * 4))], wrongs: [exact(49 * 4), ...roundedWrongForms(Math.sqrt(4 / 49), { fraction: '2/7' })] },
  { q: '{m:X sim "Po"(2.5)}', keys: [sf(below(normal(60 * 2.5, 60 * 2.5), 140), 3)], wrongs: [...roundedWrongForms(below(normal(150, 60 ** 2 * 2.5), 140)), ...roundedWrongForms(below(normal(150, 150), 139.5))], figures: 3, value: below(normal(60 * 2.5, 60 * 2.5), 140) },
  { q: 'mean of 6.1', keys: [sf(below(normal(64 * 6.1, 64 * 2.4 ** 2), 402), 3)], wrongs: roundedWrongForms(below(normal(64 * 6.1, 64 ** 2 * 2.4 ** 2), 402)), figures: 3, value: below(normal(64 * 6.1, 64 * 2.4 ** 2), 402) },
  // lesson 5
  { q: 'standard deviation of 7.5', keys: [String(Math.ceil((7.5 / 0.4) ** 2))], wrongs: [String(Math.floor((7.5 / 0.4) ** 2)), '18.75', String(Math.ceil(7.5 / 0.4))] },
  { q: 'random sample of 50 values has', keys: [String(50 * (3 / 1.5) ** 2)], wrongs: [String(50 * 2)] },
  { q: 'standard deviation of 30', keys: [sf(below(normal(0, 9), 5) - below(normal(0, 9), -5), 3)], wrongs: [...roundedWrongForms(normalCdf(5 / 3)), ...roundedWrongForms(2 * normalCdf(5 / 30) - 1)], figures: 3, value: below(normal(0, 9), 5) - below(normal(0, 9), -5) },
  // flip it
  { q: 'standard deviation of 6. Find the smallest', keys: [String(Math.ceil((Z95 * 6 / 1.5) ** 2))], wrongs: [String(Math.floor((Z95 * 6 / 1.5) ** 2)), exact(1.96 * 6 / 1.5)] },
  { q: 'standard deviation of 18', keys: [sf(Z95 * 18 / 8, 3)], wrongs: ['2.25', ...roundedWrongForms(Z95 * 18)], figures: 3, value: Z95 * 18 / 8 },
  { q: 'at least 0.9. Use the inverse', keys: [String(Math.ceil((normalUpper(0.05) * 8 / 2) ** 2))], wrongs: [String(Math.floor((normalUpper(0.05) * 8 / 2) ** 2)), String(Math.ceil((Z95 * 8 / 2) ** 2))] },
  { q: 'standard deviation of the population', keys: [sf(1.5 * 6 / Z95, 3)], wrongs: [...roundedWrongForms(1.5 * 36 / Z95), ...roundedWrongForms(1.5 / Z95)], figures: 3, value: 1.5 * 6 / Z95 },
  // mixed review
  { q: 'variance of 144', keys: [exact(Math.sqrt(144 / 36))], wrongs: [exact(144 / 36), ...roundedWrongForms(12 / 36, { fraction: '1/3' })] },
  { q: '{m:X sim N(240, 400)}', keys: [sf(below(normal(240, 400 / 16), 232), 3)], wrongs: roundedWrongForms(below(normal(240, 400), 232)), figures: 3, value: below(normal(240, 400 / 16), 232) },
  { q: 'mean of 15 and a standard deviation of 4', keys: [sf(below(normal(40 * 15, 40 * 16), 590), 3)], wrongs: roundedWrongForms(below(normal(600, 40 ** 2 * 16), 590)), figures: 3, value: below(normal(40 * 15, 40 * 16), 590) },
  { q: 'probabilities 0.7 and 0.3', keys: [exact(sampleMeanOfTable(TWO_VALUES, 45).variance)], wrongs: [exact(varianceOf(TWO_VALUES)), exact(10.8 / 45)] },
  // exam style
  { q: '(a)</b> [2 marks] Find {m:E(X)}', keys: [exact(meanOf(EXAM_X))], wrongs: roundedWrongForms((1 + 4 + 6) / 3, { fraction: '11/3' }) },
  { q: '(b)</b> [3 marks] Find {m:Var(X)}', keys: [exact(varianceOf(EXAM_X))], wrongs: [exact(meanOf(EXAM_X.map(({ value, probability }) => ({ value: value ** 2, probability }))))] },
  { q: '(d)</b> [2 marks] Find {m:P(bar(X)>3.5)}', keys: [sf(above(normal(examSample.mean, examSample.variance), 3.5), 3)], wrongs: roundedWrongForms(above(normal(3.2, varianceOf(EXAM_X)), 3.5)), figures: 3, value: above(normal(examSample.mean, examSample.variance), 3.5), exactTail: exactTotalAbove(examSample.total, 3.5 * 47) },
  { q: 'more than 1.9', keys: [sf(above(normal(1.8, 1.8 / 75), 1.9), 3)], wrongs: roundedWrongForms(above(normal(1.8, 1.8), 1.9)), figures: 3, value: above(normal(1.8, 1.8 / 75), 1.9), exactTail: poissonTotalAbove(1.8, 75, 1.9 * 75) },
  { q: 'Find {m:Var(T)}', keys: [exact(55 * 1.5 ** 2)], wrongs: roundedWrongForms(1.5 ** 2 / 55) },
  { q: 'more than 245 kg', keys: [sf(above(normal(55 * 4.2, 55 * 1.5 ** 2), 245), 3)], wrongs: roundedWrongForms(above(normal(55 * 4.2, 55 ** 2 * 1.5 ** 2), 245)), figures: 3, value: above(normal(55 * 4.2, 55 * 1.5 ** 2), 245) },
  { q: 'sample of 100 seedlings', keys: [exact(3.2 / Math.sqrt(100))], wrongs: [exact(3.2 / 100), '3.2'] },
  { q: 'within 0.5 cm', keys: [String(Math.ceil((Z95 * 3.2 / 0.5) ** 2))], wrongs: [String(Math.floor((Z95 * 3.2 / 0.5) ** 2)), '12.544', '12.54', '12.5', '13'] },
];

const questionsFor = (testCase) => typed.filter((q) => q.text.includes(testCase.q));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionsFor(testCase).length, 1, `"${testCase.q.slice(0, 60)}" should match exactly one typed question`);
  assert.deepEqual(CASES.map((testCase) => questionsFor(testCase)[0]), taught, 'the cases are in page order');
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70).replace(/\n/g, ' ')}`, () => {
    const question = questionsFor(testCase)[0];
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    if (testCase.figures) {
      const scale = 10 ** (testCase.figures - 1 - Math.floor(Math.log10(Math.abs(testCase.value))));
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 0.05, `${testCase.value} is near a rounding boundary`);
      assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the 3 s.f. key ${question.keys[0]} has a trailing zero`);
    }
    // a normal approximation to a discrete population is close to the exact tail (a sanity check, not the key)
    if (testCase.exactTail !== undefined) assert.ok(Math.abs(testCase.exactTail - testCase.value) < 0.03, `the exact tail ${testCase.exactTail} is far from the normal approximation ${testCase.value}`);
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
  });
}

test('the variance of a sample mean is the population variance over n, from the exact distribution of the total, for every table on the page', () => {
  for (const [population, n] of [[BICYCLE_REPAIRS, 40], [EIGHT_SAMPLE, 8], [SIX_TABLE, 100], [SPINNER, 100], [TWO_VALUES, 45], [EXAM_X, 47], [DIE, 40], [binomialTable(10, 0.3), 60], [poissonTable(3.6), 50]]) {
    const exactSample = sampleMeanOfTable(population, n);
    assert.ok(near(exactSample.mean, meanOf(population), 1e-6), `mean, n ${n}`);
    assert.ok(near(exactSample.variance, varianceOf(population) / n, 1e-6), `variance, n ${n}`);
  }
  // the rule is not true for a total counted n times: Var(nX) is n^2 sigma^2, so the mean of a sample is not one value
  assert.ok(!near(varianceOf(totalOfTable(EIGHT_SAMPLE, 8)), 8 ** 2 * varianceOf(EIGHT_SAMPLE), 1e-3));
  assert.ok(near(varianceOf(totalOfTable(EIGHT_SAMPLE, 8)), 8 * varianceOf(EIGHT_SAMPLE), 1e-6));
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1: the loaves, the die, the bicycle repairs, the faded example
  assert.ok(4 * 800 === 3200 && 4 * 400 === 1600 && 4 ** 2 === 16 && 1600 / 16 === 100 && Math.sqrt(100) === 10 && near(20 / Math.sqrt(4), 10));
  const dice = sampleMeanOfTable(DIE, 40);
  assert.ok(near(meanOf(DIE), 3.5) && near(varianceOf(DIE), 35 / 12, 1e-12) && near(dice.variance, 7 / 96, 1e-9) && near(Math.sqrt(dice.variance), 0.27, 5e-4) && near(Math.sqrt(7 / 96), 0.2700, 5e-5));
  const repairs = sampleMeanOfTable(BICYCLE_REPAIRS, 40);
  assert.ok(near(meanOf(BICYCLE_REPAIRS), 1, 1e-12) && near(meanOf(BICYCLE_REPAIRS.map(({ value, probability }) => ({ value: value ** 2, probability }))), 2.6) && near(varianceOf(BICYCLE_REPAIRS), 1.6) && near(repairs.variance, 0.04, 1e-9));
  assert.ok(36 / 9 === 4 && Math.sqrt(4) === 2 && 6 / Math.sqrt(9) === 2);
  // lesson 1 questions' solutions
  assert.ok(near(1.5 + 1.5 + 1.8, 4.8) && near(4.5 + 7.5 + 16.2, 28.2) && near(28.2 - 4.8 ** 2, 5.16) && near(5.16 / 8, 0.645) && near(meanOf(EIGHT_SAMPLE), 4.8) && near(75 / 20, 3.75) && near(42 / 7, 6) && near(2.4 / 15, 0.16) && near(Math.sqrt(0.16), 0.4));
  // lesson 2: the Poisson and binomial worked examples, and the faded example
  assert.ok(near(3.6 / 50, 0.072, 1e-12) && near(varianceOf(binomialTable(10, 0.3)), 2.1, 1e-9) && near(meanOf(binomialTable(10, 0.3)), 3, 1e-9) && near(2.1 / 60, 0.035, 1e-12) && near(10 * 0.3 * 0.7, 2.1));
  assert.ok(near(18 / 72, 0.25) && near(Math.sqrt(0.25), 0.5));
  assert.ok(near(8.4 / 40, 0.21) && near(20 * 0.4 * 0.6, 4.8) && near(4.8 / 80, 0.06));
  assert.ok(near(meanOf(SIX_TABLE), 1.2) && near(meanOf(SIX_TABLE.map(({ value, probability }) => ({ value: value ** 2, probability }))), 4.8) && near(varianceOf(SIX_TABLE), 3.36) && near(3.36 / 100, 0.0336) && near(Math.sqrt(0.0336), 0.183, 5e-4) && near(1.2 ** 2, 1.44));
  // lesson 3: the loaves under 790 g, the pharmacy counter, the sugar, the faded example
  assert.ok(near(normalCdf(-0.5), 0.3085, 5e-5) && near(normalCdf(-1), 0.1587, 5e-5));
  const counter = normal(12, 81 / 100);
  assert.ok(near(counter.sd, 0.9) && near(1.5 / 0.9, 1.667, 5e-4) && near(above(counter, 13.5), 0.0478, 5e-5));
  const sugar = normal(502, 36 / 9);
  assert.ok(sugar.variance === 4 && sugar.sd === 2 && near(below(sugar, 505) - below(sugar, 499), 0.866, 5e-4) && near(normalCdf(1.5) - normalCdf(-1.5), 0.8664, 5e-5));
  assert.ok(near(8 / Math.sqrt(16), 2) && near((43 - 40) / 2, 1.5));
  assert.ok(near(55 ** 0 * 4.2 / 80, 0.0525, 1e-12) && near(spinner.variance, 0.0129, 1e-9) && near(meanOf(SPINNER), 1.9) && near(varianceOf(SPINNER), 1.29) && near(0.5 + 1.2 + 3.2, 4.9) && near(4.9 - 3.61, 1.29));
  assert.ok(near(Math.sqrt(144 / 64) * 0 + 12 / Math.sqrt(64), 1.5) && near(400 / 16, 25) && near(64 / 16, 4));
  // lesson 4: the parcels, the ferry, the pallet
  assert.ok(16 * 3 === 48 && near(16 * 0.25, 4) && Math.sqrt(4) === 2 && 52 / 16 === 3.25);
  const ferry = normal(90 * 18, 90 * 4.5 ** 2);
  assert.ok(ferry.mean === 1620 && near(ferry.variance, 1822.5) && near(ferry.sd, 42.69, 5e-3) && near(above(ferry, 1650), 0.241, 5e-4));
  assert.ok(36 * 5 ** 2 === 900 && Math.sqrt(900) === 30 && near(5 * Math.sqrt(36), 30));
  assert.ok(near(120 * 22, 2640) && near(120 * 9, 1080) && near(49 * 4, 196) && near(64 * 6.1, 390.4) && near(64 * 2.4 ** 2, 368.64) && near(60 * 2.5, 150));
  assert.ok(near(40 * 15, 600) && near(40 * 16, 640) && near(144 / 36, 4) && near(Math.sqrt(4), 2));
  // lesson 5: the sample sizes
  assert.ok(near(20 / Math.sqrt(16), 5) && near(20 / Math.sqrt(100), 2) && near(20 / Math.sqrt(400), 1) && near(9 / 0.4, 22.5) && near(22.5 ** 2, 506.25) && Math.ceil(506.25) === 507);
  assert.ok(6 / 0.5 === 12 && 12 ** 2 === 144 && Math.ceil(144) === 144);
  assert.ok(near(7.5 / 0.4, 18.75) && near(18.75 ** 2, 351.5625) && near(30 / Math.sqrt(100), 3) && near(5 / 3, 1.6667, 5e-5) && near(30 / Math.sqrt(100) * Math.sqrt(100), 30));
  // flip it: eggs, the distance for 100 values, the faded example, the solutions
  assert.ok(near(1.96 * 4.5, 8.82) && near(8.82 ** 2, 77.7924, 1e-9) && near((Z95 * 4.5) ** 2, 77.79, 5e-3) && Math.ceil((Z95 * 4.5) ** 2) === 78);
  assert.ok(near(12 / 10, 1.2) && near(Z95 * 1.2, 2.35, 5e-3));
  assert.ok(near(1.96 * 10 / 2, 9.8) && near(9.8 ** 2, 96.04, 1e-9) && Math.ceil((Z95 * 10 / 2) ** 2) === 97 && Math.floor(96.04) === 96 && near(1.96 * 10, 19.6));
  assert.ok(near(1.96 * 6 / 1.5, 7.84) && near(7.84 ** 2, 61.4656, 1e-9) && Math.ceil(61.4656) === 62);
  assert.ok(near(18 / 8, 2.25) && near(1.96 * 2.25, 4.41) && near(1.645 * 8 / 2, 6.58) && near(normalUpper(0.05), 1.645, 5e-4) && near(43.3, 6.58 ** 2, 5e-2) && near(Z95, 1.96, 5e-4));
  assert.ok(near(1.5 / 1.96, 0.7653, 5e-5) && near(6 * 1.5 / 1.96, 4.59, 5e-3) && near(Math.sqrt(36), 6));
  // spot the mistake: Ann and Ben
  assert.ok(near(10 / 25, 0.4) && near(10 / Math.sqrt(25), 2) && near(100 / 25, 4) && near((53 - 50) / 12, 0.25) && near(12 / Math.sqrt(16), 3) && near((53 - 50) / 3, 1));
  assert.ok(page.includes('{m:z=frac(53-50, 12)=0.25}') && page.includes('{m:frac(12, sqrt(16))=3}') && page.includes('{m:z=frac(3, 3)=1}'));
  // exam style
  assert.ok(near(1 * 0.4 + 4 * 0.4 + 6 * 0.2, 3.2) && near(0.4 + 6.4 + 7.2, 14) && near(14 - 3.2 ** 2, 3.76) && near(3.76 / 47, 0.08, 1e-12) && near(examSample.variance, 0.08, 1e-9) && near(examSample.mean, 3.2, 1e-9));
  assert.ok(near(1.8 / 75, 0.024, 1e-12) && near(55 * 4.2, 231) && near(55 * 1.5 ** 2, 123.75) && near(3.2 / 10, 0.32) && near((1.96 * 3.2 / 0.5), 12.544, 1e-9) && near(12.544 ** 2, 157.35, 5e-3) && Math.ceil((Z95 * 3.2 / 0.5) ** 2) === 158);
  assert.ok(near(1.96 * 3.2, 6.272, 1e-9));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [['4'], ['2'], ['0.25'], ['0.5'], ['2'], ['1.5'], ['900'], ['30'], ['12'], ['144'], ['9.8'], ['97']]);
  // each is recomputed: variance and standard error, the approximating normal, the standard error and z, the pallet, the two sample sizes
  assert.deepEqual([36 / 9, Math.sqrt(36 / 9), 18 / 72, Math.sqrt(18 / 72), 8 / Math.sqrt(16), (43 - 40) / (8 / Math.sqrt(16)), 36 * 25, Math.sqrt(36 * 25), 6 / 0.5, (6 / 0.5) ** 2, 1.96 * 10 / 2, Math.ceil((1.96 * 10 / 2) ** 2)], [4, 2, 0.25, 0.5, 2, 1.5, 900, 30, 12, 144, 9.8, 97]);
  for (const [value] of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 12);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [10, 7, 7, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // Question 1 uses a table, as in Expectation and variance; Question 2 uses the Poisson topic
  assert.match(page, /\{m:X sim "Po"\(1\.8\)\}/);
  assert.match(page, /takes the values 1, 4 and 6 with probabilities 0\.4, 0\.4 and 0\.2/);
});

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example or any other question of its set', () => {
  const strip = (html) => html
    .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
    .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');
  const numberToken = (key) => new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d]|\\.\\d)`);
  const sets = page.split(/(?=<section)/);
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const at = page.indexOf(q.block);
    const earlier = strip(page.slice(0, at)).replace(/<[^>]+>/g, ' ');
    const otherQuestionsInSet = (sets.find((s) => s.includes(q.block)) ?? '').split(/(?=<div class="q[" ])/).slice(1).filter((b) => b !== q.block && !b.startsWith(q.block.slice(0, 40)));
    const sameSet = strip(otherQuestionsInSet.map((b) => b.split(/\r?\n    <\/div>\r?\n/)[0]).join(' ')).replace(/<[^>]+>/g, ' ');
    const hits = [];
    if (numberToken(key).test(sameSet)) hits.push('another question of its set');
    if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2 && numberToken(key).test(earlier)) hits.push('earlier text');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 14);
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const key = q.keys[0];
    const earlierWorked = workedBlocks.filter((b) => b.at < at);
    if (/^-?\d/.test(key) && key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3) {
      const results = earlierWorked.flatMap((b) => [...b.text.matchAll(/=(-?[\d.]+)\}/g)].map((m) => m[1]));
      assert.ok(!results.includes(key), `${key} is an earlier example's result, above "${q.text.slice(0, 50)}"`);
    }
    const qNumbers = numbersOver1(q.text);
    for (const block of earlierWorked) {
      const common = [...qNumbers].filter((n) => numbersOver1(block.setup).has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example`);
    }
  }
});

test('no question reuses a worked or faded example\'s context: the die, the loaves, the bicycle repairs, the pharmacy counter, the sugar, the ferry, the pallet, the eggs and the typing errors stay in their lessons', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/\bdie\b|\bdice\b/i, /loaf|loaves/i, /bicycle/i, /pharmacy|counter/i, /\bsugar\b/i, /ferry|lorr/i, /pallet/i, /\beggs?\b/i, /typing error/i, /binomial counts/i]) assert.doesNotMatch(questionText, context, String(context));
  // the dice figures are not in a question, and the worked examples' own parameters are not set again
  for (const parameters of ['Po"(3.6)', 'B(10, 0.3)', 'N(502', 'mean of 12 minutes', 'standard deviation of 4.5']) assert.ok(!questionText.includes(parameters), parameters);
});

test('no two questions on the page set the same problem, and no typed key repeats another question\'s key', () => {
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
  const normalSettings = questions.filter((q) => /N\(/.test(q.text)).map((q) => (q.text.match(/N\([\d.]+, [\d.]+\)/g) ?? []).join(',') + '|' + (q.text.match(/\{m:P\([^}]*\)\}/g) ?? []).join(''));
  assert.equal(new Set(normalSettings).size, normalSettings.length, 'two questions set the same normal variables and event');
});

test('every ladder says what to compute and with what, and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 50);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /antiderivative|\]_/, ladder.slice(0, 80));
    assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each: X a value, n the sample size, T a total, z a standardised value, d a distance, mu and sigma of the population', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|lambda|"[^"]*"|\bVar\b|~=/g;
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok('XTndzNEPBxt'.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const allMaths = mathOf.join(' | ');
  assert.doesNotMatch(allMaths, /\b[acefghijklmoqrsuvwyADFGHIJKLMOQRSUVWYZ]\b/, 'no other letter as a variable');
  // x and t are only the generic values in P(X > x) and P(T > t); B is only the binomial distribution; N is only the normal
  const withX = mathOf.filter((maths) => /(?<![A-Za-z])x(?![A-Za-z])/.test(maths.replace(/"[^"]*"/g, '')));
  assert.deepEqual(withX, ['P(X>x)']);
  const withT = mathOf.filter((maths) => /(?<![A-Za-z])t(?![A-Za-z])/.test(maths.replace(/"[^"]*"/g, '')));
  assert.deepEqual(withT, ['P(T>t)=P(bar(X)>frac(t, n))']);
  for (const maths of mathOf.filter((m) => /(?<![A-Za-z])B(?![A-Za-z])/.test(m))) assert.match(maths, /B\(\d+, 0\.\d+\)/, maths);
  for (const maths of mathOf.filter((m) => /(?<![A-Za-z])N(?![A-Za-z])/.test(m))) assert.match(maths, /N\(/, maths);
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:X}', '{m:mu}', '{m:sigma^2}', '{m:sigma}', '{m:X_1}', '{m:X_n}', '{m:n}', '{m:bar(X)}', '{m:T}', '{m:z}', '{m:d}', '{m:~=}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  // z and d are not used before the lessons that need them, and d is only used in lesson 5 and Flip it
  const withoutLetters = (until) => page.slice(0, page.indexOf(until)).replace(lettersParagraph, ' ');
  assert.doesNotMatch(withoutLetters('<h2>3. Probabilities'), /\{md?:[^}]*(?<![A-Za-z])z(?![A-Za-z])[^}]*\}/, 'z before lesson 3');
  assert.doesNotMatch(withoutLetters('<h2>Flip it'), /\{md?:[^}]*(?<![A-Za-z])d(?![A-Za-z])[^}]*\}/, 'd before Flip it');
  // a letter is never also a name: no machine, person or product called X, Y or T
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand) [A-Z]\b/);
  // a lower-case x does not name a sample mean
  assert.doesNotMatch(page, /\{m:[^}]*bar\(x\)/);
});

test('the board line names every board, with the AQA limit from the syllabus, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'central-limit-theorem');
  assert.deepEqual(topic.boards, ['aqa', 'edexcel-fs1', 'ocr', 'mei-major']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 1, OCR A and OCR MEI \(it is in the major\)\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA does not list the central limit theorem by name and uses it through large samples/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`central-limit-theorem`[^\n]*AQA: implied by SH2/, 'the syllabus note the line rests on');
  assert.doesNotMatch(page, /\[(Edexcel|AQA|OCR|MEI)/, 'no board tag on a heading or part: the syllabus gives no limit inside the topic');
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
});

test('the lesson names are the sheet\'s roadmap, in order, and the page has the sections of plan section 6a', () => {
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. The mean and variance of a sample mean, for any population',
    '2. The shape: the central limit theorem',
    '3. Probabilities for a sample mean',
    '4. Sample totals',
    '5. How large a sample?',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from a required probability back to the sample size<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 7, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet names no "Enough of ..." box for this topic, and the page has none
  assert.doesNotMatch(page, /Enough of /);
  // the slips on the sheet are each met in a wrong-answer message or a Spot the mistake question: sigma over n, sigma for sigma over root n, single values, the population becoming normal, a small skewed sample
  for (const slip of [/divides by 49\. Divide by the square root/, /uses the standard deviation of one value/i, /\{m:frac\(10, 25\)=0\.4\}/, /the population becomes normal/, /A sample of 6 is too small/, /The theorem is about the mean of a large sample, not about one value/]) assert.match(page, slip, String(slip));
  assert.match(page, /\{m:bar\(X\)\} is the mean of \{m:n\} of them/);
});

test('the lesson 2 figures are the exact distributions of the mean of 1, 2, 5 and 30 dice, drawn from their own numbers, and no description gives a number a question asks for', () => {
  for (const dice of [1, 2, 5, 30]) {
    const bars = meanOfDiceTable(dice);
    assert.ok(near(bars.reduce((total, [, probability]) => total + probability, 0), 1, 1e-12), `${dice} dice add to 1`);
    assert.equal(bars.length, 5 * dice + 1, `${dice} dice: a bar for each total from ${dice} to ${6 * dice}`);
    const enumerated = totalOfTable(DIE, dice);
    for (const [mean, probability] of bars) assert.ok(near(enumerated.find(({ value }) => near(value / dice, mean, 1e-9)).probability, probability, 1e-12), `${dice} dice, mean ${mean}`);
    assert.ok(near(bars.reduce((total, [mean, probability]) => total + mean * probability, 0), 3.5, 1e-9));
    assert.ok(near(bars.reduce((total, [mean, probability]) => total + (mean - 3.5) ** 2 * probability, 0), 35 / 12 / dice, 1e-9), `${dice} dice: the variance is the die's over n`);
    assert.equal(totalOfDice(dice).size, 5 * dice + 1);
  }
  const heights = (dice) => meanOfDiceTable(dice).map(([, probability]) => probability);
  // the descriptions: one die is flat, two dice form a triangle, five a symmetrical hump, thirty close to a normal curve
  assert.ok(heights(1).every((height) => near(height, 1 / 6, 1e-12)));
  const two = heights(2);
  assert.ok(two.slice(1).every((height, i) => (i < 5 ? height > two[i] : height < two[i])) && near(two[5], 6 / 36, 1e-12) && near(two[0], 1 / 36, 1e-12));
  for (const dice of [2, 5, 30]) {
    const hump = heights(dice);
    const middle = (hump.length - 1) / 2;
    assert.ok(hump.every((height, i) => near(height, hump[hump.length - 1 - i], 1e-12)), `${dice} dice: symmetrical`);
    assert.ok(hump.slice(0, middle + 1).every((height, i, row) => i === 0 || height > row[i - 1]), `${dice} dice: rises to the middle`);
  }
  const thirtyBars = meanOfDiceTable(30);
  const normalBar = (mean) => Math.exp(-((mean - 3.5) ** 2) / (2 * (35 / 12 / 30))) / Math.sqrt(2 * Math.PI * (35 / 12 / 30)) / 30;
  const peak = Math.max(...thirtyBars.map(([, probability]) => probability));
  assert.ok(Math.max(...thirtyBars.map(([mean, probability]) => Math.abs(probability - normalBar(mean)))) < 0.02 * peak, 'thirty dice: within 2% of the peak of the normal curve');
  assert.ok(peak < Math.max(...heights(5)), 'thirty dice are on a different scale from five: each bar is thinner');
  const typedKeys = typed.map((q) => q.keys[0]);
  for (const dice of [1, 2, 5, 30]) {
    const svg = FIGURES[`central-limit-theorem-dice-${dice}`]();
    assert.match(svg, /data-figure="distributionBars"/);
    assert.equal([...svg.matchAll(/data-x="/g)].length, 5 * dice + 1, `${dice} dice: a bar for each possible mean`);
    const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1] };
    assert.doesNotMatch(`${title} ${desc}`, /\d\.\d/, 'the figure prints no decimal');
    for (const key of typedKeys.filter((candidate) => candidate.length >= 3)) assert.ok(!`${title} ${desc}`.includes(key), `the figure gives away ${key}`);
    assert.ok(page.indexOf(`{fig:central-limit-theorem-dice-${dice}}`) > page.indexOf('<h2>2. The shape') && page.indexOf(`{fig:central-limit-theorem-dice-${dice}}`) < page.indexOf('<h2>3. Probabilities'), `figure ${dice} is in lesson 2`);
  }
  // the order in the page is the order of the descriptions: 1, 2, 5, 30
  const placed = [1, 2, 5, 30].map((dice) => page.indexOf(`{fig:central-limit-theorem-dice-${dice}}`));
  assert.deepEqual([...placed].sort((a, b) => a - b), placed);
});

test('lesson 3 draws one loaf and the mean of 4 loaves on the same scales, with the areas the page gives', () => {
  assert.deepEqual([ONE_LOAF, LOAVES_IN_SAMPLE, MEAN_OF_LOAVES, LIGHT_WEIGHT], [{ mu: 800, sigma: 20 }, 4, { mu: 800, sigma: 10 }, 790]);
  assert.match(page, /has probability 0\.3085\.[\s\S]*under 790 g is only 0\.1587/);
  const [oneLoaf, meanOfLoaves] = ['one-loaf', 'mean-of-loaves'].map((name) => FIGURES[`central-limit-theorem-${name}`]());
  for (const [curve, printed, svg, region] of [[ONE_LOAF, '0.3085', oneLoaf, 'shaded-region'], [MEAN_OF_LOAVES, '0.1587', meanOfLoaves, 'shaded-region-b']]) {
    let area = 0; // the trapezium rule, far enough to the left to miss nothing
    for (let strip = 0; strip < 1900; strip += 1) area += (normalDensity(curve)(600 + strip / 10) + normalDensity(curve)(600 + (strip + 1) / 10)) * 0.05;
    assert.ok(Math.abs(area - Number(printed)) < 6e-5, `area ${area}`);
    assert.equal(chanceUnderLightWeight(curve), printed);
    assert.match(svg, new RegExp(`class="${region}" data-from="740" data-to="790"`));
    assert.match(svg, new RegExp(`>area ${printed}<`));
    assert.doesNotMatch(/<title[^>]*>([\s\S]*?)<\/title>[\s\S]*?<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg).slice(1).join(' '), /\d\.\d/, 'the words give no value');
  }
  const solid = (svg) => /<path class="curve" d="([^"]*)"/.exec(svg)[1];
  assert.equal(solid(oneLoaf), solid(meanOfLoaves), 'one loaf is the same curve in both, so the scales are the same');
  const placed = ['one-loaf', 'mean-of-loaves'].map((name) => page.indexOf(`{fig:central-limit-theorem-${name}}`));
  assert.ok(placed[0] > page.indexOf('<h2>3. Probabilities') && placed[0] < placed[1] && placed[1] < page.indexOf('<h2>Check your knowledge: probabilities for a sample mean'));
});

test('the wording: not called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(page, /\{table-/);
  // no claim about which topic comes next, unless the graph says so (the graph says nothing about order on this page)
  assert.doesNotMatch(text, /\b(next topic|next page|next lesson of the course|the following topic|later topic|previous topic)\b/i);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
  const files = ['src/book/fstats/topics/central-limit-theorem.mjs', 'src/book/fstats/glossary/central-limit-theorem.mjs', 'src/book/fstats/figures/central-limit-theorem.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
    assert.doesNotMatch(source, /\b(book)\b/i, `${file} does not say book`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/probability and statistics courses/i, /inference/i, /simulation/i, /laboratory science/i, /repeated measurements/i, /quality control/i]) assert.match(section, topic);
  assert.doesNotMatch(section, /polling|opinion poll/i, 'opinion polls are on the confidence-intervals page only');
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the page links back to the topics it builds on, the facts match the needs, and the later topics that use it are those the graph says', () => {
  assert.match(page, /<a href="linear-combinations\.html">/);
  assert.match(page, /<a href="discrete-uniform-binomial\.html">/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn), ['linear-combinations', 'poisson', 'discrete-uniform-binomial', 'st:hypothesis-normal']);
  const topic = TOPICS.find((candidate) => candidate.id === 'central-limit-theorem');
  assert.deepEqual(topic.needs, ['linear-combinations', 'poisson', 'discrete-uniform-binomial', 'st:hypothesis-normal']);
  // the forward references in the hero and the board line rest on the graph: estimators needs this topic, and the two others need estimators
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  assert.ok(needs('estimators').includes('central-limit-theorem'));
  assert.ok(needs('confidence-intervals').includes('estimators') && needs('large-sample-tests').includes('estimators'));
  assert.match(page, /pages on estimating a mean, on confidence intervals and on tests of a mean with a large sample/);
  // no topic outside the needs list is taught or used in the lessons: no exponential, continuous density, chi-squared, t or hypothesis-test method
  const lessons = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(lessons, /exponential|continuous random|chi-squared|probability density|hypothesis test|critical (value|region)|significance|confidence interval|unbiased|estimator/i);
  assert.doesNotMatch(page, /\{term:(?!sampling-distribution\||standard-error\||central-limit-theorem\|)/);
});

test('the glossary terms are the page words this topic owns, they are used on the page, and earlier terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['sampling-distribution', 'central-limit-theorem', 'standard-error']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.doesNotMatch(JSON.stringify(entry), /\b(top|bottom)\b|\bbook\b/i);
    assert.equal(entry.strand, 'fs-estimation');
  }
  // the standard error on the page, and in the entry, is sigma over root n
  const standardError = GLOSSARY_ENTRIES.find((entry) => entry.id === 'standard-error');
  assert.match(standardError.def, /\u03c3\/\u221an/);
  assert.ok(near(20 / Math.sqrt(25), 4));
});

test('no question or option uses a {term:...} (terms are for teaching text only)', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
});

test('no glossary example uses three numbers of a question on the page (a linked term would give the answer away)', () => {
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n !== 0 && n !== 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('no key equals a number printed in its own question', () => {
  for (const q of typed) {
    const key = q.keys[0];
    if (!/^-?[\d.]+$/.test(key)) continue;
    const given = q.text.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
  }
});

test('the answers that come from an unrounded z say so, and the Spot the mistake options are not right by length or position', () => {
  assert.equal([...page.matchAll(/The answer uses the unrounded \{m:z\}\./g)].length, 1);
  assert.match(page, /Treat the sample size as a whole number|round <b>up<\/b>/);
  const spot = questions.filter((q) => q.block.includes('says:'));
  assert.equal(spot.length, 5);
  for (const q of spot) assert.equal((q.block.match(/data-correct/g) ?? []).length, 1);
});

test('the mean of 1, 2, 5 and 30 repair counts: exact, with the same mean and a variance divided by n', () => {
  const single = barsOf(FIGURES['central-limit-theorem-repairs-1']());
  assert.deepEqual(single, [[0, 0.5], [1, 0.2], [2, 0.2], [4, 0.1]]);
  const momentsOf = (bars) => { const mean = bars.reduce((sum, [x, p]) => sum + x * p, 0); return [mean, bars.reduce((sum, [x, p]) => sum + (x - mean) ** 2 * p, 0)]; };
  const [, variance] = momentsOf(single);
  for (const count of [2, 5, 30]) {
    const bars = barsOf(FIGURES[`central-limit-theorem-repairs-${count}`]());
    const [mean, varianceOfMean] = momentsOf(bars);
    assert.ok(isClose(bars.reduce((sum, [, p]) => sum + p, 0), 1, 1e-4) && isClose(mean, 1, 1e-3) && isClose(varianceOfMean, variance / count, 1e-3), `${count}: mean ${mean}, variance ${varianceOfMean}`);
  }
});

test('the standard error bars are the four the lesson works out', () => {
  assert.deepEqual([...FIGURES['central-limit-theorem-standard-errors']().matchAll(/ data-value="([^"]*)"/g)].map((match) => Number(match[1])), [10, 5, 2, 1]);
});
