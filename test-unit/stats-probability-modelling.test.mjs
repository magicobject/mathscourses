// Checks for the Statistics "Modelling with probability" page
// (src/pages/courses/a-level-statistics/probability-modelling.html) that a general test cannot make. It follows the
// pattern of test-unit/stats-binomial.test.mjs:
//  - every answer key, wrong-answer value, faded blank and mark-scheme value is worked out again HERE, in exact
//    fractions with this file's own arithmetic, never from the page's figures or any shared helper;
//  - every typed question says how to give its answer (an exact decimal, a fraction in its simplest form, a whole
//    number, or to 3 significant figures), and its key is written exactly that way: an exact decimal is the exact value,
//    a fraction is in its lowest terms, and a 3 significant figure key does not end in 0 and is not within 1e-6 of a
//    rounding boundary;
//  - every wrong-answer value is a named slip, and is not also accepted as right;
//  - every sum, product and division the page writes out with an "=" is right;
//  - every number taken from the practice data set (Oxford and Lerwick frosty months, Lerwick wet months) is counted again
//    from the CSV, with this file's own reader, and the claims made about it are checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/probability-modelling.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'probability-modelling.html'));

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
const pow = (a, k) => Array.from({ length: k }).reduce((product) => mul(product, a), Q(1));
const eq = (a, b) => a.n === b.n && a.d === b.d;
const num = (a) => a.n / a.d;
const ONE = Q(1);
/** Several decimals at once: d('0.3 0.25') is [3/10, 1/4]. */
const d = (text) => text.split(' ').map(q);
const product = (text) => d(text).reduce(mul, ONE);

test('the fraction code here is right', () => {
  assert.deepEqual(q('0.415'), { n: 83, d: 200 });
  assert.ok(eq(add(q('1/3'), q('1/6')), q('1/2')));
  assert.ok(eq(pow(q('0.8'), 4), q('0.4096')));
  assert.ok(eq(product('0.6 0.5 0.45'), q('0.135')));
});

// ---------- the practice data set, read here with this file's own code ----------

const CSV = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8').trim().split(/\r?\n/);
const COLUMNS = CSV[0].split(',');
const ROWS = CSV.slice(1).map((line) => Object.fromEntries(line.split(',').map((cell, i) => [COLUMNS[i], cell])));
const station = (name) => ROWS.filter((row) => row.station === name);
const OXFORD = station('Oxford');
const LERWICK = station('Lerwick');
const isFrosty = (row) => Number(row.airfrost_days) >= 1;
const isWet = (row) => Number(row.rain_mm) > 100;
const inMonth = (rows, month) => rows.filter((row) => Number(row.month) === month);
const countIf = (rows, passes) => rows.filter(passes).length;
const byMonth = (rows, passes) => Array.from({ length: 12 }, (_, i) => countIf(inMonth(rows, i + 1), passes));

/** Consecutive months (a month and the next one in time) at Lerwick, checked to be in time order. */
function lerwickPairs() {
  const order = (row) => Number(row.year) * 12 + Number(row.month);
  const pairs = [];
  for (let i = 1; i < LERWICK.length; i += 1) {
    assert.equal(order(LERWICK[i]) - order(LERWICK[i - 1]), 1, 'the Lerwick rows run month by month');
    pairs.push([LERWICK[i - 1], LERWICK[i]]);
  }
  return pairs;
}

const DATA = (() => {
  const pairs = lerwickPairs();
  return {
    oxfordFrosty: countIf(OXFORD, isFrosty),
    oxfordFrostyByMonth: byMonth(OXFORD, isFrosty),
    lerwickFrosty: countIf(LERWICK, isFrosty),
    bothFrosty: OXFORD.filter((row) => isFrosty(row) && isFrosty(LERWICK.find((other) => other.year === row.year && other.month === row.month))).length,
    lerwickWet: countIf(LERWICK, isWet),
    lerwickWetByMonth: byMonth(LERWICK, isWet),
    pairs: pairs.length,
    wetWithNext: pairs.filter(([first]) => isWet(first)).length,
    wetThenWet: pairs.filter(([first, second]) => isWet(first) && isWet(second)).length,
    lastLerwick: LERWICK[LERWICK.length - 1],
  };
})();

test('the numbers the page takes from the data set are counted again from the CSV', () => {
  assert.equal(OXFORD.length, 360);
  assert.equal(LERWICK.length, 360);
  // Oxford frost: 164 frosty months, 29 Januarys and no Julys
  assert.equal(DATA.oxfordFrosty, 164);
  assert.equal(DATA.oxfordFrostyByMonth[0], 29);
  assert.equal(DATA.oxfordFrostyByMonth[6], 0);
  // "The data put almost all of them between October and April": 161 of 164
  const octoberToApril = [0, 1, 2, 3, 9, 10, 11].reduce((sum, i) => sum + DATA.oxfordFrostyByMonth[i], 0);
  assert.equal(octoberToApril, 161);
  assert.ok(SOURCE.includes('The data put almost all of them between October and April.'));
  // the exam question: 172 frosty months at Lerwick, and 143 months frosty at both stations
  assert.equal(DATA.lerwickFrosty, 172);
  assert.equal(DATA.bothFrosty, 143);
  assert.ok(SOURCE.includes('Counting in a spreadsheet gives 164 frosty months at Oxford and 172 at Lerwick. In 143 of the 360 months, both stations had a frosty month.'));
  // Lerwick wet months: 177, of which 176 have a next month (the last is December 2020) and 117 are followed by another
  assert.equal(DATA.lerwickWet, 177);
  assert.equal(DATA.pairs, 359);
  assert.equal(DATA.wetWithNext, 176);
  assert.equal(DATA.wetThenWet, 117);
  assert.deepEqual([DATA.lastLerwick.year, DATA.lastLerwick.month, isWet(DATA.lastLerwick)], ['2020', '12', true]);
  assert.ok(SOURCE.includes('Counting in a spreadsheet gives 177 wet months at Lerwick.'));
  assert.ok(SOURCE.includes('176 of the wet months have a next month in the data (the last wet month is December 2020). Of those 176, 117 were followed'));
  // "most wet months fall from September to March": 158 of 177
  const septemberToMarch = [0, 1, 2, 8, 9, 10, 11].reduce((sum, i) => sum + DATA.lerwickWetByMonth[i], 0);
  assert.equal(septemberToMarch, 158);
  assert.ok(septemberToMarch * 2 > DATA.lerwickWet);
  assert.ok(SOURCE.includes('most wet months fall from September to March'));
  // the model's expected number of wet pairs: 359 x (177/360)^2 is 86.78..., about 87, against the 117 in the data
  const expectedPairs = mul(Q(DATA.pairs), pow(Q(DATA.lerwickWet, 360), 2));
  assert.equal(Math.round(num(expectedPairs)), 87);
  assert.ok(SOURCE.includes('359 of the 360 months have a next month.'));
  assert.ok(SOURCE.includes('{m:359*(frac(177, 360))^2=86.78}&hellip;, about 87 such pairs. The data have 117.'));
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
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const shows = QUESTIONS.filter((question) => question.type === 'show');

const findQuestion = (fragment, list = QUESTIONS) => {
  const hits = list.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

/** How the question (or faded step) asks for its answer, read from its own words. */
function statedForm(text) {
  if (/as an exact decimal/i.test(text)) return 'decimal';
  if (/as a fraction in its simplest form/i.test(text)) return 'fraction';
  if (/as a whole number|type the whole number/i.test(text)) return 'whole';
  if (/to 3 significant figures/.test(text)) return 'sf3';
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
function agrees(shown, exact) {
  if (/\//.test(shown)) return eq(q(shown), exact);
  const step = 10 ** -decimalsIn(shown);
  const isRounded = Math.abs(Number(shown) - num(exact)) <= step * 0.5 + 1e-12;
  const isCut = num(exact) - Number(shown) >= -1e-12 && num(exact) - Number(shown) < step;
  return isRounded || isCut;
}
const sf3 = (value) => Number(num(value).toPrecision(3));

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. value: the exact answer. wrongs: each wrong value and the slip
// that gives it (a "not simplest" form gives the right value, and must be refused because the question asks for
// the simplest form).

const share = (count, total) => Q(count, total);
const T = DATA;

const TYPED = [
  // warm-up and recap
  { find: 'In 250 visits to a website', value: () => share(85, 250), wrongs: { 0.85: () => share(85, 100), 2.94: () => share(250, 85), 2.941: () => share(250, 85) } },
  { find: '{m:P(A)=0.8} and {m:P(A intersect B)=0.58}', value: () => div(...d('0.58 0.8')), wrongs: { 0.464: () => product('0.58 0.8'), 1.38: () => div(...d('0.8 0.58')), 1.379: () => div(...d('0.8 0.58')) } },
  { find: 'about a lost password is 0.15', value: () => product('0.15 360'), wrongs: { 2400: () => div(...d('360 0.15')) } },
  { find: '{m:P(A)=0.6} and {m:P(B given A)=0.45}', value: () => product('0.6 0.45'), wrongs: { 1.05: () => add(...d('0.6 0.45')) } },
  // lesson 1
  { find: 'A ferry made 340 crossings', value: () => share(47, 340), wrongs: { 0.47: () => share(47, 100), 7.23: () => share(340, 47), 7.234: () => share(340, 47) } },
  { find: 'the word ESTIMATE', value: () => share(2, 8), wrongs: { '2/8': () => share(2, 8), '1/6': () => share(1, 6) } },
  { find: 'swapped for a substitute in an online grocery order', value: () => sub(ONE, d('0.52 0.29 0.12').reduce(add)), wrongs: { 0.48: () => sub(ONE, q('0.52')), 0.93: () => d('0.52 0.29 0.12').reduce(add) } },
  { find: 'electric scooter at a docking station', value: () => product('0.08 175'), wrongs: { 2187.5: () => div(...d('175 0.08')) } },
  // lesson 2
  { find: 'A quiz contestant answers 4 questions', value: () => pow(q('0.8'), 4), wrongs: { 3.2: () => product('0.8 4'), 0.0016: () => pow(q('0.2'), 4) } },
  { find: 'P(the flight is delayed)', value: () => product('0.35 0.4'), wrongs: { 0.07: () => product('0.35 0.2'), 0.75: () => add(...d('0.35 0.4')), 0.4: () => q('0.4') } },
  // lesson 3 (the weekend tree: Saturday sunny 0.4, then Sunday sunny 0.7; after a dull Saturday, 0.2)
  { find: 'The tree shows the probability that Saturday is sunny', value: () => product('0.4 0.7'), wrongs: { 0.16: () => product('0.4 0.4'), 1.1: () => add(...d('0.4 0.7')), 0.7: () => q('0.7') } },
  { find: 'How many times as large as that is the answer from the tree', value: () => div(product('0.4 0.7'), product('0.4 0.4')), wrongs: { 0.571: () => div(product('0.4 0.4'), product('0.4 0.7')), 0.5714: () => div(product('0.4 0.4'), product('0.4 0.7')), 0.12: () => sub(product('0.4 0.7'), product('0.4 0.4')) } },
  { find: 'A library is open 6 days a week', value: () => Q(3, 3 + 5), wrongs: { '1/6': () => Q(1, 6), '1/2': () => mul(Q(1, 6), Q(3)), '3/6': () => mul(Q(1, 6), Q(3)), '6/16': () => Q(3, 8) } },
  // lesson 4 (Lerwick, from the CSV)
  { find: 'Estimate the probability that a month at Lerwick is wet', value: () => share(T.lerwickWet, 360), wrongs: { 0.177: () => share(T.lerwickWet, 1000), 2.03: () => share(360, T.lerwickWet), 2.034: () => share(360, T.lerwickWet) } },
  { find: 'a month and the month after it are both wet', value: () => pow(share(T.lerwickWet, 360), 2), wrongs: { 0.983: () => mul(Q(2), share(T.lerwickWet, 360)), 0.9833: () => mul(Q(2), share(T.lerwickWet, 360)) } },
  { find: 'the month before it was wet', value: () => share(T.wetThenWet, T.wetWithNext), wrongs: { 0.325: () => share(T.wetThenWet, 360), 0.326: () => share(T.wetThenWet, T.pairs) } },
  { find: 'a parcel delivery is late as 0.12', value: () => product('325 0.12'), wrongs: { 2708.3: () => div(...d('325 0.12')), 2708.33: () => div(...d('325 0.12')), 2708: () => div(...d('325 0.12')) } },
  // flip it
  { find: 'expects 143 of a shop', value: () => share(143, 260), wrongs: { 1.82: () => share(260, 143), 1.818: () => share(260, 143) } },
  { find: 'two security cameras', value: () => div(share(12, 1500), q('0.06')), wrongs: { 0.008: () => share(12, 1500), 0.0036: () => product('0.06 0.06') } },
  { find: 'A florist runs out of tulips', value: () => div(...d('0.12 0.3')), wrongs: { 0.036: () => product('0.12 0.3'), 0.15: () => product('0.3 0.5'), 0.24: () => div(...d('0.12 0.5')) } },
  // mixed review
  { find: '61 of 380 buses', value: () => share(61, 380), wrongs: { 0.61: () => share(61, 100), 6.23: () => share(380, 61), '6.230': () => share(380, 61) } },
  { find: 'three sets of traffic lights. A model', value: () => product('0.6 0.5 0.45'), wrongs: { 1.55: () => d('0.6 0.5 0.45').reduce(add) } },
  { find: 'A walker carries two torches', value: () => sub(ONE, product('0.1 0.25')), wrongs: { 0.025: () => product('0.1 0.25'), 0.675: () => product('0.9 0.75') } },
  // exam style
  { find: 'none of the calls ends in a sale', value: () => pow(q('0.55'), 3), wrongs: { 0.0911: () => pow(q('0.45'), 3), 0.091: () => pow(q('0.45'), 3), 0.834: () => sub(ONE, pow(q('0.55'), 3)) } },
  { find: 'exactly one of the 3 calls ends in a sale', value: () => mul(Q(3), mul(q('0.45'), pow(q('0.55'), 2))), wrongs: { 0.136: () => mul(q('0.45'), pow(q('0.55'), 2)) } },
  { find: 'treats the two closures as independent', value: () => product('0.03 0.08'), wrongs: { 0.11: () => add(...d('0.03 0.08')) } },
  { find: 'the main road is closed with probability 0.2', value: () => product('0.03 0.2'), wrongs: { 0.0024: () => product('0.03 0.08'), 0.2: () => q('0.2') } },
  { find: 'the 360 months at Lerwick is frosty', value: () => share(T.lerwickFrosty, 360), wrongs: { 2.09: () => share(360, T.lerwickFrosty), 2.093: () => share(360, T.lerwickFrosty) } },
  { find: 'both stations have a frosty month', value: () => mul(share(T.oxfordFrosty, 360), share(T.lerwickFrosty, 360)), wrongs: { 0.933: () => add(share(T.oxfordFrosty, 360), share(T.lerwickFrosty, 360)), 0.9333: () => add(share(T.oxfordFrosty, 360), share(T.lerwickFrosty, 360)), 0.397: () => share(T.bothFrosty, 360) } },
  { find: 'P(Lerwick frosty {m:given} Oxford frosty)', value: () => share(T.bothFrosty, T.oxfordFrosty), wrongs: { 0.397: () => share(T.bothFrosty, 360), 0.831: () => share(T.bothFrosty, T.lerwickFrosty) } },
  { find: 'expected number of fans at each gate', value: () => share(1450, 5), wrongs: { 7250: () => mul(Q(1450), Q(5)) } },
  { find: 'used gate A, to 3 significant figures', value: () => share(412, 1450), wrongs: { 0.2: () => Q(1, 5), 1.42: () => div(Q(412), share(1450, 5)) } },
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
    if (form === 'whole') {
      if (!/^\d+$/.test(key) || !eq(q(key), truth)) problems.push(`${entry.find}: key ${key} is not the whole number ${num(truth)}`);
    }
    if (form === 'fraction') {
      if (!/^\d+\/\d+$/.test(key) || key !== `${truth.n}/${truth.d}`) problems.push(`${entry.find}: key ${key} is not ${truth.n}/${truth.d} in its simplest form`);
      if (question.mode !== 'exact') problems.push(`${entry.find}: a simplest-form answer uses data-mode="exact"`);
      if (!question.wrongs.some((wrong) => /\//.test(wrong.value) && eq(q(wrong.value), truth))) problems.push(`${entry.find}: no message for a fraction that is right but not in its simplest form`);
    }
    if (form === 'sf3') {
      if (Number(key) !== sf3(truth)) problems.push(`${entry.find}: key ${key}, but ${num(truth)} is ${sf3(truth)} to 3 significant figures`);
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
      if (!agrees(wrong.value, slip())) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${num(slip())}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('no two questions or blanks share an answer, even written another way', () => {
  const answers = [...SOURCE.matchAll(/data-answers="([^"]+)"/g)].map((found) => found[1].split(';')[0]);
  const values = answers.map((answer) => (/^[\d./]+$/.test(answer) ? num(q(answer)) : answer));
  assert.deepEqual(values.filter((value, i) => values.indexOf(value) !== i), []);
});

test('every key is accepted by the checker, a fraction key refuses a form that is not simplest, and a rounded key refuses other roundings', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  const tiles = findQuestion('the word ESTIMATE', typed);
  assert.ok(matches('1/4', tiles.keys, tiles.mode));
  assert.ok(!matches('2/8', tiles.keys, tiles.mode));
  const lerwick = findQuestion('the month before it was wet', typed);
  assert.ok(matches('0.665', lerwick.keys, lerwick.mode));
  assert.ok(!matches('0.66', lerwick.keys, lerwick.mode));
  assert.ok(!matches('0.6648', lerwick.keys, lerwick.mode));
});

// ---------- the sums, products and divisions the page writes out ----------

/** The exact value of a maths shorthand made only of numbers, + - * / ^, brackets and frac(a, b); null for anything else. */
function evaluate(expression) {
  const tokens = expression.replace(/\s+/g, '').match(/frac\(|\d+(?:\.\d+)?|[-+*/^(),]|./g) ?? [];
  if (tokens.some((token) => !/^(frac\(|\d+(?:\.\d+)?|[-+*/^(),])$/.test(token))) return null;
  let at = 0;
  const peek = () => tokens[at];
  const take = (expected) => { const token = tokens[at]; if (expected !== undefined && token !== expected) throw new Error(`expected ${expected}`); at += 1; return token; };
  function primary() {
    const token = take();
    if (token === 'frac(') { const top = sum(); take(','); const bottom = sum(); take(')'); return div(top, bottom); }
    if (token === '(') { const inside = sum(); take(')'); return inside; }
    if (token === '-') return sub(Q(0), power());
    if (/^\d/.test(token)) return q(token);
    throw new Error(`unexpected ${token}`);
  }
  function power() { const base = primary(); if (peek() !== '^') return base; take('^'); const exponent = take(); assert.match(exponent, /^\d+$/); return pow(base, Number(exponent)); }
  function term() { let value = power(); while (peek() === '*' || peek() === '/') value = take() === '*' ? mul(value, power()) : div(value, power()); return value; }
  function sum() { let value = term(); while (peek() === '+' || peek() === '-') value = take() === '+' ? add(value, term()) : sub(value, term()); return value; }
  try { const value = sum(); return at === tokens.length ? value : null; } catch { return null; }
}

test('the evaluator here reads powers and fractions', () => {
  assert.ok(eq(evaluate('0.55^3'), q('0.166375')));
  assert.ok(eq(evaluate('(frac(177, 360))^2'), mul(Q(177, 360), Q(177, 360))));
  assert.ok(eq(evaluate('1-(0.52+0.29+0.12)'), q('0.07')));
  assert.equal(evaluate('P(A)*0.3'), null);
});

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
      const good = shownDecimal ? agrees(sides[i + 1].trim(), left) : eq(left, right);
      if (!good) problems.push(`${sides[i]}=${sides[i + 1]} (it is ${num(left)})`);
    }
  }
  assert.ok(checked >= 80, `${checked} equations checked`);
  assert.deepEqual(problems, []);
});

test('every number the page rounds to 3 significant figures is the value before it, rounded', () => {
  // "=0.13823}..., which is 0.138 to 3 significant figures": the second number is the first, rounded
  const problems = [];
  let checked = 0;
  for (const [, cut, rounded] of decode(SOURCE).matchAll(/=(\d+\.\d+)\}(?:\.\.\.)?(?: frosty months of each)?, which is (\d+\.\d+) to 3 significant figures/g)) {
    checked += 1;
    if (Number(Number(cut).toPrecision(3)) !== Number(rounded)) problems.push(`${cut} is not ${rounded} to 3 significant figures`);
  }
  assert.ok(checked >= 15, `${checked} roundings checked`);
  assert.deepEqual(problems, []);
  // the values the lessons quote, worked out again
  const quoted = [
    ['{m:P("February")=frac(1, 12)=0.08333}&hellip;, which is 0.0833 to 3 significant figures', Q(1, 12), 0.0833],
    ['which is 0.0345 to 3 significant figures', mul(Q(6, 30), Q(5, 29)), 0.0345],
    ['which is 0.177 to 3 significant figures', share(T.oxfordFrostyByMonth[0], T.oxfordFrosty), 0.177],
    ['which is 0.0767 to 3 significant figures', Q(28, 365), 0.0767],
    ['which is 0.286 to 3 significant figures', Q(2, 7), 0.286],
    ['which is 0.545 to 3 significant figures', Q(6, 11), 0.545],
    ['which is 0.456 to 3 significant figures', share(T.oxfordFrosty, 360), 0.456],
    ['frosty months of each, which is 13.7 to 3 significant figures', mul(Q(30), share(T.oxfordFrosty, 360)), 13.7],
    ['which is 0.967 to 3 significant figures', share(T.oxfordFrostyByMonth[0], 30), 0.967],
  ];
  for (const [words, value, shown] of quoted) {
    assert.ok(SOURCE.includes(words), words);
    assert.equal(sf3(value), shown, words);
  }
  // the Oxford worked example's numbers come from the CSV
  assert.ok(SOURCE.includes('gives 164 frosty months'));
  assert.ok(SOURCE.includes('29 of the 30 Januarys were frosty, and none of the 30 Julys'));
});

// ---------- the lessons, worked and faded examples ----------

const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

test('every faded blank expects the value worked out here, says how to write it, and is not printed in its own step', () => {
  const FADED = [
    ['A call centre times 500 calls', [share(225, 500), share(95, 500)]],
    ['An office has two printers', [product('0.1 0.1'), product('0.1 0.4'), div(product('0.1 0.4'), product('0.1 0.1'))]],
    ['A help desk takes calls on the 5 weekdays', [Q(2 + 4), Q(2, 2 + 4), Q(1, 2 + 4)]],
    ['A station has 4 ticket machines', [mul(Q(120), Q(1, 4)), sub(Q(41), mul(Q(120), Q(1, 4)))]],
    ['expected 66 of its 240 evening trains', [share(66, 240), share(102, 240)]],
  ];
  const faded = WORKED.filter((block) => block.startsWith('<div class="worked faded'));
  assert.equal(faded.length, FADED.length, 'every faded example is checked');
  assert.equal(27 + 25 + 41 + 27, 120);
  assert.equal(225 + 180 + 95, 500);
  for (const [fragment, expected] of FADED) {
    const block = findWorked(fragment);
    const steps = block.split('</ol>')[0].split('<li>').slice(1);
    const blanks = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    assert.equal(blanks.length, expected.length, fragment);
    blanks.forEach((answer, i) => assert.ok(eq(q(answer), expected[i]), `${fragment}: blank ${i + 1} is ${answer}, expected ${num(expected[i])}`));
    for (const step of steps) {
      const value = /data-answers="([^"]+)"/.exec(step)?.[1];
      if (!value) continue;
      assert.notEqual(statedForm(step), 'none', `${fragment}: the step with blank ${value} does not say how to write it`);
      if (statedForm(step) === 'fraction') assert.equal(value, `${q(value).n}/${q(value).d}`);
      const withoutBlank = plain(step.replace(/<span class="blank"[^>]*>[\s\S]*?<\/span>/g, ' '));
      assert.ok(!(withoutBlank.match(/\d+(?:\.\d+)?/g) ?? []).some((n) => Number(n) === num(q(value))), `${fragment}: the step prints its own blank ${value}`);
    }
  }
});

test('the worked examples are right', () => {
  // the cafe: relative frequencies that add up to 1, and two coffees
  assert.ok(eq(d('0.38 0.47 0.15').reduce(add), ONE) && eq(share(152, 400), q('0.38')) && eq(share(188, 400), q('0.47')) && eq(share(60, 400), q('0.15')));
  assert.equal(152 + 188 + 60, 400);
  // the spinner: 3 red sectors of 10
  assert.equal(3 + 5 + 2, 10);
  // the assembly: picking without replacement makes "both walk" less likely than the independent 0.04
  assert.ok(eq(mul(Q(6, 30), Q(5, 29)), Q(1, 29)) && num(Q(1, 29)) < num(product('0.2 0.2')) && num(Q(5, 29)) < 0.2);
  // the servers: 12.5 times as large, and the backup still fails on about 2% of days
  assert.ok(eq(div(product('0.02 0.25'), product('0.02 0.02')), q('12.5')));
  assert.ok(eq(add(product('0.02 0.25'), product('0.98 0.015')), q('0.0197')));
  // the four-sided dice: 200 rolls, no count more than 4 from 50
  assert.equal(46 + 53 + 49 + 52, 200);
  assert.ok([46, 53, 49, 52].every((count) => Math.abs(count - 50) <= 4));
  // the pumps: more than twice the 0.08 that independence needs
  assert.ok(eq(div(share(30, 2000), q('0.08')), q('0.1875')) && num(q('0.1875')) > 2 * 0.08);
  // the checkouts and the stadium gates
  assert.equal(37 + 33 + 34 + 36, 140);
  assert.equal(412 + 318 + 262 + 240 + 218, 1450);
  // the tree checks: the backup fails on 0.0197 of days, 0.02 to 1 significant figure; Sunday is sunny with probability 0.4
  assert.equal(Number(num(add(product('0.02 0.25'), product('0.98 0.015'))).toPrecision(1)), 0.02);
  assert.ok(eq(add(product('0.4 0.7'), product('0.6 0.2')), q('0.4')));
  // the florist: given Thursday, 0.4, below the 0.5 of Friday, so the independent 0.15 is too large
  assert.ok(num(div(...d('0.12 0.3'))) < 0.5 && num(product('0.3 0.5')) > 0.12);
  // the cameras: "about twice 0.06" and "more than twice as much"
  assert.ok(num(div(share(12, 1500), q('0.06'))) / 0.06 > 2 && num(div(share(12, 1500), q('0.06'))) / 0.06 < 2.5);
  // Pia: with P(A) = 0.4 and P(B) = 0.45, P(A and B) can be anything from 0 (as P(A) + P(B) < 1) to 0.4
  assert.ok(num(sub(add(...d('0.4 0.45')), ONE)) < 0 && eq(product('0.4 0.45'), q('0.18')));
  // the sports centre in Why it works: 6 of every 11 visits at the weekend, the worked example's 6/11
  assert.ok(eq(Q(2 * 3, 5 * 1 + 2 * 3), Q(6, 11)));
  // Kai: 1 - 0.8^3, and 10 checks would give 2
  assert.ok(eq(sub(ONE, pow(q('0.8'), 3)), q('0.488')) && eq(product('10 0.2'), Q(2)));
});

// ---------- the multiple-choice and written questions ----------

const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const right = optionsOf(findQuestion(fragment, choices)).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return right[0].text; };

test('every multiple-choice question has the right option, and the numbers its options quote are true', () => {
  assert.match(rightOption('{m:P(A)=0.3}, {m:P(B)=0.6} and {m:P(A intersect B)=0.21}'), /^No: P\(A given B\) is not equal to P\(A\)$/);
  assert.ok(eq(div(...d('0.21 0.6')), q('0.35')) && !eq(product('0.3 0.6'), q('0.21')));
  assert.match(rightOption('A football match can end'), /no reason to be equally likely/);
  assert.match(rightOption('A bike-hire scheme'), /may not describe July/);
  assert.match(rightOption('Two towns are 10 kilometres apart'), /rain in one makes rain in the other more likely/);
  assert.match(rightOption('get harder one after another'), /^It is lower than/);
  assert.match(rightOption('croissants sell out'), /the chance is 0\.6 on every day/);
  assert.ok(eq(pow(q('0.6'), 3), q('0.216')));
  assert.match(rightOption('Two friends travel to work together'), /^P\(both miss\) is more than 0\.01/);
  assert.ok(eq(product('0.1 0.1'), q('0.01')));
  assert.match(rightOption('tennis player'), /too many/);
  assert.match(rightOption('how the 177 wet months fall'), /^The months are not independent/);
  assert.match(rightOption('A shop has 4 checkouts'), /within 2 of the expected 35/);
  assert.ok([37, 33, 34, 36].every((count) => Math.abs(count - 140 / 4) <= 2));
  assert.match(findQuestion('A shop has 4 checkouts', choices).block, /not all 35/);
  assert.match(rightOption('What does your answer to the camera question show?'), /about twice 0\.06/);
  assert.match(rightOption('<b>Kai says:</b>'), /1 minus 0\.8 cubed, which is 0\.488$/);
  assert.match(rightOption('<b>Lena says:</b>'), /rare rather than impossible/);
  assert.match(rightOption('<b>Mo says:</b>'), /difference of 3 in 100/);
  assert.equal(28 - 100 * 0.25, 3);
  assert.match(rightOption('<b>Nia says:</b>'), /underestimates P\(both have no water\)$/);
  // the "less likely" direction is asked too, so "more than the independent model" is not always right
  assert.match(rightOption('Two food vans park next to each other'), /^P\(both busy\) is less than 0\.25/);
  assert.ok(eq(product('0.5 0.5'), q('0.25')));
  assert.match(rightOption('<b>Pia says:</b>'), /only when A and B are independent/);
  assert.match(rightOption('timed so that a car that meets a green light'), /^It raises it/);
  assert.match(rightOption('fails to load'), /^37 out of 1000/);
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

test('the right options and written answers do not copy a sentence the lessons teach (teach in one context, ask in another)', () => {
  const lessons = plain(SOURCE.replace(/<div class="q"[\s\S]*?(?=<div class="(?:q|worked|key)[" ]|<\/section>)/g, ' ')).toLowerCase();
  const copied = choices.flatMap((question) => optionsOf(question).filter((option) => option.correct).map((option) => plain(option.text).toLowerCase()))
    .filter((option) => lessons.includes(option));
  assert.deepEqual(copied, []);
});

test('the mark-scheme values of the written parts are right', () => {
  assert.equal(shows.length, 6);
  const exam = SOURCE.split('<section class="exam-section">')[1];
  // Q1(d): the answer to (a) is 0.166 to 3 significant figures
  assert.ok(exam.includes('P(no sale) is less than 0.166'));
  // Q2(c): 0.2 against 0.08
  assert.ok(exam.includes('is 0.2, more than 0.08'));
  // Q3(d): 0.872 against 0.478, and the data give 143/360, about 0.397, against the model's 0.218
  assert.deepEqual([sf3(share(T.bothFrosty, T.oxfordFrosty)), sf3(share(T.lerwickFrosty, 360)), sf3(share(T.bothFrosty, 360))], [0.872, 0.478, 0.397]);
  assert.ok(exam.includes('0.872 is far more than 0.478') && exam.includes('the model&rsquo;s 0.218 is far too small (the data give {m:143/360}, about 0.397)'));
  // Q4(b): gate A far above 290, gates C, D and E below it
  assert.ok(412 - 1450 / 5 > 100 && [262, 240, 218].every((count) => count < 1450 / 5));
  assert.ok(exam.includes('Gate A (412) is far above 290, and gates C, D and E are all below it.'));
});

// ---------- the figures ----------

const branchesOf = (svg) => Object.fromEntries([...svg.matchAll(/data-path="([\d.]+)" data-p="([^"]*)"/g)].map((found) => [found[1], Number(found[2])]));
const barsOf = (svg) => [...svg.matchAll(/data-x="(\d+)" data-p="([^"]*)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
const descOf = (svg) => decode(/<desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg)[1]);
const titleOf = (svg) => decode(/<title[^>]*>([\s\S]*?)<\/title>/.exec(svg)[1]);

test('every figure shows the numbers the page uses, gives them in its description, and is used once', () => {
  const trees = {
    'probability-modelling-servers': [[0.02, 0.98], [0.25, 0.75], [0.015, 0.985]],
    'probability-modelling-q-weekend': [[0.4, 0.6], [0.7, 0.3], [0.2, 0.8]],
  };
  const bars = {
    'probability-modelling-oxford-frost': DATA.oxfordFrostyByMonth,
    'probability-modelling-q-lerwick': DATA.lerwickWetByMonth,
  };
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(trees), ...Object.keys(bars), 'probability-modelling-equal-days', 'probability-modelling-weighted-days'].sort());
  for (const [id, [first, afterOne, afterTwo]] of Object.entries(trees)) {
    const svg = FIGURES[id]();
    const branches = branchesOf(svg);
    const expected = { 1: first[0], 2: first[1], 1.1: afterOne[0], 1.2: afterOne[1], 2.1: afterTwo[0], 2.2: afterTwo[1] };
    for (const [path, value] of Object.entries(expected)) assert.ok(Math.abs(branches[path] - value) < 1e-6, `${id}: branch ${path}`);
    const numbers = descOf(svg).match(/\d+(?:\.\d+)?/g);
    assert.equal(numbers.length, 6, `${id}: the description gives all six branches`);
    for (const shown of numbers) assert.ok(Object.values(expected).some((value) => Math.abs(Number(shown) - value) < 1e-12), `${id}: ${shown} in the description is a branch`);
  }
  for (const [id, counts] of Object.entries(bars)) {
    const svg = FIGURES[id]();
    const total = counts.reduce((sum, n) => sum + n, 0);
    const drawn = barsOf(svg);
    assert.equal(drawn.length, 12, id);
    drawn.forEach(([month, height]) => assert.ok(Math.abs(height - counts[month - 1] / total) < 1e-6, `${id}: month ${month}`));
    const desc = descOf(svg);
    assert.ok(desc.includes(`divided by ${total}`), `${id}: the description gives the total`);
    const listed = [...desc.matchAll(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d+)/g)].map((found) => Number(found[2]));
    assert.deepEqual(listed, counts, `${id}: the description lists every month's count`);
  }
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
});

test('a question figure\'s title and description give the data, never the answer', () => {
  const uses = [
    ['probability-modelling-q-weekend', ['The tree shows the probability that Saturday is sunny', 'How many times as large as that is the answer from the tree']],
  ];
  for (const [id, fragments] of uses) {
    const svg = FIGURES[id]();
    const words = `${titleOf(svg)} ${descOf(svg)}`;
    for (const fragment of fragments) {
      for (const key of findQuestion(fragment, typed).keys) assert.doesNotMatch(words, new RegExp(`(^|[^\\d.])${key.replace('.', '\\.')}(?![\\d])`), `${id} gives away ${key}`);
    }
  }
  // the Lerwick chart gives counts only: it names no season and does not say the months are linked
  const lerwick = `${titleOf(FIGURES['probability-modelling-q-lerwick']())} ${descOf(FIGURES['probability-modelling-q-lerwick']())}`;
  assert.doesNotMatch(lerwick, /independen|winter|autumn|bunch|together/i);
});

// ---------- structure ----------

test('every question has a "Help, I\'m stuck!" ladder of at least two hints and a solution', () => {
  const problems = QUESTIONS.filter((question) => question.ladderSteps < 2 || !/<div class="solution">/.test(question.block)).map((question) => plain(question.text).slice(0, 60));
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 50, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 30 && choices.length >= 18, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  assert.equal((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length, 6, "one set after each lesson, the Flip it and the mixed review");
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from data back to the model', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]), ['1', '2', '3', '4']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>\d+\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 4, 'a check set after each lesson');
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.equal((spot.match(/<div class="q"/g) ?? []).length, 5);
});

test('the exam section has four questions, and every part worth N marks has a mark scheme of N lines', () => {
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  assert.equal((exam.match(/<h3>Question \d+ \((\d+) marks\)<\/h3>/g) ?? []).length, 4);
  const parts = exam.split(/(?=<div class="q")/).slice(1);
  assert.ok(parts.length >= 14, `${parts.length} parts`);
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
  // "given" is read out in words before any question uses the bar
  const firstDefinition = SOURCE.indexOf('(&ldquo;the probability of {m:B} given {m:A}&rdquo;)');
  const firstQuestionUse = SOURCE.search(/<p class="qtext">[^\n]*\{m:[^}]*given/);
  assert.ok(firstDefinition > 0 && firstDefinition < firstQuestionUse);
  // the shared symbol, not the old text bar
  assert.doesNotMatch(SOURCE, /~"\|"~|\{m:"\|"\}/);
  // P(A)P(B given A) is "the general multiplication rule"; "the multiplication rule" alone is only the independent case
  for (const found of SOURCE.matchAll(/(general )?multiplication rule([^.]*)/g)) {
    if (!found[1]) assert.match(found[2], /^ \{m:P\(A intersect B\)=P\(A\)P\(B\)\}/, found[0]);
  }
  // no example replayed from Exclusive and independent events
  assert.doesNotMatch(SOURCE, /archer|neighbouring farms|people in a car|cards numbered 1 to 20|market stall|pass could be|three tests|learner/i);
  // every board, Year 2: docs/alevel-statistics-syllabus.md section 4 tags the topic Y2 and [all]
  const syllabus = readFileSync(join(ROOT, 'docs', 'alevel-statistics-syllabus.md'), 'utf8');
  assert.match(syllabus, /\| `stats-probability-modelling` \| Modelling with probability \| Y2 \|[^\n]*\[all\]/);
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI\. It is Year 2 content\./);
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['../gcse/probability-basics.html', 'conditional.html', 'data-set.html', 'index.html', 'probability-laws.html']);
  // the intro links both prerequisite pages
  const intro = SOURCE.split('<div class="key">')[1].split('</div>')[0];
  assert.ok(intro.includes('<a href="probability-laws.html">Exclusive and independent events</a>') && intro.includes('<a href="conditional.html">Conditional probability</a>'));
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'gcse', 'probability-basics.html'), 'utf8').includes('Relative frequency and expected outcomes'));
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(plain(SOURCE), /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(SOURCE, /top and bottom/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
});

test('the two charts of days share one scale, and their weekends add up to the two answers', () => {
  const read = (id) => [...FIGURES[id]().matchAll(/data-day="(\w+)" data-weight="(\d+)" data-total="(\d+)"[^>]* height="([\d.]+)"/g)].map((found) => ({ day: found[1], weight: Number(found[2]), total: Number(found[3]), height: Number(found[4]) }));
  const [equal, weighted] = ['probability-modelling-equal-days', 'probability-modelling-weighted-days'].map(read);
  assert.deepEqual(equal.map((bar) => bar.weight), [1, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(weighted.map((bar) => bar.weight), [1, 1, 1, 1, 1, 3, 3]);
  for (const [days, answer] of [[equal, '2/7'], [weighted, '6/11']]) {
    const weekend = days.filter((bar) => bar.day.startsWith('S')).reduce((sum, bar) => sum + bar.weight, 0);
    assert.equal(`${weekend}/${days[0].total}`, answer);
    for (const bar of days) assert.equal(bar.total, days.reduce((sum, { weight }) => sum + weight, 0));
  }
  const scale = equal[0].height * 7;
  for (const bar of [...equal, ...weighted]) assert.ok(Math.abs(bar.height - (scale * bar.weight) / bar.total) < 0.1, bar.day);
});
