// Checks for the Statistics "Hypothesis tests with the binomial" page
// (src/pages/courses/a-level-statistics/hypothesis-binomial.html) that a general test cannot make:
//  - every answer key, wrong-answer value, hint number, solution number and mark-scheme value is worked out again HERE,
//    from n and p, with this file's own binomial code (two separate ways, checked against each other), never from the
//    page's figures or any shared helper;
//  - every critical region on the page (in a question, an example, the lesson text or a figure) is exactly at its
//    boundary: the region's probability is at most the level (half the level in each tail of a two-tailed test), and
//    one more value would take it above, and neither is within 1e-6 of the level;
//  - every key is written to exactly the accuracy its question states, never ends in a 0 that a student would drop,
//    and its unrounded value is not within 1e-6 of a rounding boundary;
//  - a complement, or a sum of two tails, is also worked out from calculator values written to 4 decimal places: that
//    route must give the same key;
//  - every wrong-answer value is a named slip, and is not also a right answer;
//  - no B(n, p) set on this page is set on the binomial page, and none is set by two questions here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/hypothesis-binomial.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const PAGES = join(import.meta.dirname, '..', 'src', 'pages', 'courses', 'a-level-statistics');
const SOURCE = readStatsPage(join(PAGES, 'hypothesis-binomial.html'));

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

/** B(n, p), with the probabilities and critical regions a test needs. */
function binomial(n, p) {
  const byRecurrence = recurrencePmf(n, p);
  const eq = (x) => {
    if (x < 0 || x > n) return 0;
    const value = formulaPmf(n, p, x);
    assert.ok(Math.abs(value - byRecurrence[x]) < 1e-12, `B(${n}, ${p}): the two methods disagree at x = ${x}`);
    return value;
  };
  const le = (x) => { let total = 0; for (let i = 0; i <= Math.min(x, n); i += 1) total += eq(i); return total; };
  const ge = (x) => 1 - le(x - 1);
  /** The smallest c with P(X >= c) at most the level (n + 1 if there is none). */
  const upperCritical = (level) => { for (let c = 0; c <= n; c += 1) if (ge(c) <= level) return c; return n + 1; };
  /** The largest c with P(X <= c) at most the level (-1 if there is none). */
  const lowerCritical = (level) => { let best = -1; for (let c = 0; c <= n; c += 1) if (le(c) <= level) best = c; return best; };
  const le4 = (x) => round(le(x), 4);
  return {
    n, p, eq, le, ge, upperCritical, lowerCritical, mean: n * p,
    // the same, from calculator values written to 4 decimal places
    geRoute: (x) => 1 - le4(x - 1),
    leRoute: (x) => le4(x),
  };
}

/** The critical region of a test: { side: 'upper' | 'lower' | 'two', level } gives { lower?, upper?, size }. */
function criticalRegion(b, { side, level }) {
  const tail = side === 'two' ? level / 2 : level;
  const lower = side === 'upper' ? undefined : b.lowerCritical(tail);
  const upper = side === 'lower' ? undefined : b.upperCritical(tail);
  const size = (lower === undefined ? 0 : b.le(lower)) + (upper === undefined ? 0 : b.ge(upper));
  return { lower, upper, size };
}

/** Every reason a region is not exactly at its boundary, as readable lines (empty when it is). */
function boundaryProblems(b, test, { lower, upper }) {
  const tail = test.side === 'two' ? test.level / 2 : test.level;
  const name = `B(${b.n}, ${b.p}) ${test.side} at ${test.level}`;
  const problems = [];
  const check = (inside, outside, what) => {
    if (!(inside <= tail)) problems.push(`${name}: ${what} has probability ${inside}, more than ${tail}`);
    if (!(outside > tail)) problems.push(`${name}: one more value in ${what} still gives ${outside}, at most ${tail}`);
    if (Math.abs(inside - tail) < 1e-6 || Math.abs(outside - tail) < 1e-6) problems.push(`${name}: ${what} is within 1e-6 of the level`);
  };
  if (test.side !== 'upper') check(b.le(lower), b.le(lower + 1), `X <= ${lower}`);
  if (test.side !== 'lower') check(b.ge(upper), b.ge(upper - 1), `X >= ${upper}`);
  return problems;
}

test('the binomial code here is right: it adds up to 1, matches hand-worked values, and finds known critical regions', () => {
  for (const [n, p] of [[20, 0.5], [30, 1 / 6], [50, 0.06], [80, 0.15]]) {
    const b = binomial(n, p);
    assert.ok(Math.abs(b.le(n) - 1) < 1e-12, `B(${n}, ${p}) adds up to 1`);
    assert.ok(Math.abs(b.ge(0) - 1) < 1e-12);
  }
  // B(4, 0.5): P(X >= 4) = 1/16 and P(X <= 1) = 5/16, by hand
  assert.ok(Math.abs(binomial(4, 0.5).ge(4) - 1 / 16) < 1e-15);
  assert.ok(Math.abs(binomial(4, 0.5).le(1) - 5 / 16) < 1e-15);
  // B(5, 0.5) at 5%, upper: P(X >= 5) = 1/32 is at most 0.05 and P(X >= 4) = 6/32 is not
  assert.equal(binomial(5, 0.5).upperCritical(0.05), 5);
  assert.equal(binomial(5, 0.5).lowerCritical(0.05), 0);
  assert.equal(binomial(4, 0.5).upperCritical(0.05), 5, 'no region: 1/16 is more than 0.05');
  // the boundary check finds a region that is one too wide or one too narrow
  const coin = binomial(20, 0.5);
  assert.deepEqual(boundaryProblems(coin, { side: 'upper', level: 0.05 }, { upper: 15 }), []);
  assert.equal(boundaryProblems(coin, { side: 'upper', level: 0.05 }, { upper: 14 }).length, 1);
  assert.equal(boundaryProblems(coin, { side: 'upper', level: 0.05 }, { upper: 16 }).length, 1);
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...', eacute: 'e' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((raw) => {
  const block = raw.split(/<\/section>|<h3>/)[0];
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
/** A shown value agrees with the truth when it is the truth rounded to the digits shown. */
const showsValue = (shown, truth) => Math.abs(Number(shown) - truth) <= 0.5 * 10 ** -decimalsIn(shown) + 1e-12;
/** "2 and 12" as [2, 12]. */
const pairOf = (text) => text.split(' and ').map(Number);

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. dist: [n, p]. value: the exact answer, or [a, b] for a
// two-tailed critical region. region: the test, for a question whose answer comes from a critical region. route: the
// answer from 4-decimal-place calculator values. wrongs: each wrong-answer value and the slip that gives it.
const smallestN = (works) => { for (let n = 1; n <= 500; n += 1) if (works(n)) return n; throw new Error('no n'); };
const upper = (level) => ({ side: 'upper', level });
const lower = (level) => ({ side: 'lower', level });
const two = (level) => ({ side: 'two', level });
const regionOf = (b, entry) => criticalRegion(b, entry.region);

const TYPED = [
  // warm-up and recap
  { find: 'B(14, 0.4)}. Find {m:P(X<=3)}', dist: [14, 0.4], value: (b) => b.le(3), wrongs: { 0.0398: (b) => b.le(2), 0.0845: (b) => b.eq(3) } },
  { find: 'B(16, 0.3)}. Find {m:P(X>=6)}', dist: [16, 0.3], value: (b) => b.ge(6), route: (b) => b.geRoute(6), wrongs: { 0.1753: (b) => b.ge(7), 0.6598: (b) => b.le(5) } },
  { find: 'B(70, 0.15)}. Find the mean', dist: [70, 0.15], value: (b) => b.mean, wrongs: { 10: (b) => Math.floor(b.mean), 11: (b) => Math.ceil(b.mean) } },
  { find: 'Work out {m:1-0.9632}', value: () => 1 - 0.9632, wrongs: {} },
  // lesson 1
  { find: 'A spinner has 8 equal sectors', value: () => 3 / 8, wrongs: { 3: () => 3, 0.625: () => 5 / 8 } },
  { find: 'and the sample has 72 trials', dist: [72, 0.25], value: (b) => b.mean, wrongs: { 288: () => 72 / 0.25 } },
  // lesson 2: p-values
  { find: 'B(18, 0.3)}. The observed value', dist: [18, 0.3], value: (b) => b.ge(9), route: (b) => b.geRoute(9), wrongs: { 0.021: (b) => b.ge(10), 0.0386: (b) => b.eq(9), 0.9404: (b) => b.le(8) } },
  { find: 'In 35 trials there are 9 successes', dist: [35, 0.4], value: (b) => b.le(9), wrongs: { 0.026: (b) => b.le(8), 0.0316: (b) => b.eq(9) } },
  { find: 'A puzzle website says', dist: [22, 0.45], value: (b) => b.ge(15), route: (b) => b.geRoute(15), wrongs: { 0.008: (b) => b.ge(16), 0.992: (b) => b.le(15) } },
  { find: 'B(45, 0.2)}. The observed value is 4', dist: [45, 0.2], value: (b) => b.le(4), wrongs: { 0.0254: (b) => b.eq(4), 0.0129: (b) => b.le(3) } },
  // lesson 3: critical regions
  { find: 'B(15, 0.4)}. The test is at the 5% level', dist: [15, 0.4], region: upper(0.05), value: (b, e) => regionOf(b, e).upper, wrongs: { 9: (b, e) => regionOf(b, e).upper - 1, 11: (b, e) => regionOf(b, e).upper + 1 } },
  { find: 'with 40 trials. The test is at the 1% level', dist: [40, 0.35], region: lower(0.01), value: (b, e) => regionOf(b, e).lower, wrongs: { 7: (b, e) => regionOf(b, e).lower + 1, 5: (b, e) => regionOf(b, e).lower - 1 } },
  { find: 'with 22 trials, at the 10% level', dist: [22, 0.3], region: upper(0.1), value: (b, e) => regionOf(b, e).size, route: (b, e) => b.geRoute(regionOf(b, e).upper), wrongs: { 0.1865: (b, e) => b.ge(regionOf(b, e).upper - 1), 0.0387: (b, e) => b.ge(regionOf(b, e).upper + 1) } },
  { find: 'members of a large sports club', dist: [50, 0.45], region: lower(0.05), value: (b, e) => regionOf(b, e).lower, wrongs: { 17: (b, e) => regionOf(b, e).lower + 1, 15: (b, e) => regionOf(b, e).lower - 1 } },
  // lesson 4: two-tailed tests
  { find: 'with 35 trials, at the 10% level', dist: [35, 0.2], region: two(0.1), value: (b, e) => [regionOf(b, e).lower, regionOf(b, e).upper], wrongs: { '2 and 13': (b) => [b.lowerCritical(0.05), b.upperCritical(0.025)], '3 and 11': (b) => [b.lowerCritical(0.1), b.upperCritical(0.1)] } },
  { find: 'with 28 trials, at the 10% level', dist: [28, 0.5], region: two(0.1), value: (b, e) => regionOf(b, e).size, route: (b, e) => b.leRoute(regionOf(b, e).lower) + b.geRoute(regionOf(b, e).upper), wrongs: { 0.0436: (b, e) => b.le(regionOf(b, e).lower) } },
  { find: 'In 50 trials there are 21 successes', dist: [50, 0.3], value: (b) => b.ge(21), route: (b) => b.geRoute(21), wrongs: { 0.0251: (b) => b.ge(22), 0.9522: (b) => b.le(20) } },
  // lesson 5: full tests
  { find: 'overfilled 10% of the bags', dist: [45, 0.1], value: (b) => b.le(1), wrongs: { 0.0436: (b) => b.eq(1), 0.0087: (b) => b.eq(0) } },
  { find: 'uses 19 trials and the critical region', dist: [19, 0.25], value: (b) => b.ge(9), route: (b) => b.geRoute(9), wrongs: { 0.0089: (b) => b.ge(10), 0.0198: (b) => b.eq(9) } },
  // flip it
  { find: '{m:p=0.75} against', value: () => smallestN((n) => 0.75 ** n <= 0.01), wrongs: { 16: () => smallestN((n) => 0.75 ** n <= 0.01) - 1 } },
  { find: 'A coin is tested for bias either way', value: () => smallestN((n) => 0.5 ** n <= 0.005), wrongs: { 7: () => smallestN((n) => 0.5 ** n <= 0.01) } },
  { find: '{m:p<0.4} is at the 10% level', value: () => smallestN((n) => 0.6 ** n <= 0.1), wrongs: { 4: () => smallestN((n) => 0.6 ** n <= 0.1) - 1 } },
  { find: 'Find the smallest significance level', dist: [20, 0.55], value: (b) => 100 * b.ge(16), route: (b) => 100 * b.geRoute(16), wrongs: { 0.0189: (b) => b.ge(16), 0.02: (b) => b.ge(16), 5.53: (b) => 100 * b.ge(15) } },
  // mixed review
  { find: 'B(27, 0.3)}. The observed value is 14', dist: [27, 0.3], value: (b) => b.ge(14), route: (b) => b.geRoute(14), wrongs: { 0.005: (b) => b.ge(15), 0.0093: (b) => b.eq(14) } },
  { find: 'with 32 trials, at the 5% level', dist: [32, 0.45], region: lower(0.05), value: (b, e) => regionOf(b, e).lower, wrongs: { 10: (b, e) => regionOf(b, e).lower + 1, 8: (b, e) => regionOf(b, e).lower - 1 } },
  { find: 'with 13 trials, at the 5% level', dist: [13, 0.35], region: upper(0.05), value: (b, e) => regionOf(b, e).size, route: (b, e) => b.geRoute(regionOf(b, e).upper), wrongs: { 0.1295: (b, e) => b.ge(regionOf(b, e).upper - 1), 0.0126: (b, e) => b.ge(regionOf(b, e).upper + 1) } },
  { find: 'with 25 trials, at the 5% level', dist: [25, 0.6], region: two(0.05), value: (b, e) => [regionOf(b, e).lower, regionOf(b, e).upper], wrongs: { '10 and 20': (b) => [b.lowerCritical(0.05), b.upperCritical(0.05)] } },
  { find: 'In 40 trials there are 30 successes', dist: [40, 0.6], value: (b) => b.ge(30), route: (b) => b.geRoute(30), wrongs: { 0.0156: (b) => b.ge(31), 0.9648: (b) => b.le(29) } },
  // exam style
  { find: '[5 marks] Test, at the 5% level', dist: [30, 0.25], value: (b) => b.ge(13), route: (b) => b.geRoute(13), wrongs: { 0.0082: (b) => b.ge(14), 0.9784: (b) => b.le(12) } },
  { find: '[3 marks] Find the critical region', dist: [48, 0.4], region: lower(0.05), value: (b, e) => regionOf(b, e).lower, wrongs: { 14: (b, e) => regionOf(b, e).lower + 1, 12: (b, e) => regionOf(b, e).lower - 1 } },
  { find: '[1 mark] Write down the actual significance level', dist: [48, 0.4], region: lower(0.05), value: (b, e) => regionOf(b, e).size, route: (b, e) => b.leRoute(regionOf(b, e).lower), wrongs: { 0.0813: (b, e) => b.le(regionOf(b, e).lower + 1) } },
  { find: '[4 marks] Find the critical region for a two-tailed test', dist: [30, 0.3], region: two(0.1), value: (b, e) => [regionOf(b, e).lower, regionOf(b, e).upper], wrongs: { '5 and 13': (b) => [b.lowerCritical(0.1), b.upperCritical(0.1)], '3 and 15': (b) => [b.lowerCritical(0.025), b.upperCritical(0.025)] } },
  { find: '[1 mark] If {m:H_0} is true', dist: [30, 0.3], region: two(0.1), value: (b, e) => regionOf(b, e).size, route: (b, e) => b.leRoute(regionOf(b, e).lower) + b.geRoute(regionOf(b, e).upper), wrongs: { 0.0302: (b, e) => b.le(regionOf(b, e).lower), 0.0401: (b, e) => b.ge(regionOf(b, e).upper) } },
  { find: '[4 marks] Test, at the 1% level', dist: [80, 0.12], value: (b) => b.ge(16), route: (b) => b.geRoute(16), wrongs: { 0.0131: (b) => b.ge(17), 0.9729: (b) => b.le(15) } },
];

const distOf = (entry) => (entry.dist ? binomial(...entry.dist) : null);
const valueOf = (entry) => entry.value(distOf(entry), entry);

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
    const truth = valueOf(entry);
    const key = question.keys[0];
    if (Array.isArray(truth)) {
      if (pairOf(key).join() !== truth.join()) problems.push(`${entry.find}: key ${key}, but the region gives ${truth.join(' and ')}`);
      continue;
    }
    const accuracy = statedAccuracy(question.text);
    if (accuracy.kind === 'exact') {
      if (Math.abs(Number(key) - truth) > 1e-9) problems.push(`${entry.find}: key ${key}, but the answer is ${truth}`);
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
  const silent = typed.filter((question) => !/to \d (decimal places|significant figures)|exactly|as a whole number|as whole numbers/.test(question.text));
  assert.deepEqual(silent.map((question) => plain(question.text).slice(0, 70)), []);
});

test('every critical region asked for in a question is exactly at its boundary', () => {
  const withRegions = TYPED.filter((entry) => entry.region);
  assert.ok(withRegions.length >= 9, `${withRegions.length} questions use a critical region`);
  for (const entry of withRegions) {
    const b = distOf(entry);
    assert.deepEqual(boundaryProblems(b, entry.region, regionOf(b, entry)), [], entry.find);
  }
});

test('a complement or a sum of two tails worked from 4-decimal-place values gives the same key', () => {
  const needsRoute = TYPED.filter((entry) => /\bb\.ge\(|\.size/.test(entry.value.toString()));
  assert.deepEqual(needsRoute.filter((entry) => !entry.route).map((entry) => entry.find), [], 'every complement or sum has a route');
  for (const entry of TYPED.filter((item) => item.route)) {
    const question = findQuestion(entry.find, typed);
    const viaRoute = roundAs(entry.route(distOf(entry), entry), statedAccuracy(question.text));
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
      const slipValue = slip(dist, entry);
      const agrees = Array.isArray(slipValue) ? pairOf(wrong.value).join() === slipValue.join() : showsValue(wrong.value, slipValue);
      if (!agrees) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slipValue}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every key is accepted by the checker, the two-value keys in either order, and no two questions share a key', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual(typed.filter((question) => question.mode !== 'value').map((question) => question.mode), []);
  for (const question of typed.filter((item) => / and /.test(item.keys[0]))) {
    const [a, b] = pairOf(question.keys[0]);
    assert.ok(matches(`${b} and ${a}`, question.keys, 'value') && matches(`${a}, ${b}`, question.keys, 'value'), question.keys[0]);
    assert.ok(!matches(`${a}`, question.keys, 'value') && !matches(`${a + 1} and ${b}`, question.keys, 'value'), question.keys[0]);
  }
  // a rounded key refuses a value rounded to a different accuracy
  const key = findQuestion('B(18, 0.3)}. The observed value', typed).keys;
  assert.ok(matches('0.0596', key, 'value'));
  assert.ok(!matches('0.06', key, 'value') && !matches('0.05959', key, 'value'));
  // several questions on one idea never share an answer
  const keys = typed.map((question) => question.keys[0]);
  assert.deepEqual(keys.filter((value, i) => keys.indexOf(value) !== i), []);
});

// ---------- every number in the questions' hints, messages, options and solutions ----------

/** The values a hint, option or solution for B(n, p) may show. */
function explainedBy(n, p) {
  const b = binomial(n, p);
  const values = [p, 1 - p, b.mean];
  for (let x = 0; x <= n; x += 1) values.push(b.eq(x), b.le(x), b.ge(x));
  for (let k = 0; k <= 40; k += 1) values.push(p ** k, (1 - p) ** k);
  // the two tails of a two-tailed region, each written to 6 places (or to 4), added; and a tail doubled
  for (let low = 0; low <= n; low += 1) for (let high = low + 1; high <= n; high += 1) values.push(round(b.le(low), 6) + round(b.ge(high), 6), round(b.le(low), 4) + round(b.ge(high), 4));
  for (let x = 0; x <= n; x += 1) values.push(2 * round(b.ge(x), 6), 2 * round(b.le(x), 6));
  return values;
}
// half of 5% and of 1%, the spinner's fractions, and the recap's subtraction
const CONSTANTS = [0.025, 0.005, 0.375, 0.625, 0.9632, 0.0368, 0.9932, 0.0068];
/** Numbers with three or more decimal places in some html: the probabilities a reader is shown. */
const longDecimalsIn = (html) => (decode(html).match(/\d+\.\d{3,}/g) ?? []);

// The distributions behind each question that shows a probability (typed questions use their table entry above).
const SHOWN = [
  ['B(14, 0.4)}. Find {m:P(X<=3)}', [[14, 0.4]]],
  ['B(16, 0.3)}. Find {m:P(X>=6)}', [[16, 0.3]]],
  ['B(70, 0.15)}. Find the mean', [[70, 0.15]]],
  ['Work out {m:1-0.9632}', []],
  ['A spinner has 8 equal sectors', []],
  ['and the sample has 72 trials', [[72, 0.25]]],
  ['B(18, 0.3)}. The observed value', [[18, 0.3]]],
  ['In 35 trials there are 9 successes', [[35, 0.4]]],
  ['A puzzle website says', [[22, 0.45]]],
  ['with 21 trials. The observed value is 14', [[21, 0.45]]],
  ['B(45, 0.2)}. The observed value is 4', [[45, 0.2]]],
  ['with 26 trials. The observed value is 7', [[26, 0.15]]],
  ['B(15, 0.4)}. The test is at the 5% level', [[15, 0.4]]],
  ['with 40 trials. The test is at the 1% level', [[40, 0.35]]],
  ['with 22 trials, at the 10% level', [[22, 0.3]]],
  ['members of a large sports club', [[50, 0.45]]],
  ['The hatched bars show the critical region', [[12, 0.3]]],
  ['with 16 trials, at the 5% level', [[16, 0.5]]],
  ['with 35 trials, at the 10% level', [[35, 0.2]]],
  ['with 28 trials, at the 10% level', [[28, 0.5]]],
  ['In 50 trials there are 21 successes', [[50, 0.3]]],
  ['with 23 trials, at the 5% level', [[23, 0.55]]],
  ['A pottery tests whether', [[21, 0.2]]],
  ['have a dog uses a random sample', [[21, 0.35]]],
  ['overfilled 10% of the bags', [[45, 0.1]]],
  ['uses 19 trials and the critical region', [[19, 0.25]]],
  ['{m:p=0.75} against', [[17, 0.75]]],
  ['A coin is tested for bias either way', [[8, 0.5]]],
  ['{m:p<0.4} is at the 10% level', [[5, 0.4]]],
  ['with 26 trials, the observed value is 12', [[26, 0.25]]],
  ['Find the smallest significance level', [[20, 0.55]]],
  ['<b>Cara says:</b>', [[24, 0.3]]],
  ['<b>Dev says:</b>', [[26, 0.5]]],
  ['<b>Eve says:</b>', [[23, 0.25]]],
  ['<b>Finn says:</b>', [[35, 0.3]]],
  ['<b>Gina says:</b>', [[29, 0.35]]],
  ['B(27, 0.3)}. The observed value is 14', [[27, 0.3]]],
  ['with 32 trials, at the 5% level', [[32, 0.45]]],
  ['with 13 trials, at the 5% level', [[13, 0.35]]],
  ['A library tests whether', [[44, 0.15]]],
  ['with 25 trials, at the 5% level', [[25, 0.6]]],
  ['In 40 trials there are 30 successes', [[40, 0.6]]],
  ['[5 marks] Test, at the 5% level', [[30, 0.25]]],
  ['[3 marks] Find the critical region', [[48, 0.4]]],
  ['[1 mark] Write down the actual significance level', [[48, 0.4]]],
  ['[4 marks] Find the critical region for a two-tailed test', [[30, 0.3]]],
  ['[1 mark] If {m:H_0} is true', [[30, 0.3]]],
  ['[4 marks] Test, at the 1% level', [[80, 0.12]]],
  // the two "Push it!" questions: their keys and slips are recomputed in stats-push-it.test.mjs, and the numbers they show are checked here
  ['the smallest chance of rejecting', [5, 6, 7, 8].flatMap((n) => [[n, 0.5], [n, 0.8]])],
  ['A researcher carries out 20 separate tests', [[20, 0.05]]],
];

test('every probability shown in a question, its options, hints, messages and solution is worked out here', () => {
  const unexplained = [];
  for (const [fragment, dists] of SHOWN) {
    const question = findQuestion(fragment);
    const values = [...CONSTANTS, ...dists.flatMap(([n, p]) => explainedBy(n, p))];
    for (const shown of longDecimalsIn(question.block)) if (!values.some((value) => showsValue(shown, value))) unexplained.push(`${fragment}: ${shown}`);
  }
  assert.deepEqual(unexplained, []);
  // every question that shows a probability is in the list
  const listed = SHOWN.map(([fragment]) => findQuestion(fragment));
  assert.deepEqual(QUESTIONS.filter((question) => longDecimalsIn(question.block).length > 0 && !listed.includes(question)).map((question) => plain(question.text).slice(0, 70)), []);
});

test('every sum, difference and product the page writes out adds up, to the places it shows', () => {
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const sum = /(?:^|[^\d.*^])((?:\d+\.\d+|\d+)(?:[-+](?:\d+\.\d+))+)$/.exec(sides[i]);
      const product = /(?:^|[^\d.*^+-])((?:\d+(?:\.\d+)?)(?:\*\d+(?:\.\d+)?)+)$/.exec(sides[i]);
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
  assert.ok(checked >= 40, `${checked} sums and products checked`);
  assert.deepEqual(problems, []);
});

test('every power the page writes out is right, to the places it shows', () => {
  const powers = [...SOURCE.matchAll(/\{m:(\d+(?:\.\d+)?)\^(\d+)=(\d+\.\d+)\}/g)];
  assert.ok(powers.length >= 8, `${powers.length} powers`);
  for (const [whole, base, power, shown] of powers) assert.ok(showsValue(shown, Number(base) ** Number(power)), whole);
});

// ---------- the critical regions in the lesson text, examples, figures and multiple-choice questions ----------

test('every other critical region on the page is exactly at its boundary, and is the one the page gives', () => {
  const cases = [
    // [n, p, test, the region the page gives, where]
    [20, 0.5, upper(0.05), { upper: 15 }, 'lesson 3: the coin'],
    [30, 1 / 6, two(0.1), { lower: 1, upper: 10 }, 'lesson 4: the dice'],
    [25, 0.3, lower(0.1), { lower: 4 }, 'lesson 3 worked: the garage'],
    [24, 0.35, upper(0.05), { upper: 13 }, 'lesson 3 worked: the vet'],
    [40, 0.15, upper(0.05), { upper: 11 }, 'lesson 3 faded: the survey'],
    [32, 0.6, two(0.05), { lower: 13, upper: 25 }, 'lesson 4 worked: the chests'],
    [60, 0.08, upper(0.05), { upper: 9 }, 'lesson 5 faded: the printer'],
    [16, 0.5, two(0.05), { lower: 3, upper: 13 }, 'lesson 4 check: 16 trials'],
    [12, 0.3, upper(0.01), { upper: 8 }, 'lesson 3 check: the figure'],
    [35, 0.3, lower(0.05), { lower: 5 }, 'spot the mistake: Finn'],
  ];
  for (const [n, p, testOf, given, where] of cases) {
    const b = binomial(n, p);
    const region = criticalRegion(b, testOf);
    assert.equal(region.lower, given.lower, `${where}: lower`);
    assert.equal(region.upper, given.upper, `${where}: upper`);
    assert.deepEqual(boundaryProblems(b, testOf, region), [], where);
  }
  // the figure question's wrong options: at 5% and at 10% the region would start at 7
  assert.equal(binomial(12, 0.3).upperCritical(0.05), 7);
  assert.equal(binomial(12, 0.3).upperCritical(0.1), 7);
  // the wrong options of the 16-trial question: 5% in each tail, and a region one too narrow
  assert.equal(binomial(16, 0.5).lowerCritical(0.05), 4);
  assert.ok(binomial(16, 0.5).le(3) <= 0.025);
  // Finn's region is closer to 0.05 but more than it
  const finn = binomial(35, 0.3);
  assert.ok(Math.abs(finn.le(6) - 0.05) < Math.abs(finn.le(5) - 0.05) && finn.le(6) > 0.05);
});

// [a piece of the example, [n, p], other values it shows, the answers its blanks expect]
const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
const EXAMPLES = [
  ['6% of the bolts made by a machine', [50, 0.06], [], []],
  ['whether a dice is biased, either for or against six', [30, 1 / 6], [], []],
  ['35% of the calls to a helpline', [28, 0.35], [], () => [0.35, 28 * 0.35]],
  ['the manager finds 1 faulty bolt', [50, 0.06], [], []],
  ['25% of the visitors to one of its pages', [40, 0.25], [], []],
  ['40% of the players of an online quiz', [30, 0.4], [], () => [16, round(binomial(30, 0.4).ge(17), 4)]],
  ['30% of the cars brought to a garage', [25, 0.3], [], []],
  ['35% of the dogs brought in are overweight', [24, 0.35], [], []],
  ['15% of the people it phones', [40, 0.15], [], () => [binomial(40, 0.15).upperCritical(0.05), round(binomial(40, 0.15).ge(11), 4)]],
  ['45% of the people who buy its cereal', [25, 0.45], [], []],
  ['each treasure chest in it holds a prize', [32, 0.6], [], []],
  ['30% of its students walk to school', [36, 0.3], [], () => [36 * 0.3, round(binomial(36, 0.3).ge(17), 4)]],
  ['80% of its batteries last', [40, 0.8], [], []],
  ['jammed on 8% of print jobs', [60, 0.08], [], () => [binomial(60, 0.08).upperCritical(0.05), round(binomial(60, 0.08).ge(9), 4)]],
  ['the observed value is 17. At which of the levels', [33, 0.35], [], []],
  ['30% of the phones it repairs', [9, 0.3], [], []],
  ['10% of the loaves from a bakery', [22, 0.1], [0.109419, 0.098477], () => [0.1, smallestN((n) => 0.9 ** n <= 0.1)]],
];

test('every probability in a worked or faded example is worked out here, and every blank expects the right value', () => {
  const unexplained = [];
  for (const [fragment, [n, p], also, blanks] of EXAMPLES) {
    const block = findWorked(fragment);
    const values = [...CONSTANTS, ...explainedBy(n, p), ...also];
    for (const shown of longDecimalsIn(block)) if (!values.some((value) => showsValue(shown, value))) unexplained.push(`${fragment}: ${shown}`);
    const expected = typeof blanks === 'function' ? blanks() : blanks;
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1].split(';')[0]);
    assert.equal(onPage.length, expected.length, `${fragment}: ${onPage.length} blanks`);
    onPage.forEach((answer, i) => assert.ok(showsValue(answer, expected[i]), `${fragment}: blank ${i + 1} is ${answer}, expected ${expected[i]}`));
  }
  assert.deepEqual(unexplained, []);
  // the smallest samples in the flip it examples
  assert.equal(smallestN((n) => 0.7 ** n <= 0.05), 9);
  assert.equal(smallestN((n) => 0.9 ** n <= 0.1), 22);
  assert.ok(showsValue('0.109419', 0.9 ** 21) && showsValue('0.098477', 0.9 ** 22));
  // the Flip it key idea's upper-tail and two-tailed cases
  assert.equal(smallestN((n) => 0.85 ** n <= 0.05), 19);
  assert.equal(smallestN((n) => 0.35 ** n <= 0.05), 3);
  assert.equal(smallestN((n) => 0.65 ** n <= 0.05), 7);
  // the decisions the examples reach
  assert.ok(binomial(50, 0.06).le(1) > 0.05, 'bolts: not significant');
  assert.ok(binomial(40, 0.25).ge(16) <= 0.05, 'visitors: significant');
  assert.ok(binomial(30, 0.4).ge(17) <= 0.05, 'quiz: significant');
  assert.ok(binomial(25, 0.45).le(6) > 0.025 && binomial(25, 0.45).le(6) <= 0.05, 'cereal: not significant two-tailed, but would be one-tailed');
  assert.ok(25 * 0.45 > 6 && 36 * 0.3 < 17, 'the observed values are on the side of the mean the examples say');
  assert.ok(binomial(36, 0.3).ge(17) <= 0.025, 'school: significant');
  assert.ok(binomial(40, 0.8).le(27) <= 0.05, 'batteries: significant');
  assert.ok(binomial(33, 0.35).ge(17) > 0.025 && binomial(33, 0.35).ge(17) <= 0.05, 'levels: significant at 5% and 10% only');
  // every worked example with a number or a blank is in the table
  const withNumbers = WORKED.filter((block) => longDecimalsIn(block).length > 0 || /class="blank"/.test(block));
  const checked = EXAMPLES.map(([fragment]) => findWorked(fragment));
  assert.deepEqual(withNumbers.filter((block) => !checked.includes(block)).map((block) => plain(block).slice(0, 80)), []);
});

test('every probability in the lesson text comes from the running coin or dice example', () => {
  const lessonText = SOURCE.replace(/<div class="(?:q|worked[^"]*)"[\s\S]*?\n {4}<\/div>/g, ' ');
  // and the powers in the Flip it key idea (each also checked by the powers test)
  const values = [...explainedBy(20, 0.5), ...explainedBy(30, 1 / 6), 0.85 ** 18, 0.85 ** 19, 0.35 ** 2, 0.35 ** 3];
  const shown = longDecimalsIn(lessonText.replace(/<section class="exam-section">[\s\S]*$/, ''));
  assert.ok(shown.length >= 12, `${shown.length} probabilities in the lesson text`);
  assert.deepEqual(shown.filter((value) => !values.some((truth) => showsValue(value, truth))), []);
  // the values the text quotes, by name
  const coin = binomial(20, 0.5);
  const dice = binomial(30, 1 / 6);
  for (const [value, text] of [[coin.eq(10), 'P(X=10)=0.176197'], [coin.ge(15), '1-0.979305=0.020695'], [coin.ge(16), 'P(X>=16)=1-P(X<=15)=0.005909'], [coin.ge(14), 'P(X>=14)=1-P(X<=13)=0.057659'], [dice.le(1), 'P(X<=1)=0.029489'], [dice.le(2), 'P(X<=2)=0.102790'], [dice.ge(10), '1-0.980294=0.019706'], [dice.ge(9), '1-0.949434=0.050566'], [dice.le(1) + dice.ge(10), '0.029489+0.019706=0.049195']]) {
    assert.ok(SOURCE.includes(text), text);
    assert.ok(showsValue(/([\d.]+)$/.exec(text)[1], value), text);
  }
  // the calculator's display, cut off (not rounded) where the page stops
  assert.ok(SOURCE.includes('It shows 0.979305&hellip;') && String(coin.le(14)).startsWith('0.979305'));
  assert.ok(SOURCE.includes('upper value 20 shows 0.0206947&hellip;') && String(coin.ge(15)).startsWith('0.0206947'));
});

// ---------- the multiple-choice questions ----------
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const question = findQuestion(fragment, choices); const right = optionsOf(question).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return plain(right[0].text); };

test('every multiple-choice question has the right option, and the decisions and values it quotes are true', () => {
  // a p-value quoted in a question is the one worked out here, and the decision follows from it
  const quoted = [
    ['with 21 trials. The observed value is 14', binomial(21, 0.45).ge(14), '0.0379', 0.01, /^Do not reject/],
    ['with 26 trials. The observed value is 7', binomial(26, 0.15).ge(7), '0.0833', null, /^At the 10% level only$/],
    ['with 23 trials, at the 5% level', binomial(23, 0.55).le(8), '0.0411', 0.025, /^Do not reject/],
    ['A pottery tests whether', binomial(21, 0.2).ge(9), '0.0144', 0.05, /evidence, at the 5% level/],
    ['have a dog uses a random sample', binomial(21, 0.35).le(5), '0.2009', 0.1, /not enough evidence/],
    ['with 26 trials, the observed value is 12', binomial(26, 0.25).ge(12), '0.0155', null, /^The 2\.5% level$/],
    ['<b>Eve says:</b>', binomial(23, 0.25).ge(10), '0.0408', 0.05, /one garden/],
    ['A library tests whether', binomial(44, 0.15).le(3), '0.0871', 0.1, /^There is evidence at the 10% level/],
  ];
  for (const [fragment, truth, shown, level, right] of quoted) {
    const question = findQuestion(fragment, choices);
    assert.ok(question.block.includes(shown) && showsValue(shown, truth), `${fragment}: ${shown} is ${truth}`);
    if (level !== null && !fragment.includes('Eve')) assert.equal(/not enough|^Do not/i.test(rightOption(fragment)), truth > level, `${fragment}: the decision`);
    assert.match(rightOption(fragment), right, fragment);
  }
  // the levels questions: significant exactly where the p-value is at most the level
  const levels = (pValue) => [0.01, 0.025, 0.05, 0.1].filter((level) => pValue <= level);
  assert.deepEqual(levels(binomial(26, 0.15).ge(7)), [0.1]);
  assert.deepEqual(levels(binomial(26, 0.25).ge(12)), [0.025, 0.05, 0.1]);
  assert.deepEqual(levels(binomial(33, 0.35).ge(17)), [0.05, 0.1]);
  // spot the mistake: each slip gives the value the solution names, and the right decision is the other one
  assert.ok(binomial(24, 0.3).eq(11) < 0.05 && binomial(24, 0.3).ge(11) > 0.05, 'Cara');
  assert.ok(showsValue('0.0428', binomial(24, 0.3).eq(11)) && showsValue('0.0742', binomial(24, 0.3).ge(11)));
  assert.ok(binomial(26, 0.5).le(8) < 0.05 && binomial(26, 0.5).le(8) > 0.025 && binomial(26, 0.5).lowerCritical(0.025) === 7, 'Dev');
  assert.ok(showsValue('0.0145', binomial(26, 0.5).le(7)) && showsValue('0.0843', binomial(26, 0.5).le(9)));
  assert.ok(binomial(29, 0.35).ge(15) < 0.05 && binomial(29, 0.35).ge(14) > 0.05, 'Gina');
  assert.ok(showsValue('0.0476', binomial(29, 0.35).ge(15)) && showsValue('0.0978', binomial(29, 0.35).ge(14)));
  assert.equal(10 / 40, 0.25, 'Ana: the sample proportion');
  assert.equal(55 * 0.4, 22, 'Ben: the mean he wrote');
  // the right options, by their words
  const expected = [
    ['85% of its buses arrive on time', /Null hypothesis p=0\.85, alternative hypothesis p<0\.85|Null hypothesis/],
    ['a type of rose bush', /two-tailed/],
    ['batteries are faulty more often', /about p/],
    ['A test is carried out at the 5% significance level', /about 1 in 20/],
    ['what each of 45 customers orders', /number of the 45 customers/],
    ['A factory makes 4000 phone cases', /all 4000 cases/],
    ['Which of these is equal to {m:P(X>5)}', /at most 5$/],
    ['with 28 trials. The observed value is 5', /at most 5$/],
    ['acceptance region?', /^X from 7 to 30$/],
    ['the critical region is {m:X>=9} and the observed value is 8', /^Do not reject/],
    ['often have an actual significance level below', /jumps from one value to the next/],
    ['The hatched bars show the critical region', /^The 1% level$/],
    ['with 16 trials, at the 5% level', /at most 3, or at least 13/],
    ['with 48 trials. The observed value is 8', /at most 8, because 8 is below the mean of 12/],
    ['Which of these needs a two-tailed test?', /differs from/],
    ['A test does not reject the null hypothesis', /common when p is 0\.5/],
    ['the 40 passengers who wrote in', /not random/],
    ['more than 5% of a bakery', /^That the cakes are independent/],
    ['after every 10 flips', /another chance/],
    ['<b>Ana says:</b>', /same value as the null/],
    ['<b>Ben says:</b>', /must be about p/],
    ['<b>Cara says:</b>', /11 or more/],
    ['<b>Dev says:</b>', /lower part is X at most 7/],
    ['<b>Finn says:</b>', /X at most 5$/],
    ['<b>Gina says:</b>', /at most 13/],
    ['calls connect within 3 seconds', /alternative hypothesis p.0\.7|alternative/],
    ['the critical region is {m:X<=3} or {m:X>=14}', /^Reject the null hypothesis, because 3 is in the critical region$/],
  ];
  for (const [fragment, pattern] of expected) assert.match(rightOption(fragment), pattern, fragment);
  assert.equal(48 * 0.25, 12);
  // every multiple-choice question is checked here
  const fragments = [...quoted.map(([fragment]) => fragment), ...expected.map(([fragment]) => fragment)];
  assert.deepEqual(choices.filter((question) => !fragments.some((fragment) => question.text.includes(fragment))).map((question) => plain(question.text).slice(0, 60)), []);
});

// ---------- the figures ----------

test('every figure is the distribution it names, its hatched bars are exactly the critical region, and it never names the level it asks about', () => {
  const expected = {
    'hypothesis-binomial-coin-region': [20, 0.5, upper(0.05)],
    'hypothesis-binomial-dice-regions': [30, 1 / 6, two(0.1)],
    'hypothesis-binomial-lights-region': [25, 0.3, lower(0.1)],
    'hypothesis-binomial-which-level': [12, 0.3, upper(0.01)],
  };
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(expected), 'hypothesis-binomial-one-bar', 'hypothesis-binomial-p-value', 'hypothesis-binomial-tails', 'hypothesis-binomial-bolts', 'hypothesis-binomial-growing-region'].sort());
  for (const [id, [n, p, testOf]] of Object.entries(expected)) {
    const svg = FIGURES[id]();
    const b = binomial(n, p);
    const bars = [...svg.matchAll(/<rect class="(?:stat-bar|bar-hatch)"([^>]*)>/g)].map((found) => ({ critical: /data-highlight="true"/.test(found[1]), x: Number(/data-x="(\d+)"/.exec(found[1])[1]), height: Number(/data-p="([\d.e-]+)"/.exec(found[1])[1]) }));
    assert.deepEqual(bars.map((bar) => bar.x), Array.from({ length: n + 1 }, (_, x) => x), `${id}: one bar for each x`);
    for (const bar of bars) assert.ok(Math.abs(bar.height - b.eq(bar.x)) < 1e-6, `${id}: bar ${bar.x}`);
    const region = criticalRegion(b, testOf);
    const inRegion = (x) => (region.lower !== undefined && x <= region.lower) || (region.upper !== undefined && x >= region.upper);
    assert.deepEqual(bars.filter((bar) => bar.critical).map((bar) => bar.x), bars.filter((bar) => inRegion(bar.x)).map((bar) => bar.x), `${id}: the hatched bars`);
    for (const found of svg.matchAll(/<rect class="bar-hatch"([^>]*)>/g)) assert.match(found[1], new RegExp(`fill="url\\(#${id}-hatch\\)"`), `${id}: a hatched bar uses this picture's pattern`);
    assert.match(svg, new RegExp(`<pattern id="${id}-hatch"`), `${id}: the hatch pattern is defined`);
    assert.ok((svg.match(/data-region-label=/g) ?? []).length >= 1, `${id}: the region is labelled`);
    const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1];
    for (let x = 0; x <= n; x += 1) assert.ok(desc.includes(`P(X = ${x}) is ${b.eq(x).toFixed(4)}`), `${id}: the description gives bar ${x}`);
    assert.match(desc, /hatched bars, at x = /, `${id}: the description says which bars are hatched`);
    assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
    // labels stay inside the picture
    for (const [, x] of svg.matchAll(/<text[^>]* x="([\d.]+)"/g)) assert.ok(Number(x) > 0 && Number(x) < 720, `${id}: a label at x = ${x}`);
  }
  const question = FIGURES['hypothesis-binomial-which-level']();
  const words = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(question);
  assert.doesNotMatch(`${words[1]} ${words[2]}`, /%|level|0\.01\b|one per ?cent/i);
  // the lesson figures' captions agree with them
  assert.ok(SOURCE.includes('they have probability 0.0207') && showsValue('0.0207', binomial(20, 0.5).ge(15)));
  assert.ok(SOURCE.includes('0 to 1 sixes and 10 or more sixes'));
});

test('the p-value charts are B(20, 0.5) with the observed bar hatched, then every bar from 15 up', () => {
  const b = binomial(20, 0.5);
  for (const [id, takes, words] of [['one-bar', (x) => x === 15, 'exactly 15 heads'], ['p-value', (x) => x >= 15, '15 heads or more: the p-value']]) {
    const svg = FIGURES[`hypothesis-binomial-${id}`]();
    const bars = [...svg.matchAll(/<rect class="(?:stat-bar|bar-hatch)"([^>]*)>/g)].map((found) => ({ hatched: /data-highlight="true"/.test(found[1]), x: Number(/data-x="(\d+)"/.exec(found[1])[1]), height: Number(/data-p="([\d.e-]+)"/.exec(found[1])[1]) }));
    assert.deepEqual(bars.map((bar) => bar.x), Array.from({ length: 21 }, (_, x) => x));
    for (const bar of bars) assert.ok(Math.abs(bar.height - b.eq(bar.x)) < 1e-6, `${id}: bar ${bar.x}`);
    assert.deepEqual(bars.filter((bar) => bar.hatched).map((bar) => bar.x), bars.map((bar) => bar.x).filter(takes), id);
    assert.ok(svg.includes(`>${words}</text>`), `${id}: labelled`);
    // the bracket starts before the first hatched bar, ends after the last one, and takes in no plain bar
    const [from, to] = /data-bracket="[^"]+"[^>]*points="([\d.]+),[^"]* ([\d.]+),[\d.]+"/.exec(svg).slice(1).map(Number);
    const middles = [...svg.matchAll(/<rect class="(stat-bar|bar-hatch)"[^>]*? x="([\d.]+)"[^>]*? width="([\d.]+)"/g)].map(([, kind, x, width]) => ({ hatched: kind === 'bar-hatch', middle: Number(x) + Number(width) / 2 }));
    assert.equal(middles.length, 21);
    for (const { hatched, middle } of middles) assert.equal(middle > from && middle < to, hatched, `${id}: bracket`);
    assert.equal(SOURCE.split(`{fig:hypothesis-binomial-${id}}`).length - 1, 1);
  }
  // the captions: the tallest bar is at 10 and is under 0.2
  assert.ok(b.eq(10) < 0.2 && [...Array(21).keys()].every((x) => b.eq(x) <= b.eq(10)));
});

// ---------- the distributions this page sets ----------

const pairsIn = (html) => [...decode(html).matchAll(/B\((\d+), (frac\(\d+, \d+\)|[\d.]+)\)/g)].map((found) => `${found[1]}, ${found[2]}`);

test('no B(n, p) on this page is one the binomial page sets, and no two questions here set the same one', () => {
  const binomialPage = readFileSync(join(PAGES, 'binomial.html'), 'utf8');
  const theirs = new Set(pairsIn(binomialPage));
  const ours = new Set(pairsIn(SOURCE));
  assert.ok(ours.size >= 40, `${ours.size} distributions`);
  assert.deepEqual([...ours].filter((pair) => theirs.has(pair)), []);
  // each distribution belongs to one question (an exam question counts as one), or to the lesson text and examples
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const owners = new Map();
  const own = (pair, owner) => owners.set(pair, new Set([...(owners.get(pair) ?? []), owner]));
  exam.split(/(?=<h3>Question)/).slice(1).forEach((part, i) => pairsIn(part).forEach((pair) => own(pair, `exam ${i + 1}`)));
  const beforeExam = SOURCE.split('<section class="exam-section">')[0];
  const questionBlocks = beforeExam.split(/(?=<div class="q")/);
  questionBlocks.forEach((block, i) => {
    const [question, after] = block.startsWith('<div class="q"') ? [block.split(/<\/section>|<div class="worked|<div class="key|<h2/)[0], block] : ['', block];
    pairsIn(question).forEach((pair) => own(pair, `question ${i}`));
    pairsIn(after.slice(question.length)).forEach((pair) => own(pair, 'lesson'));
  });
  const shared = [...owners].filter(([, set]) => set.size > 1 && [...set].some((owner) => owner !== 'lesson'));
  assert.deepEqual(shared.map(([pair, set]) => `B(${pair}): ${[...set].join(', ')}`), []);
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
      for (const [, why] of question.block.matchAll(/data-why="([^"]*)"/g)) if (/[<>{}]/.test(why)) problems.push(`${name}: a data-why with markup`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics testing topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 30 && choices.length >= 25, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a result back to the level and the sample size', 'When this model fails', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>\d+\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 5, 'a check set after each lesson');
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
  for (const question of exam.split(/(?=<h3>Question)/).slice(1)) {
    const total = Number(/\((\d+) marks\)/.exec(question)[1]);
    const sum = [...question.matchAll(/data-marks="(\d+)"/g)].reduce((s, found) => s + Number(found[1]), 0);
    assert.equal(sum, total, question.slice(0, 30));
  }
});

test('the page defines its notation before use, teaches calculator first, links only the pages it builds on, and is plain ASCII', () => {
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.match(SOURCE, /binomial cumulative distribution function/);
  // the calculator's two input styles, with a check value, on first use
  const firstUse = SOURCE.split('<b>On your calculator.</b>')[1].split('</p>')[0];
  assert.match(firstUse, /lower value, enter 0/);
  assert.match(firstUse, /lower value 15, upper value 20/);
  assert.match(firstUse, /check yours gives that/);
  // each term is defined (in em) before any question uses it
  const firstQuestion = (pattern) => QUESTIONS.map((question) => SOURCE.indexOf(question.block)).find((at, i) => pattern.test(QUESTIONS[i].block));
  for (const [term, pattern] of [['null hypothesis', /null hypothesis|H_0/], ['alternative hypothesis', /alternative hypothesis|H_1/], ['test statistic', /test statistic/], ['significance level', /significance level|% level/], ['p-value', /p-value/], ['critical region', /critical region/], ['critical value', /critical value/], ['acceptance region', /acceptance region/], ['actual significance level', /actual significance level/], ['one-tailed test', /one-tailed/], ['two-tailed test', /two-tailed/]]) {
    const defined = SOURCE.indexOf(`<em>${term}</em>`);
    const used = SOURCE.indexOf('<h2>1. ') < defined ? firstQuestion(pattern) : -1;
    assert.ok(defined > 0, `${term} is defined`);
    if (used !== undefined && used > 0) assert.ok(defined < used || SOURCE.slice(0, used).includes(`<em>${term}</em>`), `${term} is defined before a question uses it`);
  }
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['binomial.html', 'index.html', 'sampling.html']);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(SOURCE, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  // the boards' exclusions are said, from the syllabus document's section 11
  assert.doesNotMatch(SOURCE, /least likely/, 'rejected results are the most extreme in the direction of H1');
  assert.match(SOURCE, /OCR A and OCR MEI do not use a normal approximation inside a binomial test/);
  assert.match(SOURCE, /Edexcel&rsquo;s specification leaves out Type I errors\. For Type II errors, and for the other boards, check your own board/);
  assert.doesNotMatch(SOURCE, /Edexcel leaves them out/, 'section 11 backs Type I only');
});

test('no "Now you finish it" blank has its value printed anywhere else in its own steps', () => {
  const printed = [];
  for (const block of WORKED.filter((worked) => /class="blank"/.test(worked))) {
    const steps = block.split('<details class="check-line">')[0];
    const answers = [...steps.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1].split(';')[0]);
    const elsewhere = decode(steps.replace(/<span class="blank"[^>]*>[^<]*<\/span>/g, ' '));
    for (const answer of answers) {
      const standalone = new RegExp(`(?<![\\d.])${answer.replace('.', '\\.')}(?![\\d.]|%)`);
      if (standalone.test(elsewhere)) printed.push(`${plain(block).slice(0, 50)}: ${answer}`);
    }
  }
  assert.deepEqual(printed, []);
});

/** The x values of the hatched bars in one piece of svg. */
const hatchedIn = (svg) => [...svg.matchAll(/data-highlight="true" data-x="(\d+)"/g)].map((found) => Number(found[1]));
/** The panels of a figure with several small charts. */
const panelsOf = (svg) => svg.split('<g data-panel="').slice(1);
const run = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

test('the three small charts hatch the upper tail, the lower tail and both, and every bar is to scale', () => {
  const panels = panelsOf(FIGURES['hypothesis-binomial-tails']());
  assert.deepEqual(panels.map(hatchedIn), [run(15, 20), run(0, 5), [...run(0, 5), ...run(15, 20)]]);
  const b = binomial(20, 0.5);
  for (const panel of panels) {
    const heights = [...panel.matchAll(/data-x="(\d+)"[^>]* height="([\d.]+)"/g)].map((found) => Number(found[2]));
    assert.equal(heights.length, 21);
    heights.forEach((height, x) => assert.ok(Math.abs(height / heights[10] - b.eq(x) / b.eq(10)) < 1e-3, `bar ${x}`));
  }
});

test('the growing region has the three tail probabilities of the lesson, and only the third is over 0.05', () => {
  const panels = panelsOf(FIGURES['hypothesis-binomial-growing-region']());
  assert.deepEqual(panels.map(hatchedIn), [run(16, 20), run(15, 20), run(14, 20)]);
  const b = binomial(20, 0.5);
  const tails = [16, 15, 14].map((from) => run(from, 20).reduce((total, x) => total + b.eq(x), 0));
  assert.deepEqual(tails.map((tail) => tail <= 0.05), [true, true, false]);
  tails.forEach((tail, i) => assert.ok(panels[i].includes(`>${tail.toFixed(4)}<`)));
});

test('the bolts chart hatches 0 and 1, a total of 0.1900, and the bars it leaves out are too short to see', () => {
  const svg = FIGURES['hypothesis-binomial-bolts']();
  const b = binomial(50, 0.06);
  assert.deepEqual(hatchedIn(svg), [0, 1]);
  assert.equal((b.eq(0) + b.eq(1)).toFixed(4), '0.1900');
  assert.ok(svg.includes('1 or fewer: 0.1900'));
  const bars = [...svg.matchAll(/data-x="(\d+)" data-p="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.deepEqual(bars.map(([x]) => x), run(0, 12));
  for (const [x, height] of bars) assert.ok(Math.abs(height - b.eq(x)) < 1e-6);
  for (const x of run(13, 50)) assert.ok(b.eq(x) < 0.0001);
});

test('the lights chart is tallest and almost zero where its description says', () => {
  const desc = /<desc[^>]*>([\s\S]*?)<\/desc>/.exec(FIGURES['hypothesis-binomial-lights-region']())[1];
  const b = binomial(25, 0.3);
  const heights = run(0, 25).map((x) => b.eq(x));
  assert.equal(heights.indexOf(Math.max(...heights)), Number(/tallest bar is at x = (\d+)/.exec(desc)[1]));
  const from = Number(/almost zero from (\d+) upwards/.exec(desc)[1]);
  heights.forEach((height, x) => assert.ok(x < from || height < 0.002, `${x}`));
});
