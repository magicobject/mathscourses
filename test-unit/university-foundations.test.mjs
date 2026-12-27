// Works out the answers on the Foundations and proof page (src/pages/university/foundations.html) by trying values, a
// different route from the algebra on the page, and checks the numbers quoted on the two pages that use a sequence or a sum.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questionsOf } from './support/ks3-lints.mjs';
import { FIGURES, LAST_POSITION_DRAWN, MISSED_OUTPUT, SHARED_OUTPUT, inputsGiving, isRepeat, listedIntegers, walkedFractions } from '../src/book/university/figures/foundations.mjs';
import { MAPPINGS } from '../src/book/university/term-figures/foundations.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const questions = questionsOf(PAGE_SOURCES['foundations.html']);
const answerTo = (words) => {
  const found = questions.filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return Number(found[0].match(/data-answers="([^"]*)"/)[1]);
};
const integers = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

test('the partner of 170 in the first row', () => {
  assert.deepEqual(integers(1, 1000).filter((n) => 2 * n === 170), [answerTo('has 170 as its partner')]);
});

test('the other input with the same output as 2', () => {
  const f = (x) => x ** 2 - 10 * x;
  assert.equal(f(2), -16);
  assert.deepEqual(integers(-100, 100).filter((x) => f(x) === f(2) && x !== 2), [answerTo('same output as 2')]);
});

test('the smallest a that makes the function injective on x >= a', () => {
  const f = (x) => x ** 2 + 6 * x;
  const step = 1 / 8;
  const isInjectiveFrom = (a) => {
    const outputs = integers(0, 200).map((index) => f(a + index * step));
    return new Set(outputs).size === outputs.length;
  };
  const candidates = integers(-80, 80).map((index) => index * step);
  assert.equal(candidates.find(isInjectiveFrom), answerTo('smallest value of'));
});

test('positions in the list of integers 0, 1, -1, 2, -2, ...', () => {
  const list = [0];
  for (let n = 1; list.length < 300; n += 1) list.push(n, -n);
  assert.equal(list[100 - 1], answerTo('position 100'));
  assert.equal(list.indexOf(-20) + 1, answerTo('In which position'));
});

test('the sums on the Why study maths? page', () => {
  let usual = 0;
  let reordered = 0;
  for (let n = 1; n <= 200000; n += 1) usual += (n % 2 ? 1 : -1) / n;
  for (let group = 0; group < 100000; group += 1) reordered += 1 / (4 * group + 1) + 1 / (4 * group + 3) - 1 / (2 * group + 2);
  assert.equal(usual.toFixed(3), '0.693');
  assert.equal(reordered.toFixed(3), '1.040');
  assert.match(PAGE_SOURCES['why-study-maths.html'], /0\.693[^\n]*/);
  assert.match(PAGE_SOURCES['why-study-maths.html'], /1\.040/);
});

test('the gap game on the What changes page: 0.004 needs n > 250 exactly', () => {
  const isWithin = (n, gap) => Math.abs((2 * n + 1) / n - 2) < gap - 1e-12;
  assert.equal(integers(1, 1000).find((n) => isWithin(n, 0.004)), 251);
  assert.equal(integers(1, 1000).find((n) => isWithin(n, 0.01)), 101);
});

test('the last puzzle boxes the diagonal digits, and its worked answer differs from every number shown', () => {
  const page = PAGE_SOURCES['foundations.html'];
  const numbers = [...page.matchAll(/<li>0\.(\d*)<b>(\d)<\/b>(\d*)&hellip;/g)].map(([, before, boxed, after]) => ({ digits: before + boxed + after, place: before.length }));
  assert.deepEqual(numbers.map(({ digits }) => digits), ['513029', '141592', '333333', '718281']);
  assert.deepEqual(numbers.map(({ place }) => place), [0, 1, 2, 3], 'the boxed digits run down the diagonal');
  const built = numbers.map(({ digits, place }) => (digits[place] === '5' ? '4' : '5')).join('');
  assert.ok(page.includes(`0.${built}&hellip;`), `the page shows 0.${built}`);
});

test('each mapping picture passes and fails the tests that its name says', () => {
  const kinds = { injective: [true, false], surjective: [false, true], bijective: [true, true] };
  for (const [kind, expected] of Object.entries(kinds)) {
    const { outputOf, outputCount } = MAPPINGS[kind];
    const outputsUsed = new Set(outputOf).size;
    assert.deepEqual([outputsUsed === outputOf.length, outputsUsed === outputCount], expected, kind);
    assert.ok(FIGURES[`foundations-${kind}`]().includes('<figcaption>'), kind);
  }
});

test('the picture of the square function and the hops along the integers agree with the page', () => {
  assert.deepEqual(inputsGiving(SHARED_OUTPUT), [-3, 3]);
  assert.deepEqual(inputsGiving(MISSED_OUTPUT), []);
  assert.deepEqual(listedIntegers(LAST_POSITION_DRAWN).map((integer) => integer + 0), [0, 1, -1, 2, -2, 3, -3]);
});

test('the path through the table of fractions moves to a neighbour each time, visits every place once, and rings the repeats', () => {
  const walk = walkedFractions(20);
  assert.deepEqual(walk.slice(0, 6).map(({ numerator, denominator }) => numerator + '/' + denominator), ['1/1', '2/1', '1/2', '1/3', '2/2', '3/1']);
  walk.slice(1).forEach(({ numerator, denominator }, index) => {
    const before = walk[index];
    assert.ok(Math.abs(numerator - before.numerator) <= 1 && Math.abs(denominator - before.denominator) <= 1);
  });
  const places = new Set(walk.map(({ numerator, denominator }) => numerator + '/' + denominator));
  assert.equal(places.size, walk.length);
  for (const numerator of integers(1, 10)) for (const denominator of integers(1, 10)) assert.ok(places.has(numerator + '/' + denominator));
  const valuesMet = new Set();
  for (const fraction of walk) {
    const value = fraction.numerator / fraction.denominator;
    assert.equal(isRepeat(fraction), valuesMet.has(value), JSON.stringify(fraction));
    valuesMet.add(value);
  }
});
