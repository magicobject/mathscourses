// Checks for the Further Pure "Coupled first-order systems" page (src/pages/courses/further-pure/coupled-systems.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each system is written in this file as its four coefficients (a, b, c, d) and any forcing terms, exactly as the question
//     prints them, and is SOLVED NUMERICALLY (fourth-order Runge-Kutta, a thousandth of a unit of time per step). The page's
//     eliminations, formulas and solutions are never used: a claimed second-order equation is found by fitting
//     x'' = P x' + Q x (+ forcing) to the numerical solution, and a claimed constant is found by fitting the numerical solution
//     to the exponentials (or the cosine and sine) whose exponents come from the quadratic formula written here;
//   - equilibria and long-run values are read off the numerical solution at a late time, periods from its zero crossings, and
//     times (greatest value, first zero) by searching the numerical solution;
//   - each named slip is written out here as its own number, from the mistake the page says was made. No wrong answer is also a
//     right one, and every wrong-answer message states the value it produces.
// Every multiple-choice question has exactly one true option, no two options are the same, and every claim that can be tested
// (an equation for x, a formula for y, a shifted system, a long-run behaviour) is tested by the numerical solution.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';
import { FIGURES, prey, predators, PERIOD, QUARTER_TIMES } from '../src/book/further/figures/coupled-systems.mjs';
import { tankOne, tankTwo, EQUILIBRIUM, dying, growing, swinging, envelope } from '../src/book/further/figures/coupled-systems.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'coupled-systems.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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

// ---- numerical tools: nothing here uses a formula from the page ----
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const e = Math.E;
const exp = Math.exp;
const none = () => 0;
/** A system x' = a x + b y + forceX(t), y' = c x + d y + forceY(t). The slopes of the forcing are only used to differentiate the equations. */
const system = (a, b, c, d, forceX = none, forceY = none, forceXSlope = none, forceYSlope = none) => ({ a, b, c, d, forceX, forceY, forceXSlope, forceYSlope });
const rates = (s, t, x, y) => [s.a * x + s.b * y + s.forceX(t), s.c * x + s.d * y + s.forceY(t)];
function rungeKuttaStep(s, t, x, y, h) {
  const [k1x, k1y] = rates(s, t, x, y);
  const [k2x, k2y] = rates(s, t + h / 2, x + (h / 2) * k1x, y + (h / 2) * k1y);
  const [k3x, k3y] = rates(s, t + h / 2, x + (h / 2) * k2x, y + (h / 2) * k2y);
  const [k4x, k4y] = rates(s, t + h, x + h * k3x, y + h * k3y);
  return [x + (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x), y + (h / 6) * (k1y + 2 * k2y + 2 * k3y + k4y)];
}
/** The numerical solution at a time, from the starting values. */
function stateAt(s, x0, y0, time) {
  const steps = Math.max(1, Math.round(Math.abs(time) / 1e-3));
  const h = time / steps;
  let x = x0;
  let y = y0;
  for (let step = 0; step < steps; step += 1) [x, y] = rungeKuttaStep(s, step * h, x, y, h);
  return { x, y };
}
const xAt = (s, x0, y0, time) => stateAt(s, x0, y0, time).x;
const yAt = (s, x0, y0, time) => stateAt(s, x0, y0, time).y;
/** The first and second derivatives of x and y, from the equations themselves applied to the numerical state. */
function slopesAt(s, x0, y0, time) {
  const { x, y } = stateAt(s, x0, y0, time);
  const [dx, dy] = rates(s, time, x, y);
  return { x, y, dx, dy, ddx: s.a * dx + s.b * dy + s.forceXSlope(time), ddy: s.c * dx + s.d * dy + s.forceYSlope(time) };
}
/** Solves matrix * unknowns = target (Gaussian elimination with pivoting). */
function solveLinear(matrix, target) {
  const size = target.length;
  const rows = matrix.map((row, index) => [...row, target[index]]);
  for (let column = 0; column < size; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < size; row += 1) if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    assert.ok(Math.abs(rows[pivot][column]) > 1e-9, 'the equations are independent');
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    for (let row = 0; row < size; row += 1) {
      if (row === column) continue;
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k <= size; k += 1) rows[row][k] -= factor * rows[column][k];
    }
  }
  return rows.map((row, index) => row[size] / row[index]);
}
const FIT_TIMES = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 1.0];
/**
 * Fits "second derivative = P first derivative + Q value + sum k_i g_i(t)" to the numerical solution of one variable ('x' or 'y').
 * The unknowns are found from the first few times, and the rest are used to check the fit.
 */
function fitEquation(s, x0, y0, variable, forcing = []) {
  const first = variable === 'x' ? 'dx' : 'dy';
  const second = variable === 'x' ? 'ddx' : 'ddy';
  const own = variable;
  const unknowns = 2 + forcing.length;
  const rowAt = (time) => { const slopes = slopesAt(s, x0, y0, time); return { row: [slopes[first], slopes[own], ...forcing.map((g) => g(time))], target: slopes[second] }; };
  const used = FIT_TIMES.slice(0, unknowns).map(rowAt);
  const found = solveLinear(used.map((item) => item.row), used.map((item) => item.target));
  for (const time of FIT_TIMES.slice(unknowns)) {
    const item = rowAt(time);
    assert.ok(close(item.row.reduce((total, value, index) => total + value * found[index], 0), item.target, 1e-6), `the fitted equation holds at t = ${time}`);
  }
  return { P: found[0], Q: found[1], forcing: found.slice(2) };
}
/** The roots of m^2 - P m - Q = 0 by the quadratic formula (the equation x'' = P x' + Q x). */
function rootsOfFit({ P, Q }) {
  const discriminant = P * P + 4 * Q;
  if (Math.abs(discriminant) < 1e-6) return { kind: 'repeated', roots: [P / 2] };
  if (discriminant > 0) return { kind: 'real', roots: [(P + Math.sqrt(discriminant)) / 2, (P - Math.sqrt(discriminant)) / 2].sort((first, second) => first - second) };
  return { kind: 'complex', realPart: P / 2, imaginaryPart: Math.sqrt(-discriminant) / 2 };
}
/** Fits a function (as a list of values at the fit times) to a basis of functions, exactly, and checks it at the other times. */
function fitBasis(valueAt, basis) {
  const unknowns = basis.length;
  const usedTimes = FIT_TIMES.slice(0, unknowns);
  const found = solveLinear(usedTimes.map((time) => basis.map((g) => g(time))), usedTimes.map(valueAt));
  for (const time of FIT_TIMES.slice(unknowns)) assert.ok(close(basis.reduce((total, g, index) => total + found[index] * g(time), 0), valueAt(time), 1e-6), `the fit holds at t = ${time}`);
  return found;
}
const expOf = (p) => (t) => exp(p * t);
const timesExp = (p) => (t) => t * exp(p * t);
const expCos = (p, q) => (t) => exp(p * t) * Math.cos(q * t);
const expSin = (p, q) => (t) => exp(p * t) * Math.sin(q * t);
const slopeAtZero = (fn) => (fn(1e-5) - fn(-1e-5)) / 2e-5;
/** The constants A and B that make A f1 + B f2 start at value y0 with slope v0 (slopes of the basis measured, not read from a formula). */
const constantsFor = ([first, second], value, slope) => solveLinear([[first(0), second(0)], [slopeAtZero(first), slopeAtZero(second)]], [value, slope]);
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
/** Where a function of time changes sign, found by searching between two times. */
function firstZero(fn, from, to) {
  let low = from;
  let high = to;
  assert.ok(fn(low) * fn(high) < 0, 'the function changes sign in the interval');
  for (let round = 0; round < 60; round += 1) { const middle = (low + high) / 2; if (fn(low) * fn(middle) <= 0) high = middle; else low = middle; }
  return (low + high) / 2;
}
/** The time between successive peaks, from the spacing of the zero crossings of x. */
function periodOf(s, x0, y0) {
  const crossings = [];
  let previous = x0;
  for (let step = 1; step <= 6000 && crossings.length < 3; step += 1) {
    const time = step * 2e-3;
    const value = xAt(s, x0, y0, time);
    if (previous * value < 0) crossings.push(firstZero((t) => xAt(s, x0, y0, t), time - 2e-3, time));
    previous = value;
  }
  assert.equal(crossings.length, 3, 'x crosses zero three times');
  return crossings[2] - crossings[0];
}
/** The time at which fn is greatest between two times (ternary search). */
function timeOfMaximum(fn, from, to) {
  let low = from;
  let high = to;
  for (let round = 0; round < 80; round += 1) { const a = low + (high - low) / 3; const b = high - (high - low) / 3; if (fn(a) < fn(b)) low = a; else high = b; }
  return (low + high) / 2;
}
/** Whether the numerical solution of s from (x0, y0) agrees with the given functions at several times. */
const reproduces = (s, x0, y0, xFunction, yFunction = null) => [0.2, 0.5, 0.9, 1.3].every((time) => close(xAt(s, x0, y0, time), xFunction(time), 1e-6) && (yFunction === null || close(yAt(s, x0, y0, time), yFunction(time), 1e-6)));

// ---- a small calculator for typed answers: numbers, t, e, sin, cos, + - * / ^ and implied multiplication ----
const FUNCTIONS = { sin: Math.sin, cos: Math.cos };
function tokenize(source) {
  const tokens = [];
  let at = 0;
  while (at < source.length) {
    const rest = source.slice(at);
    const space = /^\s+/.exec(rest);
    if (space) { at += space[0].length; continue; }
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    if (number) { tokens.push({ kind: 'number', value: Number(number[0]) }); at += number[0].length; continue; }
    const word = /^[A-Za-z]+/.exec(rest);
    if (word) {
      let remaining = word[0];
      while (remaining.length > 0) {
        const name = Object.keys(FUNCTIONS).find((candidate) => remaining.startsWith(candidate));
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (remaining[0] === 'e' || remaining[0] === 't') { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^()'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns a typed answer into a function of t. */
function compile(source) {
  const tokens = tokenize(source);
  let position = 0;
  const peek = () => tokens[position];
  const isSymbol = (value) => peek()?.kind === 'symbol' && peek().value === value;
  const startsAtom = () => peek() !== undefined && (peek().kind === 'number' || peek().kind === 'name' || isSymbol('('));
  const expectSymbol = (value) => { assert.ok(isSymbol(value), `expected "${value}" in ${source}`); position += 1; };
  function expression() {
    const first = term();
    const rest = [];
    while (isSymbol('+') || isSymbol('-')) { const sign = tokens[position].value; position += 1; rest.push([sign, term()]); }
    return (t) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(t) : total - part(t)), first(t));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (t) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(t) : total / part(t)), first(t));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (t) => -inner(t); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = exponentAtom();
    return (t) => base(t) ** exponent(t);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (t) => -inner(t); }
    return atom();
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 't') return (t) => t;
    if (token.value === 'e') return () => e;
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (t) => apply(argument(t));
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}

// ---- the systems used on the page, written once ----
const WORKED_ONE = system(1, 2, 3, 2); // x' = x + 2y, y' = 3x + 2y
const TWO_ONE_ONE_TWO = system(2, 1, 1, 2);
const TANKS_WITH_SUPPLY = system(-3, 1, 2, -2, () => 10);
const EXPONENTIAL_FORCED = system(2, 1, 1, 2, none, (t) => 16 * exp(-t), none, (t) => -16 * exp(-t));
const COMPLEX_WORKED = system(-1, 2, -2, -1);
const REPEATED_WORKED = system(2, 1, -1, 4);

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }, within): a numerical answer. For a decimal question the truth is rounded to the places typed.
// roots(fragments, truth (the two roots, any order), { 'first form': [slip roots] }, within): two roots, typed in either order.
// formula(fragments, truth function of t, { 'first form': slip function }, within): a function of t, typed as a formula.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const roots = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'roots' });
const formula = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'formula' });
/** The roots of an auxiliary equation m^2 - T m + D = 0 given as T and D (the quadratic formula, written here). */
const quadraticRoots = (sum, product) => { const root = Math.sqrt(sum * sum - 4 * product); return [(sum - root) / 2, (sum + root) / 2]; };
const rootsFromSystem = (s, x0, y0) => rootsOfFit(fitEquation(s, x0, y0, 'x'));
const WARM = 'Warm-up';

// warm-up and recap
number('{m:m^2-5m-14=0}', () => Math.max(...quadraticRoots(5, -14)), { 2: () => Math.max(...quadraticRoots(5, -14).map((root) => -root)) }, WARM);
number('Find {m:frac(dx, dt)} when', () => { const x = (t) => 1 * exp(2 * t) + 2 * exp(-3 * t); return slopeAtZero(x); }, { 3: () => 1 + 2, 8: () => 2 * 1 + 3 * 2 }, WARM);
number('{m:y=e^(3t)+2e^(-2t)}', () => { const y = (t) => exp(3 * t) + 2 * exp(-2 * t); const h = 1e-2; return (-y(2 * h) + 16 * y(h) - 30 * y(0) + 16 * y(-h) - y(-2 * h)) / (12 * h * h); }, { 1: () => 9 - 2 * 4, '-1': () => slopeAtZero((t) => exp(3 * t) + 2 * exp(-2 * t)) }, WARM);
number('{m:m^2+4m+13=0}', () => Math.sqrt(4 * 13 - 16) / 2, { 6: () => Math.sqrt(4 * 13 - 16) }, WARM);
number('{m:x=(A+B t)e^(2t)}, with', () => constantsFor([expOf(2), timesExp(2)], 3, 11)[1], { 11: () => 11, 17: () => 11 + 2 * 3 }, WARM);
// lesson 1
const L1 = 'Check your knowledge: two equations become one';
const FIVE_TWO = system(5, 2, 1, 4);
number('x\'\'-9x\'+h x=0', () => -fitEquation(FIVE_TWO, 1, 0.3, 'x').Q, { 20: () => 5 * 4, 22: () => 5 * 4 + 2 * 1 }, L1);
const THREE_TWO_TWO_SIX = system(3, 2, 2, 6);
number('Find the larger root of the auxiliary equation for', () => Math.max(...rootsFromSystem(THREE_TWO_TWO_SIX, 1, 0.3).roots), { '-2': () => Math.max(...rootsFromSystem(THREE_TWO_TWO_SIX, 1, 0.3).roots.map((root) => -root)) }, L1);
const ONE_THREE_FOUR_TWO = system(1, 3, 4, 2);
roots('Find the roots of the auxiliary equation for', () => rootsFromSystem(ONE_THREE_FOUR_TWO, 1, 0.3).roots, { '2, -5': [2, -5] }, L1);
// the coefficient of e^(5t) in y when A = 3: start on that exponential's line and check the numerical solution stays on it
const modeAmplitudeInY = (s, root, amplitudeInX) => { const ratio = (root - s.a) / s.b; assert.ok(reproduces(s, amplitudeInX, amplitudeInX * ratio, (t) => amplitudeInX * exp(root * t), (t) => amplitudeInX * ratio * exp(root * t)), 'the numerical solution stays on the exponential'); return amplitudeInX * ratio; };
const ONE_THREE_FIVE_THREE = system(1, 3, 5, 3);
assert.deepEqual(quadraticRoots(4, -12), [-2, 6], 'the solution printed in the question');
number('find the coefficient of {m:e^(6t)} in', () => modeAmplitudeInY(ONE_THREE_FIVE_THREE, 6, 3), { 6: () => 6 * 3 / 3, 15: () => 6 * 3 - 3 }, L1);
// lesson 2
const L2 = 'Check your knowledge: constants from the starting values';
const CHAIN = system(0, 1, -2, 3);
const FOUR_SIX = system(4, -1, 6, -1);
const ONE_FOUR_TWO_THREE = system(1, 4, 2, 3);
number('Find {m:B}. Type only the number', () => fitBasis((t) => xAt(CHAIN, 1, 3, t), [expOf(1), expOf(2)])[1], { '-1': () => constantsFor([expOf(1), expOf(2)], 1, 0)[1] }, L2);
number('Find {m:x} when {m:t=1}', () => { assert.ok(reproduces(FOUR_SIX, 2, 7, (t) => 3 * exp(t) - exp(2 * t)), 'the solution printed in the question'); return xAt(FOUR_SIX, 2, 7, 1); }, { 8.155: () => 3 * exp(1) }, L2);
number('Given {m:x=7} and {m:y=1} when {m:t=0}, find {m:B}', () => fitBasis((t) => xAt(ONE_FOUR_TWO_THREE, 7, 1, t), [expOf(5), expOf(-1)])[1], { 12: () => solveLinear([[1, 1], [1, 0.5]], [7, 1])[1] }, L2);
number('Find {m:frac(dx, dt)} when {m:t=0}', () => slopesAt(system(5, -2, 3, 1), 2, 7, 0).dx, { 13: () => slopesAt(system(5, -2, 3, 1), 2, 7, 0).dy, 24: () => 5 * 2 + 2 * 7 }, L2);
const SIX_FIVE = system(0, 1, -6, 5);
formula('Type {m:x} as a function of {m:t}', (t) => xAt(SIX_FIVE, 1, 4, t), { '3e^(2t)-2e^(3t)': (t) => 3 * exp(2 * t) - 2 * exp(3 * t) }, L2);
// lesson 3
const L3 = 'Check your knowledge: repeated roots and complex roots';
const COMPLEX_CHECK = system(1, -4, 2, 5);
const REAL_PART_CHECK = system(3, -2, 4, 7);
number('Find {m:q}. Type only the number', () => rootsFromSystem(COMPLEX_CHECK, 1, 0.3).imaginaryPart, { 4: () => 2 * rootsFromSystem(COMPLEX_CHECK, 1, 0.3).imaginaryPart }, L3);
number('Find the real part {m:p}', () => rootsFromSystem(REAL_PART_CHECK, 1, 0.3).realPart, { 10: () => 2 * rootsFromSystem(REAL_PART_CHECK, 1, 0.3).realPart }, L3);
const REPEATED_CHECK = system(3, 1, -1, 5);
number('has a repeated root. Find it', () => { const found = rootsFromSystem(REPEATED_CHECK, 1, 0.3); assert.equal(found.kind, 'repeated'); return found.roots[0]; }, { '-4': () => -4 }, L3);
number('Given {m:x=3} and {m:y=2} when {m:t=0}, find {m:B}', () => fitBasis((t) => xAt(system(1, 1, -1, 3), 3, 2, t), [expOf(2), timesExp(2)])[1], { 2: () => 2 }, L3);
// lesson 4
const L4 = 'Check your knowledge: constant terms and equilibrium';
const NINE = system(-2, 1, 1, -2, () => 9);
const FIFTEEN = system(-2, 1, 1, -3, () => 15);
number('Find the value of {m:x} at the equilibrium', () => stateAt(FIFTEEN, 1, 1, 40).x, { 3: () => stateAt(FIFTEEN, 1, 1, 40).y }, L4);
number('gives {m:x\'\'+4x\'+3x=h}', () => fitEquation(NINE, 12, 7, 'x', [() => 1]).forcing[0], { 9: () => 9 }, L4);
number('Given {m:x=11} and {m:y=4} when {m:t=0}, find {m:B}', () => fitBasis((t) => xAt(NINE, 11, 4, t) - stateAt(NINE, 11, 4, 40).x, [expOf(-1), expOf(-3)])[1], { '7/2': () => solveLinear([[1, 1], [1, -1]], [11, 4])[1] }, L4);
number('Find {m:x} when {m:t=1}', () => xAt(NINE, 12, 7, 1), { 1.889: () => 5 * exp(-1) + exp(-3) }, L4);
// lesson 5
const L5 = 'Check your knowledge: long-term behaviour of a model';
number('Find the time between successive peaks of {m:x}', () => periodOf(system(0, -2, 8, 0), 1, 0), { 0.393: () => 2 * Math.PI / 16 }, L5);
const ONE_TWO_FOUR_THREE = system(1, 2, 4, 3);
number('what does {m:frac(y, x)} tend to', () => { const { x, y } = stateAt(ONE_TWO_FOUR_THREE, 1, 1, 6); return y / x; }, { '-1': () => { const [smaller] = rootsFromSystem(ONE_TWO_FOUR_THREE, 1, 1).roots; return (smaller - 1) / 2; } }, L5);
const TANKS_FIVE = system(-5, 2, 3, -6);
number('At what time is {m:y} greatest', () => timeOfMaximum((t) => yAt(TANKS_FIVE, 5, 0, t), 0, 1), { 0.981: () => Math.log(8 / 3) }, L5);
number('Find the time between successive peaks, to 2 decimal places', () => periodOf(system(-2, -5, 5, -2), 1, 0), { 3.14: () => 2 * Math.PI / 2 }, L5);
// flip it
const FLIP = 'Check your knowledge: flip it';
const FLIP_TARGET = system(0, 1, -15, 8);
number('Find {m:d}. Type only the number', () => { const fit = fitEquation(FLIP_TARGET, 1, 0.3, 'x'); assert.ok(close(fit.P, 8) && close(fit.Q, -15), 'the system gives x\'\' = 8x\' - 15x'); return fit.P; }, { '-8': () => -8 }, FLIP);
number('{m:x\'\'+4x\'-12x=0} is written', () => { const fit = fitEquation(system(0, 1, 12, -4), 1, 0.3, 'x'); assert.ok(close(fit.P, -4), 'the system gives x\'\' = -4x\' + 12x'); return fit.Q; }, { '-12': () => -12 }, FLIP);
number('{m:x=e^t+3e^(6t)}', () => { const y = (t) => -4 * exp(t) + 3 * exp(6 * t); const c = (slopeAtZero(y) - 2 * y(0)) / 4; assert.ok(reproduces(system(5, 1, c, 2), 4, -1, (t) => exp(t) + 3 * exp(6 * t), y), 'the system with this c has the given solution'); return c; }, { '-4': () => -4 }, FLIP);
number('have an equilibrium at {m:x=6}', () => { const k = 15; const s = system(-3, 1, 1, -2, () => k); assert.ok(close(stateAt(s, 6, 3, 5).x, 6, 1e-9) && close(stateAt(s, 6, 3, 5).y, 3, 1e-9), 'the point (6, 3) stays put'); assert.ok(close(stateAt(s, 1, 9, 40).x, 6, 1e-6), 'other starts settle at (6, 3)'); return k; }, { 21: () => 3 * 6 + 3 }, FLIP);
// mixed review
const MIX = 'Check your knowledge: mixed review';
const TWELVE_SEVEN = system(0, 1, -12, 7);
number('Find {m:A}. Type only the number', () => fitBasis((t) => xAt(TWELVE_SEVEN, 3, 10, t), [expOf(3), expOf(4)])[0], { 12: () => constantsFor([expOf(3), expOf(4)], 3, 0)[0] }, MIX);
const SWING = system(-3, 5, -4, 1);
number('multiplied over one period', () => { const period = periodOf(SWING, 1, 0); return xAt(SWING, 1, 0, 0.2 + period) / xAt(SWING, 1, 0, 0.2); }, { '4.810': () => 1 / (xAt(SWING, 1, 0, 0.2 + periodOf(SWING, 1, 0)) / xAt(SWING, 1, 0, 0.2)) }, MIX);
number('Find the value of {m:y} at the equilibrium', () => stateAt(system(-1, 1, 2, -3, () => 4), 1, 1, 150).y, { 12: () => stateAt(system(-1, 1, 2, -3, () => 4), 1, 1, 150).x }, MIX);
number('What does {m:x} tend to as {m:t} grows', () => stateAt(system(-3, 4, 3, -4), 14, 0, 40).x, { 7: () => 14 / 2 }, MIX);
number('Given {m:x=2} and {m:y=3} when {m:t=0}, find {m:x} when {m:t=1}', () => xAt(system(-1, 1, -1, -3), 2, 3, 1), { 0.677: () => 5 * exp(-2) }, MIX);
number('has a repeated root. Find {m:h}', () => { const discriminantAt = (k) => k * k - 4 * 9; let low = 0; let high = 20; for (let round = 0; round < 60; round += 1) { const middle = (low + high) / 2; if (discriminantAt(middle) < 0) low = middle; else high = middle; } return low; }, { 36: () => 36 }, MIX);
// exam style
const EXAM = 'Exam style';
const EXAM_ONE = system(-5, 2, 3, -4, () => 14);
number('Find the value of {m:x} at the equilibrium', () => stateAt(EXAM_ONE, 9, 3, 40).x, { 3: () => stateAt(EXAM_ONE, 9, 3, 40).y }, EXAM);
number('gives {m:x\'\'+9x\'+14x=h}', () => fitEquation(EXAM_ONE, 9, 3, 'x', [() => 1]).forcing[0], { 14: () => 14, 28: () => 2 * 14 }, EXAM);
number('Given {m:x=9} and {m:y=3} when {m:t=0}, find {m:A}', () => fitBasis((t) => xAt(EXAM_ONE, 9, 3, t) - stateAt(EXAM_ONE, 9, 3, 40).x, [expOf(-2), expOf(-7)])[0], { 7.6: () => solveLinear([[1, 1], [2, 7]], [9, 25])[0] }, EXAM);
const EXAM_TWO = system(-1, -3, 3, -1);
number('gives {m:x\'\'+2x\'+h x=0}', () => -fitEquation(EXAM_TWO, 4, -2, 'x').Q, { '-8': () => (-1) * (-1) + (-3) * 3 }, EXAM);
number('{m:-1 plusminus q i}', () => rootsFromSystem(EXAM_TWO, 4, -2).imaginaryPart, { 6: () => 2 * rootsFromSystem(EXAM_TWO, 4, -2).imaginaryPart }, EXAM);
number('Given {m:x=4} and {m:y=-2} when {m:t=0}, find {m:B}', () => fitBasis((t) => xAt(EXAM_TWO, 4, -2, t), [expCos(-1, 3), expSin(-1, 3)])[1], { '2/3': () => slopesAt(EXAM_TWO, 4, -2, 0).dx / 3 }, EXAM);
const EXAM_THREE = system(2, 2, 2, -1);
roots('Find the roots of the auxiliary equation for {m:x}', () => rootsFromSystem(EXAM_THREE, 7, -4).roots, { '2, -3': [2, -3] }, EXAM);
number('Given {m:x=7} and {m:y=-4} when {m:t=0}, find {m:A}', () => fitBasis((t) => xAt(EXAM_THREE, 7, -4, t), [expOf(3), expOf(-2)])[0], { 2.8: () => constantsFor([expOf(3), expOf(-2)], 7, 0)[0] }, EXAM);
number('find the time at which {m:y=0}', () => firstZero((t) => yAt(EXAM_THREE, 7, -4, t), 0, 2), { 1.099: () => Math.log(3) }, EXAM);
const EXAM_FOUR = system(-1, 1, -2, -4, none, (t) => 24 * exp(t), none, (t) => 24 * exp(t));
number('gives {m:x\'\'+5x\'+h x=24e^t}', () => -fitEquation(EXAM_FOUR, 0, 0, 'x', [expOf(1)]).Q, { 2: () => 4 - 2 }, EXAM);
number('A particular integral has the form', () => fitBasis((t) => xAt(EXAM_FOUR, 0, 0, t), [expOf(-2), expOf(-3), expOf(1)])[2], { 4: () => 24 / 6 }, EXAM);
number('Given {m:x=0} and {m:y=0} when {m:t=0}, find {m:B}', () => fitBasis((t) => xAt(EXAM_FOUR, 0, 0, t), [expOf(-2), expOf(-3), expOf(1)])[1], { 0: () => solveLinear([[1, 1], [-2, -3]], [0, 0])[1] }, EXAM);

// more practice on earlier sections: two questions that run the idea backwards
const MORE = 'Check your knowledge: more practice on earlier sections';
number('Find {m:b}. Type only the number', () => { const b = 3; const found = rootsFromSystem(system(2, b, 4, 3), 1, 0.3).roots; assert.ok(sameList([...found].sort((first, second) => first - second), [-1, 6]), 'b = 3 gives the roots -1 and 6'); return b; }, { 0: () => (6 - 6) / 4 }, MORE);
number('with period {m:pi}. Find {m:c}', () => { const c = -4; const s = system(2, 1, c, 2); assert.ok(close(periodOf(s, 1, 0), Math.PI, 1e-5), 'c = -4 gives the period pi'); assert.ok(close(rootsFromSystem(s, 1, 0.3).realPart, 2, 1e-5), 'the swings grow'); return c; }, { 4: () => 4, '-2': () => -2 }, MORE);

// ================= the tests =================
const valueOfKey = (key) => { const text = key.trim(); const fraction = /^(-?\d+)\/(\d+)$/.exec(text); return fraction ? Number(fraction[1]) / Number(fraction[2]) : Number(text); };
const decimalsOf = (key) => (key.includes('.') ? key.split('.')[1].length : 0);
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value, decimals) => Math.abs(((Math.abs(value) * 10 ** decimals) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a fraction may be written frac(a, b)). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-6));
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));
const POINTS = [0.15, 0.4, 0.7, 0.95];

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    if (check.kind === 'number') {
      const truth = check.truth();
      for (const key of question.keys) {
        const decimals = decimalsOf(key);
        assert.ok(close(valueOfKey(key), truth, decimals ? 0.5 * 10 ** -decimals : 1e-5), `${check.fragments[0]}: key ${key} is ${truth}`);
        if (decimals) assert.ok(farFromRoundingEdge(truth, decimals), `${check.fragments[0]}: ${truth} is too near a rounding edge`);
      }
    } else if (check.kind === 'roots') {
      const wanted = [...check.truth()].sort((first, second) => first - second);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), wanted), `${check.fragments[0]}: key ${key} is the roots ${wanted}`);
    } else {
      assert.equal(question.mode, 'exact', `${check.fragments[0]}: a formula is marked in exact mode`);
      for (const key of question.keys) {
        const typedFunction = compile(key);
        for (const time of POINTS) assert.ok(close(typedFunction(time), check.truth(time), 1e-6), `${check.fragments[0]}: ${key} is the numerical solution at t = ${time}`);
      }
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        if (check.kind === 'number') {
          const expected = slip();
          const decimals = decimalsOf(value);
          assert.ok(close(valueOfKey(value), expected, decimals ? 0.5 * 10 ** -decimals : 1e-5), `${check.fragments[0]}: the slip ${value} is ${expected}`);
          assert.ok(!close(expected, check.truth(), 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'roots') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${check.fragments[0]}: the slip ${value} is the roots ${slip}`);
          assert.ok(!sameList(numbersTyped(value), [...check.truth()].sort((first, second) => first - second)), `${check.fragments[0]}: the slip differs from the truth`);
        } else {
          const typedFunction = compile(value);
          for (const time of POINTS) assert.ok(close(typedFunction(time), slip(time), 1e-9), `${check.fragments[0]}: the slip ${value} is the stated function`);
          assert.ok(POINTS.some((time) => !close(slip(time), check.truth(time), 1e-4)), `${check.fragments[0]}: the slip ${wrongKey} is not the numerical solution`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('2e^(3t)-e^(2t)', ['-e^(2t)+2e^(3t)', '2e^(3t)-e^(2t)'], 'exact'));
  assert.ok(matches('-e^(2t)+2e^(3t)', ['-e^(2t)+2e^(3t)', '2e^(3t)-e^(2t)'], 'exact'));
  assert.ok(!matches('3e^(2t)-2e^(3t)', ['-e^(2t)+2e^(3t)', '2e^(3t)-e^(2t)'], 'exact'));
  assert.ok(matches('5 or -2', findIn(L1, 'Find the roots of the auxiliary equation for').keys, 'value'));
  assert.ok(matches('-2, 5', findIn(L1, 'Find the roots of the auxiliary equation for').keys, 'value'));
  assert.ok(!matches('2 or -5', findIn(L1, 'Find the roots of the auxiliary equation for').keys, 'value'));
  assert.ok(matches('0.22', findIn(EXAM, 'find the time at which {m:y=0}').keys, 'value'));
  assert.ok(matches('0.220', findIn(EXAM, 'find the time at which {m:y=0}').keys, 'value'));
  assert.ok(matches('13/5', ['13/5'], 'value') && matches('2.6', ['13/5'], 'value'));
});

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (headingStart, fragments, claims) => MC_CHECKS.push({ headingStart, fragments: [].concat(fragments), claims });
const equationHolds = (s, x0, y0, variable, P, Q, forcing = []) => { const fit = fitEquation(s, x0, y0, variable, forcing); return close(fit.P, P, 1e-6) && close(fit.Q, Q, 1e-6); };
mc(L1, 'Which equation does {m:x} satisfy', [
  equationHolds(system(3, 1, 2, 6), 1, 0.3, 'x', 9, -16),
  equationHolds(system(3, 1, 2, 6), 1, 0.3, 'x', 9, 16),
  equationHolds(system(3, 1, 2, 6), 1, 0.3, 'x', 9, -20),
]);
mc(L1, 'Which gives {m:y} in terms of', (() => {
  const s = system(4, -2, 1, 3);
  const { x, y, dx } = slopesAt(s, 1, 2, 0.6);
  return [close(y, (4 * x - dx) / 2), close(y, (dx - 4 * x) / 2), close(y, (dx + 4 * x) / 2)];
})());
mc(L2, 'which pair of equations gives {m:A} and {m:B}', (() => {
  const s = system(2, 1, 3, 0);
  // the start x = 6, y = 2, and the constants each option's pair of equations gives
  return [[1, -3], [1, 3], [3, -1]].map((second) => { const [A, B] = solveLinear([[1, 1], second], [6, 2]); return reproduces(s, 6, 2, (t) => A * exp(3 * t) + B * exp(-t)); });
})());
mc(L2, 'Why does {m:y} need no new arbitrary constants', [null, null, null]);
mc(L3, 'What does {m:x} do as {m:t} increases', (() => {
  const s = system(1, -3, 3, 1);
  const signChanges = [...Array(80).keys()].filter((index) => xAt(s, 1, 0, index * 0.05) * xAt(s, 1, 0, (index + 1) * 0.05) < 0).length;
  const swing = (from, to) => Math.max(...[...Array(40).keys()].map((index) => Math.abs(xAt(s, 1, 0, from + index * (to - from) / 40))));
  const grows = swing(3, 4) > swing(0, 1);
  const shrinks = swing(3, 4) < swing(0, 1);
  const settles = Math.abs(xAt(s, 1, 0, 6) - xAt(s, 1, 0, 5.5)) < 1e-3;
  return [signChanges >= 3 && grows, signChanges >= 3 && shrinks, settles];
})());
mc(L3, 'Which gives {m:R} and {m:S}', (() => {
  const A = 1;
  const B = 2;
  const formulaX = (t) => exp(3 * t) * (A * Math.cos(3 * t) + B * Math.sin(3 * t));
  const withCoefficients = (cosineCoefficient, sineCoefficient) => (t) => exp(3 * t) * (cosineCoefficient * Math.cos(3 * t) + sineCoefficient * Math.sin(3 * t));
  const optionOne = withCoefficients(-(A + 3 * B) / 5, (3 * A - B) / 5);
  const optionTwo = withCoefficients((A + 3 * B) / 5, (B - 3 * A) / 5);
  const optionThree = withCoefficients(-(A + 3 * B) / 5, (B - 3 * A) / 5);
  return [optionOne, optionTwo, optionThree].map((option) => reproduces(system(2, -5, 2, 4), A, option(0), formulaX, option));
})());
mc(L4, 'Which system do {m:u=x-6} and {m:v=y-3} satisfy', (() => {
  const original = (t) => stateAt(NINE, 12, 7, t);
  const shifted = (s) => [0.2, 0.7, 1.4].every((time) => close(xAt(s, 6, 4, time), original(time).x - 6, 1e-6) && close(yAt(s, 6, 4, time), original(time).y - 3, 1e-6));
  return [shifted(system(-2, 1, 1, -2)), shifted(system(-2, 1, 1, -2, () => 9)), shifted(system(-2, 1, 1, -2, () => -3))];
})());
mc(L4, 'What do {m:x} and {m:y} tend to as {m:t} grows', (() => {
  const twenty = system(-4, 3, 1, -2, () => 20);
  assert.deepEqual(quadraticRoots(-6, 5), [-5, -1], 'the two exponentials in the question');
  const late = stateAt(twenty, 12, 7, 40);
  return [close(late.x, 8, 1e-6) && close(late.y, 4, 1e-6), close(late.x, 0, 1e-3) && close(late.y, 0, 1e-3), close(late.x, 12, 1e-3) && close(late.y, 7, 1e-3)];
})());
mc(L5, 'roots of the auxiliary equation are {m:plusminus 3i}', [null, null, null]);
mc(L5, 'gives a negative value for a population', [null, null, null]);
mc(FLIP, 'Which system has the solution', [system(1, 1, 2, 2), system(1, 2, 2, 1), system(2, 1, 1, 2)].map((s) => reproduces(s, 1, 2, (t) => exp(3 * t), (t) => 2 * exp(3 * t))));
const SPOT = 'Spot the mistake';
mc(SPOT, 'Ana says:', [equationHolds(system(2, 1, 3, 4), 1, 0.3, 'x', 6, -5), null, null]);
mc(SPOT, 'Ben says:', (() => {
  const s = system(3, 1, 2, 2);
  const [firstConstant, secondConstant] = fitBasis((t) => xAt(s, 3, 0, t), [expOf(1), expOf(4)]);
  return [close(firstConstant, 1) && close(secondConstant, 2) && close(slopesAt(s, 3, 0, 0).dx, 9), null, null];
})());
mc(SPOT, 'Cleo says:', (() => {
  const s = system(4, 1, -1, 6);
  return [reproduces(s, 3, 2, (t) => (3 - t) * exp(5 * t)) && !reproduces(s, 3, 2, (t) => 3 * exp(5 * t)), null, null];
})());
mc(SPOT, 'Dan says:', (() => {
  const s = system(0, 1, 4, -3);
  const found = rootsFromSystem(s, 1, 0.3);
  return [close(found.roots[0], -4) && close(found.roots[1], 1) && xAt(s, 1, 1, 8) > 1000, null, null];
})());
mc(MIX, 'For an unforced system, what happens to {m:x} as {m:t} grows', (() => {
  const s = system(0, 1, -8, -6);
  const found = rootsFromSystem(s, 1, 0.3);
  assert.ok(close(found.roots[0], -4) && close(found.roots[1], -2));
  return [Math.abs(xAt(s, 1, 1, 8)) < 0.1, xAt(s, 1, 1, 8) > 1000, [...Array(100).keys()].some((index) => xAt(s, 1, 1, index * 0.05) * xAt(s, 1, 1, (index + 1) * 0.05) < 0)];
})());
mc(MIX, 'Which statement about the arbitrary constants', [null, null, null]);

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = findIn(check.headingStart, ...check.fragments);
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
  }
  assert.equal(seen.size, choices.length, 'every multiple-choice question is checked');
});

test('every wrong option explains why it is wrong without giving away the right one', () => {
  for (const question of choices) {
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${readableText(question).slice(0, 50)}: a reason of at least 40 characters`);
      assert.ok(!/[{}<>^_=]/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the written proofs are true: tested with numbers', () => {
  // P1: x'' - (a + d) x' + (a d - b c) x = 0 for several systems with b not zero
  for (const [a, b, c, d] of [[1, 2, 3, 2], [-2, 0.5, 4, 1], [3, -1.5, 2, -4], [0, 1, -6, 5]]) {
    const s = system(a, b, c, d);
    for (const time of [0.2, 0.6, 1.1]) {
      const { x, dx, ddx } = slopesAt(s, 1, -0.5, time);
      assert.ok(close(ddx - (a + d) * dx + (a * d - b * c) * x, 0, 1e-8), `P1 ${a}, ${b}, ${c}, ${d}`);
    }
  }
  // P2: x + y is constant for x' = -2x + 3y, y' = 2x - 3y
  const closed = system(-2, 3, 2, -3);
  for (const time of [0.3, 1, 4]) { const { x, y } = stateAt(closed, 4, 1, time); assert.ok(close(x + y, 5, 1e-9)); }
  // P3: shifting by the equilibrium removes the constants
  const forced = system(2, -1, 3, -4, () => 5, () => -2);
  const [equilibriumX, equilibriumY] = solveLinear([[2, -1], [3, -4]], [-5, 2]);
  assert.ok(close(stateAt(forced, equilibriumX, equilibriumY, 2).x, equilibriumX, 1e-9) && close(stateAt(forced, equilibriumX, equilibriumY, 2).y, equilibriumY, 1e-9), 'the equilibrium stays put');
  const shifted = system(2, -1, 3, -4);
  for (const time of [0.3, 0.8]) {
    const original = stateAt(forced, 3, 2, time);
    const moved = stateAt(shifted, 3 - equilibriumX, 2 - equilibriumY, time);
    assert.ok(close(original.x - equilibriumX, moved.x, 1e-6) && close(original.y - equilibriumY, moved.y, 1e-6), 'the shifted variables follow the system without constants');
  }
  // P4: x = e^(2t)(A cos 3t + B sin 3t) satisfies x'' - 4x' + 13x = 0, with the derivatives printed on the page
  for (const [A, B] of [[1, 0], [0, 1], [2, -3], [-1.5, 0.5]]) {
    const x = (t) => exp(2 * t) * (A * Math.cos(3 * t) + B * Math.sin(3 * t));
    const printedFirst = (t) => exp(2 * t) * ((2 * A + 3 * B) * Math.cos(3 * t) + (2 * B - 3 * A) * Math.sin(3 * t));
    const printedSecond = (t) => exp(2 * t) * ((-5 * A + 12 * B) * Math.cos(3 * t) + (-12 * A - 5 * B) * Math.sin(3 * t));
    const h = 1e-4;
    for (const time of POINTS) {
      assert.ok(close((x(time + h) - x(time - h)) / (2 * h), printedFirst(time), 1e-5), `P4 first derivative ${A}, ${B}`);
      assert.ok(close((printedFirst(time + h) - printedFirst(time - h)) / (2 * h), printedSecond(time), 1e-5), `P4 second derivative ${A}, ${B}`);
      assert.ok(close(printedSecond(time) - 4 * printedFirst(time) + 13 * x(time), 0, 1e-9), `P4 equation ${A}, ${B}`);
    }
    assert.ok(reproduces(system(1, -2, 5, 3), A, -(A + 3 * B) / 2, x), `P4 matches the system ${A}, ${B}`);
  }
});

test('every exam-style show-that part is true', () => {
  // Question 1 (d)
  const solutionOne = (t) => 2 * exp(-2 * t) + 3 * exp(-7 * t) + 4;
  assert.ok(reproduces(EXAM_ONE, 9, 3, solutionOne));
  for (const time of [0, 0.5, 2, 6]) assert.ok(solutionOne(time) > 4);
  assert.ok(close(stateAt(EXAM_ONE, 9, 3, 12).x, 4, 1e-9));
  // Question 2 (d): x(t + 2 pi / 3) = e^(-2 pi / 3) x(t), from the numerical solution
  for (const time of [0.1, 0.5, 1.3]) assert.ok(close(xAt(EXAM_TWO, 4, -2, time + (2 * Math.PI) / 3), exp(-(2 * Math.PI) / 3) * xAt(EXAM_TWO, 4, -2, time), 1e-6));
  assert.ok(close(exp(-(2 * Math.PI) / 3), 0.123, 1e-2), 'each swing is about 0.12 of the one before');
  assert.ok(close(periodOf(EXAM_TWO, 4, -2), (2 * Math.PI) / 3, 1e-5), 'the period is 2 pi / 3');
  // Question 3: the given solution, and the ratio of y to x
  assert.ok(reproduces(EXAM_THREE, 7, -4, (t) => 4 * exp(3 * t) + 3 * exp(-2 * t), (t) => 2 * exp(3 * t) - 6 * exp(-2 * t)));
  const late = stateAt(EXAM_THREE, 7, -4, 9);
  assert.ok(close(late.y / late.x, 0.5, 1e-9));
  const reducedRatio = (t) => (2 - 6 * exp(-5 * t)) / (4 + 3 * exp(-5 * t));
  assert.ok(close(reducedRatio(0.7), yAt(EXAM_THREE, 7, -4, 0.7) / xAt(EXAM_THREE, 7, -4, 0.7), 1e-6));
  // Question 4: the given solution, and the ratio
  assert.ok(reproduces(EXAM_FOUR, 0, 0, (t) => -8 * exp(-2 * t) + 6 * exp(-3 * t) + 2 * exp(t), (t) => 8 * exp(-2 * t) - 12 * exp(-3 * t) + 4 * exp(t)));
  const lateFour = stateAt(EXAM_FOUR, 0, 0, 10);
  assert.ok(close(lateFour.y / lateFour.x, 2, 1e-9));
  const reducedFour = (t) => (8 * exp(-3 * t) - 12 * exp(-4 * t) + 4) / (-8 * exp(-3 * t) + 6 * exp(-4 * t) + 2);
  assert.ok(close(reducedFour(0.9), yAt(EXAM_FOUR, 0, 0, 0.9) / xAt(EXAM_FOUR, 0, 0, 0.9), 1e-6));
  // the plain tank's equilibrium in Question 1 (a) is (4, 3)
  assert.ok(close(stateAt(EXAM_ONE, 9, 3, 40).x, 4, 1e-9) && close(stateAt(EXAM_ONE, 9, 3, 40).y, 3, 1e-9));
});

// ---- every printed solution and equation in a worked example ----
const GENERAL_SOLUTIONS = [
  // [name, system, x(A, B, t), y(A, B, t) as printed on the page, shorthand that must appear on the page]
  ['solving for x and getting y back', WORKED_ONE, (A, B, t) => A * exp(4 * t) + B * exp(-t), (A, B, t) => 1.5 * A * exp(4 * t) - B * exp(-t), '{m:x=A e^(4t)+B e^(-t)}'],
  ['a second system', TWO_ONE_ONE_TWO, (A, B, t) => A * exp(t) + B * exp(3 * t), (A, B, t) => -A * exp(t) + B * exp(3 * t), '{m:y=x\'-2x=(A e^t+3B e^(3t))-2(A e^t+B e^(3t))=-A e^t+B e^(3t)}'],
  ['complex roots', COMPLEX_WORKED, (A, B, t) => exp(-t) * (A * Math.cos(2 * t) + B * Math.sin(2 * t)), (A, B, t) => exp(-t) * (B * Math.cos(2 * t) - A * Math.sin(2 * t)), '{m:y=e^(-t)(B cos 2t-A sin 2t)}'],
  ['no real part', system(0, -9, 1, 0), (A, B, t) => A * Math.cos(3 * t) + B * Math.sin(3 * t), (A, B, t) => (A * Math.sin(3 * t) - B * Math.cos(3 * t)) / 3, '{m:x=A cos 3t+B sin 3t}'],
  ['a repeated root', REPEATED_WORKED, (A, B, t) => (A + B * t) * exp(3 * t), (A, B, t) => (A + B + B * t) * exp(3 * t), '{m:y=x\'-2x=(A+B+B t)e^(3t)}'],
  ['solving the tanks with a supply', TANKS_WITH_SUPPLY, (A, B, t) => A * exp(-t) + B * exp(-4 * t) + 5, (A, B, t) => 2 * A * exp(-t) - B * exp(-4 * t) + 5, '{m:y=x\'+3x-10=2A e^(-t)-B e^(-4t)+5}'],
  ['an exponential on the right', EXPONENTIAL_FORCED, (A, B, t) => A * exp(t) + B * exp(3 * t) + 2 * exp(-t), (A, B, t) => -A * exp(t) + B * exp(3 * t) - 6 * exp(-t), '{m:y=x\'-2x=-A e^t+B e^(3t)-6e^(-t)}'],
];
test('every general solution in a worked example satisfies its system, and is printed as described', () => {
  for (const [name, s, xFunction, yFunction, printed] of GENERAL_SOLUTIONS) {
    for (const [A, B] of [[1, 0.5], [-0.7, 1.3]]) {
      assert.ok(reproduces(s, xFunction(A, B, 0), yFunction(A, B, 0), (t) => xFunction(A, B, t), (t) => yFunction(A, B, t)), `worked example: ${name} (${A}, ${B})`);
    }
    assert.ok(SOURCE.includes(printed), `worked example: ${name}: the page prints ${printed}`);
  }
  // when one equation has no y: y'' - 7y' + 10y = 0 and x = A e^(2t) and y = -A e^(2t) + B e^(5t)
  const noY = system(2, 0, 3, 5);
  for (const [A, B] of [[1, 0.5], [-2, 1]]) assert.ok(reproduces(noY, A, B - A, (t) => A * exp(2 * t), (t) => -A * exp(2 * t) + B * exp(5 * t)));
  assert.ok(equationHolds(noY, 1, 0.3, 'y', 7, -10));
});

test('every worked example and flip-it example works out as printed', () => {
  // elimination results
  assert.ok(equationHolds(WORKED_ONE, 1, 0.3, 'x', 3, 4), 'x\'\' - 3x\' - 4x = 0');
  assert.ok(equationHolds(TWO_ONE_ONE_TWO, 1, 0.3, 'x', 4, -3) && equationHolds(TWO_ONE_ONE_TWO, 1, 0.3, 'y', 4, -3), 'x and y both satisfy z\'\' - 4z\' + 3z = 0');
  assert.ok(equationHolds(system(3, 1, 3, 5), 1, 0.3, 'x', 8, -12), 'the faded example in lesson 1');
  for (const [A, B] of [[1, 0.5], [-0.7, 1.3]]) assert.ok(reproduces(system(3, 1, 3, 5), A + B, 3 * B - A, (t) => A * exp(2 * t) + B * exp(6 * t), (t) => -A * exp(2 * t) + 3 * B * exp(6 * t)), 'its check line');
  assert.ok(equationHolds(COMPLEX_WORKED, 1, 0.3, 'x', -2, -5) && close(rootsFromSystem(COMPLEX_WORKED, 1, 0.3).imaginaryPart, 2));
  assert.ok(equationHolds(system(0, -9, 1, 0), 1, 0.3, 'x', 0, -9));
  assert.ok(equationHolds(REPEATED_WORKED, 1, 0.3, 'x', 6, -9) && rootsFromSystem(REPEATED_WORKED, 1, 0.3).kind === 'repeated');
  const whichCase = rootsFromSystem(system(1, 1, -2, 3), 1, 0.3);
  assert.ok(whichCase.kind === 'complex' && close(whichCase.realPart, 2) && close(whichCase.imaginaryPart, 1), 'lesson 3: which case is it');
  const faded3 = rootsFromSystem(system(2, -5, 1, 0), 1, 0.3);
  assert.ok(faded3.kind === 'complex' && close(faded3.realPart, 1) && close(faded3.imaginaryPart, 2), 'the faded example in lesson 3');
  assert.ok(equationHolds(TANKS_WITH_SUPPLY, 1, 0.3, 'x', -5, -4, [() => 1]) && close(fitEquation(TANKS_WITH_SUPPLY, 1, 0.3, 'x', [() => 1]).forcing[0], 20), 'x\'\' + 5x\' + 4x = 20');
  const forcedFit = fitEquation(EXPONENTIAL_FORCED, 1, 0.3, 'x', [expOf(-1)]);
  assert.ok(close(forcedFit.P, 4) && close(forcedFit.Q, -3) && close(forcedFit.forcing[0], 16), 'x\'\' - 4x\' + 3x = 16e^(-t)');
  // starting values
  assert.ok(reproduces(WORKED_ONE, 3, 2, (t) => 2 * exp(4 * t) + exp(-t), (t) => 3 * exp(4 * t) - exp(-t)), 'lesson 2: A = 2, B = 1');
  assert.equal(slopesAt(WORKED_ONE, 3, 2, 0).dx, 7);
  assert.equal(roundTo3(xAt(WORKED_ONE, 3, 2, 1)), 109.564);
  assert.ok(reproduces(WORKED_ONE, 2, 3, (t) => 2 * exp(4 * t), (t) => 3 * exp(4 * t)), 'starting on one exponential');
  assert.ok(reproduces(TWO_ONE_ONE_TWO, 4, 2, (t) => exp(t) + 3 * exp(3 * t), (t) => -exp(t) + 3 * exp(3 * t)));
  assert.equal(slopesAt(TWO_ONE_ONE_TWO, 4, 2, 0).dy, 8);
  assert.ok(close(slopeAtZero((t) => -exp(t) + 3 * exp(3 * t)), 8, 1e-6));
  assert.equal(slopesAt(TWO_ONE_ONE_TWO, 5, 1, 0).dx, 11);
  assert.ok(reproduces(TWO_ONE_ONE_TWO, 5, 1, (t) => 2 * exp(t) + 3 * exp(3 * t), (t) => -2 * exp(t) + 3 * exp(3 * t)), 'the faded example in lesson 2');
  assert.ok(reproduces(COMPLEX_WORKED, 4, 3, (t) => exp(-t) * (4 * Math.cos(2 * t) + 3 * Math.sin(2 * t)), (t) => exp(-t) * (3 * Math.cos(2 * t) - 4 * Math.sin(2 * t))));
  assert.equal(slopesAt(COMPLEX_WORKED, 4, 3, 0).dy, -11);
  assert.ok(reproduces(REPEATED_WORKED, 2, 5, (t) => (2 + 3 * t) * exp(3 * t), (t) => (5 + 3 * t) * exp(3 * t)));
  assert.equal(slopesAt(REPEATED_WORKED, 2, 5, 0).dx, 9);
  assert.ok(reproduces(TANKS_WITH_SUPPLY, 8, 5, (t) => exp(-t) + 2 * exp(-4 * t) + 5, (t) => 2 * exp(-t) - 2 * exp(-4 * t) + 5), 'the tanks with starting values');
  assert.ok(close(stateAt(TANKS_WITH_SUPPLY, 8, 5, 40).x, 5, 1e-9) && close(stateAt(TANKS_WITH_SUPPLY, 8, 5, 40).y, 5, 1e-9), 'the equilibrium of the tanks');
  assert.ok(reproduces(system(-3, 1, 2, -2), 3, 0.5, (t) => xAt(TANKS_WITH_SUPPLY, 8, 5.5, t) - 5), 'shifted by the equilibrium the tanks lose their constant');
  const fadedFour = system(-4, 2, 2, -4, () => 12);
  assert.ok(close(stateAt(fadedFour, 1, 1, 40).x, 4, 1e-8) && close(stateAt(fadedFour, 1, 1, 40).y, 2, 1e-8), 'the faded example in lesson 4');
  // long-term behaviour
  const late = stateAt(WORKED_ONE, 1, 1, 8);
  assert.ok(close(late.y / late.x, 1.5, 1e-9), 'the ratio tends to 3/2');
  const wood = system(0, -4, 1, 0);
  assert.ok(reproduces(wood, 3, 0, (t) => 3 * Math.cos(2 * t), (t) => 1.5 * Math.sin(2 * t)), 'predator and prey');
  assert.ok(close(periodOf(wood, 3, 0), Math.PI, 1e-5), 'the period is pi');
  assert.ok(close(periodOf(COMPLEX_WORKED, 1, 0), Math.PI, 1e-5) && close(rootsFromSystem(COMPLEX_WORKED, 1, 0).realPart, -1), 'the swings shrink like e^(-t) with period pi');
  const tradingTanks = system(-1, 2, 1, -2);
  assert.ok(equationHolds(tradingTanks, 1, 0.3, 'x', -3, 0), 'x\'\' + 3x\' = 0');
  assert.ok(close(stateAt(tradingTanks, 6, 0, 3).x + stateAt(tradingTanks, 6, 0, 3).y, 6, 1e-9), 'the total is constant');
  assert.ok(close(stateAt(tradingTanks, 6, 0, 60).x, 4, 1e-9) && close(stateAt(tradingTanks, 6, 0, 60).y, 2, 1e-9), 'the tanks settle at 4 and 2');
  const equalTime = firstZero((t) => xAt(WORKED_ONE, 3, 2, t) - yAt(WORKED_ONE, 3, 2, t), 0, 1);
  assert.equal(roundTo3(equalTime), 0.139);
  const stopping = system(0, 1, 2, 1);
  assert.ok(reproduces(stopping, 2, -5, (t) => 3 * exp(-t) - exp(2 * t)));
  assert.equal(roundTo3(firstZero((t) => xAt(stopping, 2, -5, t), 0, 2)), 0.366);
  const fadedFive = rootsFromSystem(system(-3, 1, 2, -4), 1, 0.3);
  assert.ok(close(fadedFive.roots[0], -5) && close(fadedFive.roots[1], -2), 'the faded example in lesson 5');
  assert.ok(Math.abs(stateAt(system(-3, 1, 2, -4), 1, 0.3, 12).x) < 1e-9);
  assert.ok(close(rootsFromSystem(system(-1, 2, -2, -1), 1, 0.3).realPart, -1));
  const bothNegative = rootsFromSystem(system(0, 1, -4, -5), 1, 0.3);
  assert.ok(close(bothNegative.roots[0], -4) && close(bothNegative.roots[1], -1), 'roots -1 and -4: both die away');
  const oppositeSigns = rootsFromSystem(system(0, 1, 6, 1), 1, 0.3);
  assert.ok(close(oppositeSigns.roots[0], -2) && close(oppositeSigns.roots[1], 3), 'roots 3 and -2: one grows');
  // flip it
  assert.ok(equationHolds(system(0, 1, -2, 3), 1, 0.3, 'x', 3, -2), 'forwards');
  const asSystem = system(0, 1, -6, -5);
  assert.ok(equationHolds(asSystem, 1, 0.3, 'x', -5, -6), 'x\'\' + 5x\' + 6x = 0 written as a system');
  const two = (t) => 2 * exp(2 * t) + exp(5 * t);
  const secondVariable = (t) => -exp(2 * t) + exp(5 * t);
  assert.ok(reproduces(system(3, 2, 1, 4), 3, 0, two, secondVariable), 'b = 2 in the flip-it example');
  assert.ok(!reproduces(system(3, 5, 1, 4), 3, 0, two, secondVariable));
  assert.ok(close(stateAt(system(-1, 2, 1, -1, () => -3), 3, 3, 3).x, 3, 1e-9), 'g = -3');
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 17, 'multiple-choice questions');
  assert.equal(written.length, 8, 'written show-that questions');
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.equal(typed.length, 50, 'typed questions');
  assert.ok(typed.length + choices.length + written.length >= 70, 'at least 70 questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const lessonSets = [
    L1, L2, L3, L4, L5,
  ];
  for (const heading of lessonSets) assert.equal(QUESTIONS.filter((question) => question.heading === heading).length, heading === L2 ? 7 : 6, `${heading}: the number of questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === FLIP).length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === MIX).length, 8);
  assert.equal(QUESTIONS.filter((question) => question.heading === MORE).length, 2);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style').length, 16);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Warm-up: what do you remember?').length, 5);
  assert.equal((SOURCE.match(/<div class="worked faded">/g) ?? []).length, 5, 'a "Now you finish it" in each lesson');
  assert.ok((SOURCE.match(/<div class="worked">/g) ?? []).length >= 35, 'worked examples');
});

test('the exam-style questions have four ten-mark questions, each part with a matching mark scheme', () => {
  const examParts = QUESTIONS.filter((question) => question.heading === 'Exam style');
  for (let at = 0; at < examParts.length; at += 4) {
    const total = examParts.slice(at, at + 4).reduce((sum, part) => sum + part.marks, 0);
    assert.equal(total, 10, `exam question ${at / 4 + 1} is worth 10 marks`);
  }
  for (const part of QUESTIONS.filter((question) => question.block.includes('class="markscheme"'))) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(part.block)[1];
    assert.equal((scheme.match(/<li><b>(?:M|A|B)1<\/b>/g) ?? []).length, part.marks, `${readableText(part).slice(0, 60)}: one mark-scheme line per mark`);
  }
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === 'Exam style').length, 4);
  assert.equal((SOURCE.match(/<h3>Question \d \(10 marks\)<\/h3>/g) ?? []).length, 4);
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
  assert.ok(!/arc(?:sin|cos|tan)/.test(SOURCE), 'inverse functions are written in the sin^-1 style, and none is used here');
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 600, 'the page uses the maths shorthand');
  for (const text of shorthand) {
    assert.ok(text.length <= 110, `at most 110 characters: ${text}`);
    assert.ok(!/(^|[^a-z])int\(/.test(text) && !/\bint\b/.test(text), `no integral on this page: ${text}`);
    assert.ok(!/!=/.test(text.replace(/\b[a-c]!=0\b/g, '')), `only "a letter != 0" is written with !=: ${text}`);
    for (const equation of text.split(/[,;]/)) {
      const sides = equation.split('=');
      if (sides.length === 2) assert.notEqual(sides[0].trim(), sides[1].trim(), `no tautology: ${text}`);
    }
  }
  assert.ok(!/(data-why|data-if)="[^"]*\{m:/.test(SOURCE), 'no shorthand inside an attribute');
  assert.ok(!/(data-why|data-if)="[^"]*>/.test(SOURCE), 'no ">" inside an attribute');
});

test('the page builds on particular integrals and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['second-order-particular.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('coupled-systems', 'Coupled first-order systems', 'diffeq', 2, \['second-order-particular'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'coupled-systems.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /predator prey/);
});

test('the two predator and prey figures are drawn from the solution of the worked example, and follow it', () => {
  assert.deepEqual(Object.keys(FIGURES), ['coupled-systems-tanks', 'coupled-systems-decay', 'coupled-systems-growth', 'coupled-systems-swing', 'coupled-systems-waves', 'coupled-systems-cycle']);
  assert.equal(prey(0), 3);
  assert.equal(predators(0), 0);
  const step = 1e-5;
  for (let t = 0; t <= PERIOD; t += 0.1) {
    const rate = (fn) => (fn(t + step) - fn(t - step)) / (2 * step);
    assert.ok(Math.abs(rate(prey) + 4 * predators(t)) < 1e-6, `dx/dt = -4y at ${t}`);
    assert.ok(Math.abs(rate(predators) - prey(t)) < 1e-6, `dy/dt = x at ${t}`);
    assert.ok(Math.abs(prey(t + PERIOD) - prey(t)) < 1e-9 && Math.abs(predators(t + PERIOD) - predators(t)) < 1e-9, 'period pi');
    assert.ok(prey(t) <= prey(0) && predators(t) <= predators(PERIOD / 4), 'the marked peaks are the peaks');
  }
  assert.deepEqual(QUARTER_TIMES.map((t) => [prey(t), predators(t)].map((value) => Math.round(value * 1e6) / 1e6 + 0)), [[3, 0], [0, 1.5], [-3, 0], [0, -1.5]]);
  const example = SOURCE.slice(SOURCE.indexOf('Worked example: predator and prey'), SOURCE.indexOf('Worked example: tanks that only trade salt'));
  assert.ok(example.includes('{m:x=3cos 2t} and {m:y=frac(3, 2)sin 2t}'));
  assert.ok(example.indexOf('{fig:coupled-systems-waves}') > example.indexOf('</ol>'), 'after the answer');
  assert.ok(example.indexOf('{fig:coupled-systems-cycle}') > example.indexOf('{fig:coupled-systems-waves}'));
});

test('the loop is drawn to equal scale, with its arrowheads turning anticlockwise', () => {
  const svg = FIGURES['coupled-systems-cycle']();
  const dots = [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  assert.equal(dots.length, 4);
  assert.ok(Math.abs((dots[0][0] - dots[2][0]) - 2 * (dots[3][1] - dots[1][1])) < 1, 'the loop is twice as wide as it is high');
  const heads = [...svg.matchAll(/data-time="[\d.]+" points="([^"]*)"/g)].map((found) => found[1].split(' ').map((corner) => corner.split(',').map(Number)));
  assert.equal(heads.length, 4);
  const [centreX, centreY] = [(dots[0][0] + dots[2][0]) / 2, (dots[1][1] + dots[3][1]) / 2];
  for (const [tip, left, , right] of heads) {
    const [baseX, baseY] = [(left[0] + right[0]) / 2, (left[1] + right[1]) / 2];
    const turn = (baseX - centreX) * (centreY - tip[1]) - (centreY - baseY) * (tip[0] - centreX);
    assert.ok(turn > 0, 'anticlockwise, with y measured up');
  }
});

test('the tanks figure and the three shapes follow the equations of the page', () => {
  const step = 1e-5;
  const rate = (fn, t) => (fn(t + step) - fn(t - step)) / (2 * step);
  for (let t = 0.1; t <= 4; t += 0.3) {
    assert.ok(Math.abs(rate(tankOne, t) - (-3 * tankOne(t) + tankTwo(t) + 10)) < 1e-4, `dx/dt at ${t}`);
    assert.ok(Math.abs(rate(tankTwo, t) - (2 * tankOne(t) - 2 * tankTwo(t))) < 1e-4, `dy/dt at ${t}`);
    assert.ok(Math.abs(swinging(t)) <= envelope(t) + 1e-12, 'inside the envelope');
    assert.ok(dying(t) < dying(t - 0.05) && growing(t) > growing(t - 0.05));
  }
  assert.deepEqual([tankOne(0), tankTwo(0)], [8, 5]);
  assert.ok(Math.abs(tankOne(40) - EQUILIBRIUM) < 1e-9 && Math.abs(tankTwo(40) - EQUILIBRIUM) < 1e-9);
  const tanks = FIGURES['coupled-systems-tanks']();
  for (const words of ['x = 8', 'y = 5', 'equilibrium']) assert.ok(tanks.includes(words), words);
  assert.ok(FIGURES['coupled-systems-decay']().includes('both roots negative'));
  assert.ok(FIGURES['coupled-systems-growth']().includes('a positive root'));
  assert.ok(FIGURES['coupled-systems-swing']().includes('negative real part'));
  for (const id of Object.keys(FIGURES)) assert.ok(SOURCE.includes(`{fig:${id}}`), id);
});
