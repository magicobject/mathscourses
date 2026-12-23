import { test, expect } from './support/fixtures';
import { loadMixedPage, registerMixedStructureTests, root, roots, derivative } from './support/mixed-page';

// Mixed problems: sequences and series. Every key and slip is recomputed from the question's own sequence or series
// (term-by-term sums, a loop over n, a root search), not retyped from the page.
const FILE = 'mixed-sequences-series.html';
const { expectKeysToBe, expectSlip, expectListKeys } = loadMixedPage(FILE);

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: sequences and series', count: 9, exampleQuestions: [2], topicLines: 7, pushQuestions: [9] });

/** The sum of the first n terms of the arithmetic sequence a, a + d, ... added term by term. */
const arithmeticSum = (a: number, d: number, n: number) => { let total = 0; for (let k = 0; k < n; k += 1) total += a + k * d; return total; };

test('1: u3 = 11 and S10 = 235 give d = 5', () => {
  const firstTerm = (d: number) => 11 - 2 * d; // from u3 = a + 2d = 11
  const d = root((x) => arithmeticSum(firstTerm(x), x, 10) - 235, -20, 20);
  expectKeysToBe(1, d);
  expectSlip(1, '1', firstTerm(d), /first term/);
});

test('2: u2 = 2 and S-infinity = 9 give r = 1/3 or 2/3', () => {
  const gap = (r: number) => 2 / r / (1 - r) - 9; // a = 2/r from u2 = a r, then a/(1 - r) = 9
  const found = roots(gap, 0.01, 0.99);
  expect(found).toHaveLength(2);
  expectListKeys(2, found);
  expectSlip(2, '7/9', 1 - 2 / 9, /takes 2 as the first term/); // a = 2 in place of a r = 2: 2/(1 - r) = 9
  expectSlip(2, '1/3', found[0], /two solutions/);
  expectSlip(2, '2/3', found[1], /two solutions/);
});

test('3: the coefficient of x^2 in (1 + kx)^5 is 90 for k = 3', () => {
  const coefficientOfXSquared = (k: number) => { // multiplied out one bracket at a time
    let poly = [1];
    for (let i = 0; i < 5; i += 1) poly = Array.from({ length: poly.length + 1 }, (_, j) => (poly[j] ?? 0) + k * (poly[j - 1] ?? 0));
    return poly[2];
  };
  const k = root((x) => coefficientOfXSquared(x) - 90, 0, 10);
  expectKeysToBe(3, k);
  expectSlip(3, '9', k * k, /k\^2|k squared|square root/);
});

test('4: the first three terms of (1 + 2x)^(-1/2) at x = 0.02 give 0.9806', () => {
  const f = (x: number) => (1 + 2 * x) ** -0.5;
  const c1 = derivative(f, 0, 1e-4);
  const c2 = (f(2e-3) - 2 * f(0) + f(-2e-3)) / (2e-3 ** 2) / 2; // f''(0)/2 by a central second difference
  expect(c1).toBeCloseTo(-1, 3);
  expect(c2).toBeCloseTo(1.5, 2);
  const estimate = 1 + c1 * 0.02 + c2 * 0.02 ** 2;
  expectKeysToBe(4, estimate, 4);
  expect(Math.abs(estimate - 1 / Math.sqrt(1.04))).toBeLessThan(1e-4); // it really does estimate the value asked for
  expectSlip(4, '0.9802', 1 + c1 * 0.02 + (c2 / 4) * 0.02 ** 2, /\(2x\)\^2[\s\S]*squared as well/); // (2x)^2 taken as 2x^2: coefficient 3/8, not 3/2
  expectSlip(4, '1.0206', 1 - c1 * 0.02 + c2 * 0.02 ** 2, /sign of the second term/, 4);
  expectSlip(4, '0.98', 1 + c1 * 0.02, /two terms/, 2);
});

test('5: 4 + 7 + 10 + ... has sum 175 at n = 10, and the other root of the quadratic is -35/3', () => {
  let n = 1;
  while (arithmeticSum(4, 3, n) < 175) n += 1;
  expect(arithmeticSum(4, 3, n)).toBe(175);
  expectKeysToBe(5, n);
  const quadratic = (x: number) => x * (3 * x + 5) / 2 - 175; // S_n written as a formula, to meet the other root
  expect(quadratic(n)).toBeCloseTo(0, 9);
  expectSlip(5, '-35/3', roots(quadratic, -50, 0)[0], /positive whole number/, undefined);
});

test('6: u(n+1) = 0.5 u(n) + 6 from u1 = 2 settles at 12', () => {
  let u = 2;
  const terms = [u];
  for (let k = 0; k < 200; k += 1) { u = 0.5 * u + 6; terms.push(u); }
  expectKeysToBe(6, terms[200]);
  expectSlip(6, '7', terms[1], /second term/);
});

test('7: 500 x 1.04^n first exceeds 1000 at n = 18', () => {
  let n = 0;
  while (500 * 1.04 ** n <= 1000) n += 1;
  expectKeysToBe(7, n);
  let simpleYears = 0;
  while (500 * (1 + 0.04 * simpleYears) <= 1000) simpleYears += 1;
  expectSlip(7, '25', [simpleYears - 1, simpleYears], /simple interest/); // 500 + 20n: equal to 1000 at 25, more than 1000 at 26
  expectSlip(7, '17', n - 1, /Round up/);
  expect(500 * 1.04 ** (n - 1)).toBeLessThan(1000);
  expectSlip(7, '17.67', Math.log(2) / Math.log(1.04), /whole number/, 2);
});

test('8 (challenge): S(n) = 2^(n+1) - n - 2 has tenth term 1023', () => {
  const S = (n: number) => 2 ** (n + 1) - n - 2;
  expectKeysToBe(8, S(10) - S(9));
  expect(S(1)).toBe(1); // the first term is 1, as 2^1 - 1 says
  expectSlip(8, '2036', S(10), /sum of the first ten/);
  expectSlip(8, '1024', S(10) - (2 ** 10 - 10 - 2), /Put n-1 in place of n in every part/);
});

test('9 (push it): the sum of 2^k times nCk first passes one million at n = 13', () => {
  /** Row n of Pascal's triangle, built by adding. */
  const row = (n: number) => { let r = [1]; for (let i = 0; i < n; i += 1) r = [1, ...r.slice(1).map((v, k) => v + r[k]), 1]; return r; };
  const weighted = (n: number) => row(n).reduce((total, c, k) => total + c * 2 ** k, 0);
  let n = 1;
  while (weighted(n) <= 1e6) n += 1;
  expectKeysToBe(9, n);
  expect(weighted(n - 1)).toBe(531441); // the value the message for 12 quotes
  expect(weighted(n)).toBe(1594323);
  expectSlip(9, '12', n - 1, /less than one million/);
  let plain = 1; // the sum without the powers of 2
  while (row(plain).reduce((a, b) => a + b, 0) <= 1e6) plain += 1;
  expectSlip(9, '20', plain, /without the powers of 2/);
  expectSlip(9, '12.6', Math.log(1e6) / Math.log(3), /whole number/, 2);
});
