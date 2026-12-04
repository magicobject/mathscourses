import { test, expect } from './support/fixtures';
import { loadMixedPage, registerMixedStructureTests } from './support/mixed-page';

// Mixed problems: proof and algebra. Every key and slip is recomputed here by checking the statement itself, number by number
// (a search for a counterexample, a count over every case, a polynomial evaluated, a sequence run), not retyped from the page.
const FILE = 'mixed-proof-algebra.html';
const { expectKeysToBe, expectSlip, question, source } = loadMixedPage(FILE);

registerMixedStructureTests({ file: FILE, heading: 'Mixed problems: proof and algebra', count: 8, exampleQuestions: [6], topicLines: 6, mcQuestions: [4] });

const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };

test('1: n^2 + n + 41 first fails to be prime at n = 40', () => {
  const counterexamples: number[] = [];
  for (let n = 1; n <= 60; n += 1) if (!isPrime(n * n + n + 41)) counterexamples.push(n);
  expectKeysToBe(1, counterexamples[0]);
  expectSlip(1, '41', counterexamples[1], /smaller one does too/); // a counterexample, but not the smallest
  expectSlip(1, '1681', counterexamples[0] ** 2 + counterexamples[0] + 41, /value of the expression/);
});

test('2: n^2 + 2 is a multiple of 3 for 20 of the integers 1 to 30', () => {
  const working = Array.from({ length: 30 }, (_, i) => i + 1).filter((n) => (n * n + 2) % 3 === 0);
  expectKeysToBe(2, working.length);
  expectSlip(2, '10', Array.from({ length: 30 }, (_, i) => i + 1).filter((n) => n % 3 === 0).length, /multiples of 3/);
  expect((3 * 3 + 2) % 3).not.toBe(0); // n = 3 is a value that fails
  expectSlip(2, '30', 30, /Test n=3/);
});

test('3: (2k + 1)^2 - 1 = 8m gives m = 15 when k = 5', () => {
  const value = (k: number) => (2 * k + 1) ** 2 - 1;
  for (let k = 1; k <= 50; k += 1) expect(value(k) % 8, `k = ${k}`).toBe(0);
  expectKeysToBe(3, value(5) / 8);
  expectSlip(3, '120', value(5), /value of \(2k\+1\)\^2-1/);
  expectSlip(3, '30', value(5) / 4, /divided by 4/);
});

test('4: the assumption for a proof by contradiction that there is no largest even integer is "there is a largest even integer"', () => {
  const q = question(4);
  const options = [...q.block.matchAll(/<li( data-correct| data-why="[^"]*")>([\s\S]*?)<\/li>/g)].map((m) => ({ correct: m[1].trim() === 'data-correct', text: m[2] }));
  const claim = 'there is no largest even integer';
  expect(q.plain).toContain(claim);
  const opposite = 'there is a largest even integer'; // the negation of the claim, written out
  expect(options.find((o) => o.correct)!.text).toContain(opposite);
  for (const o of options.filter((x) => !x.correct)) expect(o.text.includes(opposite), o.text).toBe(false);
  expect(source).toMatch(/N\+2/); // the solution finds a larger even number, N + 2
});

test('5: x^3 + 2x^2 - 5x + 1 divided by (x + 1) leaves remainder 7', () => {
  const coefficients = [1, 2, -5, 1];
  const syntheticRemainder = (root: number) => coefficients.reduce((carry, c) => carry * root + c, 0); // synthetic division by (x - root)
  expectKeysToBe(5, syntheticRemainder(-1));
  expectSlip(5, '-1', syntheticRemainder(1), /p\(1\)/);
});

test('6: x^2 + kx + 4 has no real roots exactly for -4 < k < 4', () => {
  const noRealRoots = (k: number) => k * k - 4 * 1 * 4 < 0;
  const ks = Array.from({ length: 201 }, (_, i) => -10 + i * 0.1 + 0.013);
  const between = (key: string, k: number) => {
    const m = /^(-?[\d.]+)<k<(-?[\d.]+)$/.exec(key)!;
    return k > Number(m[1]) && k < Number(m[2]);
  };
  for (const key of question(6).answers) for (const k of ks) expect(between(key, k), `k = ${k} for "${key}"`).toBe(noRealRoots(k));
  const outside = (key: string, k: number) => key.split(' or ').some((part) => { const m = /^k([<>])(-?[\d.]+)$/.exec(part)!; return m[1] === '>' ? k > Number(m[2]) : k < Number(m[2]); });
  const realRoots = (k: number) => k * k - 16 > 0;
  const outsideSlip = question(6).wrongs.find((w) => w.values.includes('k>4 or k<-4'))!;
  for (const key of outsideSlip.values) for (const k of ks) expect(outside(key, k), `k = ${k} for "${key}"`).toBe(realRoots(k));
  expect(outsideSlip.text).toMatch(/real roots/);
  const fourAcTaken = (k: number) => k * k - 4 * 1 * 1 < 0; // 4ac taken as 4
  const narrow = question(6).wrongs.find((w) => w.values.includes('-2<k<2'))!;
  for (const k of ks) expect(between(narrow.values[0], k), `k = ${k}`).toBe(fourAcTaken(k));
  expect(narrow.text).toMatch(/value of 4 a c/);
});

test('7: u1 = 1, u(n+1) = u(n) + 2n + 1 gives u10 = 100', () => {
  const u = [0, 1];
  for (let n = 1; n < 12; n += 1) u[n + 1] = u[n] + 2 * n + 1;
  expectKeysToBe(7, u[10]);
  expectSlip(7, '81', u[9], /u_9/);
  expectSlip(7, '121', u[11], /u_11/);
});

test('8 (challenge): n^3 - n is a multiple of 6 for every n from 1 to 100', () => {
  const all = Array.from({ length: 100 }, (_, i) => i + 1);
  expectKeysToBe(8, all.filter((n) => (n ** 3 - n) % 6 === 0).length);
  expectSlip(8, '50', all.filter((n) => n % 2 === 0).length, /Test an odd value of n/);
  expectSlip(8, '33', all.filter((n) => n % 3 === 0).length, /not a multiple of 3/);
});
