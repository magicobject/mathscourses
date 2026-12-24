// The maths of the "Push it!" questions of the Further Pure book (decision, 23 Dec 2026: a topic's optional stretch section).
//
// Every answer is worked out again here, without the page's own working: by listing every case, by numerical integration,
// by exact fractions, or from the definition. The page is then compared with the result:
//   every key has the recomputed value and is accepted by the book's checker;
//   every wrong-answer entry is claimed by a slip worked out here, has that slip's value, and is not accepted as right;
//   every multiple-choice question has the option proved here as its one right option, written first (the page shuffles them);
//   every question of every section is in the table, so a new one cannot be added without its maths.
// The topic tests (further-<topic>.test.mjs) leave the section to this file: they read the page through withoutPushIt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matches, modArgOptions, questionOptions } from '../public/js/book-answer.mjs';
import {
  pushItPages, pushItSection, plainText, number, numbers, complexNumbers, matrix, expression, inequality, typedAs, realValue,
  integrate, range, gcd, fraction, fractionSum, fractionProduct, fractionQuotient, fractionValue,
} from './support/further-push-it.mjs';

// ---------- small tools ----------
const near = (actual, expected, tolerance = 1e-9, what = '') => assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${what} ${actual} should be ${expected}`);
const degrees = (radians) => (radians * 180) / Math.PI;
const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const choose = (n, r) => factorial(n) / (factorial(r) * factorial(n - r));
const sum = (list) => list.reduce((total, value) => total + value, 0);
/** The lowest point of a function with one dip between the two ends. */
function lowest(f, from, to) {
  let [low, high] = [from, to];
  for (let i = 0; i < 200; i += 1) { const a = low + (high - low) / 3; const b = high - (high - low) / 3; if (f(a) < f(b)) high = b; else low = a; }
  return { at: (low + high) / 2, value: f((low + high) / 2) };
}
/** A root of f between two ends where f changes sign. */
function rootBetween(f, from, to) {
  let [low, high] = [from, to];
  assert.ok(f(low) * f(high) <= 0, 'a change of sign');
  for (let i = 0; i < 200; i += 1) { const middle = (low + high) / 2; if (f(low) * f(middle) <= 0) high = middle; else low = middle; }
  return (low + high) / 2;
}
/** The root of a function that is a straight line. */
const linearRoot = (f) => -f(0) / (f(1) - f(0));
// complex numbers as [re, im]
const cAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cMul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cDiv = (a, b) => { const size = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / size, (a[1] * b[0] - a[0] * b[1]) / size]; };
const cPow = (a, n) => range(1, n).reduce((result) => cMul(result, a), [1, 0]);
const cAbs = (a) => Math.hypot(a[0], a[1]);
const cPolar = (r, angle) => [r * Math.cos(angle), r * Math.sin(angle)];
// 2 by 2 and 3 by 3 matrices as rows
const mMul = (a, b) => a.map((row) => b[0].map((_, c) => sum(row.map((entry, k) => entry * b[k][c]))));
const det2 = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
const inverse2 = (m) => { const d = det2(m); return [[m[1][1] / d, -m[0][1] / d], [-m[1][0] / d, m[0][0] / d]]; };
const sameMatrix = (a, b, tolerance = 1e-9) => a.every((row, r) => row.every((entry, c) => Math.abs(entry - b[r][c]) <= tolerance));
const dot = (a, b) => sum(a.map((entry, i) => entry * b[i]));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const length = (a) => Math.sqrt(dot(a, a));
const minus = (a, b) => a.map((entry, i) => entry - b[i]);

/** A typed question: the fragment that finds it, its recomputed answer, and the slips, each [what is typed, what the slip gives]. */
const typed = (find, key, slips) => ({ find, key, slips });
/** A multiple-choice question: the fragment that finds it, a fragment of the option proved right, and the proof (it throws when the maths disagrees). */
const choice = (find, right, prove) => ({ find, right, prove });

// ---------- the table: every "Push it!" question, worked out again ----------
const TABLE = {
  'arc-length-surface-area': () => {
    // 1 + (x^3 - c/x^3)^2 - (x^3 + c/x^3)^2 has no x in it and is a straight line in c
    const gap = (c, x = 1.3) => 1 + (x ** 3 - c / x ** 3) ** 2 - (x ** 3 + c / x ** 3) ** 2;
    const c = linearRoot(gap);
    for (const x of [0.6, 1, 2.2]) near(gap(c, x), 0, 1e-9, 'the two expressions agree');
    const middleGone = linearRoot((value) => 1 - 2 * value); // the slip: the middle term disappears
    // the curve y = cosh(x + s) with cosh(s) = 5/4 and s > 0 has area = length from 0 to every b
    const s = Math.acosh(5 / 4);
    for (const b of [0.4, 1, 2.5]) near(integrate((x) => Math.cosh(x + s), 0, b), integrate((x) => Math.hypot(1, Math.sinh(x + s)), 0, b), 1e-9, 'area and length');
    const area = integrate((x) => Math.cosh(x + s), 0, Math.log(2));
    return [
      typed('writes exam questions', number(c), [['1/2', number(middleGone)], ['1', number(1)], ['-1/4', number(-c)]]),
      typed('climbs as', number(area), [['3/4', number(integrate(Math.cosh, 0, Math.log(2)))], ['15/8', number(Math.sinh(Math.log(2) + s))]]),
    ];
  },
  'argand-modulus-argument': () => {
    // tan of the sum is (m + n)/(mn - 1); arctan(1/m) is at least half of arctan(1/3), so m is small, and n is at most 3m + 10
    const pairs = [];
    for (let m = 1; m <= 50; m += 1) for (let n = m; n <= 500; n += 1) if (m * n > 1 && 3 * (m + n) === m * n - 1) pairs.push([m, n]);
    for (const [m, n] of pairs) near(Math.atan(1 / m) + Math.atan(1 / n), Math.atan(1 / 3));
    assert.equal(pairs.length, 2);
    const total = sum(pairs.flat());
    const product = cMul(cPow([5, 1], 4), [239, -1]);
    assert.ok(product[0] === product[1] && product[0] > 0, 'the product has equal positive parts');
    const angle = 4 * Math.atan(1 / 5) - Math.atan(1 / 239);
    near(angle, Math.PI / 4);
    return [
      typed('positive whole numbers with', number(total), [['17', number(sum(pairs[0]))], ['13', number(sum(pairs[1]))], ['18', number(sum(pairs.flat().map((value) => value - 3)))], ['60', number(2 * total)]]),
      typed('In 1706', number(angle), [['9pi/4', number(angle + 2 * Math.PI)], ['1', number(product[1] / product[0])]]),
    ];
  },
  combinatorics: () => {
    const withChair = sum(range(1, 10).map((size) => size * choose(10, size)));
    const paths = (isAllowed) => { // paths of right and up steps from (0, 0) to (5, 5) through allowed points only
      const count = (x, y) => (!isAllowed(x, y) ? 0 : x === 0 && y === 0 ? 1 : (x > 0 ? count(x - 1, y) : 0) + (y > 0 ? count(x, y - 1) : 0));
      return count(5, 5);
    };
    const every = paths(() => true);
    const good = paths((x, y) => y <= x);
    const strictlyBelow = paths((x, y) => y < x || (x === y && (x === 0 || x === 5)));
    return [
      typed('club of 10 people', number(withChair), [['1023', number(2 ** 10 - 1)], ['10240', number(10 * 2 ** 10)], ['5110', number(sum(range(2, 10).map((size) => size * choose(10, size))))]]),
      typed('A path goes from', number(good), [['252', number(every)], ['210', number(every - good)], ['126', number(every / 2)], ['14', number(strictlyBelow)]]),
    ];
  },
  'complex-arithmetic': () => {
    // z^2 = z* gives |z|^2 = |z|, so z = 0 or |z| = 1; then z^3 = z z* = 1
    const solutions = [[0, 0], ...range(0, 2).map((k) => cPolar(1, (2 * Math.PI * k) / 3))];
    for (const z of solutions) { const square = cMul(z, z); near(square[0], z[0]); near(square[1], -z[1]); }
    const ways = [];
    for (let a = 1; a < 15; a += 1) for (let b = a; b < 15; b += 1) if (a * a + b * b === 13 * 17) ways.push([a, b]);
    assert.equal(ways.length, 2);
    const withEleven = ways.find((way) => way.includes(11));
    return [
      typed('Find every complex number z', complexNumbers(solutions), [
        ['0, 1', complexNumbers(solutions.filter((z) => Math.abs(z[1]) < 1e-9))],
        ['-1/2+sqrt(3)i/2, -1/2-sqrt(3)i/2', complexNumbers(solutions.filter((z) => Math.abs(z[1]) > 1e-9))],
        ['1, -1/2+sqrt(3)i/2, -1/2-sqrt(3)i/2', complexNumbers(solutions.filter((z) => cAbs(z) > 1e-9))],
      ]),
      typed('Their product, 221', number(Math.max(...ways.flat())), [['11', number(Math.max(...withEleven))], ['10', number(Math.min(...withEleven))]]),
    ];
  },
  'complex-equations': () => {
    const fourthRoots = (value) => range(0, 3).map((k) => cPolar(Math.abs(value) ** 0.25, ((value < 0 ? Math.PI : 0) + 2 * Math.PI * k) / 4));
    const roots = fourthRoots(-4);
    for (const z of roots) { const fourth = cPow(z, 4); near(fourth[0], -4); near(fourth[1], 0, 1e-9); }
    const root = [Math.SQRT2, 1];
    const valueAt = (coefficients, z) => coefficients.reduce((total, coefficient) => cAdd(cMul(total, z), [coefficient, 0]), [0, 0]); // highest power first
    near(cAbs(valueAt([1, 0, -2, 0, 9], root)), 0, 1e-9, 'the quartic at sqrt(2) + i');
    // nothing of lower degree: every leading-1 polynomial of degree 1 to 3 with whole coefficients of size up to 15
    const span = range(-15, 15);
    for (const b of span) { assert.ok(cAbs(valueAt([1, b], root)) > 1e-6); for (const c of span) { assert.ok(cAbs(valueAt([1, b, c], root)) > 1e-6); for (const d of span) assert.ok(cAbs(valueAt([1, b, c, d], root)) > 1e-6, `z^3+${b}z^2+${c}z+${d}`); } }
    return [
      typed('Solve {m:z^4+4=0}', complexNumbers(roots), [
        ['1+i, 1-i', complexNumbers(roots.filter((z) => z[0] > 0))],
        ['sqrt(2), -sqrt(2), sqrt(2)i, -sqrt(2)i', complexNumbers(fourthRoots(4))],
      ]),
      typed('leading coefficient is 1', expression((z) => z ** 4 - 2 * z ** 2 + 9, 'z'), [
        ['z^2-2sqrt(2)z+3', expression((z) => (z - Math.SQRT2) ** 2 + 1, 'z')], // (z - root)(z - its conjugate)
        ['z^4-2z^2-7', expression((z) => (z * z - 1) ** 2 - 8, 'z')], // the square of 2 sqrt(2) i taken as +8
      ]),
    ];
  },
  'complex-exponential-form': () => {
    // e^z = -1 needs modulus e^x = 1 and argument y an odd multiple of pi
    const multiples = range(-40, 40).filter((k) => Math.abs(k * Math.PI) < 20);
    const odd = multiples.filter((k) => Math.abs(k % 2) === 1);
    for (const k of odd) { near(Math.cos(k * Math.PI), -1); near(Math.sin(k * Math.PI), 0, 1e-9); }
    return [
      typed('has no real solution', number(odd.length), [['1', number(1)], ['3', number(odd.filter((k) => k > 0).length)], ['13', number(multiples.length)]]),
      choice('Two students work out', 'holds when b is a whole number', () => {
        near(Math.cos(2 * Math.PI), 1); near(Math.sin(2 * Math.PI), 0, 1e-9); // e^(2 pi i) = 1: the first wrong option is false
        assert.deepEqual(cMul([0, 2 * Math.PI], [0, 1]), [-2 * Math.PI, 0]); // 2 pi i times i is -2 pi: the last option is false
        assert.ok(Math.abs(Math.exp(-2 * Math.PI) - 1) > 0.9 && Math.abs(Math.exp(-2 * Math.PI) - 0.002) < 0.0005); // so the two lines do disagree
        for (const b of [2, 3, -4]) near(Math.cos(2 * Math.PI * b), 1); // with a whole number b the extra turn changes nothing
      }),
    ];
  },
  'complex-loci': () => {
    const route = (x) => cAbs(cSub([x, 0], [0, 1])) + cAbs(cSub([x, 0], [4, 2]));
    const least = lowest(route, -20, 20);
    near(least.at, 4 / 3, 1e-6);
    const total = (z) => cAbs(cSub(z, [3, 0])) + cAbs(cSub(z, [-1, 0]));
    return [
      typed('is on the real axis', number(least.value), [['sqrt(17)', number(cAbs(cSub([0, 1], [4, 2])))], ['1+2sqrt(5)', number(route(0))], ['2+sqrt(17)', number(route(4))]]),
      choice('Which describes the locus', 'line segment from', () => {
        for (const x of [-1, -0.3, 1, 2.6, 3]) near(total([x, 0]), 4);
        for (const z of [[1, 2], [5, 0], [-1.5, 0], [1, 0.2], [3, 2], [-1, -2]]) assert.ok(total(z) > 4 + 1e-6, `${z} is not on the locus`);
      }),
    ];
  },
  'complex-roots': () => {
    const fifthRoots = range(1, 4).map((k) => cPolar(1, (2 * Math.PI * k) / 5));
    const solutions = fifthRoots.map((omega) => cDiv([1, 0], cSub(omega, [1, 0])));
    for (const z of solutions) { const [left, right] = [cPow(cAdd(z, [1, 0]), 5), cPow(z, 5)]; near(left[0], right[0], 1e-9); near(left[1], right[1], 1e-9); near(z[0], -0.5); }
    for (const [i, z] of solutions.entries()) for (const other of solutions.slice(i + 1)) assert.ok(cAbs(cSub(z, other)) > 0.1, 'four different solutions');
    assert.deepEqual(range(0, 5).map((power) => choose(5, power) - (power === 5 ? 1 : 0)), [1, 5, 10, 10, 5, 0], '(z+1)^5 - z^5 has degree 4, so there are no more');
    const point = [2, 1];
    const tenthRoots = range(0, 9).map((k) => cPolar(1, (2 * Math.PI * k) / 10));
    const squares = sum(tenthRoots.map((omega) => cAbs(cSub(point, omega)) ** 2));
    return [
      typed('How many different complex numbers', number(solutions.length), [['5', number(5)], ['0', number(0)]]),
      typed('sum of the squares of the distances', number(squares), [['50', number(10 * cAbs(point) ** 2)], ['6', number(squares / 10)], ['40', number(10 * (cAbs(point) ** 2 - 1))]]),
    ];
  },
  'conics-focus-directrix': () => {
    // y^2 = 4x (a = 1): the tangent at (t^2, 2t) has gradient 1/t
    const t = 1 / Math.tan((25 * Math.PI) / 180);
    const angle = degrees(Math.atan2(2 * t, t * t - 1));
    // normals to y^2 = 12x (a = 3) through (h, 0): t h = 6t + 3t^3
    const a = 12 / 4;
    const normals = (h) => { const cubic = (value) => a * value ** 3 + (2 * a - h) * value; let count = 0; for (let i = -4000; i < 4000; i += 1) if (cubic(i / 400 + 0.00125) * cubic((i + 1) / 400 + 0.00125) < 0) count += 1; return count; };
    assert.deepEqual([3, 5.5, 6, 6.2, 9, 30].map(normals), [1, 1, 1, 3, 3, 3]);
    return [
      typed('angle of {m:25deg}', number(angle), [['25', number(25)], ['65', number(90 - 25)], ['130', number(180 - angle)]]),
      typed('A normal to the parabola', number(2 * a), [['2', number((2 * a) / a)], ['3', number(a)]]),
    ];
  },
  conics: () => {
    // the line y = (p/q)(x + 1) meets the unit circle again at ((q^2 - p^2)/(q^2 + p^2), 2pq/(q^2 + p^2))
    const [p, q] = [2, 5];
    const sides = [q * q - p * p, 2 * p * q, q * q + p * p];
    const [x, y] = [sides[0] / sides[2], sides[1] / sides[2]];
    near(x * x + y * y, 1); near(y, (p / q) * (x + 1));
    assert.equal(gcd(gcd(sides[0], sides[1]), sides[2]), 1);
    assert.equal(sides[0] ** 2 + sides[1] ** 2, sides[2] ** 2);
    // the two tangents from (h, k) to x^2/20 + y^2/16 = 1 have gradients m with (k - m h)^2 = 20 m^2 + 16
    const radius = Math.sqrt(20 + 16);
    for (const turn of [0.3, 1, 2, 4.4]) {
      const [h, k] = cPolar(radius, turn);
      const [A, B, C] = [h * h - 20, -2 * h * k, k * k - 16];
      const gradients = [(-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A), (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A)];
      near(gradients[0] * gradients[1], -1, 1e-9, 'the tangents are at right angles');
      for (const m of gradients) { const c = k - m * h; near((10 * m * c) ** 2 - 4 * (4 + 5 * m * m) * (5 * c * c - 80), 0, 1e-6, 'a tangent'); }
    }
    return [
      typed('with gradient {m:frac(2, 5)}', number(sides[2]), [['21', number(sides[0])], ['20', number(sides[1])]]),
      typed('at right angles all lie on a circle', number(radius), [['36', number(radius ** 2)], ['sqrt(20)', number(Math.sqrt(20))]]),
    ];
  },
  'coupled-systems': () => {
    // x' = ax + by, y' = cx + dy: u = x + ky has u' = (a + ck)x + (b + dk)y, a multiple of u when b + dk = k(a + ck)
    const [a, b, c, d] = [3, 2, 4, 5];
    const root = Math.sqrt((a - d) ** 2 + 4 * c * b);
    const values = [(d - a + root) / (2 * c), (d - a - root) / (2 * c)];
    for (const k of values) near(b + d * k, k * (a + c * k));
    // x' = y, y' = -4x from (3, 8): x = 3 cos 2t + 4 sin 2t
    const x = (time) => 3 * Math.cos(2 * time) + (8 / 2) * Math.sin(2 * time);
    const y = (time) => -6 * Math.sin(2 * time) + 8 * Math.cos(2 * time);
    for (const time of [0, 0.4, 1.7]) { near((x(time + 1e-6) - x(time - 1e-6)) / 2e-6, y(time), 1e-6); near((y(time + 1e-6) - y(time - 1e-6)) / 2e-6, -4 * x(time), 1e-6); near(4 * x(time) ** 2 + y(time) ** 2, 100); }
    const greatest = Math.hypot(3, 8 / 2);
    near(-lowest((time) => -x(time), 0, 0.9).value, greatest);
    return [
      typed('the mixture', numbers(values), [['7 or 1', numbers(values.map((k) => a + c * k))], ['-1 or 1/2', numbers(values.map((k) => -k))]]),
      typed('never changes', number(greatest), [['10', number(Math.sqrt(4 * 3 ** 2 + 8 ** 2))], ['25', number(greatest ** 2)]]),
    ];
  },
  'de-moivre': () => {
    const cubic = (x) => x ** 3 - 3 * x + 1;
    const roots = [rootBetween(cubic, -2, -1.5), rootBetween(cubic, 0, 1), rootBetween(cubic, 1, 2)];
    const alpha = degrees(Math.acos(Math.max(...roots) / 2));
    return [
      typed('has three real roots', number(alpha), [['20', number(degrees(Math.acos(1 / 2)) / 3)], ['120', number(3 * alpha)], ['80', number(degrees(Math.acos(roots[1] / 2)))]]),
      choice('has modulus 1, so every power', 'None of them is 1', () => {
        let [re, im] = [3n, 4n];
        for (let n = 1; n <= 400; n += 1) {
          assert.equal(((im % 5n) + 5n) % 5n, 4n, `the imaginary part of (3+4i)^${n}`);
          assert.equal(((re % 5n) + 5n) % 5n, 3n);
          [re, im] = [3n * re - 4n * im, 4n * re + 3n * im];
        }
        assert.ok(Math.abs(degrees(Math.atan2(4, 3)) - 53.13) < 0.005); // the argument quoted in the last option's reason
      }),
    ];
  },
  'determinant-factorisation': () => {
    const circulant = (a, b, c) => det3([[a, b, c], [c, a, b], [b, c, a]]);
    for (const [a, b, c] of [[1, 2, 3], [4, -1, 2]]) assert.equal(circulant(a, b, c), a ** 3 + b ** 3 + c ** 3 - 3 * a * b * c);
    const cubes = 25 ** 3 - 14 ** 3 - 11 ** 3;
    const squares = (n) => det3([0, 3, 6].map((row) => [0, 1, 2].map((column) => (n + row + column) ** 2)));
    const values = new Set(range(-3, 12).map(squares));
    assert.equal(values.size, 1);
    const [value] = values;
    return [
      typed('without working out any cubes', number(cubes), [['-11550', number(-cubes)], ['3850', number(25 * 14 * 11)], ['0', number(circulant(25, -14, -11))]]),
      typed('Nine consecutive square numbers', number(value), [['0', number(det3([[5, 6, 7], [8, 9, 10], [11, 12, 13]]))], ['216', number(-value)], ['-108', number(value / 2)]]),
    ];
  },
  determinants: () => {
    let greatest = -Infinity;
    for (let bits = 0; bits < 512; bits += 1) { const entry = (i) => (bits >> i) & 1; greatest = Math.max(greatest, det3([[entry(0), entry(1), entry(2)], [entry(3), entry(4), entry(5)], [entry(6), entry(7), entry(8)]])); }
    const plusOne = (k) => det2([[k + 1, 5], [3, 8]]);
    const plain = (k) => det2([[k, 5], [3, 7]]);
    const k = linearRoot((value) => plusOne(value) - plain(value) - 1);
    return [
      typed('either 0 or 1', number(greatest), [['1', number(det3([[1, 0, 0], [0, 1, 0], [0, 0, 1]]))], ['3', number(3)]]),
      typed('true by accident', number(k), [['7', number(-k)], ['-8', number(linearRoot((value) => plusOne(value) - plain(value)))]]),
    ];
  },
  diagonalisation: () => {
    const M = [[8, 2], [4, 1]];
    assert.ok(sameMatrix(mMul(M, M), M.map((row) => row.map((entry) => 9 * entry))), 'M^2 = 9M');
    // R commutes with M, whose eigenvalues differ, so R = pI + qM; then R^2 = p^2 I + (2pq + 9q^2)M, and R^2 = M needs p = 0 and 9q^2 = 1
    const roots = [1 / 3, -1 / 3].map((q) => M.map((row) => row.map((entry) => q * entry)));
    for (const R of roots) assert.ok(sameMatrix(mMul(R, R), M));
    const fibonacci = [0n, 1n];
    while (fibonacci.length <= 102) fibonacci.push(fibonacci.at(-1) + fibonacci.at(-2));
    const cassini = (n) => Number(fibonacci[n + 1] * fibonacci[n - 1] - fibonacci[n] ** 2n);
    assert.deepEqual([100, 101, 102].map((n) => String(fibonacci[n]).length), [21, 21, 21]);
    return [
      typed('has the eigenvalues 9 and 0', number(roots.length), [['4', number(4)], ['1', number(1)]]),
      typed('Fibonacci numbers', number(cassini(101)), [['1', number(cassini(2))], ['0', number(0)]]),
    ];
  },
  'divisibility-euclid': () => {
    const found = range(1, 200000).filter((n) => (n * n + 9) % (n + 5) === 0);
    const lines = (a, b) => (b === 0 ? 0 : 1 + lines(b, a % b));
    let most = 0;
    let larger = new Set();
    for (let a = 2; a < 100; a += 1) for (let b = 1; b < a; b += 1) { const count = lines(a, b); if (count > most) { most = count; larger = new Set([a]); } else if (count === most) larger.add(a); }
    assert.equal(most, 9);
    assert.deepEqual([...larger], [89], 'one pair only needs the most lines');
    const partner = range(1, 88).find((b) => lines(89, b) === most);
    assert.equal(lines(99, 98), 2);
    return [
      typed('Find every positive whole number', numbers(found), [['17, 34', numbers(found.map((n) => n + 5))], ['29', numbers([found[1]])], ['12', numbers([found[0]])]]),
      typed('as many lines as possible', number([...larger][0]), [['55', number(partner)], ['99', number(99)], ['144', number(89 + partner)]]),
    ];
  },
  'eigenvalues-eigenvectors': () => {
    // trace 5 and determinant 0, so ad = b^2 >= 0 with a + d = 5: neither is negative, and b^2 <= 6.25
    const found = [];
    for (const a of range(-40, 45)) for (const b of range(-40, 40)) { const d = 5 - a; if (a * d - b * b === 0) found.push([a, b, d]); }
    const big = range(0, 9).map((row) => range(0, 9).map((column) => (row === column ? 7 : 2)));
    let vector = range(0, 9).map((i) => 1 + i / 7);
    let largest = 0;
    for (let i = 0; i < 200; i += 1) { const next = big.map((row) => dot(row, vector)); largest = length(next) / length(vector); vector = next.map((entry) => entry / length(next)); }
    const pair = [1, -1, 0, 0, 0, 0, 0, 0, 0, 0];
    assert.deepEqual(big.map((row) => dot(row, pair)), pair.map((entry) => (7 - 2) * entry));
    return [
      typed('Its eigenvalues are 0 and 5', number(found.length), [['2', number(found.filter(([, b]) => b === 0).length)], ['3', number(3)], ['4', number(found.filter(([, b]) => b !== 0).length)]]),
      typed('7 in every place on the main diagonal', number(largest), [['5', number(7 - 2)], ['9', number(7 + 2)], ['27', number(7 + 10 * 2)]]),
    ];
  },
  'further-loci-transformations': () => {
    const map = (k) => (z) => cMul(k, cDiv(cSub(z, [2, 0]), cSub(z, [0, 1])));
    const unscaled = map([1, 0]);
    const k = cDiv([1, 0], unscaled([0, 0]));
    const w = map(k);
    near(cAbs(w([2, 0])), 0); near(cAbs(cSub(w([0, 0]), [1, 0])), 0);
    const r = Math.sqrt(3 * 3 - 1); // the crossing points swap: (3 - r)(3 + r) = 1
    for (const turn of [0, 0.7, 2, 3.5, 5]) near(cAbs(cSub(cDiv([1, 0], cAdd([3, 0], cPolar(r, turn))), [3, 0])), r, 1e-9, 'the image is on the circle');
    return [
      typed('has no image', complexNumbers([w([1, 0])]), [['-1/2-i/2', complexNumbers([unscaled([1, 0])])], ['-1+i', complexNumbers([map(unscaled([0, 0]))([1, 0])])]]),
      typed('to itself. Find', number(r), [['1', number(1)], ['sqrt(10)', number(Math.sqrt(3 * 3 + 1))]]),
    ];
  },
  'further-numerical-methods': () => {
    // one step of Euler's method multiplies y by 1 - 10h; the estimates tend to 0 when that is between -1 and 1
    const multiplier = (h) => 1 + h * -10;
    const limit = linearRoot((h) => multiplier(h) + 1);
    const after = (h, steps) => range(1, steps).reduce((y) => y + h * (-10 * y), 1);
    assert.ok(Math.abs(after(limit - 0.01, 400)) < 1e-6 && Math.abs(after(limit + 0.01, 400)) > 1e6 && Math.abs(after(0.05, 400)) < 1e-6);
    const squared = integrate((x) => x * x, -1, 1) / 2; // f(-p) + f(p) = 2p^2 for x^2
    const p = Math.sqrt(squared);
    for (const power of [0, 1, 2, 3]) near((-p) ** power + p ** power, integrate((x) => x ** power, -1, 1), 1e-9, `x^${power}`);
    near(2 * p ** 4, 2 / 9); near(integrate((x) => x ** 4, -1, 1), 2 / 5);
    return [
      typed('dies away to 0', number(limit), [['0.1', number(linearRoot(multiplier))]]),
      typed('exact for every cubic', number(squared), [['1', number(1)], ['2/3', number(integrate((x) => x * x, -1, 1))], ['1/9', number(squared ** 2)]]),
    ];
  },
  'graphs-modulus-reciprocal': () => {
    const height = (x) => Math.abs(Math.abs(Math.abs(x) - 6) - 2);
    const grid = range(-80, 80).map((i) => i / 2); // every solution for a whole number k is a whole number
    const solutions = (k) => grid.filter((x) => height(x) === k).length;
    const odd = range(0, 12).filter((k) => solutions(k) % 2 === 1);
    assert.deepEqual([solutions(0), solutions(2)], [4, 6]);
    return [
      typed('number of solutions is odd', numbers(odd), [['0', number(0)], ['2', number(2)], ['6', number(Math.abs(Math.abs(0) - 6))]]),
      choice('are usually different', 'x^3', () => {
        const same = (f) => range(-30, 30).every((i) => Math.abs(Math.abs(f(i / 5)) - f(Math.abs(i / 5))) < 1e-12);
        assert.deepEqual([same((x) => x ** 3), same((x) => x * x - 1), same((x) => x + 1), same((x) => x * x)], [true, false, false, true]);
      }),
    ];
  },
  groups: () => [
    choice('It is still not a group table', '(aa)b and a(ab) are different', (question) => {
      const names = [...question.table.matchAll(/<th scope="col">([a-e])<\/th>/g)].map((m) => m[1]);
      const rows = Object.fromEntries([...question.table.matchAll(/<tr><th scope="row">([a-e])<\/th>((?:<td>[a-e]<\/td>)+)<\/tr>/g)].map((m) => [m[1], [...m[2].matchAll(/<td>([a-e])<\/td>/g)].map((cell) => cell[1])]));
      const combine = (x, y) => rows[x][names.indexOf(y)];
      assert.deepEqual(names, ['e', 'a', 'b', 'c', 'd']);
      for (const x of names) { assert.equal(combine('e', x), x); assert.equal(combine(x, 'e'), x); assert.equal(new Set(rows[x]).size, 5); assert.equal(new Set(names.map((y) => combine(y, x))).size, 5); assert.equal(combine(x, x), 'e'); }
      assert.notEqual(combine(combine('a', 'a'), 'b'), combine('a', combine('a', 'b')));
      assert.notEqual(combine('a', 'b'), combine('b', 'a')); // true, but it does not stop the table being a group
      assert.ok(rows.b.includes('e')); // so the last option is false
    }),
    typed('101 is prime', number(range(1, 100).reduce((product, element) => (product * element) % 101, 1)), [['0', number(0)], ['1', number(1)], ['-1', number(100 - 101)]]),
  ],
  'hyperbolic-calculus': () => {
    const value = integrate((x) => 1 / Math.cosh(x), 0, Math.log(3) / 2);
    const sec = (x) => 1 / Math.cos(x);
    const students = [(x) => Math.log(sec(x) + Math.tan(x)), (x) => Math.asinh(Math.tan(x)), (x) => 2 * Math.atanh(Math.tan(x / 2))];
    return [
      typed('The integral {m:int(0, frac(1, 2)ln 3)', number(Math.PI / value), [['12', number(Math.PI / (value / 2))], ['3/2', number(Math.PI / (2 * Math.atan(Math.sqrt(3))))]]),
      choice('Three students integrate', 'All three are right, and the three functions are equal', () => {
        for (const x of [-1.4, -0.6, 0, 0.3, 1.1, 1.5]) for (const answer of students) { near(answer(x), students[0](x), 1e-9); near((answer(x + 1e-5) - answer(x - 1e-5)) / 2e-5, sec(x), 1e-6); }
      }),
    ];
  },
  'hyperbolic-functions': () => {
    const f = (x) => 13 * Math.cosh(x) + 5 * Math.sinh(x);
    const g = (x) => 1 / (1 - x);
    return [
      typed('Find the least value of', number(lowest(f, -10, 10).value), [['13', number(f(0))], ['18', number(13 + 5)]]),
      typed('What is the even function', expression((x) => (g(x) + g(-x)) / 2), [['x/(1-x^2)', expression((x) => (g(x) - g(-x)) / 2)], ['2/(1-x^2)', expression((x) => g(x) + g(-x))]]),
    ];
  },
  'improper-integrals-mean-value': () => {
    const power = (n, at, value) => (x) => (value / at ** n) * x ** n; // the multiple of x^n through (at, value)
    const f = power(2, 2, 12);
    for (const b of [0.5, 2, 7]) near(integrate(f, 0, b) / b, f(b) / 3);
    for (const n of [1, 3]) assert.ok(Math.abs(integrate(power(n, 2, 12), 0, 4) / 4 - power(n, 2, 12)(4) / 3) > 0.1, 'no other power has the property');
    return [
      typed('one third of', number(f(5)), [['30', number(power(1, 2, 12)(5))], ['187.5', number(power(3, 2, 12)(5))]]),
      choice('You may assume that', 'turns the integral into minus itself', () => {
        // with x = e^t the integral is the integral of t/(2 cosh t) over every t
        const half = integrate((t) => t / (2 * Math.cosh(t)), 0, 60, 60000);
        const otherHalf = integrate((t) => t / (2 * Math.cosh(t)), -60, 0, 60000);
        assert.ok(half > 0.9 && Math.abs(half + otherHalf) < 1e-9);
      }),
    ];
  },
  'induction-further': () => {
    // the derivative of e^x (a sin x + b cos x) is e^x ((a - b) sin x + (a + b) cos x)
    const derivative = ([a, b]) => [a - b, a + b];
    const after = (times) => range(1, times).reduce(derivative, [1, 0]);
    assert.deepEqual(after(12), [-64, 0]);
    const canPay = (amount) => range(0, Math.floor(amount / 7)).some((sevens) => (amount - 7 * sevens) % 4 === 0);
    const cannot = range(1, 300).filter((amount) => !canPay(amount));
    const least = Math.max(...cannot) + 1;
    assert.ok(canPay(14) && canPay(15) && canPay(16) && canPay(11) && !canPay(13));
    return [
      typed('Differentiating {m:y} twelve times', number(after(12)[0]), [['64', number(-after(12)[0])], ['-12', number(3 * after(4)[0])], ['-4', number(after(4)[0])]]),
      typed('A post office', number(least), [['17', number(Math.max(...cannot))], ['14', number(14)], ['11', number(4 + 7)], ['28', number(4 * 7)]]),
    ];
  },
  induction: () => {
    const f = (n) => 10n ** BigInt(n) + 3n * 4n ** BigInt(n + 2) + 5n;
    const bigGcd = (a, b) => (b === 0n ? a : bigGcd(b, a % b));
    const common = range(1, 40).map(f).reduce(bigGcd);
    return [
      choice('all counters are the same colour', 'The step from k=1 to k=2 fails', () => {
        const shared = (k) => k - 1; // the first k and the last k of k + 1 counters share k - 1
        assert.equal(shared(1), 0);
        assert.ok(range(2, 50).every((k) => shared(k) >= 1));
      }),
      typed('Find the largest whole number that divides', number(Number(common)), [['207', number(Number(f(1)))], ['3', number(3)]]),
      choice('A power of 2 is never negative', 'There is no basis', () => {
        for (const value of [-8, -1, -0.5]) assert.ok(2 * value < 0, 'the step keeps a negative number negative');
        assert.ok(range(1, 60).every((n) => 2 ** n > 0), 'no value of n gives a basis');
      }),
    ];
  },
  'integrating-factor': () => {
    // dx/dy - x/y = 2y^2 has the solutions x = y^3 + cy
    const c = linearRoot((value) => 1 ** 3 + value * 1 - 3);
    const curve = (y) => y ** 3 + c * y;
    for (const y of [1, 1.4, 2]) near(1 / (3 * y * y + c), y / (curve(y) + 2 * y ** 3), 1e-9, 'the curve fits the equation');
    // y = x and y = x^2 both solve y' + Py = Q: their difference w solves w' + Pw = 0, so P = -w'/w and Q = 1 + Px
    const P = (x) => -(2 * x - 1) / (x * x - x);
    const Q = (x) => 1 + P(x) * x;
    const multiple = linearRoot((value) => 2 + value * (2 * 2 - 2) - 10);
    const third = (x) => x + multiple * (x * x - x);
    for (const x of [1.5, 2, 3, 4.2]) { near(2 * x + P(x) * x * x, Q(x)); near(1 + multiple * (2 * x - 1) + P(x) * third(x), Q(x)); }
    return [
      typed('is not linear in', number(curve(2)), [['8', number(2 ** 3)], ['10', number(2 ** 3 + c)]]),
      typed('A third solution', number(third(3)), [['15', number((10 / 2) * 3)], ['24', number(third(3) - 3)], ['22.5', number((10 / 2 ** 2) * 3 ** 2)]]),
    ];
  },
  'invariant-points-lines': () => {
    // a line n.x = h with h not 0 is invariant only when M has a point (not the origin) that does not move: (4 - 1)(d - 1) - 3 = 0
    const d = linearRoot((value) => (4 - 1) * (value - 1) - 3 * 1);
    const image = ([x, y]) => [4 * x + 3 * y, x + d * y];
    for (const x of [-2, 0, 1.5, 6]) { const [u, v] = image([x, x / 3 + 1]); near(v, u / 3 + 1); }
    assert.deepEqual(image([1, -1]), [1, -1]);
    const gradients = ([[a, b], [c, e]]) => { const inside = (a - e) ** 2 + 4 * b * c; return inside < 0 ? [] : [(e - a + Math.sqrt(inside)) / (2 * b), (e - a - Math.sqrt(inside)) / (2 * b)].sort((x, y) => x - y); }; // b m^2 + (a - d)m - c = 0
    return [
      typed('does not pass through the origin', number(d), [['1', number(1)], ['0', number(linearRoot((value) => 3 * (value - 1) + 3))], ['3/4', number(linearRoot((value) => 4 * value - 3))]]),
      choice('exactly two invariant lines', 'd=a and c=b', () => {
        for (const [a, b] of [[2, 1], [0, 3], [-4, 2.5]]) assert.deepEqual(gradients([[a, b], [b, a]]), [-1, 1]);
        assert.notDeepEqual(gradients([[0, 2], [3, 0]]), [-1, 1]); // a and d both 0, with b and c different
        assert.deepEqual(gradients([[2, 1], [-1, 2]]), []); // d = a and c = -b
      }),
    ];
  },
  'inverse-hyperbolic': () => {
    const x = 2 * Math.sinh(Math.log(4) / 3);
    const combine = (u, v) => fractionQuotient(fractionSum(u, v), fractionSum(fraction(1), fractionProduct(u, v)));
    const third = fraction(1, 3);
    const lots = (count) => range(2, count).reduce((speed) => combine(speed, third), third);
    assert.deepEqual(lots(10), fraction(1023, 1025));
    return [
      typed('The only real root of', number(x ** 3 + 3 * x), [['15/8', number(Math.sinh(Math.log(4)))], ['17/4', number(2 * Math.cosh(Math.log(4)))]]),
      typed('In relativity', number(fractionValue(lots(10))), [['10/3', number(10 / 3)], ['31/33', number((2 ** 5 - 1) / (2 ** 5 + 1))], ['511/513', number(fractionValue(lots(9)))]]),
    ];
  },
  'inverse-trig-calculus': () => {
    const first = integrate((x) => 1 / ((1 + x * x) * (1 + x ** 5)), 1 / Math.sqrt(3), Math.sqrt(3));
    near(integrate((x) => 1 / ((1 + x * x) * (1 + x ** 2.7)), 1 / Math.sqrt(3), Math.sqrt(3)), first, 1e-9, 'another power gives the same');
    const second = integrate((x) => (x ** 4 * (1 - x) ** 4) / (1 + x * x), 0, 1);
    assert.ok(second > 0);
    return [
      typed('frac(1, (1+x^2)(1+x^5))', number(Math.PI / first), [['6', number(Math.PI / (2 * first))], ['3', number(Math.PI / Math.atan(Math.sqrt(3)))]]),
      typed('{m:A-pi}', number(second + Math.PI), [['122/21', number(second + Math.PI + 2 * (4 / 3))], ['-6/7', number(second + Math.PI - 4)]]),
    ];
  },
  maclaurin: () => {
    // the coefficient of x^10 in x^2 e^(3x) is the coefficient of x^8 in e^(3x)
    const exponential = range(0, 10).map((n) => 3 ** n / factorial(n));
    const product = range(0, 10).map((n) => (n >= 2 ? exponential[n - 2] : 0));
    // (1 + b x^2)(1 + c2 x^2 + c4 x^4) = 1 + a x^2 with no x^4 term
    const [c2, c4] = [-1 / factorial(2), 1 / factorial(4)];
    const b = -c4 / c2;
    const a = c2 + b;
    near((1 + a) / (1 + b), 7 / 13); near(1 + c2 + c4, 13 / 24);
    assert.ok(Math.abs(13 / 24 - Math.cos(1)) < Math.abs(7 / 13 - Math.cos(1)));
    return [
      typed('tenth derivative', number(product[10] * factorial(10)), [['59049', number(exponential[10] * factorial(10))], ['6561', number(exponential[8] * factorial(8))]]),
      typed('the same as the series of', number(a), [['1/12', number(b)], ['-7/12', number(c2 - b)], ['7/12', number(b - c2)]]),
    ];
  },
  'matrices-arithmetic': () => {
    const span = range(-40, 40);
    const zeroSquares = [];
    const commuting = [];
    const M = [[1, 5], [0, 1]];
    for (const c of span) for (const d of span) {
      const A = [[3, -1], [c, d]];
      if (sameMatrix(mMul(A, A), [[0, 0], [0, 0]])) zeroSquares.push(A);
      const X = [[4, 7], [c, d]];
      if (sameMatrix(mMul(M, X), mMul(X, M))) commuting.push(X);
    }
    assert.equal(zeroSquares.length, 1); assert.equal(commuting.length, 1);
    const [[, [c, d]]] = zeroSquares;
    return [
      typed('the answer is the zero matrix', matrix(zeroSquares[0]), [['3, -1 | -9, -3', matrix([[3, -1], [-c, d]])], ['3, -1 | 9, 3', matrix([[3, -1], [c, -d]])]]),
      typed('{m:MX=XM}', matrix(commuting[0]), [['4, 7 | 7, 4', matrix([[4, 7], [7, 4]])], ['4, 7 | 0, 1', matrix([[4, 7], [0, 1]])]]),
    ];
  },
  'matrix-inverses': () => {
    const found = [];
    for (const b of range(-16, 16)) for (const c of range(-16, 16)) for (const d of range(-16, 16)) { const A = [[4, b], [c, d]]; if (sameMatrix(mMul(A, A), [[1, 0], [0, 1]])) found.push(A); } // bc = -15, so b and c are at most 15 in size
    return [
      choice('You are not told any of its entries', '2I-M^2', () => {
        const identity = [[1, 0], [0, 1]];
        const combine = (...terms) => identity.map((row, r) => row.map((_, c) => sum(terms.map(([scale, m]) => scale * m[r][c]))));
        for (const M of [[[0, 1], [1, -1]], [[1, 0], [0, (Math.sqrt(5) - 1) / 2]]]) { // matrices with M^3 - 2M + I = 0
          const square = mMul(M, M);
          assert.ok(sameMatrix(combine([1, mMul(square, M)], [-2, M], [1, identity]), [[0, 0], [0, 0]]));
          assert.ok(sameMatrix(mMul(M, combine([2, identity], [-1, square])), identity));
          assert.ok(sameMatrix(mMul(M, combine([1, square], [-2, identity])), [[-1, 0], [0, -1]]));
        }
      }),
      typed('it is its own inverse', number(found.length), [['4', number(found.filter((A) => A[0][1] > 0).length)], ['16', number(2 * found.length)], ['2', number(2)]]),
    ];
  },
  'matrix-transformations': () => {
    const rotation = (angle) => [[Math.cos(angle), -Math.sin(angle)], [Math.sin(angle), Math.cos(angle)]];
    const reflection = (angle) => [[Math.cos(2 * angle), Math.sin(2 * angle)], [Math.sin(2 * angle), -Math.cos(2 * angle)]]; // in the line at that angle to the x-axis
    const quarter = rotation(Math.PI / 2);
    const first = reflection(-Math.PI / 4);
    assert.ok(sameMatrix(first, [[0, -1], [-1, 0]]));
    const second = mMul(quarter, inverse2(first));
    assert.ok(sameMatrix(second, reflection(0)));
    const turn = (130 * Math.PI) / 180;
    const mirror = turn / 2;
    assert.ok(sameMatrix(mMul(reflection(mirror), reflection(0)), rotation(turn)));
    const round = (m) => m.map((row) => row.map((entry) => Math.round(entry)));
    return [
      typed('is followed by a second reflection', matrix(round(second)), [['-1, 0 | 0, 1', matrix(round(mMul(inverse2(first), quarter)))], ['0, -1 | 1, 0', matrix(round(quarter))]]),
      typed('through {m:130deg} anticlockwise', number(degrees(mirror)), [['130', number(degrees(turn))], ['115', number((360 - degrees(turn)) / 2)], ['260', number(2 * degrees(turn))]]),
    ];
  },
  'method-of-differences': () => {
    const term = (r) => fraction(r, r ** 4 + r ** 2 + 1);
    const total = (last) => range(1, last).map(term).reduce(fractionSum);
    assert.deepEqual(total(10), fraction(55, 111));
    const product = (factor) => range(2, 50).map(factor).reduce(fractionProduct);
    const whole = product((r) => fraction(r * r - 1, r * r));
    assert.deepEqual(whole, fraction(51, 100));
    return [
      typed('without adding ten fractions', number(fractionValue(total(10))), [['110/111', number(2 * fractionValue(total(10)))], ['45/91', number(fractionValue(total(9)))]]),
      typed('This time the terms are multiplied', number(fractionValue(whole)), [['1/50', number(fractionValue(product((r) => fraction(r - 1, r))))], ['51/2', number(fractionValue(product((r) => fraction(r + 1, r))))], ['1/2', number(1 / 2)]]),
    ];
  },
  'modular-arithmetic': () => {
    const found = range(10, 99).filter((x) => (x * x) % 100 === x);
    const works = (k) => range(0, 400).every((a) => range(0, 9).every((b) => ((10 * a + b) % 17 === 0) === ((((a + k * b) % 17) + 17) % 17 === 0)));
    const multipliers = range(-8, 8).filter(works);
    assert.equal(multipliers.length, 1);
    assert.equal(2023 % 17, 0);
    const inverse = range(1, 16).find((value) => (10 * value) % 17 === 1);
    return [
      typed('ends in the same two digits', numbers(found), [['25', numbers([found[0]])], ['76', numbers([found[1]])]]),
      typed('Here is a way to test for 17', number(multipliers[0]), [['5', number(-multipliers[0])], ['12', number(inverse)]]),
    ];
  },
  'partial-differentiation': () => {
    // f_x = 2y^(p+1) and f_y = 6x y^p: the mixed derivatives are 2(p + 1)y^p and 6y^p
    const p = linearRoot((value) => 2 * (value + 1) - 6);
    const f = (x, y) => 2 * x * y ** (p + 1);
    const [x, y, h] = [0.7, 1.3, 1e-6];
    near((f(x + h, y) - f(x - h, y)) / (2 * h), 2 * y * y ** p, 1e-6); near((f(x, y + h) - f(x, y - h)) / (2 * h), 6 * x * y ** p, 1e-6);
    const surface = (u, v) => u * u + v * v * (1 + u) ** 3;
    return [
      typed('multiply both of them by the same power', number(p), [['0', number(0)], ['3', number(p + 1)]]),
      choice('has only one stationary point', 'f(-2, 3) is less than f(0, 0)', () => {
        assert.equal(surface(-2, 3), -5); assert.equal(surface(0, 0), 0);
        const second = (du, dv) => (surface(du * 1e-3, dv * 1e-3) + surface(-du * 1e-3, -dv * 1e-3) - 2 * surface(0, 0)) / 1e-6;
        near(second(1, 0), 2, 1e-4); near(second(0, 1), 2, 1e-4); // so D = 4 and the origin is a minimum, not a saddle
        assert.ok(surface(-2, 40) < -1000); // no least value
      }),
    ];
  },
  'partial-fractions-quadratic': () => {
    // (p x^2 + 5x + 2)/((x + 1)(x^2 + 1)) = A/(x + 1) + (Bx + C)/(x^2 + 1): A from x = -1, then C from the constants
    const A = (p) => (p - 5 + 2) / 2;
    const p = linearRoot((value) => 2 - A(value));
    const B = p - A(p);
    for (const x of [0.3, 2, -4]) near((p * x * x + 5 * x + 2) / ((x + 1) * (x * x + 1)), A(p) / (x + 1) + (B * x) / (x * x + 1));
    const value = integrate((x) => x / ((x * x + 1) * (x * x + 4)), 0, 1);
    const ratio = (u) => (u + 1) / (u + 4);
    return [
      typed('usually has an arctan term', number(p), [['3', number(B - A(p))], ['10', number(A(p) * B)]]),
      typed('without finding four constants', number(Math.exp(6 * value)), [['2/5', number(ratio(1))], ['5/8', number(Math.exp(-6 * value))]]),
    ];
  },
  'polar-area': () => {
    const area = (b) => integrate((angle) => (3 + b * Math.cos(5 * angle)) ** 2 / 2, 0, 2 * Math.PI);
    assert.ok(area(0) < area(1) && area(1) < area(2) && area(2) < area(3));
    for (const angle of [0.2, 1, 2.9]) near(3 + 3 * Math.cos(5 * angle) + 3 + 3 * Math.cos(5 * (angle + Math.PI)), 6);
    const whole = integrate((angle) => 1 / (Math.cos(angle) ** 2 + 9 * Math.sin(angle) ** 2), 0, 2 * Math.PI);
    return [
      typed('every chord through the pole has length 6', number(area(3) / Math.PI), [['9', number(area(0) / Math.PI)], ['18', number(9 + (3 * 3 * 2) / 2)], ['27', number((2 * area(3)) / Math.PI)]]),
      typed('cos^2(theta)+9sin^2(theta)', number(whole / Math.PI), [['1/3', number(whole / 2 / Math.PI)], ['2/9', number((2 * (1 / 9) * Math.PI) / Math.PI)]]),
    ];
  },
  'polar-coordinates': () => {
    const turns = range(0, 62).map((i) => i / 10);
    return [
      choice('A chord through the pole joins', 'r=5+2cos(3theta)', () => {
        const chords = (r) => turns.map((angle) => r(angle) + r(angle + Math.PI));
        const spread = (r) => Math.max(...chords(r)) - Math.min(...chords(r));
        assert.ok(spread((angle) => 5 + 2 * Math.cos(3 * angle)) < 1e-9);
        assert.ok(Math.abs(spread((angle) => 5 + 2 * Math.cos(2 * angle)) - (14 - 6)) < 0.05);
        assert.ok(Math.abs(spread((angle) => 5 + 2 * Math.cos(angle) ** 2) - (14 - 10)) < 0.05);
        assert.ok(spread((angle) => 5 + 2 * Math.cos(angle)) < 1e-9);
      }),
      choice('A square has its centre at the pole', 'the greater of', () => {
        const onSquare = (r) => turns.every((angle) => Math.abs(Math.max(Math.abs(r(angle) * Math.cos(angle)), Math.abs(r(angle) * Math.sin(angle))) - 1) < 1e-9);
        assert.ok(onSquare((angle) => 1 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)))));
        assert.ok(!onSquare((angle) => 1 / (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)))));
        assert.ok(!onSquare((angle) => Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle))));
        near(Math.cos(Math.PI / 6) + Math.sin(Math.PI / 6), 1.366, 1e-3); near(1 / Math.cos(Math.PI / 6), 1.155, 1e-3);
      }),
    ];
  },
  'rational-graphs': () => {
    // y = k meets the curve when a^2 - 4k(k - b) >= 0: the ends of the range are the roots of 4k^2 - 4bk - a^2 = 0
    const [low, high] = [-1, 9];
    const b = low + high;
    const size = Math.sqrt(-4 * low * high);
    for (const a of [size, -size]) {
      const heights = range(-40000, 40000).map((i) => (a * (i / 1000) + b) / ((i / 1000) ** 2 + 1));
      near(heights.reduce((x, y) => Math.max(x, y)), high, 1e-5); near(heights.reduce((x, y) => Math.min(x, y)), low, 1e-5);
    }
    const crossings = (remainder, quadratic) => range(-5000, 5000).filter((i) => { const x = i / 100 + 0.005; const next = x + 0.01; return (remainder(x) / quadratic(x)) * (remainder(next) / quadratic(next)) < 0; }).length;
    assert.equal(crossings((x) => x, (x) => x * x + 1), 1); // y = x + x/(x^2 + 1) crosses y = x once; a remainder Ax + B has at most one zero
    return [
      typed('has range exactly', numbers([size, -size]), [['6', numbers([size])], ['-6', numbers([-size])], ['3 or -3', numbers([Math.sqrt(-low * high), -Math.sqrt(-low * high)])]]),
      typed('a cubic in {m:x} divided by a quadratic', number(1), [['0', number(0)], ['2', number(2)], ['3', number(3)]]),
    ];
  },
  'rational-inequalities': () => {
    const xs = range(-6000, 6000).map((i) => i / 100);
    const isAlwaysTrue = (k) => xs.every((x) => (x * x + k * x + 1) / (x * x + x + 1) < 2);
    const samples = [-5, -1, 0, 0.01, 1, 2, 3.99, 4, 4.01, 7];
    const solutionSet = (holds) => range(-40, 120).map((i) => i / 10).filter(holds).join();
    const wanted = solutionSet((x) => x === 2 || x >= 5);
    return [
      typed('is true for every real number', inequality(isAlwaysTrue, 'k', samples), [
        ['-4<k<0', inequality((k) => isAlwaysTrue(-k), 'k', samples)], // the sign of the x term turned round
        ['k<0 or k>4', inequality((k) => !isAlwaysTrue(k) && k !== 0 && k !== 4, 'k', samples)],
        ['k<4', inequality((k) => isAlwaysTrue(k) || k <= 0, 'k', samples)], // only one end of (2 - k)^2 < 4
      ]),
      choice('The solution of an inequality is exactly', '(x-2)^2(x-5)>=0', () => {
        assert.equal(solutionSet((x) => (x - 2) ** 2 * (x - 5) >= 0), wanted);
        assert.notEqual(solutionSet((x) => (x - 2) * (x - 5) >= 0), wanted);
        assert.notEqual(solutionSet((x) => (x - 2) ** 2 * (x - 5) > 0), wanted);
      }),
    ];
  },
  'recurrence-relations': () => {
    const step = (u) => fractionQuotient(u, fractionSum(fraction(1), fractionProduct(fraction(2), u)));
    const terms = [fraction(1, 3)];
    while (terms.length < 100) terms.push(step(terms.at(-1)));
    assert.deepEqual(terms[99], fraction(1, 201));
    const sequence = [3n];
    while (sequence.length < 8) sequence.push(sequence.at(-1) ** 2n - 2n);
    assert.deepEqual(sequence.slice(0, 4), [3n, 7n, 47n, 2207n]);
    const x = (3 + Math.sqrt(5)) / 2;
    const power = Math.round(Math.log(Number(sequence[7])) / Math.log(x));
    for (const n of range(1, 8)) near(x ** (2 ** (n - 1)) + x ** -(2 ** (n - 1)), Number(sequence[n - 1]), 1e-9, `term ${n}`);
    return [
      typed('Find {m:u_100}', number(fractionValue(terms[99])), [['1/203', number(1 / (3 + 2 * 100))], ['1/102', number(1 / (3 + 99))]]),
      typed('every term can be written as', number(power), [['256', number(2 ** 8)], ['8', number(8)], ['14', number(2 * 7)]]),
    ];
  },
  'reduction-formulae': () => {
    // I_n = e - n I_(n-1) with I_0 = e - 1: I_n = a e + b with whole numbers a and b
    const parts = [[1, -1]];
    while (parts.length <= 12) { const n = parts.length; parts.push([1 - n * parts[n - 1][0], -n * parts[n - 1][1]]); }
    const errorFactor = range(1, 10).reduce((error, n) => -n * error, 1);
    return [
      choice('What goes wrong', 'is a whole number between 0 and 1', () => {
        for (const [n, [a, b]] of parts.entries()) {
          const value = integrate((x) => x ** n * Math.exp(x), 0, 1);
          assert.ok(Number.isInteger(a) && Number.isInteger(b));
          near(a * Math.E + b, value, 1e-6, `I_${n}`);
          assert.ok(value > 0 && value < Math.E / (n + 1));
        }
      }),
      typed('Kit finds', number(errorFactor), [['10', number(10)], ['55', number(sum(range(1, 10)))]]),
    ];
  },
  'roots-of-polynomials': () => {
    const found = [];
    for (const a of range(-15, 15)) for (const b of range(a, 15)) for (const c of range(b, 15)) if (a + b + c === 2 && a * a + b * b + c * c === 14 && a ** 3 + b ** 3 + c ** 3 === 20) found.push([a, b, c]);
    assert.equal(found.length, 1);
    for (const root of found[0]) assert.equal(root ** 3 - 2 * root ** 2 - 5 * root + 6, 0); // the cubic the three totals fix, so no other real set exists
    const powers = (sumOfRoots, product) => { const root = Math.sqrt(sumOfRoots ** 2 - 4 * product); return (n) => ((sumOfRoots + root) / 2) ** n + ((sumOfRoots - root) / 2) ** n; };
    const S = powers(3, -1);
    return [
      typed('Three numbers add up to 2', numbers(found[0]), [['-3 or -1 or 2', numbers(found[0].map((root) => -root))], ['1 or 2 or 3', numbers(found[0].map(Math.abs))]]),
      typed('without finding {m:alpha} or {m:beta}', number(S(5)), [['119', number(S(4))], ['123', number(powers(3, 1)(5))], ['243', number(3 ** 5)]]),
    ];
  },
  'scalar-product': () => {
    const fixed = [1, 2, 2];
    const radius = Math.sqrt(25);
    const greatest = length(fixed) * radius;
    near(dot(fixed, fixed.map((entry) => (radius / length(fixed)) * entry)), greatest);
    for (const [a, b] of [[0.3, 1], [2, 5], [4, 0.2]]) assert.ok(dot(fixed, [radius * Math.sin(a) * Math.cos(b), radius * Math.sin(a) * Math.sin(b), radius * Math.cos(a)]) <= greatest + 1e-9);
    // a unit vector (c, c, z) makes the angle arccos(c) with i and with j, and 2c^2 + z^2 = 1
    const angle = (z) => degrees(Math.acos(Math.sqrt((1 - z * z) / 2)));
    const least = lowest(angle, -0.9, 0.9);
    near(least.at, 0, 1e-6);
    assert.ok(range(-9, 9).some((i) => Math.abs(angle(i / 10) - 60) < 5)); // 60 degrees can be done
    return [
      typed('Find the greatest value of', number(greatest), [['10', number(2 * radius)], ['75', number(length(fixed) * 25)]]),
      typed('makes the same angle', number(least.value), [['0', number(0)], ['60', number(angle(Math.sqrt(1 / 2)))], ['54.7', number(degrees(Math.acos(1 / Math.sqrt(3))))]]),
    ];
  },
  'second-order-homogeneous': () => {
    // y'' + ky = 0 with y(0) = y(pi) = 0: only sin(qx) with q a whole number, k = q^2
    const values = range(1, 50).filter((q) => q * q <= 50);
    for (const q of values) near(Math.sin(q * Math.PI), 0, 1e-9);
    for (const k of [2, 7.5, 30]) assert.ok(Math.abs(Math.sin(Math.sqrt(k) * Math.PI)) > 1e-3);
    const multiply = (p, q) => p.reduce((result, a, i) => { q.forEach((b, j) => { result[i + j] = (result[i + j] ?? 0) + a * b; }); return result; }, []);
    const cubic = multiply(multiply([1, -2], [1, -2]), [1, 1]); // highest power first
    for (const x of [0, 0.5, 1.3]) near((12 + 8 * x) + cubic[1] * (4 + 4 * x) + cubic[2] * (1 + 2 * x) + cubic[3] * x, 0); // the derivatives of x e^(2x), with e^(2x) taken out
    assert.equal(-1 + cubic[1] - cubic[2] + cubic[3], 0); // e^(-x)
    return [
      typed('is there another solution as well', number(values.length), [['8', number(values.length + 1)], ['50', number(50)], ['14', number(2 * values.length)]]),
      typed('third-order equations', number(cubic[1]), [['-1', number(multiply([1, -2], [1, 1])[1])], ['3', number(2 + 2 - 1)]]),
    ];
  },
  'second-order-particular': () => {
    const y = (x) => Math.exp(-x) * -Math.log(x);
    const h = 1e-4;
    for (const x of [0.6, 1.5, 3]) near((y(x + h) - 2 * y(x) + y(x - h)) / (h * h) + (2 * (y(x + h) - y(x - h))) / (2 * h) + y(x), Math.exp(-x) / (x * x), 1e-5, 'the equation');
    const roots = [1, 2]; // e^x and e^(2x) solve the equation with 0 on the right
    const [b, c] = [-(roots[0] + roots[1]), roots[0] * roots[1]];
    const f = (x) => 0 + b * 1 + c * x; // from the solution y = x
    for (const x of [0.2, 1.1]) for (const rate of roots) near(rate * rate * Math.exp(rate * x) + b * (1 + rate * Math.exp(rate * x)) + c * (x + Math.exp(rate * x)), f(x));
    return [
      typed('None of the usual trials', expression((x) => -Math.log(x)), [['ln(x)', expression(Math.log)], ['-1/x', expression((x) => -1 / x)], ['1/x^2', expression((x) => 1 / (x * x))]]),
      typed('are all solutions of', expression(f), [['2x+3', expression((x) => -b + c * x)], ['-3x+2', expression((x) => c + b * x)]]),
    ];
  },
  'series-solutions-de': () => {
    const solve = (slope, x0, y0, x1, steps = 4000) => { // Runge-Kutta, fourth order
      const h = (x1 - x0) / steps;
      let [x, y] = [x0, y0];
      for (let i = 0; i < steps; i += 1) { const k1 = slope(x, y); const k2 = slope(x + h / 2, y + (h * k1) / 2); const k3 = slope(x + h / 2, y + (h * k2) / 2); const k4 = slope(x + h, y + h * k3); y += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; x += h; }
      return y;
    };
    const value = solve((x, y) => x * x * y * y - y / x, 1, 2, 0.5);
    const wrongSign = solve((x, z) => z / x + x * x, 1, 1 / 2, 0.5); // z' - z/x = +x^2
    // y'' - 2xy' + ky = 0: c_(n+2) = (2n - k)c_n/((n + 2)(n + 1)), so a chain stops when k = 2n
    const stops = (k) => range(0, 60).some((n) => 2 * n === k);
    const count = range(1, 20).filter(stops).length;
    const polynomial = (x) => x - (2 / 3) * x ** 3;
    for (const x of [0.4, 1.7]) near(-4 * x - 2 * x * (1 - 2 * x * x) + 6 * polynomial(x), 0);
    return [
      typed('makes the equation linear', number(value), [['16', number(1 / wrongSign)], ['7/16', number(1 / value)]]),
      typed('a solution that is a polynomial', number(count), [['5', number(range(1, 20).filter((k) => stops(k) && (k / 2) % 2 === 0).length)], ['11', number(range(0, 20).filter(stops).length)], ['20', number(20)]]),
    ];
  },
  'shm-damping': () => {
    const rates = (b, c) => { const root = Math.sqrt(b * b - 4 * c); return [(b - root) / 2, (b + root) / 2]; }; // e^(-rate t), slowest first
    const [slow, fast] = rates(17, 16);
    const amplitude = (u) => 1 / Math.sqrt((13 - u) ** 2 + 16 * u); // u = Omega^2
    const peak = linearRoot((u) => -2 * (13 - u) + 16); // where (13 - u)^2 + 16u is least
    near(lowest((u) => -amplitude(u), 0, 13).at, peak, 1e-6);
    return [
      typed('A door closer', number(2 * slow), [['1', number(slow)], ['8', number(2 * Math.sqrt(16))], ['32', number(2 * fast)]]),
      typed('greatest amplitude', number(peak), [['9', number(13 - (4 / 2) ** 2)], ['-3', number(13 - 4 ** 2)]]),
    ];
  },
  'simultaneous-equations-matrices': () => {
    // whole-number equations ax + by = s, cx + dy = t with the solution (1/2, -1/3): s = a/2 - b/3 and t = c/2 - d/3 are whole
    const span = range(-7, 7);
    let smallest = Infinity;
    for (const a of span) for (const b of span) if ((3 * a - 2 * b) % 6 === 0) for (const c of span) for (const d of span) if ((3 * c - 2 * d) % 6 === 0) { const D = a * d - b * c; if (D > 0) smallest = Math.min(smallest, D); }
    near(2 * (1 / 2) + 3 * (-1 / 3), 0); near(2 * (1 / 2) + 6 * (-1 / 3), -1); assert.equal(det2([[2, 3], [2, 6]]), 6);
    // (x + y) + (z + w) = (y + z) + (w + x)
    const k = 4 + 7 - 9;
    for (const x of [0, 3.5]) { const y = 4 - x; const z = 9 - y; const w = 7 - z; near(w + x, k); }
    return [
      typed('smallest possible value', number(smallest), [['1', number(1)], ['2', number(2)], ['3', number(3)]]),
      typed('Four unknowns', number(k), [['6', number(4 + 9 - 7)], ['20', number(4 + 9 + 7)]]),
    ];
  },
  'subgroups-isomorphism': () => {
    const permutations = (items) => (items.length <= 1 ? [items] : items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])));
    const compose = (p, q) => q.map((i) => p[i]);
    const isEven = (p) => p.flatMap((a, i) => p.slice(i + 1).map((b) => a > b)).filter(Boolean).length % 2 === 0;
    const name = (p) => p.join('');
    const order = (p) => { let power = p; let count = 1; while (name(power) !== name(range(0, p.length - 1))) { power = compose(power, p); count += 1; } return count; };
    const rotations = permutations([0, 1, 2, 3]).filter(isEven);
    assert.deepEqual([1, 2, 3].map((n) => rotations.filter((p) => order(p) === n).length), [1, 3, 8]);
    const squares = new Set(rotations.map((p) => name(compose(p, p))));
    const isSubgroup = (group, subset) => { const names = new Set(subset.map(name)); return subset.every((p) => subset.every((q) => names.has(name(compose(p, q))))); };
    // no six of the twelve are closed (a closed set holds the identity, so choose the other five from eleven)
    const others = rotations.filter((p) => order(p) !== 1);
    const identity = rotations.find((p) => order(p) === 1);
    const choices = (list, size) => (size === 0 ? [[]] : list.flatMap((item, i) => choices(list.slice(i + 1), size - 1).map((rest) => [item, ...rest])));
    assert.equal(choices(others, 5).filter((five) => isSubgroup(rotations, [identity, ...five])).length, 0);
    return [
      typed('How many different squares', number(squares.size), [['8', number(rotations.filter((p) => order(p) === 3).length)], ['12', number(rotations.length)], ['5', number(rotations.filter((p) => order(p) === 3).length / 2 + 1)]]),
      choice('in both of them always form a subgroup', 'Only when one of H and K contains the other', () => {
        const six = permutations([0, 1, 2]);
        const subgroups = range(0, 63).map((bits) => six.filter((_, i) => (bits >> i) & 1)).filter((subset) => subset.length > 0 && isSubgroup(six, subset));
        assert.equal(subgroups.length, 6);
        const holds = (big, small) => small.every((p) => big.some((q) => name(p) === name(q)));
        let unions = 0;
        for (const H of subgroups) for (const K of subgroups) {
          const union = [...H, ...K.filter((p) => !holds(H, [p]))];
          assert.equal(isSubgroup(six, union), holds(H, K) || holds(K, H));
          assert.ok(isSubgroup(six, H.filter((p) => holds(K, [p])))); // the elements in both always do
          if (!isSubgroup(six, union)) unions += 1;
        }
        assert.ok(unions > 0);
      }),
    ];
  },
  'sums-of-series': () => {
    const starts = [];
    for (const first of range(1, 100)) for (const count of range(2, 100)) if (sum(range(first, first + count - 1)) === 100) starts.push(first);
    const total = sum(starts);
    assert.equal(sum(range(-8, 16)), 100);
    const squares = range(1, 60).map((r) => r * r);
    const alternating = sum(squares.map((square, i) => (i % 2 === 0 ? square : -square)));
    return [
      typed('consecutive positive whole numbers', number(total), [['18', number(Math.max(...starts))], ['9', number(Math.min(...starts))], ['127', number(total + 100)], ['19', number(total - 8)]]),
      typed('the signs between them alternate', number(alternating), [['1830', number(-alternating)], ['35990', number(sum(squares) - sum(squares.filter((_, i) => i % 2 === 1)))], ['-7260', number(sum(range(1, 60).map((r) => 1 - 4 * r)))]]),
    ];
  },
  't-formulae': () => {
    const whole = integrate((angle) => 1 / (5 + 4 * Math.cos(angle)), 0, 2 * Math.PI);
    const quarter = integrate((angle) => 1 / (Math.cos(angle) ** 2 + 4 * Math.sin(angle) ** 2), 0, Math.PI / 4);
    return [
      typed('Both limits become 0', number(whole / Math.PI), [['1/3', number(integrate((angle) => 1 / (5 + 4 * Math.cos(angle)), 0, Math.PI) / Math.PI)], ['2', number((2 * (Math.PI / 2) * 2) / Math.PI)]]),
      typed('Give your answer to 3 decimal places', number(quarter), [['1.107', number(2 * quarter)], ['0.331', number(Math.atan(4) / 4)]]),
    ];
  },
  'taylor-series-limits': () => {
    // sin x / x = 1 - x^2/3! + ..., and ln(1 + u) = u - ..., so ln(sin x / x)/x^2 tends to -1/3!
    const k = -1 / factorial(3);
    for (const x of [0.02, 0.01]) near(Math.log(Math.sin(x) / x) / (x * x), k, 1e-4);
    near(Math.exp(k), 0.846, 1e-3);
    return [
      typed('grows without bound. The limit', number(k), [['0', number(0)], ['1/6', number(-k)], ['-1/2', number(-1 / factorial(2))]]),
      choice('Sam wants the limit', 'The limit is 1', () => {
        for (const x of [1e5, 1e7, 1e9]) assert.ok(Math.abs((x + Math.sin(x)) / x - 1) <= 1 / x);
        near(1 + Math.cos(2 * Math.PI * 1000), 2); near(1 + Math.cos(Math.PI * 2001), 0, 1e-9); // the new fraction keeps moving between 0 and 2
      }),
    ];
  },
  'three-planes': () => {
    // two points on both planes: put z = 0 and z = 1, then solve x + 2y = 4 - 3z, 3x + 4y = 10 - 5z
    const points = [0, 1].map((z) => { const [p, q] = [4 - 3 * z, 10 - 5 * z]; const y = (3 * p - q) / 2; return [p - 2 * y, y, z]; });
    for (const point of points) { near(dot([1, 2, 3], point), 4); near(dot([3, 4, 5], point), 10); }
    const values = points.map((point) => dot([5, 8, 11], point));
    near(values[0], values[1]);
    return [
      typed('There are only two equations', number(values[0]), [['14', number(4 + 10)], ['24', number(4 + 2 * 10)]]),
      choice('Two different points', 'every point on the line through', () => {
        const planes = [[[1, 2, 3], 4], [[3, 4, 5], 10], [[5, 8, 11], values[0]]];
        for (const t of [-3, 0.5, 2, 40]) { const point = points[0].map((entry, i) => entry + t * (points[1][i] - entry)); for (const [normal, constant] of planes) near(dot(normal, point), constant); }
      }),
    ];
  },
  'vector-distances': () => {
    const distance = 15 / length([2, 2, 1]);
    const foot = [2, 2, 1].map((entry) => (distance / length([2, 2, 1])) * entry);
    near(dot([2, 2, 1], foot), 15); near(dot(foot, foot), distance ** 2);
    const [first, second] = [{ normal: [1, 2, 2], constant: 4 }, { normal: [2, -2, 1], constant: 5 }];
    assert.equal(length(first.normal), length(second.normal));
    const bisector = (sign) => { const plane = [...first.normal.map((entry, i) => entry + sign * second.normal[i]), first.constant + sign * second.constant]; const common = plane.reduce((a, b) => gcd(a, Math.abs(b)), 0); return plane.map((entry) => entry / common); }; // [a, b, c, h] for ax + by + cz = h
    const [withoutY, other] = [bisector(1), bisector(-1)];
    assert.equal(withoutY[1], 0);
    const far = (plane, point) => Math.abs(dot(plane.normal, point) - plane.constant) / length(plane.normal);
    for (const [x, y] of [[0, 0], [2, -5], [-1, 7]]) { const point = [x, y, (withoutY[3] - withoutY[0] * x) / withoutY[2]]; near(far(first, point), far(second, point)); }
    /** The typed equation "ax+by+cz=h" as [a, b, c, h]. */
    const typedPlane = (text) => { const [left, right] = text.split('='); const at = (x, y, z) => realValue(left, { x, y, z }) - realValue(right, { x, y, z }); const origin = at(0, 0, 0); return [at(1, 0, 0) - origin, at(0, 1, 0) - origin, at(0, 0, 1) - origin, -origin]; };
    const isPlane = (plane, scales) => typedAs(`${plane.slice(0, 3)} = ${plane[3]}`, (text) => scales.some((scale) => typedPlane(text).every((entry, i) => Math.abs(entry - scale * plane[i]) < 1e-9)));
    return [
      typed('Find the least value of', number(distance ** 2), [['5', number(distance)], ['75', number(15 ** 2 / 3)], ['225', number(15 ** 2)]]),
      typed('make two planes', isPlane(withoutY, [1, -1]), [['x-4y-z=1', isPlane(other, [1, -1])], ['3x+3z=9', isPlane(withoutY, [3])], ['x+z=9', isPlane([...withoutY.slice(0, 3), 3 * withoutY[3]], [1])]]),
    ];
  },
  'vector-lines-3d': () => {
    // (mu, 1, 2) = s(1, lambda, 1): the z-components give s
    const s = 2 / 1;
    const [mu, lambda] = [s * 1, 1 / s];
    const onSecond = [mu, 1, 2];
    assert.deepEqual(cross(onSecond, [1, lambda, 1]), [0, 0, 0]);
    const gap = (t) => length(minus([0 + 2 * t, 1 + t, 0 + t], [3 + t, 3, 3 - t]));
    const closest = lowest(gap, -10, 10);
    near(closest.at, 11 / 6, 1e-6);
    assert.deepEqual([0 + 2 * 2, 1 + 2, 0 + 2], [3 + 1, 3, 3 - 1]); // the paths cross at (4, 3, 2), at different times
    return [
      typed('A third line goes through the origin', matrix(onSecond.map((entry) => [entry])), [['1 | 1/2 | 1', matrix([[1], [lambda], [1]])], ['1 | 1 | 2', matrix([[1], [1], [2]])]]),
      typed('Two drones', number(closest.value), [['0', number(0)], ['1.41', number(gap(2))], ['1.83', number(closest.value ** 2)]]),
    ];
  },
  'vector-planes': () => {
    // unit normals perpendicular to (1, 1, 1): cos(t)u + sin(t)v
    const u = [1, -1, 0].map((entry) => entry / Math.SQRT2);
    const v = [1, 1, -2].map((entry) => entry / Math.sqrt(6));
    const angle = (t) => degrees(Math.acos(Math.abs(Math.cos(t) * u[2] + Math.sin(t) * v[2])));
    const least = lowest(angle, 0.2, 2.9).value;
    assert.ok(range(0, 628).every((i) => angle(i / 100) >= least - 1e-9));
    const corners = range(0, 7).map((bits) => [bits & 1, (bits >> 1) & 1, (bits >> 2) & 1]);
    const edges = corners.flatMap((a, i) => corners.slice(i + 1).filter((b) => sum(minus(a, b).map(Math.abs)) === 1).map((b) => [sum(a), sum(b)]));
    assert.equal(edges.length, 12);
    // the corners of the slice: one on each edge the plane cuts between its ends, and each corner of the cube on the plane
    const sliceCorners = (h) => edges.filter(([a, b]) => Math.min(a, b) < h && h < Math.max(a, b)).length + corners.filter((corner) => sum(corner) === h).length;
    assert.deepEqual([0, 0.5, 1, 1.5, 2, 2.5, 3].map(sliceCorners), [1, 3, 3, 6, 3, 3, 1]);
    const samples = [-1, 0, 0.5, 1, 1.01, 1.5, 1.99, 2, 2.5, 3, 4];
    return [
      typed('Turn the plane about this line', number(least), [['0', number(0)], ['45', number(degrees(Math.acos(Math.abs(dot([1, 0, -1], [0, 0, 1])) / length([1, 0, -1]))))], ['54.7', number(degrees(Math.acos(dot([1, 1, 1], [0, 0, 1]) / length([1, 1, 1]))))]]),
      typed('is the slice a hexagon', inequality((h) => sliceCorners(h) === 6, 'h', samples), [['0<h<3', inequality((h) => sliceCorners(h) >= 3, 'h', samples)], ['1<=h<=2', inequality((h) => sliceCorners(h) === 6 || h === 1 || h === 2, 'h', samples)]]),
    ];
  },
  'vector-product-applications': () => {
    const corners = [[0, 0, 0], [5, 5, 0], [5, 0, 5], [0, 5, 5]];
    for (const [i, a] of corners.entries()) for (const b of corners.slice(i + 1)) near(length(minus(a, b)), 5 * Math.SQRT2);
    const triple = Math.abs(dot(corners[1], cross(corners[2], corners[3])));
    const latticePoints = (fourth, height) => { // whole-number points of the tetrahedron, by its four face tests
      const vertices = [[6, 4, 0], [7, 4, 0], [6, 5, 0], [...fourth, height]];
      const isInside = (point) => vertices.every((vertex, i) => { const [a, b, c] = vertices.filter((_, j) => j !== i); const normal = cross(minus(b, a), minus(c, a)); return dot(normal, minus(point, a)) * dot(normal, minus(vertex, a)) >= 0; });
      return range(5, 8).flatMap((x) => range(3, 6).flatMap((y) => range(0, height).map((z) => [x, y, z]))).filter(isInside).length;
    };
    return [
      typed('A regular tetrahedron has six edges', number(triple / 6), [['125', number(5 ** 3)], ['250', number(triple)], ['250/3', number(triple / 3)]]),
      choice('Three corners of a tetrahedron', '(7, 5, h)', () => {
        for (const height of range(1, 9)) {
          assert.equal(latticePoints([7, 5], height), 4);
          if (height >= 2) { assert.ok(latticePoints([6, 4], height) > 4); assert.ok(latticePoints([7, 4], height) > 4); }
        }
      }),
    ];
  },
  'vector-product': () => {
    const a = [1, 2, -1];
    const m = linearRoot((value) => dot(a, [3, value, 1]));
    assert.deepEqual(cross(a, [0, 1, 1]), [3, m, 1]);
    assert.deepEqual(cross(a, [0 + 2 * a[0], 1 + 2 * a[1], 1 + 2 * a[2]]), [3, m, 1]);
    return [
      typed('There is a vector', number(m), [['-2', number(linearRoot((value) => 3 + 2 * value + 1))], ['1', number(-m)]]),
      choice('is not the zero vector', 'is a multiple of', () => {
        const [i, j, both] = [[1, 0, 0], [0, 1, 0], [1, 1, 0]];
        assert.deepEqual(cross(i, j), cross(i, both));
        assert.notDeepEqual(j, both); assert.notEqual(length(j), length(both));
        assert.equal(length(cross(i, minus(j, both))), 0);
      }),
    ];
  },
  'volumes-of-revolution': () => {
    const ring = (R, half = 3) => integrate((x) => (R * R - x * x) - (R * R - half * half), -half, half); // the volume over pi
    near(ring(5), ring(40)); near((4 / 3) * 3 ** 3, ring(5));
    // x = sin(t) on the circle: the volume over pi is the integral of (3 + cos t)^2 - (3 - cos t)^2 times cos t
    const torus = integrate((t) => ((3 + Math.cos(t)) ** 2 - (3 - Math.cos(t)) ** 2) * Math.cos(t), -Math.PI / 2, Math.PI / 2) / Math.PI;
    near(torus, (2 * 3 * Math.PI * Math.PI) / Math.PI ** 2); // area pi times the distance 2 pi 3 that the centre travels
    return [
      typed('A straight hole', number(ring(5)), [['18', number(integrate((x) => 9 - x * x, 0, 3))], ['288', number(ring(10, 6))]]),
      typed('shaped like a doughnut', number(torus), [['3', number(torus / 2)], ['12', number(2 * torus)]]),
    ];
  },
};

// ---------- the page against the table ----------
const PAGES = pushItPages();

test('every Further Pure "Push it!" section is in the table, and every entry names a page', () => {
  assert.deepEqual(Object.keys(TABLE).sort(), [...PAGES].sort());
  assert.equal(sum(PAGES.map((id) => pushItSection(id).questions.length)), 125, 'the book has 125 "Push it!" questions');
});

for (const id of PAGES) {
  const entriesFor = TABLE[id];
  if (!entriesFor) continue;
  test(`${id}: every "Push it!" answer is the recomputed one, every wrong answer is its named slip, and the checker agrees`, () => {
    const { questions } = pushItSection(id);
    const entries = entriesFor();
    assert.equal(questions.length, id === 'induction' ? 3 : 2, 'two questions, and a third on induction');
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
        entry.prove(question);
        continue;
      }
      assert.ok(!question.isMultipleChoice && question.answers.length > 0, `${entry.find}: a typed question`);
      const options = question.mode === 'modarg' ? { ...questionOptions(question.dataset), ...modArgOptions(question.dataset) } : questionOptions(question.dataset);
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
      if (question.isMultipleChoice) {
        for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
          assert.ok(option.why.length > 40, `${name}: a reason for "${option.text}"`);
          assert.doesNotMatch(option.why, /\{m:|[_^{}\\]|sqrt\(|frac\(|<[a-z]/, `${name}: the reason is plain words (it is shown as it is written)`);
        }
        continue;
      }
      assert.ok(question.wrongs.length >= 1, `${name}: at least one wrong answer with a message`);
      for (const wrong of question.wrongs) assert.ok(wrong.text.length > 30, `${name}: a message for ${wrong.values[0]}`);
      // a clue or message never holds a key (a key of one or two characters is too short to tell)
      const squeeze = (text) => text.replace(/\s+/g, '');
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
    const texts = questions.map((question) => question.plain);
    assert.equal(new Set(texts).size, texts.length, `${id}: two different questions`);
  }
});
