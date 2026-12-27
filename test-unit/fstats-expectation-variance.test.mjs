// Checks for the Further Statistics "Expectation and variance" page
// (src/pages/courses/further-statistics/expectation-variance.html) that a general test cannot make:
//  - every typed answer key, wrong-answer value, faded blank, worked-example number and mark-scheme value is worked out
//    again HERE, with exact fractions (this file's own arithmetic, never the page's figures or a shared helper), from
//    the numbers in the question;
//  - every key is written to exactly the accuracy the question states (an exact value, a fraction in its simplest form,
//    or 3 significant figures that do not end in 0 and are not within 1e-6 of a rounding boundary);
//  - every wrong-answer value is a named slip (recomputed here) and is never also a right answer;
//  - every typed question on the page is covered here, and every wrong value on it;
//  - the figures are drawn from the tables of the lessons, with the right mean, and the glossary is in step with the page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIGURES } from '../src/book/fstats/figures/expectation-variance.mjs';
import { TOPIC_EXTRAS } from '../src/book/fstats/topics/expectation-variance.mjs';
import { GLOSSARY_ENTRIES } from '../src/book/fstats/glossary/expectation-variance.mjs';
import { TOPICS } from '../src/book/fstats/topics.mjs';
import { expandedFstatsPageSource, readFstatsPageSource } from './support/fstats-page-source.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { barsOf, numberDataOf } from '../test/support/fstats-figure-readings.mjs';

const SOURCE = await expandedFstatsPageSource('expectation-variance');
const RAW = readFstatsPageSource('expectation-variance');

// ---------- exact fractions ----------
const gcd = (a, b) => (b === 0n ? (a < 0n ? -a : a) : gcd(b, a % b));
function frac(n, d = 1n) {
  let [top, bottom] = [BigInt(n), BigInt(d)];
  if (bottom === 0n) throw new Error('division by zero');
  if (bottom < 0n) [top, bottom] = [-top, -bottom];
  const g = gcd(top, bottom) || 1n;
  return { n: top / g, d: bottom / g };
}
/** A decimal or fraction written as text ("0.27", "-3", "5/3") as an exact fraction. */
function parse(text) {
  const fraction = /^(-?\d+)\/(\d+)$/.exec(text);
  if (fraction) return frac(BigInt(fraction[1]), BigInt(fraction[2]));
  const [whole, part = ''] = String(text).split('.');
  const negative = whole.startsWith('-');
  const digits = BigInt((negative ? whole.slice(1) : whole) + part);
  return frac(negative ? -digits : digits, 10n ** BigInt(part.length));
}
const R = (value) => (typeof value === 'object' ? value : parse(String(value)));
const add = (...values) => values.map(R).reduce((a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d), frac(0));
const mul = (...values) => values.map(R).reduce((a, b) => frac(a.n * b.n, a.d * b.d), frac(1));
const sub = (a, b) => add(a, mul(b, -1));
const div = (a, b) => { const [x, y] = [R(a), R(b)]; return frac(x.n * y.d, x.d * y.n); };
const same = (a, b) => { const [x, y] = [R(a), R(b)]; return x.n === y.n && x.d === y.d; };
const num = (value) => Number(R(value).n) / Number(R(value).d);

// ---------- a distribution: values and probabilities as exact fractions ----------
const table = (values, probabilities) => {
  assert.equal(values.length, probabilities.length);
  const rows = values.map((x, i) => ({ x: R(x), p: R(probabilities[i]) }));
  assert.ok(same(add(...rows.map((row) => row.p)), 1), `the probabilities add up to 1: ${probabilities.join(', ')}`);
  return rows;
};
/** E(g(X)) from the definition: put each value into g, multiply by its probability, add. */
const expectation = (rows, g = (x) => x) => add(...rows.map((row) => mul(g(row.x), row.p)));
const square = (value) => mul(value, value);
/** Var(X) as the mean squared distance from the mean (not as E(X^2) - E(X)^2, which the page teaches). */
const variance = (rows) => {
  const mean = expectation(rows);
  return expectation(rows, (x) => square(sub(x, mean)));
};
const sd = (value) => Math.sqrt(num(value));
/** Var(X) the other way, from E(X^2) - (E(X))^2, so the two routes check each other. */
const varianceByMoments = (rows) => sub(expectation(rows, square), square(expectation(rows)));

test('the arithmetic here is right: hand-worked values, and the two variance routes agree', () => {
  const prize = table([0, 1, 3, 10], ['0.5', '0.3', '0.15', '0.05']);
  assert.ok(same(expectation(prize), '1.25'));
  const lesson2 = table([1, 3, 4, 6], ['0.2', '0.3', '0.4', '0.1']);
  assert.ok(same(expectation(lesson2), '3.3'));
  assert.ok(same(variance(lesson2), '2.01'));
  assert.ok(same(varianceByMoments(lesson2), '2.01'));
  assert.ok(same(expectation(lesson2, square), '12.9'));
  for (const [values, probabilities] of [[[0, 2, 4], ['0.5', '0.3', '0.2']], [[1, 2, 4, 5], ['0.1', '0.2', '0.3', '0.4']], [[10, 20, 30], ['0.25', '0.5', '0.25']]]) {
    const rows = table(values, probabilities);
    assert.ok(same(variance(rows), varianceByMoments(rows)));
  }
  // coding: the table of Y = 3 + 2X, built value by value, agrees with the rules
  const taxi = table([1, 2, 4], ['0.4', '0.4', '0.2']);
  const fares = table(taxi.map((row) => add(3, mul(2, row.x))), ['0.4', '0.4', '0.2']);
  assert.ok(same(expectation(fares), add(3, mul(2, expectation(taxi)))));
  assert.ok(same(variance(fares), mul(4, variance(taxi))));
});

// ---------- reading the page ----------
const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', times: 'x', pound: 'GBP ', le: '<=' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
/** Text with tags and the maths shorthand reduced to what a reader sees: {m:frac(25, 8)} becomes 25/8. */
const plain = (text) => decode(text.replace(/<[^>]+>/g, ' ')
  .replace(/frac\((-?[\d.]+), (-?[\d.]+)\)/g, '$1/$2')
  .replace(/\{md?:([^}]*)\}/g, '$1')).replace(/\s+/g, ' ').trim();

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
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ attribute: decode(found[1]), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    solution: plain(/<div class="solution">([\s\S]*)/.exec(block)?.[1] ?? ''),
    markscheme: [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((found) => plain(found[1])),
  };
});
const typed = QUESTIONS.filter((question) => question.type !== 'mc' && question.type !== 'show');

const findQuestion = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains "${fragment}" (found ${hits.length})`);
  return hits[0];
};

/** The accuracy a question asks for, read from its own words. */
function statedAccuracy(questionText, mode) {
  const figures = /to (\d) significant figures/.exec(questionText);
  if (figures) return { kind: 'sf', digits: Number(figures[1]) };
  if (mode === 'exact' || /as a fraction/.test(questionText)) return { kind: 'fraction' };
  assert.ok(/exact value|exactly/.test(questionText), `a question states its accuracy: ${plain(questionText)}`);
  return { kind: 'exact' };
}
const roundSf = (value, digits) => Number(value.toPrecision(digits));
function distanceFromBoundary(value, digits) {
  if (value === 0) return Infinity;
  const places = digits - 1 - Math.floor(Math.log10(Math.abs(value)));
  const scaled = Math.abs(value) * 10 ** places;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) / 10 ** places;
}
const decimalPlaces = (text) => (text.split('.')[1] ?? '').length;

/** Check one written value (a key, or one of a wrong-answer's alternatives) against an exact slip value. */
function assertWrittenAs(text, exact, label) {
  if (/^-?\d+\/\d+$/.test(text)) {
    assert.ok(same(parse(text), exact), `${label}: ${text} is ${num(exact)}`);
    return;
  }
  const places = decimalPlaces(text);
  const rounded = Math.round(num(exact) * 10 ** places) / 10 ** places;
  assert.ok(Math.abs(Number(text) - rounded) < 1e-9, `${label}: ${text} should be ${num(exact)} to ${places} places (${rounded})`);
}

// ---------- every typed question, worked out again ----------
// find: text only that question has. value: the exact answer. wrongs: each wrong-answer attribute and the exact value of
// the slip that makes it. shows: values the solution must show on the way.
const T = (values, probabilities) => table(values, probabilities);
const TYPED = [
  // ---- warm-up and recap ----
  { find: 'with one probability missing', value: () => sub(1, add('0.22', '0.31', '0.17')), wrongs: { 0.7: () => add('0.22', '0.31', '0.17') } },
  { find: 'A survey of 20 households', value: () => div(add(mul(0, 5), mul(1, 8), mul(2, 5), mul(3, 2)), 20), wrongs: { 1.5: () => div(add(0, 1, 2, 3), 4), 24: () => add(mul(0, 5), mul(1, 8), mul(2, 5), mul(3, 2)) }, shows: [24] },
  {
    find: 'Five scores are 3, 5, 7, 9 and 11',
    value: () => { const scores = [3, 5, 7, 9, 11]; return sub(div(add(...scores.map((s) => square(s))), 5), square(div(add(...scores), 5))); },
    wrongs: { 57: () => div(add(9, 25, 49, 81, 121), 5), '2.83;2.828': () => ({ sd: 8 }) },
    shows: [7, 57],
  },
  { find: 'Work out {m:0.2*9+0.5*16+0.3*25}', value: () => add(mul('0.2', 9), mul('0.5', 16), mul('0.3', 25)), wrongs: { 50: () => add(9, 16, 25) }, shows: [1.8, 8, 7.5] },
  { find: 'Work out {m:3.4^2}', value: () => square('3.4'), wrongs: { 6.8: () => mul(2, '3.4') } },

  // ---- lesson 1: the mean ----
  { find: '<td>1</td><td>0.1</td></tr><tr><td>2</td><td>0.4</td>', value: () => expectation(T([1, 2, 3, 4], ['0.1', '0.4', '0.3', '0.2'])), wrongs: { 2.5: () => div(add(1, 2, 3, 4), 4), 10: () => add(1, 2, 3, 4) }, shows: [0.1, 0.8, 0.9, 0.8] },
  { find: '{m:P(X=3)=k}. Find {m:E(X)}', value: () => expectation(T([0, 1, 2, 3], ['0.15', '0.35', '0.3', sub(1, add('0.15', '0.35', '0.3'))])), wrongs: { 0.95: () => add(mul(1, '0.35'), mul(2, '0.3')), 1.5: () => div(add(0, 1, 2, 3), 4) }, shows: [0.2, 0.35, 0.6, 0.6] },
  { find: 'hands in homework 5 days late', value: () => add(mul(5, '0.12'), mul(2, '0.3')), wrongs: { 7: () => add(5, 2), 3.5: () => div(add(5, 2), 2) }, shows: [0.6] },
  { find: 'waiting time {m:W}', value: () => expectation(T([5, 10, 20, 30], ['0.4', '0.3', '0.2', '0.1'])), wrongs: { 16.25: () => div(add(5, 10, 20, 30), 4), 65: () => add(5, 10, 20, 30) }, shows: [2, 3, 4, 3] },
  { find: '{m:P(X=1)=frac(1, 2)}', value: () => expectation(T([1, 2, 3], [frac(1, 2), frac(1, 3), frac(1, 6)])), wrongs: { '10/6': () => frac(10, 6), 2: () => div(add(1, 2, 3), 3), '1.6667;1.667;1.67': () => frac(5, 3) }, forms: ['10/6', '1.6667;1.667;1.67'], shows: ['10/6'] },

  // ---- lesson 2: variance and standard deviation ----
  { find: 'with probabilities 0.5, 0.3 and 0.2 in that order. Find {m:Var(X)}', value: () => variance(T([0, 2, 4], ['0.5', '0.3', '0.2'])), wrongs: { '4.4': () => expectation(T([0, 2, 4], ['0.5', '0.3', '0.2']), square), '1.56;1.562': () => ({ sd: variance(T([0, 2, 4], ['0.5', '0.3', '0.2'])) }) }, shows: [1.4, 4.4, 1.96] },
  { find: 'standard deviation of {m:Y}, to 3 significant figures. Type the number only.</p>\n      <ol class="ladder"><li>Find the variance first', value: () => ({ sd: variance(T([10, 20, 30], ['0.25', '0.5', '0.25'])) }), wrongs: { 50: () => variance(T([10, 20, 30], ['0.25', '0.5', '0.25'])) }, shows: [20, 450, 50] },
  { find: '{m:E(X)=2.7} and {m:E(X^2)=8.8}', value: () => sub('8.8', square('2.7')), wrongs: { 6.1: () => sub('8.8', '2.7'), '1.23;1.229': () => ({ sd: sub('8.8', square('2.7')) }) }, shows: [7.29] },
  { find: '{m:P(X=2)=k} and {m:P(X=3)=0.2}. Find the standard deviation', value: () => { const k = sub(1, add('0.3', '0.2')); return { sd: variance(T([1, 2, 3], ['0.3', k, '0.2'])) }; }, wrongs: { 0.49: () => variance(T([1, 2, 3], ['0.3', '0.5', '0.2'])) }, shows: [0.5, 1.9, 4.1, 3.61, 0.49] },

  // ---- lesson 3: functions of X ----
  { find: 'Find {m:E(X^2)}. Give the exact value. Type the number only.</p>\n      <ol class="ladder"><li>Square each value', value: () => expectation(T([0, 2, 4, 6], ['0.3', '0.4', '0.2', '0.1']), square), wrongs: { 4.84: () => square(expectation(T([0, 2, 4, 6], ['0.3', '0.4', '0.2', '0.1']))) }, shows: [1.6, 3.2, 3.6, 2.2, 4.84] },
  { find: 'Find {m:E(1/X)}', value: () => expectation(T([1, 2, 4], ['0.5', '0.25', '0.25']), (x) => div(1, x)), wrongs: { 0.5: () => div(1, expectation(T([1, 2, 4], ['0.5', '0.25', '0.25']))) }, shows: [0.5, 0.125, 0.0625] },
  { find: 'Find {m:E(2^T)}', value: () => expectation(T([1, 2, 3], ['0.5', '0.3', '0.2']), (t) => mul(...Array(Number(R(t).n)).fill(2))), wrongs: { '3.249;3.25': () => ({ number: 2 ** num(expectation(T([1, 2, 3], ['0.5', '0.3', '0.2']))) }) }, shows: [1, 1.2, 1.6] },
  { find: 'Find {m:E((X-3)^2)}', value: () => expectation(T([1, 4, 5], ['0.2', '0.3', '0.5']), (x) => square(sub(x, 3))), wrongs: { 0.81: () => square(sub(expectation(T([1, 4, 5], ['0.2', '0.3', '0.5'])), 3)) }, shows: [0.8, 0.3, 2] },

  // ---- lesson 4: coding ----
  { find: '{m:E(X)=4.5}. Find {m:E(5X-2)}', value: () => sub(mul(5, '4.5'), 2), wrongs: { 22.5: () => mul(5, '4.5'), 12.5: () => mul(5, sub('4.5', 2)) }, shows: [22.5] },
  { find: '{m:Var(X)=2.5}. Find {m:Var(4X+1)}', value: () => mul(16, '2.5'), wrongs: { 11: () => add(mul(4, '2.5'), 1), 41: () => add(mul(16, '2.5'), 1), 10: () => mul(4, '2.5') } },
  { find: 'The number of pages {m:N} a pupil reads', value: () => ({ sd: mul(16, 9) }), wrongs: { 144: () => mul(16, 9), 57: () => sub(mul(4, 18), 15) }, shows: [144] },
  { find: 'strokes over par', value: () => mul(4, '2.5'), wrongs: { '-10': () => mul(-4, '2.5'), 100: () => mul(16, square('2.5')) } },
  { find: 'degrees Fahrenheit', value: () => mul(square('1.8'), 16), wrongs: { 7.2: () => mul('1.8', 4), 28.8: () => mul('1.8', 16), 83.84: () => add(mul(square('1.8'), 16), 32) }, shows: [16, 3.24] },

  // ---- lesson 5: unknown probabilities ----
  {
    find: '{m:P(X=1)=a}, {m:P(X=2)=0.4} and {m:P(X=3)=b}',
    // a + b = 1 - 0.4; a + 3b = E(X) - 2 * 0.4; subtract: 2b
    value: () => { const b = div(sub(sub('2.1', mul(2, '0.4')), sub(1, '0.4')), 2); return sub(sub(1, '0.4'), b); },
    wrongs: { 0.35: () => div(sub(sub('2.1', mul(2, '0.4')), sub(1, '0.4')), 2) },
    shows: [0.6, 1.3, 0.35],
  },
  {
    find: '{m:P(X=0)=a}, {m:P(X=1)=0.25}',
    value: () => div(sub('1.35', add('0.25', mul(2, '0.1'))), 3),
    wrongs: { 0.35: () => sub(sub(1, add('0.25', '0.1')), div(sub('1.35', add('0.25', mul(2, '0.1'))), 3)), 0.45: () => div('1.35', 3) },
    shows: [0.65, 0.45, 0.9],
  },
  { find: 'with probabilities 0.5, 0.3 and 0.2 in that order. {m:E(X)=3.7}', value: () => div(sub('3.7', add(mul(1, '0.5'), mul(4, '0.3'))), '0.2'), wrongs: { 18.5: () => div('3.7', '0.2') }, shows: [0.5, 1.2, 2] },
  { find: 'the points scored {m:Q}', value: () => { const b = div(sub('2.3', mul(2, '0.7')), 3); return sub('0.7', b); }, wrongs: { 0.3: () => div(sub('2.3', mul(2, '0.7')), 3) }, shows: [0.7, 1.4, 0.3] },

  // ---- lesson 6: the median, halfway ----
  { find: 'Find the median of {m:X}. Give the exact value.', value: () => median(T([2, 4, 6, 8], ['0.3', '0.2', '0.3', '0.2'])), wrongs: { 4: () => 4, 6: () => 6 }, shows: [0.3, 0.5, 5] },

  // ---- flip it ----
  { find: 'Find {m:c}. Give the exact value.', value: () => solveThree([0, 1, 2], '0.8', '0.76').c, wrongs: { '-0.02': () => solveThree([0, 1, 2], '0.8', '0.76', true).c }, shows: [1.4, 0.3, 0.2] },
  { find: '{m:E(Y)=3} and {m:Var(Y)=10}', value: () => sub(3, mul(Math.sqrt(10 / 2.5), 4)), wrongs: { '-1': () => sub(3, 4), '-13': () => sub(3, mul(4, 4)) }, shows: [4, 2] },
  { find: '{m:a} is negative', value: () => -Math.sqrt(14.4 / 1.6), wrongs: { 3: () => 3, 9: () => 14.4 / 1.6 }, shows: [9, 17] },
  { find: 'takes the values 2, 3 and 5, with probabilities', value: () => solveThree([2, 3, 5], '3', '1.2').b, wrongs: { 0.2: () => solveThree([2, 3, 5], '3', '1.2').c }, shows: [10.2, 0.2] },

  // ---- mixed review ----
  { find: '{m:P(X=x)=k(6-x)}', value: () => { const weights = [5, 4, 3, 2]; return div(add(...weights.map((w, i) => mul(w, i + 1))), add(...weights)); }, wrongs: { '30/14': () => frac(30, 14), 2.5: () => div(10, 4), '2.1429;2.143;2.14': () => frac(15, 7) }, forms: ['30/14', '2.1429;2.143;2.14'], shows: ['30/14'] },
  { find: 'Find {m:E(2X-3)}', value: () => sub(mul(2, expectation(T([2, 4, 5], ['0.3', '0.5', '0.2']))), 3), wrongs: { 7.2: () => mul(2, expectation(T([2, 4, 5], ['0.3', '0.5', '0.2']))), 3.6: () => expectation(T([2, 4, 5], ['0.3', '0.5', '0.2'])) }, shows: [3.6] },
  { find: 'four equal sectors, numbered 5, 15, 25 and 35', value: () => variance(T([5, 15, 25, 35], ['0.25', '0.25', '0.25', '0.25'])), wrongs: { 525: () => expectation(T([5, 15, 25, 35], ['0.25', '0.25', '0.25', '0.25']), square), '11.2;11.18': () => ({ sd: variance(T([5, 15, 25, 35], ['0.25', '0.25', '0.25', '0.25'])) }) }, shows: [20, 525] },
  { find: '{m:P(Y=5)=k}', value: () => variance(T([2, 3, 4, 5], ['0.3', '0.2', '0.3', sub(1, add('0.3', '0.2', '0.3'))])), wrongs: { 12.8: () => expectation(T([2, 3, 4, 5], ['0.3', '0.2', '0.3', '0.2']), square), '1.11;1.1136': () => ({ sd: variance(T([2, 3, 4, 5], ['0.3', '0.2', '0.3', '0.2'])) }) }, shows: [0.2, 3.4, 12.8, 11.56] },
  { find: 'Find {m:Var(7-2X)}', value: () => mul(4, '2.6'), wrongs: { 5.2: () => mul(2, '2.6'), 17.4: () => add(mul(4, '2.6'), 7), '-10.4': () => mul(-4, '2.6') } },
  { find: 'The prize is {m:(D-2)^2} pounds', value: () => expectation(T([1, 2, 3, 4, 5, 6], Array(6).fill(frac(1, 6))), (d) => square(sub(d, 2))), wrongs: { '9/4;2.25': () => square(sub(expectation(T([1, 2, 3, 4, 5, 6], Array(6).fill(frac(1, 6)))), 2)), '5.1667;5.167;5.17': () => frac(31, 6) }, forms: ['5.1667;5.167;5.17'], shows: ['31/6'] },

  // ---- exam style ----
  { find: 'Find {m:Var(X)}. Give the exact value. Type the number only.</p>\n      <ol class="ladder"><li>Use {m:a=0.2}', value: () => variance(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3'])), wrongs: { 9.3: () => expectation(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3']), square), '0.94;0.943;0.9434': () => ({ sd: variance(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3'])) }) }, shows: [9.3, 8.41, 0.89] },
  { find: '<b>(c)</b> [2 marks] Find the standard deviation of {m:Y}', value: () => ({ sd: mul(9, variance(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3']))) }), wrongs: { 8.01: () => mul(9, variance(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3']))), '-2.83': () => ({ negativeSd: mul(9, variance(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3']))) }) }, shows: [8.01] },
  { find: '<b>(d)</b> [2 marks] Find {m:E(Y)}', value: () => sub(8, mul(3, expectation(T([1, 2, 3, 4], ['0.1', '0.2', '0.4', '0.3'])))), wrongs: { 0.7: () => sub(mul(3, '2.9'), 8) }, shows: [8.7] },
  {
    find: '<b>(b)</b> [3 marks] Find {m:E(L)}, as a fraction',
    value: () => expectation(T([1, 2, 3, 4], larger(4)), (x) => x),
    wrongs: { '5/2': () => frac(5, 2) },
    shows: ['25/8'],
  },
  { find: '<b>(c)</b> [2 marks] Find {m:Var(L)}', value: () => variance(T([1, 2, 3, 4], larger(4))), wrongs: { '10.6;10.625': () => expectation(T([1, 2, 3, 4], larger(4)), square), 0.927: () => ({ sd: variance(T([1, 2, 3, 4], larger(4))) }) }, shows: [10.625, 9.765625, 0.859375] },
  { find: '<b>(a)</b> [2 marks] Find {m:E(W)}', value: () => sub(mul(25, '15.4'), 180), wrongs: { 385: () => mul(25, '15.4') }, shows: [385] },
  { find: '<b>(b)</b> [2 marks] Find the standard deviation of {m:W}', value: () => ({ sd: mul(625, '6.25') }), wrongs: { 3906.25: () => mul(625, '6.25') }, shows: [3906.25] },
  { find: 'Find the mean prize, in pounds', value: () => expectation(T([1, 2, 3, 5], ['0.4', '0.3', '0.2', '0.1']), square), wrongs: { 4.41: () => square(expectation(T([1, 2, 3, 5], ['0.4', '0.3', '0.2', '0.1']))) }, shows: [0.4, 1.2, 1.8, 2.5] },
  { find: "Find the player&rsquo;s mean profit", value: () => sub(expectation(T([1, 2, 3, 5], ['0.4', '0.3', '0.2', '0.1']), square), 5), wrongs: { '-0.9': () => sub(5, expectation(T([1, 2, 3, 5], ['0.4', '0.3', '0.2', '0.1']), square)) }, shows: [5.9] },
];

/** P(L = l) for the larger of two fair n-sided dice: (2l - 1) / n^2, found by listing every pair. */
function larger(n) {
  const counts = Array(n).fill(0);
  for (let a = 1; a <= n; a += 1) for (let b = 1; b <= n; b += 1) counts[Math.max(a, b) - 1] += 1;
  return counts.map((count) => frac(count, n * n));
}
/** The smallest value whose cumulative probability reaches 0.5; halfway to the next when it is exactly 0.5. */
function median(rows) {
  let total = frac(0);
  for (let i = 0; i < rows.length; i += 1) {
    total = add(total, rows[i].p);
    if (num(total) > 0.5 + 1e-12) return rows[i].x;
    if (same(total, '0.5')) return div(add(rows[i].x, rows[i + 1].x), 2);
  }
  throw new Error('no median');
}
/** Three unknown probabilities on three values from E(X) and Var(X), by Cramer's rule; withVarianceAsSecondMoment is the slip. */
function solveThree(values, meanText, varianceText, slip = false) {
  const [x1, x2, x3] = values;
  const second = slip ? R(varianceText) : add(varianceText, square(meanText));
  const rows = [[1, 1, 1, 1], [x1, x2, x3, R(meanText)], [x1 * x1, x2 * x2, x3 * x3, second]].map((row) => row.map(R));
  const det3 = (m) => sub(add(mul(m[0][0], sub(mul(m[1][1], m[2][2]), mul(m[1][2], m[2][1]))), mul(m[0][2], sub(mul(m[1][0], m[2][1]), mul(m[1][1], m[2][0])))), mul(m[0][1], sub(mul(m[1][0], m[2][2]), mul(m[1][2], m[2][0]))));
  const matrix = rows.map((row) => row.slice(0, 3));
  const d = det3(matrix);
  const solve = (column) => div(det3(matrix.map((row, i) => row.map((cell, j) => (j === column ? rows[i][3] : cell)))), d);
  return { a: solve(0), b: solve(1), c: solve(2) };
}

// A number valued as exact fraction, a standard deviation, or a plain float, whichever the entry returns.
function resolve(result) {
  if (result && typeof result === 'object' && 'sd' in result) return { float: sd(result.sd) };
  if (result && typeof result === 'object' && 'negativeSd' in result) return { float: -sd(result.negativeSd) };
  if (result && typeof result === 'object' && 'number' in result) return { float: result.number };
  if (typeof result === 'object' && 'n' in result) return { exact: result, float: num(result) };
  return { float: Number(result) };
}

// the optional "Push it!" questions have their own table, in fstats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question on the page has an entry here, and every entry finds its question', () => {
  const covered = new Set(TYPED.map((entry) => findQuestion(entry.find)));
  const uncovered = taught.filter((question) => !covered.has(question));
  assert.deepEqual(uncovered.map((question) => plain(question.text).slice(0, 70)), [], 'a typed question with no entry here');
  assert.equal(covered.size, TYPED.length, 'no two entries are the same question');
});

test('every typed key is the recomputed value, written to the stated accuracy, and not within 1e-6 of a rounding boundary', () => {
  for (const entry of TYPED) {
    const question = findQuestion(entry.find);
    const label = plain(question.text).slice(0, 60);
    const result = resolve(entry.value());
    const accuracy = statedAccuracy(plain(question.text), question.mode);
    assert.equal(question.keys.length, 1, `one key: ${label}`);
    const key = question.keys[0];
    if (accuracy.kind === 'fraction') {
      assert.ok(result.exact, `a fraction needs an exact value: ${label}`);
      assert.ok(/^\d+\/\d+$/.test(key), `a fraction key: ${key}`);
      assert.ok(same(parse(key), result.exact), `${label}: key ${key} should be ${num(result.exact)}`);
      if (/\//.test(key)) assert.ok(gcd(BigInt(key.split('/')[0]), BigInt(key.split('/')[1])) === 1n, `lowest terms: ${key}`);
    } else if (accuracy.kind === 'sf') {
      assert.ok(distanceFromBoundary(result.float, accuracy.digits) > 1e-6, `not near a rounding boundary: ${label}`);
      assert.equal(Number(key), roundSf(result.float, accuracy.digits), `${label}: key ${key} to ${accuracy.digits} s.f.`);
      assert.ok(!/\.\d*0$/.test(key) || accuracy.digits === 0, `no trailing zero a student would drop: ${key}`);
      assert.equal(key.replace(/^-|\./g, '').replace(/^0+/, '').length, accuracy.digits, `${key} has ${accuracy.digits} significant figures`);
    } else if (result.exact) {
      assert.ok(same(parse(key), result.exact), `${label}: key ${key} should be ${num(result.exact)} exactly`);
      assert.ok(!/\.\d*0$/.test(key), `no trailing zero: ${key}`);
    } else {
      // an "exact" standard deviation that is a short decimal
      assert.ok(Math.abs(Number(key) - result.float) < 1e-9, `${label}: key ${key} should be ${result.float}`);
    }
    for (const wanted of entry.shows ?? []) {
      const text = typeof wanted === 'string' ? wanted : String(wanted);
      assert.ok(question.solution.includes(text) || question.markscheme.join(' ').includes(text) || plain(question.block).includes(text), `${label}: the working shows ${text}`);
    }
  }
});

test('every wrong-answer value is a named slip worked out here, written to its own accuracy, and never also a right answer', () => {
  const listed = new Set();
  for (const entry of TYPED) {
    const question = findQuestion(entry.find);
    const label = plain(question.text).slice(0, 60);
    const attributes = question.wrongs.map((wrong) => wrong.attribute);
    assert.deepEqual([...attributes].sort(), Object.keys(entry.wrongs ?? {}).sort(), `the wrong values listed for: ${label}`);
    for (const [attribute, slip] of Object.entries(entry.wrongs ?? {})) {
      const result = resolve(slip());
      for (const option of attribute.split(';')) {
        const exact = result.exact ?? (Number.isInteger(result.float * 1e9) || true ? null : null);
        if (exact) assertWrittenAs(option, exact, label);
        else {
          const places = decimalPlaces(option);
          const rounded = Math.round(result.float * 10 ** places) / 10 ** places;
          assert.ok(Math.abs(Number(option) - rounded) < 1e-9, `${label}: wrong ${option} should be ${result.float} to ${places} places`);
        }
        if (!(entry.forms ?? []).includes(attribute)) {
          assert.ok(!question.keys.includes(option), `${label}: ${option} is the key`);
          assert.ok(Math.abs(num(parse(option)) - num(parse(question.keys[0]))) > 1e-9, `${label}: ${option} equals the key`);
        } else {
          // the right value in the wrong form (not simplified, or a rounded decimal where a fraction is asked): its message says so
          assert.ok(Math.abs(num(parse(option)) - num(parse(question.keys[0]))) < 0.0051, `${label}: ${option} is the key in another form`);
        }
        listed.add(option);
      }
      // the message names the slip: it is not empty and not the right value
      const message = question.wrongs.find((wrong) => wrong.attribute === attribute).message;
      assert.ok(plain(message).length > 25, `${label}: a real message for ${attribute}`);
    }
  }
  assert.ok(listed.size >= 60, `a good number of wrong values are checked (${listed.size})`);
});

// ---------- faded examples ----------
const FADED = [
  { heading: 'Now you finish it', index: 0, blanks: () => { const rows = table([0, 1, 2, 3], ['0.35', '0.35', '0.2', '0.1']); return [mul(1, '0.35'), mul(2, '0.2'), mul(3, '0.1'), expectation(rows)]; } },
  { index: 1, blanks: () => { const rows = table([0, 1, 2, 3], ['0.1', '0.3', '0.4', '0.2']); return [expectation(rows), expectation(rows, square), variance(rows), { float: sd(variance(rows)) }]; } },
  { index: 2, blanks: () => { const rows = table([2, 3, 5], ['0.3', '0.5', '0.2']); return [div(60, 2), div(60, 3), div(60, 5), expectation(rows, (g) => div(60, g))]; } },
  { index: 3, blanks: () => [sub(5, mul(2, '3.2')), mul(4, '1.6'), { float: Math.sqrt(6.4), sf: 3 }] },
  { index: 4, blanks: () => { const [a, b] = [sub(sub(1, '0.1'), add('0.3', '0.2')), null]; void a; void b; return [sub(1, add('0.1', '0.3')), sub(sub('1.9', '0.9'), 0), div(sub(sub('1.9', '0.9'), sub(1, add('0.1', '0.3'))), 1), sub(sub(1, add('0.1', '0.3')), div(sub(sub('1.9', '0.9'), sub(1, add('0.1', '0.3'))), 1))]; } },
  { index: 5, blanks: () => { const rows = table([0, 1, 2, 3, 4], ['0.1', '0.35', '0.15', '0.25', '0.15']); return [1, add('0.1', '0.35'), add('0.1', '0.35', '0.15'), 2].map((v, i) => (i === 0 || i === 3 ? R(v) : v)); } },
  { index: 6, blanks: () => [div(100, 4), { float: 5 }, sub(34, mul(5, 10))] },
];
const FADED_BLOCKS = [...SOURCE.matchAll(/<div class="worked faded"[^>]*>([\s\S]*?)<\/details>/g)].map((m) => m[1]);

test('every faded example on the page is recomputed here, blank by blank', () => {
  assert.equal(FADED_BLOCKS.length, FADED.length, 'one faded example for each of the six lessons, and one for Flip it');
  FADED.forEach((entry, i) => {
    const written = [...FADED_BLOCKS[i].matchAll(/class="blank" data-answers="([^"]*)"/g)].map((m) => m[1]);
    const expected = entry.blanks().map((value) => (typeof value === 'object' && 'n' in value ? num(value) : typeof value === 'object' ? value.float : Number(value)));
    assert.equal(written.length, expected.length, `faded example ${i + 1}: number of blanks`);
    written.forEach((answer, j) => {
      const sf = typeof entry.blanks()[j] === 'object' && entry.blanks()[j].sf;
      const want = sf ? roundSf(expected[j], sf) : expected[j];
      assert.ok(Math.abs(Number(answer) - want) < 1e-9, `faded example ${i + 1}, blank ${j + 1}: ${answer} should be ${want}`);
    });
  });
});

// ---------- worked examples and lesson numbers, recomputed ----------
test('the numbers in the lessons are right', () => {
  const text = plain(SOURCE);
  const has = (value) => assert.ok(text.includes(String(value)), `the page shows ${value}`);
  // lesson 1
  assert.ok(same(add(mul(0, 60), mul(1, 30), mul(5, 10)), 80));
  assert.ok(same(add(mul(0, '0.6'), mul(1, '0.3'), mul(5, '0.1')), '0.8'));
  const game = table([0, 1, 3, 10], ['0.5', '0.3', '0.15', '0.05']);
  assert.ok(same(expectation(game), '1.25'));
  assert.ok(num(sub(expectation(game), '1.5')) < 0, 'not fair: the mean prize is below the cost');
  // lesson 2
  const lesson2 = table([1, 3, 4, 6], ['0.2', '0.3', '0.4', '0.1']);
  assert.deepEqual([1, 3, 4, 6].map((x) => num(sub(x, '3.3'))), [-2.3, -0.3, 0.7, 2.7].map((v) => Math.round(v * 10) / 10));
  assert.ok(same(variance(lesson2), '2.01') && same(expectation(lesson2, square), '12.9') && same(square('3.3'), '10.89'));
  assert.equal(roundSf(sd('2.01'), 3), 1.42);
  const bernoulli = table([0, 4], ['0.5', '0.5']);
  assert.ok(same(expectation(bernoulli), 2) && same(variance(bernoulli), 4));
  // lesson 3
  assert.ok(same(expectation(table([2, 5], ['0.5', '0.5']), (x) => div(20, x)), 7) && same(expectation(table([2, 5], ['0.5', '0.5'])), '3.5') && roundSf(num(div(20, '3.5')), 3) === 5.71);
  const people = table([2, 3, 4, 5], ['0.2', '0.3', '0.4', '0.1']);
  const handshakes = (x) => div(mul(x, sub(x, 1)), 2);
  assert.ok(same(expectation(people, handshakes), '4.5') && same(expectation(people), '3.4') && same(handshakes('3.4'), '4.08'));
  // lesson 4
  const taxi = table([1, 2, 4], ['0.4', '0.4', '0.2']);
  assert.ok(same(expectation(taxi), 2) && same(expectation(taxi, square), '5.2') && same(variance(taxi), '1.2'));
  const stall = table([2, 3, 4, 6], ['0.2', '0.3', '0.4', '0.1']);
  const profit = table(stall.map((row) => sub(mul(3, row.x), 5)), ['0.2', '0.3', '0.4', '0.1']);
  assert.ok(same(expectation(stall), '3.5') && same(variance(stall), '1.25') && same(expectation(profit), '5.5') && same(variance(profit), '11.25'));
  assert.ok(same(expectation(profit, square), '41.5') && roundSf(sd('11.25'), 3) === 3.35);
  assert.deepEqual(profit.map((row) => num(row.x)), [1, 4, 7, 13]);
  // lesson 5 worked: two unknowns, then an unknown value
  const unknowns = table([1, 2, 3, 4], ['0.15', '0.3', '0.45', '0.1']);
  assert.ok(same(expectation(unknowns), '2.5'));
  assert.ok(same(expectation(table([2, 5, 14], ['0.3', '0.5', '0.2'])), '5.9'));
  assert.ok(same(expectation(table([0, 1, 2], ['0.4', '0.3', '0.3'])), '0.9'));
  // lesson 6
  const six = table([1, 2, 3, 4, 5], ['0.3', '0.25', '0.15', '0.2', '0.1']);
  assert.ok(same(median(six), 2) && same(expectation(six), '2.55'));
  assert.ok(same(median(table([1, 2, 3, 4], ['0.2', '0.3', '0.3', '0.2'])), '2.5'));
  assert.ok(same(median(table([0, 1, 2, 3, 4], ['0.1', '0.35', '0.15', '0.25', '0.15'])), 2));
  assert.ok(same(median(table([1, 2, 3, 4, 5], ['0.1', '0.15', '0.2', '0.3', '0.25'])), 4));
  assert.ok(same(expectation(table([1, 2, 3], ['0.7', '0.2', '0.1'])), '1.4'));
  // flip it
  const flip = table([1, 2, 3], ['0.2', '0.4', '0.4']);
  assert.ok(same(expectation(flip), '2.2') && same(variance(flip), '0.56') && same(expectation(flip, square), '5.4'));
  assert.ok(same(mul(9, 4), 36) && same(add(mul(3, 5), 3), 18));
  assert.ok(same(add(mul(5, 10), -16), 34));
  // the spot-the-mistake working
  assert.ok(same(expectation(table([1, 2, 4], ['0.5', '0.3', '0.2'])), '1.9') && roundSf(num(div('1.9', 3)), 2) === 0.63);
  assert.ok(same(sub('6.4', 4), '2.4') && same(mul(9, '1.5'), '13.5') && same(add(mul(3, '1.5'), 2), '6.5'));
  assert.ok(same(expectation(table([1, 5], ['0.5', '0.5']), (x) => div(1, x)), '0.6') && same(expectation(table([1, 5], ['0.5', '0.5'])), 3));
  assert.ok(same(mul(4, square('1.2')), '5.76') && same(mul(2, '1.2'), '2.4'));
  const twoTables = [table([4, 5, 6], ['0.25', '0.5', '0.25']), table([2, 5, 8], ['0.25', '0.5', '0.25'])];
  assert.deepEqual(twoTables.map((rows) => num(variance(rows))), [0.5, 4.5]);
  // the mixed-review question on two tables, the figure captions, and the Why it works expansion
  [1.25, 4.08, 0.4, 2.4].forEach(has);
});

// ---------- exam questions ----------
test('each exam part is worth its marks, its mark scheme has one line per mark, and the last line names the key', () => {
  const parts = QUESTIONS.filter((question) => question.marks > 0);
  assert.equal(parts.length, 12, 'twelve exam parts in four questions');
  assert.equal(parts.reduce((total, question) => total + question.marks, 0), 10 + 7 + 6 + 4, 'marks add up to the headings (10, 7, 6 and 4)');
  for (const question of parts) {
    const label = plain(question.text).slice(0, 60);
    assert.equal(question.markscheme.length, question.marks, `one line per mark: ${label}`);
    assert.match(question.markscheme.at(-1), /^[AB]1/, `the last mark is an A1 or B1: ${label}`);
    if (question.keys.length) assert.ok(question.markscheme.at(-1).includes(question.keys[0].replace('-', '')), `the last mark names the key ${question.keys[0]}: ${question.markscheme.at(-1)}`);
  }
  // question 1(a): the equations really give p = 0.2 and q = 0.4
  const [p, q] = [R('0.2'), R('0.4')];
  assert.ok(same(add('0.1', p, q, '0.3'), 1) && same(add('0.1', mul(2, p), mul(3, q), mul(4, '0.3')), '2.9'));
  // question 2(a): the pairs with larger score 2 are (1,2), (2,1), (2,2)
  assert.equal(larger(4)[1].n, 3n);
  assert.deepEqual(larger(4).map((f) => `${f.n}/${f.d}`), ['1/16', '3/16', '5/16', '7/16']);
});

// ---------- the page keeps the book's rules for words and structure ----------
test('the page has the six lessons of the sheet, in order, AQA marked on lesson 6, and the rules for words', () => {
  const headings = [...RAW.matchAll(/<h2>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.deepEqual(headings.filter((h) => /^\d+\.\s/.test(h)), [
    '1. The mean of a random variable: the long-run average',
    '2. Variance and standard deviation',
    '3. Functions of X: E(g(X))',
    '4. Coding: aX + b',
    '5. Working backwards to unknown probabilities',
    '6. Mode and median of a distribution [AQA]',
  ]);
  assert.ok(headings.includes('Where this is used at university') && headings.some((h) => /^Flip it/.test(h)));
  const lesson6 = RAW.slice(RAW.indexOf('<h2>6. Mode and median'), RAW.indexOf('<h2>Check your knowledge: mode and median'));
  assert.match(lesson6, /The other boards can skip it/);
  const university = /Where this is used at university<\/h2>\s*<p>([^<]*)<\/p>/.exec(RAW)[1];
  const words = university.trim().split(/\s+/).length;
  assert.ok(words >= 40 && words <= 80, `the university paragraph is 40 to 80 words (${words})`);
  assert.doesNotMatch(university, /<a |university of|college/i, 'no institution and no link');
  assert.doesNotMatch(RAW, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  assert.doesNotMatch(RAW, /\b(top and bottom|accept H)/i);
  assert.doesNotMatch(RAW, /\bq\b\s*=\s*1\s*-\s*p/, 'q is not used for 1 - p');
  assert.ok(!/Var\(X\)\s*=\s*\(?\s*E\(X\)\s*\)?\^2\b/.test(RAW));
  // forward links: Poisson is a link, the four later topics are named and not linked
  assert.match(RAW, /<a href="poisson\.html">The Poisson distribution<\/a>/);
  for (const later of ['geometric', 'discrete-uniform-binomial', 'linear-combinations', 'continuous-mean-variance']) assert.ok(!RAW.includes(`${later}.html`), `${later} is not linked`);
  // every term used in teaching text is in the glossary and none sits inside a question or a details block
  const termIds = [...RAW.matchAll(/\{term:([a-z0-9-]+)/g)].map((m) => m[1]);
  assert.ok(termIds.length > 0 && termIds.every((id) => GLOSSARY_ENTRIES.some((entry) => entry.id === id)));
  const inQuestions = [...RAW.matchAll(/<div class="q"[\s\S]*?(?=<div class="(?:worked|key|q)[" ]|<\/section>)/g)].some((m) => m[0].includes('{term:'));
  assert.equal(inQuestions, false, 'no {term:} inside a question');
});

test('the topic extras: words are the glossary ids in order, the boards line names exactly the boards, and the buildsOn phrases are the needs', () => {
  const topic = TOPICS.find((t) => t.id === 'expectation-variance');
  assert.deepEqual(TOPIC_EXTRAS.words, GLOSSARY_ENTRIES.map((entry) => entry.id));
  assert.deepEqual(TOPIC_EXTRAS.words, ['expectation', 'variance-of-a-random-variable', 'standard-deviation-of-a-random-variable', 'linear-coding', 'mode-of-a-distribution', 'median-of-a-distribution']);
  assert.deepEqual(Object.keys(TOPIC_EXTRAS.facts.buildsOn).sort(), [...topic.needs].sort());
  assert.deepEqual(topic.boards, ['aqa', 'edexcel-fs1', 'ocr', 'mei-minor']);
  const line = TOPIC_EXTRAS.facts.examBoards;
  assert.ok(/AQA/.test(line) && /Edexcel[^.;]*Further Statistics 1/.test(line) && /OCR A/.test(line) && /MEI[^.;]*minor/.test(line));
  assert.ok(/Lesson 6[^.]*AQA only/.test(line), 'lesson 6 is said to be AQA only');
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(entry.def && entry.example && entry.strand === 'fs-discrete', entry.id);
    assert.ok(!/\bjust\b/i.test(JSON.stringify(entry)));
  }
});

// ---------- the figures ----------
test('the figures are drawn from the lesson tables, with the right mean marked, and their descriptions list every bar', () => {
  const bars = (svg) => [...svg.matchAll(/data-x="([-\d.]+)" data-p="([-\d.]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const meanMark = (svg) => Number(/data-mark="([-\d.]+)"/.exec(svg)[1]);
  const meanOf = (pairs) => num(add(...pairs.map(([x, p]) => mul(x, p))));
  const varianceOf = (pairs) => num(sub(add(...pairs.map(([x, p]) => mul(x * x, p))), square(meanOf(pairs))));
  assert.deepEqual(Object.keys(FIGURES).sort(), ['expectation-variance-balance', 'expectation-variance-close', 'expectation-variance-far', 'expectation-variance-fares', 'expectation-variance-miles', 'expectation-variance-three-averages']);
  const averages = FIGURES['expectation-variance-three-averages']();
  assert.deepEqual(bars(averages), [[1, 0.3], [2, 0.25], [3, 0.15], [4, 0.2], [5, 0.1]]);
  assert.deepEqual(numberDataOf(averages, 'mark'), [1, 2, meanOf(bars(averages))], 'the mode, the median and the mean');
  const balance = FIGURES['expectation-variance-balance']();
  assert.deepEqual(bars(balance), [[0, 0.5], [1, 0.3], [3, 0.15], [10, 0.05]]);
  assert.equal(meanMark(balance), meanOf(bars(balance)));
  const close = FIGURES['expectation-variance-close']();
  const far = FIGURES['expectation-variance-far']();
  for (const svg of [close, far]) {
    assert.equal(meanMark(svg), 3);
    assert.equal(meanOf(bars(svg)), 3);
  }
  assert.equal(Number(varianceOf(bars(close)).toFixed(6)), 0.4);
  assert.equal(Number(varianceOf(bars(far)).toFixed(6)), 2.4);
  // the descriptions and titles do not say a quiz answer (they are lesson figures), and they list the bars
  for (const [id, draw] of Object.entries(FIGURES)) {
    const svg = draw();
    assert.match(svg, /<title[^>]*>[^<]+<\/title>/, id);
    const description = /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
    for (const [x, p] of bars(svg).filter(([, probability]) => probability > 0)) assert.ok(['X', 'Y'].some((letter) => description.includes(`P(${letter} = ${x}) is ${p}`)), `${id}: the description lists the probability of ${x}`);
  }
  // each figure appears in the page, and each is used
  for (const id of Object.keys(FIGURES)) assert.ok(RAW.includes(`{fig:${id}}`), `${id} is on the page`);
});

test('every ladder says what to do and with what, and prints no evaluated number or set-up equation with a value in it', () => {
  const ladders = [...RAW.matchAll(/<ol class="ladder">([\s\S]*?)<\/ol>/g)].map((match) => match[1]);
  assert.ok(ladders.length >= 10, 'the page has ladders');
  for (const ladder of ladders) {
    assert.doesNotMatch(ladder, /\d\s*[*/^+-]\s*\d[^}]*=\s*-?\d/, `a ladder prints a sum worked out: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /(?<!G\(1)[)!]\s*=\s*-?\d+(?:\.\d+)?(?=\s*[},]|\.(?!\d))/, `a ladder prints the value of a function or factorial: ${ladder.slice(0, 90)}`);
    assert.doesNotMatch(ladder, /\b[a-z]\s*[+*-]\s*[a-z0-9.]+\s*=\s*-?\d/, `a ladder prints an equation with its value in it: ${ladder.slice(0, 90)}`);
  }
});

test('the fares of lesson 3 are the miles, doubled and 3 more, with the same probabilities', () => {
  const [miles, fares] = ['miles', 'fares'].map((name) => FIGURES[`expectation-variance-${name}`]());
  assert.deepEqual(barsOf(miles), [[1, 0.4], [2, 0.4], [4, 0.2]]);
  assert.deepEqual(barsOf(fares), barsOf(miles).map(([x, probability]) => [2 * x + 3, probability]));
  assert.deepEqual([numberDataOf(miles, 'mark'), numberDataOf(fares, 'mark')], [[2], [7]]);
});
