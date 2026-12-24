// Checks for the Beyond A-level "Necessary and sufficient" page (src/pages/courses/beyond/logic-necessary-sufficient.html)
// that a general test cannot make:
//  - every multiple-choice question is listed below with its right option, and each condition is classified HERE as
//    sufficient, necessary, both or neither by running it over whole numbers in a range or a grid of real numbers;
//  - for a question asking for "the" necessary (or sufficient, or both) option, every option is classified, so a
//    second right option fails the test;
//  - the numbers in the worked examples and faded examples are recomputed;
//  - the page has the parts every logic page needs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readBeyondPage, checkCases, checkEveryQuestion, checkExamStyle, checkLogicPageParts,
  range, isEven, isMultipleOf, REAL_GRID,
} from './support/beyond-logic-checks.mjs';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readBeyondPage('logic-necessary-sufficient');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const WHOLE = range(1, 2000);
const FINE_GRID = range(-4000, 4000).map((i) => i / 400); // -10 to 10 in steps of 0.0025
const BOTH = 'necessary and sufficient';
const SUFFICIENT = 'sufficient but not necessary';
const NECESSARY = 'necessary but not sufficient';
const NEITHER = 'neither necessary nor sufficient';

/** How condition C relates to statement S over the cases in the domain. */
function classify(domain, condition, statement) {
  const isSufficient = domain.every((value) => !condition(value) || statement(value));
  const isNecessary = domain.every((value) => !statement(value) || condition(value));
  if (isSufficient && isNecessary) return BOTH;
  if (isSufficient) return SUFFICIENT;
  if (isNecessary) return NECESSARY;
  return NEITHER;
}
/** Classifies a list of options, returning the indexes of those with the wanted relation. */
const optionsThatAre = (domain, statement, conditions, wanted) => conditions.map((c) => classify(domain, c, statement)).flatMap((kind, index) => (kind === wanted ? [index] : []));

const isIncreasing = (f) => FINE_GRID.slice(1).every((x, i) => f(FINE_GRID[i]) < f(x));
const PAIRS = range(1, 40).flatMap((m) => range(1, 40).map((n) => [m, n]));

const CASES = [
  { raw: 'Which sentence says the same as &ldquo;Q is necessary for P', correct: 'If P then Q' },
  { raw: 'is a multiple of 3&rdquo; is &hellip; for', correct: NECESSARY,
    check: () => assert.equal(classify(WHOLE, isMultipleOf(3), isMultipleOf(6)), NECESSARY) },
  { raw: '&ldquo;{m:x>0}&rdquo; is &hellip; for &ldquo;{m:x^3>0}', correct: BOTH,
    check: () => assert.equal(classify(REAL_GRID, (x) => x > 0, (x) => x ** 3 > 0), BOTH) },
  { raw: '&ldquo;{m:x>1}&rdquo; is &hellip; for &ldquo;{m:x^2>2}', correct: NEITHER,
    check: () => { assert.equal(classify(REAL_GRID, (x) => x > 1, (x) => x * x > 2), NEITHER); assert.ok(1.1 ** 2 < 2); } },
  { raw: '&ldquo;{m:f\'(a)=0}&rdquo; is &hellip; for', correct: NECESSARY,
    check: () => {
      // f(x) = x^3: f'(0) = 0, but f is increasing through 0, so 0 is not a local maximum or minimum.
      const cube = (x) => x ** 3;
      assert.equal(3 * 0 ** 2, 0);
      assert.ok(cube(-0.001) < cube(0) && cube(0) < cube(0.001));
    } },
  { raw: 'sufficient condition for {m:x^2<1}', correct: '0<x<1',
    check: () => {
      const conditions = [(x) => x > 0 && x < 1, (x) => x < 1, (x) => x > -1, (x) => Math.abs(x) <= 1, (x) => x * x < 2];
      const sufficient = conditions.map((c) => FINE_GRID.every((x) => !c(x) || x * x < 1));
      assert.deepEqual(sufficient, [true, false, false, false, false]);
    } },
  { raw: 'necessary but not sufficient for &ldquo;{m:n} is a multiple of 18', correct: 'n is a multiple of 6',
    check: () => {
      const conditions = [isMultipleOf(6), isMultipleOf(36), (n) => n % 2 === 0 && n % 9 === 0, isMultipleOf(12), (n) => !isEven(n)];
      assert.deepEqual(conditions.map((c) => classify(WHOLE, c, isMultipleOf(18))), [NECESSARY, SUFFICIENT, BOTH, NEITHER, NEITHER]);
    } },
  { raw: 'two different real roots?', correct: 'b^2>4',
    check: () => {
      const twoRoots = (b) => b * b - 4 > 0;
      const conditions = [(b) => b * b > 4, (b) => b > 2, (b) => b !== 0, (b) => b * b >= 4, (b) => Math.abs(b) > 1];
      assert.deepEqual(optionsThatAre(FINE_GRID, twoRoots, conditions, BOTH), [0]);
      assert.equal(classify(FINE_GRID, conditions[3], twoRoots), NECESSARY); // b = 2 gives a repeated root
    } },
  { raw: 'Kim solves', correct: 'x=7 is a solution, but the solution x=0 has been lost',
    check: () => { assert.deepEqual(range(-20, 20).filter((x) => x * (x - 5) === 2 * x), [0, 7]); } },
  { raw: 'which step goes both ways', correct: 'From x+3=7 to x=4',
    check: () => {
      const steps = [[(x) => x + 3 === 7, (x) => x === 4], [(x) => x === 2, (x) => x * x === 4], [(x) => x * x === x, (x) => x === 1], [(x) => Math.abs(x) === 3, (x) => x === 3], [(x) => 2 * x === x, () => false]];
      const both = steps.map(([before, after]) => range(-20, 20).every((x) => before(x) === after(x)));
      assert.deepEqual(both, [true, false, false, false, false]);
    } },
  { raw: 'which step can add a value that is not a solution', correct: 'Multiplying both sides by x-3',
    check: () => { assert.equal((3 - 1) * (3 - 3), 2 * (3 - 3)); } },
  { raw: 'Every rhombus is a parallelogram', correct: 'Being a parallelogram is necessary but not sufficient for being a rhombus' },
  { raw: 'A implies B and B implies A', correct: 'A is necessary and sufficient for B' },
  { raw: 'Dev says', correct: 'Dev has shown sufficient, not necessary',
    check: () => { assert.equal(classify(REAL_GRID, (x) => x > 5, (x) => x * x > 25), SUFFICIENT); assert.ok((-6) ** 2 > 25 && !(-6 > 5)); } },
  { raw: 'Fay says', correct: 'n=2 has n^2 a multiple of 4 but n is not',
    check: () => assert.equal(classify(WHOLE, (n) => (n * n) % 4 === 0, isMultipleOf(4)), NECESSARY) },
  { raw: 'Gus squares', correct: 'Squaring goes one way only' },
  { raw: 'are both odd&rdquo; is &hellip; for', correct: BOTH,
    check: () => { assert.ok(PAIRS.every(([a, b]) => (!isEven(a) && !isEven(b)) === !isEven(a * b))); } },
  { raw: '&ldquo;{m:x^2=x}&rdquo; is &hellip; for &ldquo;{m:x=1}', correct: NECESSARY,
    check: () => assert.equal(classify(range(-50, 50), (x) => x * x === x, (x) => x === 1), NECESSARY) },
  { raw: 'For a triangle with sides', correct: BOTH,
    check: () => {
      // Cosine rule: with c the longest side, a^2 + b^2 = c^2 exactly when the angle opposite c is 90 degrees.
      const triples = range(1, 20).flatMap((a) => range(a, 20).flatMap((b) => range(b, Math.min(a + b - 1, 30)).map((c) => [a, b, c])));
      for (const [a, b, c] of triples) {
        const cosC = (a * a + b * b - c * c) / (2 * a * b);
        assert.equal(a * a + b * b === c * c, Math.abs(cosC) < 1e-12);
      }
    } },
  // Exam style
  { raw: 'to satisfy {m:x^2-5x+6<0}', correct: 'C x>2',
    check: () => {
      const statement = (x) => x * x - 5 * x + 6 < 0;
      const conditions = [(x) => x > 2 && x < 3, (x) => x > 2.5 && x < 3, (x) => x > 2, (x) => x > 2.5, (x) => x < 2 || x > 3];
      assert.deepEqual(conditions.map((c) => classify(FINE_GRID, c, statement)), [BOTH, SUFFICIENT, NECESSARY, NEITHER, NEITHER]);
    } },
  { raw: 'sufficient condition for {m:mn} to be a multiple of 6', correct: 'C m is even and n is a multiple of 3',
    check: () => {
      const conditions = [([m]) => isEven(m), ([m, n]) => (m + n) % 6 === 0, ([m, n]) => isEven(m) && n % 3 === 0, ([m, n]) => m % 3 === 0 && n % 3 === 0, ([m, n]) => m % 6 === 0 || isEven(n)];
      const sufficient = conditions.map((c) => PAIRS.every((pair) => !c(pair) || (pair[0] * pair[1]) % 6 === 0));
      assert.deepEqual(sufficient, [false, false, true, false, false]);
    } },
  { raw: 'let P be the statement {m:x^3>x}', correct: 'F I and III only',
    check: () => {
      const p = (x) => x ** 3 > x; const q = (x) => x > 1;
      const isNecessaryForQ = FINE_GRID.every((x) => !q(x) || p(x));
      const isSufficientForQ = FINE_GRID.every((x) => !p(x) || q(x));
      const third = FINE_GRID.every((x) => p(x) === (x > 1 || (x > -1 && x < 0)));
      assert.deepEqual([isNecessaryForQ, isSufficientForQ, third], [true, false, true]);
    } },
  { raw: 'Let {m:f(x)=x^3+kx}', correct: 'B k>=0',
    check: () => {
      const ks = range(-40, 40).map((i) => i / 10);
      const increasing = (k) => isIncreasing((x) => x ** 3 + k * x);
      assert.ok(ks.every((k) => increasing(k) === (k >= 0)));
      const conditions = [(k) => k > 0, (k) => k >= 0, (k) => k >= -1, (k) => k === 0, (k) => k > -3];
      assert.deepEqual(optionsThatAre(ks, (k) => k >= 0, conditions, BOTH), [1]);
      assert.ok(0.375 > 0 && (-0.5) ** 3 - -0.5 === 0.375);
    } },
  { raw: 'let P be &ldquo;{m:n} is a multiple of 4&rdquo;, Q be', correct: 'B P is necessary and sufficient for Q',
    check: () => {
      const p = isMultipleOf(4); const q = (n) => (n * n) % 8 === 0; const r = isEven;
      const truths = [
        classify(WHOLE, p, q) === SUFFICIENT,
        classify(WHOLE, p, q) === BOTH,
        WHOLE.every((n) => !r(n) || q(n)),
        classify(WHOLE, r, p) === BOTH,
        classify(WHOLE, q, r) === NECESSARY,
        classify(WHOLE, p, r) === NEITHER,
      ];
      assert.deepEqual(truths, [false, true, false, false, false, false]);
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
  checkLogicPageParts(WHOLE_PAGE, { id: 'logic-necessary-sufficient', nextId: 'logic-quantifiers', nextTitle: 'For all, for some, there exists', numberedSections: 3 });
  assert.doesNotMatch(SOURCE, /code 1|codes? 1 to 4|a code is used/i, 'no number codes for the four answers');
  assert.match(SOURCE, /href="habit-work-backwards.html"/, 'squaring both sides is cross-referred, not retold');
  assert.doesNotMatch(SOURCE, /sqrt\(x\+2\)/, 'the square-root example is told once, in Work backwards');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  assert.equal(classify(WHOLE, isMultipleOf(12), isMultipleOf(4)), SUFFICIENT);
  assert.equal(classify(REAL_GRID, (x) => x > 3, (x) => x * x > 9), SUFFICIENT);
  assert.equal(classify(WHOLE, (n) => !isEven(n), (n) => !isEven(n * n)), BOTH);
  assert.equal(classify(REAL_GRID, (x) => x === 2, (x) => x * x === 4), SUFFICIENT);
  // Section 2 worked example: (a) to (e) for x^2 > 4.
  const statement = (x) => x * x > 4;
  const conditions = [(x) => x > 3, (x) => Math.abs(x) > 2, (x) => x > 1, (x) => x !== 0, (x) => x > 2];
  assert.deepEqual(conditions.map((c) => classify(FINE_GRID, c, statement)), [SUFFICIENT, BOTH, NEITHER, NECESSARY, SUFFICIENT]);
  // Faded: even is necessary but not sufficient for a multiple of 10; 2 is the smallest even non-multiple.
  assert.equal(classify(WHOLE, isEven, isMultipleOf(10)), NECESSARY);
  // Section 3: (x - 1)/(x - 3) = 2/(x - 3) has no solution; multiplying gives x = 3.
  assert.deepEqual(range(-50, 50).filter((x) => x !== 3 && (x - 1) / (x - 3) === 2 / (x - 3)), []);
  // Faded: x^3 = 4x has solutions -2, 0, 2.
  assert.deepEqual(range(-20, 20).filter((x) => x ** 3 === 4 * x), [-2, 0, 2]);
  // Flip it: x^2 = 3x has 0 and 3, both satisfy x^3 = 9x, and -3 satisfies x^3 = 9x only.
  assert.ok([0, 3].every((x) => x ** 3 === 9 * x) && (-3) ** 3 === 9 * -3 && (-3) ** 2 !== 3 * -3);
  // From drill to exam: x^2 + px + q = 0 has two different positive roots exactly when p^2 > 4q, p < 0, q > 0.
  const grid = range(-12, 12).map((i) => i / 2);
  for (const p of grid) for (const q of grid) {
    const discriminant = p * p - 4 * q;
    const roots = discriminant > 0 ? [(-p - Math.sqrt(discriminant)) / 2, (-p + Math.sqrt(discriminant)) / 2] : [];
    const twoPositive = roots.length === 2 && roots.every((root) => root > 0);
    assert.equal(twoPositive, discriminant > 0 && p < 0 && q > 0, `p = ${p}, q = ${q}`);
  }
  // The counterexample quadratics: x^2 - x + 1 (no real roots), x^2 + 3x + 1 (two negative), x^2 - x - 2 = (x - 2)(x + 1).
  assert.ok(1 - 4 < 0); assert.ok(9 - 4 > 0 && -3 < 0 && 1 > 0); assert.equal(2 * 2 - 2 - 2, 0); assert.equal(1 + 1 - 2, 0);
});

test('the faded blanks are the values worked out here', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, ['yes', 'no', '-2', 'yes', '2', 'sufficient', '0', '3']);
});

test('the reviewed wordings stay fixed', () => {
  assert.doesNotMatch(SOURCE, /often offer both sentences/);
  assert.match(SOURCE, /check which side each option is written from/);
  assert.match(SOURCE, /\(\(4k\) squared = 16k squared\)/);
  assert.ok(range(1, 200).every((k) => (4 * k) ** 2 === 16 * k * k));
});
