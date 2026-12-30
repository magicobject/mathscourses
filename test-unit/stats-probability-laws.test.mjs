// Checks for the Statistics "Exclusive and independent events" page (src/pages/courses/a-level-statistics/probability-laws.html)
// that a general test cannot make:
//  - every answer key, wrong-answer value and faded-example blank is worked out again HERE, in exact fractions (this
//    file's own rational numbers, no shared code with the page), from the data each question gives;
//  - every typed question says how to give its answer (an exact decimal, a fraction in its simplest form, or a whole
//    number); a "simplest form" key is in its simplest form and has a not-simplest-form wrong answer;
//  - no two typed questions share an answer, every wrong-answer value is the slip its message names and is not marked
//    right, and every sum, product and fraction the page writes out with "=" adds up;
//  - the card sets, the dice events and the figures are worked out from their definitions, and the two-way tables from
//    the practice data set are counted again from the CSV.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES } from '../src/book/stats/figures/probability-laws.mjs';
import { isInPushIt } from './support/further-push-it.mjs';
import { readStatsPage } from './support/stats-page-source.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = readStatsPage(join(ROOT, 'src', 'pages', 'courses', 'a-level-statistics', 'probability-laws.html'));

// ---------- this file's own exact rational numbers ----------

const gcd = (a, b) => { let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b]; while (y) [x, y] = [y, x % y]; return x; };
class Q {
  constructor(num, den = 1n) {
    if (den === 0n) throw new Error('division by zero');
    const sign = den < 0n ? -1n : 1n;
    const g = gcd(num, den) || 1n;
    this.n = (sign * num) / g;
    this.d = (sign * den) / g;
  }
  plus(o) { const b = q(o); return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
  minus(o) { const b = q(o); return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
  times(o) { const b = q(o); return new Q(this.n * b.n, this.d * b.d); }
  over(o) { const b = q(o); return new Q(this.n * b.d, this.d * b.n); }
  pow(k) { let out = new Q(1n); for (let i = 0; i < k; i += 1) out = out.times(this); return out; }
  equals(o) { const b = q(o); return this.n === b.n && this.d === b.d; }
  toNumber() { return Number(this.n) / Number(this.d); }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
}
/** An exact rational from a number written in decimal ("0.35"), a fraction ("3/8"), a whole number or another Q. */
function q(value, den) {
  if (value instanceof Q) return value;
  if (den !== undefined) return new Q(BigInt(value), BigInt(den));
  const text = String(value).trim();
  const fraction = /^(-?\d+)\/(\d+)$/.exec(text);
  if (fraction) return new Q(BigInt(fraction[1]), BigInt(fraction[2]));
  const decimal = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text);
  if (!decimal) throw new Error(`not a number: ${text}`);
  const places = decimal[3]?.length ?? 0;
  const digits = BigInt(`${decimal[2]}${decimal[3] ?? ''}`);
  return new Q(decimal[1] ? -digits : digits, 10n ** BigInt(places));
}
const one = q(1);
/** The sum of several exact values. */
const sum = (...values) => values.reduce((total, value) => total.plus(value), q(0));

test('the rational numbers here are exact', () => {
  assert.ok(q('0.1').plus('0.2').equals('0.3'));
  assert.ok(q('0.12').over('0.15').equals('0.8'));
  assert.equal(q(6, 360).toString(), '1/60');
  assert.ok(q('0.45').over('0.75').equals('3/5'));
});

// ---------- reading the page ----------

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-', nbsp: ' ', rsquo: "'", ldquo: '"', rdquo: '"', eacute: 'e', hellip: '...' };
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

// ---------- the data the questions are built on ----------

/** The cards 1 to n that pass a test. */
const cards = (n, isIn) => Array.from({ length: n }, (_, i) => i + 1).filter(isIn);
/** P(A or B) for one card picked at random from 1 to n, by listing the cards. */
const unionOfCards = (n, isA, isB) => q(cards(n, (c) => isA(c) || isB(c)).length, n);

/** Each month of the practice data set as an object, with numbers as numbers and an empty cell as null. */
function dataSetRows() {
  const [header, ...lines] = readFileSync(join(ROOT, 'src', 'book', 'stats', 'data-set', 'met-office-stations-v1.csv'), 'utf8').trim().split(/\r?\n/);
  const names = header.split(',');
  return lines.map((line) => Object.fromEntries(line.split(',').map((cell, i) => [names[i], cell === '' ? null : (/^-?\d+(\.\d+)?$/.test(cell) ? Number(cell) : cell)])));
}
/** The two-way table [[both, first only], [second only, neither]] for one station, counted from the CSV. */
function twoWayFromData(station, isFirst, isSecond) {
  const months = dataSetRows().filter((row) => row.station === station);
  const count = (first, second) => months.filter((row) => isFirst(row) === first && isSecond(row) === second).length;
  return { total: months.length, cells: [[count(true, true), count(true, false)], [count(false, true), count(false, false)]] };
}
const oxford = () => twoWayFromData('Oxford', (row) => row.airfrost_days >= 1, (row) => row.sun_hours > 100);
const lerwick = () => twoWayFromData('Lerwick', (row) => row.rain_mm > 100, (row) => row.sun_hours > 150);

// ---------- every typed question, worked out again ----------
// find: a piece of the question text that only it has. value: the exact answer. wrongs: each wrong-answer value on the
// page, and the slip it comes from.
const P = (x) => q(x);
const TYPED = [
  // warm-up and recap
  { find: 'fair 12-sided dice', value: () => q(cards(12, (c) => 12 % c === 0).length, 12), wrongs: { '6/12': () => q(6, 12), '5/12': () => q(cards(12, (c) => 12 % c === 0 && c !== 1).length, 12), '4/12': () => q(cards(12, (c) => 12 % c === 0 && c !== 1 && c !== 12).length, 12) } },
  { find: 'lands on green with probability 0.4', value: () => P('0.4').times('0.4'), wrongs: { 0.8: () => P('0.4').plus('0.4') } },
  { find: '27 play chess', value: () => q(60).minus(sum(q(27).minus(7), 7, q(19).minus(7))), wrongs: { 14: () => q(60 - 27 - 19) } },
  { find: 'Work out {m:0.65*0.4}', value: () => P('0.65').times('0.4'), wrongs: { 2.6: () => P('6.5').times('0.4') } },
  { find: 'frac(5, 12)+frac(1, 4)', value: () => q(5, 12).plus(q(1, 4)), wrongs: { '8/12': () => q(8, 12), '6/16': () => q(5 + 1, 12 + 4), '3/8': () => q(6, 16) } },
  // lesson 1
  { find: "Find {m:P(B')}. Give", value: () => P('0.18').plus('0.35'), wrongs: { 0.47: () => P('0.07').plus('0.4'), 0.6: () => one.minus('0.4') } },
  { find: '{m:P(E)=0.52}', value: () => P('0.52').minus('0.14'), wrongs: { 0.66: () => P('0.52').plus('0.14') } },
  { find: 'from 30 cards numbered 1 to 30', value: () => unionOfCards(30, (c) => c % 5 === 0, (c) => c > 22), wrongs: { '12/30': () => q(12, 30), '6/15': () => q(12, 30), '14/30': () => q(6 + 8, 30), '7/15': () => q(14, 30), '2/30': () => q(cards(30, (c) => c % 5 === 0 && c > 22).length, 30), '1/15': () => q(2, 30) } },
  { find: '{m:P(A union B)=0.64}', value: () => one.minus('0.64'), wrongs: { 0.64: () => P('0.64') } },
  // lesson 2
  { find: '{m:P(B)=0.36}', value: () => sum('0.5', '0.36').minus('0.18'), wrongs: { 0.86: () => sum('0.5', '0.36'), 1.04: () => sum('0.5', '0.36', '0.18') } },
  { find: '{m:P(B)=0.42}', value: () => sum('0.7', '0.42').minus('0.85'), wrongs: { 1.12: () => sum('0.7', '0.42'), 0.15: () => P('0.85').minus('0.7') } },
  { find: 'school fair', value: () => sum('0.34', '0.15').minus('0.06'), wrongs: { 0.49: () => sum('0.34', '0.15'), 0.37: () => sum('0.34', '0.15').minus('0.12') } },
  { find: '{m:P(A union B)=0.81}', value: () => P('0.81').minus('0.47').plus('0.2'), wrongs: { 0.34: () => P('0.81').minus('0.47'), 0.14: () => P('0.81').minus('0.47').minus('0.2') } },
  { find: 'Sam works out', value: () => sum('0.24', '0.17', '0.32'), wrongs: { 0.9: () => sum('0.24', '0.17').plus(sum('0.17', '0.32')), 0.56: () => sum('0.24', '0.32') } },
  { find: 'visitors to a museum', value: () => q(37 + 29 - 14, 72), wrongs: { '52/72': () => q(52, 72), '26/36': () => q(52, 72), '66/72': () => q(37 + 29, 72), '11/12': () => q(66, 72) } },
  // lesson 3
  { find: '{m:P(B)=0.46}', value: () => sum('0.31', '0.46'), wrongs: { 0.1426: () => P('0.31').times('0.46') } },
  { find: '{m:P(C)=0.13}', value: () => one.minus(sum('0.2', '0.35', '0.13')), wrongs: { 0.68: () => sum('0.2', '0.35', '0.13') } },
  { find: '{m:P(A union B)=0.61}', value: () => P('0.61').minus('0.26'), wrongs: { 0.87: () => sum('0.61', '0.26') } },
  { find: 'class of 28 students', value: () => q(28 - 9 - 12, 28), wrongs: { '7/28': () => q(7, 28), '3/4': () => q(21, 28), '21/28': () => q(9 + 12, 28) } },
  // lesson 4
  { find: '{m:P(A)=0.35} and {m:P(B)=0.6}', value: () => P('0.35').times('0.6'), wrongs: { 0.95: () => sum('0.35', '0.6') } },
  { find: '{m:P(B)=0.24}', value: () => sum('0.5', '0.24').minus(P('0.5').times('0.24')), wrongs: { 0.74: () => sum('0.5', '0.24'), 0.12: () => P('0.5').times('0.24') } },
  { find: '{m:P(A intersect B)=0.36}', value: () => P('0.36').over('0.8'), wrongs: { 0.288: () => P('0.36').times('0.8'), 0.44: () => P('0.8').minus('0.36') } },
  { find: '{m:P(A)=0.25} and {m:P(B)=0.6}', value: () => one.minus('0.25').times(one.minus('0.6')), wrongs: { 0.15: () => P('0.25').times('0.6'), 0.85: () => one.minus(P('0.25').times('0.6')) } },
  // lesson 5
  { find: 'Find {m:P(L intersect T)}', value: () => q(6, 160), wrongs: { '6/160': () => q(6, 160), '1/32': () => q(20, 160).times(q(40, 160)), '5/160': () => q(1, 32) } },
  { find: 'group of 250 people', value: () => q(100, 250).times(q(75, 250)).times(250), wrongs: { 175: () => q(100 + 75), 0.12: () => q(100, 250).times(q(75, 250)) } },
  { find: 'Find {m:P(R intersect U)}', value: () => q(lerwick().cells[0][0], lerwick().total), wrongs: { '6/360': () => q(6, 360), '3/180': () => q(6, 360), '2/120': () => q(6, 360), '6/177': () => q(lerwick().cells[0][0], lerwick().cells[0][0] + lerwick().cells[0][1]), '2/59': () => q(6, 177) } },
  // lesson 6
  { find: 'fits its cap', value: () => P('0.95').times('0.92'), wrongs: { 0.004: () => P('0.05').times('0.08'), 1.87: () => sum('0.95', '0.92') } },
  { find: 'biased coin, which lands heads', value: () => q(1, 6).times(one.minus('0.3')).plus(q(5, 6).times('0.3')), wrongs: { '22/60': () => q(22, 60), '1/20': () => q(1, 6).times('0.3'), '3/60': () => q(3, 60), '7/60': () => q(1, 6).times('0.7') } },
  { find: 'picks a digit from 0 to 9', value: () => one.minus(q(9, 10).pow(3)), wrongs: { 0.729: () => q(9, 10).pow(3), 0.3: () => sum(q(1, 10), q(1, 10), q(1, 10)), 0.001: () => q(1, 10).pow(3) } },
  { find: '{m:P(A)=0.2} and {m:P(B)=0.65}', value: () => P('0.2').times('0.35').plus(P('0.8').times('0.65')), wrongs: { 0.13: () => P('0.2').times('0.65'), 0.72: () => sum('0.2', '0.65').minus(P('0.2').times('0.65')) } },
  { find: '4 green and 6 yellow', value: () => q(4, 10).times(q(6, 10)).times(2), wrongs: { '48/100': () => q(48, 100), '24/50': () => q(24, 50), '24/100': () => q(4, 10).times(q(6, 10)), '6/25': () => q(24, 100) } },
  // lesson 7
  { find: 'faulty items in a box', value: () => one.minus('0.58').minus('0.27'), wrongs: { 0.1: () => P('0.1'), 0.85: () => sum('0.58', '0.27') } },
  { find: 'letters delivered', value: () => P('0.2').times('0.2'), wrongs: { 0.4: () => sum('0.2', '0.2') } },
  { find: 'finish a puzzle', value: () => one.minus('0.18').minus('0.49'), wrongs: { 0.67: () => sum('0.18', '0.49') } },
  { find: 'delivery van', value: () => P('0.65').times('0.35').times(2), wrongs: { 0.2275: () => P('0.65').times('0.35'), 0.4225: () => P('0.65').pow(2) } },
  // flip it: p solves 0.25 + p - 0.25p = 0.7
  { find: '{m:P(A)=0.45} and {m:P(A union B)=0.78}', value: () => P('0.78').minus('0.45').over(one.minus('0.45')), wrongs: { 0.33: () => P('0.78').minus('0.45') } },
  { find: "{m:P(A intersect B')=0.11}", value: () => P('0.11').over(one.minus('0.8')), wrongs: { 0.1375: () => P('0.11').over('0.8'), 0.022: () => P('0.11').times(one.minus('0.8')) } },
  { find: 'marked {m:y}', value: () => one.minus(sum('0.15', '0.25', '0.32')), wrongs: { 0.72: () => sum('0.15', '0.25', '0.32') } },
  { find: 'twice as likely as {m:B}', value: () => P('0.69').over(3), wrongs: { 0.345: () => P('0.69').over(2), 0.46: () => P('0.69').over(3).times(2) } },
  { find: 'independent and equally likely', value: () => sum('0.3', '0.3').minus('0.09'), wrongs: { 0.6: () => sum('0.3', '0.3'), 0.045: () => P('0.09').over(2) } },
  // mixed review
  { find: '{m:P(A union B)=0.62}', value: () => P('0.42').minus(sum('0.42', '0.33').minus('0.62')), wrongs: { 0.13: () => sum('0.42', '0.33').minus('0.62'), 0.58: () => one.minus('0.42') } },
  { find: 'fair 8-sided dice', value: () => one.minus(q(6, 8).pow(2)), wrongs: { '28/64': () => q(64 - 36, 64), '1/2': () => q(2, 8).plus(q(2, 8)), '4/8': () => q(1, 2), '32/64': () => q(1, 2), '1/16': () => q(2, 8).pow(2), '4/64': () => q(1, 16) } },
  { find: "{m:P(B')=0.35}", value: () => P('0.9').times(one.minus('0.35')), wrongs: { 0.315: () => P('0.9').times('0.35') } },
  { find: '{m:P(A)=0.15} and {m:P(B)=0.3}', value: () => one.minus('0.15').times(one.minus('0.3')), wrongs: { 0.045: () => P('0.15').times('0.3'), 0.55: () => one.minus('0.15').minus('0.3') } },
  { find: '40 cards numbered 1 to 40', value: () => q(cards(40, (c) => c % 6 === 0 && c <= 30).length, 40), wrongs: { '5/40': () => q(5, 40), '6/40': () => q(cards(40, (c) => c % 6 === 0).length, 40), '3/20': () => q(6, 40), '1/40': () => q(cards(40, (c) => c % 6 === 0 && c > 30).length, 40) } },
  { find: 'red, blue, green or white', value: () => one.minus('0.2').minus('0.32').over(4), wrongs: { 0.16: () => one.minus('0.2').minus('0.32').over(3), 0.36: () => one.minus('0.2').minus('0.32').over(4).times(3) } },
  // exam style
  { find: '[2 marks] Find {m:P(A intersect B)}', value: () => sum('0.4', '0.35').minus('0.61'), wrongs: { 0.75: () => sum('0.4', '0.35') } },
  { find: "Find {m:P(A union B')}", value: () => one.minus(P('0.35').minus('0.14')), wrongs: { 0.21: () => P('0.35').minus('0.14'), 1.05: () => P('0.4').plus(one.minus('0.35')) } },
  { find: 'Find {m:P(M union N)}', value: () => q(90 + 100 - 56, 200), wrongs: { 0.95: () => q(190, 200) } },
  { find: 'fails exactly one', value: () => P('0.92').times('0.15').plus(P('0.08').times('0.85')), wrongs: { 0.138: () => P('0.92').times('0.15'), 0.012: () => P('0.08').times('0.15') } },
  { find: 'fails at least one', value: () => one.minus(P('0.92').times('0.85')), wrongs: { 0.782: () => P('0.92').times('0.85'), 0.23: () => sum('0.08', '0.15') } },
  { find: 'mutually exclusive and {m:P(A union B)=0.76}', value: () => P('0.76').minus('0.3'), wrongs: { 1.06: () => sum('0.76', '0.3') } },
  { find: 'independent and {m:P(A union B)=0.825}', value: () => P('0.825').minus('0.3').over(one.minus('0.3')), wrongs: { 0.525: () => P('0.825').minus('0.3') } },
];

/** How a question says its answer must be written. */
function statedForm(questionText) {
  if (/as an exact decimal/.test(questionText)) return 'decimal';
  if (/as a fraction in its simplest form/.test(questionText)) return 'simplest';
  if (/as a whole number/.test(questionText)) return 'whole';
  return 'none';
}

// the optional "Push it!" questions have their own table, in stats-push-it.test.mjs: the table here is for the taught questions
const taught = typed.filter((question) => !isInPushIt(SOURCE, question.block));
test('every typed question is in the table here, once', () => {
  const found = TYPED.map((entry) => findQuestion(entry.find, taught));
  assert.equal(new Set(found).size, TYPED.length);
  assert.deepEqual(taught.filter((question) => !found.includes(question)).map((question) => plain(question.text).slice(0, 70)), []);
});

test('every key is the exact answer, written in the form its question asks for', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const truth = entry.value();
    const form = statedForm(question.text);
    const key = question.keys[0];
    if (question.keys.length !== 1) problems.push(`${entry.find}: ${question.keys.length} keys`);
    if (form === 'none') problems.push(`${entry.find}: the question does not say how to give the answer`);
    if (!q(key).equals(truth)) problems.push(`${entry.find}: key ${key}, but the answer is ${truth}`);
    if (form === 'simplest') {
      if (question.mode !== 'exact') problems.push(`${entry.find}: a simplest-form question must use data-mode="exact"`);
      if (key !== truth.toString()) problems.push(`${entry.find}: key ${key} is not in its simplest form (${truth})`);
      const notSimplest = question.wrongs.some((wrong) => /\//.test(wrong.value) && q(wrong.value).equals(truth) && wrong.value !== key);
      if (!notSimplest) problems.push(`${entry.find}: no wrong answer for the right value not in its simplest form`);
    } else {
      if (question.mode !== 'value') problems.push(`${entry.find}: mode ${question.mode}`);
      if (!/^\d+(\.\d+)?$/.test(key)) problems.push(`${entry.find}: key ${key} is not a plain number`);
      if (form === 'whole' && truth.d !== 1n) problems.push(`${entry.find}: a whole-number question with answer ${truth}`);
      if (form === 'decimal' && !/^(2|5)*$/.test(primeFactorsOf(truth.d))) problems.push(`${entry.find}: ${truth} is not an exact decimal`);
    }
    if (!/Type the number only|fraction in its simplest form|as a whole number/.test(question.text)) problems.push(`${entry.find}: does not say to type the number only`);
  }
  assert.deepEqual(problems, []);
});
/** The prime factors of a whole number, as a string of digits ("225" for 2 x 2 x 5), to see whether 1/d is a finite decimal. */
function primeFactorsOf(whole) {
  let rest = whole;
  let out = '';
  for (let p = 2n; p * p <= rest; p += 1n) while (rest % p === 0n) { out += String(p); rest /= p; }
  if (rest > 1n) out += String(rest);
  return out.replace(/^1$/, '');
}

test('no two typed questions share an answer (questions on one idea need different answers)', () => {
  const seen = new Map();
  for (const entry of TYPED) {
    const value = entry.value().toString();
    seen.set(value, [...(seen.get(value) ?? []), entry.find]);
  }
  assert.deepEqual([...seen].filter(([, finds]) => finds.length > 1), []);
});

test('every wrong-answer value is the named slip, worked out here, is not right, and has a real message', () => {
  const problems = [];
  for (const entry of TYPED) {
    const question = findQuestion(entry.find, typed);
    const onPage = question.wrongs.map((wrong) => wrong.value).sort();
    const inTable = Object.keys(entry.wrongs).sort();
    if (onPage.join('|') !== inTable.join('|')) problems.push(`${entry.find}: wrong values on the page ${onPage.join(', ')} but in the table ${inTable.join(', ')}`);
    for (const wrong of question.wrongs) {
      const slip = entry.wrongs[wrong.value];
      if (!slip) continue;
      if (!q(wrong.value).equals(slip())) problems.push(`${entry.find}: wrong value ${wrong.value} is not the slip ${slip()}`);
      if (matches(wrong.value, question.keys, question.mode)) problems.push(`${entry.find}: wrong value ${wrong.value} is accepted as right`);
      if (plain(wrong.message).length <= 15) problems.push(`${entry.find}: the message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(problems, []);
});

test('every key is accepted by the checker, and a decimal key refuses a different decimal', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  const key = findQuestion('fits its cap', typed).keys;
  assert.ok(matches('0.874', key, 'value'));
  assert.ok(!matches('0.87', key, 'value'));
  // a simplest-form key refuses the same value written another way
  const fraction = findQuestion('visitors to a museum', typed).keys;
  assert.ok(matches('13/18', fraction, 'exact'));
  assert.ok(!matches('52/72', fraction, 'exact'));
});

// ---------- every "=" the page writes out with numbers on both sides ----------

/** A side made only of numbers, + - * ^, brackets and frac(a, b), as an exact value; otherwise null. */
function numericValue(side) {
  const text = side.trim();
  if (!/^[\d.+\-*^(), frac]+$/.test(text) || /[a-z]/.test(text.replace(/frac\(/g, '('))) return null;
  const tokens = text.replace(/frac\(/g, 'F(').match(/\d+(?:\.\d+)?|[-+*^(),F]/g);
  if (!tokens || tokens.join('') !== text.replace(/frac\(/g, 'F(').replace(/\s+/g, '')) return null;
  let at = 0;
  const peek = () => tokens[at];
  const expression = () => { let value = term(); while (peek() === '+' || peek() === '-') { const op = tokens[at++]; const right = term(); value = op === '+' ? value.plus(right) : value.minus(right); } return value; };
  const term = () => { let value = power(); while (peek() === '*') { at += 1; value = value.times(power()); } return value; };
  const power = () => { const base = atom(); if (peek() === '^') { at += 1; const exponent = atom(); return base.pow(Number(exponent.toString())); } return base; };
  const atom = () => {
    const token = tokens[at++];
    if (token === '(') { const value = expression(); at += 1; return value; }
    if (token === 'F') { at += 1; const top = expression(); at += 1; const bottom = expression(); at += 1; return top.over(bottom); }
    if (token === '-') return q(0).minus(atom());
    return q(token);
  };
  const value = expression();
  return at === tokens.length ? value : null;
}

test('the number check here reads sums, products, powers and fractions', () => {
  assert.ok(numericValue('0.45+0.3-0.12').equals('0.63'));
  assert.ok(numericValue('frac(5, 20)+frac(6, 20)-frac(2, 20)').equals(q(9, 20)));
  assert.ok(numericValue('1-(frac(5, 6))^2').equals(q(11, 36)));
  assert.equal(numericValue('P(A)+0.3'), null);
  assert.equal(numericValue('0.7p'), null);
});

test('every sum, product and fraction the page writes out with "=" is right', () => {
  const problems = [];
  let checked = 0;
  for (const [, maths] of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const sides = maths.split('=').map(numericValue);
    for (let i = 0; i + 1 < sides.length; i += 1) {
      if (!sides[i] || !sides[i + 1]) continue;
      checked += 1;
      if (!sides[i].equals(sides[i + 1])) problems.push(`${maths}: ${sides[i]} is not ${sides[i + 1]}`);
    }
  }
  assert.deepEqual(problems, []);
  assert.ok(checked >= 150, `${checked} equalities checked`);
});

// ---------- the faded examples ----------

const WORKED = SOURCE.split(/(?=<div class="worked)/).slice(1).map((raw) => raw.split(/\n {4}<\/div>/)[0]);
const findWorked = (fragment) => {
  const hits = WORKED.filter((block) => block.includes(fragment));
  assert.equal(hits.length, 1, `exactly one worked example contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
const FADED = [
  ['{m:P(C intersect D\')=0.32}', () => [one.minus(sum('0.32', '0.06', '0.27')), sum('0.32', '0.06'), sum('0.32', '0.06', '0.27')]],
  ['{m:P(C)=0.46}', () => [sum('0.46', '0.29').minus('0.17'), one.minus(sum('0.46', '0.29').minus('0.17'))]],
  ['{m:P(G)=0.17}', () => [sum('0.17', '0.56').minus('0.73'), 'are']],
  ['{m:P(J)=0.7}', () => [P('0.7').times('0.2'), one.minus('0.2'), P('0.7').times(one.minus('0.2'))]],
  ['At a concert, 300 people', () => [q(180, 300), q(90, 300), q(180, 300).times(q(90, 300)), q(54, 300).equals(q(180, 300).times(q(90, 300))) ? 'are' : 'are not']],
  ['probabilities 0.6 and 0.45', () => [one.minus('0.6').times(one.minus('0.45')), one.minus(one.minus('0.6').times(one.minus('0.45')))]],
  ['people in a car', () => [one.minus(sum('0.45', '0.3', '0.15')), sum('0.3', '0.15', one.minus(sum('0.45', '0.3', '0.15'))), P('0.45').pow(2)]],
  ['{m:P(C union D)=0.81}', () => [P('0.81').minus('0.37'), one.minus('0.81')]],
];

test('every faded example\'s blanks expect the right values, and every faded example is checked', () => {
  for (const [fragment, expectedOf] of FADED) {
    const block = findWorked(fragment);
    assert.match(block, /^<div class="worked faded">/, fragment);
    const onPage = [...block.matchAll(/<span class="blank" data-answers="([^"]+)">/g)].map((found) => found[1]);
    const expected = expectedOf();
    assert.equal(onPage.length, expected.length, `${fragment}: ${onPage.length} blanks`);
    onPage.forEach((answer, i) => {
      if (typeof expected[i] === 'string') assert.equal(answer, expected[i], `${fragment}: blank ${i + 1}`);
      else assert.ok(q(answer).equals(expected[i]), `${fragment}: blank ${i + 1} is ${answer}, expected ${expected[i]}`);
    });
  }
  assert.equal(WORKED.filter((block) => block.startsWith('<div class="worked faded">')).length, FADED.length);
});

test('no faded blank shares a value with the worked examples above it in its lesson, or is printed in its own step', () => {
  const problems = [];
  for (const [fragment] of FADED) {
    const block = findWorked(fragment);
    for (const step of block.split('<li>').slice(1).map((chunk) => chunk.split('</li>')[0])) {
      for (const [, answer] of step.matchAll(/<span class="blank" data-answers="([^"]+)">/g)) {
        if (!/^\d/.test(answer)) continue;
        const shown = step.replace(/<span class="blank"[^>]*>___<\/span>/g, ' ');
        const numbers = (decode(shown).match(/\d+(?:\.\d+)?/g) ?? []).map((n) => q(n));
        if (numbers.some((n) => n.equals(answer))) problems.push(`${fragment}: the step prints its own blank ${answer}`);
      }
    }
  }
  assert.deepEqual(problems, []);
});

// ---------- the multiple-choice questions ----------

const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2] }));
const rightOption = (fragment) => { const right = optionsOf(findQuestion(fragment, choices)).filter((option) => option.correct); assert.equal(right.length, 1, fragment); return plain(right[0].text); };

test('the multiple-choice answers are right, worked out from their data', () => {
  // exclusive or not, from the addition rule
  assert.ok(sum('0.38', '0.27').minus('0.57').equals('0.08'));
  assert.match(rightOption('{m:P(A union B)=0.57}'), /^No: the overlap has probability 0\.08/);
  assert.ok(sum('0.6', '0.5').equals('1.1'));
  assert.match(rightOption('Can {m:A} and {m:B} be mutually exclusive?'), /^No: then P\(A or B\) would be 1\.1/);
  // a standard pack: clubs are black, so club and red share no card; the others share one
  const pack = ['clubs', 'spades', 'hearts', 'diamonds'].flatMap((suit) => ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'].map((rank) => ({ suit, rank, red: suit === 'hearts' || suit === 'diamonds' })));
  const share = (isA, isB) => pack.some((card) => isA(card) && isB(card));
  assert.equal(share((c) => c.suit === 'clubs', (c) => c.red), false);
  assert.equal(share((c) => c.rank === 'K', (c) => c.suit === 'hearts'), true);
  assert.equal(share((c) => c.red, (c) => ['J', 'Q', 'K'].includes(c.rank)), true);
  assert.match(rightOption('standard pack of 52'), /club, and the card is red/);
  // independence tests
  assert.ok(!P('0.3').times('0.7').equals('0.24'));
  assert.match(rightOption('{m:P(A intersect B)=0.24}'), /^No: 0\.3 times 0\.7 is 0\.21/);
  assert.ok(P('0.3').times('0.4').equals('0.12'));
  assert.match(rightOption('are mutually exclusive, with {m:P(A)=0.3}'), /^No: P\(A and B\) is 0, but P\(A\) times P\(B\) is 0\.12/);
  const dice = [1, 2, 3, 4, 5, 6];
  const even = (s) => s % 2 === 0;
  const atMostTwo = (s) => s <= 2;
  assert.ok(q(dice.filter((s) => even(s) && atMostTwo(s)).length, 6).equals(q(dice.filter(even).length, 6).times(q(dice.filter(atMostTwo).length, 6))));
  assert.match(rightOption('the score is at most 2'), /^Yes: P\(E and G\) is 1\/6/);
  // the club table
  assert.ok(q(20, 160).times(q(40, 160)).equals(q(1, 32)) && !q(1, 32).equals(q(3, 80)));
  assert.equal(q(1, 32).toNumber(), 0.03125);
  assert.equal(q(3, 80).toNumber(), 0.0375);
  assert.match(rightOption('are {m:L} and {m:T} independent'), /^No: P\(L\) times P\(T\) is 1\/32, which is not P\(L and T\)$/);
  // the Venn diagram of counts: 12, 8, 12, 18 out of 50
  assert.ok(q(20, 50).times(q(20, 50)).equals(q(8, 50)));
  assert.match(rightOption('how many of 50 people'), /^Yes/);
  // swimmers and cyclists
  assert.ok(q(54, 90).times(q(30, 90)).equals(q(18, 90)));
  assert.match(rightOption('54 swim'), /^Yes: 0\.6 times one third is 0\.2/);
  // A only 0.45, B only 0.1, both 0.3; the "only regions" slip multiplies 0.45 by 0.1
  assert.ok(sum('0.45', '0.3').times(sum('0.1', '0.3')).equals('0.3'));
  assert.ok(P('0.45').times('0.1').equals('0.045'));
  assert.match(rightOption('of {m:B} only is 0.1'), /^Yes: P\(A\) is 0\.75 and P\(B\) is 0\.4, and 0\.75 times 0\.4 is 0\.3$/);
  // the rest
  assert.match(rightOption('Which region of a Venn diagram is'), /^Inside circle B but outside circle A$/);
  assert.match(rightOption('studies French'), /French but not Spanish/);
  assert.match(rightOption('connecting bus'), /both could be late together/);
  assert.match(rightOption('Which one shows two independent stages?'), /^After each first-stage branch, the second-stage branches are 0\.6 and 0\.4$/);
  assert.match(rightOption('A coin is flipped 3 times'), /mutually exclusive/);
  assert.match(rightOption('A length is measured in centimetres'), /^At most 20 cm; at least 20 cm$/);
  assert.match(rightOption('A fair coin is flipped twice'), /first flip is a head; the second flip is a head/);
  assert.match(rightOption('Which two outcomes cannot happen together'), /^A score less than 3, and a score more than 4$/);
  const die = [1, 2, 3, 4, 5, 6];
  assert.equal(die.filter((s) => s < 3 && s > 4).length, 0);
  assert.ok(die.some((s) => s % 2 === 0 && s > 3) && die.some((s) => s % 2 === 1 && s < 3));
  assert.match(rightOption('<b>Jo says:</b>'), /take away P\(C and D\)/);
  assert.match(rightOption('<b>Kit says:</b>'), /^Multiplying is only right for independent events/);
  assert.ok(P('0.6').times('0.35').equals('0.21') && sum('0.6', '0.35').equals('0.95'));
  // without independence, P(J and K) can be anything from max(0, 0.6 + 0.35 - 1) = 0 up to min(0.6, 0.35) = 0.35
  assert.ok(sum('0.6', '0.35').minus(1).toNumber() < 0);
  assert.match(rightOption('<b>Lee says:</b>'), /0\.2 times 0\.55 is 0\.11/);
  assert.ok(P('0.2').times('0.55').equals('0.11'));
  assert.match(rightOption('<b>Mo says:</b>'), /P\(B\) minus P\(A and B\)/);
  assert.match(rightOption('<b>Nia says:</b>'), /3\/8/);
  assert.ok(q(4, 9).times(q(3, 8)).equals(q(1, 6)));
  assert.match(rightOption('<b>Raj says:</b>'), /1 minus the probability of no 6s/);
  assert.ok(one.minus(q(5, 6).pow(2)).equals(q(11, 36)));
});

test('the Lerwick question\'s numbers are the CSV\'s, and the solution quotes them correctly', () => {
  const { total, cells: [[both, rainOnly], [sunOnly]] } = lerwick();
  const product = q(both + rainOnly, total).times(q(both + sunOnly, total));
  assert.equal(product.toNumber(), 0.07375);
  assert.equal(Number(q(both, total).toNumber().toPrecision(3)), 0.0167);
  const working = findQuestion('are {m:R} and {m:U} independent', choices).working;
  assert.ok(working.includes('=0.07375}') && working.includes('0.0167'));
  assert.match(rightOption('are {m:R} and {m:U} independent'), /0\.07375/);
});

// ---------- the lesson text and the data set ----------

/** The body cells of the table with this caption, as numbers, row by row. */
function tableCells(caption) {
  const table = SOURCE.split(`<caption>${caption}</caption>`)[1]?.split('</table>')[0];
  assert.ok(table, `a table captioned ${caption}`);
  return [...table.split('<tbody>')[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((row) => [...row[1].matchAll(/<td>([^<]*)<\/td>/g)].map((cell) => Number(cell[1])));
}
/** A 2 x 2 table with its totals, as the page prints it. */
const withTotals = ([[a, b], [c, d]]) => [[a, b, a + b], [c, d, c + d], [a + c, b + d, a + b + c + d]];

test('the two data-set tables are counted again from the CSV, and the Oxford working is right', () => {
  for (const station of ['Oxford', 'Lerwick']) {
    const months = dataSetRows().filter((row) => row.station === station);
    assert.equal(months.length, 360);
    assert.ok(months.every((row) => row.sun_hours !== null && row.rain_mm !== null && row.airfrost_days !== null), `${station} has every value`);
  }
  assert.deepEqual(tableCells('Frost and sunshine at Oxford, 360 months'), withTotals(oxford().cells));
  assert.deepEqual(tableCells('Rain and sunshine at Lerwick, 360 months'), withTotals(lerwick().cells));
  const { total, cells: [[both, frostOnly], [sunOnly]] } = oxford();
  const product = q(both + frostOnly, total).times(q(both + sunOnly, total));
  assert.equal(Number(product.toNumber().toPrecision(3)), 0.291);
  assert.equal(Number(q(both, total).toNumber().toPrecision(3)), 0.147);
  assert.ok(q(164, 360).times(q(230, 360)).equals(q(37720, 129600)));
  assert.ok(SOURCE.includes('{m:P(F)P(S)=frac(164, 360)*frac(230, 360)=frac(37720, 129600)}, which is 0.291 to 3 significant figures') && SOURCE.includes('{m:P(F intersect S)=frac(53, 360)}, which is 0.147 to 3 significant figures'));
  // each variable is named and explained before it is used
  for (const [name, meaning] of [['airfrost_days', 'number of days of air frost in the month'], ['sun_hours', 'total hours of sunshine in the month'], ['rain_mm', 'total rainfall in the month, in millimetres']]) {
    assert.ok(SOURCE.includes(`${name} is the ${meaning}`), name);
  }
});

test('the other tables add up, and the history table shows independence', () => {
  assert.deepEqual(tableCells('History and walking to school, 120 students'), withTotals([[15, 30], [25, 50]]));
  assert.ok(q(15, 120).equals(q(45, 120).times(q(40, 120))));
  assert.deepEqual(tableCells('A club&rsquo;s 160 members by hand and tennis'), withTotals([[6, 14], [34, 106]]));
  const goals = tableCells('A model for the goals in one match')[0].map((value) => q(String(value)));
  assert.ok(sum(...goals).equals(1));
});

test('the card examples in the lessons are right', () => {
  const multipleOf4 = (c) => c % 4 === 0;
  const moreThan14 = (c) => c > 14;
  assert.deepEqual(cards(20, multipleOf4), [4, 8, 12, 16, 20]);
  assert.deepEqual(cards(20, moreThan14), [15, 16, 17, 18, 19, 20]);
  assert.deepEqual(cards(20, (c) => multipleOf4(c) || moreThan14(c)), [4, 8, 12, 15, 16, 17, 18, 19, 20]);
  assert.ok(SOURCE.includes('the {m:3+2+4=9} cards 4, 8, 12, 15, 16, 17, 18, 19 and 20'));
  // A and "at most 8" are independent; A and B are not
  const atMost8 = (c) => c <= 8;
  assert.ok(q(cards(20, (c) => multipleOf4(c) && atMost8(c)).length, 20).equals(q(5, 20).times(q(8, 20))));
  assert.ok(!q(cards(20, (c) => multipleOf4(c) && moreThan14(c)).length, 20).equals(q(5, 20).times(q(6, 20))));
  assert.ok(q(2, 6).equals(q(1, 3)));
  // A and "odd" share no card
  assert.deepEqual(cards(20, (c) => multipleOf4(c) && c % 2 === 1), []);
});

// ---------- the figures ----------

const regionsOf = (svg) => Object.fromEntries([...svg.matchAll(/data-region="(\w+)" data-value="([^"]*)"/g)].map((found) => [found[1], found[2]]));
const branchesOf = (svg) => [...svg.matchAll(/data-path="([\d.]+)" data-p="([\d.]+)"/g)].map((found) => [found[1], found[2]]);
const wordsOf = (svg) => { const found = /<title[^>]*>([\s\S]*?)<\/title><desc[^>]*>([\s\S]*?)<\/desc>/.exec(svg); return `${found[1]} ${found[2]}`; };

test('every figure is drawn from the numbers the page uses, and the page uses each one once', () => {
  const venns = {
    'probability-laws-cards': { onlyA: '3', both: '2', onlyB: '4', neither: '11' },
    'probability-laws-venn-worked': { onlyA: '0.25', both: '0.15', onlyB: '0.4', neither: '0.2' },
    'probability-laws-q-venn': { onlyA: '0.18', both: '0.07', onlyB: '0.4', neither: '0.35' },
    'probability-laws-addition': { onlyA: '0.39', both: '0.16', onlyB: '0.19', neither: '0.26' },
    'probability-laws-exclusive': { onlyA: '5', both: '0', onlyB: '10', neither: '5' },
    'probability-laws-q-venn-counts': { onlyA: '12', both: '8', onlyB: '12', neither: '18' },
    'probability-laws-flip-venn': { onlyA: '0.2', both: '', onlyB: '0.3', neither: '0.1' },
    'probability-laws-q-flip-venn': { onlyA: '0.15', both: '', onlyB: '0.25', neither: '0.32' },
  };
  const trees = {
    'probability-laws-archers': [['1', '0.75'], ['1.1', '0.8'], ['1.2', '0.2'], ['2', '0.25'], ['2.1', '0.8'], ['2.2', '0.2']],
    'probability-laws-q-tree': [['1', '0.95'], ['1.1', '0.92'], ['1.2', '0.08'], ['2', '0.05'], ['2.1', '0.92'], ['2.2', '0.08']],
  };
  const symbols = ['probability-laws-symbols', 'probability-laws-a-or-not-b']; // no numbers: their own test is below
  const lessonPictures = ['cards-at-most-8', 'cards-more-than-14', 'put-back', 'not-put-back', 'agree-tree', 'agree-venn', 'area-model'].map((name) => `probability-laws-${name}`); // checked by the tests at the end of this file
  assert.deepEqual(Object.keys(FIGURES).sort(), [...Object.keys(venns), ...Object.keys(trees), ...symbols, ...lessonPictures].sort());
  for (const [id, regions] of Object.entries(venns)) {
    const svg = FIGURES[id]();
    assert.deepEqual(regionsOf(svg), regions, id);
    const desc = wordsOf(svg);
    for (const value of Object.values(regions).filter(Boolean)) assert.ok(desc.includes(value), `${id}: the description gives ${value}`);
  }
  for (const [id, branches] of Object.entries(trees)) {
    const svg = FIGURES[id]();
    assert.deepEqual(branchesOf(svg).sort(), [...branches].sort(), id);
  }
  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `${id} is used once`);
  // the probability diagrams add up to 1, and the card diagrams match the card sets
  for (const id of ['probability-laws-venn-worked', 'probability-laws-q-venn', 'probability-laws-addition']) assert.ok(sum(...Object.values(venns[id])).equals(1), id);
  assert.ok(sum('0.2', '0.4', '0.3', '0.1').equals(1), 'x = 0.4 in the flip-it diagram');
  assert.ok(sum('0.15', '0.28', '0.25', '0.32').equals(1), 'y = 0.28 in the flip-it question');
  assert.equal(cards(20, (c) => c % 4 === 0 && c <= 14).length, 3);
  assert.equal(cards(20, (c) => c % 4 !== 0 && c <= 14).length, 11);
  assert.equal(cards(20, (c) => c % 2 === 1).length, 10);
  // the second worked example's diagram comes from P(A) = 0.55, P(B) = 0.35, P(A or B) = 0.74
  const overlap = sum('0.55', '0.35').minus('0.74');
  assert.deepEqual([overlap, P('0.55').minus(overlap), P('0.35').minus(overlap), one.minus('0.74')].map(String), ['4/25', '39/100', '19/100', '13/50']);
});

test('each hatched Venn diagram covers exactly the regions its symbol means', () => {
  // Each event as a rule on (in A, in B), so the regions are worked out here and not copied.
  const rules = {
    notA: ['A\u2032: not A', (a) => !a], both: ['A \u2229 B: A and B', (a, b) => a && b], either: ['A \u222a B: A or B', (a, b) => a || b],
    onlyA: ['A \u2229 B\u2032: A but not B', (a, b) => a && !b], neither: ['A\u2032 \u2229 B\u2032: neither', (a, b) => !a && !b], aOrNotB: ['A \u222a B\u2032: A or not B', (a, b) => a || !b],
  };
  const regions = { onlyA: [true, false], both: [true, true], onlyB: [false, true], neither: [false, false] };
  const panels = ['probability-laws-symbols', 'probability-laws-a-or-not-b'].flatMap((id) => FIGURES[id]().split('<g data-event="').slice(1));
  assert.deepEqual(panels.map((panel) => panel.slice(0, panel.indexOf('"'))), Object.keys(rules));
  for (const panel of panels) {
    const [name, rule] = rules[panel.slice(0, panel.indexOf('"'))];
    assert.ok(panel.includes(`>${name}<`), name);
    const hatched = [...panel.matchAll(/data-hatched="(\w+)"/g)].map((found) => found[1]).sort();
    assert.deepEqual(hatched, Object.keys(regions).filter((region) => rule(...regions[region])).sort(), name);
  }
});

test('each Venn diagram of the cards uses the letters the text around it uses', () => {
  const labelsOf = (svg) => [...svg.matchAll(/<text class="svg-t alt"[^>]*>([^<]*)<\/text>/g)].map((found) => found[1]);
  for (const [id, letters] of [['probability-laws-cards', ['A', 'B']], ['probability-laws-exclusive', ['A', 'E']]]) {
    assert.deepEqual(labelsOf(FIGURES[id]()), letters, id);
    const before = SOURCE.split(`{fig:${id}}`)[0].split('</p>').slice(-2).join(' ');
    for (const letter of letters) assert.ok(before.includes(`{m:${letter}}`), `${id}: the text before it names ${letter}`);
  }
});

test('a question figure\'s title and description never give the answer', () => {
  for (const [id, fragment] of [['probability-laws-q-venn', "Find {m:P(B')}. Give"], ['probability-laws-q-tree', 'fits its cap'], ['probability-laws-q-flip-venn', 'marked {m:y}']]) {
    const key = findQuestion(fragment, typed).keys[0];
    assert.ok(!wordsOf(FIGURES[id]()).includes(key), `${id} gives ${key}`);
    assert.ok(findQuestion(fragment, typed).block.includes(`{fig:${id}}`), `${id} sits in its question`);
  }
  assert.ok(!/independent/i.test(wordsOf(FIGURES['probability-laws-q-venn-counts']())));
});

// ---------- structure ----------

test('every question has a "Help, I\'m stuck!" ladder and a solution; every multiple-choice question has one right option of three, in words', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const options = optionsOf(question);
      if (options.length !== 3) problems.push(`${name}: ${options.length} options`);
      if (options.filter((option) => option.correct).length !== 1) problems.push(`${name}: not one right option`);
      for (const option of options) if (/\{m:/.test(option.text)) problems.push(`${name}: an option with maths in it`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections a Statistics topic needs, with the minimum counts', () => {
  assert.ok(QUESTIONS.length >= 70, `${QUESTIONS.length} questions`);
  assert.ok(typed.length >= 45 && choices.length >= 20, `${typed.length} typed and ${choices.length} multiple-choice questions`);
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from a combined probability back to a missing one', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  assert.deepEqual([...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]), ['1', '2', '3', '4', '5', '6', '7']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>\d+\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 7, 'a check set after each lesson');
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.equal((spot.match(/<div class="q"/g) ?? []).length, 6);
});

test('the exam section has four questions, and every part worth N marks has a mark scheme of N lines', () => {
  const exam = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  assert.equal((exam.match(/<h3>Question \d+ \((\d+) marks\)<\/h3>/g) ?? []).length, 4);
  const parts = exam.split(/(?=<div class="q")/).slice(1);
  assert.equal(parts.length, 11);
  for (const part of parts) {
    const marks = Number(/data-marks="(\d+)"/.exec(part)?.[1]);
    assert.ok(marks > 0, 'every part has marks');
    const lines = (/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part)?.[1].match(/<li>/g) ?? []).length;
    assert.equal(lines, marks, plain(/<p class="qtext">([\s\S]*?)<\/p>/.exec(part)[1]).slice(0, 60));
    assert.match(part, new RegExp(`\\[${marks} marks?\\]`), 'the part says its marks');
  }
  for (const question of exam.split(/(?=<h3>Question)/).slice(1)) {
    const total = Number(/\((\d+) marks\)/.exec(question)[1]);
    const marks = [...question.matchAll(/data-marks="(\d+)"/g)].reduce((s, found) => s + Number(found[1]), 0);
    assert.equal(marks, total, question.slice(0, 30));
  }
  // the "show that" parts: the facts their mark schemes need
  assert.ok(P('0.4').times('0.35').equals(sum('0.4', '0.35').minus('0.61')), 'Question 1: A and B are independent');
  assert.ok(!q(90, 200).times(q(100, 200)).equals(q(56, 200)) && q(90, 200).times(q(100, 200)).equals('0.225') && q(56, 200).equals('0.28'), 'Question 2: M and N are not independent');
});

test('the notation is defined before it is used, the page links only what it builds on, and it is plain ASCII', () => {
  const defined = (symbol, definition) => assert.ok(SOURCE.indexOf(definition) > 0 && SOURCE.indexOf(definition) < SOURCE.indexOf(`<p class="qtext">${symbol}`) || !SOURCE.includes(`<p class="qtext">${symbol}`), symbol);
  const firstQuestion = SOURCE.indexOf('<h2>Check your knowledge: events and set notation</h2>');
  for (const definition of ['{m:A\'}, read &ldquo;A prime&rdquo;', '{m:A intersect B}, read &ldquo;A intersection B&rdquo;', '{m:A union B}, read &ldquo;A union B&rdquo;']) {
    assert.ok(SOURCE.indexOf(definition) > 0 && SOURCE.indexOf(definition) < firstQuestion, definition);
  }
  defined('{m:', '{m:P(A)} means');
  assert.ok(SOURCE.indexOf('called <em>mutually exclusive</em>') < SOURCE.indexOf('<h2>Check your knowledge: mutually exclusive events</h2>'));
  assert.ok(SOURCE.indexOf('are <em>independent</em> when') < SOURCE.indexOf('<h2>Check your knowledge: independent events</h2>'));
  assert.match(SOURCE, /<b>Which exam boards need this\?<\/b> Every board: AQA, Edexcel, OCR A and OCR MEI/);
  const links = [...SOURCE.matchAll(/href="([^"#]+)"/g)].map((found) => found[1]);
  assert.deepEqual([...new Set(links)].sort(), ['../gcse/probability-basics.html', 'data-set.html', 'index.html']);
  assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'gcse', 'probability-basics.html'), 'utf8').length > 0);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script|href="https?:/);
  assert.doesNotMatch(SOURCE, /\b(just|simply|easy|easily|obviously|clearly)\b/i);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  // Part 1 page: conditional probability notation is left to Part 2
  assert.doesNotMatch(SOURCE, /P\(A \| B\)|given that \{m:B\}/);
});

test('review points: lesson text is not replayed as a later answer, and the faded and question numbers differ', () => {
  // the exclusivity "more than 1" fact is left to its question, and the lateness context is not in the lesson
  assert.doesNotMatch(SOURCE, /can never be mutually exclusive, because a probability is never more than 1/);
  const lesson4 = SOURCE.split('<h2>4. Independent events</h2>')[1].split('<h2>Check your knowledge')[0];
  assert.doesNotMatch(lesson4, /\blate\b/);
  // the museum question does not reuse the lesson 2 faded example's 0.46, 0.29 and 0.17
  assert.doesNotMatch(findQuestion('visitors to a museum', typed).text, /\b(46|29|17)\b[^\n]*\b(46|29|17)\b[^\n]*\b(46|29|17)\b/);
  // the multiplication rule is named in lesson 4, and exam 3(a) has no wrong answer equal to 3(b)'s key
  assert.match(lesson4, /This is the <em>multiplication rule<\/em>/);
  const partB = findQuestion('fails at least one', typed).keys[0];
  assert.ok(!findQuestion('fails exactly one', typed).wrongs.some((wrong) => wrong.value === partB));
});

// ---------- the lesson pictures of cards, counters and areas ----------

const treeOf = (svg) => Object.fromEntries([...svg.matchAll(/data-path="([\d.]+)" data-p="([\d.]+)"/g)].map((m) => [m[1], Number(m[2])]));

test('the card grids ring the multiples of 4 and outline the event', () => {
  for (const [id, from, to, inside] of [['probability-laws-cards-at-most-8', 1, 8, [4, 8]], ['probability-laws-cards-more-than-14', 15, 20, [16, 20]]]) {
    const svg = FIGURES[id]();
    const ringed = [...svg.matchAll(/data-unit="(\d+)" data-chosen="true"/g)].map((m) => Number(m[1]));
    assert.deepEqual(ringed, [4, 8, 12, 16, 20]);
    assert.match(svg, new RegExp(`data-from="${from}" data-to="${to}"`));
    assert.deepEqual(ringed.filter((card) => card >= from && card <= to), inside);
  }
});

test('the counter trees: the same second stage when the first is put back, a different one when it is not', () => {
  const back = treeOf(FIGURES['probability-laws-put-back']());
  const kept = treeOf(FIGURES['probability-laws-not-put-back']());
  assert.deepEqual([back['1.1'], back['2.1']], [0.6, 0.6]);
  assert.deepEqual([kept['1.1'], kept['2.1']], [0.5, 0.75]);
});

test('the tree and the Venn diagram of the same events agree', () => {
  const p = treeOf(FIGURES['probability-laws-agree-tree']());
  const region = Object.fromEntries([...FIGURES['probability-laws-agree-venn']().matchAll(/data-region="(\w+)" data-value="([\d.]+)"/g)].map((m) => [m[1], Number(m[2])]));
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} and ${b}`);
  close(p['1'] * p['1.1'], region.both);
  close(p['1'] * p['1.2'], region.onlyA);
  close(p['2'] * p['2.1'], region.onlyB);
  close(p['2'] * p['2.2'], region.neither);
});

test('the hatched part of the area model is 0.3 of 0.5 of the square', () => {
  const svg = FIGURES['probability-laws-area-model']();
  const area = (pattern) => { const m = pattern.exec(svg); return Number(m[1]) * Number(m[2]); };
  const share = area(/data-share="both"[^>]*width="([\d.]+)" height="([\d.]+)"/) / area(/<rect class="line"[^>]*width="([\d.]+)" height="([\d.]+)"/);
  assert.ok(Math.abs(share - 0.15) < 1e-9);
  for (const text of ['A: 0.3', 'not A: 0.7', 'B: 0.5', 'not B: 0.5', '0.15']) assert.ok(svg.includes(`>${text}<`), text);
});
