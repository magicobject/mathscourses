// Checks for the Further Pure "Series solutions and substitutions" page (src/pages/courses/further-pure/series-solutions-de.html)
// that a general test cannot make.
//
// Every number on the page is worked out again here, and never read from the page's own working:
//   - a small exact-arithmetic engine (fractions of BigInts, and power series with fraction coefficients) solves each equation by Picard
//     iteration, so every derivative at the starting point, every Taylor coefficient and every recurrence is an exact fraction;
//   - each equation is also written as a plain number-valued function and SOLVED NUMERICALLY (fourth-order Runge-Kutta, a step of
//     0.0005, error far below 1e-9). Every printed truncated series is compared with that numerical solution: it must lie within the
//     size of the terms it leaves out, and the long exact series must agree with it to 1e-7;
//   - the derivatives that a worked example claims (a product rule, a chain rule, x = e^t, z = x y, y = x z) are measured by finite
//     differences of real functions, never read from a formula;
//   - each named slip (a lost sign, a product-rule term left out, a division by n in place of n!) is written out here as its own
//     number, and must be what the wrong answer on the page says it is. No wrong answer is also a right one, and every message gives
//     the value it produces;
//   - every decimal answer is checked to be at least 0.0003 from a rounding boundary and to give the same answer when each step is
//     rounded as the student goes.
// Every multiple-choice question has exactly one true option, no two options are the same, and no correct option is the longest.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, threeTerms, fiveTerms, solution as figureSolution } from '../src/book/further/figures/series-solutions-de.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'series-solutions-de.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

const ENTITIES = { quot: '"', lt: '<', gt: '>', amp: '&', minus: '-' };
const decode = (text) => text.replace(/&([a-z]+);/gi, (whole, name) => ENTITIES[name] ?? whole);
const plain = (text) => text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const QUESTIONS = SOURCE.split(/(?=<section[ >])/).flatMap((chunk) => {
  const heading = /<h2>([^<]*)<\/h2>/.exec(chunk)?.[1] ?? '';
  return chunk.split(/(?=<div class="q")/).filter((block) => block.startsWith('<div class="q"')).map((block) => {
    const attributes = /^<div class="q"([^>]*)>/.exec(block)?.[1] ?? '';
    const read = (name) => { const found = new RegExp(`${name}="([^"]*)"`).exec(attributes); return found ? decode(found[1]) : undefined; };
    return {
      block,
      heading,
      type: read('data-type'),
      mode: read('data-mode') ?? 'value',
      marks: read('data-marks') === undefined ? undefined : Number(read('data-marks')),
      keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
      // each <li data-if="a;b"> is one slip written in several accepted forms: values holds them all
      wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].map((found) => ({ values: decode(found[1]).split(';').map((value) => value.trim()).filter(Boolean), message: plain(found[2]), html: found[2] })),
      text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
      options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
      ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
    };
  });
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const findIn = (headingStart, ...fragments) => {
  const hits = QUESTIONS.filter((question) => question.heading.startsWith(headingStart) && fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question in "${headingStart}" contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};
const find = (...fragments) => findIn('', ...fragments);

// ---- exact arithmetic: fractions of BigInts, and power series in t = x - a with fraction coefficients ----
const greatestCommonDivisor = (first, second) => { let a = first < 0n ? -first : first; let b = second < 0n ? -second : second; while (b) [a, b] = [b, a % b]; return a; };
class Fraction {
  constructor(numerator, denominator = 1n) {
    if (denominator === 0n) throw new Error('zero denominator');
    const divisor = greatestCommonDivisor(numerator, denominator) || 1n;
    const sign = denominator < 0n ? -1n : 1n;
    this.numerator = (sign * numerator) / divisor;
    this.denominator = (sign * denominator) / divisor;
  }
  plus(other) { return new Fraction(this.numerator * other.denominator + other.numerator * this.denominator, this.denominator * other.denominator); }
  minus(other) { return this.plus(other.times(new Fraction(-1n))); }
  times(other) { return new Fraction(this.numerator * other.numerator, this.denominator * other.denominator); }
  dividedBy(other) { return new Fraction(this.numerator * other.denominator, this.denominator * other.numerator); }
  isZero() { return this.numerator === 0n; }
  equals(other) { return this.minus(other).isZero(); }
  toNumber() { return Number(this.numerator) / Number(this.denominator); }
  toString() { return this.denominator === 1n ? `${this.numerator}` : `${this.numerator}/${this.denominator}`; }
}
const frac = (numerator, denominator = 1) => new Fraction(BigInt(numerator), BigInt(denominator));
const ZERO = frac(0);
const TERMS = 14;
const series = (...coefficients) => Array.from({ length: TERMS }, (_, index) => (coefficients[index] === undefined ? ZERO : (coefficients[index] instanceof Fraction ? coefficients[index] : frac(coefficients[index]))));
const constant = (value) => series(value);
const add = (first, second) => first.map((value, index) => value.plus(second[index]));
const subtract = (first, second) => first.map((value, index) => value.minus(second[index]));
const scale = (first, factor) => first.map((value) => value.times(factor instanceof Fraction ? factor : frac(factor)));
const multiply = (first, second) => first.map((_, index) => first.slice(0, index + 1).reduce((total, value, k) => total.plus(value.times(second[index - k])), ZERO));
const power = (first, count) => (count === 0 ? constant(1) : multiply(first, power(first, count - 1)));
const integrate = (first) => first.map((_, index) => (index === 0 ? ZERO : first[index - 1].dividedBy(frac(index))));
const differentiate = (first) => first.map((_, index) => (index + 1 < first.length ? first[index + 1].times(frac(index + 1)) : ZERO));
const factorial = (n) => (n <= 1 ? 1n : BigInt(n) * factorial(n - 1));
/** The series of e^(k t), cos(k t) and sin(k t) about t = 0. */
const expSeries = (k) => series(...Array.from({ length: TERMS }, (_, n) => new Fraction(BigInt(k) ** BigInt(n), factorial(n))));
const cosSeries = (k) => series(...Array.from({ length: TERMS }, (_, n) => (n % 2 === 1 ? ZERO : new Fraction(((n / 2) % 2 === 0 ? 1n : -1n) * BigInt(k) ** BigInt(n), factorial(n)))));
/** The variable x = a + t as a series in t. */
const variable = (centre) => series(centre, 1);
/** First order: y' = f(x, y), y(a) = start. f receives (x, y) as series in t = x - a. Picard iteration, exact. */
function solveFirstOrder(centre, start, rhs) {
  let y = constant(start);
  for (let pass = 0; pass < TERMS; pass += 1) y = add(constant(start), integrate(rhs(variable(centre), y)));
  return y;
}
/** Second order: y'' = f(x, y, y'), y(a) = start, y'(a) = slope. Picard iteration, exact. */
function solveSecondOrder(centre, start, slope, rhs) {
  let y = constant(start);
  let yPrime = constant(slope);
  for (let pass = 0; pass < TERMS; pass += 1) {
    yPrime = add(constant(slope), integrate(rhs(variable(centre), y, yPrime)));
    y = add(constant(start), integrate(yPrime));
  }
  return y;
}
/** y^(n)(a) = n! times the coefficient of t^n. */
const derivativeValue = (solution, order) => solution[order].times(new Fraction(factorial(order)));
const derivativeSeries = (solution, order) => (order === 0 ? solution : derivativeSeries(differentiate(solution), order - 1));
const evaluateSeries = (solution, t) => solution.reduceRight((total, coefficient) => total * t + coefficient.toNumber(), 0);
const sameSeries = (first, second, count = TERMS - 4) => first.slice(0, count).every((value, index) => value.equals(second[index]));
const asNumber = (value) => (value instanceof Fraction ? value.toNumber() : value);

// ---- numerical tools: nothing here uses a formula from the page ----
const FIRST_STEP = 1e-3;
const derivative = (fn, x) => (fn(x - 2 * FIRST_STEP) - 8 * fn(x - FIRST_STEP) + 8 * fn(x + FIRST_STEP) - fn(x + 2 * FIRST_STEP)) / (12 * FIRST_STEP);
const SECOND_STEP = 1e-2;
const secondDerivative = (fn, x) => (-fn(x + 2 * SECOND_STEP) + 16 * fn(x + SECOND_STEP) - 30 * fn(x) + 16 * fn(x - SECOND_STEP) - fn(x - 2 * SECOND_STEP)) / (12 * SECOND_STEP * SECOND_STEP);
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo = (value, places) => Math.round(value * 10 ** places) / 10 ** places;
const decimalText = (value, places) => roundTo(value, places).toFixed(places);
const e = Math.E;
const exp = Math.exp;
/** Fourth-order Runge-Kutta for y' = f(x, y) (order 1) or y'' = f(x, y, y') (order 2): y at xEnd. */
function rungeKutta(rhs, order, centre, start, xEnd) {
  const stepCount = Math.max(1, Math.round(Math.abs(xEnd - centre) / 5e-4));
  const step = (xEnd - centre) / stepCount;
  const slopeOf = (x, state) => (order === 1 ? [rhs(x, state[0])] : [state[1], rhs(x, state[0], state[1])]);
  const shifted = (state, slope, factor) => state.map((value, index) => value + factor * slope[index]);
  let state = order === 1 ? [start[0]] : [start[0], start[1]];
  for (let index = 0; index < stepCount; index += 1) {
    const x = centre + index * step;
    const first = slopeOf(x, state);
    const second = slopeOf(x + step / 2, shifted(state, first, step / 2));
    const third = slopeOf(x + step / 2, shifted(state, second, step / 2));
    const fourth = slopeOf(x + step, shifted(state, third, step));
    state = state.map((value, component) => value + (step / 6) * (first[component] + 2 * second[component] + 2 * third[component] + fourth[component]));
  }
  return state[0];
}
/** Bisection for a root of fn between low and high (fn changes sign). */
function bisect(fn, low, high) {
  let lowValue = fn(low);
  assert.ok(lowValue * fn(high) < 0, 'the root is bracketed');
  let from = low; let to = high;
  for (let round = 0; round < 60; round += 1) {
    const middle = (from + to) / 2;
    const middleValue = fn(middle);
    if (lowValue * middleValue <= 0) to = middle; else { from = middle; lowValue = middleValue; }
  }
  return (from + to) / 2;
}
const quadraticRoots = (linear, constantTerm) => { const discriminant = linear * linear - 4 * constantTerm; assert.ok(discriminant >= -1e-9, 'real roots'); return [(-linear + Math.sqrt(Math.max(discriminant, 0))) / 2, (-linear - Math.sqrt(Math.max(discriminant, 0))) / 2]; };
/** x^2 y'' + p x y' + q y applied to y = x^m, divided by x^m, measured by finite differences: a quadratic in m with leading coefficient 1. */
const eulerPolynomial = (p, q) => (m) => { const y = (x) => x ** m; const x = 1.7; return (x * x * secondDerivative(y, x) + p * x * derivative(y, x) + q * y(x)) / y(x); };
const eulerLinearCoefficient = (p, q) => { const polynomial = eulerPolynomial(p, q); return polynomial(1) - polynomial(0) - 1; };
const eulerConstantTerm = (p, q) => eulerPolynomial(p, q)(0);
const eulerRoots = (p, q) => quadraticRoots(eulerLinearCoefficient(p, q), eulerConstantTerm(p, q));
/** Whether an expression of x that must be zero is zero at several points. */
const vanishes = (residual, points = [0.7, 1.1, 1.6, 2.3]) => points.every((x) => Math.abs(residual(x)) < 1e-5);
const solveLinear2 = (matrix, target) => {
  const determinant = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  assert.ok(Math.abs(determinant) > 1e-9, 'the equations are independent');
  return [(target[0] * matrix[1][1] - matrix[0][1] * target[1]) / determinant, (matrix[0][0] * target[1] - target[0] * matrix[1][0]) / determinant];
};
/** The constants A and B that make A f1 + B f2 start at y(a) = y0, y'(a) = v0 (derivatives measured, not read from a formula). */
const constantsFor = ([firstFunction, secondFunction], a, y0, v0) => solveLinear2([[firstFunction(a), secondFunction(a)], [derivative(firstFunction, a), derivative(secondFunction, a)]], [y0, v0]);

// ---- a small calculator for typed answers: a fraction, an integer or a decimal ----
function keyValue(key) {
  if (key.includes('.')) return Number(key);
  const parts = /^(-?\d+)(?:\/(\d+))?$/.exec(key);
  assert.ok(parts, `unreadable key ${key}`);
  return frac(parts[1], parts[2] ?? 1);
}

// ---- every printed series: the equation as numbers (for Runge-Kutta) and as series (for the exact engine) ----
// centre and start are the starting point and values; rhs gets (x, y) or (x, y, y'); printed are the coefficients of (x - centre)^k exactly as the page
// prints them; derivatives are the values y(a), y'(a), ... when the page prints them.
const X = (centre) => variable(centre);
const SERIES_CASES = [
  { name: 'lesson 1: y\' = x + y^2', order: 1, centre: 0, start: [1], rhs: (x, y) => x + y * y, series: (x, y) => add(x, multiply(y, y)), printed: ['1', '1', '3/2', '4/3', '17/12'], derivatives: ['1', '1', '3', '8', '34'] },
  { name: 'lesson 1: y\' = 2x - y', order: 1, centre: 0, start: [3], rhs: (x, y) => 2 * x - y, series: (x, y) => subtract(scale(x, 2), y), printed: ['3', '-3', '5/2', '-5/6', '5/24'], derivatives: ['3', '-3', '5', '-5', '5'] },
  { name: 'lesson 1: y\' = y cos x', order: 1, centre: 0, start: [2], rhs: (x, y) => y * Math.cos(x), series: (x, y) => multiply(y, cosSeries(1)), printed: ['2', '2', '1', '0', '-1/4'], derivatives: ['2', '2', '2', '0', '-6'] },
  { name: 'lesson 1: y\' = x y about 1', order: 1, centre: 1, start: [2], rhs: (x, y) => x * y, series: (x, y) => multiply(x, y), printed: ['2', '2', '2', '4/3', '5/6'], derivatives: ['2', '2', '4', '8', '20'] },
  { name: 'lesson 1: y\' = x^2 + y', order: 1, centre: 0, start: [1], rhs: (x, y) => x * x + y, series: (x, y) => add(power(x, 2), y), printed: ['1', '1', '1/2', '1/2', '1/8'], derivatives: ['1', '1', '1', '3', '3'] },
  { name: 'lesson 2: y\'\' = x y + y\'', order: 2, centre: 0, start: [1, 2], rhs: (x, y, v) => x * y + v, series: (x, y, v) => add(multiply(x, y), v), printed: ['1', '2', '1', '1/2', '7/24'], derivatives: ['1', '2', '2', '3', '7'] },
  { name: 'lesson 2: y\'\' = e^x - y', order: 2, centre: 0, start: [0, 2], rhs: (x, y) => exp(x) - y, series: (x, y) => subtract(expSeries(1), y), printed: ['0', '2', '1/2', '-1/6', '0'], derivatives: ['0', '2', '1', '-1', '0'] },
  { name: 'lesson 2: y\'\' = x - y\'^2', order: 2, centre: 0, start: [0, 1], rhs: (x, y, v) => x - v * v, series: (x, y, v) => subtract(x, multiply(v, v)), printed: ['0', '1', '-1/2', '1/2', '-1/3'], derivatives: ['0', '1', '-1', '3', '-8'] },
  { name: 'lesson 2: y\'\' = 2y\' - y + x about 1', order: 2, centre: 1, start: [1, 3], rhs: (x, y, v) => 2 * v - y + x, series: (x, y, v) => add(subtract(scale(v, 2), y), x), printed: ['1', '3', '3', '5/3', '7/12'], derivatives: ['1', '3', '6', '10', '14'] },
  { name: 'lesson 2: y\'\' = 4y', order: 2, centre: 0, start: [1, 0], rhs: (x, y) => 4 * y, series: (x, y) => scale(y, 4), printed: ['1', '0', '2', '0', '2/3'], derivatives: ['1', '0', '4', '0', '16'] },
  { name: 'lesson 2: y\'\' = x - y', order: 2, centre: 0, start: [2, 0], rhs: (x, y) => x - y, series: (x, y) => subtract(x, y), printed: ['2', '0', '-1', '1/6', '1/12'], derivatives: ['2', '0', '-2', '1', '2'] },
  { name: 'lesson 3: y\'\' = x y, c0 = 1', order: 2, centre: 0, start: [1, 0], rhs: (x, y) => x * y, series: (x, y) => multiply(x, y), printed: ['1', '0', '0', '1/6', '0', '0', '1/180', '0'] },
  { name: 'lesson 3: y\'\' = x y, c1 = 1', order: 2, centre: 0, start: [0, 1], rhs: (x, y) => x * y, series: (x, y) => multiply(x, y), printed: ['0', '1', '0', '0', '1/12', '0', '0', '1/504'] },
  { name: 'lesson 3: y\'\' + x y\' + y = 0, c0 = 1', order: 2, centre: 0, start: [1, 0], rhs: (x, y, v) => -(x * v + y), series: (x, y, v) => scale(add(multiply(x, v), y), -1), printed: ['1', '0', '-1/2', '0', '1/8', '0', '-1/48'] },
  { name: 'lesson 3: y\'\' + x y\' + y = 0, c1 = 1', order: 2, centre: 0, start: [0, 1], rhs: (x, y, v) => -(x * v + y), series: (x, y, v) => scale(add(multiply(x, v), y), -1), printed: ['0', '1', '0', '-1/3', '0', '1/15', '0'] },
  { name: 'lesson 3: y\' = 2x y', order: 1, centre: 0, start: [1], rhs: (x, y) => 2 * x * y, series: (x, y) => scale(multiply(x, y), 2), printed: ['1', '0', '1', '0', '1/2', '0', '1/6'] },
  { name: 'lesson 3: y\'\' = x y, y = 2 and y\' = -3', order: 2, centre: 0, start: [2, -3], rhs: (x, y) => x * y, series: (x, y) => multiply(x, y), printed: ['2', '-3', '0', '1/3', '-1/4', '0', '1/90', '-1/168'], derivatives: ['2', '-3', '0', '2'] },
  { name: 'lesson 3: y\'\' - x y\' + 3y = 0, c1 = 1 (the odd part stops)', order: 2, centre: 0, start: [0, 1], rhs: (x, y, v) => x * v - 3 * y, series: (x, y, v) => subtract(multiply(x, v), scale(y, 3)), printed: ['0', '1', '0', '-1/3', '0', '0', '0', '0', '0', '0'] },
  { name: 'lesson 3: y\'\' = x^2 y, c0 = 1', order: 2, centre: 0, start: [1, 0], rhs: (x, y) => x * x * y, series: (x, y) => multiply(power(x, 2), y), printed: ['1', '0', '0', '0', '1/12', '0', '0', '0', '1/672'] },
  { name: 'lesson 3: y\'\' = x^2 y, c1 = 1', order: 2, centre: 0, start: [0, 1], rhs: (x, y) => x * x * y, series: (x, y) => multiply(power(x, 2), y), printed: ['0', '1', '0', '0', '0', '1/20'] },
  { name: 'exam 1: y\' = 2x y - 1', order: 1, centre: 0, start: [1], rhs: (x, y) => 2 * x * y - 1, series: (x, y) => subtract(scale(multiply(x, y), 2), constant(1)), printed: ['1', '-1', '1', '-2/3', '1/2'], derivatives: ['1', '-1', '2', '-4', '12'] },
  { name: 'exam 2: y\'\' = x y - 2y\' about 2', order: 2, centre: 2, start: [3, 1], rhs: (x, y, v) => x * y - 2 * v, series: (x, y, v) => subtract(multiply(x, y), scale(v, 2)), printed: ['3', '1', '2', '-1/2'], derivatives: ['3', '1', '4', '-3', '16'] },
  { name: 'exam 3: y\'\' + x y\' + 2y = 0, y = 3 and y\' = -2', order: 2, centre: 0, start: [3, -2], rhs: (x, y, v) => -(x * v + 2 * y), series: (x, y, v) => scale(add(multiply(x, v), scale(y, 2)), -1), printed: ['3', '-2', '-3', '1', '1'] },
  { name: 'mixed: y\' = x y + 2', order: 1, centre: 0, start: [1], rhs: (x, y) => x * y + 2, series: (x, y) => add(multiply(x, y), constant(2)), printed: ['1', '2', '1/2', '2/3'], derivatives: ['1', '2', '1', '4'] },
  { name: 'mixed: y\'\' = y y\'', order: 2, centre: 0, start: [1, 2], rhs: (x, y, v) => y * v, series: (x, y, v) => multiply(y, v), printed: ['1', '2', '1', '1'], derivatives: ['1', '2', '2', '6'] },
  { name: 'mixed: y\'\' = -x y', order: 2, centre: 0, start: [1, 1], rhs: (x, y) => -x * y, series: (x, y) => scale(multiply(x, y), -1), printed: ['1', '1', '0', '-1/6', '-1/12'], derivatives: ['1', '1', '0', '-1', '-2'] },
  { name: 'mixed: y\' = -x y', order: 1, centre: 0, start: [6], rhs: (x, y) => -x * y, series: (x, y) => scale(multiply(x, y), -1), printed: ['6', '0', '-3', '0', '3/4', '0', '-1/8'] },
  { name: 'mixed: y\'\' = 2y\' + x', order: 2, centre: 0, start: [0, 1], rhs: (x, y, v) => 2 * v + x, series: (x, y, v) => add(scale(v, 2), x), printed: ['0', '1', '1', '5/6', '5/12'], derivatives: ['0', '1', '2', '5', '10'] },
  { name: 'mixed: y\' = 4x y', order: 1, centre: 0, start: [1], rhs: (x, y) => 4 * x * y, series: (x, y) => scale(multiply(x, y), 4), printed: ['1', '0', '2', '0', '2', '0', '4/3'] },
  { name: 'check: y\'\' = 3y, c0 = 2', order: 2, centre: 0, start: [2, 0], rhs: (x, y) => 3 * y, series: (x, y) => scale(y, 3), printed: ['2', '0', '3', '0', '3/4'] },
  { name: 'check: y\' = 3x^2 y, c0 = 5', order: 1, centre: 0, start: [5], rhs: (x, y) => 3 * x * x * y, series: (x, y) => scale(multiply(power(x, 2), y), 3), printed: ['5', '0', '0', '5', '0', '0', '5/2'] },
  { name: 'check: y\'\' + x y = 0, c1 = 6', order: 2, centre: 0, start: [0, 6], rhs: (x, y) => -x * y, series: (x, y) => scale(multiply(x, y), -1), printed: ['0', '6', '0', '0', '-1/2'] },
  { name: 'check: y\'\' = x y\' + y, c1 = 6', order: 2, centre: 0, start: [0, 6], rhs: (x, y, v) => x * v + y, series: (x, y, v) => add(multiply(x, v), y), printed: ['0', '6', '0', '2', '0', '2/5'] },
];
const solvedExactly = (testCase) => (testCase.order === 1 ? solveFirstOrder(testCase.centre, testCase.start[0], testCase.series) : solveSecondOrder(testCase.centre, testCase.start[0], testCase.start[1], testCase.series));
const parsedCoefficient = (text) => { const parts = /^(-?\d+)(?:\/(\d+))?$/.exec(text); return frac(parts[1], parts[2] ?? 1); };
/** The numbers of a series that the engine and the page both give: [name, exact series] pairs used by several tests. */
const exactOf = (name) => solvedExactly(SERIES_CASES.find((testCase) => testCase.name === name));

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): an exact or numerical answer (a Fraction from the engine, or a number).
// decimal(fragments, places, compute, { wrongKey: slip }, within): a decimal answer; compute(round) works the answer out with every step rounded by round.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const decimal = (fragments, places, compute, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), places, compute, slips, kind: 'decimal' });
const keepAll = (value) => value;
const sumTerms = (solution, point, count) => (round) => solution.slice(0, count).reduce((total, coefficient, index) => total + round(coefficient.toNumber() * point ** index), 0);
const solvedFirst = (centre, start, rhs) => () => solveFirstOrder(centre, start, rhs);

const WARM = 'Warm-up';
const L1 = 'Check your knowledge: a Taylor series for a first';
const L2 = 'Check your knowledge: a Taylor series for a second';
const L3 = 'Check your knowledge: a series with unknown';
const L4 = 'Check your knowledge: the substitution';
const L5 = 'Check your knowledge: changing the dependent';
const FLIP = 'Check your knowledge: flip it';
const MIXED = 'Check your knowledge: mixed review';
const EXAM = 'Exam style';

// warm-up and recap
number('Find the coefficient of {m:(x-1)^2}', () => power(variable(1), 5)[2], { 20: () => derivativeValue(power(variable(1), 5), 2).toNumber() }, WARM);
number('Find the value of {m:frac(d, dx)(x y)}', () => { const y = (x) => 3 + 5 * (x - 2); return derivative((x) => x * y(x), 2); }, { 10: () => 2 * 5, 30: () => 2 * 3 * 5 }, WARM);
number('Find the smaller root of {m:m^2-m-12=0}', () => Math.min(...quadraticRoots(-1, -12)), { 3: () => 3 }, WARM);
number('Find {m:frac(dt, dx)} when {m:x=4}', () => derivative(Math.log, 4), { 4: () => 4 }, WARM);
number('has a particular integral {m:y=k}', () => 12 / (secondDerivative(() => 1, 0.3) + 4), { 12: () => 12 }, WARM);
// lesson 1
const sixSolution = () => solveFirstOrder(0, 2, (x, y) => add(scale(x, 3), multiply(y, y)));
number('with {m:y=2} when {m:x=0}. Find {m:y\'\'(0)}', () => derivativeValue(sixSolution(), 2), { 7: () => 3 + 2 * 2, 11: () => 3 + 2 * 4 }, L1);
const sevenSolution = () => solveFirstOrder(0, -1, (x, y) => add(scale(x, 4), multiply(y, y)));
number('you have {m:y\'\'=4+2y y\'}', () => { assert.deepEqual([1, 2].map((order) => derivativeValue(sevenSolution(), order).toString()), ['1', '2'], 'the values the question gives'); return derivativeValue(sevenSolution(), 3); }, { '-4': () => 2 * -1 * 2, 0: () => 2 * 1 * 2 + 2 * -1 * 2 }, L1);
const eightSolution = () => solveFirstOrder(0, 1, (x, y) => subtract(x, scale(y, 3)));
number('Find the coefficient of {m:x^3} in the Taylor series of {m:y}', () => eightSolution()[3], { '-30': () => derivativeValue(eightSolution(), 3).toNumber(), '-10': () => derivativeValue(eightSolution(), 3).toNumber() / 3 }, L1);
const nineSolution = () => solveFirstOrder(0, 2, (x, y) => add(y, scale(x, 2)));
decimal('Use the terms up to {m:x^3}', 2, (round) => sumTerms(nineSolution(), 0.5, 4)(round), { 3.5: () => sumTerms(nineSolution(), 0.5, 3)(keepAll) }, L1);
number('coefficient of {m:(x-1)^3}', () => solveFirstOrder(1, 3, (x, y) => subtract(scale(y, 2), x))[3], { 18: () => derivativeValue(solveFirstOrder(1, 3, (x, y) => subtract(scale(y, 2), x)), 3).toNumber(), '10/3': () => (2 * (2 * 5)) / 6 }, L1);
number('begins {m:5+2x-3x^2}', () => secondDerivative((x) => 5 + 2 * x - 3 * x * x, 0.2), { '-3': () => -3, 6: () => 6 }, L1);
// lesson 2
const fourteenSolution = () => solveSecondOrder(0, 2, 1, (x, y, v) => subtract(multiply(x, v), scale(y, 3)));
number('when {m:x=0}. Find {m:y\'\'\'(0)}', () => derivativeValue(fourteenSolution(), 3), { 1: () => 1 + 0 * -6, '-3': () => 0 * -6 - 3 * 1 }, L2);
const fifteenSolution = () => solveSecondOrder(0, 1, 3, (x, y, v) => add(multiply(x, v), scale(y, 4)));
number('Find {m:y\'\'\'\'(0)}', () => { assert.equal(derivativeValue(fifteenSolution(), 2).toString(), '4', 'the value the question gives'); return derivativeValue(fifteenSolution(), 4); }, { 20: () => 5 * 4, 15: () => derivativeValue(fifteenSolution(), 3).toNumber() }, L2);
const sixteenSolution = () => solveSecondOrder(0, 3, -1, (x, y, v) => add(scale(v, 4), y));
number('Find the coefficient of {m:x^2} in the Taylor series of {m:y}', () => sixteenSolution()[2], { '-1': () => derivativeValue(sixteenSolution(), 2).toNumber(), '11/2': () => (4 * 3 - 1) / 2 }, L2);
const seventeenSolution = () => solveSecondOrder(0, 1, -1, (x, y, v) => subtract(scale(v, 3), scale(y, 2)));
number('Find the coefficient of {m:x^3}', () => { assert.equal(derivativeValue(seventeenSolution(), 2).toString(), '-5', 'the value the question gives'); return seventeenSolution()[3]; }, { '-13': () => derivativeValue(seventeenSolution(), 3).toNumber(), '-5/2': () => (3 * -5) / 6 }, L2);
number('coefficient of {m:(x-2)^3}', () => solveSecondOrder(2, 1, 0, (x, y) => add(y, x))[3], { 1: () => derivativeValue(solveSecondOrder(2, 1, 0, (x, y) => add(y, x)), 3).toNumber(), 0: () => 0 + 0 }, L2);
const nineteenSolution = () => solveSecondOrder(0, 1, 1, (x, y, v) => add(power(x, 2), v));
decimal('Use the terms up to {m:x^4}', 3, (round) => sumTerms(nineteenSolution(), 0.4, 5)(round), { 1.491: () => sumTerms(nineteenSolution(), 0.4, 4)(keepAll) }, L2);
// lesson 3
number('solves {m:y\'\'=3y}', () => exactOf('check: y\'\' = 3y, c0 = 2')[4], { '9/4': () => 9 / 4, 9: () => 3 * 3 }, L3);
number('solves {m:y\'=3x^2 y}', () => exactOf('check: y\' = 3x^2 y, c0 = 5')[6], { 15: () => 3 * 5, '5/6': () => 5 / 6 }, L3);
number('solves {m:y\'\'+x y=0}', () => exactOf('check: y\'\' + x y = 0, c1 = 6')[4], { '1/2': () => 6 / 12, '-3/2': () => -6 / 4 }, L3);
number('solves {m:y\'\'=x y\'+y}', () => exactOf('check: y\'\' = x y\' + y, c1 = 6')[5], { '1/10': () => exactOf('check: y\'\' = x y\' + y, c1 = 6')[3].toNumber() / 20, 2: () => exactOf('check: y\'\' = x y\' + y, c1 = 6')[3].toNumber() }, L3);
number('A solution begins {m:y=4-3x+5x^2+2x^3}', () => derivativeValue(series(4, -3, 5, 2), 3), { 2: () => 2, 6: () => 3 * 2 }, L3);
// lesson 4
number('becomes {m:frac(d^2y, dt^2)+alpha frac(dy, dt)+3y=0}', () => eulerLinearCoefficient(7, 3), { 7: () => 7, 8: () => 7 + 1 }, L4);
number('one repeated root', () => { const alpha = eulerLinearCoefficient(-3, 4); assert.ok(Math.abs(alpha * alpha - 4 * eulerConstantTerm(-3, 4)) < 1e-6, 'a repeated root'); return -alpha / 2; }, { '-2': () => -2 }, L4);
number('Find {m:m_1}', () => Math.max(...eulerRoots(2, -6)), { '-2': () => -2, 3: () => 3 }, L4);
number('Find {m:k}', () => { assert.ok(close(eulerLinearCoefficient(1, -9), 0, 1e-6), 'no first-derivative term'); return 5 / (2 * 2 + eulerLinearCoefficient(1, -9) * 2 + eulerConstantTerm(1, -9)); }, { 1: () => 5 / 5, '5/13': () => 5 / (4 + 9) }, L4);
number('Find {m:B}', () => constantsFor([(x) => 1 / x, (x) => Math.log(x) / x], 1, 3, 1)[1], { 1: () => 1, 2: () => 3 - 1 }, L4);
// lesson 5
number('Find {m:z\'\'} at that point', () => { const y = (x) => 7 - (x - 2) + 2.5 * (x - 2) ** 2; return secondDerivative((x) => x * y(x), 2); }, { 10: () => 2 * 5, 9: () => -1 + 2 * 5 }, L5);
number('becomes {m:z\'\'=alpha z}', () => {
  const y = (x) => Math.cosh(3 * x) / x;
  assert.ok(vanishes((x) => x * secondDerivative(y, x) + 2 * derivative(y, x) - 9 * x * y(x), [0.6, 0.9, 1.4]), 'y solves x y\'\' + 2y\' - 9x y = 0');
  const z = (x) => x * y(x);
  return secondDerivative(z, 0.9) / z(0.9);
}, { '-9': () => -9, 3: () => 3 }, L5);
/** The numbers w in 1..12 for which y = cos(w x) / x solves x y'' + 2y' + k x y = 0. */
const omegasFor = (k) => Array.from({ length: 12 }, (_, index) => index + 1).filter((w) => { const y = (x) => Math.cos(w * x) / x; return vanishes((x) => x * secondDerivative(y, x) + 2 * derivative(y, x) + k * x * y(x), [0.6, 0.9, 1.4]); });
number('Find {m:w}', () => { const found = omegasFor(16); assert.equal(found.length, 1); return found[0]; }, { 16: () => 16 }, L5);
decimal('Find {m:y} when {m:x=1}', 3, (round) => 3 * round(Math.cos(2)) + round(Math.sin(2)), { 3.033: () => 3 * Math.cos((2 * Math.PI) / 180) + Math.sin((2 * Math.PI) / 180) }, L5);
/** For y = x z, the number a in x z' = a z + z^2, measured from the right-hand side of y' = rhs(x, y). */
const separatedCoefficient = (rhs, constantNumerator) => [[1.3, 0.7], [2.1, 1.9]].map(([x, z]) => { const xzPrime = rhs(x, x * z) - z; return constantNumerator === undefined ? (xzPrime - z * z) / z : (xzPrime * z - constantNumerator) / (z * z); });
number('becomes {m:x z\'=alpha z+z^2}', () => { const found = separatedCoefficient((x, y) => (2 * y) / x + (y * y) / (x * x)); assert.ok(close(found[0], found[1], 1e-9)); return found[0]; }, { 2: () => 2, 3: () => 2 + 1 }, L5);
number('becomes {m:x z\'=frac(1+alpha z^2, z)}', () => { const found = separatedCoefficient((x, y) => (x * x + 4 * y * y) / (x * y), 1); assert.ok(close(found[0], found[1], 1e-9)); return found[0]; }, { 4: () => 4, 5: () => 4 + 1 }, L5);
// flip it
number('{m:y\'=x^2+h y}', () => (6 - 0 * 0) / 3, { 6: () => 6, '1/2': () => 3 / 6 }, FLIP);
number('{m:y\'\'=h y+2y\'}', () => (5 - 2 * 1) / 1, { 5: () => 5, 7: () => 5 + 2 }, FLIP);
number('general solution of {m:x^2 y\'\'+p x y\'+q y=0}', () => {
  const fitting = [];
  for (let p = -8; p <= 8; p += 1) for (let q = -8; q <= 8; q += 1) if ([(x) => x ** 3, (x) => x ** -2].every((y) => vanishes((x) => x * x * secondDerivative(y, x) + p * x * derivative(y, x) + q * y(x), [0.9, 1.4, 2.2]))) fitting.push([p, q]);
  assert.deepEqual(fitting, [[0, -6]]);
  return fitting[0][1];
}, { 6: () => 6 }, FLIP);
number('is a solution of {m:x^2 y\'\'-2x y\'+q y=0}', () => { const y = (x) => x ** 5; const x = 1.4; return -(x * x * secondDerivative(y, x) - 2 * x * derivative(y, x)) / y(x); }, { 10: () => 10, '-30': () => -(20 + 10) }, FLIP);
number('begins {m:y=4+2x+3x^2}', () => { const y = (x) => 4 + 2 * x + 3 * x * x; return (secondDerivative(y, 0) - y(0)) / derivative(y, 0); }, { '-1/2': () => (3 - 4) / 2 }, FLIP);
// mixed review
const sixtyTwoSolution = () => solveFirstOrder(0, 1, (x, y) => add(multiply(x, y), constant(2)));
number('{m:y\'=x y+2}', () => derivativeValue(sixtyTwoSolution(), 3), { 2: () => 2 + 0, 1: () => derivativeValue(sixtyTwoSolution(), 2).toNumber() }, MIXED);
const sixtyThreeSolution = () => solveSecondOrder(0, 1, 2, (x, y, v) => multiply(y, v));
number('{m:y\'\'=y y\'}', () => derivativeValue(sixtyThreeSolution(), 3), { 4: () => 2 * 2, 2: () => derivativeValue(sixtyThreeSolution(), 2).toNumber() }, MIXED);
number('Find the coefficient of {m:x^4} in the Taylor series', () => exactOf('mixed: y\'\' = -x y')[4], { '-2': () => derivativeValue(exactOf('mixed: y\'\' = -x y'), 4).toNumber(), '-1/2': () => -2 / 4 }, MIXED);
number('solves {m:y\'=-x y}', () => exactOf('mixed: y\' = -x y')[6], { '1/8': () => 1 / 8, '-3/4': () => -exactOf('mixed: y\' = -x y')[4].toNumber() }, MIXED);
number('repeated root {m:m}', () => { const alpha = eulerLinearCoefficient(5, 4); assert.ok(Math.abs(alpha * alpha - 4 * eulerConstantTerm(5, 4)) < 1e-6, 'a repeated root'); return -alpha / 2; }, { 2: () => 2 }, MIXED);
decimal('Use the terms up to {m:x^4}', 3, (round) => sumTerms(exactOf('mixed: y\'\' = 2y\' + x'), 0.4, 5)(round), { 0.613: () => sumTerms(exactOf('mixed: y\'\' = 2y\' + x'), 0.4, 4)(keepAll) }, MIXED);
number('{m:y=frac(sin 8x, x)}', () => {
  const y = (x) => Math.sin(8 * x) / x;
  const [first, second] = [0.6, 0.95].map((x) => -(x * secondDerivative(y, x) + 2 * derivative(y, x)) / (x * y(x)));
  assert.ok(close(first, 64, 1e-4) && close(second, 64, 1e-4), `h is the same at both points (${first} and ${second})`);
  return frac(64);
}, { 8: () => 8 }, MIXED);
number('find {m:C}', () => {
  // y' = y / x + 3y^2 / x^2 with y = x z gives x z' = y' - z = 3z^2, whatever x and z are
  for (const [x, z] of [[1.3, 0.7], [2.1, 1.9]]) assert.ok(close(((x * z) / x + (3 * (x * z) ** 2) / (x * x)) - z, 3 * z * z, 1e-12), 'x z\' = 3 z^2');
  // -1 / z = 3 ln x + C at x = 1, where z = y / x = 5
  return -1 / (5 / 1) - 3 * Math.log(1);
}, { '1/5': () => 1 / 5, '-5': () => -5 }, MIXED);
// exam style
const examOne = () => solveFirstOrder(0, 1, (x, y) => subtract(scale(multiply(x, y), 2), constant(1)));
number('Differentiate the equation to find', () => derivativeValue(examOne(), 2), { 0: () => 2 * 0 * -1 }, EXAM);
number('Find {m:y\'\'\'(0)}', () => derivativeValue(examOne(), 3), { '-2': () => 2 * -1, 4: () => 4 * 1 }, EXAM);
decimal('The fourth derivative at {m:x=0}', 3, (round) => sumTerms(examOne(), 0.3, 5)(round), { 0.772: () => sumTerms(examOne(), 0.3, 4)(keepAll) }, EXAM);
const examTwo = () => solveSecondOrder(2, 3, 1, (x, y, v) => subtract(multiply(x, y), scale(v, 2)));
number('Find {m:y\'\'(2)}', () => derivativeValue(examTwo(), 2), { 1: () => 3 - 2 }, EXAM);
number('Find {m:y\'\'\'(2)}', () => derivativeValue(examTwo(), 3), { '-5': () => 3 - 2 * 4, '-6': () => 2 * 1 - 2 * 4 }, EXAM);
number('coefficient of {m:(x-2)^3}', () => examTwo()[3], { '-3': () => derivativeValue(examTwo(), 3).toNumber(), '-3/2': () => -3 / 2 }, EXAM);
const examThree = () => solveSecondOrder(0, 3, -2, (x, y, v) => scale(add(multiply(x, v), scale(y, 2)), -1));
number('Use {m:n=0} to find {m:c_2}', () => examThree()[2], { 3: () => 3, '-3/2': () => -3 / 2 }, EXAM);
number('Find {m:c_4}', () => examThree()[4], { 3: () => 3, '3/2': () => 3 / 2 }, EXAM);
number('Find {m:c_3}', () => examThree()[3], { '-1': () => -1, 2: () => 2 * 1 }, EXAM);
number('Find {m:alpha}', () => eulerLinearCoefficient(-3, 5), { '-3': () => -3, '-2': () => -3 + 1 }, EXAM);
number('is {m:y=k e^t}', () => { const y = (t) => exp(t); const t = 0.2; return (6 * exp(t)) / (secondDerivative(y, t) - 4 * derivative(y, t) + 5 * y(t)); }, { 6: () => 6, '3/5': () => 6 / 10 }, EXAM);
const examFourBasis = [(x) => x * x * Math.cos(Math.log(x)), (x) => x * x * Math.sin(Math.log(x))];
number('find {m:B}', () => {
  for (const y of examFourBasis) assert.ok(vanishes((x) => x * x * secondDerivative(y, x) - 3 * x * derivative(y, x) + 5 * y(x), [0.8, 1.3, 2]), 'a solution of the equation with 0 on the right');
  assert.ok(vanishes((x) => x * x * secondDerivative((u) => 3 * u, x) - 3 * x * derivative((u) => 3 * u, x) + 5 * 3 * x - 6 * x), '3x is a particular integral');
  return constantsFor(examFourBasis, 1, 5 - 3, 8 - 3)[1];
}, { '-2': () => constantsFor(examFourBasis, 1, 5, 8)[1] }, EXAM);
number('is {m:z=k x}', () => { const x = 0.5; return (18 * x) / (secondDerivative((u) => u, x) - 9 * x); }, { 2: () => 2, '-1/2': () => -9 / 18 }, EXAM);
number('find {m:A}', () => {
  const particular = -2;
  for (const y of [(x) => exp(3 * x) / x, (x) => exp(-3 * x) / x]) assert.ok(vanishes((x) => x * secondDerivative(y, x) + 2 * derivative(y, x) - 9 * x * y(x), [0.6, 0.9, 1.4]), 'a basis function');
  assert.ok(Math.abs(-9 * 0.8 * particular - 18 * 0.8) < 1e-12, 'y = -2 is a particular integral');
  const h = 1e-5;
  const limitOfQuotient = (exp(3 * h) - exp(-3 * h)) / h;
  return (4 - particular) / limitOfQuotient;
}, { 2: () => 6 / 3, '2/3': () => 4 / 6 }, EXAM);
decimal('With your values of {m:k}, {m:A} and {m:B}', 2, (round) => (round(exp(1.5)) - round(exp(-1.5))) / 0.5 - 2, { 8.52: () => (exp(1.5) - exp(-1.5)) / 0.5 }, EXAM);

// more practice on earlier sections: the recurrence run backwards
const MORE = 'Check your knowledge: more practice on earlier sections';
number('solves {m:y\'\'=h x y}', () => { const h = 4; assert.equal(solveSecondOrder(0, 3, 0, (x, y) => scale(multiply(x, y), h))[3].toString(), '2', 'h = 4 gives c_3 = 2'); return frac(h); }, { '2/3': () => 2 / 3, '1/4': () => 3 / 12 }, MORE);

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const sameAll = (first, second, count) => Array.from({ length: count }, (_, index) => index).every((index) => first(index).equals(second(index)));
const AT = 0.2;
const valueAt = (solution, order) => evaluateSeries(derivativeSeries(solution, order), AT);
mc('{m:y\'=x^2 y}. Which is {m:y\'\'}', (() => {
  const solution = solveFirstOrder(0, 1, (x, y) => multiply(power(x, 2), y));
  return [close(valueAt(solution, 2), 2 * AT * valueAt(solution, 0) + AT * AT * valueAt(solution, 1)), close(valueAt(solution, 2), AT * AT * valueAt(solution, 1)), close(valueAt(solution, 2), 2 * AT * valueAt(solution, 1) + AT * AT * valueAt(solution, 0))];
})());
mc('Why does a first-order equation need only one starting value', [null, null, null]);
mc('How many starting values does a second-order equation need', [null, null, null]);
mc('{m:y\'\'=x y}. Which is {m:y\'\'\'}', (() => {
  const solution = solveSecondOrder(0, 1, 1, (x, y) => multiply(x, y));
  return [close(valueAt(solution, 3), valueAt(solution, 0) + AT * valueAt(solution, 1)), close(valueAt(solution, 3), AT * valueAt(solution, 1)), close(valueAt(solution, 3), valueAt(solution, 0) + AT * valueAt(solution, 2))];
})());
mc('Which is the coefficient of {m:x^n} in {m:y\'\'}', (() => {
  const coefficients = series(3, -2, 5, 7, -4, 6, 1);
  const second = differentiate(differentiate(coefficients));
  const n = 2;
  return [second[n].equals(frac((n + 2) * (n + 1)).times(coefficients[n + 2])), second[n].equals(frac(n * (n - 1)).times(coefficients[n])), second[n].equals(frac(n + 1).times(coefficients[n + 1]))];
})());
mc('Why are {m:c_0} and {m:c_1} left free', [null, null, null]);
mc('Which rule links the coefficients', (() => {
  const coefficients = expSeries(1);
  const everyN = (rule) => Array.from({ length: 10 }, (_, n) => n).every(rule);
  return [everyN((n) => coefficients[n + 1].times(frac(n + 1)).equals(coefficients[n])), everyN((n) => coefficients[n + 1].equals(coefficients[n])), everyN((n) => coefficients[n + 1].times(frac(n + 1)).equals(coefficients[n].times(frac(n + 1))))];
})());
mc('What is {m:t} in terms of {m:x}', [close(exp(Math.log(3)), 3), close(exp(exp(3)), 3), close(exp(1 / 3), 3)]);
mc('{m:x^2 y\'\'+6x y\'+6y=0} becomes which equation', [5, 6, 7].map((alpha) => close(eulerLinearCoefficient(6, 6), alpha, 1e-6) && close(eulerConstantTerm(6, 6), 6, 1e-6)));
mc('Why does the substitution {m:x=e^t} help', [null, null, null]);
mc('Which substitution turns', (() => {
  // the substitution works when both solutions of z'' + z = 0, turned back into y, solve the printed equation
  const solvesWith = (yFrom) => [Math.cos, Math.sin].every((z) => vanishes((x) => { const y = (u) => yFrom(u, z(u)); return x * x * secondDerivative(y, x) - 2 * x * derivative(y, x) + (2 + x * x) * y(x); }));
  return [solvesWith((x, z) => x * z), solvesWith((x, z) => z / x), solvesWith((x, z) => x * x * z)];
})());
mc('what is the last step', [null, null, null]);
mc('Which equation has the general solution {m:y=frac(A e^(7x)+B e^(-7x), x)}', (() => {
  const basis = [(x) => exp(7 * x) / x, (x) => exp(-7 * x) / x];
  // the size of the left side is measured against its largest term, because e^(7x) is large
  const solvesWith = (plainCoefficient, lastCoefficient) => basis.every((y) => [0.6, 0.9, 1.4].every((x) => Math.abs(x * secondDerivative(y, x) + plainCoefficient * derivative(y, x) + lastCoefficient * x * y(x)) < 1e-4 * Math.abs(49 * x * y(x))));
  return [solvesWith(2, -49), solvesWith(2, 49), solvesWith(1, -49)];
})());
mc('Which equation has the general solution {m:y=frac(A, x)+B x^3}', (() => {
  const basis = [(x) => 1 / x, (x) => x ** 3];
  const solvesWith = (middle) => basis.every((y) => vanishes((x) => x * x * secondDerivative(y, x) + middle * x * derivative(y, x) - 3 * y(x), [0.6, 0.9, 1.4]));
  return [solvesWith(-1), solvesWith(1), solvesWith(-2)];
})());
mc('Ana says', (() => {
  const solution = solveFirstOrder(0, 3, (x, y) => multiply(x, y));
  return [derivativeValue(solution, 2).equals(frac(3)) && derivativeValue(solution, 1).isZero(), derivativeValue(solution, 1).equals(frac(3)), null];
})());
mc('Ben says', [frac(6).dividedBy(frac(2)).equals(frac(3)), frac(2).equals(frac(4)), frac(1).equals(frac(2))]);
mc('Cleo says', [close(eulerLinearCoefficient(8, -18), 7, 1e-6), null, null]);
mc('Dan says', (() => {
  const y = (x) => exp(0.9 * x) + x * x;
  const z = (x) => x * y(x);
  const x = 0.8;
  return [close(secondDerivative(z, x), 2 * derivative(y, x) + x * secondDerivative(y, x), 1e-6), close(derivative(z, x), x * derivative(y, x), 1e-6), close(secondDerivative(z, x), x * secondDerivative(y, x), 1e-6)];
})());
mc('Eve says', (() => {
  const evenStart = solveSecondOrder(0, 1, 0, (x, y) => multiply(x, y));
  const oddStart = solveSecondOrder(0, 0, 1, (x, y) => multiply(x, y));
  return [evenStart[3].equals(frac(1, 6)) && oddStart[3].isZero(), null, null];
})());
mc('Which function is it', (() => {
  const printed = [1, 0, 2, 0, 2, 0, 4 / 3];
  const exactSeries = exactOf("mixed: y' = 4x y");
  const matchesSeries = () => printed.every((value, index) => close(exactSeries[index].toNumber(), value, 1e-12));
  const satisfiesEquation = (f) => close(f(0), 1) && [0.3, 0.6].every((x) => close(derivative(f, x), 4 * x * f(x), 1e-6));
  return [satisfiesEquation((x) => exp(2 * x * x)) && matchesSeries(), satisfiesEquation((x) => 1 / (1 - 2 * x * x)), satisfiesEquation((x) => exp(4 * x))];
})());
mc('Which function is a solution of {m:x^2 y\'\'-5x y\'+8y=0}', [(x) => x ** 4, (x) => x ** 3, (x) => x ** -2].map((y) => vanishes((x) => x * x * secondDerivative(y, x) - 5 * x * derivative(y, x) + 8 * y(x), [0.9, 1.3, 1.9])));
// ================= the tests =================
const isDecimalKey = (key) => key.includes('.');
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a fraction may be written frac(a, b)). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const truthOf = (check) => (check.kind === 'decimal' ? check.compute(keepAll) : (typeof check.truth === 'function' ? check.truth() : check.truth));
const slipValue = (slip) => (typeof slip === 'function' ? slip() : slip);
const distanceFromRoundingEdge = (value, places) => Math.abs(((Math.abs(value) * 10 ** places) % 1) - 0.5) / 10 ** places;

test('every printed series is exact, and agrees with the numerical solution of its equation', () => {
  for (const testCase of SERIES_CASES) {
    const exact = solvedExactly(testCase);
    testCase.printed.forEach((text, index) => assert.equal(exact[index].toString(), text, `${testCase.name}: the coefficient of (x - ${testCase.centre})^${index} is ${text}`));
    (testCase.derivatives ?? []).forEach((text, order) => assert.equal(derivativeValue(exact, order).toString(), text, `${testCase.name}: the derivative of order ${order} is ${text}`));
    const printedPolynomial = (t) => testCase.printed.reduceRight((total, text) => total * t + parsedCoefficient(text).toNumber(), 0);
    for (const t of [0.1, 0.2]) {
      const numerical = rungeKutta(testCase.rhs, testCase.order, testCase.centre, testCase.start, testCase.centre + t);
      assert.ok(Math.abs(evaluateSeries(exact, t) - numerical) < 1e-7, `${testCase.name}: the exact series (14 terms) is the numerical solution at t = ${t}`);
      const leftOut = exact.slice(testCase.printed.length).reduce((total, coefficient, index) => total + Math.abs(coefficient.toNumber()) * t ** (index + testCase.printed.length), 0);
      assert.ok(Math.abs(printedPolynomial(t) - numerical) <= leftOut * 1.01 + 1e-9, `${testCase.name}: the printed terms are within the size of the terms left out of the numerical solution at t = ${t}`);
    }
  }
});

test('the worked examples of lesson 1 are true', () => {
  // the closed form 2x - 2 + 5e^(-x) has the series printed
  const closedForm = add(subtract(scale(variable(0), 2), constant(2)), scale(expSeries(-1), 5));
  assert.ok(sameSeries(closedForm, exactOf('lesson 1: y\' = 2x - y')), 'the series of 2x - 2 + 5e^(-x) is the series found');
  const fiveE = scale(expSeries(-1), 5).slice(0, 5).map(String);
  assert.deepEqual(fiveE, ['5', '-5', '5/2', '-5/6', '5/24']);
  // the estimate at x = 0.2: the five terms, the rounded terms the page adds, the next term, and the numerical solution
  const lessonOne = exactOf('lesson 1: y\' = x + y^2');
  const terms = [1, 0.2, 1.5 * 0.04, (4 / 3) * 0.008, (17 / 12) * 0.0016];
  assert.ok(close(terms.reduce((total, term) => total + term, 0), 1.27293, 1e-5));
  assert.equal([1, 0.2, 0.06, 0.01067, 0.00227].reduce((total, term) => total + term, 0).toFixed(5), '1.27294');
  assert.equal(roundTo(terms.reduce((total, term) => total + term, 0), 3), 1.273);
  const nextTerm = lessonOne[5].toNumber() * 0.2 ** 5;
  assert.ok(nextTerm > 0.0004 && nextTerm < 0.0006, `the next term of the series is about 0.0005 (it is ${nextTerm})`);
  assert.equal(derivativeValue(lessonOne, 5).toString(), '186', 'the fifth derivative the page gives');
  assert.equal(derivativeValue(exactOf('lesson 2: y\'\' = e^x - y'), 5).toString(), '2', 'the series of y\'\' = e^x - y does not stop at x^4');
  // the checks the examples make: y = cosh 2x, and the dashed and dotted curves of the figure
  assert.ok(sameSeries(scale(add(expSeries(2), expSeries(-2)), frac(1, 2)), exactOf('lesson 2: y\'\' = 4y')), 'cosh 2x is the solution of y\'\' = 4y with y = 1 and y\' = 0');
  assert.equal(frac(2, 3).toString(), exactOf('lesson 2: y\'\' = 4y')[4].toString());
});

test('the worked examples of lesson 3 are true', () => {
  const polynomialResidual = (coefficients) => {
    const y = series(...coefficients);
    return add(subtract(differentiate(differentiate(y)), multiply(variable(0), differentiate(y))), scale(y, 3));
  };
  assert.ok(polynomialResidual([0, 1, 0, frac(-1, 3)]).every((value) => value.isZero()), 'x - x^3/3 solves y\'\' - x y\' + 3y = 0');
  const evenCases = exactOf('lesson 3: y\' = 2x y');
  const exponentialOfSquare = series(...Array.from({ length: TERMS }, (_, n) => (n % 2 === 1 ? ZERO : new Fraction(1n, factorial(n / 2)))));
  assert.ok(sameSeries(evenCases, exponentialOfSquare), 'y = c e^(x^2) has the series found');
  // the recurrence of y\'\' = x y holds exactly, and c_5 = 0 for both starting values
  for (const name of ['lesson 3: y\'\' = x y, c0 = 1', 'lesson 3: y\'\' = x y, c1 = 1']) {
    const solution = exactOf(name);
    assert.ok(solution[2].isZero() && solution[5].isZero(), `${name}: c_2 = c_5 = 0`);
    for (let n = 1; n <= 9; n += 1) assert.ok(frac((n + 2) * (n + 1)).times(solution[n + 2]).equals(solution[n - 1]), `${name}: (n+2)(n+1)c_(n+2) = c_(n-1) at n = ${n}`);
  }
  // y'' = x y: y''' = y + x y' gives y'''(0) = 2 when y = 2
  assert.equal(derivativeValue(exactOf('lesson 3: y\'\' = x y, y = 2 and y\' = -3'), 3).toString(), '2');
  // y'' + x y' + y = 0: c_(n+2) = -c_n / (n + 2)
  for (const name of ['lesson 3: y\'\' + x y\' + y = 0, c0 = 1', 'lesson 3: y\'\' + x y\' + y = 0, c1 = 1']) {
    const solution = exactOf(name);
    for (let n = 0; n <= 9; n += 1) assert.ok(solution[n + 2].equals(solution[n].dividedBy(frac(n + 2)).times(frac(-1))), `${name}: c_(n+2) = -c_n/(n+2) at n = ${n}`);
  }
  // y'' - x y' + 3y = 0: the odd part stops after x^3, and every term of the series after it is zero
  const stops = exactOf('lesson 3: y\'\' - x y\' + 3y = 0, c1 = 1 (the odd part stops)');
  assert.ok(stops.slice(4).every((value) => value.isZero()), 'the series is the polynomial x - x^3/3');
  // y'' = x^2 y: c_8 = c_4 / 56 and c_6 = c_7 = 0
  const quartic = exactOf('lesson 3: y\'\' = x^2 y, c0 = 1');
  assert.equal(quartic[8].toString(), '1/672');
  assert.ok(quartic[6].isZero() && quartic[7].isZero() && quartic[2].isZero() && quartic[3].isZero());
  assert.equal(exactOf('lesson 3: y\'\' = x^2 y, c1 = 1')[5].toString(), '1/20');
});

test('the worked examples of lessons 4 and 5 are true', () => {
  const solved = (fn, p, q, rhs, points = [0.8, 1.3, 2.1]) => assert.ok(vanishes((x) => x * x * secondDerivative(fn, x) + p * x * derivative(fn, x) + q * fn(x) - rhs(x), points));
  // x y' + 2y = 0 has y = A / x^2
  assert.ok(vanishes((x) => x * derivative((u) => u ** -2, x) + 2 * x ** -2, [0.8, 1.3, 2.1]));
  // x^2 y'' + 3x y' + y = 0: the auxiliary equation m^2 + 2m + 1, and (A + B ln x) / x
  assert.ok(close(eulerLinearCoefficient(3, 1), 2, 1e-6) && close(eulerConstantTerm(3, 1), 1, 1e-6));
  for (const y of [(x) => 1 / x, (x) => Math.log(x) / x]) solved(y, 3, 1, () => 0);
  // x^2 y'' - 2x y' + 2y = x^3: m^2 - 3m + 2, roots 1 and 2, and the particular integral x^3 / 2
  assert.ok(close(eulerLinearCoefficient(-2, 2), -3, 1e-6) && close(eulerConstantTerm(-2, 2), 2, 1e-6));
  assert.deepEqual(eulerRoots(-2, 2).map((root) => Math.round(root * 1e6) / 1e6).sort(), [1, 2]);
  assert.ok(close(2 * 0.5, 1) && close(eulerPolynomial(-2, 2)(3), 2, 1e-6), 'the left side with e^(3t) is 2k e^(3t)');
  for (const y of [(x) => x, (x) => x * x]) solved(y, -2, 2, () => 0);
  solved((x) => x ** 3 / 2, -2, 2, (x) => x ** 3);
  // x^2 y'' + x y' + 4y = 8 ln x: m^2 + 4, with the particular integral 2 ln x and the roots plusminus 2i
  assert.ok(close(eulerLinearCoefficient(1, 4), 0, 1e-6) && close(eulerConstantTerm(1, 4), 4, 1e-6));
  for (const y of [(x) => Math.cos(2 * Math.log(x)), (x) => Math.sin(2 * Math.log(x))]) solved(y, 1, 4, () => 0);
  solved((x) => 2 * Math.log(x), 1, 4, (x) => 8 * Math.log(x));
  // x^2 y'' - 4x y' + 6y = 0 with y(1) = 3 and y'(1) = 7: y = 2x^2 + x^3, roots 2 and 3
  assert.deepEqual(eulerRoots(-4, 6).map((root) => Math.round(root * 1e6) / 1e6).sort(), [2, 3]);
  const [constantA, constantB] = constantsFor([(x) => x * x, (x) => x ** 3], 1, 3, 7);
  assert.ok(close(constantA, 2, 1e-6) && close(constantB, 1, 1e-6));
  solved((x) => 2 * x * x + x ** 3, -4, 6, () => 0);
  assert.ok(close(derivative((x) => 2 * x * x + x ** 3, 1), 7, 1e-6));
  // the faded example: x^2 y'' + 4x y' + 2y = 0 has the roots -1 and -2
  assert.deepEqual(eulerRoots(4, 2).map((root) => Math.round(root * 1e6) / 1e6).sort((first, second) => first - second), [-2, -1]);
  // x y'' + 2y' - 4x y = 0: y = (A e^(2x) + B e^(-2x)) / x ; x y'' + 2y' + 4x y = 8x: y = 2 + (A cos 2x + B sin 2x) / x
  for (const y of [(x) => exp(2 * x) / x, (x) => exp(-2 * x) / x]) assert.ok(vanishes((x) => x * secondDerivative(y, x) + 2 * derivative(y, x) - 4 * x * y(x), [0.7, 1.2, 1.9]));
  for (const y of [(x) => Math.cos(2 * x) / x, (x) => Math.sin(2 * x) / x]) assert.ok(vanishes((x) => x * secondDerivative(y, x) + 2 * derivative(y, x) + 4 * x * y(x), [0.7, 1.2, 1.9]));
  assert.ok(vanishes((x) => 4 * x * 2 - 8 * x));
  // y' = (x^2 + y^2) / (x y): y^2 = x^2 (2 ln x + K), here with K = 3
  const separated = (x) => x * Math.sqrt(2 * Math.log(x) + 3);
  assert.ok(vanishes((x) => derivative(separated, x) - (x * x + separated(x) ** 2) / (x * separated(x)), [1.2, 1.7, 2.4]));
  // y' = y / x + y^2 / x^2 with y(1) = 2: y = 2x / (1 - 2 ln x)
  const startingValueSolution = (x) => (2 * x) / (1 - 2 * Math.log(x));
  assert.ok(close(startingValueSolution(1), 2));
  assert.ok(vanishes((x) => derivative(startingValueSolution, x) - (startingValueSolution(x) / x + startingValueSolution(x) ** 2 / (x * x)), [1.1, 1.3, 1.5]));
  // the faded example: x y'' + 2y' + 25x y = 0
  assert.deepEqual(omegasFor(25), [5]);
});

test('the proofs are true: tested with numbers and with exact series', () => {
  // x = e^t: x^2 y'' = y_tt - y_t
  const y = (x) => Math.sin(x) + x ** 3;
  const inTime = (t) => y(exp(t));
  for (const t of [-0.3, 0.2, 0.6]) assert.ok(close(exp(2 * t) * secondDerivative(y, exp(t)), secondDerivative(inTime, t) - derivative(inTime, t), 1e-5), `x^2 y'' = y_tt - y_t at t = ${t}`);
  // x y' = dy/dt
  for (const t of [-0.3, 0.2, 0.6]) assert.ok(close(exp(t) * derivative(y, exp(t)), derivative(inTime, t), 1e-6));
  // z = x^2 y: z'' = x^2 y'' + 4x y' + 2y, and (lesson 5) z = x y: z'' = x y'' + 2y'
  const other = (x) => exp(x) + x * x;
  for (const x of [0.4, 0.9, 1.5]) assert.ok(close(secondDerivative((u) => u * u * other(u), x), x * x * secondDerivative(other, x) + 4 * x * derivative(other, x) + 2 * other(x), 1e-6));
  for (const x of [0.4, 0.9, 1.5]) assert.ok(close(secondDerivative((u) => u * other(u), x), x * secondDerivative(other, x) + 2 * derivative(other, x), 1e-6));
  // y'' = x y' + 5y gives y''' = 6y' + x y'' and y'''' = 7y'' + x y''' (exactly)
  const proofThree = solveSecondOrder(0, 1, 2, (x, y2, v) => add(multiply(x, v), scale(y2, 5)));
  const D = (order) => derivativeSeries(proofThree, order);
  assert.ok(sameSeries(D(3), add(scale(D(1), 6), multiply(variable(0), D(2)))));
  assert.ok(sameSeries(D(4), add(scale(D(2), 7), multiply(variable(0), D(3)))));
  // y'' = 2x y': c_2 = 0 and (n+2)(n+1) c_(n+2) = 2n c_n
  const proofFour = solveSecondOrder(0, 2, 3, (x, y2, v) => scale(multiply(x, v), 2));
  assert.ok(proofFour[2].isZero());
  for (let n = 1; n <= 9; n += 1) assert.ok(frac((n + 2) * (n + 1)).times(proofFour[n + 2]).equals(frac(2 * n).times(proofFour[n])), `(n+2)(n+1)c_(n+2) = 2n c_n at n = ${n}`);
  // y'' = x y: c_2 = 0 and (n+2)(n+1) c_(n+2) = c_(n-1), already tested for both starting values above; and the coefficients of y'' and x y
  const sample = series(3, -2, 5, 7, -4, 6, 1, 2, -1);
  const sampleSecond = differentiate(differentiate(sample));
  const timesX = multiply(variable(0), sample);
  for (let n = 0; n <= 6; n += 1) assert.ok(sampleSecond[n].equals(frac((n + 2) * (n + 1)).times(sample[n + 2])), `the coefficient of x^${n} in y''`);
  for (let n = 1; n <= 8; n += 1) assert.ok(timesX[n].equals(sample[n - 1]), `the coefficient of x^${n} in x y is c_${n - 1}`);
  assert.ok(timesX[0].isZero());
  // the coefficient of x^n in x y' and x^2 y
  const timesXPrime = multiply(variable(0), differentiate(sample));
  for (let n = 0; n <= 7; n += 1) assert.ok(timesXPrime[n].equals(frac(n).times(sample[n])), `the coefficient of x^${n} in x y'`);
  const timesXSquared = multiply(power(variable(0), 2), sample);
  for (let n = 2; n <= 8; n += 1) assert.ok(timesXSquared[n].equals(sample[n - 2]));
});

test('every worked example and show-that part in "flip it" and the exam is true', () => {
  // flip it: forwards y' = 2x + y, y = 1; backwards h = 1 and h = 3/2
  const forwards = solveFirstOrder(0, 1, (x, y) => add(scale(x, 2), y));
  assert.deepEqual([1, 2, 3, 4].map((order) => derivativeValue(forwards, order - 1).toString()), ['1', '1', '3', '3']);
  assert.equal(forwards[3].toString(), '1/2');
  assert.equal(((1 - 0) / 1), 1);
  assert.equal((3 - 0) / 2, 1.5);
  // y'' = h y + j y' with y = 1, y' = 2, y'' = 7, y''' = 23 gives h = 1 and j = 3
  const [firstP, firstQ] = solveLinear2([[1, 2], [2, 7]], [7, 23]);
  assert.ok(close(firstP, 1) && close(firstQ, 3));
  // Ax^2 + B/x is the general solution of x^2 y'' + p x y' + q y = 0 with p = 0 and q = -2, and the equation is x^2 y'' - 2y = 0
  for (const y of [(x) => x * x, (x) => 1 / x]) assert.ok(vanishes((x) => x * x * secondDerivative(y, x) - 2 * y(x), [0.8, 1.3, 2]));
  assert.deepEqual(eulerRoots(0, -2).map((root) => Math.round(root * 1e6) / 1e6).sort((first, second) => first - second), [-1, 2]);
  // (A cos 3x + B sin 3x) / x solves x y'' + 2y' + 9x y = 0
  assert.deepEqual(omegasFor(9), [3]);
  // exam 1(d): y'''' = 6y'' + 2x y''' and y''''(0) = 12, exactly
  const one = exactOf('exam 1: y\' = 2x y - 1');
  assert.ok(sameSeries(derivativeSeries(one, 4), add(scale(derivativeSeries(one, 2), 6), scale(multiply(variable(0), derivativeSeries(one, 3)), 2))));
  assert.ok(sameSeries(derivativeSeries(one, 3), add(scale(derivativeSeries(one, 1), 4), scale(multiply(variable(0), derivativeSeries(one, 2)), 2))));
  assert.equal(derivativeValue(one, 4).toString(), '12');
  // exam 2(d): y'''' = 2y' + x y'' - 2y''' and y''''(2) = 16, exactly
  const two = examTwo();
  assert.ok(sameSeries(derivativeSeries(two, 4), add(subtract(scale(derivativeSeries(two, 1), 2), scale(derivativeSeries(two, 3), 2)), multiply(variable(2), derivativeSeries(two, 2)))));
  assert.equal(derivativeValue(two, 4).toString(), '16');
  // exam 3(a): the recurrence for y'' + x y' + 2y = 0, with both starting values
  for (const [firstValue, secondValue] of [[1, 0], [0, 1], [3, -2]]) {
    const solution = solveSecondOrder(0, firstValue, secondValue, (x, y, v) => scale(add(multiply(x, v), scale(y, 2)), -1));
    for (let n = 0; n <= 9; n += 1) assert.ok(frac((n + 2) * (n + 1)).times(solution[n + 2]).plus(frac(n + 2).times(solution[n])).isZero(), `(n+2)(n+1)c_(n+2) + (n+2)c_n = 0 at n = ${n}`);
  }
  // exam 4(a), (d): x^2 y'' - 3x y' + 5y = 6x becomes y_tt - 4y_t + 5y = 6e^t; y = 3x satisfies it
  assert.ok(close(eulerLinearCoefficient(-3, 5), -4, 1e-6) && close(eulerConstantTerm(-3, 5), 5, 1e-6));
  assert.ok(vanishes((x) => x * x * secondDerivative((u) => 3 * u, x) - 3 * x * derivative((u) => 3 * u, x) + 5 * 3 * x - 6 * x));
  // exam 5(a): x y'' + 2y' - 9x y - 18x = z'' - 9z - 18x for z = x y
  for (const y of [(x) => exp(1.1 * x) + x * x, (x) => Math.cos(2 * x)]) for (const x of [0.5, 1.1]) {
    const z = (u) => u * y(u);
    assert.ok(close(x * secondDerivative(y, x) + 2 * derivative(y, x) - 9 * x * y(x) - 18 * x, secondDerivative(z, x) - 9 * z(x) - 18 * x, 1e-6));
  }
  // exam 5(c): B = -A is needed for y to stay finite, and then y tends to 6A - 2
  const limit = (a) => { const x = 1e-5; return (a * exp(3 * x) - a * exp(-3 * x)) / x - 2; };
  assert.ok(close(limit(1), 4, 1e-6));
  const unmatched = (a, b) => { const x = 1e-5; return (a * exp(3 * x) + b * exp(-3 * x)) / x - 2; };
  assert.ok(Math.abs(unmatched(1, -0.9)) > 1000, 'y is not finite as x tends to 0 unless B = -A');
  // mixed review: y' = 4x y has the solution e^(2x^2), and y = x z turns y' = y/x + 3y^2/x^2 into x z' = 3z^2
  assert.ok(close(derivative((x) => exp(2 * x * x), 0.7), 4 * 0.7 * exp(0.98), 1e-6));
  const zSolution = (x) => -1 / (3 * Math.log(x) - 0.2);
  assert.ok(close(zSolution(1), 5));
  assert.ok(vanishes((x) => x * derivative(zSolution, x) - 3 * zSolution(x) ** 2, [0.6, 0.7, 0.8]));
});

test('the figure is drawn from the solution and its Taylor polynomials, with the dot where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['series-solutions-de-curves']);
  // the polynomials use the exact coefficients
  const lessonOne = exactOf('lesson 1: y\' = x + y^2');
  for (const x of [0, 0.1, 0.35, 0.8]) {
    assert.ok(close(threeTerms(x), evaluateSeries(lessonOne.slice(0, 3).concat(Array(11).fill(ZERO)), x), 1e-12));
    assert.ok(close(fiveTerms(x), evaluateSeries(lessonOne.slice(0, 5).concat(Array(9).fill(ZERO)), x), 1e-12));
  }
  // the solid curve is the numerical solution of y' = x + y^2, y(0) = 1 (a much finer independent run)
  for (const x of [0.05, 0.2, 0.4, 0.6, 0.75, 0.8]) {
    const reference = rungeKutta((u, v) => u + v * v, 1, 0, [1], x);
    assert.ok(Math.abs(figureSolution(x) - reference) < 1e-5 * (1 + reference), `the solid curve at x = ${x}`);
  }
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52, x from -0.1 to 0.9 and y from -0.5 to 6
  const svg = FIGURES['series-solutions-de-curves']();
  assert.match(svg, /role="img" aria-labelledby="series-solutions-de-curves-t series-solutions-de-curves-d"/);
  const pixelsX = (value) => 64 + ((value + 0.1) / 1.0) * (720 - 64 - 48);
  const pixelsY = (value) => 44 + (440 - 44 - 52) - ((value + 0.5) / 6.5) * (440 - 44 - 52);
  const graphX = (pixel) => -0.1 + ((pixel - 64) / (720 - 64 - 48)) * 1.0;
  const paths = [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  assert.deepEqual(paths.map((path) => path.className).sort(), ['curve', 'curve-b', 'curve-c']);
  const functionOf = { curve: figureSolution, 'curve-b': threeTerms, 'curve-c': fiveTerms };
  for (const path of paths) {
    const inside = path.points.filter(([, pixelY]) => pixelY > 44 && pixelY < 440 - 52);
    assert.ok(inside.length > 30, `a smooth ${path.className}`);
    assert.ok(inside.filter((_, index) => index % 12 === 0).every(([pixelX, pixelY]) => Math.abs(pixelY - pixelsY(functionOf[path.className](graphX(pixelX)))) < 0.2), `the ${path.className} curve is the function it claims to be`);
  }
  const dots = [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.equal(dots.length, 1);
  assert.ok(Math.abs(dots[0][0] - pixelsX(0)) < 0.01 && Math.abs(dots[0][1] - pixelsY(1)) < 0.01, 'the dot is at (0, 1)');
  // the description's claims
  const description = /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  assert.ok(figureSolution(0.75) > 5.4 && figureSolution(0.75) < 5.6, 'the solution is about 5.5 near x = 0.75');
  assert.ok(threeTerms(0.6) > 2.05 && threeTerms(0.6) < 2.2 && figureSolution(0.6) > 2.8 && figureSolution(0.6) < 3.1, 'at x = 0.6 the three-term polynomial is about 2.1 and the solution about 3');
  assert.ok(fiveTerms(0.8) > 3.9 && fiveTerms(0.8) < 4.1, 'the five-term polynomial ends at about 4');
  assert.ok(figureSolution(0.77) > 6 && figureSolution(0.76) < 6, 'the solid curve leaves the top (y = 6) at about x = 0.77');
  for (const stated of ['about 5.5 near x equal to 0.75', 'about 2.1 while the solution is near 3', 'ending at about 4', 'leaves the top of the graph at about x equal to 0.77']) assert.ok(description.includes(stated), stated);
  assert.equal((SOURCE.match(/\{fig:series-solutions-de-curves\}/g) ?? []).length, 1, 'the page places the figure once');
  assert.ok(/<figure class="figure-lg">\{fig:series-solutions-de-curves\}<figcaption>/.test(SOURCE), 'the lesson figure is large, with a caption');
});

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    assert.equal(question.mode, 'value', `${check.fragments[0]}: a number is marked in value mode`);
    const truth = truthOf(check);
    for (const key of question.keys) {
      if (check.kind === 'decimal') {
        assert.ok(isDecimalKey(key), `${check.fragments[0]}: the key ${key} is a decimal`);
        assert.equal(key.split('.')[1].length, check.places, `${check.fragments[0]}: the key has ${check.places} decimal places`);
        assert.equal(decimalText(truth, check.places), key, `${check.fragments[0]}: ${truth} rounds to ${key}`);
        assert.ok(distanceFromRoundingEdge(truth, check.places) >= 0.0003, `${check.fragments[0]}: ${truth} is within 0.0003 of a rounding boundary`);
        for (const places of [check.places, check.places + 1, check.places + 2, check.places + 3]) assert.equal(decimalText(check.compute((value) => roundTo(value, places)), check.places), key, `${check.fragments[0]}: rounding every step to ${places} places still gives ${key}`);
      } else {
        const typedValue = keyValue(key);
        assert.ok(typedValue instanceof Fraction, `${check.fragments[0]}: the key ${key} is a whole number or a fraction`);
        if (truth instanceof Fraction) assert.ok(truth.equals(typedValue), `${check.fragments[0]}: key ${key} is exactly ${truth}`);
        else assert.ok(close(truth, typedValue.toNumber(), 1e-6), `${check.fragments[0]}: key ${key} is ${truth}`);
      }
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    const truth = truthOf(check);
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        const expected = asNumber(slipValue(slip));
        const typedValue = asNumber(keyValue(value));
        if (isDecimalKey(value)) assert.equal(decimalText(expected, value.split('.')[1].length), value, `${check.fragments[0]}: the slip ${value} is ${expected}`);
        else assert.ok(close(typedValue, expected, 1e-9), `${check.fragments[0]}: the slip ${value} is ${expected}`);
        assert.ok(!close(expected, asNumber(truth), 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
      }
    }
  }
});

test('typed answers are accepted in their other written forms, by the real answer checker', () => {
  const fractionKeys = findIn(EXAM, 'Find {m:c_4}').keys;
  assert.ok(matches('1', fractionKeys, 'value'));
  assert.ok(matches('3/4', findIn(L3, 'solves {m:y\'\'=3y}').keys, 'value'));
  assert.ok(matches('0.75', findIn(L3, 'solves {m:y\'\'=3y}').keys, 'value'));
  assert.ok(matches('-1/12', findIn(MIXED, 'Find the coefficient of {m:x^4} in the Taylor series').keys, 'value'));
  assert.ok(!matches('1/12', findIn(MIXED, 'Find the coefficient of {m:x^4} in the Taylor series').keys, 'value'));
  assert.ok(matches('3.58', findIn(L1, 'Use the terms up to {m:x^3}').keys, 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = find(...check.fragments);
    assert.ok(!seen.has(question), `a multiple-choice question is checked twice: ${check.fragments[0]}`);
    seen.add(question);
    assert.equal(question.options.length, check.claims.length, `${check.fragments[0]}: one claim per option`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${check.fragments[0]}: one correct option`);
    assert.ok(question.options[0].isCorrect, `${check.fragments[0]}: the correct option is written first (the page shuffles them)`);
    check.claims.forEach((claim, index) => {
      if (index === 0) assert.notEqual(claim, false, `${check.fragments[0]}: the correct option is true`);
      else assert.notEqual(claim, true, `${check.fragments[0]}: option ${index} is false`);
    });
    const texts = question.options.map((option) => plain(option.html));
    assert.equal(new Set(texts).size, texts.length, `${check.fragments[0]}: no two options are the same`);
    const visibleLength = (text) => text.replace(/\{m:/g, '').replace(/\}/g, '').length;
    assert.ok(visibleLength(texts[0]) <= Math.max(...texts.slice(1).map(visibleLength)), `${check.fragments[0]}: the correct option is not the longest`);
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why) && !/x\^/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('every question has hints and a worked solution, and the page has the planned shape', () => {
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(MC_CHECKS.length, choices.length, 'every multiple-choice question is in the table');
  assert.ok(typed.length >= 50, 'typed questions');
  const lessonSets = [
    'Check your knowledge: a Taylor series for a first-order equation',
    'Check your knowledge: a Taylor series for a second-order equation',
    'Check your knowledge: a series with unknown coefficients',
    'Check your knowledge: the substitution {m:x=e^t}',
    'Check your knowledge: changing the dependent variable',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 8, `${heading}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 7);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === MORE).length, 1);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 10);
  assert.equal(QUESTIONS.filter((question) => question.heading === EXAM).length, 20);
  assert.equal(written.length, 9, 'written show-that questions');
  // each worked example is followed by its check set: a lesson heading is followed, in order, by its worked examples and then the set
  const headings = [...SOURCE.matchAll(/<h2>([^<]*)<\/h2>/g)].map((found) => found[1]);
  for (const [lesson, set] of [['1. A Taylor series for a first-order equation', lessonSets[0]], ['2. A Taylor series for a second-order equation', lessonSets[1]], ['3. A series with unknown coefficients', lessonSets[2]], ['4. The substitution {m:x=e^t}', lessonSets[3]], ['5. Changing the dependent variable', lessonSets[4]]]) {
    assert.ok(headings.includes(lesson), `the lesson "${lesson}" is on the page`);
    assert.equal(headings.indexOf(set), headings.indexOf(lesson) + 1, `"${set}" follows its lesson`);
  }
  assert.equal((SOURCE.match(/class="worked"/g) ?? []).length >= 20, true, 'at least 20 worked examples');
});

test('the exam-style questions have five ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === EXAM);
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of examParts) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1];
    assert.ok(scheme, `${readableText(part).slice(0, 60)}: a mark scheme`);
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
    assert.ok((part.block.match(/<li><b>/g) ?? []).length >= 1);
  }
  assert.equal(examParts.filter((question) => question.type === 'show').length, 5);
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 5, 'five exam question headings');
  for (const part of QUESTIONS.filter((question) => question.type === 'show')) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)?.[1];
    assert.ok(scheme, `${readableText(part).slice(0, 60)}: a mark scheme`);
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
});

test('the page wording follows the house style', () => {
  const words = plain(SOURCE.replace(/\{m:[^}]*\}/g, ' '));
  assert.match(words, /numerator/);
  assert.match(words, /denominator/);
  for (const banned of ['top', 'bottom', 'simply', 'obviously', 'easy', 'clearly']) assert.ok(!new RegExp(`\\b${banned}\\b`, 'i').test(words), `the page does not say "${banned}"`);
  assert.ok(/^[\x00-\x7f]*$/.test(SOURCE), 'the page source is plain ASCII');
  assert.ok(!/href="https?:/.test(SOURCE) && !/src="https?:/.test(SOURCE), 'no outside links or files');
  assert.ok(!/data-say/.test(SOURCE), 'no data-say attributes');
  assert.ok(!new RegExp(['Wri', 'ght', 'Maths'].join(''), 'i').test(SOURCE), 'the page never names the sister site');
  assert.equal((SOURCE.match(/<div/g) ?? []).length, (SOURCE.match(/<\/div>/g) ?? []).length, 'the divs are balanced');
  assert.ok(!/@/.test(SOURCE.replace(/\{m:[^}]*\}/g, '')), 'no email address in the page');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 500, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!text.includes('...'), `no three dots in the shorthand: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text), `no not-equal sign: ${text}`);
    assert.ok(!/\b(?:top|bottom)\b/.test(text), `no top or bottom in maths: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
  assert.ok(!/\bsin\^-1\b|\barcsin\b/.test(SOURCE.replace(/\{m:[^}]*\}/g, '')), 'no inverse trig function appears outside the shorthand');
});

test('the page builds on taylor-series-limits and second-order-particular, and the topic row and search words are in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['taylor-series-limits.html', 'second-order-particular.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('series-solutions-de', 'Series solutions and substitutions', 'diffeq', 3, \['taylor-series-limits', 'second-order-particular'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'series-solutions-de.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /series solution/);
  assert.match(extras, /substitution/);
  assert.match(SOURCE, /data-checklist="series-solutions-de"/);
  assert.match(SOURCE, /\{unlocks\}/);
  assert.match(SOURCE, /\{prereqs\}/);
  assert.ok(/<a href="#s-1-a-taylor-series-for-a-first-order-equa">Skip to the lesson<\/a>/.test(SOURCE), 'the skip link goes to the first lesson heading');
});

test('no question on this page repeats a question on a page it builds on', () => {
  const mathsOfQuestionTexts = (html) => [...html.matchAll(/<p class="qtext">([\s\S]*?)<\/p>/g)].flatMap((found) => [...found[1].matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((piece) => piece[1].replace(/\s+/g, ' ').trim())).filter((piece) => piece.length >= 12);
  const own = mathsOfQuestionTexts(SOURCE);
  assert.ok(own.length > 40, 'the page has question maths');
  for (const prerequisite of ['taylor-series-limits', 'second-order-particular']) {
    const theirs = new Set(mathsOfQuestionTexts(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', `${prerequisite}.html`), 'utf8')));
    assert.deepEqual([...new Set(own.filter((piece) => theirs.has(piece)))], [], `no question maths is shared with ${prerequisite}`);
  }
});
