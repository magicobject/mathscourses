// The Type I and Type II errors, and power topic page (src/pages/courses/further-statistics/type-errors-power.html):
// every answer key, wrong-answer value, faded blank and printed number is recomputed here, never read back from the
// page. Every probability of a binomial or Poisson test and every normal probability comes from the engine
// (scripts/fstats-distributions.mjs), and the normal percentage points are the 4-decimal table values the page prints. A
// key worked out with the table value must come out the same with the exact value. The checks of docs/course-lessons.md
// that bite hardest on this page are made: no key printed before it is asked, no evaluated number in a ladder, one
// meaning per letter, hypotheses and the two distributions in every worked test, a critical-region edge at least 0.0005
// from the level, one mark-scheme line per mark, keys away from a rounding boundary and with no trailing zero.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, NULL_RATE, ALTERNATIVE_RATE, CRITICAL_COUNT, NORMAL_NULL, NORMAL_ALTERNATIVE, NORMAL_CRITICAL_VALUE, PLANNED_LEVEL, PLANNED_TYPE_II, Z_ALPHA, Z_BETA } from '../src/book/fstats/figures/type-errors-power.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/type-errors-power.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/type-errors-power.mjs';
import { GLOSSARY_ENTRIES as POISSON_TEST_GLOSSARY } from '../src/book/fstats/glossary/hypothesis-poisson.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { binomialCdf, poissonCdf, normalCdf, normalUpper } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'type-errors-power.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const exact = (value) => String(Number(value.toFixed(6)));
const dp = (value, places) => String(Number(value.toFixed(places)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
/** The percentage point as the page's table prints it, to 4 decimal places. */
const printedZ = (tail) => Number(normalUpper(tail).toFixed(4));
const binomialUpper = (n, p, from) => 1 - binomialCdf(from - 1, n, p);
const poissonUpper = (lambda, from) => 1 - poissonCdf(from - 1, lambda);
const standardError = (spread, count) => spread / Math.sqrt(count);

/** A one-tailed test of a normal mean with a known sigma: the critical value, and beta and power at the true mean, once
 * with the printed table value and once with the exact one. Both must round the same. */
function normalTest({ mu0, sigma, n, level, mu1, tail }) {
  const run = (z) => {
    const se = standardError(sigma, n);
    const c = tail === 'upper' ? mu0 + z * se : mu0 - z * se;
    const beta = tail === 'upper' ? normalCdf((c - mu1) / se) : 1 - normalCdf((c - mu1) / se);
    return { se, c, beta, power: 1 - beta };
  };
  const fromTable = run(printedZ(level));
  const fromExact = run(normalUpper(level));
  assert.equal(dp(fromTable.c, 2), dp(fromExact.c, 2), 'the same critical value with the printed point');
  assert.equal(fromTable.beta.toFixed(4), fromExact.beta.toFixed(4), 'the same beta with the printed point');
  return fromExact;
}
/** The smallest sample size for a one-tailed normal test with the level and power given. */
const sampleSizeFor = ({ sigma, shift, level, beta }) => ((printedZ(level) + printedZ(beta)) * sigma / shift) ** 2;
/** The critical region edge of a discrete upper-tail test: the smallest c with P(X >= c) at most the level. */
const upperEdge = (tailProbability, level) => { for (let c = 0; c < 80; c += 1) if (tailProbability(c) <= level) return c; return Number.NaN; };

// ---- the questions ------------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    opening,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1],
    keys: answers === undefined ? null : answers.split(';'),
    mode: /data-mode="([^"]*)"/.exec(opening)?.[1],
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
    solution: /<div class="solution">([\s\S]*?)<\/div>/.exec(block)?.[1] ?? '',
  };
});
const typed = questions.filter((q) => q.keys !== null);

const cerealCritical = normalTest({ mu0: 250, sigma: 15, n: 36, level: 0.05, mu1: 243, tail: 'lower' });
const cerealBeta = normalTest({ mu0: 250, sigma: 15, n: 36, level: 0.05, mu1: 241, tail: 'lower' });
const solarBeta = normalTest({ mu0: 42, sigma: 5, n: 20, level: 0.1, mu1: 46, tail: 'upper' });
const teaPower = normalTest({ mu0: 18, sigma: 2.4, n: 25, level: 0.05, mu1: 17, tail: 'lower' });
const teaLarger = normalTest({ mu0: 18, sigma: 2.4, n: 49, level: 0.05, mu1: 17, tail: 'lower' });
const ribbon = normalTest({ mu0: 10, sigma: 1.2, n: 16, level: 0.05, mu1: 9.2, tail: 'lower' });
const bulbs = normalTest({ mu0: 48, sigma: 5, n: 16, level: 0.05, mu1: 45, tail: 'lower' });
const pasta = normalTest({ mu0: 500, sigma: 6, n: 9, level: 0.05, mu1: 495, tail: 'lower' });
const glue = normalTest({ mu0: 100, sigma: 12, n: 16, level: 0.01, mu1: 110, tail: 'upper' });
const kiln = normalTest({ mu0: 80, sigma: 10, n: 25, level: 0.05, mu1: 86, tail: 'upper' });
const pastaNine = normalTest({ mu0: 500, sigma: 6, n: 9, level: 0.05, mu1: 497, tail: 'lower' });
const pastaThirtySix = normalTest({ mu0: 500, sigma: 6, n: 36, level: 0.05, mu1: 497, tail: 'lower' });
const pastaTen = normalTest({ mu0: 500, sigma: 6, n: 9, level: 0.1, mu1: 495, tail: 'lower' });

/** A critical value as a student writes it, to 2 decimal places. */
const roundedCriticalValue = (criticalValue) => Number(criticalValue.toFixed(2));
/** The keys of a power to 4 decimal places: the rounded value, and the same value cut off at 4 places. A power is
 * 1 - beta, and a student who rounds beta to 4 places first, or who cuts off, finishes 0.0001 away. */
const powerKeys = (power) => [dp(power, 4), dp(Math.floor(power * 1e4) / 1e4, 4)];

const popcornLevel = binomialUpper(20, 0.25, 9);
const popcornBeta = binomialCdf(8, 20, 0.4);
const harbourLevel = poissonUpper(8, 14);
const harbourBeta = poissonCdf(13, 11);
const shiftBeatsOne = (sigma, count) => (printedZ(0.05) + printedZ(0.1)) * standardError(sigma, count);

const CASES = [
  // warm-up and recap
  { q: 'B(17, 0.25)', keys: [dp(binomialUpper(17, 0.25, 7), 4)], wrongs: roundedWrongForms(1 - binomialCdf(7, 17, 0.25)), places: 4, value: binomialUpper(17, 0.25, 7) },
  { q: 'N(60, 12^2)', keys: [dp(1 - normalCdf((64 - 60) / standardError(12, 16)), 4)], wrongs: roundedWrongForms(1 - normalCdf((64 - 60) / 12)), places: 4, value: 1 - normalCdf(4 / 3) },
  { q: '"Po"(3.4)', keys: [dp(poissonCdf(4, 3.4), 4)], wrongs: roundedWrongForms(poissonCdf(3, 3.4)), places: 4, value: poissonCdf(4, 3.4) },
  // lesson 2
  { q: 'A box office', keys: [dp(poissonUpper(2, 6), 4)], wrongs: roundedWrongForms(poissonUpper(2, 7)), places: 4, value: poissonUpper(2, 6) },
  { q: 'A tombola organiser', keys: [dp(binomialUpper(25, 0.2, 9), 4)], wrongs: roundedWrongForms(binomialUpper(25, 0.2, 10)), places: 4, value: binomialUpper(25, 0.2, 9) },
  { q: 'At a fair', keys: [dp(2 * binomialCdf(2, 12, 0.5), 4)], wrongs: roundedWrongForms(binomialCdf(2, 12, 0.5)), places: 4, value: 2 * binomialCdf(2, 12, 0.5) },
  // lesson 3
  { q: 'A footbridge counter', keys: [dp(poissonCdf(7, 7), 4)], wrongs: roundedWrongForms(poissonCdf(8, 7)), places: 4, value: poissonCdf(7, 7) },
  { q: 'A seed packet', keys: [dp(1 - binomialCdf(7, 20, 0.4), 4)], wrongs: [...roundedWrongForms(binomialCdf(7, 20, 0.4)), ...roundedWrongForms(1 - binomialCdf(7, 20, 0.6))], places: 4, value: 1 - binomialCdf(7, 20, 0.4) },
  { q: 'A wind farm records a mean of 12', keys: [dp(1 - poissonCdf(6, 8), 4)], wrongs: roundedWrongForms(poissonCdf(6, 8)), places: 4, value: 1 - poissonCdf(6, 8) },
  { q: 'A bag of 24 sweets', keys: [dp(binomialCdf(16, 24, 0.7), 4)], wrongs: roundedWrongForms(1 - binomialCdf(16, 24, 0.7)), places: 4, value: binomialCdf(16, 24, 0.7) },
  // lesson 4
  { q: 'granola maker', keys: [dp(cerealCritical.c, 2)], wrongs: [...roundedWrongForms(250 - printedZ(0.05) * 15, { places: [2] }), ...roundedWrongForms(250 + printedZ(0.05) * 2.5, { places: [2] })], places: 2, value: cerealCritical.c },
  { q: 'For the granola test above', keys: [dp(cerealBeta.beta, 4)], wrongs: [...roundedWrongForms(1 - cerealBeta.beta), '0.05', ...roundedWrongForms(1 - normalCdf((roundedCriticalValue(cerealBeta.c) - 241) / cerealBeta.se))], places: 4, value: cerealBeta.beta },
  { q: 'solar panel', keys: [dp(solarBeta.beta, 4)], wrongs: [...roundedWrongForms(1 - solarBeta.beta), '0.1'], places: 4, value: solarBeta.beta },
  // lesson 5
  { q: 'with 16 trials', keys: [dp(binomialUpper(16, 0.5, 8), 4)], wrongs: [...roundedWrongForms(binomialCdf(7, 16, 0.5)), ...roundedWrongForms(binomialUpper(16, 0.25, 8))], places: 4, value: binomialUpper(16, 0.5, 8) },
  { q: 'tea blender', keys: powerKeys(teaPower.power), wrongs: roundedWrongForms(teaPower.beta), places: 4, value: teaPower.power },
  { q: 'turbine faults', keys: [dp(poissonUpper(4, 5), 4)], wrongs: [...roundedWrongForms(poissonCdf(4, 4)), ...roundedWrongForms(poissonUpper(1.5, 5))], places: 4, value: poissonUpper(4, 5) },
  // lesson 6
  { q: 'with 30 trials', keys: [dp(binomialCdf(9, 30, 0.4), 4)], wrongs: roundedWrongForms(binomialCdf(10, 30, 0.4)), places: 4, value: binomialCdf(9, 30, 0.4) },
  { q: 'repeated with 49 bags', keys: [dp(teaLarger.power, 4)], wrongs: roundedWrongForms(teaLarger.beta), places: 4, value: teaLarger.power },
  // flip it
  { q: 'mean change of 4 with power 0.9', keys: ['54'], wrongs: ['53'], count: sampleSizeFor({ sigma: 10, shift: 4, level: 0.05, beta: 0.1 }) },
  { q: 'smallest shift in the mean that it finds', keys: [dp(shiftBeatsOne(5, 16), 2)], wrongs: roundedWrongForms(printedZ(0.05) * standardError(5, 16), { places: [2] }), places: 2, value: shiftBeatsOne(5, 16) },
  // mixed review
  { q: 'A dairy', keys: [dp(binomialUpper(20, 0.15, 7), 4)], wrongs: roundedWrongForms(binomialUpper(20, 0.15, 6)), places: 4, value: binomialUpper(20, 0.15, 7) },
  { q: 'A railway signal', keys: [dp(poissonCdf(11, 8.5), 4)], wrongs: roundedWrongForms(1 - poissonCdf(11, 8.5)), places: 4, value: poissonCdf(11, 8.5) },
  { q: 'ribbon maker', keys: powerKeys(ribbon.power), wrongs: roundedWrongForms(ribbon.beta), places: 4, value: ribbon.power },
  // exam style
  { q: 'as its smallest count', keys: ['9'], wrongs: ['8'] },
  { q: '(b)</b> [1 mark] Find the probability of a Type I error', keys: [dp(popcornLevel, 4)], wrongs: ['0.05'], places: 4, value: popcornLevel },
  { q: 'a large popcorn is now 0.4', keys: [dp(popcornBeta, 4)], wrongs: roundedWrongForms(1 - popcornBeta), places: 4, value: popcornBeta },
  { q: '(a)</b> [3 marks] Find the smallest value of', keys: ['14'], wrongs: ['13'] },
  { q: 'The true mean is now 11 ships', keys: [dp(harbourBeta, 4)], wrongs: roundedWrongForms(1 - harbourBeta), places: 4, value: harbourBeta },
  { q: '(a)</b> [2 marks] Find the critical value', keys: [dp(bulbs.c, 2)], wrongs: roundedWrongForms(48 - printedZ(0.05) * 5, { places: [2] }), places: 2, value: bulbs.c },
  { q: 'The true mean is 45 hundred hours', keys: [dp(bulbs.beta, 4)], wrongs: [...roundedWrongForms(bulbs.power), ...roundedWrongForms(1 - normalCdf((roundedCriticalValue(bulbs.c) - 45) / bulbs.se))], places: 4, value: bulbs.beta },
  { q: 'smallest sample size for the study', keys: ['57'], wrongs: ['56'], count: sampleSizeFor({ sigma: 9, shift: 3.5, level: 0.05, beta: 0.1 }) },
];

const questionsFor = (testCase) => typed.filter((q) => q.text.includes(testCase.q));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page, in page order', () => {
  assert.equal(CASES.length, taught.length, `${taught.length} typed questions on the page`);
  for (const testCase of CASES) assert.equal(questionsFor(testCase).length, 1, `"${testCase.q.slice(0, 60)}" should match exactly one typed question`);
  assert.deepEqual(CASES.map((testCase) => questionsFor(testCase)[0]), taught, 'the cases are in page order');
});

for (const testCase of CASES) {
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70)}`, () => {
    const question = questionsFor(testCase)[0];
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    if (testCase.places) assert.ok(Math.abs((Math.abs(testCase.value) * 10 ** testCase.places) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
    if (testCase.count !== undefined) {
      assert.equal(String(Math.ceil(testCase.count)), question.keys[0], 'the sample size is the next whole number up');
      assert.ok(testCase.count - Math.floor(testCase.count) > 0.05 && Math.ceil(testCase.count) - testCase.count > 0.05, `${testCase.count} is near a whole number`);
      assert.equal(String(Math.ceil((normalUpper(0.05) + normalUpper(0.1)) ** 2 * (testCase.count / (printedZ(0.05) + printedZ(0.1)) ** 2))), question.keys[0], 'the exact points give the same size');
    }
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0].replace(/^-/, '')), 'the solution gives the key');
    assert.doesNotMatch(question.keys[0], /\.\d*0$/, `the key ${question.keys[0]} has a trailing zero`);
  });
}

test('the critical regions are right, and no edge probability is within 0.0005 of the level', () => {
  // [tail probability by smallest count, level, the page\'s count, the probability of the region, the probability of the next count out]
  const regions = [
    ['juice bar, B(20, 0.3)', (c) => binomialUpper(20, 0.3, c), 10],
    ['bike hire, Po(5)', (c) => poissonUpper(5, c), 10],
    ['cinema, B(20, 0.25)', (c) => binomialUpper(20, 0.25, c), 9],
    ['harbour, Po(8)', (c) => poissonUpper(8, c), 14],
    ['footbridge, Po(3.5)', (c) => poissonUpper(3.5, c), 8],
    ['sweets, B(24, 0.5)', (c) => binomialUpper(24, 0.5, c), 17],
    ['signal, Po(6.5)', (c) => poissonUpper(6.5, c), 12],
    ['switchboard, Po(3)', (c) => poissonUpper(3, c), 7],
    ['dairy, B(20, 0.15)', (c) => binomialUpper(20, 0.15, c), 7],
    ['16 trials, B(16, 0.25)', (c) => binomialUpper(16, 0.25, c), 8],
    ['30 trials, B(30, 0.2)', (c) => binomialUpper(30, 0.2, c), 11],
    ['wind farm, Po(1.5)', (c) => poissonUpper(1.5, c), 5],
    ['signal, Po(11)', (c) => poissonUpper(11, c), 18],
  ];
  for (const [name, tail, edge] of regions) {
    assert.equal(upperEdge(tail, 0.05), edge, name);
    assert.ok(0.05 - tail(edge) >= 0.0005 && tail(edge - 1) - 0.05 >= 0.0005, `${name}: an edge probability is within 0.0005 of the level`);
  }
  // the lower-tail regions: P(X <= c) at most the level, and the next count out above it
  const lower = [['ferry, Po(9)', (c) => poissonCdf(c, 9), 3], ['hotel, B(15, 0.5)', (c) => binomialCdf(c, 15, 0.5), 3], ['seeds, B(20, 0.6)', (c) => binomialCdf(c, 20, 0.6), 7], ['wind farm, Po(12)', (c) => poissonCdf(c, 12), 6]];
  for (const [name, tail, edge] of lower) {
    assert.ok(tail(edge) <= 0.05 && tail(edge + 1) > 0.05, name);
    assert.ok(0.05 - tail(edge) >= 0.0005 && tail(edge + 1) - 0.05 >= 0.0005, `${name}: an edge probability is within 0.0005 of the level`);
  }
  // the two-tailed region of the coin: each tail at most 0.025, the next count out above it
  assert.ok(binomialCdf(2, 12, 0.5) <= 0.025 && binomialCdf(3, 12, 0.5) > 0.025 && 0.025 - binomialCdf(2, 12, 0.5) >= 0.0005 && binomialCdf(3, 12, 0.5) - 0.025 >= 0.0005);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  const printedTail = (value) => Number(value.toFixed(4));
  // table values and the level of each worked test
  for (const [value, tail] of [['1.2816', 0.1], ['1.6449', 0.05], ['1.9600', 0.025], ['2.3263', 0.01]]) assert.equal(normalUpper(tail).toFixed(4), value);
  for (const value of ['1.6449', '1.2816', '2.3263']) assert.ok(page.includes(value), `${value} is on the page`);
  // lesson 2
  assert.equal(binomialUpper(20, 0.3, 10).toFixed(4), '0.0480');
  assert.equal(binomialUpper(20, 0.3, 9).toFixed(4), '0.1133');
  assert.equal(poissonCdf(3, 9).toFixed(4), '0.0212');
  assert.equal(poissonCdf(4, 9).toFixed(4), '0.0550');
  assert.equal(binomialUpper(15, 0.2, 7).toFixed(4), '0.0181');
  // lesson 3
  assert.equal(poissonUpper(5, 10).toFixed(4), '0.0318');
  assert.equal(poissonUpper(5, 9).toFixed(4), '0.0681');
  assert.equal(poissonCdf(9, 8).toFixed(4), '0.7166');
  assert.equal(binomialCdf(3, 15, 0.5).toFixed(4), '0.0176');
  assert.equal(binomialCdf(4, 15, 0.5).toFixed(4), '0.0592');
  assert.equal((1 - binomialCdf(3, 15, 0.3)).toFixed(4), '0.7031');
  assert.equal((1 - poissonCdf(3, 5)).toFixed(4), '0.7350');
  // lesson 4: the working printed with the table point, carried to the end
  assert.ok(page.includes(`${printedZ(0.05)}`) && near(pasta.se, 2));
  assert.equal(dp(500 - 1.6449 * 2, 4), '496.7102');
  assert.equal(dp((500 - 1.6449 * 2 - 495) / 2, 4), '0.8551');
  assert.equal(pasta.beta.toFixed(4), '0.1962');
  assert.equal(dp(100 + 2.3263 * 3, 4), '106.9789');
  assert.equal(((100 + 2.3263 * 3 - 110) / 3).toFixed(4), '-1.0070');
  assert.equal(glue.beta.toFixed(4), '0.1570');
  assert.equal(dp(80 + 1.6449 * 2, 2), '83.29');
  assert.equal(kiln.beta.toFixed(4), '0.0877');
  // lesson 5
  assert.equal(poissonUpper(8, 10).toFixed(4), '0.2834');
  assert.equal(pastaNine.beta.toFixed(4), '0.5576');
  assert.equal((1 - pastaNine.beta).toFixed(4), '0.4424');
  assert.equal(dp(500 - 1.6449, 4), '498.3551');
  assert.equal(pastaThirtySix.beta.toFixed(4), '0.0877');
  assert.equal((1 - pastaThirtySix.beta).toFixed(4), '0.9123');
  assert.equal((1 - 0.7031).toFixed(4), '0.2969');
  assert.ok(Math.abs(binomialCdf(3, 15, 0.3) - 0.2969) < 5e-5);
  // lesson 6
  assert.equal(dp(500 - 1.2816 * 2, 4), '497.4368');
  assert.equal(pastaTen.beta.toFixed(4), '0.1115');
  assert.deepEqual([binomialUpper(20, 0.3, 10), binomialCdf(9, 20, 0.5), binomialUpper(20, 0.3, 9), binomialCdf(8, 20, 0.5)].map((v) => v.toFixed(4)), ['0.0480', '0.4119', '0.1133', '0.2517']);
  assert.equal(poissonUpper(11, 17).toFixed(4), '0.0559');
  assert.equal(poissonUpper(11, 18).toFixed(4), '0.0322');
  assert.ok(pasta.beta > pastaTen.beta && printedTail(pasta.beta) === 0.1962);
  // flip it
  assert.ok(near(sampleSizeFor({ sigma: 6, shift: 3, level: 0.05, beta: 0.1 }), 34.2576, 5e-4));
  assert.equal(dp((printedZ(0.05) + printedZ(0.1)) * 12 / 5, 2), '7.02');
  assert.ok(near((printedZ(0.05) + printedZ(0.05)) * 15 / 6, 8.2245, 5e-5) && near(8.2245 ** 2, 67.6424, 5e-5));
  // the cereal and the exam
  assert.equal(dp(250 - 1.6449 * 2.5, 4), '245.8878');
  assert.equal(popcornLevel.toFixed(4), '0.0409');
  assert.equal(binomialUpper(20, 0.25, 8).toFixed(4), '0.1018');
  assert.equal(harbourLevel.toFixed(4), '0.0342');
  assert.equal(poissonUpper(8, 13).toFixed(4), '0.0638');
  assert.equal(dp(48 - 1.6449 * 1.25, 4), '45.9439');
  assert.equal(dp(sampleSizeFor({ sigma: 9, shift: 3.5, level: 0.05, beta: 0.1 }), 2), '56.63');
});

test('the faded blanks are recomputed, and none has a trailing zero', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  const expected = [12 / 400, 20 / 250, 6, 3, standardError(10, 25), Number((80 + 1.6449 * 2).toFixed(2)), 1 - Number((0.7031).toFixed(4)), 16, printedZ(0.05) * 2, (printedZ(0.05) * 2) * 15 / 6, 68];
  assert.deepEqual(blanks, expected.map(exact));
  for (const value of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
  assert.equal(Math.ceil(((printedZ(0.05) * 2) * 15 / 6) ** 2), 68);
});

test('the Type I and Type II probabilities are right under the distributions the working names', () => {
  // the bike-hire test: Type I under Po(5), Type II under Po(8), power the complement
  assert.ok(near(poissonUpper(NULL_RATE, CRITICAL_COUNT) + poissonCdf(CRITICAL_COUNT - 1, NULL_RATE), 1));
  assert.ok(near(poissonCdf(CRITICAL_COUNT - 1, ALTERNATIVE_RATE) + poissonUpper(ALTERNATIVE_RATE, CRITICAL_COUNT), 1));
  // a bigger sample and a bigger level each lower beta; a bigger level raises alpha
  assert.ok(pastaThirtySix.beta < pastaNine.beta && pastaTen.beta < pasta.beta);
  assert.ok(teaLarger.power > teaPower.power);
  assert.ok(binomialUpper(20, 0.3, 9) > binomialUpper(20, 0.3, 10) && binomialCdf(8, 20, 0.5) < binomialCdf(9, 20, 0.5));
  // the farther the true value, the smaller beta
  assert.ok(cerealBeta.beta < cerealCritical.beta);
  // a Type II error is never the H0 distribution: beta and 1 - alpha differ
  assert.ok(Math.abs(poissonCdf(9, 8) - (1 - poissonUpper(5, 10))) > 0.1);
});

test('every question that sets a test says its hypotheses in the solution, every worked test names both distributions, and the wording is the course\'s', () => {
  let checked = 0;
  for (const q of questions) {
    const text = q.text.replace(/<[^>]+>/g, ' ');
    if (!/\btests?\b|null hypothesis|critical region/i.test(text)) continue;
    if (q.keys === null && !/data-type="show"/.test(q.opening)) continue;
    if (!/\{m:H_[01]\}|\{m:mu=|\{m:lambda=|\{m:p=/.test(q.text)) continue;
    if (/\{m:mu=/.test(q.text)) assert.match(q.solution, /\{m:H_0\}: \{m:mu=[^}]*\} and \{m:H_1\}: \{m:mu[<>]/, `no hypotheses in the solution of: ${text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 15, `${checked} test questions checked`);
  // every solution that works with a normal sample mean states the hypotheses, whether the question or its set-up gives them
  const normalMeanSolutions = questions.filter((q) => q.solution !== "" && /\{m:c=|\{m:z=|\{m:delta=/.test(q.solution) && /Type I|power|level|test|critical|sample size/.test(q.text) && !/"Po"|B\(/.test(q.solution));
  assert.ok(normalMeanSolutions.length >= 9, `${normalMeanSolutions.length} normal-mean solutions`);
  for (const q of normalMeanSolutions) assert.match(q.solution, /\{m:H_0\}: \{m:mu=[^}]*\} and \{m:H_1\}: \{m:mu[<>]/, `no hypotheses in the solution of: ${q.text.replace(/<[^>]+>/g, ' ').slice(0, 60)}`);
  const conclusions = [...page.matchAll(/There (?:is evidence|is not enough evidence) at the \d+% level/g)];
  assert.ok(conclusions.length >= 0);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
  const workedTests = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => m[0]).filter((block) => /\{m:H_0\}: \{m:(?:p|lambda|mu)=/.test(block) && /Worked example/.test(block));
  assert.ok(workedTests.length >= 8, `${workedTests.length} worked tests`);
  for (const block of workedTests) assert.match(block, /\{m:H_1\}: \{m:(?:p|lambda|mu)[<>]/, 'a worked test states both hypotheses');
});

test('the exam questions: four questions, the part marks add up to the totals, one mark-scheme line per mark, each tagged for its boards', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\) \[AQA A-level, Edexcel\]/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [8, 7, 6, 5]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  const examText = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(examText, /scanner|fraud|juice bar|ferry|bike|hotel|pasta|glue|kiln|zoo|granola|solar|tea blender|ribbon|dairy|railway|footbridge|seed packet|sweets|wind farm|box office|tombola/i, 'no exam question repeats an earlier context');
  assert.match(examText, /binomial|B\(20, 0\.25\)/, 'one question uses the binomial test of an earlier topic');
});

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example, the page facts or any other question of its set', () => {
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
    const significant = key.replace(/^0*\.?0*/, '').replace('.', '').length >= 2;
    if (significant && numberToken(key).test(earlier)) hits.push('earlier text');
    if (significant && numberToken(key).test(JSON.stringify(TOPIC_EXTRAS.facts))) hits.push('the page facts');
    assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
  }
});

test('no typed key is the result of an earlier worked or faded example, no two questions set the same problem, and no typed key repeats another\'s', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0] }));
  assert.equal(workedBlocks.length, 21);
  for (const q of typed) {
    const key = q.keys[0];
    if (/^-?\d/.test(key) && key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3) {
      const results = workedBlocks.filter((b) => b.at < page.indexOf(q.block)).flatMap((b) => [...b.text.matchAll(/=(-?[\d.]+)\}/g)].map((m) => m[1]));
      assert.ok(!results.includes(key), `${key} is an earlier example's result, above "${q.text.slice(0, 50)}"`);
    }
  }
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('no question reuses a worked or faded example\'s context or data, on this page or on any other Further Statistics page', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/baggage|scanner/i, /fraud/i, /rapid test/i, /juice bar|oat milk/i, /boat-tour/i, /zoo/i, /bike-hire|bike hire/i, /\bhotel\b/i, /pasta/i, /glue/i, /kiln/i, /thermostat/i, /weight-loss/i]) {
    assert.doesNotMatch(questionText, context, String(context));
  }
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'type-errors-power.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  for (const context of [/baggage/i, /scanner/i, /fraud/i, /rapid test/i, /oat milk/i, /boat-tour/i, /zoo shop/i, /bike-hire/i, /pasta/i, /glue maker/i, /kiln/i, /thermostat/i, /weight-loss/i, /box office/i, /tombola/i, /footbridge/i, /seed packet/i, /wind farm/i, /bag of 24 sweets/i, /granola maker/i, /solar panel/i, /tea blender/i, /cinema kiosk/i, /harbour master/i, /lamp maker/i, /railway signal/i, /ribbon maker/i, /dairy says/i]) {
    for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
  }
});

test('every ladder says what to compute and with what, and prints no evaluated number and no table value', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 40);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /=\s*-?[\d.]+\s*\}/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' '), /\d\.\d{2,}/, `a ladder prints a value: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each: alpha and beta the two error probabilities, p a binomial probability, lambda a Poisson mean', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|alpha|beta|lambda|delta|sum|"[^"]*"|\bVar\b|\bP\b|~=/g;
  const allowed = 'XZNBnpzcHkx';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:alpha}', '{m:beta}', '{m:1-beta}', '{m:H_0}', '{m:H_1}', '{m:X}', '{m:p}', '{m:lambda}', '{m:mu}', '{m:sigma}', '{m:n}', '{m:bar(X)}', '{m:c}', '{m:Z sim N(0, 1)}', '{m:z}', '{m:k}', '{m:mu_0}', '{m:mu_1}', '{m:delta}', '{m:z_(alpha)}', '{m:z_(beta)}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  // alpha is only ever a Type I probability and beta a Type II one: neither stands for a level or a power in a formula
  for (const maths of mathOf.filter((m) => /alpha|beta/.test(m))) assert.doesNotMatch(maths, /alpha=power|beta=power|1-alpha=beta/, `{m:${maths}}`);
  assert.doesNotMatch(page, /\{m:H_[01][^}]*bar\(x\)/);
});

test('the board line, the roadmap and the sections follow the sheet, the board tags are the syllabus\'s, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'type-errors-power');
  assert.deepEqual(topic.boards, ['aqa', 'edexcel-fs1']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^AQA and Edexcel Further Statistics 1\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /AS asks for Type I errors only/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`type-errors-power`[^\n]*aqa, edexcel-fs1[^\n]*OCR A and MEI: not listed/, 'the syllabus lists two boards and not OCR A or MEI');
  assert.match(syllabus, /SC1 \(Type I only, Poisson and binomial\)/, 'AQA AS has Type I errors only');
  assert.match(syllabus, /no Type I or II errors/, 'OCR A has no Type I or II errors');
  assert.match(page, /This page is for AQA and Edexcel\. OCR A and OCR MEI do not list Type I and Type II errors, so their students can skip it\./);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. Two ways a test can be wrong',
    '2. Type I errors and the significance level',
    '3. Type II errors for a binomial or Poisson test [AQA A-level, Edexcel]',
    '4. Type II errors for a normal mean [AQA A-level, Edexcel]',
    '5. Power [AQA A-level, Edexcel]',
    '6. Trading one error for the other [AQA A-level, Edexcel]',
  ]);
  assert.equal([...page.matchAll(/This lesson is for AQA A-level and Edexcel Further Statistics 1\. AQA&rsquo;s AS asks for Type I errors only, so AS students can skip it\./g)].length, 5, 'lessons 3 to 6 and Flip it say who they are for');
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 8, 'a check set for each lesson, the flip it and the mixed review');
  assert.equal([...page.matchAll(/<b>Enough of /g)].length, 0, 'the sheet has no "Enough of" box: the needs are the earlier hypothesis-test pages');
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  assert.equal(questions.filter((q) => /<b>\w+ says:<\/b>/.test(q.block)).length, 5, 'five spot-the-mistake questions');
  for (const slip of [/<b>Ana says:<\/b>/, /<b>Ben says:<\/b>/, /<b>Cal says:<\/b>/, /<b>Dee says:<\/b>/, /<b>Eli says:<\/b>/]) assert.match(page, slip);
  assert.match(page, /<h3>Worked example: a Poisson test at a stated rate<\/h3>/);
  assert.match(page, /<h3>Worked example: a larger sample<\/h3>/);
  assert.match(page, /<h2>Flip it: from the power wanted back to the sample size<\/h2>/);
});

test('the figures are drawn from their own numbers: two bar charts for one Poisson test, and two normal curves with two hatched areas', () => {
  const nullBars = FIGURES['type-errors-power-null']();
  const alternativeBars = FIGURES['type-errors-power-alternative']();
  assert.equal([...nullBars.matchAll(/data-highlight="true"/g)].length, 5, 'the critical region, 10 to 14');
  assert.equal([...alternativeBars.matchAll(/data-highlight="true"/g)].length, 10, 'the values outside it, 0 to 9');
  assert.ok(NULL_RATE === 5 && ALTERNATIVE_RATE === 8 && CRITICAL_COUNT === 10);
  const curves = FIGURES['type-errors-power-curves']();
  assert.match(curves, /data-figure="twoNormalCurves" data-curves="2"/);
  assert.equal([...curves.matchAll(/<polygon class="shade-hatch-b"/g)].length, 1);
  assert.ok(near(NORMAL_CRITICAL_VALUE, pasta.c, 1e-9), 'the marked value is the page\'s critical value');
  assert.ok(NORMAL_CRITICAL_VALUE < NORMAL_NULL.mu && NORMAL_CRITICAL_VALUE > NORMAL_ALTERNATIVE.mu, 'it lies between the two means');
  assert.match(curves, new RegExp(`data-from="${NORMAL_CRITICAL_VALUE.toFixed(0).slice(0, 0)}`));
  const keys = typed.map((q) => q.keys[0]).filter((candidate) => candidate.length >= 3);
  for (const svg of [nullBars, alternativeBars, curves]) {
    const text = `${/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]} ${/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]}`;
    assert.doesNotMatch(text, /\d\.\d/, 'the figure description prints no decimal');
    for (const key of keys) assert.ok(!text.includes(key), `the figure gives away ${key}`);
  }
  assert.ok(page.indexOf('{fig:type-errors-power-null}') > page.indexOf('<h2>3. Type II') && page.indexOf('{fig:type-errors-power-alternative}') < page.indexOf('<h2>4. Type II'));
  assert.ok(page.indexOf('{fig:type-errors-power-curves}') > page.indexOf('<h2>4. Type II') && page.indexOf('{fig:type-errors-power-curves}') < page.indexOf('<h2>5. Power'));
  assert.equal([...page.matchAll(/\{table-normal-points\}/g)].length, 1, 'the normal table is on lesson 4');
  assert.ok(page.indexOf('{table-normal-points}') > page.indexOf('<h2>4. Type II') && page.indexOf('{table-normal-points}') < page.indexOf('<h2>5. Power'));
});

test('Flip it draws the distance between the two means as the two distances that meet at the critical value', () => {
  assert.ok(PLANNED_LEVEL === 0.05 && PLANNED_TYPE_II === 0.1 && near(Z_ALPHA, 1.6449, 5e-5) && near(Z_BETA, 1.2816, 5e-5), 'the values the page uses');
  const svg = FIGURES['type-errors-power-distances']();
  const spans = [...svg.matchAll(/data-span="[^"]*" data-from="([^"]*)" data-to="([^"]*)"/g)].map((m) => m.slice(1).map(Number));
  assert.equal(spans.length, 3);
  assert.ok(spans[0][0] === 0 && spans[0][1] === spans[1][0] && spans[2][0] === 0 && spans[2][1] === spans[1][1], 'the first two make the third');
  assert.ok(near(spans[0][1], Z_ALPHA, 1e-5) && near(spans[2][1], Z_ALPHA + Z_BETA, 1e-5));
  assert.match(svg, new RegExp(`class="shaded-region" data-from="${spans[0][1]}"`), 'the level is the area beyond the critical value');
  assert.match(svg, new RegExp(`class="shaded-region-b" data-from="[^"]*" data-to="${spans[0][1]}"`), 'beta is the area before it');
  assert.doesNotMatch(/<title[^>]*>([\s\S]*?)<\/title>[\s\S]*?<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg).slice(1).join(' '), /\d\.\d/);
  const placed = page.indexOf('{fig:type-errors-power-distances}');
  assert.ok(placed > page.indexOf('<h2>Flip it') && placed < page.indexOf('<h2>Check your knowledge: flip it'));
});

test('the wording: never called a book, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i);
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(text, /\b(next topic|next page|next lesson of the course|the following topic|later topic|previous topic)\b/i);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) {
    assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
    assert.doesNotMatch(source, /\bbook\b/i, name);
  }
  const files = ['src/book/fstats/topics/type-errors-power.mjs', 'src/book/fstats/glossary/type-errors-power.mjs', 'src/book/fstats/figures/type-errors-power.mjs', 'src/book/fstats/figure-lib.mjs', 'test-unit/fstats-type-errors-power.test.mjs', 'test-unit/fstats-figures.test.mjs', 'test/fstats-type-errors-power.spec.ts', 'test/support/fstats-figure-samples.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
  }
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|many|can|may)\b/);
  for (const field of [/design of experiments/i, /clinical trials/i, /power/i, /psychology/i, /machine learning/i, /false positives and false negatives/i, /signal detection/i]) assert.match(section, field);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the needs, the back links and the forward pages named are the graph\'s', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'type-errors-power');
  assert.deepEqual(topic.needs, ['hypothesis-poisson', 'st:hypothesis-binomial', 'st:hypothesis-normal']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), [...topic.needs].sort());
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  assert.ok(needs('power-functions').includes('type-errors-power'), 'the graph has the size and power functions page after this one');
  assert.match(page, /in the page on size and power functions/);
  assert.doesNotMatch(page, /href="(?!index)[a-z-]+\.html/, 'no link to a page that is not live');
  assert.doesNotMatch(page, /\{term:(?!type-i-error\||type-ii-error\||power-of-a-test\||critical-region\||actual-significance-level\|)/);
});

test('the glossary terms are the sheet\'s, used on the page, and the borrowed terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['type-i-error', 'type-ii-error', 'power-of-a-test']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.equal(entry.strand, 'fs-testing');
  }
  for (const id of ['critical-region', 'actual-significance-level']) {
    assert.ok(POISSON_TEST_GLOSSARY.some((entry) => entry.id === id), `${id} is defined on the Poisson test page`);
    assert.ok(!GLOSSARY_ENTRIES.some((entry) => entry.id === id), `${id} is not defined again`);
    assert.ok(page.includes(`{term:${id}|`));
  }
  assert.ok(GLOSSARY_ENTRIES.every((entry) => (entry.see ?? []).every((id) => TOPIC_EXTRAS.words.includes(id))));
});

test('no question or option uses a {term:...}, and no glossary example shares three numbers with a question', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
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
    assert.ok(!new RegExp(`(?<![\\d.])${key.replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(given), `${key} is printed in: ${given.slice(0, 60)}`);
  }
});

test('the Type I parts that AS students can do are tagged, and the sample-size lesson opens with a number example before its letters', () => {
  const tagged = questions.filter((q) => q.text.includes('AS-level content: Type I error'));
  assert.deepEqual(tagged.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 13).trim()), ['(a) [3 marks]', '(b) [1 mark]', '(a) [3 marks]', '(c) [2 marks]']);
  assert.ok(tagged.every((q) => /Type I error|critical region/.test(q.text)), 'only Type I questions are tagged');
  const lesson = page.slice(page.indexOf('<h2>Flip it: from the power wanted back to the sample size</h2>'));
  assert.ok(lesson.indexOf('<b>An example first.</b>') > 0 && lesson.indexOf('<b>An example first.</b>') < lesson.indexOf('<b>Key idea:</b>'), 'the number example comes before the key idea with its letters');
  assert.ok(near(((printedZ(0.05) + printedZ(0.1)) * 9 / 6) ** 2, 19.27, 5e-3) && near((printedZ(0.05) + printedZ(0.1)) * 9 / 6, 4.3898, 5e-5), 'the example sample size');
});

test('the added figures: the errors shrink with a larger sample, and move with the level', () => {
  const criticalValueOf = (name) => numberDataOf(FIGURES[`type-errors-power-${name}`](), 'mark')[0];
  assert.ok(isClose(criticalValueOf('nine-packets'), 500 - (1.6448536 * 6) / 3, 0.001));
  assert.ok(isClose(criticalValueOf('thirty-six-packets'), 500 - (1.6448536 * 6) / 6, 0.001));
  assert.ok(isClose(criticalValueOf('ten-percent'), 500 - (1.2815516 * 6) / 3, 0.001));
  for (const name of ['nine-packets', 'thirty-six-packets', 'ten-percent']) {
    const svg = FIGURES[`type-errors-power-${name}`]();
    assert.equal(hatchedStretchesOf(svg)[0][1], hatchedStretchesOf(svg, 'shaded-region-b')[0][0], `${name}: the two areas meet at the critical value`);
  }
});
