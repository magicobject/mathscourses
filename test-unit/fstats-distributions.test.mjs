// The distributions library of the Further Statistics course (scripts/fstats-distributions.mjs; plan section 5, E5).
// Two independent checks on every critical value: the values typed from printed tables
// (test-unit/fixtures/fstats-critical-values.json), and a method that shares no code with the library (numerical
// integration of the density for the continuous ones; counting identities for the rank statistics).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  normalCdf, normalUpper, chiSquaredCdf, chiSquaredUpper, tCdf, tUpper, fCdf, fUpper, pmccCritical,
  spearmanSumSquaresCounts, spearmanFromSumSquares, spearmanCritical, signedRankCounts, signedRankCritical,
  rankSumCounts, rankSumCritical, binomialPmf, binomialCdf, poissonPmf, poissonCdf, geometricPmf, geometricCdf,
  negativeBinomialPmf, logGamma,
} from '../scripts/fstats-distributions.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/fstats-critical-values.json', import.meta.url), 'utf8'));
const roundTo = (value, decimals) => Number(value.toFixed(decimals));
const toSignificant = (value, figures) => Number(value.toPrecision(figures));

// ---------- an independent integrator (composite Simpson's rule), sharing nothing with the library ----------

function simpson(f, a, b, steps = 20000) {
  const h = (b - a) / steps;
  let sum = f(a) + f(b);
  for (let i = 1; i < steps; i += 1) sum += f(a + i * h) * (i % 2 === 0 ? 2 : 4);
  return (sum * h) / 3;
}
// Gamma function for the densities, by a different route (Stirling's series after shifting up), not the library's.
function gammaIndependent(x) {
  let shift = 1;
  let y = x;
  while (y < 50) { shift *= y; y += 1; }
  const series = 1 + 1 / (12 * y) + 1 / (288 * y * y) - 139 / (51840 * y ** 3) - 571 / (2488320 * y ** 4);
  return (Math.sqrt((2 * Math.PI) / y) * (y / Math.E) ** y * series) / shift;
}
const normalDensity = (z) => Math.exp(-(z * z) / 2) / Math.sqrt(2 * Math.PI);
const chiSquaredDensity = (nu) => (x) => (x < 0 ? 0 : (x ** (nu / 2 - 1) * Math.exp(-x / 2)) / (2 ** (nu / 2) * gammaIndependent(nu / 2)));
const tDensity = (nu) => (t) => (gammaIndependent((nu + 1) / 2) / (Math.sqrt(nu * Math.PI) * gammaIndependent(nu / 2))) * (1 + (t * t) / nu) ** (-(nu + 1) / 2);
const fDensity = (a, b) => (x) => (x < 0 ? 0 : (gammaIndependent((a + b) / 2) / (gammaIndependent(a / 2) * gammaIndependent(b / 2))) * (a / b) ** (a / 2) * x ** (a / 2 - 1) * (1 + (a * x) / b) ** (-(a + b) / 2));
// The upper tail beyond c, integrated as (1 - the area from the bottom of the support to c).
const upperTail = (density, low, c) => 1 - simpson(density, low, c);
// For a density on x >= 0 that behaves like a power of x near 0, substitute x = u^2 so the integrand is smooth.
const upperTailFromZero = (density, c) => 1 - simpson((u) => density(u * u) * 2 * u, 0, Math.sqrt(c));

test('the independent gamma function agrees with known values', () => {
  assert.ok(Math.abs(gammaIndependent(5) - 24) < 1e-9);
  assert.ok(Math.abs(gammaIndependent(0.5) - Math.sqrt(Math.PI)) < 1e-9);
  assert.ok(Math.abs(Math.exp(logGamma(7)) - 720) < 1e-8);
});

// ---------- the printed tables ----------

test('normal percentage points agree with the printed table', () => {
  const { values, decimals } = fixture.normalUpper;
  for (const [p, printed] of values) assert.equal(roundTo(normalUpper(p), decimals), printed, `upper ${p}`);
});

test('chi-squared percentage points agree with the printed table (4 significant figures)', () => {
  for (const [p, nu, printed] of fixture.chiSquaredUpper.values) assert.equal(toSignificant(chiSquaredUpper(p, nu), 4), printed, `upper ${p}, ${nu} df`);
});

test('t percentage points agree with the printed table', () => {
  const { values, decimals } = fixture.tUpper;
  for (const [p, nu, printed] of values) assert.equal(roundTo(tUpper(p, nu), decimals), printed, `upper ${p}, ${nu} df`);
});

test('product moment critical values agree with the printed table', () => {
  const { values, decimals } = fixture.pmccCritical;
  for (const [p, n, printed] of values) assert.equal(roundTo(pmccCritical(p, n), decimals), printed, `${p}, n = ${n}`);
});

test('Spearman critical values (exact) agree with the printed table', () => {
  const { values, decimals } = fixture.spearmanCritical;
  for (const [p, n, printed] of values) {
    const critical = spearmanCritical(p, n);
    assert.equal(critical === undefined ? null : roundTo(critical, decimals), printed, `${p}, n = ${n}`);
  }
});

test('Wilcoxon signed-rank critical values agree with the printed table', () => {
  for (const [p, n, printed] of fixture.signedRankCritical.values) assert.equal(signedRankCritical(p, n) ?? null, printed, `${p}, n = ${n}`);
});

test('Wilcoxon rank-sum critical values agree with the printed table', () => {
  for (const [p, m, n, printed] of fixture.rankSumCritical.values) assert.equal(rankSumCritical(p, m, n) ?? null, printed, `${p}, m = ${m}, n = ${n}`);
});

// ---------- the independent method: integrate the density ----------

test('every normal point leaves the stated upper tail, by integration (to 1e-6)', () => {
  for (const p of [0.1, 0.05, 0.025, 0.01, 0.005, 0.001]) {
    const z = normalUpper(p);
    assert.ok(Math.abs(upperTail(normalDensity, -12, z) - p) < 1e-6, `p = ${p}`);
  }
});

test('every chi-squared point leaves the stated upper tail, by integration (to 1e-6)', () => {
  for (const nu of [2, 3, 4, 5, 8, 12, 20, 30]) { // nu = 1 has an infinite density at 0: checked through the normal below
    for (const p of [0.995, 0.975, 0.95, 0.1, 0.05, 0.025, 0.01]) {
      const x = chiSquaredUpper(p, nu);
      assert.ok(Math.abs(upperTailFromZero(chiSquaredDensity(nu), x) - p) < 1e-6, `p = ${p}, ${nu} df`);
    }
  }
  // One degree of freedom: X = Z^2, so P(X > z^2) = 2 P(Z > z).
  for (const p of [0.1, 0.05, 0.01]) assert.ok(Math.abs(chiSquaredUpper(p, 1) - normalUpper(p / 2) ** 2) < 1e-9);
});

test('every t point leaves the stated upper tail, by integration (to 1e-6)', () => {
  for (const nu of [1, 2, 4, 7, 10, 15, 30]) {
    for (const p of [0.1, 0.05, 0.025, 0.01, 0.005]) {
      const t = tUpper(p, nu);
      const tail = 0.5 - simpson(tDensity(nu), 0, t); // symmetric about 0
      assert.ok(Math.abs(tail - p) < 1e-6, `p = ${p}, ${nu} df`);
    }
  }
});

test('every F point leaves the stated upper tail, by integration (to 1e-6)', () => {
  for (const [a, b] of [[2, 5], [3, 10], [4, 6], [5, 10], [8, 12], [10, 20]]) {
    for (const p of [0.1, 0.05, 0.025, 0.01]) {
      const f = fUpper(p, a, b);
      assert.ok(Math.abs(upperTailFromZero(fDensity(a, b), f) - p) < 1e-6, `p = ${p}, (${a}, ${b})`);
    }
  }
  // F(1, nu) is t(nu) squared: a check through a different function.
  assert.ok(Math.abs(fUpper(0.05, 1, 10) - tUpper(0.025, 10) ** 2) < 1e-8);
});

test('the cumulative functions run from 0 to 1 and are 1/2 at the centre where the distribution is symmetric', () => {
  assert.ok(Math.abs(normalCdf(0) - 0.5) < 1e-15);
  assert.ok(Math.abs(tCdf(0, 7) - 0.5) < 1e-15);
  assert.ok(chiSquaredCdf(0, 3) === 0 && fCdf(0, 2, 3) === 0);
  assert.ok(Math.abs(chiSquaredCdf(1000, 3) - 1) < 1e-12);
});

// ---------- the discrete distributions: sums and known closed forms ----------

test('the discrete probabilities add to 1 and match their closed forms', () => {
  const sum = (f, from, to) => { let s = 0; for (let x = from; x <= to; x += 1) s += f(x); return s; };
  assert.ok(Math.abs(sum((x) => binomialPmf(x, 12, 0.3), 0, 12) - 1) < 1e-12);
  assert.ok(Math.abs(sum((x) => poissonPmf(x, 3.5), 0, 80) - 1) < 1e-12);
  assert.ok(Math.abs(sum((x) => geometricPmf(x, 0.2), 1, 400) - 1) < 1e-12);
  assert.ok(Math.abs(sum((x) => negativeBinomialPmf(x, 3, 0.25), 3, 600) - 1) < 1e-12);
  assert.ok(Math.abs(poissonPmf(2, 3) - (Math.exp(-3) * 9) / 2) < 1e-15);
  assert.ok(Math.abs(poissonCdf(2, 3) - Math.exp(-3) * 8.5) < 1e-15);
  assert.ok(Math.abs(binomialCdf(1, 4, 0.5) - 5 / 16) < 1e-15);
  assert.ok(Math.abs(geometricCdf(3, 0.2) - (1 - 0.8 ** 3)) < 1e-15);
  assert.ok(Math.abs(negativeBinomialPmf(5, 3, 0.5) - 6 / 32) < 1e-15); // C(4, 2) (1/2)^5
});

// ---------- the rank statistics: counting identities ----------

const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
const choose = (n, r) => factorial(n) / (factorial(r) * factorial(n - r));

test('Spearman: the counts cover all n! orders, are symmetric, and D = 0 happens once', () => {
  for (let n = 2; n <= 10; n += 1) {
    const counts = spearmanSumSquaresCounts(n);
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    assert.equal(total, factorial(n), `n = ${n}`);
    const maxD = (n * (n * n - 1)) / 3; // the reversed order
    assert.equal(counts.get(0), 1);
    assert.equal(counts.get(maxD), 1);
    for (const [d, count] of counts) assert.equal(counts.get(maxD - d), count, `symmetric about r_s = 0 (n = ${n}, D = ${d})`);
    assert.equal(spearmanFromSumSquares(maxD, n), -1);
  }
});

test('signed-rank: the counts cover all 2^n sign patterns and are symmetric', () => {
  for (let n = 1; n <= 20; n += 1) {
    const counts = signedRankCounts(n);
    assert.equal(counts.reduce((a, b) => a + b, 0), 2 ** n);
    const max = (n * (n + 1)) / 2;
    for (let w = 0; w <= max; w += 1) assert.equal(counts[w], counts[max - w]);
  }
});

test('rank-sum: the counts cover all C(m + n, m) choices and run from m(m + 1)/2 to m(2n + m + 1)/2', () => {
  for (let m = 1; m <= 10; m += 1) {
    for (let n = m; n <= 10; n += 1) {
      const counts = rankSumCounts(m, n);
      assert.equal(counts.reduce((a, b) => a + b, 0), choose(m + n, m));
      const low = (m * (m + 1)) / 2;
      const high = (m * (2 * n + m + 1)) / 2;
      assert.equal(counts[low], 1);
      assert.equal(counts[high], 1);
      assert.ok(counts.slice(0, low).every((c) => c === 0));
    }
  }
});

test('a critical value really is the edge: it rejects at the level, and one step further does not', () => {
  for (let n = 6; n <= 20; n += 1) {
    const counts = signedRankCounts(n);
    const cumulative = (t) => counts.slice(0, t + 1).reduce((a, b) => a + b, 0) / 2 ** n;
    for (const p of [0.05, 0.025, 0.01, 0.005]) {
      const t = signedRankCritical(p, n);
      if (t === undefined) { assert.ok(cumulative(0) > p); continue; }
      assert.ok(cumulative(t) <= p && cumulative(t + 1) > p, `n = ${n}, p = ${p}`);
    }
  }
});

test('the library refuses impossible inputs', () => {
  assert.throws(() => chiSquaredUpper(0, 3), /between 0 and 1/);
  assert.throws(() => tUpper(0.05, 0), /positive whole number/);
  assert.throws(() => rankSumCritical(0.05, 6, 4), /smaller sample/);
  assert.throws(() => spearmanSumSquaresCounts(11), /2 to 10/);
});

test('the discrete probabilities handle the edge parameters, and refuse impossible ones', () => {
  assert.equal(binomialPmf(0, 5, 0), 1);
  assert.equal(binomialPmf(2, 5, 0), 0);
  assert.equal(binomialPmf(5, 5, 1), 1);
  assert.equal(binomialPmf(4, 5, 1), 0);
  assert.equal(binomialCdf(0, 5, 0), 1);
  assert.equal(poissonPmf(0, 0), 1);
  assert.equal(poissonPmf(3, 0), 0);
  assert.equal(poissonCdf(2, 0), 1);
  assert.throws(() => binomialPmf(1, 5, 1.2), /between 0 and 1/);
  assert.throws(() => binomialPmf(1, 5, -0.1), /between 0 and 1/);
  assert.throws(() => binomialPmf(1, 2.5, 0.3), /whole number/);
  assert.throws(() => poissonPmf(1, -2), /not be negative/);
  assert.throws(() => poissonPmf(1, Number.NaN), /not be negative/);
});
