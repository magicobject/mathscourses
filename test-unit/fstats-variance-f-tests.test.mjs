// The tests and intervals for variances topic page (src/pages/courses/further-statistics/variance-f-tests.html): every answer
// key, wrong-answer value, faded blank and printed number is recomputed here, never read back from the page. The chi-squared
// and F percentage points come from the engine (scripts/fstats-distributions.mjs), and every table value printed on the page
// is checked against it (chi-squared to 4 significant figures, F to 3 decimal places, as the tables print them). A key is
// worked out with the exact point and must come out the same with the table's rounded point. The checks of
// docs/course-lessons.md that bite hardest on this page are made: no key printed before it is asked, no evaluated number in a
// ladder, one meaning per letter, hypotheses and the normality assumption in every test solution, one mark-scheme line per
// mark, no decision within 2% of its critical value, a table read only as multiple choice, keys away from a rounding boundary
// and with no trailing zero (docs/further-statistics-plan.md, section 8).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIGURES, LOWER_INTERVAL_POINT, UPPER_INTERVAL_POINT, F_FIVE_PERCENT_POINT } from '../src/book/fstats/figures/variance-f-tests.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/variance-f-tests.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/variance-f-tests.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { TABLES } from '../src/book/fstats/tables.mjs';
import { chiSquaredUpper, fUpper, tUpper } from '../scripts/fstats-distributions.mjs';
import { matches } from '../public/js/book-answer.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf, isClose } from '../test/support/fstats-figure-readings.mjs';

const root = join(import.meta.dirname, '..');
const pageFolder = join(root, 'src', 'pages', 'courses', 'further-statistics');
const page = readFileSync(join(pageFolder, 'variance-f-tests.html'), 'utf8');

// ---- independent tools -----------------------------------------------------------------------------------------------
const sf = (value, figures) => String(Number(value.toPrecision(figures)));
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;
/** The chi-squared value with `tail` above it for `nu` degrees of freedom, as the table prints it (4 significant figures). */
const chiPoint = (tail, nu) => Number(chiSquaredUpper(tail, nu).toPrecision(4));
/** The F value with `tail` above it for `nu1` and `nu2` degrees of freedom, as the table prints it (3 decimal places). */
const fPoint = (tail, nu1, nu2) => Number(fUpper(tail, nu1, nu2).toFixed(3));
const tPoint = (tail, nu) => Number(tUpper(tail, nu).toFixed(3));
/** The sum of squared deviations and s squared (divisor n - 1) from the totals. */
const fromTotals = (count, total, totalOfSquares) => {
  const squaredDeviations = totalOfSquares - (total * total) / count;
  return { squaredDeviations, variance: squaredDeviations / (count - 1) };
};
/** A key worked out with the exact point, checked to give the same key with the table's rounded point. */
const sameWithTable = (exact, rounded, figures) => {
  assert.equal(sf(rounded, figures), sf(exact, figures), 'the same key with the printed table value');
  return exact;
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
const recapLower = 50.2 - tUpper(0.025, 9) * 2.4 / Math.sqrt(10);
const foam = sameWithTable(chiSquaredUpper(0.05, 25) * 12 / 25, chiPoint(0.05, 25) * 12 / 25, 3);
const saltUpper = sameWithTable(57.6 / chiSquaredUpper(0.975, 12), 57.6 / chiPoint(0.975, 12), 3);
const toothpasteLower = sameWithTable(Math.sqrt(20 * 3.4 ** 2 / chiSquaredUpper(0.05, 20)), Math.sqrt(20 * 3.4 ** 2 / chiPoint(0.05, 20)), 3);
const bricksStatistic = 13 * 0.27 ** 2 / 0.04;
const criticalVariance = sameWithTable(chiSquaredUpper(0.05, 20) * 16 / 20, chiPoint(0.05, 20) * 16 / 20, 3);
const musselsVariance = sameWithTable(1.544 * chiSquaredUpper(0.025, 15) / 15, 1.544 * chiPoint(0.025, 15) / 15, 3);
const oystersVariance = sameWithTable(18.08 * chiSquaredUpper(0.975, 10) / 10, 18.08 * chiPoint(0.975, 10) / 10, 3);
const sachetsLower = sameWithTable(49 / chiSquaredUpper(0.025, 10), 49 / chiPoint(0.025, 10), 3);
const valvesFirst = fromTotals(7, 84, 1056);
const valvesF = valvesFirst.variance / 2.6;
const pelletsFirst = fromTotals(9, 63, 469);
const filaments = fromTotals(21, 336, 5516);
const filamentsUpper = sameWithTable(140 / chiSquaredUpper(0.95, 20), 140 / chiPoint(0.95, 20), 3);
const haddockF = 9.6 / 1.7;
const syringes = fromTotals(16, 64, 272.5);
const syringesStatistic = 15 * syringes.variance / 0.6;
const leeksLower = sameWithTable(Math.sqrt(12 * 12.5 ** 2 / chiSquaredUpper(0.025, 12)), Math.sqrt(12 * 12.5 ** 2 / chiPoint(0.025, 12)), 3);

const CASES = [
  // warm-up and recap
  { q: 'A random sample of 8 values has', keys: [sf(fromTotals(8, 40, 236).variance, 3)], wrongs: roundedWrongForms(36 / 8), figures: 3, value: 36 / 7 },
  { q: 'Find the sum of the squared deviations of the values from their mean', keys: ['22.5'], wrongs: ['25'] },
  { q: 'lengths of needles', keys: [sf(recapLower, 3)], wrongs: [...roundedWrongForms(50.2 - 1.96 * 2.4 / Math.sqrt(10)), ...roundedWrongForms(50.2 - tPoint(0.05, 9) * 2.4 / Math.sqrt(10))], figures: 3, value: recapLower },
  // lesson 1
  { q: 'focal lengths of lenses', keys: ['18.2'], wrongs: [...roundedWrongForms(13 * 9.1 / 6, { fraction: '1183/60' }), ...roundedWrongForms(9.1 / 6, { fraction: '91/60' })] },
  { q: 'densities of blocks of foam', keys: [sf(foam, 3)], wrongs: [...roundedWrongForms(chiPoint(0.025, 25) * 12 / 25), ...roundedWrongForms(chiPoint(0.05, 25) * 12 / 26)], figures: 3, value: foam },
  // lesson 2
  { q: 'packets of salt', keys: [sf(saltUpper, 3)], wrongs: [...roundedWrongForms(57.6 / chiPoint(0.025, 12)), ...roundedWrongForms(13 * 4.8 / chiPoint(0.975, 13))], figures: 3, value: saltUpper },
  { q: 'tubes of toothpaste', keys: [sf(toothpasteLower, 3)], wrongs: [...roundedWrongForms(Math.sqrt(20 * 3.4 ** 2 / chiPoint(0.025, 20))), ...roundedWrongForms(Math.sqrt(20 * 3.4 ** 2 / chiPoint(0.95, 20))), ...roundedWrongForms(20 * 3.4 ** 2 / chiPoint(0.05, 20))], figures: 3, value: toothpasteLower },
  // lesson 3
  { q: 'masses of bricks', keys: [sf(bricksStatistic, 3)], wrongs: [...roundedWrongForms(14 * 0.27 ** 2 / 0.04), ...roundedWrongForms(13 * 0.27 / 0.04)], figures: 3, value: bricksStatistic },
  { q: 'Find the least value of', keys: [sf(criticalVariance, 3)], wrongs: [...roundedWrongForms(chiPoint(0.025, 20) * 16 / 20), ...roundedWrongForms(chiPoint(0.05, 20) * 16 / 21)], figures: 3, value: criticalVariance },
  // lesson 4
  { q: 'The upper 5% point of {m:F} with 10 and 6 degrees of freedom is 4.06', keys: [sf(1 / 4.06, 3)], wrongs: ['4.06', '-3.06'], figures: 3, value: 1 / 4.06 },
  // lesson 5
  { q: 'The first sample has {m:s_A=2.4}', keys: [sf(2.4 ** 2 / 1.3 ** 2, 3)], wrongs: [...roundedWrongForms(2.4 / 1.3), ...roundedWrongForms(1.3 ** 2 / 2.4 ** 2)], figures: 3, value: 2.4 ** 2 / 1.3 ** 2 },
  // flip it
  { q: 'weights of mussels', keys: [sf(musselsVariance, 3)], wrongs: [...roundedWrongForms(1.544 * chiPoint(0.975, 15) / 15), ...roundedWrongForms(1.544 * chiPoint(0.025, 15) / 16)], figures: 3, value: musselsVariance },
  { q: 'masses of oysters', keys: [sf(oystersVariance, 3)], wrongs: [...roundedWrongForms(18.08 * chiPoint(0.025, 10) / 10), ...roundedWrongForms(18.08 * chiPoint(0.975, 10) / 11)], figures: 3, value: oystersVariance },
  { q: 'A 95% confidence interval for {m:sigma} is 1.4 to 2.9', keys: [String(Number((2.9 ** 2).toFixed(9)))], wrongs: ['5.8', '2.9'] },
  // mixed review
  { q: 'sachets of sugar', keys: [sf(sachetsLower, 3)], wrongs: [...roundedWrongForms(49 / chiPoint(0.975, 10)), ...roundedWrongForms(11 * 4.9 / chiPoint(0.025, 11))], figures: 3, value: sachetsLower },
  { q: 'diameters of valves', keys: [sf(valvesF, 3)], wrongs: [...roundedWrongForms(2.6 / valvesFirst.variance), ...roundedWrongForms(valvesFirst.squaredDeviations / 2.6)], figures: 3, value: valvesF },
  { q: 'masses of pellets', keys: [sf(pelletsFirst.squaredDeviations / 2.5, 3)], wrongs: [...roundedWrongForms(9 * pelletsFirst.variance / 2.5), ...roundedWrongForms(pelletsFirst.variance / 2.5)], figures: 3, value: pelletsFirst.squaredDeviations / 2.5 },
  // exam style
  { q: '(a)</b> [2 marks] Find the unbiased estimate {m:s^2}', keys: [String(filaments.variance)], wrongs: roundedWrongForms(140 / 21, { fraction: '20/3' }) },
  { q: 'upper limit of a 90% confidence interval', keys: [sf(filamentsUpper, 3)], wrongs: [...roundedWrongForms(140 / chiPoint(0.05, 20)), ...roundedWrongForms(21 * filaments.variance / chiPoint(0.95, 21))], figures: 3, value: filamentsUpper },
  { q: 'Find the value of {m:F} for the null hypothesis that the two population variances are equal, to 3', keys: [sf(haddockF, 3)], wrongs: [...roundedWrongForms(1.7 / 9.6), ...roundedWrongForms(Math.sqrt(haddockF))], figures: 3, value: haddockF },
  { q: 'Find the unbiased estimate of the population variance', keys: [String(Number(syringes.variance.toFixed(9)))], wrongs: roundedWrongForms(syringes.squaredDeviations / 16) },
  { q: 'Find the test statistic for {m:H_0}: {m:sigma^2=0.6}', keys: [sf(syringesStatistic, 3)], wrongs: [...roundedWrongForms(16 * syringes.variance / 0.6), ...roundedWrongForms(syringes.variance / 0.6)], figures: 3, value: syringesStatistic },
  { q: 'lower limit of a 95% confidence interval for {m:sigma}, to 3', keys: [sf(leeksLower, 3)], wrongs: [...roundedWrongForms(Math.sqrt(12 * 12.5 ** 2 / chiPoint(0.05, 12))), ...roundedWrongForms(Math.sqrt(12 * 12.5 ** 2 / chiPoint(0.975, 12))), ...roundedWrongForms(Math.sqrt(13 * 12.5 ** 2 / chiPoint(0.025, 13)))], figures: 3, value: leeksLower },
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

test('the intermediate values printed in the solutions give the same keys', () => {
  assert.equal(sf(12 * 9.1 / 6, 3), '18.2');
  assert.equal(sf(2.4 ** 2 / 1.3 ** 2, 3), sf(5.76 / 1.69, 3));
  assert.equal(sf(13 * 0.0729 / 0.04, 3), sf(bricksStatistic, 3));
  assert.equal(sf(Math.sqrt(12 * 12.5 ** 2 / chiPoint(0.025, 12)), 3), sf(Math.sqrt(1875 / 23.34), 3));
  // exam 2 and 3: the exact variances feed the next part, so there is one route
  assert.ok(near(filaments.squaredDeviations, 140) && near(filaments.variance, 7) && near(syringes.squaredDeviations, 16.5) && near(syringes.variance, 1.1));
  assert.equal(sf(15 * 1.1 / 0.6, 3), sf(syringesStatistic, 3));
});

test('every table value printed on the page is the engine\'s: chi-squared to 4 significant figures, F to 3 decimal places', () => {
  const chiValues = [
    [0.05, 9, '16.92'], [0.95, 9, '3.325'], [0.1, 9, '14.68'], [0.01, 6, '16.81'], [0.05, 6, '12.59'], [0.01, 7, '18.48'], [0.05, 15, '25.00'], [0.95, 20, '10.85'],
    [0.025, 8, '17.53'], [0.025, 15, '27.49'], [0.975, 15, '6.262'], [0.05, 10, '18.31'], [0.95, 10, '3.940'], [0.005, 8, '21.95'], [0.995, 8, '1.344'], [0.975, 12, '4.404'],
    [0.05, 25, '37.65'], [0.99, 20, '8.260'], [0.01, 20, '37.57'], [0.975, 20, '9.591'], [0.025, 20, '34.17'], [0.05, 20, '31.41'], [0.975, 10, '3.247'],
    [0.025, 10, '20.48'], [0.95, 15, '7.261'], [0.95, 11, '4.575'], [0.9, 11, '5.578'], [0.05, 11, '19.68'], [0.025, 12, '23.34'],
  ];
  for (const [tail, nu, value] of chiValues) {
    assert.equal(chiSquaredUpper(tail, nu).toPrecision(4), value, `row ${nu}, column ${tail}`);
    assert.ok(page.includes(value), `${value} is on the page`);
  }
  const fValues = [
    [0.05, 5, 10, '3.326'], [0.01, 5, 10, '5.636'], [0.05, 12, 4, '5.912'], [0.025, 8, 3, '14.540'], [0.05, 6, 12, '2.996'], [0.05, 12, 6, '4.000'], [0.025, 6, 12, '3.728'],
    [0.05, 5, 8, '3.687'], [0.05, 8, 5, '4.818'], [0.025, 12, 7, '4.666'], [0.05, 10, 8, '3.347'], [0.01, 8, 5, '10.289'], [0.05, 6, 10, '3.217'], [0.025, 6, 10, '4.072'],
    [0.01, 6, 10, '5.386'], [0.05, 6, 4, '6.163'], [0.01, 4, 6, '9.148'], [0.025, 10, 6, '5.461'],
  ];
  for (const [tail, nu1, nu2, value] of fValues) {
    const exact = fUpper(tail, nu1, nu2).toFixed(3);
    assert.equal(exact, value, `F ${nu1}, ${nu2}, column ${tail}`);
  }
  assert.ok(page.includes('0.271') && page.includes('0.208'), 'the reciprocals of the F points');
  assert.equal([...page.matchAll(/\{table-chi-squared\}/g)].length, 1);
  assert.equal([...page.matchAll(/\{table-f\}/g)].length, 1);
  assert.ok(page.indexOf('{table-chi-squared}') > page.indexOf('<h2>1. How a sample') && page.indexOf('{table-chi-squared}') < page.indexOf('<h2>Check your knowledge: how a sample'));
  assert.ok(page.indexOf('{table-f}') > page.indexOf('<h2>4. Comparing') && page.indexOf('{table-f}') < page.indexOf('<h2>Check your knowledge: the F-distribution'));
  assert.ok(TABLES.some((table) => table.token === 'table-chi-squared') && TABLES.some((table) => table.token === 'table-f'), 'both tokens exist');
  // the values worked out from them
  assert.ok(near(1 / fPoint(0.05, 12, 4), 0.16915, 5e-5) && near(1 / fPoint(0.025, 8, 3), 0.06878, 5e-5) && near(1 / fPoint(0.05, 5, 8), 0.27122, 5e-5) && near(1 / fPoint(0.05, 8, 5), 0.20756, 5e-5));
  assert.equal(page.match(/The lower 5% point is \{m:frac\(1, 5\.912\)=0\.1691\}/)?.length, 1);
});

test('a table is never read as a typed answer: every question that reads the table is multiple choice', () => {
  const tableReads = questions.filter((q) => /Using the table/i.test(q.text));
  assert.ok(tableReads.length >= 6, `${tableReads.length} table reads`);
  for (const q of tableReads) assert.equal(q.keys, null, `typed: ${q.text.slice(0, 60)}`);
  const tableValues = new Set([
    ...[0.995, 0.99, 0.975, 0.95, 0.9, 0.1, 0.05, 0.025, 0.01, 0.005].flatMap((tail) => Array.from({ length: 30 }, (_, i) => String(chiPoint(tail, i + 1)))),
    ...[0.05, 0.025, 0.01].flatMap((tail) => [1, 2, 3, 4, 5, 6, 8, 10, 12].flatMap((nu1) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 30, 60].map((nu2) => String(fPoint(tail, nu1, nu2))))),
  ]);
  for (const q of typed) for (const key of q.keys) assert.ok(!tableValues.has(key), `the key ${key} is a table value`);
});

test('the numbers printed in the lessons and worked examples are the recomputed ones', () => {
  // lesson 1: the rivets, the pendulum, the chalk
  assert.ok(near(15 * 6 / 3.6, 25) && near(chiPoint(0.05, 15), 25) && near(chiSquaredUpper(0.05, 15), 25, 5e-3));
  assert.ok(near(chiPoint(0.95, 20) * 8 / 20, 4.34) && near(chiPoint(0.025, 8) * 4 / 8, 8.765));
  assert.ok(near(5 * 7.2 / 4, 9) && near(36 / 7, 5.1429, 5e-5) && near(9 * 2.5, 22.5) && near(2.4 / Math.sqrt(10), 0.7589, 5e-5) && near(recapLower, 48.4833, 5e-4));
  // lesson 2: the capsules, the salmon, the barley
  assert.ok(near(37.5 / chiPoint(0.025, 15), 1.364, 5e-4) && near(37.5 / chiPoint(0.975, 15), 5.9885, 5e-5) && near(15 * 2.5, 37.5));
  assert.ok(near(10 * 0.8 ** 2, 6.4) && near(6.4 / chiPoint(0.05, 10), 0.3495, 5e-5) && near(6.4 / chiPoint(0.95, 10), 1.6244, 5e-5) && near(Math.sqrt(6.4 / chiPoint(0.05, 10)), 0.591, 5e-4) && near(Math.sqrt(6.4 / chiPoint(0.95, 10)), 1.2745, 5e-4));
  assert.ok(near(8 * 3, 24) && near(24 / chiPoint(0.005, 8), 1.0934, 5e-5) && near(24 / chiPoint(0.995, 8), 17.857, 5e-4));
  assert.ok(near(57.6 / chiPoint(0.975, 12), 13.079, 5e-4) && near(20 * 3.4 ** 2 / chiPoint(0.05, 20), 7.3607, 5e-4) && near(toothpasteLower, 2.7131, 5e-4));
  // lesson 3: the resistors, the screws, the concrete, the bricks, the critical variance
  assert.ok(near(20 * 0.84 / 0.5, 33.6) && near(10 * 0.42 / 1.5, 2.8) && near(15 * 4.2 / 9, 7) && near(13 * 0.27 ** 2, 0.9477, 5e-5) && near(bricksStatistic, 23.6925, 5e-5) && near(chiPoint(0.05, 20) * 16 / 20, 25.128, 5e-4));
  // lesson 4: the machines, the F points
  assert.ok(near(12 / 4, 3) && near(1 / fPoint(0.05, 5, 8), 0.2712, 5e-4));
  // lesson 5: the clubs, the pistons, the vials, the table of the questions
  assert.ok(near(15.6 / 3.2, 4.875) && near(6.3 / 2.1, 3) && near(34.5 / 2.3, 15) && near(2.4 ** 2 / 1.3 ** 2, 3.4083, 5e-5) && near(5.76 / 1.69, 3.4083, 5e-5));
  // flip it
  assert.ok(near(68 / chiPoint(0.025, 20), 1.99, 5e-4) && near(68 / chiPoint(0.975, 20), 7.0899, 5e-4) && near(1.99 * chiPoint(0.025, 20) / 20, 3.4, 5e-3) && near(7.09 * chiPoint(0.975, 20) / 20, 3.4, 5e-3));
  assert.ok(near(11.74 * chiPoint(0.975, 8) / 8, 3.199, 5e-4) && near(2.5 * chiPoint(0.025, 12), 58.35) && near(58.35 / 12, 4.8625));
  assert.ok(near(2.9 ** 2, 8.41) && near(150 / chiPoint(0.025, 15), 5.457, 5e-4) && near(150 / chiPoint(0.975, 15), 23.95, 5e-3));
  // mixed review and the exam
  assert.ok(near(valvesFirst.squaredDeviations, 48) && near(valvesFirst.variance, 8) && near(pelletsFirst.squaredDeviations, 28) && near(pelletsFirst.variance, 3.5) && near(28 / 2.5, 11.2));
  assert.ok(near(140 / chiPoint(0.05, 20), 4.457, 5e-4) && near(140 / chiPoint(0.95, 20), 12.9032, 5e-4) && near(haddockF, 5.647, 5e-4) && near(syringesStatistic, 27.5));
  assert.ok(near(12 * 12.5 ** 2 / chiPoint(0.025, 12), 80.33, 1e-2) && near(leeksLower, 8.963, 2e-3) && near(Math.sqrt(12 * 12.5 ** 2 / chiPoint(0.975, 12)), 20.63, 5e-3));
});

test('the faded blanks are recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, ['8', '8.765', '24', '1.093', '17.857', '15', '7', '8', '3', '0.0688', '8', '5', '15', '12', '58.35', '4.8625']);
  const values = [9 - 1, chiPoint(0.025, 8) * 4 / 8, 8 * 3, 24 / chiPoint(0.005, 8), 24 / chiPoint(0.995, 8), 16 - 1, 15 * 4.2 / 9, 9 - 1, 3, 1 / fPoint(0.025, 8, 3), 9 - 1, 6 - 1, 34.5 / 2.3, 13 - 1, 2.5 * chiPoint(0.025, 12), 2.5 * chiPoint(0.025, 12) / 12];
  const asShown = [0, 0, 0, 4, 5, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0];
  assert.deepEqual(values.map((value, i) => (asShown[i] === 0 ? String(Number(value.toFixed(9))) : sf(value, asShown[i]))), blanks);
});

test('no decision is within 2% of its critical value', () => {
  // [test statistic, critical value it is compared with]
  const decisions = [
    [20 * 0.84 / 0.5, chiPoint(0.05, 20)], [10 * 0.42 / 1.5, chiPoint(0.975, 10)], [15 * 4.2 / 9, chiPoint(0.95, 15)], [4.9, chiPoint(0.95, 11)],
    [15.6 / 3.2, fPoint(0.025, 12, 7)], [3, fPoint(0.05, 10, 8)], [34.5 / 2.3, fPoint(0.01, 8, 5)], [3.9, fPoint(0.025, 6, 10)], [haddockF, fPoint(0.025, 10, 6)],
    [syringesStatistic, chiPoint(0.05, 15)],
  ];
  for (const [statistic, critical] of decisions) assert.ok(Math.abs(statistic - critical) / critical >= 0.02, `${statistic} is within 2% of ${critical}`);
  // the directions as the page states them
  assert.ok(20 * 0.84 / 0.5 > chiPoint(0.05, 20) && 10 * 0.42 / 1.5 < chiPoint(0.975, 10) && 15 * 4.2 / 9 < chiPoint(0.95, 15) && 4.9 > chiPoint(0.95, 11));
  assert.ok(15.6 / 3.2 > fPoint(0.025, 12, 7) && 3 < fPoint(0.05, 10, 8) && 34.5 / 2.3 > fPoint(0.01, 8, 5) && 3.9 < fPoint(0.025, 6, 10) && haddockF > fPoint(0.025, 10, 6) && syringesStatistic > chiPoint(0.05, 15));
  // the claims against the intervals are not near a limit either
  assert.ok(15 > filamentsUpper * 1.1 && 10 > leeksLower * 1.1 && 10 < 20.63 / 1.1);
});

test('every question that sets a test states its hypotheses and its assumption in the solution, and the wording is the course\'s', () => {
  let checked = 0;
  for (const q of questions) {
    const text = q.text.replace(/<[^>]+>/g, ' ');
    if (!/\btests?\b|test statistic|H_0|null hypothesis/i.test(text)) continue;
    if (q.keys === null && !/data-type="show"/.test(q.block.slice(0, 60))) continue;
    if (/confidence interval/.test(text) && !/test/.test(text.replace(/test statistic/g, ''))) continue;
    assert.match(q.solution, /\{m:H_0\}:/, `no hypotheses in the solution of: ${text.slice(0, 60)}`);
    assert.match(q.solution, /normal/, `no assumption in the solution of: ${text.slice(0, 60)}`);
    checked += 1;
  }
  assert.ok(checked >= 8, `${checked} test questions checked`);
  const worked = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?\n    <\/div>/g)].map((m) => m[0]).filter((block) => /Test, at the/.test(block));
  assert.equal(worked.length, 6);
  for (const block of worked) {
    assert.match(block, /\{m:H_0\}: \{m:sigma(_A\^2=sigma_B\^2|\^2=\d)/, 'a worked test states its hypotheses');
    assert.match(block, /Assume (both|the) populations? (is|are) normal/, 'a worked test states its assumption');
  }
  assert.ok([...page.matchAll(/There (?:is evidence|is not enough evidence) at the \d+% level/g)].length >= 7);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\baccept(?:ed|s)? (?:H|the null)/i);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\bprove[sd]?\b/i);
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
  // an earlier topic is used: s squared with divisor n - 1 from totals (questions 1 and 3)
  assert.match(page, /<h3>Question 1 \(7 marks\)<\/h3>\s*<p>[^<]*\{m:sum x=336\}/);
  assert.match(page, /<h3>Question 3 \(7 marks\)<\/h3>\s*<p>[^<]*\{m:sum x=64\}/);
  const examText = page.slice(page.indexOf('<h2>Exam style</h2>'), page.indexOf('<h2>Why it works</h2>'));
  assert.doesNotMatch(examText, /rivet|pendulum|chalk|capsule|salmon|barley|resistor|screw|concrete|marathon|piston|vial/i, 'no exam question repeats a worked example\'s context');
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
  // an interval's other limit is never printed before a limit is asked: the salt, the toothpaste, the sachets, the filaments
  for (const other of ['2.47', '2.468', '4.62', '4.616', '15.09', '15.1', '4.46', '4.457']) {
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
  for (const context of [/rivets?/i, /pendulum/i, /\bchalk/i, /capsules?/i, /salmon/i, /barley/i, /resistors?/i, /screws?\b/i, /concrete/i, /marathon/i, /pistons?/i, /vials?/i]) assert.doesNotMatch(questionText, context, String(context));
  const others = readdirSync(pageFolder).filter((name) => name.endsWith('.html') && name !== 'variance-f-tests.html').map((name) => [name, readFileSync(join(pageFolder, name), 'utf8').replace(/<[^>]+>/g, ' ')]);
  const contexts = [/\blenses\b/i, /\bfoam\b/i, /packets of salt/i, /toothpaste/i, /\bbricks?\b/i, /mussels?/i, /oysters?/i, /sachets?/i, /\bvalves?\b/i, /\bpellets?/i, /filaments?/i, /haddock/i, /syringes?/i, /\bleeks?\b/i, /\bneedles?\b/i,
    /\brivets?\b/i, /pendulum/i, /\bchalk/i, /capsules?/i, /salmon/i, /barley/i, /resistors?/i, /\bscrews?\b/i, /concrete/i, /marathon/i, /pistons?/i, /\bvials?\b/i];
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
    assert.doesNotMatch(ladder.replace(/\{md?:[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\d+(?:\.\d+)?%/g, '').replace(/\b0\b/g, ''), /\d/, `a ladder prints a number other than 0: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /&minus;|&plusmn;|\breject\b|is (positive|negative)\b/i, `a ladder gives a sign or a decision: ${ladder.slice(0, 90)}`);
  }
});

test('the letters keep one meaning each, are introduced in the letters paragraph after a number example, and none is used as a name', () => {
  const mathOf = [...page.matchAll(/\{md?:([^}]*)\}/g)].map((m) => m[1]);
  const words = /sqrt|frac|bar|sim|sigma|chi|mu|nu|sum|"[^"]*"|\bVar\b|~=|\+-|!=/g;
  const allowed = 'nsSxXcFHABP';
  for (const maths of mathOf) {
    const letters = maths.replace(/"[^"]*"/g, '').replace(words, ' ').match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? [];
    for (const letter of letters) assert.ok(allowed.includes(letter), `{m:${maths}} uses the letter ${letter}`);
  }
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>[\s\S]*?<\/p>/.exec(page)[0];
  for (const introduced of ['{m:n}', '{m:x}', '{m:s^2}', '{m:n-1}', '{m:s}', '{m:S^2}', '{m:sigma^2}', '{m:sigma}', '{m:sigma_0^2}', '{m:nu}', '{m:X^2}', '{m:chi^2}', '{m:A}', '{m:B}', '{m:n_A}', '{m:n_B}', '{m:s_A^2}', '{m:s_B^2}', '{m:s_A}', '{m:s_B}', '{m:sigma_A^2}', '{m:sigma_B^2}', '{m:F}', '{m:nu_1}', '{m:nu_2}', '{m:c}', '{m:H_0}', '{m:H_1}']) assert.ok(lettersParagraph.includes(introduced), `${introduced} is in the letters paragraph`);
  assert.match(lettersParagraph, /^<p><b>The letters on this page\.<\/b> For example, a machine fills bags of sugar, and the variance of the masses is 4 square grams\./, 'a number example comes before the letters');
  // X is only the test statistic, never a variable; c is only a value to be found; nu is only degrees of freedom
  assert.doesNotMatch(page, /\{md?:[^}]*\bX(?!\^2)/, 'X is only the statistic X^2');
  assert.doesNotMatch(page, /\{md?:[^}]*\bnu=(?!n-1|n_A-1|n_B-1|\d|9-1|16-1|13-1|7-1|10-1|18-1|9-1|14-1)/);
  assert.doesNotMatch(page, /\{m:H_[01][^}]*(?:bar\(|\bs_[AB]\^2|\bs\^2)/, 'a hypothesis is never about a sample variance');
  assert.doesNotMatch(page, /\b(Machine|Person|Type|Group|Batch|Brand|Sample) [A-Z]\b/);
  assert.match(page, /In a hypothesis, \{m:sigma\^2\}, \{m:sigma_0\^2\}, \{m:sigma_A\^2\} and \{m:sigma_B\^2\} are population variances, never sample variances/);
});

test('the board line, the board tags, the roadmap and the sections follow the sheet and the syllabus', () => {
  const topic = TOPICS.find((candidate) => candidate.id === 'variance-f-tests');
  assert.deepEqual(topic.boards, ['edexcel-fs2']);
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^Edexcel Further Statistics 2 only \(sections 6\.1 and 6\.2/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|OCR|MEI/);
  const syllabus = readFileSync(join(root, 'docs', 'further-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /`variance-f-tests`[^\n]*\| edexcel-fs2 \| Edexcel FS2 6\.1, 6\.2 \|/, 'the syllabus: Edexcel FS2 6.1 and 6.2 only');
  assert.match(page, /This page is for Edexcel Further Statistics 2: lessons 1 to 3 are section 6\.1 and lessons 4 and 5 are section 6\.2\. AQA, OCR A and OCR MEI do not list this page, so their students can skip it\./);
  const lessons = [...page.matchAll(/<h2>(\d)\. ([\s\S]*?)<\/h2>/g)].map((m) => `${m[1]}. ${m[2]}`);
  assert.deepEqual(lessons, [
    '1. How a sample variance varies: chi-squared again [Edexcel]',
    '2. A confidence interval for a variance [Edexcel]',
    '3. Testing a variance [Edexcel]',
    '4. Comparing two variances: the F-distribution [Edexcel]',
    '5. The F-test [Edexcel]',
  ]);
  for (let n = 1; n <= 5; n += 1) {
    const lesson = page.slice(page.indexOf(`<h2>${n}. `));
    assert.match(lesson, /^<h2>[^<]*\[Edexcel\]<\/h2>\s*<p>This lesson is for Edexcel\. Other boards can skip it\.<\/p>/);
  }
  assert.equal([...page.matchAll(/\[(?:Edexcel|AQA|OCR|MEI)[^\]]*\]/g)].length, 5, 'one tag for each lesson');
  for (const heading of ['Where this is used at university', 'Spot the mistake', 'Exam style', 'Why it works', 'Common traps']) assert.ok(page.includes(`<h2>${heading}</h2>`), heading);
  assert.match(page, /<h2>Flip it: from an interval for the variance back to s&sup2;<\/h2>/);
  assert.equal([...page.matchAll(/<h2>Check your knowledge: /g)].length, 7, 'a check set for each lesson, the flip it and the mixed review');
  // the sheet's slips: a symmetric interval, n degrees of freedom, the two points the wrong way round, the smaller variance in the numerator, the order of the degrees of freedom
  assert.equal(questions.filter((q) => q.block.includes('says:')).length, 5, 'five spot-the-mistake questions');
  for (const slip of [/The interval is not symmetric/, /The degrees of freedom are \{m:n-1=17\}/, /She divided the wrong way round/, /The larger variance goes in the numerator/, /The numerator&rsquo;s degrees of freedom come first, so it is 8 and 12/]) assert.match(page, slip);
  assert.doesNotMatch(page.replace(/<[^>]+>/g, ' '), /\b(examiners?|mark schemes? will|often asked|likely to be asked|always asked|appears? on the paper)\b/i);
  assert.match(page, /larger variance in the numerator/);
});

test('the "Enough of" box links the pages whose ideas it uses, and the needs and back links are the graph\'s', () => {
  assert.match(page, /<p><b>Enough of the t-distribution and of the chi-squared distribution for this page\.<\/b>/);
  const topic = TOPICS.find((candidate) => candidate.id === 'variance-f-tests');
  assert.deepEqual(topic.needs, ['t-tests', 'chi-squared-contingency']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), [...topic.needs].sort());
  for (const link of ['t-tests', 'chi-squared-contingency', 'estimators', 'confidence-intervals', 'paired-pooled-t']) assert.match(page, new RegExp(`<a href="${link}\\.html">`), link);
  assert.doesNotMatch(page, /href="(?!index|t-tests|chi-squared-contingency|estimators|confidence-intervals|paired-pooled-t)[a-z-]+\.html/);
  assert.ok(TOPICS.find((candidate) => candidate.id === 'paired-pooled-t').needs.every((id) => TOPICS.some((other) => other.id === id)));
  assert.match(page, /Where you will use this:<\/b> alongside the page on <a href="paired-pooled-t\.html">paired and two-sample t-tests<\/a>, whose pooled test assumes equal variances, which the F-test checks\./);
  assert.doesNotMatch(page, /\{term:(?!f-distribution\||variance-ratio\|)/);
});

test('the figures are drawn from the chi-squared and F densities, with the table\'s own points, and give no answer away', () => {
  const chi = FIGURES['variance-f-tests-chi-squared']();
  assert.match(chi, /data-figure="densityCurve"/);
  assert.equal(LOWER_INTERVAL_POINT, chiPoint(0.975, 10));
  assert.equal(UPPER_INTERVAL_POINT, chiPoint(0.025, 10));
  assert.deepEqual([...chi.matchAll(/class="shaded-region" data-from="([^"]*)" data-to="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]), [[0, 3.247], [20.48, 30]]);
  assert.deepEqual([...chi.matchAll(/data-mark="([^"]*)"/g)].map((m) => Number(m[1])), [3.247, 20.48]);
  const fCurve = FIGURES['variance-f-tests-f-curve']();
  assert.equal(F_FIVE_PERCENT_POINT, fPoint(0.05, 6, 10));
  assert.deepEqual([...fCurve.matchAll(/class="shaded-region" data-from="([^"]*)" data-to="([^"]*)"/g)].map((m) => [Number(m[1]), Number(m[2])]), [[3.217, 8]]);
  assert.deepEqual([...fCurve.matchAll(/data-mark="([^"]*)"/g)].map((m) => Number(m[1])), [3.217]);
  for (const svg of [chi, fCurve]) {
    const words = `${/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]} ${/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]}`;
    assert.doesNotMatch(words, /3\.247|20\.48|3\.217/, 'the figure words print no table value');
  }
  assert.ok(page.indexOf('{fig:variance-f-tests-chi-squared}') > page.indexOf('<h2>2. A confidence') && page.indexOf('{fig:variance-f-tests-chi-squared}') < page.indexOf('<h2>3. Testing'));
  assert.ok(page.indexOf('{fig:variance-f-tests-f-curve}') > page.indexOf('<h2>4. Comparing') && page.indexOf('{fig:variance-f-tests-f-curve}') < page.indexOf('<h2>5. The F-test'));
});

test('the wording: never "book", numerator and denominator, no banned word, plain ASCII with LF line endings', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i);
  assert.doesNotMatch(page, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(text, /\b(next topic|next page|the following topic|later topic|previous topic)\b/i);
  const files = ['src/pages/courses/further-statistics/variance-f-tests.html', 'src/book/fstats/topics/variance-f-tests.mjs', 'src/book/fstats/glossary/variance-f-tests.mjs', 'src/book/fstats/figures/variance-f-tests.mjs', 'test-unit/fstats-variance-f-tests.test.mjs', 'test/fstats-variance-f-tests.spec.ts'];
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
  for (const field of [/quality control/, /process capability/, /engineering/, /analysis of variance/, /regression/, /econometrics/, /psychology/, /volatility/, /finance/]) assert.match(section, field);
  assert.doesNotMatch(section, /\b(every|all|always|never)\b/i, 'hedged: no universal claim');
});

test('the glossary terms are the sheet\'s, used on the page, and the borrowed terms are not redefined', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  assert.deepEqual(TOPIC_EXTRAS.words, ['f-distribution', 'variance-ratio']);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is linked on the page`);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.watch && entry.flip, `${entry.id} is complete`);
    assert.equal(entry.strand, 'fs-testing');
  }
  assert.ok(!GLOSSARY_ENTRIES.some((entry) => ['t-distribution', 'chi-squared-statistic', 'confidence-interval'].includes(entry.id)), 'not defined again');
  assert.ok(near(16 / 4, 4) && fPoint(0.05, 11, 4) > 5, 'the variance-ratio example');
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

test('the interval question: 5.4 fits limits 3.1 and 11.8 from 19 values, and the samples are random and independent', () => {
  const nu = 19 - 1;
  const lowerLimit = nu * 5.4 / chiSquaredUpper(0.025, nu);
  const upperLimit = nu * 5.4 / chiSquaredUpper(0.975, nu);
  assert.equal(lowerLimit.toFixed(1), '3.1');
  assert.equal(upperLimit.toFixed(1), '11.8');
  // the other options: 2.5 is below the lower limit, and 7.5 is near the midpoint, which is above the sample variance
  assert.ok(2.5 < 3.1 && (3.1 + 11.8) / 2 > 7.4);
  assert.match(page, /from a random sample of 19 values has limits 3\.1 and 11\.8/);
  assert.match(page, /<li data-correct>5\.4<\/li>/);
  assert.doesNotMatch(page, /<li data-correct>5\.1<\/li>/);
  assert.equal([...page.matchAll(/Assume both populations are normal, and the samples are random and independent\./g)].length, 3);
  assert.match(page, /Independent random samples from two clubs/);
  assert.match(page, /an independent random sample of 11 from the old process/);
  assert.match(page, /an independent random sample of 6 from the second/);
  assert.match(page, /a sample of 7 from \{m:A\} and a sample of 5 from \{m:B\}/);
  assert.doesNotMatch(page, /on the numerator/);
});

test('the added figures: the capsule interval is lopsided, and the screws are in the short lower tail', () => {
  const interval = FIGURES['variance-f-tests-interval']();
  const [lower, upper, variance] = ['lower', 'upper', 'centre'].map((name) => numberDataOf(interval, name)[0]);
  assert.ok(isClose(lower, 1.364, 0.0005) && isClose(upper, 5.989, 0.0005) && variance === 2.5 && variance - lower < upper - variance);
  const region = FIGURES['variance-f-tests-lower-region']();
  const [[, lowerCritical], [upperCritical]] = hatchedStretchesOf(region);
  assert.deepEqual([lowerCritical, upperCritical], [3.247, 20.48]);
  assert.ok(numberDataOf(region, 'point-x')[0] < lowerCritical);
});
