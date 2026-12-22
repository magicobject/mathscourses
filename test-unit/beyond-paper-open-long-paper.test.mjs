// The long-question paper in exam conditions (src/pages/courses/beyond/papers/open-long-paper.html): six written
// questions of 20 marks. Every result the worked solutions reach is worked out again HERE by a different route (exact
// fractions with BigInt, numerical integration, searching a fine grid, listing the outcomes of a match), and every mark
// scheme is checked to add up to 20, part by part, with its last line naming the final answer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paperQuestions, questionWith } from './support/beyond-papers.mjs';

const questions = paperQuestions('open-long-paper');

// ---------- exact fractions ----------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const frac = (n, d = 1n) => {
  n = BigInt(n); d = BigInt(d);
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const add = (x, y) => frac(x.n * y.d + y.n * x.d, x.d * y.d);
const sub = (x, y) => frac(x.n * y.d - y.n * x.d, x.d * y.d);
const mul = (x, y) => frac(x.n * y.n, x.d * y.d);
const div = (x, y) => frac(x.n * y.d, x.d * y.n);
const same = (x, y) => x.n === y.n && x.d === y.d;
const str = (x) => `${x.n}/${x.d}`;

// ---------- numbers ----------
const close = (actual, expected, tolerance = 1e-9) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} is not ${expected}`);
/** Simpson's rule with an even number of strips. */
function integrate(fn, lo, hi, strips = 20000) {
  const h = (hi - lo) / strips;
  let total = fn(lo) + fn(hi);
  for (let i = 1; i < strips; i += 1) total += (i % 2 ? 4 : 2) * fn(lo + i * h);
  return (total * h) / 3;
}

test('every question has 20 marks: data-marks, 20 mark-scheme lines whose marks add to 20, and parts that add to 20', () => {
  assert.equal(questions.length, 6);
  for (const [i, q] of questions.entries()) {
    assert.equal(q.marks, 20, `question ${i + 1}: data-marks`);
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q.block)[1];
    const lines = [...scheme.matchAll(/<li><b>([MAB])(\d)<\/b> \(([iv]+)\)/g)];
    assert.equal((scheme.match(/<li>/g) ?? []).length, 20, `question ${i + 1}: 20 lines`);
    assert.equal(lines.length, 20, `question ${i + 1}: every line starts with M1, A1 or B1 and names its part`);
    assert.equal(lines.reduce((n, m) => n + Number(m[2]), 0), 20, `question ${i + 1}: the marks add to 20`);
    // The marks each part says it is worth, "[5 marks]", match its lines in the scheme.
    const stated = Object.fromEntries([...q.block.matchAll(/<b>\(([iv]+)\)<\/b> \[(\d+) marks?\]/g)].map((m) => [m[1], Number(m[2])]));
    const counted = {};
    for (const m of lines) counted[m[3]] = (counted[m[3]] ?? 0) + Number(m[2]);
    assert.deepEqual(counted, stated, `question ${i + 1}: marks per part`);
    // An A mark never comes before the first M mark of its part.
    for (const part of Object.keys(stated)) {
      const kinds = lines.filter((m) => m[3] === part).map((m) => m[1]);
      const firstA = kinds.indexOf('A');
      if (firstA !== -1 && kinds.includes('M')) assert.ok(kinds.indexOf('M') < firstA, `question ${i + 1} (${part}): an A mark before its M mark`);
    }
  }
  assert.equal(questions.reduce((n, q) => n + q.marks, 0), 120);
});

const lastSchemeLine = (q) => [.../<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(q.block)[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].at(-1)[1];

test('question 1: the roots are cos 2pi/9, cos 4pi/9, cos 8pi/9; secant sums 6 and 36; cosine squares 3/2', () => {
  const q = questionWith(questions, 'f(x)=8x^3-6x+1');
  const f = (x) => 8 * x ** 3 - 6 * x + 1;
  const roots = [2, 4, 8].map((k) => Math.cos((k * Math.PI) / 9));
  for (const r of roots) close(f(r), 0);
  // No other roots: f changes sign exactly three times on a fine grid of [-2, 2] (every real root has |x| < 1 here).
  let changes = 0;
  for (let i = 0; i < 40000; i += 1) if (Math.sign(f(-2 + i * 1e-4)) !== Math.sign(f(-2 + (i + 1) * 1e-4))) changes += 1;
  assert.equal(changes, 3);
  // Part (i)'s angles: 3phi in [0, 3pi] with cos 3phi = -1/2.
  // Find where cos 3phi + 1/2 changes sign for phi from 0 to pi, and name each place in ninths of pi.
  const angles = [];
  const steps = 90000;
  for (let i = 0; i < steps; i += 1) {
    const [t0, t1] = [(i * Math.PI) / steps, ((i + 1) * Math.PI) / steps];
    if (Math.sign(Math.cos(3 * t0) + 0.5) !== Math.sign(Math.cos(3 * t1) + 0.5)) angles.push((t0 * 9) / Math.PI);
  }
  assert.equal(angles.length, 3);
  angles.forEach((ninths, i) => close(ninths, [2, 4, 8][i], 1e-3));
  // (ii) Vieta, exactly, from the coefficients 8, 0, -6, 1.
  const [e1, e2, e3] = [frac(0, 8), frac(-6, 8), frac(-1, 8)];
  close(roots[0] + roots[1] + roots[2], 0);
  close(roots[0] * roots[1] + roots[1] * roots[2] + roots[2] * roots[0], -0.75);
  close(roots[0] * roots[1] * roots[2], -0.125);
  // (iii) and (iv), exactly, then by decimals.
  const secSum = div(e2, e3);
  assert.equal(str(secSum), '6/1');
  const secSquares = sub(mul(secSum, secSum), mul(frac(2), div(e1, e3)));
  assert.equal(str(secSquares), '36/1');
  close(roots.reduce((s, r) => s + 1 / r, 0), 6);
  close(roots.reduce((s, r) => s + 1 / r ** 2, 0), 36, 1e-8);
  // (v) 2x^2 - 1 sends each root to another root, and the three images are the roots again.
  const images = roots.map((r) => 2 * r ** 2 - 1);
  for (const v of images) close(f(v), 0);
  assert.deepEqual(images.map((v) => roots.findIndex((r) => Math.abs(r - v) < 1e-9)).sort(), [0, 1, 2]);
  const squares = sub(mul(e1, e1), mul(frac(2), e2));
  assert.equal(str(squares), '3/2');
  close(roots.reduce((s, r) => s + r ** 2, 0), 1.5);
  assert.match(lastSchemeLine(q), /\{m:frac\(3, 2\)\}/);
});

test('question 2: the gap-three sum, the recurrence 3, 7, 43, 1807 and the sums 451/903 and 1/(k - 1)', () => {
  const q = questionWith(questions, 'sums whose terms cancel');
  // (i) the closed form equals the sum, exactly, for n = 1 to 60; the limit is 11/18.
  let running = frac(0);
  for (let n = 1n; n <= 60n; n += 1n) {
    running = add(running, frac(1n, n * (n + 3n)));
    const tail = add(add(frac(1n, n + 1n), frac(1n, n + 2n)), frac(1n, n + 3n));
    assert.ok(same(running, sub(frac(11n, 18n), mul(frac(1n, 3n), tail))), `n = ${n}`);
  }
  let partial = 0;
  for (let r = 1; r <= 1e6; r += 1) partial += 1 / (r * (r + 3));
  close(partial, 11 / 18, 1e-5);
  // (ii)-(iii) the identities, exactly, for several starting values k > 1.
  for (const k of [frac(3), frac(2), frac(3, 2), frac(11, 7)]) {
    let u = k;
    let sum = frac(0);
    for (let r = 1; r <= 5; r += 1) {
      const next = add(sub(mul(u, u), u), frac(1));
      assert.ok(same(sub(next, u), mul(sub(u, frac(1)), sub(u, frac(1)))));
      assert.ok(same(sub(next, frac(1)), mul(u, sub(u, frac(1)))));
      assert.ok(same(div(frac(1), u), sub(div(frac(1), sub(u, frac(1))), div(frac(1), sub(next, frac(1))))));
      assert.ok(next.n * u.d >= u.n * next.d, 'never decreases');
      sum = add(sum, div(frac(1), u));
      assert.ok(same(sum, sub(div(frac(1), sub(k, frac(1))), div(frac(1), sub(next, frac(1))))), `the sum to N = ${r}`);
      u = next;
    }
  }
  // (iv)
  const terms = [3n];
  for (let i = 0; i < 3; i += 1) terms.push(terms.at(-1) ** 2n - terms.at(-1) + 1n);
  assert.deepEqual(terms, [3n, 7n, 43n, 1807n]);
  const direct = add(add(frac(1, 3), frac(1, 7)), frac(1, 43));
  assert.equal(str(direct), '451/903');
  assert.ok(same(direct, sub(frac(1, 2), frac(1, 1806))));
  assert.equal(gcd(451n, 903n), 1n);
  // (v) the sum to infinity is 1/(k - 1): for k = 3, four terms are already within 1e-6 of 1/2.
  let u = 3;
  let total = 0;
  for (let r = 0; r < 4; r += 1) { total += 1 / u; u = u * u - u + 1; }
  close(total, 0.5, 1e-6);
  assert.match(lastSchemeLine(q), /\{m:frac\(1, k-1\)\}/);
});

test('question 3: K = pi/2, J = pi^2/4, the integral of x sin x is pi, L = pi^2/2 - pi', () => {
  const q = questionWith(questions, 'arctan u');
  const K = integrate((x) => Math.sin(x) / (1 + Math.cos(x) ** 2), 0, Math.PI);
  const I = integrate((x) => (x * Math.sin(x)) / (1 + Math.cos(x) ** 2), 0, Math.PI);
  const J = integrate((x) => x * Math.sin(x), 0, Math.PI);
  const L = integrate((x) => (x * Math.sin(x) ** 3) / (1 + Math.cos(x) ** 2), 0, Math.PI);
  close(K, Math.PI / 2);
  close(I, Math.PI ** 2 / 4);
  close(J, Math.PI);
  close(L, Math.PI ** 2 / 2 - Math.PI);
  // (i) the reflection, on a function with no symmetry of its own.
  const g = (x) => Math.exp(x) * (x + 2);
  close(integrate(g, 0, 1.7), integrate((x) => g(1.7 - x), 0, 1.7));
  // (v) the split of the integrand.
  for (const x of [0.3, 1, 2.5]) close(Math.sin(x) ** 3 / (1 + Math.cos(x) ** 2), (2 * Math.sin(x)) / (1 + Math.cos(x) ** 2) - Math.sin(x));
  assert.match(lastSchemeLine(q), /\{m:frac\(pi\^2, 2\)-pi\}/);
});

test('question 4: the inequalities hold, the least value is 6 at t = 4, and 157/25 at t = 5 for t >= 5', () => {
  const q = questionWith(questions, 'p+q+s>=3root(3, pqs)');
  const h = (t) => t + 32 / t ** 2;
  // (iii) and (iv) on a grid of positive triples: never below the bound; equal when x = y = z.
  const values = [0.2, 0.5, 1, 1.7, 3, 8];
  for (const x of values) for (const y of values) for (const z of values) {
    assert.ok((x + y + z) * (1 / x + 1 / y + 1 / z) >= 9 - 1e-12);
    assert.ok((x + y) * (y + z) * (z + x) >= 8 * x * y * z - 1e-12);
  }
  close((2 + 2 + 2) * (1 / 2 + 1 / 2 + 1 / 2), 9);
  // (v) search t from 0.01 to 100.
  let best = { t: 0, value: Infinity };
  for (let i = 1; i <= 1000000; i += 1) { const t = i / 10000; if (h(t) < best.value) best = { t, value: h(t) }; }
  close(best.value, 6, 1e-6);
  close(best.t, 4, 1e-3);
  assert.equal(h(4), 6);
  // (vi) from t = 5 to 100 the least value is at t = 5.
  let least = Infinity;
  for (let i = 0; i <= 950000; i += 1) least = Math.min(least, h(5 + i / 10000));
  assert.equal(least, h(5));
  assert.equal(str(add(frac(5), frac(32, 25))), '157/25');
  assert.match(lastSchemeLine(q), /\{m:frac\(157, 25\)\}/);
});

test('question 5: the least speed to (40, 30) with g = 10 is 20 sqrt 2 at tan theta = 2; time sqrt 10, speed 10 sqrt 2', () => {
  const q = questionWith(questions, 'projected from a point');
  const [g, a, b] = [10, 40, 30];
  // For each angle, the u^2 that puts (a, b) on the path, from y = x tan(theta) - g x^2 / (2 u^2 cos^2(theta)).
  const speedSquaredFor = (theta) => (g * a * a) / (2 * Math.cos(theta) ** 2 * (a * Math.tan(theta) - b));
  let best = { theta: 0, u2: Infinity };
  for (let i = 1; i < 2000000; i += 1) {
    const theta = (i / 2000000) * (Math.PI / 2);
    if (a * Math.tan(theta) <= b) continue;
    const u2 = speedSquaredFor(theta);
    if (u2 < best.u2) best = { theta, u2 };
  }
  close(best.u2, 800, 1e-6);
  close(Math.tan(best.theta), 2, 1e-4);
  close(g * (b + Math.hypot(a, b)), 800);
  // At u^2 = 800 the quadratic in T is 10T^2 - 40T + 40: discriminant 0, root 2.
  const k = (g * a * a) / (2 * 800);
  assert.equal(k, 10);
  assert.equal(a * a - 4 * k * (b + k), 0);
  // (v) follow the particle.
  const u = Math.sqrt(800);
  const [ux, uy] = [u / Math.sqrt(5), (2 * u) / Math.sqrt(5)];
  const time = a / ux;
  close(time, Math.sqrt(10));
  close(uy * time - (g * time * time) / 2, b);
  close(Math.hypot(ux, uy - g * time), 10 * Math.sqrt(2));
  close(ux, 4 * Math.sqrt(10));
  // The whole-speed route the scheme also accepts, and the two slips it names (vertical speed alone; components added).
  close(Math.sqrt(800 - 2 * g * b), 10 * Math.sqrt(2));
  close(Math.abs(uy - g * time), 2 * Math.sqrt(10));
  assert.ok(Math.abs(ux + Math.abs(uy - g * time) - 10 * Math.sqrt(2)) > 1);
  close(uy, 8 * Math.sqrt(10));
  assert.match(lastSchemeLine(q), /\{m:10sqrt\(2\)\}/);
});

test('question 6: Ann wins with 3/8; the general formula; no fair choice for Bob; 4/9; the match 81/256', () => {
  const q = questionWith(questions, 'Ann and Bob take turns');
  // Ann wins on her nth roll: add the exact probabilities of the first 200 ways, then compare.
  const annWins = (p, q2) => {
    let total = 0;
    let carry = 1;
    for (let n = 0; n < 2000; n += 1) { total += carry * p; carry *= (1 - p) * (1 - q2); }
    return total;
  };
  close(annWins(1 / 6, 2 / 6), 3 / 8);
  // (ii) against the formula for a spread of p and q.
  for (const p of [0.1, 1 / 6, 0.5, 0.9]) for (const q2 of [0.05, 1 / 3, 0.7, 1]) close(annWins(p, q2), p / (p + q2 - p * q2));
  // (iii) fair exactly when q = p/(1 - p); with p = 1/6 no number of faces f (q = f/6) gives a fair game.
  for (const p of [0.1, 0.25, 0.5]) close(annWins(p, p / (1 - p)), 0.5);
  const fairFaces = [1, 2, 3, 4, 5, 6].filter((faces) => same(div(frac(1, 6), sub(add(frac(1, 6), frac(faces, 6)), mul(frac(1, 6), frac(faces, 6)))), frac(1, 2)));
  assert.deepEqual(fairFaces, []);
  assert.equal(str(div(frac(1, 6), frac(5, 6))), '1/5');
  // (iv)
  const pA = div(frac(1, 6), sub(frac(1), mul(frac(5, 6), frac(4, 6))));
  assert.equal(str(pA), '3/8');
  // The equation route the scheme also accepts: P = 1/6 + (5/9)P.
  assert.ok(same(pA, add(frac(1, 6), mul(frac(5, 9), pA))));
  assert.equal(str(div(frac(1, 6), pA)), '4/9');
  // (v) list every way the match can go, first to two wins.
  let match = frac(0);
  const play = (ann, bob, chance) => {
    if (ann === 2) { match = add(match, chance); return; }
    if (bob === 2) return;
    play(ann + 1, bob, mul(chance, pA));
    play(ann, bob + 1, mul(chance, sub(frac(1), pA)));
  };
  play(0, 0, frac(1));
  assert.equal(str(match), '81/256');
  assert.ok(match.n * 8n < 3n * match.d, 'the match is worse for Ann than one game');
  assert.match(lastSchemeLine(q), /frac\(96, 256\)/);
});
