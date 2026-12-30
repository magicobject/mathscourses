// Checks for the Statistics "The normal distribution" page (src/pages/courses/a-level-statistics/normal.html) that a
// general test cannot make. It follows the pattern of test-unit/stats-binomial.test.mjs:
//  - every answer key, wrong-answer value, hint number, solution number and mark-scheme value is worked out again HERE,
//    from the mean and standard deviation, with this file's own normal distribution (two separate ways, checked
//    against each other: a series for erf, and Simpson's rule on the curve), never from the page's figures or any
//    shared helper;
//  - every key is written to exactly the accuracy its question states, never ends in a 0 that a student would drop,
//    and its unrounded value is not within 1e-6 of a rounding boundary;
//  - the table route is worked out too: a probability from z rounded to 2 decimal places and a table of P(Z < z) to 4
//    decimal places, and a value from z read to 2 or to 4 decimal places (a table of percentage points). Where a route
//    rounds to a different answer, the key lists it with ";" (and lists nothing else);
//  - every wrong-answer value is a named slip, and is not also a right answer;
//  - the data-set questions and the rainfall histogram are worked out again from the CSV.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, RICE_CLASSES, LEAF_CLASSES, OXFORD_RAIN_CLASSES } from '../src/book/stats/figures/normal.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGE = join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'normal.html');
const SOURCE = readStatsPage(PAGE);

// ---------- this file's own normal distribution ----------

/** erf by its Maclaurin series, summed until the terms vanish (fine for the |x| below 6 used here). */
function erfSeries(x) {
  let sum = 0;
  let term = x;
  for (let k = 0; k < 400; k += 1) {
    sum += term / (2 * k + 1);
    term *= (-x * x) / (k + 1);
    if (Math.abs(term) < 1e-18) break;
  }
  return (2 / Math.sqrt(Math.PI)) * sum;
}
const phiBySeries = (z) => 0.5 * (1 + erfSeries(z / Math.SQRT2));
/** P(Z < z) by Simpson's rule on the standard normal curve from 0 to z: a second, separate method. */
function phiBySimpson(z) {
  const curve = (t) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);
  const steps = 4000;
  const h = z / steps;
  let total = curve(0) + curve(z);
  for (let i = 1; i < steps; i += 1) total += (i % 2 ? 4 : 2) * curve(i * h);
  return 0.5 + (h / 3) * total;
}
/** P(Z < z), with the two methods checked against each other on every call. */
function Phi(z) {
  if (Math.abs(z) >= 8) return z > 0 ? 1 : 0; // the tail beyond 8 is below 1e-15
  const value = phiBySeries(z);
  assert.ok(Math.abs(value - phiBySimpson(z)) < 1e-10, `the two methods disagree at z = ${z}`);
  return value;
}
/** The z with P(Z < z) = area, by halving the interval. */
function invPhi(area) {
  let [low, high] = [-8, 8];
  for (let i = 0; i < 100; i += 1) {
    const middle = (low + high) / 2;
    if (phiBySeries(middle) < area) low = middle; else high = middle;
  }
  return (low + high) / 2;
}

const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
/** A table of P(Z < z): z to 2 decimal places, the probability to 4. A negative z is read as 1 - P(Z < |z|). */
const tableP = (z) => { const zz = round(z, 2); return zz >= 0 ? round(Phi(zz), 4) : round(1 - round(Phi(-zz), 4), 4); };

test('the normal code here is right: known values, symmetry and the inverse', () => {
  assert.equal(phiBySeries(0), 0.5);
  assert.ok(Math.abs(Phi(1.96) - 0.9750021048517795) < 1e-12);
  assert.ok(Math.abs(Phi(1) - Phi(-1) - 0.6826894921370859) < 1e-12);
  assert.ok(Math.abs(Phi(-0.84) + Phi(0.84) - 1) < 1e-14);
  assert.ok(Math.abs(invPhi(0.975) - 1.959963984540054) < 1e-9);
  assert.ok(Math.abs(invPhi(0.9) - 1.2815515655446004) < 1e-9);
  assert.deepEqual(tableZs(0.92), [1.4, 1.41], 'a near tie: 0.9192 and 0.9207 are 0.0008 and 0.0007 from 0.92');
  assert.deepEqual(tableZs(0.975), [1.96]);
  assert.equal(tableP(1.25), 0.8944);
  assert.equal(tableP(-1.2), 0.1151);
});

// ---------- the probabilities and values a question asks for ----------
// Each returns { value, routes, parts }: the calculator's value, the table routes, and the in-between numbers a
// hint or solution may show.

/** X ~ N(mu, variance): P(lower < X < upper); leave a bound out for "less than" or "more than". */
function prob(mu, variance, { lower = -Infinity, upper = Infinity }) {
  const sigma = Math.sqrt(variance);
  const z = (x) => (x - mu) / sigma;
  const calc = (x) => (x === Infinity ? 1 : x === -Infinity ? 0 : Phi(z(x)));
  const table = (x) => (x === Infinity ? 1 : x === -Infinity ? 0 : tableP(z(x)));
  const ends = [lower, upper].filter(Number.isFinite);
  return {
    value: calc(upper) - calc(lower),
    routes: [table(upper) - table(lower)],
    parts: [sigma, ...ends.flatMap((x) => [z(x), calc(x), 1 - calc(x), table(x), 1 - table(x)])],
  };
}
/** The z a reader takes from a table of P(Z < z) (z to 2 decimal places, probabilities to 4) for a given area: the
 *  entry whose probability is nearest the area, and any other entry within 0.0002 of being as near (a near tie). */
function tableZs(area) {
  const below = Math.floor(invPhi(area) * 100) / 100;
  const candidates = [below, round(below + 0.01, 2)].map((z) => ({ z, gap: Math.abs(tableP(z) - area) }));
  const best = Math.min(...candidates.map((c) => c.gap));
  return candidates.filter((c) => c.gap <= best + 0.0002 + 1e-12).map((c) => c.z);
}
/** X ~ N(mu, variance): the value a with P(X < a) = area, and the routes with z read to 2 decimal places (rounded,
 *  or the nearest table entry, near ties included) and to 4 decimal places. */
function valueFrom(mu, variance, area) {
  const sigma = Math.sqrt(variance);
  const z = invPhi(area);
  const tableRoutes = tableZs(area).map((zz) => mu + zz * sigma);
  return { value: mu + z * sigma, routes: [mu + round(z, 2) * sigma, mu + round(z, 4) * sigma, ...tableRoutes], parts: [sigma, z, mu + z * sigma] };
}
/** An unknown found from z: the value from the exact z, and from z read to 2 and to 4 decimal places. */
function fromZ(areas, solve) {
  const zs = areas.map(invPhi);
  return { value: solve(...zs), routes: [solve(...zs.map((z) => round(z, 2))), solve(...zs.map((z) => round(z, 4)))], parts: zs };
}
const exactly = (value) => ({ value, routes: [], parts: [] });

// ---------- the data set ----------
const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8').trim().split(/\r?\n/);
const HEADER = CSV[0].split(',');
const ROWS = CSV.slice(1).map((line) => Object.fromEntries(line.split(',').map((cell, i) => [HEADER[i], cell])));
const oxfordJuly = ROWS.filter((row) => row.station === 'Oxford' && row.month === '7').map((row) => Number(row.tmax_degC));
const oxfordRain = ROWS.filter((row) => row.station === 'Oxford').map((row) => Number(row.rain_mm));
const meanOf = (values) => values.reduce((total, value) => total + value, 0) / values.length;
const sdOf = (values) => Math.sqrt(meanOf(values.map((value) => value * value)) - meanOf(values) ** 2);
const medianOf = (values) => { const sorted = [...values].sort((a, b) => a - b); const middle = sorted.length / 2; return sorted.length % 2 ? sorted[Math.floor(middle)] : (sorted[middle - 1] + sorted[middle]) / 2; };

test('the data-set facts the page states are worked out from the CSV', () => {
  assert.equal(oxfordJuly.length, 30);
  assert.equal(round(meanOf(oxfordJuly), 2), 23.05);
  assert.equal(round(sdOf(oxfordJuly), 2), 1.79);
  assert.equal(oxfordJuly.filter((t) => t > 25).length, 4);
  assert.equal(oxfordJuly.filter((t) => t === 25).length, 0, 'no July is exactly 25, so above and at least agree');
  const hot = ROWS.filter((row) => row.station === 'Oxford' && row.month === '7' && Number(row.tmax_degC) > 25).map((row) => `${row.year} (${row.tmax_degC})`);
  assert.deepEqual(hot, ['1995 (25.1)', '2006 (27.1)', '2013 (25.5)', '2018 (27.4)']);
  for (const shown of hot) assert.ok(SOURCE.includes(shown), shown);
  assert.equal(oxfordRain.length, 360);
  const counted = OXFORD_RAIN_CLASSES.map(([lo, hi]) => oxfordRain.filter((mm) => mm >= lo && mm < hi).length);
  assert.deepEqual(counted, OXFORD_RAIN_CLASSES.map(([, , f]) => f));
  assert.equal(counted.reduce((a, b) => a + b, 0), 360, 'every month is in a class');
  assert.equal(round(meanOf(oxfordRain), 1), 56.8);
  assert.equal(round(medianOf(oxfordRain), 1), 53.1);
  assert.ok(SOURCE.includes('The mean, 56.8 mm, is above the median, 53.1 mm'));
  assert.match(SOURCE, /href="data-set\.html"/);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', deg: '' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: Number(read('data-marks') ?? 0),
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: found[2] }))),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    working: [/<ol class="ladder">([\s\S]*?)<\/ol>/, /<ul class="wrong">([\s\S]*?)<\/ul>/, /<div class="solution">([\s\S]*)/].map((pattern) => pattern.exec(block)?.[1] ?? '').join(' '),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const choices = QUESTIONS.filter((question) => question.type === 'mc');

const findQuestion = (fragment, list = QUESTIONS) => {
  const hits = list.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

/** The accuracy a question asks for, read from its own words. */
function statedAccuracy(questionText) {
  const places = /to (\d) decimal places?/.exec(questionText);
  if (places) return { kind: 'dp', digits: Number(places[1]) };
  const figures = /to (\d) significant figures/.exec(questionText);
  if (figures) return { kind: 'sf', digits: Number(figures[1]) };
  if (/to the nearest gram|Give a whole number/.test(questionText)) return { kind: 'dp', digits: 0 };
  if (/exact/.test(questionText)) return { kind: 'exact' };
  return { kind: 'none' };
}
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
const significantDigits = (text) => text.replace('-', '').replace('.', '').replace(/^0+/, '').length;
const roundAs = (value, accuracy) => (accuracy.kind === 'dp' ? round(value, accuracy.digits) : Number(value.toPrecision(accuracy.digits)));
/** How far the unrounded value is from the nearest rounding boundary at that accuracy (0.5 of the last digit). */
function distanceFromBoundary(value, accuracy) {
  const places = accuracy.kind === 'dp' ? accuracy.digits : accuracy.digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
/** A shown value agrees with the truth when it is the truth rounded to the digits shown. */
const showsValue = (shown, truth) => Math.abs(Number(shown) - truth) <= 0.5 * 10 ** -decimalsIn(shown) + 1e-12;

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. work: { value, routes, parts } (see above). wrongs: each
// wrong-answer value and the slip that gives it. shows: other numbers its hints and solution may print.
const RULE = { 1: 68, 2: 95, 3: 99.7 };
const sigmaOf = (variance) => Math.sqrt(variance);
const p14 = Phi(-1); // a runner under 14 seconds in the exam's question 3
const choose = (n, r) => { let ways = 1; for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i; return ways; };

const TYPED = [
  // warm-up and recap
  { find: 'Find the standard deviation of the five values', work: exactly(sdOf([4, 6, 9, 11, 15])), wrongs: { 14.8: () => sdOf([4, 6, 9, 11, 15]) ** 2, '4.30': () => Math.sqrt(74 / 4) }, shows: [Math.sqrt(14.8)] },
  { find: 'the bar for 20 to 25 seconds', work: exactly(5 * 3.2), wrongs: { 0.64: () => 3.2 / 5 } },
  { find: 'point of inflection of {m:y=2x^3', work: exactly(30 / 12), wrongs: { 5: () => 30 / 6 } },
  { find: 'Work out {m:frac(52-40, 8)}', work: exactly((52 - 40) / 8), wrongs: { 47: () => 52 - 40 / 8 } },
  { find: 'Solve the simultaneous equations', work: exactly((47 - 31) / (1.5 + 0.5)), wrongs: { 16: () => 47 - 31 } },
  // lesson 1
  { find: '{m:X sim N(24, 2.25)}', work: exactly(24 + sigmaOf(2.25)), wrongs: { 26.25: () => 24 + 2.25 } },
  { find: 'points of inflection at 14.2 cm and 17.8 cm', work: exactly((17.8 - 14.2) / 2), wrongs: { 3.6: () => 17.8 - 14.2, 16: () => (17.8 + 14.2) / 2 } },
  { find: '{m:X sim N(70, 25)}', work: exactly(RULE[(80 - 70) / sigmaOf(25)]), wrongs: { 68: () => RULE[1] } },
  { find: '{m:X sim N(200, 64)}', work: exactly((100 - RULE[(216 - 200) / sigmaOf(64)]) / 2), wrongs: { 5: () => 100 - RULE[2], 97.5: () => 100 - (100 - RULE[2]) / 2 } },
  { find: 'About 99.7% of the lengths', work: exactly((46.8 - 31.2) / 6), wrongs: { 7.8: () => (46.8 - 31.2) / 2, 3.9: () => (46.8 - 31.2) / 4, 39: () => (46.8 + 31.2) / 2 } },
  // lesson 2
  { find: '{m:X sim N(40, 9)}', work: prob(40, 9, { upper: 45.1 }), wrongs: { 0.7145: () => Phi((45.1 - 40) / 9) } },
  { find: '{m:X sim N(120, 100)}', work: prob(120, 100, { lower: 133 }), wrongs: { 0.9032: () => Phi(1.3), 0.4483: () => 1 - Phi(13 / 100) } },
  { find: '{m:X sim N(7.4, 0.25)}', work: prob(7.4, 0.25, { lower: 6.8, upper: 8.1 }), wrongs: { 0.9892: () => Phi(0.7 / 0.25) - Phi(-0.6 / 0.25) } },
  { find: 'kind of sunflower', work: prob(165, 144, { lower: 171 }), wrongs: { 0.6915: () => Phi(0.5) } },
  { find: '{m:X sim N(50, 16)}', work: prob(50, 16, { lower: 45, upper: 55 }), wrongs: { 0.8944: () => Phi(1.25) } },
  { find: 'phone battery', work: prob(38.5, 2.56, { upper: 36 }), wrongs: { 0.9409: () => 1 - Phi(-2.5 / 1.6) } },
  // lesson 3
  { find: '{m:X sim N(45, 16)}', work: exactly((52 - 45) / 4), wrongs: { 0.4375: () => (52 - 45) / 16, 7: () => 52 - 45 } },
  { find: '{m:X sim N(3.2, 0.04)}', work: exactly((2.86 - 3.2) / 0.2), wrongs: { 1.7: () => (3.2 - 2.86) / 0.2, '-8.5': () => (2.86 - 3.2) / 0.04 } },
  { find: 'Find {m:P(Z<0.62)}', work: prob(0, 1, { upper: 0.62 }), wrongs: { 0.2676: () => 1 - Phi(0.62) } },
  { find: 'Find {m:P(Z>-1.13)}', work: prob(0, 1, { lower: -1.13 }), wrongs: { 0.1292: () => Phi(-1.13) } },
  { find: 'Find {m:P(-0.5<Z<1.26)}', work: prob(0, 1, { lower: -0.5, upper: 1.26 }), wrongs: { 0.2047: () => Phi(1.26) - Phi(0.5) } },
  { find: '{m:X sim N(250, 400)}', work: prob(250, 400, { upper: 223 }), wrongs: { 0.9115: () => Phi(1.35) } },
  // flip it
  { find: '{m:X sim N(64, 25)}', work: valueFrom(64, 25, 0.8), wrongs: { 59.8: () => valueFrom(64, 25, 0.2).value, 85: () => 64 + 25 * invPhi(0.8) } },
  { find: '{m:X sim N(12, 2.25)}', work: valueFrom(12, 2.25, 0.9), wrongs: { 10.1: () => valueFrom(12, 2.25, 0.1).value } },
  { find: 'Find {m:z} such that {m:P(Z<z)=0.7}', work: valueFrom(0, 1, 0.7), wrongs: { '-0.52': () => invPhi(0.3) } },
  { find: 'masses of apples from an orchard', work: valueFrom(150, 144, 0.92), wrongs: { 133.1: () => valueFrom(150, 144, 0.08).value, 352.3: () => 150 + 144 * invPhi(0.92) }, shows: [tableP(1.4), tableP(1.41)] },
  { find: 'The middle 60% of the distribution', work: valueFrom(20, 4, 0.8), wrongs: { 20.5: () => valueFrom(20, 4, 0.6).value }, shows: [20 - 2 * invPhi(0.8), 2 * invPhi(0.8)] },
  // lesson 4
  { find: '{m:X sim N(mu, 16)}', work: fromZ([0.9], (z) => 30 - 4 * z), wrongs: { 35.1: () => 30 + 4 * invPhi(0.9) }, shows: [4 * invPhi(0.9), 4 * round(invPhi(0.9), 6)] },
  { find: '{m:X sim N(25, sigma^2)}', work: fromZ([0.15], (z) => (22 - 25) / z), wrongs: { '-2.89': () => (22 - 25) / -invPhi(0.15) } },
  { find: 'A machine cuts bolts', work: fromZ([0.98], (z) => 50.5 - 0.2 * z), wrongs: { 50.91: () => 50.5 + 0.2 * invPhi(0.98) }, shows: [0.2 * invPhi(0.98)] },
  { find: '{m:P(X<15)=0.2} and {m:P(X<27)=0.9}', work: fromZ([0.2, 0.9], (low, high) => 12 / (high - low)), wrongs: { 27.3: () => 12 / (invPhi(0.9) + invPhi(0.2)) }, shows: [invPhi(0.9) - invPhi(0.2), 15 - invPhi(0.2) * 12 / (invPhi(0.9) - invPhi(0.2))] },
  { find: 'masses of pears in a crate', work: fromZ([0.3], (z) => (170 - 180) / z), wrongs: { '-19.1': () => (170 - 180) / -invPhi(0.3) } },
  // lesson 5
  { find: 'tmax_degC for July (one for each year', work: prob(23.05, 1.79 ** 2, { lower: 25 }), wrongs: { 0.862: () => Phi((25 - 23.05) / 1.79) } },
  { find: 'In how many of the 30 Julys', work: exactly(oxfordJuly.filter((t) => t > 25).length), wrongs: { 26: () => oxfordJuly.filter((t) => t <= 25).length }, shows: [25.1, 25.5, 27.1, 27.4, 0.138, 30 * 0.138] },
  { find: 'spend on homework one evening', work: prob(3.2, 4, { upper: 0 }), wrongs: { 0.2119: () => Phi(-3.2 / 4) } },
  // mixed review
  { find: '{m:X sim N(82, 36)}', work: prob(82, 36, { lower: 76, upper: 91.6 }), wrongs: { 0.9452: () => Phi(1.6) } },
  { find: '{m:X sim N(6.5, 0.36)}', work: valueFrom(6.5, 0.36, 0.35), wrongs: { 6.73: () => valueFrom(6.5, 0.36, 0.65).value }, shows: [0.3853 * 0.6] },
  { find: 'points of inflection at 9 and 21', work: prob(15, 36, { lower: 25.2 }), wrongs: { 0.1977: () => 1 - Phi(10.2 / 12) } },
  { find: '{m:X sim N(100, sigma^2)}', work: fromZ([0.88], (z) => 12 / z), wrongs: { '-10.2': () => 12 / invPhi(0.12) } },
  { find: 'Find {m:P(-1.8<Z<1.8)}', work: prob(0, 1, { lower: -1.8, upper: 1.8 }), wrongs: { 0.9641: () => Phi(1.8) } },
  { find: 'volume of water in a bottle', work: prob(503, 4, { lower: 500, upper: 506 }), wrongs: { 0.4332: () => Phi(1.5) - 0.5 } },
  // exam style
  { find: 'weighs more than 250 grams', work: prob(210, 900, { lower: 250 }), wrongs: { 0.9088: () => Phi(40 / 30) } },
  { find: 'Find {m:P(195<M<255)}', work: prob(210, 900, { lower: 195, upper: 255 }), wrongs: { 0.9332: () => Phi(1.5) } },
  { find: 'lightest 7% of mangoes', work: valueFrom(210, 900, 0.07), wrongs: { 254: () => valueFrom(210, 900, 0.93).value } },
  { find: '<b>(a)</b> [4 marks] Find {m:sigma}', work: fromZ([0.09, 0.97], (low, high) => 3.9 / (high - low)), wrongs: { 7.22: () => 3.9 / (invPhi(0.97) + invPhi(0.09)) }, shows: [invPhi(0.97) - invPhi(0.09), 1.8808 + 1.3408] },
  { find: '<b>(b)</b> [2 marks] Find {m:mu}', work: fromZ([0.09, 0.97], (low, high) => 49.2 - low * (3.9 / (high - low))), wrongs: { 47.6: () => 49.2 + invPhi(0.09) * (3.9 / (invPhi(0.97) - invPhi(0.09))) }, shows: [3.9 / (invPhi(0.97) - invPhi(0.09))] },
  { find: 'Find the two values of {m:t}', work: exactly([14.8 - sigmaOf(0.64), 14.8 + sigmaOf(0.64)]), wrongs: { '14.16 and 15.44': () => [14.8 - 0.64, 14.8 + 0.64] } },
  { find: 'takes less than 14 minutes,', work: prob(14.8, 0.64, { upper: 14 }), wrongs: { 0.8413: () => 1 - p14 } },
  {
    find: 'exactly 3 of them take less than 14 minutes',
    work: { value: choose(5, 3) * p14 ** 3 * (1 - p14) ** 2, routes: [choose(5, 3) * 0.1587 ** 3 * 0.8413 ** 2], parts: [p14, 1 - p14, p14 ** 3, (1 - p14) ** 2] },
    wrongs: { 0.0028: () => p14 ** 3 * (1 - p14) ** 2 },
  },
];

const keyValues = (question) => question.keys.map((key) => (/ and /.test(key) ? key.split(' and ').map(Number) : Number(key)));

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question is in the table above, once (a new question cannot slip past these checks)', () => {
  const covered = TYPED.map((entry) => findQuestion(entry.find, taught));
  assert.equal(new Set(covered).size, TYPED.length, 'two table entries find the same question');
  const left = taught.filter((question) => !covered.includes(question)).map((question) => plain(question.text).slice(0, 80));
  assert.deepEqual(left, []);
});

test('every key is the answer worked out here, written to exactly the accuracy its question states', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.work.value;
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'none') { problems.push(`${entry.find}: the question does not say how accurately to answer`); continue; }
    const key = question.keys[0];
    if (Array.isArray(truth)) {
      if (JSON.stringify(keyValues(question)[0]) !== JSON.stringify(truth.map((v) => round(v, 9)))) problems.push(`${entry.find}: key ${key}, but the answers are ${truth.join(' and ')}`);
      continue;
    }
    if (accuracy.kind === 'exact') {
      if (Math.abs(Number(key) - truth) > 1e-9) problems.push(`${entry.find}: key ${key}, but the answer is ${truth}`);
      continue;
    }
    const expected = roundAs(truth, accuracy);
    if (Number(key) !== expected) problems.push(`${entry.find}: key ${key}, but ${truth} rounds to ${expected}`);
    const written = accuracy.kind === 'dp' ? decimalsIn(key) === accuracy.digits : significantDigits(key) === accuracy.digits;
    if (!written) problems.push(`${entry.find}: key ${key} is not written to ${accuracy.digits} ${accuracy.kind === 'dp' ? 'decimal places' : 'significant figures'}`);
    if (accuracy.digits > 0 && key.endsWith('0')) problems.push(`${entry.find}: key ${key} ends in 0, which a student would drop`);
    if (distanceFromBoundary(truth, accuracy) <= 1e-6) problems.push(`${entry.find}: ${truth} is within 1e-6 of a rounding boundary`);
    for (const route of entry.work.routes) if (distanceFromBoundary(route, accuracy) <= 1e-6) problems.push(`${entry.find}: the table route ${route} is within 1e-6 of a rounding boundary`);
  }
  assert.deepEqual(problems, []);
});

test('the table routes: each key lists exactly the calculator answer and every different table answer', () => {
  const problems = [];
  let differing = 0;
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'exact' || Array.isArray(entry.work.value)) {
      if (question.keys.length !== 1) problems.push(`${entry.find}: an exact answer has one key`);
      continue;
    }
    const wanted = [...new Set([entry.work.value, ...entry.work.routes].map((v) => roundAs(v, accuracy)))];
    if (wanted.length > 1) differing += 1;
    const onPage = question.keys.map(Number);
    if (JSON.stringify([...onPage].sort()) !== JSON.stringify([...wanted].sort())) problems.push(`${entry.find}: keys ${question.keys.join(' ; ')}, but the routes give ${wanted.join(' ; ')}`);
    if (onPage[0] !== wanted[0]) problems.push(`${entry.find}: the first key must be the calculator's answer, ${wanted[0]}`);
    if (wanted.length > 1 && !/both are accepted/.test(question.working)) problems.push(`${entry.find}: two keys, but the solution does not say both are accepted`);
  }
  assert.deepEqual(problems, []);
  assert.ok(differing >= 8, `${differing} questions where the table route differs (so the check is not vacuous)`);
  // every normal probability question has a table route
  const probabilityQuestions = TYPED.filter((entry) => entry.work.routes.length === 0 && /P\(|probability/.test(findQuestion(entry.find, typed).text));
  assert.deepEqual(probabilityQuestions.map((entry) => entry.find), []);
});

test('every wrong-answer value is the named slip, worked out here, and is not also a right answer', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const onPage = question.wrongs.map((wrong) => wrong.value).sort();
    const inTable = Object.keys(entry.wrongs).sort();
    if (onPage.join('|') !== inTable.join('|')) problems.push(`${entry.find}: wrong values on the page ${onPage.join(', ')} but in the table ${inTable.join(', ')}`);
    for (const wrong of question.wrongs) {
      const slip = entry.wrongs[wrong.value];
      if (!slip) continue;
      const slipValue = slip();
      const agrees = Array.isArray(slipValue)
        ? wrong.value.split(' and ').every((shown, i) => showsValue(shown, slipValue[i]))
        : showsValue(wrong.value, slipValue);
      if (!agrees) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slipValue}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every accepted answer is accepted by the checker, and every typed answer is a plain number', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), []);
  // a rounded key refuses a value rounded to a different accuracy (close() is equality, not "about")
  const key = findQuestion('{m:X sim N(40, 9)}', typed).keys;
  assert.ok(matches('0.9554', key, 'value'));
  assert.ok(!matches('0.955', key, 'value'));
  assert.ok(!matches('0.95543', key, 'value'));
  // the two-value answer is right in either order, and wrong with one value
  const points = findQuestion('Find the two values of {m:t}', typed).keys;
  assert.ok(matches('15.6 and 14', points, 'value'));
  assert.ok(!matches('14', points, 'value'));
});

// ---------- every number in the hints, messages and solutions ----------

/** Numbers with three or more decimal places in some html: the probabilities and values a reader is shown. */
const longDecimalsIn = (html) => (decode(html).match(/\d+\.\d{3,}/g) ?? []);

test('every number to 3 or more decimal places in a typed question\'s hints, messages and solution is worked out here', () => {
  const unexplained = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const { value, routes, parts } = entry.work;
    const values = [value, ...routes, ...parts, ...(entry.shows ?? []), ...Object.values(entry.wrongs).map((slip) => slip())].flat().flatMap((v) => [v, -v]);
    for (const shown of longDecimalsIn(question.working)) if (!values.some((v) => showsValue(shown, v))) unexplained.push(`${entry.find}: ${shown}`);
  }
  assert.deepEqual(unexplained, []);
});

test('every sum, difference and product the page writes out adds up, to the places it shows', () => {
  // A reader who checks "0.933193-0.158655=..." on a calculator must get the value printed after the "=".
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const sum = /(?:^|[^\d.*^a-z])((?:\d+\.\d+|\d+)(?:[-+](?:\d+\.\d+|\d+))+)$/.exec(sides[i]);
      const product = /(?:^|[^\d.*^+a-z-])((?:\d+(?:\.\d+)?)(?:\*\d+(?:\.\d+)?)+)$/.exec(sides[i]);
      const shown = /^(\d+(?:\.\d+)?)$/.exec(sides[i + 1])?.[1];
      if (!shown) continue;
      let value;
      if (sum) value = sum[1].match(/[-+]?[\d.]+/g).reduce((total, term) => total + Number(term), 0);
      else if (product) value = product[1].split('*').reduce((total, factor) => total * Number(factor), 1);
      else continue;
      checked += 1;
      if (Math.abs(value - Number(shown)) > 0.5 * 10 ** -decimalsIn(shown) + 1e-12) problems.push(`${sides[i]}=${shown} (it is ${value})`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 40, `${checked} sums and products checked`);
});

// ---------- the worked and faded examples ----------
const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// [a piece of the example, the numbers it may show, the answers its blanks expect]
const z85 = invPhi(0.85);
const EXAMPLES = [
  ['{m:X sim N(1005, 16)}. Find the standard deviation', [], []],
  ['weigh more than 1009 grams?', [], []],
  ['{m:Y sim N(36, 9)}', [], [3, 33, 45]],
  ['Find {m:P(X<1001.4)}', [Phi(-0.9)], []],
  ['find {m:P(X>1012)}', [1 - Phi(1.75), Phi(1.75)], []],
  ['find {m:P(998<X<1008)}', [Phi(0.75) - Phi(-1.75), Phi(0.75), Phi(-1.75), 0.773373 - 0.040059], []],
  ['{m:Y sim N(30, 6.25)}', [1 - Phi(1.2)], [2.5, round(1 - Phi(1.2), 4)]],
  ['A pupil scores 68 in maths', [], []],
  ['Find {m:P(X>13.32)}', [Phi(0.84), 1 - Phi(0.84)], []],
  ['{m:X sim N(90, 64)}', [Phi(1.15)], [1.15, round(Phi(1.15), 4)]],
  ['such that {m:P(X<a)=0.9}', [1005 + 4 * invPhi(0.9), invPhi(0.9)], []],
  ['such that {m:P(X>b)=0.05}', [1005 + 4 * invPhi(0.95)], []],
  ['the limits of the middle 95% of masses', [1005 - 4 * invPhi(0.975), 1005 + 4 * invPhi(0.975), 0.025, 0.975], []],
  ['{m:X sim N(48, 16)}', [48 + 4 * invPhi(0.75), invPhi(0.75)], [0.75, round(48 + 4 * invPhi(0.75), 1)]],
  ['{m:X sim N(mu, 9)} and {m:P(X<20)=0.85}. Find', [z85, 3 * z85, 20 - 3 * z85], []],
  ['{m:X sim N(40, sigma^2)}', [invPhi(0.8), 6 / invPhi(0.8)], []],
  ['{m:P(X<31)=0.1} and {m:P(X>58)=0.25}', [invPhi(0.1), invPhi(0.75), invPhi(0.75) - invPhi(0.1), 0.674490 + 1.281552, 27 / (invPhi(0.75) - invPhi(0.1)), 31 - invPhi(0.1) * 27 / (invPhi(0.75) - invPhi(0.1))], []],
  ['{m:X sim N(mu, 36)}', [invPhi(0.6), 72 - 6 * invPhi(0.6)], [round(invPhi(0.6), 4), round(72 - 6 * invPhi(0.6), 1)]],
  ['The lengths of 200 leaves', [], []],
  ['50 parcels at a depot', [Phi(-2.1 / 1.6)], []],
  ['100 measurements have mean 40.2', [], [35.1, 45.3, 68]],
];

test('every number shown in a worked or faded example is worked out here, and every blank expects the right value', () => {
  const unexplained = [];
  for (const [fragment, values, blanks] of EXAMPLES) {
    const block = findWorked(fragment);
    for (const shown of longDecimalsIn(block)) if (!values.some((value) => showsValue(shown, value) || showsValue(shown, -value))) unexplained.push(`${fragment}: ${shown}`);
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    assert.equal(onPage.length, blanks.length, `${fragment}: ${onPage.length} blanks`);
    onPage.forEach((answer, i) => assert.ok(Math.abs(Number(answer) - blanks[i]) < 1e-9, `${fragment}: blank ${i + 1} is ${answer}, expected ${blanks[i]}`));
  }
  assert.deepEqual(unexplained, []);
  // the rounded answers the examples state
  for (const [value, shown] of [[Phi(-0.9), '0.1841'], [1 - Phi(1.75), '0.0401'], [Phi(0.75) - Phi(-1.75), '0.7333'], [Phi(0.84), '0.7995'], [1005 + 4 * invPhi(0.9), '1010.1'], [1005 + 4 * invPhi(0.95), '1011.6'], [1005 - 4 * invPhi(0.975), '997.2'], [1005 + 4 * invPhi(0.975), '1012.8'], [20 - 3 * z85, '16.9'], [6 / invPhi(0.8), '7.13']]) {
    assert.ok(showsValue(shown, value), `${shown} is ${value}`);
    assert.ok(SOURCE.includes(shown), shown);
  }
  const sigma = 27 / (invPhi(0.75) - invPhi(0.1));
  assert.equal(round(sigma, 1), 13.8);
  assert.equal(round(31 - invPhi(0.1) * sigma, 1), 48.7);
  assert.ok(Math.abs(Phi((20 - (20 - 3 * z85)) / 3) - 0.85) < 1e-12, 'the check in the unknown-mean example');
  // the 95% rule examples: 2 standard deviations of 4 grams either side of 1005, and one above gives 16%
  assert.equal(1005 - 2 * 4, 997);
  assert.equal((100 - RULE[1]) / 2, 16);
  // every worked example with numbers in it is in the table, so none is left unchecked
  const checked = EXAMPLES.map(([fragment]) => findWorked(fragment));
  assert.deepEqual(WORKED.filter((block) => !checked.includes(block)).map((block) => plain(block).slice(0, 80)), []);
});

test('the numbers in the lesson text are right', () => {
  // the 68%, 95% and 99.7% rule is the true area, rounded
  for (const [k, percent] of Object.entries(RULE)) assert.ok(Math.abs(100 * (2 * Phi(Number(k)) - 1) - percent) < 0.5, `${k} standard deviations`);
  // the calculator check values
  assert.ok(String(Phi(1) - Phi(-1)).startsWith('0.6826894') && SOURCE.includes('You should see 0.6826894&hellip;'));
  assert.ok(String(invPhi(0.975)).startsWith('1.959963') && SOURCE.includes('gives 1.959963&hellip;'));
  assert.ok(String(Phi(1)).startsWith('0.8413447') && SOURCE.includes('you should see 0.8413447&hellip;'));
  assert.ok(round(invPhi(0.99), 4) === 2.3263 && SOURCE.includes('{m:p=0.99} gives {m:z=2.3263}'));
  assert.ok(round(6 / round(invPhi(0.8), 2), 2) === 7.14 && SOURCE.includes('as 0.84, you get 7.14'));
  assert.ok(SOURCE.includes('Within 2 standard deviations is 95.4%') && round(100 * (2 * Phi(2) - 1), 1) === 95.4);
  // lesson 3's first example: 1011 grams is 1.5 standard deviations above 1005
  assert.equal((1011 - 1005) / 4, 1.5);
  // the comparing example: 1.6 and 1.5
  assert.equal((68 - 60) / 5, 1.6);
  assert.equal((75 - 66) / 6, 1.5);
  // the leaves: the grouped mean and standard deviation agree with the 5.99 cm and 1.06 cm the example states
  const total = LEAF_CLASSES.reduce((sum, [, , f]) => sum + f, 0);
  const mids = LEAF_CLASSES.map(([lo, hi, f]) => [(lo + hi) / 2, f]);
  const mean = mids.reduce((sum, [x, f]) => sum + x * f, 0) / total;
  const sd = Math.sqrt(mids.reduce((sum, [x, f]) => sum + x * x * f, 0) / total - mean ** 2);
  assert.equal(total, 200);
  assert.ok(Math.abs(mean - 5.99) < 0.01 && Math.abs(sd - 1.06) < 0.01, `${mean} and ${sd}`);
  assert.equal(139 / 200, 0.695);
  assert.equal(190 / 200, 0.95);
  // the parcels: about 9% negative masses
  assert.equal(round(100 * Phi(-2.1 / 1.6), 0), 9);
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };

test('the multiple-choice questions have the right option, and the facts they quote are true', () => {
  assert.match(rightOption('Which of these is continuous data?'), /time a runner takes/);
  assert.match(rightOption('Curve A is taller and narrower'), /Curve B has the larger standard deviation/);
  assert.match(rightOption('Which of these is equal to {m:P(X<=12)}?'), /less than 12$/);
  // the calculator entries for P(X > 90) with N(80, 49): only the right option gives that area
  const target = 1 - Phi((90 - 80) / 7);
  const area = (lower, upper, sigma, mu) => Phi((upper - mu) / sigma) - Phi((lower - mu) / sigma);
  assert.ok(Math.abs(area(90, 150, 7, 80) - target) < 1e-12);
  assert.ok(Math.abs(area(90, 150, 49, 80) - target) > 0.1);
  assert.ok(Math.abs(area(10, 90, 7, 80) - target) > 0.5);
  assert.match(rightOption('Which entries give {m:P(X>90)}?'), /^Lower value 90, upper value 150, standard deviation 7, mean 80$/);
  // the runners: A is 1.5 standard deviations below, B is 1.4
  assert.ok(Math.abs((12.9 - 13.5) / 0.4 + 1.5) < 1e-12 && Math.abs((12.4 - 13.1) / 0.5 + 1.4) < 1e-12);
  assert.match(rightOption('In a 100 metre race'), /^Runner A, who is 1\.5 standard deviations faster/);
  assert.match(rightOption('inverse normal function uses the area to the left'), /0\.85$/);
  assert.equal(round(1 - 0.15, 2), 0.85);
  // P(X > 80) = 0.05: z = 1.6449
  assert.equal(round(invPhi(0.95), 4), 1.6449);
  assert.match(rightOption('{m:P(X>80)=0.05}. Which equation is right?'), /equals 1\.6449$/);
  assert.match(rightOption('monthly rainfall at Oxford'), /^No: the bars run much further to the right of the peak than to the left/);
  // the figure: two classes left of the peak class, six to its right
  const peak = OXFORD_RAIN_CLASSES.findIndex(([, , f]) => f === Math.max(...OXFORD_RAIN_CLASSES.map(([, , g]) => g)));
  assert.deepEqual([peak, OXFORD_RAIN_CLASSES.length - 1 - peak], [2, 6]);
  assert.match(rightOption('80 lengths have mean 31.0 mm'), /^Yes/);
  assert.ok(0.2 / 2.2 < 0.1, 'the mean and median differ by less than a tenth of a standard deviation');
  assert.match(rightOption('everyone at a primary school'), /^No: a normal curve has a single peak/);
  assert.match(rightOption('yearly incomes'), /long tail to the right/);
  assert.match(rightOption('number of children in a family'), /few whole-number values/);
  // the easy test: about 0.08 above 20, and 0 is almost 12 standard deviations below 17.9
  assert.equal(round(1 - Phi((20 - 17.9) / 1.5), 2), 0.08);
  assert.equal(round(1 - Phi((20 - 17.9) / 1.5), 4), 0.0808);
  assert.ok(17.9 / 1.5 > 11.5 && 17.9 / 1.5 < 12);
  assert.match(rightOption('a short test out of 20'), /about 0\.08 to marks above 20/);
  assert.match(rightOption('{m:P(X<30)=0.6}. Which is true?'), /less than 30$/);
  // spot the mistake, with each number its solution quotes
  const show = (value, shown) => assert.ok(showsValue(shown, value), `${shown} is not ${value}`);
  assert.match(rightOption('<b>Gus says:</b>'), /standard deviation, 5$/);
  show(1 - Phi(1.8), '0.035930'); show(Phi(1.8), '0.964070'); show(1 - Phi(9 / 25), '0.3594');
  assert.match(rightOption('<b>Hana says:</b>'), /continuous, so it can take values between 47 and 48/);
  // the count rule Hana misapplies is the binomial page's own: at most a means less than a + 1
  for (const [, atMost, lessThan] of SOURCE.matchAll(/\{m:X<=(\d+)\} means \{m:X<(\d+)\}/g)) assert.equal(Number(lessThan), Number(atMost) + 1);
  for (const [, atMost, lessThan] of SOURCE.matchAll(/\{m:P\(X<=(\d+)\)\} to \{m:P\(X<(\d+)\)\}/g)) assert.equal(Number(lessThan), Number(atMost) + 1);
  assert.match(SOURCE, /at most 47&rdquo; to &ldquo;less than 48&rdquo;/);
  assert.match(rightOption('<b>Ivo says:</b>'), /area to the left of a is 0\.9/);
  show(70 + 6 * invPhi(0.1), '62.3'); show(70 + 6 * invPhi(0.9), '77.7');
  assert.match(rightOption('<b>Jo says:</b>'), /same as less than 0\.7/);
  show(Phi(0.7), '0.7580'); show(1 - Phi(0.7), '0.2420');
  assert.match(rightOption('<b>Kit says:</b>'), /minus 0\.8416$/);
  show(-invPhi(0.2), '0.8416');
  assert.match(rightOption('<b>Lou says:</b>'), /22 and 28$/);
  for (const [fragment, numbers] of [['<b>Gus says:</b>', ['0.035930', '0.3594']], ['<b>Ivo says:</b>', ['77.7', '62.3']], ['<b>Jo says:</b>', ['0.7580', '0.2420']]]) {
    const question = findQuestion(fragment, choices);
    for (const number of numbers) assert.ok(`${question.text} ${question.working}`.includes(number), `${fragment} quotes ${number}`);
  }
});

// ---------- the figures ----------

test('every figure is drawn from the data it names, and the page uses each one once', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['normal-both-unknown', 'normal-flip-lower-area', 'normal-flip-middle-area', 'normal-flip-upper-area', 'normal-leaves-histogram', 'normal-oxford-rain', 'normal-parcels', 'normal-rice-bands', 'normal-rice-between', 'normal-rice-curve', 'normal-rice-histogram', 'normal-rice-less-than', 'normal-rice-more-than', 'normal-rice-scaled', 'normal-rice-tails', 'normal-standard-mirror', 'normal-standard-shaded', 'normal-two-scales', 'normal-unknown-mean']);
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  // the rice histogram is N(1005, 4 squared) for 500 bags, rounded, symmetrical, with the two ends holding the tails
  const expected = RICE_CLASSES.map(([lo, hi], i) => {
    const below = i === 0 ? 0 : Phi((lo - 1005) / 4);
    const above = i === RICE_CLASSES.length - 1 ? 1 : Phi((hi - 1005) / 4);
    return Math.round(500 * (above - below));
  });
  assert.deepEqual(RICE_CLASSES.map(([, , f]) => f), expected);
  assert.equal(expected.reduce((a, b) => a + b, 0), 500);
  assert.deepEqual(expected, [...expected].reverse());
  // each histogram's bars carry its classes, and the description lists every frequency
  for (const [id, classes] of [['normal-rice-histogram', RICE_CLASSES], ['normal-leaves-histogram', LEAF_CLASSES], ['normal-oxford-rain', OXFORD_RAIN_CLASSES]]) {
    const svg = FIGURES[id]();
    const bars = [...svg.matchAll(/data-lo="([\d.]+)" data-hi="([\d.]+)" data-f="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
    assert.deepEqual(bars, classes, id);
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    for (const [lo, hi, f] of classes) assert.match(desc, new RegExp(`${lo} to ${hi} [a-z]+: ${f}\\b`), `${id}: ${lo} to ${hi}`);
  }
  // the normal curves carry their mean and standard deviation, shading and points of inflection
  const curve = (id) => FIGURES[id]();
  assert.match(curve('normal-rice-curve'), /data-mu="1005" data-sigma="4"/);
  assert.deepEqual([...curve('normal-rice-curve').matchAll(/class="pt inflection" data-x="([\d.]+)"/g)].map((found) => Number(found[1])), [1001, 1009]);
  assert.match(curve('normal-rice-between'), /class="shaded-region" data-from="998" data-to="1008"/);
  assert.match(curve('normal-standard-shaded'), /data-mu="0" data-sigma="1"/);
  assert.match(curve('normal-standard-shaded'), /class="shaded-region" data-from="-0.84" data-to="4"/);
  // the labelled areas are the areas hatched, worked out again with this file's Phi
  const areaOf = (id) => { const [from, to] = /data-from="([^"]+)" data-to="([^"]+)"/.exec(curve(id)).slice(1).map((x) => (Number(x) - 1005) / 4); return (to >= 4 ? 1 : Phi(to)) - (from <= -4 ? 0 : Phi(from)); };
  const bands = [...curve('normal-rice-bands').matchAll(/data-within="(\d)" data-from="(\d+)" data-to="(\d+)" data-percent="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
  assert.deepEqual(bands, [[1, 1001, 1009, 68], [2, 997, 1013, 95], [3, 993, 1017, 99.7]]);
  for (const [k, , , percent] of bands) assert.ok(Math.abs(100 * (2 * Phi(k) - 1) - percent) < 0.5, `${percent}%`);
  assert.equal(Math.round(100 * areaOf('normal-rice-tails')), 16);
  assert.ok(curve('normal-rice-tails').includes('>16%<') && curve('normal-rice-tails').includes('>68%<'));
  assert.match(curve('normal-two-scales'), /data-to="1011" data-z="1.5"/);
  assert.equal((1011 - 1005) / 4, 1.5);
  for (const [id, area] of [['normal-flip-lower-area', 0.9], ['normal-flip-upper-area', 0.05], ['normal-flip-middle-area', 0.95]]) assert.ok(Math.abs(areaOf(id) - area) < 1e-4, id);
  // the question figure gives its data, never its shape
  const rain = curve('normal-oxford-rain');
  const words = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(rain);
  assert.doesNotMatch(`${words[1]} ${words[2]}`, /skew|tail|symmetr|peak|normal|\bfalls?\b/i);
  // the lesson descriptions say what is true: the rice between-area covers more on the left of the mean
  assert.ok(1005 - 998 > 1008 - 1005);
});

// ---------- structure ----------

test('every question has a "Help, I\'m stuck!" ladder and a solution; every multiple-choice question has one right option and three in all', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const options = optionsOf(question);
      if (options.length !== 3) problems.push(`${name}: ${options.length} options`);
      if (options.filter((option) => option.correct).length !== 1) problems.push(`${name}: not one right option`);
      for (const option of options) if (/^\{m:[^}]*\}$/.test(option.text.trim())) problems.push(`${name}: an option made only of maths`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics distribution topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 40 && choices.length >= 20, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a probability back to a value', 'When this model fails', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?|Flip it[^<]*)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>(?:\d+\.|Flip it)[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 6, 'a check set after each lesson and the Flip it');
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6);
  const fails = SOURCE.split('<h2>When this model fails</h2>')[1].split('</section>')[0];
  assert.ok((fails.match(/<div class="q"/g) ?? []).length >= 3, 'questions on when the model fails');
  assert.match(fails, /<b>A context where it is wrong\.<\/b>/);
});

test('the exam section: every part worth N marks has a mark scheme of N lines, and each total is the sum of its parts', () => {
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  assert.equal((exam.match(/<h3>Question \d+ \((\d+) marks\)<\/h3>/g) ?? []).length, 3);
  const parts = exam.split(/(?=<div class="q")/).slice(1);
  assert.ok(parts.length >= 9, `${parts.length} parts`);
  for (const part of parts) {
    const marks = Number(/data-marks="(\d+)"/.exec(part)?.[1]);
    assert.ok(marks > 0, 'every part has marks');
    const lines = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part)?.[1].match(/<li>/g) ?? []).length;
    assert.equal(lines, marks, plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)[1]).slice(0, 60));
    assert.match(part, new RegExp(`\\[${marks} marks?\\]`), 'the part says its marks');
  }
  for (const question of exam.split(/(?=<h3>Question)/).slice(1)) {
    const total = Number(/\((\d+) marks\)/.exec(question)[1]);
    const sum = [...question.matchAll(/data-marks="(\d+)"/g)].reduce((s, found) => s + Number(found[1]), 0);
    assert.equal(sum, total, question.slice(0, 30));
  }
});

test('the page teaches calculator first, defines its notation before use, links only what it builds on, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or table\?<\/b>/);
  assert.match(SOURCE, /normal cumulative distribution function/);
  assert.match(SOURCE, /<b>The inverse normal function\.<\/b>/);
  // both input styles, one entry order, the standard deviation not the variance, and a check value
  assert.match(SOURCE, /<b>A lower and an upper value\.<\/b>/);
  assert.match(SOURCE, /<b>An upper value only\.<\/b>/);
  assert.match(SOURCE, /always listed as: the lower value, the upper value, the standard deviation \{m:sigma\} and the mean \{m:mu\}/);
  assert.match(SOURCE, /Enter \{m:sigma\}, never the variance/);
  // X ~ N(mu, sigma^2) is defined before any question uses it, and so are Z and the z-value
  const definition = SOURCE.indexOf('{m:X sim N(mu, sigma^2)}, read &ldquo;');
  const firstUse = SOURCE.indexOf('<p class="qtext">{m:X sim N(');
  assert.ok(definition > 0 && definition < firstUse);
  assert.ok(SOURCE.indexOf('{m:Z sim N(0, 1)}') < SOURCE.indexOf('<p class="qtext">Find {m:P(Z'));
  assert.ok(SOURCE.indexOf('is its <em>z-value</em>') < SOURCE.indexOf('Find the z-value of'));
  // tmax_degC is introduced by its real name and meaning before a question uses it
  assert.ok(SOURCE.indexOf('is the mean daily maximum temperature for the month') < SOURCE.indexOf('<p class="qtext">At Oxford'));
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['../a-level/curve-sketching.html', 'binomial.html', 'data-set.html', 'index.html', 'measures.html', 'single-variable.html']);
  for (const page of ['binomial', 'measures', 'single-variable']) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', `${page}.html`), 'utf8').length > 0, page);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', 'curve-sketching.html'), 'utf8').length > 0);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  // contexts replaced in review (they repeated other pages): none may survive in any wording
  assert.doesNotMatch(SOURCE, /potato|cable|day&rsquo;s lengths|helpline|runners? chosen/i);
  assert.doesNotMatch(SOURCE, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('the exam\'s binomial part uses the probability from part (b), and both routes give the key', () => {
  const b = findQuestion('exactly 3 of them take less than 14 minutes', typed);
  assert.equal(round(choose(5, 3) * p14 ** 3 * (1 - p14) ** 2, 4), 0.0283);
  assert.equal(round(choose(5, 3) * 0.1587 ** 3 * 0.8413 ** 2, 4), 0.0283);
  assert.deepEqual(b.keys, ['0.0283']);
  assert.ok(b.working.includes('{m:Y sim B(5, 0.158655)}'));
});

/** What a picture says: its title, its description and the words drawn on it. */
const saysOf = (svg) => svg.replace(/<[^>]*>/g, ' ');

test('the scaled rice histogram has a total area of 1, and the curve passes near the middle of every bar top', () => {
  const svg = FIGURES['normal-rice-scaled']();
  const bars = [...svg.matchAll(/data-lo="(\d+)" data-hi="(\d+)" data-density="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
  assert.deepEqual(bars.map(([lo, hi, density]) => [lo, hi, Math.round(density * (hi - lo) * 500)]), RICE_CLASSES);
  assert.ok(Math.abs(bars.reduce((area, [lo, hi, density]) => area + (hi - lo) * density, 0) - 1) < 1e-9);
  for (const [lo, hi, density] of bars) {
    const middle = Math.exp(-((((lo + hi) / 2 - 1005) / 4) ** 2) / 2) / (4 * Math.sqrt(2 * Math.PI));
    assert.ok(Math.abs(middle - density) < (density > 0.02 ? 0.05 * density : 0.001), `${lo} to ${hi}`);
  }
});

test('the less than, more than and mirror pictures hatch the area their example asks for', () => {
  for (const [id, from, to] of [['normal-rice-less-than', 989, 1001.4], ['normal-rice-more-than', 1012, 1021], ['normal-standard-mirror', -4, 0.84]]) {
    const [, start, end] = /class="shaded-region" data-from="([-\d.]+)" data-to="([-\d.]+)"/.exec(FIGURES[id]());
    assert.deepEqual([Number(start), Number(end)], [from, to], id);
  }
});

test('the sketches with unknowns carry the given areas and never the mean or standard deviation asked for', () => {
  const edges = (id) => [...FIGURES[id]().matchAll(/data-edge="(\d+)" data-below="([\d.]+)"/g)].map((found) => [found[1], Number(found[2])]);
  assert.deepEqual(edges('normal-unknown-mean'), [['20', 0.85]]);
  assert.deepEqual(edges('normal-both-unknown'), [['31', 0.1], ['58', 1 - 0.25]]);
  for (const id of ['normal-unknown-mean', 'normal-both-unknown']) assert.doesNotMatch(saysOf(FIGURES[id]()), /16\.8|16\.9|13\.8|48\.[67]/, id);
});

test('the parcels curve is the model on the page, with the area below 0 hatched', () => {
  const svg = FIGURES['normal-parcels']();
  assert.match(svg, /data-mu="2.1" data-sigma="1.6"/);
  assert.match(svg, /class="shaded-region" data-from="-4" data-to="0"/);
  assert.ok(SOURCE.includes('{m:P(X<0)=0.0947}'));
});
