// Checks for the Statistics "Testing a normal mean" page (src/pages/courses/a-level-statistics/hypothesis-normal.html)
// that a general test cannot make:
//  - every answer key, wrong-answer value, hint number, solution number and mark-scheme value is worked out again HERE,
//    from the mean, the standard deviation and the sample size, with this file's own normal distribution (the cdf two
//    ways, checked against each other: a series for erf and Simpson's rule on the curve; the inverse by bisection,
//    checked against the cdf), never from the page's figures or any shared helper;
//  - every key is written to exactly the accuracy its question states, never ends in a 0 that a student would drop,
//    and its unrounded value is not within 1e-6 of a rounding boundary;
//  - the table route is worked out too: a probability from z rounded to 2 decimal places and a table of P(Z < z) to 4
//    decimal places, and a critical value, sample size or standard deviation from a critical value of z read as 1.64,
//    1.645 or 1.6449 (a table of percentage points). Where a route gives a different answer, the key lists it with ";";
//  - every critical value the page prints (in the lessons, the questions and the figures) is the inverse normal's;
//  - every wrong-answer value is a named slip, and is not also a right answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, CARTONS, ONE_TAIL_CRITICAL, TWO_TAIL_CRITICALS, WHICH_LEVEL } from '../src/book/stats/figures/hypothesis-normal.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'hypothesis-normal.html'));

// ---------- this file's own normal distribution ----------

/** erf by its Maclaurin series, summed until the terms vanish (fine for |x| below 6). */
function erfBySeries(x) {
  let sum = 0;
  let term = x;
  for (let k = 0; k < 500; k += 1) {
    sum += term / (2 * k + 1);
    term *= (-x * x) / (k + 1);
    if (Math.abs(term) < 1e-18) break;
  }
  return (2 / Math.sqrt(Math.PI)) * sum;
}
/** P(Z < z) by Simpson's rule on the standard normal curve from 0 to z: a second, separate method. */
function areaBySimpson(z) {
  const curve = (t) => Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI);
  const strips = 4000;
  const width = z / strips;
  let total = curve(0) + curve(z);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * curve(i * width);
  return 0.5 + (width / 3) * total;
}
/** P(Z < z), the two methods checked against each other on every call. */
function Phi(z) {
  if (Math.abs(z) >= 8) return z > 0 ? 1 : 0;
  const value = 0.5 * (1 + erfBySeries(z / Math.SQRT2));
  assert.ok(Math.abs(value - areaBySimpson(z)) < 1e-10, `the two methods disagree at z = ${z}`);
  return value;
}
/** The z with P(Z < z) = area, by halving an interval; checked by putting it back into Phi. */
function zFor(area) {
  let [low, high] = [-8, 8];
  for (let i = 0; i < 100; i += 1) {
    const middle = (low + high) / 2;
    if (Phi(middle) < area) low = middle; else high = middle;
  }
  const z = (low + high) / 2;
  assert.ok(Math.abs(Phi(z) - area) < 1e-12);
  return z;
}

const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
/** A table of P(Z < z): z to 2 decimal places, the probability to 4. A negative z is read as 1 - P(Z < |z|). */
const tableP = (z) => { const zz = round(z, 2); return zz >= 0 ? round(Phi(zz), 4) : round(1 - round(Phi(-zz), 4), 4); };
/** A critical value of z as a table of percentage points may print it: 2, 3 or 4 decimal places. */
const tableZs = (z) => [round(z, 2), round(z, 3), round(z, 4)];

test('the normal code here is right: known values, symmetry and the inverse', () => {
  assert.equal(Phi(0), 0.5);
  assert.ok(Math.abs(Phi(1.96) - 0.9750021048517795) < 1e-12);
  assert.ok(Math.abs(Phi(-1.85) + Phi(1.85) - 1) < 1e-14);
  assert.ok(Math.abs(zFor(0.95) - 1.6448536269514722) < 1e-9);
  assert.ok(Math.abs(zFor(0.995) - 2.5758293035489004) < 1e-9);
  assert.equal(tableP(1.66), 0.9515);
  assert.equal(tableP(-1.57), 0.0582);
});

// ---------- what a question asks for ----------
// Each returns { value, routes, parts }: the calculator's answer, the table routes, and in-between numbers a hint or
// solution may show.

/** The sample mean ~ N(mu, sd^2), where sd is ALREADY sigma / sqrt(n): P(lower < mean < upper). */
function prob(mu, sd, { lower = -Infinity, upper = Infinity }) {
  const z = (x) => (x - mu) / sd;
  const calc = (x) => (x === Infinity ? 1 : x === -Infinity ? 0 : Phi(z(x)));
  const table = (x) => (x === Infinity ? 1 : x === -Infinity ? 0 : tableP(z(x)));
  const ends = [lower, upper].filter(Number.isFinite);
  return {
    value: calc(upper) - calc(lower),
    routes: [table(upper) - table(lower)],
    parts: [sd, ...ends.flatMap((x) => [z(x), x - mu, calc(x), 1 - calc(x), table(x), 1 - table(x)])],
  };
}
/** The critical value with `area` to its left, for a sample mean ~ N(mu, sd^2); the table routes use z rounded. */
function crit(mu, sd, area) {
  const z = zFor(area);
  return { value: mu + z * sd, routes: tableZs(z).map((zz) => mu + zz * sd), parts: [sd, z, z * sd] };
}
/** The smallest n with |difference| >= z sigma / sqrt(n): the unrounded n, rounded up. */
function sampleSize(area, sigma, difference) {
  const z = zFor(area);
  const unrounded = (zz) => ((zz * sigma) / difference) ** 2;
  return { value: Math.ceil(unrounded(z)), routes: tableZs(z).map((zz) => Math.ceil(unrounded(zz))), parts: [z, unrounded(z), Math.sqrt(unrounded(z)), ...tableZs(z).map(unrounded)], unrounded: [unrounded(z), ...tableZs(z).map(unrounded)] };
}
const exactly = (value) => ({ value, routes: [], parts: [] });
const both = (lowerPart, upperPart) => ({ value: [lowerPart.value, upperPart.value], routes: lowerPart.routes.map((r, i) => [r, upperPart.routes[i]]), parts: [...lowerPart.parts, ...upperPart.parts] });
const sdOfMean = (sigma, n) => sigma / Math.sqrt(n);

// ---------- reading the page ----------
const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', macr: '', hellip: '...' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole).replace(/&#x([0-9a-f]+);/gi, (whole, hex) => (hex.toLowerCase() === '2212' ? '-' : String.fromCodePoint(parseInt(hex, 16))));
const plain = (text) => decode(text.replace(/<\/?[a-z][^>]*>/gi, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>/)[0];
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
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
  if (/as a whole number|Give a whole number/.test(questionText)) return { kind: 'whole' };
  if (/exactly/.test(questionText)) return { kind: 'exact' };
  return { kind: 'none' };
}
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
const significantDigits = (text) => text.replace('-', '').replace('.', '').replace(/^0+/, '').length;
const roundAs = (value, accuracy) => (accuracy.kind === 'dp' ? round(value, accuracy.digits) : accuracy.kind === 'sf' ? Number(value.toPrecision(accuracy.digits)) : round(value, 10));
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
const z95 = zFor(0.95);
const z99 = zFor(0.99);
const z975 = zFor(0.975);
const z995 = zFor(0.995);
const ropeSd = sdOfMean(25, 15);
const kettleSd = sdOfMean(0.35, 14);
const pastaSd = sdOfMean(7, 20);

const TYPED = [
  // warm-up and recap
  { find: '{m:Y sim N(84, 20.25)}', work: prob(84, 4.5, { upper: 78.5 }), wrongs: { 0.393: () => Phi(-5.5 / 20.25), 0.8892: () => 1 - Phi(-5.5 / 4.5) }, shows: [0.8888] },
  { find: 'such that {m:P(Z>a)=0.01}', isCriticalZ: true, work: { value: z99, routes: [], parts: [z99] }, wrongs: { '-2.3263': () => -z99 } },
  { find: 'has variance 3.24', work: exactly(Math.sqrt(3.24)), wrongs: { 1.62: () => 3.24 / 2 } },
  { find: 'Work out {m:frac(4.2, sqrt(36))}', work: exactly(4.2 / 6), wrongs: { 0.1167: () => 4.2 / 36 } },
  // lesson 1
  { find: '{m:X sim N(42, 12^2)}', work: exactly(144 / 18), wrongs: { 2.83: () => sdOfMean(12, 18), 2.828: () => sdOfMean(12, 18), 2.8284: () => sdOfMean(12, 18), 33.94: () => 144 / Math.sqrt(18), 33.941: () => 144 / Math.sqrt(18), 0.667: () => 12 / 18, 0.6667: () => 12 / 18 }, shows: [sdOfMean(12, 18)] },
  { find: '{m:X sim N(12.4, 0.81)}', work: exactly(0.9 / 6), wrongs: { 0.0225: () => 0.81 / 36, 0.135: () => 0.81 / 6 } },
  { find: 'runner bean', work: prob(30, 0.6, { lower: 31.1 }), wrongs: { 0.3234: () => 1 - Phi(1.1 / 2.4), 0.0011: () => 1 - Phi(1.1 / 0.36) }, shows: [0.9664] },
  { find: 'so that the standard deviation of the sample mean is 1.5', work: exactly((12 / 1.5) ** 2), wrongs: { 8: () => 12 / 1.5 } },
  { find: 'cherry tomato', work: prob(18, 1.5, { lower: 16.8, upper: 20.7 }), wrongs: { 0.4714: () => Phi(0.9) - Phi(-0.4) }, shows: [0.9641, 0.2119] },
  // lesson 2
  { find: 'has mean 37.1', work: prob(35, sdOfMean(4, 10), { lower: 37.1 }), wrongs: { 0.2998: () => 1 - Phi(2.1 / 4), 0.9516: () => Phi(2.1 / sdOfMean(4, 10)), 0.9515: () => tableP(2.1 / sdOfMean(4, 10)) } },
  { find: 'has mean 115.3', work: prob(120, 3, { upper: 115.3 }), wrongs: { 0.377: () => Phi(-4.7 / 15), 0.9414: () => 1 - Phi(-4.7 / 3) }, shows: [0.9418] },
  { find: 'has mean 100.6', work: exactly(2.1 / 1.5), wrongs: { 0.2333: () => 2.1 / 9, 0.9333: () => 2.1 / 2.25 } },
  { find: 'breaking strength', work: prob(840, ropeSd, { lower: 852 }), wrongs: { 0.3156: () => 1 - Phi(12 / 25) }, shows: [0.9686] },
  // lesson 3
  { find: 'with a random sample of 10 values. The critical region', work: crit(60, sdOfMean(5, 10), 0.95), wrongs: { 57.4: () => crit(60, sdOfMean(5, 10), 0.05).value, 68.2: () => 60 + z95 * 5 }, shows: [60 + 1.6449 * sdOfMean(5, 10)] },
  { find: 'glass sheets', work: crit(8.5, sdOfMean(0.6, 18), 0.01), wrongs: { 8.83: () => crit(8.5, sdOfMean(0.6, 18), 0.99).value, 7.1: () => 8.5 - z99 * 0.6 }, shows: [8.5 - 2.3263 * sdOfMean(0.6, 18)] },
  { find: 'Find the critical value of {m:Z}, to 2 decimal places', isCriticalZ: true, work: { value: zFor(0.04), routes: [], parts: [zFor(0.04)] }, wrongs: { 1.75: () => zFor(0.96) } },
  { find: 'Find the probability that the test rejects', work: prob(40, 0.9, { lower: 41.9 }), wrongs: { 0.05: () => 0.05, 0.9826: () => Phi(1.9 / 0.9) } },
  { find: 'ball bearings', work: crit(6.2, sdOfMean(0.05, 15), 0.9), wrongs: { 6.183: () => crit(6.2, sdOfMean(0.05, 15), 0.1).value }, shows: [6.2 + 1.2816 * sdOfMean(0.05, 15)] },
  // lesson 4
  { find: 'standard deviation 12. {m:H_0}', work: both(crit(140, 3, 0.025), crit(140, 3, 0.975)), wrongs: { '135.07 and 144.93': () => [crit(140, 3, 0.05).value, crit(140, 3, 0.95).value] }, shows: [z975 * 3] },
  { find: 'standard deviation 0.12', work: prob(2.5, sdOfMean(0.12, 8), { upper: 2.43 }), wrongs: { 0.099: () => 2 * Phi(-0.07 / sdOfMean(0.12, 8)), 0.9505: () => 1 - Phi(-0.07 / sdOfMean(0.12, 8)) } },
  { find: 'positive critical value of {m:Z}', isCriticalZ: true, work: { value: z995, routes: [], parts: [z995] }, wrongs: { 2.3263: () => z99 } },
  { find: 'Rods cut by a machine', work: prob(25, sdOfMean(0.4, 10), { lower: 25.31 }), wrongs: { 0.2192: () => 1 - Phi(0.31 / 0.4) } },
  // lesson 5
  { find: 'A kettle', work: prob(4.2, kettleSd, { upper: 4.065 }), wrongs: { 0.3499: () => Phi(-0.135 / 0.35), 0.9255: () => 1 - Phi(-0.135 / kettleSd), 0.9251: () => 1 - tableP(-0.135 / kettleSd) }, shows: [4.065] },
  // flip it
  { find: 'sample mean of 18.9', work: sampleSize(0.95, 4, 1.1), wrongs: { 35: () => Math.floor(sampleSize(0.95, 4, 1.1).unrounded[0]), 6: () => Math.ceil(Math.sqrt(sampleSize(0.95, 4, 1.1).unrounded[0])) }, shows: [1.6449 * 4 / 1.1] },
  { find: 'sample mean of 62.5', work: sampleSize(0.975, 7, 2.5), wrongs: { 22: () => sampleSize(0.95, 7, 2.5).value, 30: () => Math.floor(sampleSize(0.975, 7, 2.5).unrounded[0]) }, shows: [1.96 * 7 / 2.5] },
  {
    find: 'as a percentage, to 2 decimal places',
    work: (() => { const p = prob(16, sdOfMean(2, 10), { lower: 17.15 }); return { value: 100 * p.value, routes: p.routes.map((r) => 100 * r), parts: [...p.parts, 1.15] }; })(),
    wrongs: { 0.0345: () => prob(16, sdOfMean(2, 10), { lower: 17.15 }).value, 0.0344: () => prob(16, sdOfMean(2, 10), { lower: 17.15 }).routes[0] },
    shows: [0.9656],
  },
  {
    find: 'has critical region',
    work: { value: (2.47 * 5) / z95, routes: tableZs(z95).map((zz) => (2.47 * 5) / zz), parts: [2.47 / z95, 2.47 / 1.6449, (2.47 * 5) / 1.6449] },
    wrongs: { 1.5: () => 2.47 / z95 },
  },
  // mixed review
  { find: 'Find the lower critical value of the sample mean', work: crit(95, sdOfMean(7, 22), 0.025), wrongs: { 92.55: () => crit(95, sdOfMean(7, 22), 0.05).value }, shows: [95 - 1.96 * sdOfMean(7, 22)] },
  { find: 'standard deviation 2.8', work: exactly(sdOfMean(2.8, 12)), wrongs: { 0.233: () => 2.8 / 12, 0.653: () => 2.8 ** 2 / 12 } },
  { find: 'sliced ham', work: prob(212, 5, { upper: 205.2 }), wrongs: { 0.3252: () => Phi(-6.8 / 15) } },
  // exam style
  { find: 'whether the bags are underfilled', work: prob(750, pastaSd, { upper: 746.9 }), wrongs: { 0.3289: () => Phi(-3.1 / 7), 0.9762: () => 1 - Phi(-3.1 / pastaSd), 0.9761: () => 1 - tableP(-3.1 / pastaSd) }, shows: [49 / 20] },
  { find: 'Find the critical region for a test at the 1% level', work: both(crit(10.5, 0.02, 0.005), crit(10.5, 0.02, 0.995)), wrongs: { '10.453 and 10.547': () => [crit(10.5, 0.02, 0.01).value, crit(10.5, 0.02, 0.99).value] } },
  { find: 'sample mean of 9.5 centimetres', work: sampleSize(0.95, 1.6, 0.5), wrongs: { 27: () => Math.floor(sampleSize(0.95, 1.6, 0.5).unrounded[0]), 40: () => sampleSize(0.975, 1.6, 0.5).value }, shows: [1.6449 * 1.6 / 0.5] },
];

const keyValues = (key) => (/ and /.test(key) ? key.split(' and ').map(Number) : [Number(key)]);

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
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'none') { problems.push(`${entry.find}: the question does not say how accurately to answer`); continue; }
    const key = question.keys[0];
    const truths = [entry.work.value].flat();
    const shown = keyValues(key);
    if (shown.length !== truths.length) { problems.push(`${entry.find}: key ${key} has ${shown.length} values`); continue; }
    truths.forEach((truth, i) => {
      const part = key.split(' and ')[i];
      if (accuracy.kind === 'exact' || accuracy.kind === 'whole') {
        if (Math.abs(shown[i] - truth) > 1e-9) problems.push(`${entry.find}: key ${part}, but the answer is ${truth}`);
        if (accuracy.kind === 'whole' && !Number.isInteger(shown[i])) problems.push(`${entry.find}: ${part} is not a whole number`);
        return;
      }
      if (shown[i] !== roundAs(truth, accuracy)) problems.push(`${entry.find}: key ${part}, but ${truth} rounds to ${roundAs(truth, accuracy)}`);
      const written = accuracy.kind === 'dp' ? decimalsIn(part) === accuracy.digits : significantDigits(part) === accuracy.digits;
      if (!written) problems.push(`${entry.find}: key ${part} is not written to ${accuracy.digits} ${accuracy.kind === 'dp' ? 'decimal places' : 'significant figures'}`);
      if (accuracy.digits > 0 && part.endsWith('0')) problems.push(`${entry.find}: key ${part} ends in 0, which a student would drop`);
      if (distanceFromBoundary(truth, accuracy) <= 1e-6) problems.push(`${entry.find}: ${truth} is within 1e-6 of a rounding boundary`);
      for (const route of entry.work.routes) {
        const routeValue = [route].flat()[i];
        if (distanceFromBoundary(routeValue, accuracy) <= 1e-6) problems.push(`${entry.find}: the table route ${routeValue} is within 1e-6 of a rounding boundary`);
      }
    });
    // a sample size: the unrounded n is not within 1e-6 of a whole number, on any route
    for (const n of entry.work.unrounded ?? []) if (Math.abs(n - Math.round(n)) <= 1e-6) problems.push(`${entry.find}: n = ${n} is a whole number, so rounding up is unclear`);
  }
  assert.deepEqual(problems, []);
});

test('the table routes: each key lists exactly the calculator answer and every different table answer', () => {
  const problems = [];
  let differing = 0;
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const accuracy = statedAccuracy(question.text);
    const asKey = (value) => [value].flat().map((v) => roundAs(v, accuracy)).join(' and ');
    const wanted = [...new Set([entry.work.value, ...entry.work.routes].map(asKey))];
    if (wanted.length > 1) differing += 1;
    const onPage = question.keys.map((key) => keyValues(key).join(' and '));
    if (JSON.stringify([...onPage].sort()) !== JSON.stringify([...wanted].sort())) problems.push(`${entry.find}: keys ${question.keys.join(' ; ')}, but the routes give ${wanted.join(' ; ')}`);
    if (onPage[0] !== wanted[0]) problems.push(`${entry.find}: the first key must be the calculator's answer, ${wanted[0]}`);
    if (wanted.length > 1 && !/both are accepted|\(or \d/.test(plain(question.working))) problems.push(`${entry.find}: two keys, but the solution does not say both are accepted`);
  }
  assert.deepEqual(problems, []);
  assert.ok(differing >= 7, `${differing} questions where a table route differs (so the check is not vacuous)`);
  // every probability question about a sample mean or a value has a table route (a critical value of z is read
  // from the table of percentage points, to 4 decimal places, the same as the calculator's)
  const withoutRoute = TYPED.filter((entry) => !entry.isCriticalZ && entry.work.routes.length === 0 && /probability|p-value|tail/.test(findQuestion(entry.find, typed).text));
  assert.deepEqual(withoutRoute.map((entry) => entry.find), []);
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
      const slipValue = [slip()].flat();
      const shownParts = wrong.value.split(' and ');
      if (!shownParts.every((shown, i) => showsValue(shown, slipValue[i]))) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slipValue.join(' and ')}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every accepted answer is accepted by the checker, a differently rounded one is not, and two values go in either order', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), []);
  const kettle = findQuestion('A kettle', typed).keys;
  assert.ok(matches('0.0745', kettle, 'value') && matches('0.0749', kettle, 'value'));
  assert.ok(!matches('0.074', kettle, 'value') && !matches('0.07448', kettle, 'value'));
  const region = findQuestion('standard deviation 12. {m:H_0}', typed).keys;
  assert.ok(matches('145.88 and 134.12', region, 'value'));
  assert.ok(!matches('134.12', region, 'value'));
  assert.ok(matches('-1.75', findQuestion('Find the critical value of {m:Z}, to 2 decimal places', typed).keys, 'value'));
});

// ---------- every number in the hints, messages and solutions ----------
const LEVELS = [0.005, 0.01, 0.025, 0.05, 0.1];
const ALWAYS_KNOWN = [...LEVELS, ...LEVELS.map((level) => 1 - level), ...LEVELS.map((level) => round(zFor(1 - level), 4))];
const longDecimalsIn = (html) => (decode(html.replace(/<\/?[a-z][^>]*>/gi, ' ')).match(/\d+\.\d{3,}/g) ?? []);

test('every number to 3 or more decimal places in a typed question\'s hints, messages and solution is worked out here', () => {
  const unexplained = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const { value, routes, parts } = entry.work;
    const values = [value, ...routes, ...parts, ...(entry.shows ?? []), ...ALWAYS_KNOWN, ...Object.values(entry.wrongs).map((slip) => slip())].flat(2).flatMap((v) => [v, -v]);
    for (const shown of longDecimalsIn(question.working)) if (!values.some((v) => showsValue(shown, v))) unexplained.push(`${entry.find}: ${shown}`);
  }
  assert.deepEqual(unexplained, []);
});

test('every sum, difference, product and quotient the page writes out holds, to the places it shows', () => {
  const problems = [];
  let checked = 0;
  const NUMBER = '\\d+(?:\\.\\d+)?';
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const shown = new RegExp(`^(-?${NUMBER})$`).exec(sides[i + 1])?.[1];
      if (!shown) continue;
      const left = sides[i].replace(/^.*[:(,]\s*(?=[\d-])/, '');
      let value;
      const fraction = new RegExp(`^frac\\((-?${NUMBER}), (${NUMBER})\\)$`).exec(left);
      const root = new RegExp(`^sqrt\\((${NUMBER})\\)$`).exec(left);
      if (fraction) value = Number(fraction[1]) / Number(fraction[2]);
      else if (root) value = Math.sqrt(Number(root[1]));
      else if (new RegExp(`^${NUMBER}(?:[-+*]${NUMBER})+$`).test(left)) value = Function(`return ${left}`)(); // numbers and + - * only (checked by the pattern)
      else continue;
      checked += 1;
      if (Math.abs(value - Number(shown)) > 0.5 * 10 ** -decimalsIn(shown) + 1e-12) problems.push(`${left}=${shown} (it is ${value})`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 30, `${checked} sums, products and quotients checked`);
});

// ---------- the worked and faded examples ----------
const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
const eggSd = sdOfMean(5, 20);
const cementSd = sdOfMean(0.8, 20);
const espressoSd = sdOfMean(2.5, 20);
const fenceSd = sdOfMean(4, 12);
const glueSd = sdOfMean(1.8, 15);
const jamSd = sdOfMean(5, 14);
// [a piece of the example, the numbers it may show, the answers its blanks expect]
/** The answers a probability blank must accept, to 4 decimal places: the calculator's, then the table route's if different. */
const probabilityBlank = (work) => [...new Set([work.value, ...work.routes].map((v) => round(v, 4)))];
const screws = prob(25, 0.3, { upper: 24.57 });
const cups = prob(200, sdOfMean(10, 20), { upper: 195.6 });
const EXAMPLES = [
  ['Find the distribution of', [Phi(-2)], []],
  ['pepper plant', [Phi(1) - Phi(-1.25)], []],
  ['type of screw', [Phi(-0.43 / 0.3), -0.43 / 0.3, 0.9236, ...screws.routes], [[0.3], probabilityBlank(screws)]],
  ['hen&rsquo;s egg', [eggSd, 58 + 10 * eggSd, 1 - Phi(1.6 / eggSd)], []],
  ['400 metres', [-1.25 / 0.7, Phi(-1.25 / 0.7)], []],
  ['drinks machine', [sdOfMean(10, 20), -4.4 / sdOfMean(10, 20), cups.value, 0.9756, ...cups.routes], [[round(sdOfMean(10, 20), 4)], probabilityBlank(cups)]],
  ['Bags of cement', [cementSd, 25 + z99 * cementSd, 25 + 2.3263 * cementSd, 2.3263], []],
  ['manager&rsquo;s 20 bags', [cementSd, 0.35 / cementSd], []],
  ['assemble a chair', [38 - zFor(0.9) * 0.75, 38 - 1.2816 * 0.75], [[0.75], [round(38 - zFor(0.9) * 0.75, 2)]]],
  ['espresso', [espressoSd, 1.3 / espressoSd, 1 - Phi(1.3 / espressoSd)], []],
  ['Fence panels', [fenceSd, 1830 - z95 * fenceSd, 1830 + z95 * fenceSd], []],
  ['{m:H_0}: {m:mu=75}', [75 - z995 * 1.5, 75 + z995 * 1.5, 0.005, 2.5758], [[0.005], [round(75 - z995 * 1.5, 2)]]],
  ['glue maker', [glueSd, 0.9 / glueSd, 1 - Phi(0.9 / glueSd)], []],
  ['Jars of jam', [jamSd, 340 - z95 * jamSd], [[round(jamSd, 4)], [round(340 - z95 * jamSd, 1)]]],
  ['How many cartons must it plan to sample', [1.6449, (1.6449 * 6) / 1.5], []],
  ['gives {m:z=2.17}', [1 - Phi(2.17), 1.6449, 1.2816, 2.3263], []],
  ['mean of 82 would be significant', [2.3263, (2.3263 * 10) / 2], [[round((2.3263 * 10) / 2, 2)], [sampleSize(0.99, 10, 2).value]]],
];

test('every number shown in a worked or faded example is worked out here, and every blank expects the right value', () => {
  const unexplained = [];
  for (const [fragment, values, blanks] of EXAMPLES) {
    const block = findWorked(fragment);
    for (const shown of longDecimalsIn(block)) if (![...values, ...ALWAYS_KNOWN].some((value) => showsValue(shown, value) || showsValue(shown, -value))) unexplained.push(`${fragment}: ${shown}`);
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    assert.equal(onPage.length, blanks.length, `${fragment}: ${onPage.length} blanks`);
    onPage.forEach((answer, i) => assert.equal(answer, blanks[i].join(';'), `${fragment}: blank ${i + 1}`));
  }
  assert.deepEqual(unexplained, []);
  // every worked example is in the table, so none is left unchecked
  const checked = EXAMPLES.map(([fragment]) => findWorked(fragment));
  assert.deepEqual(WORKED.filter((block) => !checked.includes(block)).map((block) => plain(block).slice(0, 80)), []);
  // the rounded answers the examples state, and the faded blanks' sources: none of the three faded blanks with the
  // same value as its worked example (pilot lesson 3)
  assert.equal(round(Phi(-2), 4), 0.0228);
  assert.equal(round(Phi(1) - Phi(-1.25), 4), 0.7357);
  assert.equal(round(25 + z99 * cementSd, 2), 25.42);
  assert.equal(round(1828.100687, 1), round(1830 - z95 * fenceSd, 1));
  // the faded examples' tables: the screws need both answers, as the page's "Calculator or table?" note promises
  assert.deepEqual(probabilityBlank(screws), [0.0759, 0.0764]);
  assert.deepEqual(probabilityBlank(cups), [0.0245, 0.0244]);
  // no faded example uses a worked example's standard deviation and tail (the jam jars once repeated the fence panels)
  assert.notEqual(round(jamSd, 4), round(fenceSd, 4));
  assert.equal(Math.ceil(((z95 * 6) / 1.5) ** 2), 44);
  assert.equal(Math.ceil(((2.3263 * 10) / 2) ** 2), 136);
  assert.ok(SOURCE.includes('So the sample needs at least 44 cartons.'));
  assert.ok(SOURCE.includes('The smallest whole number is 136.'));
});

test('the numbers in the lesson text are right, and every critical value printed on the page is the inverse normal\'s', () => {
  const cartonSd = CARTONS.sigma / Math.sqrt(CARTONS.n);
  assert.equal(cartonSd, 2);
  // lesson 1: one carton against the mean of 9, below 496
  assert.ok(SOURCE.includes('so that they can be treated as a random sample of the machine&rsquo;s cartons'));
  assert.ok(SOURCE.includes('{m:P(X<496)=0.252493}') && showsValue('0.252493', Phi(-4 / 6)));
  assert.ok(showsValue('0.022750', Phi(-2)));
  // lesson 2 to 4: the customer's 496.3
  assert.ok(showsValue('0.032157', Phi((496.3 - 500) / 2)));
  assert.equal(round((496.3 - 500) / 2, 10), -1.85);
  assert.ok(Phi(-1.85) < 0.05 && Phi(-1.85) > 0.025, 'significant one-tailed, not two-tailed');
  // the table of critical values of z
  const table = [...SOURCE.matchAll(/<tr><td>(0\.\d+)<\/td><td>(\d\.\d{4})<\/td><\/tr>/g)].map((found) => [Number(found[1]), found[2]]);
  assert.deepEqual(table.map(([area]) => area), [0.1, 0.05, 0.025, 0.01, 0.005]);
  for (const [area, z] of table) assert.equal(z, zFor(1 - area).toFixed(4), `area ${area}`);
  // the cartons' critical values, in the text and in the figures
  const oneTail = 500 + zFor(0.05) * cartonSd;
  assert.equal(round(oneTail, 2), ONE_TAIL_CRITICAL);
  assert.ok(SOURCE.includes('gives 496.710&hellip;') && String(round(oneTail, 3)) === '496.71');
  assert.deepEqual(TWO_TAIL_CRITICALS, [round(500 - z975 * cartonSd, 2), round(500 + z975 * cartonSd, 2)]);
  assert.ok(496.3 <= ONE_TAIL_CRITICAL && 496.3 > TWO_TAIL_CRITICALS[0], 'the customer\'s mean is in the one-tailed region only');
  // every number to 3 or more decimal places outside the questions and the worked examples
  const outside = SOURCE.replace(/<div class="q"[\s\S]*?(?=<div class="(?:q|worked|key)|<\/section>)/g, ' ').replace(/<div class="worked[\s\S]*?\n {4}<\/div>/g, ' ');
  const known = [...ALWAYS_KNOWN, Phi(-4 / 6), Phi(-2), Phi(-1.85), oneTail, 500 - 1.6449 * 2, 500 - z975 * 2, 500 + z975 * 2, ...[0.9, 0.95, 0.975, 0.99, 0.995].map(zFor)];
  const unexplained = longDecimalsIn(outside).filter((shown) => !known.some((value) => showsValue(shown, value) || showsValue(shown, -value)));
  assert.deepEqual(unexplained, []);
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return plain(right[0].text); };

test('the multiple-choice questions have the right option, and every number they quote is worked out here', () => {
  const show = (value, shown, where) => { assert.ok(showsValue(shown, value), `${shown} is not ${value}`); assert.ok(where.includes(shown), `${shown} is on the page`); };
  const whole = (fragment) => { const question = findQuestion(fragment, choices); return `${question.text} ${question.block}`; };
  assert.match(rightOption('p-value is 0.0614'), /^Do not reject/);
  assert.match(rightOption('Two researchers'), /half as big$/);
  assert.equal(sdOfMean(1, 10) / sdOfMean(1, 40), 2);
  assert.match(rightOption('{m:X sim N(76, 36)}'), /mean 76 and variance 9$/);
  assert.match(rightOption('large loaves'), /alternative hypothesis/);
  assert.match(rightOption('p-value is 0.0083'), /^Reject the null hypothesis, because 0\.0083 is less than 0\.01$/);
  assert.match(rightOption('52.3'), /at least 52\.3$/);
  assert.match(rightOption('The sample mean is 72.5'), /^Do not reject/);
  assert.ok(72.5 > 72.36);
  // the which-level figure: 47.33 is 2.33 standard deviations above 45, the 1% critical value
  assert.equal(round(WHICH_LEVEL.from - WHICH_LEVEL.mu, 2), 2.33);
  assert.equal(round(WHICH_LEVEL.mu + z99 * WHICH_LEVEL.sigma, 2), WHICH_LEVEL.from);
  assert.match(rightOption('At which significance level was the test carried out?'), /^The 1% level$/);
  assert.ok(findQuestion('At which significance level', choices).text.includes('sample means of 47.33 or more'), 'the stem gives where the hatching starts');
  show(45 + z95, '46.64', whole('At which significance level')); show(45 + z975, '46.96', whole('At which significance level'));
  // two-tailed at 10% with z = -1.58
  assert.ok(1.58 < z95 && -1.58 < zFor(0.1));
  assert.match(rightOption('{m:z=-1.58}'), /1\.58 is less than 1\.6449$/);
  show(Phi(-1.58), '0.057053', whole('{m:z=-1.58}'));
  assert.match(rightOption('Which of these needs a two-tailed test?'), /has changed/);
  // conclusions
  const speedSd = sdOfMean(6, 40);
  show(speedSd, '0.948683', whole('Speed bumps')); show(-1.6 / speedSd, '-1.686548', decode(whole('Speed bumps')).replace(/-\s*/g, '-')); show(Phi(-1.6 / speedSd), '0.045845', whole('Speed bumps')); show(Phi(-1.6 / speedSd), '0.0458', whole('Speed bumps'));
  assert.match(rightOption('Speed bumps'), /^There is evidence at the 5% level to suggest/);
  assert.match(rightOption('lizard'), /^There is not enough evidence at the 5% level/);
  assert.match(rightOption('breed of rabbit'), /normal model, with a standard deviation that is given in advance$/);
  assert.match(rightOption('does not reject {m:H_0}: {m:mu=12}'), /no strong reason/);
  assert.match(rightOption('p-value 0.0391'), /^The 5% level$/);
  assert.ok(0.0391 > 0.025 && 0.0391 <= 0.05);
  // when this model fails
  assert.match(rightOption('cycle path'), /not a random sample/);
  assert.match(rightOption('bottle caps'), /old standard deviation may be wrong/);
  assert.match(rightOption('football match'), /not normal either$/);
  // spot the mistake, with each number its working quotes
  const amir = whole('<b>Amir says:</b>');
  show(1 - Phi(2.3 / 6), '0.3507', amir); show(2.3 / 1.2, '1.916667', amir); show(1 - Phi(2.3 / 1.2), '0.027640', amir); show(1 - Phi(2.3 / 1.2), '0.0276', amir); show(1 - tableP(2.3 / 1.2), '0.0274', amir);
  assert.match(rightOption('<b>Amir says:</b>'), /p-value is 0\.0276, so he should reject$/);
  const bea = whole('<b>Bea says:</b>');
  show(Phi(-2.45 / 2), '0.1103', bea); show(Math.sqrt(2), '1.414214', bea); show(Phi(-2.45 / Math.sqrt(2)), '0.041600', bea); show(Phi(-2.45 / Math.sqrt(2)), '0.0416', bea);
  assert.match(rightOption('<b>Bea says:</b>'), /p-value is 0\.0416$/);
  const cal = whole('<b>Cal says:</b>');
  const calSd = sdOfMean(2.5, 18);
  show(calSd, '0.589256', cal); show(0.8 / calSd, '1.357645', cal); show(0.8 / calSd, '1.36', cal); show(250 + z95 * calSd, '250.969239', cal); show(250 + z95 * calSd, '250.97', cal);
  assert.ok(0.8 / calSd < 1.6449, 'Cal should not have rejected');
  assert.match(rightOption('<b>Cal says:</b>'), /^He compared a sample mean with a critical value of Z/);
  const dina = whole('<b>Dina says:</b>');
  show(sdOfMean(1.5, 12), '0.433013', dina); show(1 - Phi(0.82 / sdOfMean(1.5, 12)), '0.029132', dina); show(1 - Phi(0.82 / sdOfMean(1.5, 12)), '0.0291', dina);
  assert.ok(1 - Phi(0.82 / sdOfMean(1.5, 12)) > 0.025 && 1 - Phi(0.82 / sdOfMean(1.5, 12)) < 0.05);
  const eli = whole('<b>Eli says:</b>');
  show(240 + 1.6449 * 3, '244.93', eli); show(240 - z95 * 3, '235.07', eli); show(240 - 1.6449 * 3, '235.0653', eli);
  const gil = whole('<b>Gil says:</b>');
  show(130 + 1.6449 * 0.4, '130.66', gil); show(130 + z95 * 2, '133.29', gil); show(130 + 1.6449 * 2, '133.2898', gil);
  // mixed review
  assert.match(rightOption('{m:z=1.71}'), /1\.71 is more than 1\.6449$/);
  show(1 - Phi(1.71), '0.043633', whole('{m:z=1.71}'));
  assert.match(rightOption('loaves with a mean height of 11'), /alternative hypothesis/);
  assert.match(rightOption('rejects {m:H_0} at the 5% level'), /at most 5% of samples$/);
});

// ---------- the figures ----------

test('every figure is drawn from the numbers the page states, and the page uses each one once', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['hypothesis-normal-cartons-region', 'hypothesis-normal-cartons-two-tails', 'hypothesis-normal-close-up', 'hypothesis-normal-nine-cartons', 'hypothesis-normal-one-carton', 'hypothesis-normal-one-scale', 'hypothesis-normal-p-value', 'hypothesis-normal-which-level']);
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  const svg = (id) => FIGURES[id]();
  const regions = (id) => [...svg(id).matchAll(/class="shaded-region" data-from="([-\d.]+)" data-to="([-\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.match(svg('hypothesis-normal-one-carton'), /data-mu="500" data-sigma="6"/);
  for (const id of ['hypothesis-normal-nine-cartons', 'hypothesis-normal-cartons-region', 'hypothesis-normal-cartons-two-tails']) assert.match(svg(id), /data-mu="500" data-sigma="2"/, id);
  // a shaded region with no lower end starts where the curve starts, 4 standard deviations below the mean
  assert.deepEqual(regions('hypothesis-normal-one-carton'), [[476, 496]]);
  assert.deepEqual(regions('hypothesis-normal-nine-cartons'), [[492, 496]]);
  assert.deepEqual(regions('hypothesis-normal-cartons-region'), [[492, 496.71]]);
  assert.deepEqual(regions('hypothesis-normal-cartons-two-tails'), [[492, 496.08], [503.92, 508]]);
  assert.match(svg('hypothesis-normal-which-level'), /data-mu="45" data-sigma="1"/);
  assert.deepEqual(regions('hypothesis-normal-which-level'), [[47.33, 49]]);
  // the question figure gives its data but never the level
  const words = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg('hypothesis-normal-which-level'));
  assert.match(words[2], /47\.33/);
  assert.doesNotMatch(`${words[1]} ${words[2]}`, /%|0\.01|2\.33|2\.3263|level|per ?cent/i);
  // the lesson figures' captions say what the hatched areas are, as the text works them out
  assert.equal(Math.round(100 * Phi(-4 / 6)), 25);
  assert.equal(Math.round(100 * Phi(-2)), 2);
  assert.ok(SOURCE.includes('is about 25% of the total') && SOURCE.includes('is about 2%.'));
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
      for (const option of options) if (/^\{m:[^}]*\}$/.test(option.text.trim()) || /^<math[\s\S]*<\/math>$/.test(option.text.trim())) problems.push(`${name}: an option made only of maths`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 55, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 30 && choices.length >= 20, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a sample mean back to the sample size', 'When this model fails', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.equal((SOURCE.match(/<section class="flip-section">/g) ?? []).length, 1);
  assert.ok((SOURCE.match(/<div class="worked faded">/g) ?? []).length >= 6);
});

test('the notation: the sample mean is drawn with a bar and read "X bar" or "x bar", and the standard deviation of the mean is sigma over root n', () => {
  const bars = [...SOURCE.matchAll(/<math alttext="([^"]*)">([\s\S]*?)<\/math>/g)];
  assert.ok(bars.length >= 60, `${bars.length} expressions with a bar`);
  for (const [, alttext, body] of bars) {
    assert.match(body, /<mover accent="true"><mi>[Xx]<\/mi><mo>&macr;<\/mo><\/mover>/, alttext);
    assert.match(alttext, /\b[Xx] bar\b/, alttext);
    assert.doesNotMatch(alttext, /omega|tau/, alttext);
  }
  assert.doesNotMatch(SOURCE, /[^\x00-\x7e]/, 'the source is plain ASCII');
  assert.ok(SOURCE.includes('{m:frac(sigma, sqrt(n))}'));
  // the binomial page's language, and no assertive conclusions
  assert.ok(SOURCE.includes('There is evidence at the 5% level to suggest that'));
  for (const question of QUESTIONS.filter((q) => q.type === 'mc')) {
    for (const option of optionsOf(question).filter((o) => o.correct)) assert.doesNotMatch(plain(option.text), /\bproves?\b|\baccept the null\b/i, plain(question.text).slice(0, 50));
  }
});

test('a smallest sample size: every "at least" bound in a wrong-answer message is the bound its solution prints', () => {
  let checked = 0;
  for (const question of typed.filter((q) => /smallest/.test(q.text) || /round up/i.test(q.working))) {
    const solutionBounds = [...(/<div class="solution">([\s\S]*)/.exec(question.block)?.[1] ?? '').matchAll(/\{m:n>=(\d+\.\d+)\}/g)].map((found) => found[1]);
    for (const wrong of question.wrongs) {
      for (const [, bound] of wrong.message.matchAll(/at least (\d+\.\d+)/g)) {
        checked += 1;
        assert.ok(solutionBounds.includes(bound), `${plain(question.text).slice(0, 60)}: the message says at least ${bound}, the solution ${solutionBounds.join(', ')}`);
      }
    }
  }
  assert.ok(checked >= 2, `${checked} bounds checked`);
});

test('exam question 3(b): the numbers in its solution and mark scheme are worked out here', () => {
  const part = QUESTIONS.find((question) => question.type === 'show' && question.text.includes('9.46 centimetres'));
  assert.ok(part, 'the part is on the page');
  const sd = sdOfMean(1.6, 28);
  const z = 0.46 / sd;
  assert.ok(z < z95 && 9.46 < 9 + z95 * sd, 'not significant at 5%');
  const where = plain(part.block);
  for (const [shown, value] of [['0.302372', sd], ['1.521307', z], ['1.52', z], ['9.4974', 9 + 1.6449 * sd], ['9.497', 9 + z95 * sd], ['0.064091', 1 - Phi(z)], ['0.0641', 1 - Phi(z)], ['0.0643', 1 - tableP(z)]]) {
    assert.ok(where.includes(shown), `${shown} is on the page`);
    assert.ok(showsValue(shown, value), `${shown} is ${value}`);
  }
  // the smallest sample in part (a) is 28: with 28 seedlings, 9.5 is just significant
  assert.ok(9.5 >= 9 + z95 * sd);
});

test('the prerequisite box links both topics the page builds on', () => {
  const box = SOURCE.slice(SOURCE.indexOf('This page builds on two topics'), SOURCE.indexOf('</div>', SOURCE.indexOf('This page builds on two topics')));
  assert.match(box, /<a href="hypothesis-binomial.html">Hypothesis tests with the binomial<\/a>/);
  assert.match(box, /<a href="normal.html">The normal distribution<\/a>/);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'normal.html'), 'utf8').length > 0);
});

test('the mean of the customer is drawn at 496.3: in the one-tailed region, outside the two-tailed one', () => {
  for (const [id, to] of [['hypothesis-normal-p-value', 496.3], ['hypothesis-normal-cartons-region', 496.71], ['hypothesis-normal-cartons-two-tails', 496.08]]) {
    const svg = FIGURES[id]();
    assert.match(svg, new RegExp(`class="shaded-region" data-from="492" data-to="${to}"`), id);
    const x = Number(/data-observed="496.3"><line class="guide" x1="([\d.]+)"/.exec(svg)[1]);
    const tick = (value) => Number(new RegExp(`data-tick-x="${value}"[^>]* x="([\\d.]+)"`).exec(svg)[1]);
    assert.ok(Math.abs((x - tick(496)) / (tick(498) - tick(496)) - 0.15) < 1e-3, id);
  }
  assert.equal(Phi(-1.85).toFixed(4), '0.0322');
});

test('the close-up is to scale, and only the one-tailed arrow reaches past 496.3', () => {
  const svg = FIGURES['hypothesis-normal-close-up']();
  const observed = Number(/data-observed="496.3"><line class="guide" x1="([\d.]+)"/.exec(svg)[1]);
  const starts = Object.fromEntries([...svg.matchAll(/data-reject-to="([\d.]+)"><line class="line" x1="([\d.]+)"/g)].map((found) => [found[1], Number(found[2])]));
  assert.deepEqual(Object.keys(starts), ['496.71', '496.08']);
  assert.ok(starts['496.08'] < observed && observed < starts['496.71']);
  assert.ok(Math.abs((observed - starts['496.08']) / (starts['496.71'] - starts['496.08']) - 0.22 / 0.63) < 1e-3);
});

test('the two curves on one scale have standard deviations 6 and 2, and one is three times as tall', () => {
  const svg = FIGURES['hypothesis-normal-one-scale']();
  assert.match(svg, /data-sigmas="6 2"/);
  const heightOf = (cls) => {
    const drawn = new RegExp(`<(?:path|polyline) class="${cls}" (?:d|points)="([^"]+)"`).exec(svg)[1];
    const ys = [...drawn.matchAll(/[\d.]+[ ,]([\d.]+)/g)].map((found) => Number(found[1]));
    return Number(/<line class="axis" x1="[\d.]+" y1="([\d.]+)"/.exec(svg)[1]) - Math.min(...ys);
  };
  assert.ok(Math.abs(heightOf('curve-b') / heightOf('curve') - 3) < 0.02);
});
