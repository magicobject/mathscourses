// Checks for the Statistics "Choosing a distribution" page (src/pages/courses/a-level-statistics/choosing-model.html)
// that a general test cannot make. It follows the pattern of test-unit/stats-normal-binomial.test.mjs:
//  - every answer key, wrong-answer value, hint number, solution number and mark-scheme value is worked out again HERE,
//    with this file's own binomial distribution (each probability from the one before, checked against n choose x
//    terms), its own normal distribution (a series for erf, checked against Simpson's rule on the curve) and its own
//    inverse normal (bisection on that), never from the page's figures or any shared helper;
//  - every number the page takes from the practice data set is counted again from the CSV;
//  - every key is written to exactly the accuracy its question states, never ends in a 0 that a student would drop,
//    and its unrounded value is not within 1e-6 of a rounding boundary;
//  - the table route is worked out for every normal question: z rounded to 2 decimal places and a table of P(Z < z)
//    to 4 decimal places, or a percentage point to 4 decimal places for a value from a probability. Where it rounds to
//    a different answer, the key lists it with ";" (and nothing else); an exact binomial or uniform value has one key;
//  - every wrong-answer value is a named slip, and is not also a right answer;
//  - no binomial or normal distribution that the binomial, normal or normal approximation pages set is set again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { AT_LEAST_NINE, FIGURES, MISSED_CALLS, OXFORD_NOVEMBER_CLASSES, PRINTED_DICE_COUNTS } from '../src/book/stats/figures/choosing-model.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGES = join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics');
const SOURCE = readStatsPage(join(PAGES, 'choosing-model.html'));

// ---------- this file's own binomial distribution ----------

/** P(X = x) for B(n, p): each probability from the one before, P(x + 1) = P(x) (n - x) p / ((x + 1)(1 - p)). */
function pmfTable(n, p) {
  const table = [(1 - p) ** n];
  for (let x = 0; x < n; x += 1) table.push((table[x] * (n - x) * p) / ((x + 1) * (1 - p)));
  return table;
}
/** n choose x by multiplying, for the cross-check. */
const choose = (n, x) => { let ways = 1; for (let i = 1; i <= x; i += 1) ways = (ways * (n - x + i)) / i; return ways; };
const pmf = (n, p, x) => (x < 0 || x > n ? 0 : pmfTable(n, p)[x]);
/** P(X <= x), with the two ways of working out each term checked against each other (for n up to 100). */
function cdf(n, p, x) {
  if (x < 0) return 0;
  const table = pmfTable(n, p);
  let total = 0;
  for (let k = 0; k <= Math.min(x, n); k += 1) {
    if (n <= 100) assert.ok(Math.abs(table[k] - choose(n, k) * p ** k * (1 - p) ** (n - k)) < 1e-12, `B(${n}, ${p}) at ${k}`);
    total += table[k];
  }
  return total;
}

// ---------- this file's own normal distribution ----------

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
function phiBySimpson(z) {
  const curve = (t) => Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI);
  const steps = 4000;
  const h = z / steps;
  let total = curve(0) + curve(z);
  for (let i = 1; i < steps; i += 1) total += (i % 2 ? 4 : 2) * curve(i * h);
  return 0.5 + (h / 3) * total;
}
/** P(Z < z), the two methods checked against each other on every call. */
function Phi(z) {
  if (Math.abs(z) >= 8) return z > 0 ? 1 : 0;
  const value = phiBySeries(z);
  assert.ok(Math.abs(value - phiBySimpson(z)) < 1e-10, `the two methods disagree at z = ${z}`);
  return value;
}
/** The z with P(Z < z) = area, by halving an interval (no shared code with the page or the calculator). */
function inversePhi(area) {
  let low = -8;
  let high = 8;
  for (let i = 0; i < 100; i += 1) {
    const middle = (low + high) / 2;
    if (phiBySeries(middle) < area) low = middle; else high = middle;
  }
  return (low + high) / 2;
}
const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
/** A table of P(Z < z): z to 2 decimal places, the probability to 4. A negative z is read as 1 - P(Z < |z|). */
const tableP = (z) => { const zz = round(z, 2); return zz >= 0 ? round(Phi(zz), 4) : round(1 - round(Phi(-zz), 4), 4); };

test('the distribution code here is right: known values', () => {
  assert.ok(Math.abs(Phi(1.96) - 0.9750021048517795) < 1e-12);
  assert.ok(Math.abs(inversePhi(0.975) - 1.959963984540054) < 1e-9);
  assert.ok(Math.abs(inversePhi(0.95) - 1.6448536269514722) < 1e-9);
  assert.ok(Math.abs(cdf(6, 0.5, 3) - 42 / 64) < 1e-15, 'B(6, 0.5) up to 3, counted by hand');
  assert.ok(Math.abs(cdf(200, 0.02, 200) - 1) < 1e-12, 'a whole distribution adds up to 1');
  assert.ok(Math.abs(pmf(140, 0.12, 21) - choose(140, 21) * 0.12 ** 21 * 0.88 ** 119) < 1e-12);
  assert.equal(tableP(1.4), 0.9192);
  assert.equal(tableP(-1.33), 0.0918);
});

// ---------- the practice data set, read here from the CSV ----------

const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8').trim().split(/\r?\n/);
const HEADER = CSV[0].split(',');
const ROWS = CSV.slice(1).map((line) => Object.fromEntries(line.split(',').map((cell, i) => [HEADER[i], cell])));
const column = (station, month, name) => ROWS.filter((row) => row.station === station && (month === undefined || Number(row.month) === month)).map((row) => row[name]);
const numbers = (cells) => cells.map(Number);
function summary(values) {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(values.reduce((a, b) => a + b * b, 0) / n - mean * mean);
  const sorted = [...values].sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const within = (k) => values.filter((v) => Math.abs(v - mean) <= k * sd).length;
  return { n, mean, sd, median, sorted, within1: within(1), within2: within(2) };
}
const lastDigits = (cells) => { const counts = Array(10).fill(0); for (const cell of cells) counts[Number(cell.split('.')[1])] += 1; return counts; };

const OXFORD_NOVEMBER = summary(numbers(column('Oxford', 11, 'tmax_degC')));
const TIREE_MARCH_FROST = summary(numbers(column('Tiree', 3, 'airfrost_days')));
const TIREE_DECEMBER_TMIN = summary(numbers(column('Tiree', 12, 'tmin_degC')));
const OXFORD_RAIN_DIGITS = lastDigits(column('Oxford', undefined, 'rain_mm'));
const TIREE_RAIN_DIGITS = lastDigits(column('Tiree', undefined, 'rain_mm'));
const LERWICK_RAIN_DIGITS = lastDigits(column('Lerwick', undefined, 'rain_mm'));
const LERWICK_WET_BY_MONTH = Array.from({ length: 12 }, (_, i) => numbers(column('Lerwick', i + 1, 'rain_mm')).filter((v) => v > 100).length);

test('every number the page takes from the practice data set is what the CSV says', () => {
  assert.equal(ROWS.length, 1080);
  // lesson 2's worked example: tmax_degC for the 30 Novembers at Oxford
  assert.equal(OXFORD_NOVEMBER.n, 30);
  assert.equal(round(OXFORD_NOVEMBER.mean, 2), 10.87);
  assert.equal(OXFORD_NOVEMBER.median, 10.9);
  assert.equal(round(OXFORD_NOVEMBER.sd, 2), 1.32);
  assert.deepEqual([OXFORD_NOVEMBER.within1, OXFORD_NOVEMBER.within2], [22, 28]);
  assert.match(SOURCE, /The mean is 10\.87 &deg;C, the median 10\.9 &deg;C and the standard deviation 1\.32 &deg;C \(dividing by 30\)\. 22 of the 30 values are within 1 standard deviation of the mean, and 28 within 2\./);
  assert.deepEqual([round(22 / 30 * 100, 0), round(28 / 30 * 100, 0)], [73, 93]);
  // the histogram's classes, 1 degree wide
  const counted = OXFORD_NOVEMBER_CLASSES.map(([lo, hi]) => OXFORD_NOVEMBER.sorted.filter((v) => v >= lo - 1e-9 && v < hi - 1e-9).length);
  assert.deepEqual(counted, OXFORD_NOVEMBER_CLASSES.map(([, , f]) => f));
  assert.equal(counted.reduce((a, b) => a + b, 0), 30);
  // the last digits of rain_mm: Oxford (the faded example) and Tiree (a question), with what the page says of them
  const table = (caption) => [...SOURCE.split(`<caption>${caption}</caption>`)[1].split('</table>')[0].matchAll(/<td>(\d+)<\/td>/g)].map((found) => Number(found[1]));
  assert.deepEqual(table('Last digit of rain_mm, Oxford, 360 months'), OXFORD_RAIN_DIGITS);
  assert.deepEqual(table('Last digit of rain_mm, Tiree, 360 months'), TIREE_RAIN_DIGITS);
  assert.deepEqual([Math.min(...OXFORD_RAIN_DIGITS), Math.max(...OXFORD_RAIN_DIGITS), OXFORD_RAIN_DIGITS.indexOf(Math.min(...OXFORD_RAIN_DIGITS))], [28, 43, 0]);
  assert.equal(Math.max(...OXFORD_RAIN_DIGITS.map((c) => Math.abs(c - 36))), 8, 'every Oxford count is within 8 of 36');
  const evens = TIREE_RAIN_DIGITS.filter((_, d) => d % 2 === 0);
  const odds = TIREE_RAIN_DIGITS.filter((_, d) => d % 2 === 1);
  assert.deepEqual([Math.min(...evens), Math.max(...evens), Math.min(...odds), Math.max(...odds)], [47, 63, 12, 17]);
  assert.ok(Math.min(...evens) / Math.max(...odds) >= 2.7, 'an even digit is at least 2.7 times as common as any odd one');
  const lerwickEvens = LERWICK_RAIN_DIGITS.filter((_, d) => d % 2 === 0);
  const lerwickOdds = LERWICK_RAIN_DIGITS.filter((_, d) => d % 2 === 1);
  assert.ok(Math.max(...lerwickOdds) < Math.min(...lerwickEvens), 'at Lerwick every odd last digit is rarer than every even one');
  // airfrost_days for March at Tiree
  assert.equal(TIREE_MARCH_FROST.sorted.filter((v) => v === 0).length, 16);
  assert.equal(Math.max(...TIREE_MARCH_FROST.sorted), 8, 'the other 14 had between 1 and 8 days');
  assert.equal(TIREE_MARCH_FROST.median, 0);
  assert.equal(round(TIREE_MARCH_FROST.mean, 2), 1.53);
  assert.equal(round(TIREE_MARCH_FROST.sd, 2), 2.35);
  // the months at Lerwick with rain_mm above 100, by month, as the question lists them
  assert.deepEqual(LERWICK_WET_BY_MONTH, [24, 22, 17, 1, 2, 1, 6, 9, 18, 23, 27, 27]);
  assert.match(SOURCE, /January 24, February 22, March 17, April 1, May 2, June 1, July 6, August 9, September 18, October 23, November 27, December 27/);
  // the exam's Decembers at Tiree (tmin_degC)
  const cold = TIREE_DECEMBER_TMIN;
  assert.equal(round(cold.mean, 2), 4.16);
  assert.equal(round(cold.median, 2), 4.35);
  assert.equal(round(cold.sd, 2), 1.23);
  assert.deepEqual([cold.within1, cold.within2], [22, 29]);
  assert.deepEqual([cold.sorted[0], cold.sorted[1], cold.sorted[29]], [0.3, 1.9, 6.1]);
  assert.match(SOURCE, /mean 4\.16 &deg;C, median 4\.35 &deg;C and standard deviation 1\.23 &deg;C \(dividing by 30\)\. 22 of the 30 values are within 1 standard deviation of the mean, and 29 within 2\. The lowest value is 0\.3 &deg;C and the next lowest 1\.9 &deg;C; the highest is 6\.1 &deg;C\./);
  assert.deepEqual(cold.sorted.filter((v) => v < 2.14), [0.3, 1.9]);
  assert.deepEqual([round(22 / 30 * 100, 0), round(29 / 30 * 100, 0)], [73, 97]);
  assert.deepEqual([round((4.16 - 0.3) / 1.23, 1), round((6.1 - 4.16) / 1.23, 1)], [3.1, 1.6]);
  assert.ok(cold.mean < cold.median, 'the mean is below the median');
});

// ---------- the probabilities a question asks for ----------
// Each returns { value, routes, parts }: the calculator's value, the table routes, and the in-between numbers a hint
// or solution may show.
const ends = (bounds) => [bounds.lower, bounds.upper].filter((x) => x !== undefined);
/** Y ~ N(mu, variance): P(lower < Y < upper); leave a bound out for "less than" or "more than". */
function normalProb(mu, variance, { lower, upper }) {
  const sigma = Math.sqrt(variance);
  const z = (y) => (y - mu) / sigma;
  const calc = (y, missing) => (y === undefined ? missing : Phi(z(y)));
  const table = (y, missing) => (y === undefined ? missing : tableP(z(y)));
  return {
    value: calc(upper, 1) - calc(lower, 0),
    routes: [table(upper, 1) - table(lower, 0)],
    parts: [sigma, mu, variance, ...ends({ lower, upper }).flatMap((y) => [z(y), Phi(z(y)), 1 - Phi(z(y)), tableP(z(y)), 1 - tableP(z(y))])],
    normal: true,
  };
}
/** The value a with P(Y < a) = area, Y ~ N(mu, sigma squared); the table route uses a percentage point to 4 places. */
function inverseNormal(mu, sigma, area) {
  const z = inversePhi(area);
  const zTable = round(z, 4);
  return { value: mu + z * sigma, routes: [mu + zTable * sigma], parts: [z, zTable, sigma, sigma * sigma, mu], normal: true };
}
/** The normal approximation to B(n, p), over the corrected bounds given. */
const approx = (n, p, bounds) => normalProb(n * p, n * p * (1 - p), bounds);
const approxValue = (n, p, bounds) => approx(n, p, bounds).value;
/** The exact binomial P(from <= X <= to), from the cumulative function. */
function exact(n, p, { from = 0, to = n }) {
  const value = cdf(n, p, to) - cdf(n, p, from - 1);
  return { value, routes: [], parts: [cdf(n, p, to), cdf(n, p, from - 1), 1 - cdf(n, p, from - 1)] };
}
const exactly = (value) => ({ value, routes: [], parts: [] });

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', ldquo: '"', rdquo: '"', rsquo: "'", hellip: '...', deg: '', eacute: 'e' };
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
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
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
  if (/Give a whole number/.test(questionText)) return { kind: 'whole' };
  if (/exact/.test(questionText)) return { kind: 'exact' };
  return { kind: 'none' };
}
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
const significantDigits = (text) => text.replace('-', '').replace('.', '').replace(/^0+/, '').length;
const roundAs = (value, accuracy) => (accuracy.kind === 'dp' ? round(value, accuracy.digits) : Number(value.toPrecision(accuracy.digits)));
function distanceFromBoundary(value, accuracy) {
  const places = accuracy.kind === 'dp' ? accuracy.digits : accuracy.digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
/** A shown value agrees with the truth when it is the truth rounded to the digits shown. */
const showsValue = (shown, truth) => Math.abs(Number(shown) - truth) <= 0.5 * 10 ** -decimalsIn(shown) + 1e-12;

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. work: { value, routes, parts }. wrongs: each wrong-answer value
// and the slip that gives it. shows: other numbers its hints and solution may print.
const zeroFrostMarches = TIREE_MARCH_FROST.sorted.filter((v) => v === 0).length;
const TYPED = [
  // warm-up and recap
  { find: '{m:X sim B(34, 0.15)}', work: exactly(34 * 0.15 * 0.85), wrongs: { 5.1: () => 34 * 0.15, 28.9: () => 34 * 0.85 } },
  { find: '{m:W sim N(62, 6.25)}', work: normalProb(62, 6.25, { lower: 65.5 }), wrongs: { 0.9192: () => Phi(3.5 / 2.5), 0.2877: () => 1 - Phi(3.5 / 6.25) } },
  { find: 'picked at random from 1 to 25', work: exactly(7 / 25), wrongs: { 0.32: () => 8 / 25, 0.72: () => 18 / 25 } },
  { find: '{m:Y sim N(72, 20.25)}', work: inverseNormal(72, 4.5, 0.9), wrongs: { 98: () => 72 + 20.25 * inversePhi(0.9), 66.2: () => 72 + 4.5 * inversePhi(0.1) } },
  { find: '{m:X sim B(11, 0.45)}', work: exactly(pmf(11, 0.45, 6)), wrongs: { 0.8262: () => cdf(11, 0.45, 6) } },
  // lesson 1
  { find: 'a multiple of 6', work: exactly(8 / 50), wrongs: { 0.1667: () => 1 / 6 } },
  { find: 'first serve goes in with probability 0.62', work: exactly(pmf(9, 0.62, 6)), wrongs: { 0.7287: () => cdf(9, 0.62, 6), 0.5331: () => 1 - cdf(9, 0.62, 5) } },
  { find: 'maize plants in a large field', work: normalProb(182, 81, { lower: 197 }), wrongs: { 0.9522: () => Phi(15 / 9) } },
  { find: 'with 20 faces, numbered 1 to 20, is rolled 18 times', work: exact(18, 0.05, { from: 2 }), wrongs: { 0.0581: () => 1 - cdf(18, 0.05, 2), 0.1683: () => pmf(18, 0.05, 2), 0.7735: () => cdf(18, 0.05, 1) } },
  // lesson 2
  { find: 'Each of 150 bags holds 20 sweets', work: exactly(4.6 / 20), wrongs: { 0.0307: () => 4.6 / 150 } },
  { find: 'For the sweets in the last question', work: exactly(20 * 0.23 * 0.77), wrongs: { 4.6: () => 20 * 0.23, 15.4: () => 20 * 0.77 } },
  { find: 'In how many of the 30 Marches at Tiree', work: exactly(zeroFrostMarches), wrongs: { 14: () => 30 - zeroFrostMarches } },
  { find: 'A student models them by {m:N(1.53, 2.35^2)}', work: normalProb(1.53, 2.35 ** 2, { upper: 0 }), wrongs: { 0.391: () => Phi(-1.53 / 2.35 ** 2), 0.742: () => 1 - Phi(-1.53 / 2.35) }, shows: [2.35 ** 2] },
  { find: 'For the 360 months at Lerwick, count the values of rain_mm', work: exactly(LERWICK_RAIN_DIGITS[5]), wrongs: { 36: () => 360 / 10 } },
  // lesson 3
  { find: '{m:X sim B(85, 0.4)}', work: approx(85, 0.4, { upper: 30.5 }), wrongs: { 0.1879: () => approxValue(85, 0.4, { upper: 30 }), 0.1595: () => approxValue(85, 0.4, { upper: 29.5 }), 0.2202: () => cdf(85, 0.4, 30) }, shows: [cdf(85, 0.4, 30)] },
  { find: '{m:X sim B(110, 0.25)}', work: exact(110, 0.25, { from: 32 }), wrongs: { 0.1361: () => 1 - cdf(110, 0.25, 32), 0.1892: () => approxValue(110, 0.25, { lower: 31.5 }) } },
  { find: 'A website shows an advert to 140 visitors', work: approx(140, 0.12, { lower: 21.5 }), wrongs: { 0.168: () => approxValue(140, 0.12, { lower: 20.5 }), 0.1373: () => approxValue(140, 0.12, { lower: 21 }) } },
  { find: 'For the advert in the last question', work: exact(140, 0.12, { from: 22 }), wrongs: { 0.167: () => 1 - cdf(140, 0.12, 20) }, shows: [approxValue(140, 0.12, { lower: 21.5 }), round(1 - cdf(140, 0.12, 21) - approxValue(140, 0.12, { lower: 21.5 }), 3)] },
  // lesson 4
  { find: '{m:X sim B(19, 0.4)}', work: exact(19, 0.4, { to: 5 }), wrongs: { 0.3081: () => cdf(19, 0.4, 6), 0.0933: () => pmf(19, 0.4, 5) } },
  { find: '{m:Y sim N(41, 12.25)}', work: normalProb(41, 12.25, { lower: 37, upper: 45 }), wrongs: { 0.256: () => normalProb(41, 12.25 ** 2, { lower: 37, upper: 45 }).value } },
  { find: '{m:V sim N(26, 5.76)}', work: inverseNormal(26, 2.4, 0.75), wrongs: { 24.4: () => 26 + 2.4 * inversePhi(0.25) } },
  { find: 'A lock code is a whole number from 0 to 99', work: exactly(31 / 100), wrongs: { 0.3: () => 30 / 100, 0.3131: () => 31 / 99 } },
  // flip it
  { find: '{m:X sim B(n, 0.35)}', work: exactly(9.1 / 0.35), wrongs: { 14: () => 9.1 / 0.65, 3.185: () => 9.1 * 0.35 } },
  { find: 'uniform on the whole numbers from 3 to {m:k}', work: exactly(3 + 14 - 1), wrongs: { 17: () => 3 + 14 } },
  { find: 'The middle 95% of the masses run from 487 to 513 grams', work: { ...inverseNormal(0, 1, 0.975), value: 13 / inversePhi(0.975), routes: [13 / 1.96], parts: [inversePhi(0.975), 1.96, 13, 500, 0.975, 0.025] }, wrongs: { 6.5: () => 13 / 2, 13.3: () => 26 / 1.96 } },
  // when this model fails
  { find: 'A quiz team answers 8 bonus questions', work: { value: 4.4 / (8 * 0.45 * 0.55), routes: [], parts: [8 * 0.45 * 0.55] }, wrongs: { 0.45: () => (8 * 0.45 * 0.55) / 4.4, 1.98: () => 8 * 0.45 * 0.55 } },
  // mixed review
  { find: 'chosen at random from 11 to 40', work: exactly(9 / 30), wrongs: { 0.2667: () => 8 / 30 } },
  { find: '{m:X sim B(13, 0.55)}', work: exactly(pmf(13, 0.55, 8)), wrongs: { 0.7721: () => cdf(13, 0.55, 8) } },
  { find: '{m:Y sim N(118, 30.25)}', work: normalProb(118, 30.25, { upper: 110 }), wrongs: { 0.3957: () => normalProb(118, 30.25 ** 2, { upper: 110 }).value } },
  { find: '{m:X sim B(75, 0.36)}', work: approx(75, 0.36, { lower: 30.5 }), wrongs: { 0.2738: () => approxValue(75, 0.36, { lower: 29.5 }), 0.2352: () => approxValue(75, 0.36, { lower: 30 }) } },
  { find: 'A website has 2000 visitors in a day', work: exact(2000, 0.003, { to: 4 }), wrongs: { 0.2698: () => approxValue(2000, 0.003, { upper: 4.5 }), 0.1339: () => pmf(2000, 0.003, 4) }, shows: [0.003, 2000 * 0.003 * 0.997, round(cdf(2000, 0.003, 4) - approxValue(2000, 0.003, { upper: 4.5 }), 3)] },
  { find: '{m:Y sim N(64, 2.89)}', work: inverseNormal(64, 1.7, 0.05), wrongs: { 66.8: () => 64 + 1.7 * inversePhi(0.95) } },
  // exam style
  { find: 'Using {m:Y sim N(4.16, 1.23^2)}', work: inverseNormal(4.16, 1.23, 0.05), wrongs: { 6.18: () => 4.16 + 1.23 * inversePhi(0.95), 1.67: () => 4.16 + 1.23 ** 2 * inversePhi(0.05) } },
  { find: 'In how many of the 30 Decembers at Tiree', work: exactly(TIREE_DECEMBER_TMIN.sorted.filter((v) => v < 2.14).length), wrongs: { 28: () => TIREE_DECEMBER_TMIN.sorted.filter((v) => v > 2.14).length } },
  { find: 'at most 2 cracked eggs', work: exact(200, 0.02, { to: 2 }), wrongs: { 0.0894: () => cdf(200, 0.02, 1), 0.1458: () => pmf(200, 0.02, 2) } },
  { find: 'between 56 and 65 grams', work: normalProb(60, 9, { lower: 56, upper: 65 }), wrongs: { 0.0912: () => Phi((56 - 60) / 3), 0.382: () => normalProb(60, 81, { lower: 56, upper: 65 }).value } },
];

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question is in the table above, once (a new question cannot slip past these checks)', () => {
  const covered = TYPED.map((entry) => findQuestion(entry.find, taught));
  assert.equal(new Set(covered).size, TYPED.length, 'two table entries find the same question');
  assert.deepEqual(taught.filter((question) => !covered.includes(question)).map((question) => plain(question.text).slice(0, 80)), []);
});

test('every key is the answer worked out here, written to exactly the accuracy its question states', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.work.value;
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'none') { problems.push(`${entry.find}: the question does not say how accurately to answer`); continue; }
    const key = question.keys[0];
    if (accuracy.kind === 'exact' || accuracy.kind === 'whole') {
      if (Math.abs(Number(key) - truth) > 1e-9) problems.push(`${entry.find}: key ${key}, but the answer is ${truth}`);
      if (accuracy.kind === 'whole' && !Number.isInteger(Number(key))) problems.push(`${entry.find}: a whole-number answer is ${key}`);
      continue;
    }
    const expected = roundAs(truth, accuracy);
    if (Number(key) !== expected) problems.push(`${entry.find}: key ${key}, but ${truth} rounds to ${expected}`);
    const written = accuracy.kind === 'dp' ? decimalsIn(key) === accuracy.digits : significantDigits(key) === accuracy.digits;
    if (!written) problems.push(`${entry.find}: key ${key} is not written to ${accuracy.digits} ${accuracy.kind === 'dp' ? 'decimal places' : 'significant figures'}`);
    if (key.endsWith('0')) problems.push(`${entry.find}: key ${key} ends in 0, which a student would drop`);
    if (distanceFromBoundary(truth, accuracy) <= 1e-6) problems.push(`${entry.find}: ${truth} is within 1e-6 of a rounding boundary`);
  }
  assert.deepEqual(problems, []);
});

test('the table routes: each key lists exactly the calculator answer and every different table answer', () => {
  const problems = [];
  let differing = 0;
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'exact' || accuracy.kind === 'whole') {
      if (question.keys.length !== 1) problems.push(`${entry.find}: an exact answer has one key`);
      continue;
    }
    const wanted = [...new Set([entry.work.value, ...entry.work.routes].map((v) => roundAs(v, accuracy)))];
    if (wanted.length > 1) differing += 1;
    const onPage = question.keys.map(Number);
    if (JSON.stringify([...onPage].sort()) !== JSON.stringify([...wanted].sort())) problems.push(`${entry.find}: keys ${question.keys.join(' ; ')}, but the routes give ${wanted.join(' ; ')}`);
    if (onPage[0] !== wanted[0]) problems.push(`${entry.find}: the first key must be the calculator's answer, ${wanted[0]}`);
    if (wanted.length > 1 && !/both are accepted/.test(question.working)) problems.push(`${entry.find}: two keys, but the solution does not say both are accepted`);
    // every normal question has a table route; every binomial or uniform value has none
    if (entry.work.normal && entry.work.routes.length !== 1) problems.push(`${entry.find}: a normal question needs its table route`);
    if (!entry.work.normal && entry.work.routes.length !== 0 && !/middle 95%/.test(entry.find)) problems.push(`${entry.find}: an exact value has no table route`);
  }
  assert.deepEqual(problems, []);
  assert.ok(differing >= 6, `${differing} questions where the table route differs (so the check is not vacuous)`);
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
      if (!showsValue(wrong.value, slip())) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slip()}`);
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
  for (const question of typed) for (const key of question.keys) assert.match(key, /^\d+(?:\.\d+)?$/, key);
  // a rounded key refuses a value rounded to a different accuracy (close() is equality, not "about")
  const key = findQuestion('{m:X sim B(85, 0.4)}', typed).keys;
  assert.ok(matches('0.2192', key, 'value') && matches('0.2206', key, 'value'));
  assert.ok(!matches('0.219', key, 'value') && !matches('0.21920', key.map((k) => `${k}1`), 'value'));
  assert.ok(!matches('0.2202', key, 'value'), 'the exact value is not the approximation');
});

// ---------- every number in the hints, messages and solutions ----------

/** Numbers with three or more decimal places in some html: the probabilities and values a reader is shown. */
const longDecimalsIn = (html) => (decode(html).match(/\d+\.\d{3,}/g) ?? []);

test('every number to 3 or more decimal places in a typed question\'s text, hints, messages and solution is worked out here', () => {
  const unexplained = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const { value, routes, parts } = entry.work;
    const values = [value, ...routes, ...parts, ...(entry.shows ?? []), ...Object.values(entry.wrongs).map((slip) => slip())].flatMap((v) => [v, -v]);
    for (const shown of longDecimalsIn(`${question.text} ${question.working}`)) if (!values.some((v) => showsValue(shown, v))) unexplained.push(`${entry.find}: ${shown}`);
  }
  assert.deepEqual(unexplained, []);
});

test('every z-value a table route quotes is the z of its question, rounded to 2 decimal places', () => {
  const problems = [];
  let checked = 0;
  for (const entry of TYPED) {
    const { working } = findQuestion(entry.find, typed);
    const quoted = [...working.matchAll(/\{m:z=(?:[^{}=]*=)?(-?\d+\.\d\d)\}|rounded to (?:\{m:)?(-?\d+\.\d\d)\}? and (?:\{m:)?(-?\d+\.\d\d)/g)].flatMap((found) => found.slice(1).filter(Boolean));
    for (const z of quoted) {
      checked += 1;
      if (!entry.work.parts.some((part) => round(part, 2) === Number(z))) problems.push(`${entry.find}: z = ${z}`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 8, `${checked} z-values checked`);
});

test('every sum, difference and product the page writes out adds up, to the places it shows', () => {
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const sum = /(?:^|[^\d.*^a-z+-])((?:\d+\.\d+|\d+)(?:[-+](?:\d+\.\d+|\d+))+)$/.exec(sides[i]);
      const product = /(?:^|[^\d.*^+a-z-])((?:\d+(?:\.\d+)?)(?:\*\d+(?:\.\d+)?)+)$/.exec(sides[i]);
      const shown = /^(-?\d+(?:\.\d+)?)$/.exec(sides[i + 1])?.[1];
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
const bottle = normalProb(502, 2.25, { upper: 500 });
const both = approx(46, 0.35, { lower: 19.5 });
const faded3 = approx(72, 0.25, { upper: 14.5 });
const cables = inverseNormal(152, 8, 0.88);

// [a piece of the example, the numbers it may show, the answers its blanks expect (as written on the page)]
const EXAMPLES = [
  ['A school fair has a draw', [], []],
  ['An inspector tests 28 fuses', [cdf(28, 0.03, 1), pmf(28, 0.03, 0), pmf(28, 0.03, 1)], []],
  ['A machine fills jars of honey', [...bottle.parts, bottle.value, ...bottle.routes], []],
  ['the number of emails that arrive', [], []],
  ['A bag holds a very large number of beads', [cdf(60, 0.18, 7)], ['10.8', '49.2', String(round(cdf(60, 0.18, 7), 4))]],
  ['tmax_degC for the 30 Novembers at Oxford, 1991 to 2020. The mean', [], []],
  ['The table counts the last digits of all 360 values of rain_mm at Oxford', [], [String(360 / 10), String(36 - OXFORD_RAIN_DIGITS[0])]],
  ['first with a normal approximation and then exactly', [...both.parts, both.value, ...both.routes, cdf(46, 0.35, 19), 1 - cdf(46, 0.35, 19), 46 * 0.35 * 0.65], []],
  ['caught by a spam filter by mistake', [0.012, 0.005, cdf(250, 0.012, 1), 250 * 0.012 * 0.988, approxValue(250, 0.012, { upper: 1.5 })], []],
  ['{m:X sim B(72, 0.25)}', [...faded3.parts, faded3.value], [String(72 * 0.25), String(72 * 0.25 * 0.75), '14.5', [faded3.value, ...faded3.routes].map((v) => round(v, 4)).join(';')]],
  ['{m:X sim B(17, 0.45)}. Find', [cdf(17, 0.45, 8), 1 - cdf(17, 0.45, 8)], []],
  ['The lengths of cables cut by a machine', [...cables.parts, cables.value, ...cables.routes], []],
  ['{m:X sim B(22, 0.15)}', [cdf(22, 0.15, 5), cdf(22, 0.15, 1), cdf(22, 0.15, 5) - cdf(22, 0.15, 1)], ['1', String(round(cdf(22, 0.15, 5), 4)), String(round(cdf(22, 0.15, 5) - cdf(22, 0.15, 1), 4))]],
  ['{m:X sim B(30, 0.1)} could model', [], []],
  ['A distribution has four bars', [], []],
  ['uniform on the whole numbers from 7 to {m:k}', [3 / 16], [String(7 + 16 - 1), String(4 / 16), String(3 / 16)]],
];

test('every number shown in a worked or faded example is worked out here, and every blank expects the right value', () => {
  const unexplained = [];
  for (const [fragment, values, blanks] of EXAMPLES) {
    const block = findWorked(fragment);
    for (const shown of longDecimalsIn(block)) if (!values.some((value) => showsValue(shown, value) || showsValue(shown, -value))) unexplained.push(`${fragment}: ${shown}`);
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    assert.deepEqual(onPage, blanks, `${fragment}: blanks`);
  }
  assert.deepEqual(unexplained, []);
  // every worked example is in the table, so none is left unchecked
  const checked = EXAMPLES.map(([fragment]) => findWorked(fragment));
  assert.deepEqual(WORKED.filter((block) => !checked.includes(block)).map((block) => plain(block).slice(0, 80)), []);
  // the rounded answers the examples state
  for (const [value, shown] of [
    [cdf(28, 0.03, 1), '0.7953'], [bottle.value, '0.0912'], [bottle.routes[0], '0.0918'], [both.value, '0.1466'], [both.routes[0], '0.1469'],
    [1 - cdf(46, 0.35, 19), '0.1469'], [cdf(250, 0.012, 1), '0.1973'], [approxValue(250, 0.012, { upper: 1.5 }), '0.1918'], [1 - cdf(17, 0.45, 8), '0.3374'],
    [cables.value, '161.4'], [cables.routes[0], '161.4'], [cdf(60, 0.18, 7), '0.131234'],
  ]) {
    assert.ok(showsValue(shown, value), `${shown} is ${value}`);
    assert.ok(SOURCE.includes(shown), shown);
  }
  assert.ok(cdf(250, 0.012, 1) - approxValue(250, 0.012, { upper: 1.5 }) > 0.005, 'the poor approximation is out by more than 0.005');
  assert.equal(round(1 - cdf(140, 0.12, 21) - approxValue(140, 0.12, { lower: 21.5 }), 3), 0.002, 'the advert: out by about 0.002');
});

test('the numbers in the lesson text are right', () => {
  // lesson 1: B(12, 0.85) has mean 10.2, and the spinner's 0.2
  assert.equal(round(12 * 0.85, 9), 10.2);
  assert.equal(1 / 5, 0.2);
  // lesson 1's caption: 1.8 failures expected
  assert.equal(round(12 * 0.15, 9), 1.8);
  // the beads: 60 times 0.18 and 0.82
  assert.deepEqual([round(60 * 0.18, 9), round(60 * 0.82, 9)], [10.8, 49.2]);
  // lesson 2's glasses: p = 1.4 / 10 = 0.14, model variance 1.204, data about three times that
  assert.equal(round(1.4 / 10, 9), 0.14);
  assert.equal(round(10 * 0.14 * 0.86, 9), 1.204);
  assert.ok(Math.abs(3.6 / 1.204 - 3) < 0.02, 'about three times as much');
  // lesson 2's help desk: 40, 35, 20 and 5 hours with 0, 1, 2 and 3 missed calls
  const missed = [[0, 40], [1, 35], [2, 20], [3, 5]];
  const hours = missed.reduce((total, [, f]) => total + f, 0);
  const missedMean = missed.reduce((total, [x, f]) => total + x * f, 0) / hours;
  const missedSd = Math.sqrt(missed.reduce((total, [x, f]) => total + x * x * f, 0) / hours - missedMean ** 2);
  assert.deepEqual([hours, round(missedMean, 9), round(missedSd, 2)], [100, 0.9, 0.89]);
  assert.ok(Math.abs(missedMean / missedSd - 1) < 0.02, '0 is about one standard deviation below the mean');
  assert.equal(round(Phi(-missedMean / missedSd) * 100, 0), 16);
  assert.match(SOURCE, /none in 40 hours, 1 in 35, 2 in 20 and 3 in 5\. The mean is 0\.9 and the standard deviation 0\.89/);
  assert.equal(120 / 6, 20);
  // lesson 3: B(46, 0.35)
  assert.deepEqual([round(46 * 0.35, 9), round(46 * 0.65, 9), round(16.1 * 0.65, 9)], [16.1, 29.9, 10.465]);
  // lesson 4's check values, written truncated with an ellipsis
  assert.equal(pmf(5, 0.5, 2), 0.3125);
  assert.equal(cdf(5, 0.5, 2), 0.5);
  assert.ok(SOURCE.includes('gives 0.682689&hellip;') && String(Phi(1) - Phi(-1)).startsWith('0.682689'));
  assert.ok(SOURCE.includes('gives 1.644853&hellip;') && String(inversePhi(0.95)).startsWith('1.644853'));
  // flip it: B(30, 0.1) has mean 3; the faded uniform example
  assert.equal(round(30 * 0.1, 9), 3);
  assert.deepEqual([7 + 16 - 1, 4 / 16, 3 / 16], [22, 0.25, 0.1875]);
  // why it works: the square root of 5 is how many standard deviations
  assert.ok(Math.sqrt(5) > 2.2 && Math.sqrt(5) < 2.3);
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };
const passesRule = (n, p) => n * p > 5 && n * (1 - p) > 5;

test('the multiple-choice questions have the right option, and the facts they quote are true', () => {
  assert.match(rightOption('Which of these is a continuous random variable?'), /^The time a swimmer takes/);
  // lesson 1
  assert.match(rightOption('A fair coin is tossed 11 times'), /^Binomial, with 11 trials and probability 0\.5$/);
  assert.ok(pmf(11, 0.5, 0) < pmf(11, 0.5, 5) / 100, 'no heads is far less likely than 5 heads');
  assert.match(rightOption('the length of a cucumber'), /^Normal:/);
  assert.match(rightOption('takes the driving test until she passes'), /^None of the three/);
  // lesson 2
  assert.match(rightOption('the variance of the counts of orange sweets is 8.9'), /^It is a poor model/);
  assert.ok(Math.abs(8.9 / 3.542 - 2.5) < 0.02, 'about two and a half times');
  assert.match(rightOption('is the student&rsquo;s normal model reasonable'), /^No: over half the Marches had no frost/);
  assert.ok(zeroFrostMarches > 15, 'over half');
  assert.match(rightOption('for all 360 months at Tiree in the practice data set'), /^No: each even digit turns up 47 to 63 times, and each odd digit only 12 to 17 times$/);
  assert.equal(PRINTED_DICE_COUNTS.reduce((a, b) => a + b, 0), 300);
  assert.ok(PRINTED_DICE_COUNTS.every((count, i) => i === 0 || count > PRINTED_DICE_COUNTS[i - 1]), 'the counts rise steadily');
  assert.ok(PRINTED_DICE_COUNTS[5] > 2 * PRINTED_DICE_COUNTS[0], '6 more than twice as often as 1');
  assert.match(rightOption('A six-sided dice is made on a 3D printer'), /^No: the higher scores come up more and more often/);
  assert.match(rightOption('models that count by {m:B(12, p)}'), /^The probability is not the same for every month/);
  // lesson 3
  assert.ok(passesRule(90, 0.7) && !passesRule(250, 0.008));
  assert.deepEqual([round(90 * 0.7, 9), round(90 * 0.3, 9), round(250 * 0.008, 9)], [63, 27, 2]);
  assert.match(rightOption('In which of these situations is a normal approximation'), /^A question asks for a normal approximation to the number of 90 customers/);
  assert.match(rightOption('A building&rsquo;s lift breaks down'), /^Neither the binomial nor a normal approximation/);
  assert.equal(round(400 * 0.005, 9), 2);
  assert.match(rightOption('{m:X sim B(400, 0.005)}'), /^The binomial cumulative distribution function/);
  // lesson 4: the values the solutions quote
  assert.ok(findQuestion('{m:X sim B(16, 0.7)}', choices).working.includes(`It gives ${Number(pmf(16, 0.7, 11).toPrecision(3)).toFixed(3)} to 3 significant figures`));
  assert.equal(round(16 * 0.3, 9), 4.8);
  assert.match(rightOption('{m:X sim B(16, 0.7)}'), /^The binomial probability function, with x = 11, n = 16 and p = 0\.7$/);
  assert.ok(findQuestion('{m:Y sim N(85, 36)}', choices).working.includes(`It gives ${Number((85 + 6 * inversePhi(0.3)).toPrecision(3))} to 3 significant figures`));
  assert.match(rightOption('{m:Y sim N(85, 36)}'), /with area 0\.3,/);
  assert.match(rightOption('{m:Y sim N(30, 4)}'), /^0, because a single value has no area/);
  // flip it
  assert.match(rightOption('{m:X sim B(14, 0.5)}'), /^The number of boys among 14 babies/);
  assert.match(rightOption('{m:L sim N(170, 0.49)}'), /^The length, in millimetres, of a bolt/);
  assert.equal(round(Math.sqrt(0.49), 9), 0.7);
  const six = pmfTable(6, 0.5);
  assert.deepEqual(six.map((v) => round(v * 64, 9)), [1, 6, 15, 20, 15, 6, 1]);
  const lopsided = pmfTable(6, 0.3);
  assert.equal(lopsided.indexOf(Math.max(...lopsided)), 2, 'with p = 0.3 the tallest bar would be at 2');
  assert.match(rightOption('The chart shows a probability distribution on the whole numbers 0 to 6'), /^A binomial distribution with 6 trials and p = 0\.5$/);
  // when this model fails
  assert.match(rightOption('A caf&eacute; has 40 tables'), /^Large parties reserve several tables together/);
  assert.match(rightOption('the hour of the day, 0 to 23'), /^Sandwiches sell mostly around lunchtime/);
  // spot the mistake
  assert.match(rightOption('<b>Gil says:</b>'), /^A mean of 3\.5 fits many shapes/);
  assert.equal((1 + 6) / 2, 3.5, 'a dice showing only 1s and 6s, equally often, has mean 3.5');
  assert.equal(60 / 6, 10);
  assert.match(rightOption('<b>Hana says:</b>'), /^A mass is measured, so it is continuous/);
  assert.match(rightOption('<b>Ivo says:</b>'), /at most 11$/);
  assert.match(rightOption('<b>Jo says:</b>'), /^Only 4 failures are expected/);
  assert.ok(!passesRule(40, 0.9) && round(40 * 0.9, 9) === 36 && round(40 * 0.1, 9) === 4);
  assert.ok(cdf(40, 0.9, 40) - cdf(40, 0.9, 32) > 0.95, 'most of the probability is at 33 to 40');
  assert.match(rightOption('<b>Kit says:</b>'), /^A normal model with that mean and standard deviation puts about 7% of its area below 0 goals/);
  assert.equal(2.7 / 1.8, 1.5);
  assert.equal(round(Phi(-1.5) * 100, 0), 7);
  assert.match(rightOption('<b>Noor says:</b>'), /needs the cumulative function, with upper value 9$/);
  // mixed review
  assert.equal(round(2000 * 0.003, 9), 6);
});

// ---------- the figures ----------

test('every figure is drawn from its data, the page uses each one once, and the question figures do not give the answer', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['choosing-model-at-least', 'choosing-model-binomial', 'choosing-model-cable-tail', 'choosing-model-decision', 'choosing-model-flip-uniform', 'choosing-model-missed-calls', 'choosing-model-missed-calls-normal', 'choosing-model-normal', 'choosing-model-oxford-november', 'choosing-model-printed-dice', 'choosing-model-uniform', 'choosing-model-which-chart']);
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  const barsOf = (svg) => [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const descOf = (svg) => /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
  // the binomial charts, from n and p
  for (const [id, n, p, letter] of [['choosing-model-binomial', 12, 0.85, 'F'], ['choosing-model-which-chart', 6, 0.5, 'X'], ['choosing-model-at-least', 17, 0.45, 'X']]) {
    const svg = FIGURES[id]();
    const table = pmfTable(n, p);
    const bars = barsOf(svg);
    assert.equal(bars.length, n + 1, id);
    bars.forEach(([x, height]) => assert.ok(Math.abs(height - table[x]) < 1e-6, `${id} at ${x}`));
    table.forEach((height, x) => assert.ok(descOf(svg).includes(`P(${letter} = ${x}) is ${height.toFixed(4)}`), `${id}: the desc gives the bar at ${x}`));
  }
  // what the B(12, 0.85) description says: near zero up to 6, the two tallest at 11 then 10, a shorter bar at 12
  const flowers = pmfTable(12, 0.85);
  assert.ok(flowers.slice(0, 7).every((height) => height < 0.005));
  assert.deepEqual(flowers.map((height, x) => [x, height]).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([x]) => x), [11, 10]);
  assert.ok(flowers[12] < flowers[9] && flowers[12] / flowers[11] > 0.4 && flowers[12] / flowers[11] < 0.5, 'the bar at 12 is about half the bar at 11, a little shorter than the bar at 9');
  // P(X >= 9): exactly the bars 9 to 17 are hatched, and they add up to the worked example's answer
  const atLeast = FIGURES['choosing-model-at-least']();
  const hatched = [...atLeast.matchAll(/data-x="(\d+)" data-p="[\d.e-]+"[^>]*data-highlight="true"|data-highlight="true"[^>]*data-x="(\d+)"/g)].map((found) => Number(found[1] ?? found[2]));
  assert.deepEqual(hatched, AT_LEAST_NINE);
  assert.ok(Math.abs(AT_LEAST_NINE.reduce((total, x) => total + pmf(17, 0.45, x), 0) - (1 - cdf(17, 0.45, 8))) < 1e-12);
  // the uniform charts
  assert.deepEqual(barsOf(FIGURES['choosing-model-uniform']()), [[1, 0.2], [2, 0.2], [3, 0.2], [4, 0.2], [5, 0.2]]);
  assert.deepEqual(barsOf(FIGURES['choosing-model-flip-uniform']()), [[1, 0.25], [2, 0.25], [3, 0.25], [4, 0.25]]);
  // the normal curve
  assert.match(FIGURES['choosing-model-normal'](), /data-mu="38" data-sigma="2.5"/);
  for (const tick of [30.5, 33, 35.5, 38, 40.5, 43, 45.5]) assert.match(FIGURES['choosing-model-normal'](), new RegExp(`data-tick-x="${tick}"`));
  // the histogram: its classes and the frequencies its description lists
  const histogram = FIGURES['choosing-model-oxford-november']();
  const drawn = [...histogram.matchAll(/data-lo="([\d.]+)" data-hi="([\d.]+)" data-f="(\d+)"/g)].map((found) => found.slice(1).map(Number));
  assert.deepEqual(drawn, OXFORD_NOVEMBER_CLASSES);
  for (const [lo, hi, f] of OXFORD_NOVEMBER_CLASSES) assert.ok(descOf(histogram).includes(`${lo} to ${hi} degrees: ${f}`));
  // the printed dice: proportions of 300, with the counts in the description
  const dice = FIGURES['choosing-model-printed-dice']();
  barsOf(dice).forEach(([x, proportion]) => assert.ok(Math.abs(proportion - PRINTED_DICE_COUNTS[x - 1] / 300) < 1e-6));
  PRINTED_DICE_COUNTS.forEach((count, i) => assert.ok(descOf(dice).includes(`score ${i + 1}: ${count}`)));
  // the question figures give their data, never the answer
  for (const id of ['choosing-model-printed-dice', 'choosing-model-which-chart']) {
    const svg = FIGURES[id]();
    const words = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg);
    assert.doesNotMatch(`${words[1]} ${words[2]}`, /binomial|uniform|normal|fair|symmetr|bias|tail|rise|peak|0\.5\b|p = /i, id);
  }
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
      for (const option of options) if (/\{m:/.test(option.text)) problems.push(`${name}: maths in an option`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics distribution topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 55, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 30 && choices.length >= 25, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a model back to the situation', 'When this model fails', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]), ['1', '2', '3', '4']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?|Flip it[^<]*)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>(?:\d+\.|Flip it)[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 5, 'a check set after each lesson and the Flip it');
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6);
  const fails = SOURCE.split('<h2>When this model fails</h2>')[1].split('</section>')[0];
  assert.ok((fails.match(/<div class="q"/g) ?? []).length >= 3, 'questions on when the model fails');
  assert.match(fails, /<b>A context where it is wrong\.<\/b>/);
  // each of the three models is chosen by a worked example, and "none of the three" too
  for (const heading of ['Worked example: a draw from a list', 'Worked example: a count of successes', 'Worked example: a measured quantity', 'Worked example: none of the three']) assert.ok(SOURCE.includes(`<h3>${heading}</h3>`), heading);
  // the practice data set is used: at least five questions and a worked example, each linking or following a link to it
  assert.ok((SOURCE.match(/practice data set/g) ?? []).length >= 8);
});

test('the exam section: every part worth N marks has a mark scheme of N lines, and each total is the sum of its parts', () => {
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  assert.equal((exam.match(/<h3>Question \d+ \((\d+) marks\)<\/h3>/g) ?? []).length, 2);
  const parts = exam.split(/(?=<div class="q")/).slice(1);
  assert.equal(parts.length, 8);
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
  // the exam's comparison: 1.5 Decembers expected below the 5% point, and how rare 0.3 degrees is under the model
  assert.equal(30 * 0.05, 1.5);
  assert.equal(Number(Phi((0.3 - 4.16) / 1.23).toPrecision(2)), 0.00085);
  assert.ok(SOURCE.includes('{m:P(Y<0.3)=0.00085}'));
  assert.equal(round(200 * 0.02, 9), 4);
});

test('the page teaches calculator first, defines its notation before use, sources its board claims, and is plain ASCII', () => {
  // the board claims are the ones in docs/alevel-statistics-syllabus.md (section 4 and section 11)
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /\| `stats-choosing-model` \| Choosing a distribution \| Y2 \| `stats-normal-binomial` \| Choosing a suitable distribution for a context with reasons; recognising when a binomial or normal model may not be appropriate \[all\]/);
  assert.match(syllabus, /discrete uniform distribution \(Edexcel, MEI\)/);
  assert.match(SOURCE, /Every board asks you to choose a suitable distribution for a situation, with reasons, and to recognise when a binomial or normal model may not be appropriate\./);
  assert.match(SOURCE, /The discrete uniform distribution is named in the Edexcel and OCR MEI specifications\./);
  assert.match(SOURCE, /Check your own board&rsquo;s specification\./);
  // calculator first: one entry order, both input styles, check values, no make-specific names
  assert.match(SOURCE, /On this page their inputs are always listed in the same order/);
  assert.equal((SOURCE.match(/<b>A lower and an upper value\.<\/b>/g) ?? []).length, 1);
  assert.equal((SOURCE.match(/<b>An upper value only\.<\/b>/g) ?? []).length, 1);
  assert.match(SOURCE, /enter 0 as the lower value/);
  assert.match(SOURCE, /enter \{m:sigma\}, never the variance/i);
  assert.doesNotMatch(SOURCE, /Binomial PD|Binomial CD|normalcdf|invNorm|Casio|Texas|TI-/i);
  // the binomial cumulative function's inputs are always written in the stated order: upper value, then n, then p
  assert.match(SOURCE, /for the binomial cumulative distribution function, the lower value, the upper value, \{m:n\} and \{m:p\}/);
  assert.doesNotMatch(SOURCE, /\{m:p=[\d.]+\},? up to \d/);
  assert.ok((SOURCE.match(/upper value \d+, \{m:n=\d+\}, \{m:p=[\d.]+\}/g) ?? []).length >= 12);
  // uniform counts are rarely, not never, exactly equal (exactly 20 of each in 120 fair rolls has a tiny but real chance)
  assert.doesNotMatch(SOURCE, /(?<!almost )never exactly/);
  // notation and models are taught before a question uses them
  const firstQuestionAfter = (marker) => SOURCE.indexOf('<div class="q"', SOURCE.indexOf(marker));
  assert.ok(SOURCE.indexOf('To choose, ask three questions in order.') < firstQuestionAfter('<h2>Check your knowledge: uniform, binomial or normal?</h2>'));
  assert.ok(SOURCE.indexOf('Estimate {m:p} as the mean of the counts divided by {m:n}') < SOURCE.indexOf('Each of 150 bags holds 20 sweets'));
  assert.ok(SOURCE.indexOf('<td>binomial probability function</td>') < SOURCE.indexOf('{m:X sim B(16, 0.7)}. Which function'));
  assert.ok(SOURCE.indexOf('The column airfrost_days is the number of days of air frost') < SOURCE.indexOf('In how many of the 30 Marches at Tiree'));
  assert.ok(SOURCE.indexOf('In the practice data set, rain_mm is the total rainfall in a month') < SOURCE.indexOf('for all 360 months at Tiree'));
  // links: the course hub, the practice data set and anchors on this page only
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['data-set.html', 'index.html']);
  for (const [, anchor] of SOURCE.matchAll(/href="#([^"]+)"/g)) assert.match(anchor, /^s-(1-uniform-binomial-or-normal|why-it-works)$/);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(SOURCE, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('no binomial or normal distribution that an earlier distribution page sets is set again here', () => {
  const binomialPairs = (html) => new Set([...html.matchAll(/B\((\d+), ([\d.]+)\)/g)].map((found) => `${found[1]},${found[2]}`));
  const normalPairs = (html) => new Set([...html.matchAll(/N\(([\d.]+), ([\d.^]+)\)/g)].map((found) => `${found[1]},${found[2]}`));
  const earlier = ['binomial', 'normal', 'normal-binomial', 'discrete-distributions', 'hypothesis-binomial'].map((id) => readFileSync(join(PAGES, `${id}.html`), 'utf8')).join('\n');
  const hereB = binomialPairs(SOURCE);
  const hereN = normalPairs(SOURCE);
  assert.ok(hereB.size >= 25 && hereN.size >= 12, `${hereB.size} binomial and ${hereN.size} normal distributions`);
  assert.deepEqual([...hereB].filter((pair) => binomialPairs(earlier).has(pair)), []);
  assert.deepEqual([...hereN].filter((pair) => normalPairs(earlier).has(pair)), []);
});

test('the missed calls are the counts in the key idea, and the curve has their mean and standard deviation', () => {
  assert.ok(SOURCE.includes('none in 40 hours, 1 in 35, 2 in 20 and 3 in 5'));
  assert.deepEqual(MISSED_CALLS, [[0, 40], [1, 35], [2, 20], [3, 5]]);
  const drawn = [...FIGURES['choosing-model-missed-calls']().matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(drawn, [[0, 0.4], [1, 0.35], [2, 0.2], [3, 0.05]]);
  const [mean, sigma] = /data-mean="([\d.]+)" data-sigma="([\d.]+)"/.exec(FIGURES['choosing-model-missed-calls-normal']()).slice(1).map(Number);
  assert.equal(mean, 0.9);
  assert.ok(Math.abs(sigma - Math.sqrt(0.35 + 0.8 + 0.45 - 0.81)) < 1e-4);
  assert.equal(Math.round(100 * Phi(-mean / sigma)), 16);
});

test('the cable chart hatches the 12% above 161.4', () => {
  const svg = FIGURES['choosing-model-cable-tail']();
  assert.match(svg, /data-mu="152" data-sigma="8"/);
  assert.match(svg, /data-from="161\.4"/);
  assert.equal(Math.round(100 * (1 - Phi((161.4 - 152) / 8))), 12);
  assert.ok(svg.includes('>12%<') && svg.includes('>88%<'));
  const mean = /<line class="guide" x1="([\d.]+)"/.exec(svg)[1];
  assert.equal(Number(/ x="([\d.]+)"[^>]*>88%</.exec(svg)[1]), Number(mean), '88% stands across the mean, not on one side of it');
});

test('the decision chart asks the three questions of the key idea and has a way out', () => {
  const words = plain(FIGURES['choosing-model-decision']().replace(/<\/text>/g, ' '));
  for (const part of ['1. Measured, or separate values?', '2. A count of successes,', '3. Do the conditions hold?', 'binomial', 'uniform', 'normal', 'none of the three:']) assert.ok(words.includes(part), part);
});
