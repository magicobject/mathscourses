// The t-distribution: small samples topic page (src/pages/courses/further-statistics/t-tests.html): every answer key,
// wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. The t percentage
// points come from the engine (scripts/fstats-distributions.mjs, tUpper), and every 3-decimal value printed on the page
// is checked against it. A key is worked out with the exact point and must come out the same with the 3-decimal point
// on the page. The checks of docs/course-lessons.md that bite hardest on this page are made: no key printed before it is
// asked, no evaluated number in a ladder, one meaning per letter, hypotheses in every test solution, the normal
// assumption stated, one mark-scheme line per mark, no decision within 2% of its critical value, a table read only as
// multiple choice, keys away from a rounding boundary and with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, TAIL_CRITICAL_VALUE, TAIL_DEGREES, tDensity } from '../src/book/fstats/figures/t-tests.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/t-tests.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/t-tests.mjs';
import { GLOSSARY_ENTRIES as LARGE_SAMPLE_GLOSSARY } from '../src/book/fstats/glossary/large-sample-tests.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { tUpper, tCdf, normalUpper, normalCdf } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 't-tests.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const exact = (value) => String(Number(value.toFixed(6)));
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => String(Number(value.toFixed(places)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
const printedT = (tail, nu) => Number(tUpper(tail, nu).toFixed(3));
const printedZ = (tail) => Number(normalUpper(tail).toFixed(3));
const standardError = (spread, count) => spread / Math.sqrt(count);
const tStatistic = (mean, claim, spread, count) => (mean - claim) / standardError(spread, count);
const sampleOf = (values) => {
  const count = values.length;
  const mean = values.reduce((a, b) => a + b) / count;
  const squares = values.reduce((total, x) => total + (x - mean) ** 2, 0);
  return { count, mean, squares, s: Math.sqrt(squares / (count - 1)), sWithN: Math.sqrt(squares / count) };
};

/** A limit mean + direction * t * s / sqrt(n), with the exact point; it must round the same with the printed point. */
const tLimit = (mean, spread, count, tail, direction, round) => {
  const exactValue = mean + direction * tUpper(tail, count - 1) * standardError(spread, count);
  const printedValue = mean + direction * printedT(tail, count - 1) * standardError(spread, count);
  assert.equal(round(exactValue), round(printedValue), 'the same limit with the printed point');
  return exactValue;
};
const threeFigures = (value) => sf(value, 3);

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

const fiveValues = sampleOf([3.2, 4.1, 2.8, 3.9, 4.5]);
const strawberry = tLimit(48.6, 3.3, 12, 0.025, -1, threeFigures);
const strawberrySE = standardError(3.3, 12);
const crane = tLimit(7.42, 0.65, 5, 0.05, 1, threeFigures);
const craneSE = standardError(0.65, 5);
const tram = tStatistic(15.9, 17, 1.4, 7);
const trout = sampleOf([21.5, 22.7, 20.9, 23.2, 21.8, 22.5]);
const troutT = tStatistic(trout.mean, 21.5, trout.s, 6);
const backToS = 1.85 * Math.sqrt(7) / tUpper(0.005, 6);
const largestTwoTailed = tLimit(41.3, 2.5, 10, 0.025, 1, (value) => dp(value, 1));
const birdseedS = Math.sqrt((21270 - 412 ** 2 / 8) / 7);
const birdseedT = tStatistic(412 / 8, 48, birdseedS, 8);
const bearing = tLimit(3.86, 0.21, 5, 0.025, 1, threeFigures);
const loafLower = tLimit(786, 12, 6, 0.05, -1, threeFigures);
const burgers = sampleOf([11.2, 12.5, 10.8, 13.1, 11.9, 12.4, 10.6, 12.8, 12.7]);
const burgerUpper = tLimit(burgers.mean, burgers.s, 9, 0.025, 1, (value) => dp(value, 2));
const oatsT = tStatistic(793.4, 800, 9.6, 12);
const carrotS = Math.sqrt((400.05 - 63 ** 2 / 10) / 9);
const carrotT = tStatistic(6.3, 5.9, carrotS, 10);
const laptopS = 1.8 * Math.sqrt(14) / tUpper(0.025, 13);
const laptopLargest = 27.9 + tUpper(0.05, 13) * 1.8 / tUpper(0.025, 13);

const CASES = [
  // warm-up and recap
  { q: 'squared deviations from the mean of 51.2', keys: [sf(Math.sqrt(51.2 / 8), 3)], wrongs: roundedWrongForms(Math.sqrt(51.2 / 9)), figures: 3, value: Math.sqrt(51.2 / 8) },
  { q: 'known standard deviation of 8', keys: [exact(tStatistic(47, 44, 8, 16))], wrongs: roundedWrongForms(3 / 8, { fraction: '3/8' }) },
  { q: '12.4 to 15.2', keys: [exact((12.4 + 15.2) / 2)], wrongs: [exact((15.2 - 12.4) / 2), exact(15.2 - 12.4)] },
  { q: 'find {m:P(Z < -1.2)}', keys: [dp(normalCdf(-1.2), 4)], wrongs: [dp(1 - normalCdf(-1.2), 4), dp(2 * normalCdf(-1.2), 4)], places: 4, value: normalCdf(-1.2) },
  // lesson 1
  { q: 'sample of 23 values', keys: ['22'], wrongs: ['23', '24'] },
  { q: '3.2, 4.1, 2.8, 3.9 and 4.5', keys: [sf(fiveValues.s, 3)], wrongs: roundedWrongForms(fiveValues.sWithN), figures: 3, value: fiveValues.s },
  // lesson 2
  { q: 'P(-1.812 < T < 1.812)', keys: [exact(1 - 2 * 0.05)], wrongs: ['0.95', exact(2 * 0.05)] },
  // lesson 3
  { q: 'strawberries', keys: [sf(strawberry, 3)], wrongs: [...roundedWrongForms(48.6 - printedZ(0.025) * strawberrySE), ...roundedWrongForms(48.6 - printedT(0.025, 11) * 3.3)], figures: 3, value: strawberry },
  { q: 'paper crane', keys: [sf(crane, 3)], wrongs: [...roundedWrongForms(7.42 + printedZ(0.05) * craneSE), ...roundedWrongForms(7.42 + printedT(0.025, 4) * craneSE)], figures: 3, value: crane },
  // lesson 4
  { q: 'tram company', keys: [sf(tram, 3)], wrongs: [...roundedWrongForms(-1.1 / 1.4, { fraction: '-11/14' }), sf(-tram, 3)], figures: 3, value: tram },
  { q: 'young trout', keys: [sf(troutT, 3)], wrongs: [...roundedWrongForms((trout.mean - 21.5) / standardError(trout.sWithN, 6)), ...roundedWrongForms((trout.mean - 21.5) / trout.s)], figures: 3, value: troutT },
  // flip it
  { q: '11.2 to 14.9', keys: [sf(backToS, 3)], wrongs: [...roundedWrongForms(1.85 * Math.sqrt(7) / printedZ(0.005)), ...roundedWrongForms(1.85 / printedT(0.005, 6))], figures: 3, value: backToS },
  { q: 'mean of 41.3', keys: [dp(largestTwoTailed, 1)], wrongs: [...roundedWrongForms(41.3 + printedZ(0.025) * standardError(2.5, 10)), ...roundedWrongForms(41.3 + printedT(0.05, 9) * standardError(2.5, 10))], places: 1, value: largestTwoTailed },
  // mixed review
  { q: 'birdseed', keys: [sf(birdseedT, 3)], wrongs: [...roundedWrongForms(3.5 / standardError(Math.sqrt((21270 - 412 ** 2 / 8) / 8), 8)), ...roundedWrongForms(3.5 / birdseedS)], figures: 3, value: birdseedT },
  { q: 'ball bearings', keys: [sf(bearing, 3)], wrongs: [...roundedWrongForms(3.86 + printedZ(0.025) * standardError(0.21, 5)), ...roundedWrongForms(3.86 + printedT(0.05, 4) * standardError(0.21, 5))], figures: 3, value: bearing },
  { q: 'baker says', keys: [sf(loafLower, 3)], wrongs: roundedWrongForms(786 - printedZ(0.05) * standardError(12, 6)), figures: 3, value: loafLower },
  // exam style
  { q: '(a)</b> [2 marks] Find {m:s}, to 3', keys: [sf(burgers.s, 3)], wrongs: roundedWrongForms(burgers.sWithN), figures: 3, value: burgers.s },
  { q: 'upper limit of a 95% confidence interval for the mean protein content, to 2', keys: [dp(burgerUpper, 2)], wrongs: [...roundedWrongForms(12 + printedZ(0.025) * standardError(burgers.s, 9)), ...roundedWrongForms(12 + printedT(0.025, 8) * burgers.s)], places: 2, value: burgerUpper },
  { q: '(a)</b> [2 marks] Find the test statistic', keys: [sf(oatsT, 3)], wrongs: roundedWrongForms(-6.6 / 9.6), figures: 3, value: oatsT },
  { q: 'standard deviation of the lengths', keys: [sf(carrotS, 3)], wrongs: roundedWrongForms(Math.sqrt(3.15 / 10)), figures: 3, value: carrotS },
  { q: 'gardener&rsquo;s claim', keys: [sf(carrotT, 3)], wrongs: [...roundedWrongForms(0.4 / standardError(Math.sqrt(3.15 / 10), 10)), ...roundedWrongForms(0.4 / carrotS)], figures: 3, value: carrotT },
  { q: 'sample of starts', keys: [sf(laptopS, 3)], wrongs: [...roundedWrongForms(1.8 * Math.sqrt(14) / printedZ(0.025)), ...roundedWrongForms(1.8 / printedT(0.025, 13))], figures: 3, value: laptopS },
  { q: 'largest claimed mean that the test does not reject, to 1', keys: [dp(laptopLargest, 1)], wrongs: ['29.7', ...roundedWrongForms(27.9 + printedZ(0.05) * 1.8 / printedT(0.025, 13))], places: 1, value: laptopLargest },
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
  test(`key, wrong answers and solution of: ${testCase.q.slice(0, 70)}`, () => {
    const question = questionsFor(testCase)[0];
    assert.deepEqual(question.keys, testCase.keys, 'the keys');
    assert.deepEqual(question.wrongs, testCase.wrongs, 'the wrong-answer values');
    // away from a rounding boundary: at least a tenth of a unit of the last figure kept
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

test('every t value printed on the page is the engine\'s, to 3 decimal places, and the t table is on the page once, in lesson 2', () => {
  // [value as printed, tail, degrees of freedom]
  const printed = [
    ['2.365', 0.025, 7], ['3.106', 0.005, 11], ['2.093', 0.025, 19], ['2.306', 0.025, 8], ['2.015', 0.05, 5], ['1.476', 0.1, 5], ['2.571', 0.025, 5],
    ['2.131', 0.025, 15], ['2.120', 0.025, 16], ['1.753', 0.05, 15], ['1.812', 0.05, 10], ['2.201', 0.025, 11], ['2.132', 0.05, 4], ['2.776', 0.025, 4],
    ['1.833', 0.05, 9], ['2.145', 0.025, 14], ['4.032', 0.005, 5], ['1.895', 0.05, 7], ['2.681', 0.01, 12], ['2.650', 0.01, 13], ['3.055', 0.005, 12],
    ['2.064', 0.025, 24], ['2.262', 0.025, 9], ['1.796', 0.05, 11], ['3.707', 0.005, 6], ['2.998', 0.01, 7], ['2.718', 0.01, 11], ['2.160', 0.025, 13], ['1.771', 0.05, 13],
  ];
  for (const [value, tail, nu] of printed) {
    assert.equal(tUpper(tail, nu).toFixed(3), value, `row ${nu}, column ${tail}`);
    assert.ok(page.includes(value), `${value} is on the page`);
  }
  for (const [value, tail] of [['1.645', 0.05], ['1.960', 0.025], ['2.576', 0.005], ['2.326', 0.01]]) assert.equal(normalUpper(tail).toFixed(3), value);
  assert.equal([...page.matchAll(/\{table-t\}/g)].length, 1, 'the t table is on lesson 2');
  assert.ok(page.indexOf('{table-t}') > page.indexOf('<h2>2. The t-distribution') && page.indexOf('{table-t}') < page.indexOf('<h2>3. Confidence'));
});

test('a table is never read as a typed answer: every question that needs a value from a table is multiple choice', () => {
  const tableReads = questions.filter((q) => /Using the table|Which value of \{m:z\}/i.test(q.text));
  assert.ok(tableReads.length >= 4);
  for (const q of tableReads) assert.equal(q.keys, null, `typed: ${q.text.slice(0, 60)}`);
  // no typed key is itself a value of the t table or the normal table
  const tails = [0.1, 0.05, 0.025, 0.01, 0.005];
  const tableValues = new Set(tails.flatMap((tail) => [printedZ(tail), ...Array.from({ length: 30 }, (_, i) => printedT(tail, i + 1))]).map(String));
  for (const q of typed) assert.ok(!tableValues.has(q.keys[0]), `the key ${q.keys[0]} is a table value`);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // warm-up
  assert.ok(near(51.2 / 8, 6.4) && near(Math.sqrt(6.4), 2.5298, 5e-5) && near(standardError(8, 16), 2) && near(normalCdf(-1.2), 0.11507, 5e-6));
  // lesson 1: the pins, the faded example, the five values
  const pins = sampleOf([12.1, 12.7, 11.8, 12.6]);
  assert.ok(near(pins.mean, 12.3) && near(pins.squares, 0.54) && near(pins.squares / 3, 0.18) && near(pins.s, 0.4243, 5e-5) && near(12.1 + 12.7 + 11.8 + 12.6, 49.2));
  assert.ok(near(26.4 / 11, 2.4) && near(fiveValues.mean, 3.7) && near(fiveValues.squares, 1.9) && near(1.9 / 4, 0.475) && near(fiveValues.s, 0.68920, 5e-6));
  // a t value is above the normal value with the same tail, and approaches it
  assert.ok(tUpper(0.025, 4) > normalUpper(0.025) && Math.abs(tUpper(0.025, 120) - normalUpper(0.025)) < 0.02);
  assert.ok(near(tCdf(-1.812, 10), 0.05, 5e-4) && near(tCdf(1.812, 10) - tCdf(-1.812, 10), 0.9, 1e-3));
  // lesson 3: the melting points, the 99% interval, the faded example
  const melt = sampleOf([61.2, 60.8, 61.5, 60.9, 61.1, 61.4, 60.7, 61.2]);
  assert.ok(near(melt.mean, 61.1) && near(melt.squares, 0.56) && near(melt.squares / 7, 0.08) && near(melt.s, 0.2828, 5e-5) && near(standardError(melt.s, 8), 0.1));
  assert.ok(near(2.365 * 0.1, 0.2365) && near(61.1 - 0.2365, 60.8635) && near(61.1 + 0.2365, 61.3365));
  assert.deepEqual([dp(61.1 - tUpper(0.025, 7) * 0.1, 2), dp(61.1 + tUpper(0.025, 7) * 0.1, 2)], ['60.86', '61.34']);
  assert.ok(near(standardError(1.8, 6), 0.73485, 5e-6) && near(4.032 * 0.73485, 2.9629, 5e-5) && near(24.3 - 2.9629, 21.337, 5e-4) && near(24.3 + 2.9629, 27.263, 5e-4));
  assert.ok(near(standardError(2.4, 9), 0.8) && near(2.306 * 0.8, 1.8448) && near(15.2 + 1.8448, 17.0448));
  assert.ok(near(strawberrySE, 0.95263, 5e-6) && near(2.201 * 0.95263, 2.0967, 5e-5) && near(craneSE, 0.29069, 5e-6) && near(2.132 * 0.29069, 0.61975, 5e-5));
  // lesson 4: the cress seeds, the cartons, the seedlings, the trams, the trout
  assert.ok(near(standardError(1.6, 10), 0.50596, 5e-6) && near(tStatistic(28.9, 30, 1.6, 10), -2.174, 5e-4));
  assert.ok(near(standardError(4.8, 15), 1.2394, 5e-5) && near(tStatistic(102.4, 100, 4.8, 15), 1.936, 5e-4));
  assert.ok(near(standardError(3.2, 16), 0.8) && near(tStatistic(52.1, 50, 3.2, 16), 2.625));
  assert.ok(near(standardError(1.4, 7), 0.52915, 5e-6) && near(tram, -2.0788, 5e-5) && near(trout.mean, 22.1) && near(trout.squares, 3.62) && near(trout.s, 0.85088, 5e-6) && near(standardError(trout.s, 6), 0.34737, 5e-6) && near(troutT, 1.7273, 5e-5));
  // lesson 5: the check-ups, the faded example
  assert.ok(near(standardError(0.8, 5), 0.35777, 5e-6) && near(tStatistic(13.1, 12, 0.8, 5), 3.0746, 5e-5) && near(2.064 - 1.96, 0.104));
  // flip it
  assert.ok(near((18.2 + 21.4) / 2, 19.8) && near(1.6 * Math.sqrt(10) / 2.262, 2.2368, 5e-5) && sf(1.6 * Math.sqrt(10) / tUpper(0.025, 9), 3) === '2.24');
  assert.ok(near(1.796 * standardError(0.9, 12), 0.4666, 5e-5) && near(5.6 + 0.4666, 6.0666) && sf(5.6 + tUpper(0.05, 11) * standardError(0.9, 12), 3) === '6.07');
  assert.ok(near((30.1 + 33.9) / 2, 32) && near(33.9 - 32, 1.9) && near(1.9 * 3 / 2.306, 2.4718, 5e-5) && dp(1.9 * 3 / tUpper(0.025, 8), 2) === '2.47');
  assert.ok(near(1.85 * Math.sqrt(7) / 3.707, 1.3204, 5e-5) && near(backToS, 1.3204, 5e-4) && near(standardError(2.5, 10), 0.79057, 5e-6) && near(41.3 + 2.262 * 0.79057, 43.088, 5e-4));
  // mixed review
  assert.ok(near(21270 - 412 ** 2 / 8, 52) && near(52 / 7, 7.4286, 5e-5) && near(birdseedS, 2.7255, 5e-5) && near(standardError(birdseedS, 8), 0.96362, 5e-6) && near(birdseedT, 3.6321, 5e-5));
  assert.ok(near(standardError(0.21, 5), 0.093915, 5e-7) && near(2.776 * 0.093915, 0.26071, 5e-6) && near(3.86 + 0.26071, 4.1207, 5e-5));
  // exam style
  assert.ok(near(burgers.mean, 12) && near(burgers.squares, 6.8) && near([11.2, 12.5, 10.8, 13.1, 11.9, 12.4, 10.6, 12.8, 12.7].reduce((total, x) => total + x * x, 0), 1302.8) && near(burgers.s, 0.92195, 5e-6));
  assert.ok(near(burgers.s / 3, 0.30732, 5e-6) && near(12 - 2.306 * 0.30732, 11.291, 5e-4) && near(12 + 2.306 * 0.30732, 12.709, 5e-4) && 12.5 < 12 + tUpper(0.025, 8) * burgers.s / 3);
  assert.ok(near(standardError(9.6, 12), 2.7713, 5e-5) && near(oatsT, -2.3816, 5e-5));
  assert.ok(near(400.05 - 396.9, 3.15) && near(carrotS, 0.59161, 5e-6) && near(standardError(carrotS, 10), 0.18708, 5e-6) && near(carrotT, 2.1381, 5e-5));
  assert.ok(near((26.1 + 29.7) / 2, 27.9) && near(29.7 - 27.9, 1.8) && near(laptopS, 3.1180, 5e-4) && near(1.8 / 2.16, 0.83333, 5e-6) && near(27.9 + 1.771 * 0.83333, 29.376, 5e-4));
  // the glossary example
  assert.ok(near(standardError(0.6, 4), 0.3) && near(20.5 - 20, 0.5));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  const expected = [12 - 1, 26.4 / 11, 20 - 1, 2.4 / 3, 2.306 * 0.8, 15.2 + 2.306 * 0.8, 3.2 / 4, 2.1 / 0.8, 25 - 1, 2.064 - 1.96, (30.1 + 33.9) / 2, 33.9 - 32];
  assert.deepEqual(blanks, expected.map(exact));
  for (const value of blanks) assert.doesNotMatch(value, /\.\d*0$/, `the blank ${value} has a trailing zero`);
});

test('no decision is within 2% of its critical value', () => {
  // [test statistic, critical value it is compared with]: every decision the page makes or offers as an option
  const decisions = [
    [tStatistic(28.9, 30, 1.6, 10), -printedT(0.05, 9)], [tStatistic(102.4, 100, 4.8, 15), printedT(0.025, 14)], [tStatistic(52.1, 50, 3.2, 16), printedT(0.05, 15)],
    [tStatistic(13.1, 12, 0.8, 5), printedT(0.05, 4)], [2.21, printedT(0.025, 7)], [2.21, 1.96], [2.21, printedT(0.05, 7)], [2.71, printedT(0.01, 7)], [2.71, 2.326], [2.71, printedT(0.05, 7)],
    [oatsT, -printedT(0.05, 11)], [oatsT, -printedT(0.01, 11)], [oatsT, -2.326], [carrotT, printedT(0.025, 9)],
  ];
  for (const [statistic, critical] of decisions) assert.ok(Math.abs(statistic - critical) / Math.abs(critical) >= 0.02, `${statistic} is within 2% of ${critical}`);
  // an interval used for a decision: the claim is not at its edge
  const upper = 12 + tUpper(0.025, 8) * burgers.s / 3;
  assert.ok((upper - 12.5) / 12.5 >= 0.01 && (upper - 12.5) / (upper - 12) >= 0.2, 'the claimed 12.5 is not at the edge of the interval');
  // the directions of the decisions as the page states them
  assert.ok(tStatistic(28.9, 30, 1.6, 10) < -1.833 && tStatistic(102.4, 100, 4.8, 15) < 2.145 && tStatistic(52.1, 50, 3.2, 16) > 1.753 && tStatistic(13.1, 12, 0.8, 5) > 2.132);
  assert.ok(oatsT < -1.796 && oatsT > -2.718 && carrotT < 2.262 && 2.21 < 2.365 && 2.71 < 2.998);
});

test('every question that sets a test says its hypotheses in the solution, every worked test states the normal assumption, and the wording is the course\'s', () => {
  let checked = 0;
  for (const q of questions) {
    const text = q.text.replace(/<[^>]+>/g, ' ');
    if (!/\btests?\b|null hypothesis/i.test(text)) continue;
    if (q.keys === null && !/data-type="show"/.test(q.opening)) continue;
    assert.match(q.solution, /\{m:H_0\}:/, `no hypotheses in the solution of: ${text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 10, `${checked} test questions checked`);
  const worked = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => m[0]).filter((block) => /Test,? at the/.test(block));
  assert.equal(worked.length, 4);
  for (const block of worked) {
    assert.match(block, /\{m:H_0\}: \{m:mu=/, 'a worked test states its hypotheses');
    assert.match(block, /normally distributed/, 'a worked test states the normal assumption');
  }
  // every typed question set on a sample from a population says that the population is normal
  for (const q of typed.filter((candidate) => /random sample|randomly chosen/.test(candidate.text) && !/sum of squared deviations|sample of 23|sample of five values/.test(candidate.text))) {
    const stem = page.slice(0, page.indexOf(q.block)).split(/<h3>Question \d/).at(-1);
    assert.match(`${q.text} ${q.block.includes('[') ? stem : ''}`, /normal/, `no normal population in: ${q.text.slice(0, 60)}`);
  }
  const conclusions = [...page.matchAll(/There (?:is evidence|is not enough evidence) at the \d+% level/g)];
  assert.ok(conclusions.length >= 6);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
});

test('the exam questions: four questions, the part marks add up to the totals, one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.opening));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.opening)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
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
  assert.doesNotMatch(examText, /melting|metal pin|cress|carton|seedling|check-up|strawberr|crane|tram|trout|birdseed|ball bearing/i, 'no exam question repeats an earlier context');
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

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.equal(workedBlocks.length, 18);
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
  for (const context of [/melting/i, /metal pin/i, /cress|sprout/i, /cartons?/i, /plant food|seedlings?/i, /dental|check-ups?/i]) assert.doesNotMatch(questionText, context, String(context));
  for (const parameters of ['61.2', '28.9', '102.4', '52.1', '24.3', '18.2', '30.1', '26.4']) assert.ok(!questionText.includes(parameters), parameters);
  // the contexts of this page are on no other Further Statistics page
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 't-tests.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  for (const context of [/strawberr/i, /paper crane/i, /\btram\b/i, /\btrout\b/i, /birdseed/i, /ball bearings?/i, /veggie burgers?/i, /porridge/i, /carrots?/i, /laptop/i, /melting point/i, /metal pin/i, /cress/i, /cartons of juice/i, /plant food/i, /check-up/i]) {
    for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
  }
});

test('no two questions on the page set the same problem, and no typed key repeats another question\'s key', () => {
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 3);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('every ladder says what to compute and with what, and prints no evaluated number and no table value', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 40);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder.replace(/<[^>]+>/g, ' '), /\d\.\d{3}/, `a ladder prints a table value: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each: s and sigma, t and T, and nu only for degrees of freedom', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|nu|sum|"[^"]*"|\bVar\b|\bP\b|~=/g;
  const allowed = 'XZnszxNHTtp';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:mu}', '{m:sigma}', '{m:n}', '{m:bar(X)}', '{m:bar(x)}', '{m:s}', '{m:Z}', '{m:z}', '{m:T}', '{m:t}', '{m:nu}', '{m:H_0}', '{m:H_1}', '{m:p}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  assert.match(lettersParagraph, /\{m:s\} is the estimate of \{m:sigma\} from a sample, found with divisor \{m:n-1\}/);
  assert.match(lettersParagraph, /\{m:nu\} \(the Greek letter nu\) is the number of degrees of freedom, and for one sample \{m:nu=n-1\}/);
  // nu is only ever a number of degrees of freedom: nu, nu = n - 1, or nu = a number
  for (const maths of mathOf.filter((m) => /\bnu\b/.test(m))) assert.match(maths, /^nu(=n-1)?(=\d+-1=\d*|=\d+)?$/, `{m:${maths}}`);
  // sigma is never put where s has been worked out: no standard error computed from sigma with a number
  assert.doesNotMatch(page, /\{m:frac\(sigma, sqrt\(\d/);
  assert.doesNotMatch(page, /\{m:H_[01][^}]*bar\(x\)/);
});

test('the board line, the OCR A line, the roadmap and the sections follow the sheet, and the page makes no claim about an exam', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 't-tests');
  assert.deepEqual(topic.boards, ['aqa', 'edexcel-fs2', 'mei-major']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^AQA, Edexcel Further Statistics 2 and OCR MEI \(it is in the major\)\./);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /check your own board&rsquo;s specification/i);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`t-tests`[^\n]*aqa, edexcel-fs2, mei-major[^\n]*OCR A: not listed/, 'the syllabus lists three boards and not OCR A');
  assert.match(syllabus, /OCR A\.[^\n]*normal tests and intervals for a mean \(no t/, 'OCR A teaches no t');
  assert.match(syllabus, /MEI\.[^\n]*intervals with normal or t[^\n]*a normal or t test for one mean/, 'MEI has t intervals and the t test');
  // OCR A does not teach t: the page says so, and its students can skip it
  assert.match(page, /This page is for AQA, Edexcel and OCR MEI\. OCR A does not teach the t-distribution, so OCR A students can skip it\./);
  // every board on the page takes both the intervals and the test, so no lesson carries a board tag
  assert.deepEqual([...page.matchAll(/\[(Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].map((m) => m[0]), []);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. Small samples: why the normal is not enough',
    '2. The t-distribution and its table',
    '3. Confidence intervals with t',
    '4. The one-sample t-test',
    '5. Assumptions, and z or t?',
  ]);
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.equal([...page.matchAll(/<h2>Flip it/g)].length, 1);
  assert.match(page, /<h2>Flip it: from an interval back to the sample<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 7, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet names no "Enough of" box, but AQA does not teach the large-sample page, so this page carries one for it
  assert.equal([...page.matchAll(/<b>Enough of /g)].length, 1);
  assert.match(page, /<b>Enough of the large-sample test for this page\.<\/b> You may not have met it yet: AQA does not teach the page <a href="large-sample-tests\.html">/);
  // the sheet's worked examples and slips
  assert.match(page, /Eight measurements of the melting point/);
  assert.match(page, /random sample of 10 seeds/);
  assert.match(page, /<h3>Worked example: z or t in four situations<\/h3>/);
  for (const slip of [/<b>Ann says:<\/b> my sample has 10 values, so I used the row 10/, /That uses 1\.96 from the normal table/, /finds \{m:s\^2\} with divisor \{m:n\}/, /That uses the column 0\.05, for one tail/, /I did not say anything about the population/]) assert.match(page, slip);
  assert.equal(questions.filter((q) => q.block.includes('says:')).length, 5, 'five spot-the-mistake questions');
});

test('the figures are drawn from their own numbers: three curves in three styles, and the hatched upper tail', () => {
  const curves = FIGURES['t-tests-curves']();
  assert.match(curves, /data-figure="densityCurve" data-curves="3"/);
  for (const look of ['curve', 'curve-b', 'curve-c']) assert.match(curves, new RegExp(`class="${look}"`));
  assert.equal([...curves.matchAll(/data-legend="/g)].length, 3);
  // the t density integrates to 1, is below the normal at 0 and above it in the tail
  const integral = (nu) => Array.from({ length: 8000 }, (_, i) => tDensity(-400 + (i + 0.5) * 0.1, nu) * 0.1).reduce((a, b) => a + b);
  assert.ok(near(integral(8), 1, 1e-3) && near(integral(2), 1, 1e-2));
  assert.ok(tDensity(0, 2) < tDensity(0, 8) && tDensity(0, 8) < 1 / Math.sqrt(2 * Math.PI) && tDensity(3, 2) > tDensity(3, 8));
  const tail = FIGURES['t-tests-upper-tail']();
  assert.equal([...tail.matchAll(/class="shaded-region"/g)].length, 1);
  assert.equal(TAIL_CRITICAL_VALUE, tUpper(0.05, TAIL_DEGREES));
  assert.ok(near(1 - tCdf(TAIL_CRITICAL_VALUE, TAIL_DEGREES), 0.05, 1e-6), 'the hatched area is 0.05');
  for (const svg of [curves, tail]) {
    const text = `${/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]} ${/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]}`;
    assert.doesNotMatch(text, /\d\.\d/, 'the figure description prints no decimal');
    for (const key of typed.map((q) => q.keys[0]).filter((candidate) => candidate.length >= 3)) assert.ok(!text.includes(key), `the figure gives away ${key}`);
  }
  assert.ok(page.indexOf('{fig:t-tests-curves}') > page.indexOf('<h2>1. Small') && page.indexOf('{fig:t-tests-curves}') < page.indexOf('<h2>2. The t'));
  assert.ok(page.indexOf('{fig:t-tests-upper-tail}') > page.indexOf('<h2>2. The t') && page.indexOf('{fig:t-tests-upper-tail}') < page.indexOf('<h2>3. Confidence'));
});

test('the wording: never called a book, numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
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
  const files = ['src/book/fstats/topics/t-tests.mjs', 'src/book/fstats/glossary/t-tests.mjs', 'src/book/fstats/figures/t-tests.mjs', 'test-unit/fstats-t-tests.test.mjs', 'test/fstats-t-tests.spec.ts'];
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
  assert.match(section, /\b(often|commonly|can)\b/);
  for (const field of [/laboratory/i, /medicine/i, /psychology/i, /engineering/i, /statistical inference/i, /econometrics/i, /regression coefficient/i]) assert.match(section, field);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the needs, the back links and the forward pages named are the graph\'s', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 't-tests');
  assert.deepEqual(topic.needs, ['confidence-intervals', 'st:hypothesis-normal']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['confidence-intervals', 'st:hypothesis-normal']);
  assert.match(page, /<a href="confidence-intervals\.html">/);
  assert.match(page, /<a href="large-sample-tests\.html">/);
  const needs = (id) => TOPICS.find((candidate) => candidate.id === id).needs;
  assert.ok(needs('paired-pooled-t').includes('t-tests') && needs('variance-f-tests').includes('t-tests'));
  assert.match(page, /in the pages on paired and two-sample t-tests and on tests for variances/);
  assert.doesNotMatch(page, /href="(?!index|confidence-intervals|large-sample-tests)[a-z-]+\.html/);
  assert.doesNotMatch(page, /\{term:(?!t-distribution\||one-sample-t-test\||test-statistic\|)/);
  // the page uses no later topic
  const body = page.replace(/<section class="hero book-hero">[\s\S]*?<\/section>/, ' ').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(body, /F-distribution|paired|two-sample|pooled|Type II|power of a test/i);
});

test('the glossary terms are the sheet\'s, used on the page, and the borrowed term is linked, not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['t-distribution', 'one-sample-t-test']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.equal(entry.strand, 'fs-testing');
    assert.match(`${entry.def} ${entry.watch}`, /normal/, `${entry.id} names the normal population`);
  }
  assert.ok(LARGE_SAMPLE_GLOSSARY.some((entry) => entry.id === 'test-statistic'));
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => entry.id === 'test-statistic'));
  assert.match(page, /\{term:test-statistic\|test statistic\}/);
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
    assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
  }
});

test('the multiple-choice questions are one right in each, every wrong option explains itself, and the right option moves about', () => {
  const multipleChoice = questions.filter((q) => /data-type="mc"/.test(q.opening));
  assert.ok(multipleChoice.length >= 20);
  for (const q of multipleChoice) {
    assert.equal((q.block.match(/<li data-correct>/g) ?? []).length, 1, q.text.slice(0, 50));
    assert.equal((q.block.match(/<li data-why="/g) ?? []).length, 2, `${q.text.slice(0, 50)}: each wrong option says why`);
    assert.match(q.block, /<ul class="options">/);
  }
  const positions = multipleChoice.map((q) => [...q.block.matchAll(/<li data-(correct|why)/g)].findIndex((m) => m[1] === 'correct'));
  assert.ok(new Set(positions).size >= 3, `the right option is in ${new Set(positions).size} different positions`);
});

test('the added figures: the t value is further out than the normal one, and the cress statistic is in the lower tail', () => {
  const [left, right] = hatchedStretchesOf(FIGURES['t-tests-further-out']());
  assert.ok(isClose(right[0], 2.365, 0.0005) && left[1] === -right[0] && right[0] > 1.96);
  const lowerTail = FIGURES['t-tests-lower-tail']();
  const [statistic] = numberDataOf(lowerTail, 'point-x');
  assert.ok(isClose(statistic, -2.174, 0.0005) && isClose(hatchedStretchesOf(lowerTail)[0][1], -1.833, 0.0005));
  assert.ok(statistic < hatchedStretchesOf(lowerTail)[0][1]);
});
