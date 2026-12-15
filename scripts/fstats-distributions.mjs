// The probability distributions of the Further Statistics course, and their critical values. Pure: no file I/O, no
// randomness. The statistical tables (scripts/fstats-tables.mjs) and the per-topic answer-key tests use these, so a
// table and a key can never disagree. Design: docs/further-statistics-plan.md, section 5 (E5).
//
// Tested in test-unit/fstats-distributions.test.mjs against values typed from printed tables and against independent
// methods (numerical integration of each density; counting identities for the discrete rank statistics).
//
// Conventions: every *Upper(p, ...) function gives the value exceeded with probability p (an upper-tail critical value).
// The rank tables give the value a statistic must reach to reject at one-tail level p, as the boards' tables do.

// ---------- special functions ----------

const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

/** ln(Gamma(x)) for x > 0 (Lanczos, g = 7). */
export function logGamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  const z = x - 1;
  let sum = LANCZOS[0];
  for (let i = 1; i < 9; i += 1) sum += LANCZOS[i] / (z + i);
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(sum);
}

/** The regularised lower incomplete gamma function P(a, x). */
export function gammaP(a, x) {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let term = 1 / a;
    let sum = term;
    for (let n = 1; n < 1000; n += 1) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-16) break;
    }
    return sum * Math.exp(-x + a * Math.log(x) - logGamma(a));
  }
  return 1 - gammaQContinuedFraction(a, x);
}

function gammaQContinuedFraction(a, x) {
  const tiny = 1e-300;
  let b = x + 1 - a;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 1000; i += 1) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const step = d * c;
    h *= step;
    if (Math.abs(step - 1) < 1e-16) break;
  }
  return Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
}

/** The regularised incomplete beta function I_x(a, b). */
export function betaI(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? front * betaContinuedFraction(x, a, b) / a : 1 - front * betaContinuedFraction(1 - x, b, a) / b;
}

function betaContinuedFraction(x, a, b) {
  const tiny = 1e-300;
  let c = 1;
  let d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m < 1000; m += 1) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    h *= d * c;
    aa = -((a + m) * (a + b + m) * x) / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const step = d * c;
    h *= step;
    if (Math.abs(step - 1) < 1e-16) break;
  }
  return h;
}

/** The x in [low, high] where an increasing function reaches `target`, by bisection (to about 1e-13). */
function solveIncreasing(f, target, low, high) {
  let lo = low;
  let hi = high;
  while (f(hi) < target) hi *= 2;
  for (let i = 0; i < 200 && hi - lo > 1e-13 * Math.max(1, Math.abs(hi)); i += 1) {
    const mid = (lo + hi) / 2;
    if (f(mid) < target) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const checkProbability = (p, name) => {
  if (!(p > 0 && p < 1)) throw new Error(`${name}: the tail probability must be between 0 and 1, not ${p}`);
};
const checkPositiveInteger = (n, name) => {
  if (!(Number.isInteger(n) && n >= 1)) throw new Error(`${name}: ${n} is not a positive whole number`);
};

// ---------- discrete distributions ----------

/** ln(n choose r). */
const logChoose = (n, r) => logGamma(n + 1) - logGamma(r + 1) - logGamma(n - r + 1);

/** P(X = x) for X ~ B(n, p), 0 <= p <= 1 (p = 0 and p = 1 put all the probability on 0 and on n). */
export function binomialPmf(x, n, p) {
  if (!(Number.isInteger(n) && n >= 0)) throw new Error(`binomialPmf: n must be a whole number, not ${n}`);
  if (!(p >= 0 && p <= 1)) throw new Error(`binomialPmf: p must be between 0 and 1, not ${p}`);
  if (x < 0 || x > n || !Number.isInteger(x)) return 0;
  if (p === 0) return x === 0 ? 1 : 0;
  if (p === 1) return x === n ? 1 : 0;
  return Math.exp(logChoose(n, x) + x * Math.log(p) + (n - x) * Math.log(1 - p));
}
/** P(X <= x) for X ~ B(n, p). */
export function binomialCdf(x, n, p) {
  let sum = 0;
  for (let k = 0; k <= Math.min(Math.floor(x), n); k += 1) sum += binomialPmf(k, n, p);
  return Math.min(1, sum);
}

/** P(X = x) for X ~ Po(lambda), lambda >= 0 (lambda = 0 puts all the probability on 0). */
export function poissonPmf(x, lambda) {
  if (!(lambda >= 0)) throw new Error(`poissonPmf: lambda must not be negative, not ${lambda}`);
  if (x < 0 || !Number.isInteger(x)) return 0;
  if (lambda === 0) return x === 0 ? 1 : 0;
  return Math.exp(-lambda + x * Math.log(lambda) - logGamma(x + 1));
}
/** P(X <= x) for X ~ Po(lambda). */
export function poissonCdf(x, lambda) {
  let sum = 0;
  for (let k = 0; k <= Math.floor(x); k += 1) sum += poissonPmf(k, lambda);
  return Math.min(1, sum);
}

/** P(X = x) for X ~ Geo(p): the number of trials up to and including the first success (x = 1, 2, ...). */
export const geometricPmf = (x, p) => (x < 1 || !Number.isInteger(x) ? 0 : (1 - p) ** (x - 1) * p);
/** P(X <= x) for X ~ Geo(p). */
export const geometricCdf = (x, p) => (x < 1 ? 0 : 1 - (1 - p) ** Math.floor(x));

/** P(X = x) for X ~ NB(r, p): the number of trials up to and including the r-th success (x = r, r + 1, ...). */
export const negativeBinomialPmf = (x, r, p) => (x < r || !Number.isInteger(x) ? 0 : Math.exp(logChoose(x - 1, r - 1) + r * Math.log(p) + (x - r) * Math.log(1 - p)));

// ---------- continuous distributions ----------

/** P(Z <= z) for the standard normal. */
export const normalCdf = (z) => (z >= 0 ? 0.5 + 0.5 * gammaP(0.5, (z * z) / 2) : 0.5 - 0.5 * gammaP(0.5, (z * z) / 2));
/** The z with P(Z > z) = p. */
export function normalUpper(p) {
  checkProbability(p, 'normalUpper');
  return solveIncreasing(normalCdf, 1 - p, -40, 40);
}

/** P(X <= x) for X ~ chi-squared with nu degrees of freedom. */
export const chiSquaredCdf = (x, nu) => gammaP(nu / 2, x / 2);
/** The x with P(X > x) = p, for nu degrees of freedom. */
export function chiSquaredUpper(p, nu) {
  checkProbability(p, 'chiSquaredUpper');
  checkPositiveInteger(nu, 'chiSquaredUpper');
  return solveIncreasing((x) => chiSquaredCdf(x, nu), 1 - p, 0, nu + 10);
}

/** P(T <= t) for T ~ t with nu degrees of freedom. */
export function tCdf(t, nu) {
  const tail = 0.5 * betaI(nu / (nu + t * t), nu / 2, 0.5);
  return t >= 0 ? 1 - tail : tail;
}
/** The t with P(T > t) = p, for nu degrees of freedom. */
export function tUpper(p, nu) {
  checkProbability(p, 'tUpper');
  checkPositiveInteger(nu, 'tUpper');
  return solveIncreasing((t) => tCdf(t, nu), 1 - p, -1e6, 10);
}

/** P(F <= f) for F with (nu1, nu2) degrees of freedom. */
export const fCdf = (f, nu1, nu2) => (f <= 0 ? 0 : betaI((nu1 * f) / (nu1 * f + nu2), nu1 / 2, nu2 / 2));
/** The f with P(F > f) = p, for (nu1, nu2) degrees of freedom. */
export function fUpper(p, nu1, nu2) {
  checkProbability(p, 'fUpper');
  checkPositiveInteger(nu1, 'fUpper');
  checkPositiveInteger(nu2, 'fUpper');
  return solveIncreasing((f) => fCdf(f, nu1, nu2), 1 - p, 0, 10);
}

// ---------- correlation ----------

/**
 * The smallest r that is significant at one-tail level p for a sample of n pairs from a bivariate normal population:
 * r = t / sqrt(t^2 + n - 2), where t is the upper p point of t with n - 2 degrees of freedom.
 */
export function pmccCritical(p, n) {
  if (!(Number.isInteger(n) && n >= 3)) throw new Error(`pmccCritical: n must be a whole number of at least 3, not ${n}`);
  const t = tUpper(p, n - 2);
  return t / Math.sqrt(t * t + n - 2);
}

const spearmanCounts = new Map();
/**
 * How many of the n! orders of n ranks give each value of the sum of squared rank differences, D = sum of d^2 (no
 * ties). Counted by visiting every order (Heap's algorithm), for n up to 10.
 * @returns {Map<number, number>} D -> number of orders
 */
export function spearmanSumSquaresCounts(n) {
  if (!(Number.isInteger(n) && n >= 2 && n <= 10)) throw new Error(`spearmanSumSquaresCounts: n must be 2 to 10, not ${n}`);
  if (spearmanCounts.has(n)) return spearmanCounts.get(n);
  const order = Array.from({ length: n }, (_, i) => i);
  const counts = new Map();
  let total = 0; // sum of (i - order[i])^2, kept up to date at each swap
  const visit = () => counts.set(total, (counts.get(total) ?? 0) + 1);
  const swap = (i, j) => {
    total -= (i - order[i]) ** 2 + (j - order[j]) ** 2;
    [order[i], order[j]] = [order[j], order[i]];
    total += (i - order[i]) ** 2 + (j - order[j]) ** 2;
  };
  const c = new Array(n).fill(0);
  visit();
  let i = 1;
  while (i < n) {
    if (c[i] < i) {
      swap(i % 2 === 0 ? 0 : c[i], i);
      visit();
      c[i] += 1;
      i = 1;
    } else {
      c[i] = 0;
      i += 1;
    }
  }
  spearmanCounts.set(n, counts);
  return counts;
}

/** Spearman's coefficient from the sum of squared rank differences: 1 - 6D / (n(n^2 - 1)). */
export const spearmanFromSumSquares = (sumSquares, n) => 1 - (6 * sumSquares) / (n * (n * n - 1));

/**
 * The smallest r_s that is significant at one-tail level p for n pairs (no ties), from the exact distribution:
 * the least c with P(r_s >= c) <= p. Undefined when even r_s = 1 is not significant.
 */
export function spearmanCritical(p, n) {
  checkProbability(p, 'spearmanCritical');
  const counts = [...spearmanSumSquaresCounts(n)].sort((a, b) => a[0] - b[0]); // smallest D = largest r_s first
  const orders = counts.reduce((sum, [, count]) => sum + count, 0);
  let tail = 0;
  let critical;
  for (const [sumSquares, count] of counts) {
    tail += count;
    if (tail / orders > p + 1e-12) break;
    critical = spearmanFromSumSquares(sumSquares, n);
  }
  return critical;
}

// ---------- Wilcoxon tests ----------

/** How many of the 2^n sign patterns give each value of W+ (ranks 1 to n, no ties): index = W+, value = count. */
export function signedRankCounts(n) {
  checkPositiveInteger(n, 'signedRankCounts');
  const max = (n * (n + 1)) / 2;
  let counts = new Array(max + 1).fill(0);
  counts[0] = 1;
  for (let rank = 1; rank <= n; rank += 1) {
    const next = counts.slice();
    for (let w = rank; w <= max; w += 1) next[w] += counts[w - rank];
    counts = next;
  }
  return counts;
}

/**
 * The largest T (the smaller of W+ and W-) that rejects at one-tail level p for n non-zero differences: the largest
 * t with P(W+ <= t) <= p. Undefined when no value rejects.
 */
export function signedRankCritical(p, n) {
  checkProbability(p, 'signedRankCritical');
  const counts = signedRankCounts(n);
  const patterns = 2 ** n;
  let tail = 0;
  let critical;
  for (let t = 0; t < counts.length; t += 1) {
    tail += counts[t];
    if (tail / patterns > p + 1e-12) break;
    critical = t;
  }
  return critical;
}

/**
 * How many of the C(m + n, m) ways to give m of the ranks 1 to m + n to the first sample give each rank sum R_m:
 * index = R_m, value = count.
 */
export function rankSumCounts(m, n) {
  checkPositiveInteger(m, 'rankSumCounts');
  checkPositiveInteger(n, 'rankSumCounts');
  const total = m + n;
  const maxSum = (total * (total + 1)) / 2;
  // ways[k][s]: ways to choose k of the ranks seen so far with sum s
  let ways = Array.from({ length: m + 1 }, () => new Array(maxSum + 1).fill(0));
  ways[0][0] = 1;
  for (let rank = 1; rank <= total; rank += 1) {
    const next = ways.map((row) => row.slice());
    for (let k = 1; k <= m; k += 1) {
      for (let s = rank; s <= maxSum; s += 1) next[k][s] += ways[k - 1][s - rank];
    }
    ways = next;
  }
  return ways[m];
}

/**
 * The largest W (the smaller of R_m and m(m + n + 1) - R_m, for the smaller sample of size m <= n) that rejects at
 * one-tail level p: the largest w with P(R_m <= w) <= p. Undefined when no value rejects.
 */
export function rankSumCritical(p, m, n) {
  checkProbability(p, 'rankSumCritical');
  if (m > n) throw new Error(`rankSumCritical: m (${m}) is the smaller sample, so it cannot be larger than n (${n})`);
  const counts = rankSumCounts(m, n);
  const ways = counts.reduce((sum, count) => sum + count, 0);
  let tail = 0;
  let critical;
  for (let w = 0; w < counts.length; w += 1) {
    tail += counts[w];
    if (tail / ways > p + 1e-12) break;
    if (counts[w] > 0) critical = w;
  }
  return critical;
}
