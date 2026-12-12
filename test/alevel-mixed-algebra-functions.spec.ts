import { test, expect } from './support/fixtures';
import { loadMixedPage, registerMixedStructureTests, roots, close, integral } from './support/mixed-page';

// Mixed problems: algebra and functions. Every key and slip is recomputed from the question's own functions and equations
// (root scans, sampling an inequality or an identity), not retyped from the page.
const FILE = 'mixed-algebra-functions.html';
const page = loadMixedPage(FILE);
const { expectKeysToBe, expectSlip, expectListKeys, expectSlipList, expectPairKeys, expectSlipPair, question } = page;

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: algebra and functions', count: 9, exampleQuestions: [1, 3, 4, 5, 8, 9], topicLines: 8 });

test('1: g(f(x)) = 5 with f = 3x - 2 and g = x^2 + 1 has solutions 0 and 4/3', () => {
  const f = (x: number) => 3 * x - 2;
  const g = (x: number) => x * x + 1;
  const found = roots((x) => g(f(x)) - 5, -3, 3);
  expect(found).toHaveLength(2);
  expectListKeys(1, found);
  // g applied first, then f: f(g(x)) = 3(x^2 + 1) - 2 = 5 has the solutions +-2/sqrt(3)
  const fOfG = roots((x) => f(g(x)) - 5, -3, 3);
  expectSlip(1, '2/sqrt(3)', fOfG, /f acts first/);
  expectSlip(1, '4/3', found[1], /positive and a negative/);
  expectSlip(1, '0', found[0], /positive and a negative/);
});

test('2: the inverse of f(x) = (2x + 1)/(x - 3) sends 5 to 16/3', () => {
  const f = (x: number) => (2 * x + 1) / (x - 3);
  const [x] = roots((t) => f(t) - 5, 3.0001, 100);
  expectKeysToBe(2, x);
  expect(question(2).answers).toContain('16/3');
  const expandedWrongly = roots((t) => (2 * t + 1) - (5 * t + 15), -50, 50)[0]; // 5(x - 3) expanded as 5x + 15
  expectSlip(2, '-14/3', expandedWrongly, /sign when you expand/);
  expectSlip(2, '11/2', f(5), /f\(5\)/);
});

test('3: |2x - 5| = x + 1 has solutions 4/3 and 6', () => {
  const found = roots((x) => Math.abs(2 * x - 5) - (x + 1), -10, 10);
  expect(found).toHaveLength(2);
  expectListKeys(3, found);
  expectSlip(3, '6', found[1], /two cases/);
  expectSlip(3, '4/3', found[0], /two cases/);
});

test('4: (5x - 1)/((x - 1)(x + 3)) = A/(x - 1) + B/(x + 3) has A = 1 and B = 4', () => {
  const whole = (x: number) => (5 * x - 1) / ((x - 1) * (x + 3));
  const A = (5 * 1 - 1) / (1 + 3); // the cover-up value: the numerator over the other bracket, at x = 1
  const B = (5 * -3 - 1) / (-3 - 1); // and at x = -3
  for (const x of [-4.5, -0.3, 0.4, 2.2, 7]) expect(close(whole(x), A / (x - 1) + B / (x + 3), 1e-9), `x = ${x}`).toBe(true);
  expectPairKeys(4, [A, B]);
  expectSlipPair(4, 'A=4,B=1;A=4, B=1;(4,1)'.split(';')[0], [B, A], /which number belongs to which fraction/);
  expectSlipPair(4, 'A=1,B=-4', [A, -B], /signs/);
});

test('5: |x - 3| < 2x holds exactly for x > 1', () => {
  const holds = (x: number) => Math.abs(x - 3) < 2 * x;
  const boundary = roots((x) => Math.abs(x - 3) - 2 * x, -10, 10);
  expect(boundary).toHaveLength(1);
  for (const key of question(5).answers) {
    const c = Number(/^x>(-?[\d.]+)$/.exec(key)?.[1] ?? /^(-?[\d.]+)<x$/.exec(key)?.[1]);
    expect(close(c, boundary[0], 1e-6), `key "${key}"`).toBe(true);
    for (const x of [-5, -1, 0, 0.5, 0.99, 1.01, 2, 10]) expect(x > c, `x = ${x} for "${key}"`).toBe(holds(x));
  }
  // the case x >= 3 gives x - 3 = 2x, so x = -3, which does not fit its case; keeping it gives x > -3
  const oneCase = roots((x) => x - 3 - 2 * x, -10, 10)[0];
  expect(oneCase < 3).toBe(true);
  const slip = question(5).wrongs.find((w) => w.values.includes('x>-3'))!;
  for (const key of slip.values) expect(close(Number(/^x>(-?[\d.]+)$/.exec(key)?.[1] ?? /^(-?[\d.]+)<x$/.exec(key)?.[1]), oneCase)).toBe(true);
  expect(slip.text).toMatch(/does not fit that case/);
});

test('6: p(x) = 2x^3 + kx^2 - 7x + 6 has the factor (x - 2) when k = -2', () => {
  const p = (x: number, k: number) => 2 * x ** 3 + k * x * x - 7 * x + 6;
  const [k] = roots((t) => p(2, t), -10, 10);
  expectKeysToBe(6, k);
  expectSlip(6, '2', -k, /signs when you rearrange/);
  expectSlip(6, '-1', roots((t) => p(-2, t), -10, 10)[0], /p\(-2\)/); // (x + 2) tested in place of (x - 2)
});

test('7: 3^(x+1) = 7^x at x = 1.30', () => {
  const [x] = roots((t) => 3 ** (t + 1) - 7 ** t, 0, 5);
  expectKeysToBe(7, x, 2);
  expectSlip(7, '1.18', 1 / (Math.log(7) - Math.log(3)), /\(x\+1\) ln\(3\)/); // ln(3^(x+1)) taken as x ln 3 + 1
  expectSlip(7, '0.361', Math.log(3) / (Math.log(7) + Math.log(3)), /sign when you collect/, 3);
  expectSlip(7, '0.565', Math.log(3) / Math.log(7), /lost the x ln\(3\) term/, 3);
});

test('8: the integral of (4x + 7)/((x + 1)(x + 2)) from 0 to 1 is ln 12', () => {
  const f = (x: number) => (4 * x + 7) / ((x + 1) * (x + 2));
  const value = integral(f, 0, 1);
  expect(value).toBeCloseTo(Math.log(12), 9);
  expectKeysToBe(8, value);
  // the partial fractions 3/(x + 1) + 1/(x + 2) equal the fraction everywhere it is defined
  for (const x of [-5, -1.5, 0.3, 2, 5.5]) expect(3 / (x + 1) + 1 / (x + 2)).toBeCloseTo(f(x), 12);
  const upperOnly = 3 * Math.log(2) + Math.log(3); // 3 ln(x + 1) + ln(x + 2) at x = 1, nothing taken away
  expectSlip(8, 'ln24', upperOnly, /upper limit only/);
  const leftOutTheThree = Math.log(2) + Math.log(3) - (Math.log(1) + Math.log(2)); // ln(x + 1) + ln(x + 2) from 0 to 1
  expectSlip(8, 'ln3', leftOutTheThree, /left out a number in front/);
});

test('9 (challenge): |x^2 - 4| = 3x has solutions 1 and 4, and the slips are the unchecked cases', () => {
  const found = roots((x) => Math.abs(x * x - 4) - 3 * x, -10, 10);
  expect(found).toHaveLength(2);
  expectListKeys(9, found);
  const caseOne = roots((x) => x * x - 4 - 3 * x, -10, 10);
  const caseTwo = roots((x) => x * x - 4 + 3 * x, -10, 10);
  expectSlipList(9, '-1 or 4', caseOne, /original equation/);
  expectSlipList(9, '-4 or 1', caseTwo, /original equation/);
  expectSlipList(9, '-4 or -1 or 1 or 4', [...caseOne, ...caseTwo], /do not satisfy/);
});
