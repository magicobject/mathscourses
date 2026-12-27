// The testing a mean with a large sample topic page (src/pages/courses/further-statistics/large-sample-tests.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. The normal
// percentage points come from the engine (scripts/fstats-distributions.mjs, normalUpper), and the page's own 3-decimal values
// (1.645, 1.96, 2.326, 2.576) are checked against it. A key is worked out with the exact point and must also come out the same
// when the 3-decimal point on the page is used. The checks of docs/course-lessons.md that bite hardest on this page are made:
// no key printed before it is asked, no evaluated number in a ladder, one meaning per letter, hypotheses in every test
// solution, one mark-scheme line per mark, no decision within 2% of its critical value and no p-value within 0.005 of its
// level, keys away from a rounding boundary and with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE } from '../src/book/fstats/figures/large-sample-tests.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/large-sample-tests.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/large-sample-tests.mjs';
import { GLOSSARY_ENTRIES as CLT_GLOSSARY } from '../src/book/fstats/glossary/central-limit-theorem.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { normalUpper, normalCdf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'large-sample-tests.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => String(Number(value.toFixed(places)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const point = (tail) => normalUpper(tail);
const printedPoint = (tail) => Number(normalUpper(tail).toFixed(3));
const standardError = (spread, count) => spread / Math.sqrt(count);
const testStatistic = (mean, claim, spread, count) => (mean - claim) / standardError(spread, count);
const upperTail = (z) => 1 - normalCdf(z);
const sumOfSquaredDeviations = (count, total, totalOfSquares) => totalOfSquares - total ** 2 / count;
const estimateS = (count, total, totalOfSquares) => Math.sqrt(sumOfSquaredDeviations(count, total, totalOfSquares) / (count - 1));
const wholeSample = (spread, gap, tail) => Math.ceil((point(tail) * spread / gap) ** 2 - 1e-9);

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

/** A limit of an interval to 3 significant figures, with the exact point and with the page's 3-decimal point. */
const limit = (mean, spread, count, tail, direction) => {
  const exactValue = mean + direction * point(tail) * standardError(spread, count);
  const printedValue = mean + direction * printedPoint(tail) * standardError(spread, count);
  assert.equal(sf(exactValue, 3), sf(printedValue, 3), 'the same limit with the printed point');
  return exactValue;
};
const bound = (claim, spread, count, tail, direction, places) => {
  const exactValue = claim + direction * point(tail) * standardError(spread, count);
  assert.equal(dp(exactValue, places), dp(claim + direction * printedPoint(tail) * standardError(spread, count), places), 'the same bound with the printed point');
  return exactValue;
};

const pizza = testStatistic(29.72, 30, 1.2, 100);
const mugS = estimateS(40, 10100, 2552590);
const mugZ = testStatistic(10100 / 40, 250, mugS, 40);
const crispP = upperTail(Math.abs(testStatistic(39.55, 40, 2.4, 150)));
const tennis = testStatistic(137.4, 135, 9, 90);
const scooter = limit(60.4, 8.4, 196, 0.025, -1);
const tulip = limit(26.3, 3.6, 81, 0.005, 1);
const gym = bound(45.5, 14, 100, 0.05, 1, 1);
const tank = bound(120, 37.5, 225, 0.01, -1, 1);
const tabletP = upperTail(Math.abs(testStatistic(498.3, 500, 7.2, 100)));
const washer = limit(8.04, 0.12, 100, 0.005, -1);
const busZ = testStatistic(36.4, 35, 5.6, 80);
const cafeS = estimateS(80, 12240, 1884570);
const cafeZ = testStatistic(12240 / 80, 150, cafeS, 80);
const cafeBound = 150 + point(0.05) * standardError(cafeS, 80);
const bottleZ = testStatistic(498.95, 500, 5, 90);
const recycleUpper = limit(19.3, 3.6, 144, 0.025, 1);
const lunchS = estimateS(150, 6480, 283810);
const lunchZ = testStatistic(6480 / 150, 42.5, lunchS, 150);
const lunchP = 2 * upperTail(Math.abs(lunchZ));

const CASES = [
  // warm-up and recap
  { q: 'known standard deviation of 6', keys: [exact(testStatistic(52.5, 50, 6, 36))], wrongs: roundedWrongForms(2.5 / 6, { fraction: '5/12' }) },
  { q: 'sum of squared deviations from the mean of 108', keys: [exact(Math.sqrt(108 / 12))], wrongs: [...roundedWrongForms(Math.sqrt(108 / 13)), '9'] },
  { q: 'variance of 56', keys: [exact(56 / 8)], wrongs: [exact(56 * 8), ...roundedWrongForms(56 / 64, { fraction: '7/8' })] },
  { q: 'find {m:P(Z > 1.8)}', keys: [dp(upperTail(1.8), 4)], wrongs: [dp(1 - upperTail(1.8), 4), dp(2 * upperTail(1.8), 4)], places: 4, value: upperTail(1.8) },
  // lesson 1
  { q: 'pots of yoghurt', keys: [exact(standardError(9, 225))], wrongs: [exact(9 / 225), '9'] },
  { q: 'estimated variance {m:s^2=0.36}', keys: [exact(standardError(Math.sqrt(0.36), 144))], wrongs: [exact(0.36 / Math.sqrt(144)), exact(Math.sqrt(0.36)), exact(0.36 / 144)] },
  // lesson 2
  { q: 'pizza chain', keys: [sf(pizza, 3)], wrongs: [...roundedWrongForms(-0.28 / 1.2), sf(-pizza, 3)], figures: 3, value: pizza },
  { q: 'coffee machine', keys: [sf(mugZ, 3)], wrongs: [...roundedWrongForms(2.5 / mugS), ...roundedWrongForms(2.5 / (Math.sqrt(2340 / 40) / Math.sqrt(40)))], figures: 3, value: mugZ },
  { q: 'paint maker', keys: [exact(testStatistic(2.43, 2.5, 0.2, 64))], wrongs: [exact(-0.07 / 0.2), '2.8'] },
  // lesson 3
  { q: 'A two-tailed test gives a test statistic of 2.31', keys: [dp(2 * upperTail(2.31), 4)], wrongs: [dp(upperTail(2.31), 4), dp(1 - 2 * upperTail(2.31), 4)], places: 4, value: 2 * upperTail(2.31) },
  { q: 'crisp maker', keys: [dp(crispP, 4)], wrongs: [dp(2 * crispP, 4), dp(1 - crispP, 4)], places: 4, value: crispP },
  // lesson 4
  { q: 'tennis ball maker', keys: [sf(tennis, 3)], wrongs: [...roundedWrongForms(2.4 / 9, { fraction: '4/15' }), ...roundedWrongForms(2.4 / (9 / 90))], figures: 3, value: tennis },
  // lesson 5
  { q: 'scooter hire firm', keys: [sf(scooter, 3)], wrongs: [...roundedWrongForms(60.4 - 1.96 * 8.4), ...roundedWrongForms(60.4 - 1.645 * 0.6)], figures: 3, value: scooter },
  { q: 'tulips', keys: [sf(tulip, 3)], wrongs: [...roundedWrongForms(26.3 + 1.96 * 0.4), ...roundedWrongForms(26.3 + 2.576 * 3.6)], figures: 3, value: tulip },
  // flip it
  { q: 'treadmill', keys: [dp(gym, 1)], wrongs: [...roundedWrongForms(45.5 + 1.96 * 1.4), ...roundedWrongForms(45.5 + 1.645 * 14)], places: 1, value: gym },
  { q: 'smallest sample size for which a gap of 2 is significant', keys: [String(wholeSample(8, 2, 0.025))], wrongs: [String(wholeSample(8, 2, 0.025) - 1), ...roundedWrongForms((1.96 * 8 / 2) ** 2)] },
  { q: 'tanks is 120 litres', keys: [dp(tank, 1)], wrongs: [...roundedWrongForms(120 - 1.645 * 2.5, { places: [1] }), ...roundedWrongForms(120 - 2.326 * 37.5)], places: 1, value: tank },
  // mixed review
  { q: 'medicine maker', keys: [dp(tabletP, 4)], wrongs: [dp(2 * tabletP, 4), dp(1 - tabletP, 4)], places: 4, value: tabletP },
  { q: 'steel washers', keys: [sf(washer, 3)], wrongs: [...roundedWrongForms(8.04 - 1.96 * 0.012), ...roundedWrongForms(8.04 - 2.576 * 0.12)], figures: 3, value: washer },
  { q: 'bus company', keys: [sf(busZ, 3)], wrongs: roundedWrongForms(1.4 / 5.6), figures: 3, value: busZ },
  // exam style
  { q: '(a)</b> [3 marks] Find the test statistic for the claim that the mean is 150', keys: [sf(cafeZ, 3)], wrongs: roundedWrongForms(3 / cafeS), figures: 3, value: cafeZ },
  { q: '(c)</b> [2 marks] The manager now says', keys: [sf(cafeBound, 3)], wrongs: [...roundedWrongForms(150 + 1.96 * standardError(cafeS, 80)), ...roundedWrongForms(150 + 1.645 * cafeS)], figures: 3, value: cafeBound },
  { q: '(a)</b> [2 marks] Find the test statistic, to 3 significant figures', keys: [sf(bottleZ, 3)], wrongs: roundedWrongForms(-1.05 / 5), figures: 3, value: bottleZ },
  { q: '(a)</b> [3 marks] Find the upper limit of a 95% confidence interval', keys: [sf(recycleUpper, 3)], wrongs: [...roundedWrongForms(19.3 + 1.645 * 0.3), ...roundedWrongForms(19.3 + 1.96 * 3.6)], figures: 3, value: recycleUpper },
  { q: '(c)</b> [2 marks] Take {m:s=3.6} again', keys: [String(wholeSample(3.6, 0.8, 0.025))], wrongs: [String(wholeSample(3.6, 0.8, 0.025) - 1), ...roundedWrongForms((1.96 * 3.6 / 0.8) ** 2)] },
  { q: '(a)</b> [2 marks] Find the estimate {m:s}', keys: [sf(lunchS, 4)], wrongs: roundedWrongForms(Math.sqrt(sumOfSquaredDeviations(150, 6480, 283810) / 150)), figures: 4, value: lunchS },
  { q: '(b)</b> [3 marks] A parent thinks', keys: [dp(lunchP, 4)], wrongs: [dp(lunchP / 2, 4)], places: 4, value: lunchP },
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
      assert.ok(Math.abs((Math.abs(testCase.value) * scale) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
    }
    if (testCase.places) assert.ok(Math.abs((testCase.value * 10 ** testCase.places) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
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

test('the critical values on the page are the table\'s: 1.645, 1.96, 2.326 and 2.576 come from the engine, and the table is on the page', () => {
  assert.equal(printedPoint(0.05), 1.645);
  assert.equal(printedPoint(0.025), 1.96);
  assert.equal(printedPoint(0.01), 2.326);
  assert.equal(printedPoint(0.005), 2.576);
  assert.equal([...page.matchAll(/\{table-normal-points\}/g)].length, 1, 'the normal percentage points table is on lesson 3');
  assert.ok(page.indexOf('{table-normal-points}') > page.indexOf('<h2>3. p-values') && page.indexOf('{table-normal-points}') < page.indexOf('<h2>4. Saying'));
  assert.equal(TWO_TAILED_FIVE_PERCENT_CRITICAL_VALUE, normalUpper(0.025));
});

test('a table is never read as a typed answer: the only critical value asked for is a multiple-choice question', () => {
  const asked = questions.filter((q) => /percentage points|critical value for/.test(q.text.replace(/<[^>]+>/g, ' ')));
  assert.ok(asked.length >= 1);
  for (const q of asked) assert.equal(q.keys, null, `typed: ${q.text.slice(0, 60)}`);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1
  assert.ok(near(standardError(45, 100), 4.5) && near(standardError(21, 144), 1.75) && near(Math.sqrt(144), 12));
  // lesson 2: the reaction times, the downloads, the ropes
  assert.ok(near(standardError(0.052, 80), 0.005814, 5e-7) && near(testStatistic(0.262, 0.25, 0.052, 80), 2.064, 5e-4));
  assert.equal(sf(testStatistic(0.262, 0.25, 0.052, 80), 3), '2.06');
  assert.ok(near(1290 / 50, 25.8) && near(sumOfSquaredDeviations(50, 1290, 33723), 441) && near(441 / 49, 9) && near(standardError(3, 50), 0.4243, 5e-5) && near(testStatistic(25.8, 25, 3, 50), 1.886, 5e-4));
  assert.equal(sf(testStatistic(25.8, 25, 3, 50), 3), '1.89');
  assert.ok(near(standardError(1.6, 64), 0.2) && near(11.6 - 12, -0.4) && near(testStatistic(11.6, 12, 1.6, 64), -2));
  assert.ok(near(sumOfSquaredDeviations(40, 10100, 2552590), 2340) && near(2340 / 39, 60) && near(Math.sqrt(60), 7.746, 5e-4) && near(standardError(7.746, 40), 1.2247, 5e-4) && near(mugZ, 2.041, 5e-4));
  assert.ok(near(standardError(0.2, 64), 0.025) && near(pizza, -2.3333, 5e-5) && near(standardError(1.2, 100), 0.12));
  // lesson 3: the page loads, the glow sticks, the string
  assert.ok(near(standardError(0.9, 100), 0.09) && near(testStatistic(2.6, 2.4, 0.9, 100), 2.222, 5e-4) && near(upperTail(2.222), 0.01313, 5e-5) && near(2 * 0.01313, 0.02626, 5e-5));
  assert.equal(dp(2 * upperTail(testStatistic(2.6, 2.4, 0.9, 100)), 4), '0.0263');
  assert.ok(near(standardError(0.9, 81), 0.1) && near(testStatistic(7.75, 8, 0.9, 81), -2.5) && near(normalCdf(-2.5), 0.0062, 5e-5));
  assert.ok(near(standardError(7.5, 100), 0.75) && near(testStatistic(51.8, 50, 7.5, 100), 2.4));
  assert.ok(near(upperTail(2.31), 0.01044, 5e-6) && near(standardError(2.4, 150), 0.19596, 5e-6) && near(testStatistic(39.55, 40, 2.4, 150), -2.2964, 5e-5));
  // lesson 4: the biscuits, the cheese, the tennis balls
  assert.ok(near(standardError(1.1, 120), 0.10042, 5e-6) && near(testStatistic(14.25, 14, 1.1, 120), 2.4896, 5e-5));
  assert.ok(near(standardError(9.6, 144), 0.8) && near(testStatistic(198.2, 200, 9.6, 144), -2.25) && near(standardError(9, 90), 0.9487, 5e-5) && near(tennis, 2.5298, 5e-5));
  // lesson 5: the reaction times as an interval, the adverts, the thread
  const halfWidth = point(0.025) * standardError(0.052, 80);
  assert.ok(near(1.96 * 0.005814, 0.011395, 5e-6) && near(0.262 - halfWidth, 0.2506, 5e-5) && near(0.262 + halfWidth, 0.2734, 5e-5));
  assert.deepEqual([dp(0.262 - halfWidth, 3), dp(0.262 + halfWidth, 3)], ['0.251', '0.273']);
  assert.ok(0.25 < 0.262 - halfWidth, 'the claim of 0.25 is below the lower limit');
  assert.ok(near(1.96 * 0.09, 0.1764) && near(4.15 - 0.1764, 3.9736, 5e-5) && near(4.15 + 0.1764, 4.3264, 5e-5) && near(testStatistic(4.15, 4, 0.9, 100), 1.667, 5e-4));
  assert.deepEqual([dp(4.15 - 0.1764, 2), dp(4.15 + 0.1764, 2)], ['3.97', '4.33']);
  assert.ok(near(standardError(7.5, 225), 0.5) && near(1.96 * 0.5, 0.98) && near(51.2 + 0.98, 52.18) && near(51.2 - 0.98, 50.22) && 52.5 > 52.18);
  assert.ok(near(standardError(8.4, 196), 0.6) && near(1.96 * 0.6, 1.176) && near(60.4 - 1.176, 59.224, 5e-4) && near(standardError(3.6, 81), 0.4) && near(2.576 * 0.4, 1.0304, 5e-5) && near(26.3 + 1.0304, 27.3304, 5e-5));
  assert.ok(40.2 < 42 && 42 < 43.8, 'the claim of 42 is inside 40.2 to 43.8');
  // flip it: the packs, the sample size, the pumps
  assert.ok(near(standardError(20, 100), 2) && near(500 + 1.645 * 2, 503.29) && near((1.96 * 15 / 3), 9.8) && near(9.8 ** 2, 96.04) && wholeSample(15, 3, 0.025) === 97);
  assert.ok(near(standardError(12, 144), 1) && near(80 - 2.326, 77.674));
  assert.ok(near(standardError(14, 100), 1.4) && near(45.5 + 1.645 * 1.4, 47.803, 5e-4) && near(1.96 * 8 / 2, 7.84) && near(7.84 ** 2, 61.47, 5e-3) && near(standardError(37.5, 225), 2.5) && near(120 - 2.326 * 2.5, 114.185, 5e-4));
  // the standard error is proportional to 1 over the square root of n: four times the sample size halves it
  assert.ok(near(standardError(10, 400), standardError(10, 100) / 2, 1e-12));
  // spot the mistake: Ann, Ben
  assert.ok(near((62 - 60) / 10, 0.2) && near(standardError(10, 100), 1) && near((62 - 60) / 1, 2) && near(1200 / 59, 20.339, 5e-4) && near(1200 / 60, 20));
  // mixed review
  assert.ok(near(standardError(7.2, 100), 0.72) && near(testStatistic(498.3, 500, 7.2, 100), -2.3611, 5e-5) && near(standardError(0.12, 100), 0.012) && near(2.576 * 0.012, 0.03091, 5e-6) && near(8.04 - 0.03091, 8.0091, 5e-5));
  assert.ok(Math.abs(-1.2) < 1.96);
  // exam style 1: the cafe
  assert.ok(near(12240 / 80, 153) && near(sumOfSquaredDeviations(80, 12240, 1884570), 11850) && near(11850 / 79, 150) && near(Math.sqrt(150), 12.247, 5e-4) && near(standardError(12.247, 80), 1.3693, 5e-4) && near(cafeZ, 2.1909, 5e-4) && near(150 + 1.645 * 1.3693, 152.25, 5e-3));
  // exam style 2: the bottles
  assert.ok(near(standardError(5, 90), 0.5270, 5e-5) && near(bottleZ, -1.992, 5e-4));
  // exam style 3: the recycling
  assert.ok(near(standardError(3.6, 144), 0.3) && near(1.96 * 0.3, 0.588) && near(19.3 + 0.588, 19.888) && near(19.3 - 0.588, 18.712) && 20 > 19.888 && near(1.96 * 3.6 / 0.8, 8.82) && near(8.82 ** 2, 77.79, 5e-3));
  // exam style 4: the lunches
  assert.ok(near(sumOfSquaredDeviations(150, 6480, 283810), 3874) && near(3874 / 149, 26) && near(lunchS, 5.099, 5e-4) && near(6480 / 150, 43.2) && near(standardError(5.099, 150), 0.4163, 5e-5) && near(lunchZ, 1.6813, 5e-4));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [['12'], ['1.75'], ['0.2'], ['-0.4'], ['-2'], ['0.75'], ['2.4'], ['12'], ['0.8'], ['-2.25'], ['0.5'], ['0.98'], ['52.18'], ['1'], ['77.674']]);
  assert.deepEqual([Math.sqrt(144), standardError(21, 144), standardError(1.6, 64), 11.6 - 12, testStatistic(11.6, 12, 1.6, 64), standardError(7.5, 100), testStatistic(51.8, 50, 7.5, 100), Math.sqrt(144), standardError(9.6, 144), testStatistic(198.2, 200, 9.6, 144), standardError(7.5, 225), 1.96 * 0.5, 51.2 + 0.98, standardError(12, 144), 80 - 2.326 * 1].map((value) => Number(value.toFixed(9))), [12, 1.75, 0.2, -0.4, -2, 0.75, 2.4, 12, 0.8, -2.25, 0.5, 0.98, 52.18, 1, 77.674]);
  for (const [value] of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('no decision is within 2% of its critical value, and no p-value is within 0.005 of its level', () => {
  // [test statistic, critical value it is compared with]
  const decisions = [
    [testStatistic(0.262, 0.25, 0.052, 80), 1.96], [testStatistic(2.6, 2.4, 0.9, 100), 1.96], [testStatistic(7.75, 8, 0.9, 81), -1.645], [testStatistic(51.8, 50, 7.5, 100), 1.645],
    [testStatistic(14.25, 14, 1.1, 120), 1.96], [testStatistic(198.2, 200, 9.6, 144), -1.96], [testStatistic(4.15, 4, 0.9, 100), 1.96], [1.52, 1.645], [cafeZ, 1.96], [bottleZ, -1.645], [bottleZ, -2.326], [lunchZ, 1.96],
  ];
  for (const [statistic, critical] of decisions) assert.ok(Math.abs(statistic - critical) / Math.abs(critical) >= 0.02, `${statistic} is within 2% of ${critical}`);
  const pValues = [[2 * upperTail(testStatistic(2.6, 2.4, 0.9, 100)), 0.05], [normalCdf(-2.5), 0.05], [2 * upperTail(2.4896), 0.05], [crispP, 0.05], [tabletP, 0.05], [lunchP, 0.05], [2 * upperTail(2.31), 0.05], [0.034, 0.05], [2 * upperTail(cafeZ), 0.05], [normalCdf(bottleZ), 0.05], [normalCdf(bottleZ), 0.01]];
  for (const [p, level] of pValues) assert.ok(Math.abs(p - level) >= 0.005, `${p} is within 0.005 of ${level}`);
  // the directions of the decisions as the page states them
  assert.ok(testStatistic(0.262, 0.25, 0.052, 80) > 1.96 && testStatistic(4.15, 4, 0.9, 100) < 1.96 && cafeZ > 1.96 && bottleZ < -1.645 && bottleZ > -2.326 && lunchZ < 1.96);
});

test('every question that sets a test says its hypotheses in the solution, and the conclusion wording is the course\'s', () => {
  let checked = 0;
  for (const q of questions) {
    const text = q.text.replace(/<[^>]+>/g, ' ');
    if (!/\btests?\b|p-value|null hypothesis/i.test(text)) continue;
    if (q.keys === null && !/data-type="show"/.test(q.block.slice(0, 60))) continue;
    if (/test statistic of 2\.31/.test(text)) continue; // a bare table-reading question: no claim to state
    assert.match(q.solution, /\{m:H_0\}:/, `no hypotheses in the solution of: ${text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 14, `${checked} test questions checked`);
  const worked = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => m[0]).filter((block) => /Test, at the/.test(block));
  assert.ok(worked.length >= 5);
  for (const block of worked) assert.match(block, /\{m:H_0\}: \{m:mu=/, 'a worked test states its hypotheses');
  const conclusions = [...page.matchAll(/There (?:is evidence|is not enough evidence) at the \d+% level/g)];
  assert.ok(conclusions.length >= 6);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 14);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 7, 7, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // an earlier topic is used: the estimate s from totals, with divisor n - 1, in questions 1 and 4
  assert.match(page, /<h3>Question 1 \(9 marks\)<\/h3>\s*<p>[^<]*\{m:sum x=12240\}/);
  assert.match(page, /<h3>Question 4 \(6 marks\)<\/h3>\s*<p>[^<]*\{m:sum x=6480\}/);
  const examText = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(examText, /reaction|download|rope|pizza|mug|paint|page load|glow stick|string|biscuit|cheese|tennis|advert|thread|treadmill|pump/i, 'no exam question repeats a worked example\'s context');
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
  assert.ok(workedBlocks.length >= 14);
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').replace(/\d+(?:\.\d+)?%/g, ' ').replace(/\bto \d+ (?:significant figures?|decimal places?)/gi, ' ').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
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

test('no question reuses a worked or faded example\'s context or data, on this page or on any other Further Statistics page', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/reaction/i, /download/i, /\bropes?\b/i, /songs?\b/i, /grapes?/i, /glow stick/i, /page load|pages load|online shop/i, /\bstring\b/i, /biscuit/i, /cheese/i, /advert/i, /cinema/i, /thread/i]) assert.doesNotMatch(questionText, context, String(context));
  for (const parameters of ['0.262', '1290', '33723', '2.6 ', '7.75', '14.25', '198.2', '4.15', '51.2', '218']) assert.ok(!questionText.includes(parameters), parameters);
  // the contexts of the questions are on no other Further Statistics page
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'large-sample-tests.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  for (const context of [/yoghurt/i, /pizza/i, /\bmugs?\b/i, /paint/i, /crisps?/i, /tennis/i, /scooter/i, /tulips?/i, /treadmill/i, /\btanks\b/i, /steel washers/i, /recycling/i, /pupils take/i, /caf&eacute; manager/i, /squash/i, /glow stick/i, /biscuit maker/i, /cheese maker/i, /reaction times? of/i, /string maker/i, /rope maker/i]) {
    for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
  }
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
  assert.ok(questions.length >= 50);
  for (const ladder of ladders) assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
});

test('the letters keep one meaning each, are introduced in the letters paragraph, and none is used as a name', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|sum|"[^"]*"|\bVar\b|\bP\b|~=/g;
  const allowed = 'XZnszxNH';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:mu}', '{m:sigma}', '{m:n}', '{m:bar(X)}', '{m:bar(x)}', '{m:s}', '{m:Z}', '{m:z}', '{m:H_0}', '{m:H_1}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  assert.match(lettersParagraph, /\{m:s\} is the estimate of \{m:sigma\} from a sample, found with divisor \{m:n-1\}/);
  assert.match(lettersParagraph, /The test statistic is the value \{m:z\} worked out from the sample/);
  // in a hypothesis, mu is the population mean: no hypothesis is about the sample mean
  assert.doesNotMatch(page, /\{m:H_[01][^}]*bar\(x\)/);
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand) [A-Z]\b/);
  assert.match(page, /In a hypothesis, \{m:mu\} is the population mean, never the sample mean/);
});

test('the board line, the roadmap and the sections follow the sheet, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'large-sample-tests');
  assert.deepEqual(topic.boards, ['edexcel-fs2', 'ocr', 'mei-major']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the major\)\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|FS1|Further Statistics 1/);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`large-sample-tests`[^\n]*edexcel-fs2, ocr, mei-major[^\n]*Edexcel FS2 5\.5; OCR 5\.05c; MEI H6; AQA: not listed/, 'the syllabus lists the three boards and not AQA');
  assert.match(syllabus, /OCR A\.[^\n]*normal tests and intervals for a mean \(no t/, 'OCR A has normal tests for a mean, with no t');
  assert.match(syllabus, /MEI\.[^\n]*a normal or t test for one mean/, 'MEI has a normal or t test for one mean');
  // no lesson is limited to one board, so no lesson carries a board tag or a "skip it" line
  assert.deepEqual([...page.matchAll(/\[(Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].map((m) => m[0]), []);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /other boards can skip|this lesson is for/i);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /No lesson is limited to one of the three boards/);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. What changes when you do not know the population',
    '2. The test statistic',
    '3. p-values and critical values',
    '4. Saying which assumptions you used',
    '5. Tests and confidence intervals agree',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from a decision back to the data<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 7, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet names no "Enough of ..." box for this topic, and the page has none
  assert.doesNotMatch(page, /Enough of /);
  // the sheet's slips: divisor n in s; the square root of n left out; the population normal by the theorem; a small sample
  for (const slip of [/finds \{m:s\^2\} with divisor \{m:n\}/, /divides by \{m:s\}, the spread of single/, /Never write &ldquo;the population is normal by the central limit theorem&rdquo;/, /sample is small/]) assert.match(page, slip);
  assert.equal(questions.filter((q) => q.block.includes('says:')).length, 4, 'four spot-the-mistake questions');
  assert.equal(questions.filter((q) => q.block.includes('says:') && (q.block.match(/data-correct/g) ?? []).length === 1).length, 4);
});

test('the figure is drawn from its own numbers: the critical region of a two-tailed test at the 5% level', () => {
  const curve = FIGURES['large-sample-tests-critical-region']();
  assert.match(curve, /data-figure="densityCurve"/);
  assert.equal([...curve.matchAll(/class="shaded-region"/g)].length, 2, 'two hatched tails');
  assert.match(curve, /class="shaded-region" data-from="-4" data-to="-1\.959964"/);
  assert.match(curve, /class="shaded-region" data-from="1\.959964" data-to="4"/);
  assert.ok(near(2 * (1 - normalCdf(1.959964)), 0.05, 1e-6), 'the hatched area is 0.05');
  assert.equal([...curve.matchAll(/data-mark="/g)].length, 2);
  const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(curve)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(curve)[1] };
  assert.doesNotMatch(`${title} ${desc}`, /\d\.\d/, 'the figure description prints no decimal');
  for (const key of typed.map((q) => q.keys[0]).filter((candidate) => candidate.length >= 3)) assert.ok(!`${title} ${desc}`.includes(key), `the figure gives away ${key}`);
  assert.ok(page.indexOf('{fig:large-sample-tests-critical-region}') > page.indexOf('<h2>3. p-values') && page.indexOf('{fig:large-sample-tests-critical-region}') < page.indexOf('<h2>4. Saying'), 'the critical region is in lesson 3');
});

test('the wording: not called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  // no claim about which topic comes next, unless the graph says so
  assert.doesNotMatch(text, /\b(next topic|next page|next lesson of the course|the following topic|later topic|previous topic)\b/i);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
  const files = ['src/book/fstats/topics/large-sample-tests.mjs', 'src/book/fstats/glossary/large-sample-tests.mjs', 'src/book/fstats/figures/large-sample-tests.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
    assert.doesNotMatch(source, /\bbook\b/i, `${file} does not say book`);
  }
  assert.doesNotMatch(readFileSync(join(root, 'test-unit', 'fstats-large-sample-tests.test.mjs'), 'utf8'), /\r/, 'this test has LF line endings');
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/A\/B testing/i, /data science/i, /business/i, /econometrics/i, /biostatistics/i]) assert.match(section, topic);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the page links back to the topics it builds on, the facts match the needs, and the later topics named are those the graph says', () => {
  assert.match(page, /<a href="central-limit-theorem\.html">/);
  assert.match(page, /<a href="estimators\.html">/);
  const topic = TOPICS.find((candidate) => candidate.id === 'large-sample-tests');
  assert.deepEqual(topic.needs, ['estimators', 'st:hypothesis-normal']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['estimators', 'st:hypothesis-normal']);
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  // the hero names only the page on comparing two means as using this one: the graph says so
  assert.ok(needs('difference-of-means').includes('large-sample-tests'));
  assert.match(page, /in the page on comparing two means, which tests a difference between two means/);
  // the page uses only topics its needs list reaches: later pages are not linked, and the t-distribution is not named
  const body = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(body, /exponential distribution|continuous random|chi-squared|probability density|degrees of freedom|t-distribution|paired|two-sample/i);
  assert.doesNotMatch(page, /href="(?!index|central-limit-theorem|confidence-intervals|estimators)[a-z-]+\.html/);
  assert.doesNotMatch(page, /\{term:(?!test-statistic\||large-sample-test\||standard-error\||p-value\||critical-value\||critical-region\|)/);
});

test('the glossary terms are the page words this topic owns, they are used on the page, and the borrowed terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['test-statistic', 'large-sample-test']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.doesNotMatch(JSON.stringify(entry), /\b(top|bottom)\b|\bbook\b/i);
    assert.equal(entry.strand, 'fs-testing');
  }
  assert.ok(CLT_GLOSSARY.some((entry) => entry.id === 'standard-error'), 'defined by the central limit theorem topic');
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => ['standard-error', 'p-value', 'critical-value', 'critical-region'].includes(entry.id)), 'not defined again');
  assert.match(page, /\{term:standard-error\|standard error\}/);
  // the entry's example: a sample of 50 values with mean 12.6 and s = 3, tested against 12
  const statistic = GLOSSARY_ENTRIES.find((entry) => entry.id === 'test-statistic');
  assert.equal(sf(testStatistic(12.6, 12, 3, 50), 3), '1.41');
  assert.ok(statistic.example.includes('is 1.41 to 3 significant figures'));
  assert.match(GLOSSARY_ENTRIES.find((entry) => entry.id === 'large-sample-test').watch, /Do not say that the population is normal because of the central limit theorem/);
  assert.ok(GLOSSARY_ENTRIES.every((entry) => (entry.see ?? []).every((id) => [...TOPIC_EXTRAS.words, 'standard-error'].includes(id))), 'each see-also id is a term of this page, or the standard error');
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

test('the multiple-choice questions are one right in each, every wrong option explains itself, and the right option moves about', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.ok(multipleChoice.length >= 20);
  for (const q of multipleChoice) {
    assert.equal((q.block.match(/<li data-correct>/g) ?? []).length, 1, q.text.slice(0, 50));
    assert.equal((q.block.match(/<li data-why="/g) ?? []).length, 2, `${q.text.slice(0, 50)}: each wrong option says why`);
  }
  const positions = multipleChoice.map((q) => [...q.block.matchAll(/<li data-(correct|why)/g)].findIndex((m) => m[1] === 'correct'));
  assert.ok(new Set(positions).size >= 3, `the right option is in ${new Set(positions).size} different positions`);
});

test('the added figures: two equal p-value areas, and a statistic inside the lower tail', () => {
  const pValue = FIGURES['large-sample-tests-p-value']();
  const [lower, upper] = hatchedStretchesOf(pValue);
  assert.equal(lower[1], -upper[0]);
  assert.equal(numberDataOf(pValue, 'point-x')[0], upper[0]);
  const lowerTail = FIGURES['large-sample-tests-lower-tail']();
  assert.deepEqual(numberDataOf(lowerTail, 'point-x'), [-2.5]);
  assert.ok(-2.5 < hatchedStretchesOf(lowerTail)[0][1], 'the statistic is in the critical region');
});

test('the claim picture draws the worked interval, with the claimed mean outside it', () => {
  const figure = FIGURES['large-sample-tests-claim-outside']();
  const [lower] = numberDataOf(figure, 'lower');
  const [upper] = numberDataOf(figure, 'upper');
  const [claimed] = numberDataOf(figure, 'claim');
  assert.ok(Math.abs(lower - 0.2506) < 5e-5 && Math.abs(upper - 0.2734) < 5e-5);
  assert.equal(claimed, 0.25);
  assert.deepEqual(numberDataOf(figure, 'centre'), [0.262]);
  assert.ok(claimed < lower);
});
