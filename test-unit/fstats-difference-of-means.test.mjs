// The comparing two means topic page (src/pages/courses/further-statistics/difference-of-means.html): every answer key,
// wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. The normal
// percentage points come from the engine (scripts/fstats-distributions.mjs, normalUpper), and the page's own 3-decimal values
// (1.645, 1.96, 2.326, 2.576) are checked against it. A key is worked out with the exact point and must also come out the same
// when the 3-decimal point on the page is used, and a later part that uses an earlier part's rounded answer gives the same key.
// The checks of docs/course-lessons.md that bite hardest on this page are made: no key printed before it is asked, no
// evaluated number in a ladder, one meaning per letter, hypotheses in every test solution, one mark-scheme line per mark, no
// decision within 2% of its critical value and no p-value within 0.005 of its level, keys away from a rounding boundary and
// with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, DIFFERENCE_MEAN, DIFFERENCE_VARIANCE } from '../src/book/fstats/figures/difference-of-means.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/difference-of-means.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/difference-of-means.mjs';
import { GLOSSARY_ENTRIES as LARGE_SAMPLE_GLOSSARY } from '../src/book/fstats/glossary/large-sample-tests.mjs';
import { GLOSSARY_ENTRIES as CLT_GLOSSARY } from '../src/book/fstats/glossary/central-limit-theorem.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { normalUpper, normalCdf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, textDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'difference-of-means.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => String(Number(value.toFixed(places)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const point = (tail) => normalUpper(tail);
const printedPoint = (tail) => Number(normalUpper(tail).toFixed(3));
const upperTail = (z) => 1 - normalCdf(z);
/** The variance of the difference of two sample means: each term has its own spread and its own size. */
const differenceVariance = (spreadX, countX, spreadY, countY) => spreadX ** 2 / countX + spreadY ** 2 / countY;
const differenceError = (spreadX, countX, spreadY, countY) => Math.sqrt(differenceVariance(spreadX, countX, spreadY, countY));
const testStatistic = (gap, spreadX, countX, spreadY, countY) => gap / differenceError(spreadX, countX, spreadY, countY);
const sumOfSquaredDeviations = (count, total, totalOfSquares) => totalOfSquares - total ** 2 / count;
const estimateS = (count, total, totalOfSquares) => Math.sqrt(sumOfSquaredDeviations(count, total, totalOfSquares) / (count - 1));
/** The least whole size of each of two equal groups, with the same s, for a gap to reach the critical point. */
const wholeGroup = (spread, gap, tail) => Math.ceil(2 * (point(tail) * spread / gap) ** 2 - 1e-9);
/** A limit of an interval for the difference, worked out with the exact point and checked with the page's 3-decimal point. */
const limitOf = (gap, spreadX, countX, spreadY, countY, tail, direction, figures) => {
  const error = differenceError(spreadX, countX, spreadY, countY);
  const exactValue = gap + direction * point(tail) * error;
  assert.equal(sf(exactValue, figures), sf(gap + direction * printedPoint(tail) * error, figures), 'the same limit with the printed point');
  return exactValue;
};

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

// the values the cases share
const ferry = testStatistic(42.5 - 45.6, 7, 50, 6, 40);
const postOfficeZ = testStatistic(11.9 - 9.0, 8, 64, 9, 36);
const postOfficeP = 2 * upperTail(postOfficeZ);
const electricity = testStatistic(41.2 - 44.9, 9.6, 75, 8.4, 90);
const runnersZ = testStatistic(29.3 - 27.5, 5.4, 60, 4.4, 55);
const runnersP = upperTail(runnersZ);
const bulbs = limitOf(1203.1 - 1199.0, 8.4, 100, 6, 80, 0.025, -1, 3);
const bottles = limitOf(502.6 - 500.0, 5.5, 120, 4.8, 90, 0.005, 1, 3);
const additive = point(0.05) * differenceError(9, 60, 7.5, 75);
const tyres = -point(0.01) * differenceError(4.8, 45, 5.6, 70);
const cafes = testStatistic(6.3 - 8.3, 3.5, 40, 4.5, 50);
const taxiZ = testStatistic(9.8 - 7.9, 6.3, 100, 5.6, 105);
const taxiP = 2 * upperTail(taxiZ);
/** The p-value to 4 decimal places when the statistic is first rounded to a number of decimal places, as a table user would. */
const pViaRoundedZ = (z, tails, places) => dp(tails * upperTail(Number(z.toFixed(places))), 4);
/** The distinct keys: the exact p-value, then the p-values from the statistic rounded to 3 and to 2 decimal places. */
const pValueKeys = (z, tails) => [...new Set([dp(tails * upperTail(z), 4), pViaRoundedZ(z, tails, 3), pViaRoundedZ(z, tails, 2)])];
const swimmers = limitOf(31.0 - 28.5, 3.2, 70, 4.1, 80, 0.025, 1, 3);
// exam 1: typing speeds, from totals
const typingSx = estimateS(50, 1020, 21592);
const typingSy = estimateS(60, 1110, 22010);
const typingGap = 1020 / 50 - 1110 / 60;
const typingError = differenceError(typingSx, 50, typingSy, 60);
const typingZ = typingGap / typingError;
const typingLower = limitOf(typingGap, typingSx, 50, typingSy, 60, 0.025, -1, 3);
const eggsZ = testStatistic(63.4 - 61.2, 3.2, 32, 4, 50);
const screenError = differenceError(2.9, 60, 2.1, 49);
const screenLower = limitOf(12.9 - 11.3, 2.9, 60, 2.1, 49, 0.05, -1, 3);
const screenWidth = 2 * point(0.005) * screenError;
const shoeLeast = point(0.025) * differenceError(7.2, 80, 6, 100);

const CASES = [
  // warm-up and recap
  { q: 'Find {m:Var(X-Y)}', keys: ['34'], wrongs: ['-16', '16'] },
  { q: 'random sample of 36 values has {m:s=12}', keys: [exact(12 / Math.sqrt(36))], wrongs: [...roundedWrongForms(12 / 36, { fraction: '1/3' }), '12'] },
  { q: 'random sample of 64 values has a mean of 62.4', keys: [exact((62.4 - 60) / (8 / Math.sqrt(64)))], wrongs: [exact(2.4 / 8), exact(2.4 / (8 / 64))] },
  { q: 'lower limit of a 95% confidence interval for the population mean', keys: [sf(41 - 1.96 * 0.6, 3)], wrongs: [...roundedWrongForms(41 - 1.96 * 6), ...roundedWrongForms(41 - 1.645 * 0.6)], figures: 3, value: 41 - point(0.025) * 0.6 },
  { q: '{m:P(Z < -1.5)}', keys: [dp(normalCdf(-1.5), 4)], wrongs: [dp(upperTail(-1.5), 4), dp(2 * normalCdf(-1.5), 4)], places: 4, value: normalCdf(-1.5) },
  // lesson 1
  { q: 'marrows, in grams', keys: [exact(differenceVariance(5, 20, 7, 35))], wrongs: [exact(5 ** 2 / 20 - 7 ** 2 / 35), exact(7 ** 2 / 35 - 5 ** 2 / 20), exact((5 ** 2 + 7 ** 2) / 20)] },
  { q: 'nitrate levels', keys: [sf(differenceError(2, 16, 3, 9), 3)], wrongs: [exact(differenceVariance(2, 16, 3, 9)), exact(2 / 4 + 3 / 3), ...roundedWrongForms(Math.sqrt(3 ** 2 / 9 - 2 ** 2 / 16))], figures: 3, value: differenceError(2, 16, 3, 9) },
  { q: 'breaking strengths, in newtons, of two yarns', keys: [dp(normalCdf((14.2 - 13.5) / Math.sqrt(0.5)), 4)], wrongs: [dp(normalCdf(-(14.2 - 13.5) / Math.sqrt(0.5)), 4), dp(normalCdf((14.2 - 13.5) / 0.5), 4)], places: 4, value: normalCdf((14.2 - 13.5) / Math.sqrt(0.5)) },
  // lesson 2
  { q: 'crossing times', keys: [sf(ferry, 3)], wrongs: [...roundedWrongForms(-3.1 / differenceVariance(7, 50, 6, 40)), ...roundedWrongForms(-3.1 / (7 / Math.sqrt(50) + 6 / Math.sqrt(40))), sf(-ferry, 3)], figures: 3, value: ferry },
  { q: 'queueing times, in minutes, at two post offices', keys: pValueKeys(postOfficeZ, 2), wrongs: [dp(postOfficeP / 2, 4), dp(1 - postOfficeP, 4)], places: 4, value: postOfficeP },
  // lesson 3
  { q: 'electricity use', keys: [sf(electricity, 3)], wrongs: [...roundedWrongForms(-3.7 / Math.sqrt(9.6 ** 2 / 75 - 8.4 ** 2 / 90)), ...roundedWrongForms(-3.7 / (9.6 / Math.sqrt(75) + 8.4 / Math.sqrt(90))), ...roundedWrongForms(-3.7 / Math.sqrt((9.6 ** 2 + 8.4 ** 2) / 75))], figures: 3, value: electricity },
  { q: 'masses of melons', keys: [sf(differenceError(3.6, 100, 4.5, 75), 3)], wrongs: [...roundedWrongForms(3.6 / 10 + 4.5 / Math.sqrt(75)), ...roundedWrongForms(differenceVariance(3.6, 100, 4.5, 75)), ...roundedWrongForms(Math.sqrt((3.6 ** 2 + 4.5 ** 2) / 100))], figures: 3, value: differenceError(3.6, 100, 4.5, 75) },
  { q: '5 km times', keys: pValueKeys(runnersZ, 1), wrongs: [dp(2 * runnersP, 4), dp(1 - runnersP, 4)], places: 4, value: runnersP },
  // lesson 4
  { q: 'light bulbs', keys: [sf(bulbs, 3)], wrongs: [...roundedWrongForms(4.1 - 1.645 * differenceError(8.4, 100, 6, 80)), ...roundedWrongForms(4.1 + 1.96 * differenceError(8.4, 100, 6, 80))], figures: 3, value: bulbs },
  { q: 'bottling plant', keys: [sf(bottles, 3)], wrongs: [...roundedWrongForms(2.6 - 2.576 * differenceError(5.5, 120, 4.8, 90)), ...roundedWrongForms(2.6 + 1.96 * differenceError(5.5, 120, 4.8, 90))], figures: 3, value: bottles },
  // flip it
  { q: 'petrol additives', keys: [dp(additive, 2)], wrongs: [...roundedWrongForms(1.96 * differenceError(9, 60, 7.5, 75), { places: [2] }), ...roundedWrongForms(1.645 * differenceVariance(9, 60, 7.5, 75), { places: [2] })], places: 2, value: additive },
  { q: 'recovery times, in days', keys: [String(wholeGroup(5.5, 2.5, 0.025))], wrongs: [String(wholeGroup(5.5, 2.5, 0.025) - 1), ...roundedWrongForms(2 * (1.96 * 5.5 / 2.5) ** 2)], value: 2 * (1.96 * 5.5 / 2.5) ** 2 },
  { q: 'brake pad', keys: [sf(tyres, 3)], wrongs: [...roundedWrongForms(-1.645 * differenceError(4.8, 45, 5.6, 70)), ...roundedWrongForms(-2.326 * differenceVariance(4.8, 45, 5.6, 70))], figures: 3, value: tyres },
  // mixed review
  { q: 'adverts, in seconds', keys: [sf(differenceError(4.5, 36, 6, 45), 3)], wrongs: [...roundedWrongForms(4.5 / 6 + 6 / Math.sqrt(45)), ...roundedWrongForms(Math.sqrt((4.5 ** 2 + 6 ** 2) / 36)), ...roundedWrongForms(Math.sqrt(6 ** 2 / 45 - 4.5 ** 2 / 36))], figures: 3, value: differenceError(4.5, 36, 6, 45) },
  { q: 'wait in two cafes', keys: [sf(cafes, 3)], wrongs: [...roundedWrongForms(-2.0 / (3.5 / Math.sqrt(40) + 4.5 / Math.sqrt(50))), ...roundedWrongForms(-2.0 / differenceVariance(3.5, 40, 4.5, 50))], figures: 3, value: cafes },
  { q: 'two plumbing firms', keys: pValueKeys(taxiZ, 2), wrongs: [dp(taxiP / 2, 4), dp(1 - taxiP, 4)], places: 4, value: taxiP },
  { q: 'laps that swimmers complete', keys: [sf(swimmers, 3)], wrongs: [...roundedWrongForms(2.5 + 1.645 * differenceError(3.2, 70, 4.1, 80)), ...roundedWrongForms(2.5 - 1.96 * differenceError(3.2, 70, 4.1, 80))], figures: 3, value: swimmers },
  // exam style
  { q: '(a)</b> [3 marks] Find the test statistic for {m:H_0}: {m:mu_X=mu_Y}, to 3 significant figures', keys: [sf(typingZ, 3)], wrongs: [...roundedWrongForms(typingGap / (typingSx / Math.sqrt(50) + typingSy / Math.sqrt(60))), ...roundedWrongForms(typingGap / Math.sqrt((typingSx ** 2 + typingSy ** 2) / 50))], figures: 3, value: typingZ },
  { q: '(c)</b> [2 marks] Find the lower limit of a 95% confidence interval', keys: [sf(typingLower, 3)], wrongs: [...roundedWrongForms(typingGap - 1.645 * typingError), ...roundedWrongForms(typingGap + 1.96 * typingError)], figures: 3, value: typingLower },
  { q: '(a)</b> [2 marks] Find the value of the test statistic, when the two population means are assumed equal. Give the exact value', keys: [exact(eggsZ)], wrongs: [...roundedWrongForms(2.2 / (3.2 / Math.sqrt(32) + 4 / Math.sqrt(50))), '1.95', exact(2.2 / differenceVariance(3.2, 32, 4, 50)), ...roundedWrongForms(2.2 / Math.sqrt((3.2 ** 2 + 4 ** 2) / 32))] },
  { q: '(a)</b> [3 marks] Find the lower limit of a 90% confidence interval', keys: [sf(screenLower, 3)], wrongs: [...roundedWrongForms(1.6 - 1.96 * screenError), ...roundedWrongForms(1.6 + 1.645 * screenError)], figures: 3, value: screenLower },
  { q: '(c)</b> [2 marks] Find the width of a 99% confidence interval', keys: [sf(screenWidth, 3)], wrongs: [...roundedWrongForms(2.576 * screenError), ...roundedWrongForms(2 * 1.96 * screenError)], figures: 3, value: screenWidth },
  { q: '(a)</b> [2 marks] For a two-tailed test of equal', keys: [sf(shoeLeast, 3)], wrongs: [...roundedWrongForms(1.645 * differenceError(7.2, 80, 6, 100)), ...roundedWrongForms(1.96 * differenceVariance(7.2, 80, 6, 100))], figures: 3, value: shoeLeast },
  { q: '(b)</b> [3 marks] A second trial', keys: [String(wholeGroup(7, 2.5, 0.025))], wrongs: [String(wholeGroup(7, 2.5, 0.025) - 1), ...roundedWrongForms(2 * (1.96 * 7 / 2.5) ** 2)], value: 2 * (1.96 * 7 / 2.5) ** 2 },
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
    // a form listed twice for two slips is listed once on the page, so compare in order of first appearance
    assert.deepEqual(question.wrongs, [...new Set(testCase.wrongs)], 'the wrong-answer values');
    if (testCase.figures) {
      const scale = 10 ** (testCase.figures - 1 - Math.floor(Math.log10(Math.abs(testCase.value))));
      assert.ok(Math.abs((Math.abs(testCase.value) * scale) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
      const shown = Math.abs(testCase.value).toPrecision(testCase.figures);
      assert.ok(!(shown.includes('.') && shown.endsWith('0')), `${shown} has a trailing zero at ${testCase.figures} significant figures`);
    }
    if (testCase.places) assert.ok(Math.abs((Math.abs(testCase.value) * 10 ** testCase.places) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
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

test('a later part that uses an earlier part\'s rounded answer gives the same key by either route', () => {
  // typing speeds: the standard error rounded to 4 decimal places, as printed, in place of the exact one
  const roundedError = Number(typingError.toFixed(4));
  assert.equal(sf(typingGap - 1.96 * roundedError, 3), sf(typingLower, 3));
  assert.equal(sf(typingGap / roundedError, 3), sf(typingZ, 3));
  // the decision of part (b) is the same from the rounded statistic
  assert.ok(Number(typingZ.toFixed(2)) > 1.96);
  // screen time: the standard error rounded to 4 decimal places
  const roundedScreenError = Number(screenError.toFixed(4));
  assert.equal(sf(2 * 2.576 * roundedScreenError, 3), sf(screenWidth, 3));
  assert.equal(sf(1.6 - 1.645 * roundedScreenError, 3), sf(screenLower, 3));
  // eggs: the standard error is exactly 0.8, so rounding changes nothing
  assert.ok(near(differenceError(3.2, 32, 4, 50), 0.8) && near(eggsZ, 2.75));
  // shoes: the standard error rounded to 4 decimal places
  assert.equal(sf(1.96 * Number(differenceError(7.2, 80, 6, 100).toFixed(4)), 3), sf(shoeLeast, 3));
});

test('the critical values on the page are the table\'s: 1.645, 1.96, 2.326 and 2.576 come from the engine, and the table is on the page', () => {
  assert.equal(printedPoint(0.05), 1.645);
  assert.equal(printedPoint(0.025), 1.96);
  assert.equal(printedPoint(0.01), 2.326);
  assert.equal(printedPoint(0.005), 2.576);
  assert.equal([...page.matchAll(/\{table-normal-points\}/g)].length, 1, 'the normal percentage points table is on lesson 2');
  assert.ok(page.indexOf('{table-normal-points}') > page.indexOf('<h2>2. Testing') && page.indexOf('{table-normal-points}') < page.indexOf('<h2>3. Large samples'));
});

test('a table is never read as a typed answer: the only critical value asked for is a multiple-choice question', () => {
  const asked = questions.filter((q) => /percentage points|are the critical values|critical value for/.test(q.text.replace(/<[^>]+>/g, ' ')) && !/Take the multiple/.test(q.text));
  assert.ok(asked.length >= 1);
  for (const q of asked) assert.equal(q.keys, null, `typed: ${q.text.slice(0, 60)}`);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1: the honey jars, the task times, the planks
  assert.ok(near(differenceVariance(6, 36, 8, 16), 5) && near(Math.sqrt(5), 2.236, 5e-4) && near(6 / 6 + 8 / 4, 3));
  assert.ok(near(differenceVariance(4, 16, 5, 25), 2) && near(3 / Math.sqrt(2), 2.121, 5e-4));
  assert.equal(dp(normalCdf(-3 / Math.sqrt(2)), 4), '0.0169');
  assert.ok(near(144 / 9, 16) && near(225 / 25, 9) && near(differenceError(12, 9, 15, 25), 5));
  // lesson 2: the puzzle, the fertiliser, the trains
  assert.ok(near(differenceVariance(12, 30, 16, 40), 11.2) && near(differenceError(12, 30, 16, 40), 3.347, 5e-4) && near(testStatistic(6, 12, 30, 16, 40), 1.793, 5e-4) && near(2 * upperTail(1.793), 0.0730, 5e-5) && near(upperTail(1.793), 0.0365, 5e-5));
  assert.ok(near(1.8 ** 2 / 45, 0.072) && near(1.5 ** 2 / 60, 0.0375) && near(differenceError(1.8, 45, 1.5, 60), 0.3309, 5e-5) && near(testStatistic(0.6, 1.8, 45, 1.5, 60), 1.813, 5e-4) && near(upperTail(1.813), 0.0349, 5e-5));
  assert.ok(near(9 / 25, 0.36) && near(16 / 25, 0.64) && near(differenceError(3, 25, 4, 25), 1) && near(testStatistic(14.3 - 17.0, 3, 25, 4, 25), -2.7));
  assert.ok(near(differenceVariance(7, 50, 6, 40), 1.88) && near(differenceError(7, 50, 6, 40), 1.3711, 5e-5) && near(ferry, -2.2609, 5e-5));
  assert.ok(near(differenceError(8, 64, 9, 36), 1.8028, 5e-5) && near(testStatistic(2.9, 8, 64, 9, 36), 1.6086, 5e-5) && near(upperTail(1.6086), 0.05385, 5e-6) && near(postOfficeP, 0.1077, 5e-5));
  // lesson 3: the journeys, the calls, the homework, the electricity, the apples, the runners
  assert.ok(near(7.5 ** 2 / 120, 0.46875) && near(6.4 ** 2 / 100, 0.4096) && near(differenceError(7.5, 120, 6.4, 100), 0.9372, 5e-5) && near(testStatistic(35.2 - 33.1, 7.5, 120, 6.4, 100), 2.2407, 5e-5));
  assert.ok(near(1480 / 40, 37) && near(1760 / 50, 35.2) && near(sumOfSquaredDeviations(40, 1480, 55384), 624) && near(624 / 39, 16) && near(sumOfSquaredDeviations(50, 1760, 63177), 1225) && near(1225 / 49, 25) && near(differenceError(4, 40, 5, 50), 0.9487, 5e-5) && near(testStatistic(37 - 35.2, 4, 40, 5, 50), 1.897, 5e-4));
  assert.ok(near(15 ** 2 / 225, 1) && near(10 ** 2 / 80, 1.25) && near(differenceError(15, 225, 10, 80), 1.5) && near(testStatistic(41.6 - 45.8, 15, 225, 10, 80), -2.8));
  assert.ok(near(differenceVariance(9.6, 75, 8.4, 90), 2.0128, 5e-5) && near(electricity, -2.6080, 5e-5) && near(differenceVariance(3.6, 100, 4.5, 75), 0.3996, 5e-5) && near(differenceError(3.6, 100, 4.5, 75), 0.6321, 5e-5));
  assert.ok(near(5.4 ** 2 / 60, 0.486) && near(4.4 ** 2 / 55, 0.352) && near(differenceError(5.4, 60, 4.4, 55), 0.9154, 5e-5) && near(testStatistic(1.8, 5.4, 60, 4.4, 55), 1.9663, 5e-5) && near(runnersP, 0.0246, 5e-5));
  // lesson 4: the wheat, the teaching methods, the broadband, the bulbs, the bottles
  assert.ok(near(9.6 ** 2 / 64, 1.44) && near(10.8 ** 2 / 81, 1.44) && near(Math.sqrt(2.88), 1.697, 5e-4) && near(1.96 * 1.697, 3.326, 5e-4));
  assert.deepEqual([dp(3.5 - 1.96 * Math.sqrt(2.88), 2), dp(3.5 + 1.96 * Math.sqrt(2.88), 2)], ['0.17', '6.83']);
  assert.ok(near(differenceError(8, 100, 6, 100), 1) && near(71.2 - 69.0, 2.2) && near(2.2 - 1.96, 0.24) && near(2.2 + 1.96, 4.16) && near(2.2 - 2.576, -0.376) && near(2.2 + 2.576, 4.776));
  assert.ok(near(differenceError(4, 100, 3, 100), 0.5) && near(1.645 * 0.5, 0.8225) && near(1.9 - 0.8225, 1.0775) && near(1.9 + 0.8225, 2.7225) && near(38.4 - 36.5, 1.9));
  assert.ok(near(differenceVariance(8.4, 100, 6, 80), 1.1556, 5e-5) && near(differenceError(8.4, 100, 6, 80), 1.0750, 5e-5) && near(4.1 - 1.96 * 1.0750, 1.9930, 5e-4));
  assert.ok(near(differenceVariance(5.5, 120, 4.8, 90), 0.50808, 5e-6) && near(differenceError(5.5, 120, 4.8, 90), 0.7128, 5e-5) && near(2.6 + 2.576 * 0.7128, 4.4362, 5e-4));
  // flip it: the ovens, the diets, the sports drinks, the additives, the recovery times, the tyres
  assert.ok(near(differenceError(6, 100, 8, 100), 1) && near(1.645 * 1, 1.645));
  assert.ok(near(1.96 * 6 / 2, 5.88) && near(5.88 ** 2, 34.5744, 5e-5) && near(2 * 34.5744, 69.1488, 5e-5) && wholeGroup(6, 2, 0.025) === 70);
  assert.ok(near(8 ** 2 / 100 + 8 ** 2 / 80, 1.44) && near(Math.sqrt(1.44), 1.2) && near(-2.326 * 1.2, -2.7912, 5e-5));
  assert.ok(near(differenceVariance(9, 60, 7.5, 75), 2.1) && near(additive, 2.3838, 5e-4) && near((1.96 * 5.5 / 2.5) ** 2, 18.593, 5e-4) && near(2 * (1.96 * 5.5 / 2.5) ** 2, 37.19, 5e-3) && near(differenceVariance(4.8, 45, 5.6, 70), 0.96) && near(tyres, -2.2790, 5e-4));
  // four times the sample sizes halves the standard error
  assert.ok(near(differenceError(7, 400, 5, 400), differenceError(7, 100, 5, 100) / 2, 1e-12));
  // spot the mistake: Ann, Ben, Cara
  assert.ok(near(36 / 9 - 16 / 16, 3) && near(36 / 9 + 16 / 16, 5) && near(differenceVariance(6, 9, 4, 16), 5));
  assert.ok(near(2 + 1, 3) && near(Math.sqrt(5), 2.236, 5e-4));
  assert.ok(near((3 ** 2 + 6 ** 2) / 9, 5) && near(differenceVariance(3, 9, 6, 36), 2));
  // mixed review
  assert.ok(near(differenceVariance(4.5, 36, 6, 45), 1.3625) && near(4.5 ** 2 / 36, 0.5625) && near(differenceError(4.5, 36, 6, 45), 1.1673, 5e-5));
  assert.ok(near(3.5 ** 2 / 40, 0.30625) && near(4.5 ** 2 / 50, 0.405) && near(differenceError(3.5, 40, 4.5, 50), 0.8434, 5e-5) && near(cafes, -2.3715, 5e-5));
  assert.ok(near(6.3 ** 2 / 100, 0.3969) && near(5.6 ** 2 / 105, 0.29867, 5e-6) && near(differenceError(6.3, 100, 5.6, 105), 0.8340, 5e-5) && near(testStatistic(1.9, 6.3, 100, 5.6, 105), 2.2782, 5e-4) && near(upperTail(2.2782), 0.01136, 5e-6) && near(taxiP, 0.0227, 5e-5));
  assert.ok(near(differenceVariance(3.2, 70, 4.1, 80), 0.35641, 5e-6) && near(differenceError(3.2, 70, 4.1, 80), 0.5970, 5e-5) && near(swimmers, 3.6701, 5e-4));
  // exam 1: the typing speeds
  assert.ok(near(sumOfSquaredDeviations(50, 1020, 21592), 784) && near(typingSx ** 2, 16) && near(sumOfSquaredDeviations(60, 1110, 22010), 1475) && near(typingSy ** 2, 25) && near(1020 / 50, 20.4) && near(1110 / 60, 18.5) && near(typingGap, 1.9));
  assert.ok(near(typingError, 0.8583, 5e-5) && near(typingZ, 2.2137, 5e-4) && near(typingLower, 0.2177, 5e-4));
  // exam 2: the eggs
  assert.ok(near(3.2 ** 2 / 32, 0.32) && near(16 / 50, 0.32) && near(Math.sqrt(0.64), 0.8) && near(eggsZ, 2.75));
  // exam 3: the screen time
  assert.ok(near(2.9 ** 2 / 60, 0.14017, 5e-6) && near(2.1 ** 2 / 49, 0.09) && near(screenError, 0.4798, 5e-5) && near(screenLower, 0.8108, 5e-4) && near(screenWidth, 2.4717, 5e-4));
  // exam 4: the shoes
  assert.ok(near(differenceVariance(7.2, 80, 6, 100), 1.008) && near(Math.sqrt(1.008), 1.0040, 5e-5) && near(shoeLeast, 1.9678, 5e-4) && near(1.96 * 7 / 2.5, 5.488) && near(5.488 ** 2, 30.118, 5e-4) && near(2 * 30.118, 60.236, 5e-3) && wholeGroup(7, 2.5, 0.025) === 61);
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [['16'], ['9'], ['25'], ['5'], ['0.36'], ['0.64'], ['1'], ['-2.7'], ['1'], ['1.25'], ['1.5'], ['-2.8'], ['0.5'], ['0.8225'], ['1.0775'], ['2.7225'], ['1.44'], ['1.2'], ['-2.7912']]);
  assert.deepEqual([144 / 9, 225 / 25, differenceVariance(12, 9, 15, 25), differenceError(12, 9, 15, 25), 9 / 25, 16 / 25, differenceError(3, 25, 4, 25), testStatistic(14.3 - 17.0, 3, 25, 4, 25), 15 ** 2 / 225, 10 ** 2 / 80, differenceError(15, 225, 10, 80), testStatistic(41.6 - 45.8, 15, 225, 10, 80), differenceError(4, 100, 3, 100), 1.645 * 0.5, 1.9 - 1.645 * 0.5, 1.9 + 1.645 * 0.5, differenceVariance(8, 100, 8, 80), differenceError(8, 100, 8, 80), -2.326 * 1.2].map((value) => Number(value.toFixed(9))), [16, 9, 25, 5, 0.36, 0.64, 1, -2.7, 1, 1.25, 1.5, -2.8, 0.5, 0.8225, 1.0775, 2.7225, 1.44, 1.2, -2.7912]);
  for (const [value] of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('no decision is within 2% of its critical value, and no p-value is within 0.005 of its level', () => {
  // [test statistic, critical value it is compared with]
  const decisions = [
    [testStatistic(6, 12, 30, 16, 40), 1.96], [testStatistic(0.6, 1.8, 45, 1.5, 60), 1.645], [testStatistic(-2.7, 3, 25, 4, 25), -1.645], [ferry, 1.96], [testStatistic(2.9, 8, 64, 9, 36), 1.96], [-1.2, -1.645],
    [testStatistic(2.1, 7.5, 120, 6.4, 100), 1.96], [testStatistic(1.8, 4, 40, 5, 50), 1.645], [testStatistic(-4.2, 15, 225, 10, 80), -2.326], [electricity, 1.96], [testStatistic(1.8, 5.4, 60, 4.4, 55), 1.645],
    [testStatistic(3.5, 9.6, 64, 10.8, 81), 1.96], [2.2, 1.96], [2.2, 2.576], [1.9 / 0.5, 1.645], [typingZ, 1.96], [eggsZ, 2.326], [cafes, 1.96], [testStatistic(1.9, 6.3, 100, 5.6, 105), 1.96],
  ];
  for (const [statistic, critical] of decisions) assert.ok(Math.abs(Math.abs(statistic) - Math.abs(critical)) / Math.abs(critical) >= 0.02, `${statistic} is within 2% of ${critical}`);
  const pValues = [[2 * upperTail(testStatistic(6, 12, 30, 16, 40)), 0.05], [upperTail(testStatistic(0.6, 1.8, 45, 1.5, 60)), 0.05], [postOfficeP, 0.05], [2 * upperTail(testStatistic(2.1, 7.5, 120, 6.4, 100)), 0.05],
    [upperTail(testStatistic(1.8, 4, 40, 5, 50)), 0.05], [runnersP, 0.05], [taxiP, 0.05], [2 * upperTail(typingZ), 0.05], [upperTail(eggsZ), 0.01], [normalCdf(-2.8), 0.01], [2 * upperTail(2.2), 0.05], [2 * upperTail(2.2), 0.01]];
  for (const [p, level] of pValues) assert.ok(Math.abs(p - level) >= 0.005, `${p} is within 0.005 of ${level}`);
  // the directions of the decisions as the page states them
  assert.ok(testStatistic(6, 12, 30, 16, 40) < 1.96 && testStatistic(0.6, 1.8, 45, 1.5, 60) > 1.645 && testStatistic(-2.7, 3, 25, 4, 25) < -1.645 && -1.2 > -1.645 && typingZ > 1.96 && eggsZ > 2.326);
  assert.ok(2.2 - 1.96 > 0 && 2.2 - 2.576 < 0, 'the 95% interval excludes 0 and the 99% interval includes it');
  assert.ok(screenLower > 0 && 3.5 - 1.96 * Math.sqrt(2.88) > 0);
});

test('every question that sets a test says its hypotheses in the solution, and the conclusion wording is the course\'s', () => {
  let checked = 0;
  for (const q of questions) {
    const text = q.text.replace(/<[^>]+>/g, ' ');
    if (!/\btests?\b|p-value|null hypothesis|H_0/i.test(text)) continue;
    if (q.keys === null && !/data-type="show"/.test(q.block.slice(0, 60))) continue;
    assert.match(q.solution, /\{m:H_0\}:/, `no hypotheses in the solution of: ${text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 10, `${checked} test questions checked`);
  const worked = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => m[0]).filter((block) => /Test, at the/.test(block));
  assert.ok(worked.length >= 5);
  for (const block of worked) assert.match(block, /\{m:H_0\}: \{m:mu_X=mu_Y\}/, 'a worked test states its hypotheses');
  const conclusions = [...page.matchAll(/There (?:is evidence|is not enough evidence) at the \d+% level/g)];
  assert.ok(conclusions.length >= 6);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [9, 6, 7, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // an earlier topic is used: the estimate s from totals, with divisor n - 1, in question 1
  assert.match(page, /<h3>Question 1 \(9 marks\)<\/h3>\s*<p>[^<]*\{m:sum x=1020\}/);
  const examText = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(examText, /honey|\btask\b|plank|puzzle|fertiliser|train|journey|call centre|homework|wheat|teaching|broadband|oven|diet|sports drink|batter/i, 'no exam question repeats a worked example\'s context');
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

test('no printed value gives a later answer by symmetry: no probability key has its complement printed earlier, no negative key its positive', () => {
  const strip = (html) => html
    .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
    .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');
  const numbersPrinted = (text) => new Set((text.replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) ?? []).map((n) => String(Number(n))));
  for (const q of typed) {
    const key = q.keys[0];
    const earlier = numbersPrinted(strip(page.slice(0, page.indexOf(q.block))));
    if (/^0\.\d{4}$/.test(key)) assert.ok(!earlier.has(String(Number((1 - Number(key)).toFixed(4)))), `the complement of ${key} is printed earlier`);
    if (key.startsWith('-')) assert.ok(!earlier.has(key.slice(1)), `${key} is the negative of a value printed earlier`);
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
  for (const context of [/\bhoney\b/i, /\btask\b/i, /planks?\b/i, /puzzle/i, /fertiliser/i, /\btrains?\b/i, /call centre/i, /homework/i, /\bwheat\b/i, /teaching|taught/i, /broadband/i, /\bovens?\b/i, /\bdiets?\b/i, /sports drinks?/i, /torch batter/i, /journey times/i]) assert.doesNotMatch(questionText, context, String(context));
  for (const parameters of ['1480', '55384', '1760', '63177', '71.2', '52.4', '48.9', '38.4', '36.5', '35.2', '21.4', '20.1', '41.6', '45.8']) assert.ok(!questionText.includes(parameters), parameters);
  // the contexts of the questions (and of the worked examples that no other page uses) are on no other Further Statistics page
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'difference-of-means.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  for (const context of [/marrows/i, /nitrate/i, /\byarns?\b/i, /water taxi/i, /post offices?/i, /electricity/i, /melons/i, /two farms/i, /5 km times/i, /light bulbs/i, /bottling plant/i, /petrol additive/i, /recovery times/i, /brake pads?/i, /radio stations?/i, /two cafes/i, /plumbing firms/i, /swimmers/i, /typing speeds/i, /flocks of ducks/i, /screen time/i, /shoe maker/i, /milk yield/i, /broadband/i, /\bwheat\b/i, /\bovens?\b/i, /sports drinks?/i, /torch batteries/i]) {
    for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
  }
});

test('no two questions on the page set the same problem, and no typed key repeats another question\'s key', () => {
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('every ladder says what to compute and with what, and prints no evaluated number, decimal or value that earns a mark', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 50);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder.replace(/[xX]\s*[<>]?=\s*-?\d+(\.\d+)?/g, ''), /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' '), /\d\.\d/, `a ladder prints a decimal: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each, are introduced in the letters paragraph, and none is used as a name', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|sum|"[^"]*"|\bVar\b|\bP\b|~=|\+-/g;
  const allowed = 'XYZDEnszxyNHab';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:X}', '{m:mu_X}', '{m:sigma_X}', '{m:Y}', '{m:mu_Y}', '{m:sigma_Y}', '{m:n_X}', '{m:n_Y}', '{m:bar(X)}', '{m:bar(Y)}', '{m:bar(x)}', '{m:bar(y)}', '{m:x}', '{m:y}', '{m:s_X}', '{m:s_Y}', '{m:D=bar(X)-bar(Y)}', '{m:E(D)}', '{m:Var(D)}', '{m:Z}', '{m:z}', '{m:H_0}', '{m:H_1}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  assert.match(lettersParagraph, /^<p><b>The letters on this page\.<\/b> For example, a random sample of 50 torch batteries/, 'a number example comes before the letters');
  assert.match(lettersParagraph, /each found with divisor one less than its own sample size/);
  assert.match(lettersParagraph, /The test statistic is the value \{m:z\} worked out from the two samples/);
  // the letters a and b are the multipliers of the rule in Why it works only
  const whyItWorks = page.slice(page.indexOf('<h2>Why it works</h2>'));
  assert.ok(!page.slice(0, page.indexOf('<h2>Why it works</h2>')).match(/\{md?:[^}]*(?<![A-Za-z"])[ab](?![A-Za-z"])[^}]*\}/), 'a and b are used before Why it works');
  assert.match(whyItWorks, /\{m:Var\(aX\+bY\)=a\^2 Var\(X\)\+b\^2 Var\(Y\)\}/);
  assert.doesNotMatch(page, /\{m:H_[01][^}]*bar\(x\)/);
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand) [A-Z]\b/);
  assert.match(page, /In a hypothesis, \{m:mu_X\} and \{m:mu_Y\} are the population means, never the sample means/);
});

test('the board line and the sections follow the sheet, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'difference-of-means');
  assert.deepEqual(topic.boards, ['edexcel-fs2']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2 only \(sections 5\.4 and 5\.5/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /Every lesson on this page is for Edexcel/);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR|MEI/);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`difference-of-means`[^\n]*\| edexcel-fs2 \| Edexcel FS2 5\.4, 5\.5 \|/, 'the syllabus lists Edexcel FS2 only');
  assert.match(syllabus, /intervals and tests for means, including two means/, 'Edexcel Further Statistics 2 has two means');
  // every lesson is for the same one board, so no lesson carries a board tag and none says that other boards can skip it
  assert.deepEqual([...page.matchAll(/\[(Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].map((m) => m[0]), []);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. The difference of two sample means',
    '2. Testing whether two means differ',
    '3. Large samples with unknown variances',
    '4. A confidence interval for the difference',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from a decision back to the difference<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 6, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet names no "Enough of ..." box for this topic, and the page has none: its three needs are linked in the text
  assert.doesNotMatch(page, /Enough of /);
  // the sheet's slips: variances subtracted; standard deviations added; one n used for both samples
  for (const slip of [/subtracts the variances/, /adds the two standard errors of the sample means/, /divides both variances by/]) assert.match(page, slip);
  assert.equal(questions.filter((q) => q.block.includes('says:')).length, 4, 'four spot-the-mistake questions');
  assert.equal(questions.filter((q) => q.block.includes('says:') && (q.block.match(/data-correct/g) ?? []).length === 1).length, 4);
});

test('the figure is drawn from its own numbers: the sample means and their difference, with the part below zero hatched', () => {
  const curve = FIGURES['difference-of-means-curves']();
  assert.match(curve, /data-figure="densityCurve"/);
  assert.match(curve, /data-curves="3"/);
  assert.equal([...curve.matchAll(/class="shaded-region"/g)].length, 1, 'one hatched tail');
  assert.match(curve, /class="shaded-region" data-from="-4" data-to="0"/);
  // the difference of N(10, 1) and N(7, 1) is N(3, 2): the means subtract and the variances add, as in the second worked example
  assert.equal(DIFFERENCE_MEAN, 10 - 7);
  assert.equal(DIFFERENCE_VARIANCE, 1 + 1);
  assert.ok(near(differenceVariance(4, 16, 5, 25), DIFFERENCE_VARIANCE), 'it is the second worked example');
  const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(curve)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(curve)[1] };
  assert.doesNotMatch(`${title} ${desc}`, /\d\.\d/, 'the figure description prints no decimal');
  for (const key of typed.map((q) => q.keys[0]).filter((candidate) => candidate.length >= 3)) assert.ok(!`${title} ${desc}`.includes(key), `the figure gives away ${key}`);
  assert.ok(page.indexOf('{fig:difference-of-means-curves}') > page.indexOf('<h2>1. The difference') && page.indexOf('{fig:difference-of-means-curves}') < page.indexOf('<h2>2. Testing'), 'the figure is in lesson 1');
});

test('the wording: not called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i, 'numerator and denominator, lower and upper limit');
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
  assert.doesNotMatch(text, /\b(next topic|next page|next lesson of the course|the following topic|later topic|previous topic)\b/i);
  for (const [name, source] of Object.entries({ topic: JSON.stringify(TOPIC_EXTRAS), glossary: JSON.stringify(GLOSSARY_ENTRIES) })) assert.doesNotMatch(source, /\b(just|simply|easy|obviously|clearly)\b/i, name);
  const files = ['src/book/fstats/topics/difference-of-means.mjs', 'src/book/fstats/glossary/difference-of-means.mjs', 'src/book/fstats/figures/difference-of-means.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
    assert.doesNotMatch(source, /\bbook\b/i, `${file} does not say book`);
  }
  assert.doesNotMatch(readFileSync(join(root, 'test-unit', 'fstats-difference-of-means.test.mjs'), 'utf8'), /\r/, 'this test has LF line endings');
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/clinical trials/i, /treatment group with a control group/i, /policy evaluation in economics/i, /psychology/i]) assert.match(section, topic);
  assert.doesNotMatch(section, /A\/B testing/i, 'A/B testing is on the large-sample-tests page only');
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the page links back to the topics it builds on, the facts match the needs, and the later topic named is the one the graph says', () => {
  for (const link of ['linear-combinations', 'central-limit-theorem', 'large-sample-tests', 'confidence-intervals']) assert.match(page, new RegExp(`<a href="${link}\\.html">`));
  const topic = TOPICS.find((candidate) => candidate.id === 'difference-of-means');
  assert.deepEqual(topic.needs, ['large-sample-tests', 'linear-combinations', 'confidence-intervals']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), [...topic.needs].sort());
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  // the hero names only the page on paired and two-sample t-tests as using this one: the graph says so
  assert.ok(needs('paired-pooled-t').includes('difference-of-means'));
  assert.match(page, /in the page on paired and two-sample t-tests, which compares two small samples/);
  // the page uses only topics its needs list reaches: later pages are not linked, and the t-distribution is not taught
  const body = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(body, /exponential distribution|continuous random|chi-squared|probability density|degrees of freedom|t-distribution|pooled|F-test/i);
  assert.doesNotMatch(page, /href="(?!index|linear-combinations|central-limit-theorem|large-sample-tests|confidence-intervals)[a-z-]+\.html/);
  assert.doesNotMatch(page, /\{term:(?!p-value\||critical-value\||two-sample-test\|)/);
});

test('the glossary term is the page word this topic owns, it is used on the page, and the borrowed terms are linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['two-sample-test']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.doesNotMatch(JSON.stringify(entry), /\b(top|bottom)\b|\bbook\b/i);
    assert.equal(entry.strand, 'fs-testing');
  }
  assert.ok(LARGE_SAMPLE_GLOSSARY.some((entry) => entry.id === 'test-statistic'), 'defined by the large-sample tests topic');
  assert.ok(CLT_GLOSSARY.some((entry) => entry.id === 'standard-error'), 'defined by the central limit theorem topic');
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => ['test-statistic', 'standard-error', 'p-value', 'critical-value', 'confidence-interval'].includes(entry.id)), 'not defined again');
  // the entry's example: samples of 40 and 50 with means 53 and 51 and both standard deviations 5
  const entry = GLOSSARY_ENTRIES[0];
  assert.ok(near(differenceVariance(5, 40, 5, 50), 25 / 40 + 25 / 50) && near(testStatistic(53 - 51, 5, 40, 5, 50), 1.886, 5e-4));
  assert.match(entry.watch, /The variances add, even though the means subtract/);
  assert.match(entry.example, /the square root of \(25\/40 \+ 25\/50\)/);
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
  assert.ok(multipleChoice.length >= 15);
  for (const q of multipleChoice) {
    assert.equal((q.block.match(/<li data-correct>/g) ?? []).length, 1, q.text.slice(0, 50));
    assert.equal((q.block.match(/<li data-why="/g) ?? []).length, 2, `${q.text.slice(0, 50)}: each wrong option says why`);
  }
  const positions = multipleChoice.map((q) => [...q.block.matchAll(/<li data-(correct|why)/g)].findIndex((m) => m[1] === 'correct'));
  assert.ok(new Set(positions).size >= 3, `the right option is in ${new Set(positions).size} different positions`);
});

test('the two intervals for the methods: one misses 0 and the wider one contains it', () => {
  const svg = FIGURES['difference-of-means-levels']();
  const [lower, upper] = [numberDataOf(svg, 'lower'), numberDataOf(svg, 'upper')];
  [1.96, 2.576].forEach((z, i) => assert.ok(isClose(lower[i], 2.2 - z) && isClose(upper[i], 2.2 + z)));
  assert.deepEqual(textDataOf(svg, 'miss'), ['true', 'false']);
});
