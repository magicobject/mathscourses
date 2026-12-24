// Checks for the Beyond A-level "The language of logic" page (src/pages/courses/beyond/logic-language.html)
// that a general test cannot make:
//  - every multiple-choice question is listed below with its right option, and the claim that makes it right is
//    worked out HERE: over the rows of the truth table, over whole numbers in a range, over a grid of real numbers,
//    or with the sample functions and sequences the page names;
//  - the numbers in the worked examples, faded examples and solutions are recomputed;
//  - the page has the parts every logic page needs (path box, From drill to exam, lettered exam-style questions,
//    Next link) and no arrow symbol.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readBeyondPage, parseQuestions, checkCases, checkEveryQuestion, checkExamStyle, checkLogicPageParts,
  range, implies, isPrime, isEven, isMultipleOf, ROWS2, sameInEveryRow, REAL_GRID,
} from './support/beyond-logic-checks.mjs';
import { withoutPushIt } from './support/beyond-push-it.mjs';

// The optional "Push it!" section is checked in beyond-push-it.test.mjs; the house rules below still read the whole page.
const WHOLE_PAGE = readBeyondPage('logic-language');
const SOURCE = withoutPushIt(WHOLE_PAGE);
const WHOLE = range(1, 2000);
/** The counterexamples to "for every n in the list, if P(n) then Q(n)". */
const counterexamples = (list, p, q) => list.filter((n) => p(n) && !q(n));
const holdsForAll = (list, p, q) => counterexamples(list, p, q).length === 0;
const digitSum = (n) => String(n).split('').reduce((total, digit) => total + Number(digit), 0);

// "A unless B" is "if not B then A"; checked against the four rows.
const unless = (a, b) => implies(!b, a);

const CASES = [
  // Warm-up
  { raw: 'counterexample to &ldquo;if {m:n} is odd then {m:n} is prime', correct: 'n=9',
    check: () => { assert.ok(!isEven(9) && !isPrime(9)); for (const n of [2, 4]) assert.ok(isEven(n)); assert.ok(isPrime(7)); } },
  // Section 1
  { raw: 'is a multiple of 4, then {m:n} is a multiple of 8&rdquo;?', correct: '12',
    check: () => { assert.deepEqual(counterexamples([8, 12, 6, 16, 7], isMultipleOf(4), isMultipleOf(8)), [12]); } },
  { raw: 'What does the case {m:x=-4} show', correct: 'cannot break',
    check: () => { assert.equal(-4 > 3, false); assert.equal(16 > 9, true); } },
  { raw: 'which of these statements is false?', correct: 'n^2 is a multiple of 4, then',
    check: () => {
      assert.ok(holdsForAll(WHOLE, isMultipleOf(6), isMultipleOf(3)));
      assert.ok(holdsForAll(WHOLE, (n) => !isEven(n * n), (n) => !isEven(n)));
      assert.ok(holdsForAll(WHOLE, (n) => n % 3 === 0 && n % 4 === 0, isMultipleOf(12)));
      assert.deepEqual(counterexamples(range(1, 10), (n) => (n * n) % 4 === 0, isMultipleOf(4)), [2, 6, 10]);
    } },
  { raw: 'To show that a statement &ldquo;if P then Q&rdquo; about every whole number is false', correct: 'One case with P true and Q false',
    check: () => { assert.deepEqual(ROWS2.filter(([p, q]) => !implies(p, q)), [[true, false]]); } },
  // Section 2
  { raw: 'If it rains, the match is cancelled', correct: 'It did not rain',
    check: () => { assert.deepEqual(ROWS2.filter(([p, q]) => implies(p, q) && !q).map(([p]) => p), [false]); } },
  { raw: 'if {m:f(a)=0} then {m:a>1}', correct: 'f(0) != 0',
    check: () => {
      const property = (f) => REAL_GRID.every((a) => implies(Math.abs(f(a)) < 1e-12, a > 1));
      const shifted = (x) => x - 3; const one = () => 1;
      assert.ok(property(shifted) && property(one));
      assert.notEqual(shifted(2), 0); assert.equal(shifted(3), 0); assert.ok(REAL_GRID.every((x) => one(x) !== 0));
      // f(0) = 0 would break the property, so every f with the property has f(0) not 0.
      assert.equal(implies(true, 0 > 1), false);
    } },
  { raw: 'Quadrilateral K has equal diagonals, so K is a square', correct: 'Affirming the consequent' },
  { raw: 'Sam says: &ldquo;6 is not a multiple of 4, so 6 is odd', correct: 'Denying the antecedent',
    check: () => { assert.ok(holdsForAll(WHOLE, isMultipleOf(4), isEven)); assert.ok(!isMultipleOf(4)(6) && isEven(6)); } },
  { raw: 'if it is a weekday, the shop is open', correct: 'If the shop is not open, it is not a weekday',
    check: () => {
      const original = (p, q) => implies(p, q);
      assert.ok(sameInEveryRow(original, (p, q) => implies(!q, !p)));
      assert.ok(!sameInEveryRow(original, (p, q) => implies(q, p)));
      assert.ok(!sameInEveryRow(original, (p, q) => implies(!p, !q)));
      assert.ok(!sameInEveryRow(original, (p, q) => p && q));
    } },
  // Section 3
  { raw: 'if a shape is a square, then it is a rectangle&rdquo;?', correct: 'A shape is a square if it is a rectangle' },
  { raw: 'the alarm sounds unless the door is locked', correct: 'If the door is not locked, the alarm sounds',
    check: () => {
      const sentence = (sounds, locked) => unless(sounds, locked);
      assert.ok(sameInEveryRow(sentence, (s, l) => implies(!l, s)));
      for (const other of [(s, l) => implies(l, !s), (s, l) => implies(s, !l), (s, l) => implies(!s, !l), (s, l) => s && !l]) assert.ok(!sameInEveryRow(sentence, other));
    } },
  { raw: 'you may borrow a laptop only if you have signed the form', correct: 'Nothing about whether Priya may borrow a laptop',
    check: () => {
      // P only if Q is if P then Q. With Q true, P can be either.
      assert.deepEqual(ROWS2.filter(([p, q]) => implies(p, q) && q).map(([p]) => p), [true, false]);
    } },
  { raw: 'being odd is necessary for being a prime greater than 2', correct: 'If n is a prime greater than 2, then n is odd',
    check: () => {
      const bigPrime = (n) => isPrime(n) && n > 2;
      assert.ok(holdsForAll(WHOLE, bigPrime, (n) => !isEven(n)));
      assert.ok(counterexamples(WHOLE, (n) => !isEven(n), bigPrime).includes(9));
      assert.ok(counterexamples(WHOLE, (n) => !bigPrime(n), isEven).includes(9));
    } },
  { raw: 'no prime is a multiple of 4', correct: 'If n is prime, then n is not a multiple of 4',
    check: () => { assert.ok(holdsForAll(WHOLE, isPrime, (n) => !isMultipleOf(4)(n))); assert.ok(counterexamples(WHOLE, (n) => !isPrime(n), isMultipleOf(4)).includes(6)); } },
  { raw: 'Is the statement true for {m:n=6}', correct: 'True: both parts hold',
    check: () => { assert.ok(isEven(6) && isMultipleOf(3)(6)); assert.equal(isEven(6) || isMultipleOf(3)(6), true); assert.equal(isEven(6) !== isMultipleOf(3)(6), false); } },
  // Section 4
  { raw: 'negation of &ldquo;if {m:n} is a multiple of 3, then {m:n} is odd', correct: 'Some multiple of 3 is even',
    check: () => {
      assert.ok(!holdsForAll(WHOLE, isMultipleOf(3), (n) => !isEven(n)));
      assert.ok(!holdsForAll(WHOLE, isMultipleOf(3), isEven)); // the if-then distractor is false too
      assert.ok(isMultipleOf(3)(6) && isEven(6));
    } },
  { raw: 'negation of &ldquo;{m:x>0} and {m:y>0}', correct: 'x<=0',
    check: () => {
      const grid = range(-4, 4).map((i) => i / 2);
      for (const x of grid) for (const y of grid) {
        const original = x > 0 && y > 0;
        assert.equal(x <= 0 || y <= 0, !original);
      }
      assert.equal((0 < 0 || 5 < 0), false); // x = 0, y = 5 breaks the strict version
    } },
  { raw: 'negation of &ldquo;neither A nor B', correct: 'A or B',
    check: () => {
      assert.ok(sameInEveryRow((a, b) => !(!a && !b), (a, b) => a || b));
      assert.ok(!sameInEveryRow((a, b) => !(!a && !b), (a, b) => a && b));
      assert.ok(!sameInEveryRow((a, b) => !(!a && !b), (a, b) => !a || !b));
      assert.ok(!sameInEveryRow((a, b) => !(!a && !b), (a, b) => a !== b));
    } },
  { raw: 'every student in the class passed', correct: 'At least one student in the class did not pass' },
  // Flip it
  { raw: 'if the light is green, then the door is open&rdquo; using &ldquo;only if', correct: 'The light is green only if the door is open' },
  { raw: 'multiple of 25, then it is a multiple of 5&rdquo; using &ldquo;necessary', correct: 'Being a multiple of 5 is necessary for being a multiple of 25',
    check: () => { assert.ok(holdsForAll(WHOLE, isMultipleOf(25), isMultipleOf(5))); assert.ok(!holdsForAll(WHOLE, isMultipleOf(5), isMultipleOf(25))); } },
  // Spot the mistake
  { raw: 'Ana reads', correct: 'keeps the order',
    check: () => { assert.ok(REAL_GRID.every((x) => implies(x > 5, x > 3))); assert.ok(!implies(4 > 3, 4 > 5)); } },
  { raw: 'Ben says', correct: 'some real x has x>1 and x^2<=x',
    check: () => {
      assert.ok(REAL_GRID.every((x) => implies(x > 1, x * x > x))); assert.equal(REAL_GRID.some((x) => x > 1 && x * x <= x), false);
      // Ben's rule gives two false statements for 'for every x, if x > 1 then x > 2': x = 1.5 and x = 3 break them.
      assert.equal(REAL_GRID.every((x) => implies(x > 1, x > 2)), false); assert.equal(implies(1.5 > 1, 1.5 > 2), false);
      assert.equal(REAL_GRID.every((x) => implies(x > 1, x <= 2)), false); assert.equal(implies(3 > 1, 3 <= 2), false);
    } },
  { raw: 'Cara says', correct: 'only says what happens when it is not a bank holiday',
    check: () => {
      // open unless a bank holiday: if not a holiday then open. On a holiday, "open" can be either.
      assert.deepEqual(ROWS2.filter(([ahead, rain]) => unless(ahead, rain) && rain).map(([ahead]) => ahead), [true, false]);
    } },
  // Mixed review
  { raw: 'regular hexagon', correct: 'K is not a regular hexagon',
    check: () => { assert.equal(((6 - 2) * 180) / 6, 120); } },
  { raw: 'every multiple of 3 is odd unless it is a multiple of 6', correct: 'There is no counterexample',
    check: () => { assert.deepEqual(counterexamples(WHOLE, (n) => isMultipleOf(3)(n) && !isMultipleOf(6)(n), (n) => !isEven(n)), []); } },
  { raw: 'is &ldquo;{m:x^2<4} only if {m:x<2}&rdquo; true', correct: 'True',
    check: () => { assert.ok(REAL_GRID.every((x) => implies(x * x < 4, x < 2))); assert.ok(!implies(-3 < 2, 9 < 4)); } },
  // Exam style
  { raw: 'equivalent to &ldquo;if a positive integer {m:n} is a multiple of 4, then {m:n^2+2n}', correct: 'E I and II only',
    check: () => {
      const p = isMultipleOf(4); const q = (n) => (n * n + 2 * n) % 8 === 0;
      assert.ok(holdsForAll(WHOLE, p, q)); // the original is true
      // III: not Q unless P = if not P then not Q (the inverse); it fails at n = 2.
      assert.ok(counterexamples(WHOLE, (n) => !p(n), (n) => !q(n)).includes(2));
      assert.equal(2 * 2 + 2 * 2, 8);
    } },
  { raw: 'Functions f and g are such that', correct: 'B I only',
    check: () => {
      const f = () => 0; const g = () => -1;
      assert.ok(REAL_GRID.every((x) => implies(f(x) > 1, g(x) < 0))); // the given statement holds
      assert.ok(REAL_GRID.every((x) => implies(g(x) >= 0, f(x) <= 1))); // I
      assert.equal(REAL_GRID.every((x) => implies(g(x) < 0, f(x) > 1)), false); // II fails
      assert.equal(REAL_GRID.every((x) => implies(f(x) <= 1, g(x) >= 0)), false); // III fails
      assert.ok(sameInEveryRow((a, b) => implies(a, b), (a, b) => implies(!b, !a)));
    } },
  { raw: 'is the negation of the statement &ldquo;every positive integer {m:n} for which {m:n^2+1} is prime is even', correct: 'B There is a positive integer',
    check: () => {
      const p = (n) => isPrime(n * n + 1);
      assert.ok(p(1) && !isEven(1)); // the negation is true, with n = 1
      assert.ok(p(2) && isEven(2)); // so A ("every such n is odd") is false
      assert.ok(!isPrime(8 * 8 + 1) && isEven(8)); // C is true but irrelevant
    } },
  { raw: '{m:u_n>0} unless {m:n} is a multiple of 3', correct: 'F I and III only',
    check: () => {
      const statement = (u) => range(1, 300).every((n) => unless(u(n) > 0, n % 3 === 0));
      assert.equal(statement((n) => n), true);
      assert.equal(statement((n) => (-1) ** n), false);
      assert.equal(statement((n) => n % 3), true);
    } },
  { raw: 'whenever {m:n} is a prime greater than 3, {m:n^2-1} is a multiple of 24', correct: 'C II only',
    check: () => {
      const p = (n) => isPrime(n) && n > 3; const q = (n) => (n * n - 1) % 24 === 0;
      assert.ok(holdsForAll(WHOLE, p, q)); // the fact
      assert.ok(q(25) && !p(25)); // breaks I and III
      assert.equal(25 * 25 - 1, 24 * 26);
      assert.ok(holdsForAll(range(4, 2000), (n) => !q(n), (n) => !isPrime(n))); // II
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
  checkLogicPageParts(WHOLE_PAGE, { id: 'logic-language', nextId: 'logic-necessary-sufficient', nextTitle: 'Necessary and sufficient', numberedSections: 4 });
  assert.match(SOURCE, /Optional: check it by cases/, 'the truth table is an optional aside');
  assert.doesNotMatch(SOURCE, /For how many values/, 'counting true cases is not taught');
});

test('the worked examples, faded examples and explanations say what is true', () => {
  // Section 1 table: 12 keeps the promise; 4 and 7 have P false; no multiple of 6 is odd.
  assert.ok(holdsForAll(WHOLE, isMultipleOf(6), isEven));
  assert.ok(isMultipleOf(6)(12) && !isMultipleOf(6)(4) && isEven(4) && !isMultipleOf(6)(7) && !isEven(7));
  // if n prime then n odd: 2 breaks it.
  assert.deepEqual(counterexamples(range(1, 50), isPrime, (n) => !isEven(n)), [2]);
  // x^2 > 4 then x > 2 is false (x = -3); x > 2 then x^2 > 4 is true.
  assert.ok(9 > 4 && !(-3 > 2));
  assert.ok(REAL_GRID.every((x) => implies(x > 2, x * x > 4)));
  // Faded: n = 3, 3^2 + 1 = 10, and every odd n gives 2 more than a multiple of 4.
  assert.equal(3 * 3 + 1, 10);
  assert.ok(range(0, 500).every((k) => ((2 * k + 1) ** 2 + 1) % 4 === 2));
  // Section 2: 7209 = 9 * 801, digit sum 18; 5312 has digit sum 11; 21 has digit sum 3 and is not a multiple of 9; 30 likewise.
  assert.equal(9 * 801, 7209); assert.equal(digitSum(7209), 18); assert.equal(digitSum(5312), 11);
  assert.ok(digitSum(21) % 3 === 0 && 21 % 9 !== 0); assert.ok(30 % 9 !== 0 && digitSum(30) % 3 === 0);
  assert.ok(holdsForAll(WHOLE, isMultipleOf(9), (n) => digitSum(n) % 3 === 0));
  // Worked: a = 2.5 gives 6.25; a^2 = 3 is not above 4; a could be 3 or -3; a = 1 and a = -3.
  assert.equal(2.5 ** 2, 6.25);
  // Faded: multiple of 10 implies even: 70 yes; 35 odd so not a multiple of 10; 14 even but not a multiple of 10.
  assert.ok(holdsForAll(WHOLE, isMultipleOf(10), isEven)); assert.ok(isEven(14) && !isMultipleOf(10)(14));
  // Section 3: multiple of 12 implies multiple of 4; n^2 even only if n even; prime unless multiple of 3 fails at 4.
  assert.ok(holdsForAll(WHOLE, isMultipleOf(12), isMultipleOf(4)));
  assert.ok(holdsForAll(WHOLE, (n) => isEven(n * n), isEven));
  assert.deepEqual(counterexamples(range(2, 10), (n) => !isMultipleOf(3)(n), isPrime), [4, 8, 10]);
  assert.ok(holdsForAll(WHOLE, isMultipleOf(15), isMultipleOf(3)));
  // "A unless B" is "if not B then A" is "A or B".
  assert.ok(sameInEveryRow((a, b) => unless(a, b), (a, b) => a || b));
  // "not P unless Q" is the contrapositive of "if P then Q".
  assert.ok(sameInEveryRow((p, q) => unless(!p, q), (p, q) => implies(p, q)));
  // Section 4: x^2 = 1 and x != 1 at x = -1; "if x^2 = 1 then x != 1" fails at x = 1.
  assert.ok((-1) ** 2 === 1); assert.equal(implies(1 ** 2 === 1, 1 !== 1), false);
  // n even and n > 10, negated: n odd or n <= 10; n = 4 makes exactly one true.
  assert.ok(range(1, 100).every((n) => (isEven(n) && n > 10) !== (!isEven(n) || n <= 10)));
  // Optional by-cases table: the columns printed on the page.
  assert.deepEqual(ROWS2.map(([p, q]) => [implies(p, q), implies(!q, !p), implies(q, p)]), [[true, true, true], [false, false, true], [true, true, false], [true, true, true]]);
  // Converse and inverse agree in every row.
  assert.ok(sameInEveryRow((p, q) => implies(q, p), (p, q) => implies(!p, !q)));
  // Flip it: multiple of 8 implies multiple of 2.
  assert.ok(holdsForAll(WHOLE, isMultipleOf(8), isMultipleOf(2)));
  // From drill to exam: x^3 + 1 has one real root, x = -1 (its derivative 3x^2 is never negative, so it is increasing).
  const cubic = (x) => x ** 3 + 1;
  const signChanges = REAL_GRID.slice(1).filter((x, i) => Math.sign(cubic(x)) !== Math.sign(cubic(REAL_GRID[i])) && cubic(x) !== 0).length;
  assert.equal(cubic(-1), 0); assert.ok(signChanges <= 1);
  // a > 0 makes 3x^2 + a positive everywhere.
  assert.ok(REAL_GRID.every((x) => 3 * x * x + 0.001 > 0));
});

test('the faded blanks are the values worked out here', () => {
  const blanks = [...SOURCE.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((m) => m[1]);
  assert.deepEqual(blanks, [
    'true', String(3 * 3 + 1), 'false', // section 1
    'yes', 'yes', 'no', // section 2
    '15', '3', 'true', // section 3
    'not', 'and', // section 4
  ]);
});

test('no question repeats a worked example', () => {
  const asked = parseQuestions(SOURCE).map((q) => q.text);
  for (const worked of ['n is prime, then n is odd', 'n is a multiple of 10, then n is even', 'prime unless']) {
    assert.equal(asked.some((text) => text.includes(worked)), false, `no question asks the worked example "${worked}"`);
  }
});

test('the translation table has the added wordings, and the page claims only what the specification says', () => {
  // Each added wording maps to the right meaning in the table.
  const rows = [...SOURCE.matchAll(/<tr><td>([^<]*)<\/td><td>([^<]*)<\/td><\/tr>/g)].map((m) => ({ wording: m[1], meaning: m[2] }));
  const meaningOf = (wording) => rows.find((row) => row.wording.split(/(?<=\.) /).includes(wording))?.meaning;
  for (const wording of ['P only when Q.', 'Only Qs are Ps.', 'P requires Q.', 'Q follows from P.', 'P guarantees Q.']) assert.equal(meaningOf(wording), 'if P then Q', wording);
  assert.equal(meaningOf('P is equivalent to Q.'), 'if P then Q, and if Q then P');
  assert.equal(meaningOf('No X is Y.'), 'if something is X then it is not Y (each X fails to be Y)');
  // "Only Qs are Ps" read on a finite world: it holds exactly when every P is a Q.
  for (let mask = 0; mask < 256; mask += 1) {
    const objects = range(0, 3).map((i) => ({ isP: Boolean(mask & (1 << i)), isQ: Boolean(mask & (1 << (i + 4))) }));
    const onlyQsArePs = !objects.some((o) => o.isP && !o.isQ);
    assert.equal(onlyQsArePs, objects.every((o) => implies(o.isP, o.isQ)));
  }
  // The everyday-meaning warning, and no claim about the papers beyond the reasoning paper's specification.
  assert.match(SOURCE, /<b>Everyday meaning is not exam meaning\.<\/b>/);
  assert.doesNotMatch(SOURCE, /never use truth tables|never show an arrow|do not use truth tables/);
  assert.equal((SOURCE.match(/the reasoning paper&rsquo;s specification says it uses no logic symbols and no truth tables/gi) ?? []).length, 3);
  assert.doesNotMatch(SOURCE, /every X is not Y|inverse of the right answer|If every warm-up answer/);
});
