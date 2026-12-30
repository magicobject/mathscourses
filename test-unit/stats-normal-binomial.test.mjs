// Checks for the Statistics "The normal approximation to the binomial" page
// (src/pages/courses/a-level-statistics/normal-binomial.html) that a general test cannot make. It follows the pattern
// of test-unit/stats-binomial.test.mjs and the normal distribution page's test:
//  - every answer key, wrong-answer value, hint number, solution number and mark-scheme value is worked out again HERE,
//    from n and p, with this file's own binomial distribution (each probability multiplied up from the one before, and
//    checked against a sum of n choose x terms) and its own normal distribution (a series for erf, checked against
//    Simpson's rule on the curve), never from the page's figures or any shared helper;
//  - every key is written to exactly the accuracy its question states, never ends in a 0 that a student would drop,
//    and its unrounded value is not within 1e-6 of a rounding boundary;
//  - the table route is worked out too, for every normal probability: z rounded to 2 decimal places and a table of
//    P(Z < z) to 4 decimal places. Where it rounds to a different answer, the key lists it with ";" (and nothing else);
//    an exact binomial value has one key, from the calculator;
//  - every wrong-answer value is a named slip, and is not also a right answer;
//  - no distribution the binomial page sets is set again here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { AT_MOST_SEVEN, CORRECTION_ROWS, FIGURES } from '../src/book/stats/figures/normal-binomial.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const PAGES = join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics');
const SOURCE = readStatsPage(join(PAGES, 'normal-binomial.html'));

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
const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
/** A table of P(Z < z): z to 2 decimal places, the probability to 4. A negative z is read as 1 - P(Z < |z|). */
const tableP = (z) => { const zz = round(z, 2); return zz >= 0 ? round(Phi(zz), 4) : round(1 - round(Phi(-zz), 4), 4); };

test('the distribution code here is right: known values', () => {
  assert.ok(Math.abs(Phi(1.96) - 0.9750021048517795) < 1e-12);
  assert.ok(Math.abs(cdf(16, 0.5, 7) - 26333 / 65536) < 1e-15, 'B(16, 0.5) up to 7, counted by hand');
  assert.ok(Math.abs(cdf(500, 0.06, 500) - 1) < 1e-12, 'a whole distribution adds up to 1');
  assert.ok(Math.abs(pmf(150, 0.72, 100) - choose(150, 100) * 0.72 ** 100 * 0.28 ** 50) < 1e-12);
  assert.equal(tableP(1.25), 0.8944);
  assert.equal(tableP(-1.15), 0.1251);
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
  };
}
/** The normal approximation to B(n, p), over the corrected bounds given. */
const approx = (n, p, bounds) => normalProb(n * p, n * p * (1 - p), bounds);
const approxValue = (n, p, bounds) => approx(n, p, bounds).value;
/** The exact binomial P(from <= X <= to), from the cumulative function. */
function exact(n, p, { from = 0, to = n }) {
  const value = cdf(n, p, to) - cdf(n, p, from - 1);
  return { value, routes: [], parts: [cdf(n, p, to), cdf(n, p, from - 1), 1 - cdf(n, p, from - 1)], exactBinomial: true };
}
const exactly = (value) => ({ value, routes: [], parts: [] });

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', ldquo: '"', rdquo: '"', rsquo: "'", hellip: '...' };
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
const TYPED = [
  // warm-up and recap
  { find: '{m:W sim N(44, 12.25)}', work: normalProb(44, 12.25, { upper: 47 }), wrongs: { 0.5967: () => Phi(3 / 12.25), 0.1957: () => 1 - Phi(3 / 3.5) } },
  { find: '{m:X sim B(14, 0.3)}', work: exact(14, 0.3, { to: 3 }), wrongs: { 0.1943: () => pmf(14, 0.3, 3) } },
  { find: '{m:X sim B(55, 0.2)}', work: exactly(55 * 0.2), wrongs: { 44: () => 55 * 0.8 } },
  { find: 'the eight values 1, 0, 1, 1, 0, 1, 1, 1', work: exactly(0.75 - 0.75 ** 2), wrongs: { 0.75: () => 6 / 8, 0.2143: () => (6 * 0.25 ** 2 + 2 * 0.75 ** 2) / 7 }, shows: [0.75 ** 2] },
  { find: '{m:W sim N(50, 20.25)}', work: exactly((59 - 50) / Math.sqrt(20.25)), wrongs: { 0.4444: () => 9 / 20.25 } },
  // lesson 1
  { find: '{m:X sim B(90, 0.3)}', work: exactly(90 * 0.3 * 0.7), wrongs: { 27: () => 90 * 0.3, 0.21: () => 0.3 * 0.7, 63: () => 90 * 0.7 } },
  { find: '{m:X sim B(120, 0.45)}', work: exactly(Math.sqrt(120 * 0.45 * 0.55)), wrongs: { 29.7: () => 120 * 0.45 * 0.55 } },
  { find: '{m:X sim B(48, 0.75)}', work: exactly(Math.sqrt(48 * 0.75 * 0.25)), wrongs: { 9: () => 48 * 0.75 * 0.25, 36: () => 48 * 0.75 } },
  { find: 'A computer program picks 40 whole numbers', work: exactly(Math.sqrt(40 * 0.25 * 0.75)), wrongs: { 7.5: () => 40 * 0.25 * 0.75, 10: () => 40 * 0.25 } },
  { find: 'One trial is a success with probability 0.15', work: exactly(0.15 * 0.85), wrongs: { 0.15: () => 0.15, 0.0225: () => 0.15 ** 2 } },
  // lesson 2
  { find: '{m:X sim B(n, 0.08)}', work: exactly(Math.floor(5 / 0.08) + 1), wrongs: { 62: () => Math.floor(5 / 0.08) } },
  { find: '{m:X sim B(250, 0.3)} is approximated', work: exactly(250 * 0.3 * 0.7), wrongs: { 75: () => 250 * 0.3, 7.25: () => Math.sqrt(52.5) } },
  { find: '{m:X sim B(64, 0.55)} is approximated', work: exactly(64 * 0.55), wrongs: { 15.84: () => 64 * 0.55 * 0.45 } },
  // lesson 3
  { find: '{m:X sim B(80, 0.55)}', work: approx(80, 0.55, { upper: 48.5 }), wrongs: { 0.8157: () => approxValue(80, 0.55, { upper: 48 }), 0.7842: () => approxValue(80, 0.55, { upper: 47.5 }) } },
  { find: '{m:X sim B(150, 0.18)}', work: approx(150, 0.18, { lower: 31.5 }), wrongs: { 0.2285: () => approxValue(150, 0.18, { lower: 30.5 }), 0.8306: () => approxValue(150, 0.18, { upper: 31.5 }) } },
  { find: '{m:X sim B(120, 0.5)}', work: approx(120, 0.5, { lower: 62.5, upper: 63.5 }), wrongs: { 0: () => 0 } },
  { find: '{m:X sim B(200, 0.35)}', work: approx(200, 0.35, { lower: 64.5, upper: 75.5 }), wrongs: { 0.5415: () => approxValue(200, 0.35, { lower: 65, upper: 75 }), 0.4953: () => approxValue(200, 0.35, { lower: 65.5, upper: 74.5 }) } },
  { find: 'A printer prints a batch of 500 photos', work: approx(500, 0.06, { lower: 34.5 }), wrongs: { 0.1502: () => approxValue(500, 0.06, { lower: 35.5 }) } },
  // lesson 4
  { find: '{m:X sim B(90, 0.45)}', work: exact(90, 0.45, { to: 37 }), wrongs: { 0.2625: () => approxValue(90, 0.45, { upper: 37.5 }), 0.0646: () => pmf(90, 0.45, 37) }, shows: [90 * 0.45 * 0.55, approxValue(90, 0.45, { upper: 37.5 })] },
  { find: 'gives {m:P(X<=62)~=0.2059}', work: { value: Math.abs(approxValue(150, 0.45, { upper: 62.5 }) - cdf(150, 0.45, 62)), routes: [], parts: [cdf(150, 0.45, 62), approxValue(150, 0.45, { upper: 62.5 })] }, wrongs: { 0.2062: () => cdf(150, 0.45, 62), '-0.0003': () => approxValue(150, 0.45, { upper: 62.5 }) - cdf(150, 0.45, 62) } },
  { find: '{m:X sim B(130, 0.4)}', work: approx(130, 0.4, { lower: 57.5 }), wrongs: { 0.1223: () => approxValue(130, 0.4, { lower: 58.5 }), 0.1623: () => exact(130, 0.4, { from: 58 }).value }, shows: [exact(130, 0.4, { from: 58 }).value] },
  { find: '{m:X sim B(40, 0.5)}', work: exact(40, 0.5, { to: 17 }), wrongs: { 0.2146: () => approxValue(40, 0.5, { upper: 17.5 }), 0.1341: () => cdf(40, 0.5, 16) }, shows: [cdf(40, 0.5, 17) - approxValue(40, 0.5, { upper: 17.5 })] },
  // flip it
  { find: 'approximated by {m:N(48, 28.8)}', work: exactly(48 / (1 - 28.8 / 48)), wrongs: { 80: () => 48 / (28.8 / 48) } },
  { find: 'approximated by {m:N(45, 11.25)}', work: exactly(1 - 11.25 / 45), wrongs: { 0.25: () => 11.25 / 45 } },
  { find: '{m:P(X>=k)~=P(Y>61.5)}', work: exactly(61.5 + 0.5), wrongs: { 61: () => 61.5 - 0.5 } },
  { find: '{m:P(X<k)~=P(Y<17.5)}', work: exactly(17.5 + 0.5), wrongs: { 17: () => 17.5 - 0.5 } },
  { find: '{m:X sim B(50, p)}', work: exactly((1 - Math.sqrt(1 - 4 * 0.24)) / 2), wrongs: { 0.6: () => (1 + Math.sqrt(1 - 4 * 0.24)) / 2 } },
  // when this model fails
  { find: '{m:X sim B(40, 0.08)} is approximated', work: normalProb(3.2, 2.944, { upper: -0.5 }), wrongs: { 0.0311: () => normalProb(3.2, 2.944, { upper: 0 }).value } },
  // mixed review
  { find: '{m:X sim B(180, 0.25)}', work: exactly(Math.sqrt(180 * 0.25 * 0.75)), wrongs: { 33.75: () => 180 * 0.25 * 0.75 } },
  { find: '{m:X sim B(160, 0.6)}', work: approx(160, 0.6, { upper: 89.5 }), wrongs: { 0.1665: () => approxValue(160, 0.6, { upper: 90 }), 0.1874: () => approxValue(160, 0.6, { upper: 90.5 }) } },
  { find: '{m:X sim B(45, 0.55)}', work: exact(45, 0.55, { from: 28 }), wrongs: { 0.1302: () => 1 - cdf(45, 0.55, 28), 0.0754: () => pmf(45, 0.55, 28) } },
  { find: 'approximated by {m:N(99, 54.45)}', work: exactly(99 / (1 - 54.45 / 99)), wrongs: { 180: () => 99 / (54.45 / 99) } },
  { find: '{m:X sim B(n, 0.9)}', work: exactly(5 / 0.1 + 1), wrongs: { 50: () => 5 / 0.1, 6: () => Math.floor(5 / 0.9) + 1 } },
  // exam style
  { find: 'Find the mean and the variance of {m:G}', work: exactly([150 * 0.72, 150 * 0.72 * 0.28]), wrongs: { '108 and 42': () => [150 * 0.72, 150 * 0.28] } },
  { find: 'at least 100 of the 150 levels give a reward', work: approx(150, 0.72, { lower: 99.5 }), wrongs: { 0.9137: () => approxValue(150, 0.72, { lower: 100.5 }), 0.0611: () => approxValue(150, 0.72, { upper: 99.5 }) } },
  { find: 'the exact value of the probability in part (c)', work: exact(150, 0.72, { from: 100 }), wrongs: { 0.9121: () => 1 - cdf(150, 0.72, 100) }, shows: [approxValue(150, 0.72, { lower: 99.5 }) - exact(150, 0.72, { from: 100 }).value] },
  { find: 'from 80 to 90 of the calls inclusive', work: approx(240, 0.35, { lower: 79.5, upper: 90.5 }), wrongs: { 0.4975: () => approxValue(240, 0.35, { lower: 80, upper: 90 }), 0.4538: () => approxValue(240, 0.35, { lower: 80.5, upper: 89.5 }) } },
  { find: 'A second help line takes', work: exactly([1 - 39.9 / 57, 57 / (1 - 39.9 / 57)]), wrongs: { '0.7 and 81.43': () => [39.9 / 57, 57 / (39.9 / 57)] } },
];

const keyValues = (question) => question.keys.map((key) => (/ and /.test(key) ? key.split(' and ').map(Number) : Number(key)));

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
    if (Array.isArray(truth)) {
      if (accuracy.kind !== 'exact') problems.push(`${entry.find}: a pair of answers must be asked for exactly`);
      if (JSON.stringify(keyValues(question)[0]) !== JSON.stringify(truth.map((v) => round(v, 9)))) problems.push(`${entry.find}: key ${key}, but the answers are ${truth.join(' and ')}`);
      continue;
    }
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

test('the page says the two routes can differ in the last one or two decimal places, and that is true of every key', () => {
  assert.match(SOURCE, /the last one or two decimal places can differ/);
  const gaps = [];
  for (const question of typed) {
    if (question.keys.length !== 2) continue;
    const [calculator, table] = question.keys;
    gaps.push(Math.round(Math.abs(Number(calculator) - Number(table)) * 10 ** decimalsIn(calculator)));
  }
  assert.ok(gaps.length >= 10, `${gaps.length} questions with two routes`);
  assert.ok(gaps.every((gap) => gap >= 1 && gap < 100), `every gap is within the last two places: ${gaps.join(', ')}`);
  assert.ok(Math.max(...gaps) >= 10, 'some gap reaches the second-last place, so "the last place" alone would be wrong');
});

test('the table routes: each key lists exactly the calculator answer and every different table answer', () => {
  const problems = [];
  let differing = 0;
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'exact' || accuracy.kind === 'whole' || Array.isArray(entry.work.value)) {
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
  // every normal probability has a table route, and every exact binomial value has none
  for (const entry of TYPED) {
    const text = findQuestion(entry.find, typed).text;
    if (!['dp', 'sf'].includes(statedAccuracy(text).kind)) continue;
    if (entry.work.exactBinomial) assert.equal(entry.work.routes.length, 0, entry.find);
    else if (/Use a normal approximation|approximated by|P\(W/.test(text)) assert.equal(entry.work.routes.length, 1, entry.find);
  }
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
  const key = findQuestion('{m:X sim B(80, 0.55)}', typed).keys;
  assert.ok(matches('0.8441', key, 'value') && matches('0.8438', key, 'value'));
  assert.ok(!matches('0.844', key, 'value') && !matches('0.84406', key, 'value'));
  // the pairs are right in either order, and wrong with one value
  const pair = findQuestion('A second help line takes', typed).keys;
  assert.ok(matches('190 and 0.3', pair, 'value'));
  assert.ok(!matches('190', pair, 'value'));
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
    for (const shown of longDecimalsIn(`${question.text} ${question.working}`)) if (!values.some((v) => showsValue(shown, v))) unexplained.push(`${entry.find}: ${shown}`);
  }
  assert.deepEqual(unexplained, []);
});

test('every z-value a table route quotes is the z of its question, rounded to 2 decimal places', () => {
  const problems = [];
  let checked = 0;
  for (const entry of TYPED) {
    const { working } = findQuestion(entry.find, typed);
    const quoted = [...working.matchAll(/\{m:z=(-?\d+\.\d\d)\}|rounded to (?:\{m:)?(-?\d+\.\d\d)\}?(?: and (?:\{m:)?(-?\d+\.\d\d))?/g)].flatMap((found) => found.slice(1).filter(Boolean));
    for (const z of quoted) {
      checked += 1;
      if (!entry.work.parts.some((part) => round(part, 2) === Number(z))) problems.push(`${entry.find}: z = ${z}`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 10, `${checked} z-values checked`);
});

test('every sum, difference and product the page writes out adds up, to the places it shows', () => {
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const sum = /(?:^|[^\d.*^a-z])((?:\d+\.\d+|\d+)(?:[-+](?:\d+\.\d+|\d+))+)$/.exec(sides[i]);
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
  assert.ok(checked >= 50, `${checked} sums and products checked`);
});

// ---------- the worked and faded examples ----------
const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
const running = approx(60, 0.4, { upper: 20.5 });

// [a piece of the example, the numbers it may show, the answers its blanks expect (as written on the page)]
const EXAMPLES = [
  ['{m:X sim B(200, 0.05)}', [Math.sqrt(200 * 0.05 * 0.95)], []],
  ['Compare the variances of', [], []],
  ['{m:X sim B(75, 0.2)}.', [Math.sqrt(12)], ['15', '12', String(round(Math.sqrt(75 * 0.2 * 0.8), 2))]],
  ['{m:X sim B(80, 0.15)}. Is a normal', [], []],
  ['{m:X sim B(45, 0.92)}. Is a normal', [], []],
  ['{m:X sim B(150, 0.04)}', [], [String(150 * 0.04), String(150 * 0.96)]],
  ['Use a normal approximation to find {m:P(X<=20)}', [...running.parts, running.value, ...running.routes, (20.5 - 24) / Math.sqrt(14.4)], []],
  ['find an approximation for {m:P(X>28)}', [...approx(60, 0.4, { lower: 28.5 }).parts, ...approx(60, 0.4, { lower: 28.5 }).routes], []],
  ['find an approximation for {m:P(19<=X<27)}', [...approx(60, 0.4, { lower: 18.5, upper: 26.5 }).parts, ...approx(60, 0.4, { lower: 18.5, upper: 26.5 }).routes, approxValue(60, 0.4, { lower: 18.5, upper: 26.5 })], []],
  ['{m:X sim B(100, 0.35)} is approximated', [...approx(100, 0.35, { upper: 29.5 }).parts], ['29.5', [approx(100, 0.35, { upper: 29.5 }).value, ...approx(100, 0.35, { upper: 29.5 }).routes].map((v) => round(v, 4)).join(';')]],
  ['Compare the exact value of {m:P(X<=20)}', [cdf(60, 0.4, 20), running.value, approxValue(60, 0.4, { upper: 20 }), 0.1782 - 0.1786, 0.1459 - 0.1786], []],
  ['Compare the exact value of {m:P(X<=1)}', [cdf(40, 0.05, 1), Math.sqrt(1.9), approxValue(40, 0.05, { upper: 1.5 }), approxValue(40, 0.05, { upper: -0.5 }), 0.3584 - 0.3991], []],
  ['Compare the exact value of {m:P(X>=41)}', [cdf(70, 0.5, 40), 1 - cdf(70, 0.5, 40), Math.sqrt(17.5), ...approx(70, 0.5, { lower: 40.5 }).routes, approxValue(70, 0.5, { lower: 40.5 })], [String(round(1 - cdf(70, 0.5, 40), 4)), [approx(70, 0.5, { lower: 40.5 }).value, ...approx(70, 0.5, { lower: 40.5 }).routes].map((v) => round(v, 4)).join(';')]],
  ['approximated by {m:N(30, 21)}', [], []],
  ['approximated a binomial probability by {m:P(Y>44.5)}', [], []],
  ['approximated by {m:N(56, 16.8)}', [], [String(round(16.8 / 56, 9)), String(round(1 - 16.8 / 56, 9)), String(round(56 / (1 - 16.8 / 56), 9))]],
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
    [Math.sqrt(9.5), '3.08'], [running.value, '0.1782'], [running.routes[0], '0.1788'], [approxValue(60, 0.4, { lower: 28.5 }), '0.1178'],
    [approxValue(60, 0.4, { lower: 18.5, upper: 26.5 }), '0.6714'], [cdf(60, 0.4, 20), '0.1786'],
    [approx(60, 0.4, { lower: 28.5 }).routes[0], '0.1170'], [approx(60, 0.4, { lower: 18.5, upper: 26.5 }).routes[0], '0.6719'],
    [tableP(0.92), '0.8212'], [tableP((28.5 - 24) / Math.sqrt(14.4)), '0.8830'], [tableP(0.66), '0.7454'], [tableP(1.45), '0.9265'], [approxValue(60, 0.4, { upper: 20 }), '0.1459'],
    [cdf(40, 0.05, 1), '0.3991'], [approxValue(40, 0.05, { upper: 1.5 }), '0.3584'],
  ]) {
    assert.ok(showsValue(shown, value), `${shown} is ${value}`);
    assert.ok(SOURCE.includes(shown), shown);
  }
  // the differences the comparison examples print, from the rounded values they show
  assert.equal(round(0.1782 - 0.1786, 4), -0.0004);
  assert.equal(round(0.1459 - 0.1786, 4), -0.0327);
  assert.equal(round(0.3584 - 0.3991, 4), -0.0407);
  assert.ok(Math.abs(0.0327 / 0.0004 - 80) < 2, 'about 80 times closer');
  assert.ok(Math.abs(0.0407 / 0.0004 - 100) < 2, 'a hundred times the difference');
});

test('the numbers in the lesson text are right', () => {
  // lesson 1: B(60, 0.4) has variance 14.4 and standard deviation 3.79
  assert.equal(round(60 * 0.4 * 0.6, 9), 14.4);
  assert.equal(Number(Math.sqrt(14.4).toPrecision(3)), 3.79);
  // the 0/1 argument: mean p, mean of squares p, variance p(1 - p), and the recap's 0.75 times 0.25
  assert.equal(0.75 * 0.25, 0.1875);
  // lesson 2: B(16, 0.5) and B(16, 0.1)
  assert.equal(16 * 0.5 * 0.5, 4);
  assert.equal(round(16 * 0.1, 9), 1.6);
  // lesson 3's first example: P(X <= 7) for B(16, 0.5), exact and approximated with and without the correction
  assert.ok(SOURCE.includes('gives 0.401294') && showsValue('0.401294', approxValue(16, 0.5, { upper: 7.5 })));
  assert.ok(SOURCE.includes('is 0.401810') && showsValue('0.401810', cdf(16, 0.5, 7)));
  assert.ok(SOURCE.includes('{m:P(Y<7)=0.308538}') && showsValue('0.308538', approxValue(16, 0.5, { upper: 7 })));
  // lesson 4: the binomial check value and the exact running value
  assert.ok(SOURCE.includes('gives 0.178570') && showsValue('0.178570', cdf(60, 0.4, 20)));
  assert.ok(SOURCE.includes('out by about 0.0004') && round(Math.abs(running.value - cdf(60, 0.4, 20)), 4) === 0.0004);
  assert.ok(SOURCE.includes('working out 21 separate probabilities'), 'P(X <= 20) has 21 terms, 0 to 20');
  // lesson 1: p(1 - p) at three values, and the identity behind "largest at 0.5"
  assert.deepEqual([0.3 * 0.7, 0.5 * 0.5, 0.7 * 0.3].map((v) => round(v, 9)), [0.21, 0.25, 0.21]);
  for (const p of [0.1, 0.3, 0.5, 0.85]) assert.ok(Math.abs(p * (1 - p) - (0.25 - (p - 0.5) ** 2)) < 1e-12);
  // lesson 2: 11 trials are enough with p = 0.5, and 10 are not
  assert.ok(11 * 0.5 > 5 && !(10 * 0.5 > 5));
  // lesson 2, the failures side: B(45, 0.92)
  assert.equal(round(45 * 0.92, 9), 41.4);
  assert.equal(round(45 * 0.08, 9), 3.6);
  // flip it: p(1 - p) = 0.16 has the roots 0.2 and 0.8
  assert.equal(round(0.2 * 0.8, 9), 0.16);
  // when this model fails: the far tail of B(80, 0.15)
  assert.ok(SOURCE.includes('is 0.000494') && showsValue('0.000494', 1 - cdf(80, 0.15, 23)));
  assert.ok(SOURCE.includes('is 0.000159: about a third of it') && showsValue('0.000159', approxValue(80, 0.15, { lower: 23.5 })));
  assert.ok(Math.abs(approxValue(80, 0.15, { lower: 23.5 }) / (1 - cdf(80, 0.15, 23)) - 1 / 3) < 0.03);
  // why it works: the square root of 5
  assert.equal(round(Math.sqrt(5), 2), 2.24);
  // the rule's promise: with np > 5 and n(1 - p) > 5 the mean is more than sqrt(5) standard deviations from 0 and n
  for (const [n, p] of [[16, 0.5], [80, 0.15], [150, 0.04], [500, 0.06]]) {
    const sigma = Math.sqrt(n * p * (1 - p));
    assert.ok((n * p) / sigma > Math.sqrt(5) && (n - n * p) / sigma > Math.sqrt(5), `B(${n}, ${p})`);
  }
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };
const passesRule = (n, p) => n * p > 5 && n * (1 - p) > 5;

test('the multiple-choice questions have the right option, and the facts they quote are true', () => {
  assert.match(rightOption('Which of these is equal to {m:P(X>6)}?'), /at most 6$/);
  // the largest standard deviation: variances 25, 9 and 16
  assert.deepEqual([0.4, 0.7, 0.85].map((p) => round(100 * p * (1 - p), 9)), [24, 21, 12.75]);
  assert.deepEqual([24, 21, 12.75].map((v) => Number(Math.sqrt(v).toPrecision(3))), [4.9, 4.58, 3.57]);
  assert.match(rightOption('has the largest standard deviation?'), /p = 0\.4$/);
  // the error question: the approximation it quotes is the one worked out here
  assert.equal(round(approxValue(150, 0.45, { upper: 62.5 }), 4), 0.2059);
  assert.equal(round(round(cdf(150, 0.45, 62), 4) - 0.2059, 4), 0.0003);
  // which approximation is reasonable
  assert.ok(passesRule(70, 0.2) && !passesRule(200, 0.01) && !passesRule(25, 0.9));
  assert.match(rightOption('For which of these binomial distributions'), /^70 trials with p = 0\.2$/);
  // B(30, 0.85): 4.5 failures expected, mean 25.5 and variance 3.825
  assert.equal(round(30 * 0.15, 9), 4.5);
  assert.equal(round(30 * 0.85 * 0.15, 9), 3.825);
  assert.match(rightOption('{m:X sim B(30, 0.85)}'), /^Only 4\.5 failures are expected/);
  assert.match(rightOption('The chart shows a binomial distribution with 24 trials'), /^No: most of the probability is on the smallest counts/);
  const which = pmfTable(24, 0.1);
  assert.equal(which.indexOf(Math.max(...which)), 2, 'the tallest bar of B(24, 0.1) is at 2, as the solution says');
  // the continuity corrections
  assert.match(rightOption('approximates {m:P(X>=40)}'), /more than 39\.5$/);
  assert.match(rightOption('approximates {m:P(X<15)}'), /less than 14\.5$/);
  assert.match(rightOption('approximates {m:P(30<X<=40)}'), /between 30\.5 and 40\.5$/);
  assert.match(rightOption('gave {m:P(Y<52.5)}'), /at most 52$/);
  // the most accurate method, and the least accurate approximation (with the values its solution quotes)
  const cases = [[100, 0.03, 1], [400, 0.5, 190], [400, 0.3, 115]].map(([n, p, x]) => ({ exact: cdf(n, p, x), estimate: approxValue(n, p, { upper: x + 0.5 }) }));
  const errors = cases.map(({ exact: e, estimate }) => Math.abs(e - estimate));
  assert.equal(errors.indexOf(Math.max(...errors)), 0);
  const least = findQuestion('Which approximation is likely to be the least accurate?', choices);
  cases.forEach(({ exact: e, estimate }) => { assert.ok(least.working.includes(String(round(e, 4)).padEnd(6, '0'))); assert.ok(least.working.includes(String(round(estimate, 4)).padEnd(6, '0'))); });
  assert.match(rightOption('Which approximation is likely to be the least accurate?'), /^100 trials with p = 0\.03/);
  // when the model fails
  assert.match(rightOption('Some topics she knows well'), /not binomial to begin with$/);
  assert.equal(round(1000 * 0.003, 9), 3);
  assert.match(rightOption('scanner fails to read each item'), /^Only about 3 failed reads/);
  // spot the mistake, with the numbers each solution quotes
  assert.equal(round(110 * 0.6 * 0.4, 9), 26.4);
  assert.equal(round(110 * 0.4, 9), 44);
  assert.equal(round(110 * 0.6, 9), 66);
  assert.match(rightOption('<b>Ana says:</b>'), /which is 26\.4$/);
  assert.match(rightOption('<b>Ben says:</b>'), /less than 72\.5$/);
  assert.match(rightOption('<b>Cal says:</b>'), /more than 33\.5$/);
  assert.equal(round(100 * 0.42 * 0.58, 9), 24.36);
  const dee = findQuestion('<b>Dee says:</b>', choices);
  assert.ok(dee.working.includes(`about ${round(normalProb(42, 24.36, { lower: 45.5, upper: 46.5 }).value, 4)}`), 'Dee: the interval probability');
  assert.match(rightOption('<b>Dee says:</b>'), /between 45\.5 and 46\.5$/);
  assert.equal(round(25 * 0.96 * 0.04, 9), 0.96);
  assert.equal(round(25 * 0.96, 9), 24);
  assert.match(rightOption('<b>Eli says:</b>'), /^Only 1 failure is expected/);
  assert.equal(round(60 * 0.35 * 0.65, 9), 13.65);
  assert.equal(round(Math.sqrt(13.65), 4), 3.6946);
  assert.ok(13.65 / Math.sqrt(13.65) > 3.5 && 13.65 / Math.sqrt(13.65) < 4, 'almost four times too wide');
  assert.match(rightOption('<b>Fay says:</b>'), /3\.6946$/);
});

// ---------- the figures ----------

test('every figure is drawn from the n and p it names, and the page uses each one once', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['normal-binomial-at-most-bars', 'normal-binomial-at-most-blocks', 'normal-binomial-at-most-curve', 'normal-binomial-correction-strips', 'normal-binomial-fifty-half', 'normal-binomial-fifty-nine-tenths', 'normal-binomial-flip-boundary', 'normal-binomial-left-tail', 'normal-binomial-more-than-28', 'normal-binomial-poor', 'normal-binomial-skewed', 'normal-binomial-skewed-curve', 'normal-binomial-symmetric', 'normal-binomial-symmetric-curve', 'normal-binomial-which-fit']);
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  for (const [id, n, p] of [['normal-binomial-fifty-half', 50, 0.5], ['normal-binomial-fifty-nine-tenths', 50, 0.9], ['normal-binomial-left-tail', 45, 0.92], ['normal-binomial-symmetric', 16, 0.5], ['normal-binomial-skewed', 16, 0.1], ['normal-binomial-at-most-bars', 16, 0.5], ['normal-binomial-at-most-blocks', 16, 0.5], ['normal-binomial-which-fit', 24, 0.1]]) {
    const svg = FIGURES[id]();
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
    const table = pmfTable(n, p);
    assert.equal(bars.length, n + 1, id);
    bars.forEach(([x, height]) => assert.ok(Math.abs(height - table[x]) < 1e-6, `${id} at ${x}`));
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    table.forEach((height, x) => assert.ok(desc.includes(`P(X = ${x}) is ${height.toFixed(4)}`), `${id}: the desc gives the bar at ${x}`));
  }
  // the highlighted bars are exactly 0 to 7, the bars of P(X <= 7)
  const highlighted = [...FIGURES['normal-binomial-at-most-bars']().matchAll(/data-highlight="true" data-x="(\d+)"/g)].map((found) => Number(found[1]));
  assert.deepEqual(highlighted, AT_MOST_SEVEN);
  assert.deepEqual(AT_MOST_SEVEN, [0, 1, 2, 3, 4, 5, 6, 7]);
  // the curve is N(8, 4) with the area to the left of 7.5 hatched
  const curve = FIGURES['normal-binomial-at-most-curve']();
  assert.match(curve, /data-mu="8" data-sigma="2"/);
  assert.match(curve, /class="shaded-region" data-from="-0.5" data-to="7.5"/);
  // the blocks touch, are 1 unit wide, share one scale in both pictures, and the bold line is the edge between 7 and 8
  const blocksOf = (id) => [...FIGURES[id]().matchAll(/data-x="(\d+)" data-p="([\d.e-]+)" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
  const blocks = blocksOf('normal-binomial-at-most-blocks');
  assert.equal(blocks.length, 17);
  assert.deepEqual(blocksOf('normal-binomial-at-most-curve'), blocks);
  for (let i = 1; i < blocks.length; i += 1) assert.ok(Math.abs(blocks[i - 1][2] + blocks[i - 1][3] - blocks[i][2]) < 0.02, `block ${i} touches the one before`);
  for (const id of ['normal-binomial-at-most-blocks', 'normal-binomial-at-most-curve']) {
    const line = Number(/data-edge="7.5"><line [^>]*x1="([\d.]+)"/.exec(FIGURES[id]())[1]);
    assert.ok(Math.abs(line - blocks[8][2]) < 0.02, `${id}: the line is where the block for 8 begins`);
  }
  assert.deepEqual([...FIGURES['normal-binomial-at-most-blocks']().matchAll(/data-highlight="true" data-x="(\d+)"/g)].map((found) => Number(found[1])), AT_MOST_SEVEN);
  // the descriptions say what is true: the symmetric chart peaks at 8; the skewed one at 1, then 2, then 0
  const sym = pmfTable(16, 0.5);
  assert.equal(sym.indexOf(Math.max(...sym)), 8);
  assert.ok(sym.every((height, x) => Math.abs(height - sym[16 - x]) < 1e-15));
  const skew = pmfTable(16, 0.1);
  const order = skew.map((height, x) => [x, height]).sort((a, b) => b[1] - a[1]).map(([x]) => x);
  assert.deepEqual(order.slice(0, 3), [1, 2, 0]);
  assert.ok(skew.slice(6).every((height) => height < 0.005), 'almost zero from 6 on');
  // the question figure gives its data, never its shape or its p
  const fit = FIGURES['normal-binomial-which-fit']();
  const words = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(fit);
  assert.doesNotMatch(`${words[1]} ${words[2]}`, /skew|tail|symmetr|peak|pile|normal|0\.1\b|probability 0/i);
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
  assert.ok(typed.length >= 35 && choices.length >= 18, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the normal model back to the binomial', 'When this model fails', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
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
  // every kind of inequality in the continuity-correction table is used by an example or a question
  const lesson3On = SOURCE.split('<h2>3. The continuity correction</h2>')[1];
  for (const used of ['{m:P(X<=20)}', '{m:P(X<30)}', '{m:P(X>=40)}', '{m:P(X>28)}', '{m:P(X=63)}', '{m:P(65<=X<=75)}']) assert.ok(lesson3On.includes(used), used);
});

test('the exam section: every part worth N marks has a mark scheme of N lines, and each total is the sum of its parts', () => {
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  assert.equal((exam.match(/<h3>Question \d+ \((\d+) marks\)<\/h3>/g) ?? []).length, 2);
  const parts = exam.split(/(?=<div class="q")/).slice(1);
  assert.equal(parts.length, 7);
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
  // question 2(b): the mark scheme's n is the key's n, and no earlier n is left
  assert.match(exam, /<li><b>A1<\/b> for \{m:n=190\}<\/li>/);
  assert.doesNotMatch(exam, /160/);
  // question 2(c): the first hint takes the approximation from part (a) and the exact value from the question
  assert.match(exam, /<li>Take your approximation from part \(a\), and the exact value from the question\.<\/li>/);
  assert.doesNotMatch(exam, /exact value from your answer to part \(a\)/);
  // question 2(c): the exact value it quotes, and the differences and checks its mark scheme gives
  assert.equal(round(cdf(240, 0.35, 90) - cdf(240, 0.35, 79), 4), 0.5382);
  assert.equal(round(0.5392 - 0.5382, 4), 0.001);
  assert.equal(round(0.5397 - 0.5382, 4), 0.0015);
  assert.ok(Math.abs(approxValue(240, 0.35, { lower: 79.5, upper: 90.5 }) - (cdf(240, 0.35, 90) - cdf(240, 0.35, 79)) - 0.001) < 0.0001);
  assert.equal(round(240 * 0.35, 9), 84);
  assert.equal(round(240 * 0.65, 9), 156);
  // the exam's comparison: the approximation in (c) is out by about 0.002
  assert.equal(round(approxValue(150, 0.72, { lower: 99.5 }) - exact(150, 0.72, { from: 100 }).value, 3), 0.002);
});

test('the page teaches calculator first, defines its notation before use, sources its board claims, and is plain ASCII', () => {
  // the board claims are the ones in docs/alevel-statistics-syllabus.md section 11
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /\| Normal approximation, continuity correction \| DfE wording only \| Yes, continuity correction expected; A-level \(4\.2\) \| Recognise only; no calculations \(2\.04h\) \| Understand how and why \|/);
  assert.match(syllabus, /\| Binomial mean np, variance np\(1 − p\) \| Both in the formulae booklet \|/);
  assert.match(SOURCE, /Edexcel expects you to use the approximation, with the continuity correction/);
  assert.match(SOURCE, /OCR A asks you to recognise when the approximation is used, with no calculations/);
  assert.match(SOURCE, /OCR MEI asks you to understand how and why it is used/);
  assert.match(SOURCE, /is in AQA&rsquo;s formulae booklet/);
  assert.match(SOURCE, /Check your own board&rsquo;s specification/);
  // calculator first: both functions, both input styles, one entry order, check values
  assert.match(SOURCE, /always listed in the same order: the lower value, the upper value, the standard deviation \{m:sigma\} and the mean \{m:mu\}/);
  assert.match(SOURCE, /its inputs are listed as: the lower value \(if your calculator asks for one\), the upper value, the number of trials \{m:n\} and the probability \{m:p\}/);
  assert.equal((SOURCE.match(/<b>A lower and an upper value\.<\/b>/g) ?? []).length, 2);
  assert.equal((SOURCE.match(/<b>An upper value only\.<\/b>/g) ?? []).length, 2);
  assert.match(SOURCE, /Enter 0 as the lower value/);
  assert.match(SOURCE, /enter \{m:sigma\}, never the variance/);
  // notation: the variance, the approximation and the continuity correction are taught before a question uses them
  const firstQuestionAfter = (marker) => SOURCE.indexOf('<div class="q"', SOURCE.indexOf(marker));
  assert.ok(SOURCE.indexOf('the variance is {m:sigma^2=np(1-p)}') < SOURCE.indexOf('Find the variance of {m:X}, exactly'));
  assert.ok(SOURCE.indexOf('{m:Y sim N(np, np(1-p))}') < SOURCE.indexOf('<p class="qtext">{m:X sim B(250, 0.3)} is approximated by {m:Y sim N(mu, sigma^2)}'));
  assert.ok(SOURCE.indexOf('is called a <em>continuity correction</em>') < firstQuestionAfter('<h2>Check your knowledge: the continuity correction</h2>'));
  // links: the course hub and anchors on this page only (no other page is linked by address)
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['binomial.html', 'index.html', 'normal.html']);
  for (const [, anchor] of SOURCE.matchAll(/href="#([^"]+)"/g)) assert.match(anchor, /^s-(1-the-variance-of-a-binomial-distributio|why-it-works)$/);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(SOURCE, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('no distribution the binomial page sets is set again here', () => {
  const pairsIn = (html) => new Set([...html.matchAll(/B\((\d+), ([\d.]+)\)/g)].map((found) => `${found[1]},${found[2]}`));
  const binomialPage = pairsIn(readFileSync(join(PAGES, 'binomial.html'), 'utf8'));
  const here = pairsIn(SOURCE);
  assert.ok(here.size >= 40, `${here.size} distributions`);
  assert.deepEqual([...here].filter((pair) => binomialPage.has(pair)), []);
});

test('the curves over the bars have the mean and variance of the binomial they are drawn over', () => {
  for (const [id, n, p, last] of [['normal-binomial-symmetric-curve', 16, 0.5, 16], ['normal-binomial-skewed-curve', 16, 0.1, 8], ['normal-binomial-poor', 40, 0.05, 8]]) {
    const svg = FIGURES[id]();
    const [mu, sigma] = /data-mu="([\d.]+)" data-sigma="([\d.]+)"/.exec(svg).slice(1).map(Number);
    assert.ok(Math.abs(mu - n * p) < 1e-6 && Math.abs(sigma ** 2 - n * p * (1 - p)) < 1e-5, id);
    const ways = (x) => { let total = 1; for (let i = 1; i <= x; i += 1) total = (total * (n - x + i)) / i; return total; };
    const height = (x) => ways(x) * p ** x * (1 - p) ** (n - x);
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
    assert.deepEqual(bars.map(([x]) => x), Array.from({ length: last + 1 }, (_, x) => x), id);
    for (const [x, drawn] of bars) assert.ok(Math.abs(drawn - height(x)) < 1e-6, `${id} at ${x}`);
    for (let x = last + 1; x <= n; x += 1) assert.ok(height(x) < 0.001, `${id}: ${x} is too short to see`);
  }
  assert.match(FIGURES['normal-binomial-skewed-curve'](), /data-to="0"/);
  assert.match(FIGURES['normal-binomial-poor'](), /data-to="-0.5"/);
});

test('each correction strip hatches exactly the whole numbers its wording wants, up to the boundary', () => {
  const [a, b] = [10, 12];
  const wants = { 'at most a': (x) => x <= a, 'less than a': (x) => x < a, 'at least a': (x) => x >= a, 'more than a': (x) => x > a, 'exactly a': (x) => x === a, 'from a to b': (x) => x >= a && x <= b };
  const value = (name) => { const [, letter, sign, step] = /^([ab])(?: ([+\u2212]) ([\d.]+))?$/.exec(name); return (letter === 'a' ? a : b) + (sign === '+' ? 1 : -1) * Number(step ?? 0); };
  assert.deepEqual(CORRECTION_ROWS.map((row) => row.name), Object.keys(wants));
  for (const { name, blocks, wanted, edges } of CORRECTION_ROWS) {
    const numbers = blocks.map((block) => (block === '\u2026' ? 11 : value(block)));
    assert.deepEqual(numbers, Array.from({ length: 5 }, (_, i) => numbers[0] + i), name);
    assert.deepEqual(wanted, numbers.flatMap((x, i) => (wants[name](x) ? [i] : [])), name);
    for (const { before, name: edge } of edges) {
      assert.equal(value(edge), numbers[before] - 0.5, `${name}: ${edge}`);
      assert.notEqual(wanted.includes(before - 1), wanted.includes(before), `${name}: the boundary is where the hatching stops`);
    }
  }
});

test('the curves that do not fit miss their bars where the descriptions say they do', () => {
  const read = (id) => {
    const svg = FIGURES[id]();
    const [mu, sigma] = /data-mu="([\d.]+)" data-sigma="([\d.]+)"/.exec(svg).slice(1).map(Number);
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => Number(found[2]));
    return { bars, curve: (y) => Math.exp(-(((y - mu) / sigma) ** 2) / 2) / (sigma * Math.sqrt(2 * Math.PI)) };
  };
  const skewed = read('normal-binomial-skewed-curve');
  assert.ok(skewed.curve(0) < 0.8 * skewed.bars[0] && skewed.curve(3) > skewed.bars[3]);
  const poor = read('normal-binomial-poor');
  assert.ok(poor.curve(0) < poor.bars[0] && poor.curve(1) < poor.bars[1]);
});

test('the two charts of 50 trials share both scales, and each is almost zero where its description says', () => {
  const ticks = (id, axis) => [...FIGURES[id]().matchAll(new RegExp(`data-tick-${axis}="([\\d.]+)"[^>]* ${axis}="([\\d.]+)"`, 'g'))].map((found) => [found[1], found[2]]);
  for (const axis of ['x', 'y']) {
    assert.ok(ticks('normal-binomial-fifty-half', axis).length >= 4);
    assert.deepEqual(ticks('normal-binomial-fifty-half', axis), ticks('normal-binomial-fifty-nine-tenths', axis));
  }
  for (const [id, n, p] of [['normal-binomial-fifty-half', 50, 0.5], ['normal-binomial-fifty-nine-tenths', 50, 0.9], ['normal-binomial-left-tail', 45, 0.92]]) {
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(FIGURES[id]())[1];
    const mode = Number(/tallest bar is at x = (\d+)/.exec(desc)[1]);
    const from = Number(/almost zero below (\d+)/.exec(desc)[1]);
    const to = Number(/ and above (\d+)/.exec(desc)?.[1] ?? n);
    const table = pmfTable(n, p);
    assert.equal(table.indexOf(Math.max(...table)), mode);
    table.forEach((height, x) => assert.ok(x >= from && x <= to || height < 0.002, `B(${n}, ${p}) at ${x}`));
  }
});
