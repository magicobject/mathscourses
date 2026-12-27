// The Logic topic page (src/pages/courses/a-level/proof-logic.html): every answer key, every multiple-choice key and
// every true-or-false claim the page builds a question or a worked example on is recomputed here by brute force over a
// finite range, from small tables of the statements the page uses. A wrong key, or a claim that is false on the range,
// fails the build. The range is a check, not a proof: the page gives the proofs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EIGHTS, FIGURES, FOUR_CASES, NINES_AND_FIFTEENS, RAYS, REGIONS } from '../src/book/alevel/figures/proof-logic.mjs';

const PAGE = readFileSync(new URL('../src/pages/courses/a-level/proof-logic.html', import.meta.url), 'utf8');

// ---- the page's questions, read from the source ----
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const questionBlocks = PAGE.split(/(?=<div class="q")/).slice(1).map((block) => {
  const opening = /^<div class="q"([^>]*)>/.exec(block)[1];
  const qtext = /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '';
  const options = [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li([^>]*)>([\s\S]*?)<\/li>/g)]
    .map(([, attributes, text]) => ({ text: plain(text), isMarkedCorrect: /\bdata-correct\b/.test(attributes) }));
  const answers = /data-answers="([^"]*)"/.exec(opening)?.[1] ?? null;
  return { qtext, isMultipleChoice: /data-type="mc"/.test(opening), options, answers };
});

/** The one question whose question text contains `find`. */
function questionWith(find) {
  const found = questionBlocks.filter((question) => question.qtext.includes(find));
  assert.equal(found.length, 1, `"${find}" should match exactly one question, matched ${found.length}`);
  return found[0];
}

/**
 * A multiple-choice question: `keys` pairs a piece of each option's text with whether that option is the right one,
 * as computed from the maths. Exactly one must be right, and it must be the option marked data-correct.
 */
function checkMultipleChoice(find, keys) {
  const question = questionWith(find);
  assert.ok(question.isMultipleChoice, `${find}: is multiple choice`);
  assert.equal(question.options.length, 3, `${find}: three options`);
  assert.equal(keys.length, 3, `${find}: a key for each option`);
  assert.equal(keys.filter(([, isRight]) => isRight).length, 1, `${find}: the maths makes exactly one option right`);
  for (const [piece, isRight] of keys) {
    const exact = question.options.filter((option) => option.text === piece);
    const matching = exact.length ? exact : question.options.filter((option) => option.text.includes(piece));
    assert.equal(matching.length, 1, `${find}: "${piece}" should match one option`);
    assert.equal(matching[0].isMarkedCorrect, isRight, `${find}: "${piece}" is ${isRight ? 'right' : 'wrong'} by the maths`);
  }
}

/** A typed question: its first listed answer equals the computed value. */
function checkTypedKey(find, computed) {
  const question = questionWith(find);
  assert.ok(question.answers !== null, `${find}: has an answer key`);
  assert.equal(Number(question.answers.split(';')[0]), computed, `${find}: key`);
}

// ---- the domains and the statements ----
const POSITIVE_INTEGERS = Array.from({ length: 3000 }, (_, i) => i + 1);
const INTEGERS = Array.from({ length: 801 }, (_, i) => i - 400);
const REALS = [...Array.from({ length: 161 }, (_, i) => -20 + i * 0.25), -5, -2.5, -0.5, 0.5, 2.5, 3.5];

const isMultipleOf = (k) => (n) => n % k === 0;
const isEven = (n) => n % 2 === 0;
const isOdd = (n) => !isEven(n);
const isPrime = (n) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
};
const lastDigit = (n) => n % 10;

/** "for every case in the domain, if A then B" */
const implies = (domain, a, b) => domain.every((value) => !a(value) || b(value));
/** the cases in the domain that make A true and B false, in order */
const counterexamples = (domain, a, b) => domain.filter((value) => a(value) && !b(value));
const areEquivalent = (domain, a, b) => implies(domain, a, b) && implies(domain, b, a);
/** How the condition stands to the target: the words the page's options use. */
function conditionFor(domain, condition, target) {
  const isSufficient = implies(domain, condition, target);
  const isNecessary = implies(domain, target, condition);
  if (isSufficient && isNecessary) return 'necessary and sufficient';
  if (isSufficient) return 'sufficient but not necessary';
  if (isNecessary) return 'necessary but not sufficient';
  return 'neither necessary nor sufficient';
}
const countIn = (from, to, statement) => POSITIVE_INTEGERS.filter((n) => n >= from && n <= to && statement(n)).length;
const smallest = (statement) => POSITIVE_INTEGERS.find(statement);

// ---- warm-up ----
test('warm-up: the keys and the facts behind them', () => {
  checkTypedKey('Claim: {m:4n+1} is prime', smallest((n) => !isPrime(4 * n + 1)));
  // the converse recap: 100 to 25 is true, its converse is false at 50
  assert.ok(implies(POSITIVE_INTEGERS, isMultipleOf(100), isMultipleOf(25)));
  assert.equal(counterexamples(POSITIVE_INTEGERS, isMultipleOf(25), isMultipleOf(100))[0], 25);
  assert.ok(isMultipleOf(25)(50) && !isMultipleOf(100)(50));
  checkMultipleChoice('of &ldquo;if n is a multiple of 100', [
    ['If n is a multiple of 25, then n is a multiple of 100', true],
    ['If n is not a multiple of 100', false],
    ['n is a multiple of 100 and n is a multiple of 25', false],
  ]);
  const roots = REALS.filter((x) => x * x === 36);
  assert.deepEqual(roots.sort((a, b) => a - b), [-6, 6]);
  checkTypedKey('The equation {m:x^2=36}', -6);
});

// ---- lesson 1 ----
test('lesson 1: and, or, not', () => {
  // worked example with n = 15
  assert.ok(isOdd(15) && isMultipleOf(5)(15));
  assert.ok(isEven(15) || isMultipleOf(3)(15));
  assert.ok(!(isEven(15) && 15 > 10));
  // negating "n is even and n > 10" gives "n is odd or n <= 10", for every positive integer tried
  for (const n of POSITIVE_INTEGERS) assert.equal(!(isEven(n) && n > 10), isOdd(n) || n <= 10, `n = ${n}`);
  for (const n of POSITIVE_INTEGERS) assert.equal(!(isMultipleOf(2)(n) || isMultipleOf(7)(n)), !isMultipleOf(2)(n) && !isMultipleOf(7)(n), `n = ${n}`);
  // the faded example: 1 to 10, even or a multiple of 3, then and
  assert.equal(countIn(1, 10, (n) => isEven(n) || isMultipleOf(3)(n)), 7);
  assert.equal(countIn(1, 10, (n) => isEven(n) && isMultipleOf(3)(n)), 1);
  assert.match(PAGE, /That is <span class="blank" data-answers="7">/);
  assert.match(PAGE, /true for <span class="blank" data-answers="1">/);

  const firstPart = isEven(33);
  const secondPart = isMultipleOf(11)(33);
  checkMultipleChoice('Take {m:n=33}', [
    ['one of the two parts is true', (firstPart || secondPart) && firstPart !== secondPart],
    ['False, because 33 is odd', !(firstPart || secondPart)],
    ['both parts are true', firstPart && secondPart],
  ]);
  checkTypedKey('n is a multiple of 4 or n is a multiple of 6', countIn(1, 20, (n) => isMultipleOf(4)(n) || isMultipleOf(6)(n)));
  const negationOf = (n) => !(isOdd(n) && n > 5);
  const sameAsNegation = (option) => POSITIVE_INTEGERS.every((n) => option(n) === negationOf(n));
  checkMultipleChoice('negation of &ldquo;n is odd and n is greater than 5', [
    ['n is even or n is less than or equal to 5', sameAsNegation((n) => isEven(n) || n <= 5)],
    ['n is even and n is less than or equal to 5', sameAsNegation((n) => isEven(n) && n <= 5)],
    ['n is even or n is less than 5', sameAsNegation((n) => isEven(n) || n < 5)],
  ]);
  checkTypedKey('n is a multiple of 3 or n is a multiple of 5&rdquo; is false', countIn(1, 15, (n) => !(isMultipleOf(3)(n) || isMultipleOf(5)(n))));
});

// ---- lesson 2 ----
test('lesson 2: if A, then B', () => {
  assert.ok(implies(POSITIVE_INTEGERS, isMultipleOf(10), isEven));
  assert.ok(counterexamples(POSITIVE_INTEGERS, isMultipleOf(5), isMultipleOf(10)).slice(0, 2).join() === '5,15');
  assert.ok(implies(REALS, (x) => x > 5, (x) => x > 1));
  assert.ok(!implies(REALS, (x) => x > 1, (x) => x > 5) && 3 > 1 && !(3 > 5));
  assert.ok(areEquivalent(POSITIVE_INTEGERS, isEven, (n) => isOdd(n + 1)));
  assert.ok(implies(POSITIVE_INTEGERS, isMultipleOf(14), isEven));
  assert.match(PAGE, /\{m:n=2\*\}<span class="blank" data-answers="7">/);

  const breaks = (n) => isMultipleOf(3)(n) && !isOdd(n);
  checkMultipleChoice('&ldquo;if n is a multiple of 3, then n is odd&rdquo; is false', [
    ['{m:n=9}', breaks(9)],
    ['{m:n=6}', breaks(6)],
    ['{m:n=4}', breaks(4)],
  ]);
  // "x^2 > 16 only if x > 4" is "if x^2 > 16, then x > 4": false at x = -5, as the solution says
  assert.ok(25 > 16 && !(-5 > 4) && counterexamples(REALS, (x) => x * x > 16, (x) => x > 4).includes(-5));
  checkMultipleChoice('{m:x^2>16} only if {m:x>4}', [
    ['If {m:x^2>16}, then {m:x>4}', true],
    ['If {m:x>4}, then {m:x^2>16}', false],
    ['Both {m:x^2>16}', false],
  ]);
  const ifTwentyThenFour = implies(POSITIVE_INTEGERS, isMultipleOf(20), isMultipleOf(4));
  assert.ok(isMultipleOf(4)(8) && !isMultipleOf(20)(8));
  checkMultipleChoice('n is a multiple of 4 if n is a multiple of 20', [
    ['True. It means', ifTwentyThenFour],
    ['False, because 8', !ifTwentyThenFour],
    ['False, because it means', false],
  ]);
  checkTypedKey('if n is even, then {m:n^2+1} is prime', smallest((n) => isEven(n) && !isPrime(n * n + 1)));
  assert.ok(!isPrime(3 * 3 + 1) && !isPrime(7 * 7 + 1), 'the slips 3 and 7 give numbers that are not prime but are odd');
  const multipleOfBoth = (a, b) => (n) => isMultipleOf(a)(n) && isMultipleOf(b)(n);
  checkMultipleChoice('Which pair of statements can be joined by &ldquo;if and only if&rdquo;', [
    ['n is a multiple of 15; n is a multiple of 3 and n is a multiple of 5', areEquivalent(POSITIVE_INTEGERS, isMultipleOf(15), multipleOfBoth(3, 5))],
    ['n is a multiple of 12; n is a multiple of 2 and n is a multiple of 6', areEquivalent(POSITIVE_INTEGERS, isMultipleOf(12), multipleOfBoth(2, 6))],
    ['n is a multiple of 4; n is even', areEquivalent(POSITIVE_INTEGERS, isMultipleOf(4), isEven)],
  ]);
});

// ---- lesson 3 ----
test('lesson 3: the converse and the contrapositive', () => {
  // a statement and its contrapositive agree on every pair of conditions in this table; the converse need not
  const conditions = [isEven, isOdd, isMultipleOf(3), isMultipleOf(4), isMultipleOf(8), isMultipleOf(12), (n) => n % 4 === 1, (n) => lastDigit(n) === 5];
  for (const a of conditions) for (const b of conditions) {
    assert.equal(implies(POSITIVE_INTEGERS, a, b), implies(POSITIVE_INTEGERS, (n) => !b(n), (n) => !a(n)));
  }
  assert.ok(implies(POSITIVE_INTEGERS, isMultipleOf(8), isEven) && counterexamples(POSITIVE_INTEGERS, isEven, isMultipleOf(8)).includes(6));
  assert.ok(implies(POSITIVE_INTEGERS, (n) => lastDigit(n) === 5, isMultipleOf(5)));
  assert.equal(counterexamples(POSITIVE_INTEGERS, isMultipleOf(5), (n) => lastDigit(n) === 5)[0], 10);
  assert.ok(implies(POSITIVE_INTEGERS, (n) => isEven(n * n), isEven));
  assert.ok(implies(POSITIVE_INTEGERS, (n) => isEven(5 * n + 1), isOdd));
  assert.match(PAGE, /\{m:2\*\}<span class="blank" data-answers="5k">/);
  assert.equal(counterexamples(POSITIVE_INTEGERS, isMultipleOf(3), isMultipleOf(9))[0], 3);
  assert.ok(isMultipleOf(3)(6) && !isMultipleOf(9)(6));
  assert.ok(implies(POSITIVE_INTEGERS, (n) => isEven(n * n * n), isEven));
  for (let k = -50; k <= 50; k += 1) assert.equal((2 * k + 1) ** 3, 2 * (4 * k ** 3 + 6 * k ** 2 + 3 * k) + 1);

  checkMultipleChoice('contrapositive of &ldquo;if n is a multiple of 12', [
    ['If n is not a multiple of 3, then n is not a multiple of 12', implies(POSITIVE_INTEGERS, (n) => !isMultipleOf(3)(n), (n) => !isMultipleOf(12)(n))],
    ['If n is a multiple of 3, then n is a multiple of 12', implies(POSITIVE_INTEGERS, isMultipleOf(3), isMultipleOf(12))],
    ['If n is not a multiple of 12, then n is not a multiple of 3', implies(POSITIVE_INTEGERS, (n) => !isMultipleOf(12)(n), (n) => !isMultipleOf(3)(n))],
  ]);
  assert.ok(implies(REALS, (x) => x > 1, (x) => x * x > 1), 'the statement in the question is true');
  checkMultipleChoice('&ldquo;if {m:x>1}, then {m:x^2>1}&rdquo; is true', [
    ['If {m:x^2>1}, then {m:x>1}', implies(REALS, (x) => x * x > 1, (x) => x > 1)],
    ['If {m:x^2<=1}, then {m:x<=1}', implies(REALS, (x) => x * x <= 1, (x) => x <= 1)],
    ['If {m:x<=1}, then {m:x^2<=1}', implies(REALS, (x) => x <= 1, (x) => x * x <= 1)],
  ]);
  const leavesRemainderOne = (n) => n % 4 === 1;
  assert.ok(implies(POSITIVE_INTEGERS, leavesRemainderOne, isOdd));
  checkTypedKey('if n leaves remainder 1 when divided by 4', counterexamples(POSITIVE_INTEGERS, isOdd, leavesRemainderOne)[0]);
  // the claim "for every n, if n is odd, then n^2 + 1 is even" is true, so its negation is false
  assert.ok(implies(POSITIVE_INTEGERS, isOdd, (n) => isEven(n * n + 1)));
});

// ---- lesson 4 ----
test('lesson 4: necessary and sufficient conditions', () => {
  assert.equal(conditionFor(POSITIVE_INTEGERS, isMultipleOf(6), isEven), 'sufficient but not necessary');
  assert.equal(conditionFor(REALS, (x) => x > 3, (x) => x > 2), 'sufficient but not necessary');
  assert.ok(2.5 > 2 && !(2.5 > 3));
  assert.equal(conditionFor(POSITIVE_INTEGERS, (n) => lastDigit(n) === 0, isMultipleOf(10)), 'necessary and sufficient');
  assert.equal(conditionFor(POSITIVE_INTEGERS, isMultipleOf(9), isMultipleOf(15)), 'neither necessary nor sufficient');
  assert.equal(conditionFor(REALS, (x) => x === 2, (x) => x * x === 4), 'sufficient but not necessary');
  assert.match(PAGE, /also true when \{m:x=\}<span class="blank" data-answers="-2">/);

  const conditionQuestions = [
    ['&ldquo;n is a multiple of 8&rdquo; is &hellip;', conditionFor(POSITIVE_INTEGERS, isMultipleOf(8), isMultipleOf(4))],
    ['&ldquo;{m:x<1}&rdquo; is &hellip;', conditionFor(REALS, (x) => x < 1, (x) => x * x < 1)],
    ['&ldquo;n is odd&rdquo; is &hellip;', conditionFor(POSITIVE_INTEGERS, isOdd, isPrime)],
    ['&ldquo;{m:n+3} is even&rdquo; is &hellip;', conditionFor(POSITIVE_INTEGERS, (n) => isEven(n + 3), isOdd)],
    ['&ldquo;{m:x>0}&rdquo; is &hellip;', conditionFor(REALS, (x) => x > 0, (x) => x ** 3 > 0)],
    ['&ldquo;{m:n^2} is a multiple of 12&rdquo; is &hellip;', conditionFor(POSITIVE_INTEGERS, (n) => isMultipleOf(12)(n * n), isMultipleOf(6))],
  ];
  for (const [find, computed] of conditionQuestions) {
    const question = questionWith(find);
    const words = question.options.map((option) => option.text);
    assert.ok(words.includes(computed), `${find}: the right answer, ${computed}, is an option`);
    checkMultipleChoice(find, words.map((text) => [text, text === computed]));
  }
  const isNecessaryFor = (m) => implies(POSITIVE_INTEGERS, isMultipleOf(m), isMultipleOf(3));
  checkMultipleChoice('is a necessary condition for &ldquo;n is a multiple of m&rdquo;', [
    ['{m:m=10}', isNecessaryFor(10)],
    ['{m:m=21}', isNecessaryFor(21)],
    ['{m:m=25}', isNecessaryFor(25)],
  ]);
});

// ---- lesson 5 ----
test('lesson 5: for all and there exists', () => {
  assert.ok(POSITIVE_INTEGERS.every((n) => n * n >= n));
  assert.deepEqual(POSITIVE_INTEGERS.filter((n) => n * n === n + 12), [4]);
  assert.equal(smallest((n) => isOdd(3 * n + 1)), 2);
  assert.deepEqual(POSITIVE_INTEGERS.filter((n) => 3 * n + 1 === 22), [7]);
  assert.ok(isPrime(101) && !POSITIVE_INTEGERS.every((n) => !isPrime(n) || n < 100));
  // the order of the words, on a grid of reals: "for every x there is a bigger y" holds on the grid only when y may be
  // x + 1; "there is a y bigger than every x" fails because x = y is never smaller than y
  assert.ok(REALS.every((x) => x + 1 > x));
  assert.ok(!REALS.some((y) => REALS.concat([y]).every((x) => y > x)));
  assert.equal(smallest((n) => !isPrime(2 ** n + 1)), 3);
  assert.match(PAGE, /\{m:n=\}<span class="blank" data-answers="3">/);
  assert.match(PAGE, /\{m:2\^n\+1=\}<span class="blank" data-answers="9">/);

  const cubesAlwaysBigger = POSITIVE_INTEGERS.every((n) => n ** 3 > n ** 2);
  checkMultipleChoice('negation of &ldquo;for every positive integer n, {m:n^3>n^2}', [
    ['There is a positive integer n with {m:n^3<=n^2}', POSITIVE_INTEGERS.some((n) => n ** 3 <= n ** 2) === !cubesAlwaysBigger],
    ['For every positive integer n, {m:n^3<=n^2}', POSITIVE_INTEGERS.every((n) => n ** 3 <= n ** 2) === !cubesAlwaysBigger],
    ['There is a positive integer n with {m:n^3<n^2}', POSITIVE_INTEGERS.some((n) => n ** 3 < n ** 2) === !cubesAlwaysBigger],
  ]);
  checkTypedKey('{m:n^2+2} is not a multiple of 9', smallest((n) => isMultipleOf(9)(n * n + 2)));
  const small = POSITIVE_INTEGERS.slice(0, 60);
  checkMultipleChoice('n and m are positive integers. Which statement is true?', [
    ['For every n, there is an m such that', small.every((n) => small.some((m) => isEven(n + m)))],
    ['There is an m such that, for every n,', small.some((m) => small.every((n) => isEven(n + m)))],
    ['For every n, {m:n+1} is even', small.every((n) => isEven(n + 1))],
  ]);
  assert.ok(isMultipleOf(7)(21) && 21 % 5 === 1 && isMultipleOf(7)(14) && 14 % 5 !== 1);
  // "no positive integer n has n^2 + n + 1 even" is true, so its negation is false
  assert.ok(POSITIVE_INTEGERS.every((n) => isOdd(n * n + n + 1)));
});

// ---- flip it, spot the mistake, mixed review ----
test('flip it, spot the mistake and the mixed review', () => {
  const primeAboveTwo = (n) => isPrime(n) && n > 2;
  assert.ok(implies(POSITIVE_INTEGERS, primeAboveTwo, isOdd));
  assert.ok(counterexamples(POSITIVE_INTEGERS, isOdd, primeAboveTwo).includes(9));

  const squareMultipleOfFour = (n) => isMultipleOf(4)(n * n);
  assert.ok(implies(POSITIVE_INTEGERS, squareMultipleOfFour, isEven), 'the flip statement is true');
  const converseHolds = implies(POSITIVE_INTEGERS, isEven, squareMultipleOfFour);
  const contrapositiveHolds = implies(POSITIVE_INTEGERS, isOdd, (n) => !squareMultipleOfFour(n));
  checkMultipleChoice('if {m:n^2} is a multiple of 4, then n is even', [
    ['are both true', converseHolds && contrapositiveHolds],
    ['Only the contrapositive is true', contrapositiveHolds && !converseHolds],
    ['Only the converse is true', converseHolds && !contrapositiveHolds],
  ]);
  checkTypedKey('then n is a multiple of 54', counterexamples(POSITIVE_INTEGERS, (n) => isMultipleOf(6)(n) && isMultipleOf(9)(n), isMultipleOf(54))[0]);

  // spot the mistake
  assert.ok(5 ** 2 === (-5) ** 2 && 5 !== -5);
  assert.ok(implies(POSITIVE_INTEGERS, isMultipleOf(20), isMultipleOf(10)) && isMultipleOf(10)(30) && !isMultipleOf(20)(30));
  assert.ok(isOdd(1) && isEven(4), 'squares 1 and 4: one odd, one even');
  assert.ok(0 ** 2 === 5 * 0 && 5 ** 2 === 5 * 5);

  // mixed review
  const multipleOfFour = isMultipleOf(4)(20);
  const multipleOfFive = isMultipleOf(5)(20);
  checkMultipleChoice('Take {m:n=20}', [
    ['True: both parts are true', multipleOfFour && multipleOfFive],
    ['False: &ldquo;or&rdquo; means exactly one', false],
    ['False: 20 is not a multiple of 4', !multipleOfFour],
  ]);
  checkTypedKey('if n is odd, then {m:n^2+4} is prime', smallest((n) => isOdd(n) && !isPrime(n * n + 4)));
  assert.ok(!isPrime(11 * 11 + 4));
  const belowMinusTwoOnlyIfNegative = implies(REALS, (x) => x < -2, (x) => x < 0);
  checkMultipleChoice('{m:x<-2} only if {m:x<0}', [
    ['True: it says', belowMinusTwoOnlyIfNegative],
    ['False, because {m:x=-1}', !belowMinusTwoOnlyIfNegative],
    ['False, because {m:x=1}', false],
  ]);
  checkTypedKey('n is a multiple of 4 and n is not a multiple of 3', countIn(1, 40, (n) => isMultipleOf(4)(n) && !isMultipleOf(3)(n)));
});

// ---- exam style ----
test('exam style', () => {
  const sumIsMultipleOfFour = (n) => isMultipleOf(4)(n * n + 3);
  const statementHolds = implies(POSITIVE_INTEGERS, sumIsMultipleOfFour, isOdd);
  const converseHolds = implies(POSITIVE_INTEGERS, isOdd, sumIsMultipleOfFour);
  checkMultipleChoice('if {m:n^2+3} is a multiple of 4, then n is odd', [
    ['The statement is true, and so is its converse', statementHolds && converseHolds],
    ['The statement is true, but its converse is false', statementHolds && !converseHolds],
    ['The statement is false', !statementHolds],
  ]);
  // the flawed argument: the claim fails at 0.5, and line III is wrong there because the product is negative
  assert.ok(0.5 ** 2 < 0.5 && 0.5 * (0.5 - 1) < 0);
  assert.ok(REALS.filter((x) => x >= 1).every((x) => x * (x - 1) >= 0), 'line II is right');
  const lineThreeHolds = REALS.filter((x) => x < 1).every((x) => x * (x - 1) > 0);
  checkMultipleChoice('A student writes three lines', [
    ['Line I', false],
    ['Line II', false],
    ['Line III', !lineThreeHolds],
  ]);
  // the order of the words: a symmetric grid of reals, so -x and 1 - x are on it for every x on it
  const grid = Array.from({ length: 81 }, (_, i) => -10 + i * 0.25);
  const firstTrue = grid.every((x) => grid.some((y) => x + y === 0));
  const secondTrue = grid.some((y) => grid.every((x) => x * y === 0));
  const thirdTrue = grid.some((y) => grid.every((x) => x + y === 0));
  checkMultipleChoice('Which of these statements is false?', [
    ['For every x, there is a y such that', !firstTrue],
    ['There is a y such that, for every x, {m:xy=0}', !secondTrue],
    ['There is a y such that, for every x, {m:x+y=0}', !thirdTrue],
  ]);
  // the proof question: for every integer tried, n^2 - 6n + 5 even forces n odd, and the identity in the mark scheme holds
  assert.ok(implies(INTEGERS, (n) => isEven(n * n - 6 * n + 5), (n) => !isEven(n)));
  for (let k = -100; k <= 100; k += 1) assert.equal(4 * k * k - 12 * k + 5, 2 * (2 * k * k - 6 * k + 2) + 1);
  assert.equal(16 - 24 + 5, -3);
});

test('the question count, and every multiple-choice question has three options and one marked right', () => {
  assert.ok(questionBlocks.length >= 30, `${questionBlocks.length} questions`);
  for (const question of questionBlocks.filter((q) => q.isMultipleChoice)) {
    assert.equal(question.options.length, 3, plain(question.qtext));
    assert.equal(question.options.filter((option) => option.isMarkedCorrect).length, 1, plain(question.qtext));
  }
});

test('the nested-sets figure puts every number it shows in the right region', () => {
  for (const [name, region] of Object.entries(REGIONS)) {
    for (const n of region.shown) assert.ok(region.rule(n), `${n} belongs in ${name}`);
  }
  // the regions do not overlap and cover the positive integers
  for (const n of POSITIVE_INTEGERS) assert.equal(Object.values(REGIONS).filter((region) => region.rule(n)).length, 1, `n = ${n}`);
});

test('the four-cases grid and the multiples-of-8 picture put each sample number where its rule says', () => {
  const isEven = isMultipleOf(2);
  assert.ok(isMultipleOf(10)(FOUR_CASES.multipleAndEven) && isEven(FOUR_CASES.multipleAndEven));
  assert.ok(!isMultipleOf(10)(FOUR_CASES.notMultipleAndEven) && isEven(FOUR_CASES.notMultipleAndEven));
  assert.ok(!isMultipleOf(10)(FOUR_CASES.notMultipleAndOdd) && !isEven(FOUR_CASES.notMultipleAndOdd));
  assert.ok(EIGHTS.inner.every(isMultipleOf(8)));
  assert.ok(EIGHTS.outerOnly.every((n) => isEven(n) && !isMultipleOf(8)(n)));
  assert.ok(!isEven(EIGHTS.outside));
});

test('the two rays put 2.5 above 2 and not above 3, and the page shows the picture', () => {
  assert.ok(RAYS.gap > RAYS.wider && !(RAYS.gap > RAYS.narrower));
  assert.deepEqual([RAYS.wider, RAYS.narrower, RAYS.gap], [2, 3, 2.5]);
  const svg = FIGURES['proof-logic-rays']();
  assert.equal((svg.match(/class="pt-open"/g) ?? []).length, 2);
  assert.equal((svg.match(/class="pt"/g) ?? []).length, 1);
  assert.ok(PAGE.includes('{fig:proof-logic-rays}'));
});

test('the overlapping ovals put 9, 15 and 45 in the right places, and the page shows the picture', () => {
  const { onlyFirst, onlySecond, both } = NINES_AND_FIFTEENS;
  assert.deepEqual([onlyFirst, onlySecond, both], [9, 15, 45]);
  assert.ok(isMultipleOf(9)(onlyFirst) && !isMultipleOf(15)(onlyFirst));
  assert.ok(isMultipleOf(15)(onlySecond) && !isMultipleOf(9)(onlySecond));
  assert.ok(isMultipleOf(9)(both) && isMultipleOf(15)(both));
  assert.ok(PAGE.includes('{fig:proof-logic-overlap}'));
});
