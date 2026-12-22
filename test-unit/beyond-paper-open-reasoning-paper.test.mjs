// The full exam-conditions practice paper "Knowledge and reasoning" (src/pages/courses/beyond/papers/open-reasoning-paper.html):
// twenty multiple-choice questions, ten on mathematical knowledge and ten on reasoning. Every option is worked out again
// HERE from the question's own numbers, by searching, scanning or exact whole-number arithmetic, never by the worked
// solution's formula:
//  - a question with numbers as options: the correct option must be the value found here, and every other option must
//    be a named slip worked out here (no slip equals the answer or another slip), and the options run in increasing order;
//  - a question with statements as options: each option is turned into a test that is run over every case of a finite
//    model (whole numbers up to a bound, a grid of real numbers, every small class of students), and exactly the
//    option marked correct must pass. A grid can only give evidence for a "for every" claim about the real numbers; the
//    worked solutions give the proofs, and an independent checker reads those.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paperQuestions, questionWith } from './support/beyond-papers.mjs';

const questions = paperQuestions('open-reasoning-paper');

// ---------- helpers ----------
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const sum = (list) => list.reduce((total, x) => total + x, 0);
const close = (a, b) => Math.abs(a - b) < 1e-9;
const isPerfectSquare = (n) => Number.isInteger(Math.sqrt(n));
const isPrime = (n) => {
  const big = BigInt(n);
  if (big < 2n) return false;
  for (let d = 2n; d * d <= big; d += 1n) if (big % d === 0n) return false;
  return true;
};
/** The one value of `list` for which `condition` holds (fails when there is not exactly one). */
const theOne = (list, condition) => {
  const found = list.filter(condition);
  assert.equal(found.length, 1, `expected exactly one value, found ${found.length}: ${found.join(', ')}`);
  return found[0];
};
/** Composite Simpson's rule with many panels: exact (up to rounding) for the polynomials of degree 3 or less used here. */
const integrate = (f, from, to, panels = 600) => {
  const h = (to - from) / panels;
  let total = f(from) + f(to);
  for (let i = 1; i < panels; i += 1) total += (i % 2 ? 4 : 2) * f(from + i * h);
  return (total * h) / 3;
};
/** A root of f between lo and hi, where f changes sign, by bisection. */
const bisect = (f, lo, hi) => {
  assert.ok(Math.sign(f(lo)) !== Math.sign(f(hi)), 'f changes sign on the interval');
  for (let i = 0; i < 200; i += 1) {
    const mid = (lo + hi) / 2;
    if (Math.sign(f(mid)) === Math.sign(f(lo))) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
};
/**
 * How many zeros f has on [from, to] (both ends included, or only `from` when `includeEnd` is false), found by sampling
 * at an odd number of points, so no sample sits on a multiple of pi/2 or pi/6: a sample within 1e-12 of zero is a zero,
 * and a change of sign between two samples is one zero between them. Right for functions whose zeros are all simple.
 */
const countZeros = (f, from, to, { includeEnd = true } = {}) => {
  const samples = 200003;
  const values = range(0, samples).map((i) => {
    const value = f(from + ((to - from) * i) / samples);
    return Math.abs(value) < 1e-12 ? 0 : value;
  });
  if (!includeEnd) values.pop();
  let zeros = values.filter((v) => v === 0).length;
  for (let i = 0; i + 1 < values.length; i += 1) if (values[i] * values[i + 1] < 0) zeros += 1;
  return zeros;
};
/** The number an option shows: whole numbers, minus signs, frac(p, q) and sqrt(n) only. */
const optionValue = (text) => {
  const expression = text.replace(/^[a-z]=/, '').replace(/\s/g, '');
  if (!/^[-0-9(),.]*(?:(?:frac|sqrt)[-0-9(),.]*)*$/.test(expression)) return NaN;
  return Function('frac', 'sqrt', `"use strict"; return (${expression});`)((p, q) => p / q, Math.sqrt);
};
/** The statements an option such as "1 and 3 only", "none of them" or "1, 2 and 3" says are true. */
const statementsNamed = (text) => (text.startsWith('none') ? [] : (text.match(/\d/g) ?? []).map(Number));

// ---------- the numbers worked out again ----------

// Q1: x^2 - 6x + k = 0 with two roots that differ by 4. Search whole k, and roots in halves, for x and x + 4 both roots.
const halves = range(-200, 200).map((j) => j / 2);
const ks = range(-100, 100);
const q1 = theOne(ks, (k) => halves.some((x) => x * x - 6 * x + k === 0 && (x + 4) ** 2 - 6 * (x + 4) + k === 0));

// Q2: the sums 2n^2 + 5n; build the terms by keeping a running total equal to the sum.
const sumOfFirst = (n) => 2 * n * n + 5 * n;
const terms = [];
for (let n = 1, total = 0; n <= 12; n += 1) { terms[n] = sumOfFirst(n) - total; total += terms[n]; }

// Q3: p(x) = x^3 + ax^2 + bx + constant; search whole a and b.
const p = (a, b, constant) => (x) => x ** 3 + a * x * x + b * x + constant;
const pairs = range(-50, 50).flatMap((a) => range(-50, 50).map((b) => [a, b]));
const aWhere = (condition) => theOne(pairs, ([a, b]) => condition(a, b))[0];

// Q4: 4^x - 12 * 2^x + 32, searched over whole and half numbers; a scan confirms there are no other zeros.
const q4 = (x) => 4 ** x - 12 * 2 ** x + 32;
const q4roots = range(-40, 40).map((j) => j / 2).filter((x) => q4(x) === 0);

// Q5: 2 sin^2 x - sin x on [0, 2 pi].
const TWO_PI = 2 * Math.PI;
const q5 = (x) => 2 * Math.sin(x) ** 2 - Math.sin(x);

// Q6: the curve x(4 - x) and the line x.
const curve = (x) => x * (4 - x);
const line = (x) => x;
const meets = range(-100, 100).filter((x) => curve(x) === line(x));

// Q7: the gradient 3x^2 + 2kx + 3 at x = j/3 is (j^2 + 2kj + 9)/3; it has a zero exactly when its least value
// (reached at a whole j, the vertex j = -k) is 0 or less. The slip "middle coefficient k": 3x^2 + kx + 3 at x = j/6 is
// (j^2 + 2kj + 36)/12.
const least = (k, constant) => Math.min(...range(-300, 300).map((j) => j * j + 2 * k * j + constant));
const kRange = range(-60, 60);
const countK = (condition) => kRange.filter(condition).length;

// Q8: r = numerator/denominator, every fraction with denominator up to 24 and -1 < r < 1; a = 12(1 - r).
// Sum of squares a^2/(1 - r^2) = 48 is 144(q - p)^2 = 48(q^2 - p^2), in whole numbers.
const fractions = range(1, 24).flatMap((q) => range(-q + 1, q - 1).map((num) => [num, q]));
const ratiosWhere = (condition) => [...new Set(fractions.filter(([num, q]) => condition(num, q)).map(([num, q]) => num / q))];

// Q9: the line y = mx and the circle x^2 + y^2 - 8x + 12 = 0: substituting gives (1 + m^2)x^2 - 8x + 12 = 0.
const tangentDiscriminant = (m) => 64 - 48 * (1 + m * m);

// Q10: expand (1 + ax)^6 by multiplying out six brackets (whole-number coefficients), search a > 0 in halves for an
// x^2 coefficient of 60, then multiply by (1 - x).
const multiply = (left, right) => {
  const product = Array(left.length + right.length - 1).fill(0);
  left.forEach((u, i) => right.forEach((v, j) => { product[i + j] += u * v; }));
  return product;
};
const power = (bracket, times) => Array.from({ length: times }).reduce((result) => multiply(result, bracket), [1]);
const expansion = (a) => power([1, a], 6);
const positiveHalves = range(1, 80).map((j) => j / 2);
const q10a = theOne(positiveHalves, (a) => expansion(a)[2] === 60);
const q10slipA = theOne(positiveHalves, (a) => 15 * a === 60);

const NUMBER_CASES = [
  {
    find: 'the roots differ by 4',
    correct: q1,
    slips: {
      'the gap taken as root(D)/2': theOne(ks, (k) => 36 - 4 * k === 8 ** 2),
      'the 4 on the right not squared': theOne(ks, (k) => 36 - 4 * k === 4),
      'equal roots': theOne(ks, (k) => 36 - 4 * k === 0),
      'discriminant written 36 - k': theOne(ks, (k) => 36 - k === 16),
    },
  },
  {
    find: 'What is the 10th term',
    correct: terms[10],
    slips: {
      'the mean of the first 10 terms': sumOfFirst(10) / 10,
      'the derivative 4n + 5': 4 * 10 + 5,
      'the 11th term': terms[11],
      'the sum of the first 10 terms': sumOfFirst(10),
    },
  },
  {
    find: 'has (x+2) as a factor',
    correct: aWhere((a, b) => p(a, b, -10)(-2) === 0 && p(a, b, -10)(1) === -6),
    slips: {
      'p(2) = 0 for the factor': aWhere((a, b) => p(a, b, -10)(2) === 0 && p(a, b, -10)(1) === -6),
      'the constant -10 left out': aWhere((a, b) => p(a, b, 0)(-2) === 0 && p(a, b, 0)(1) === -6),
      'the remainder taken as 0': aWhere((a, b) => p(a, b, -10)(-2) === 0 && p(a, b, -10)(1) === 0),
      'the remainder taken as +6': aWhere((a, b) => p(a, b, -10)(-2) === 0 && p(a, b, -10)(1) === 6),
    },
  },
  {
    find: '4^x-12*2^x+32=0',
    correct: sum(q4roots),
    slips: {
      'the product of the solutions': q4roots[0] * q4roots[1],
      'the larger value of 2^x': Math.max(...q4roots.map((x) => 2 ** x)),
      'the sum of the values of 2^x': sum(q4roots.map((x) => 2 ** x)),
      'the product of the values of 2^x': q4roots.map((x) => 2 ** x).reduce((a, b) => a * b, 1),
    },
  },
  {
    find: 'How many solutions does the equation',
    correct: countZeros(q5, 0, TWO_PI),
    slips: {
      'divided by sin x, and only the first solution of sin x = 1/2': countZeros((x) => 2 * Math.sin(x) - 1, 0, Math.PI / 2),
      'divided by sin x': countZeros((x) => 2 * Math.sin(x) - 1, 0, TWO_PI),
      'only sin x = 0': countZeros(Math.sin, 0, TWO_PI),
      'the end x = 2 pi missed': countZeros(q5, 0, TWO_PI, { includeEnd: false }),
    },
  },
  {
    find: 'enclose a finite region',
    correct: integrate((x) => curve(x) - line(x), meets[0], meets[1]),
    slips: {
      'up to 4, where the curve meets the x-axis': integrate((x) => curve(x) - line(x), 0, 4),
      'the area under the curve, to 3': integrate(curve, meets[0], meets[1]),
      'the area under the curve, to 4': integrate(curve, 0, 4),
      'curve plus line': integrate((x) => curve(x) + line(x), meets[0], meets[1]),
    },
  },
  {
    find: 'have no stationary points',
    correct: countK((k) => least(k, 9) > 0),
    slips: {
      'every cubic has a stationary point': 0,
      'positive k only': countK((k) => k > 0 && least(k, 9) > 0),
      'the discriminant allowed to be zero': countK((k) => least(k, 9) >= 0),
      'middle coefficient k instead of 2k': countK((k) => least(k, 36) > 0),
      'middle coefficient k, and zero allowed': countK((k) => least(k, 36) >= 0),
    },
  },
  {
    find: 'A geometric series has first term',
    correct: theOne(ratiosWhere((num, q) => 144 * (q - num) ** 2 === 48 * (q * q - num * num)), () => true),
    slips: {
      'the fraction (1 + r)/(1 - r) set to 1/3': theOne(ratiosWhere((num, q) => 3 * (q + num) === q - num), () => true),
      'r^2 given instead of r': 1 / 4,
      'the ratio 48/144 taken as r': 48 / 144,
      'the squares given ratio r': theOne(ratiosWhere((num, q) => 144 * (q - num) === 48 * q), () => true),
    },
  },
  {
    find: 'is a tangent to the circle',
    correct: bisect(tangentDiscriminant, 0, 5),
    slips: {
      'coefficient (1 + m) for (1 + m^2)': bisect((m) => 64 - 48 * (1 + m), 0, 5),
      'distance without root(1 + m^2)': bisect((m) => 4 * m - 2, 0, 5),
      'the cosine of the angle': Math.cos(Math.asin(2 / 4)),
      'radius squared taken as 12': bisect((m) => (16 * m * m) / (1 + m * m) - 12, 0, 5),
    },
  },
  {
    find: 'In the expansion of (1+ax)^6',
    correct: multiply(expansion(q10a), [1, -1])[3],
    slips: {
      'the (1 - x) left out': expansion(q10a)[3],
      'the minus sign of -x lost': multiply(expansion(q10a), [1, 1])[3],
      '6 x 5 x 4 for the binomial coefficient': 6 * 5 * 4 * q10a ** 3 - expansion(q10a)[2],
      'a not squared, so a = 4': multiply(expansion(q10slipA), [1, -1])[3],
    },
  },
  {
    find: 'is a counterexample to the statement',
    correct: theOne([2, 7, 9, 11, 13], (n) => isPrime(n) && n % 2 === 1 && !isPrime(n * n + 4)),
    // The last option ("None of these values is a counterexample") is not a number; it is checked separately below.
    slips: { 'prime but not odd: 2': 2, '7^2 + 4 = 53 is prime': 7, 'not prime: 9': 9, '13^2 + 4 = 173 is prime': 13 },
    textOptions: 1,
  },
];

test('the facts the number questions rest on', () => {
  assert.deepEqual(q4roots, [2, 3], 'Q4: the whole and half-number solutions');
  assert.equal(countZeros(q4, -20, 20), 2, 'Q4: a scan finds no other solutions');
  assert.deepEqual(meets, [0, 3], 'Q6: the curve and the line meet at x = 0 and x = 3');
  assert.ok(curve(1.5) > line(1.5), 'Q6: the curve is above the line between them');
  assert.ok(close(bisect((m) => (4 * m) / Math.sqrt(1 + m * m) - 2, 0, 5), bisect(tangentDiscriminant, 0, 5)), 'Q9: the distance from the centre (4, 0) to the line is the radius 2 at the same m');
  assert.equal(q10a, 2, 'Q10: a = 2');
  assert.deepEqual(expansion(2).slice(0, 4), [1, 12, 60, 160], 'Q10: the first four terms of (1 + 2x)^6');
  assert.equal(q10slipA, 4);
  assert.deepEqual(expansion(4).slice(2, 4), [240, 1280], 'Q10: with a = 4 the expansion has 240x^2 and 1280x^3');
});

for (const spec of NUMBER_CASES) {
  test(`"${spec.find}": the correct option is the value worked out here, and every other option is a named slip`, () => {
    const q = questionWith(questions, spec.find);
    const options = q.options.slice(0, q.options.length - (spec.textOptions ?? 0));
    const values = options.map((o) => optionValue(o.text));
    assert.ok(values.every(Number.isFinite), `every option reads as a number: ${options.map((o) => o.text).join(' | ')}`);
    const right = q.options.filter((o) => o.correct);
    assert.equal(right.length, 1);
    assert.ok(close(optionValue(right[0].text), spec.correct), `correct option ${right[0].text}, worked out ${spec.correct}`);
    const slipValues = Object.values(spec.slips);
    const all = [spec.correct, ...slipValues];
    all.forEach((a, i) => all.forEach((b, j) => { if (i < j) assert.ok(!close(a, b), `no slip equals the answer or another slip (${a})`); }));
    const wrong = options.filter((o) => !o.correct).map((o) => optionValue(o.text)).sort((a, b) => a - b);
    const sortedSlips = [...slipValues].sort((a, b) => a - b);
    assert.equal(wrong.length, sortedSlips.length);
    wrong.forEach((value, i) => assert.ok(close(value, sortedSlips[i]), `wrong option ${value} is the slip ${sortedSlips[i]}`));
    assert.deepEqual(values, [...values].sort((a, b) => a - b), 'the options are in increasing order');
  });
}

// ---------- the statements tested on finite models ----------

const implies = (a, b) => !a || b;
const grid = (lo, hi, step) => range(Math.round(lo / step), Math.round(hi / step)).map((j) => j * step);
const wholeNumbers = range(1, 3000);
const reals = grid(-10, 10, 1 / 8);
const pairsOfReals = grid(-20, 20, 1 / 4).flatMap((a) => grid(-20, 20, 1 / 4).map((b) => [a, b]));

// Q14: every class of up to three students; each passed or not, and handed in 0 to 3 of the 3 pieces of homework.
const students = [false, true].flatMap((passed) => range(0, 3).map((handedIn) => ({ passed, handedIn })));
const classes = [[]];
for (let size = 1; size <= 3; size += 1) {
  for (const c of classes.filter((k) => k.length === size - 1)) for (const s of students) classes.push([...c, s]);
}
const everyPasserHandedInAll = (c) => c.every((s) => implies(s.passed, s.handedIn === 3));

// Q17: the student's lines, checked by evaluating both sides at many points.
const samePolynomial = (f, g) => range(-20, 20).every((x) => f(x) === g(x));
const lineTwoRight = samePolynomial((x) => (2 * x - 1) ** 2 - (x + 10), (x) => 4 * x * x - 5 * x - 9);
const lineThreeRight = samePolynomial((x) => (4 * x - 9) * (x + 1), (x) => 4 * x * x - 5 * x - 9);
const candidates = grid(-100, 100, 1 / 4).filter((x) => 4 * x * x - 5 * x - 9 === 0);
const solutions = grid(-10, 100, 1 / 4).filter((x) => close(Math.sqrt(x + 10), 2 * x - 1));
const lineOneFollows = grid(-10, 100, 1 / 4).every((x) => implies(close(Math.sqrt(x + 10), 2 * x - 1), close(x + 10, (2 * x - 1) ** 2)));
const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

// Q18: what each line uses and what it gives.
const LINES = {
  P: { uses: ['the equation'], gives: ['m is odd'] },
  Q: { uses: [], gives: ['the equation'] },
  R: { uses: ['the equation', 'm is odd'], gives: ['4k^2 + 4k + 1 = 4n + 3'] },
  S: { uses: ['4k^2 + 4k + 1 = 4n + 3'], gives: ['a contradiction'] },
};
const isValidOrder = (order) => {
  const known = new Set();
  for (const name of order) {
    if (!LINES[name].uses.every((fact) => known.has(fact))) return false;
    LINES[name].gives.forEach((fact) => known.add(fact));
  }
  return LINES[order.at(-1)].gives.includes('a contradiction') && order.length === 4 && new Set(order).size === 4;
};

// Q13, Q16, Q20: which of the three statements hold in the model.
const trueStatements = (statements) => statements.map((holds, i) => (holds ? i + 1 : 0)).filter(Boolean);
const q13 = trueStatements([
  reals.every((x) => implies(x * x === 9, x === 3)),
  reals.every((x) => implies(x === 3, x * x === 9)),
  reals.every((x) => (x ** 3 === 27) === (x === 3)),
]);
const q16 = trueStatements([
  pairsOfReals.every(([a, b]) => implies(a > b, a * a > b * b)),
  pairsOfReals.every(([a, b]) => implies(a * a > b * b, a > b)),
  pairsOfReals.every(([a, b]) => implies(a > b, a ** 3 > b ** 3)),
]);
const triples = range(-30, 30).flatMap((a) => range(-30, 30).map((b) => [a, b, -a - b]));
const q20 = trueStatements([
  triples.every(([a, b, c]) => (a ** 3 + b ** 3 + c ** 3) % 6 === 0),
  triples.every(([a, b, c]) => (a * a + b * b + c * c) % 4 === 0),
  triples.every(([a, b, c]) => (a * b * c) % 2 === 0),
]);

// Each case: a fragment of the question, and for each option in order a test that is true exactly for the right one.
const STATEMENT_CASES = [
  {
    find: 'leaves remainder 2 when divided by 3, then',
    options: [
      (n) => implies(isPerfectSquare(n), n % 3 !== 2),
      (n) => implies(!isPerfectSquare(n), n % 3 === 2),
      (n) => implies(n % 3 !== 2, isPerfectSquare(n)),
      (n) => implies(isPerfectSquare(n), n % 3 === 2),
      (n) => implies(!isPerfectSquare(n), n % 3 === 2),
    ].map((statement) => () => wholeNumbers.every(statement)),
  },
  { find: 'Here are three statements about a real number', options: 'statements', truths: q13 },
  {
    find: 'Which of the following is the negation',
    options: [
      (c) => !c.some((s) => s.passed && s.handedIn === 3),
      (c) => c.some((s) => s.passed && s.handedIn < 3),
      (c) => c.some((s) => s.passed && s.handedIn === 0),
      (c) => c.every((s) => implies(!s.passed, s.handedIn === 3)),
      (c) => c.some((s) => !s.passed && s.handedIn === 3),
      (c) => c.every((s) => implies(s.handedIn === 3, s.passed)),
    ].map((candidate) => () => classes.every((c) => candidate(c) === !everyPasserHandedInAll(c))),
  },
  {
    find: 'necessary but not a sufficient condition',
    options: [
      (x) => x > 4,
      (x) => x < 0 || x > 4,
      (x) => x > 0,
      (x) => x * x > 16,
      (x) => x !== 2,
      (x) => x < 4,
    ].map((condition) => () => {
      const holds = (x) => x * x > 4 * x;
      const necessary = reals.every((x) => implies(holds(x), condition(x)));
      const sufficient = reals.every((x) => implies(condition(x), holds(x)));
      return necessary && !sufficient;
    }),
  },
  { find: 'Here are three statements about real numbers a', options: 'statements', truths: q16 },
  {
    find: 'A student solves the equation',
    options: [
      () => sameSet(solutions, candidates),
      () => !lineOneFollows,
      () => !lineTwoRight,
      () => !lineThreeRight,
      () => lineOneFollows && lineTwoRight && lineThreeRight && sameSet(solutions, [9 / 4]),
      () => lineTwoRight && lineThreeRight && sameSet(solutions, [-1]),
      () => lineTwoRight && lineThreeRight && solutions.length === 0,
    ],
  },
  { find: 'form a proof by contradiction', options: 'orders' },
  {
    find: 'Which one of the following statements is true',
    options: [
      () => reals.every((x) => reals.some((y) => y * y === x + 1)),
      () => reals.some((y) => reals.every((x) => x * y === x)),
      () => reals.every((x) => reals.some((y) => (x - 1) * y === 2)),
      () => reals.some((y) => reals.every((x) => x + y > x * x)),
      () => reals.filter((x) => x > 0).every((x) => reals.some((y) => y > 0 && y < x && y * y > x)),
    ],
  },
  { find: 'satisfy a+b+c=0', options: 'statements', truths: q20 },
];

test('the facts the reasoning questions rest on', () => {
  assert.ok(wholeNumbers.every((n) => implies(n % 3 === 2, !isPerfectSquare(n))), 'Q11: the given statement is true');
  assert.deepEqual(q13, [2, 3]);
  assert.deepEqual(q16, [3]);
  assert.deepEqual(q20, [1, 3]);
  assert.ok(lineTwoRight && lineThreeRight && lineOneFollows);
  assert.deepEqual(candidates, [-1, 9 / 4]);
  assert.deepEqual(solutions, [9 / 4]);
  // Q18: the claim itself and the fact line P uses, over a range of whole numbers.
  assert.ok(range(-1000, 1000).every((m) => (m * m - 3) % 4 !== 0), 'Q18: no m with m^2 = 4n + 3');
  assert.ok(range(-1000, 1000).every((m) => implies((m * m) % 2 === 1, Math.abs(m) % 2 === 1)), 'Q18: m^2 odd only if m odd');
  assert.ok(range(-1000, 1000).every((k) => (2 * k + 1) ** 2 === 4 * k * k + 4 * k + 1), 'Q18: line R expands correctly');
  // Q20: a^3 + b^3 + c^3 = 3abc whenever a + b + c = 0.
  assert.ok(triples.every(([a, b, c]) => a ** 3 + b ** 3 + c ** 3 === 3 * a * b * c));
});

test('the counterexamples and numbers named in the worked solutions and wrong-option messages', () => {
  // Q11
  assert.ok(!isPerfectSquare(3) && 3 % 3 !== 2 && isPerfectSquare(4) && 4 % 3 === 1);
  // Q12
  assert.deepEqual([2, 7, 9, 11, 13].map((n) => n * n + 4), [8, 53, 85, 125, 173]);
  assert.equal(85, 5 * 17); assert.equal(125, 5 ** 3);
  assert.ok(isPrime(53) && isPrime(173) && !isPrime(85) && !isPrime(125) && !isPrime(9));
  assert.ok([2, 3, 5, 7, 11, 13].every((d) => 173 % d !== 0) && 17 ** 2 > 173, 'Q12: 173 has no prime factor up to 13');
  const q12 = questionWith(questions, 'is a counterexample to the statement');
  assert.match(q12.options.at(-1).text, /^None of these values/);
  assert.ok(!q12.options.at(-1).correct, 'Q12: "none" is wrong because n = 11 is a counterexample');
  // Q16
  assert.ok(1 > -2 && 1 ** 2 < (-2) ** 2); assert.ok((-3) ** 2 > 1 ** 2 && -3 < 1);
  // Q19
  assert.ok(-2 + 1 < 0, 'Q19: x = -2 needs y^2 = -1');
  assert.ok(reals.every((yy) => (1 - 1) * yy !== 2), 'Q19: x = 1 has no y with (x - 1)y = 2');
  assert.ok(!reals.some((yy) => yy > 0 && yy < 1 && yy * yy > 1), 'Q19: x = 1 breaks option E');
  const y = 3; assert.ok(y < 4 && y * y > 4, 'Q19: x = 4 works with y = 3');
  assert.ok((1 / 4) ** 2 < 1 / 4, 'Q19: below 1/4, y^2 is below 1/16 < 1/4');
  assert.ok(grid(-50, 50, 1 / 2).every((yy) => {
    const x = Math.abs(yy) + 2;
    return x * x > x + yy;
  }), 'Q19: x = |y| + 2 breaks x + y > x^2');
  // Q20
  assert.deepEqual([1 + 1 - 8, 1 + 1 + 4, 1 * 1 * -2], [-6, 6, -2]);
  // Q7: at k = 3 the gradient is 3(x + 1)^2
  assert.ok(range(-10, 10).every((x) => 3 * x * x + 6 * x + 3 === 3 * (x + 1) ** 2));
  // Q9: the 30 degree angle
  assert.ok(close(Math.asin(2 / 4), Math.PI / 6));
});

for (const spec of STATEMENT_CASES) {
  test(`"${spec.find}": exactly the option marked correct holds in the model`, () => {
    const q = questionWith(questions, spec.find);
    let holds;
    if (spec.options === 'statements') {
      holds = q.options.map((o) => {
        const named = statementsNamed(o.text);
        return named.length === spec.truths.length && named.every((n) => spec.truths.includes(n));
      });
      // Every subset of {1, 2, 3} is an option once, so each wrong option names a wrong set.
      assert.equal(new Set(q.options.map((o) => statementsNamed(o.text).join())).size, 8);
    } else if (spec.options === 'orders') {
      holds = q.options.map((o) => isValidOrder(o.text.split(/,\s*/)));
    } else {
      assert.equal(spec.options.length, q.options.length, 'one test per option');
      holds = spec.options.map((check) => check());
    }
    assert.equal(holds.filter(Boolean).length, 1, `exactly one option holds: ${holds}`);
    assert.equal(holds.indexOf(true), q.options.findIndex((o) => o.correct), 'the option that holds is the one marked correct');
  });
}

test('the correct options are spread across the letters', () => {
  const letters = questions.map((q) => q.options.findIndex((o) => o.correct));
  const counts = letters.reduce((tally, i) => ({ ...tally, [i]: (tally[i] ?? 0) + 1 }), {});
  assert.ok(Object.keys(counts).length >= 5, `the correct answers use at least five letters: ${JSON.stringify(counts)}`);
  assert.ok(Object.values(counts).every((n) => n <= 6), 'no letter is correct more than six times');
});

test('every question has a case here, and the paper has 20', () => {
  assert.equal(questions.length, 20);
  assert.equal(NUMBER_CASES.length + STATEMENT_CASES.length, questions.length);
  const covered = [...NUMBER_CASES, ...STATEMENT_CASES].map((c) => questionWith(questions, c.find));
  assert.equal(new Set(covered).size, questions.length);
});
