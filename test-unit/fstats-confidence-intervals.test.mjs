// The confidence intervals for a mean topic page (src/pages/courses/further-statistics/confidence-intervals.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. The normal
// percentage points come from the engine (scripts/fstats-distributions.mjs, normalUpper), and the page's own 3-decimal values
// (1.96, 2.576, 1.645) are checked against it. A key is worked out with the exact point and must also come out the same when
// the 3-decimal point on the page is used. The checks of docs/course-lessons.md that bite hardest on this page are made: no
// key printed before it is asked, no evaluated number in a ladder, one meaning per letter, one mark-scheme line per mark, keys
// and blanks away from a rounding boundary and with no trailing zero, and the interpretation of an interval stated correctly
// (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, twentyIntervals, SAMPLE_MEANS, POPULATION_MEAN, POPULATION_STANDARD_DEVIATION, SAMPLE_SIZE } from '../src/book/fstats/figures/confidence-intervals.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/confidence-intervals.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/confidence-intervals.mjs';
import { GLOSSARY_ENTRIES as CLT_GLOSSARY } from '../src/book/fstats/glossary/central-limit-theorem.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { normalUpper, normalCdf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, textDataOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const page = readFileSync(join(root, 'src', 'pages', 'courses', 'further-statistics', 'confidence-intervals.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => value.toFixed(places);
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const sum = (values) => values.reduce((total, value) => total + value, 0);
/** The standard normal point with this probability above it, exact and as the page prints it (3 decimal places). */
const point = (tail) => normalUpper(tail);
const printedPoint = (tail) => Number(normalUpper(tail).toFixed(3));
const standardError = (spread, count) => spread / Math.sqrt(count);
/** [lower, upper] of the interval for a mean, from the exact point or from the page's 3-decimal point. */
const interval = (mean, spread, count, tail, { printed = false } = {}) => {
  const halfWidth = (printed ? printedPoint(tail) : point(tail)) * standardError(spread, count);
  return [mean - halfWidth, mean + halfWidth];
};
const sumOfSquaredDeviations = (count, total, totalOfSquares) => totalOfSquares - total ** 2 / count;
const TAIL = { 90: 0.05, 95: 0.025, 98: 0.01, 99: 0.005 };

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

/** A limit to 3 significant figures, checked with the exact point and with the page's 3-decimal point. */
const limit = (mean, spread, count, level, which, figures = 3) => {
  const [exactLower, exactUpper] = interval(mean, spread, count, TAIL[level]);
  const [printedLower, printedUpper] = interval(mean, spread, count, TAIL[level], { printed: true });
  const [fromExact, fromPrinted] = which === 'lower' ? [exactLower, printedLower] : [exactUpper, printedUpper];
  assert.equal(sf(fromExact, figures), sf(fromPrinted, figures), `the ${level}% ${which} limit is the same with the printed point`);
  return { key: sf(fromExact, figures), value: fromExact };
};
const wholeSample = (spread, halfWidthTarget, level) => Math.ceil((point(TAIL[level]) * spread / halfWidthTarget) ** 2 - 1e-9);

const CASES = [
  // warm-up and recap
  { q: 'standard deviation of 12', keys: [exact(12 / Math.sqrt(25))], wrongs: [...roundedWrongForms(12 / 25, { fraction: '12/25' }), '12'] },
  { q: 'sample mean is more than 123', keys: [sf(1 - normalCdf((123 - 120) / standardError(15, 25)), 3)], wrongs: [...roundedWrongForms(1 - normalCdf((123 - 120) / 15)), ...roundedWrongForms(normalCdf((123 - 120) / 3))], figures: 3, value: 1 - normalCdf(1) },
  { q: 'variance of 80', keys: [exact(80 / 16)], wrongs: [exact(80 * 16), ...roundedWrongForms(80 / 256, { fraction: '5/16' })] },
  { q: 'standardised value', keys: [exact((63 - 55) / 4)], wrongs: [exact(63 - 55), exact(4 / (63 - 55))] },
  // lesson 1
  { q: 'paving slab', keys: [exact(10 / Math.sqrt(64))], wrongs: [...roundedWrongForms(10 / 64, { fraction: '5/32' }), '10'] },
  { q: 'runs from 31.4 to 36.2', keys: [exact((31.4 + 36.2) / 2)], wrongs: [exact(36.2 - 31.4), exact((36.2 - 31.4) / 2)] },
  // lesson 2
  { q: 'journey time of a train', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(72.4, 5.2, 40, 95, 'lower')), wrongs: [...roundedWrongForms(72.4 - 1.96 * 5.2), ...roundedWrongForms(72.4 - 1.645 * standardError(5.2, 40))] },
  { q: 'height of a seedling', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(15.6, 0.9, 30, 95, 'upper')), wrongs: [...roundedWrongForms(15.6 + 1.96 * 0.9), ...roundedWrongForms(1.96 * standardError(0.9, 30))] },
  { q: 'bundle of firewood', keys: [sf(point(0.025) * standardError(15, 100), 3)], wrongs: [exact(standardError(15, 100)), exact(2 * 1.96 * standardError(15, 100))], figures: 3, value: point(0.025) * standardError(15, 100) },
  // lesson 3
  { q: 'breaking force of a cable', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(62.3, 6.3, 49, 90, 'lower')), wrongs: [...roundedWrongForms(62.3 - 1.96 * 0.9), ...roundedWrongForms(62.3 - point(0.1) * 0.9)] },
  { q: 'width of a tile', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(8.4, 1.2, 25, 99, 'upper')), wrongs: [...roundedWrongForms(8.4 + 1.96 * 0.24), ...roundedWrongForms(8.4 + point(0.01) * 0.24)] },
  // lesson 4
  { q: 'A 98% confidence interval for a mean is built from each of 400', keys: [exact(0.02 * 400)], wrongs: [exact(0.98 * 400), '2'] },
  { q: 'An 80% confidence interval', keys: [exact(0.8 * 350)], wrongs: [exact(0.2 * 350), '80'] },
  // lesson 5
  { q: 'lorries', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(120, 17, 64, 95, 'upper')), wrongs: roundedWrongForms(120 + 1.96 * 17) },
  { q: 'sheets of metal', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(1710 / 45, Math.sqrt(sumOfSquaredDeviations(45, 1710, 66080) / 44), 45, 99, 'lower')), wrongs: [...roundedWrongForms(38 - 2.576 * 5), ...roundedWrongForms(38 - 1.96 * standardError(5, 45))] },
  // lesson 6
  { q: 'bag of compost', keys: [sf(2 * point(0.025) * standardError(6, 100), 3)], wrongs: [...roundedWrongForms(1.96 * standardError(6, 100)), ...roundedWrongForms(1.96 * 6)], figures: 3, value: 2 * point(0.025) * standardError(6, 100) },
  { q: 'length of a plank', keys: [String(wholeSample(9, 1.2, 95))], wrongs: [String(wholeSample(9, 1.2, 95) - 1), exact(1.96 * 9 / 1.2)] },
  { q: 'sensor reading', keys: [String(wholeSample(2.2, 0.4, 99))], wrongs: [String(wholeSample(2.2, 0.4, 99) - 1), ...roundedWrongForms(2.576 * 2.2 / 0.4)] },
  { q: 'random sample of 75 values', keys: [String(75 * 4)], wrongs: [String(75 * 2), String(75 ** 2)] },
  // lesson 7
  { q: 'fare of a taxi ride', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(63, 14, 49, 95, 'lower')), wrongs: [...roundedWrongForms(63 - 1.96 * 14), ...roundedWrongForms(63 - 1.645 * 2)] },
  // flip it
  { q: 'runs from 48.12 to 51.88', keys: [exact((51.88 - 48.12) / 2)], wrongs: [exact(51.88 - 48.12), '50'] },
  { q: 'runs from 103.04 to 106.96', keys: [String(Math.round((9 / (((106.96 - 103.04) / 2) / 1.96)) ** 2))], wrongs: ['9', exact((9 / ((106.96 - 103.04) / 1.96)) ** 2)] },
  { q: 'lower limit of 18.4', keys: [exact(18.4 + 2.9)], wrongs: [exact(18.4 - 2.9), '2.9'] },
  // mixed review
  { q: 'time to solve a puzzle', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(15.3, 2.4, 36, 95, 'lower')), wrongs: [...roundedWrongForms(15.3 - 1.96 * 2.4), ...roundedWrongForms(15.3 - 1.645 * 0.4)] },
  { q: 'weekly spend', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(25, Math.sqrt(sumOfSquaredDeviations(40, 1000, 25702) / 39), 40, 90, 'upper')), wrongs: [...roundedWrongForms(25 + 1.645 * 18 / Math.sqrt(40)), ...roundedWrongForms(25 + 1.96 * Math.sqrt(18 / 40))] },
  { q: 'error in a measurement', keys: [String(wholeSample(1.5, 0.6, 98))], wrongs: [String(wholeSample(1.5, 0.6, 98) - 1), ...roundedWrongForms(2.326 * 1.5 / 0.6)] },
  // exam style
  { q: '(a)</b> [3 marks] Find the lower limit of a 95% confidence interval for the population mean mass', keys: [dp(interval(24.92, 0.64, 25, 0.025)[0], 2)], wrongs: [dp(24.92 - 1.96 * 0.64, 2)], places: 2, value: interval(24.92, 0.64, 25, 0.025)[0] },
  { q: '(b)</b> [2 marks] Find the upper limit of a 99% confidence interval', keys: [dp(interval(24.92, 0.64, 25, 0.005)[1], 2)], wrongs: [dp(24.92 + 2.576 * 0.64, 2)], places: 2, value: interval(24.92, 0.64, 25, 0.005)[1] },
  { q: '(c)</b> [3 marks] Find the smallest sample size that gives a 95%', keys: [String(wholeSample(0.64, 0.09, 95))], wrongs: [String(wholeSample(0.64, 0.09, 95) - 1), (((1.96 * 0.64) / 0.09) ** 2).toFixed(1), (((1.96 * 0.64) / 0.09) ** 2).toFixed(2), ((point(0.025) * 0.64 / 0.09) ** 2).toFixed(2)].map((x) => String(Number(x))) },
  { q: '(a)</b> [3 marks] Find the upper limit of a 99% confidence interval for the population mean time', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(51.5, 6, 60, 99, 'upper')), wrongs: [...roundedWrongForms(51.5 + 2.576 * 6), ...roundedWrongForms(51.5 + 1.96 * standardError(6, 60))] },
  { q: '(c)</b> [3 marks] Take the population standard deviation to be exactly 6', keys: [String(wholeSample(6, 1.25, 95))], wrongs: [String(wholeSample(6, 1.25, 95) - 1), '88.5', exact((1.96 * 6 / 1.25) ** 2).slice(0, 5)] },
  { q: '(a)</b> [2 marks] Find the lower limit of a 90% confidence interval for the population mean check-in time', keys: [dp(interval(26.4, 4.8, 64, 0.05)[0], 2)], wrongs: [String(Number(dp(26.4 - 1.645 * 4.8, 2)))], places: 2, value: interval(26.4, 4.8, 64, 0.05)[0] },
  { q: '(b)</b> [3 marks] Find the smallest sample size that gives a 99%', keys: [String(wholeSample(4.8, 1.2, 99))], wrongs: [String(wholeSample(4.8, 1.2, 99) - 1), '106.2', '106.16', '106.17'] },
  { q: '(a)</b> [3 marks] Find the lower limit of a 95% confidence interval for the population mean time', ...(({ key, value }) => ({ keys: [key], figures: 3, value }))(limit(1740 / 40, Math.sqrt(sumOfSquaredDeviations(40, 1740, 76010) / 39), 40, 95, 'lower')), wrongs: roundedWrongForms(43.5 - 1.96 * Math.sqrt(320 / 39)) },
  { q: '(c)</b> [2 marks] Take the population standard deviation to be exactly 3.2', keys: [String(wholeSample(3.2, 0.5, 90))], wrongs: [String(wholeSample(3.2, 0.5, 90) - 1), '110.8', '110.82'] },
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
      assert.ok(Math.abs((testCase.value * scale) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
    }
    if (testCase.places) assert.ok(Math.abs((testCase.value * 10 ** testCase.places) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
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

test('the z values on the page are the table\'s: 1.96, 2.576, 1.645, 2.33 and 2.326 come from the engine, and the table is on the page', () => {
  assert.equal(printedPoint(0.025), 1.96);
  assert.equal(printedPoint(0.005), 2.576);
  assert.equal(printedPoint(0.05), 1.645);
  assert.equal(printedPoint(0.01), 2.326);
  assert.equal(sf(point(0.01), 3), '2.33');
  assert.equal([...page.matchAll(/\{table-normal-points\}/g)].length, 2, 'the normal percentage points table is on lessons 2 and 3');
  // every z value the page writes as z=... is one of these
  const written = [...page.matchAll(/\{m:z=(\d\.\d+)[^}]*\}/g)].map((m) => m[1]);
  for (const value of written) assert.ok(['1.96', '2.576', '1.645', '2.33', '2.326'].includes(value), `z=${value}`);
  assert.ok(written.length >= 8);
  // no z value of another level is typed anywhere in the lessons: 1.282, 2.054, 2.807, 1.751
  assert.doesNotMatch(page, /\b(2\.807|1\.751|1\.036)\b/);
});

test('a negative key is accepted as typed (none on this page), and a decimal and a fraction both match', () => {
  assert.ok(matches('0.5', ['0.5'], 'value'));
  assert.ok(matches('1/2', ['0.5'], 'value'));
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1
  assert.ok(near(standardError(18, 36), 3) && near(142 - 2 * 3, 136) && near(142 + 2 * 3, 148) && near((19.6 + 24.2) / 2, 21.9) && near((24.2 - 19.6) / 2, 2.3) && near(standardError(7.5, 25), 1.5) && near(3 * 1.5, 4.5) && near(50 - 4.5, 45.5) && near(50 + 4.5, 54.5));
  assert.ok(near(standardError(10, 64), 1.25) && near((31.4 + 36.2) / 2, 33.8));
  // lesson 2: the cartons, the cuttings, the parcels
  assert.ok(near(standardError(4, 25), 0.8) && near(1.96 * 0.8, 1.568) && near(330 - 1.568, 328.432) && near(330 + 1.568, 331.568));
  assert.ok(near(1620 / 40, 40.5) && near(standardError(3.5, 40), 0.5534, 5e-5) && near(1.96 * 0.5534, 1.0846, 1e-4) && near(40.5 - 1.0846, 39.4154, 1e-4) && near(40.5 + 1.0846, 41.5846, 1e-4));
  const [cuttingLower, cuttingUpper] = interval(40.5, 3.5, 40, 0.025);
  assert.deepEqual([sf(cuttingLower, 3), sf(cuttingUpper, 3)], ['39.4', '41.6']);
  assert.deepEqual([328.432, 331.568].map((v) => dp(v, 1)), ['328.4', '331.6']);
  assert.ok(near(standardError(2, 16), 0.5) && near(1.96 * 0.5, 0.98) && near(18 - 0.98, 17.02) && near(18 + 0.98, 18.98));
  assert.ok(near(standardError(5.2, 40), 0.8222, 5e-5) && near(1.96 * 0.8222, 1.6115, 5e-4) && near(72.4 - 1.6115, 70.79, 5e-3) && near(standardError(0.9, 30), 0.1643, 5e-5) && near(1.96 * 0.1643, 0.3221, 5e-4) && near(15.6 + 0.3221, 15.92, 5e-3) && near(standardError(15, 100), 1.5) && near(1.96 * 1.5, 2.94));
  // lesson 3: the bolts, the swimmer, the cards, and the questions
  assert.ok(near(standardError(0.12, 30), 0.02191, 5e-6) && near(2.576 * 0.02191, 0.05644, 5e-6) && near(25.4 - 0.05644, 25.34, 5e-3) && near(25.4 + 0.05644, 25.46, 5e-3));
  const [boltLower, boltUpper] = interval(25.4, 0.12, 30, 0.005);
  assert.deepEqual([sf(boltLower, 3), sf(boltUpper, 3)], ['25.3', '25.5']);
  assert.ok(near(standardError(1.8, 50), 0.2546, 5e-5) && near(1.645 * 0.2546, 0.4188, 5e-5) && near(9.2 - 0.4188, 8.781, 5e-4) && near(9.2 + 0.4188, 9.619, 5e-4));
  const [swimLower, swimUpper] = interval(9.2, 1.8, 50, 0.05);
  assert.deepEqual([sf(swimLower, 3), sf(swimUpper, 3)], ['8.78', '9.62']);
  assert.ok(near(standardError(3, 36), 0.5) && near(2.576 * 0.5, 1.288) && near(20 - 1.288, 18.712) && near(20 + 1.288, 21.288));
  assert.ok(near(standardError(6.3, 49), 0.9) && near(1.645 * 0.9, 1.4805) && near(62.3 - 1.4805, 60.82, 5e-3) && near(standardError(1.2, 25), 0.24) && near(2.576 * 0.24, 0.6182, 5e-5) && near(8.4 + 0.6182, 9.018, 5e-4));
  // the wider the level, the wider the interval
  const widths = [0.05, 0.025, 0.005].map((tail) => { const [lower, upper] = interval(0, 1, 1, tail); return upper - lower; });
  assert.ok(widths[0] < widths[1] && widths[1] < widths[2]);
  // lesson 4: 190 and 10, 45 and 5, the 400 and the 250
  assert.ok(near(0.95 * 200, 190) && near(200 - 190, 10) && near(0.9 * 50, 45) && near(50 - 45, 5) && near(0.02 * 400, 8) && near(0.8 * 350, 280));
  // lesson 5: the deliveries, the walkers, the calls, and the questions
  assert.ok(near(standardError(9.6, 80), 1.0733, 5e-5) && near(1.96 * 1.0733, 2.1037, 5e-4) && near(36.5 - 2.1037, 34.396, 5e-4) && near(36.5 + 2.1037, 38.604, 5e-4));
  const [deliveryLower, deliveryUpper] = interval(36.5, 9.6, 80, 0.025);
  assert.deepEqual([sf(deliveryLower, 3), sf(deliveryUpper, 3)], ['34.4', '38.6']);
  assert.ok(near(2150 / 50, 43) && near(2150 ** 2 / 50, 92450) && near(sumOfSquaredDeviations(50, 2150, 94000), 1550) && near(1550 / 49, 31.63, 5e-3) && near(Math.sqrt(1550 / 49), 5.624, 5e-4) && near(standardError(5.624, 50), 0.7954, 5e-5) && near(1.96 * 0.7954, 1.559, 5e-4) && near(43 - 1.559, 41.44, 5e-3) && near(43 + 1.559, 44.56, 5e-3));
  const [walkerLower, walkerUpper] = interval(43, Math.sqrt(1550 / 49), 50, 0.025);
  assert.deepEqual([sf(walkerLower, 3), sf(walkerUpper, 3)], ['41.4', '44.6']);
  assert.ok(near(standardError(4.5, 100), 0.45) && near(1.96 * 0.45, 0.882) && near(12.3 - 0.882, 11.418) && near(12.3 + 0.882, 13.182));
  assert.ok(near(standardError(17, 64), 2.125) && near(1.96 * 2.125, 4.165) && near(120 + 4.165, 124.165));
  assert.ok(near(1710 / 45, 38) && near(1710 ** 2 / 45, 64980) && near(66080 - 64980, 1100) && near(1100 / 44, 25) && near(standardError(5, 45), 0.7454, 5e-5) && near(2.576 * 0.7454, 1.920, 5e-4) && near(38 - 1.92, 36.08, 5e-3));
  // lesson 6: the batteries, the posts, the wire, and the questions
  assert.ok(near(1.96 * 5.4, 10.584) && near(10.584 ** 2, 112.02, 5e-3) && wholeSample(5.4, 1, 95) === 113);
  assert.ok(near(160 / 40, 4) && near(3.2 / 2, 1.6) && near(1.96 * 3 / 0.5, 11.76) && near(11.76 ** 2, 138.3, 5e-2) && wholeSample(3, 0.5, 95) === 139);
  assert.ok(near(standardError(6, 100), 0.6) && near(1.96 * 0.6, 1.176) && near(2 * 1.176, 2.352) && near(1.96 * 9 / 1.2, 14.7) && near(14.7 ** 2, 216.09) && near(2.576 * 2.2 / 0.4, 14.168, 5e-4) && near(14.168 ** 2, 200.7, 5e-2));
  // the width is proportional to 1 over the square root of n: four times the sample size halves it
  const widthFor = (count) => { const [lower, upper] = interval(0, 5, count, 0.025); return upper - lower; };
  assert.ok(near(widthFor(300), widthFor(75) / 2, 1e-12));
  // lesson 7: the cereal, the bus timetable, the phone app, and the questions
  assert.ok(near(standardError(12, 50), 1.697, 5e-4) && near(1.96 * 1.697, 3.326, 5e-4) && near(494.8 - 3.326, 491.47, 5e-3) && near(494.8 + 3.326, 498.13, 5e-3));
  const [cerealLower, cerealUpper] = interval(494.8, 12, 50, 0.025);
  assert.deepEqual([dp(cerealLower, 1), dp(cerealUpper, 1)], ['491.5', '498.1']);
  assert.ok(500 > cerealUpper, 'the claim of 500 is above the upper limit');
  assert.ok(near(standardError(3.2, 64), 0.4) && near(1.96 * 0.4, 0.784) && near(11.4 - 0.784, 10.616) && near(11.4 + 0.784, 12.184));
  assert.ok(12 > 11.4 - 0.784 && 12 < 11.4 + 0.784, 'the claim of 12 is inside the interval');
  assert.ok(near(standardError(6, 36), 1) && near(1.96 * 1, 1.96) && near(47.5 - 1.96, 45.54) && near(47.5 + 1.96, 49.46) && 50 > 49.46);
  assert.ok(near(standardError(14, 49), 2) && near(1.96 * 2, 3.92) && near(63 - 3.92, 59.08));
  // the multiple-choice intervals: 9.8 is outside 8.6 to 9.4, 25 is inside 24.1 to 27.9
  assert.ok(9.8 > 9.4 && 25 > 24.1 && 25 < 27.9);
  // flip it
  assert.ok(near((10.09 - 9.11) / 2, 0.49) && near(0.49 / 1.96, 0.25) && near(2 / 0.25, 8) && near(8 ** 2, 64));
  assert.ok(near((43.864 - 36.136) / 2, 3.864) && near(3.864 / 1.5, 2.576) && printedPoint(0.005) === 2.576);
  assert.ok(near((27.02 + 28.98) / 2, 28) && near(28.98 - 28, 0.98) && near(0.98 / 1.96, 0.5) && near(3.5 / 0.5, 7) && near(7 ** 2, 49));
  assert.ok(near((51.88 - 48.12) / 2, 1.88) && near((106.96 - 103.04) / 2, 1.96) && near(1.96 / 1.96, 1) && near(9 / 1, 9) && near(9 ** 2, 81) && near(18.4 + 2.9, 21.3));
  assert.ok(near((64.152 - 53.848) / 2, 5.152) && near(5.152 / 2, 2.576) && 90 !== 99);
  // the intervals of the mc questions at 90% and 95% for a standard error of 2 are narrower than 5.152
  assert.ok(1.645 * 2 < 5.152 && 1.96 * 2 < 5.152);
  // spot the mistake: Ann, Cal, Eve
  assert.ok(near(1.96 * 5, 9.8) && near(40 - 9.8, 30.2) && near(40 + 9.8, 49.8) && near(standardError(5, 25), 1) && near(40 - 1.96, 38.04) && near(40 + 1.96, 41.96));
  assert.ok(near(3.2 / 2, 1.6) && near((21.6 - 18.4), 3.2));
  assert.ok(near((1.96 * 3.1 / 0.6) ** 2, 102.55, 5e-3) && Math.ceil((1.96 * 3.1 / 0.6) ** 2) === 103);
  // mixed review
  assert.ok(near(standardError(2.4, 36), 0.4) && near(1.96 * 0.4, 0.784) && near(15.3 - 0.784, 14.516));
  assert.ok(near(1000 / 40, 25) && near(sumOfSquaredDeviations(40, 1000, 25702), 702) && near(702 / 39, 18) && near(Math.sqrt(18 / 40), 0.6708, 5e-5) && near(1.645 * 0.6708, 1.1035, 5e-4) && near(25 + 1.1035, 26.10, 5e-3));
  assert.ok(near(2.326 * 1.5 / 0.6, 5.815) && near(5.815 ** 2, 33.8, 5e-2) && wholeSample(1.5, 0.6, 98) === 34);
  // exam style 1: the tubs
  assert.ok(near(standardError(0.64, 25), 0.128) && near(24.92 - 1.96 * 0.128, 24.67, 5e-3) && near(24.92 + 2.576 * 0.128, 25.25, 5e-3) && near(1.96 * 0.64 / 0.1, 12.544) && near(12.544 ** 2, 157.4, 5e-2) && wholeSample(0.64, 0.1, 95) === 158);
  // exam style 2: the sprint starts
  assert.ok(near(standardError(6, 60), 0.7746, 5e-5) && near(51.5 + 2.576 * 0.7746, 53.50, 5e-3) && near(51.5 - 2.576 * 0.7746, 49.50, 5e-3) && near(1.96 * 6, 11.76) && near(11.76 ** 2, 138.3, 5e-2) && 54 > 53.5);
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1].split(';'));
  assert.deepEqual(blanks, [['1.5'], ['4.5'], ['0.5'], ['0.98'], ['17.02'], ['18.98'], ['0.5'], ['1.288'], ['18.712'], ['21.288'], ['45'], ['5'], ['0.45'], ['0.882'], ['11.418'], ['13.182'], ['11.76'], ['139'], ['1'], ['1.96'], ['28'], ['0.98'], ['0.5'], ['49']]);
  assert.deepEqual([standardError(7.5, 25), 3 * 1.5, standardError(2, 16), 1.96 * 0.5, 18 - 0.98, 18 + 0.98, standardError(3, 36), 2.576 * 0.5, 20 - 1.288, 20 + 1.288, 0.9 * 50, 50 - 45, standardError(4.5, 100), 1.96 * 0.45, 12.3 - 0.882, 12.3 + 0.882, 1.96 * 3 / 0.5, wholeSample(3, 0.5, 95), standardError(6, 36), 1.96 * 1, (27.02 + 28.98) / 2, 28.98 - 28, 0.98 / 1.96, (3.5 / 0.5) ** 2].map((value) => Number(value.toFixed(9))), [1.5, 4.5, 0.5, 0.98, 17.02, 18.98, 0.5, 1.288, 18.712, 21.288, 45, 5, 0.45, 0.882, 11.418, 13.182, 11.76, 139, 1, 1.96, 28, 0.98, 0.5, 49]);
  for (const [value] of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('the exam questions: the part marks add up to the question totals, one mark-scheme line per mark, and earlier topics are used', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 13);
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
  // no exam question repeats a worked example: the sample size, the interval and the interpretation are asked with new data
  const exam = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(exam, /kettle|carton|cutting|bolt|battery|cereal/i);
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
  assert.ok(workedBlocks.length >= 20);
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

test('no question reuses a worked or faded example\'s context or data: the kettles, cartons, cuttings, parcels, bolts, swimmer, cards, sacks, deliveries, walkers, calls, batteries, posts, wire, cereal, bus timetable and phone app stay in their lessons', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/kettle/i, /carton|juice/i, /cutting/i, /parcel/i, /\bbolts?\b/i, /swimm/i, /\bcards?\b/i, /\bsacks?\b/i, /courier|deliver/i, /walker/i, /phone/i, /batter/i, /fence post/i, /\bwire\b/i, /cereal/i, /bus\b|timetable/i, /\bapp\b/i, /clinic|patient/i, /factory/i, /laborator/i]) assert.doesNotMatch(questionText, context, String(context));
  for (const parameters of ['of 36 kettles', '328.4', '40.5', '1620', '2150', '94000', '36.5', '494.8', '11.4', '47.5 minutes']) assert.ok(!questionText.includes(parameters), parameters);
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
  const allowed = 'XZnszxN';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:mu}', '{m:sigma}', '{m:n}', '{m:bar(X)}', '{m:bar(x)}', '{m:s}', '{m:Z}', '{m:z}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  // z is the multiple of the standard error, and a standardised value in the recap only; s is the estimate with divisor n - 1
  assert.match(lettersParagraph, /\{m:s\} is the estimate of \{m:sigma\} from a sample, found with divisor \{m:n-1\}/);
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand) [A-Z]\b/);
  assert.match(page, /\{m:mu\} is a fixed number that nobody knows/);
});

test('the interval is interpreted correctly: the level belongs to the method, never to one finished interval', () => {
  assert.match(page, /For one finished interval, \{m:mu\} is either inside it or not/);
  assert.match(page, /Do not say &ldquo;the probability that \{m:mu\} lies in this interval is 0\.95&rdquo;/);
  // a "probability that ... in this interval" is only ever quoted as a slip: after "Do not say", in a wrong option, in a worked example that rejects it, or in a Spot the mistake
  const text = page;
  for (const hit of text.matchAll(/probability that (?:there is a 95%|the (?:population )?mean|\{m:mu\})[^<.]*(?:in this interval|between|lies)/gi)) {
    const around = text.slice(Math.max(0, hit.index - 300), hit.index + 300);
    assert.match(around, /Do not say|Saying that|data-why|Is it correct to say|The population mean is a fixed number|says:|data-if/, `an uncorrected claim: ${hit[0]}`);
  }
  assert.match(page, /about 95% of the intervals would contain \{m:mu\}/);
  assert.match(page, /95% confident in the method/);
});

test('the board line, the roadmap and the sections follow the sheet, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'confidence-intervals');
  assert.deepEqual(topic.boards, ['aqa', 'edexcel-fs2', 'ocr', 'mei-major']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Every board: AQA, Edexcel Further Statistics 2, OCR A and OCR MEI \(it is in the major\)\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`confidence-intervals`[^\n]*aqa, edexcel-fs2, ocr, mei-major[^\n]*AQA SH1 to SH3; Edexcel FS2 5\.2, 5\.3, 5\.5; OCR 5\.05d; MEI SI7 to I13/, 'the syllabus lists all four boards');
  assert.match(syllabus, /OCR A\.[^\n]*normal tests and intervals for a mean \(no t/, 'OCR A has intervals for a mean, with no t');
  assert.match(syllabus, /MEI\.[^\n]*intervals with normal or t/, 'MEI has intervals with normal or t');
  // no board tag on the page: the sheet says all boards, so no lesson carries a board in brackets
  assert.deepEqual([...page.matchAll(/\[(Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].map((m) => m[0]), []);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. An interval in place of one number',
    '2. Building a 95% interval',
    '3. Other confidence levels',
    '4. What &ldquo;95% confident&rdquo; means',
    '5. Large samples with unknown variance',
    '6. Width and sample size',
    '7. Using an interval to judge a claim',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from an interval back to its parts<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 9, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet names no "Enough of ..." box for this topic, and the page has none
  assert.doesNotMatch(page, /Enough of /);
  // the sheet's slips: sigma without root n; the one-tail value; half-width given as width; the probability wording; n rounded down
  for (const slip of [/leaves out the division by the square root of the sample size/, /uses 1\.645, the value with 5% in one tail/, /That is the width, twice the half-width/, /The population mean is a fixed number\. The 95% describes the method/, /That rounds down/]) assert.match(page, slip);
  assert.equal(questions.filter((q) => q.block.includes('says:')).length, 5, 'five spot-the-mistake questions');
  assert.equal(questions.filter((q) => q.block.includes('says:') && (q.block.match(/data-correct/g) ?? []).length === 1).length, 5);
});

test('the two figures are drawn from their own numbers: twenty intervals with exactly one miss, and the central area of the normal curve', () => {
  const intervals = twentyIntervals();
  assert.equal(intervals.length, 20);
  const halfWidth = 1.959964 * POPULATION_STANDARD_DEVIATION / Math.sqrt(SAMPLE_SIZE);
  assert.ok(near(halfWidth, 1.959964, 1e-5), 'the half-width is the 95% point, as the standard error is 1');
  const misses = SAMPLE_MEANS.map((m) => Math.abs(m - POPULATION_MEAN) > halfWidth);
  assert.equal(misses.filter(Boolean).length, 1, 'one interval misses the true mean');
  intervals.forEach(([lower, upper], i) => {
    assert.ok(near(lower, SAMPLE_MEANS[i] - halfWidth, 1e-4) && near(upper, SAMPLE_MEANS[i] + halfWidth, 1e-4));
    assert.equal(lower > POPULATION_MEAN || upper < POPULATION_MEAN, misses[i]);
  });
  const stack = FIGURES['confidence-intervals-twenty']();
  assert.match(stack, /data-figure="intervalStack" data-intervals="20"/);
  assert.equal([...stack.matchAll(/data-miss="true"/g)].length, 1);
  assert.equal([...stack.matchAll(/data-miss="false"/g)].length, 19);
  assert.match(stack, /data-mark="50"/);
  assert.equal([...stack.matchAll(/data-end="miss"/g)].length, 2, 'a miss has its own end marks: two open circles');
  const curve = FIGURES['confidence-intervals-central-area']();
  assert.match(curve, /data-figure="densityCurve"/);
  assert.match(curve, /class="shaded-region" data-from="-1\.959964" data-to="1\.959964"/);
  assert.ok(near(normalCdf(1.959964) - normalCdf(-1.959964), 0.95, 1e-6), 'the hatched area is 0.95');
  assert.equal([...curve.matchAll(/data-mark="/g)].length, 2);
  const typedKeys = typed.map((q) => q.keys[0]);
  for (const svg of [stack, curve]) {
    const { title, desc } = { title: /<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], desc: /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1] };
    assert.doesNotMatch(`${title} ${desc}`, /\d\.\d/, 'the figure prints no decimal');
    for (const key of typedKeys.filter((candidate) => candidate.length >= 3)) assert.ok(!`${title} ${desc}`.includes(key), `the figure gives away ${key}`);
  }
  // the description says "almost every" and "one": 19 of 20 cross the line, as drawn
  assert.match(FIGURES['confidence-intervals-twenty']().replace(/\s+/g, ' '), /Almost every solid interval crosses the dashed line\. One dashed interval/);
  assert.ok(page.indexOf('{fig:confidence-intervals-central-area}') > page.indexOf('<h2>2. Building') && page.indexOf('{fig:confidence-intervals-central-area}') < page.indexOf('<h2>3. Other'), 'the central area is in lesson 2');
  assert.ok(page.indexOf('{fig:confidence-intervals-twenty}') > page.indexOf('<h2>4. What') && page.indexOf('{fig:confidence-intervals-twenty}') < page.indexOf('<h2>5. Large'), 'the twenty intervals are in lesson 4');
  assert.match(page, /One misses it\./);
  assert.match(page, /The population standard deviation is 6/);
  assert.equal(POPULATION_STANDARD_DEVIATION / Math.sqrt(SAMPLE_SIZE), 1, 'the sacks of the lesson 4 text: 36 sacks, standard deviation 6');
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
  const files = ['src/book/fstats/topics/confidence-intervals.mjs', 'src/book/fstats/glossary/confidence-intervals.mjs', 'src/book/fstats/figures/confidence-intervals.mjs', 'src/book/fstats/figure-lib.mjs'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
    if (!file.endsWith('figure-lib.mjs')) assert.doesNotMatch(source, /\bbook\b/i, `${file} does not say book`);
  }
  assert.doesNotMatch(readFileSync(join(root, 'test-unit', 'fstats-confidence-intervals.test.mjs'), 'utf8'), /\r/, 'this test has LF line endings');
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const topic of [/medicine/i, /psychology/i, /economics/i, /statistical inference/i, /interval estimation/i, /physics/i, /engineering/i, /margin of error/i, /polls/i]) assert.match(section, topic);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the page links back to the topics it builds on, the facts match the needs, and the later topics named are those the graph says', () => {
  assert.match(page, /<a href="central-limit-theorem\.html">/);
  assert.match(page, /<a href="estimators\.html">/);
  const topic = TOPICS.find((candidate) => candidate.id === 'confidence-intervals');
  assert.deepEqual(topic.needs, ['estimators', 'st:normal']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['estimators', 'st:normal']);
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  // the hero says the t-distribution page and the comparing two means page use this one: the graph says so
  assert.ok(needs('t-tests').includes('confidence-intervals') && needs('difference-of-means').includes('confidence-intervals'));
  assert.match(page, /in the page on the t-distribution, which builds the same interval for a small sample, and in the page on comparing two means/);
  // the page uses only topics its needs list reaches: the t-distribution and tests are named only as later pages
  const lessons = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(lessons, /exponential distribution|continuous random|chi-squared|probability density|hypothesis test|significance level|critical region|degrees of freedom/i);
  assert.doesNotMatch(page, /\{term:(?!confidence-interval\||confidence-limits\||confidence-level\||width-of-an-interval\||standard-error\||estimate\|)/);
});

test('the glossary terms are the page words this topic owns, they are used on the page, and the standard error is linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['confidence-interval', 'confidence-level', 'confidence-limits', 'width-of-an-interval']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.doesNotMatch(JSON.stringify(entry), /\b(top|bottom)\b|\bbook\b/i);
    assert.equal(entry.strand, 'fs-estimation');
  }
  assert.ok(CLT_GLOSSARY.some((entry) => entry.id === 'standard-error'), 'defined by the central limit theorem topic');
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => entry.id === 'standard-error'), 'not defined again');
  assert.match(page, /\{term:standard-error\|standard error\}/);
  // the entries state the interpretation correctly
  const interval = GLOSSARY_ENTRIES.find((entry) => entry.id === 'confidence-interval');
  assert.match(interval.watch, /Do not say that there is a 95% chance that the mean lies in your interval/);
  assert.match(interval.watch, /either in the interval or not/);
  // the entries' examples: the carton interval, the width and the half-width
  assert.deepEqual(interval.example.match(/\d+(?:\.\d+)?/g), ['25', '330', '4', '95', '328.4', '331.6', '1']);
  assert.deepEqual(interval.example.includes('328.4 ml to 331.6 ml'), true);
  assert.deepEqual(interval.def.includes('sigma/√n'), true);
  const [lower, upper] = interval.example.match(/328\.4|331\.6/g).map(Number);
  assert.ok(near((lower + upper) / 2, 330, 1e-9) && near(upper - lower, 3.2, 1e-9) && near((upper - lower) / 2, 1.6, 1e-9));
  const width = GLOSSARY_ENTRIES.find((entry) => entry.id === 'width-of-an-interval');
  assert.match(width.example, /width of 3\.2\. Its half-width is 1\.6, and the sample mean is the midpoint, 330/);
  const interval95 = point(0.025) * standardError(4, 25);
  assert.equal(dp(330 - interval95, 1), '328.4');
  assert.equal(dp(330 + interval95, 1), '331.6');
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

test('the Spot the mistake options are one right in each, and the multiple-choice questions explain every wrong option', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.ok(multipleChoice.length >= 20);
  for (const q of multipleChoice) {
    assert.equal((q.block.match(/<li data-correct>/g) ?? []).length, 1, q.text.slice(0, 50));
    assert.equal((q.block.match(/<li data-why="/g) ?? []).length, 2, `${q.text.slice(0, 50)}: each wrong option says why`);
  }
  const positions = multipleChoice.map((q) => [...q.block.matchAll(/<li data-(correct|why)/g)].findIndex((m) => m[1] === 'correct'));
  assert.ok(new Set(positions).size >= 3, `the right option is in ${new Set(positions).size} different positions`);
  assert.ok(sum([0, 1, 2].map((position) => positions.filter((p) => p === position).length)) === multipleChoice.length);
});

test('the added figures: centred intervals that widen with the level, and claims outside and inside', () => {
  for (const name of ['parts', 'levels', 'claim-outside', 'claim-inside']) {
    const svg = FIGURES[`confidence-intervals-${name}`]();
    const [lower, upper, centre] = ['lower', 'upper', 'centre'].map((end) => numberDataOf(svg, end));
    centre.forEach((middle, i) => assert.ok(isClose((lower[i] + upper[i]) / 2, middle), `${name}: the sample mean is in the middle`));
  }
  const levels = FIGURES['confidence-intervals-levels']();
  const widths = numberDataOf(levels, 'upper').map((upper, i) => upper - numberDataOf(levels, 'lower')[i]);
  assert.ok(widths[0] < widths[1] && widths[1] < widths[2]);
  assert.deepEqual(['claim-outside', 'claim-inside'].map((name) => textDataOf(FIGURES[`confidence-intervals-${name}`](), 'miss')), [['true'], ['false']]);
});
