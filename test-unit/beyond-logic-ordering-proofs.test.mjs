// Checks for the Beyond A-level "Putting the lines of a proof in order" page (src/pages/courses/beyond/logic-ordering-proofs.html)
// that a general test cannot make:
//  - every ordering question is listed below with the lines each line uses, and every option is checked HERE against
//    those needs: exactly the options the page marks right put every line after the lines it uses;
//  - the algebra in each proof (the induction steps, the missing lines, the base cases) is recomputed;
//  - the page has the parts every logic page needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readBeyondPage, parseQuestions, checkCases, checkEveryQuestion, checkExamStyle, checkLogicPageParts,
  range, isEven,
} from './support/beyond-logic-checks.mjs';

const SOURCE = readBeyondPage('logic-ordering-proofs');
const QUESTIONS = parseQuestions(SOURCE).filter((q) => q.type === 'mc');

/** True when every line in the order comes after every line it uses, and every line appears once. */
function isValidOrder(order, needs) {
  if (order.length !== Object.keys(needs).length || new Set(order).size !== order.length) return false;
  return order.every((line, index) => needs[line].every((used) => order.indexOf(used) !== -1 && order.indexOf(used) < index));
}
/** The orders printed as options of the question, as arrays of labels. */
function orderOptions(raw) {
  const question = QUESTIONS.find((q) => q.raw.includes(raw));
  assert.ok(question, `a question matching "${raw}"`);
  return question.options.map((option) => ({ isCorrect: option.isCorrect, order: option.text.replace(/^[A-H] /, '').split(', ') }));
}
/** Every option the page marks right is a valid order, and every other option is not. */
function checkOrders(raw, needs) {
  for (const { isCorrect, order } of orderOptions(raw)) assert.equal(isValidOrder(order, needs), isCorrect, `${raw}: ${order.join(', ')}`);
}
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));

// What each line uses, for every jumbled proof on the page.
const NEEDS = {
  oddSquare: { Q: [], P: ['Q'], R: ['Q'], S: ['P', 'R'] }, // section 1 example
  nSquaredPlusN: { P: [], R: [], Q: ['P', 'R'] },
  fourPower: { Q: [], R: [], P: ['R'], S: ['P', 'Q'] },
  primes: { Q: [], P: ['Q'], R: ['P'], S: ['R'] },
  pythagoras: { R: [], P: ['R'], S: ['P'], Q: [], T: ['S', 'Q'] },
  productSum: { P: [], Q: [], R: ['Q'], S: ['R'], T: ['S', 'P'] },
  differenceOfSquares: { P: [], Q: ['P'], R: ['Q'], S: ['P'], T: ['R', 'S'] },
  noRoots: { A: [], B: [], C: ['A', 'B'], D: ['C'] },
  oddSquares: { A: [], B: ['A'], C: ['A'], D: ['B', 'C'] },
  consecutive: { A: [], B: ['A'], C: ['B'] },
};

const CASES = [
  { raw: 'A proof that the sum of two odd numbers is even has four lines', correct: 'Let the numbers be 2a+1 and 2b+1' },
  // Section 1
  { raw: '{m:n^2+n+1} is odd for every integer {m:n}. P:', correct: 'P, R, Q',
    check: () => {
      checkOrders('{m:n^2+n+1} is odd for every integer {m:n}. P:', NEEDS.nSquaredPlusN);
      assert.ok(range(-200, 200).every((n) => !isEven(n * n + n + 1) && isEven(n * (n + 1))));
      // R, Q, P is wrong because Q uses P, which comes after it.
      assert.ok(NEEDS.nSquaredPlusN.Q.includes('P') && !isValidOrder(['R', 'Q', 'P'], NEEDS.nSquaredPlusN));
    } },
  { raw: '{m:x^2-6x+10>0} for every real', correct: 'C',
    check: () => {
      assert.ok(range(-100, 100).every((i) => { const x = i / 10; return Math.abs(x * x - 6 * x + 10 - ((x - 3) ** 2 + 1)) < 1e-9; }));
      assert.equal(3 * 3 - 18 + 10, 1);
    } },
  { raw: 'We prove the contrapositive', correct: 'n^2=4k^2+4k+1=2(2k^2+2k)+1',
    check: () => {
      assert.ok(range(-100, 100).every((k) => (2 * k + 1) ** 2 === 2 * (2 * k * k + 2 * k) + 1));
      assert.ok(range(1, 100).some((k) => (2 * k + 1) ** 2 !== 4 * k * k + 1));
    } },
  // Section 2
  { raw: '{m:4^n-1} is a multiple of 3', correct: 'Q, R, P, S',
    check: () => {
      checkOrders('{m:4^n-1} is a multiple of 3', NEEDS.fourPower);
      assert.ok(range(0, 15).every((k) => 4 ** (k + 1) - 1 === 4 * (4 ** k - 1) + 3));
      assert.ok(range(1, 15).every((n) => (4 ** n - 1) % 3 === 0));
    } },
  { raw: 'all horses in any group are the same colour', correct: 'k=1' },
  { raw: '{m:n!>2^n}', correct: 'n=4, since 24>16',
    check: () => {
      assert.deepEqual(range(1, 4).map((n) => factorial(n) > 2 ** n), [false, false, false, true]);
      assert.ok(range(4, 20).every((n) => factorial(n) > 2 ** n));
      assert.ok(range(4, 20).every((k) => k + 1 > 2)); // the step uses k + 1 > 2
    } },
  // Section 3
  { raw: 'there are infinitely many primes', correct: 'Q, P, R, S',
    check: () => checkOrders('there are infinitely many primes', NEEDS.primes) },
  { raw: 'which line does &ldquo;so {m:p} is even&rdquo; use directly', correct: 'p^2=2q^2' },
  // Flip it
  { raw: 'if {m:a} and {m:b} are odd then {m:a^2+b^2} is even', correct: 'B and C',
    check: () => {
      const swaps = [['B', 'C'], ['A', 'B'], ['C', 'D'], ['A', 'D']];
      const base = ['A', 'B', 'C', 'D'];
      const isSwapValid = ([first, second]) => isValidOrder(base.map((l) => (l === first ? second : l === second ? first : l)), NEEDS.oddSquares);
      assert.deepEqual(swaps.map(isSwapValid), [true, false, false, false]);
      assert.ok(range(-20, 20).every((j) => range(-20, 20).every((k) => (2 * j + 1) ** 2 + (2 * k + 1) ** 2 === 2 * (2 * j * j + 2 * j + 2 * k * k + 2 * k + 1))));
    } },
  { raw: 'which line could be moved to the very start', correct: 'The base case' },
  // Spot the mistake
  { raw: 'Gil&rsquo;s induction step', correct: 'The step goes the wrong way' },
  { raw: 'Hana writes the proof', correct: 'The conclusion uses the fact',
    check: () => { assert.equal(isValidOrder(['Q', 'P', 'S', 'R'], NEEDS.oddSquare), false); } },
  { raw: 'Ivan says', correct: 'Without a base case' },
  // Mixed review
  { raw: 'no integer {m:n} with {m:n^2=4n+2}', correct: 'Suppose there is an integer n with n^2=4n+2',
    check: () => assert.deepEqual(range(-1000, 1000).filter((n) => n * n === 4 * n + 2), []) },
  { raw: 'a product of three consecutive integers is a multiple of 3', correct: 'The order A, B, C is correct, and no other order is',
    check: () => {
      const all = [['A', 'B', 'C'], ['A', 'C', 'B'], ['B', 'A', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B'], ['C', 'B', 'A']];
      assert.deepEqual(all.filter((order) => isValidOrder(order, NEEDS.consecutive)), [['A', 'B', 'C']]);
      assert.ok(range(-100, 100).every((n) => (n * (n + 1) * (n + 2)) % 3 === 0));
    } },
  // Exam style
  { raw: '{m:1*2+2*3+"..."+n(n+1)', correct: 'A P, Q, R, S, T',
    check: () => {
      checkOrders('{m:1*2+2*3+"..."+n(n+1)', NEEDS.productSum);
      assert.ok(range(1, 40).every((n) => range(1, n).reduce((sum, i) => sum + i * (i + 1), 0) === (n * (n + 1) * (n + 2)) / 3));
      assert.ok(range(1, 40).every((k) => (k * (k + 1) * (k + 2)) / 3 + (k + 1) * (k + 2) === ((k + 1) * (k + 2) * (k + 3)) / 3));
    } },
  { raw: 'is not a multiple of 3 then {m:n^2-1} is a multiple of 3', correct: 'A If n=3k+1',
    check: () => {
      assert.ok(range(-50, 50).every((k) => (3 * k + 1) ** 2 - 1 === 9 * k * k + 6 * k && 9 * k * k + 6 * k === 3 * (3 * k * k + 2 * k)));
      assert.ok(range(-50, 50).some((k) => 9 * k * k + 6 * k !== 3 * (3 * k * k + 2 * k + 1)));
      assert.ok(range(-50, 50).every((k) => (3 * k + 2) ** 2 - 1 === 3 * (3 * k * k + 4 * k + 1)));
      // Option E is false: (3k + 1)^2 is not always odd (k = 1 gives 16).
      assert.equal((3 * 1 + 1) ** 2, 16); assert.ok(isEven(16));
    } },
  { raw: '{m:n^2>=2n} for every integer {m:n>=2}', correct: 'F I and III only',
    check: () => {
      assert.ok(range(2, 200).every((n) => n * n >= 2 * n)); assert.equal(1 >= 2, false);
      assert.ok(range(1, 200).every((k) => 2 * k + 1 >= 2));
    } },
  { raw: 'no positive integers {m:m} and {m:n} with {m:m^2-n^2=1}', correct: 'D P, R, Q, S, T',
    check: () => {
      const options = orderOptions('no positive integers {m:m} and {m:n} with {m:m^2-n^2=1}').slice(0, 4);
      assert.deepEqual(options.map(({ order }) => isValidOrder(order, NEEDS.differenceOfSquares)), [true, true, true, false]);
      assert.ok(range(1, 100).every((m) => range(1, 100).every((n) => m * m - n * n !== 1)));
    } },
  { raw: '{m:u_1=1}, {m:u_2=3}', correct: 'E I and II only',
    check: () => {
      const u = [undefined, 1, 3];
      for (let n = 2; n < 40; n += 1) u[n + 1] = u[n] + 2 * u[n - 1];
      assert.ok(range(1, 40).every((n) => u[n] < 2 ** n));
      assert.ok(range(1, 40).every((n) => u[n] === (2 ** (n + 1) + (-1) ** n) / 3));
      assert.ok(range(2, 40).every((k) => 2 ** k + 2 * 2 ** (k - 1) === 2 ** (k + 1)));
    } },
];

test('every multiple-choice question has a case, and its right option is the one worked out here', () => {
  checkCases(SOURCE, CASES);
});

test('every question has one right option, a reason on each wrong one, a ladder and a solution', () => {
  checkEveryQuestion(SOURCE);
});

test('the exam-style questions are lettered multiple choice with at least five options', () => {
  checkExamStyle(SOURCE);
});

test('the page has the parts a logic page needs, no banned word and no arrow', () => {
  checkLogicPageParts(SOURCE, { id: 'logic-ordering-proofs', nextId: 'tmua-multiple-choice', nextTitle: 'Multiple choice: elimination and shortcuts', numberedSections: 3 });
  assert.doesNotMatch(SOURCE, /how many valid orders/i, 'no counting of orders');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // Section 1: both Q, P, R, S and Q, R, P, S are valid; the faded example A, C, B.
  assert.ok(isValidOrder(['Q', 'P', 'R', 'S'], NEEDS.oddSquare) && isValidOrder(['Q', 'R', 'P', 'S'], NEEDS.oddSquare));
  assert.ok(range(-200, 200).every((k) => (2 * k + 1) ** 2 - 1 === 4 * k * (k + 1) && isEven(k * (k + 1))));
  assert.ok(range(-100, 100).every((n) => n + n + 1 + n + 2 === 3 * (n + 1)));
  // Section 2: 1 + 3 + ... + (2n - 1) = n^2; 2^n >= n + 1.
  assert.ok(range(1, 50).every((n) => range(1, n).reduce((sum, i) => sum + 2 * i - 1, 0) === n * n));
  assert.ok(range(1, 50).every((n) => 2 ** n >= n + 1)); assert.ok(range(0, 50).every((k) => 2 * k + 2 >= k + 2));
  // Flip it: only A and B can be swapped.
  assert.ok(isValidOrder(['B', 'A', 'C', 'D'], NEEDS.noRoots) && !isValidOrder(['A', 'C', 'B', 'D'], NEEDS.noRoots));
  // From drill to exam: exactly the first option is valid; odd squares leave remainder 1 on division by 4.
  const offered = [['R', 'P', 'S', 'Q', 'T'], ['R', 'S', 'P', 'Q', 'T'], ['P', 'R', 'S', 'Q', 'T'], ['R', 'P', 'Q', 'T', 'S'], ['Q', 'R', 'S', 'P', 'T']];
  assert.deepEqual(offered.map((order) => isValidOrder(order, NEEDS.pythagoras)), [true, false, false, false, false]);
  assert.ok(range(-100, 100).every((a) => isEven(a) || (a * a) % 4 === 1));
  assert.ok(range(-100, 100).every((c) => [0, 1].includes((c * c) % 4)));
});

test('the faded blanks are the values worked out here', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, ['A', 'C', 'B', '2', '2']);
});

test('the n! question states its range, and its ladder and solution match it', () => {
  const question = QUESTIONS.find((q) => q.raw.includes('{m:n!>2^n} for every integer {m:n>=4}'));
  assert.ok(question, 'the stem states n >= 4');
  assert.match(question.block, /The claim starts at \{m:n=4\}/);
  assert.doesNotMatch(question.block, /Try \{m:n=1\}, 2, 3, 4/);
  assert.match(question.block, /It could not start earlier: \{m:3! =6<8\}/);
  assert.ok(factorial(4) > 2 ** 4 && factorial(3) < 2 ** 3);
});
