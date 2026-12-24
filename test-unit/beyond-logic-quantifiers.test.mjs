// Checks for the Beyond A-level "For all, for some, there exists" page (src/pages/courses/beyond/logic-quantifiers.html)
// that a general test cannot make:
//  - every multiple-choice question is listed below with its right option, and each statement is evaluated HERE over
//    whole numbers in a range, a grid of real numbers, or the sample functions and sequences the page names;
//  - each "which is the negation" question is checked by building the statement and every option as quantified
//    sentences over many random finite relations: the right option must disagree with the statement every time, and
//    each wrong option must agree with it at least once;
//  - the numbers in the worked examples and faded examples are recomputed;
//  - the page has the parts every logic page needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readBeyondPage, checkCases, checkEveryQuestion, checkExamStyle, checkLogicPageParts,
  range, isPrime, isEven, isMultipleOf, REAL_GRID,
} from './support/beyond-logic-checks.mjs';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readBeyondPage('logic-quantifiers');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const WHOLE = range(1, 2000);
const forAll = (list, holds) => list.every(holds);
const exists = (list, holds) => list.some(holds);

// Random finite relations, from a fixed seed so the test is repeatable.
let seed = 12345;
const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
/** Many small worlds: a list of first values, a list of second values, and a random relation between them. */
const WORLDS = range(1, 400).map(() => {
  const firsts = range(0, 1 + Math.floor(random() * 3));
  const seconds = range(0, 1 + Math.floor(random() * 3));
  const table = new Map(firsts.flatMap((x) => seconds.map((y) => [`${x},${y}`, random() < 0.5])));
  return { firsts, seconds, relation: (x, y) => table.get(`${x},${y}`) };
});
/** The option is the negation of the statement in every world. */
const isNegationEverywhere = (statement, option) => WORLDS.every((world) => statement(world) !== option(world));

/** Every subset of a four-element set, as the set of x with P(x). */
const SUBSETS = range(0, 15).map((mask) => range(0, 3).filter((i) => mask & (1 << i)));

const CASES = [
  { raw: 'negation of &ldquo;exactly one real {m:x} has {m:g(x)=0}', correct: 'No real x has g(x)=0, or at least two do',
    check: () => {
      const exactlyOne = (zeros) => zeros.length === 1;
      const options = [(z) => z.length === 0 || z.length >= 2, (z) => z.length === 0, (z) => z.length >= 2, (z) => 4 - z.length === 1, (z) => z.length === 4];
      assert.deepEqual(options.map((option) => SUBSETS.every((zeros) => option(zeros) !== exactlyOne(zeros))), [true, false, false, false, false]);
      // g(x) = x^2 - 1: two zeros, and not exactly one non-zero value, so both statements are false.
      assert.equal(REAL_GRID.filter((x) => x * x - 1 === 0).length, 2);
    } },
  { raw: 'shows that &ldquo;for every real {m:x}, {m:x^2>=x}&rdquo; is false', correct: 'x=0.5',
    check: () => assert.deepEqual([2, 0.5, -1, 1].filter((x) => !(x * x >= x)), [0.5]) },
  // Section 1
  { raw: 'Which of these statements is true?', correct: 'There is a real x with x^2<x',
    check: () => {
      const truths = [
        forAll(REAL_GRID, (x) => x ** 3 >= x),
        exists(REAL_GRID, (x) => x * x < x),
        forAll(range(-50, 50), (n) => n * n > n),
        exists(REAL_GRID, (x) => x * x === -4),
        forAll(REAL_GRID, (x) => Math.abs(x) > 0),
      ];
      assert.deepEqual(truths, [false, true, false, false, false]);
    } },
  { raw: '{m:n^2+n+41} is prime&rdquo;. Which of these shows', correct: 'n=40',
    check: () => {
      assert.equal(40 * 40 + 40 + 41, 1681); assert.equal(41 * 41, 1681); assert.ok(!isPrime(1681));
      assert.ok(range(1, 39).every((n) => isPrime(n * n + n + 41)));
    } },
  { raw: 'For which set is', correct: '0<=x<=1',
    check: () => {
      const holds = (x) => x * x <= x;
      const sets = [REAL_GRID.filter((x) => x >= 0 && x <= 1), REAL_GRID.filter((x) => x > 0), range(-20, 20), REAL_GRID.filter((x) => x < 1), [0, 1, 2]];
      assert.deepEqual(sets.map((set) => forAll(set, holds)), [true, false, false, false, false]);
    } },
  { raw: 'To show that &ldquo;there is a real {m:x} with {m:f(x)=0}&rdquo; is false', correct: 'for every real x',
    check: () => {
      const statement = (w) => w.firsts.some((x) => w.relation(x, 0));
      assert.ok(isNegationEverywhere(statement, (w) => w.firsts.every((x) => !w.relation(x, 0))));
    } },
  // Section 2
  { raw: 'negation of &ldquo;for every real {m:x}, {m:x^2+1>2x}', correct: 'There is a real x with x^2+1<=2x',
    check: () => {
      const original = forAll(REAL_GRID, (x) => x * x + 1 > 2 * x);
      const options = [
        exists(REAL_GRID, (x) => x * x + 1 <= 2 * x),
        forAll(REAL_GRID, (x) => x * x + 1 <= 2 * x),
        exists(REAL_GRID, (x) => x * x + 1 < 2 * x),
        exists(REAL_GRID, (x) => x * x + 1 > 2 * x),
        forAll(REAL_GRID, (x) => x * x + 1 < 2 * x),
      ];
      assert.equal(original, false);
      assert.deepEqual(options, [true, false, false, true, false]); // only the first is true when the original is false
      // and pointwise: the opposite of a > b is a <= b, so at x = 1 the strict option fails
      assert.equal(1 + 1 < 2, false);
    } },
  { raw: 'negation of &ldquo;there is a positive integer {m:n} such that {m:n^2+1} is a multiple of 3', correct: 'For every positive integer n, n^2+1 is not a multiple of 3',
    check: () => {
      assert.ok(forAll(WHOLE, (n) => (n * n + 1) % 3 !== 0));
      const statement = (w) => w.firsts.some((x) => w.relation(x, 0));
      const options = [(w) => w.firsts.every((x) => !w.relation(x, 0)), (w) => w.firsts.some((x) => !w.relation(x, 0)), (w) => w.firsts.every((x) => w.relation(x, 0))];
      assert.deepEqual(options.map((option) => isNegationEverywhere(statement, option)), [true, false, false]);
    } },
  { raw: 'negation of &ldquo;every prime {m:p} greater than 2', correct: 'Some prime p greater than 2 has p^2 not leaving remainder 1',
    check: () => {
      assert.ok(forAll(WHOLE.filter((p) => isPrime(p) && p > 2), (p) => (p * p) % 8 === 1));
      assert.equal((2 * 2) % 8, 4); // p = 2 makes the "drops the condition" option true
      // Abstract check with condition C(x) and conclusion Q(x): not (for all x, if C then Q) = some x with C and not Q.
      const statement = (w) => w.firsts.every((x) => !w.relation(x, 0) || w.relation(x, 1 % w.seconds.length));
      const right = (w) => w.firsts.some((x) => w.relation(x, 0) && !w.relation(x, 1 % w.seconds.length));
      assert.ok(isNegationEverywhere(statement, right));
    } },
  // Section 3
  { raw: 'For real numbers, which of these statements is true?', correct: 'For every x there is a y with x+y=0',
    check: () => {
      const grid = range(-20, 20).map((i) => i / 4);
      const truths = [
        exists(grid, (y) => forAll(grid, (x) => x + y === 0)),
        forAll(grid, (x) => exists(grid, (y) => x + y === 0)),
        forAll(grid, (x) => exists(grid, (y) => x * y === 1)),
        exists(grid, (y) => forAll(grid, (x) => y > x * x)),
      ];
      assert.deepEqual(truths, [false, true, false, false]);
    } },
  { raw: 'negation of &ldquo;for every real {m:e>0} there is a positive integer {m:N}', correct: 'There is a real e>0 such that for every positive integer N, frac(1,N)>=e',
    check: () => {
      const statement = (w) => w.firsts.every((x) => w.seconds.some((y) => w.relation(x, y)));
      const options = [
        (w) => w.firsts.some((x) => w.seconds.every((y) => !w.relation(x, y))),
        (w) => w.firsts.some((x) => w.seconds.some((y) => !w.relation(x, y))),
        (w) => w.seconds.some((y) => w.firsts.every((x) => w.relation(x, y))),
        (w) => w.firsts.every((x) => w.seconds.every((y) => !w.relation(x, y))),
      ];
      assert.deepEqual(options.map((option) => isNegationEverywhere(statement, option)), [true, false, false, false]);
      // The fifth option uses > for the opposite of <: at 1/N = e it differs.
      assert.equal(1 / 2 > 0.5, false);
    } },
  { raw: 'For which function is S false?', correct: 'f(x)=x^2',
    check: () => {
      const wide = range(-2000, 2000).map((i) => i / 20);
      const boundedAbove = (f, bound) => forAll(wide, (x) => f(x) <= bound);
      assert.ok(boundedAbove(Math.sin, 1)); assert.ok(boundedAbove((x) => 1 / (1 + x * x), 1));
      assert.ok(boundedAbove((x) => -x * x, 0)); assert.ok(boundedAbove((x) => Math.cos(x) - 3, -2));
      assert.ok([1, 10, 1000].every((bound) => (Math.abs(bound) + 1) ** 2 > bound)); // x^2 passes every bound
    } },
  // Flip it
  { raw: 'f takes every real value', correct: 'For every real y there is a real x with f(x)=y' },
  { raw: 'there is no largest prime', correct: 'For every prime p there is a prime q with q>p',
    check: () => {
      const statement = (w) => w.firsts.some((x) => w.seconds.every((y) => w.relation(x, y))); // there is p with every q <= p
      assert.ok(isNegationEverywhere(statement, (w) => w.firsts.every((x) => w.seconds.some((y) => !w.relation(x, y)))));
    } },
  // Spot the mistake
  { raw: 'Ana checks', correct: 'Examples cannot prove',
    check: () => assert.ok(forAll(range(-500, 500), (n) => isEven(n * n - n))) },
  { raw: 'Ben writes', correct: 'The quantifier must change',
    check: () => { assert.ok(exists(REAL_GRID, (x) => x * x !== 2)); assert.ok(Math.abs(Math.SQRT2 ** 2 - 2) < 1e-12); } },
  { raw: 'Cara says', correct: 'y is chosen after x',
    check: () => { assert.ok(forAll(REAL_GRID, (x) => x + 1 > x)); assert.equal(exists(REAL_GRID, (y) => forAll(REAL_GRID, (x) => y > x)), false); } },
  // Mixed review
  { raw: '{m:2^n>n^2}', correct: 'n=3',
    check: () => {
      assert.deepEqual([1, 3, 5, 10].filter((n) => !(2 ** n > n * n)), [3]);
    } },
  { raw: '{m:x^3=x+1}', correct: 'Yes: g(x)=x^3-x-1',
    check: () => { const g = (x) => x ** 3 - x - 1; assert.equal(g(1), -1); assert.equal(g(2), 5); assert.ok(range(-10, 10).every((n) => n ** 3 !== n + 1)); } },
  { raw: 'every even number greater than 2 is the sum of two primes', correct: 'There is an even number greater than 2 that is not' },
  // Exam style
  { raw: 'there is a prime {m:p} with {m:n<p<2n}&rdquo;?', correct: 'C There is a positive integer n such that every prime p satisfies p<=n or p>=2n',
    check: () => {
      const statement = (w) => w.firsts.every((x) => w.seconds.some((y) => w.relation(x, y)));
      const options = {
        A: (w) => w.firsts.every((x) => !w.seconds.some((y) => w.relation(x, y))),
        B: (w) => w.firsts.some((x) => w.seconds.some((y) => !w.relation(x, y))),
        C: (w) => w.firsts.some((x) => w.seconds.every((y) => !w.relation(x, y))),
        D: (w) => w.firsts.every((x) => w.seconds.every((y) => !w.relation(x, y))),
        F: (w) => w.firsts.every((x) => w.seconds.some((y) => !w.relation(x, y))),
      };
      assert.deepEqual(Object.entries(options).filter(([, option]) => isNegationEverywhere(statement, option)).map(([letter]) => letter), ['C']);
      // E uses "and": p <= n and p >= 2n is not the negation of n < p < 2n (p = n is a case).
      assert.ok(range(1, 30).some((n) => range(1, 80).some((p) => (p <= n && p >= 2 * n) !== !(n < p && p < 2 * n))));
      // The original is false at n = 1.
      assert.equal(range(2, 1).some(isPrime), false);
      assert.equal(WHOLE.filter(isPrime).some((p) => 1 < p && p < 2), false);
    } },
  { raw: 'A function f, defined for all real numbers, has this property', correct: 'B I only',
    check: () => {
      const hasProperty = (f) => forAll(REAL_GRID, (x) => f(Math.abs(x) + 1) > f(x));
      const bounded = (x) => -1 / (1 + x * x);
      const square = (x) => x * x;
      assert.ok(hasProperty(bounded) && hasProperty(square));
      assert.ok(forAll(REAL_GRID, (x) => bounded(x) < 0)); // II fails for this f
      assert.ok(square(-1) > square(0)); // not increasing, so III fails
    } },
  { raw: 'Which one of the following statements is true?', correct: 'B There is a real y such that for every real x, y<=x^2',
    check: () => {
      const grid = range(-40, 40).map((i) => i / 4);
      const fine = range(1, 4000).map((i) => i / 400);
      const truths = [
        forAll(grid, (x) => exists(grid, (y) => x * y === 1)),
        exists(grid, (y) => forAll(grid, (x) => y <= x * x)),
        forAll([2], (x) => exists(range(-5, 5), (n) => n * n === x)),
        exists(range(-30, 30), (n) => forAll(range(-30, 30), (m) => m < n)),
        forAll(fine, (x) => exists(fine, (y) => y * y < x && x < y)),
      ];
      assert.deepEqual(truths, [false, true, false, false, false]);
    } },
  { raw: '{m:u_n=frac((-1)^n, n)}', correct: 'F I and III only',
    check: () => {
      const u = (n) => (-1) ** n / n;
      const terms = range(1, 5000);
      const first = [1, 0.5, 0.1, 0.01].every((e) => exists(range(1, 1000), (N) => forAll(terms.filter((n) => n > N), (n) => Math.abs(u(n)) < e)));
      const second = exists(range(1, 1000), (N) => forAll(terms.filter((n) => n > N), (n) => u(n) > 0));
      const third = forAll(range(1, 1000), (N) => exists(terms.filter((n) => n > N), (n) => u(n) < 0));
      assert.deepEqual([first, second, third], [true, false, true]);
      // The exact negation of II has u_n <= 0; it matches III only because no term is 0.
      assert.ok(forAll(terms, (n) => u(n) !== 0));
      const notSecond = forAll(range(1, 1000), (N) => exists(terms.filter((n) => n > N), (n) => u(n) <= 0));
      assert.equal(notSecond, third);
    } },
  { raw: '{m:n^2+3n+1} is odd&rdquo;. Which one', correct: 'A S is true',
    check: () => {
      assert.ok(forAll(WHOLE, (n) => !isEven(n * n + 3 * n + 1)));
      assert.ok(forAll(WHOLE, (n) => isEven(n * (n + 3))));
      assert.deepEqual([1, 2, 3].map((n) => n * n + 3 * n + 1), [5, 11, 19]);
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
  checkLogicPageParts(WHOLE_PAGE, { id: 'logic-quantifiers', nextId: 'logic-judging-proofs', nextTitle: 'Judging a proof', numberedSections: 3 });
  assert.doesNotMatch(SOURCE, /how many values of \{m:k\}/i, 'no finite-list counting drills');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // Section 1: odd n gives n^2 - 1 = 4k(k + 1), a multiple of 8.
  assert.ok(forAll(WHOLE.filter((n) => !isEven(n)), (n) => (n * n - 1) % 8 === 0));
  // x^2 >= x: false over the reals (0.5), true over the integers.
  assert.ok(0.25 < 0.5); assert.ok(forAll(range(-500, 500), (x) => x * x >= x));
  // x^2 + x + 1 >= 3/4 for every real x.
  assert.ok(forAll(REAL_GRID, (x) => x * x + x + 1 >= 0.75 - 1e-12));
  // Faded: n^2 + n is even.
  assert.ok(forAll(WHOLE, (n) => isEven(n * n + n)));
  // Section 2: a multiple of 6 and of 4 is a multiple of 12, and 12 is not a multiple of 24.
  assert.ok(forAll(WHOLE, (n) => !(isMultipleOf(6)(n) && isMultipleOf(4)(n)) || isMultipleOf(12)(n)));
  assert.ok(!isMultipleOf(24)(12));
  // Section 3: for every n there is m > n (m = n + 1); no single m beats every n.
  assert.ok(forAll(WHOLE, (n) => n + 1 > n)); assert.equal(exists(WHOLE, (m) => forAll(WHOLE, (n) => m > n)), false);
  // From drill to exam: f(x) = x^2 - 2x = (x - 1)^2 - 1 has least value -1 and passes every k at x = abs(k) + 3.
  const f = (x) => x * x - 2 * x;
  assert.ok(forAll(REAL_GRID, (x) => Math.abs(f(x) - ((x - 1) ** 2 - 1)) < 1e-9 && f(x) >= -1));
  assert.ok(forAll(range(-100, 100), (k) => f(Math.abs(k) + 3) >= k));
});

test('the faded blanks are the values worked out here', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, ['even', 'true', 'is;exists', '10', 'every;all;each', 'is;exists']);
});

test('the added key-idea claims hold: the order of quantifiers, counting words, vacuous truth and "any"', () => {
  // "There is a y such that for every x" implies "for every x there is a y", in every world; the reverse fails in some.
  const thereIsYForEveryX = (w) => exists(w.seconds, (y) => forAll(w.firsts, (x) => w.relation(x, y)));
  const forEveryXThereIsY = (w) => forAll(w.firsts, (x) => exists(w.seconds, (y) => w.relation(x, y)));
  assert.ok(WORLDS.every((w) => !thereIsYForEveryX(w) || forEveryXThereIsY(w)));
  assert.ok(WORLDS.some((w) => forEveryXThereIsY(w) && !thereIsYForEveryX(w)));
  // Counting words and their negations, over every subset of a four-element set.
  const subsets = range(0, 15).map((mask) => range(0, 3).filter((i) => mask & (1 << i)).length);
  assert.ok(subsets.every((count) => !(count >= 1) === (count === 0)));
  assert.ok(subsets.every((count) => !(count <= 1) === (count >= 2)));
  assert.ok(subsets.every((count) => !(count === 1) === (count === 0 || count >= 2)));
  // "Every X is Y" with no X is true: a for-all over an empty list holds.
  assert.equal(forAll([], () => false), true);
  assert.match(SOURCE, /vacuously true/);
  assert.match(SOURCE, /but not the reverse/);
  assert.match(SOURCE, /is there any \{m:x\} &hellip;\?&rdquo; it means some/);
});
