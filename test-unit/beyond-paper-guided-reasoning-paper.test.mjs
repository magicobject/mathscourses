// The full guided practice paper on the habits, the fluency gym and logic
// (src/pages/courses/beyond/papers/guided-reasoning-paper.html). Every answer is worked out again HERE, by counting,
// searching, exact BigInt arithmetic or by checking every small "world" (never by the formula the solution uses):
//  - a question with numbers as options: the correct option must be the value computed here, and every other option
//    must be a named slip computed here;
//  - a question with statements as options: each statement is decided here by brute force, and exactly the option
//    marked correct must come out right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paperQuestions, questionWith } from './support/beyond-papers.mjs';

const questions = paperQuestions('guided-reasoning-paper');
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const count = (list, keep) => list.filter(keep).length;
const mod = (a, m) => ((a % m) + m) % m;
const isEven = (n) => mod(n, 2) === 0;

// Exact fractions with BigInt.
const gcd = (a, b) => { let x = a < 0n ? -a : a; let y = b < 0n ? -b : b; while (y) [x, y] = [y, x % y]; return x; };
function frac(n, d = 1n) {
  let num = BigInt(n); let den = BigInt(d);
  if (den < 0n) { num = -num; den = -den; }
  const g = gcd(num, den) || 1n;
  return { n: num / g, d: den / g };
}
const add = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
const sub = (a, b) => add(a, frac(-b.n, b.d));
const toNumber = (f) => Number(f.n) / Number(f.d);

/** The value an option shows: an integer, {m:frac(a, b)}, or "infinitely many" (Infinity). */
function optionValue(html) {
  const text = html.replace(/&minus;/g, '-').trim();
  const fraction = /^\{m:frac\((-?\d+), (\d+)\)\}$/.exec(text);
  if (fraction) return Number(fraction[1]) / Number(fraction[2]);
  if (/^-?\d+$/.test(text)) return Number(text);
  if (text === 'infinitely many') return Infinity;
  throw new Error(`cannot read the option "${html}"`);
}
const same = (a, b) => a === b || Math.abs(a - b) < 1e-9;

/** Numeric question: the correct option is `correct`, the wrong ones are exactly the slips, in increasing order. */
function checkNumeric(find, correct, slips) {
  const q = questionWith(questions, find);
  const values = q.options.map((o) => optionValue(o.html));
  const right = q.options.map((o, i) => (o.correct ? values[i] : null)).filter((v) => v !== null);
  assert.equal(right.length, 1);
  assert.ok(same(right[0], correct), `the correct option is ${right[0]}, but the value worked out here is ${correct}`);
  const slipValues = Object.values(slips);
  for (const [name, value] of Object.entries(slips)) assert.ok(!same(value, correct), `the slip "${name}" gives the answer itself`);
  assert.equal(new Set([correct, ...slipValues]).size, slipValues.length + 1, 'no two slips give the same value');
  const wrong = values.filter((_, i) => !q.options[i].correct).sort((a, b) => a - b);
  const expected = [...slipValues].sort((a, b) => a - b);
  assert.equal(wrong.length, expected.length, 'one wrong option for each slip');
  wrong.forEach((value, i) => assert.ok(same(value, expected[i]), `wrong option ${value} is not the slip ${expected[i]}`));
  assert.deepEqual(values, [...values].sort((a, b) => a - b), 'the options are in increasing order');
  assert.ok(q.options.every((o) => o.correct || o.why), 'every wrong option says which slip gives it');
}

/** Statement question: `verdicts[i]` is whether option i is right, worked out here; exactly one is, and it is the marked one. */
function checkVerdicts(find, fragments, verdicts) {
  const q = questionWith(questions, find);
  assert.equal(q.options.length, fragments.length);
  q.options.forEach((o, i) => assert.ok(o.html.includes(fragments[i]), `option ${'ABCDEFGH'[i]} should read "${fragments[i]}"`));
  assert.equal(verdicts.filter(Boolean).length, 1, 'exactly one option is right');
  assert.deepEqual(q.options.map((o) => o.correct), verdicts, 'the option marked correct is the one worked out here');
  assert.ok(q.options.every((o) => o.correct || o.why), 'every wrong option says which slip gives it');
}

/** "Which of statements (1), (2), (3) are true": the option label for a list of three truths. */
const NUMBERED = ['(1)', '(2)', '(3)'];
function labelFor(truths) {
  const names = NUMBERED.filter((_, i) => truths[i]);
  if (names.length === 0) return 'none of them';
  if (names.length === 3) return '(1), (2) and (3)';
  return `${names.join(' and ')} only`;
}
const ALL_LABELS = ['none of them', '(1) only', '(2) only', '(3) only', '(1) and (2) only', '(1) and (3) only', '(2) and (3) only', '(1), (2) and (3)'];
function checkRoman(find, truths) {
  const q = questionWith(questions, find);
  assert.deepEqual(q.options.map((o) => o.html.trim()), ALL_LABELS, 'the eight options in the usual order');
  assert.deepEqual(q.options.map((o) => o.correct), ALL_LABELS.map((label) => label === labelFor(truths)));
  assert.ok(q.options.every((o) => o.correct || o.why));
}

const implies = (p, q) => !p || q;

const CASES = [
  {
    find: 'A number is doubled',
    run() {
      const halves = range(-400, 400).filter((j) => (j - 7) ** 2 === 121); // x = j/2, so 2x - 7 = j - 7
      const sumOf = (list) => list.reduce((s, j) => s + j / 2, 0);
      checkNumeric(this.find, sumOf(halves), {
        'the negative square root only': sumOf(halves.filter((j) => j - 7 < 0)),
        'the positive square root only': sumOf(halves.filter((j) => j - 7 > 0)),
        'halved before adding 7': (11 / 2 + 7) + (-11 / 2 + 7),
        'positive root, add 7, never halved': 11 + 7,
      });
    },
  },
  {
    find: 'whole numbers from 1 to 200',
    run() {
      const upTo = (top) => range(1, top);
      const m10 = (n) => n % 10 === 0;
      const m15 = (n) => n % 15 === 0;
      const answer = count(upTo(200), (n) => m10(n) !== m15(n));
      // The answer is not the plain count of either list, so ignoring one list cannot land on it.
      assert.notEqual(answer, count(upTo(200), m10));
      assert.notEqual(answer, count(upTo(200), m15));
      // Stopping at 199 and ignoring the multiples of 15 happen to give the same wrong option, 20.
      assert.equal(count(upTo(199), (n) => m10(n) !== m15(n)), count(upTo(200), m10));
      checkNumeric(this.find, answer, {
        'the multiples of both': count(upTo(200), (n) => m10(n) && m15(n)),
        'the multiples of 10 only, the other list forgotten': count(upTo(200), (n) => m10(n) && !m15(n)),
        'stopping at 199 (or every multiple of 10, the 15s ignored)': count(upTo(199), (n) => m10(n) !== m15(n)),
        'or including both': count(upTo(200), (n) => m10(n) || m15(n)),
        'the two counts added': count(upTo(200), m10) + count(upTo(200), m15),
      });
    },
  },
  {
    find: 'numbers is the largest',
    run() {
      const q = questionWith(questions, this.find);
      const powers = q.options.map((o) => {
        const found = /^\{m:(\d+)\^(\d+)\}$/.exec(o.html.trim());
        assert.ok(found, `option ${o.html} is a power`);
        return { base: BigInt(found[1]), index: BigInt(found[2]), correct: o.correct };
      });
      const values = powers.map((p) => p.base ** p.index);
      const largest = values.reduce((a, b) => (a > b ? a : b));
      assert.equal(values.filter((v) => v === largest).length, 1);
      assert.deepEqual(powers.map((p) => p.correct), values.map((v) => v === largest));
      // The slips the messages name: the largest index and the largest base are not the largest number.
      const byIndex = powers.reduce((a, b) => (a.index > b.index ? a : b));
      const byBase = powers.reduce((a, b) => (a.base > b.base ? a : b));
      assert.ok(!byIndex.correct && !byBase.correct);
      assert.equal(3n ** 50n, 243n ** 10n);
      assert.equal(4n ** 40n, 256n ** 10n);
      assert.equal(4n ** 40n, 2n ** 80n);
      assert.equal(5n ** 30n, 125n ** 10n);
      assert.equal(10n ** 20n, 100n ** 10n);
      assert.ok(q.options.every((o) => o.correct || o.why));
    },
  },
  {
    find: 'f(x)=x^5-4x^3+x^2+2',
    run() {
      const f = (x) => x ** 5 - 4 * x ** 3 + x ** 2 + 2;
      const xs = range(-3, 3);
      const total = xs.reduce((s, x) => s + f(x), 0);
      checkNumeric(this.find, total, {
        'the whole function taken as odd': 0,
        'the x^2 part dropped': xs.reduce((s) => s + 2, 0),
        'the constant dropped': xs.reduce((s, x) => s + x * x, 0),
        'f(0) left out': total - f(0),
      });
    },
  },
  {
    find: 'is a multiple of 6 unless',
    run() {
      // "A unless B" is "if not B then A": the statement is broken only by an n that is not a multiple of 3 and has
      // n^2 + 2 not a multiple of 6.
      const breaks = (n) => n % 3 !== 0 && (n * n + 2) % 6 !== 0;
      const q = questionWith(questions, this.find);
      const values = q.options.map((o) => optionValue(o.html));
      assert.deepEqual(q.options.map((o) => o.correct), values.map(breaks));
      assert.equal(values.filter(breaks).length, 1);
      for (const n of values.filter((v) => !breaks(v))) {
        const excused = n % 3 === 0 && (n * n + 2) % 6 !== 0; // the slip: reading "unless" the wrong way
        const holds = (n * n + 2) % 6 === 0; // the statement holds for n
        assert.ok(excused || holds, `${n} is neither excused nor a case where the statement holds`);
      }
      assert.deepEqual(values, [...values].sort((a, b) => a - b));
      assert.ok(q.options.every((o) => o.correct || o.why));
    },
  },
  {
    find: 'A set T of positive integers',
    run() {
      // Every set T inside {1, ..., 12} that has both properties: a "must be true" option holds for all of them.
      const universe = range(1, 12);
      const sets = range(0, 2 ** universe.length - 1).map((mask) => universe.filter((_, i) => mask & (1 << i)));
      const fits = (set) => set.every((n) => n % 3 === 1) && (set.includes(7) || set.includes(9));
      const worlds = sets.filter(fits);
      assert.ok(worlds.length > 1);
      const options = [
        ['9 is in T', (set) => set.includes(9)],
        ['4 is in T', (set) => set.includes(4)],
        ['Every number that is one more than a multiple of 3 is in T', (set) => universe.filter((n) => n % 3 === 1).every((n) => set.includes(n))],
        ['T has at least two members', (set) => set.length >= 2],
        ['7 is in T', (set) => set.includes(7)],
        ['T has no members other than 7', (set) => set.every((n) => n === 7)],
      ];
      checkVerdicts(this.find, options.map(([text]) => text), options.map(([, holds]) => worlds.every(holds)));
    },
  },
  {
    find: 'one bracket for each of the square numbers',
    run() {
      const product = (lo, hi, factor) => range(lo, hi).reduce((p, n) => mul(p, factor(n)), frac(1));
      const bracket = (n) => sub(frac(1), frac(1, BigInt(n * n)));
      const squares = range(2, 20).filter((n) => n * n >= 4 && n * n <= 100);
      assert.deepEqual([squares[0], squares.at(-1)], [2, 10]);
      // The endless product: its partial products get closer and closer to 1/2.
      assert.ok(Math.abs(toNumber(product(2, 3000, bracket)) - 0.5) < 1e-3);
      checkNumeric(this.find, toNumber(product(2, 10, bracket)), {
        'the product of 1 - 1/n': toNumber(product(2, 10, (n) => sub(frac(1), frac(1, BigInt(n))))),
        'the endless product': 0.5,
        'one bracket too many': toNumber(product(2, 11, bracket)),
        'one bracket too few': toNumber(product(2, 9, bracket)),
      });
      assert.deepEqual(product(2, 10, bracket), frac(11, 20));
    },
  },
  {
    find: 'The roots of',
    run() {
      // The roots of x^2 - 8x + 4 = 0, found by bisection from the sign changes of the quadratic (not from a formula).
      const p = (x) => x * x - 8 * x + 4;
      const roots = [];
      for (let x = -20; x < 20; x += 0.5) {
        if (p(x) === 0) roots.push(x);
        else if (p(x) * p(x + 0.5) < 0) {
          let lo = x; let hi = x + 0.5;
          for (let i = 0; i < 200; i += 1) { const mid = (lo + hi) / 2; if (p(lo) * p(mid) <= 0) hi = mid; else lo = mid; }
          roots.push((lo + hi) / 2);
        }
      }
      assert.equal(roots.length, 2);
      const [alpha, beta] = roots;
      checkNumeric(this.find, 1 / alpha ** 2 + 1 / beta ** 2, {
        '1/alpha + 1/beta': 1 / alpha + 1 / beta,
        '(alpha + beta)^2 used for alpha^2 + beta^2': (alpha + beta) ** 2 / (alpha * beta) ** 2,
        '2 alpha beta added': ((alpha + beta) ** 2 + 2 * alpha * beta) / (alpha * beta) ** 2,
        'divided by alpha beta, not its square': (alpha ** 2 + beta ** 2) / (alpha * beta),
      });
    },
  },
  {
    find: 'For whole numbers {m:m} and {m:n}'.replace(/\{m:([^}]*)\}/g, ' $1 ').replace(/\s+/g, ' ').trim(),
    run() {
      const pairs = range(-30, 30).flatMap((m) => range(-30, 30).map((n) => [m, n]));
      const one = pairs.every(([m, n]) => implies(isEven(m * m + n * n), isEven(m + n)));
      const two = pairs.every(([m, n]) => implies(isEven(m * n), !isEven(m + n)));
      const three = pairs.every(([m, n]) => (mod(m * m + n * n, 4) === 0) === (isEven(m) && isEven(n)));
      assert.deepEqual([one, two, three], [true, false, true]);
      // The slip the solution names: (2) read backwards ("if m + n is odd then mn is even") is true.
      assert.ok(pairs.every(([m, n]) => implies(!isEven(m + n), isEven(m * n))));
      checkRoman(this.find, [one, two, three]);
    },
  },
  {
    find: 'necessary but not sufficient condition',
    run() {
      // x = k/1000 on a grid from -5 to 5, in exact integer arithmetic: x^3 < x is k^3 < k * 10^6.
      const ks = range(-5000, 5000).map(BigInt);
      const solves = (k) => k * k * k < k * 1000000n;
      const conditions = [
        ['{m:x<1}', (k) => k < 1000n],
        ['{m:0<x<1}', (k) => k > 0n && k < 1000n],
        ['{m:x<-1} or {m:0<x<1}', (k) => k < -1000n || (k > 0n && k < 1000n)],
        ['{m:-1<x<1}', (k) => k > -1000n && k < 1000n],
        ['{m:x<0}', (k) => k < 0n],
      ];
      const kinds = conditions.map(([, c]) => ({
        necessary: ks.every((k) => implies(solves(k), c(k))),
        sufficient: ks.every((k) => implies(c(k), solves(k))),
      }));
      // What each message says: A necessary only, B sufficient only, C both, D and E neither.
      assert.deepEqual(kinds, [
        { necessary: true, sufficient: false },
        { necessary: false, sufficient: true },
        { necessary: true, sufficient: true },
        { necessary: false, sufficient: false },
        { necessary: false, sufficient: false },
      ]);
      checkVerdicts(this.find, conditions.map(([text]) => text), kinds.map((k) => k.necessary && !k.sufficient));
    },
  },
  {
    find: 'How many integers',
    run() {
      const sum = (n) => Math.abs(n - 4) + Math.abs(n + 2);
      const ns = range(-1000, 1000);
      assert.ok(ns.every((n) => Math.abs((n - 4) - (n + 2)) === 6), 'the modulus of the difference is always 6');
      checkNumeric(this.find, count(ns, (n) => sum(n) < 10), {
        'the flat middle only': count(ns, (n) => n >= -2 && n <= 4),
        'the middle counted as 4 - (-2), then -3 and 5': (4 - (-2)) + 2,
        'at most 10, not less than 10': count(ns, (n) => sum(n) <= 10),
        'the modulus of the difference, always 6': Infinity,
      });
    },
  },
  {
    find: 'the sum of eleven terms',
    run() {
      const term = (k) => (k >= 0 ? frac(1, 1n + 2n ** BigInt(k)) : frac(2n ** BigInt(-k), 2n ** BigInt(-k) + 1n));
      const total = range(-5, 5).reduce((s, k) => add(s, term(k)), frac(0));
      assert.deepEqual(add(term(1), term(-1)), frac(1));
      checkNumeric(this.find, toNumber(total), {
        'every term cancelled, as if odd': 0,
        'the pairs cancelled, the middle kept': toNumber(term(0)),
        'the middle term left out': toNumber(sub(total, term(0))),
        'the middle term taken as 1': toNumber(add(sub(total, term(0)), frac(1))),
        'forwards and backwards, not halved': 2 * toNumber(total),
      });
    },
  },
  {
    find: 'sum of all the real solutions',
    run() {
      const quartic = (x) => (x * x - 3 * x) ** 2 + (x * x - 3 * x) - 20;
      // The factorisation is a polynomial identity of degree 4, so checking it at more than 4 points proves it.
      for (const x of range(-10, 10)) assert.equal(quartic(x), (x * x - 3 * x - 4) * (x * x - 3 * x + 5));
      // x^2 - 3x + 5 is positive on a fine grid (its least value is 11/4 at x = 3/2).
      assert.ok(range(-100000, 100000).every((i) => { const x = i / 1000; return x * x - 3 * x + 5 > 0; }));
      const realRoots = range(-100, 100).filter((x) => x * x - 3 * x - 4 === 0);
      assert.equal(realRoots.length, 2, 'a quadratic has at most two roots, and both are integers here');
      const ys = range(-100, 100).filter((y) => y * y + y - 20 === 0);
      checkNumeric(this.find, realRoots.reduce((a, b) => a + b, 0), {
        'the sum of the roots taken as b, not -b': -realRoots.reduce((a, b) => a + b, 0),
        'the sum of the values of y': ys.reduce((a, b) => a + b, 0),
        'only the larger root': Math.max(...realRoots),
        'both quadratics counted without the discriminant': 3 + 3,
      });
    },
  },
  {
    find: 'proof by induction that',
    run() {
      // What each line uses (the solution's list), and the algebra in the lines.
      const uses = { P: ['S'], Q: [], R: ['P', 'T', 'Q', 'S'], S: [], T: ['S'] };
      const valid = (order) => order.length === 5 && new Set(order).size === 5
        && order.every((line, i) => uses[line].every((needed) => order.indexOf(needed) > -1 && order.indexOf(needed) < i));
      const q = questionWith(questions, this.find);
      const orders = q.options.map((o) => o.html.trim().split(/,\s*/));
      assert.deepEqual(q.options.map((o) => o.correct), orders.map(valid));
      assert.equal(orders.filter(valid).length, 1);
      assert.ok(3 ** 2 > 2 ** 2);
      for (const k of range(2, 60).map(BigInt)) {
        assert.equal(3n * k * k - (k + 1n) ** 2n, 2n * k * k - 2n * k - 1n);
        assert.ok(2n * k * (k - 1n) - 1n >= 3n);
        assert.ok(3n ** (k + 1n) > (k + 1n) ** 2n);
      }
      assert.ok(3 * 1 - (1 + 1) ** 2 < 0, 'the step 3k^2 > (k + 1)^2 fails at k = 1, which is why the proof starts at n = 2');
      assert.ok(3 ** 1 > 1 ** 2, 'the statement itself is true at n = 1, as the solution says');
      assert.ok(q.options.every((o) => o.correct || o.why));
    },
  },
  {
    find: 'A group of students',
    run() {
      // Every class of 1 to 3 students and 1 to 3 tests, with every pattern of passes.
      const worlds = [];
      for (const students of [1, 2, 3]) {
        for (const tests of [1, 2, 3]) {
          for (let mask = 0; mask < 2 ** (students * tests); mask += 1) {
            worlds.push({ students: range(0, students - 1), tests: range(0, tests - 1), passed: (s, t) => Boolean(mask & (1 << (s * tests + t))) });
          }
        }
      }
      const fact = (w) => !w.students.some((s) => w.tests.every((t) => !w.passed(s, t)));
      const options = [
        ['Every student passed every test', (w) => w.students.every((s) => w.tests.every((t) => w.passed(s, t)))],
        ['Every student passed at least one test', (w) => w.students.every((s) => w.tests.some((t) => w.passed(s, t)))],
        ['Some student passed every test', (w) => w.students.some((s) => w.tests.every((t) => w.passed(s, t)))],
        ['There is a test that every student passed', (w) => w.tests.some((t) => w.students.every((s) => w.passed(s, t)))],
        ['Every test was passed by at least one student', (w) => w.tests.every((t) => w.students.some((s) => w.passed(s, t)))],
        ['No student passed every test', (w) => !w.students.some((s) => w.tests.every((t) => w.passed(s, t)))],
      ];
      const factWorlds = worlds.filter(fact);
      checkVerdicts(this.find, options.map(([text]) => text), options.map(([, holds]) => factWorlds.every(holds)));
    },
  },
  {
    find: 'negation of the statement',
    run() {
      // A "world" is a list of 1 to 3 numbers, each with two facts: E (n is even) and S (n^2 + 1 is even). The
      // negation must be true in exactly the worlds where the statement is false.
      const kinds = [[false, false], [false, true], [true, false], [true, true]];
      const worlds = [];
      for (const size of [1, 2, 3]) {
        for (let code = 0; code < 4 ** size; code += 1) worlds.push(range(0, size - 1).map((i) => kinds[Math.floor(code / 4 ** i) % 4]));
      }
      const statement = (w) => w.every(([even, squarePlusOneEven]) => even || squarePlusOneEven);
      const options = [
        ['For every positive integer {m:n}, {m:n} is odd or', (w) => w.every(([e, s]) => !e || !s)],
        ['such that {m:n} is even and {m:n^2+1} is even', (w) => w.some(([e, s]) => e && s)],
        ['such that {m:n} is odd or {m:n^2+1} is odd', (w) => w.some(([e, s]) => !e || !s)],
        ['such that neither {m:n} nor {m:n^2+1} is even', (w) => w.some(([e, s]) => !e && !s)],
        ['such that {m:n} is even or {m:n^2+1} is even', (w) => w.some(([e, s]) => e || s)],
        ['For every positive integer {m:n}, neither', (w) => w.every(([e, s]) => !e && !s)],
      ];
      checkVerdicts(this.find, options.map(([text]) => text), options.map(([, holds]) => worlds.every((w) => holds(w) === !statement(w))));
      // The facts the solution uses: the statement is true for real numbers, and option C is true with n = 1.
      assert.ok(range(1, 2000).every((n) => isEven(n) || isEven(n * n + 1)));
      assert.ok(!isEven(1) && isEven(1 * 1 + 1));
    },
  },
  {
    find: 'The constant {m:a}'.replace(/\{m:([^}]*)\}/g, ' $1 ').replace(/\s+/g, ' ').trim(),
    run() {
      // a = j/4 from -10 to 10; x = i/8 from -100 to 100, plus the turning point x = -2/a.
      const as = range(-40, 40).map((j) => j / 4);
      const xs = range(-800, 800).map((i) => i / 8);
      const positiveEverywhere = (a) => [...xs, ...(a === 0 ? [] : [-2 / a])].every((x) => a * x * x + 4 * x + a > 0);
      const options = [
        ['{m:a<-2} or {m:a>2}', (a) => a < -2 || a > 2],
        ['{m:-2<a<2}', (a) => a > -2 && a < 2],
        ['{m:a>0}', (a) => a > 0],
        ['{m:a>=2}', (a) => a >= 2],
        ['{m:a>2}', (a) => a > 2],
      ];
      checkVerdicts(this.find, options.map(([text]) => text), options.map(([, inSet]) => as.every((a) => inSet(a) === positiveEverywhere(a))));
      // The three test values in the solution are all outside the set.
      for (const a of [2, 1, -3]) assert.ok(!positiveEverywhere(a), `a = ${a}`);
    },
  },
  {
    find: 'Claim: for every real number',
    run() {
      // x = k/100 from -10 to 10, in exact integer arithmetic.
      const ks = range(-1000, 1000);
      const below = (k) => k * k < 100 * k + 60000; // x^2 < x + 6
      const between = (k) => k > -200 && k < 300; // -2 < x < 3
      const claimTrue = ks.every((k) => implies(below(k), between(k)));
      const converseTrue = ks.every((k) => implies(between(k), below(k)));
      assert.ok(claimTrue && converseTrue, 'the claim and its converse are both true');
      // Each line of the argument follows from the one before.
      assert.ok(ks.every((k) => implies(between(k), k + 200 > 0 && k - 300 < 0)));
      assert.ok(ks.every((k) => implies(k + 200 > 0 && k - 300 < 0, (k + 200) * (k - 300) < 0)));
      assert.ok(ks.every((k) => (k + 200) * (k - 300) === k * k - 100 * k - 60000));
      const options = [
        ['The argument proves the converse of the claim. The claim is true', true],
        ['The argument is a correct proof of the claim', false],
        ['and the claim is false', !claimTrue],
        ['Line (3) does not follow from line (2)', false],
        ['The argument proves the contrapositive', false],
        ['Line (2) does not follow from line (1)', false],
      ];
      checkVerdicts(this.find, options.map(([text]) => text), options.map(([, right]) => right));
    },
  },
  {
    find: 'at least three real solutions',
    run() {
      // Solutions of x^2 - 4|x| = k, found on the grid x = i/1000 from -60 to 60 in exact integers: a grid point where
      // the two sides are equal, or a sign change between neighbouring points.
      const solutionCount = (k) => {
        const g = (i) => i * i - 4000 * Math.abs(i) - k * 1000000; // whole numbers well inside the exact range of a double
        let total = 0;
        for (let i = -60000; i <= 60000; i += 1) {
          if (g(i) === 0) total += 1;
          else if (i < 60000 && g(i + 1) !== 0 && (g(i) > 0) !== (g(i + 1) > 0)) total += 1;
        }
        return total;
      };
      const ks = range(-10, 30);
      const counts = new Map(ks.map((k) => [k, solutionCount(k)]));
      assert.equal(counts.get(-4), 2);
      assert.equal(counts.get(0), 3);
      assert.ok(ks.filter((k) => k > 0).every((k) => counts.get(k) === 2), 'every k above 0 gives two solutions');
      // The slip: x^2 - 4x = k and x^2 + 4x = k solved for every x, with no sign condition: 4 roots for every k > -4.
      const unsignedCount = (k) => 2 * (16 + 4 * k > 0 ? 2 : 16 + 4 * k === 0 ? 1 : 0);
      assert.ok(range(-3, 1000).every((k) => unsignedCount(k) >= 3));
      checkNumeric(this.find, count(ks, (k) => counts.get(k) >= 3), {
        'exactly three': count(ks, (k) => counts.get(k) === 3),
        'exactly four': count(ks, (k) => counts.get(k) === 4),
        'k = -4 included': count(ks, (k) => k <= 0 && counts.get(k) >= 2),
        'the sign conditions dropped': Infinity,
      });
    },
  },
  {
    find: 'For real numbers {m:a} and {m:b}'.replace(/\{m:([^}]*)\}/g, ' $1 ').replace(/\s+/g, ' ').trim(),
    run() {
      const values = range(-20, 20).map((i) => i / 4);
      const pairs = values.flatMap((a) => values.map((b) => [a, b]));
      const one = pairs.every(([a, b]) => implies(a > b, a * a > b * b));
      const two = pairs.every(([a, b]) => implies(a ** 3 > b ** 3, a > b));
      const three = pairs.every(([a, b]) => (a * a > b * b) === (Math.abs(a) > Math.abs(b)));
      assert.deepEqual([one, two, three], [false, true, true]);
      assert.ok(1 > -2 && !(1 * 1 > (-2) * (-2)), 'the counterexample a = 1, b = -2 to (1)');
      checkRoman(this.find, [one, two, three]);
    },
  },
];

test('every question has a case here, in the order of the paper', () => {
  assert.equal(questions.length, 20);
  assert.equal(CASES.length, questions.length);
  assert.deepEqual(CASES.map((c) => questionWith(questions, c.find)), questions);
});

for (const spec of CASES) {
  test(`"${spec.find}": the answer and every wrong option are worked out here`, () => spec.run());
}
