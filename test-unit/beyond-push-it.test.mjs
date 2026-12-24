// The maths of the "Push it!" questions of the Beyond A-level book (decision, 23 Dec 2026: a topic's optional stretch section).
//
// Every answer is worked out again here, without the page's own working: by listing every case, by a search over a
// grid, by numerical integration, by exact fractions, or from the definition. The page is then compared with the result:
//   every key has the recomputed value and is accepted by the book's checker;
//   every wrong-answer entry is claimed by a slip worked out here, has that slip's value, and is not accepted as right;
//   every multiple-choice question has the option proved here as its one right option, written first (the page shuffles them),
//   and each wrong option is shown here to be wrong;
//   every question of every section is in the table, so a new one cannot be added without its maths.
// The topic tests (beyond-<topic>.test.mjs) leave the section's questions to this file: they read the page through
// withoutPushIt, and keep their house rules on the whole page. It follows test-unit/further-push-it.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, questionOptions } from '../public/js/book-answer.mjs';
import { pushItPages, pushItSection, taughtQuestionTexts, plainText, number, numbers, integrate, range, gcd, fraction, fractionSum, fractionProduct } from './support/beyond-push-it.mjs';

// ---------- small tools ----------
const near = (actual, expected, tolerance = 1e-9, what = '') => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${what} ${actual} should be ${expected}`);
const sum = (list) => list.reduce((total, value) => total + value, 0);
const product = (list) => list.reduce((total, value) => total * value, 1);
const isWhole = (value, tolerance = 1e-9) => Math.abs(value - Math.round(value)) <= tolerance;
const isPrime = (n) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);
/** A value known to about 7 figures (a numerical integral or a step-by-step solution), settled to the number it is. */
const settled = (value, places = 6) => Math.round(value * 10 ** places) / 10 ** places;
/** The lowest point of a function with one dip between the two ends. */
function lowest(f, from, to) {
  let [low, high] = [from, to];
  for (let i = 0; i < 200; i += 1) { const a = low + (high - low) / 3; const b = high - (high - low) / 3; if (f(a) < f(b)) high = b; else low = a; }
  return { at: (low + high) / 2, value: f((low + high) / 2) };
}
/** The root of a function that is a straight line. */
const linearRoot = (f) => -f(0) / (f(1) - f(0));
/** The places where f changes sign between two ends, each found by halving. The grid is offset so that it misses whole numbers. */
function crossings(f, from, to, step = 0.001) {
  const found = [];
  for (let low = from + step / Math.PI; low + step <= to; low += step) {
    if (f(low) * f(low + step) >= 0) continue;
    let [a, b] = [low, low + step];
    for (let i = 0; i < 80; i += 1) { const middle = (a + b) / 2; if (f(a) * f(middle) <= 0) b = middle; else a = middle; }
    found.push((a + b) / 2);
  }
  return found;
}
/** The solution of a square set of linear equations, rows [coefficients..., right side]. */
function solveLinear(rows) {
  const m = rows.map((row) => [...row]);
  const size = m.length;
  for (let column = 0; column < size; column += 1) {
    const pivot = range(column, size - 1).reduce((best, r) => (Math.abs(m[r][column]) > Math.abs(m[best][column]) ? r : best), column);
    [m[column], m[pivot]] = [m[pivot], m[column]];
    assert.ok(Math.abs(m[column][column]) > 1e-12, 'the equations have one solution');
    for (let r = 0; r < size; r += 1) {
      if (r === column) continue;
      const factor = m[r][column] / m[column][column];
      for (let c = column; c <= size; c += 1) m[r][c] -= factor * m[column][c];
    }
  }
  return m.map((row, r) => row[size] / row[r]);
}
/** Which piles are bad for the player about to move, up to a size. In the misere game the player who takes the last stone loses. */
function badPiles(moves, upTo, { isMisere = false } = {}) {
  const isBad = [!isMisere]; // an empty pile: the last stone has gone, so the player to move has lost (or, in misere, won)
  for (let pile = 1; pile <= upTo; pile += 1) isBad.push(!moves.some((move) => move <= pile && isBad[pile - move]));
  return isBad;
}
const winningMoves = (moves, pile, isBad) => moves.filter((move) => move <= pile && isBad[pile - move]);
/** The option whose text holds a fragment: exactly one. */
function optionWith(question, fragment) {
  const found = question.options.filter((option) => option.text.includes(fragment));
  assert.equal(found.length, 1, `one option says "${fragment}" (found ${found.length})`);
  return found[0];
}

/** A typed question: the fragment that finds it, its recomputed answer, and the slips, each [what is typed, what the slip gives]. */
const typed = (find, key, slips) => ({ find, key, slips });
/** A multiple-choice question: the fragment that finds it, a fragment of the option proved right, and the proof (it throws when the maths disagrees). */
const choice = (find, right, prove) => ({ find, right, prove });

// ---------- the table: every "Push it!" question, worked out again ----------
const TABLE = {
  'gym-algebra-fast': () => {
    // x^3 + 1/x^3 = 18 is a quadratic in x^3; each real x gives the same x + 1/x
    const cubes = [9 + Math.sqrt(80), 9 - Math.sqrt(80)];
    const values = cubes.map((cube) => Math.cbrt(cube) + 1 / Math.cbrt(cube));
    for (const cube of cubes) near(cube + 1 / cube, 18);
    near(values[0], values[1]);
    // n^4 + n^2 + 1 = (n^2 - n + 1)(n^2 + n + 1), with both factors above 1 once n is 2 or more
    const primeFor = range(1, 150).filter((n) => isPrime(n ** 4 + n ** 2 + 1));
    for (const n of range(2, 5000)) { assert.equal(n ** 4 + n ** 2 + 1, (n * n - n + 1) * (n * n + n + 1)); assert.ok(n * n - n + 1 > 1); }
    return [
      typed('x^3+frac(1, x^3)=18', number(settled(values[0], 9)), [['6', number(18 / 3)], ['5832', number(18 ** 3)]]),
      typed('n^4+n^2+1', number(primeFor.length), [['0', number(primeFor.filter((n) => n >= 2).length)], ['2', number(range(1, 2).length)]]),
    ];
  },
  'gym-exact-arithmetic': () => {
    // every p <= q up to 400 for which (sqrt(p) + sqrt(q))^2 - 6 sqrt(2) is a whole number
    const pairs = [];
    for (let p = 1; p <= 400; p += 1) for (let q = p; q <= 400; q += 1) if (isWhole(p + q + 2 * Math.sqrt(p * q) - 6 * Math.SQRT2, 1e-7)) pairs.push([p, q]);
    const values = new Set(pairs.map(([p, q]) => p + q));
    assert.deepEqual([...values].sort((a, b) => a - b), [9, 11, 19]);
    for (const [p, q] of pairs) near(Math.sqrt(p + q + 6 * Math.SQRT2), Math.sqrt(p) + Math.sqrt(q));
    const isDifference = (n) => range(0, 260).some((b) => isWhole(Math.sqrt(n + b * b)));
    return [
      typed('sqrt(a+6sqrt(2))', number(values.size), [['1', number(pairs.slice(0, 1).length)], ['6', number(2 * pairs.length)]]),
      choice('cannot', 'remainder 2 when divided by 4', (question) => {
        for (const n of range(1, 500)) assert.equal(!isDifference(n), n % 4 === 2, `${n}`); // a^2 - b^2 = n needs b below n/2
        assert.ok(isDifference(8) && optionWith(question, 'even numbers').why.includes('8'));
        assert.ok(isDifference(7) && isPrime(7) && optionWith(question, 'prime numbers').why.includes('7'));
        assert.equal(3 ** 2 - 1 ** 2, 8); assert.equal(4 ** 2 - 3 ** 2, 7); assert.equal(5 ** 2 - 1 ** 2, 24);
      }),
    ];
  },
  'gym-inequalities': () => {
    const expression = (k, x) => x * x - k * x + k + 3;
    const positives = range(1, 100000).map((i) => i / 1000); // 0.001 to 100
    const isPositiveOn = (k, points) => points.every((x) => expression(k, x) > 0);
    const ks = range(-60, 60);
    const forPositive = ks.filter((k) => isPositiveOn(k, positives));
    assert.deepEqual(forPositive, range(-3, 5));
    const reals = [...positives, 0, ...positives.map((x) => -x)];
    const forReal = ks.filter((k) => isPositiveOn(k, reals));
    const withZero = ks.filter((k) => isPositiveOn(k, [0]) && isPositiveOn(k, positives));
    return [
      typed('x^2-kx+k+3>0', number(forPositive.length), [['7', number(forReal.length)], ['8', number(withZero.length)]]),
      choice('has the solution set', 'frac(x-2, (x+1)(x-5))>=0', (question) => {
        const points = range(-1000, 1000).map((i) => i / 100);
        const isWanted = (x) => (x > -1 && x <= 2) || x > 5;
        const holds = { // a value that makes a denominator 0 is never a solution
          'frac(x-2, (x+1)(x-5))>=0': (x) => (x + 1) * (x - 5) !== 0 && (x - 2) / ((x + 1) * (x - 5)) >= 0,
          '(x+1)(x-2)(x-5)>=0': (x) => (x + 1) * (x - 2) * (x - 5) >= 0,
          'frac((x+1)(x-5), x-2)>=0': (x) => x !== 2 && ((x + 1) * (x - 5)) / (x - 2) >= 0,
        };
        assert.deepEqual(question.options.map((option) => option.text).sort(), Object.keys(holds).sort());
        const differsAt = (text) => points.filter((x) => holds[text](x) !== isWanted(x));
        assert.deepEqual(differsAt('frac(x-2, (x+1)(x-5))>=0'), []);
        assert.deepEqual(differsAt('(x+1)(x-2)(x-5)>=0'), [-1, 5]);
        assert.deepEqual(differsAt('frac((x+1)(x-5), x-2)>=0'), [-1, 2, 5]);
      }),
    ];
  },
  'gym-powers-logs': () => {
    const logs = range(2, 4096).map((b) => [b, range(1, 12).find((k) => b ** k === 4096)]).filter(([, k]) => k !== undefined);
    assert.deepEqual(logs.map(([b]) => b), [2, 4, 8, 16, 64, 4096]);
    return [
      typed('log_b 4096', number(logs.length), [['5', number(logs.filter(([b]) => b !== 4096).length)], ['12', number(Math.log2(4096))]]),
      choice('a=sqrt(2)', 'can be a whole number', () => {
        near(Math.SQRT2 ** Math.log2(9), 3);
        for (const p of range(1, 80)) for (const q of range(1, 80)) assert.notEqual(2n ** BigInt(p), 9n ** BigInt(q)); // log_2 9 is not p/q
      }),
    ];
  },
  'gym-sketching': () => {
    const f = (x) => x ** 3 - 3 * x;
    // f(u) = 2 for whole u, and the cubic u^3 - 3u - 2 is (u + 1)^2 (u - 2), so there are no other u
    const heights = range(-10, 10).filter((u) => f(u) === 2);
    assert.deepEqual(heights, [-1, 2]);
    for (const u of [-3.5, 0.25, 1.5, 4]) near(f(u) - 2, (u + 1) ** 2 * (u - 2));
    // real x with f(x) = u: the crossings, and a touch at a turning point (x = -1 or 1) of that height
    const solutionsAt = (u) => crossings((x) => f(x) - u, -6, 6).length + [-1, 1].filter((x) => f(x) === u).length;
    assert.deepEqual(heights.map(solutionsAt), [3, 2]);
    return [
      typed('f(f(x))=2', number(sum(heights.map(solutionsAt))), [['2', number(heights.length)], ['6', number(3 * heights.length)]]),
      choice('vertical asymptote', 'frac(x^2, (x-2)^2)', (question) => {
        const curves = { 'y=frac(x^2, (x-2)^2)': (x) => x ** 2 / (x - 2) ** 2, 'y=frac(x, x-2)': (x) => x / (x - 2), 'y=frac(x^2, x-2)': (x) => x ** 2 / (x - 2) };
        assert.deepEqual(question.options.map((option) => option.text).sort(), Object.keys(curves).sort());
        const fits = (g) => Math.abs(g(1e7) - 1) < 1e-5 && Math.abs(g(-1e7) - 1) < 1e-5 && Math.abs(g(2 + 1e-7)) > 1e5 && g(0) === 0 && g(-0.01) * g(0.01) > 0;
        assert.deepEqual(Object.keys(curves).filter((text) => fits(curves[text])), ['y=frac(x^2, (x-2)^2)']);
        assert.ok(curves['y=frac(x, x-2)'](-0.01) * curves['y=frac(x, x-2)'](0.01) < 0, 'it crosses at the origin');
        assert.ok(Math.abs(curves['y=frac(x^2, x-2)'](1e7)) > 1e6, 'no horizontal asymptote');
        assert.equal(curves['y=frac(x^2, (x-2)^2)'](1), 1);
      }),
    ];
  },
  'habit-change-viewpoint': () => {
    const roots = crossings((x) => x * (x + 1) * (x + 2) * (x + 3) - 120, -30, 30).map((x) => settled(x, 9));
    assert.equal(roots.length, 2);
    const pieceValues = crossings((u) => u * (u + 2) - 120, -30, 30).map((u) => settled(u, 9));
    return [
      typed('x(x+1)(x+2)(x+3)=120', numbers(roots), [['2', numbers(roots.filter((x) => x > 0))], ['-12 or 10', numbers(pieceValues)]]),
      choice('x=sqrt(5-sqrt(5-x))', 'Only x=frac(sqrt(21)-1, 2)', (question) => {
        const right = (x) => Math.sqrt(5 - Math.sqrt(5 - x)); // real for -20 <= x <= 5
        const solutions = crossings((x) => x - right(x), -20, 5);
        assert.equal(solutions.length, 1);
        near(solutions[0], (Math.sqrt(21) - 1) / 2);
        const other = (1 + Math.sqrt(17)) / 2;
        assert.ok(Math.abs(other - right(other)) > 0.5);
        assert.equal(other.toFixed(2), '2.56'); assert.equal(right(other).toFixed(2), '1.85'); assert.equal(solutions[0].toFixed(2), '1.79');
        assert.match(optionWith(question, 'Only x=frac(1+sqrt(17), 2)').why, /2\.56.*1\.85/);
        near(other ** 2 - other - 4, 0); near(solutions[0] ** 2 + solutions[0] - 5, 0);
      }),
    ];
  },
  'habit-draw': () => {
    // the meetings of y = mx with y = |x^2 - 4x + 3|, counted from the two quadratics, each root kept only on its own part
    const quadraticRoots = (b, c) => { const d = b * b - 4 * c; return Math.abs(d) < 1e-9 ? [-b / 2] : d < 0 ? [] : [(-b - Math.sqrt(d)) / 2, (-b + Math.sqrt(d)) / 2]; };
    const meetings = (m) => [
      ...quadraticRoots(-(4 + m), 3).filter((x) => x <= 1 || x >= 3), // the arms: x^2 - 4x + 3 = mx
      ...quadraticRoots(m - 4, 3).filter((x) => x > 1 && x < 3), // the hump: -(x^2 - 4x + 3) = mx
    ];
    const touching = 4 - 2 * Math.sqrt(3);
    const path = (x) => Math.hypot(x, 2) + Math.hypot(15 - x, 6);
    const shortest = lowest(path, -50, 50);
    assert.ok(shortest.at > 0 && shortest.at < 15);
    return [
      choice('exactly three points', 'm=4-2sqrt(3) only', () => {
        assert.equal(meetings(touching).length, 3);
        assert.equal(meetings(4 + 2 * Math.sqrt(3)).length, 2);
        for (const i of range(-30000, 30000)) { // every other gradient from -30 to 30 in steps of 0.001
          const m = i / 1000 + 1e-4;
          const count = meetings(m).length;
          assert.notEqual(count, 3, `m = ${m}`);
          if (m > 0 && m < touching) assert.equal(count, 4, `m = ${m}`); else assert.ok(count <= 2, `m = ${m}`);
        }
      }),
      typed('Find the least value of', number(settled(shortest.value, 9)), [['23', number(15 + 2 + 6)], ['15.5', number(Math.hypot(15, 6 - 2))]]),
    ];
  },
  'habit-estimate-bound': () => {
    const startsWithSeven = range(1, 120).filter((n) => String(2n ** BigInt(n)).startsWith('7'));
    assert.ok(String(2n ** 36n).startsWith('687'));
    return [typed('begins with the digit 7', number(startsWithSeven[0]), [['36', number(startsWithSeven[0] - 10)], ['56', number(startsWithSeven[1])]])];
  },
  'habit-logic': () => {
    const numbersTo100 = range(1, 100);
    const isMultipleOf24 = (n) => (n ** 3 - n) % 24 === 0;
    for (const n of range(1, 2000)) assert.equal((n ** 3 - n) % 6, 0);
    return [
      typed('multiple of 24', number(numbersTo100.filter(isMultipleOf24).length), [
        ['12', number(numbersTo100.filter((n) => n % 2 === 0 && isMultipleOf24(n)).length)],
        ['50', number(numbersTo100.filter((n) => n % 2 === 1 && isMultipleOf24(n)).length)],
        ['75', number(numbersTo100.filter((n) => n % 2 === 1 || n % 4 === 0).length)],
      ]),
      choice('exactly one counterexample', 'n>=5', (question) => {
        const ns = range(1, 60).map(BigInt);
        const claims = [
          { find: 'n>=5', first: (n) => n >= 5n, second: (n) => 2n ** n > n * n },
          { find: 'multiple of 4', first: (n) => n % 4n === 0n, second: (n) => (n * n) % 8n === 0n },
          { find: 'multiple of 6', first: (n) => n % 6n === 0n, second: (n) => (n * n) % 3n === 0n },
        ];
        const againstConverse = claims.map((claim) => { optionWith(question, claim.find); assert.ok(ns.every((n) => !claim.first(n) || claim.second(n)), 'the statement is true'); return ns.filter((n) => claim.second(n) && !claim.first(n)); });
        assert.deepEqual(againstConverse[0], [1n]);
        assert.deepEqual(againstConverse[1], []);
        assert.deepEqual(againstConverse[2].slice(0, 3), [3n, 9n, 15n]);
      }),
    ];
  },
  'habit-read-question': () => {
    const pairsWith = (lowestAllowed, isAllowed = () => true) => range(lowestAllowed, 14).flatMap((a) => range(lowestAllowed, 14).filter((b) => a + b === 14 && isAllowed(a, b)).map((b) => [a, b])).length;
    return [
      choice('a+b=14', 'integers from 0 upwards', (question) => {
        assert.equal(pairsWith(1), 13);
        assert.equal(pairsWith(0), 15);
        assert.equal(pairsWith(1, (a, b) => a !== b), 12); assert.match(optionWith(question, 'different').why, /falls to 12\b/);
        assert.equal(pairsWith(1, (a, b) => a <= b), 7); assert.match(optionWith(question, 'a<=b').why, /falls to 7\b/);
      }),
      choice('perimeter of 12 cm', 'no such rectangle', () => {
        const largest = Math.max(...range(1, 5999).map((i) => (i / 1000) * (6 - i / 1000))); // sides a and 6 - a
        assert.equal(largest, 9);
        assert.ok(6 * 6 - 4 * 10 < 0, 'no real sides with sum 6 and product 10');
        assert.equal(6 ** 2 - 2 * 10, 16);
      }),
    ];
  },
  'habit-small-cases': () => {
    const subsets = (size) => range(0, 2 ** size - 1);
    const has = (subset, place) => ((subset >> place) & 1) === 1;
    const hasNeighboursInLine = (subset, size) => range(0, size - 2).some((place) => has(subset, place) && has(subset, place + 1));
    const onCircle = subsets(12).filter((subset) => !hasNeighboursInLine(subset, 12) && !(has(subset, 11) && has(subset, 0)));
    const sixthBrackets = range(1, 5).map((k) => 6 - k);
    assert.equal(product(sixthBrackets), 120);
    for (const n of range(1, 5)) assert.ok(product(range(1, 5).map((k) => n - k)) === 0);
    return [
      typed('round a circle', number(onCircle.length), [
        ['89', number(onCircle.filter((subset) => has(subset, 11)).length)],
        ['233', number(onCircle.filter((subset) => !has(subset, 11)).length)],
        ['377', number(subsets(12).filter((subset) => !hasNeighboursInLine(subset, 12)).length)],
      ]),
      typed('makes the 6th term 100', number(linearRoot((c) => 2 ** 5 + c * product(sixthBrackets) - 100)), [['5/6', number(100 / 120)], ['17/6', number((100 - 32) / product(range(1, 4)))]]),
    ];
  },
  'habit-symmetry': () => {
    // a(x^2 + (1-x)^2) + b(x^3 + (1-x)^3) = 1 at two values of x fixes a and b; then it holds at every x
    const row = (x) => [x ** 2 + (1 - x) ** 2, x ** 3 + (1 - x) ** 3, 1];
    const [a, b] = solveLinear([row(0.3), row(0.9)]).map((value) => settled(value, 9));
    for (const x of [-2, 0, 0.1, 0.5, 3.7]) near(a * row(x)[0] + b * row(x)[1], 1);
    return [
      typed('f(x)=ax^2+bx^3', number(a), [['1', number(a + b)], ['-2', number(b)]]),
      choice('odd function', 'frac(1, 2)+h(x-frac(1, 2))', (question) => {
        const oddFunctions = [(x) => x, (x) => x ** 3, Math.sin, (x) => x ** 5 - 2 * x, (x) => x * Math.abs(x)];
        const forms = { 'f(x)=frac(1, 2)+h(x-frac(1, 2))': (h) => (x) => 0.5 + h(x - 0.5), 'f(x)=frac(1, 2)+h(x)': (h) => (x) => 0.5 + h(x), 'f(x)=h(x)+h(1-x)': (h) => (x) => h(x) + h(1 - x) };
        assert.deepEqual(question.options.map((option) => option.text).sort(), Object.keys(forms).sort());
        const pairTotal = (form, h, x) => forms[form](h)(x) + forms[form](h)(1 - x);
        for (const h of oddFunctions) for (const x of [-3, -0.4, 0, 0.5, 0.8, 2.25]) near(pairTotal('f(x)=frac(1, 2)+h(x-frac(1, 2))', h, x), 1);
        for (const form of ['f(x)=frac(1, 2)+h(x)', 'f(x)=h(x)+h(1-x)']) for (const x of [-3, 0.2, 5]) near(pairTotal(form, oddFunctions[0], x), 2); // with h(x) = x, as each reason says
      }),
    ];
  },
  'habit-work-backwards': () => {
    const lastLoses = badPiles([1, 2, 3], 30, { isMisere: true });
    assert.deepEqual(range(1, 30).filter((pile) => lastLoses[pile]), [1, 5, 9, 13, 17, 21, 25, 29]);
    const lastWins = badPiles([1, 2, 3], 30);
    assert.ok(!lastLoses[27] && lastLoses[27 - 2], 'after 3, the reply 2 leaves 25');
    const awkward = badPiles([1, 3, 4], 30);
    assert.deepEqual(range(0, 21).filter((pile) => awkward[pile]), [0, 2, 7, 9, 14, 16, 21]);
    for (const pile of range(0, 30)) assert.equal(awkward[pile], pile % 7 === 0 || pile % 7 === 2);
    assert.ok(!awkward[19] && awkward[19 - 3] && !awkward[17] && awkward[17 - 1], 'the replies to 1 and to 3 both leave 16');
    const [mine] = winningMoves([1, 2, 3], 30, lastLoses);
    const [fromAwkward] = winningMoves([1, 3, 4], 20, awkward);
    assert.equal(winningMoves([1, 2, 3], 30, lastLoses).length, 1);
    assert.equal(winningMoves([1, 3, 4], 20, awkward).length, 1);
    return [
      typed('loses', number(mine), [['2', number(winningMoves([1, 2, 3], 30, lastWins)[0])], ['3', number(3)]]), // the move left over: its reply is checked above
      typed('never 2', number(fromAwkward), [['1', number([1, 3, 4].filter((move) => move !== fromAwkward)[0])], ['3', number([1, 3, 4].filter((move) => move !== fromAwkward)[1])]]),
    ];
  },
  'habit-write-up': () => {
    const productFrom = (first, count) => product(range(first, first + count - 1));
    const commonFactor = (count) => range(1, 300).map((first) => productFrom(first, count)).reduce(gcd);
    return [
      choice('four consecutive positive integers', 'might be the same number', () => {
        assert.equal(commonFactor(4), 24, 'the claim is true');
        assert.ok(4 % 2 === 0 && 4 % 4 === 0 && 4 % 8 !== 0, 'a multiple of 2 and of 4 need not be a multiple of 8');
        assert.equal(productFrom(1, 4), 24); assert.equal(productFrom(2, 4), 120);
      }),
      typed('five consecutive positive integers', number(commonFactor(5)), [['24', number(commonFactor(4))], ['60', number(3 * 4 * 5)]]),
    ];
  },
  'logic-judging-proofs': () => [
    choice('continued for ever', 'Line 1', () => {
      const partial = (ratio, terms) => sum(range(0, terms - 1).map((k) => ratio ** k));
      for (const terms of range(1, 40)) assert.ok(partial(2, terms + 1) > partial(2, terms) && partial(2, terms) >= terms, 'the sum passes every number');
      near(partial(0.5, 60), 2); // this one has a value, and the same four lines find it
      near(linearRoot((s) => 1 + 0.5 * s - s), 2);
      near(linearRoot((s) => 1 + 2 * s - s), -1); // lines 2 to 4 are right algebra
    }),
  ],
  'logic-language': () => [
    choice('Four cards', 'The 8 and the blue card', (question) => {
      // each card: what shows, and what its hidden side could be
      const cards = [{ name: '8', hidden: ['red', 'blue'] }, { name: '3', hidden: ['red', 'blue'] }, { name: 'red', hidden: [8, 3] }, { name: 'blue', hidden: [8, 3] }];
      const breaksClaim = (card, hidden) => { const [value, colour] = typeof hidden === 'number' ? [hidden, card.name] : [Number(card.name), hidden]; return value % 2 === 0 && colour !== 'red'; };
      const worlds = range(0, 15).map((code) => cards.map((card, index) => card.hidden[(code >> index) & 1]));
      const isTrueIn = (world) => !cards.some((card, index) => breaksClaim(card, world[index]));
      // a set of cards settles the claim when any two worlds that look the same on those cards agree about it
      const settles = (chosen) => worlds.every((one) => worlds.every((two) => chosen.some((index) => one[index] !== two[index]) || isTrueIn(one) === isTrueIn(two)));
      const choices = range(0, 15).map((code) => range(0, 3).filter((index) => (code >> index) & 1)).filter(settles);
      const fewest = Math.min(...choices.map((chosen) => chosen.length));
      assert.deepEqual(choices.filter((chosen) => chosen.length === fewest).map((chosen) => chosen.map((index) => cards[index].name)), [['8', 'blue']]);
      assert.ok(!settles([0, 2]) && !settles([0]), 'neither wrong option settles it');
      assert.ok(optionWith(question, 'The 8 and the red card') && optionWith(question, 'Only the 8'));
    }),
    choice('counterexample to (1) but', 'a=-5 and b=-6', (question) => {
      const breaks = { first: (a, b) => a > b && !(a * a > b * b), second: (a, b) => a > b && !(1 / a < 1 / b) };
      const pairs = question.options.map((option) => /^a=(-?\d+) and b=(-?\d+)$/.exec(option.text).slice(1).map(Number));
      assert.deepEqual(pairs.map(([a, b]) => [breaks.first(a, b), breaks.second(a, b)]), [[true, false], [true, true], [false, true]]);
      for (const a of range(-40, 40)) for (const b of range(-40, 40)) if (a !== 0 && b !== 0 && breaks.first(a, b) && !breaks.second(a, b)) assert.ok(a < 0 && b < 0, 'every such pair has both numbers negative');
    }),
  ],
  'logic-necessary-sufficient': () => [
    choice('Let S be', 'c>0" is necessary but not sufficient', (question) => {
      const xs = range(-4000, 4000).map((i) => i / 200); // -20 to 20: the lowest point of every quadratic below is inside
      const grid = range(-12, 12).map((i) => i / 2);
      const cases = grid.flatMap((b) => grid.map((c) => ({ b, c, isS: xs.every((x) => x * x + b * x + c > 0) })));
      const isNecessary = (condition) => cases.every((one) => !one.isS || condition(one));
      const isSufficient = (condition) => cases.every((one) => !condition(one) || one.isS);
      const positiveC = ({ c }) => c > 0;
      const zeroAndOne = ({ b, c }) => b === 0 && c === 1;
      const discriminant = ({ b, c }) => b * b < 4 * c;
      assert.ok(isNecessary(positiveC) && !isSufficient(positiveC));
      assert.ok(isSufficient(zeroAndOne) && !isNecessary(zeroAndOne));
      assert.ok(isNecessary(discriminant) && isSufficient(discriminant), 'the third option calls an exact condition "not sufficient"');
      assert.equal((-1) ** 2 + 5 * -1 + 1, -3);
      assert.match(optionWith(question, 'c>0" is sufficient but not necessary').why, /b = 5 and c = 1/);
    }),
  ],
  'logic-quantifiers': () => {
    const grids = range(0, 511);
    const isShaded = (grid, row, column) => ((grid >> (3 * row + column)) & 1) === 1;
    const shadedCount = (grid) => range(0, 8).filter((square) => (grid >> square) & 1).length;
    const everyRowHasOne = (grid) => range(0, 2).every((row) => range(0, 2).some((column) => isShaded(grid, row, column)));
    const someColumnIsFull = (grid) => range(0, 2).some((column) => range(0, 2).every((row) => isShaded(grid, row, column)));
    const allowed = grids.filter((grid) => everyRowHasOne(grid) && !someColumnIsFull(grid)).map(shadedCount);
    assert.ok(grids.filter((grid) => shadedCount(grid) === 8).every(someColumnIsFull));
    return [
      choice('For which set is it true', '0<x<1', () => {
        for (const x of range(1, 999).map((i) => i / 1000)) assert.ok(Math.sqrt(x) > 0 && Math.sqrt(x) < 1);
        assert.ok(Math.SQRT2 < 2 && -Math.SQRT2 < 2, 'no square root of 2 is 2 or more');
        assert.ok(![0, 1, 4].some((y) => y * y === 4) && [0, 1, 4].includes(4));
      }),
      typed('3 by 3 grid', number(Math.max(...allowed)), [['3', number(Math.min(...allowed))], ['8', number(9 - 1)]]),
    ];
  },
  'step-approach-algebra': () => {
    // three different real roots fail exactly where the cubic's discriminant is 0; it is (a^2 - 4)(2a + 5)^2, of degree 4, checked at 7 points
    const discriminant = (a) => { const [b, c, d] = [a - 2, 1 - 2 * a, -2]; return 18 * b * c * d - 4 * b ** 3 * d + b * b * c * c - 4 * c ** 3 - 27 * d * d; };
    for (const a of [-4, -3, -1, 0, 1, 3, 5]) assert.equal(discriminant(a), (a * a - 4) * (2 * a + 5) ** 2);
    const repeated = [linearRoot((a) => 2 * a + 5), 2, -2].filter((a) => discriminant(a) === 0 && Math.abs(a) > 2);
    assert.equal(repeated.length, 1);
    for (const a of [-7, -2.6, -2.4, -2.1, 2.1, 9]) assert.ok(discriminant(a) > 0, 'three different real roots');
    return [typed('x^3+(a-2)x^2+(1-2a)x-2=0', number(repeated[0]), [['5/2', number(-repeated[0])], ['-2', number(-2)]])];
  },
  'step-approach-structure': () => {
    // x^m (3xy + y^2) + x^m (x^2 + xy) dy/dx is a derivative of one expression exactly when d/dy of the first part equals d/dx of the second
    const first = (m) => (x, y) => x ** m * (3 * x * y + y * y);
    const second = (m) => (x, y) => x ** m * (x * x + x * y);
    const slope = (g, at, h = 1e-5) => (g(at + h) - g(at - h)) / (2 * h);
    const isExact = (m) => [[1.3, 0.7], [2.1, -1.4], [0.6, 2.2]].every(([x, y]) => Math.abs(slope((v) => first(m)(x, v), y) - slope((u) => second(m)(u, y), x)) < 1e-6);
    const powers = range(-6, 6).filter(isExact);
    assert.deepEqual(powers, [1]);
    // d2y/dx2 = 6y^2 stepped from x = 0 to 1/2 (Runge-Kutta), from each of the two starting gradients
    const yAtHalf = (gradient) => {
      const steps = 20000; const h = 0.5 / steps;
      let [y, v] = [1, gradient];
      for (let i = 0; i < steps; i += 1) {
        const k1 = [v, 6 * y * y]; const k2 = [v + (h / 2) * k1[1], 6 * (y + (h / 2) * k1[0]) ** 2];
        const k3 = [v + (h / 2) * k2[1], 6 * (y + (h / 2) * k2[0]) ** 2]; const k4 = [v + h * k3[1], 6 * (y + h * k3[0]) ** 2];
        y += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); v += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      }
      return y;
    };
    near(yAtHalf(-2), 4 / 9, 1e-7); // the other square root, 1 / (1 + x)^2
    return [
      typed('Multiply it by', number(powers[0]), [['0', number(0)], ['3', number(powers[0] + 2)]]),
      typed('frac(d^2y, dx^2)=6y^2', number(settled(yAtHalf(2))), [['2', number(Math.sqrt(settled(yAtHalf(2))))], ['4/9', number(4 / 9)]]), // the value checked above for the gradient -2
    ];
  },
  'step-approach-unseen': () => {
    const squares = range(1, 200000).filter((n) => isWhole(Math.sqrt(n * n + n + 41)) && Math.round(Math.sqrt(n * n + n + 41)) ** 2 === n * n + n + 41);
    assert.equal(squares.length, 1);
    const [n] = squares;
    return [typed('n^2+n+41', number(n), [['41', number(Math.sqrt(n * n + n + 41))], ['81', number(2 * n + 1)]])];
  },
  'step-curve-families': () => {
    // the lines through (3, k) have c^2 - 6c + k = 0: the number of them for each k, and the one k with exactly one
    const linesThrough = (k) => { const d = 36 - 4 * k; return d > 0 ? 2 : d === 0 ? 1 : 0; };
    const single = range(-400, 400).map((i) => i / 4).filter((k) => linesThrough(k) === 1);
    assert.deepEqual(single, [linearRoot((k) => 36 - 4 * k)]);
    for (const c of [-2, 0.5, 3, 7]) near(2 * c * 3 - c * c - 9, -((c - 3) ** 2)); // at k = 9 the only line has c = 3
    const points = [[-1, 2], [1, 0], [2, 5], [0, 3]];
    const cubic = solveLinear(points.map(([x, y]) => [x ** 3, x ** 2, x, 1, y]));
    const quadratic = solveLinear(points.slice(0, 3).map(([x, y]) => [x ** 2, x, 1, y]));
    const quadraticAt = (x) => quadratic[0] * x * x + quadratic[1] * x + quadratic[2];
    const added = (x) => (x + 1) * (x - 1) * (x - 2);
    return [
      typed('y=2cx-c^2', number(single[0]), [['36', number(linearRoot((k) => 36 - k))]]),
      typed('Find its height', number(settled(sum(cubic.map((coefficient, index) => coefficient * 3 ** (3 - index))), 9)), [
        ['14', number(settled(quadraticAt(3), 9))],
        ['46', number(settled(quadraticAt(3) + (3 - quadraticAt(0)) * added(3), 9))], // lambda taken as 3 - (-1), without the 2 that the added part has at x = 0
      ]),
    ];
  },
  'step-functional-equations': () => {
    // the inputs 2, -1 and 1/2 go round in a ring, and give three equations in f(2), f(-1), f(1/2)
    const next = (x) => 1 / (1 - x);
    assert.deepEqual([next(2), next(-1), next(0.5)], [-1, 0.5, 2]);
    const [atTwo, atMinusOne, atHalf] = solveLinear([[1, 1, 0, 2], [0, 1, 1, -1], [1, 0, 1, 0.5]]).map((value) => settled(value, 9));
    return [
      typed('f(x)+f(frac(1, 1-x))=x', number(atTwo), [['3/4', number(atTwo + atMinusOne + atHalf)], ['1/4', number(atMinusOne)]]),
      choice('f(f(n))=n+1', 'None', (question) => {
        // the rule gives f(n+1) = f(n) + 1, so f(n) = n + c; then f(f(n)) = n + 2c, and no whole c has 2c = 1
        for (const c of range(-200, 200)) for (const n of [-7, 0, 12]) assert.notEqual(n + c + c, n + 1);
        assert.ok(!Number.isInteger(3 + 1 / 2)); optionWith(question, 'f(n)=n+frac(1, 2)');
        assert.equal(5 + 1 + 1, 5 + 2); optionWith(question, 'f(n)=n+1');
      }),
    ];
  },
  'step-inequalities-amgm': () => {
    const value = (a) => (a + 1 / a) * (1 - a + 1 / (1 - a));
    const least = Math.min(...range(1, 9999).map((i) => value(i / 10000)));
    assert.equal(least, value(0.5));
    // a x + b / x^2 has its lowest point at x = 2 (gradient a - 2b/8 = 0) with height 2a + b/4 = 12
    const [a, b] = solveLinear([[1, -2 / 8, 0], [2, 1 / 4, 12]]).map((v) => settled(v, 9));
    const lowestPoint = lowest((x) => a * x + b / (x * x), 0.01, 50);
    near(lowestPoint.at, 2, 1e-6); near(lowestPoint.value, 12);
    const twoEqualTerms = solveLinear([[2, -1 / 4, 0], [2, 1 / 4, 12]]); // the slip: a x = b / x^2 at x = 2
    return [
      typed('add up to 1', number(least), [['4', number(2 * 2)]]),
      typed('least value 12', number(a), [['3', number(settled(twoEqualTerms[0], 9))], ['16', number(b)]]),
    ];
  },
  'step-integration-tricks': () => {
    const paired = integrate((x) => (x * x) / (1 + Math.exp(x)), -3, 3);
    // x = tan(t) turns the integral to infinity into one from 0 to pi/2 of 1 / (1 + tan(t)^5)
    const toInfinity = integrate((t) => 1 / (1 + Math.tan(t) ** 5), 0, Math.PI / 2);
    near(integrate((x) => 1 / (1 + x * x), 0, 1000, 400000) + Math.atan(1 / 1000), Math.PI / 2, 1e-8); // the result the question allows: to 1000, and the rest
    // x = e^(-t) turns I(3) into the integral from 0 of (e^(-t) - e^(-4t)) / t, which is 3 at t = 0 and has died away by t = 60
    const withParameter = integrate((t) => (t === 0 ? 3 : (Math.exp(-t) - Math.exp(-4 * t)) / t), 0, 60, 200000);
    return [
      typed('frac(x^2, 1+e^x)', number(settled(paired)), [['0', number(Math.abs(settled(integrate((x) => x ** 3 / (1 + x * x), -3, 3))))], ['18', number(settled(integrate((x) => x * x, -3, 3)))]]), // 0 is what an odd integrand would give
      typed('(1+x^2)(1+x^5)', number(settled(Math.PI / toInfinity)), [['2', number(settled(Math.PI / (2 * toInfinity)))]]),
      typed('ln N', number(settled(Math.exp(withParameter))), [['3', number(Math.exp(Math.log(3)))]]), // the slip I'(a) = 1/a gives I(a) = ln a
    ];
  },
  'step-polynomial-roots': () => {
    // x = p gives q = -2p^2; then x = q gives q^2 + pq + q = 0, a quartic in p, which is 2p^2 (2p + 1)(p - 1)
    const quartic = (p) => { const q = -2 * p * p; return q * q + p * q + q; };
    for (const p of [-3, -1.5, 0.25, 2, 5]) assert.equal(quartic(p), 2 * p * p * (2 * p + 1) * (p - 1));
    const pairs = range(-80, 80).map((i) => i / 8).filter((p) => quartic(p) === 0).map((p) => [p, -2 * p * p + 0]);
    assert.deepEqual(pairs, [[-0.5, -0.5], [0, 0], [1, -2]]);
    for (const [p, q] of pairs) for (const x of [p, q]) assert.equal(x * x + p * x + q, 0);
    const asTheTwoRoots = pairs.filter(([p, q]) => p + q === -p && p * q === q);
    // x^2 - kx + k + 3: the roots have sum k, so k is whole when they are
    const wholeRoots = (k) => { const d = k * k - 4 * (k + 3); const root = Math.round(Math.sqrt(Math.max(d, 0))); return d >= 0 && root * root === d && (k + root) % 2 === 0 ? [(k - root) / 2, (k + root) / 2] : undefined; };
    const ks = range(-500, 500).filter((k) => wholeRoots(k) !== undefined);
    assert.deepEqual(ks, [-3, -2, 6, 7]);
    return [
      typed('each of them is a root', number(pairs.length), [['1', number(pairs.filter(([p, q]) => p === 0 && q === 0).length)], ['2', number(asTheTwoRoots.length)]]),
      typed('both roots of', number(ks.length), [['2', number(ks.filter((k) => wholeRoots(k).every((root) => root > 1)).length)]]),
    ];
  },
  'step-recurrences': () => {
    // u_n = A 2^n + B (1/2)^n: A is a straight-line function of u_2, and the terms die away only when A = 0
    const growingPart = (second) => solveLinear([[2, 1 / 2, 8], [4, 1 / 4, second]])[0];
    const second = settled(linearRoot(growingPart), 9);
    const terms = (start) => range(3, 60).reduce((list) => [...list, 2.5 * list.at(-1) - list.at(-2)], [8, start]);
    assert.ok(Math.abs(terms(second).at(-1)) < 1e-12);
    for (const other of [3.999, 4.001, 16, 20, -4]) assert.ok(Math.abs(terms(other).at(-1)) > 1e6);
    // u_(n+1) = u_n^2 - 2 in exact fractions
    let term = fraction(5n, 2n);
    for (let n = 1; n < 6; n += 1) term = fractionSum(fractionProduct(term, term), fraction(-2n));
    const ks = range(0, 200).filter((k) => { const power = fraction(2n ** BigInt(k)); const total = fractionSum(power, fraction(1n, power.n)); return total.n === term.n && total.d === term.d; });
    assert.equal(ks.length, 1);
    return [
      typed('frac(5, 2)u_(n+1)-u_n', number(second), [['16', number(8 * 2)], ['20', number((5 / 2) * 8)]]),
      typed('u_6=2^k', number(ks[0]), [['6', number(6)], ['10', number(2 * (6 - 1))], ['64', number(2 ** 6)]]),
    ];
  },
  'step-sums-telescoping': () => {
    // the sum from r = a, taken to 2 million terms: what is left out is below 1e-6, and neighbouring values of a differ by far more
    const tailFrom = (a) => { let total = 0; for (let r = 2000000; r >= a; r -= 1) total += 1 / (r * (r + 2)); return total; };
    const fromOne = tailFrom(1);
    const starts = range(1, 40).filter((a) => Math.abs(fromOne - sum(range(1, a - 1).map((r) => 1 / (r * (r + 2)))) - 11 / 60) < 1e-5);
    assert.equal(starts.length, 1);
    // the product in exact fractions
    let running = fraction(1n);
    const reaches = [];
    for (let n = 2; n <= 400; n += 1) { running = fractionProduct(running, fraction(BigInt(n * n - 1), BigInt(n * n))); if (running.n === 51n && running.d === 100n) reaches.push(n); }
    assert.equal(reaches.length, 1);
    return [
      typed('frac(11, 60)', number(starts[0]), [['6', number(starts[0] + 1)]]),
      typed('is equal to 0.51', number(reaches[0]), [['49', number(linearRoot((n) => (n + 2) - 1.02 * (n + 1)))], ['100', number(linearRoot((n) => 1 - 0.01 * n))]]), // one bracket too many; and 1/2 + 1/n
    ];
  },
  'step-writing-answers': () => [
    choice('earn no marks', 'can have a rational sum', (question) => {
      near(Math.SQRT2 + (3 - Math.SQRT2), 3);
      assert.ok(optionWith(question, 'can have a rational sum').text.includes('sqrt(2) and 3-sqrt(2)'));
      const total = Math.SQRT2 + Math.sqrt(3);
      near(total ** 2, 5 + 2 * Math.sqrt(6)); near((total ** 2 - 5) / 2, Math.sqrt(6));
    }),
  ],
  'tmua-multiple-choice': () => {
    const choose = (n, r) => (r > n ? 0 : product(range(1, r).map((k) => (n - r + k) / k)));
    const formulas = [(n) => 2 ** (n - 1), (n) => (n ** 4 - 6 * n ** 3 + 23 * n ** 2 - 18 * n + 24) / 24, (n) => (n * n - n + 2) / 2, (n) => (n ** 3 - 3 * n * n + 8 * n) / 6];
    const valuesAt = (n) => formulas.map((formula) => formula(n));
    for (const n of range(1, 12)) near(formulas[1](n), 1 + choose(n, 2) + choose(n, 4)); // B counts the regions of a circle
    const ns = range(1, 30);
    assert.deepEqual([4, 5, 6].map(valuesAt), [[8, 8, 7, 8], [16, 16, 11, 15], [32, 31, 16, 26]]);
    return [typed('Four options for a formula', number(ns.find((n) => new Set(valuesAt(n)).size === 4)), [['4', number(ns.find((n) => new Set(valuesAt(n)).size > 1))], ['5', number(ns.find((n) => new Set(valuesAt(n)).size > 2))]])];
  },
};

// ---------- the page against the table ----------
const PAGES = pushItPages();
const QUESTIONS_IN_BOOK = 54;

test('every Beyond A-level "Push it!" section is in the table, and every entry names a page', () => {
  assert.deepEqual(Object.keys(TABLE).sort(), [...PAGES].sort());
  assert.equal(sum(PAGES.map((id) => pushItSection(id).questions.length)), QUESTIONS_IN_BOOK, `the book has ${QUESTIONS_IN_BOOK} "Push it!" questions`);
});

for (const id of PAGES) {
  const entriesFor = TABLE[id];
  if (!entriesFor) continue;
  test(`${id}: every "Push it!" answer is the recomputed one, every wrong answer is its named slip, and the checker agrees`, () => {
    const { questions } = pushItSection(id);
    const entries = entriesFor();
    assert.ok(questions.length >= 1 && questions.length <= 3, 'one to three questions');
    assert.equal(entries.length, questions.length, 'every question has an entry');
    const covered = new Set();
    for (const entry of entries) {
      const found = questions.filter((question) => question.qtextSource.includes(entry.find) || question.plain.includes(entry.find));
      assert.equal(found.length, 1, `"${entry.find}" names one question (found ${found.length})`);
      const [question] = found;
      assert.ok(!covered.has(question), `"${entry.find}" is checked once`);
      covered.add(question);
      if (entry.prove) {
        assert.ok(question.isMultipleChoice, `${entry.find}: a multiple-choice question`);
        assert.equal(question.options.length, 3, `${entry.find}: three options`);
        assert.deepEqual(question.options.map((option) => option.isCorrect), [true, false, false], `${entry.find}: one right option, written first`);
        assert.ok(question.options[0].text.includes(entry.right), `${entry.find}: the right option is "${question.options[0].text}", and the maths says "${entry.right}"`);
        assert.equal(question.options.filter((option) => option.text.includes(entry.right)).length, 1, `${entry.find}: only one option says "${entry.right}"`);
        assert.equal(new Set(question.options.map((option) => option.text)).size, 3, `${entry.find}: three different options`);
        entry.prove(question);
        continue;
      }
      assert.ok(!question.isMultipleChoice && question.answers.length > 0, `${entry.find}: a typed question`);
      const options = questionOptions(question.dataset);
      const accepts = (text, list) => Boolean(matches(text, list, question.mode, '', options));
      for (const key of question.answers) {
        assert.ok(entry.key.holds(key), `${entry.find}: the key "${key}" is not the recomputed answer (${entry.key.shown})`);
        assert.ok(accepts(key, question.answers), `${entry.find}: the key "${key}" is accepted by the checker`);
      }
      const claimed = new Set();
      for (const [text, slip] of entry.slips) {
        const wrong = question.wrongs.filter((candidate) => accepts(text, candidate.values));
        assert.equal(wrong.length, 1, `${entry.find}: one wrong-answer entry accepts the slip "${text}" (found ${wrong.length})`);
        assert.ok(!claimed.has(wrong[0]), `${entry.find}: one slip for the entry "${wrong[0].values.join(' | ')}"`);
        claimed.add(wrong[0]);
        for (const value of wrong[0].values) {
          assert.ok(slip.holds(value), `${entry.find}: "${value}" is not what its slip gives (${slip.shown})`);
          assert.ok(!entry.key.holds(value), `${entry.find}: the wrong answer "${value}" has the value of the key`);
          assert.ok(!accepts(value, question.answers), `${entry.find}: the wrong answer "${value}" is accepted as right`);
        }
      }
      assert.equal(claimed.size, question.wrongs.length, `${entry.find}: every wrong-answer entry has a recomputed slip`);
    }
  });
}

test('every "Push it!" question has clues, messages and a worked solution, and nothing gives the answer away', () => {
  for (const id of PAGES) {
    for (const question of pushItSection(id).questions) {
      const name = `${id}: ${question.plain.slice(0, 50)}`;
      assert.equal(question.hints.length, 2, `${name}: two clues`);
      assert.ok(plainText(question.solutionSource).length > 150, `${name}: a worked solution`);
      assert.ok(question.plain.length > 30, `${name}: a question`);
      const squeeze = (text) => text.replace(/\s+/g, '');
      if (question.isMultipleChoice) {
        for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
          assert.ok(option.why.length > 30, `${name}: a reason for "${option.text}"`);
          assert.doesNotMatch(option.why, /\{m:|[_^{}\\]|sqrt\(|frac\(|<[a-z]/, `${name}: the reason is plain words (it is shown as it is written)`);
        }
        // the solution names the right option, and no clue does
        const right = question.options.find((option) => option.isCorrect).text;
        for (const hint of question.hints) assert.ok(!squeeze(hint).includes(squeeze(right)), `${name}: a clue holds the right option`);
        continue;
      }
      assert.ok(question.wrongs.length >= 1, `${name}: at least one wrong answer with a message`);
      for (const wrong of question.wrongs) assert.ok(wrong.text.length >= 25, `${name}: a message for ${wrong.values[0]}`);
      // a clue or message never holds a key (a key of one or two characters is too short to tell)
      for (const text of [...question.hints, ...question.wrongs.map((wrong) => wrong.text)]) {
        for (const key of question.answers.filter((answer) => squeeze(answer).length >= 4)) assert.ok(!squeeze(text).includes(squeeze(key)), `${name}: a clue or message holds the key "${key}"`);
      }
      // every keyed value is one the same question does not also list as wrong
      const wrongValues = question.wrongs.flatMap((wrong) => wrong.values);
      assert.equal(new Set(wrongValues).size, wrongValues.length, `${name}: no wrong value is listed twice`);
    }
  }
});

test('the "Push it!" sections follow the house style', () => {
  for (const id of PAGES) {
    const { section, questions } = pushItSection(id);
    const words = plainText(section.replace('<h2>Push it!</h2>', ''));
    assert.match(section, /^<section class="ckw">\s*<div class="wrap narrow">\s*<h2>Push it!<\/h2>/, `${id}: the build marks this section`);
    assert.doesNotMatch(section, /push-it|data-push/, `${id}: the mark is the build's job`);
    assert.doesNotMatch(words.replace(/\d!/g, ''), /!/, `${id}: no exclamation marks`);
    assert.doesNotMatch(words, /\b(just|simply|easy|easily|obviously|clearly)\b/i, `${id}: no banned words`);
    assert.doesNotMatch(section, /[^\x00-\x7f]/, `${id}: plain ASCII source`); // eslint-disable-line no-control-regex
    assert.doesNotMatch(section, /<a /, `${id}: no links`);
    assert.equal((section.match(/<h[1-6]/g) ?? []).length, 1, `${id}: one heading, "Push it!"`);
    // the book's titles and headings name no test or university; the body of the section does not either
    assert.doesNotMatch(words, /\b(STEP|TMUA|MAT|Cambridge|Oxford|Imperial|Warwick|Durham)\b/, `${id}: no test or university is named`);
    const texts = questions.map((question) => question.plain);
    assert.equal(new Set(texts).size, texts.length, `${id}: different questions`);
    // no "Push it!" question repeats a question of the taught page
    const taught = taughtQuestionTexts(id);
    assert.ok(taught.length > 0, `${id}: the taught page has questions`);
    for (const text of texts) assert.ok(!taught.includes(text), `${id}: "${text.slice(0, 50)}" is already asked on the page`);
  }
});
