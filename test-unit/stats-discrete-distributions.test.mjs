// Checks for the Statistics "Discrete probability distributions" page
// (src/pages/courses/a-level-statistics/discrete-distributions.html) that a general test cannot make:
//  - every answer key, wrong-answer value, blank and mark-scheme value is worked out again HERE, with exact fractions
//    (this file's own arithmetic, and dice and coins counted by listing every outcome), never from the page's figures
//    or any shared helper;
//  - every question states how to answer (an exact value, a fraction, a whole number or 3 significant figures), and its
//    key is written that way: a fraction in its simplest form where the question asks for one, 3 significant figures
//    that do not end in 0 and are not within 1e-6 of a rounding boundary;
//  - every table a question prints is the table worked out here, and adds up to 1;
//  - every wrong-answer value is a named slip, and is not also a right answer;
//  - no two questions share an answer, and no faded example's blank is a question's answer;
//  - the data-set question is recomputed from the CSV.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/discrete-distributions.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'discrete-distributions.html'));

// ---------- exact fractions ----------

const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
/** An exact fraction n/d, in lowest terms, with a positive denominator. */
function frac(n, d = 1n) {
  let [top, bottom] = [BigInt(n), BigInt(d)];
  if (bottom === 0n) throw new Error('division by zero');
  if (bottom < 0n) [top, bottom] = [-top, -bottom];
  const g = gcd(top, bottom) || 1n;
  return { n: top / g, d: bottom / g };
}
/** A decimal written as a string ("0.27") as an exact fraction. */
function dec(text) {
  const [whole, part = ''] = String(text).split('.');
  return frac(BigInt(whole + part), 10n ** BigInt(part.length));
}
const R = (value) => (typeof value === 'object' ? value : typeof value === 'string' ? dec(value) : frac(value));
const add = (...values) => values.map(R).reduce((a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d), frac(0));
const sub = (a, b) => add(a, mul(b, -1));
function mul(...values) { return values.map(R).reduce((a, b) => frac(a.n * b.n, a.d * b.d), frac(1)); }
const div = (a, b) => { const [x, y] = [R(a), R(b)]; return frac(x.n * y.d, x.d * y.n); };
const same = (a, b) => { const [x, y] = [R(a), R(b)]; return x.n === y.n && x.d === y.d; };
const toNumber = (value) => Number(R(value).n) / Number(R(value).d);
/** "4/9" or "0.27" as an exact fraction. */
const parseKey = (text) => { const found = /^(-?\d+)\/(\d+)$/.exec(text); return found ? frac(BigInt(found[1]), BigInt(found[2])) : dec(text); };
const isFraction = (text) => /^\d+\/\d+$/.test(text);

test('the fraction code here is right', () => {
  assert.ok(same(add('0.1', '0.2'), '0.3'));
  assert.ok(same(div(1, 15), frac(1, 15)));
  assert.ok(same(mul(frac(1, 2), frac(2, 6)), frac(1, 6)));
  assert.ok(same(sub(1, '0.74'), '0.26'));
  assert.ok(same(parseKey('6/12'), frac(1, 2)));
});

// ---------- dice, coins and spinners, by listing every outcome ----------

/** Every pair (a, b) from two lists of equally likely faces, with the chance of a pair as an exact fraction. */
function pairs(first, second) {
  const out = [];
  for (const a of first) for (const b of second) out.push([a, b]);
  return { out, each: frac(1, first.length * second.length) };
}
const DICE = [1, 2, 3, 4, 5, 6];
/** The probability that a rule holds for two fair dice (or two other equally likely lists), counted pair by pair. */
const chanceOfPairs = (rule, first = DICE, second = DICE) => { const { out, each } = pairs(first, second); return mul(out.filter(([a, b]) => rule(a, b)).length, each); };

/** The table of a distribution given by a formula over listed values, with the unknown k found from "adds up to 1". */
function fromFormula(values, weight) {
  const total = add(...values.map(weight));
  const k = div(1, total);
  return { k, p: (x) => mul(k, weight(x)), total };
}

test('the outcome counting here is right', () => {
  assert.ok(same(chanceOfPairs((a, b) => a + b === 7), frac(1, 6)));
  assert.ok(same(chanceOfPairs((a, b) => a === 6 && b === 6), frac(1, 36)));
  const larger = DICE.map((d) => chanceOfPairs((a, b) => Math.max(a, b) === d));
  assert.ok(larger.every((p, i) => same(p, frac(2 * (i + 1) - 1, 36))));
  assert.ok(same(add(...larger), 1));
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', le: '<=', ge: '>=', hellip: '...', rsquo: "'", ldquo: '"', rdquo: '"', deg: 'deg', eacute: 'e' };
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
    table: [...(/<table class="data-table">([\s\S]*?)<\/table>/.exec(block)?.[1] ?? '').matchAll(/<tr><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g)].map((row) => [row[1], row[2]]),
    working: [/<ol class="ladder">([\s\S]*?)<\/ol>/, /<ul class="wrong">([\s\S]*?)<\/ul>/, /<div class="solution">([\s\S]*)/].map((pattern) => pattern.exec(block)?.[1] ?? '').join(' '),
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const choices = QUESTIONS.filter((question) => question.type === 'mc');

const findQuestion = (fragment, list = QUESTIONS) => {
  const hits = list.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

/** How a question says to answer, read from its own words. */
function statedAccuracy(text) {
  const figures = /to (\d) significant figures/.exec(text);
  if (figures) return { kind: 'sf', digits: Number(figures[1]) };
  if (/as a fraction in its simplest form/.test(text)) return { kind: 'simplest' };
  if (/as a fraction/.test(text)) return { kind: 'fraction' };
  if (/as a whole number/.test(text)) return { kind: 'whole' };
  if (/exact value/.test(text)) return { kind: 'exact' };
  return { kind: 'unstated' };
}
const significantDigits = (text) => text.replace('.', '').replace(/^0+/, '').length;
function distanceFromBoundary(value, digits) {
  const places = digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = value * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
/** A shown value agrees with an exact one: a fraction must be equal; a decimal must be it rounded to the digits shown. */
const showsValue = (shown, truth) => (isFraction(shown) ? same(parseKey(shown), truth) : Math.abs(Number(shown) - toNumber(truth)) <= 0.5 * 10 ** -decimalsIn(shown) + 1e-12);

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. table: the table the question prints (or none). value: the
// exact answer. wrongs: each wrong-answer value and the slip that gives it.

const tableP = (table) => (x) => R(table.find(([value]) => value === x)[1]);
const T2A = [[0, '0.27'], [1, '0.38'], [2, '?'], [3, '0.09']];
const T4A = [[1, '0.06'], [2, '0.19'], [3, '0.37'], [4, '0.23'], [5, '0.15']];
const T4B = [[0, '0.32'], [1, '0.26'], [2, '0.19'], [3, '0.14'], [4, '0.09']];
const T4C = [[2, '0.17'], [3, '0.26'], [4, '0.24'], [5, '0.19'], [6, '0.14']];
const T4D = [[1, '0.08'], [2, '0.17'], [3, '0.22'], [4, '0.26'], [5, '0.16'], [6, '0.11']];
const sumOver = (table, keep) => add(...table.filter(([x]) => keep(x)).map(([, p]) => p));

const kTable = (fixed, multiples) => div(sub(1, add(...fixed)), add(...multiples)); // fixed probabilities and k multiples
const FACTORS_OF_30 = Array.from({ length: 30 }, (_, i) => i + 1).filter((value) => 30 % value === 0);
const SPINNER_PROBABILITIES = { 1: '0.5', 2: '0.3', 3: '0.2' };
const spinTotal = (total) => add(...[1, 2, 3].flatMap((a) => [1, 2, 3].filter((b) => a + b === total).map((b) => mul(SPINNER_PROBABILITIES[a], SPINNER_PROBABILITIES[b]))));

const TYPED = [
  // warm-up and recap
  { find: '{m:P(A)=0.15}', value: () => add('0.15', '0.42'), wrongs: { 0.063: () => mul('0.15', '0.42') } },
  { find: '{m:P(C)=0.4}', value: () => mul('0.4', '0.85'), wrongs: { 1.25: () => add('0.4', '0.85') } },
  { find: 'a train is late is 0.27', value: () => sub(1, '0.27'), wrongs: {} },
  { find: 'a head and a score less than 3', value: () => mul(frac(1, 2), frac(2, 6)), wrongs: { 0.1667: () => frac(1, 6), 0.167: () => frac(1, 6), '1/4': () => mul(frac(1, 2), frac(3, 6)) } },
  // lesson 1
  { find: 'the number of tails. Find {m:P(X=1)}', value: () => chanceOfPairs((a, b) => a + b === 1, [0, 1], [0, 1]), wrongs: { 0.25: () => frac(1, 4) } },
  { find: 'Part A works with probability 0.95', value: () => add(mul('0.95', '0.3'), mul('0.05', '0.7')), wrongs: { 0.285: () => mul('0.95', '0.3'), 0.665: () => mul('0.95', '0.7') } },
  { find: 'show 5 or more', value: () => chanceOfPairs((a, b) => (a >= 5) + (b >= 5) === 1), wrongs: { '2/9': () => mul(frac(1, 3), frac(2, 3)), 0.444: () => frac(4, 9), 0.4444: () => frac(4, 9) } },
  // lesson 2
  { find: 'with one probability missing', table: T2A, value: () => sub(1, add('0.27', '0.38', '0.09')), wrongs: { 0.74: () => add('0.27', '0.38', '0.09') } },
  { find: '{m:P(X=3)=2k} and {m:P(X=4)=4k}', value: () => kTable([], [1, 1, 2, 4]), wrongs: { 0.25: () => frac(1, 4) } },
  { find: '{m:P(X=1)=0.05}, {m:P(X=2)=4k}', value: () => kTable(['0.05', '0.25'], [4, 1]), wrongs: { 0.2: () => frac(1, 5), 0.7: () => sub(1, '0.3') } },
  { find: '{m:P(X=3)=0.31}, {m:P(X=5)=3k}', value: () => mul(5, kTable(['0.31', '0.37'], [3, 5])), wrongs: { 0.04: () => kTable(['0.31', '0.37'], [3, 5]), 0.625: () => frac(5, 8) } },
  { find: '{m:P(X=3)=4k}, {m:P(X=4)=2k}', value: () => mul(4, kTable([], [1, 2, 4, 2, 1])), wrongs: { '4/10': () => frac(4, 10), '1/10': () => kTable([], [1, 2, 4, 2, 1]), 0.4: () => frac(2, 5) } },
  // lesson 3
  { find: 'for {m:x=2}, 3, 5 and 7. Find {m:k}', value: () => fromFormula([2, 3, 5, 7], (x) => x).k, wrongs: { '1/4': () => frac(1, 4), 0.0588: () => frac(1, 17), 0.059: () => frac(1, 17) } },
  { find: '{m:P(X=x)=frac(k, x)}', value: () => fromFormula([1, 2, 4], (x) => frac(1, x)).k, wrongs: { '7/4': () => fromFormula([1, 2, 4], (x) => frac(1, x)).total, '1/3': () => frac(1, 3), 0.571: () => frac(4, 7), 0.5714: () => frac(4, 7) } },
  { find: '{m:P(X=x)=frac(x^2, 55)}', value: () => fromFormula([1, 2, 3, 4, 5], (x) => x * x).p(3), wrongs: { 0.109: () => frac(3 * 2, 55), 0.0545: () => frac(3, 55) } },
  { find: '{m:P(X=x)=k(x+3)}', value: () => fromFormula([0, 1, 2, 3], (x) => x + 3).p(2), wrongs: { 0.0556: () => fromFormula([0, 1, 2, 3], (x) => x + 3).k } },
  { find: '{m:P(X=x)=k*2^x}', value: () => fromFormula([0, 1, 2, 3, 4], (x) => 2 ** x).p(4), wrongs: { 0.0323: () => fromFormula([0, 1, 2, 3, 4], (x) => 2 ** x).k, 0.533: () => frac(16, 30) } },
  // lesson 4
  { find: 'Find {m:P(X<=4)}. Give', table: T4A, value: () => sumOver(T4A, (x) => x <= 4), wrongs: { 0.62: () => sumOver(T4A, (x) => x <= 3), 0.23: () => tableP(T4A)(4) } },
  { find: 'Find {m:P(X<3)}', table: T4B, value: () => sumOver(T4B, (x) => x < 3), wrongs: { 0.91: () => sumOver(T4B, (x) => x <= 3) } },
  { find: 'Find {m:P(X>4)}', table: T4C, value: () => sumOver(T4C, (x) => x > 4), wrongs: { 0.57: () => sumOver(T4C, (x) => x >= 4), 0.67: () => sumOver(T4C, (x) => x <= 4) } },
  { find: 'Find {m:P(2<X<=5)}', table: T4D, value: () => sumOver(T4D, (x) => x > 2 && x <= 5), wrongs: { 0.81: () => sumOver(T4D, (x) => x >= 2 && x <= 5), 0.48: () => sumOver(T4D, (x) => x > 2 && x < 5) } },
  { find: '{m:P(X=x)=frac(x+5, 30)}', value: () => frac(8 + 9, 30), wrongs: { 0.8: () => frac(7 + 8 + 9, 30), 0.433: () => frac(6 + 7, 30) } },
  // lesson 5
  { find: '12 faces', value: () => frac(3, 12), wrongs: { 0.333: () => frac(4, 12), '1/3': () => frac(4, 12) } },
  { find: '{m:P(X=1)=0.04}. Find {m:n}', value: () => div(1, '0.04'), wrongs: {} },
  { find: 'whole numbers from 3 to 11', value: () => frac([7, 8, 9, 10, 11].length, 11 - 3 + 1), wrongs: { 0.444: () => frac(4, 9), 0.625: () => frac(5, 8) } },
  { find: 'multiple of 4', value: () => frac(Array.from({ length: 25 }, (_, i) => i + 1).filter((v) => v % 4 === 0).length, 25), wrongs: { 0.25: () => frac(1, 4) } },
  // lesson 6
  { find: 'the difference between the scores', value: () => chanceOfPairs((a, b) => Math.abs(a - b) === 2), wrongs: { '8/36': () => frac(8, 36), '1/9': () => frac(4, 36), 0.222: () => frac(2, 9), 0.2222: () => frac(2, 9) } },
  { find: 'the product of the two scores', value: () => chanceOfPairs((a, b) => a * b === 4), wrongs: { '1/18': () => frac(2, 36), 0.0833: () => frac(1, 12), 0.083: () => frac(1, 12) } },
  { find: 'tossed until it lands heads', value: () => mul('0.3', '0.3'), wrongs: { 0.063: () => mul('0.3', '0.3', '0.7'), 0.027: () => mul('0.3', '0.3', '0.3') } },
  { find: 'Use the 30 Novembers', value: () => tireeNovember().atLeastOne, wrongs: { 0.767: () => tireeNovember().none } },
  // flip it
  { find: '{m:P(X<=2)=0.47}', value: () => sub('0.83', '0.47'), wrongs: { 0.83: () => dec('0.83'), 0.35: () => sub('0.47', '0.12') } },
  { find: '{m:P(X<=4)=0.42}', value: () => sub(sub(1, '0.42'), '0.19'), wrongs: { 0.58: () => sub(1, '0.42'), 0.12: () => sub('0.42', '0.3') } },
  { find: '{m:P(X<=6)=0.4}', value: () => div(6, '0.4'), wrongs: { 2.4: () => mul(6, '0.4') } },
  { find: '{m:k=frac(1, 28)}', value: () => { let n = 0; let total = 0; while (total < 28) { n += 1; total += n; } assert.equal(total, 28); return frac(n); }, wrongs: { 28: () => frac(28) } },
  { find: '{m:P(X>=3)=0.31}', value: () => sub(sub(1, '0.31'), '0.13'), wrongs: { 0.69: () => sub(1, '0.31'), 0.21: () => sub('0.31', '0.1') } },
  // mixed review
  { find: '{m:P(X=x)=k(x+2)}', value: () => add(fromFormula([1, 2, 3, 4, 5], (x) => x + 2).p(4), fromFormula([1, 2, 3, 4, 5], (x) => x + 2).p(5)), wrongs: { 0.72: () => frac(5 + 6 + 7, 25), 0.48: () => frac(3 + 4 + 5, 25) } },
  { find: 'tickets numbered 1 to 50', value: () => frac(50 - 32 + 1, 50), wrongs: { 0.36: () => frac(50 - 33 + 1, 50) } },
  { find: 'Spinner A has three equal sectors', value: () => chanceOfPairs((a, b) => a + b === 3, [1, 2, 3], [1, 2]), wrongs: { '1/4': () => frac(1, 4), 0.333: () => frac(1, 3), 0.3333: () => frac(1, 3) } },
  { find: '{m:P(X=10)=0.46}', value: () => mul(3, kTable(['0.46'], [3, 2, 1])), wrongs: { 0.09: () => kTable(['0.46'], [3, 2, 1]), 0.18: () => mul(2, kTable(['0.46'], [3, 2, 1])) } },
  // exam style
  { find: '<b>(b)</b> [2 marks] Find {m:P(X>=2)}', value: () => sub(1, fromFormula([1, 2, 3, 4], (x) => x * (x + 1)).p(1)), wrongs: { 0.05: () => frac(2, 40), 0.8: () => frac(12 + 20, 40) } },
  { find: 'Find {m:P(S<=4)}', value: () => add(spinTotal(2), spinTotal(3), spinTotal(4)), wrongs: { 0.55: () => add(spinTotal(2), spinTotal(3)), 0.16: () => add(spinTotal(5), spinTotal(6)) } },
  { find: 'Write down {m:P(X=17)}', value: () => frac(1, 30), wrongs: { 0.0333: () => frac(1, 30), 0.033: () => frac(1, 30) } },
  { find: 'a factor of 30', value: () => frac(FACTORS_OF_30.length, 30), wrongs: { '8/30': () => frac(8, 30), '7/30': () => frac(FACTORS_OF_30.length - 1, 30), '6/30': () => frac(FACTORS_OF_30.length - 2, 30) } },
  { find: 'both numbers chosen are more than 24', value: () => mul(frac(6, 30), frac(6, 30)), wrongs: { '1/5': () => frac(6, 30), '2/5': () => add(frac(6, 30), frac(6, 30)) } },
];

/** Days of air frost in each November at Tiree, from the data set's CSV, and the estimates made from them. */
function tireeNovember() {
  const lines = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8').trim().split(/\r?\n/);
  const header = lines[0].split(',');
  const column = (name) => header.indexOf(name);
  const rows = lines.slice(1).map((line) => line.split(',')).filter((cells) => cells[column('station')] === 'Tiree' && cells[column('month')] === '11');
  const byYear = rows.map((cells) => [cells[column('year')], Number(cells[column('airfrost_days')])]);
  const count = (keep) => byYear.filter(([, days]) => keep(days)).length;
  return { byYear, none: frac(count((d) => d === 0), byYear.length), atLeastOne: frac(count((d) => d >= 1), byYear.length), counts: [0, 1, 2, 3].map((d) => count((days) => days === d)), estimated: rows.filter((cells) => cells[column('estimated')] === 'yes').map((cells) => cells[column('year')]) };
}

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question is in the table above, once (a new question cannot slip past these checks)', () => {
  const covered = TYPED.map((entry) => findQuestion(entry.find, taught));
  assert.equal(new Set(covered).size, TYPED.length, 'two table entries find the same question');
  const left = taught.filter((question) => !covered.includes(question)).map((question) => plain(question.text).slice(0, 80));
  assert.deepEqual(left, []);
});

test('every question says how to give its answer, and its key is the answer worked out here, written that way', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.value();
    const accuracy = statedAccuracy(question.text);
    const [key] = question.keys;
    switch (accuracy.kind) {
      case 'sf': {
        const expected = Number(toNumber(truth).toPrecision(accuracy.digits));
        if (Number(key) !== expected) problems.push(`${entry.find}: key ${key}, but ${toNumber(truth)} rounds to ${expected}`);
        if (significantDigits(key) !== accuracy.digits) problems.push(`${entry.find}: key ${key} is not written to ${accuracy.digits} significant figures`);
        if (key.endsWith('0')) problems.push(`${entry.find}: key ${key} ends in 0, which a student would drop`);
        if (distanceFromBoundary(toNumber(truth), accuracy.digits) <= 1e-6) problems.push(`${entry.find}: ${toNumber(truth)} is within 1e-6 of a rounding boundary`);
        break;
      }
      case 'simplest':
        if (!isFraction(key) || !same(parseKey(key), truth) || `${parseKey(key).n}/${parseKey(key).d}` !== key) problems.push(`${entry.find}: key ${key} is not the answer in its simplest form`);
        if (question.mode !== 'exact') problems.push(`${entry.find}: a simplest-form question must use data-mode="exact"`);
        if (!question.wrongs.some((wrong) => isFraction(wrong.value) && same(parseKey(wrong.value), truth))) problems.push(`${entry.find}: a simplest-form question needs a not-simplest wrong answer`);
        break;
      case 'fraction':
        if (!isFraction(key) || !same(parseKey(key), truth)) problems.push(`${entry.find}: key ${key} is not the answer as a fraction`);
        break;
      case 'whole':
        if (!/^\d+$/.test(key) || !same(parseKey(key), truth)) problems.push(`${entry.find}: key ${key} is not the answer as a whole number`);
        break;
      case 'exact':
        if (isFraction(key) || !same(parseKey(key), truth)) problems.push(`${entry.find}: key ${key} is not the exact decimal answer ${toNumber(truth)}`);
        break;
      default:
        problems.push(`${entry.find}: the question does not say how to give the answer`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every table a question prints is the one worked out here, and adds up to 1 (with the gap filled)', () => {
  for (const entry of TYPED.filter((item) => item.table)) {
    const question = findQuestion(entry.find, typed);
    assert.deepEqual(question.table, entry.table.map(([x, p]) => [String(x), p]), entry.find);
    const known = add(...entry.table.filter(([, p]) => p !== '?').map(([, p]) => p));
    const total = entry.table.some(([, p]) => p === '?') ? add(known, entry.value()) : known;
    assert.ok(same(total, 1), `${entry.find}: the table adds up to ${toNumber(total)}`);
  }
  // every question that prints a table is in the list above
  const withTables = typed.filter((question) => question.table.length > 0);
  assert.equal(withTables.length, TYPED.filter((item) => item.table).length);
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
      if (!showsValue(wrong.value, slip())) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${toNumber(slip())}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every key is accepted by the checker, a fraction key refuses its rounded decimal, and no two questions share an answer', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.ok(!matches('0.4444', findQuestion('show 5 or more', typed).keys, 'value'));
  const threeFigures = findQuestion('{m:P(X=x)=k(x+3)}', typed).keys;
  assert.ok(matches('0.278', threeFigures, 'value'));
  assert.ok(!matches('0.28', threeFigures, 'value'));
  assert.ok(!matches('0.2778', threeFigures, 'value'));
  assert.ok(!matches('8/30', findQuestion('a factor of 30', typed).keys, 'exact'));
  // Lesson 14 of the pilots: several questions on one idea must not share an answer.
  const seen = new Map();
  for (const entry of TYPED) {
    const value = toNumber(entry.value());
    const earlier = [...seen].find(([other]) => Math.abs(other - value) < 1e-12);
    assert.ok(!earlier, `"${entry.find}" has the same answer as "${earlier?.[1]}"`);
    seen.set(value, entry.find);
  }
});

// ---------- the worked and faded examples ----------
const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// [a piece of the faded example, the values its blanks expect, in order]
const FADED = [
  ['Two archers each shoot', () => [mul('0.4', '0.7'), mul('0.6', '0.3'), add(mul('0.6', '0.7'), mul('0.4', '0.3'))]],
  ['{m:P(X=2)=0.1}, {m:P(X=4)=k}', () => { const k = kTable(['0.1', '0.22'], [1, 3]); return [mul(4, k), k, mul(3, k)]; }],
  ['{m:P(X=x)=k(8-x)}', () => { const d = fromFormula([1, 2, 3, 4], (x) => 8 - x); return [d.total, d.k, d.p(1)]; }],
  ['probabilities 0.41, 0.3, 0.17 and 0.12', () => [add('0.41', '0.3'), sub(1, add('0.41', '0.3'))]],
  ['a random digit from 0 to 9', () => [frac(10), frac(7), frac(7, 10)]],
  ['Two fair spinners are each numbered 1 to 4', () => [frac(16), frac(3), chanceOfPairs((a, b) => a + b === 6, [1, 2, 3, 4], [1, 2, 3, 4])]],
  ['{m:P(X<=1)=0.49}', () => [sub('0.49', '0.3'), sub('0.93', '0.49'), sub(1, '0.93')]],
];

test('every faded example\'s blanks expect the right values, and no blank is the answer to a question', () => {
  const blanks = [];
  for (const [fragment, expected] of FADED) {
    const block = findWorked(fragment);
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    const values = expected();
    assert.equal(onPage.length, values.length, `${fragment}: ${onPage.length} blanks`);
    onPage.forEach((answer, i) => assert.ok(showsValue(answer, values[i]), `${fragment}: blank ${i + 1} is ${answer}, expected ${toNumber(values[i])}`));
    blanks.push(...values.filter((value) => value.d !== 1n));
  }
  assert.equal(WORKED.filter((block) => /class="blank"/.test(block)).length, FADED.length, 'every faded example is checked');
  const keys = TYPED.map((entry) => entry.value());
  for (const blank of blanks) assert.ok(!keys.some((key) => same(key, blank)), `a blank's value ${toNumber(blank)} is also a question's answer`);
});

test('the worked examples and the lesson text add up', () => {
  const page = SOURCE;
  const has = (text) => assert.ok(page.includes(text), text);
  // lesson 1: three coins, and the two checks
  const heads = [0, 1, 2, 3].map((h) => frac([0, 1, 2, 3, 4, 5, 6, 7].filter((outcome) => outcome.toString(2).split('').filter((bit) => bit === '1').length === h).length, 8));
  assert.deepEqual(heads.map((p) => `${p.n}/${p.d}`), ['1/8', '3/8', '3/8', '1/8']);
  has('{m:P(X=0)=frac(1, 8)}, {m:P(X=1)=frac(3, 8)}, {m:P(X=2)=frac(3, 8)} and {m:P(X=3)=frac(1, 8)}');
  assert.ok(same(add(mul('0.9', '0.2'), mul('0.1', '0.8')), '0.26') && same(mul('0.1', '0.2'), '0.02') && same(mul('0.9', '0.8'), '0.72'));
  has('{m:P(Y=1)=0.18+0.08=0.26}');
  // lesson 2: the example, finding k, and the table that is not a distribution
  has('{m:P(X=3)=1-0.15-0.3-0.2=0.35}');
  assert.ok(same(kTable(['0.4'], [1, 2, 3]), '0.1'));
  assert.ok(same(add('0.5', '0.45', '0.15', '-0.1'), 1));
  // lesson 3: kx and kx^2
  assert.ok(same(fromFormula([1, 2, 3, 4, 5], (x) => x).k, frac(1, 15)) && same(fromFormula([1, 2, 3, 4, 5], (x) => x).p(4), frac(4, 15)));
  const square = fromFormula([1, 2, 3], (x) => x * x);
  assert.ok(same(square.k, frac(1, 14)) && Number(toNumber(square.p(3)).toPrecision(3)) === 0.643);
  has('{m:P(X=3)=frac(9, 14)=0.642857}');
  // the powers of 2 halve each time, so 2^0 = 1; and k/x over the denominator 4
  assert.deepEqual([3, 2, 1, 0].map((power) => 2 ** power), [8, 4, 2, 1]);
  has('{m:2^3=8}, {m:2^2=4} and {m:2^1=2}');
  assert.ok(same(add(frac(4, 4), frac(2, 4), frac(1, 4)), frac(7, 4)));
  has('{m:frac(4k, 4)+frac(2k, 4)+frac(k, 4)=frac(7k, 4)}');
  assert.equal(Number((9 / 14).toFixed(6)), 0.642857);
  // lesson 4: the running example, the worked example and the formula
  const running = [[0, '0.08'], [1, '0.22'], [2, '0.35'], [3, '0.25'], [4, '0.1']];
  assert.ok(same(add(...running.map(([, p]) => p)), 1));
  assert.ok(same(sumOver(running, (x) => x <= 2), '0.65') && same(sumOver(running, (x) => x < 2), '0.3') && same(sumOver(running, (x) => x >= 3), '0.35'));
  const worked = [[1, '0.12'], [2, '0.2'], [3, '0.31'], [4, '0.23'], [5, '0.14']];
  assert.ok(same(add(...worked.map(([, p]) => p)), 1));
  assert.ok(same(sumOver(worked, (x) => x <= 3), '0.63') && same(sumOver(worked, (x) => x > 3), '0.37') && same(sumOver(worked, (x) => x >= 2 && x < 5), '0.74'));
  assert.deepEqual([1, 2, 3, 4, 5].map((x) => toNumber(sumOver(worked, (v) => v <= x))), [0.12, 0.32, 0.63, 0.86, 1]);
  // the Flip it's range as a difference of cumulative probabilities, on the same table
  assert.ok(same(sub(sumOver(worked, (x) => x <= 4), sumOver(worked, (x) => x <= 1)), sumOver(worked, (x) => x > 1 && x <= 4)));
  has('{m:P(1<X<=4)=P(X<=4)-P(X<=1)=0.86-0.12=0.74}');
  has('{m:1<X<=4} is two conditions at once');
  has('are 0.12, 0.32, 0.63, 0.86 and 1');
  const plusTwo = fromFormula([0, 1, 2, 3, 4], (x) => x + 2);
  assert.ok(same(plusTwo.total, 20) && same(add(plusTwo.p(3), plusTwo.p(4)), frac(11, 20)));
  // lesson 5: the spinner
  assert.ok(same(frac(3, 8), frac([6, 7, 8].length, 8)) && same(frac([3, 4, 5, 6].length, 8), frac(1, 2)));
  // lesson 6: the larger score table, its counts and formula, and the cafe's ovens
  const grid = [...SOURCE.matchAll(/<tr><th scope="row">(\d)<\/th>((?:<td>\d<\/td>){6})<\/tr>/g)].map((row) => [Number(row[1]), [...row[2].matchAll(/<td>(\d)<\/td>/g)].map((cell) => Number(cell[1]))]);
  assert.equal(grid.length, 6);
  for (const [first, cells] of grid) cells.forEach((cell, i) => assert.equal(cell, Math.max(first, i + 1), `larger score of ${first} and ${i + 1}`));
  assert.deepEqual(DICE.map((d) => grid.flatMap(([, cells]) => cells).filter((cell) => cell === d).length), [1, 3, 5, 7, 9, 11]);
  assert.deepEqual([6, 11, 15, 8].map((count) => count / 40), [0.15, 0.275, 0.375, 0.2]);
  assert.equal(6 + 11 + 15 + 8, 40);
  assert.equal(DICE.map((d) => grid.flatMap(([, cells]) => cells).filter((cell) => cell === d).length)[3], 2 * 4 - 1);
  // the uniform counting example: 3 to 5 is three numbers, and 0 to 20 is 21
  assert.equal([3, 4, 5].length, 5 - 3 + 1);
  assert.equal(Array.from({ length: 21 }, (_, i) => i).length, 20 - 0 + 1);
  has('So there are 21 whole numbers from 0 to 20.');
  // flip it worked examples
  assert.deepEqual([[0.15, 0], [0.4, 0.15], [0.8, 0.4], [1, 0.8]].map(([a, b]) => toNumber(sub(String(a), String(b)))), [0.15, 0.25, 0.4, 0.2]);
  assert.ok(same(sub('0.45', '0.2'), '0.25') && same(sub(1, add('0.2', '0.25', '0.15')), '0.4'));
  // exam: k = 1/40, P(S = 4) = 0.29 and the whole spinner distribution adds up to 1
  assert.ok(same(fromFormula([1, 2, 3, 4], (x) => x * (x + 1)).k, frac(1, 40)));
  assert.ok(same(spinTotal(4), '0.29') && same(spinTotal(2), '0.25') && same(spinTotal(3), '0.3'));
  assert.ok(same(add(...[2, 3, 4, 5, 6].map(spinTotal)), 1));
});

test('every sum, difference and product the page writes out adds up, to the places it shows', () => {
  // A reader who checks "0.27+0.38+0.09=0.74" on a calculator must get the value printed after the "=".
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const sum = /(?:^|[^\d.*^])((?:\d+\.\d+|\d+)(?:[-+](?:\d+\.\d+|\d+))+)$/.exec(sides[i]);
      const product = /(?:^|[^\d.*^+-])((?:\d+(?:\.\d+)?)(?:\*\d+(?:\.\d+)?)+)$/.exec(sides[i]);
      const shown = /^(\d+(?:\.\d+)?)$/.exec(sides[i + 1])?.[1];
      if (!shown) continue;
      let value;
      if (sum) value = sum[1].match(/[-+]?[\d.]+/g).reduce((total, term) => add(total, term.replace('+', '')), frac(0));
      else if (product) value = mul(...product[1].split('*'));
      else continue;
      checked += 1;
      if (!showsValue(shown, value)) problems.push(`${sides[i]}=${shown} (it is ${toNumber(value)})`);
    }
  }
  assert.ok(checked >= 40, `${checked} sums checked`);
  assert.deepEqual(problems, []);
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };

test('every multiple-choice question has three options and one right one, and the facts behind them are true', () => {
  for (const question of choices) {
    const options = optionsOf(question);
    assert.equal(options.length, 3, plain(question.text));
    assert.equal(options.filter((option) => option.correct).length, 1, plain(question.text));
  }
  assert.match(rightOption('Which two events are mutually exclusive'), /score is 1, and the score is more than 4/);
  assert.match(rightOption('Which of these is a discrete random variable'), /number of emails/);
  assert.match(rightOption('{m:S} is the number of sixes'), /^0, 1 and 2$/);
  assert.match(rightOption('{m:P(M=4)=0.05}. What does this say'), /exactly 4 goals in a match is 0\.05$/);
  // the three lists of probabilities: only the first adds up to 1 with none negative
  assert.ok(same(add('0.2', '0.35', '0.45'), 1) && same(add('0.4', '0.35', '0.3'), '1.05') && same(add('0.6', '0.5', '-0.1'), 1));
  assert.match(rightOption('Which list of probabilities'), /0\.2, 0\.35 and 0\.45/);
  assert.ok(same(add(frac(2, 12), frac(3, 12), frac(4, 12)), frac(9, 12)));
  assert.match(rightOption('{m:P(X=x)=frac(x, 12)}'), /less than 1/);
  assert.match(rightOption('takes the whole numbers 0 to 9. Which of these is equal to {m:P(X>=7)}'), /^One minus the probability that X is at most 6$/);
  assert.match(rightOption('Which of these has a discrete uniform distribution'), /ten-sided/);
  assert.ok(!same(chanceOfPairs((a, b) => a + b === 7), chanceOfPairs((a, b) => a + b === 2)));
  assert.match(rightOption('poor model for Novembers at Tiree'), /climate may change/);
  assert.match(rightOption('fed from the same fuel tank'), /not independent/);
  assert.match(rightOption('guess the number of sweets'), /round numbers/);
  assert.match(rightOption('birthday cakes'), /fewer people live in the village/);
  // spot the mistake
  assert.ok(same(add('0.25', '0.3', '0.35', '0.2'), '1.1'));
  assert.match(rightOption('<b>Asha says:</b>'), /add up to 1\.1/);
  const bilal = fromFormula([1, 2, 3], (x) => x + 6);
  assert.ok(same(bilal.total, 24) && same(bilal.k, frac(1, 24)) && same(mul(frac(1, 3), bilal.total), 8));
  assert.match(rightOption('<b>Bilal says:</b>'), /7k, 8k and 9k, which add up to 24k, so k is one twenty-fourth/);
  assert.match(rightOption('<b>Chloe says:</b>'), /stops at P\(X = 4\)$/);
  assert.match(rightOption('<b>Dmitri says:</b>'), /at most 3$/);
  const spinnerOneToThree = [1, 2, 3];
  assert.ok(same(chanceOfPairs((a, b) => a + b === 6, spinnerOneToThree, spinnerOneToThree), frac(1, 9)));
  assert.ok(!same(chanceOfPairs((a, b) => a + b === 4, spinnerOneToThree, spinnerOneToThree), frac(1, 9)));
  assert.match(rightOption('<b>Elif says:</b>'), /1\/9$/);
  assert.match(rightOption('Which formula gives it'), /5 minus x, all over 10/);
  assert.match(rightOption('Which of these is equal to {m:P(3<X<=7)}'), /at most 7, minus the probability that X is at most 3$/);
});

// ---------- the figures ----------
const barsOf = (svg) => [...svg.matchAll(/data-x="(-?[\d.]+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
const titleAndDesc = (svg) => [/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1], /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]];

test('every figure is drawn from the distribution worked out here, and is on the page once', () => {
  const close = (bars, expected) => bars.length === expected.length && bars.every(([x, p], i) => x === expected[i][0] && Math.abs(p - toNumber(expected[i][1])) < 1e-6);
  const expected = {
    'discrete-distributions-three-coins': [0, 1, 2, 3].map((h) => [h, frac([1, 3, 3, 1][h], 8)]),
    'discrete-distributions-cumulative': [[1, '0.12'], [2, '0.2'], [3, '0.31'], [4, '0.23'], [5, '0.14']],
    'discrete-distributions-uniform-spinner': [1, 2, 3, 4, 5, 6, 7, 8].map((x) => [x, frac(1, 8)]),
    'discrete-distributions-larger-score': DICE.map((d) => [d, chanceOfPairs((a, b) => Math.max(a, b) === d)]),
    'discrete-distributions-which-formula': [1, 2, 3, 4].map((x) => [x, frac(5 - x, 10)]),
  };
  for (const id of ['at-most', 'between', 'at-least']) expected[`discrete-distributions-${id}`] = [[0, '0.08'], [1, '0.22'], [2, '0.35'], [3, '0.25'], [4, '0.1']];
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(expected), 'discrete-distributions-number-lines', 'discrete-distributions-two-checks'].sort());
  for (const [id, table] of Object.entries(expected)) {
    const svg = FIGURES[id]();
    assert.ok(close(barsOf(svg), table), `${id}: the bars are ${JSON.stringify(barsOf(svg))}`);
    assert.equal(SOURCE.split(`{fig:${id}}`).length - 1, 1, `${id} is on the page once`);
    const [, desc] = titleAndDesc(svg);
    for (const [, p] of table) assert.ok(desc.includes(String(Number(toNumber(p).toFixed(4)))), `${id}: the description gives the height ${toNumber(p)}`);
  }
});

const chartBars = (svg) => [...svg.matchAll(/<rect class="(?:stat-bar|bar-hatch)"([^>]*)>/g)].map((found) => ({ hatched: /data-highlight="true"/.test(found[1]), x: Number(/data-x="(\d+)"/.exec(found[1])[1]), height: Number(/data-p="([\d.e-]+)"/.exec(found[1])[1]) }));
const hatchedOf = (svg) => chartBars(svg).filter((bar) => bar.hatched).map((bar) => bar.x);
const chartLabel = (svg) => /data-chart-label="[^"]*"[^>]*>([^<]*)</.exec(svg)[1];
const dotsOf = (svg) => [1, 2, 3, 4].map((row) => [...svg.matchAll(new RegExp(`data-row="${row}" data-value="(\\d+)"`, 'g'))].map((found) => Number(found[1])));
/** The whole numbers 0 to 10 that pass `takes`. */
const counted = (takes) => Array.from({ length: 11 }, (_, x) => x).filter(takes);

test('the phrase charts hatch the values the phrase takes in, and the number lines dot them', () => {
  for (const [id, takes, words] of [['at-most', (x) => x <= 2, 'at most 2'], ['between', (x) => 1 < x && x <= 4, 'more than 1, at most 4'], ['at-least', (x) => x >= 3, 'at least 3: the bars left over']]) {
    const svg = FIGURES[`discrete-distributions-${id}`]();
    assert.deepEqual(hatchedOf(svg), [0, 1, 2, 3, 4].filter(takes), id);
    assert.equal(chartLabel(svg), words);
  }
  const lines = FIGURES['discrete-distributions-number-lines']();
  assert.deepEqual(dotsOf(lines), [counted((x) => x <= 4), counted((x) => x < 4), counted((x) => x >= 4), counted((x) => x > 4)]);
  assert.equal(SOURCE.split('{fig:discrete-distributions-number-lines}').length - 1, 1);
});

test('the question figure gives its heights but never the formula it asks for', () => {
  const [title, desc] = titleAndDesc(FIGURES['discrete-distributions-which-formula']());
  for (const giveaway of ['5 minus', '5 - x', '(5 - x)', 'over 10', 'formula']) {
    assert.ok(!title.includes(giveaway) && !desc.includes(giveaway), `"${giveaway}" in the question figure`);
  }
  const q = findQuestion('Which formula gives it', choices);
  assert.match(q.block, /<p class="qtext">[\s\S]*?<\/p>\s*<figure class="qfig-lg">\{fig:discrete-distributions-which-formula\}<\/figure>/);
});

// ---------- the data set ----------

test('the Tiree November table and its answer are the data set\'s own values', () => {
  const tiree = tireeNovember();
  assert.equal(tiree.byYear.length, 30);
  const table = /<table class="data-table" id="tiree-november-frost">([\s\S]*?)<\/table>/.exec(SOURCE)[1];
  const shown = [...table.matchAll(/<tr><td>(\d{4})<\/td><td>(\d+)<\/td><td>(\d{4})<\/td><td>(\d+)<\/td><\/tr>/g)].flatMap((row) => [[row[1], Number(row[2])], [row[3], Number(row[4])]]).sort();
  assert.deepEqual(shown, [...tiree.byYear].sort());
  assert.deepEqual(tiree.counts, [23, 2, 3, 2]);
  assert.ok(same(tiree.atLeastOne, frac(7, 30)));
  assert.deepEqual(tiree.estimated, ['2020']);
  const solution = findQuestion('Use the 30 Novembers', typed).working;
  for (const text of ['two with 1, three with 2, two with 3', '{m:P(A=0)=frac(23, 30)}', '{m:P(A=1)=frac(2, 30)}', '{m:P(A=2)=frac(3, 30)}', '{m:P(A=3)=frac(2, 30)}']) assert.ok(solution.includes(text), text);
  assert.ok(SOURCE.includes('In the 2020 row the Met Office marks a value as estimated'));
});

// ---------- the exam section ----------

test('every exam part has a mark scheme with one line per mark, and the marks in the headings add up', () => {
  const exam = SOURCE.slice(SOURCE.indexOf('<section class="exam-section">'));
  for (const [, heading, body] of exam.matchAll(/<h3>Question \d \((\d+) marks\)<\/h3>([\s\S]*?)(?=<h3>|<\/section>)/g)) {
    const parts = [...body.matchAll(/data-marks="(\d+)"/g)].map((found) => Number(found[1]));
    assert.equal(parts.reduce((a, b) => a + b, 0), Number(heading), `a question worth ${heading} marks`);
  }
  for (const question of QUESTIONS.filter((item) => item.marks > 0)) {
    const lines = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1].match(/<li>/g) ?? []).length;
    assert.equal(lines, question.marks, plain(question.text).slice(0, 60));
  }
});

test('the two-checks tree gives the distribution the worked example finds', () => {
  const svg = FIGURES['discrete-distributions-two-checks']();
  const branches = [...svg.matchAll(/data-path="([\d.]+)" data-p="([\d.]+)">[\s\S]*?text-anchor="start">([^<]*(?:<tspan[^>]*>[^<]*<\/tspan>[^<]*)*)<\/text>/g)].map((m) => ({ path: m[1], p: Number(m[2]), label: m[3].replace(/<[^>]+>/g, '') }));
  const first = Object.fromEntries(branches.filter((b) => !b.path.includes('.')).map((b) => [b.path, b.p]));
  const totals = [0, 0, 0];
  for (const b of branches.filter((each) => each.path.includes('.'))) totals[Number(b.label.at(-1))] += first[b.path[0]] * b.p;
  assert.deepEqual(totals.map((t) => Number(t.toFixed(6))), [0.02, 0.26, 0.72]);
});
