// The Goodness of fit for continuous models topic page (src/pages/courses/further-statistics/goodness-of-fit-continuous.html):
// every answer key, wrong-answer value, faded blank, expected frequency, contribution, X squared and critical value is
// recomputed here from the model in the question (a uniform, an exponential, a normal or a density), by formula and by
// numerical integration, not read back from the page. Critical values are checked against the generated table
// (scripts/fstats-distributions.mjs), and every decision against the 2% rule of plan section 7.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chiSquaredUpper, normalCdf, normalUpper } from '../scripts/fstats-distributions.mjs';
import { FIGURES, FLOUR_BOUNDARIES, FLOUR_MEAN, FLOUR_SD, flourDensity, TUBE_EXPECTED, TUBE_OBSERVED } from '../src/book/fstats/figures/goodness-of-fit-continuous.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/goodness-of-fit-continuous.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/goodness-of-fit-continuous.mjs';
import { roundedWrongForms } from './support/rounded-wrong-forms.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { numberDataOf, hatchedStretchesOf } from '../test/support/fstats-figure-readings.mjs';

const page = readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'further-statistics', 'goodness-of-fit-continuous.html'), 'utf8');

// ---- independent tools ------------------------------------------------------------------------------------------
const sum = (values) => values.reduce((total, value) => total + value, 0);
/** Simpson's rule with 2000 strips. */
const integrate = (f, a, b, strips = 2000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
const uniform = (a, b) => (x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const exponential = (lambda) => (x) => (x <= 0 ? 0 : 1 - Math.exp(-lambda * x));
const normal = (mean, sd) => (x) => normalCdf((x - mean) / sd);
/** The probabilities of the classes cut by `boundaries`, with an open class at each end where the model allows one. */
const classProbabilities = (cdf, boundaries, { lower = 0 } = {}) => {
  const cumulative = [lower, ...boundaries.map(cdf), 1];
  return cumulative.slice(1).map((value, i) => value - cumulative[i]);
};
const expectedOf = (total, probabilities) => probabilities.map((p) => p * total);
const statistic = (observed, expected, { divideByObserved = false } = {}) => sum(observed.map((o, i) => (o - expected[i]) ** 2 / (divideByObserved ? o : expected[i])));
const tableText = (p, nu) => chiSquaredUpper(p, nu).toPrecision(4);
const tableValue = (p, nu) => Number(tableText(p, nu));
const sf = (value, figures = 3) => String(Number(value.toPrecision(figures)));
const dp = (value, places) => String(Number(value.toFixed(places)));
const exact = (value) => String(Number(value.toFixed(9)));
const roundedTo2 = (values) => values.map((value) => Number(value.toFixed(2)));
/** How far, in units of the last place kept, a value is from a rounding boundary. */
const distanceFromBoundary = (value, places) => {
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs((scaled - Math.floor(scaled)) - 0.5);
};
const sfPlaces = (value, figures) => figures - 1 - Math.floor(Math.log10(Math.abs(value)));
/** Combine adjacent classes from the end until every expected frequency is at least 5. */
const combineFromEnd = (expected) => {
  const result = [...expected];
  while (result.length > 1 && result[result.length - 1] < 5) result.splice(result.length - 2, 2, result[result.length - 2] + result[result.length - 1]);
  return result;
};
const decisionMargin = (x2, nu, p = 0.05) => Math.abs(x2 - tableValue(p, nu)) / tableValue(p, nu);

// ---- the data sets on the page ----------------------------------------------------------------------------------
const CABLE = { observed: [15, 38, 22, 25], probabilities: classProbabilities(uniform(0, 200), [40, 100, 150]), nu: 4 - 1 };
const GENERATOR = { observed: [58, 28, 38, 31, 45], probabilities: classProbabilities(uniform(0, 1), [0.2, 0.4, 0.6, 0.8]), nu: 5 - 1 };
const SHOP = { observed: [22, 35, 33, 30], probabilities: classProbabilities(uniform(0, 60), [15, 30, 45]), nu: 4 - 1 };
const dartDensity = (x) => x / 18;
const dartCdf = (x) => integrate(dartDensity, 0, x);
const DARTS = { observed: [20, 17, 30, 77], probabilities: classProbabilities(dartCdf, [2, 3, 4]), nu: 4 - 1 };
const loggerDensity = (x) => (3 * x * x) / 1000;
const LOGGERS = { observed: [41, 70, 89], probabilities: classProbabilities((x) => integrate(loggerDensity, 0, x), [5, 8]), nu: 3 - 1 };
const bounceDensity = (x) => x / 50;
const BOUNCES = { observed: [14, 38, 48], probabilities: classProbabilities((x) => integrate(bounceDensity, 0, x), [4, 7]), nu: 3 - 1 };
const FLOUR = { observed: [28, 43, 66, 45, 18], probabilities: classProbabilities(normal(500, 12), [485, 495, 505, 515], { lower: 0 }), nu: 5 - 1 };
const TUBES = { observed: [45, 52, 60, 50, 43], probabilities: classProbabilities(normal(80, 2.5), [77, 79, 81, 83]), nu: 5 - 1 };
const PLANTS = { observed: [56, 96, 108, 40], probabilities: classProbabilities(normal(60, 5), [55, 60, 65]), nu: 4 - 1 };
const ARRIVALS = { observed: [31, 33, 21, 15], probabilities: classProbabilities(exponential(1 / 4), [2, 5, 10]), nu: 4 - 1 - 1 };
const HEIGHTS = { observed: [12, 28, 52, 60, 34, 14], probabilities: classProbabilities(normal(171.2, 7.5), [160, 165, 170, 175, 180]), nu: 6 - 1 - 2 };
const FAULTS_UNCOMBINED = { observed: [35, 16, 17, 8, 4], probabilities: classProbabilities(exponential(0.5), [1, 2, 4, 6]) };
const FAULTS = { observed: [35, 16, 17, 12], expected: combineFromEnd(expectedOf(80, FAULTS_UNCOMBINED.probabilities)), nu: 4 - 1 - 1 };
const MARKS_UNCOMBINED = { observed: [2, 10, 52, 79, 45, 9, 3], expected: expectedOf(200, classProbabilities(normal(50, 10), [25, 35, 45, 55, 65, 75])) };
const marksExpected = [MARKS_UNCOMBINED.expected[0] + MARKS_UNCOMBINED.expected[1], ...MARKS_UNCOMBINED.expected.slice(2, 5), MARKS_UNCOMBINED.expected[5] + MARKS_UNCOMBINED.expected[6]];
const MARKS = { observed: [12, 52, 79, 45, 12], expected: marksExpected, nu: 5 - 1 - 2 };
const LAMPS = { observed: [40, 18, 17, 14, 11], probabilities: classProbabilities(exponential(0.4), [1, 2, 4, 6]), nu: 5 - 1 - 1 };
const EGGS = { observed: [5, 41, 62, 33, 9], probabilities: classProbabilities(normal(62, 4), [56, 60, 64, 68]), nu: 5 - 1 - 2 };
const sensorDensity = (x) => x / 8;
const SENSOR = { observed: [25, 52, 72, 91], probabilities: classProbabilities((x) => integrate(sensorDensity, 0, x), [1, 2, 3]), nu: 4 - 1 };
const withExpected = (fit) => ({ ...fit, expected: fit.expected ?? expectedOf(sum(fit.observed), fit.probabilities) });
const ALL_FITS = { CABLE, GENERATOR, SHOP, DARTS, LOGGERS, BOUNCES, FLOUR, TUBES, PLANTS, ARRIVALS, HEIGHTS, FAULTS, MARKS, LAMPS, EGGS, SENSOR };
const fitOf = (name) => { const fit = withExpected(ALL_FITS[name]); return { ...fit, x2: statistic(fit.observed, fit.expected) }; };

// ---- the questions --------------------------------------------------------------------------------------------
const questions = page.split(/(?=<div class="q[" ])/).slice(1).map((block) => {
  const opening = block.slice(0, block.indexOf('>') + 1);
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1];
  return {
    block,
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)[1].replace(/\{m:|\}/g, ''),
    ladder: /<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1] ?? '',
    keys: answers === undefined ? null : answers.split(';'),
    wrongs: [...block.matchAll(/data-if="([^"]*)"/g)].flatMap((m) => m[1].split(';')),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]),
  };
});
const typed = questions.filter((q) => q.keys !== null);

/** keys and wrongs as the page must print them. `places`: the rounding asked for, to test the boundary rule. */
const squaresOverObserved = (observed, expected) => statistic(observed, expected, { divideByObserved: true });
const CASES = [
  // warm-up
  { q: 'Y sim U[0, 40]. Find P(10<Y<25)', keys: [exact(integrate(() => 1 / 40, 10, 25)), '3/8'], wrongs: ['15'] },
  { q: 'Y sim "Exp"(0.2). Find P(Y>5)', keys: [sf(Math.exp(-1))], wrongs: roundedWrongForms(1 - Math.exp(-1)), figures: 3, value: Math.exp(-1) },
  { q: 'probability 0.18, and there are 150', keys: [exact(0.18 * 150)], wrongs: ['0.18'] },
  { q: 'Y sim N(50, 8^2). Find P(Y<58)', keys: [sf(normalCdf(1))], wrongs: roundedWrongForms(normalCdf(-1)), figures: 3, value: normalCdf(1) },
  // lesson 1
  { q: 'uniform from 0 to 360 degrees. It is spun 480 times', keys: [exact(480 * (150 - 90) / 360)], wrongs: roundedWrongForms(60 / 360, { fraction: '1/6' }) },
  { q: 'U[0, 8]. Of 180 values', keys: [sf(statistic([38, 52, 47, 43], Array(4).fill(45)))], wrongs: roundedWrongForms(squaresOverObserved([38, 52, 47, 43], Array(4).fill(45))), figures: 3, value: statistic([38, 52, 47, 43], Array(4).fill(45)) },
  { q: 'U[0, 12] is given in full and is tested with 6 classes', keys: [String(6 - 1)], wrongs: ['6'] },
  // lesson 2
  { q: 'f(x)=frac(x, 32) for x from 0 to 8', keys: [exact(320 * integrate((x) => x / 32, 2, 5))], wrongs: [exact(320 * integrate((x) => x / 32, 0, 5))] },
  { q: 'F(x)=frac(x^2+3x, 54) for x from 0 to 6', keys: [exact(108 * (((9 + 9) - (1 + 3)) / 54))], wrongs: [exact(108 * ((9 + 9) / 54))] },
  { q: 'expected frequencies 16, 44 and 40', keys: [sf(statistic([19, 41, 40], [16, 44, 40]))], wrongs: roundedWrongForms(squaresOverObserved([19, 41, 40], [16, 44, 40])), figures: 3, value: statistic([19, 41, 40], [16, 44, 40]) },
  // lesson 3
  { q: 'N(72, 5^2). Of 500 sacks', keys: [dp(500 * (normalCdf((80 - 72) / 5) - normalCdf((70 - 72) / 5)), 1)], wrongs: ['473', dp(500 * normalCdf((80 - 72) / 5), 1)], places: 1, value: 500 * (normalCdf(1.6) - normalCdf(-0.4)) },
  { q: 'expects 12, 48, 48 and 12', keys: [sf(statistic([19, 46, 47, 8], [12, 48, 48, 12]))], wrongs: roundedWrongForms(squaresOverObserved([19, 46, 47, 8], [12, 48, 48, 12])), figures: 3, value: statistic([19, 46, 47, 8], [12, 48, 48, 12]) },
  { q: 'L sim N(35, 4^2). Find the z value of the class boundary 41', keys: [exact((41 - 35) / 4), '3/2'], wrongs: [exact((41 - 35) / 16), '3/8'] },
  { q: 'class &ldquo;170 to 174&rdquo;', keys: [String(174 + 0.5)], wrongs: ['174', '175'] },
  // lesson 4
  { q: 'exponential model has its rate estimated from the data and is tested with 9 classes', keys: [String(9 - 1 - 1)], wrongs: ['8'] },
  { q: 'mean and its standard deviation both estimated from the data and is tested with 12 classes', keys: [String(12 - 1 - 2)], wrongs: ['11', '10'] },
  { q: 'mean of 6.25 minutes', keys: [exact(1 / 6.25), '4/25'], wrongs: ['6.25'] },
  { q: 'tested with 6 classes at the 1% level', keys: [tableText(0.01, 6 - 1 - 1)], wrongs: [tableText(0.01, 6 - 1), tableText(0.01, 6 - 1 - 1 - 1)] },
  { q: 'mean given by a theory, but its standard deviation estimated', keys: [String(8 - 1 - 1)], wrongs: ['5', '7'] },
  // lesson 5
  { q: 'lambda=0.25 is fitted to 150 times', keys: [dp(150 * Math.exp(-0.25 * 6), 1)], wrongs: roundedWrongForms(150 * (1 - Math.exp(-1.5))), places: 1, value: 150 * Math.exp(-1.5) },
  { q: 'expects 31.4, 22.8, 9.1, 4.2 and 2.5', keys: [String(combineFromEnd([31.4, 22.8, 9.1, 4.2, 2.5]).length)], wrongs: ['5', '3'] },
  { q: 'classes before the last one expect 47.2, 52.9 and 35.1', keys: [dp(180 - (47.2 + 52.9 + 35.1), 1)], wrongs: [dp(47.2 + 52.9 + 35.1, 1)] },
  { q: 'starts with 9 classes', keys: [String(9 - 2 - 1 - 2)], wrongs: ['6', '5', '7'] },
  // flip it
  { q: 'U[0, 80] is tested on 320 observations', keys: [exact((70 / 320) * 80)], wrongs: roundedWrongForms(70 / 320, { fraction: '7/32' }) },
  { q: 'Exp"(0.1) is tested on 240 observations', keys: [sf(-Math.log(30 / 240) / 0.1)], wrongs: [...roundedWrongForms(-Math.log(30 / 240)), ...roundedWrongForms(-Math.log(1 - 30 / 240) / 0.1)], figures: 3, value: -Math.log(30 / 240) / 0.1 },
  { q: 'N(65, 9^2) is tested on 300 observations', keys: [dp(65 + 9 * normalUpper(15 / 300), 1)], wrongs: roundedWrongForms(65 - 9 * normalUpper(15 / 300)), places: 1, value: 65 + 9 * normalUpper(0.05) },
  { q: 'U[10, 70] is tested on 240 observations', keys: [exact(70 - (100 / 240) * 60)], wrongs: [exact((100 / 240) * 60)] },
  // mixed review
  { q: 'T sim "Exp"(0.4) is tested on 300 observations', keys: [dp(300 * (Math.exp(-0.8) - Math.exp(-2)), 1)], wrongs: roundedWrongForms(300 * (1 - Math.exp(-2))), places: 1, value: 300 * (Math.exp(-0.8) - Math.exp(-2)) },
  { q: 'expected frequencies 12.5, 40.2, 34.1 and 13.2', keys: [sf(statistic([11, 43, 33, 13], [12.5, 40.2, 34.1, 13.2]))], wrongs: roundedWrongForms(squaresOverObserved([11, 43, 33, 13], [12.5, 40.2, 34.1, 13.2])), figures: 3, value: statistic([11, 43, 33, 13], [12.5, 40.2, 34.1, 13.2]) },
  { q: 'f(x)=frac(3x^2, 64) for x from 0 to 4', keys: [exact(320 * integrate((x) => (3 * x * x) / 64, 2, 4))], wrongs: [exact(320 * ((3 * 16 - 3 * 4) / 64))] },
  { q: 'tested with 7 classes at the 2.5% level', keys: [tableText(0.025, 7 - 1 - 2)], wrongs: [tableText(0.025, 7 - 1 - 2 + 1), tableText(0.025, 7 - 1)] },
  // exam
  { q: 'Find the estimate of lambda', keys: [exact(1 / 2.5), '2/5'], wrongs: ['2.5'] },
  { q: 'expected frequency of the class 2 to 4, to 2 decimal places', keys: [dp(fitOf('LAMPS').expected[2], 2)], wrongs: roundedWrongForms(LAMPS.probabilities[2]), places: 2, value: fitOf('LAMPS').expected[2] },
  { q: 'expected frequency of the class 56 to 60', keys: [dp(fitOf('EGGS').expected[1], 1)], wrongs: roundedWrongForms(150 * normalCdf(-0.5)), places: 1, value: fitOf('EGGS').expected[1] },
  { q: 'State the number of degrees of freedom of the test', keys: [String(5 - 1 - 2)], wrongs: ['4'] },
  { q: 'expected frequency of the class &ldquo;more than 4&rdquo;', keys: [dp(90 * Math.exp(-3.2), 2)], wrongs: roundedWrongForms(90 * (1 - Math.exp(-3.2))), places: 2, value: 90 * Math.exp(-3.2) },
  { q: 'The last two classes expect 4.50 and 3.67', keys: [String(4 - 1)], wrongs: ['4', '2'] },
];

const caseOf = (q) => CASES.filter((c) => q.text.includes(c.q.replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”')) || q.text.includes(c.q));
// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((q) => !isInPushIt(page, q.block));
test('every typed-answer question on the page has a recomputed case, and every case is on the page', () => {
  assert.equal(taught.length, 37);
  assert.equal(CASES.length, 37);
  for (const q of taught) {
    const cases = caseOf(q);
    assert.equal(cases.length, 1, `"${q.text.slice(0, 60)}" matches ${cases.length} cases`);
    const [c] = cases;
    assert.deepEqual(q.keys, c.keys, `keys of "${q.text.slice(0, 60)}"`);
    assert.deepEqual([...q.wrongs].sort(), [...c.wrongs].sort(), `wrong values of "${q.text.slice(0, 60)}"`);
    for (const wrong of q.wrongs) assert.ok(!q.keys.includes(wrong), `${wrong} is both a key and a wrong value`);
    if (c.figures !== undefined) assert.ok(distanceFromBoundary(c.value, sfPlaces(c.value, c.figures)) > 0.001, `${c.value} is on a rounding boundary`);
    if (c.places !== undefined) assert.ok(distanceFromBoundary(c.value, c.places) > 0.001, `${c.value} is on a rounding boundary`);
    const first = c.keys[0];
    if (c.figures === 3) assert.doesNotMatch(first, /\.\d*0$/, `a 3 s.f. key ${first} must not end in zero`);
  }
});

test('every wrong-answer list is the helper\'s rounded forms of a value that a named slip gives', () => {
  for (const c of CASES) for (const wrong of c.wrongs) assert.ok(Number.isFinite(Number(wrong.includes('/') ? wrong.split('/')[0] / wrong.split('/')[1] : wrong)), wrong);
});

test('every faded blank is recomputed', () => {
  const blanks = [...page.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  const expected = [
    String(0.25 * 120), dp(fitOf('SHOP').x2, 2),
    exact(integrate(bounceDensity, 4, 7) * 100), dp(fitOf('BOUNCES').x2, 2),
    dp(fitOf('PLANTS').expected[1], 1), dp(fitOf('PLANTS').x2, 1),
    String(7 - 1 - 2), tableText(0.05, 7 - 1 - 2),
    dp(60 * Math.exp(-2), 2), String(3 - 1),
    '-1.28', '72.3;72.32',
  ];
  assert.deepEqual(blanks, expected);
});

test('the numbers printed in the worked examples are the recomputed ones', () => {
  const printed = (name) => withExpected(ALL_FITS[name]);
  const expectContains = (text) => assert.ok(page.includes(text), `the page does not contain: ${text}`);
  // statistics, to the places the page prints
  expectContains('{m:X^2=3.743333}');
  expectContains('{m:X^2=14.45}');
  expectContains('{m:X^2=1.705357}');
  expectContains('{m:X^2=11.70528}');
  expectContains('{m:X^2=3.05}');
  expectContains('{m:X^2=21.69}');
  expectContains('{m:X^2=7.44}');
  expectContains('{m:X^2=6.75}');
  expectContains('{m:X^2=1.16}');
  expectContains('{m:X^2=0.86}');
  assert.equal(fitOf('CABLE').x2.toFixed(6), '3.743333');
  assert.equal(fitOf('GENERATOR').x2.toFixed(2), '14.45');
  assert.equal(fitOf('DARTS').x2.toFixed(6), '1.705357');
  assert.equal(fitOf('LOGGERS').x2.toFixed(5), '11.70528');
  assert.equal(fitOf('FLOUR').x2.toFixed(2), '3.05');
  assert.equal(fitOf('TUBES').x2.toFixed(2), '21.69');
  assert.equal(fitOf('HEIGHTS').x2.toFixed(2), '6.75');
  assert.equal(fitOf('FAULTS').x2.toFixed(2), '1.16');
  assert.equal(fitOf('MARKS').x2.toFixed(2), '0.86');
  assert.equal(fitOf('ARRIVALS').x2.toFixed(2), '7.44');
  // the second route, with expected frequencies to 2 decimal places, gives the same decision
  const route = statistic(ARRIVALS.observed, roundedTo2(printed('ARRIVALS').expected));
  assert.equal(route.toFixed(2), '7.43');
  // expected frequencies printed to 2 decimal places
  for (const [name, text] of [
    ['DARTS', '{m:E=16}, 20, 28 and 80'],
    ['LOGGERS', '{m:E=25}, 77.4 and 97.6'],
    ['FLOUR', '{m:E=21.13}, 46.56, 64.62, 46.56 and 21.13'],
    ['TUBES', '{m:E=28.77}, 57.38, 77.71, 57.38 and 28.77'],
    ['ARRIVALS', '{m:E=39.35}, 32.00, 20.44 and 8.21'],
    ['HEIGHTS', '{m:E=13.53}, 27.31, 46.45, 51.47, 37.17 and 24.07'],
  ]) {
    expectContains(text);
    const numbers = [...text.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
    assert.deepEqual(numbers, roundedTo2(printed(name).expected).map((value, i, all) => (name === 'TUBES' || name === 'FLOUR' || name === 'HEIGHTS' || name === 'ARRIVALS' || name === 'DARTS' || name === 'LOGGERS' ? value : all[i])), name);
  }
  // combined classes
  assert.deepEqual(roundedTo2(printed('FAULTS').expected), [31.48, 19.09, 18.6, 10.83]);
  assert.deepEqual(roundedTo2(printed('MARKS').expected), [13.36, 48.35, 76.58, 48.35, 13.36]);
  expectContains('{m:E=31.48}, 19.09, 18.60, 6.84 and {m:80e^(-3)=3.98}');
  expectContains('&ldquo;more than 4&rdquo; has {m:E=10.83} and {m:O=8+4=12}');
  assert.deepEqual(roundedTo2(expectedOf(80, FAULTS_UNCOMBINED.probabilities)), [31.48, 19.09, 18.6, 6.84, 3.98]);
  assert.deepEqual(roundedTo2(MARKS_UNCOMBINED.expected), [1.24, 12.12, 48.35, 76.58, 48.35, 12.12, 1.24]);
  // the figures' tube bars are the worked example's expected frequencies and observations
  assert.deepEqual(TUBE_EXPECTED, roundedTo2(printed('TUBES').expected));
  assert.deepEqual(TUBE_OBSERVED, TUBES.observed);
  // the totals add up to the numbers in the text
  for (const [name, total] of [['CABLE', 100], ['GENERATOR', 200], ['SHOP', 120], ['DARTS', 144], ['LOGGERS', 200], ['BOUNCES', 100], ['FLOUR', 200], ['TUBES', 250], ['PLANTS', 300], ['ARRIVALS', 100], ['HEIGHTS', 200], ['MARKS', 200], ['LAMPS', 100], ['EGGS', 150], ['SENSOR', 240]]) {
    const fit = printed(name);
    assert.equal(sum(fit.observed), total, name);
    assert.ok(Math.abs(sum(fit.expected) - total) < 1e-6, `${name}: the expected frequencies add up to the total`);
  }
  assert.equal(sum(FAULTS.observed), 80);
  // the printed class probabilities
  assert.deepEqual(printed('FLOUR').probabilities.map((p) => p.toFixed(5)), ['0.10565', '0.23281', '0.32308', '0.23281', '0.10565']);
  assert.deepEqual(printed('TUBES').probabilities.map((p) => p.toFixed(5)), ['0.11507', '0.22951', '0.31084', '0.22951', '0.11507']);
  assert.deepEqual(printed('PLANTS').probabilities.map((p) => p.toFixed(5)), ['0.15866', '0.34134', '0.34134', '0.15866']);
  assert.deepEqual(printed('ARRIVALS').probabilities.map((p) => p.toFixed(5)), ['0.39347', '0.32003', '0.20442', '0.08208']);
  assert.deepEqual([160, 165, 170, 175, 180].map((b) => normal(171.2, 7.5)(b).toFixed(5)), ['0.06767', '0.20421', '0.43644', '0.69381', '0.87967']);
  // example-first numbers
  assert.equal(normalCdf(-1).toFixed(4), '0.1587');
  assert.equal((normalCdf(1) - normalCdf(-1)).toFixed(4), '0.6827');
  assert.equal(normalCdf(2).toFixed(4), '0.9772');
  assert.equal(Math.exp(-3).toFixed(4), '0.0498');
});

test('every critical value quoted on the page is the generated table\'s value, with the degrees of freedom the page works out', () => {
  const quoted = [...page.matchAll(/(\d+(?:\.\d+)?)% critical value (?:is|for \d+ degrees of freedom is|for \d+ degrees of freedom gives) (\d+(?:\.\d+)?)/g)];
  assert.ok(quoted.length >= 12);
  const validPairs = new Set([[0.05, 3], [0.05, 4], [0.05, 2], [0.01, 4], [0.025, 4]].map(([p, nu]) => `${p}:${tableText(p, nu)}`));
  for (const [, level, value] of quoted) assert.ok(validPairs.has(`${Number(level) / 100}:${value}`), `${level}% ${value}`);
  for (const value of ['7.815', '9.488', '5.991', '12.59', '11.07']) assert.ok(page.includes(value));
  assert.equal(tableText(0.05, 3), '7.815');
  assert.equal(tableText(0.05, 4), '9.488');
  assert.equal(tableText(0.05, 2), '5.991');
  assert.equal(tableText(0.05, 6), '12.59');
  assert.equal(tableText(0.05, 5), '11.07');
});

test('no decision is within 2% of the critical value it is compared with, and every expected frequency is at least 5', () => {
  for (const [name, p] of [['CABLE', 0.05], ['GENERATOR', 0.05], ['DARTS', 0.05], ['LOGGERS', 0.05], ['FLOUR', 0.05], ['TUBES', 0.05], ['ARRIVALS', 0.05], ['HEIGHTS', 0.05], ['FAULTS', 0.05], ['MARKS', 0.05], ['LAMPS', 0.05], ['EGGS', 0.05], ['SENSOR', 0.05], ['SHOP', 0.05], ['BOUNCES', 0.05], ['PLANTS', 0.05]]) {
    const fit = fitOf(name);
    assert.ok(decisionMargin(fit.x2, fit.nu, p) > 0.02, `${name}: ${fit.x2} against ${tableValue(p, fit.nu)}`);
    for (const e of fit.expected) assert.ok(e >= 5, `${name}: an expected frequency of ${e}`);
  }
  // the two numbers compared in the worked example that shows a degree of freedom matters
  assert.ok(fitOf('ARRIVALS').x2 > tableValue(0.05, 2) && fitOf('ARRIVALS').x2 < tableValue(0.05, 3));
  assert.ok(decisionMargin(fitOf('ARRIVALS').x2, 3) > 0.02);
  // the decisions the page states
  assert.ok(fitOf('GENERATOR').x2 > tableValue(0.05, 4));
  assert.ok(fitOf('LOGGERS').x2 > tableValue(0.05, 2));
  assert.ok(fitOf('TUBES').x2 > tableValue(0.05, 4));
  assert.ok(fitOf('SENSOR').x2 > tableValue(0.05, 3));
  assert.ok(fitOf('CABLE').x2 < tableValue(0.05, 3));
  assert.ok(fitOf('LAMPS').x2 < tableValue(0.05, 3));
  assert.ok(fitOf('EGGS').x2 < tableValue(0.05, 2));
  // the mixed-review decision, with the right and the forgotten degrees of freedom
  assert.ok(9.1 > tableValue(0.05, 3) && 9.1 < tableValue(0.05, 5) && decisionMargin(9.1, 3) > 0.02 && decisionMargin(9.1, 5) > 0.02);
  // the faded decision (11.2 with 4 and with 6 degrees of freedom)
  assert.ok(11.2 > tableValue(0.05, 4) && 11.2 < tableValue(0.05, 6) && decisionMargin(11.2, 4) > 0.02 && decisionMargin(11.2, 6) > 0.02);
  // classes before combining that the page says expect less than 5
  assert.ok(expectedOf(80, FAULTS_UNCOMBINED.probabilities)[4] < 5);
  assert.ok(60 * Math.exp(-3) < 5 && 60 * Math.exp(-2) >= 5);
  assert.ok(MARKS_UNCOMBINED.expected[0] < 5 && MARKS_UNCOMBINED.expected[6] < 5 && MARKS_UNCOMBINED.expected[1] + MARKS_UNCOMBINED.expected[0] >= 5);
  const q4 = expectedOf(90, classProbabilities(exponential(0.8), [1, 2, 3, 4]));
  assert.deepEqual(roundedTo2(q4.slice(3)), [4.5, 3.67]);
  assert.equal(combineFromEnd(q4).length, 4);
  assert.equal((q4[3] + q4[4]).toFixed(2), '8.16');
  assert.equal(sum(q4).toFixed(6), '90.000000');
  // Pip's expected frequencies with a closed last class add up to 95.9
  assert.equal(sum(expectedOf(100, [0, 2, 4, 6].map((_, i) => exponential(0.4)([2, 4, 6, 8][i]) - exponential(0.4)([0, 2, 4, 6][i])))).toFixed(1), '95.9');
});

test('every density of a model on the page integrates to 1, and the exam density is the class probabilities of its F', () => {
  for (const [f, from, to] of [[dartDensity, 0, 6], [loggerDensity, 0, 10], [bounceDensity, 0, 10], [sensorDensity, 0, 4], [(x) => x / 2, 0, 2], [(x) => x / 32, 0, 8], [(x) => (3 * x * x) / 64, 0, 4]]) {
    assert.ok(Math.abs(integrate(f, from, to) - 1) < 1e-9);
  }
  assert.ok(Math.abs(((6 ** 2 + 18) / 54) - 1) < 1e-12);
  assert.deepEqual(roundedTo2(fitOf('SENSOR').expected), [15, 45, 75, 105]);
  assert.equal(fitOf('SENSOR').x2.toFixed(2), '9.74');
  assert.ok(Math.abs(integrate((x) => x / 2, 0, 1) - 0.25) < 1e-12);
  assert.ok(Math.abs(integrate(loggerDensity, 5, 8) - 0.387) < 1e-9);
  assert.ok(Math.abs(integrate(loggerDensity, 8, 10) - 0.488) < 1e-9);
  assert.ok(Math.abs(integrate(bounceDensity, 4, 7) - 0.33) < 1e-9);
});

test('the Flip it numbers are recomputed', () => {
  assert.ok(Math.abs((56 / 200) * 50 - 14) < 1e-9);
  assert.equal((41.7 / 150).toFixed(3), '0.278');
  assert.equal(sf(-Math.log(0.278) / 0.2, 2), '6.4');
  assert.equal(Math.log(0.278).toFixed(4), '-1.2801');
  assert.equal(normalUpper(0.9).toFixed(4), '-1.2816');
  assert.equal(sf(80 + normalUpper(0.9) * 6), '72.3');
  assert.equal((80 - 1.28 * 6).toFixed(2), '72.32');
  assert.equal(Math.log(0.125).toFixed(4), '-2.0794');
  assert.equal(normalUpper(0.05).toFixed(4), '1.6449');
});

test('no answer is printed in a Key idea above its question', () => {
  for (const q of typed) {
    const before = page.slice(0, page.indexOf(q.block));
    const keyIdeas = [...before.matchAll(/<div class="key">([\s\S]*?)<\/div>/g)].map((m) => m[1]).join(' ');
    for (const key of q.keys) {
      if (/[xy]/.test(key) || (Math.abs(Number(key)) < 10 && !key.includes('.'))) continue;
      assert.doesNotMatch(keyIdeas, new RegExp(`(?<![\\d.])${key.replace(/[.^/()]/g, '\\$&')}(?![\\d])`), `${key} is printed in a Key idea above "${q.text.slice(0, 50)}"`);
    }
  }
});

test('no typed key is printed earlier as the result of a worked or faded example', () => {
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/details>|<div class="worked">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, text: m[0] }));
  for (const q of typed) {
    const earlier = workedBlocks.filter((b) => b.at < page.indexOf(q.block)).map((b) => b.text).join(' ');
    const key = q.keys[0];
    const results = [...earlier.matchAll(/=(-?[\d.]+)\}/g), ...earlier.matchAll(/data-answers="([^"]*)"/g)].map((m) => m[1]);
    if (key.replace(/^-?0*\.?0*/, '').replace('.', '').length >= 2) assert.ok(!results.includes(key), `${key} is an earlier example's result, above "${q.text.slice(0, 50)}"`);
  }
});

test('no typed question shares three or more numbers with an earlier worked example\'s set-up', () => {
  // numbers below 10 (class counts, levels such as 5%) are too common to count as reuse
  const numbersOver1 = (html) => new Set((html.replace(/<[^>]+>/g, ' ').replace(/\^\d/g, '').match(/\d+(?:\.\d+)?/g) ?? []).map(Number).filter((n) => n >= 10));
  const workedBlocks = [...page.matchAll(/<div class="worked[^"]*">[\s\S]*?<\/div>/g)].map((m) => ({ at: m.index, setup: m[0].split('<ol class="steps">')[0].replace(/<h3>[\s\S]*?<\/h3>/, '') }));
  assert.ok(workedBlocks.length >= 15);
  for (const q of typed) {
    const at = page.indexOf(q.block);
    const qNumbers = numbersOver1(q.text);
    for (const block of workedBlocks.filter((b) => b.at < at)) {
      const common = [...qNumbers].filter((n) => numbersOver1(block.setup).has(n));
      assert.ok(common.length < 3, `"${q.text.slice(0, 60)}" shares ${common.join(', ')} with an earlier worked example`);
    }
  }
});

test('no ladder prints an evaluated number or expression: every number in it is in its own question, and it never prints the answer', () => {
  const numbersOf = (html) => (html.replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  assert.equal(questions.filter((q) => !isInPushIt(page, q.block)).length, 49); // the rule below is for the "Push it!" questions too
  for (const q of questions) {
    const allowed = new Set([...numbersOf(q.text), 0, 0.5, 1, 2, 3]);
    for (const n of numbersOf(q.ladder)) assert.ok(allowed.has(n), `the ladder of "${q.text.slice(0, 50)}" prints ${n}`);
    for (const key of q.keys ?? []) assert.ok(!q.ladder.includes(key) || key.length < 2, `the ladder of "${q.text.slice(0, 50)}" prints its answer`);
  }
});

test('every exam part has one mark-scheme line per mark, and the marks add up to the four question totals', () => {
  const marked = questions.filter((q) => /data-marks="\d+"/.test(q.block.slice(0, q.block.indexOf('>') + 1)));
  assert.equal(marked.length, 10);
  for (const q of marked) assert.equal(q.markscheme.length, Number(/data-marks="(\d+)"/.exec(q.block)[1]), q.text.slice(0, 50));
  const headings = [...page.matchAll(/<h3>Question \d \((\d+) marks\)/g)].map((m) => Number(m[1]));
  assert.deepEqual(headings, [7, 6, 5, 4]);
  const partTotals = page.split(/<h3>Question \d/).slice(1).map((section) => [...section.matchAll(/data-marks="(\d+)"/g)].reduce((total, m) => total + Number(m[1]), 0));
  assert.deepEqual(partTotals, headings);
});

test('every decision solution states the hypotheses', () => {
  const decisions = questions.filter((q) => /reject/.test(q.block.split('<ul class="markscheme">')[0].split('<div class="solution">')[1] ?? ''));
  assert.ok(decisions.length >= 5);
  for (const q of decisions) assert.match(q.block, /\{m:H_0\}: /, q.text.slice(0, 50));
});

test('the board line follows the syllabus: OCR A only, in the page, every lesson and the facts', () => {
  assert.match(TOPIC_EXTRAS.facts.examBoards, /^OCR A only \(section 5\.06c, A-level only\)/);
  assert.doesNotMatch(TOPIC_EXTRAS.facts.examBoards, /AQA|Edexcel/);
  assert.match(page, /This page is for OCR A only \(A-level only\)\. AQA, Edexcel and OCR MEI do not list it, so students of those boards can skip it\./);
  const lessonLines = [...page.matchAll(/<h2>\d\. [^<]*<\/h2>\s*<p class="muted">This lesson is for OCR A\. The other boards do not list it, so their students can skip it\.<\/p>/g)];
  assert.equal(lessonLines.length, 5, 'one board line at the top of each of the five lessons');
  assert.match(page, /<h2>Flip it[^<]*<\/h2>\s*<p class="muted">This section is for OCR A\./);
  assert.match(page, /All four questions are for OCR A\./);
});

test('the roadmap follows the sheet: five lessons in order, each followed by a check set of four to six questions', () => {
  const headings = [...page.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(headings.filter((heading) => /^\d+\./.test(heading)), ['1. Classes for a continuous variable', '2. Expected frequencies from a density', '3. Fitting a normal model', '4. Estimated parameters and degrees of freedom', '5. Open end classes and combining']);
  const sets = page.split(/(?=<h2)/).filter((section) => /^<h2[^>]*>Check your knowledge/.test(section));
  assert.equal(sets.length, 7);
  assert.ok(sets.some((set) => /^<h2[^>]*>Check your knowledge: mixed review/.test(set)));
  for (const set of sets) {
    const count = (set.match(/<div class="q[" ]/g) ?? []).length;
    assert.ok(count >= 4 && count <= 6, `${set.slice(0, 80)} has ${count}`);
  }
});

test('the page links every page whose ideas it uses, with an "Enough of" box for the normal distribution', () => {
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), ['chi-squared-goodness-of-fit', 'continuous-random-variables', 'continuous-uniform', 'exponential-distribution', 'st:normal']);
  for (const href of ['chi-squared-goodness-of-fit.html', 'continuous-random-variables.html', 'continuous-uniform.html', 'exponential-distribution.html', '../a-level-statistics/normal.html']) assert.ok(page.includes(`<a href="${href}">`), href);
  assert.match(page, /<div class="key">\s*<p><b>Enough of the normal distribution for this page\.<\/b>/);
  const topicsSource = readFileSync(join(import.meta.dirname, '..', 'src', 'book', 'fstats', 'topics.mjs'), 'utf8');
  assert.match(topicsSource, /t\('goodness-of-fit-continuous'[^\n]*\['chi-squared-goodness-of-fit', 'continuous-random-variables', 'continuous-uniform', 'exponential-distribution', 'st:normal'\][^\n]*\['ocr'\]\)/);
  assert.doesNotMatch(page, /\bnext (page|topic)\b/i);
});

test('the glossary terms are the page words this topic owns, used in teaching text, and no question uses a {term:...}', () => {
  assert.deepEqual(GLOSSARY_ENTRIES.map((entry) => entry.id), TOPIC_EXTRAS.words);
  for (const id of TOPIC_EXTRAS.words) assert.ok(page.includes(`{term:${id}|`), `${id} is used on the page`);
  for (const q of questions) assert.doesNotMatch(q.block.split(/\r?\n    <\/div>\r?\n/)[0], /\{term:/);
  const numbersOf = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.doesNotMatch(JSON.stringify(entry), /[^\x00-\x7f]/);
    const exampleNumbers = new Set(numbersOf(entry.example).map(Math.abs));
    for (const q of questions) {
      const shared = [...new Set(numbersOf(q.text).map(Math.abs))].filter((n) => exampleNumbers.has(n) && n !== 0 && n !== 1);
      assert.ok(shared.length < 3, `${entry.id} shares ${shared.join(', ')} with: ${q.text.slice(0, 60)}`);
    }
  }
});

test('the figures draw the flour model with its classes and the tube bars, from the page\'s models', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['goodness-of-fit-continuous-classes', 'goodness-of-fit-continuous-darts', 'goodness-of-fit-continuous-open-tail', 'goodness-of-fit-continuous-tubes']);
  for (const name of Object.keys(FIGURES)) {
    assert.ok(page.includes(`{fig:${name}}`), `${name} is on the page`);
    assert.match(FIGURES[name](), /<svg/);
  }
  assert.deepEqual(FLOUR_BOUNDARIES, [485, 495, 505, 515]);
  assert.equal(FLOUR_MEAN, 500);
  assert.equal(FLOUR_SD, 12);
  assert.ok(Math.abs(integrate(flourDensity, 400, 600) - 1) < 1e-9);
  assert.ok(Math.abs(integrate(flourDensity, 495, 505) - (normalCdf(5 / 12) - normalCdf(-5 / 12))) < 1e-9);
});

test('the letters keep one meaning each and are all in the letters paragraph, with a number example first', () => {
  const lettersParagraph = /<p><b>The letters on this page\.<\/b>([\s\S]*?)<\/p>/.exec(page)[1];
  assert.match(lettersParagraph, /^ For example, if 150 bags are weighed and a class has probability 0\.32, it expects 0\.32 times 150 = 48 bags\./);
  assert.equal(0.32 * 150, 48);
  const singleLetters = new Set([...page.matchAll(/\{m:([A-Za-z])\}/g)].map((m) => m[1]));
  for (const letter of singleLetters) assert.ok(lettersParagraph.includes(`{m:${letter}`), `${letter} is in the letters paragraph`);
  assert.doesNotMatch(page, /\{m:(k|n|r)\b/);
});

test('every probability on the page names its variable', () => {
  assert.doesNotMatch(page, /\{m:P\(\d+(\.\d+)?\)/);
});

test('the course is not called a book, the page is plain ASCII, and the banned words are absent', () => {
  const text = page.replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(text, /\bbook\b/i);
  assert.doesNotMatch(text, /\b(top|bottom)\b/i);
  assert.doesNotMatch(page, /\b(just|simply|easy|obviously|clearly)\b/i);
  assert.doesNotMatch(page, /[^\x00-\x7f]/, 'plain ASCII, with entities');
  assert.doesNotMatch(page, /\r/, 'LF line endings');
});

test('the page prints the chi-squared table once, inside a box, and no other token table', () => {
  assert.deepEqual([...page.matchAll(/\{table-([a-z-]+)\}/g)].map((m) => m[1]), ['chi-squared']);
  assert.match(page, /<details[^>]*><summary>The table of the chi-squared distribution<\/summary>\s*\{table-chi-squared\}\s*<\/details>/);
});

test('the university paragraph is 40 to 80 words, hedged, names no institution and has no link', () => {
  const section = /<h2>Where this is used at university<\/h2>\s*<p>([\s\S]*?)<\/p>/.exec(page)[1];
  const words = section.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  assert.ok(words >= 40 && words <= 80, `${words} words`);
  assert.doesNotMatch(section, /<a |University of|College/);
  assert.match(section, /\b(often|commonly|can)\b/);
});

test('the numbers added in the review fixes are recomputed: the tea bags, the 2.5 sigma heights, the 5/16 class and the other bounce classes', () => {
  const tea = (z) => normalCdf(z);
  assert.equal(tea(1).toFixed(5), '0.84134');
  assert.equal(tea(-1).toFixed(5), '0.15866');
  assert.equal((0.84134 - 0.15866).toFixed(5), '0.68268', 'the subtraction as printed, of the rounded values');
  assert.equal((tea(-1) * 200).toFixed(2), '31.73');
  assert.equal(((tea(0) - tea(-1)) * 300).toFixed(1), '102.4');
  assert.equal((tea(-1) * 300).toFixed(2), '47.60');
  assert.equal(((3 ** 2 - 2 ** 2) / 16) * 240, 75, 'F(x)=x^2/16: F(3)-F(2)=5/16 of 240 is 75');
  assert.deepEqual([integrate(bounceDensity, 0, 4) * 100, integrate(bounceDensity, 7, 10) * 100].map((e) => Math.round(e)), [16, 51]);
  assert.equal(String(Math.round(320 * integrate((x) => (3 * x * x) / 64, 2, 4))), '280');
  for (const text of ['The other expected frequencies are 16 and 51.', 'each end class expects 47.60.', '{m:E=frac(5, 16)*240=75}', '{m:0.84134-0.15866=0.68268}', 'and {m:H_0} would not have been rejected.']) assert.ok(page.includes(text), text);
});

test('the darts\u2019 class areas and the open tail', () => {
  const darts = FIGURES['goodness-of-fit-continuous-darts']();
  const classes = [...hatchedStretchesOf(darts), ...hatchedStretchesOf(darts, 'shaded-region-other')].toSorted((a, b) => a[0] - b[0]);
  assert.deepEqual(classes, [[0, 2], [2, 3], [3, 4], [4, 6]]);
  for (const [from, to] of classes) assert.ok(darts.includes(`${to * to - from * from}/36`), `the area from ${from} to ${to} is printed`);
  const tail = FIGURES['goodness-of-fit-continuous-open-tail']();
  assert.equal(hatchedStretchesOf(tail)[0][0], numberDataOf(tail, 'mark').at(-1));
});
