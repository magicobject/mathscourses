// Works out the answers on the Programming and computation page (src/pages/university/programming.html) by running the
// programs it describes and by trying every case, and checks the other claims it makes about numbers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binaryTicks, euclidSquares } from '../src/book/university/figures/programming.mjs';
import { questionsOf } from './support/ks3-lints.mjs';
import { PAGE_SOURCES } from './support/university-pages.mjs';

const source = PAGE_SOURCES['programming.html'];
const questions = questionsOf(source);
const questionSaying = (words) => {
  const found = questions.filter((question) => question.includes(words));
  assert.equal(found.length, 1, `one question says "${words}"`);
  return found[0];
};
const answerTo = (words) => Number(questionSaying(words).match(/data-answers="([^"]*)"/)[1]);
const integers = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index);

test('the three-line program goes past 1 and never comes back', () => {
  let x = 0;
  for (let additions = 0; additions < 10; additions += 1) x += 0.1;
  assert.equal(String(x), '0.9999999999999999');
  assert.ok(source.includes('0.9999999999999999'));
  x += 0.1;
  assert.ok(x > 1, 'past 1 after one more, and adding only makes it larger');
});

test('the machine with four decimal places', () => {
  const stored = Math.round(10_000 / 6); // in ten-thousandths, so that this test does no rounding of its own
  assert.equal((6 * stored) / 10_000, answerTo('4 decimal places'));
});

test('greatest common divisors, by trying every number', () => {
  const byTrying = (a, b) => Math.max(...integers(1, Math.min(a, b)).filter((divisor) => a % divisor === 0 && b % divisor === 0));
  assert.equal(byTrying(84, 30), 6);
  assert.equal(byTrying(391, 299), answerTo('391 and 299'));
});

test('the only pair with divisions 2, 3, 4 and greatest common divisor 5', () => {
  const runEuclid = (larger, smaller) => {
    const quotients = [];
    let [a, b] = [larger, smaller];
    while (b > 0) { quotients.push(Math.floor(a / b)); [a, b] = [b, a % b]; }
    return { quotients: quotients.join(), divisor: a };
  };
  const matching = integers(1, 400).flatMap((larger) => integers(1, larger).map((smaller) => ({ larger, smaller, ...runEuclid(larger, smaller) })))
    .filter(({ quotients, divisor }) => quotients === '2,3,4' && divisor === 5);
  assert.deepEqual(matching.map(({ larger, smaller }) => [larger, smaller]), [[answerTo('run it backwards'), 65]]);
});

/** Whether numerator/denominator has finitely many digits in base 2: double the fractional part until nothing is left, or it repeats. */
function endsInBaseTwo(numerator, denominator) {
  const seen = new Set();
  let remainder = numerator % denominator;
  while (remainder !== 0 && !seen.has(remainder)) { seen.add(remainder); remainder = (2 * remainder) % denominator; }
  return remainder === 0;
}

test('which numbers have a finite form in base 2', () => {
  assert.equal(endsInBaseTwo(1, 10), false);
  const options = [...questionSaying('Which of these numbers').matchAll(/<li (data-correct|data-why="[^"]*")>([^<]*)<\/li>/g)];
  assert.equal(options.length, 4);
  for (const [, attribute, text] of options) assert.equal(endsInBaseTwo(Math.round(Number(text) * 1000), 1000), attribute === 'data-correct', text);
  assert.equal(integers(1, 24).find((k) => endsInBaseTwo(k, 24)), answerTo('smallest positive whole number'));
});

test('31, 331, 3331 and so on: seven primes, and then not', () => {
  const isPrime = (n) => { for (let divisor = 2; divisor * divisor <= n; divisor += 1) if (n % divisor === 0) return false; return n > 1; };
  const pattern = integers(1, 8).map((threes) => Number(`${'3'.repeat(threes)}1`));
  assert.deepEqual(pattern.map(isPrime), [true, true, true, true, true, true, true, false]);
  assert.equal(pattern[6], 33333331);
  assert.equal(17 * 19607843, pattern[7]);
});

test('the halve or treble-and-add-one list from 6', () => {
  const list = [6];
  while (list.at(-1) !== 1) { const last = list.at(-1); list.push(last % 2 ? 3 * last + 1 : last / 2); }
  assert.ok(source.includes(`<p class="sum-line">${list.join(', ')}</p>`));
});

test('the picture shows the same divisions as the worked example, and fills the rectangle', () => {
  const squares = euclidSquares(84, 30);
  assert.deepEqual(squares.map(({ side }) => side), [30, 30, 24, 6, 6, 6, 6]);
  assert.equal(squares.reduce((area, { side }) => area + side ** 2, 0), 84 * 30);
});

test('one tenth is between two ticks in both views of the base 2 line', () => {
  for (const view of [{ from: 0, to: 8, finest: 32, coarsest: 4 }, { from: 12, to: 16, finest: 128, coarsest: 32 }]) {
    const ticks = binaryTicks(view);
    assert.ok(ticks.every(({ value }) => value !== 0.1 && Number.isInteger(value * view.finest)));
    assert.ok(ticks[0].value < 0.1 && ticks.at(-1).value > 0.1);
    for (const { value, level } of ticks) assert.ok(Number.isInteger(value * view.coarsest * 2 ** level));
  }
});
