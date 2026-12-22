// The guided long-question practice paper (src/pages/courses/beyond/papers/guided-long-paper.html): four 20-mark
// questions in parts, answer any three. Every result the paper prints or asks for is worked out again HERE by a
// different route from the one the model answers use: exact fractions added term by term (BigInt), numerical
// integration, the roots of a cubic found numerically, and the sequence generated from its rule. The mark totals are
// checked too: each part's "[N marks]" equals its data-marks and its mark-scheme lines, and each question adds to 20.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAPERS } from '../src/book/beyond/papers.mjs';
import { questionGroupsOfPaper } from '../scripts/beyond-papers.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paperQuestions, paperSource, questionWith, plain, ROOT } from './support/beyond-papers.mjs';

const ID = 'guided-long-paper';
const paper = PAPERS.find((p) => p.id === ID);
const questions = paperQuestions(ID);
const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

// ---------- exact fractions ----------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const frac = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; };
const add = (x, y) => frac(x.n * y.d + y.n * x.d, x.d * y.d);
const sub = (x, y) => frac(x.n * y.d - y.n * x.d, x.d * y.d);
const mul = (x, y) => frac(x.n * y.n, x.d * y.d);
const eq = (x, y) => x.n === y.n && x.d === y.d;
const less = (x, y) => x.n * y.d < y.n * x.d;
const sumTo = (n, term) => range(1, n).reduce((total, r) => add(total, term(BigInt(r))), frac(0));

// ---------- numerical integration (composite Simpson, 2000 strips) ----------
const simpson = (f, a, b, strips = 2000) => {
  const h = (b - a) / strips;
  let total = f(a) + f(b);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * f(a + i * h);
  return (total * h) / 3;
};
const close = (x, y, tolerance = 1e-9) => assert.ok(Math.abs(x - y) < tolerance, `${x} should be ${y}`);

// ---------- the roots of a cubic, found numerically (Durand-Kerner), as complex numbers [re, im] ----------
const cmul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
const csub = ([a, b], [c, d]) => [a - c, b - d];
const cdiv = ([a, b], [c, d]) => { const m = c * c + d * d; return [(a * c + b * d) / m, (b * c - a * d) / m]; };
const cubicRoots = (coefficients) => { // monic: x^3 + p x^2 + q x + r, coefficients [1, p, q, r]
  const value = (z) => coefficients.reduce((acc, c) => [cmul(acc, z)[0] + c, cmul(acc, z)[1]], [0, 0]);
  let roots = [[0.4, 0.9], [-0.65, 0.72], [0.9, -0.3]];
  for (let step = 0; step < 500; step += 1) {
    roots = roots.map((z, i) => csub(z, cdiv(value(z), roots.reduce((acc, w, j) => (i === j ? acc : cmul(acc, csub(z, w))), [1, 0]))));
  }
  return roots;
};
const expandFromRoots = (roots) => { // the monic cubic with these roots, as [1, p, q, r] (real parts; imaginary parts checked small)
  let poly = [[1, 0]];
  for (const root of roots) {
    const next = Array.from({ length: poly.length + 1 }, () => [0, 0]);
    poly.forEach((c, i) => { next[i] = [next[i][0] + c[0], next[i][1] + c[1]]; const t = cmul(c, root); next[i + 1] = [next[i + 1][0] - t[0], next[i + 1][1] - t[1]]; });
    poly = next;
  }
  for (const c of poly) assert.ok(Math.abs(c[1]) < 1e-9, 'the coefficients are real');
  return poly.map((c) => c[0]);
};
const realRootCount = (roots) => roots.filter(([, im]) => Math.abs(im) < 1e-7).length;

// ---------- the sequence of question 4, from its rule ----------
const sequence = (count) => { const u = [0n, 1n]; while (u.length < count) u.push(u.at(-1) + 2n * u.at(-2)); return u; };

// ---------- the structure and the marks ----------

test('the registry entry matches the source: 4 questions of 20 marks in 16 parts, answer any 3, 90 minutes, guided, long', () => {
  assert.equal(paper.kind, 'guided');
  assert.equal(paper.style, 'long');
  assert.deepEqual(paper.choose, { answer: 3, from: 4 });
  assert.equal(paper.questions, questions.length);
  assert.equal(paper.minutes, 90);
  const groups = questionGroupsOfPaper(paperSource(ID));
  assert.equal(groups.length, 4);
  for (const group of groups) {
    assert.equal(group.marks, 20, `${group.heading} adds to 20`);
    assert.equal(group.stated, 20, `${group.heading} says 20 marks`);
    assert.ok(group.parts >= 3 && group.parts <= 5, `${group.heading} has 3 to 5 parts`);
  }
  assert.equal(groups.reduce((total, g) => total + g.marks, 0), 80);
  assert.equal(paper.minutes / paper.choose.answer, 30, 'the time is 30 minutes for each question answered');
});

test('every part says its marks, and they equal its data-marks and its mark-scheme lines; the parts run (i), (ii), ... in each question', () => {
  const labels = [];
  for (const q of questions) {
    const stated = Number(/\[(\d+) marks\]/.exec(q.text)?.[1]);
    assert.equal(stated, q.marks, `"${q.text.slice(0, 40)}" states its marks`);
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q.solution)[1];
    const lines = [...scheme.matchAll(/<li><b>([MABC])1<\/b>/g)];
    assert.equal(lines.length, q.marks, 'each mark-scheme line is one M1, A1, B1 or C1');
    labels.push(/^\((i{1,3}|iv|v)\)/.exec(q.text)?.[1]);
  }
  assert.deepEqual(labels, ['i', 'ii', 'iii', 'iv', 'i', 'ii', 'iii', 'iv', 'i', 'ii', 'iii', 'iv', 'i', 'ii', 'iii', 'iv']);
});

test('every whole-question summary states its part marks, and they are the marks of its parts, adding to 20', () => {
  const groups = paperSource(ID).split(/(?=<h3[\s>])/).filter((chunk) => chunk.startsWith('<h3'));
  for (const chunk of groups) {
    const parts = [...chunk.matchAll(/data-marks="(\d+)"/g)].map((m) => Number(m[1]));
    const summary = plain(/<b>The whole question\.<\/b>([\s\S]*?)<\/p>/.exec(chunk)[1]);
    const listed = [...summary.matchAll(/\((?:i{1,3}|iv|v)\) (\d+)/g)].map((m) => Number(m[1]));
    assert.deepEqual(listed, parts);
    assert.match(summary, /a total of 20/);
    const minutes = /about ([\d, and]+) minutes/.exec(summary)[1].split(/,\s*|\s+and\s+/).map(Number);
    assert.equal(minutes.length, parts.length);
    assert.equal(minutes.reduce((a, b) => a + b, 0), 30, 'the time budget adds to 30 minutes');
  }
});

// ---------- question 1: a sum that cancels ----------

test('Q1 (i): 1/((2r-1)(2r+1)) - 1/((2r+1)(2r+3)) = 4/((2r-1)(2r+1)(2r+3)) for r = 1 to 200', () => {
  const D = (r) => (2n * r - 1n) * (2n * r + 1n) * (2n * r + 3n);
  for (const r of range(1, 200).map(BigInt)) assert.ok(eq(sub(frac(1n, (2n * r - 1n) * (2n * r + 1n)), frac(1n, (2n * r + 1n) * (2n * r + 3n))), frac(4n, D(r))));
  assert.ok(eq(sub(frac(1, 3), frac(1, 15)), frac(4, 15)), 'the check at r = 1 in "The way in"');
  assert.ok(eq(frac(4, 1 * 3 * 5), frac(4, 15)));
});

const D = (r) => (2n * r - 1n) * (2n * r + 1n) * (2n * r + 3n);
const S = (n) => sumTo(n, (r) => frac(1n, D(r)));
const T = (n) => sumTo(n, (r) => frac(2n * r + 5n, D(r)));

test('Q1 (ii): S_n, added term by term, is 1/12 - 1/(4(2n+1)(2n+3)) = n(n+2)/(3(2n+1)(2n+3)) for n = 1 to 80', () => {
  assert.match(questionWith(questions, 'as a single fraction').text, /S_n=frac\(1, 12\)-frac\(1, 4\(2n\+1\)\(2n\+3\)\)/);
  for (const k of range(1, 80)) {
    const n = BigInt(k);
    assert.ok(eq(S(k), sub(frac(1, 12), frac(1n, 4n * (2n * n + 1n) * (2n * n + 3n)))));
    assert.ok(eq(S(k), frac(n * (n + 2n), 3n * (2n * n + 1n) * (2n * n + 3n))));
    assert.equal((2n * n + 1n) * (2n * n + 3n) - 3n, 4n * n * n + 8n * n, 'the numerator over 12(2n+1)(2n+3)');
  }
  assert.ok(eq(S(1), frac(1, 15)));
  assert.ok(eq(frac(1 * 3, 3 * 3 * 5), frac(1, 15)));
  // The slip named in the trap: without the quarter, n = 1 gives 4/15.
  assert.ok(eq(sub(frac(1, 3), frac(1, 15)), frac(4, 15)));
});

test('Q1 (iii): the limit is 1/12, and the least n with 1/12 - S_n < 1/10000 is 25 (searched with exact sums); the slips give 24 and 50', () => {
  close(Number(S(3000).n) / Number(S(3000).d), 1 / 12, 1e-7);
  const least = range(1, 200).find((n) => less(sub(frac(1, 12), S(n)), frac(1, 10000)));
  assert.equal(least, 25);
  assert.equal(49 * 51, 2499);
  assert.equal(51 * 53, 2703);
  assert.ok(!less(sub(frac(1, 12), S(24)), frac(1, 10000)), 'n = 24 misses');
  // Slips: the 4 dropped, (2n+1)(2n+3) > 10000, gives 50; the root of 4n^2 + 8n - 2497 = 0 (about 24.005) rounded down gives 24.
  assert.equal(range(1, 200).find((n) => (2 * n + 1) * (2 * n + 3) > 10000), 50);
  const root = (-8 + Math.sqrt(64 + 16 * 2497)) / 8;
  assert.ok(root > 24.004 && root < 24.006);
  assert.equal(Math.floor(root), 24);
  assert.equal(range(1, 200).find((n) => 4 * n * n + 8 * n - 2497 > 0), 25);
  const finalLine = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(questionWith(questions, 'within').solution)[1].split('<li>').at(-1);
  assert.match(finalLine, /n=25/);
});

test('Q1 (iv): T_n, added term by term, is 2/3 - (n+2)/((2n+1)(2n+3)); the split and the partial fractions are right; the limit is 2/3', () => {
  for (const k of range(1, 80)) {
    const n = BigInt(k);
    assert.ok(eq(T(k), sub(frac(2, 3), frac(n + 2n, (2n * n + 1n) * (2n * n + 3n)))));
    assert.ok(eq(sumTo(k, (r) => frac(1n, (2n * r + 1n) * (2n * r + 3n))), sub(frac(1, 6), frac(1n, 2n * (2n * n + 3n)))), 'U_n = 1/6 - 1/(2(2n+3))');
    assert.ok(eq(mul(frac(6), S(k)), sub(frac(1, 2), frac(3n, 2n * (2n * n + 1n) * (2n * n + 3n)))), '6 S_n');
  }
  assert.ok(eq(T(1), frac(7, 15)));
  assert.ok(eq(sub(frac(2, 3), frac(3, 15)), frac(7, 15)));
  assert.ok(eq(sumTo(1, (r) => frac(1n, (2n * r + 1n) * (2n * r + 3n))), frac(1, 15)), 'U_1 = 1/15, the check in the trap');
  for (const r of range(1, 100).map(BigInt)) {
    const term = frac(2n * r + 5n, D(r));
    assert.ok(eq(term, add(frac(1n, (2n * r + 1n) * (2n * r + 3n)), frac(6n, D(r)))));
    assert.ok(eq(term, add(sub(frac(3n, 4n * (2n * r - 1n)), frac(1n, 2n * r + 1n)), frac(1n, 4n * (2n * r + 3n)))), 'the partial fractions in the trap');
  }
  close(Number(T(3000).n) / Number(T(3000).d), 2 / 3, 1e-3);
});

test('Q1 is not the course\'s own sum: the new term appears on none of the pages that teach it', () => {
  for (const page of ['beyond/step-sums-telescoping', 'beyond/step-approach-structure', 'further-pure/method-of-differences']) {
    const html = readFileSync(join(ROOT, 'src', 'pages', 'courses', `${page}.html`), 'utf8').replace(/\s/g, '');
    for (const data of ['(2r-1)(2r+1)(2r+3)', '(2n+1)(2n+3)', '2r+5']) assert.ok(!html.includes(data), `${page} has ${data}`);
  }
});

// ---------- question 2: an integral that reduces ----------

const HALF_PI = Math.PI / 2;
const I = (n) => simpson((x) => x ** n * Math.cos(x), 0, HALF_PI);

test('Q2 (i) and (iii): I_0 to I_4, integrated numerically, are 1, pi/2 - 1, pi^2/4 - 2, pi^3/8 - 3pi + 6 and pi^4/16 - 3pi^2 + 24', () => {
  const pi = Math.PI;
  close(I(0), 1);
  close(I(1), pi / 2 - 1);
  close(I(2), pi ** 2 / 4 - 2);
  close(I(3), pi ** 3 / 8 - 3 * pi + 6);
  close(I(4), pi ** 4 / 16 - 3 * pi ** 2 + 24);
  assert.ok(I(2) > 0 && pi ** 2 / 4 > 2, 'the check in (iii)');
  const finalLine = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(questionWith(questions, 'exactly, and check').solution)[1];
  for (const form of ['I_2=frac(pi^2, 4)-2', 'I_3=frac(pi^3, 8)-3pi+6', 'I_4=frac(pi^4, 16)-3pi^2+24']) assert.ok(finalLine.includes(form), form);
});

test('Q2 (ii): I_n = (pi/2)^n - n(n-1) I_(n-2) for n = 2 to 8, with each side integrated numerically; the sign slip fails the check in the trap', () => {
  for (const n of range(2, 8)) close(I(n), HALF_PI ** n - n * (n - 1) * I(n - 2), 1e-8);
  const slip = Math.PI ** 2 / 4 + 2;
  assert.ok(slip > 4 && Math.PI ** 3 / 24 < 1.3 && Math.PI ** 3 / 24 > 1.29, 'the slip is more than 4, but I_2 < pi^3/24, about 1.3');
  close(simpson((x) => x * x, 0, HALF_PI), Math.PI ** 3 / 24);
});

test('Q2 (iv): the reflected integral equals I_n, and the integral of (pi - 2x)^3 sin x is pi^3 - 24pi + 48 (the slip 2 I_3 is not)', () => {
  for (const n of range(0, 6)) close(simpson((x) => (HALF_PI - x) ** n * Math.sin(x), 0, HALF_PI), I(n));
  const value = simpson((x) => (Math.PI - 2 * x) ** 3 * Math.sin(x), 0, HALF_PI);
  close(value, Math.PI ** 3 - 24 * Math.PI + 48);
  close(value, 8 * I(3));
  assert.ok(Math.abs(2 * I(3) - value) > 1);
  assert.match(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(questionWith(questions, 'Use the substitution').solution)[1].split('<li>').at(-1), /pi\^3-24pi\+48/);
});

// ---------- question 3: the roots of a cubic ----------

test('Q3 (i) and (ii): the sums of squares, and the cubic with the squared roots, hold for cubics with known roots (real and not)', () => {
  // Roots chosen first; a, b and c worked out from them by expanding (x - alpha)(x - beta)(x - gamma).
  const cases = [[[1, 0], [2, 0], [3, 0]], [[-2, 0], [0.5, 0], [4, 0]], [[1, 2], [1, -2], [-3, 0]], [[0.3, 0], [-1.5, 0.7], [-1.5, -0.7]]];
  for (const roots of cases) {
    const [, p, q, r] = expandFromRoots(roots);
    const [a, b, c] = [-p, q, -r];
    const squares = roots.map((z) => cmul(z, z));
    const [, P, Q, R] = expandFromRoots(squares);
    close(-P, a * a - 2 * b, 1e-9);
    close(Q, b * b - 2 * a * c, 1e-9);
    close(-R, c * c, 1e-9);
  }
});

test('Q3 (iii): for x^3 - 2x^2 + 3x - 5, the roots found numerically give x^3 + 2x^2 - 11x - 25, a sum of fourth powers of 26, and one real root', () => {
  const roots = cubicRoots([1, -2, 3, -5]);
  const [one, p, q, r] = expandFromRoots(roots.map((z) => cmul(z, z)));
  assert.equal(one, 1);
  close(p, 2, 1e-8);
  close(q, -11, 1e-8);
  close(r, -25, 1e-8);
  const fourth = roots.map((z) => cmul(cmul(z, z), cmul(z, z))).reduce((acc, z) => [acc[0] + z[0], acc[1] + z[1]], [0, 0]);
  close(fourth[0], 26, 1e-8);
  close(roots.map((z) => cmul(z, z)[0]).reduce((x, y) => x + y, 0), -2, 1e-8);
  assert.equal(realRootCount(roots), 1);
  assert.ok(16 - 36 < 0, 'the derivative 3x^2 - 4x + 3 has a negative discriminant, agreeing');
});

test('Q3 (iv): a^2 >= 3b for real roots (equality only when they are equal), and x^3 - 6x^2 + 13x - k has one real root for every k tried', () => {
  for (const [x, y, z] of [[1, 2, 3], [-4, 0.5, 7], [2, 2, 2], [0, 0, -1], [5, 5, -3]]) {
    const a = x + y + z;
    const b = x * y + y * z + z * x;
    assert.ok(a * a >= 3 * b - 1e-12);
    assert.equal(Math.abs(a * a - 3 * b) < 1e-12, x === y && y === z);
    close((x - y) ** 2 + (y - z) ** 2 + (z - x) ** 2, 2 * (x * x + y * y + z * z) - 2 * b, 1e-9);
  }
  assert.ok(6 * 6 < 3 * 13);
  assert.equal(6 * 6 - 2 * 13, 10, 'the test of part (iii) gives 10, which is positive, as the trap says');
  for (const k of range(-40, 40).map((v) => v / 2)) assert.equal(realRootCount(cubicRoots([1, -6, 13, -k])), 1, `k = ${k}`);
  assert.ok(144 - 4 * 3 * 13 < 0, 'the derivative 3x^2 - 12x + 13 has a negative discriminant, agreeing');
});

// ---------- question 4: a sequence and its ratios ----------

test('Q4 (i): the rule gives u_n = (2^n - (-1)^n)/3 for n = 0 to 60; the roots of lambda^2 = lambda + 2 are 2 and -1; the sign slip fails at u_2', () => {
  const u = sequence(61);
  u.forEach((value, n) => assert.equal(value * 3n, 2n ** BigInt(n) - (-1n) ** BigInt(n)));
  assert.deepEqual(range(-10, 10).filter((l) => l * l === l + 2), [-1, 2]);
  assert.equal((1 - (-2) ** 2) / 3, -1, 'the formula from the wrong roots gives u_2 = -1');
  assert.equal(u[2], 1n);
});

test('Q4 (ii): u_(n+1) - 2u_n = (-1)^n for n = 0 to 60, and u_n is odd for n >= 1 but u_0 is even', () => {
  const u = sequence(62);
  for (const n of range(0, 60)) assert.equal(u[n + 1] - 2n * u[n], (-1n) ** BigInt(n));
  for (const n of range(1, 61)) assert.equal(u[n] % 2n, 1n);
  assert.equal(u[0] % 2n, 0n);
});

test('Q4 (iii): v_(n+1) = 1 + 2/v_n, the fixed values are 2 and -1, and v_n - 2 = (-1)^n / u_n, all exactly for n = 1 to 40', () => {
  const u = sequence(43);
  const v = (n) => frac(u[n + 1], u[n]);
  for (const n of range(1, 40)) {
    assert.ok(u[n] > 0n);
    assert.ok(eq(v(n + 1), add(frac(1), mul(frac(2), frac(v(n).d, v(n).n)))));
    assert.ok(eq(sub(v(n), frac(2)), frac((-1n) ** BigInt(n), u[n])));
  }
  assert.deepEqual(range(-10, 10).filter((l) => l !== 0 && l * l === l + 2), [-1, 2]);
});

test('Q4 (iv): v_n is above 2 for even n and below for odd n, and the least n with |v_n - 2| < 1/1000 is 12 (searched exactly); the slips give 11 and 10', () => {
  const u = sequence(40);
  for (const n of range(1, 38)) assert.equal(u[n + 1] > 2n * u[n], n % 2 === 0);
  // |u_(n+1)/u_n - 2| < 1/1000  exactly when  1000 |u_(n+1) - 2u_n| < u_n.
  const abs = (x) => (x < 0n ? -x : x);
  const least = range(1, 38).find((n) => 1000n * abs(u[n + 1] - 2n * u[n]) < u[n]);
  assert.equal(least, 12);
  assert.deepEqual(u.slice(1, 13).map(Number), [1, 1, 3, 5, 11, 21, 43, 85, 171, 341, 683, 1365]);
  assert.equal(Number(u[11]), 683);
  assert.equal(Number(u[12]), 1365);
  assert.equal((4096 - 1) / 3, 1365);
  // Slips: the last position below 1000, and 2^n > 1000 with the 3 forgotten.
  assert.equal(Math.max(...range(1, 38).filter((n) => u[n] < 1000n)), 11);
  assert.equal(range(1, 30).find((n) => 2 ** n > 1000), 10);
  assert.match(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(questionWith(questions, 'more than 2 when').solution)[1], /n=12/);
});
