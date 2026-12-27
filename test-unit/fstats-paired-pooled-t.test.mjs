// The paired and two-sample t-tests topic page (src/pages/courses/further-statistics/paired-pooled-t.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. The t
// percentage points come from the engine (scripts/fstats-distributions.mjs, tUpper), and every 3-decimal value printed on
// the page is checked against it. A key is worked out with the exact point and must come out the same with the 3-decimal
// point on the page; where a key can use a rounded earlier value, both routes are listed. The checks of
// docs/course-lessons.md that bite hardest on this page are made: no key printed before it is asked, no evaluated number in
// a ladder, one meaning per letter, hypotheses and assumptions in every test solution, one mark-scheme line per mark, no
// decision within 2% of its critical value, a table read only as multiple choice, keys away from a rounding boundary and
// with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, PIANIST_SCORES } from '../src/book/fstats/figures/paired-pooled-t.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/paired-pooled-t.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/paired-pooled-t.mjs';
import { GLOSSARY_ENTRIES as T_TESTS_GLOSSARY } from '../src/book/fstats/glossary/t-tests.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { tUpper } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'paired-pooled-t.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
/** The t value with `tail` above it for `nu` degrees of freedom, as the table prints it (3 decimal places). */
const printedT = (tail, nu) => Number(tUpper(tail, nu).toFixed(3));
/** The mean, the sum of squared deviations and s (divisor n - 1) of a list. */
function summary(values) {
  const count = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / count;
  const squaredDeviations = values.reduce((total, value) => total + (value - mean) ** 2, 0);
  return { count, mean, squaredDeviations, s: Math.sqrt(squaredDeviations / (count - 1)) };
}
const pairedT = (meanDifference, sd, pairs) => meanDifference / (sd / Math.sqrt(pairs));
/** The 3 significant figure answer when the standard error is first rounded to a number of decimal places, as a student working in steps might. */
const viaRoundedError = (gap, error, places) => String(Number((gap / Number(error.toFixed(places))).toPrecision(3)));
const pooledVariance = (countX, varianceX, countY, varianceY) => ((countX - 1) * varianceX + (countY - 1) * varianceY) / (countX + countY - 2);
const pooledError = (pooled, countX, countY) => Math.sqrt(pooled * (1 / countX + 1 / countY));
const pooledT = (gap, pooled, countX, countY) => gap / pooledError(pooled, countX, countY);
/** A paired interval limit with the exact t value, checked to give the same key with the printed 3-decimal value. */
const pairedLimit = (meanDifference, sd, pairs, tail, direction, figures) => {
  const value = meanDifference + direction * tUpper(tail, pairs - 1) * sd / Math.sqrt(pairs);
  assert.equal(sf(meanDifference + direction * printedT(tail, pairs - 1) * sd / Math.sqrt(pairs), figures), sf(value, figures), 'the same limit with the printed t');
  return value;
};
const pooledLimit = (gap, pooled, countX, countY, tail, direction, figures) => {
  const nu = countX + countY - 2;
  const value = gap + direction * tUpper(tail, nu) * pooledError(pooled, countX, countY);
  assert.equal(sf(gap + direction * printedT(tail, nu) * pooledError(pooled, countX, countY), figures), sf(value, figures), 'the same limit with the printed t');
  return value;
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
const scales = summary([1.2, 0.4, -0.3, 0.9, 0.8]);
const recapLower = 40.2 - tUpper(0.025, 11) * 3.6 / Math.sqrt(12);
const moths = pooledVariance(9, 2.2 ** 2, 12, 2.6 ** 2);
const mothsT = pooledT(31.4 - 29.6, moths, 9, 12);
const pillows = pairedLimit(1.85, 1.4, 12, 0.025, 1, 3);
const sweetcorn = pooledVariance(10, 1.9 ** 2, 8, 2.3 ** 2);
const sweetcornLower = pooledLimit(18.4 - 16.1, sweetcorn, 10, 8, 0.025, -1, 3);
const sweetcornLowerViaRoundedError = (2.3 - printedT(0.025, 16) * Number(pooledError(sweetcorn, 10, 8).toFixed(3))).toPrecision(3);
const twins = summary([2.5, 1.0, 3.5, 0.5, 2.0, 3.5]);
const twinsT = pairedT(twins.mean, twins.s, 6);
const flipSd = 1.3 * Math.sqrt(13) / tUpper(0.025, 12);
const thermometerX = [21.4, 18.9, 23.1, 20.2, 19.5, 22.0];
const thermometerY = [20.9, 18.1, 22.8, 19.5, 19.4, 21.2];
const thermometers = summary(thermometerX.map((x, i) => x - thermometerY[i]));
const thermometerT = pairedT(thermometers.mean, thermometers.s, 6);
const thermometerUnpaired = pooledT(summary(thermometerX).mean - summary(thermometerY).mean, pooledVariance(6, summary(thermometerX).s ** 2, 6, summary(thermometerY).s ** 2), 6, 6);
const goats = pooledVariance(11, 1.6 ** 2, 15, 2.1 ** 2);
const saplings = pooledVariance(7, 12.5, 9, 10.4);
const saplingsT = pooledT(63.2 - 58.9, saplings, 7, 9);
// exam 1: the long jumpers
const spikesA = [5.62, 5.80, 5.41, 6.02, 5.75, 5.55, 5.90];
const spikesB = [5.52, 5.71, 5.43, 5.88, 5.60, 5.49, 5.80];
const jumps = summary(spikesA.map((a, i) => a - spikesB[i]));
const jumpsT = pairedT(jumps.mean, jumps.s, 7);
const jumpsRoundedT = pairedT(jumps.mean, Number(jumps.s.toPrecision(3)), 7);
const jumpsUnpaired = pooledT(summary(spikesA).mean - summary(spikesB).mean, pooledVariance(7, summary(spikesA).s ** 2, 7, summary(spikesB).s ** 2), 7, 7);
// exam 2: the mice
const mice = pooledVariance(10, 4.2 ** 2, 12, 3.8 ** 2);
const miceT = pooledT(72.6 - 67.3, mice, 10, 12);
// exam 3: the raspberries, from totals
const raspberriesX = 4852 - 196 ** 2 / 8;
const raspberriesY = 2500 - 122 ** 2 / 6;
const raspberries = (raspberriesX + raspberriesY) / 12;
const raspberriesLower = pooledLimit(196 / 8 - 122 / 6, raspberries, 8, 6, 0.025, -1, 3);
// exam 4: the skiers
const skiersUpper = pairedLimit(3.6, 2.6, 14, 0.005, 1, 3);

const CASES = [
  // warm-up and recap
  { q: 'random sample of 16 values from a normal population', keys: [String((23.5 - 22) / (4 / Math.sqrt(16)))], wrongs: [String(1.5 / 4), String(1.5 / (4 / 16))] },
  { q: 'Independent random samples of 8 values', keys: [String(20 / 8 + 45 / 12)], wrongs: [String(20 / 8 - 45 / 12), String(45 / 12 - 20 / 8)] },
  { q: 'from the sample 3, 5, 7, 9', keys: [sf(summary([3, 5, 7, 9]).s ** 2, 3)], wrongs: [String(summary([3, 5, 7, 9]).squaredDeviations / 4)], figures: 3, value: 20 / 3 },
  { q: 'random sample of 12 values', keys: [sf(recapLower, 3)], wrongs: [...roundedWrongForms(40.2 - 1.96 * 3.6 / Math.sqrt(12)), ...roundedWrongForms(40.2 - printedT(0.05, 11) * 3.6 / Math.sqrt(12))], figures: 3, value: recapLower },
  // lesson 1
  { q: 'bathroom scales', keys: [sf(scales.s, 3)], wrongs: [...roundedWrongForms(Math.sqrt(scales.squaredDeviations / 5)), String(Number((scales.s ** 2).toFixed(9)))], figures: 3, value: scales.s },
  { q: 'blood pressures of 15 patients', keys: [sf(pairedT(2.6, 4.1, 15), 3), viaRoundedError(2.6, 4.1 / Math.sqrt(15), 2)], wrongs: [...roundedWrongForms(2.6 / (4.1 / Math.sqrt(14))), ...roundedWrongForms(2.6 / 4.1)], figures: 3, value: pairedT(2.6, 4.1, 15) },
  // lesson 2
  { q: 'cucumbers', keys: [String(Number(pooledVariance(8, 5.2, 10, 6.8).toFixed(9)))], wrongs: [String((5.2 + 6.8) / 2), ...roundedWrongForms((7 * 5.2 + 9 * 6.8) / 17), ...roundedWrongForms((7 * 5.2 + 9 * 6.8) / 18)] },
  { q: 'lettuces', keys: [sf(Math.sqrt(((894 - 72 ** 2 / 6) + (998 - 88 ** 2 / 8)) / 12), 3)], wrongs: [String(((894 - 72 ** 2 / 6) + (998 - 88 ** 2 / 8)) / 12), ...roundedWrongForms(Math.sqrt(60 / 13))], figures: 3, value: Math.sqrt(60 / 12) },
  // lesson 3
  { q: 'wingspans, in millimetres, of moths', keys: [sf(mothsT, 3)], wrongs: [...roundedWrongForms(1.8 / Math.sqrt(2.2 ** 2 / 9 + 2.6 ** 2 / 12)), ...roundedWrongForms(pooledT(1.8, (2.2 ** 2 + 2.6 ** 2) / 2, 9, 12))], figures: 3, value: mothsT },
  // lesson 4
  { q: 'comfort of two pillows', keys: [sf(pillows, 3)], wrongs: [...roundedWrongForms(1.85 + 1.96 * 1.4 / Math.sqrt(12)), ...roundedWrongForms(1.85 - printedT(0.025, 11) * 1.4 / Math.sqrt(12))], figures: 3, value: pillows },
  { q: 'sweetcorn cobs', keys: [sf(sweetcornLower, 3), sweetcornLowerViaRoundedError], wrongs: [...roundedWrongForms(2.3 - printedT(0.05, 16) * pooledError(sweetcorn, 10, 8)), ...roundedWrongForms(2.3 - printedT(0.025, 17) * pooledError(sweetcorn, 10, 8))], figures: 3, value: sweetcornLower },
  // lesson 5
  { q: 'identical twins', keys: [sf(twinsT, 3)], wrongs: [...roundedWrongForms(pairedT(twins.mean, Math.sqrt(twins.squaredDeviations / 6), 6)), ...roundedWrongForms(twins.mean / twins.s)], figures: 3, value: twinsT },
  // flip it
  { q: 'the pooled variance is {m:s_p^2=20}', keys: [String((12 * 20 - 4 * 17) / 8)], wrongs: [String(2 * 20 - 17), String((13 * 20 - 4 * 17) / 8)] },
  { q: 'and {m:s_p=3}', keys: [sf(Math.sqrt((37 * 9 - 17 * 2.4 ** 2) / 20), 3)], wrongs: [...roundedWrongForms((37 * 9 - 17 * 2.4 ** 2) / 20), ...roundedWrongForms(Math.sqrt((38 * 9 - 17 * 2.4 ** 2) / 20))], figures: 3, value: Math.sqrt(235.08 / 20) },
  { q: 'from 13 pairs is 0.6 to 3.2', keys: [sf(flipSd, 3)], wrongs: [...roundedWrongForms(1.3 * Math.sqrt(13) / 1.96), ...roundedWrongForms(1.3 * Math.sqrt(13) / printedT(0.025, 13))], figures: 3, value: flipSd },
  // mixed review
  { q: 'Two thermometers', keys: [sf(thermometerT, 3)], wrongs: [...roundedWrongForms(pairedT(thermometers.mean, Math.sqrt(thermometers.squaredDeviations / 6), 6)), ...roundedWrongForms(thermometerUnpaired)], figures: 3, value: thermometerT },
  { q: 'heights, in centimetres, of goats', keys: [sf(goats, 3)], wrongs: [...roundedWrongForms((1.6 ** 2 + 2.1 ** 2) / 2), ...roundedWrongForms((10 * 1.6 ** 2 + 14 * 2.1 ** 2) / 26)], figures: 3, value: goats },
  { q: 'oak saplings', keys: [sf(saplingsT, 3)], wrongs: [...roundedWrongForms(4.3 / Math.sqrt(12.5 / 7 + 10.4 / 9)), ...roundedWrongForms(pooledT(4.3, (12.5 + 10.4) / 2, 7, 9))], figures: 3, value: saplingsT },
  // exam style
  { q: '(a)</b> [3 marks] With {m:d} the distance', keys: [sf(jumpsT, 3)], wrongs: [...roundedWrongForms(pairedT(jumps.mean, Math.sqrt(jumps.squaredDeviations / 7), 7)), ...roundedWrongForms(jumpsUnpaired)], figures: 3, value: jumpsT },
  { q: 'Find the pooled estimate {m:s_p^2}. Give the exact value', keys: [String(Number(mice.toFixed(9)))], wrongs: [String((4.2 ** 2 + 3.8 ** 2) / 2), ...roundedWrongForms((9 * 4.2 ** 2 + 11 * 3.8 ** 2) / 21)] },
  { q: '(b)</b> [2 marks] Find the test statistic', keys: [sf(miceT, 3), viaRoundedError(5.3, pooledError(mice, 10, 8 + 4), 2)], wrongs: [...roundedWrongForms(5.3 / Math.sqrt(4.2 ** 2 / 10 + 3.8 ** 2 / 12)), ...roundedWrongForms(pooledT(5.3, (4.2 ** 2 + 3.8 ** 2) / 2, 10, 12))], figures: 3, value: miceT },
  { q: 'common variance of the yields', keys: [sf(raspberries, 3)], wrongs: [...roundedWrongForms((raspberriesX / 7 + raspberriesY / 5) / 2), ...roundedWrongForms((raspberriesX + raspberriesY) / 13, { fraction: '16/3' })], figures: 3, value: raspberries },
  { q: '(b)</b> [3 marks] Find the lower limit', keys: [sf(raspberriesLower, 3)], wrongs: [...roundedWrongForms(25 / 6 - printedT(0.05, 12) * pooledError(raspberries, 8, 6)), ...roundedWrongForms(25 / 6 - printedT(0.025, 13) * pooledError(raspberries, 8, 6))], figures: 3, value: raspberriesLower },
  { q: 'upper limit of a 99% confidence interval', keys: [sf(skiersUpper, 3)], wrongs: [...roundedWrongForms(3.6 + printedT(0.01, 13) * 2.6 / Math.sqrt(14)), ...roundedWrongForms(3.6 + printedT(0.005, 14) * 2.6 / Math.sqrt(14)), ...roundedWrongForms(3.6 - printedT(0.005, 13) * 2.6 / Math.sqrt(14))], figures: 3, value: skiersUpper },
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
    assert.deepEqual(question.keys, [...new Set(testCase.keys)], 'the keys');
    assert.deepEqual(question.wrongs, [...new Set(testCase.wrongs)], 'the wrong-answer values');
    if (testCase.figures) {
      const scale = 10 ** (testCase.figures - 1 - Math.floor(Math.log10(Math.abs(testCase.value))));
      assert.ok(Math.abs((Math.abs(testCase.value) * scale) % 1 - 0.5) > 0.1, `${testCase.value} is near a rounding boundary`);
      const shown = Math.abs(testCase.value).toPrecision(testCase.figures);
      assert.ok(!(shown.includes('.') && shown.endsWith('0')), `${shown} has a trailing zero at ${testCase.figures} significant figures`);
    }
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `key ${key} is accepted`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong, question.keys, question.mode), `wrong ${wrong} is not accepted as right`);
      assert.ok(matches(wrong, question.wrongs, question.mode), `wrong ${wrong} is caught by its message`);
    }
    if (question.markscheme.length > 0) assert.ok(question.markscheme.at(-1).includes(question.keys[0]), 'the last mark names the answer');
    assert.ok(question.solution.includes(question.keys[0].replace(/^-/, '')), 'the solution gives the key');
    for (const key of question.keys) assert.doesNotMatch(key, /\.\d*0$/, `the key ${key} has a trailing zero`);
  });
}

test('a key that can use a rounded earlier value lists both routes, and the other keys come out the same either way', () => {
  // exam 1: s_d rounded to 3 significant figures (0.0567), and the mean rounded to 0.08857, give the same key
  assert.equal(sf(jumpsRoundedT, 3), sf(jumpsT, 3));
  assert.equal(sf(0.08857 / (0.05669 / Math.sqrt(7)), 3), sf(jumpsT, 3));
  // exam 2: s_p^2 is exact, so part (b) has one route
  assert.ok(near(mice, 15.88));
  // exam 3: s_p^2 rounded to 3 significant figures (5.78) as in part (a), and the gap rounded to 4.1667, give the same lower limit
  assert.equal(sf(25 / 6 - printedT(0.025, 12) * pooledError(5.78, 8, 6), 3), sf(raspberriesLower, 3));
  assert.equal(sf(4.1667 - 2.179 * 1.2981, 3), sf(raspberriesLower, 3));
  // rounded intermediate values printed in the solutions give the same keys
  assert.equal(sf(1.8 / (2.4396 * Math.sqrt(1 / 9 + 1 / 12)), 3), sf(mothsT, 3));
  assert.equal(sf(4.3 / 1.6941, 3), sf(saplingsT, 3));
  assert.equal(sf(0.5333 / (0.2875 / Math.sqrt(6)), 3), sf(thermometerT, 3));
  assert.equal(sf(2.1667 / (1.2517 / Math.sqrt(6)), 3), sf(twinsT, 3));
  assert.equal(sf(5.3 / 1.7063, 3), sf(miceT, 3));
  assert.equal(sf(2.3 - 2.120 * 0.9887, 3), sf(sweetcornLower, 3));
});

test('every t value printed on the page is the engine\'s, to 3 decimal places, and the t table is on the page once, in lesson 1', () => {
  const printed = [
    ['2.306', 0.025, 8], ['2.262', 0.025, 9], ['1.860', 0.05, 8], ['2.201', 0.025, 11], ['1.895', 0.05, 7], ['1.746', 0.05, 16], ['2.101', 0.025, 18],
    ['2.552', 0.01, 18], ['2.878', 0.005, 18], ['2.145', 0.025, 14], ['2.120', 0.025, 16], ['2.131', 0.025, 15], ['2.681', 0.01, 12], ['3.012', 0.005, 13],
    ['3.055', 0.005, 12], ['2.776', 0.025, 4], ['2.179', 0.025, 12], ['2.160', 0.025, 13], ['1.771', 0.05, 13], ['2.447', 0.025, 6], ['2.528', 0.01, 20],
  ];
  for (const [value, tail, nu] of printed) {
    assert.equal(tUpper(tail, nu).toFixed(3), value, `row ${nu}, column ${tail}`);
    assert.ok(page.includes(value), `${value} is on the page`);
  }
  assert.equal([...page.matchAll(/\{table-t\}/g)].length, 1);
  assert.ok(page.indexOf('{table-t}') > page.indexOf('<h2>1. Paired data') && page.indexOf('{table-t}') < page.indexOf('<h2>Check your knowledge: paired data'));
});

test('a table is never read as a typed answer: every question that reads the table is multiple choice', () => {
  const tableReads = questions.filter((q) => /Using the table/i.test(q.text));
  assert.ok(tableReads.length >= 4);
  for (const q of tableReads) assert.equal(q.keys, null, `typed: ${q.text.slice(0, 60)}`);
  const tableValues = new Set([0.1, 0.05, 0.025, 0.01, 0.005].flatMap((tail) => Array.from({ length: 30 }, (_, i) => String(printedT(tail, i + 1)))));
  for (const q of typed) for (const key of q.keys) assert.ok(!tableValues.has(key), `the key ${key} is a table value`);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1: the pianists, the lawn feeds, the welders
  const pianists = summary(PIANIST_SCORES.map(([before, after]) => after - before));
  assert.deepEqual(PIANIST_SCORES.map(([before, after]) => after - before), [3, 1, 4, 0, 2, 5, -1, 2]);
  assert.ok(near(pianists.mean, 2) && near(pianists.squaredDeviations, 28) && near(pianists.s, 2) && near(pairedT(2, 2, 8), 2.828, 5e-4));
  assert.ok(near(pairedT(0.35, 0.6, 10), 1.845, 5e-4) && near(1.5 / 3, 0.5) && near(1.2 / 0.5, 2.4));
  // the scales and the blood pressures
  assert.ok(near(scales.mean, 0.6) && near(scales.squaredDeviations, 1.34) && near(scales.s, 0.5788, 5e-5) && near(pairedT(2.6, 4.1, 15), 2.456, 5e-4));
  // lesson 2: the eels, the hedges, the potatoes, the cucumbers, the lettuces, the multiple choice
  assert.ok(near(pooledVariance(6, 10, 11, 7), 8) && near(336 - 40 ** 2 / 5, 16) && near(591 - 63 ** 2 / 7, 24) && near(40 / 10, 4));
  assert.ok(near(pooledVariance(9, 4, 13, 9), 7) && near(97.6 / 16, 6.1) && near(890 - 72 ** 2 / 6, 26) && near(998 - 88 ** 2 / 8, 30) && near(Math.sqrt(56 / 12), 2.1602, 5e-5));
  assert.ok(near(pooledVariance(4, 9, 21, 3), 3.783, 5e-4) && near(87 / 24, 3.625) && sf(87 / 24, 3) === '3.63');
  // lesson 3: the calves, the noodles, the plaster, the moths
  assert.ok(near(pooledVariance(8, 3.2, 10, 2.9), 3.0313, 5e-5) && near(Math.sqrt(3.03125), 1.7410, 5e-5) && near(pooledError(3.03125, 8, 10), 0.8259, 5e-5) && near(pooledT(1.8, 3.03125, 8, 10), 2.180, 5e-4));
  assert.ok(near(pooledVariance(6, 1.21, 7, 1.96), 1.6191, 5e-5) && near(pooledError(17.81 / 11, 6, 7), 0.7079, 5e-5) && near(pooledT(1.1, 17.81 / 11, 6, 7), 1.554, 5e-4));
  assert.ok(near(pooledError(2.5, 5, 5), 1) && near(moths, 5.9516, 5e-5) && near(mothsT, 1.6732, 5e-5));
  // lesson 4: the judges, the fishing lines, the hikers, the pillows, the sweetcorn
  assert.ok(near(2.5 / Math.sqrt(10), 0.7906, 5e-5) && near(2.262 * 0.7906, 1.788, 5e-4) && near(3.4 - 1.788, 1.612) && near(3.4 + 1.788, 5.188));
  assert.ok(near(pooledVariance(7, 6, 9, 5), 5.4286, 5e-5) && near(pooledError(76 / 14, 7, 9), 1.1742, 5e-5) && near(2.145 * 1.1742, 2.519, 5e-4) && near(2.8 - 2.519, 0.281) && near(2.8 + 2.519, 5.319));
  assert.ok(pooledT(2.8, 76 / 14, 7, 9) > 2.145 * 1.02);
  assert.ok(near(4 / 4, 1) && near(5 - 2.131, 2.869) && near(5 + 2.131, 7.131) && near(1.4 / Math.sqrt(12) * 2.201, 0.8895, 5e-5) && near(sweetcorn, 4.345) && near(pooledError(4.345, 10, 8), 0.9887, 5e-5));
  // lesson 5: the learner drivers
  const before = [20, 25, 30, 35, 40];
  const after = [22, 26, 33, 36, 43];
  const drivers = summary(after.map((a, i) => a - before[i]));
  assert.ok(near(drivers.mean, 2) && near(drivers.s, 1) && near(pairedT(2, 1, 5), 4.472, 5e-4));
  assert.ok(near(summary(before).s ** 2, 62.5) && near(summary(after).s ** 2, 68.5) && near(pooledVariance(5, 62.5, 5, 68.5), 65.5) && near(pooledT(-2, 65.5, 5, 5), -0.391, 5e-4));
  assert.ok(near(twins.mean, 2.1667, 5e-5) && near(twins.s ** 2, 1.5667, 5e-5) && near(twins.s, 1.2517, 5e-5));
  // flip it: the missing variance, the chess players, the faded, the questions
  assert.ok(near((14 * 12 - 4 * 9) / 10, 13.2) && near(1.8 * 3 / 2.306, 2.342, 5e-4) && near((12 * 6 - 7 * 4.5) / 5, 8.1));
  assert.ok(near(pooledVariance(5, 17, 9, 21.5), 20) && near(17 * 2.4 ** 2, 97.92) && near(pooledVariance(18, 5.76, 21, 11.754), 9) && near(Math.sqrt(11.754), 3.4284, 5e-5) && near(1.3 * Math.sqrt(13) / 2.179, 2.1511, 5e-5) && sf(flipSd, 3) === sf(1.3 * Math.sqrt(13) / 2.179, 3));
  assert.ok(pooledVariance(10, 4, 10, 9.5) > 4 && near(pooledVariance(4, 4, 4, 10), 7), 'with 9.5 the pooled variance can be 7: equal weights would give 6.75, unequal sizes allow 7');
  // spot the mistake and mixed review
  assert.ok(near(pooledVariance(4, 2, 16, 8), 7) && near((2 + 8) / 2, 5));
  assert.ok(near(thermometers.mean, 0.5333, 5e-5) && near(thermometers.s ** 2, 0.08267, 5e-6) && near(thermometers.s, 0.2875, 5e-5) && near(goats, 3.6392, 5e-5) && near(saplings, 11.3) && near(pooledError(11.3, 7, 9), 1.6941, 5e-5));
  // exam style
  assert.ok(near(jumps.mean, 0.08857, 5e-6) && near(jumps.s ** 2, 0.003214, 5e-7) && near(jumps.s, 0.05669, 5e-6) && near(jumpsT, 4.1333, 5e-5));
  assert.ok(near(pooledError(15.88, 10, 12), 1.7063, 5e-5) && near(miceT, 3.1062, 5e-5));
  assert.ok(near(raspberriesX, 50) && near(raspberriesY, 19.333, 5e-4) && near(raspberries, 5.7778, 5e-5) && near(pooledError(raspberries, 8, 6), 1.2981, 5e-5) && near(raspberriesLower, 1.3381, 5e-4) && near(122 / 6, 20.333, 5e-4));
  assert.ok(near(2.6 / Math.sqrt(14) * 3.012, 2.0930, 5e-4) && near(skiersUpper, 5.6930, 5e-4) && 3.6 - 3.012 * 2.6 / Math.sqrt(14) > 0);
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, ['0.5', '2.4', '8', '32', '108', '20', '7', '1', '2.5', '8', '1', '2.869', '7.131', '11', '22', '72', '31.5', '40.5', '8.1']);
  const values = [1.5 / 3, 1.2 / 0.5, 9 - 1, 8 * 4, 12 * 9, 9 + 13 - 2, 140 / 20, pooledError(2.5, 5, 5), 12 - 9.5, 5 + 5 - 2, 4 / 4, 5 - 2.131, 5 + 2.131, 12 - 1, 12 + 12 - 2, 12 * 6, 7 * 4.5, 72 - 31.5, 40.5 / 5];
  assert.deepEqual(values.map((value) => String(Number(value.toFixed(9)))), blanks);
});

test('no decision is within 2% of its critical value', () => {
  // [test statistic, critical value it is compared with]
  const decisions = [
    [pairedT(2, 2, 8), 1.895], [pairedT(0.35, 0.6, 10), 2.262], [2.4, 1.860], [pooledT(1.8, 3.03125, 8, 10), 1.746], [pooledT(1.1, 17.81 / 11, 6, 7), 2.201], [2.5, 1.860],
    [2.43, 2.101], [pooledT(2.8, 76 / 14, 7, 9), 2.145], [pairedT(2, 1, 5), 2.776], [pooledT(-2, 65.5, 5, 5), 2.306], [jumpsT, 2.447], [jumpsRoundedT, 2.447], [miceT, 2.528],
    [pooledT(25 / 6, raspberries, 8, 6), 2.179], [3.6 / (2.6 / Math.sqrt(14)), 3.012], [pairedT(3.4, 2.5, 10), 2.262],
  ];
  for (const [statistic, critical] of decisions) assert.ok(Math.abs(Math.abs(statistic) - critical) / critical >= 0.02, `${statistic} is within 2% of ${critical}`);
  // the directions as the page states them
  assert.ok(pairedT(2, 2, 8) > 1.895 && pairedT(0.35, 0.6, 10) < 2.262 && pooledT(1.8, 3.03125, 8, 10) > 1.746 && pooledT(1.1, 17.81 / 11, 6, 7) < 2.201);
  assert.ok(jumpsT > 2.447 && miceT > 2.528 && raspberriesLower > 0 && 2.43 > 2.101 && 2.43 < 2.552);
});

test('every question that sets a test states its hypotheses and its assumption in the solution, and the wording is the course\'s', () => {
  let checked = 0;
  for (const q of questions) {
    const text = q.text.replace(/<[^>]+>/g, ' ');
    if (!/\btests?\b|test statistic|H_0/i.test(text)) continue;
    if (q.keys === null && !/data-type="show"/.test(q.block.slice(0, 60))) continue;
    if (/confidence interval|pooled estimate|common variance/.test(text) && !/test/.test(text.replace(/test statistic/g, ''))) continue;
    assert.match(q.solution, /\{m:H_0\}:/, `no hypotheses in the solution of: ${text.slice(0, 60)}`);
    assert.match(q.solution, /normal/, `no assumption in the solution of: ${text.slice(0, 60)}`);
    if (/mu_X/.test(q.solution)) assert.match(q.solution + q.text + q.block, /equal variances/, `no equal variances in: ${text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 10, `${checked} test questions checked`);
  const worked = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?\n    <\/div>/g)].map((m) => m[0]).filter((block) => /Test, at the|test at the 5% level/.test(block));
  assert.ok(worked.length >= 5);
  for (const block of worked) {
    assert.match(block, /\{m:H_0\}: \{m:mu_(d=0|X=mu_Y)\}/, 'a worked test states its hypotheses');
    assert.match(block, /mu_d/.test(block) ? /differences are normal/ : /normal populations with equal variances|normal with equal variances/, 'a worked test states its assumptions');
  }
  assert.ok([...page.matchAll(/There (?:is evidence|is not enough evidence) at the \d+% level/g)].length >= 6);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
});

test('the exam questions: four questions, the part marks add up to the totals, one mark-scheme line per mark', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 13);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [7, 8, 7, 6]);
  const totals = [];
  let current = -1;
  for (const piece of page.split(/(?=<h3>Question \d)|(?=<div class="q[" ])/)) {
    if (piece.startsWith('<h3>Question')) { totals.push(0); current += 1; } else if (current >= 0) totals[current] += Number(/data-marks="(\d+)"/.exec(piece.slice(0, piece.indexOf('>') + 1))?.[1] ?? 0);
  }
  assert.deepEqual(totals, headings);
  for (const q of marked) assert.match(q.text, /\[\d marks?\]/);
  for (const q of marked) for (const line of q.markscheme) assert.match(line, /^<b>(M1|A1|B1)<\/b>/, line.slice(0, 40));
  // an earlier topic is used: s with divisor n - 1 from data (question 1) and from totals (question 3)
  assert.match(page, /<h3>Question 3 \(7 marks\)<\/h3>\s*<p>[^<]*\{m:sum x=196\}/);
  const examText = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(examText, /pianist|lawn|welder|\beels?\b|hedge|potato|calves|noodle|plaster|judge|fishing|hiker|learner driver|married|chess/i, 'no exam question repeats a worked example\'s context');
});

const stripAnswers = (html) => html
  .replace(/<div class="solution">[\s\S]*?<\/div>/g, ' ').replace(/<details class="check-line">[\s\S]*?<\/details>/g, ' ')
  .replace(/<ul class="wrong">[\s\S]*?<\/ul>/g, ' ').replace(/<ul class="markscheme">[\s\S]*?<\/ul>/g, ' ');

test('no key is printed as data before it is asked, in a Key idea, the prose, an earlier worked example or another question of its set', () => {
  const numberToken = (key) => new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d]|\\.\\d)`);
  const sets = page.split(/(?=<section)/);
  for (const q of typed) {
    for (const rawKey of q.keys) {
      const key = rawKey.replace(/^-/, '');
      const earlier = stripAnswers(page.slice(0, page.indexOf(q.block))).replace(/<[^>]+>/g, ' ');
      const otherQuestionsInSet = (sets.find((s) => s.includes(q.block)) ?? '').split(/(?=<div class="q[" ])/).slice(1).filter((b) => b !== q.block && !b.startsWith(q.block.slice(0, 40)));
      const sameSet = stripAnswers(otherQuestionsInSet.map((b) => b.split(/\r?\n    <\/div>\r?\n/)[0]).join(' ')).replace(/<[^>]+>/g, ' ');
      const hits = [];
      if (numberToken(key).test(sameSet)) hits.push('another question of its set');
      if (key.replace(/^0*\.?0*/, '').replace('.', '').length >= 2 && numberToken(key).test(earlier)) hits.push('earlier text');
      assert.deepEqual(hits, [], `${key} is printed in ${hits.join(' and ')} for "${q.text.slice(0, 55)}"`);
    }
  }
});

test('no printed value gives a later answer by symmetry: no negative key has its positive printed earlier, no limit its partner', () => {
  const numbersPrinted = (text) => new Set((text.replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) ?? []).map((n) => String(Number(n))));
  for (const q of typed) {
    const earlier = numbersPrinted(stripAnswers(page.slice(0, page.indexOf(q.block))));
    for (const key of q.keys) if (key.startsWith('-')) assert.ok(!earlier.has(key.slice(1)), `${key} is the negative of a value printed earlier`);
  }
  // an interval's other limit is never printed before a limit is asked: the pillows, the sweetcorn, the raspberries, the skiers
  for (const other of ['0.9605', '0.96', '4.396', '4.4', '6.995', '7.0', '1.507', '1.51']) {
    const before = stripAnswers(page.slice(0, page.indexOf('<h2>Why it works</h2>'))).replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(before, new RegExp(`(?<![\\d.])${other.replace('.', '\\.')}(?![\\d])`), `the other limit ${other} is printed`);
  }
});

test('no typed key is the result of an earlier worked or faded example, and no question shares three numbers with an earlier worked example\'s set-up', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?\n    <\/div>/g)].map((m) => ({ at: m.index, text: m[0], setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 15);
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').replace(/\d+(?:\.\d+)?%/g, ' ').replace(/\bto \d+ (?:significant figures?|decimal places?)/gi, ' ').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n > 1));
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const earlierWorked = workedBlocks.filter((b) => b.at < at);
    for (const key of q.keys) {
      if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length < 2) continue;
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

test('no question reuses a worked or faded example\'s context, and no question context is on any other Further Statistics page', () => {
  const questionText = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ')).join(' | ');
  for (const context of [/pianist/i, /lawns?\b/i, /welders?/i, /\beels?\b/i, /hedges?/i, /potato/i, /calves/i, /noodles/i, /plaster/i, /judges?\b/i, /fishing line/i, /hikers?/i, /learner drivers?/i, /married/i, /chess/i]) assert.doesNotMatch(questionText, context, String(context));
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'paired-pooled-t.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  const contexts = [/bathroom scales?/i, /blood pressures?/i, /cucumbers?/i, /grow bags?/i, /lettuces?/i, /\bmoths?\b/i, /\bvalleys?\b/i, /pillows?/i, /sweetcorn/i, /identical twins/i, /\bjuggle/i, /thermometers?/i, /\bgoats?\b/i, /saplings?/i, /nurser(y|ies)/i, /long jump/i, /\bspikes\b/i, /\bmice\b/i, /\bmaze\b/i, /raspberr/i, /\bskiers?\b/i, /\bwax\b/i, /mattress/i, /saddles?/i, /\btutors?\b/i,
    /pianist/i, /lawn feed/i, /welders?/i, /\beels\b/i, /hedges?/i, /potatoes/i, /calves/i, /noodles/i, /plaster/i, /skaters?/i, /fishing line/i, /hikers?/i, /learner drivers?/i, /married couples?/i, /breathing exercise/i];
  for (const context of contexts) for (const [name, text] of others) assert.doesNotMatch(text, context, `${String(context)} is also on ${name}`);
});

test('no two questions on the page set the same problem, and no typed key repeats another question\'s key', () => {
  const texts = questions.map((q) => q.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  assert.equal(new Set(texts).size, texts.length, 'two questions have the same text');
  const firstKeys = typed.map((q) => q.keys[0]).filter((key) => key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2);
  assert.equal(new Set(firstKeys).size, firstKeys.length, `a key is used twice: ${firstKeys.filter((key, i) => firstKeys.indexOf(key) !== i)}`);
});

test('every ladder says what to compute and with what, and prints no evaluated number, decimal, sign or table value', () => {
  const ladders = [...page.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((m) => m[1]);
  assert.equal(ladders.length, questions.length, 'every question has a ladder');
  assert.ok(questions.length >= 50, `${questions.length} questions`);
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /=\s*-?[\d(]/, `a ladder prints a result: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder.replace(/\{md?:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\d+%/g, '').replace(/\b0\b/g, ''), /\d/, `a ladder prints a number other than 0: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /&minus;|&plusmn;|\breject\b|is (positive|negative)\b/i, `a ladder gives a sign or a decision: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each, are introduced in the letters paragraph after a number example, and none is used as a name', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|mu|nu|sum|"[^"]*"|\bVar\b|~=|\+-/g;
  const allowed = 'dnsptXYxyH';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:d}', '{m:n}', '{m:bar(d)}', '{m:s_d}', '{m:n-1}', '{m:mu_d}', '{m:X}', '{m:mu_X}', '{m:Y}', '{m:mu_Y}', '{m:sigma_X}', '{m:sigma_Y}', '{m:sigma}', '{m:n_X}', '{m:n_Y}', '{m:bar(x)}', '{m:bar(y)}', '{m:x}', '{m:y}', '{m:s_X}', '{m:s_Y}', '{m:s_p^2}', '{m:sigma^2}', '{m:s_p}', '{m:t}', '{m:nu}', '{m:H_0}', '{m:H_1}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  assert.match(lettersParagraph, /^<p><b>The letters on this page\.<\/b> For example, one person&rsquo;s pulse is 72 beats per minute before a breathing exercise and 68 after it, a difference of 4\./, 'a number example comes before the letters');
  // d is a difference only; s_p only the pooled estimate; nu only degrees of freedom; t a value (the variable T is not used)
  assert.doesNotMatch(page, /\{md?:[^}]*\bnu=(?!n-1|n_X\+n_Y-2|\d|11-1|19-1|9-1|10-1|12-1|12\+12-2|5\+5-2|8\+7-2|10\+14-2|15\+18-2|8\+6-[12])/);
  assert.doesNotMatch(page, /\{m:H_[01][^}]*bar\(/, 'a hypothesis is never about a sample mean');
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand|Sample) [A-Z]\b/);
  assert.match(page, /In a hypothesis, \{m:mu_d\}, \{m:mu_X\} and \{m:mu_Y\} are population means, never sample means/);
});

test('the board line, the board tags, the roadmap and the sections follow the sheet and the syllabus', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'paired-pooled-t');
  assert.deepEqual(topic.boards, ['edexcel-fs2', 'mei-major']);
  assert.equal(TOPIC_EXTRAS.facts.examBoards, 'Edexcel Further Statistics 2 (7.2, 7.3). OCR MEI lists the paired confidence interval only (lessons 1 and 4).');
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR A\b/);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`paired-pooled-t`[^\n]*\| edexcel-fs2, mei-major \| Edexcel FS2 7\.2, 7\.3; OCR MEI lists the paired confidence interval only \(lessons 1 and 4\) \(I11\) \|/, 'the syllabus: Edexcel FS2, and MEI paired intervals only');
  assert.match(syllabus, /no pooled t/, 'MEI has no pooled t');
  // the who-needs line says what the syllabus says, and the two pooled lessons carry the Edexcel tag and the skip line
  assert.match(page, /OCR MEI \(the major\) lists the paired confidence interval only: MEI students do lessons 1 and 4 and the paired questions, and skip the pooled ones\. AQA and OCR A do not list this page/);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. Paired data: test the differences',
    '2. Two independent samples: pooling the variance [Edexcel]',
    '3. The two-sample t-test [Edexcel]',
    '4. A confidence interval for the difference',
    '5. Paired or two-sample?',
  ]);
  for (const n of [2, 3]) {
    const lesson = page.slice(page.indexOf(`<h2>${n}. `));
    assert.match(lesson, /^<h2>[^<]*\[Edexcel\]<\/h2>\s*<p>This lesson is for Edexcel\. OCR MEI does not list the pooled two-sample t-test, so MEI students can skip it\.<\/p>/);
  }
  assert.equal([...page.matchAll(/\[(?:Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].length, 7, 'two lesson tags, the pooled parts of lessons 4 and 5, the where-use line and the pooled lesson 4 question');
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.match(page, /<h2>Flip it: from a pooled variance back to one sample&rsquo;s variance<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 7, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet's slips
  for (const slip of [/treats the readings as two independent samples|treated the two lists of scores as independent/, /one less than the total sample size/, /plain average/, /must also assume both populations are normal and their variances are equal/]) assert.match(page, slip);
  assert.equal(questions.filter((q) => q.block.includes('says:')).length, 4, 'four spot-the-mistake questions');
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
});

test('the "Enough of" box links the pages whose ideas it uses, and the needs and back links are the graph\'s', () => {
  assert.match(page, /<p><b>Enough of the one-sample t-test and of comparing two means for this page\.<\/b>/);
  const topic = TOPICS.find((candidate) => candidate.id === 'paired-pooled-t');
  assert.deepEqual(topic.needs, ['t-tests', 'difference-of-means']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), [...topic.needs].sort());
  for (const link of ['t-tests', 'difference-of-means', 'estimators', 'linear-combinations', 'confidence-intervals']) assert.match(page, new RegExp(`<a href="${link}\\.html">`), link);
  assert.doesNotMatch(page, /href="(?!index|t-tests|difference-of-means|estimators|linear-combinations|confidence-intervals)[a-z-]+\.html/);
  // the forward page is named, not linked: it is not live yet, and the graph says it uses this topic's ideas
  assert.match(page, /alongside the page on tests for variances \[Edexcel\], which checks the equal variances that pooling assumes/);
  assert.ok(TOPICS.find((candidate) => candidate.id === 'variance-f-tests').needs.includes('t-tests'));
  assert.doesNotMatch(page, /\{term:(?!paired-sample\||pooled-estimate-of-variance\|)/);
});

test('the figure is drawn from the first worked example\'s scores, and gives no answer away', () => {
  const svg = FIGURES['paired-pooled-t-pianists']();
  assert.match(svg, /data-figure="pairedDots" data-pairs="8"/);
  assert.deepEqual([...svg.matchAll(/data-first="([^"]*)"/g)].map((m) => Number(m[1])), [12, 15, 10, 14, 11, 9, 16, 13]);
  assert.deepEqual([...svg.matchAll(/data-second="([^"]*)"/g)].map((m) => Number(m[1])), [15, 16, 14, 14, 13, 14, 15, 15]);
  const words = `${/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]} ${/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]}`;
  assert.doesNotMatch(words, /\d\.\d|\bmean\b/i, 'the figure prints no decimal and no mean');
  assert.ok(page.indexOf('{fig:paired-pooled-t-pianists}') > page.indexOf('<h2>1. Paired') && page.indexOf('{fig:paired-pooled-t-pianists}') < page.indexOf('<h2>2. Two'));
});

test('the wording: never "book", numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i);
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(text, /\b(next topic|next page|the following topic|later topic|previous topic)\b/i);
  const files = ['src/pages/courses/further-statistics/paired-pooled-t.html', 'src/book/fstats/topics/paired-pooled-t.mjs', 'src/book/fstats/glossary/paired-pooled-t.mjs', 'src/book/fstats/figures/paired-pooled-t.mjs', 'test-unit/fstats-paired-pooled-t.test.mjs', 'test/fstats-paired-pooled-t.spec.ts'];
  for (const file of files) {
    const source = readFileSync(join(root, file), 'utf8');
    assert.doesNotMatch(source, /[^\x00-\x7f]/, `${file} is plain ASCII`);
    assert.doesNotMatch(source, /\r/, `${file} has LF line endings`);
  }
  for (const file of files.slice(1, 4)) assert.doesNotMatch(readFileSync(join(root, file), 'utf8'), /\bbook\b|\b(just|simply|easy|obviously|clearly)\b/i, file);
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link, and covers the sheet\'s fields', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College|Oxford|Cambridge/);
  assert.match(section, /\b(often|commonly)\b/);
  for (const field of [/before-and-after studies/, /medicine/, /psychology/, /sports science/, /agriculture/, /analysis of variance/]) assert.match(section, field);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the glossary terms are the sheet\'s, used on the page, and the borrowed terms are not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['paired-sample', 'pooled-estimate-of-variance']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.equal(entry.strand, 'fs-testing');
  }
  assert.ok(T_TESTS_GLOSSARY.some((entry) => entry.id === 't-distribution'));
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => ['t-distribution', 'one-sample-t-test', 'two-sample-test', 'confidence-interval'].includes(entry.id)), 'not defined again');
  assert.ok(near(pooledVariance(10, 4, 19, 13), 10), 'the pooled-variance example');
});

test('no question or option uses a {term:...}, and no glossary example shares three numbers with a question', () => {
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map((n) => Math.abs(Number(n)));
  for (const entry of GLOSSARY_ENTRIES) {
    const exampleNumbers = new Set(numbersOf(entry.example));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text))].filter((n) => exampleNumbers.has(n) && n > 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('no key equals a number printed in its own question', () => {
  for (const q of typed) {
    const given = q.text.replace(/<[^>]+>/g, ' ');
    for (const rawKey of q.keys) {
      const key = rawKey.replace(/^-/, '');
      assert.doesNotMatch(given, new RegExp(`(?<![\\d.])${key.replace(/[.^/()-]/g, '\\$&')}(?![\\d])`), `${key} is printed in its own question: ${given.slice(0, 60)}`);
    }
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
  assert.equal(new Set(positions).size, 3, 'the right option is in every position');
});

test('the wrong option 3.63 divides by one less than the total sample size, and both worked examples say the samples are random and independent', () => {
  // (3 * 9 + 20 * 3) / 24 is the slip: the total sample size is 25, so it is one less than that
  assert.equal(sf((3 * 9 + 20 * 3) / (4 + 21 - 1), 3), '3.63');
  assert.match(page, /<li data-why="That divides by one less than the total sample size\. Each sample loses one, so the denominator is two less\.">3\.63<\/li>/);
  assert.equal([...page.matchAll(/Assume both populations are normal with equal variances, and the samples are random and independent\./g)].length, 2);
  assert.match(page, /a random sample of 8 calves[\s\S]*An independent random sample of 10 calves/);
  assert.match(page, /A random sample of 6 of the first brand[\s\S]*An independent random sample of 7 of the second/);
});

test('the drivers: the same ten scores in pairs and in two rows', () => {
  const paired = FIGURES['paired-pooled-t-drivers-paired']();
  const [before, after] = [numberDataOf(paired, 'first'), numberDataOf(paired, 'second')];
  assert.ok(before.every((score, i) => after[i] > score), 'every driver improves');
  assert.deepEqual(numberDataOf(FIGURES['paired-pooled-t-drivers-separate'](), 'at'), [...before, ...after]);
});
