// Checks for the Beyond A-level "Judging a proof" page (src/pages/courses/beyond/logic-judging-proofs.html)
// that a general test cannot make:
//  - every multiple-choice question is listed below with its right option, and the claim behind it is checked HERE:
//    each named counterexample makes the earlier lines of the argument true and the faulty line false, each claim
//    said to be true holds over a range or a grid, and each claim said to be false has the counterexample named;
//  - the numbers in the worked examples and faded examples are recomputed;
//  - the page has the parts every logic page needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readBeyondPage, checkCases, checkEveryQuestion, checkExamStyle, checkLogicPageParts,
  range, isPrime, isEven, REAL_GRID,
} from './support/beyond-logic-checks.mjs';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readBeyondPage('logic-judging-proofs');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const INTEGERS = range(-1000, 1000);
const close = (a, b) => Math.abs(a - b) < 1e-9;

const CASES = [
  { raw: 'A student solving {m:x^2=9}', correct: 'x=-3 also satisfies',
    check: () => assert.equal((-3) ** 2, 9) },
  // Section 1
  { raw: 'Claim: {m:sqrt(2)+sqrt(3)<sqrt(10)}', correct: 'It starts from the claim',
    check: () => {
      assert.ok(Math.SQRT2 + Math.sqrt(3) < Math.sqrt(10)); // the claim is true
      assert.ok(close((Math.SQRT2 + Math.sqrt(3)) ** 2, 5 + 2 * Math.sqrt(6)));
      assert.ok(24 < 25);
    } },
  { raw: 'for every real {m:x != 0}, {m:x+frac(1,x)>=2}', correct: 'x=-1; line 1 multiplies by a negative x',
    check: () => {
      assert.equal(-1 + 1 / -1 >= 2, false); // the claim fails at x = -1
      assert.ok((-1) ** 2 + 1 >= 2 * -1); // ... while line 1, unreversed, holds there
      assert.ok([1, 2].every((x) => x + 1 / x >= 2));
    } },
  { raw: '{m:n^3-n} is a multiple of 6. Proof', correct: 'No line is wrong',
    check: () => {
      assert.ok(INTEGERS.every((n) => (n ** 3 - n) % 6 === 0));
      assert.ok(INTEGERS.every((n) => (n - 1) * n * (n + 1) === n ** 3 - n));
      assert.ok(INTEGERS.every((n) => [n - 1, n, n + 1].some(isEven) && [n - 1, n, n + 1].some((m) => m % 3 === 0)));
      assert.ok(INTEGERS.every((n) => !(n % 2 === 0 && n % 3 === 0) || n % 6 === 0));
    } },
  { raw: 'if {m:(x-1)^2=(2x+1)^2} then {m:x=-2}', correct: 'Line 2',
    check: () => {
      assert.equal((0 - 1) ** 2, (2 * 0 + 1) ** 2); // x = 0 satisfies line 1
      assert.notEqual(0 - 1, 2 * 0 + 1); // but not line 2
      assert.deepEqual(range(-20, 20).filter((x) => (x - 1) ** 2 === (2 * x + 1) ** 2), [-2, 0]);
    } },
  // Section 2
  { raw: 'if {m:ab} is even then {m:a} is even or {m:b} is even', correct: 'It proves the converse direction',
    check: () => {
      const values = range(-30, 30);
      assert.ok(values.every((a) => values.every((b) => !isEven(a * b) || isEven(a) || isEven(b)))); // the claim is true
    } },
  { raw: 'by contradiction, a student begins', correct: 'The negation of',
    check: () => { assert.ok(!isEven(9) && !isEven(3)); /* n = 3: n^2 odd and n odd, a consistent assumption */ } },
  { raw: '{m:abs(x+y)<=abs(x)+abs(y)}', correct: 'Assuming both are non-negative loses generality',
    check: () => {
      assert.ok(REAL_GRID.every((x) => [-3, -0.5, 0, 2, 7].every((y) => Math.abs(x + y) <= Math.abs(x) + Math.abs(y) + 1e-12)));
      assert.equal(Math.abs(3 + -5), 2); assert.equal(Math.abs(3) + Math.abs(-5), 8);
    } },
  // Flip it
  { raw: 'valid proof that {m:sqrt(5)+sqrt(7)<sqrt(24)}', correct: '35<36',
    check: () => {
      assert.ok(Math.sqrt(5) + Math.sqrt(7) < Math.sqrt(24));
      assert.ok(close((Math.sqrt(5) + Math.sqrt(7)) ** 2, 12 + 2 * Math.sqrt(35)));
      assert.ok(Math.sqrt(5) + Math.sqrt(7) !== Math.sqrt(12));
      assert.equal(Number((Math.sqrt(5) + Math.sqrt(7)).toFixed(2)), 4.88); assert.equal(Number(Math.sqrt(24).toFixed(2)), 4.90);
    } },
  { raw: 'is meant to find every solution', correct: 'x(x-4)=0',
    check: () => assert.deepEqual(range(-20, 20).filter((x) => x * x === 4 * x), [0, 4]) },
  // Spot the mistake
  { raw: 'Dee reads', correct: 'An invalid argument says nothing',
    check: () => assert.ok(Math.SQRT2 + Math.sqrt(3) < Math.sqrt(10)) },
  { raw: 'Eve says', correct: 'Induction needs a step' },
  { raw: 'Finn says', correct: 'Line 2 has already shown' },
  // Mixed review
  { raw: 'which of these steps is valid?', correct: 'From x^3>8 to x>2',
    check: () => {
      const steps = [[(x) => x * x > 4, (x) => x > 2], [(x) => 1 / x < 1, (x) => x > 1], [(x) => x ** 3 > 8, (x) => x > 2], [(x) => x * x >= x, (x) => x >= 1], [(x) => Math.abs(Math.sin(x)) < 1e-12, (x) => x === 0]];
      const sample = [...REAL_GRID.filter((x) => x !== 0), Math.PI];
      assert.deepEqual(steps.map(([before, after]) => sample.every((x) => !before(x) || after(x))), [false, false, true, false, false]);
    } },
  { raw: 'A computer checks a statement', correct: 'It is evidence, not a proof' },
  { raw: 'To solve {m:abs(x-3)=2x}', correct: 'Only x=1',
    check: () => {
      assert.deepEqual([1, -3].filter((x) => 3 * x * x + 6 * x - 9 === 0), [1, -3]);
      assert.deepEqual([1, -3].filter((x) => Math.abs(x - 3) === 2 * x), [1]);
    } },
  // Exam style
  { raw: 'with {m:x<y}, then {m:x^2<y^2}', correct: 'C line 4',
    check: () => {
      const [x, y] = [-3, 1];
      assert.ok(x < y && y - x > 0 && y * y - x * x === (y - x) * (y + x)); // lines 1 to 3 hold
      assert.equal((y - x) * (y + x) > 0, false); // line 4 fails
    } },
  { raw: 'if {m:n} is prime then {m:2^n-1} is prime', correct: 'C The argument checks only special cases, and the claim is false',
    check: () => {
      assert.ok([2, 3, 5, 7].every((n) => isPrime(2 ** n - 1)));
      assert.equal(2 ** 11 - 1, 2047); assert.equal(23 * 89, 2047); assert.ok(isPrime(11));
    } },
  { raw: '{m:n^2} is a multiple of 8, then {m:n} is a multiple of 4. Argument', correct: 'B The argument proves the converse of the claim; the claim itself is true',
    check: () => assert.ok(INTEGERS.every((n) => ((n * n) % 8 !== 0) || n % 4 === 0)) },
  { raw: 'by contradiction, that for every real {m:x>0}', correct: 'C Suppose there is a real x>0 with x+frac(4,x)<4',
    check: () => {
      const positive = REAL_GRID.filter((x) => x > 0);
      assert.ok(positive.every((x) => x + 4 / x >= 4 - 1e-12)); // the claim is true
      assert.equal(2 + 4 / 2, 4); // x = 2 gives exactly 4
      assert.ok(positive.every((x) => close(x * (x + 4 / x - 4), (x - 2) ** 2)));
    } },
  { raw: 'leaves remainder 0 or 1 on division by 4', correct: 'E I and II only',
    check: () => {
      assert.ok(INTEGERS.every((n) => [0, 1].includes(((n * n) % 4 + 4) % 4)));
      assert.ok(INTEGERS.every((n) => isEven(n) || !isEven(n)));
      assert.ok(INTEGERS.some((n) => !isEven(n) && ((n - 1) % 4 + 4) % 4 !== 0)); // 4k + 1 misses 4k + 3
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
  checkLogicPageParts(WHOLE_PAGE, { id: 'logic-judging-proofs', nextId: 'logic-ordering-proofs', nextTitle: 'Putting the lines of a proof in order', numberedSections: 2 });
  assert.doesNotMatch(SOURCE, /answer 0 if/i, 'no number codes for "no error"');
  assert.match(SOURCE, /href="habit-write-up.html"/, 'writing steps with reasons is cross-referred to the habit page');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // a^2 + b^2 >= 2ab, from (a - b)^2 >= 0.
  for (const a of range(-10, 10)) for (const b of range(-10, 10)) assert.ok(a * a + b * b >= 2 * a * b);
  // a^2 - b^2 = 2a - 2b with a = b = 5: true, while a + b = 2 is false.
  assert.equal(5 * 5 - 5 * 5, 2 * 5 - 2 * 5); assert.notEqual(5 + 5, 2);
  // The "2 = 1" proof: with a = b, lines 1 to 4 hold, line 5 (a + b = b) fails.
  const [a, b] = [3, 3];
  assert.ok(a * a === a * b && a * a - b * b === a * b - b * b && (a + b) * (a - b) === b * (a - b));
  assert.notEqual(a + b, b);
  // Section 2: multiples of 3 have square a multiple of 3; 3k + 1 and 3k + 2 give remainder 1.
  assert.ok(INTEGERS.every((n) => (n * n) % 3 !== 0 || n % 3 === 0));
  assert.ok(range(0, 500).every((k) => (3 * k + 1) ** 2 % 3 === 1 && (3 * k + 2) ** 2 % 3 === 1));
  // Faded: 2^n > n for every positive integer n, and 2k >= k + 1 for k >= 1.
  assert.ok(range(1, 60).every((n) => 2 ** n > n)); assert.ok(range(1, 100).every((k) => 2 * k >= k + 1));
  // From drill to exam: f(x) = x^3 - 3x + 1 has three real roots.
  const f = (x) => x ** 3 - 3 * x + 1;
  assert.deepEqual([f(-2), f(-1), f(0), f(1), f(2)], [-1, 3, 1, -1, 3]);
  const fine = range(-3000, 3000).map((i) => i / 1000);
  const signChanges = fine.slice(1).filter((x, i) => Math.sign(f(x)) !== Math.sign(f(fine[i]))).length;
  assert.equal(signChanges, 3);
});

test('the faded blanks are the values worked out here', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, ['5', '0', '3', 'induction']);
});
