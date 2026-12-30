// Checks for the Statistics "The binomial distribution" page (src/pages/courses/a-level-statistics/binomial.html) that a
// general test cannot make. It is the pilot for the distribution topics, so it sets the pattern:
//  - every answer key, wrong-answer value, hint number, solution number and mark-scheme value is worked out again HERE,
//    from n and p, with this file's own binomial code (two separate ways, checked against each other), never from the
//    page's figures or any shared helper;
//  - every key is written to exactly the accuracy its question states ("to 4 decimal places", "to 3 significant
//    figures"), never ends in a 0 that a student would drop, and its unrounded value is not within 1e-6 of a rounding
//    boundary, so a correctly rounded answer cannot be marked wrong by a hair;
//  - a complement or a difference of two cumulative probabilities is also worked out the way a student who writes each
//    calculator value to 4 decimal places (or reads them from a table) would: that route must give the same key, or
//    the key must list both values with ";";
//  - every wrong-answer value is a named slip, and is not also a right answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/binomial.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const PAGE = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-statistics', 'binomial.html');
const SOURCE = readStatsPage(PAGE);

// ---------- this file's own binomial distribution ----------

/** n choose r by multiplying up (whole numbers all the way for the n used here). */
function choose(n, r) {
  if (r < 0 || r > n) return 0;
  let ways = 1;
  for (let i = 1; i <= r; i += 1) ways = (ways * (n - r + i)) / i;
  return ways;
}
/** P(X = x) straight from the formula. */
const formulaPmf = (n, p, x) => choose(n, x) * p ** x * (1 - p) ** (n - x);
/** P(X = 0), P(X = 1), ... by the ratio P(x + 1) / P(x) = (n - x) p / ((x + 1)(1 - p)): a second, separate method. */
function recurrencePmf(n, p) {
  const table = [(1 - p) ** n];
  for (let x = 0; x < n; x += 1) table.push((table[x] * (n - x) * p) / ((x + 1) * (1 - p)));
  return table;
}

const round = (value, places) => Math.round(value * 10 ** places) / 10 ** places;

/** A binomial distribution B(n, p) with the probabilities a page asks for. */
function binomial(n, p) {
  const byRecurrence = recurrencePmf(n, p);
  const eq = (x) => {
    const value = formulaPmf(n, p, x);
    if (x >= 0 && x <= n) assert.ok(Math.abs(value - byRecurrence[x]) < 1e-12, `B(${n}, ${p}): the two methods disagree at x = ${x}`);
    return value;
  };
  const le = (x) => { let total = 0; for (let i = 0; i <= Math.min(x, n); i += 1) total += eq(i); return total; };
  // The values a student writes down to 4 decimal places (from the calculator, or from a table).
  const le4 = (x) => round(le(x), 4);
  return {
    n, p, eq, le, le4,
    ge: (x) => 1 - le(x - 1),
    between: (low, high) => le(high) - le(low - 1),
    mean: n * p,
    // the same, from values written to 4 decimal places
    geRoute: (x) => 1 - le4(x - 1),
    betweenRoute: (low, high) => le4(high) - le4(low - 1),
  };
}

test('the binomial code here is right: it adds up to 1, matches hand-worked values and the binomial expansion', () => {
  for (const [n, p] of [[5, 0.4], [8, 0.35], [20, 0.25], [60, 0.12]]) {
    const b = binomial(n, p);
    assert.ok(Math.abs(b.le(n) - 1) < 1e-12, `B(${n}, ${p}) adds up to 1`);
    assert.ok(Math.abs(b.ge(0) - 1) < 1e-12);
  }
  // B(5, 0.4) by hand: 0.6^5 and 5 x 0.4 x 0.6^4
  assert.ok(Math.abs(binomial(5, 0.4).eq(0) - 0.07776) < 1e-15);
  assert.ok(Math.abs(binomial(5, 0.4).eq(1) - 0.2592) < 1e-15);
  assert.equal(choose(9, 4), 126);
  assert.equal(choose(20, 18), 190);
  // B(4, 1/6) P(X = 2) is exactly 150/1296
  assert.ok(Math.abs(binomial(4, 1 / 6).eq(2) - 150 / 1296) < 1e-15);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ' };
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
  const places = /to (\d) decimal places/.exec(questionText);
  if (places) return { kind: 'dp', digits: Number(places[1]) };
  const figures = /to (\d) significant figures/.exec(questionText);
  if (figures) return { kind: 'sf', digits: Number(figures[1]) };
  return { kind: 'exact' };
}
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
const significantDigits = (text) => text.replace('.', '').replace(/^0+/, '').length;
const roundAs = (value, accuracy) => (accuracy.kind === 'dp' ? round(value, accuracy.digits) : Number(value.toPrecision(accuracy.digits)));
/** How far the unrounded value is from the nearest rounding boundary at that accuracy (0.5 of the last digit). */
function distanceFromBoundary(value, accuracy) {
  const places = accuracy.kind === 'dp' ? accuracy.digits : accuracy.digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = value * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
const numberOf = (text) => { const fraction = /^(\d+)\/(\d+)$/.exec(text); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text); };
/** A shown value agrees with the truth when it is the truth rounded to the digits shown. */
const showsValue = (shown, truth) => Math.abs(numberOf(shown) - truth) <= 0.5 * 10 ** -decimalsIn(shown) + 1e-12;

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. dist: [n, p] (or none). value: the exact answer. route: the
// answer from 4-decimal-place values, for a complement or a difference. wrongs: each wrong-answer value and its slip.
// ns: other n whose values the working shows (trying values of n). also: other values the working shows.
const smallestN = (works) => { for (let n = 1; n <= 500; n += 1) if (works(n)) return n; throw new Error('no n'); };

const TYPED = [
  // warm-up and recap
  { find: 'Work out {m:nCr(9, 4)}', value: () => choose(9, 4), wrongs: { 3024: () => 9 * 8 * 7 * 6 } },
  { find: 'A spinner lands on red with probability 0.3', value: () => 0.3 * (1 - 0.3), wrongs: { 0.09: () => 0.3 * 0.3, 1: () => 0.3 + 0.7 } },
  { find: 'takes the values 0, 1 and 2', value: () => 1 - 0.2 - 0.45, wrongs: { 0.65: () => 0.2 + 0.45 } },
  { find: 'Work out {m:0.4^3}', value: () => 0.4 ** 3, wrongs: { 1.2: () => 0.4 * 3, 0.64: () => 0.16 * 4 } },
  { find: 'Work out {m:1-0.8721}', value: () => 1 - 0.8721, wrongs: {} },
  // lesson 1
  { find: 'grows with probability 0.8, independently', value: () => 1 - 0.8, wrongs: { 0.8: () => 0.8, 24: () => 24 } },
  { find: 'rolls that score more than 4', value: () => 2 / 6, wrongs: { '2/6': () => 2 / 6, 0.3333: () => 1 / 3, 0.333: () => 1 / 3, 0.33: () => 1 / 3, '1/2': () => 3 / 6, '1/6': () => 1 / 6 } },
  // lesson 2: P(X = x)
  { find: 'B(6, 0.3)}. Use the formula', dist: [6, 0.3], value: (b) => b.eq(2), wrongs: { 0.0216: () => 0.3 ** 2 * 0.7 ** 4, 0.0595: () => choose(6, 2) * 0.3 ** 4 * 0.7 ** 2 } },
  { find: 'B(10, 0.25)}. Find {m:P(X=3)}', dist: [10, 0.25], value: (b) => b.eq(3), wrongs: { 0.0021: () => 0.25 ** 3 * 0.75 ** 7, 0.0031: () => choose(10, 3) * 0.25 ** 7 * 0.75 ** 3 } },
  { find: 'B(12, 0.6)}. Find the probability that every trial', dist: [12, 0.6], value: (b) => b.eq(12), wrongs: { 0.0022: (b) => b.eq(12), 0.0000168: (b) => b.eq(0) } },
  { find: 'B(11, 0.15)}. Find the probability of no successes', dist: [11, 0.15], value: (b) => b.eq(0), wrongs: { 0.3248: (b) => b.eq(1) } },
  { find: 'A fair dice is rolled 8 times', dist: [8, 1 / 6], value: (b) => b.eq(2), wrongs: { 0.0093: () => (1 / 6) ** 2 * (5 / 6) ** 6 } },
  { find: 'B(9, 0.45)}. Find {m:P(X=5)}', dist: [9, 0.45], value: (b) => b.eq(5), wrongs: { 0.0017: () => 0.45 ** 5 * 0.55 ** 4, 0.26: () => choose(9, 5) * 0.45 ** 4 * 0.55 ** 5 } },
  // lesson 3: at most, less than
  { find: 'B(14, 0.35)}. Find {m:P(X<=5)}', dist: [14, 0.35], value: (b) => b.le(5), wrongs: { 0.2178: (b) => b.eq(5), 0.4227: (b) => b.le(4) } },
  { find: 'B(25, 0.1)}. Find {m:P(X<=2)}', dist: [25, 0.1], value: (b) => b.le(2), wrongs: { 0.2659: (b) => b.eq(2), 0.2712: (b) => b.le(1) } },
  { find: 'B(18, 0.55)}. Find {m:P(X<11)}', dist: [18, 0.55], value: (b) => b.le(10), wrongs: { 0.7742: (b) => b.le(11) } },
  { find: 'B(30, 0.2)}. Find the probability of exactly 6', dist: [30, 0.2], value: (b) => b.eq(6), wrongs: { 0.607: (b) => b.le(6) } },
  { find: 'B(16, 0.65)}. Find the probability that {m:X} is at most 12', dist: [16, 0.65], value: (b) => b.le(12), wrongs: { 0.7108: (b) => b.le(11) } },
  { find: '40 light bulbs are tested', dist: [40, 0.04], value: (b) => b.le(2), wrongs: { 0.521: (b) => b.le(1), 0.2646: (b) => b.eq(2) } },
  // lesson 4: at least, more than
  { find: 'B(20, 0.3)}. Find {m:P(X>=6)}', dist: [20, 0.3], value: (b) => b.ge(6), route: (b) => b.geRoute(6), wrongs: { 0.392: (b) => b.ge(7), 0.4164: (b) => b.le(5) } },
  { find: 'B(12, 0.7)}. Find {m:P(X>9)}', dist: [12, 0.7], value: (b) => b.ge(10), route: (b) => b.geRoute(10), wrongs: { 0.4925: (b) => b.ge(9), 0.7472: (b) => b.le(9) } },
  { find: 'B(35, 0.15)}. Find the probability of at least one', dist: [35, 0.15], value: (b) => b.ge(1), route: (b) => b.geRoute(1), wrongs: { 0.0034: (b) => b.eq(0) } },
  { find: 'B(22, 0.5)}. Find {m:P(X>=15)}', dist: [22, 0.5], value: (b) => b.ge(15), route: (b) => b.geRoute(15), wrongs: { 0.0262: (b) => b.ge(16), 0.9331: (b) => b.le(14) } },
  { find: 'Each scratch card in a large batch', dist: [50, 0.08], value: (b) => b.ge(6), route: (b) => b.geRoute(6), wrongs: { 0.371: (b) => b.ge(5), 0.7919: (b) => b.le(5) } },
  { find: 'B(10, 0.85)}. Find {m:P(X>=9)}', dist: [10, 0.85], value: (b) => b.ge(9), route: (b) => b.geRoute(9), wrongs: { 0.1969: (b) => b.ge(10), 0.3474: (b) => b.eq(9) } },
  // lesson 5: between
  { find: 'B(15, 0.5)}. Find {m:P(5<=X<=9)}', dist: [15, 0.5], value: (b) => b.between(5, 9), route: (b) => b.betweenRoute(5, 9), wrongs: { 0.6982: (b) => b.between(6, 9) } },
  { find: 'B(28, 0.25)}. Find {m:P(4<X<=10)}', dist: [28, 0.25], value: (b) => b.between(5, 10), route: (b) => b.betweenRoute(5, 10), wrongs: { 0.877: (b) => b.between(4, 10) } },
  { find: 'B(40, 0.3)}. Find {m:P(10<=X<15)}', dist: [40, 0.3], value: (b) => b.between(10, 14), route: (b) => b.betweenRoute(10, 14), wrongs: { 0.6889: (b) => b.between(10, 15) } },
  { find: 'B(19, 0.6)}. Find {m:P(8<X<=13)}', dist: [19, 0.6], value: (b) => b.between(9, 13), route: (b) => b.betweenRoute(9, 13), wrongs: { 0.8018: (b) => b.between(8, 13) } },
  { find: 'each of 60 customers pays in cash', dist: [60, 0.12], value: (b) => b.between(5, 10), route: (b) => b.betweenRoute(5, 10), wrongs: { 0.6416: (b) => b.between(6, 10) } },
  // lesson 6: the mean
  { find: 'B(45, 0.4)}. Find the mean', dist: [45, 0.4], value: (b) => b.mean, wrongs: { 112.5: () => 45 / 0.4 } },
  { find: 'B(26, 0.35)}. Find the mean', dist: [26, 0.35], value: (b) => b.mean, wrongs: { 9: (b) => Math.round(b.mean) } },
  { find: 'B(25, p)} and the mean of {m:X} is 7.5', value: () => 7.5 / 25, wrongs: { 3.3333: () => 25 / 7.5, 3.333: () => 25 / 7.5, 3.33: () => 25 / 7.5, 187.5: () => 25 * 7.5 } },
  { find: 'B(n, 0.35)} and the mean of {m:X} is 14', value: () => 14 / 0.35, wrongs: { 4.9: () => 14 * 0.35 } },
  { find: 'B(32, 0.25)}. Find the probability that {m:X} is more than its mean', dist: [32, 0.25], value: (b) => b.ge(Math.floor(b.mean) + 1), route: (b) => b.geRoute(9), wrongs: { 0.5675: (b) => b.ge(8), 0.5935: (b) => b.le(8) } },
  // flip it: n or p from a probability
  { find: 'probability 0.15, independently. Find the smallest number of trials', dist: [8, 0.15], ns: [7], value: () => smallestN((n) => 1 - 0.85 ** n > 0.7), wrongs: { 7: () => smallestN((n) => 1 - 0.85 ** n > 0.7) - 1 } },
  { find: 'probability 0.6, independently. Find the smallest number of trials', dist: [7, 0.6], value: () => smallestN((n) => 0.6 ** n < 0.03), wrongs: { 6: () => smallestN((n) => 0.6 ** n < 0.03) - 1 } },
  { find: 'B(4, p)} and {m:P(X=0)=0.0256}', dist: [4, 0.6], value: () => 1 - 0.0256 ** (1 / 4), wrongs: { 0.4: () => 0.0256 ** (1 / 4) } },
  { find: 'the probability of 6 successes is 0.0754', dist: [6, 0.65], value: () => 0.0754 ** (1 / 6), wrongs: { 0.35: () => 1 - 0.0754 ** (1 / 6) } },
  { find: 'B(n, 0.3)}. Find the smallest {m:n}', dist: [14, 0.3], ns: [13], value: () => smallestN((n) => binomial(n, 0.3).ge(2) > 0.95), wrongs: { 13: () => smallestN((n) => binomial(n, 0.3).ge(2) > 0.95) - 1 } },
  { find: 'A fair coin is flipped {m:n} times', value: () => smallestN((n) => 0.5 ** n <= 1 / 64), wrongs: { 32: () => 64 / 2 } },
  // mixed review
  { find: 'B(13, 0.2)}. Find {m:P(X=3)}', dist: [13, 0.2], value: (b) => b.eq(3), wrongs: { 0.0009: () => 0.2 ** 3 * 0.8 ** 10 } },
  { find: 'B(21, 0.65)}. Find the probability that {m:X} is at least 16', dist: [21, 0.65], value: (b) => b.ge(16), route: (b) => b.geRoute(16), wrongs: { 0.0924: (b) => b.ge(17), 0.7991: (b) => b.le(15) } },
  { find: 'B(17, 0.3)}. Find {m:P(2<X<6)}', dist: [17, 0.3], value: (b) => b.between(3, 5), route: (b) => b.betweenRoute(3, 5), wrongs: { 0.6978: (b) => b.between(3, 6), 0.3949: (b) => b.between(4, 5) } },
  { find: 'each of 80 emails is spam', dist: [80, 0.05], value: (b) => b.mean, wrongs: { 1600: () => 80 / 0.05 } },
  { find: 'B(26, 0.15)}. Find the probability that {m:X} is fewer than 4', dist: [26, 0.15], value: (b) => b.le(3), wrongs: { 0.6505: (b) => b.le(4) } },
  { find: 'B(n, 0.4)} has mean 10', value: () => 10 / 0.4, wrongs: { 4: () => 10 * 0.4 } },
  { find: 'B(9, 0.75)}. Find {m:P(X>6)}', dist: [9, 0.75], value: (b) => b.ge(7), route: (b) => b.geRoute(7), wrongs: { 0.3003: (b) => b.ge(8), 0.3993: (b) => b.le(6) } },
  // exam style
  { find: 'exactly 18 seeds grow', dist: [20, 0.85], value: (b) => b.eq(18), wrongs: { 0.0012: () => 0.85 ** 18 * 0.15 ** 2 } },
  { find: 'at least 17 seeds grow', dist: [20, 0.85], value: (b) => b.ge(17), route: (b) => b.geRoute(17), wrongs: { 0.4049: (b) => b.ge(18), 0.3523: (b) => b.le(16) } },
  { find: '[1 mark] Find the mean of {m:X}', dist: [16, 0.2], value: (b) => b.mean, wrongs: { 3: (b) => Math.floor(b.mean), 80: () => 16 / 0.2 } },
  { find: 'more golds than the mean', dist: [16, 0.2], value: (b) => b.ge(4), route: (b) => b.geRoute(4), wrongs: { 0.2018: (b) => b.ge(5), 0.5981: (b) => b.le(3) } },
  { find: 'between 2 and 6 golds', dist: [16, 0.2], value: (b) => b.between(2, 6), route: (b) => b.betweenRoute(2, 6), wrongs: { 0.6215: (b) => b.between(3, 6) } },
  { find: 'A pack holds 25 parts', dist: [25, 0.06], value: (b) => b.eq(0), wrongs: { 0.7871: (b) => b.ge(1) } },
  { find: 'smallest number of parts in a pack', dist: [23, 0.06], ns: [22], value: () => smallestN((n) => 1 - 0.94 ** n > 0.75), wrongs: { 22: () => smallestN((n) => 1 - 0.94 ** n > 0.75) - 1 } },
  { find: 'mean number of adults in the sample', dist: [32, 0.35], value: (b) => b.mean, wrongs: { 11: (b) => Math.floor(b.mean) } },
  { find: 'Find {m:P(7<=X<=13)}', dist: [32, 0.35], value: (b) => b.between(7, 13), route: (b) => b.betweenRoute(7, 13), wrongs: { 0.7226: (b) => b.between(8, 13) } },
];

const distOf = (entry) => (entry.dist ? binomial(...entry.dist) : null);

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
    const truth = entry.value(distOf(entry));
    const accuracy = statedAccuracy(question.text);
    const key = question.keys[0];
    if (accuracy.kind === 'exact') {
      if (Math.abs(numberOf(key) - truth) > 1e-9) problems.push(`${entry.find}: key ${key}, but the answer is ${truth}`);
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

test('every typed question states its accuracy, exact and whole-number answers included', () => {
  const silent = typed.filter((question) => !/to \d (decimal places|significant figures)|exactly|as a whole number|simplest form/.test(question.text));
  assert.deepEqual(silent.map((question) => plain(question.text).slice(0, 70)), []);
});

test('every probability answer states its accuracy, and every key that is not exact comes from a binomial model', () => {
  for (const entry of TYPED.filter((item) => item.dist && !/mean|smallest|0\.0256/.test(item.find))) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.value(distOf(entry));
    if (Number.isInteger(truth)) continue;
    assert.notEqual(statedAccuracy(question.text).kind, 'exact', `${entry.find} must say how accurately to answer`);
  }
});

test('a complement or a difference worked from 4-decimal-place values gives the same key (or the key lists both)', () => {
  const routed = TYPED.filter((entry) => entry.route);
  const needsRoute = TYPED.filter((entry) => /\bb\.(ge|between)\(/.test(entry.value.toString()));
  assert.deepEqual(needsRoute.filter((entry) => !entry.route).map((entry) => entry.find), [], 'every complement or difference has a route');
  assert.ok(routed.length >= 15, `${routed.length} questions have a second route`);
  for (const entry of routed) {
    const question = findQuestion(entry.find, typed);
    const accuracy = statedAccuracy(question.text);
    const viaRoute = roundAs(entry.route(distOf(entry)), accuracy);
    assert.ok(question.keys.some((key) => Number(key) === viaRoute), `${entry.find}: the 4-decimal-place route gives ${viaRoute}, keys ${question.keys.join(' ; ')}`);
  }
});

test('every wrong-answer value is the named slip, worked out here, and is not also a right answer', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const dist = distOf(entry);
    const onPage = question.wrongs.map((wrong) => wrong.value).sort();
    const inTable = Object.keys(entry.wrongs).sort();
    if (onPage.join('|') !== inTable.join('|')) problems.push(`${entry.find}: wrong values on the page ${onPage.join(', ')} but in the table ${inTable.join(', ')}`);
    for (const wrong of question.wrongs) {
      const slip = entry.wrongs[wrong.value];
      if (!slip) continue;
      if (!showsValue(wrong.value, slip(dist))) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slip(dist)}`);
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
  // a question that asks for the simplest form is checked in exact mode, so 2/6 is not marked right for 1/3; every other
  // typed answer is a value
  const simplest = typed.filter((question) => /simplest form/.test(question.text));
  assert.ok(simplest.length >= 1);
  for (const question of simplest) {
    assert.equal(question.mode, 'exact', plain(question.text).slice(0, 60));
    assert.ok(question.wrongs.some((wrong) => /^\d+\/\d+$/.test(wrong.value) && wrong.value !== question.keys[0]), 'it has a not-simplest-form wrong answer');
  }
  assert.deepEqual(typed.filter((question) => !simplest.includes(question) && question.mode !== 'value').map((question) => question.mode), []);
  assert.ok(!matches('2/6', ['1/3'], 'exact'));
  // a rounded key refuses a value rounded to a different accuracy (close() is equality, not "about")
  const key = findQuestion('B(6, 0.3)}. Use the formula', typed).keys;
  assert.ok(matches('0.3241', key, 'value'));
  assert.ok(!matches('0.324', key, 'value'));
  assert.ok(!matches('0.32414', key, 'value'));
});

// ---------- every number in the hints, messages and solutions ----------

/** The values a hint or solution for B(n, p) may show: each P(X = x), P(X <= x), 1 - P(X <= x), powers of p and of
 * 1 - p, and the probability of one order. */
function explainedBy(n, p) {
  const b = binomial(n, p);
  const values = [p, 1 - p, b.mean];
  for (let x = 0; x <= n; x += 1) values.push(b.eq(x), b.le(x), 1 - b.le(x), p ** x * (1 - p) ** (n - x));
  for (let k = 0; k <= 40; k += 1) values.push(p ** k, (1 - p) ** k);
  // a difference of two cumulative values, or a sum of two exact ones, each written to 6 places first
  for (let low = 0; low <= n; low += 1) for (let high = low + 1; high <= n; high += 1) {
    values.push(round(b.le(high), 6) - round(b.le(low), 6), round(b.eq(low), 6) + round(b.eq(high), 6));
  }
  return values;
}
/** Numbers with three or more decimal places in some html: the probabilities a reader is shown. */
const longDecimalsIn = (html) => (decode(html).match(/\d+\.\d{3,}/g) ?? []);

test('every probability shown in a typed question\'s hints, messages and solution is worked out here', () => {
  const unexplained = [];
  for (const entry of TYPED.filter((item) => item.dist)) {
    const question = findQuestion(entry.find, typed);
    const dist = distOf(entry);
    const [n, p] = entry.dist;
    const values = [...[n, ...(entry.ns ?? [])].flatMap((size) => explainedBy(size, p)), entry.value(dist), ...Object.values(entry.wrongs).map((slip) => slip(dist))];
    for (const shown of longDecimalsIn(question.working)) if (!values.some((value) => showsValue(shown, value))) unexplained.push(`${entry.find}: ${shown}`);
  }
  assert.deepEqual(unexplained, []);
});

test('every sum, difference and product the page writes out adds up, to the places it shows', () => {
  // A reader who checks "0.865867-0.086293=..." on a calculator must get the value printed after the "=".
  const problems = [];
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const sum = /(?:^|[^\d.*^])((?:\d+\.\d+|\d+)(?:[-+](?:\d+\.\d+))+)$/.exec(sides[i]);
      const product = /(?:^|[^\d.*^+-])((?:\d+(?:\.\d+)?)(?:\*\d+(?:\.\d+)?)+)$/.exec(sides[i]);
      const shown = /^(\d+\.\d+)$/.exec(sides[i + 1])?.[1];
      if (!shown) continue;
      let value;
      if (sum) value = sum[1].match(/[-+]?[\d.]+/g).reduce((total, term) => total + Number(term), 0);
      else if (product) value = product[1].split('*').reduce((total, factor) => total * Number(factor), 1);
      else continue;
      if (Math.abs(value - Number(shown)) > 0.5 * 10 ** -decimalsIn(shown) + 1e-12) problems.push(`${sides[i]}=${shown} (it is ${value})`);
    }
  }
  assert.deepEqual(problems, []);
});

// ---------- the worked and faded examples ----------
const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// [a piece of the example, [n, p], other n it shows, other values it shows, the answers its blanks expect]
const EXAMPLES = [
  ['A quiz has 15 questions', [15, 0.75], [], [], [3 / 4, 16]],
  ['B(8, 0.35)}. Find {m:P(X=3)}', [8, 0.35], [], [choose(8, 3) * 0.35 ** 3], []], // 56 x 0.042875 = 2.401, the first of two multiplications
  ['B(9, 0.15)}. Find {m:P(X=0)}', [9, 0.15], [], [], []],
  ['B(7, 0.4)}. Use the formula', [7, 0.4], [], [], () => [choose(7, 2), 0.6 ** 5, round(binomial(7, 0.4).eq(2), 4)]],
  ['B(15, 0.3)}. Find {m:P(X<=4)}', [15, 0.3], [], [], []],
  ['B(20, 0.45)}. Find {m:P(X<6)}', [20, 0.45], [], [], []],
  ['B(12, 0.25)}. Find {m:P(X<3)}', [12, 0.25], [], [], () => [2, round(binomial(12, 0.25).le(2), 4)]],
  ['B(25, 0.2)}. Find {m:P(X>=8)}', [25, 0.2], [], [], []],
  ['B(16, 0.15)}. Find {m:P(X>3)}', [16, 0.15], [], [], []],
  ['B(18, 0.4)}. Find {m:P(X>=10)}', [18, 0.4], [], [], () => [9, round(binomial(18, 0.4).ge(10), 4)]],
  ['B(30, 0.35)}. Find {m:P(8<=X<=12)}', [30, 0.35], [], [binomial(30, 0.35).between(8, 12)], []],
  ['B(20, 0.25)}. Find {m:P(3<X<9)}', [20, 0.25], [], [binomial(20, 0.25).between(4, 8)], []],
  ['B(24, 0.45)}. Find {m:P(9<=X<=14)}', [24, 0.45], [], [binomial(24, 0.45).between(9, 14)], () => [8, round(binomial(24, 0.45).between(9, 14), 4)]],
  ['B(10, 0.4)}. Find the mean', [10, 0.4], [], [], []],
  ['the mean of {m:X} is 4.8', [16, 0.3], [], [4.8 / 0.3], []],
  ['B(36, 0.25)}. Find the mean', [36, 0.25], [], [], () => [36 * 0.25, round(binomial(36, 0.25).le(9), 4)]],
  ['probability 0.2, independently', [9, 0.2], [8], [], []],
  ['{m:P(X=0)=0.117649}', [6, 0.3], [], [], []],
  ['B(n, 0.35)}. Find the smallest', [10, 0.35], [9], [], []],
  ['probability 0.25, independently', [11, 0.25], [10], [], () => [0.05, smallestN((n) => 1 - 0.75 ** n > 0.95)]],
];

test('every probability shown in a worked or faded example is worked out here, and every blank expects the right value', () => {
  const unexplained = [];
  for (const [fragment, [n, p], otherNs, also, blanks] of EXAMPLES) {
    const block = findWorked(fragment);
    const values = [...[n, ...otherNs].flatMap((size) => explainedBy(size, p)), ...also];
    for (const shown of longDecimalsIn(block)) if (!values.some((value) => showsValue(shown, value))) unexplained.push(`${fragment}: ${shown}`);
    const expected = typeof blanks === 'function' ? blanks() : blanks;
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1].split(';')[0]);
    assert.equal(onPage.length, expected.length, `${fragment}: ${onPage.length} blanks`);
    onPage.forEach((answer, i) => assert.ok(showsValue(answer, expected[i]) && decimalsIn(answer) <= 5, `${fragment}: blank ${i + 1} is ${answer}, expected ${expected[i]}`));
  }
  assert.deepEqual(unexplained, []);
  // the smallest n in the worked examples on trying values
  assert.equal(smallestN((n) => 1 - 0.8 ** n > 0.85), 9);
  assert.equal(smallestN((n) => binomial(n, 0.35).ge(2) > 0.9), 10);
  assert.ok(Math.abs(0.117649 ** (1 / 6) - 0.7) < 1e-12);
  // every worked example is in the table, so none is left unchecked
  const withNumbers = WORKED.filter((block) => longDecimalsIn(block).length > 0 || /class="blank"/.test(block));
  const checked = EXAMPLES.map(([fragment]) => findWorked(fragment));
  assert.deepEqual(withNumbers.filter((block) => !checked.includes(block)).map((block) => plain(block).slice(0, 80)), []);
});

test('the numbers in the lesson text are right', () => {
  const page = SOURCE;
  // lesson 2: four rolls of a dice, two sixes
  assert.equal(choose(4, 2), 6);
  assert.ok(Math.abs((1 / 6) ** 2 * (5 / 6) ** 2 - 25 / 1296) < 1e-15);
  assert.equal(round(binomial(4, 1 / 6).eq(2), 4), 0.1157);
  assert.ok(page.includes('{m:P(X=2)=6*frac(25, 1296)=frac(150, 1296)=0.1157}'));
  assert.ok(page.includes('it shows 0.2785857&hellip;') && String(binomial(8, 0.35).eq(3)).startsWith('0.2785857'));
  // lessons 3 to 5: the running example B(5, 0.4)
  const five = binomial(5, 0.4);
  const exactly = (value, shown) => assert.ok(Math.abs(value - shown) < 1e-12, `${value} is not ${shown}`);
  exactly(five.le(1), 0.33696);
  exactly(five.ge(2), 0.66304);
  exactly(five.le(3), 0.91296);
  exactly(five.between(2, 3), 0.576);
  exactly(five.eq(2), 0.3456);
  exactly(five.eq(3), 0.2304);
  for (const shown of ['0.07776+0.2592=0.33696', '1-P(X<=1)=1-0.33696=0.66304', 'P(X<=3)-P(X<=1)=0.91296-0.33696=0.576', 'P(X=2)+P(X=3)=0.3456+0.2304=0.576']) assert.ok(page.includes(shown), shown);
  // lesson 6: the means quoted in the text
  exactly(binomial(5, 0.4).eq(5), 0.01024);
  exactly(1 - 0.8 ** 3, 0.488);
  for (const shown of ['{m:P(X=5)=0.4^5=0.01024}', '{m:1-0.8^3=1-0.512=0.488}', 'upper value 1, {m:n=5}, {m:p=0.4} shows 0.33696']) assert.ok(page.includes(shown), shown);
  exactly(30 * 0.2, 6);
  exactly(12 * 0.35, 4.2);
  assert.ok(page.includes('{m:30*0.2=6}') && page.includes('{m:12*0.35=4.2}'));
  // the table of words to the calculator, for a count of 5
  for (const row of ['<th scope="row">fewer than 5</th><td>{m:X<=4}</td>', '<th scope="row">at least 5</th><td>{m:X>=5}</td><td>{m:1-P(X<=4)}</td>', '<th scope="row">more than 5</th><td>{m:X>=6}</td><td>{m:1-P(X<=5)}</td>']) assert.ok(page.includes(row), row);
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };

/** "It is {m:nCr(7, 3)*0.2^3*0.8^4}" as a number. */
function optionValue(optionText) {
  const maths = /^It is \{m:([^{}]+)\}$/.exec(optionText)?.[1];
  assert.ok(maths, optionText);
  const js = maths.replace(/nCr\((\d+), (\d+)\)/g, 'choose($1, $2)').replace(/\^/g, '**');
  assert.match(js, /^[\d.*() ,a-z]+$/, js);
  return new Function('choose', `return ${js};`)(choose);
}

test('the formula question has one right option, equal to P(X = 3) worked out here, and the others are not', () => {
  const question = findQuestion('B(7, 0.2)}. Which of these is {m:P(X=3)}', choices);
  for (const option of optionsOf(question)) {
    const isRight = Math.abs(optionValue(option.text) - binomial(7, 0.2).eq(3)) < 1e-12;
    assert.equal(isRight, option.correct, option.text);
  }
  assert.ok(question.working.includes('35*0.008*0.4096=0.114688'));
  assert.equal(round(35 * 0.008 * 0.4096, 6), round(binomial(7, 0.2).eq(3), 6));
});

test('the "which is equal to" options are tested on a real distribution: only the right one is equal', () => {
  const b = binomial(20, 0.3);
  const thirty = binomial(30, 0.45);
  const [lessThanSeven, atLeastFourteen, sixToEleven] = [b.le(6), thirty.ge(14), b.between(6, 11)];
  // P(X < 7): at most 6 (right), at most 7, 1 - at most 6
  assert.deepEqual([b.le(6), b.le(7), 1 - b.le(6)].map((v) => Math.abs(v - lessThanSeven) < 1e-12), [true, false, false]);
  assert.match(rightOption('Which of these is equal to {m:P(X<7)}'), /at most 6/);
  // at least 14 (30 trials): 1 - at most 13 (right), 1 - at most 14, at most 13
  assert.deepEqual([1 - thirty.le(13), 1 - thirty.le(14), thirty.le(13)].map((v) => Math.abs(v - atLeastFourteen) < 1e-12), [true, false, false]);
  assert.match(rightOption('the probability that {m:X} is at least 14'), /One minus the probability that X is at most 13/);
  // P(6 <= X <= 11): at most 11 - at most 5 (right), at most 11 - at most 6, at most 5 - at most 11
  assert.deepEqual([b.le(11) - b.le(5), b.le(11) - b.le(6), b.le(5) - b.le(11)].map((v) => Math.abs(v - sixToEleven) < 1e-12), [true, false, false]);
  assert.match(rightOption('Which of these is equal to {m:P(6<=X<=11)}'), /at most 11, minus the probability that X is at most 5/);
});

test('the other multiple-choice questions have the right option, and the facts their solutions quote are true', () => {
  assert.match(rightOption('A coin is flipped 5 times'), /^0, 1, 2, 3, 4 and 5$/);
  assert.match(rightOption('Which of these can be modelled by a binomial distribution?'), /sixes in 20 rolls/);
  assert.match(rightOption('A bag holds 5 red and 5 blue counters'), /not independent/);
  assert.notEqual(4 / 9, 5 / 10);
  assert.match(rightOption('In basketball practice'), /same probability/);
  assert.match(rightOption('A box has 50 phones'), /^X ~ B\(50, 0\.02\)/);
  assert.match(rightOption('so the mean is 4.5'), /never equals 4\.5/);
  assert.equal(18 * 0.25, 4.5);
  assert.match(rightOption('8 trains run one after another'), /holds up the trains behind it/);
  assert.match(rightOption('A machine packs bags of flour'), /not the same for every bag/);
  assert.match(rightOption('10 adults are chosen at random from a town'), /^Yes/);
  assert.match(rightOption('best modelled by {m:B(12, 0.5)}'), /fair coin is flipped 12 times/);
  // spot the mistake, with each number its solution quotes
  const show = (value, shown) => assert.ok(showsValue(shown, value), `${shown} is not ${value}`);
  assert.match(rightOption('<b>Ana says:</b>'), /one minus the probability of at most 6/);
  const ana = binomial(12, 0.45);
  show(ana.le(6), '0.739315'); show(ana.ge(7), '0.260685'); show(ana.ge(6), '0.473070');
  assert.match(rightOption('<b>Ben says:</b>'), /9C3 = 84/);
  assert.equal(choose(9, 3), 84);
  show(binomial(9, 0.4).eq(3), '0.250823'); show(0.4 ** 3 * 0.6 ** 6, '0.0030'); show(0.6 ** 6, '0.046656');
  assert.match(rightOption('<b>Cara says:</b>'), /at most 2/);
  const cara = binomial(14, 0.45);
  show(cara.between(3, 7), '0.7244'); show(cara.between(4, 7), '0.6781');
  assert.match(rightOption('<b>Dev says:</b>'), /not the same on every attempt/);
  assert.match(rightOption('<b>Eve says:</b>'), /at most 4/);
  show(binomial(11, 0.6).le(4), '0.0994'); show(binomial(11, 0.6).le(5), '0.2465');
  assert.match(rightOption('<b>Finn says:</b>'), /not a halfway point/);
  assert.equal(20 * 0.35, 7);
  show(binomial(20, 0.35).le(7), '0.6010'); show(binomial(20, 0.35).eq(7), '0.1844');
  for (const [fragment, numbers] of [['<b>Ana says:</b>', ['0.739315', '0.260685', '0.473070']], ['<b>Ben says:</b>', ['0.250823', '0.0030']], ['<b>Cara says:</b>', ['0.7244', '0.6781']], ['<b>Eve says:</b>', ['0.0994', '0.2465']], ['<b>Finn says:</b>', ['0.6010', '0.1844']]]) {
    const working = findQuestion(fragment, choices).working;
    for (const number of numbers) assert.ok(working.includes(number), `${fragment} quotes ${number}`);
  }
});

test('the "which p" chart is B(6, 0.75), fits only that option, and its title and description never give p', () => {
  const svg = FIGURES['binomial-which-p']();
  const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.equal(bars.length, 7);
  for (const candidate of [0.25, 0.5, 0.75]) {
    const fits = bars.every(([x, height]) => Math.abs(height - binomial(6, candidate).eq(x)) < 1e-6);
    assert.equal(fits, candidate === 0.75, `p = ${candidate}`);
  }
  assert.match(rightOption('The bar chart shows the distribution'), /^p is 0\.75$/);
  const words = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg);
  assert.doesNotMatch(`${words[1]} ${words[2]}`, /0\.75|three quarters|p =|p is/);
  assert.ok(findQuestion('The bar chart shows the distribution', choices).working.includes(`P(X=5)=${binomial(6, 0.75).eq(5).toFixed(4)}`));
});

// ---------- the figures ----------

test('every figure is the distribution it names, with each bar\'s height in its description, and the page uses each one', () => {
  const expected = { 'binomial-eight-trials': [8, 0.35], 'binomial-five-trials': [5, 0.4], 'binomial-ten-trials': [10, 0.4], 'binomial-which-p': [6, 0.75], 'binomial-at-least': [5, 0.4], 'binomial-between': [5, 0.4] };
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(expected), 'binomial-number-lines', 'binomial-two-cards', 'binomial-six-orders'].sort());
  for (const [id, [n, p]] of Object.entries(expected)) {
    const svg = FIGURES[id]();
    const b = binomial(n, p);
    const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.e-]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
    assert.deepEqual(bars.map(([x]) => x), Array.from({ length: n + 1 }, (_, x) => x), `${id}: one bar for each x`);
    for (const [x, height] of bars) assert.ok(Math.abs(height - b.eq(x)) < 1e-6, `${id}: bar ${x}`);
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    for (let x = 0; x <= n; x += 1) assert.ok(desc.includes(`P(X = ${x}) is ${b.eq(x).toFixed(4)}`), `${id}: the description gives bar ${x}`);
    assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  }
  // the lesson captions agree with the figures: the tallest bars
  const tallest = (n, p) => { const b = binomial(n, p); let best = 0; for (let x = 1; x <= n; x += 1) if (b.eq(x) > b.eq(best)) best = x; return best; };
  assert.equal(tallest(8, 0.35), 3);
  assert.equal(tallest(5, 0.4), 2);
  assert.equal(tallest(10, 0.4), 4);
  assert.equal(10 * 0.4, 4);
});

const chartBars = (svg) => [...svg.matchAll(/<rect class="(?:stat-bar|bar-hatch)"([^>]*)>/g)].map((found) => ({ hatched: /data-highlight="true"/.test(found[1]), x: Number(/data-x="(\d+)"/.exec(found[1])[1]), height: Number(/data-p="([\d.e-]+)"/.exec(found[1])[1]) }));
const hatchedOf = (svg) => chartBars(svg).filter((bar) => bar.hatched).map((bar) => bar.x);
const chartLabel = (svg) => /data-chart-label="[^"]*"[^>]*>([^<]*)</.exec(svg)[1];
const dotsOf = (svg) => [1, 2, 3, 4].map((row) => [...svg.matchAll(new RegExp(`data-row="${row}" data-value="(\\d+)"`, 'g'))].map((found) => Number(found[1])));
/** The whole numbers 0 to 10 that pass `takes`. */
const counted = (takes) => Array.from({ length: 11 }, (_, x) => x).filter(takes);

test('the cumulative charts hatch the bars their words add up, and the number lines dot them', () => {
  for (const [id, takes, words] of [['five-trials', (x) => x <= 1, 'P(X ≤ 1)'], ['at-least', (x) => x >= 2, 'at least 2: the rest is 0 and 1'], ['between', (x) => 2 <= x && x <= 3, 'P(2 ≤ X ≤ 3)']]) {
    const svg = FIGURES[`binomial-${id}`]();
    assert.deepEqual(hatchedOf(svg), [0, 1, 2, 3, 4, 5].filter(takes), id);
    assert.equal(chartLabel(svg), words);
  }
  const lines = FIGURES['binomial-number-lines']();
  assert.deepEqual(dotsOf(lines), [counted((x) => x <= 5), counted((x) => x < 5), counted((x) => x >= 5), counted((x) => x > 5)]);
  assert.equal(SOURCE.split('{fig:binomial-number-lines}').length - 1, 1);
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
  assert.ok(typed.length >= 50 && choices.length >= 20, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a probability back to n or p', 'When this model fails', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5', '6']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>\d+\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 6, 'a check set after each lesson');
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6);
  const fails = SOURCE.split('<h2>When this model fails</h2>')[1].split('</section>')[0];
  assert.ok((fails.match(/<div class="q"/g) ?? []).length >= 3, 'questions on when the model fails');
});

test('the exam section has four questions, and every part worth N marks has a mark scheme of N lines', () => {
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  assert.equal((exam.match(/<h3>Question \d+ \((\d+) marks\)<\/h3>/g) ?? []).length, 4);
  const parts = exam.split(/(?=<div class="q")/).slice(1);
  assert.ok(parts.length >= 10, `${parts.length} parts`);
  for (const part of parts) {
    const marks = Number(/data-marks="(\d+)"/.exec(part)?.[1]);
    assert.ok(marks > 0, 'every part has marks');
    const lines = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part)?.[1].match(/<li>/g) ?? []).length;
    assert.equal(lines, marks, plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)[1]).slice(0, 60));
    assert.match(part, new RegExp(`\\[${marks} marks?\\]`), 'the part says its marks');
  }
  // each question's total is the sum of its parts
  for (const question of exam.split(/(?=<h3>Question)/).slice(1)) {
    const total = Number(/\((\d+) marks\)/.exec(question)[1]);
    const sum = [...question.matchAll(/data-marks="(\d+)"/g)].reduce((s, found) => s + Number(found[1]), 0);
    assert.equal(sum, total, question.slice(0, 30));
  }
});

test('the page teaches calculator first, defines its notation, links only the A-level page it builds on, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /binomial cumulative distribution function/);
  assert.match(SOURCE, /binomial probability function/);
  // X ~ B(n, p) is defined in lesson 1 before any question uses it
  const firstDefinition = SOURCE.indexOf('{m:X sim B(n, p)}, read &ldquo;');
  const firstQuestionUse = SOURCE.indexOf('<p class="qtext">{m:X sim B(');
  assert.ok(firstDefinition > 0 && firstDefinition < firstQuestionUse);
  // mu is defined before it is used in a question
  assert.equal(SOURCE.indexOf('{m:mu'), SOURCE.indexOf('written {m:mu}') + 'written '.length, 'mu is first used where it is defined');
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['../a-level/binomial-positive.html', 'index.html']);
  assert.ok(readFileSync(join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level', 'binomial-positive.html'), 'utf8').length > 0);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(SOURCE, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('the calculator functions use the book-wide names and input order: x, n, p; then lower (if asked), upper, n, p', () => {
  // the same wording as The normal approximation and Choosing a model; no make-specific labels
  assert.doesNotMatch(SOURCE, /Binomial [PC]D/);
  assert.doesNotMatch(SOURCE, /(?<!binomial) (probability|cumulative) function/, 'every short name says "binomial"');
  const inputLists = [...SOURCE.matchAll(/binomial (probability|cumulative) function((?: up to [^,]+,)? with \{m:[a-z]=[^}]*\}(?:,? (?:and )?\{m:[a-z]=[^}]*\})*)/g)];
  assert.ok(inputLists.length >= 9, `found ${inputLists.length} worked calculator inputs`);
  for (const [whole, kind, inputs] of inputLists) {
    const names = [...inputs.matchAll(/\{m:([a-z])=/g)].map((found) => found[1]).join('');
    assert.equal(names, kind === 'probability' ? 'xnp' : 'np', whole);
    if (kind === 'cumulative') assert.match(inputs, /^ up to /, `the upper value comes before n and p: ${whole}`);
  }
  // the "Enter ..." rungs follow the same order
  const enterLists = [...SOURCE.matchAll(/Enter ([^<]*?\{m:n=[^<]*?)\.(?!\d)/g)].map((found) => found[1]);
  assert.ok(enterLists.length >= 2, `found ${enterLists.length} Enter lists`);
  for (const inputs of enterLists) {
    const names = [...inputs.matchAll(/\{m:([a-z])=/g)].map((found) => found[1]).join('');
    if (names === 'np') assert.match(inputs, /^the upper value \d+, \{m:n=/, inputs);
    else assert.equal(names, 'xnp', inputs);
  }
  assert.match(SOURCE, /the value \{m:x\}, the number of trials \{m:n\} and the probability \{m:p\}/);
  assert.match(SOURCE, /the lower value \(if your calculator asks for one\), the upper value \{m:x\}, the number of trials \{m:n\} and the probability \{m:p\}/);
});

test('the orders picture has the six orders the page lists, each with two sixes', () => {
  const orders = [...FIGURES['binomial-six-orders']().matchAll(/data-order="([SF]+)"/g)].map((m) => m[1]);
  assert.deepEqual(orders, ['SSFF', 'SFSF', 'SFFS', 'FSSF', 'FSFS', 'FFSS']);
  assert.ok(SOURCE.includes('SSFF, SFSF, SFFS, FSSF, FSFS and FFSS'));
  assert.equal(FIGURES['binomial-six-orders']().split(`>${5 * 5}/${6 ** 4}<`).length - 1, 6, 'the probability of one order, on every row');
});

test('the card tree uses the probabilities of the worked example', () => {
  const p = Object.fromEntries([...FIGURES['binomial-two-cards']().matchAll(/data-path="([\d.]+)" data-p="([\d.]+)"/g)].map((m) => [m[1], Number(m[2])]));
  for (const [path, count, cards] of [['1', 13, 52], ['2', 39, 52], ['1.1', 12, 51], ['1.2', 39, 51], ['2.1', 13, 51], ['2.2', 38, 51]]) {
    assert.ok(Math.abs(p[path] - count / cards) < 1e-5, path);
    assert.ok(FIGURES['binomial-two-cards']().includes(`>${count}/${cards}<`), path);
  }
});
