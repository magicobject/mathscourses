// Checks for the Further Pure "Maclaurin series" page (src/pages/courses/further-pure/maclaurin.html) that a general test
// cannot make. Nothing here reads a result from the page's own method: every series is built again from first principles
// (truncated power series arithmetic: exp, log, sin, cos and powers are found from the equations they satisfy, not from the
// standard formulas the page quotes), the standard series the page states are compared with that, every typed answer is
// worked out again from the statement printed in the question, every wrong answer that has a message is shown to be a real
// slip (a value worked out from the slip), the claims of the multiple-choice and spot-the-mistake questions are tested with
// numbers, every plain-number equation in a hint, message, solution or mark scheme is added up again, and the page's
// structure (lessons, check sets, flip it, exam marks) is checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, CURVES, BOX, sinPolynomial, lnPolynomial, TOO_BIG } from '../src/book/further/figures/maclaurin.mjs';
import { withoutPushIt }from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'maclaurin.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
  const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
  const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
  return {
    block,
    type: read('data-type'),
    mode: read('data-mode') ?? 'value',
    marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
    keys: (read('data-answers') ?? '').split(';').map((key) => key.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ value: decode(found[1]).trim(), message: found[2] })),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const proofs = QUESTIONS.filter((question) => question.type === 'show');
const find = (fragment) => {
  const hits = QUESTIONS.filter((question) => question.text.includes(fragment));
  assert.equal(hits.length, 1, `exactly one question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};

// ---- small independent tools ----
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const near = (a, b, tolerance = 1e-9) => Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b));
const factorial = (n) => { let product = 1; for (let i = 2; i <= n; i += 1) product *= i; return product; };
/** "-19", "3/4", "0.5" as a number. */
const valueOf = (text) => { const [top, bottom] = text.split('/'); return bottom === undefined ? Number(top) : Number(top) / Number(bottom); };
const roundTo = (value, places) => Number(value.toFixed(places));

// ---- truncated power series: the first LENGTH coefficients of a function of x about 0 ----
const LENGTH = 16;
const pad = (list) => Array.from({ length: LENGTH }, (_, i) => list[i] ?? 0);
const X = pad([0, 1]);
const constant = (value) => pad([value]);
const add = (a, b) => a.map((value, i) => value + b[i]);
const subtract = (a, b) => a.map((value, i) => value - b[i]);
const scale = (factor, a) => a.map((value) => factor * value);
const multiply = (a, b) => range(0, LENGTH - 1).map((n) => range(0, n).reduce((total, k) => total + a[k] * b[n - k], 0));
const power = (a, exponent) => { let result = constant(1); for (let i = 0; i < exponent; i += 1) result = multiply(result, a); return result; };
/** The series of f(c x): coefficient r is multiplied by c^r. */
const stretch = (c, a) => a.map((value, r) => value * c ** r);
/** e^a for a series a with a(0) = 0: b' = a' b, so n b_n = sum of k a_k b_(n-k). */
const expOf = (a) => { const b = [1]; for (let n = 1; n < LENGTH; n += 1) b.push(range(1, n).reduce((total, k) => total + k * a[k] * b[n - k], 0) / n); return b; };
/** ln a for a(0) = 1: a' = a b', so n a_n = n b_n + sum over k < n of k b_k a_(n-k). */
const lnOf = (a) => { const b = [0]; for (let n = 1; n < LENGTH; n += 1) b.push((n * a[n] - range(1, n - 1).reduce((total, k) => total + k * b[k] * a[n - k], 0)) / n); return b; };
/** a^alpha for a(0) = 1: a b' = alpha a' b. */
const powerOf = (a, alpha) => { const b = [1]; for (let n = 1; n < LENGTH; n += 1) b.push(range(1, n).reduce((total, k) => total + (alpha * k - (n - k)) * a[k] * b[n - k], 0) / n); return b; };
/** sin a and cos a for a(0) = 0: s' = a' c and c' = -a' s. */
const sinCosOf = (a) => {
  const s = [0]; const c = [1];
  for (let n = 1; n < LENGTH; n += 1) {
    s.push(range(1, n).reduce((total, k) => total + k * a[k] * c[n - k], 0) / n);
    c.push(-range(1, n).reduce((total, k) => total + k * a[k] * s[n - k], 0) / n);
  }
  return [s, c];
};
const sinOf = (a) => sinCosOf(a)[0];
const cosOf = (a) => sinCosOf(a)[1];
/** q = s / c when c(0) is not 0. */
const divide = (s, c) => { const q = []; for (let n = 0; n < LENGTH; n += 1) q.push((s[n] - range(1, n).reduce((total, k) => total + c[k] * q[n - k], 0)) / c[0]); return q; };
const tanOf = (a) => { const [s, c] = sinCosOf(a); return divide(s, c); };
/** The r th derivative at 0 of the function with this series: r! times its coefficient. */
const derivativeAtZero = (series, r) => factorial(r) * series[r];
const ln1p = (u) => lnOf(add(constant(1), u));

// ---- the engine is right: it reproduces the functions it stands for, at many points ----
const evaluate = (series, x, terms = LENGTH) => series.slice(0, terms).reduce((total, c, r) => total + c * x ** r, 0);
test('the series engine reproduces the functions it stands for, for small x', () => {
  for (const x of [-0.3, -0.1, 0.05, 0.2, 0.3]) {
    assert.ok(near(evaluate(expOf(X), x), Math.exp(x), 1e-9), `exp ${x}`);
    assert.ok(near(evaluate(sinOf(X), x), Math.sin(x), 1e-9), `sin ${x}`);
    assert.ok(near(evaluate(cosOf(X), x), Math.cos(x), 1e-9), `cos ${x}`);
    assert.ok(near(evaluate(tanOf(X), x), Math.tan(x), 1e-5), `tan ${x}`);
    assert.ok(near(evaluate(ln1p(X), x), Math.log(1 + x), 1e-6), `ln ${x}`);
    assert.ok(near(evaluate(powerOf(add(constant(1), X), -0.5), x), (1 + x) ** -0.5, 1e-8), `power ${x}`);
    assert.ok(near(evaluate(expOf(sinOf(X)), x), Math.exp(Math.sin(x)), 1e-8), `e^sin ${x}`);
  }
});

test('the standard series the page states are what the engine builds, and the general terms are right', () => {
  const sinSeries = sinOf(X); const cosSeries = cosOf(X); const expSeries = expOf(X); const lnSeries = ln1p(X);
  for (const r of range(0, 7)) {
    assert.ok(near(expSeries[r], 1 / factorial(r)), `e^x ${r}`);
    assert.ok(near(sinSeries[2 * r + 1], (-1) ** r / factorial(2 * r + 1)), `sin general term ${r}`);
    assert.ok(near(sinSeries[2 * r], 0));
    assert.ok(near(cosSeries[2 * r], (-1) ** r / factorial(2 * r)), `cos general term ${r}`);
    assert.ok(near(cosSeries[2 * r + 1], 0));
  }
  for (const r of range(1, 14)) assert.ok(near(lnSeries[r], (-1) ** (r + 1) / r), `ln general term ${r}`);
  assert.equal(lnSeries[0], 0);
  // (1 + x)^n: n(n-1)...(n-r+1) / r! for several n
  for (const n of [-2, -1, -0.5, 1 / 3, 0.5, 2.5, 4]) {
    const binomial = powerOf(add(constant(1), X), n);
    for (const r of range(0, 8)) {
      let top = 1; for (let i = 0; i < r; i += 1) top *= n - i;
      assert.ok(near(binomial[r], top / factorial(r)), `(1+x)^${n} term ${r}`);
    }
  }
  // the derivatives of sin x at 0 go round 0, 1, 0, -1
  assert.deepEqual(range(0, 7).map((r) => Math.round(derivativeAtZero(sinSeries, r)) + 0), [0, 1, 0, -1, 0, 1, 0, -1]);
  assert.deepEqual(range(0, 7).map((r) => Math.round(derivativeAtZero(cosSeries, r)) + 0), [1, 0, -1, 0, 1, 0, -1, 0]);
  // the page's list of the five series, as written
  assert.ok(SOURCE.includes('{m:e^x=1+x+frac(x^2, 2!)+frac(x^3, 3!)+"..."+frac(x^r, r!)+"..."}'));
  assert.ok(SOURCE.includes('{m:sin x=x-frac(x^3, 3!)+frac(x^5, 5!)-"..."+frac((-1)^r*x^(2r+1), (2r+1)!)+"..."}'));
  assert.ok(SOURCE.includes('{m:cos x=1-frac(x^2, 2!)+frac(x^4, 4!)-"..."+frac((-1)^r*x^(2r), (2r)!)+"..."}'));
  assert.ok(SOURCE.includes('{m:ln(1+x)=x-frac(x^2, 2)+frac(x^3, 3)-"..."+frac((-1)^(r+1)x^r, r)+"..."}'));
  assert.ok(SOURCE.includes('{m:(1+x)^n=1+nx+frac(n(n-1), 2!)x^2+frac(n(n-1)(n-2), 3!)x^3+"..."}'));
});

test('the validity ranges the page states are what the partial sums do', () => {
  const partialSums = (coefficient, x, count) => { let total = 0; const sums = []; for (let r = 0; r < count; r += 1) { total += coefficient(r) * x ** r; sums.push(total); } return sums; };
  const lnCoefficient = (r) => (r === 0 ? 0 : (-1) ** (r + 1) / r);
  // e^x, sin x and cos x settle on the function for every x tried, large and negative included
  for (const x of [-5, -1, 0.5, 5, 10]) {
    assert.ok(near(partialSums((r) => 1 / factorial(r), x, 100).at(-1), Math.exp(x), 1e-9), `e^x ${x}`);
  }
  // ln(1 + x) settles inside -1 < x <= 1 (slowly at the ends), and does not outside
  for (const x of [-0.9, -0.5, 0.5, 0.9]) assert.ok(near(partialSums(lnCoefficient, x, 4000).at(-1), Math.log(1 + x), 1e-6), `ln ${x}`);
  assert.ok(Math.abs(partialSums(lnCoefficient, 1, 20001).at(-1) - Math.LN2) < 1e-4, 'x = 1 gives ln 2');
  const atMinusOne = partialSums(lnCoefficient, -1, 4000);
  assert.ok(atMinusOne.at(-1) < -8 && atMinusOne.at(-1) < atMinusOne[1999], 'x = -1 runs off to minus infinity (ln 0 is not defined)');
  const atTwo = partialSums(lnCoefficient, 2, 60);
  assert.ok(Math.abs(atTwo.at(-1)) > 1e9 || Math.abs(atTwo.at(-2)) > 1e9, 'x = 2 does not settle');
  assert.ok(atTwo.slice(-4).every((value) => Math.abs(value - Math.log(3)) > 10), 'and is nowhere near ln 3');
  // the page's worked values: running totals at x = 2 are 2, 0, 2.67, -1.33, 5.07, and the terms 2, -2, 8/3, -4, 6.4
  assert.deepEqual(partialSums(lnCoefficient, 2, 6).slice(1).map((value) => roundTo(value, 2)), [2, 0, 2.67, -1.33, 5.07]);
  assert.ok(near(Math.log(3), 1.0986, 1e-4));
  // the binomial series: settles for |x| < 1, and does not for x = 2 when n = -1
  const geometric = partialSums((r) => (-1) ** r, 0.5, 400).at(-1);
  assert.ok(near(geometric, 1 / 1.5, 1e-9));
  assert.ok(Math.abs(partialSums((r) => (-1) ** r, 2, 30).at(-1) - 1 / 3) > 1e6, '(1 + x)^-1 at x = 2 does not settle on 1/3');
  // the range of a compound series: condition on the expression that replaces x
  const settlesOn = (coefficient, factor, x, target) => Math.abs(partialSums(coefficient, factor * x, 4000).at(-1) - target) < 1e-6;
  assert.ok(settlesOn(lnCoefficient, 3, 0.3, Math.log(1 + 3 * 0.3)), 'ln(1 + 3x) settles for x = 0.3, where 3x = 0.9');
  assert.ok(Math.abs(partialSums(lnCoefficient, 3 * 0.4, 60).at(-1) - Math.log(1 + 3 * 0.4)) > 100, 'but not for x = 0.4, where 3x = 1.2');
  assert.ok(settlesOn((r) => (-1) ** r, 4, 0.2, 1 / (1 + 4 * 0.2)), '(1 + 4x)^-1 settles for x = 0.2, where 4x = 0.8');
  assert.ok(Math.abs(partialSums((r) => (-1) ** r, 4 * 0.3, 60).at(-1) - 1 / (1 + 4 * 0.3)) > 100, 'but not for x = 0.3, where 4x = 1.2');
  assert.ok(settlesOn((r) => (-1) ** r, 5, 0.19, 1 / (1 + 5 * 0.19)) && Math.abs(partialSums((r) => (-1) ** r, 5 * 0.22, 60).at(-1) - 1 / (1 + 5 * 0.22)) > 10, 'the boundary for 5x is 1/5');
});

// ---- every typed answer, and every wrong answer that has a message ----
const covered = new Set();
/** The key is `answer`, and the wrong answers with messages are exactly `slips` (each worked out by the caller from the slip). */
function expectNumber(fragment, answer, slips = []) {
  const question = find(fragment);
  covered.add(question);
  assert.equal(question.mode, 'value', fragment);
  assert.equal(question.keys.length, 1, `${fragment}: one key`);
  assert.ok(near(valueOf(question.keys[0]), answer), `${fragment}: key ${question.keys[0]} should be ${answer}`);
  const wrongValues = question.wrongs.map((wrong) => valueOf(wrong.value)).sort((a, b) => a - b);
  const expected = [...slips].sort((a, b) => a - b);
  assert.equal(wrongValues.length, expected.length, `${fragment}: wrong answers ${question.wrongs.map((w) => w.value)} against slips ${expected}`);
  wrongValues.forEach((value, i) => assert.ok(near(value, expected[i]), `${fragment}: wrong answer ${value} is not the slip ${expected[i]}`));
  for (const slip of slips) assert.ok(!near(slip, answer), `${fragment}: slip ${slip} equals the answer`);
}
/** The sum of the first `count` terms of a series, at x. */
const firstTerms = (series, count, x) => series.slice(0, count).reduce((total, c, r) => total + c * x ** r, 0);

test('every typed answer is worked out again from the question, and each wrong answer is a real slip', () => {
  const eExp = expOf(X); const sinS = sinOf(X); const cosS = cosOf(X); const lnS = ln1p(X);
  const coefficient = (series, r) => series[r];
  // warm-up and recap
  expectNumber('Work out {m:frac(5!, 3!)}', factorial(5) / factorial(3), [5 - 3, factorial(5) / 3]);
  expectNumber('{m:f(x)=e^(3x)}. Work out {m:f\'(0)}', derivativeAtZero(expOf(scale(3, X)), 1), [1]);
  expectNumber('Work out {m:frac(n(n-1), 2)} when {m:n=-3}', (-3 * (-3 - 1)) / 2, [-((-3) * (-3 - 1)) / 2, ((-3) * (-3 + 1)) / 2]);
  expectNumber('{m:f(x)=sin x}. Work out {m:f\'\'\'(0)}', derivativeAtZero(sinS, 3), [1, Math.sin(0)]);
  expectNumber('Work out {m:frac(1, 2)-frac(1, 6)+frac(1, 24)}', 1 / 2 - 1 / 6 + 1 / 24, [1 / 2 + 1 / 6 + 1 / 24]);
  // lesson 1
  expectNumber('{m:f(x)=e^(3x)}. Work out {m:f\'\'(0)}', derivativeAtZero(expOf(scale(3, X)), 2), [derivativeAtZero(expOf(scale(3, X)), 1), 3 * 2]);
  expectNumber('{m:f(0)=2}, {m:f\'(0)=3} and {m:f\'\'(0)=8}', 8 / factorial(2), [8, 8 * factorial(2)]);
  const reciprocal = powerOf(add(constant(1), X), -1);
  expectNumber('{m:f(x)=(1+x)^(-1)} has {m:f\'\'(x)=2(1+x)^(-3)}', derivativeAtZero(reciprocal, 2), [-2]);
  assert.ok(near(2 * (1 + 0) ** -3, derivativeAtZero(reciprocal, 2)));
  const lnOneMinus = ln1p(scale(-1, X));
  expectNumber('{m:f(x)=ln(1-x)} has {m:f\'\'\'(x)=-2(1-x)^(-3)}', coefficient(lnOneMinus, 3), [derivativeAtZero(lnOneMinus, 3), derivativeAtZero(lnOneMinus, 3) / 3]);
  assert.ok(near(derivativeAtZero(lnOneMinus, 3), -2 * (1 - 0) ** -3));
  expectNumber('{m:f(x)=e^(-x)}. Work out {m:f\'\'\'(0)}', derivativeAtZero(expOf(scale(-1, X)), 3), [1, -3]);
  // lesson 2
  expectNumber('coefficient of {m:x^4} in the series of {m:e^x}', coefficient(eExp, 4), [1 / 4, 1]);
  expectNumber('coefficient of {m:x^5} in the series of {m:sin x}', coefficient(sinS, 5), [-coefficient(sinS, 5), 1 / factorial(4)]);
  expectNumber('coefficient of {m:x^6} in the series of {m:cos x}', coefficient(cosS, 6), [-coefficient(cosS, 6), -1 / factorial(5)]);
  expectNumber('coefficient of {m:x^2} in the series of {m:(1+x)^(-4)}', coefficient(powerOf(add(constant(1), X), -4), 2), [-coefficient(powerOf(add(constant(1), X), -4), 2), (-4 * -3) / 2]);
  expectNumber('coefficient of {m:x^5} in the series of {m:ln(1+x)}', coefficient(lnS, 5), [1 / factorial(5), -coefficient(lnS, 5)]);
  const threeHalves = powerOf(add(constant(1), X), 3 / 2);
  expectNumber('coefficient of {m:x^3} in the series of {m:(1+x)^(3/2)}', coefficient(threeHalves, 3), [(3 / 2) * (1 / 2) * (-1 / 2), -coefficient(threeHalves, 3)]);
  // lesson 3
  expectNumber('coefficient of {m:x^2} in the series of {m:e^(3x)}', coefficient(expOf(scale(3, X)), 2), [3 / 2, 9]);
  expectNumber('coefficient of {m:x^3} in the series of {m:sin 2x}', coefficient(sinOf(scale(2, X)), 3), [-2 / 6, -coefficient(sinOf(scale(2, X)), 3)]);
  expectNumber('coefficient of {m:x^2} in the series of {m:ln(1+3x)}', coefficient(ln1p(scale(3, X)), 2), [-3 / 2, 9 / 2]);
  const expTimesLn = multiply(eExp, lnS);
  expectNumber('coefficient of {m:x^2} in the series of {m:e^x ln(1+x)}', coefficient(expTimesLn, 2), [1 * 1, 1 * (-1 / 2)]);
  const expTimesCos = multiply(eExp, cosS);
  expectNumber('coefficient of {m:x^3} in the series of {m:e^x cos x}', coefficient(expTimesCos, 3), [1 / 6, 1 * (-1 / 2)]);
  expectNumber('coefficient of {m:x^4} in the series of {m:cos(x^2)}', coefficient(cosOf(multiply(X, X)), 4), [-1 / factorial(4), 1 / 2]);
  const lnDifference = subtract(lnS, ln1p(scale(-1, X)));
  expectNumber('coefficient of {m:x^5} in the series of {m:ln(1+x)-ln(1-x)}', coefficient(lnDifference, 5), [coefficient(lnS, 5), 0]);
  // lesson 4: ranges and estimates
  expectNumber('for which the series of {m:ln(1+6x)} is true', 1 / 6, [1, 6]);
  expectNumber('{m:(1+4x)^(-1)} is true for', 1 / 4, [4, 1]);
  expectNumber('to estimate {m:e^(0.5)}', roundTo(firstTerms(eExp, 4, 0.5), 3), [firstTerms(eExp, 3, 0.5), firstTerms(eExp, 2, 0.5)]);
  assert.ok(near(roundTo(firstTerms(eExp, 4, 0.5), 3), 1.646));
  expectNumber('to estimate {m:sin 0.3}', roundTo(firstTerms(sinS, 4, 0.3), 4), [0.3, roundTo(0.3 - 0.3 ** 3 / 2, 4)]);
  expectNumber('to estimate {m:ln 1.1}', roundTo(firstTerms(lnS, 4, 0.1), 4), [roundTo(firstTerms(lnS, 3, 0.1), 4), roundTo(0.1 + 0.1 ** 2 / 2 + 0.1 ** 3 / 3, 4)]);
  assert.ok(Math.abs(roundTo(firstTerms(lnS, 4, 0.1), 4) - Math.log(1.1)) < 1e-4);
  // lesson 5
  const tanS = tanOf(X);
  // e^(3x^2): f' = 6x f, f'' = 6f + 6x f'
  const expSquare = expOf(scale(3, multiply(X, X)));
  assert.ok(near(derivativeAtZero(expSquare, 1), 6 * 0 * 1));
  expectNumber('{m:f(x)=e^(3x^2)}, so {m:f\'=6xf}', derivativeAtZero(expSquare, 2), [0, 1]);
  assert.ok(near(derivativeAtZero(expSquare, 2), 6 * 1 + 6 * 0 * 0));
  expectNumber('For {m:f(x)=e^(3x^2)}, {m:f\'\'(0)=6}', coefficient(expSquare, 2), [derivativeAtZero(expSquare, 2), derivativeAtZero(expSquare, 2) * 2]);
  // the relationships used for tan x: f' = 1 + f^2, f'' = 2 f f', f''' = 2 f'^2 + 2 f f''
  const tanDerivative = (r) => Math.round(derivativeAtZero(tanS, r));
  assert.deepEqual([tanDerivative(0), tanDerivative(1), tanDerivative(2), tanDerivative(3)], [0, 1 + 0 ** 2, 2 * 0 * 1, 2 * 1 ** 2 + 2 * 0 * 0]);
  /** y' = right(x, y) solved as a series: (n + 1) c_(n+1) is the nth coefficient of x-part plus the y-part. */
  const solveDifferentialEquation = (yFactor, xFactor, start) => { const c = [start]; for (let n = 0; n < LENGTH - 1; n += 1) c.push((yFactor * c[n] + (n === 1 ? xFactor : 0)) / (n + 1)); return c; };
  // y' = x - y with y(0) = 2: y'' = 1 - y'
  const fallingY = solveDifferentialEquation(-1, 1, 2);
  expectNumber('{m:y\'=x-y} and {m:y=2} when {m:x=0}. Work out {m:y\'(0)}', derivativeAtZero(fallingY, 1), [2]);
  expectNumber('Differentiate {m:y\'=x-y} to get {m:y\'\'}', derivativeAtZero(fallingY, 2), [1 + derivativeAtZero(fallingY, 1), 1]);
  assert.ok(near(derivativeAtZero(fallingY, 2), 1 - derivativeAtZero(fallingY, 1)));
  expectNumber('For the same {m:y}, {m:y\'\'(0)=3}', coefficient(fallingY, 2), [derivativeAtZero(fallingY, 2)]);
  // e^(2 sin x): f' = 2 cos x f, f'' = -2 sin x f + 2 cos x f'
  const expTwoSin = expOf(scale(2, sinS));
  assert.ok(near(derivativeAtZero(expTwoSin, 1), 2));
  expectNumber('For {m:f(x)=e^(2 sin x)}, {m:f\'=2 cos xf}', derivativeAtZero(expTwoSin, 2), [derivativeAtZero(expTwoSin, 1)]);
  assert.ok(near(derivativeAtZero(expTwoSin, 2), -2 * 0 * 1 + 2 * 1 * 2));
  const twoSinCube = coefficient(power(scale(2, sinS), 3), 3) / 6;
  expectNumber('with {m:u=2 sin x=2x-frac(x^3, 3)}', coefficient(expTwoSin, 3), [twoSinCube, coefficient(scale(2, sinS), 3)]);
  assert.equal(coefficient(power(scale(2, sinS), 2), 3), 0, 'u^2 has no x^3 term');
  // flip it
  const fromSeries = [4, 3, -6];
  expectNumber('begins {m:4+3x-6x^2+"..."}', factorial(2) * fromSeries[2], [fromSeries[2], -factorial(2) * fromSeries[2]]);
  expectNumber('is {m:frac(5, 6)}. Work out {m:f\'\'\'(0)}', factorial(3) * (5 / 6), [5 / 6, 6 * 5]);
  const findA = (target, build, from = 1, to = 40) => range(from, to).filter((a) => near(build(a), target));
  assert.deepEqual(findA(18, (a) => coefficient(expOf(scale(a, X)), 2)), [6]);
  expectNumber('where {m:a>0}, is 18', 6, [6 ** 2, 18 / 2]);
  assert.deepEqual(findA(-25 / 2, (a) => coefficient(ln1p(scale(a, X)), 2)), [5]);
  expectNumber('series of {m:ln(1+ax)}, where {m:a>0}, is {m:-frac(25, 2)}', 5, [5 ** 2, 25 / 2]);
  const exponentialSum = range(0, 40).reduce((total, r) => total + 2 ** r / factorial(r), 0);
  expectNumber('equals {m:e^k}. Find {m:k}', Math.round(Math.log(exponentialSum)), [1]);
  assert.ok(near(Math.log(exponentialSum), 2, 1e-9));
  // mixed review
  expectNumber('coefficient of {m:x^2} in the series of {m:e^(-3x)}', coefficient(expOf(scale(-3, X)), 2), [-coefficient(expOf(scale(-3, X)), 2), 9]);
  expectNumber('coefficient of {m:x^4} in the series of {m:cos 3x}', coefficient(cosOf(scale(3, X)), 4), [3 ** 2 / factorial(4), -coefficient(cosOf(scale(3, X)), 4)]);
  const inverseThreeHalves = powerOf(add(constant(1), X), -3 / 2);
  expectNumber('coefficient of {m:x^3} in the series of {m:(1+x)^(-3/2)}', coefficient(inverseThreeHalves, 3), [-coefficient(inverseThreeHalves, 3), (-3 / 2) * (-5 / 2) * (-7 / 2)]);
  expectNumber('coefficient of {m:x^3} in the series of {m:e^x ln(1+x)}', coefficient(expTimesLn, 3), [1 / 3 - 1 / 2, 1 / 3 + 1 / 2 + 1 / 2]);
  expectNumber('to estimate {m:sin 0.1}', roundTo(firstTerms(sinS, 4, 0.1), 5), [0.1, roundTo(0.1 - 0.1 ** 3 / 2, 4)]);
  assert.ok(Math.abs(roundTo(firstTerms(sinS, 4, 0.1), 5) - Math.sin(0.1)) < 1e-5);
  expectNumber('{m:(1+5x)^(1/3)} is true for', 1 / 5, [5, 1]);
  expectNumber('to estimate {m:tan 0.3}', roundTo(firstTerms(tanS, 4, 0.3), 3), [0.3, roundTo(0.3 + 0.3 ** 3, 3)]);
  assert.ok(Math.abs(roundTo(firstTerms(tanS, 4, 0.3), 3) - Math.tan(0.3)) < 5e-4);
  const fourthRoot = powerOf(add(constant(1), X), 1 / 4);
  expectNumber('{m:f(x)=(1+x)^(1/4)} has', coefficient(fourthRoot, 2), [-3 / 16, 3 / 32]);
  assert.ok(near(derivativeAtZero(fourthRoot, 2), -3 / 16));
  // exam style
  const lnTwo = ln1p(scale(2, X));
  expectNumber('{m:f(x)=ln(1+2x)}. Work out {m:f\'\'(0)}', derivativeAtZero(lnTwo, 2), [-derivativeAtZero(lnTwo, 2), -2]);
  expectNumber('The series in (b) is true for {m:b<x<=a}', -1 / 2, [-1, -2]);
  expectNumber('coefficient of {m:x^2} in the series of {m:e^(4x)}', coefficient(expOf(scale(4, X)), 2), [16, 1 / 2]);
  const lnCos = lnOf(cosS);
  expectNumber('to estimate {m:ln(cos 0.3)}', roundTo(firstTerms(lnCos, 5, 0.3), 4), [roundTo(firstTerms(lnCos, 3, 0.3), 4), roundTo(-(0.3 ** 2) / 2 - 0.3 ** 4 / 4, 4)]);
  assert.ok(Math.abs(roundTo(firstTerms(lnCos, 5, 0.3), 4) - Math.log(Math.cos(0.3))) < 1e-4);
  const doubleY = solveDifferentialEquation(2, 1, 1);
  expectNumber('{m:y\'=2y+x} and {m:y=1} when {m:x=0}', derivativeAtZero(doubleY, 2), [4, derivativeAtZero(doubleY, 1)]);
  expectNumber('coefficient of {m:x^2} in the series of {m:(1+x)^(-3/2)}', coefficient(inverseThreeHalves, 2), [-coefficient(inverseThreeHalves, 2), (-3 / 2) * (-5 / 2)]);
  expectNumber('The series in (b) is true for {m:abs(x)<a}', 1 / 3, [3, 1]);
  expectNumber('to estimate {m:ln 1.5}', roundTo(firstTerms(lnS, 4, 0.5), 3), [firstTerms(lnS, 3, 0.5), roundTo(0.5 + 0.5 ** 2 / 2 + 0.5 ** 3 / 3, 3)]);
  // every typed question has been covered, once
  const missed = typed.filter((question) => !covered.has(question)).map((question) => plain(question.text).slice(0, 60));
  assert.deepEqual(missed, []);
  assert.equal(covered.size, typed.length);
});

test('the three rounded answers are those a student gets with the stated terms, to the stated places', () => {
  assert.equal(roundTo(0.5 + 0.125 + 0.5 ** 3 / 6 + 1, 3), 1.646);
  assert.equal(roundTo(0.3 - 0.3 ** 3 / 6, 4), 0.2955);
  assert.equal(roundTo(0.1 - 0.1 ** 2 / 2 + 0.1 ** 3 / 3, 4), 0.0953);
  assert.equal(roundTo(-(0.3 ** 2) / 2 - 0.3 ** 4 / 12, 4), -0.0457);
  assert.equal(roundTo(0.5 - 0.125 + 0.5 ** 3 / 3, 3), 0.417);
});

test('no wrong answer with its own message is also a right answer, and every message says something', () => {
  const clashes = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      if (matches(wrong.value, question.keys, question.mode)) clashes.push(`[${question.mode}] "${wrong.value}" is also right for ${question.keys.join(' ; ')}`);
      assert.ok(plain(wrong.message).length > 25, `message for ${wrong.value} is too short`);
    }
  }
  assert.deepEqual(clashes, []);
  const withMessages = typed.filter((question) => question.wrongs.length > 0).length;
  assert.equal(withMessages, typed.length, 'every typed question has at least one named slip');
});

test('every accepted answer is accepted by the checker, and every typed question uses the value mode', () => {
  const rejected = [];
  for (const question of typed) for (const key of question.keys) if (!matches(key, question.keys, question.mode)) rejected.push(`[${question.mode}] ${key}`);
  assert.deepEqual(rejected, []);
  assert.deepEqual([...new Set(typed.map((question) => question.mode))], ['value']);
  // the same number typed as a decimal is accepted for a fraction key
  assert.ok(matches('0.0625', ['1/16'], 'value'));
  assert.ok(matches('0.5', ['1/2'], 'value'));
});

// ---- the multiple-choice questions: each claim is tested with numbers ----
const optionsOf = (question) => [...question.block.matchAll(/<li data-(correct|why="[^"]*")>([\s\S]*?)<\/li>/g)].map((found) => ({ correct: found[1] === 'correct', text: found[2], why: found[1] === 'correct' ? '' : found[1].slice(5, -1) }));
const choiceWith = (fragment) => {
  const hits = choices.filter((entry) => plain(entry.text).includes(plain(fragment)));
  assert.equal(hits.length, 1, `exactly one multiple-choice question contains ${fragment} (found ${hits.length})`);
  return hits[0];
};
/** Each option is a function of r (or of the series); exactly the options that match the truth must be marked correct. */
function checkOptions(fragment, agrees) {
  const options = optionsOf(choiceWith(fragment));
  assert.equal(options.length, agrees.length, fragment);
  options.forEach((option, i) => assert.equal(agrees[i], option.correct, `${fragment}: option ${i + 1} should ${option.correct ? '' : 'not '}be right`));
}

test('the formula and claim options of the multiple-choice questions are right or wrong as marked', () => {
  const sinS = sinOf(X); const cosS = cosOf(X); const lnS = ln1p(X);
  // the coefficient of x^r: f^(r)(0)/r!, shown with e^(2x), whose r-th derivative at 0 is 2^r
  const truth = expOf(scale(2, X));
  const rs = range(1, 8);
  checkOptions('Which is the coefficient of {m:x^r} in the Maclaurin series', [
    rs.every((r) => near(2 ** r / factorial(r), truth[r])),
    rs.every((r) => near(2 ** r * factorial(r), truth[r])),
    rs.every((r) => near(2 ** r / r, truth[r])),
  ]);
  // ln x at 0
  // ln 0 is not a number, so there is no f(0); ln is differentiable at 2 (slope 1/2); e^x is not a polynomial and has a series
  assert.equal(Math.log(0), -Infinity);
  const lnSlopeAtTwo = (Math.log(2 + 1e-6) - Math.log(2 - 1e-6)) / 2e-6;
  assert.ok(near(lnSlopeAtTwo, 0.5, 1e-6));
  assert.ok(near(evaluate(expOf(X), 1), Math.E, 1e-9));
  const exponentialIsAPolynomial = expOf(X).slice(8).every((c) => near(c, 0));
  assert.equal(exponentialIsAPolynomial, false);
  checkOptions('Why can there be no Maclaurin series for {m:f(x)=ln x}?', [!Number.isFinite(Math.log(0)), !Number.isFinite(lnSlopeAtTwo), exponentialIsAPolynomial]);
  // cos x: first terms of the options
  const matchesSeries = (coefficients) => coefficients.every((c, r) => near(c, cosS[r]));
  checkOptions('Which of these is the series of {m:cos x}?', [
    matchesSeries([1, 0, -1 / 2, 0, 1 / 24]),
    [0, 1, 0, -1 / 6, 0, 1 / 120].every((c, r) => near(c, cosS[r])),
    [1, 0, 1 / 2, 0, 1 / 24].every((c, r) => near(c, cosS[r])),
  ]);
  assert.ok([0, 1, 0, -1 / 6, 0, 1 / 120].every((c, r) => near(c, sinS[r])), 'the second option is the series of sin x');
  // the general term of ln(1 - x)
  const lnMinus = ln1p(scale(-1, X));
  const lnTerm = (formula) => range(1, 12).every((r) => near(formula(r), lnMinus[r]));
  checkOptions('Which is the general term of {m:ln(1-x)}?', [lnTerm((r) => -1 / r), lnTerm((r) => (-1) ** (r + 1) / r), lnTerm((r) => -1 / factorial(r))]);
  assert.ok(range(1, 12).every((r) => near((-1) ** (r + 1) / r, lnS[r])), 'the second option is the general term of ln(1 + x)');
  // e^(x^2)
  const expSquared = expOf(multiply(X, X));
  checkOptions('How do you find the series of {m:e^(x^2)}?', [
    [1, 0, 1, 0, 1 / 2].every((c, r) => near(c, expSquared[r])),
    [1, 2, 2].every((c, r) => near(c, expSquared[r])),
    range(0, 5).every((r) => near(power(expOf(X), 2)[r], expSquared[r])),
  ]);
  assert.ok([1, 2, 2].every((c, r) => near(c, expOf(scale(2, X))[r])), 'the second option is e^(2x)');
  assert.ok(range(0, 5).every((r) => near(power(expOf(X), 2)[r], expOf(scale(2, X))[r])), 'squaring e^x gives e^(2x)');
  // the range of ln(1 + x): -1 < x <= 1 (x = 1 is in, x = -1 is out)
  const lnPartial = (x, count) => range(1, count).reduce((total, r) => total + (-1) ** (r + 1) * x ** r / r, 0);
  const inRange = (x) => Number.isFinite(Math.log(1 + x)) && Math.abs(lnPartial(x, 4000) - Math.log(1 + x)) < 1e-3;
  assert.ok(inRange(1) && !Number.isFinite(Math.log(1 + -1)));
  const lnRangeIsOpenBelowClosedAbove = inRange(1) && !inRange(-1) && !inRange(1.5) && inRange(0.9) && inRange(-0.9);
  const lnRangeIsClosedBelowOpenAbove = inRange(-1) && !inRange(1);
  const lnRangeIsEverything = [-2, -1, 0, 1, 2, 5].every(inRange);
  checkOptions('For which values of {m:x} is the series of {m:ln(1+x)} true?', [lnRangeIsOpenBelowClosedAbove, lnRangeIsClosedBelowOpenAbove, lnRangeIsEverything]);
  // e^x for every x, including negative ones
  const expPartial = (x) => range(0, 80).reduce((total, r) => total + x ** r / factorial(r), 0);
  const expWorks = (x) => near(expPartial(x), Math.exp(x), 1e-7);
  const everyX = [-8, -1, 0, 0.5, 3, 12];
  const worksOnlyInsideOne = !everyX.filter((x) => Math.abs(x) >= 1).some(expWorks);
  const worksOnlyForNonNegative = !everyX.filter((x) => x < 0).some(expWorks);
  checkOptions('For which values of {m:x} is the series of {m:e^x} true?', [everyX.every(expWorks), worksOnlyInsideOne, worksOnlyForNonNegative]);
  checkOptions('For which values of {m:x} is the series of {m:e^(-x)} true?', [
    everyX.every((x) => expWorks(-x)),
    !everyX.filter((x) => x < -1 || x > 1).some((x) => expWorks(-x)),
    !everyX.filter((x) => Math.abs(x) >= 1).some((x) => expWorks(-x)),
  ]);
  // why x = 1.5 cannot be used for ln 2.5
  assert.ok(Math.abs(lnPartial(1.5, 400)) > 1e9 || Math.abs(lnPartial(1.5, 399)) > 1e9);
  assert.ok(near(Math.log(2.5), 0.9163, 1e-4));
  checkOptions('Why can the series of {m:ln(1+x)} not be used with {m:x=1.5} to find {m:ln 2.5}?', [!inRange(1.5), Number.isNaN(Math.log(2.5)), lnS.slice(3).every((c) => near(c, 0))]);
  // the derivative of e^(tan x), at several points, by a small difference
  const f = (x) => Math.exp(Math.tan(x));
  const slope = (x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
  const optionsAgree = (formula) => [0.3, 1, -1.1, 0.7].every((x) => Math.abs(formula(x) - slope(x)) < 1e-4 * Math.max(1, Math.abs(slope(x))));
  checkOptions('What is {m:f\'} for {m:f(x)=e^(tan x)}', [optionsAgree((x) => f(x) / Math.cos(x) ** 2), optionsAgree((x) => f(x)), optionsAgree((x) => Math.tan(x) * f(x))]);
  // 1 - x^2/2 + x^4/24 is cos x, and e^(-x^2/2) has x^4 coefficient 1/8
  const gaussian = expOf(scale(-1 / 2, multiply(X, X)));
  assert.ok(near(gaussian[4], 1 / 8) && near(cosS[4], 1 / 24));
  checkOptions('is the series of which function?', [[1, 0, -1 / 2, 0, 1 / 24].every((c, r) => near(c, cosS[r])), [1, 0, -1 / 2, 0, 1 / 24].every((c, r) => near(c, sinS[r])), [1, 0, -1 / 2, 0, 1 / 24].every((c, r) => near(c, gaussian[r]))]);
  // general term of sin 4x
  const sinTwo = sinOf(scale(4, X));
  const sinTwoTerm = (coefficientOf) => range(0, 6).every((r) => near(coefficientOf(r), sinTwo[2 * r + 1]));
  checkOptions('Which is the general term of the series of {m:sin 4x}?', [
    sinTwoTerm((r) => (-1) ** r * 4 ** (2 * r + 1) / factorial(2 * r + 1)),
    sinTwoTerm((r) => (-1) ** r / factorial(2 * r + 1)),
    sinTwoTerm((r) => (-1) ** r * 4 / factorial(2 * r + 1)),
  ]);
  assert.ok(range(0, 6).every((r) => near((-1) ** r / factorial(2 * r + 1), sinS[2 * r + 1])), 'the second option is the general term of sin x');
});

test('the claims of the spot-the-mistake questions hold', () => {
  const expFive = expOf(scale(5, X));
  // Ana: the x^2 coefficient of e^(5x) is f''(0)/2! = 25/2, not 25
  assert.equal(Math.round(derivativeAtZero(expFive, 2)), 25);
  assert.ok(near(expFive[2], 25 / 2) && !near(expFive[2], 25));
  // Ben: the x^3 term of sin x is negative
  assert.equal(Math.round(derivativeAtZero(sinOf(X), 3)), -1);
  assert.ok(sinOf(X)[3] < 0 && sinOf(X)[5] > 0 && sinOf(X)[7] < 0);
  // Cara: x = 5 gives terms 5, -25/2, 125/3 ... which grow
  const termsAtFive = range(1, 6).map((r) => (-1) ** (r + 1) * 5 ** r / r);
  assert.deepEqual(termsAtFive.slice(0, 2), [5, -12.5]);
  assert.ok(near(termsAtFive[2], 125 / 3));
  assert.ok(Math.abs(termsAtFive[5]) > Math.abs(termsAtFive[2]));
  // Dev: e^(6x) is 1 at x = 0, but six times the series of e^x is 6
  assert.equal(Math.exp(6 * 0), 1);
  assert.equal(6 * evaluate(expOf(X), 0), 6);
  assert.deepEqual(expOf(scale(6, X)).slice(0, 3), [1, 6, 18]);
  // Eve: x^3 * x^3 is x^6; the pairs for x^3 in e^(-2x) sin x are (2x^2)(x) and (1)(-x^3/6), making 11/6
  assert.ok(near(expOf(scale(-2, X))[2], 2) && near(expOf(scale(-2, X))[3], -4 / 3));
  assert.ok(near((-4 / 3) * (-1 / 6), 2 / 9));
  const product = multiply(expOf(scale(-2, X)), sinOf(X));
  assert.ok(near(product[3], 2 - 1 / 6) && near(product[3], 11 / 6));
  // the e^x terms at x = 10 grow up to r = 9, the r = 10 term equals the r = 9 term, and they shrink after that
  const termAtTen = (r) => 10 ** r / factorial(r);
  assert.ok(range(1, 9).every((r) => termAtTen(r) > termAtTen(r - 1)) && near(termAtTen(10), termAtTen(9)) && range(11, 20).every((r) => termAtTen(r) < termAtTen(r - 1)));
  assert.equal(sinOf(X)[0], 0);
  assert.equal(sinOf(X)[2], 0);
  assert.ok(near(1 / 6 * (-1 / 6), -1 / 36));
  // Finn: the derivative of sqrt(x) is 1/(2 sqrt(x)), which is not a number at 0
  assert.equal(1 / (2 * Math.sqrt(0)), Infinity);
  const slopeOfSquareRoot = (x) => (Math.sqrt(x + x / 1000) - Math.sqrt(x)) / (x / 1000);
  assert.ok(slopeOfSquareRoot(1e-4) > 49 && slopeOfSquareRoot(1e-8) > 4900, 'the slope of the square root grows without limit towards 0');
});

// ---- the results the worked examples state ----
test('the series the worked examples and the exam solutions state are what the engine builds', () => {
  const rounded = (series, count) => series.slice(0, count).map((value) => roundTo(value, 9));
  const fractions = (...values) => values.map((value) => roundTo(value, 9));
  // lesson 1: e^x; ln(1 + x) with derivatives 0, 1, -1, 2; e^(2x) with derivatives 1, 2, 4, 8
  assert.deepEqual(range(0, 7).map((r) => Math.round(derivativeAtZero(expOf(X), r))), range(0, 7).map(() => 1));
  assert.deepEqual(range(0, 3).map((r) => Math.round(derivativeAtZero(ln1p(X), r))), [0, 1, -1, 2]);
  assert.deepEqual(range(0, 3).map((r) => Math.round(derivativeAtZero(expOf(scale(2, X)), r))), [1, 2, 4, 8]);
  assert.deepEqual(rounded(expOf(scale(2, X)), 4), fractions(1, 2, 2, 4 / 3));
  // lesson 2: coefficient of x^8 in cos x, and (1+x)^(1/2) = 1 + x/2 - x^2/8
  assert.ok(near(cosOf(X)[8], 1 / 40320) && factorial(8) === 40320);
  assert.ok(near(sinOf(X)[7], -1 / factorial(7)), 'x^7 in sin x has r = 3');
  assert.deepEqual(rounded(powerOf(add(constant(1), X), 1 / 2), 3), fractions(1, 1 / 2, -1 / 8));
  assert.ok(near(derivativeAtZero(powerOf(add(constant(1), X), 1 / 2), 2), -1 / 4));
  // lesson 3: e^(-2x), e^x sin x, ln(1+x) - ln(1-x), cos 2x
  assert.deepEqual(rounded(expOf(scale(-2, X)), 4), fractions(1, -2, 2, -4 / 3));
  assert.deepEqual(rounded(multiply(expOf(X), sinOf(X)), 4), fractions(0, 1, 1, 1 / 3));
  assert.deepEqual(rounded(subtract(ln1p(X), ln1p(scale(-1, X))), 4), fractions(0, 2, 0, 2 / 3));
  assert.deepEqual(ln1p(scale(-1, X)).slice(1, 4).map((value) => roundTo(value, 9)), fractions(-1, -1 / 2, -1 / 3));
  assert.deepEqual(rounded(cosOf(scale(2, X)), 5), fractions(1, 0, -2, 0, 2 / 3));
  // a series inside a series: ln(1 + sin x) = x - x^2/2 + x^3/6
  assert.deepEqual(rounded(ln1p(sinOf(X)), 4), fractions(0, 1, -1 / 2, 1 / 6));
  // lesson 4: the estimate of e^0.2 by four terms, the total for e^0.1 by three, the next term
  assert.ok(near(firstTerms(expOf(X), 4, 0.2), 1.2213333333, 1e-9) && roundTo(firstTerms(expOf(X), 4, 0.2), 3) === 1.221 && roundTo(Math.exp(0.2), 3) === 1.221);
  assert.ok(near(Math.exp(0.2), 1.221403, 1e-6));
  assert.ok(near(firstTerms(expOf(X), 3, 0.1), 1.105) && near(0.1 ** 3 / 6, 0.000166667, 1e-6));
  assert.ok(Math.exp(0.1) - firstTerms(expOf(X), 3, 0.1) < 0.0002);
  // lesson 5: tan x, y' = x + y, e^(sin x)
  assert.deepEqual(rounded(tanOf(X), 5), fractions(0, 1, 0, 1 / 3, 0));
  assert.deepEqual(rounded(solveY(1, 1, 1), 4), fractions(1, 1, 1, 1 / 3));
  assert.deepEqual([0, 1, 2, 3].map((r) => Math.round(derivativeAtZero(solveY(1, 1, 1), r))), [1, 1, 2, 2]);
  assert.deepEqual(rounded(expOf(sinOf(X)), 4), fractions(1, 1, 1 / 2, 0));
  assert.deepEqual([0, 1, 2, 3].map((r) => Math.round(derivativeAtZero(expOf(sinOf(X)), r))), [1, 1, 1, 0]);
  // flip it: 3 - 2x + 5x^2 - 7x^3 gives derivatives 3, -2, 10, -42; e^(ax) with a = 4 has x^2 coefficient 8; sum of 1 - 1/2 + ... is ln 2
  assert.deepEqual([3, -2, 5, -7].map((c, r) => c * factorial(r)), [3, -2, 10, -42]);
  assert.ok(near(expOf(scale(4, X))[2], 8));
  // exam: ln(1+2x), e^(2x) sin x, tan x, y' = 2y + x, (1+3x)^(-1/2)
  assert.deepEqual(range(0, 3).map((r) => Math.round(derivativeAtZero(ln1p(scale(2, X)), r))), [0, 2, -4, 16]);
  assert.deepEqual(rounded(ln1p(scale(2, X)), 4), fractions(0, 2, -2, 8 / 3));
  assert.deepEqual(rounded(multiply(expOf(scale(4, X)), sinOf(X)), 4), fractions(0, 1, 4, 47 / 6));
  assert.deepEqual(rounded(expOf(scale(4, X)), 4), fractions(1, 4, 8, 32 / 3));
  // ln(cos x): y' = -tan x, y'' = -1 - y'^2, derivatives 0, 0, -1, 0, -2, series -x^2/2 - x^4/12
  assert.deepEqual(range(0, 4).map((r) => Math.round(derivativeAtZero(lnOf(cosOf(X)), r)) + 0), [0, 0, -1, 0, -2]);
  assert.deepEqual(rounded(lnOf(cosOf(X)), 5).map((value) => value + 0), fractions(0, 0, -1 / 2, 0, -1 / 12));
  assert.deepEqual(rounded(solveY(2, 1, 1), 4), fractions(1, 2, 5 / 2, 5 / 3));
  assert.deepEqual([0, 1, 2, 3].map((r) => Math.round(derivativeAtZero(solveY(2, 1, 1), r))), [1, 2, 5, 10]);
  assert.deepEqual(rounded(powerOf(add(constant(1), X), -3 / 2), 3), fractions(1, -3 / 2, 15 / 8));
  assert.deepEqual(rounded(stretch(3, powerOf(add(constant(1), X), -3 / 2)), 3), fractions(1, -9 / 2, 135 / 8));
  assert.ok(near(Math.log(4), 2 * Math.LN2));
  assert.equal(roundTo(0.5 - 0.5 ** 2 / 2 + 0.5 ** 3 / 3, 3), 0.417);
  // the engine's own differential-equation solver satisfies y' = a y + x: check the series against the equation
  const y = solveY(2, 1, 1);
  const derivative = y.map((c, r) => (r + 1) * (y[r + 1] ?? 0)).slice(0, LENGTH - 1);
  derivative.forEach((value, r) => assert.ok(near(value, 2 * y[r] + (r === 1 ? 1 : 0)), `y' = 2y + x at power ${r}`));
});
/** The series of y with y' = yFactor * y + x and y(0) = start. */
function solveY(yFactor, xFactor, start) {
  const c = [start];
  for (let n = 0; n < LENGTH - 1; n += 1) c.push((yFactor * c[n] + (n === 1 ? xFactor : 0)) / (n + 1));
  return c;
}

// ---- plain-number arithmetic anywhere on the page ----
/** The value of a digits-only expression such as "frac(4*11, 2)", "7^3-1", "(-4)*1" or "3(1+2)"; undefined if it has any letter. */
function numericValue(source) {
  let text = source.replace(/\s+/g, '').replace(/(\d+)!/g, (whole, digits) => String(factorial(Number(digits))));
  if (!/^[\d+\-*/().^,frac]+$/.test(text) || /[a-z]/.test(text.replace(/frac/g, ''))) return undefined;
  for (let guard = 0; /frac\(/.test(text) && guard < 20; guard += 1) {
    text = text.replace(/frac\(([^(),]*(?:\([^()]*\)[^(),]*)*),([^()]*(?:\([^()]*\)[^()]*)*)\)/, '(($1)/($2))');
  }
  if (/frac/.test(text) || text.includes(',')) return undefined;
  text = text.replace(/\^/g, '**').replace(/(\d|\))\(/g, '$1*(');
  try { return new Function(`return (${text});`)(); } catch { return undefined; }
}

test('every plain-number equation in a hint, message, solution or mark scheme is true when added up again', () => {
  let checked = 0;
  const wrong = [];
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)\}/g)) {
    const parts = decode(found[1]).split('=');
    if (parts.length < 2 || parts.some((part) => part.trim() === '')) continue;
    const values = parts.map(numericValue);
    if (values.some((value) => value === undefined)) continue;
    checked += 1;
    if (!values.every((value) => near(value, values[0], 1e-6))) wrong.push(found[1]);
  }
  assert.deepEqual(wrong, []);
  assert.ok(checked >= 60, `only ${checked} number equations were checked`);
});

test('every blank in a "Now you finish it" example is the value written just before it', () => {
  const faded = [...SOURCE.matchAll(/<div class="worked faded">([\s\S]*?)<\/details>/g)].map((found) => found[1]);
  assert.equal(faded.length, 5, 'one faded example in each of the five lessons');
  const blanksOf = (block) => [...block.matchAll(/<span class="blank" data-answers="([^"]*)">/g)].map((found) => found[1]);
  const exp2 = expOf(scale(2, X));
  const sinS = sinOf(X);
  const cosTwo = cosOf(scale(2, X));
  const expSin = expOf(sinOf(X));
  // e^(2x): f''(0), f'''(0), 4 / 2!, 3!
  assert.deepEqual(blanksOf(faded[0]).map(Number), [derivativeAtZero(exp2, 2), derivativeAtZero(exp2, 3), 4 / factorial(2), factorial(3)]);
  // sin x: f'(0), f''(0), f'''(0), 3!
  assert.deepEqual(blanksOf(faded[1]).map(Number), [derivativeAtZero(sinS, 1), derivativeAtZero(sinS, 2), derivativeAtZero(sinS, 3), factorial(3)].map((value) => value + 0));
  // cos 2x: (2x)^2 = 4x^2, 4 / 2!, (2x)^4 = 16x^4, 4!, and the x^4 coefficient 16/24 = 2/3 is what the check line says
  assert.deepEqual(blanksOf(faded[2]).map(Number), [2 ** 2, 4 / factorial(2), 2 ** 4, factorial(4)]);
  assert.ok(near(cosTwo[4], 16 / 24) && near(cosTwo[2], -2));
  // e^0.1: 0.1^2, 0.01 / 2, 1 + 0.1 + 0.005, 0.1^3
  assert.deepEqual(blanksOf(faded[3]).map(Number), [0.1 ** 2, 0.01 / 2, 1 + 0.1 + 0.005, 0.1 ** 3].map((value) => roundTo(value, 6)));
  // e^(sin x): f'(0), f''(0), f'''(0), 2!
  assert.deepEqual(blanksOf(faded[4]).map(Number), [derivativeAtZero(expSin, 1), derivativeAtZero(expSin, 2), Math.round(derivativeAtZero(expSin, 3)), factorial(2)]);
  // and the blanks that follow a plain-number sum are that sum
  let checked = 0;
  for (const found of SOURCE.matchAll(/\{m:([^{}]*)=\}<span class="blank" data-answers="([^"]*)">/g)) {
    const value = numericValue(decode(found[1]).split('=').pop());
    if (value === undefined) continue;
    checked += 1;
    assert.ok(near(value, Number(found[2]), 1e-9), `${found[1]} is ${value}, not ${found[2]}`);
  }
  assert.ok(checked >= 10, `${checked} blanks follow a plain-number sum`);
});

// ---- structure ----
test('no maths shorthand reads "!=" as a factorial (it would be drawn as "not equal"), and no attribute holds maths shorthand', () => {
  assert.doesNotMatch(SOURCE, /!=/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*\{m:/);
  assert.doesNotMatch(SOURCE, /data-if="[^"]*\{m:/);
  assert.doesNotMatch(SOURCE, /data-why="[^"]*[<>]/);
});

test('every question has hints and a worked solution, and every multiple-choice question has one right option and a reason for each other option', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = plain(question.text).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
    if (question.type === 'mc') {
      const rights = question.block.match(/<li data-correct>/g) ?? [];
      const reasons = question.block.match(/<li data-why="[^"]+">/g) ?? [];
      if (rights.length !== 1) problems.push(`${name}: ${rights.length} right options`);
      if (reasons.length < 2) problems.push(`${name}: fewer than two reasons`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 75, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 7, 'a check set after each of five lessons, and one each for flip it and mixed review');
  for (const heading of ['Warm-up: what do you remember?', 'Flip it: from the series back to the function', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const spot = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  assert.ok((spot.match(/<div class="q"/g) ?? []).length >= 6, 'six spot-the-mistake questions');
  assert.equal((spot.match(/data-type="mc"/g) ?? []).length, (spot.match(/<div class="q"/g) ?? []).length);
  const mixed = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixed.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  assert.ok(typed.length >= 50 && choices.length >= 15 && proofs.length >= 5, `${typed.length} typed, ${choices.length} multiple-choice, ${proofs.length} written`);
  const flip = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flip.match(/<div class="q"/g) ?? []).length >= 6, 'six flip-it questions');
  assert.equal((SOURCE.match(/<section class="flip-section">/g) ?? []).length, 1);
  assert.match(SOURCE, /<h3>Forwards<\/h3>[\s\S]*<h3>Backwards<\/h3>/);
});

test('every numbered lesson has a Key idea, a worked example and a "Now you finish it" example, followed by its own check set', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
    assert.match(chunk, /<h3>Worked example/, `${heading}: titled worked example`);
  }
  const lessonThenCheck = [...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)];
  assert.equal(lessonThenCheck.length, 5);
  // each check set follows its own lesson: no other lesson heading in between
  for (const found of lessonThenCheck) assert.doesNotMatch(found[0].slice(found[0].indexOf('</h2>') + 5, -1), /<h2>\d+\./);
});

test('every exam part has a mark scheme with one line for each mark, and the marks in its text agree', () => {
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const parts = QUESTIONS.filter((question) => examSection.includes(question.block.slice(0, 200)));
  assert.ok(parts.length >= 14, `${parts.length} exam parts`);
  let totalMarks = 0;
  for (const part of parts) {
    const lines = [...(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1] ?? '').matchAll(/<li><b>([MAB])1<\/b>/g)];
    const stated = /\[(\d+) marks?\]/.exec(part.text);
    assert.ok(stated, `${plain(part.text).slice(0, 40)}: a mark total in the text`);
    assert.equal(part.marks, Number(stated[1]), 'data-marks agrees with the text');
    assert.equal(lines.length, part.marks, `${plain(part.text).slice(0, 40)}: one mark-scheme line per mark`);
    totalMarks += part.marks;
  }
  assert.equal(totalMarks, 35);
  const writtenParts = parts.filter((part) => part.type === 'show');
  assert.equal(writtenParts.length, 6, 'six written parts in the exam section');
  // every part ends with a final A1 or B1 (the answer)
  for (const part of parts) assert.match(/<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1].trim().replace(/<\/li>$/, '').split('<li>').at(-1), /<b>[AB]1<\/b>/);
});

test('the page names the boards carefully, the calculator advice and the earlier topics, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Maclaurin series appear in Further Maths specifications in different forms[^<]*Check your own specification and your own formula booklet/);
  assert.doesNotMatch(plain(SOURCE), /\b(AQA|Edexcel|OCR|MEI|Pearson)\b/, 'no board is named: the page says to check your own');
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.equal(SOURCE.split('{fig:').length, 4, 'three figures');
});

test('the figure draws sin x and its polynomials of degree 1, 3 and 5, and prints no coefficient', () => {
  assert.equal(SOURCE.split('{fig:maclaurin-sine}').length, 2, 'the figure is on the page once');
  const svg = FIGURES['maclaurin-sine']();
  // the polynomials again, from the page's standard series x - x^3/3! + x^5/5!
  const series = { 1: (x) => x, 3: (x) => x - x ** 3 / 6, 5: (x) => x - x ** 3 / 6 + x ** 5 / 120 };
  const expected = [['curve', Math.sin], ['curve-c', series[1]], ['curve-b', series[3]], ['tangent', series[5]]];
  assert.deepEqual(CURVES.map((curve) => curve.degree), [null, 1, 3, 5]);
  for (const degree of [1, 3, 5]) for (const x of [-2, -0.3, 0.7, 3]) assert.ok(Math.abs(sinPolynomial(degree)(x) - series[degree](x)) < 1e-12, `degree ${degree} at ${x}`);
  // the plot is 600 wide with 40 each side, and 420 high from 44 down
  const toGraph = (px, py) => [BOX.xmin + ((px - 40) / 520) * (BOX.xmax - BOX.xmin), BOX.ymax - ((py - 44) / 420) * (BOX.ymax - BOX.ymin)];
  for (const [className, curve] of expected) {
    const found = new RegExp(`<path class="${className}"[^>]* d="([^"]+)"`).exec(svg);
    assert.ok(found, `${className} is drawn`);
    const points = [...found[1].matchAll(/([0-9.]+) ([0-9.]+)/g)].map((pair) => toGraph(Number(pair[1]), Number(pair[2])));
    assert.ok(points.length > 100, `${className}: enough points`);
    for (const [x, y] of points) assert.ok(Math.abs(curve(x) - y) < 0.01, `${className}: (${x.toFixed(3)}, ${y.toFixed(3)}) is on its curve`);
  }
  assert.ok(svg.includes('<path class="tangent" stroke-dasharray='), 'the degree 5 curve is broken into dashes, not told apart by colour alone');
  const words = svg.replace(/<path[^>]*>/g, '').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(words, /\/\s*[0-9]|[0-9]!|x\^|\b120\b/, 'no coefficient is printed');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/differentiation-rules.html', '../a-level/binomial-general.html']);
  for (const link of links) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', link.split('/').pop()), 'utf8').length > 0, link);
});

test('the page covers the syllabus row (a polynomial built from derivatives, the standard series, where it is a good copy), and the later topics stay later', () => {
  const words = plain(SOURCE);
  for (const word of ['Maclaurin series', 'derivative', 'factorial', 'general term', 'standard series', 'compound function', 'product', 'substitut', 'estimate', 'range', 'tan x', 'differential equation']) assert.ok(words.includes(word), word);
  // Taylor series about a point other than 0, limits, and L'Hopital are the next topic, named only as "the next topic"
  assert.doesNotMatch(words, /l'h.pital|leibniz/i);
  assert.ok((words.match(/Taylor/g) ?? []).length <= 2, 'Taylor series belong to the next topic');
  assert.doesNotMatch(SOURCE, /data-answers="[^"]*[<>]/, 'no inequality is the answer to a question');
});

test('the pictures of ln(1 + x) use its own series: close inside the range, swinging away at x = 2', () => {
  assert.ok(Math.abs(lnPolynomial(6)(0.5) - Math.log(1.5)) < 2e-3, 'degree 6 is close at x = 0.5');
  assert.ok(Math.abs(lnPolynomial(6)(2) - Math.log(3)) > Math.abs(lnPolynomial(2)(2) - Math.log(3)), 'and worse than degree 2 at x = 2');
  const totals = [2, 0, 8 / 3, -4 / 3, 76 / 15];
  totals.forEach((total, index) => assert.ok(Math.abs(lnPolynomial(index + 1)(TOO_BIG.x) - total) < 1e-9, `total ${index + 1}`));
  const dots = [...FIGURES['maclaurin-too-big']().matchAll(/<circle class="pt" cx="[\d.]+" cy="([\d.]+)"/g)].map((found) => Number(found[1]));
  assert.equal(dots.length, 5);
  const pixelsPerUnit = (dots[1] - dots[0]) / (totals[0] - totals[1]);
  dots.forEach((dot, index) => assert.ok(Math.abs(dot - (dots[0] + pixelsPerUnit * (totals[0] - totals[index]))) < 0.05, `dot ${index + 1}`));
  for (const id of ['maclaurin-log-range', 'maclaurin-too-big']) assert.equal(SOURCE.split(`{fig:${id}}`).length, 2, `the page places ${id} once`);
});
