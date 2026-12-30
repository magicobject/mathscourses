// Checks for the Statistics "Conditional probability" page (src/pages/courses/a-level-statistics/conditional.html) that a
// general test cannot make. It follows the pattern of test-unit/stats-binomial.test.mjs:
//  - every answer key, wrong-answer value, faded blank and mark-scheme value is worked out again HERE, in exact
//    fractions with this file's own arithmetic, never from the page's figures or any shared helper;
//  - every typed question says how to give its answer (an exact decimal, a fraction in its simplest form, or to 3
//    significant figures), and its key is written exactly that way: an exact decimal is the exact value, a fraction is
//    in its lowest terms, and a 3 significant figure key does not end in 0 and is not within 1e-6 of a rounding boundary;
//  - every wrong-answer value is a named slip, and is not also accepted as right;
//  - every sum, product and division the page writes out with an "=" is right;
//  - the Tiree table is counted again from the practice data set's CSV, and the claims made about it are checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, WORKED_VENN } from '../src/book/stats/figures/conditional.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'conditional.html'));

// ---------- this file's own exact fractions ----------

const gcd = (a, b) => { let [x, y] = [Math.abs(a), Math.abs(b)]; while (y) [x, y] = [y, x % y]; return x; };
/** An exact fraction n/d in lowest terms, with d > 0. */
function Q(n, d = 1) {
  assert.ok(Number.isSafeInteger(n) && Number.isSafeInteger(d) && d !== 0, `bad fraction ${n}/${d}`);
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return { n: (sign * n) / g, d: Math.abs(d) / g };
}
/** "0.415" as the exact fraction 415/1000, and "3/20" as 3/20. */
function q(text) {
  const s = String(text);
  const fraction = /^(-?\d+)\/(\d+)$/.exec(s);
  if (fraction) return Q(Number(fraction[1]), Number(fraction[2]));
  const [whole, part = ''] = s.split('.');
  return Q(Number(whole + part), 10 ** part.length);
}
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => { assert.ok(b.n !== 0, 'division by 0'); return Q(a.n * b.d, a.d * b.n); };
const eq = (a, b) => a.n === b.n && a.d === b.d;
const num = (a) => a.n / a.d;
const ONE = Q(1);
/** Several decimals at once: d('0.3 0.25') is [3/10, 1/4]. */
const d = (text) => text.split(' ').map(q);

test('the fraction code here is right', () => {
  assert.deepEqual(q('0.415'), { n: 83, d: 200 });
  assert.ok(eq(add(q('1/3'), q('1/6')), q('1/2')));
  assert.ok(eq(div(q('0.21'), q('0.35')), q('3/5')));
  assert.ok(eq(sub(ONE, mul(q('11/15'), q('10/14'))), q('10/21')));
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", ldquo: '"', rdquo: '"', hellip: '...' };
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

/** How the question asks for its answer, read from its own words. */
function statedForm(questionText) {
  if (/as an exact decimal/.test(questionText)) return 'decimal';
  if (/as a fraction in its simplest form/.test(questionText)) return 'fraction';
  if (/to 3 significant figures/.test(questionText)) return 'sf3';
  return 'none';
}
const decimalsIn = (text) => (/\.(\d+)$/.exec(text)?.[1].length ?? 0);
/** How far a value is from the nearest rounding boundary at 3 significant figures. */
function distanceFromBoundary(value) {
  const places = 2 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = value * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
/** A shown value agrees with an exact one: equal, or (for a decimal) the exact value rounded or cut to the digits shown. */
function shows(shown, exact) {
  if (/\//.test(shown)) return eq(q(shown), exact);
  const step = 10 ** -decimalsIn(shown);
  const isRounded = Math.abs(Number(shown) - num(exact)) <= step * 0.5 + 1e-12;
  const isCut = num(exact) - Number(shown) >= -1e-12 && num(exact) - Number(shown) < step;
  return isRounded || isCut;
}

// ---------- the practice data set: the Tiree table ----------

const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8').trim().split(/\r?\n/);
const COLUMNS = CSV[0].split(',');
const TIREE = CSV.slice(1).map((line) => Object.fromEntries(line.split(',').map((cell, i) => [COLUMNS[i], cell]))).filter((row) => row.station === 'Tiree');
const isFrost = (row) => Number(row.airfrost_days) >= 1;
const isWet = (row) => Number(row.rain_mm) > 120;
const count = (test) => TIREE.filter(test).length;
const TABLE = {
  frostWet: count((r) => isFrost(r) && isWet(r)), frostDry: count((r) => isFrost(r) && !isWet(r)),
  noFrostWet: count((r) => !isFrost(r) && isWet(r)), noFrostDry: count((r) => !isFrost(r) && !isWet(r)),
  frost: count(isFrost), wet: count(isWet), all: TIREE.length,
};

test('the Tiree table on the page is counted from the data set, and what the page says about it is true', () => {
  assert.equal(TABLE.all, 360);
  assert.deepEqual([TABLE.frostWet, TABLE.frostDry, TABLE.noFrostWet, TABLE.noFrostDry, TABLE.frost, TABLE.wet], [36, 57, 91, 176, 93, 127]);
  const table = SOURCE.split('<caption>Frost and rain at Tiree, 360 months</caption>')[1].split('</table>')[0];
  const cells = [...table.matchAll(/<td>(\d+)<\/td>/g)].map((found) => Number(found[1]));
  assert.deepEqual(cells, [36, 57, 93, 91, 176, 267, 127, 233, 360]);
  // the worked example: P(W) and P(W | F), each to 3 significant figures
  assert.equal(Number((127 / 360).toPrecision(3)), 0.353);
  assert.equal(Number((36 / 93).toPrecision(3)), 0.387);
  // "every month with frost falls between October and April"
  const frostMonths = new Set(TIREE.filter(isFrost).map((row) => Number(row.month)));
  assert.deepEqual([...frostMonths].sort((a, b) => a - b).filter((month) => month > 4 && month < 10), []);
  // "the five wettest calendar months on average at Tiree were October to February"
  const meanRain = (month) => { const rows = TIREE.filter((row) => Number(row.month) === month); return rows.reduce((s, row) => s + Number(row.rain_mm), 0) / rows.length; };
  const wettestFive = Array.from({ length: 12 }, (_, i) => i + 1).sort((a, b) => meanRain(b) - meanRain(a)).slice(0, 5).sort((a, b) => a - b);
  assert.deepEqual(wettestFive, [1, 2, 10, 11, 12]);
  assert.ok(SOURCE.includes('every month with frost falls between October and April, and the five wettest calendar months on average at Tiree were October to February'));
});

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. value: the exact answer. wrongs: each wrong value and the slip
// that gives it (a "not simplest" form gives the right value, and must be refused because the question asks for
// the simplest form).

const T = TABLE;
const p = (count, total) => Q(count, total);
const pathSum = (...pairs) => pairs.reduce((total, [a, b]) => add(total, mul(a, b)), Q(0));
const [half] = d('0.5');

const TYPED = [
  // warm-up and recap
  { find: '{m:P(A)=0.62}', value: () => sub(...d('0.62 0.19')), wrongs: { 0.81: () => add(...d('0.62 0.19')) } },
  { find: '{m:P(B)=0.35}. Find {m:P(A intersect B)}', value: () => mul(...d('0.7 0.35')), wrongs: { 1.05: () => add(...d('0.7 0.35')) } },
  { find: 'A bag holds 9 green', value: () => Q(8, 12), wrongs: { '9/13': () => Q(9, 13), '3/4': () => Q(9, 12), '9/12': () => Q(9, 12), '8/12': () => Q(8, 12), '4/6': () => Q(8, 12) } },
  { find: 'Work out {m:frac(3, 8)*frac(4, 7)}', value: () => mul(Q(3, 8), Q(4, 7)), wrongs: { '12/56': () => Q(3, 14), '6/28': () => Q(3, 14), '7/15': () => Q(3 + 4, 8 + 7) } },
  { find: 'Work out {m:0.26/0.32}', value: () => div(...d('0.26 0.32')), wrongs: { 0.0832: () => mul(...d('0.26 0.32')), 1.2308: () => div(...d('0.32 0.26')), 1.231: () => div(...d('0.32 0.26')), 1.23: () => div(...d('0.32 0.26')) } },
  // lesson 1: the online shop's 500 orders
  { find: 'Find {m:P(N given K)} for the order', value: () => p(224, 350), wrongs: { 0.448: () => p(224, 500), 0.815: () => p(224, 275), 0.8145: () => p(224, 275) } },
  { find: 'Find {m:P(K given N)} for the order', value: () => p(224, 275), wrongs: { 0.64: () => p(224, 350), 0.448: () => p(224, 500) } },
  { find: 'Find {m:P(N\' given K\')} for the order', value: () => p(99, 150), wrongs: { 0.34: () => p(51, 150), 0.198: () => p(99, 500) } },
  { find: '{m:P(A given B)=0.42}', value: () => sub(ONE, q('0.42')), wrongs: { 1.42: () => add(ONE, q('0.42')) } },
  // lesson 2: the formula (the question Venn diagram: A only 0.06, both 0.24, B only 0.4)
  { find: 'shows the probabilities for events {m:A} and {m:B}. Find {m:P(A given B)}', value: () => div(q('0.24'), add(...d('0.24 0.4'))), wrongs: { 0.24: () => q('0.24'), 0.6: () => div(...d('0.24 0.4')), 0.48: () => div(q('0.24'), add(...d('0.26 0.24'))) } },
  { find: 'Find {m:P(B\' given A)}', value: () => div(q('0.26'), add(...d('0.26 0.24'))), wrongs: { 0.48: () => div(q('0.24'), add(...d('0.26 0.24'))), 0.26: () => q('0.26') } },
  { find: '{m:P(A intersect B)=0.22} and {m:P(B)=0.25}', value: () => div(...d('0.22 0.25')), wrongs: { 1.1364: () => div(...d('0.25 0.22')), 1.136: () => div(...d('0.25 0.22')), 1.14: () => div(...d('0.25 0.22')), 0.055: () => mul(...d('0.22 0.25')) } },
  { find: '{m:P(A union B)=0.69}', value: () => div(sub(add(...d('0.6 0.3')), q('0.69')), q('0.6')), wrongs: { 0.7: () => div(q('0.21'), q('0.3')), 0.21: () => sub(add(...d('0.6 0.3')), q('0.69')) } },
  { find: '{m:P(A intersect B)=frac(3, 20)}', value: () => div(Q(3, 20), Q(3, 5)), wrongs: { '9/100': () => mul(Q(3, 20), Q(3, 5)), 4: () => div(Q(3, 5), Q(3, 20)), '15/60': () => Q(1, 4) } },
  // lesson 3: the multiplication rule
  { find: 'A pot holds 7 blue pens and 5 black pens', value: () => mul(Q(5, 12), Q(4, 11)), wrongs: { '20/132': () => Q(5, 33), '10/66': () => Q(5, 33), '25/144': () => mul(Q(5, 12), Q(5, 12)) } },
  { find: 'From the same pot of blue and black pens', value: () => add(mul(Q(7, 12), Q(5, 11)), mul(Q(5, 12), Q(7, 11))), wrongs: { '35/132': () => mul(Q(7, 12), Q(5, 11)), '70/132': () => Q(35, 66) } },
  { find: '{m:P(A)=0.4} and {m:P(B given A)=0.35}', value: () => mul(...d('0.4 0.35')), wrongs: { 0.75: () => add(...d('0.4 0.35')) } },
  { find: '{m:P(B given A)=0.6} and {m:P(A intersect B)=0.42}', value: () => div(...d('0.42 0.6')), wrongs: { 0.252: () => mul(...d('0.42 0.6')) } },
  { find: 'A depot sorts each parcel', value: () => pathSum(d('0.65 0.04'), d('0.35 0.1')), wrongs: { 0.14: () => add(...d('0.04 0.1')), 0.026: () => mul(...d('0.65 0.04')), 0.035: () => mul(...d('0.35 0.1')) } },
  { find: 'A raffle has 15 tickets left', value: () => sub(ONE, mul(Q(11, 15), Q(10, 14))), wrongs: { '11/21': () => mul(Q(11, 15), Q(10, 14)), '8/15': () => add(Q(4, 15), Q(4, 15)), '100/210': () => Q(10, 21), '50/105': () => Q(10, 21) } },
  // lesson 4: independence
  { find: 'are independent, with {m:P(A given B)=0.45}', value: () => sub(add(...d('0.45 0.2')), mul(...d('0.45 0.2'))), wrongs: { 0.65: () => add(...d('0.45 0.2')), 0.09: () => mul(...d('0.45 0.2')) } },
  { find: 'find {m:P(F given W)}', value: () => p(T.frostWet, T.wet), wrongs: { 0.1: () => p(T.frostWet, T.all), 0.387: () => p(T.frostWet, T.frost) } },
  { find: 'find {m:P(W\' given F\')}', value: () => p(T.noFrostDry, T.all - T.frost), wrongs: { 0.489: () => p(T.noFrostDry, T.all), 0.755: () => p(T.noFrostDry, T.all - T.wet) } },
  // lesson 5: working a tree backwards (the routes tree: A 0.6, late 0.15; B 0.4, late 0.25)
  { find: 'A driver takes the coast road or the motorway', value: () => pathSum(d('0.6 0.15'), d('0.4 0.25')), wrongs: { 0.4: () => add(...d('0.15 0.25')), 0.09: () => mul(...d('0.6 0.15')) } },
  { find: 'A delivery is late. Find the probability that the driver took the coast road', value: () => div(mul(...d('0.6 0.15')), pathSum(d('0.6 0.15'), d('0.4 0.25'))), wrongs: { 0.15: () => q('0.15'), 0.09: () => mul(...d('0.6 0.15')), 0.6: () => q('0.6') } },
  { find: '{m:P(B)=0.16}', value: () => div(mul(...d('0.25 0.56')), q('0.16')), wrongs: { 0.56: () => q('0.56'), 0.14: () => mul(...d('0.25 0.56')) } },
  { find: 'Box X holds 3 red', value: () => div(mul(half, Q(3, 5)), pathSum([half, Q(3, 5)], [half, Q(1, 5)])), wrongs: { '30/40': () => Q(3, 4), '6/8': () => Q(3, 4), '3/5': () => Q(3, 5), '3/10': () => mul(half, Q(3, 5)) } },
  // flip it
  { find: '{m:P(A given B)=0.8} and {m:P(A intersect B)=0.76}', value: () => div(...d('0.76 0.8')), wrongs: { 0.608: () => mul(...d('0.76 0.8')) } },
  { find: '{m:P(B)=0.415}', value: () => div(sub(q('0.415'), mul(...d('0.4 0.7'))), q('0.6')), wrongs: { 0.135: () => sub(q('0.415'), mul(...d('0.4 0.7'))), 0.3375: () => div(sub(q('0.415'), mul(...d('0.4 0.7'))), q('0.4')) } },
  { find: '{m:P(A given B)=0.25}, {m:P(B)=0.52}', value: () => div(mul(...d('0.52 0.25')), q('0.26')), wrongs: { 0.13: () => mul(...d('0.52 0.25')) } },
  { find: 'reads music and plays an instrument is 0.195', value: () => div(...d('0.195 0.3')), wrongs: { 0.0585: () => mul(...d('0.195 0.3')) } },
  // mixed review
  { find: 'Of 150 students, 60 study art', value: () => Q(24, 45), wrongs: { '2/5': () => Q(24, 60), '24/60': () => Q(24, 60), '4/25': () => Q(24, 150), '24/150': () => Q(24, 150), '24/45': () => Q(24, 45) } },
  { find: '{m:P(B given A\')=0.6}', value: () => div(mul(...d('0.7 0.2')), pathSum(d('0.7 0.2'), d('0.3 0.6'))), wrongs: { 0.2: () => q('0.2'), 0.14: () => mul(...d('0.7 0.2')), 0.32: () => pathSum(d('0.7 0.2'), d('0.3 0.6')) } },
  { find: 'a group of 4 physics students and 7 maths students', value: () => mul(Q(4, 11), Q(3, 10)), wrongs: { '16/121': () => mul(Q(4, 11), Q(4, 11)), '12/110': () => Q(6, 55) } },
  { find: '{m:P(B)=0.4} and {m:P(A intersect B)=0.06}', value: () => sub(ONE, div(...d('0.06 0.4'))), wrongs: { 0.15: () => div(...d('0.06 0.4')), 0.34: () => sub(...d('0.4 0.06')) } },
  { find: 'A box holds 9 batteries', value: () => pathSum([Q(2, 9), Q(7, 8)], [Q(7, 9), Q(2, 8)]), wrongs: { '7/36': () => mul(Q(2, 9), Q(7, 8)), '28/81': () => pathSum([Q(2, 9), Q(7, 9)], [Q(7, 9), Q(2, 9)]), '28/72': () => Q(7, 18) } },
  // exam style (gym: L and M 77, L only 143, M only 63, neither 117; socks: 3 white, 8 grey; bulbs: G 0.75)
  { find: '[2 marks] Find {m:P(L given M)}', value: () => p(77, 140), wrongs: { 0.35: () => p(77, 220), 0.1925: () => p(77, 400) } },
  { find: 'Find {m:P(L\' given M\')}', value: () => p(117, 260), wrongs: { 0.2925: () => p(117, 400), 0.65: () => p(117, 180) } },
  { find: 'the two socks are the same colour. Give', value: () => pathSum([Q(3, 11), Q(2, 10)], [Q(8, 11), Q(7, 10)]), wrongs: { '28/55': () => mul(Q(8, 11), Q(7, 10)), '73/121': () => pathSum([Q(3, 11), Q(3, 11)], [Q(8, 11), Q(8, 11)]), '62/110': () => Q(31, 55) } },
  { find: 'Given that the two socks are the same colour', value: () => div(mul(Q(8, 11), Q(7, 10)), pathSum([Q(3, 11), Q(2, 10)], [Q(8, 11), Q(7, 10)])), wrongs: { '28/55': () => mul(Q(8, 11), Q(7, 10)), '56/62': () => Q(28, 31) } },
  { find: '[1 mark] Find {m:P(A intersect B)}', value: () => mul(...d('0.4 0.55')), wrongs: { 0.275: () => mul(...d('0.5 0.55')) } },
  { find: '[2 marks] Find {m:P(A union B)}', value: () => sub(add(...d('0.5 0.4')), mul(...d('0.4 0.55'))), wrongs: { 0.9: () => add(...d('0.5 0.4')) } },
  { find: '[2 marks] Find {m:P(B given A\')}', value: () => div(sub(q('0.4'), mul(...d('0.4 0.55'))), sub(ONE, q('0.5'))), wrongs: { 0.18: () => sub(q('0.4'), mul(...d('0.4 0.55'))) } },
  { find: 'Find the probability that it flowers', value: () => pathSum(d('0.75 0.94'), d('0.25 0.8')), wrongs: { 0.87: () => div(add(...d('0.94 0.8')), Q(2)), 0.705: () => mul(...d('0.75 0.94')) } },
  { find: 'A bulb does not flower', value: () => div(mul(...d('0.25 0.2')), pathSum(d('0.75 0.06'), d('0.25 0.2'))), wrongs: { 0.2: () => q('0.2'), 0.05: () => mul(...d('0.25 0.2')) } },
];

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question is in the table above, once (a new question cannot slip past these checks)', () => {
  const covered = TYPED.map((entry) => findQuestion(entry.find, taught));
  assert.equal(new Set(covered).size, TYPED.length, 'two table entries find the same question');
  assert.deepEqual(taught.filter((question) => !covered.includes(question)).map((question) => plain(question.text).slice(0, 80)), []);
});

test('every key is the answer worked out here, written exactly as its question asks', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.value();
    const form = statedForm(question.text);
    const key = question.keys[0];
    if (question.keys.length !== 1) problems.push(`${entry.find}: ${question.keys.length} keys`);
    if (form === 'none') problems.push(`${entry.find}: the question does not say how to give the answer`);
    if (form === 'decimal') {
      if (!/^\d+\.\d+$/.test(key) || !eq(q(key), truth)) problems.push(`${entry.find}: key ${key} is not the exact decimal ${num(truth)}`);
      if (question.mode !== 'value') problems.push(`${entry.find}: a decimal answer uses data-mode="value"`);
    }
    if (form === 'fraction') {
      if (!/^\d+\/\d+$/.test(key) || key !== `${truth.n}/${truth.d}`) problems.push(`${entry.find}: key ${key} is not ${truth.n}/${truth.d} in its simplest form`);
      if (question.mode !== 'exact') problems.push(`${entry.find}: a simplest-form answer uses data-mode="exact"`);
      if (!question.wrongs.some((wrong) => /\//.test(wrong.value) && eq(q(wrong.value), truth))) problems.push(`${entry.find}: no message for a fraction that is right but not in its simplest form`);
    }
    if (form === 'sf3') {
      const expected = Number(num(truth).toPrecision(3));
      if (Number(key) !== expected) problems.push(`${entry.find}: key ${key}, but ${num(truth)} is ${expected} to 3 significant figures`);
      if (key.replace('.', '').replace(/^0+/, '').length !== 3) problems.push(`${entry.find}: key ${key} is not written to 3 significant figures`);
      if (key.endsWith('0')) problems.push(`${entry.find}: key ${key} ends in 0, which a student would drop`);
      if (distanceFromBoundary(num(truth)) <= 1e-6) problems.push(`${entry.find}: ${num(truth)} is within 1e-6 of a rounding boundary`);
      if (eq(q(key), truth)) problems.push(`${entry.find}: an exact answer should be asked for exactly`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every wrong-answer value is the named slip, worked out here, and is not also accepted as right', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const onPage = question.wrongs.map((wrong) => wrong.value).sort();
    const inTable = Object.keys(entry.wrongs).sort();
    if (onPage.join('|') !== inTable.join('|')) problems.push(`${entry.find}: wrong values on the page ${onPage.join(', ')} but in the table ${inTable.join(', ')}`);
    for (const wrong of question.wrongs) {
      const slip = entry.wrongs[wrong.value];
      if (!slip) continue;
      if (!shows(wrong.value, slip())) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${num(slip())}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('no two questions or blanks share an answer, compared as values (0.25 and 1/4 are the same)', () => {
  const answers = [...SOURCE.matchAll(/data-answers="([^"]+)"/g)].map((found) => (/\d/.test(found[1]) ? num(q(found[1])) : found[1]));
  assert.deepEqual(answers.filter((answer, i) => answers.indexOf(answer) !== i), []);
});

test('every "can be simplified" message is for one fraction, and divides by that fraction\'s highest common factor', () => {
  const problems = [];
  for (const [, forms, divisor] of SOURCE.matchAll(/<li data-if="([^"]+)">That is the right value, but the fraction can be simplified[^<]*?by (\d+)\.<\/li>/g)) {
    if (!/^\d+\/\d+$/.test(forms)) { problems.push(`${forms}: one fraction per message`); continue; }
    const [top, bottom] = forms.split('/').map(Number);
    if (gcd(top, bottom) !== Number(divisor)) problems.push(`${forms}: divide by ${gcd(top, bottom)}, not ${divisor}`);
  }
  assert.deepEqual(problems, []);
  assert.equal((SOURCE.match(/can be simplified/g) ?? []).length, [...SOURCE.matchAll(/can be simplified[^<]*?by \d+\.<\/li>/g)].length, 'every simplify message names a divisor');
});

test('every reverse conditional question outside lesson 5 says it uses lesson 5', () => {
  const lessonFive = SOURCE.split('<h2>5. Working a tree backwards</h2>')[1].split('<section class="flip-section">')[0];
  const flag = '<b>This uses lesson 5: check whether your board needs it.</b>';
  for (const fragment of ['{m:P(A given B)=0.25}, {m:P(B)=0.52}', '<b>Fay says:</b>', '{m:P(A)=0.7}, {m:P(B given A)=0.2}']) {
    const question = findQuestion(fragment);
    assert.ok(!lessonFive.includes(question.text), fragment);
    assert.ok(question.text.startsWith(flag), `${fragment}: carries the flag`);
  }
  assert.match(SOURCE, /and so are the later questions marked &ldquo;This uses lesson 5&rdquo;/);
  assert.match(SOURCE, /Part \(b\) works a tree backwards: check whether your board needs it\./);
});

test('every key is accepted by the checker, a fraction key refuses a form that is not simplest, and a rounded key refuses other roundings', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  const pens = findQuestion('A pot holds 7 blue pens and 5 black pens', typed);
  assert.ok(matches('5/33', pens.keys, pens.mode));
  assert.ok(!matches('20/132', pens.keys, pens.mode));
  const shop = findQuestion('Find {m:P(K given N)} for the order', typed);
  assert.ok(matches('0.815', shop.keys, shop.mode));
  assert.ok(!matches('0.81', shop.keys, shop.mode));
  assert.ok(!matches('0.8145', shop.keys, shop.mode));
});

// ---------- the sums, products and divisions the page writes out ----------

/** The exact value of a maths shorthand made only of numbers, + - * /, brackets and frac(a, b); null for anything else. */
function evaluate(expression) {
  const tokens = expression.replace(/\s+/g, '').match(/frac\(|\d+(?:\.\d+)?|[-+*/(),]|./g) ?? [];
  if (tokens.some((token) => !/^(frac\(|\d+(?:\.\d+)?|[-+*/(),])$/.test(token))) return null;
  let at = 0;
  const peek = () => tokens[at];
  const take = (expected) => { const token = tokens[at]; if (expected !== undefined && token !== expected) throw new Error(`expected ${expected}`); at += 1; return token; };
  function primary() {
    const token = take();
    if (token === 'frac(') { const top = sum(); take(','); const bottom = sum(); take(')'); return div(top, bottom); }
    if (token === '(') { const inside = sum(); take(')'); return inside; }
    if (token === '-') return sub(Q(0), primary());
    if (/^\d/.test(token)) return q(token);
    throw new Error(`unexpected ${token}`);
  }
  function product() { let value = primary(); while (peek() === '*' || peek() === '/') value = take() === '*' ? mul(value, primary()) : div(value, primary()); return value; }
  function sum() { let value = product(); while (peek() === '+' || peek() === '-') value = take() === '+' ? add(value, product()) : sub(value, product()); return value; }
  try { const value = sum(); return at === tokens.length ? value : null; } catch { return null; }
}

test('every sum, product and division the page writes out is right, to the digits it shows', () => {
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=');
    for (let i = 0; i + 1 < sides.length; i += 1) {
      const left = evaluate(sides[i]);
      const right = evaluate(sides[i + 1]);
      if (!left || !right) continue;
      checked += 1;
      const shownDecimal = /^\d+\.\d+$/.test(sides[i + 1].trim());
      const good = shownDecimal ? shows(sides[i + 1].trim(), left) : eq(left, right);
      if (!good) problems.push(`${sides[i]}=${sides[i + 1]} (it is ${num(left)})`);
    }
  }
  assert.ok(checked >= 120, `${checked} equations checked`);
  assert.deepEqual(problems, []);
});

test('every number the page rounds to 3 significant figures is the value before it, rounded', () => {
  // "0.81454..., which is 0.815 to 3 significant figures": the second number is the first, rounded
  const problems = [];
  for (const [, cut, rounded] of decode(SOURCE).matchAll(/=(\d+\.\d+)\}\.\.\., (?:which is |about )(\d+\.\d+)/g)) {
    if (Number(Number(cut).toPrecision(3)) !== Number(rounded)) problems.push(`${cut} is not ${rounded} to 3 significant figures`);
  }
  assert.deepEqual(problems, []);
  // the values quoted in words in the lessons
  const quoted = [
    ['which is 0.267 to 3 significant figures', Q(4, 15)],
    ['which is 0.635 to 3 significant figures', div(...d('0.33 0.52'))],
    ['which is 0.327 to 3 significant figures', div(...d('0.18 0.55'))],
    ['which is 0.517 to 3 significant figures', div(...d('0.075 0.145'))],
    ['which is 0.366 to 3 significant figures', div(...d('0.017 0.0464'))],
  ];
  for (const [words, value] of quoted) {
    assert.ok(SOURCE.includes(words), words);
    assert.equal(Number(/0\.\d+/.exec(words)[0]), Number(num(value).toPrecision(3)), words);
  }
});

// ---------- the lessons, worked and faded examples ----------

test('the fun-run table adds up, and the lesson 1 numbers come from it', () => {
  const table = SOURCE.split('<caption>240 runners by club training and finishing time</caption>')[1].split('</table>')[0];
  const [cq, cn, c, nq, nn, n, tq, tn, all] = [...table.matchAll(/<td>(\d+)<\/td>/g)].map((found) => Number(found[1]));
  assert.deepEqual([cq + cn, nq + nn, cq + nq, cn + nn, c + n, tq + tn], [c, n, tq, tn, all, all]);
  assert.ok(eq(p(tq, all), q('0.4')) && eq(p(cq, c), q('0.6')) && eq(p(cq, tq), Q(9, 16)) && eq(p(nq, n), q('0.28')) && eq(p(cn, c), q('0.4')));
  // the online shop and the gym tables add up as well
  for (const caption of ['500 orders by day ordered and delivery', '400 gym members by class and time of day']) {
    const cells = [...SOURCE.split(`<caption>${caption}</caption>`)[1].split('</table>')[0].matchAll(/<td>(\d+)<\/td>/g)].map((found) => Number(found[1]));
    assert.equal(cells.length, 9, caption);
    assert.deepEqual([cells[0] + cells[1], cells[3] + cells[4], cells[0] + cells[3], cells[1] + cells[4], cells[2] + cells[5]], [cells[2], cells[5], cells[6], cells[7], cells[8]], caption);
  }
  // the gym: M and L really are independent, as the mark scheme says
  assert.ok(eq(p(140, 400), p(77, 220)) && eq(p(220, 400), p(77, 140)));
});

const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

test('every faded blank expects the value worked out here', () => {
  const FADED = [
    ['160 cars take a safety test', [p(37, 40), Q(40 - 37), p(40 - 37, 24)]],
    ['the probability of &ldquo;{m:C} only&rdquo; is 0.18', [add(...d('0.09 0.51')), div(q('0.09'), add(...d('0.09 0.51')))]],
    ['A tray holds 8 eggs', [Q(1, 7), mul(Q(2, 8), Q(1, 7)), pathSum([Q(2, 8), Q(6, 7)], [Q(6, 8), Q(2, 7)])]],
    ['{m:P(C)=0.45}, {m:P(D)=0.6} and {m:P(C intersect D)=0.24}', [div(...d('0.24 0.6')), 'are not']],
    ['70% of the students in a class revise', [pathSum(d('0.7 0.9'), d('0.3 0.5')), Q(Math.round(1000 * num(div(mul(...d('0.7 0.9')), pathSum(d('0.7 0.9'), d('0.3 0.5'))))), 1000)]],
    ['{m:P(A given B)=0.36} and {m:P(A intersect B)=0.117}', [div(...d('0.117 0.36')), sub(div(...d('0.117 0.36')), q('0.117'))]],
  ];
  const faded = WORKED.filter((block) => block.startsWith('<div class="worked faded'));
  assert.equal(faded.length, FADED.length, 'every faded example is checked');
  for (const [fragment, expected] of FADED) {
    const block = findWorked(fragment);
    const blanks = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    assert.equal(blanks.length, expected.length, fragment);
    blanks.forEach((answer, i) => {
      if (typeof expected[i] === 'string') assert.equal(answer, expected[i], fragment);
      else assert.ok(eq(q(answer), expected[i]), `${fragment}: blank ${i + 1} is ${answer}, expected ${num(expected[i])}`);
    });
    // a blank's value is never printed in its own step
    for (const step of block.split('</ol>')[0].split('<li>').slice(1)) {
      const value = /data-answers="([^"]+)"/.exec(step)?.[1];
      if (value && /\d/.test(value)) assert.ok(!step.replace(/data-answers="[^"]*"/g, '').match(new RegExp(`(^|[^\\d.])${value.replace('.', '\\.').replace('/', ', ')}(?![\\d])`)), `${fragment}: the step prints its own blank ${value}`);
    }
  }
  // the 3 significant figure blank: 0.63 / 0.78
  assert.equal(Number(num(div(...d('0.63 0.78'))).toPrecision(3)), 0.808);
});

test('the flip-it worked examples are right', () => {
  // P(B | A') = (0.24 - 0.4 x 0.3) / 0.6
  assert.ok(eq(div(sub(q('0.24'), mul(...d('0.4 0.3'))), q('0.6')), q('0.2')));
  // 0.25x + 0.75 x 0.2 = 0.3 gives x = 0.6
  assert.ok(eq(div(sub(q('0.3'), mul(...d('0.75 0.2'))), q('0.25')), q('0.6')));
  assert.ok(findWorked('The branch {m:P(B given A)} is {m:x}').includes('{m:x=frac(0.15, 0.25)=0.6}'));
});

// ---------- the multiple-choice questions ----------

const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const right = optionsOf(findQuestion(fragment, choices)).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };

test('every multiple-choice question has the right option, and the numbers its options and solution quote are true', () => {
  assert.match(rightOption('{m:(A union B)\'}'), /^Outside both circles$/);
  assert.match(rightOption('Which fraction is {m:P(K given N\')}'), /^126 out of 225$/);
  assert.equal(126 + 99, 225);
  assert.match(rightOption('most of the people who own a boat'), /^Given that a person owns a boat/);
  assert.match(rightOption('twelve cards numbered 1 to 12'), /^0, because no multiple of 4 is odd$/);
  const cards = Array.from({ length: 12 }, (_, i) => i + 1);
  assert.deepEqual(cards.filter((card) => card % 4 === 0 && card % 2 === 1), []);
  assert.ok(eq(Q(cards.filter((card) => card % 2 === 1).length, 12), Q(1, 2)) && eq(Q(cards.filter((card) => card % 4 === 0).length, 12), Q(1, 4)));
  assert.match(rightOption('marked {m:frac(4, 9)}'), /second counter is red, given that the first was red/);
  // independence
  assert.match(rightOption('{m:P(A)=0.25}, {m:P(B)=0.8}'), /^Yes: P\(A given B\) is 0\.2 divided by 0\.8, which is 0\.25/);
  assert.ok(eq(div(...d('0.2 0.8')), q('0.25')) && eq(mul(...d('0.25 0.8')), q('0.2')));
  assert.match(rightOption('A cat owner notices'), /are not independent/);
  assert.match(rightOption('A shop has 150 bikes'), /^No: P\(red given mountain bike\) is 0\.36, but P\(red\) is 0\.3$/);
  assert.ok(eq(p(18, 50), q('0.36')) && eq(p(45, 150), q('0.3')));
  assert.match(rightOption('Of the hikers rescued'), /P\(no map given rescued\) is 0\.8/);
  // flip it: P(B | A') from P(A) = 0.5, P(B | A) = 0.6, P(B) = 0.5
  assert.match(rightOption('{m:P(A)=0.5}, {m:P(B given A)=0.6} and {m:P(B)=0.5}'), /^It is 0\.4/);
  assert.ok(eq(div(sub(q('0.5'), mul(...d('0.5 0.6'))), q('0.5')), q('0.4')));
  // spot the mistake
  assert.match(rightOption('<b>Amir says:</b>'), /the answer is 0\.2$/);
  assert.ok(eq(div(...d('0.1 0.5')), q('0.2')) && eq(div(...d('0.1 0.4')), q('0.25')));
  assert.match(rightOption('<b>Bella says:</b>'), /4\/10$/);
  assert.ok(eq(mul(Q(5, 11), Q(4, 10)), Q(2, 11)));
  assert.match(rightOption('<b>Chen says:</b>'), /swapped the events/);
  assert.match(rightOption('<b>Dana says:</b>'), /P\(A prime given B\) is 0\.8$/);
  assert.match(rightOption('<b>Eli says:</b>'), /0\.3 is not 0\.4/);
  assert.ok(eq(div(...d('0.12 0.4')), q('0.3')));
  assert.match(rightOption('<b>Fay says:</b>'), /0\.024 divided by 0\.045, about 0\.533$/);
  const fayFaulty = pathSum(d('0.3 0.08'), d('0.7 0.03'));
  assert.ok(eq(fayFaulty, q('0.045')) && eq(mul(...d('0.3 0.08')), q('0.024')) && eq(mul(...d('0.7 0.03')), q('0.021')));
  assert.equal(Number(num(div(q('0.024'), fayFaulty)).toPrecision(3)), 0.533);
  // mixed review
  assert.match(rightOption('the 10 letters of the word STATISTICS'), /^1: every T is a consonant$/);
  const letters = [...'STATISTICS'];
  const consonants = letters.filter((letter) => !'AEIOU'.includes(letter));
  assert.ok(eq(Q(consonants.length, letters.length), Q(7, 10)) && eq(Q(consonants.filter((letter) => letter === 'T').length, consonants.length), Q(3, 7)));
  assert.match(rightOption('A machine is started either from cold'), /^Yes/);
});

test('every multiple-choice question has three options and one right one, and no option is maths alone', () => {
  const problems = [];
  for (const question of choices) {
    const name = plain(question.text).slice(0, 50);
    const options = optionsOf(question);
    if (options.length !== 3) problems.push(`${name}: ${options.length} options`);
    if (options.filter((option) => option.correct).length !== 1) problems.push(`${name}: not one right option`);
    for (const option of options) if (/^\{m:[^}]*\}$/.test(option.text.trim())) problems.push(`${name}: an option made only of maths`);
    for (const why of question.block.matchAll(/data-why="([^"]*)"/g)) if (/[<>{}]/.test(why[1])) problems.push(`${name}: a data-why with markup`);
  }
  assert.deepEqual(problems, []);
});

// ---------- the figures ----------

const regionsOf = (svg) => Object.fromEntries([...svg.matchAll(/data-region="(\w+)" data-value="([^"]*)"/g)].map((found) => [found[1], found[2]]));
const branchesOf = (svg) => Object.fromEntries([...svg.matchAll(/data-path="([\d.]+)" data-p="([^"]*)"/g)].map((found) => [found[1], Number(found[2])]));
const descOf = (svg) => decode(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]);
const titleOf = (svg) => decode(/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]);

test('every figure shows the numbers the page uses, gives them in its description, and is used once', () => {
  const venns = {
    'conditional-venn-worked': { onlyA: '0.33', both: '0.12', onlyB: '0.36', neither: '0.19' },
    'conditional-q-venn': { onlyA: '0.26', both: '0.24', onlyB: '0.4', neither: '0.1' },
  };
  const trees = {
    'conditional-jar': [[6 / 10, 4 / 10], [5 / 9, 4 / 9], [6 / 9, 3 / 9]],
    'conditional-commute': [[0.3, 0.7], [0.25, 0.75], [0.1, 0.9]],
    'conditional-q-parcels': [[0.65, 0.35], [0.04, 0.96], [0.1, 0.9]],
    'conditional-scanner': [[0.02, 0.98], [0.85, 0.15], [0.03, 0.97]],
    'conditional-q-routes': [[0.6, 0.4], [0.15, 0.85], [0.25, 0.75]],
  };
  const counts = ['conditional-scanner-counts', 'conditional-scanner-alarms']; // bags, not probabilities: their own test is below
  const helpers = ['conditional-new-whole', 'conditional-commute-paths', 'conditional-flip-after-not-a', 'conditional-flip-unknown-branch']; // tested at the end of the file
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(venns), ...Object.keys(trees), ...counts, ...helpers].sort());
  for (const [id, regions] of Object.entries(venns)) {
    const svg = FIGURES[id]();
    assert.deepEqual(regionsOf(svg), regions, id);
    const total = Object.values(regions).map(q).reduce(add, Q(0));
    assert.ok(eq(total, ONE), `${id}: the regions add up to 1`);
    for (const value of Object.values(regions)) assert.match(descOf(svg), new RegExp(`(^|[^\\d.])${value.replace('.', '\\.')}(?![\\d])`), `${id}: the description gives ${value}`);
  }
  for (const [id, [first, afterOne, afterTwo]] of Object.entries(trees)) {
    const svg = FIGURES[id]();
    const branches = branchesOf(svg);
    const expected = { 1: first[0], 2: first[1], 1.1: afterOne[0], 1.2: afterOne[1], 2.1: afterTwo[0], 2.2: afterTwo[1] };
    for (const [path, value] of Object.entries(expected)) // data-p is written to 6 decimal places
    assert.ok(Math.abs(branches[path] - value) < 1e-6, `${id}: branch ${path}`);
    for (const shown of descOf(svg).match(/\d+(?:[./]\d+)?/g)) assert.ok(Object.values(expected).some((value) => Math.abs(num(q(shown)) - value) < 1e-12), `${id}: ${shown} in the description is a branch`);
    assert.equal(descOf(svg).match(/\d+(?:[./]\d+)?/g).length, 6, `${id}: the description gives all six branches`);
  }
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  // the lesson figures carry the numbers their worked examples use
  assert.ok(findWorked('Find {m:P(A given B)}, {m:P(B given A)} and {m:P(A given B\')}').includes('{m:P(B)=0.12+0.36=0.48}'));
});

test('the scanner counts are the tree\'s probabilities of 10 000 bags, and the alarms are drawn to scale', () => {
  const [banned, allowed] = [200, 9800];
  const [trueAlarms, falseAlarms] = [(banned * 85) / 100, (allowed * 3) / 100];
  const shown = [...FIGURES['conditional-scanner-counts']().matchAll(/<text class="svg-t small"[^>]*>(\d+)<\/text>/g)].map((found) => Number(found[1]));
  assert.deepEqual(shown.sort((a, b) => a - b), [banned, allowed, trueAlarms, banned - trueAlarms, falseAlarms, allowed - falseAlarms].sort((a, b) => a - b));
  const parts = [...FIGURES['conditional-scanner-alarms']().matchAll(/data-count="(\d+)" x="[^"]*" y="[^"]*" width="([\d.]+)"/g)].map((found) => found.slice(1).map(Number));
  assert.deepEqual(parts.map(([count]) => count), [trueAlarms, falseAlarms]);
  assert.ok(Math.abs(parts[0][1] / (parts[0][1] + parts[1][1]) - trueAlarms / (trueAlarms + falseAlarms)) < 1e-4);
});

test('a question figure\'s title and description give the data, never the answer', () => {
  const uses = [
    ['conditional-q-venn', ['shows the probabilities for events {m:A} and {m:B}. Find {m:P(A given B)}', 'Find {m:P(B\' given A)}']],
    ['conditional-q-parcels', ['A depot sorts each parcel']],
    ['conditional-q-routes', ['A driver takes the coast road or the motorway', 'A delivery is late. Find the probability that the driver took the coast road']],
  ];
  for (const [id, fragments] of uses) {
    const svg = FIGURES[id]();
    const words = `${titleOf(svg)} ${descOf(svg)}`;
    for (const fragment of fragments) {
      for (const key of findQuestion(fragment, typed).keys) assert.doesNotMatch(words, new RegExp(`(^|[^\\d.])${key.replace('.', '\\.')}(?![\\d])`), `${id} gives away ${key}`);
    }
  }
});

// ---------- structure ----------

test('every question has a "Help, I\'m stuck!" ladder of at least two hints and a solution', () => {
  const problems = QUESTIONS.filter((question) => question.ladderSteps < 2 || !/<div class="solution">/.test(question.block)).map((question) => plain(question.text).slice(0, 60));
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 60, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 40 && choices.length >= 15, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a conditional probability back to a missing piece', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]), ['1', '2', '3', '4', '5']);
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

test('the notation is defined before use, the board claim has its source, and the page links only what it should', () => {
  // P(A | B) is read out in words in lesson 1 before any question uses it
  const firstDefinition = SOURCE.indexOf('read &ldquo;the probability of {m:Q} given {m:C}&rdquo;');
  const firstQuestionUse = SOURCE.search(/<p class="qtext">[^\n]*\{m:P\([^)]* given /);
  assert.ok(firstDefinition > 0 && firstDefinition < firstQuestionUse);
  // reverse conditional probability: OCR A and OCR MEI leave it out (docs/alevel-statistics-syllabus.md, section 11)
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /reverse conditional probability \(OCR A, MEI\)/);
  assert.match(SOURCE, /OCR A and OCR MEI leave it out of A-level Mathematics\. Check your board&rsquo;s specification\./);
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['../gcse/conditional-probability.html', 'data-set.html', 'index.html', 'probability-laws.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'probability-laws.html'), 'utf8').length > 0);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'gcse', 'conditional-probability.html'), 'utf8').length > 0);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(plain(SOURCE), /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(SOURCE, /top and bottom/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('the two new wholes are the worked Venn diagram, and the hatched part over the whole is the answer', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(WORKED_VENN).map(([region, value]) => [region, String(value)])), regionsOf(FIGURES['conditional-venn-worked']()));
  const panels = [...FIGURES['conditional-new-whole']().matchAll(/data-given="([^"]*)" data-whole="([\d.]+)"[\s\S]*?data-counted="([\d.]+)"/g)].map((found) => [found[1], Number(found[2]), Number(found[3])]);
  assert.deepEqual(panels, [['B', 0.48, 0.12], ['not B', 0.52, 0.33]]);
  assert.ok(SOURCE.includes('{m:P(A given B)=frac(0.12, 0.48)=0.25}') && SOURCE.includes('{m:P(A given B\')=frac(0.33, 0.52)=0.6346}'));
});

test('the commuter tree with path products has the same branches as the lesson 3 tree, and its products are right', () => {
  const svg = FIGURES['conditional-commute-paths']();
  const p = branchesOf(svg);
  assert.deepEqual(p, branchesOf(FIGURES['conditional-commute']()));
  const products = [['Late', p['1'] * p['1.1']], ['On time', p['1'] * p['1.2']], ['Late', p['2'] * p['2.1']], ['On time', p['2'] * p['2.2']]].map(([name, value]) => [name, Number(value.toFixed(6))]);
  assert.deepEqual([...svg.matchAll(/>(Late|On time): ([\d.]+)</g)].map((found) => [found[1], Number(found[2])]), products);
  assert.equal(products.reduce((total, [, value]) => total + value, 0).toFixed(9), '1.000000000');
  assert.equal((products[0][1] + products[2][1]).toFixed(3), '0.145');
  assert.deepEqual([(svg.match(/class="curve"/g) ?? []).length, (svg.match(/class="guide"/g) ?? []).length], [2, 2]);
});

test('the Flip it trees fit the total they are given, and mark the unknown branch without its value', () => {
  for (const [id, total, unknown, mark] of [['conditional-flip-after-not-a', 0.24, '2.1', '?'], ['conditional-flip-unknown-branch', 0.3, '1.1', 'x']]) {
    const svg = FIGURES[id]();
    const p = branchesOf(svg);
    assert.ok(Math.abs(p['1'] * p['1.1'] + p['2'] * p['2.1'] - total) < 1e-9, id);
    assert.ok(svg.includes(`>${mark}<`), id);
    // the value of the unknown branch and of the one beside it are not printed on that pair, nor described
    const shown = [...svg.matchAll(/data-path="(\d\.\d)"[\s\S]*?<\/g>/g)].filter((found) => found[1][0] === unknown[0]).map((found) => `<g ${found[0]}`.replace(/<[^>]*>/g, ' ')).join(' ');
    assert.doesNotMatch(shown, /0\.\d/, id);
  }
  assert.doesNotMatch(descOf(FIGURES['conditional-flip-after-not-a']()), /0\.2|0\.8/);
  assert.equal((descOf(FIGURES['conditional-flip-unknown-branch']()).match(/0\.\d+/g) ?? []).join(' '), '0.25 0.75 0.2 0.8');
});
