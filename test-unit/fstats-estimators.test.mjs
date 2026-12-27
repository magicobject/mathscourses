// The estimating a mean and a variance topic page (src/pages/courses/further-statistics/estimators.html): every answer key,
// wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. Unbiasedness is
// checked by listing every possible sample of a small population (all ordered samples with replacement, each equally likely)
// and averaging, not by the rule the page teaches: the token estimators, the nine samples of size 2, the divisor-n estimator
// for samples of size 2, 3 and 4, and every linear estimator on the page. A sample variance is found from the list of data with
// divisor n - 1 and, separately, from the two totals. The normal cumulative distribution function is the engine's
// (scripts/fstats-distributions.mjs). The checks of docs/course-lessons.md that bite hardest on this page are made: no key
// printed before it is asked, no evaluated number in a ladder, one meaning per letter, one mark-scheme line per mark, keys
// and blanks away from a rounding boundary and with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, estimatorTable, meanOfPair, largerOfPair, POPULATION_MEAN } from '../src/book/fstats/figures/estimators.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/estimators.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/estimators.mjs';
import { GLOSSARY_ENTRIES as CLT_GLOSSARY } from '../src/book/fstats/glossary/central-limit-theorem.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { normalCdf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'further-statistics', 'estimators.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
const mean = (values) => sum(values) / values.length;
/** The sum of squared deviations from the mean, by its definition. */
const sumOfSquaredDeviations = (values) => sum(values.map((value) => (value - mean(values)) ** 2));
/** The unbiased estimate of the variance of a list of data: divisor n - 1. */
const unbiasedVariance = (values) => sumOfSquaredDeviations(values) / (values.length - 1);
/** The same from the two totals, a different route. */
const unbiasedVarianceFromTotals = (count, total, totalOfSquares) => (totalOfSquares - total ** 2 / count) / (count - 1);
/** Every ordered sample of size n, with replacement, from the equally likely values. */
const allSamples = (values, n) => (n === 0 ? [[]] : allSamples(values, n - 1).flatMap((sample) => values.map((value) => [...sample, value])));
/** The mean of an estimator over every equally likely sample. */
const expectedValue = (values, n, estimator) => mean(allSamples(values, n).map(estimator));
const populationVariance = (values) => sumOfSquaredDeviations(values) / values.length;
const normalAbove = (m, variance, x) => 1 - normalCdf((x - m) / Math.sqrt(variance));

const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;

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

// ---- the populations on the page ---------------------------------------------------------------------------------
const TOKENS = [1, 2, 3, 4];
const THREE_VALUES = [1, 3, 8]; // lesson 3: mean 4, variance 26/3
const LINEAR_TEST_POPULATION = [1, 3, 8, 10]; // used to check E and Var of every linear estimator by listing all samples
/** E(T) and Var(T) of a linear estimator with these multipliers, found by listing every sample of the population. */
const linearEstimator = (multipliers) => {
  const values = LINEAR_TEST_POPULATION;
  const estimates = allSamples(values, multipliers.length).map((sample) => sum(sample.map((value, i) => multipliers[i] * value)));
  const centre = mean(estimates);
  return { expected: centre, variance: mean(estimates.map((estimate) => (estimate - centre) ** 2)), mu: mean(values), sigmaSquared: populationVariance(values) };
};
/** The bias of a linear estimator as a multiple of mu, and its variance as a multiple of sigma^2, from the listing. */
const biasMultiple = (multipliers) => { const { expected, mu } = linearEstimator(multipliers); return expected / mu - 1; };
const varianceMultiple = (multipliers) => { const { variance, sigmaSquared } = linearEstimator(multipliers); return variance / sigmaSquared; };

const PLUM_TOTALS = { count: 40, total: 1480, totalOfSquares: 58504 };
const PUZZLE_TIMES = [15, 21, 13, 16, 12, 18, 16, 17];
const BEEHIVES = [6, 9, 12, 7, 11];
const PENCILS = [3, 8, 4, 10, 5];
const plumVariance = unbiasedVarianceFromTotals(PLUM_TOTALS.count, PLUM_TOTALS.total, PLUM_TOTALS.totalOfSquares);
const standardError = (variance, count) => Math.sqrt(variance / count);

const CASES = [
  // warm-up and recap
  { q: 'standard deviation of 15', keys: [exact(15 / Math.sqrt(36))], wrongs: [...roundedWrongForms(15 / 36, { fraction: '5/12' }), '15'] },
  { q: 'Var(2X+3Y)', keys: [exact(2 ** 2 * 6 + 3 ** 2 * 10)], wrongs: [exact(2 * 6 + 3 * 10), exact(6 + 10)] },
  { q: 'total of 40 and a total of squares of 340', keys: [exact(340 / 8 - (40 / 8) ** 2)], wrongs: [exact(unbiasedVarianceFromTotals(8, 40, 340)), exact(340 / 8)] },
  { q: 'variance of 60', keys: [exact(60 / 12)], wrongs: [exact(60 * 12), ...roundedWrongForms(60 / 144, { fraction: '5/12' })] },
  { q: 'E(3X-2Y)', keys: [exact(3 * 7 - 2 * 4)], wrongs: [exact(3 * 7 + 2 * 4)] },
  // lesson 1
  { q: 'tomatoes', keys: [exact(mean([82, 91, 77, 85, 90, 79]))], wrongs: [exact(sum([82, 91, 77, 85, 90, 79]))] },
  { q: 'total of 1234', keys: [exact(1234 / 40)], wrongs: ['1234', exact(1234 * 40)] },
  // lesson 2
  { q: 'E(T)=8.4', keys: [exact(8.4 - 9)], wrongs: [exact(9 - 8.4), '8.4'] },
  { q: 'values 2 and 5', keys: [exact(expectedValue([2, 5], 2, ([a, b]) => Math.max(a, b)) - mean([2, 5]))], wrongs: [exact(expectedValue([2, 5], 2, ([a, b]) => Math.max(a, b))), exact(mean([2, 5]) - expectedValue([2, 5], 2, ([a, b]) => Math.max(a, b)))] },
  { q: 'E(T)=0.625 theta', keys: [exact(1 / 0.625)], wrongs: ['0.625', exact(1 - 0.625)] },
  // lesson 3
  { q: 'values from their mean is 84', keys: [exact(84 / 6)], wrongs: [exact(84 / 7)] },
  { q: 'variance of 5 values, found with divisor 5', keys: [exact(5 * 8.4 / 4)], wrongs: ['8.4', exact(4 * 8.4 / 5)] },
  { q: 'sigma^2=56', keys: [exact(expectedValueOfDivisorN(8) * 56)], wrongs: ['56', exact(8 / 7 * 56)] },
  { q: 'sigma^2=30', keys: [exact(-30 / 5)], wrongs: ['6', ...roundedWrongForms(-5 / 30, { fraction: '-1/6' })] },
  // lesson 4
  { q: 'pencils', keys: [exact(unbiasedVariance(PENCILS))], wrongs: [exact(populationVariance(PENCILS)), exact(sumOfSquaredDeviations(PENCILS))] },
  { q: 'total 216 and a total of squares of 2900', keys: [sf(unbiasedVarianceFromTotals(18, 216, 2900), 3)], wrongs: [...roundedWrongForms(308 / 18, { fraction: '154/9' }), '308'], figures: 3, value: unbiasedVarianceFromTotals(18, 216, 2900) },
  { q: 'key that divides by {m:n} gives 2.4', keys: [exact(9 / 8 * 2.4 ** 2)], wrongs: [exact(2.4 ** 2), '2.4'] },
  { q: 'mean 7 and a total of squares of 640', keys: [sf((640 - 12 * 7 ** 2) / 11, 3)], wrongs: [...roundedWrongForms(52 / 12, { fraction: '13/3' }), '52'], figures: 3, value: (640 - 12 * 7 ** 2) / 11 },
  // lesson 5
  { q: 'has {m:s^2=49}', keys: [exact(Math.sqrt(49 / 64))], wrongs: [...roundedWrongForms(7 / 64, { fraction: '7/64' }), '7'] },
  { q: 'total 130 and a total of squares of 1000', keys: [sf(standardError(unbiasedVarianceFromTotals(26, 130, 1000), 26), 3)], wrongs: [...roundedWrongForms(Math.sqrt(14)), ...roundedWrongForms(14 / 26, { fraction: '7/13' })], figures: 3, value: standardError(unbiasedVarianceFromTotals(26, 130, 1000), 26) },
  { q: 'from their mean is 176', keys: [sf(standardError(176 / 44, 45), 3)], wrongs: [...roundedWrongForms(standardError(176 / 45, 45)), ...roundedWrongForms(4 / 45, { fraction: '4/45' }), '2'], figures: 3, value: standardError(176 / 44, 45) },
  { q: 'estimated standard error of the mean of a random sample of 36 values is 0.45', keys: [exact(0.45 * Math.sqrt(36))], wrongs: [exact(0.45 * 36), exact(0.45 / 6)] },
  // lesson 6
  { q: 'T=frac(X_1+2X_2, 4)', keys: [exact(biasMultiple([1 / 4, 2 / 4]) * 20)], wrongs: [exact((1 + biasMultiple([1 / 4, 2 / 4])) * 20), exact(-biasMultiple([1 / 4, 2 / 4]) * 20)] },
  { q: 'T=kX_1+0.3X_2+0.5X_3', keys: [exact(1 - 0.3 - 0.5)], wrongs: [exact(1 - 0.3), exact(1 + 0.3 + 0.5)] },
  { q: 'T=0.1X_1+0.4X_2+0.5X_3', keys: [exact(varianceMultiple([0.1, 0.4, 0.5]) * 40)], wrongs: [exact(40), exact(0.1 ** 2 + 0.4 ** 2 + 0.5 ** 2)] },
  { q: 'E(T)=0.6 mu+3', keys: [exact(3 / (1 - 0.6))], wrongs: [exact(3 / 0.6), exact(-3 / (1 - 0.6))] },
  // flip it
  { q: 'mean 8 and {m:s^2=5.5}', keys: [exact(24 * 5.5 + 25 * 8 ** 2)], wrongs: [exact(25 * 5.5 + 25 * 8 ** 2), exact(24 * 5.5)] },
  { q: 'total 70 and {m:s^2=3.2}', keys: [exact(9 * 3.2 + 70 ** 2 / 10)], wrongs: [exact(10 * 3.2 + 70 ** 2 / 10), exact(9 * 3.2)] },
  { q: 'has {m:s^2=1.5}', keys: [String(75 / 1.5 + 1)], wrongs: [String(75 / 1.5)] },
  { q: 'mean 10 and {m:s=1.5}', keys: [exact(8 * 1.5 ** 2 + 9 * 10 ** 2)], wrongs: [exact(8 * 1.5 + 9 * 10 ** 2), exact(9 * 1.5 ** 2 + 9 * 10 ** 2)] },
  // mixed review
  { q: 'total 54 and a total of squares of 360', keys: [exact(unbiasedVarianceFromTotals(9, 54, 360))], wrongs: [exact(36 / 9), exact(36)] },
  { q: 'has {m:s^2=18}', keys: [exact(standardError(18, 32))], wrongs: [exact(18 / 32), ...roundedWrongForms(Math.sqrt(18))] },
  { q: 'the estimate of the population standard deviation', keys: [sf(Math.sqrt(60 / 6), 3)], wrongs: ['10', ...roundedWrongForms(Math.sqrt(60 / 7))], figures: 3, value: Math.sqrt(60 / 6) },
  { q: 'T=frac(2X_1+X_2, 5)', keys: [exact(biasMultiple([2 / 5, 1 / 5]) * 70)], wrongs: [exact((1 + biasMultiple([2 / 5, 1 / 5])) * 70), exact(-biasMultiple([2 / 5, 1 / 5]) * 70)] },
  // exam style
  { q: '(a)</b> [1 mark] Find an unbiased estimate of the population mean mass', keys: [exact(PLUM_TOTALS.total / PLUM_TOTALS.count)], wrongs: ['1480'] },
  { q: '(b)</b> [3 marks] Find an unbiased estimate of the population variance', keys: [exact(plumVariance)], wrongs: [exact(3744 / 40), '3744'] },
  { q: '(c)</b> [2 marks] Find the estimated standard error', keys: [sf(standardError(plumVariance, 40), 3)], wrongs: [exact(96 / 40), ...roundedWrongForms(Math.sqrt(96))], figures: 3, value: standardError(plumVariance, 40) },
  { q: '(d)</b> [3 marks] A second random sample of 60 plums', keys: [sf(normalAbove(37, 96 / 60, 39.4), 3)], wrongs: [...roundedWrongForms(normalAbove(37, 96, 39.4)), ...roundedWrongForms(normalAbove(37, 1.6 ** 2, 39.4))], figures: 3, value: normalAbove(37, 96 / 60, 39.4) },
  { q: 'Given that {m:Var(T)=c sigma^2}', keys: [exact(varianceMultiple([1 / 5, 2 / 5, 2 / 5]))], wrongs: ['1', '1.8'] },
  { q: '(b)</b> [1 mark] Find an unbiased estimate of {m:lambda}', keys: [exact(130 / 50)], wrongs: ['130'] },
  { q: '(c)</b> [2 marks] A Poisson distribution has variance equal to its mean', keys: [sf(standardError(130 / 50, 50), 3)], wrongs: [...roundedWrongForms(2.6 / 50), ...roundedWrongForms(Math.sqrt(2.6))], figures: 3, value: standardError(130 / 50, 50) },
  { q: '(d)</b> [3 marks] Take {m:lambda} to be your answer', keys: [sf(normalAbove(2.6, 2.6 / 80, 2.8), 3)], wrongs: roundedWrongForms(normalAbove(2.6, 2.6, 2.8)), figures: 3, value: normalAbove(2.6, 2.6 / 80, 2.8) },
  { q: '(a)</b> [3 marks] Find an unbiased estimate of the variance of the times', keys: [exact(unbiasedVariance(PUZZLE_TIMES))], wrongs: [exact(populationVariance(PUZZLE_TIMES)), exact(sumOfSquaredDeviations(PUZZLE_TIMES))] },
  { q: '(b)</b> [1 mark] A student divides', keys: [exact(populationVariance(PUZZLE_TIMES))], wrongs: [exact(unbiasedVariance(PUZZLE_TIMES))] },
  { q: '(c)</b> [2 marks] That estimator has expectation', keys: [exact(expectedValueOfDivisorN(8) - 1)], wrongs: [exact(-(7 / 8 - 1)), exact(7 / 8)] },
];

/** E(V) / sigma^2 for the estimator that divides by n, found by listing every sample of a small population (n = 2, 3 or 4), then scaled by the rule. */
function expectedValueOfDivisorN(n) {
  // the listing proves the formula (n - 1) / n for small n; the page uses it for n = 8
  for (const small of [2, 3, 4]) {
    const ratio = expectedValue(THREE_VALUES, small, (sample) => sumOfSquaredDeviations(sample) / small) / populationVariance(THREE_VALUES);
    assert.ok(near(ratio, (small - 1) / small, 1e-9), `E(V) over sigma squared for n=${small}`);
  }
  return (n - 1) / n;
}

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
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
      assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the 3 s.f. key ${question.keys[0]} has a trailing zero`);
    }
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0]), 'the solution gives the key');
    assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the key ${question.keys[0]} has a trailing zero`);
  });
}

test('a negative key is accepted as typed, and its wrong sign is not', () => {
  assert.ok(matches('-0.6', ['-0.6'], 'value'));
  assert.ok(!matches('0.6', ['-0.6'], 'value'));
  assert.ok(matches('-0.125', ['-0.125'], 'value'));
});

test('unbiased means right on average: the sample mean of a pair of tokens is, the larger of the pair is not, by listing the sixteen pairs', () => {
  assert.ok(near(mean(TOKENS), POPULATION_MEAN, 1e-12));
  assert.ok(near(expectedValue(TOKENS, 2, ([a, b]) => meanOfPair(a, b)), 2.5, 1e-12), 'the mean of the pair is unbiased');
  const larger = expectedValue(TOKENS, 2, ([a, b]) => largerOfPair(a, b));
  assert.ok(near(larger, 3.125, 1e-12) && near(larger - 2.5, 0.625, 1e-12), 'the larger of the pair has a bias of 0.625');
  assert.ok(near((1 * 1 + 2 * 3 + 3 * 5 + 4 * 7) / 16, 3.125, 1e-12) && near(50 / 16, 3.125, 1e-12));
  // the count of pairs for each larger value is 1, 3, 5, 7
  assert.deepEqual(estimatorTable(largerOfPair).map(([, probability]) => probability * 16), [1, 3, 5, 7]);
  // two unbiased estimators of mu from a sample of 4 with variance 20: X1 has 20, the mean has 5
  const population = [2, 4, 6, 8, 20];
  const sigmaSquared = populationVariance(population);
  const firstOnly = allSamples(population, 3).map(([first]) => first);
  const sampleMeans = allSamples(population, 3).map((sample) => mean(sample));
  assert.ok(near(mean(firstOnly), mean(population)) && near(mean(sampleMeans), mean(population)), 'both are unbiased');
  assert.ok(near(mean(firstOnly.map((v) => (v - mean(population)) ** 2)), sigmaSquared) && near(mean(sampleMeans.map((v) => (v - mean(population)) ** 2)), sigmaSquared / 3, 1e-9), 'the mean of 3 has a third of the variance');
  assert.ok(near(20 / 4, 5) && near(57 - 60, -3) && near(63 - 60, 3));
});

test('the nine samples of size 2 from 1, 3 and 8: the divisor n - 1 averages to the variance, the divisor n to half of it', () => {
  assert.ok(near(mean(THREE_VALUES), 4, 1e-12) && near(populationVariance(THREE_VALUES), 26 / 3, 1e-12) && near((9 + 1 + 16) / 3, 26 / 3, 1e-12));
  const samples = allSamples(THREE_VALUES, 2);
  assert.equal(samples.length, 9);
  const unbiased = samples.map(unbiasedVariance);
  const divisorN = samples.map((sample) => sumOfSquaredDeviations(sample) / 2);
  assert.ok(near(sum(unbiased), 78, 1e-9) && near(mean(unbiased), 26 / 3, 1e-9), 'the nine values of s squared add to 78');
  assert.ok(near(sum(divisorN), 39, 1e-9) && near(mean(divisorN), 13 / 3, 1e-9), 'the nine values of V add to 39');
  // the table's rows: how many samples, the sum of squared deviations, s squared and V
  const rows = new Map();
  for (const sample of samples) {
    const label = sample[0] === sample[1] ? 'equal' : [...sample].sort((a, b) => a - b).join(' and ');
    const row = rows.get(label) ?? { count: 0, deviations: sumOfSquaredDeviations(sample) };
    row.count += 1;
    rows.set(label, row);
  }
  assert.deepEqual([...rows].map(([label, { count, deviations }]) => [label, count, deviations, deviations, deviations / 2]), [['equal', 3, 0, 0, 0], ['1 and 3', 2, 2, 2, 1], ['1 and 8', 2, 24.5, 24.5, 12.25], ['3 and 8', 2, 12.5, 12.5, 6.25]]);
  assert.ok(near(3 * 0 + 2 * 2 + 2 * 24.5 + 2 * 12.5, 78) && near(3 * 0 + 2 * 1 + 2 * 12.25 + 2 * 6.25, 39));
  // E(S squared) = sigma squared for every sample size, and E(V) = (n - 1) sigma squared / n, by listing the samples
  for (const n of [2, 3, 4]) {
    assert.ok(near(expectedValue(THREE_VALUES, n, unbiasedVariance), populationVariance(THREE_VALUES), 1e-9), `n=${n}: unbiased`);
    assert.ok(near(expectedValue(THREE_VALUES, n, (sample) => sumOfSquaredDeviations(sample) / n), (n - 1) / n * populationVariance(THREE_VALUES), 1e-9), `n=${n}: divisor n`);
  }
  // the identity behind "Why it works": sum (x - mu)^2 = sum (x - xbar)^2 + n (xbar - mu)^2, for every sample of size 3
  for (const sample of allSamples(THREE_VALUES, 3)) {
    const mu = mean(THREE_VALUES);
    assert.ok(near(sum(sample.map((value) => (value - mu) ** 2)), sumOfSquaredDeviations(sample) + 3 * (mean(sample) - mu) ** 2, 1e-9));
  }
  // the bias of V is -sigma squared over n
  assert.ok(near(expectedValue(THREE_VALUES, 3, (sample) => sumOfSquaredDeviations(sample) / 3) - populationVariance(THREE_VALUES), -populationVariance(THREE_VALUES) / 3, 1e-9));
});

test('every linear estimator on the page: the sum of the multipliers gives its bias, the sum of their squares its variance, by listing every sample', () => {
  // E(T) = (sum of multipliers) mu and Var(T) = (sum of squared multipliers) sigma^2, for independent values
  for (const multipliers of [[1 / 4, 2 / 4], [1 / 2, 1 / 2], [1 / 4, 3 / 4], [2 / 6, 3 / 6], [2 / 5, 3 / 5], [1 / 5, 1 / 5, 1 / 5], [1 / 5, 2 / 5, 2 / 5], [0.2, 0.3, 0.5], [0.1, 0.4, 0.5], [1 / 3, 1 / 3, 1 / 3], [1 / 4, 1 / 4, 1 / 4], [1 / 2, 2 / 2], [1 / 6, 2 / 6, 3 / 6], [1 / 3, 1 / 3], [2 / 5, 1 / 5]]) {
    assert.ok(near(biasMultiple(multipliers), sum(multipliers) - 1, 1e-9), `bias of ${multipliers}`);
    assert.ok(near(varianceMultiple(multipliers), sum(multipliers.map((m) => m ** 2)), 1e-9), `variance of ${multipliers}`);
  }
  // lesson 6 worked examples and faded example
  assert.ok(near(biasMultiple([2 / 6, 3 / 6]), -1 / 6, 1e-9) && near(5 / 6 * 6 / 5, 1) && near(sum([2 / 5, 3 / 5]), 1));
  assert.ok(near(sum([1 / 2, 1 / 2]), 1) && near(sum([1 / 4, 3 / 4]), 1) && near(varianceMultiple([1 / 2, 1 / 2]), 0.5, 1e-9) && near(varianceMultiple([1 / 4, 3 / 4]), 0.625, 1e-9));
  assert.ok(0.5 < 0.625, 'T1 has the smaller variance');
  assert.ok(near(biasMultiple([1 / 5, 1 / 5, 1 / 5]), -0.4, 1e-9) && near(3 / 5, 0.6));
  // the questions: bias -5 and -3, k = 0.2, variance 21, the unbiased choice, the value of mu
  assert.ok(near(biasMultiple([1 / 4, 2 / 4]) * 20, -5, 1e-9) && near(biasMultiple([2 / 5, 1 / 5]) * 70, -28, 1e-9));
  assert.ok(near(varianceMultiple([0.1, 0.4, 0.5]) * 40, 16.8, 1e-9) && near(0.1 ** 2 + 0.4 ** 2 + 0.5 ** 2, 0.42));
  assert.ok(near(sum([1 / 6, 2 / 6, 3 / 6]), 1) && near(sum([1 / 4, 1 / 4, 1 / 4]), 0.75) && near(sum([1 / 2, 2 / 2]), 1.5) && near(sum([1 / 4, 1 / 4]), 0.5));
  // exam question 2
  assert.ok(near(sum([1 / 5, 2 / 5, 2 / 5]), 1) && near(varianceMultiple([1 / 5, 2 / 5, 2 / 5]), 0.36, 1e-9) && near(9 / 25, 0.36) && near(1 / 3, 0.3333, 5e-5) && 1 / 3 < 0.36);
  // E(T) = 0.6 mu + 3 is unbiased when 0.4 mu = 3
  assert.ok(near(0.6 * 7.5 + 3, 7.5) && near(3 / 0.4, 7.5));
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1: the candles, the faded samples
  assert.ok(near(mean([62, 71, 65, 68, 74]), 68) && near(62 + 71 + 65 + 68 + 74, 340) && near(52 / 8, 6.5) && near(71 / 10, 7.1));
  // lesson 3: the conversion from divisor n, the faded example
  assert.ok(near(7 * 5.25, 36.75) && near(36.75 / 6, 6.125) && near(10 * 3.6, 36) && near(36 / 9, 4));
  // lesson 4: the beehives, the summary example, the faded example, the check value of the calculator key
  assert.ok(sum(BEEHIVES) === 45 && sum(BEEHIVES.map((v) => v ** 2)) === 431 && near(36 + 81 + 144 + 49 + 121, 431) && near(sumOfSquaredDeviations(BEEHIVES), 26) && near(unbiasedVariance(BEEHIVES), 6.5) && near(431 - 45 ** 2 / 5, 26));
  assert.ok(near(unbiasedVarianceFromTotals(25, 300, 3750), 6.25) && near(300 / 25, 12) && near(3750 - 300 ** 2 / 25, 150) && near(150 / 24, 6.25));
  assert.ok(near(754 - 88 ** 2 / 11, 50) && near(88 ** 2 / 11, 704) && near(unbiasedVarianceFromTotals(11, 88, 754), 5));
  const checkData = [2, 4, 4, 4, 5, 5, 7, 9];
  assert.ok(near(Math.sqrt(populationVariance(checkData)), 2, 1e-12) && near(Math.sqrt(unbiasedVariance(checkData)), 2.138, 5e-4) && near(Math.sqrt(32 / 7), 2.138, 5e-4));
  // the conversions between the keys: s^2 = n sigma_x^2 / (n - 1)
  assert.ok(near(unbiasedVariance(PENCILS), PENCILS.length / (PENCILS.length - 1) * populationVariance(PENCILS), 1e-9));
  // the pencils, the 18 values, the 12 values, the calculator key, the 9 values
  assert.ok(sum(PENCILS) === 30 && near(9 + 64 + 16 + 100 + 25, 214) && near(214 - 30 ** 2 / 5, 34) && near(34 / 4, 8.5) && near(5 * 8.4, 42) && near(42 / 4, 10.5));
  assert.ok(near(2900 - 216 ** 2 / 18, 308) && near(308 / 17, 18.1176, 5e-5) && near(640 - 12 * 7 ** 2, 52) && near(52 / 11, 4.7273, 5e-5) && near(2.4 ** 2, 5.76) && near(9 / 8 * 5.76, 6.48));
  // lesson 5: the standard error from summaries, the estimate with its standard error, the faded example
  assert.ok(near(unbiasedVarianceFromTotals(21, 105, 630), 5.25) && near(630 - 105 ** 2 / 21, 105) && near(105 / 20, 5.25) && near(standardError(5.25, 21), 0.5, 1e-12) && near(Math.sqrt(0.25), 0.5));
  assert.ok(near(5.6 / Math.sqrt(64), 0.7) && near(5.6 / 8, 0.7) && Math.sqrt(100) === 10 && near(3.5 / 10, 0.35));
  assert.ok(near(Math.sqrt(49), 7) && near(7 / 8, 0.875) && near(1000 - 130 ** 2 / 26, 350) && near(350 / 25, 14) && near(Math.sqrt(14 / 26), 0.7338, 5e-5) && near(176 / 44, 4) && near(Math.sqrt(4 / 45), 0.2981, 5e-5) && near(0.45 * 6, 2.7));
  // halving the standard error needs four times the values
  assert.ok(near(standardError(5.25, 21 * 4), standardError(5.25, 21) / 2, 1e-12));
  // flip it: the three worked and faded examples, the four questions
  assert.ok(near(14 * 3.5, 49) && near(15 * 4 ** 2, 240) && near(49 + 240, 289) && near(11 * 2.5, 27.5) && near(60 ** 2 / 12, 300) && near(27.5 + 300, 327.5) && near(19 * 4, 76) && near(20 * 3 ** 2, 180) && near(76 + 180, 256));
  for (const [count, totalOfSquares, total, variance] of [[15, 289, 60, 3.5], [12, 327.5, 60, 2.5], [20, 256, 60, 4], [25, 1732, 200, 5.5], [10, 518.8, 70, 3.2], [9, 918, 90, 2.25]]) {
    assert.ok(near(unbiasedVarianceFromTotals(count, total, totalOfSquares), variance, 1e-9), `n=${count}`);
  }
  assert.ok(near(24 * 5.5 + 25 * 8 ** 2, 1732) && near(9 * 3.2 + 70 ** 2 / 10, 518.8) && near(75 / 1.5 + 1, 51) && near(8 * 2.25 + 9 * 10 ** 2, 918));
  // spot the mistake: Ann, Ben, Cal
  assert.ok(near(72 / 10, 7.2) && near(72 / 9, 8) && near(6 / Math.sqrt(16), 1.5) && near(5 / 4 * 3.2 ** 2, 12.8) && near(3.2 ** 2, 10.24));
  // exam style 1: the plums
  assert.ok(near(58504 - 1480 ** 2 / 40, 3744) && near(1480 ** 2 / 40, 54760) && near(3744 / 39, 96) && near(Math.sqrt(96 / 40), 1.55, 5e-3) && near(96 / 60, 1.6) && near(3744 / 40, 93.6) && near(Math.sqrt(96), 9.798, 5e-4));
  // exam style 3: the emails; a Poisson variance equals its mean, so the variance of the mean is lambda / n
  assert.ok(near(130 / 50, 2.6) && near(2.6 / 50, 0.052) && near(Math.sqrt(0.052), 0.228, 5e-4) && near(2.6 / 80, 0.0325) && near(Math.sqrt(2.6), 1.612, 5e-4));
  // exam style 4: the puzzle times
  assert.ok(sum(PUZZLE_TIMES) === 128 && sum(PUZZLE_TIMES.map((v) => v ** 2)) === 2104 && near(128 ** 2 / 8, 2048) && near(2104 - 2048, 56) && near(sumOfSquaredDeviations(PUZZLE_TIMES), 56) && near(unbiasedVariance(PUZZLE_TIMES), 8) && near(56 / 7, 8) && near(56 / 8, 7));
  assert.ok(near(7 / 8 - 1, -0.125) && near(unbiasedVarianceFromTotals(8, 128, 2104), 8, 1e-9));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [['6.5'], ['7.1'], ['-3'], ['3'], ['36'], ['4'], ['50'], ['5'], ['10'], ['0.35'], ['0.6'], ['-0.4'], ['76'], ['256']]);
  assert.deepEqual([52 / 8, 71 / 10, 57 - 60, 63 - 60, 10 * 3.6, 36 / 9, 754 - 88 ** 2 / 11, 50 / 10, Math.sqrt(100), 3.5 / 10, 3 / 5, 3 / 5 - 1, 19 * 4, 76 + 20 * 3 ** 2].map((value) => Number(value.toFixed(9))), [6.5, 7.1, -3, 3, 36, 4, 50, 5, 10, 0.35, 0.6, -0.4, 76, 256]);
  for (const [value] of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 14);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 6, 8, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // an earlier topic is used: the central limit theorem in Question 1 and Question 3, and the Poisson distribution in Question 3
  assert.match(page, /by the central limit theorem \{m:bar\(X\) ~= N\(37/);
  assert.match(page, /\{m:X sim "Po"\(lambda\)\}/);
  // no exam question repeats a worked proof: the nine-sample table and the proof of n - 1 are not asked for
  const exam = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(exam, /nine samples|cross terms|every sample of size 2|Show that .* divides by/i);
});

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example or any other question of its set', () => {
  const strip = (html) => html
    .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
    .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');
  const numberToken = (key) => new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d]|\\.\\d)`);
  const sets = page.split(/(?=<section)/);
  for (const q of typed) {
    const key = q.keys[0].replace(/^-/, '');
    if (!/^[\d.]+$/.test(key)) continue;
    const at = page.indexOf(q.block);
    const earlier = strip(page.slice(0, at)).replace(/<[^>]+>/g, ' ');
    const otherQuestionsInSet = (sets.find((s) => s.includes(q.block)) ?? '').split(/(?=<div class="q[" ])/).slice(1).filter((b) => b !== q.block && !b.startsWith(q.block.slice(0, 40)));
    const sameSet = strip(otherQuestionsInSet.map((b) => b.split(/\r?\n    <\/div>\r?\n/)[0]).join(' ')).replace(/<[^>]+>/g, ' ');
    const hits = [];
    if (numberToken(key).test(sameSet)) hits.push('another question of its set');
    if (key.replace(/^0*\.?0*/, '').replace('.', '').length >= 2 && numberToken(key).test(earlier)) hits.push('earlier text');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 15);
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

test('no question reuses a worked or faded example\'s context or data: the gardener\'s worms, the candles, the tokens, the three values 1, 3 and 8, the beehives, and the other examples stay in their lessons', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/earthworm|gardener|compost|\bworms?\b/i, /candle/i, /token/i, /beehive|honey/i, /\bbag\b/i, /\bhives?\b/i]) assert.doesNotMatch(questionText, context, String(context));
  for (const parameters of ['values 1, 3 and 8', '62, 71', '6, 9, 12', 'total 300', '3750', 'total 105', 's=5.6', 's=3.5', 'mean 4 and', 'mean 3 and', 'divisor 7, is 5.25', 'divisor 10, is 3.6']) assert.ok(!questionText.includes(parameters), parameters);
});

test('no two questions on the page set the same problem, and no typed key repeats another question\'s key', () => {
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('every ladder says what to compute and with what, and prints no evaluated number', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 45);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /antiderivative|\]_/, ladder.slice(0, 80));
    assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each, are introduced in the letters paragraph, and none is used as a name', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|lambda|theta|sum|"[^"]*"|\bVar\b|~=/g;
  const allowed = 'XYTUVSsxnNEPiabkc';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const allMaths = mathOf.join(' | ');
  assert.doesNotMatch(allMaths, /\b[defghjlmoqruwzABCDFGHIJKLMOQRWZ]\b/, 'no other letter as a variable');
  // Y only in the warm-up (a second independent variable), U only in the faded example of lesson 2 (a second estimator)
  const warmUp = page.slice(0, page.indexOf('<h2>1. Statistics'));
  assert.ok(!/\{md?:[^}]*(?<![A-Za-z])Y(?![A-Za-z])[^}]*\}/.test(page.slice(page.indexOf('<h2>1. Statistics'))), 'Y is only in the warm-up');
  assert.ok(/\{m:Y\}/.test(warmUp));
  for (const maths of mathOf.filter((m) => /(?<![A-Za-z])U(?![A-Za-z])/.test(m))) assert.match(maths, /^(U|E\(U\)=63)$/, maths);
  // a, b and k are only multipliers in lesson 6 (a and b in its key and the letters paragraph); c is a constant to be found, outside lesson 6
  for (const maths of mathOf.filter((m) => /(?<![A-Za-z])[ab](?![A-Za-z])/.test(m))) assert.match(maths, /^(a|b|T=aX_1\+bX_2|E\(T\)=\(a\+b\) mu|Var\(T\)=\(a\^2\+b\^2\) sigma\^2)$/, maths);
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:mu}', '{m:sigma^2}', '{m:sigma}', '{m:X_1}', '{m:X_n}', '{m:n}', '{m:bar(X)}', '{m:bar(x)}', '{m:x_1}', '{m:theta}', '{m:T}', '{m:S^2}', '{m:s^2}', '{m:V}', '{m:U}', '{m:a}', '{m:b}', '{m:k}', '{m:c}', '{m:i}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  // S is only the estimator S^2, V only the divisor-n estimator, T a statistic: no machine, person or product called X, Y or T
  for (const maths of mathOf.filter((m) => /(?<![A-Za-z])S(?![A-Za-z])/.test(m))) assert.match(maths, /S\^2/, maths);
  for (const maths of mathOf.filter((m) => /(?<![A-Za-z])V(?![A-Za-z])/.test(m))) assert.match(maths, /^(V|E\(V\)=frac\(n-1, n\) sigma\^2|E\(V\)=\(1-frac\(1, n\)\) sigma\^2|E\(V\)=sigma\^2 \(1-frac\(1, n\)\)|E\(V\)=sigma\^2 frac\(n-1, n\)|\(1-frac\(1, n\)\) sigma\^2|E\(V\)|E\(V\)-sigma\^2=frac\(7, 8\) sigma\^2-sigma\^2=-frac\(1, 8\) sigma\^2|E\(V\)=frac\(7, 8\)\*56=49)$/, maths);
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand) [A-Z]\b/);
  // s^2 is never given with divisor n in the page's own notation, and the page says which divisor gives the unbiased estimate
  assert.doesNotMatch(allMaths, /s\^2=frac\([^,]+, n\)/);
  assert.match(page, /Dividing by \{m:n-1\} gives the unbiased estimate, and dividing by \{m:n\} does not/);
  assert.match(page, /This course always uses divisor \{m:n-1\} for \{m:s\^2\}/);
});

test('the board line names every board, the syllabus supports each tag, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'estimators');
  assert.deepEqual(topic.boards, ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2, OCR A, OCR MEI \(it is in the major\) and AQA\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Lesson 6, checking an estimator for bias, is for Edexcel/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AQA does not list estimators by name/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`estimators`[^\n]*Unbiased estimates; n &minus; 1; standard error; bias \[Edexcel\]/, 'the syllabus puts bias with Edexcel alone');
  assert.match(syllabus, /`estimators`[^\n]*aqa, edexcel-fs2, ocr, mei-major[^\n]*AQA: formulae booklet, implied by SH2/, 'the syllabus note the AQA line rests on');
  assert.match(syllabus, /Edexcel[^\n]*estimators, bias and standard error/, 'Edexcel names bias');
  assert.match(syllabus, /OCR A\.[^\n]*unbiased estimates/, 'OCR A names unbiased estimates, and not bias');
  assert.match(syllabus, /MEI\.[^\n]*inference \(estimates, standard error/, 'MEI names estimates and standard error');
  // the only board tags on the page are on the heading of lesson 6 and in the checklist line that repeats it
  const tags = [...page.matchAll(/\[(Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].map((m) => m[0]);
  // the lesson 6 heading, its check heading and its five questions, Eve, the mixed review bias question, exam question 2 (its heading and three parts), and the checklist line
  assert.equal(tags.length, 14);
  assert.ok(tags.every((tag) => tag === '[Edexcel]'));
  const lessonSixCheck = page.slice(page.indexOf('<h2>Check your knowledge: checking an estimator for bias [Edexcel]</h2>'), page.indexOf('<section class="flip-section">'));
  assert.equal((lessonSixCheck.match(/<p class="qtext">\[Edexcel\] /g) ?? []).length, 5);
  assert.match(page, /<h2>6\. Checking an estimator for bias \[Edexcel\]<\/h2>\s*<p>This lesson is for Edexcel\. The other boards do not list it, so their students can skip it\./);
  assert.match(page, /<h3>Question 2 \(6 marks\) \[Edexcel\]<\/h3>/);
  for (const marker of ['[Edexcel] <b>Eve says:', '[Edexcel] {m:T=frac(2X_1+X_2, 5)}']) assert.ok(page.includes(marker), marker);
  assert.match(page, /<h2>6\. Checking an estimator for bias \[Edexcel\]<\/h2>/);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
});

test('the lesson names are the sheet\'s roadmap, in order, and the page has the sections of plan section 6a', () => {
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. Statistics, estimators and estimates',
    '2. Unbiased: right on average',
    '3. Why the variance estimate divides by n &minus; 1',
    '4. From data and from summary statistics',
    '5. The standard error',
    '6. Checking an estimator for bias [Edexcel]',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from the variance estimate back to the sum of squares<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 8, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet names no "Enough of ..." box for this topic, and the page has none
  assert.doesNotMatch(page, /Enough of /);
  // the sheet's slips: divisor n, s for s^2, the standard error given as s, the wrong calculator key
  for (const slip of [/That divides by 5\. The unbiased estimate divides by \{m:n-1\}/, /That is \{m:s\}, the spread of single values\. The standard error of the mean is smaller/, /Never give \{m:s\} as the standard error of the mean/, /The unbiased estimate of the variance, to 3 significant figures|calculator key that divides by \{m:n\}/, /The square root of \{m:s\^2\}|the unbiased estimate of the population standard deviation|That is the unbiased estimate of the variance\. The standard deviation is its square root/, /\{m:3\.2\^2=10\.24\}/]) assert.match(page, slip, String(slip));
  assert.match(page, /A capital letter such as \{m:bar\(X\)\} or \{m:S\^2\} is a rule/);
});

test('the two figures are the exact distributions of two estimators of the mean of four tokens, drawn from their own numbers, with a line at the population mean, and no description gives a number a question asks for', () => {
  const meanTable = estimatorTable(meanOfPair);
  const largerTable = estimatorTable(largerOfPair);
  assert.deepEqual(meanTable.map(([value]) => value), [1, 1.5, 2, 2.5, 3, 3.5, 4]);
  assert.deepEqual(meanTable.map(([, probability]) => probability * 16), [1, 2, 3, 4, 3, 2, 1]);
  assert.deepEqual(largerTable.map(([value]) => value), [1, 2, 3, 4]);
  // listed independently: every ordered pair of tokens
  const pairs = allSamples(TOKENS, 2);
  for (const [value, probability] of largerTable) assert.ok(near(pairs.filter(([a, b]) => Math.max(a, b) === value).length / 16, probability, 1e-12), `larger: ${value}`);
  for (const [value, probability] of meanTable) assert.ok(near(pairs.filter(([a, b]) => (a + b) / 2 === value).length / 16, probability, 1e-12), `mean: ${value}`);
  assert.ok(near(sum(meanTable.map(([value, probability]) => value * probability)), 2.5, 1e-12) && sum(largerTable.map(([value, probability]) => value * probability)) > 2.5);
  const typedKeys = typed.map((q) => q.keys[0]);
  for (const [id, bars] of [['estimators-sample-mean', 7], ['estimators-sample-larger', 4]]) {
    const svg = FIGURES[id]();
    assert.match(svg, /data-figure="distributionBars"/);
    assert.equal([...svg.matchAll(/data-x="/g)].length, bars, `${id}: a bar for each possible value`);
    assert.match(svg, /data-mark="2\.5"/, `${id}: the dashed line is at the population mean`);
    assert.match(svg, /Population mean/);
    const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1] };
    assert.doesNotMatch(`${title} ${desc}`, /\d\.\d/, 'the figure prints no decimal');
    for (const key of typedKeys.filter((candidate) => candidate.length >= 3)) assert.ok(!`${title} ${desc}`.includes(key), `the figure gives away ${key}`);
    assert.ok(page.indexOf(`{fig:${id}}`) > page.indexOf('<h2>2. Unbiased') && page.indexOf(`{fig:${id}}`) < page.indexOf('<h2>3. Why the variance'), `${id} is in lesson 2`);
  }
  // the descriptions: the mean of two is a symmetrical triangle, the larger of two rises to the right
  const heights = (table) => table.map(([, probability]) => probability);
  const triangle = heights(meanTable);
  assert.ok(triangle.every((height, i) => near(height, triangle[triangle.length - 1 - i], 1e-12)) && triangle.slice(0, 4).every((height, i, row) => i === 0 || height > row[i - 1]));
  assert.ok(heights(largerTable).every((height, i, row) => i === 0 || height > row[i - 1]));
  // the weight of the larger-of-two lies to the right of the population mean, as the caption says
  assert.ok(sum(largerTable.filter(([value]) => value > 2.5).map(([, probability]) => probability)) > 0.5);
  assert.ok(page.indexOf('{fig:estimators-sample-mean}') < page.indexOf('{fig:estimators-sample-larger}'));
});

test('the wording: not called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(page, /\{table-/);
  // no claim about which topic comes next, unless the graph says so
  assert.doesNotMatch(text, /\b(next topic|next page|next lesson of the course|the following topic|later topic|previous topic)\b/i);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
  const files = ['src/book/fstats/topics/estimators.mjs', 'src/book/fstats/glossary/estimators.mjs', 'src/book/fstats/figures/estimators.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
    assert.doesNotMatch(source, /\b(book)\b/i, `${file} does not say book`);
  }
  assert.doesNotMatch(readFileSync(join(root, 'test-unit', 'fstats-estimators.test.mjs'), 'utf8'), /\r/, 'this test has LF line endings');
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/statistical inference/i, /bias/i, /likelihood/i, /econometrics/i, /machine learning/i, /survey sampling/i]) assert.match(section, topic);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the page links back to the topic it builds on, the facts match the needs, and the later topics named are those the graph says', () => {
  assert.match(page, /<a href="central-limit-theorem\.html">/);
  assert.match(page, /<a href="linear-combinations\.html">/);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['central-limit-theorem', 'st:measures']);
  const topic = TOPICS.find((candidate) => candidate.id === 'estimators');
  assert.deepEqual(topic.needs, ['central-limit-theorem', 'st:measures']);
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  // the hero says confidence intervals and large-sample tests use this page: the graph says so, and says nothing about the t-tests page
  assert.ok(needs('confidence-intervals').includes('estimators') && needs('large-sample-tests').includes('estimators'));
  assert.ok(!needs('t-tests').includes('estimators'), 'the t-tests page is not named as a next page');
  assert.match(page, /in the pages on confidence intervals and on tests of a mean with a large sample/);
  assert.doesNotMatch(page, /t-tests|t-distribution/);
  // the page uses only topics its needs list reaches: no exponential, continuous density, chi-squared, t or confidence-interval method is taught
  const lessons = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(lessons, /exponential distribution|continuous random|chi-squared|probability density|hypothesis test|critical (value|region)|significance|confidence interval|large-sample/i);
  assert.doesNotMatch(page, /\{term:(?!estimator\||estimate\||unbiased\||bias\||unbiased-estimate-of-variance\||standard-error\|)/);
});

test('the glossary terms are the page words this topic owns, they are used on the page, and the standard error is linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['estimator', 'estimate', 'unbiased', 'bias', 'unbiased-estimate-of-variance']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.doesNotMatch(JSON.stringify(entry), /\b(top|bottom)\b|\bbook\b/i);
    assert.equal(entry.strand, 'fs-estimation');
  }
  // the standard error is defined once, on the sample mean and central limit theorem topic, and linked here
  assert.ok(CLT_GLOSSARY.some((entry) => entry.id === 'standard-error'), 'defined by the central limit theorem topic');
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => entry.id === 'standard-error') && !TOPIC_EXTRAS.words.includes('standard-error'), 'not defined again');
  assert.match(page, /\{term:standard-error\|standard error\}/);
  // the entries say which divisor is unbiased, and use the same notation as the page
  const variance = GLOSSARY_ENTRIES.find((entry) => entry.id === 'unbiased-estimate-of-variance');
  assert.match(variance.def, /by n - 1, where n is the sample size/);
  assert.match(variance.def, /Dividing by n in place of n - 1 gives an estimator that is too small/);
  assert.match(variance.def, /s\u00b2 always has the divisor n - 1/);
  assert.ok(near((6 - 1) ** -1 * 35, 7) && near(35 / 5, 7), 'the entry\'s example: 35 over 5 is 7');
  const bias = GLOSSARY_ENTRIES.find((entry) => entry.id === 'bias');
  assert.ok(near(9.6 - 10, -0.4), 'the bias entry\'s example');
  assert.ok(GLOSSARY_ENTRIES.every((entry) => (entry.see ?? []).every((id) => [...TOPIC_EXTRAS.words, 'standard-error', 'sampling-distribution'].includes(id))), 'each see-also id is a term of this page, or the standard error or the sampling distribution');
  assert.ok(bias);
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
    const key = q.keys[0].replace(/^-/, '');
    if (!/^[\d.]+$/.test(key)) continue;
    const given = q.text.replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
  }
});

test('the Spot the mistake options are one right in each, and the multiple-choice questions explain every wrong option', () => {
  const spot = questions.filter((q) => q.block.includes('says:'));
  assert.equal(spot.length, 5);
  for (const q of spot) assert.equal((q.block.match(/data-correct/g) ?? []).length, 1);
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.ok(multipleChoice.length >= 12);
  for (const q of multipleChoice) {
    assert.equal((q.block.match(/<li data-correct>/g) ?? []).length, 1, q.text.slice(0, 50));
    assert.equal((q.block.match(/<li data-why="/g) ?? []).length, 2, `${q.text.slice(0, 50)}: each wrong option says why`);
  }
  // the right option is not always first or always the longest
  const positions = multipleChoice.map((q) => [...q.block.matchAll(/<li data-(correct|why)/g)].findIndex((m) => m[1] === 'correct'));
  assert.ok(new Set(positions).size >= 3, `the right option is in ${new Set(positions).size} different positions`);
});

test('the added figures: deviations from two means, and nine estimates for each divisor', () => {
  const deviations = FIGURES['estimators-deviations']();
  assert.deepEqual([numberDataOf(deviations, 'value'), numberDataOf(deviations, 'sample-mean'), numberDataOf(deviations, 'true-mean')], [[1, 3], [2], [4]]);
  const divisors = FIGURES['estimators-two-divisors']();
  const samples = [1, 3, 8].flatMap((first) => [1, 3, 8].map((second) => (first - second) ** 2 / 2));
  assert.deepEqual(numberDataOf(divisors, 'estimate'), [...samples, ...samples.map((estimate) => estimate / 2)]);
  const trueVariance = (1 + 9 + 64) / 3 - 16;
  const [unbiased, biased] = numberDataOf(divisors, 'average');
  assert.ok(isClose(unbiased, trueVariance) && isClose(biased, trueVariance / 2));
});
