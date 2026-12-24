// Checks for the Further Pure "Particular integrals" page (src/pages/courses/further-pure/second-order-particular.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each equation is written in this file as its three coefficients (a, b, c) and a right-hand side f(x), exactly as the
//     question prints them. A claimed particular integral is tested by substituting it in: a y'' + b y' + c y - f(x) is measured
//     by finite differences at several points, so the page's own derivatives are never used;
//   - a particular integral is found here by fitting the trial functions to the equation (the left side of each trial function
//     is measured, and the unknown numbers are found by least squares), so no trial's coefficients are copied from the page;
//   - the complementary function is built from the roots found by the quadratic formula written here, and each basis function is
//     checked against the equation with zero on the right;
//   - the constants A and B are found by solving the two starting-value equations for the WHOLE solution (the complementary
//     function plus the particular integral), with every derivative measured, never read from a formula;
//   - each named slip (a lost sign, a derivative left out, a particular integral left out of the starting-value equations, the
//     trial multiplied by x or not) is written out here as its own number or function, and must be what the wrong answer in the
//     page says it is. No wrong answer is also a right one, and every message gives the value it produces.
// Every multiple-choice question has exactly one true option, no two options are the same, every claim in "Spot the mistake" is
// true, and the multiple-choice claims about trial forms are tested by fitting the trial.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'second-order-particular.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
const FIRST_STEP = 1e-3;
const derivative = (fn, x) => (fn(x - 2 * FIRST_STEP) - 8 * fn(x - FIRST_STEP) + 8 * fn(x + FIRST_STEP) - fn(x + 2 * FIRST_STEP)) / (12 * FIRST_STEP);
const SECOND_STEP = 1e-2;
const secondDerivative = (fn, x) => (-fn(x + 2 * SECOND_STEP) + 16 * fn(x + SECOND_STEP) - 30 * fn(x) + 16 * fn(x - SECOND_STEP) - fn(x - 2 * SECOND_STEP)) / (12 * SECOND_STEP * SECOND_STEP);
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
const e = Math.E;
const exp = Math.exp;
const ode = (a, b, c) => ({ a, b, c });
/** The left side a y'' + b y' + c y of the equation, for a function y at x. */
const lhs = (eq, y, x) => eq.a * secondDerivative(y, x) + eq.b * derivative(y, x) + eq.c * y(x);
const POINTS = [0.15, 0.4, 0.7, 0.95];
/** Whether y satisfies a y'' + b y' + c y = f(x) at several points. */
const solves = (eq, y, f = () => 0, points = POINTS) => points.every((x) => {
  const scale = 1 + Math.abs(eq.a * secondDerivative(y, x)) + Math.abs(eq.b * derivative(y, x)) + Math.abs(eq.c * y(x)) + Math.abs(f(x));
  return Math.abs(lhs(eq, y, x) - f(x)) / scale < 1e-6;
});
const discriminantOf = (eq) => eq.b * eq.b - 4 * eq.a * eq.c;
function rootsOf(eq) {
  const discriminant = discriminantOf(eq);
  if (Math.abs(discriminant) < 1e-12) return { kind: 'repeated', roots: [-eq.b / (2 * eq.a)] };
  if (discriminant > 0) return { kind: 'real', roots: [(-eq.b + Math.sqrt(discriminant)) / (2 * eq.a), (-eq.b - Math.sqrt(discriminant)) / (2 * eq.a)] };
  return { kind: 'complex', realPart: -eq.b / (2 * eq.a), imaginaryPart: Math.sqrt(-discriminant) / (2 * eq.a) };
}
/** The two functions of the complementary function, each checked against the equation with zero on the right. */
function basisOf(eq) {
  const found = rootsOf(eq);
  let basis;
  if (found.kind === 'real') basis = found.roots.map((root) => (x) => exp(root * x));
  else if (found.kind === 'repeated') basis = [(x) => exp(found.roots[0] * x), (x) => x * exp(found.roots[0] * x)];
  else basis = [(x) => exp(found.realPart * x) * Math.cos(found.imaginaryPart * x), (x) => exp(found.realPart * x) * Math.sin(found.imaginaryPart * x)];
  for (const solution of basis) assert.ok(solves(eq, solution), 'a basis function satisfies the equation with zero on the right');
  return basis;
}
/** Solves the linear system matrix * unknowns = target (Gaussian elimination with pivoting). */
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
const SAMPLE_XS = [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95, 1.05, 1.15];
/**
 * Fits a trial: finds the numbers c_i so that a y'' + b y' + c y = f(x) holds for y = sum of c_i * trial_i(x). The left side of each trial
 * function is measured, and the numbers are found by least squares. Returns { numbers, fn, residual }: the residual is the worst miss.
 */
function fitTrial(eq, trial, f) {
  const columns = trial.map((fn) => SAMPLE_XS.map((x) => lhs(eq, fn, x)));
  const normal = trial.map((_, i) => trial.map((__, j) => columns[i].reduce((total, value, k) => total + value * columns[j][k], 0)));
  const right = trial.map((_, i) => columns[i].reduce((total, value, k) => total + value * f(SAMPLE_XS[k]), 0));
  let numbers;
  try { numbers = solveLinear(normal, right); } catch { numbers = trial.map(() => NaN); }
  const fn = (x) => trial.reduce((total, part, index) => total + numbers[index] * part(x), 0);
  const residual = Number.isFinite(numbers[0]) ? Math.max(...SAMPLE_XS.map((x) => Math.abs(lhs(eq, fn, x) - f(x)) / (1 + Math.abs(f(x))))) : Infinity;
  return { numbers, fn, residual };
}
/** A trial that works: the numbers are returned, after checking the fitted function satisfies the equation. */
function fitted(eq, trial, f) {
  const result = fitTrial(eq, trial, f);
  assert.ok(result.residual < 1e-6, `the trial fits the equation (worst miss ${result.residual})`);
  assert.ok(solves(eq, result.fn, f), 'the fitted function satisfies the equation');
  return result;
}
const startOf = (y) => ({ y0: y(0), v0: derivative(y, 0) });
const hasStart = (y, y0, v0) => close(y(0), y0, 1e-6) && close(derivative(y, 0), v0, 1e-5);
/** The constants A and B that make A f1 + B f2 start at y(0) = y0, y'(0) = v0 (derivatives measured, not read from a formula). */
const constantsFor = ([first, second], y0, v0) => solveLinear([[first(0), second(0)], [derivative(first, 0), derivative(second, 0)]], [y0, v0]);
/** The constants for the whole solution: the particular integral's own value and slope at 0 are taken off the starting values. */
const constantsWith = (basis, particular, y0, v0) => constantsFor(basis, y0 - particular(0), v0 - derivative(particular, 0));
/** The whole solution y_c + y_p of an equation with the given starting values, checked against the equation and the starting values. */
function wholeSolution(eq, particular, f, y0, v0, basis = basisOf(eq)) {
  for (const solution of basis) assert.ok(solves(eq, solution), 'a basis function satisfies the equation with zero on the right');
  const [constantA, constantB] = constantsWith(basis, particular, y0, v0);
  const solution = (x) => constantA * basis[0](x) + constantB * basis[1](x) + particular(x);
  assert.ok(solves(eq, solution, f) && hasStart(solution, y0, v0), 'the whole solution satisfies the equation and the starting values');
  return { constants: [constantA, constantB], fn: solution, basis };
}

// ---- a small calculator for typed answers: numbers, x, e, sin, cos, + - * / ^ and implied multiplication ----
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
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (remaining[0] === 'e' || remaining[0] === 'x') { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^()'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns a typed answer into a function of x. */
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
    return (x) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(x) : total - part(x)), first(x));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (x) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(x) : total / part(x)), first(x));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (x) => -inner(x); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = exponentAtom();
    return (x) => base(x) ** exponent(x);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (x) => -inner(x); }
    return atom();
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 'x') return (x) => x;
    if (token.value === 'e') return () => e;
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (x) => apply(argument(x));
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}

// ---- the trial functions used on the page ----
const one = () => 1;
const times = (x) => x;
const square = (x) => x * x;
const expOf = (p) => (x) => exp(p * x);
const timesExp = (p) => (x) => x * exp(p * x);
const squareExp = (p) => (x) => x * x * exp(p * x);
const cosOf = (w) => (x) => Math.cos(w * x);
const sinOf = (w) => (x) => Math.sin(w * x);
const timesCos = (w) => (x) => x * Math.cos(w * x);
const timesSin = (w) => (x) => x * Math.sin(w * x);
const sinFunction = (coefficient, w) => (x) => coefficient * Math.sin(w * x);
const expFunction = (coefficient, p) => (x) => coefficient * exp(p * x);

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }): a numerical answer. For a decimal question the truth is rounded to 3 decimal places.
// roots(fragments, equation, { 'first form': [slip roots] }): two roots, typed in either order.
// formula(fragments, equation, rhs, { 'first form': slip function }): a particular integral, typed as a formula in x.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const roots = (fragments, equation, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth: equation, slips, kind: 'roots' });
const formula = (fragments, equation, rhs, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth: { equation, rhs }, slips, kind: 'formula' });
const imaginaryPartOf = (eq) => rootsOf(eq).imaginaryPart;

// warm-up and recap
roots('Solve {m:m^2-7m+12=0}', ode(1, -7, 12), { '-3, -4': [-3, -4] });
number('Find the value of {m:frac(d^2y, dx^2)+2 frac(dy, dx)+y} when', () => { const y = (x) => x * x + 3 * x; return lhs(ode(1, 2, 1), y, 1); }, { 14: () => 2 * 5 + 4, 11: () => 2 + 5 + 4 });
number('{m:m^2+2m+5=0} has two complex roots', () => imaginaryPartOf(ode(1, 2, 5)), { 4: () => 2 * imaginaryPartOf(ode(1, 2, 5)) });
number('general solution of {m:frac(d^2y, dx^2)-4 frac(dy, dx)+4y=0}', () => rootsOf(ode(1, -4, 4)).roots[0], { '-2': () => -2 });
number('y=A e^(3x)+B e^(-x)}, with', () => constantsFor([expOf(3), expOf(-1)], 5, 7)[0], { 1: () => constantsFor([expOf(3), expOf(1)], 5, 7)[0] });
// lesson 1
number('is a particular integral of {m:frac(d^2y, dx^2)+2 frac(dy, dx)+4y=12x+k}', () => { const y = (x) => 3 * x - 1; return lhs(ode(1, 2, 4), y, 0.37) - 12 * 0.37; }, { 6: () => 2 * 3, 10: () => 2 * 3 + 4 * 1 });
number('larger root of the auxiliary equation of {m:frac(d^2y, dx^2)-2 frac(dy, dx)-8y=5}', () => Math.max(...rootsOf(ode(1, -2, -8)).roots), { 2: () => Math.max(...rootsOf(ode(1, 2, -8)).roots) });
number('-6y=8} has a particular integral', () => fitted(ode(1, 1, -6), [one], () => 8).numbers[0], { '4/3': () => 8 / 6, 8: () => 8 });
number('A general solution is {m:y=A e^(-x)+B e^(3x)+2}', () => 2 * exp(-1) + exp(3) + 2, { 20.821: () => 2 * exp(-1) + exp(3) });
number('{m:y=2e^x} is a particular integral of {m:frac(d^2y, dx^2)+5 frac(dy, dx)+2y=h e^x}', () => lhs(ode(1, 5, 2), expFunction(2, 1), 0.4) / exp(0.4), { 8: () => 1 + 5 + 2 });
number('How many arbitrary constants are there in the general solution', () => basisOf(ode(1, 4, 3)).length, { 4: () => basisOf(ode(1, 4, 3)).length + fitted(ode(1, 4, 3), [times, one], (x) => 6 * x).numbers.length });
// lesson 2
number('+3y=6} has a particular integral', () => fitted(ode(1, 4, 3), [one], () => 6).numbers[0], { 6: () => 6, '3/2': () => 6 / 4 });
number('gives {m:p=1}. Find {m:q}', () => fitted(ode(1, -4, 3), [times, one], (x) => 3 * x + 1).numbers[1], { '-1': () => (1 - 4) / 3, '1/3': () => 1 / 3 });
formula('Find a particular integral of {m:frac(d^2y, dx^2)+3 frac(dy, dx)+4y=12x+1}', ode(1, 3, 4), (x) => 12 * x + 1, { '3x+1/4': (x) => 3 * x + 1 / 4 });
number('with {m:p=1}. Find {m:q}', () => fitted(ode(1, 2, 1), [square, times, one], (x) => x * x + 3 * x + 5).numbers[1], { 3: () => 3, 7: () => 3 + 4 });
number('8x-5} has the trial', () => fitted(ode(3, 2, 4), [times, one], (x) => 8 * x - 5).numbers[1], { '-5/4': () => -5 / 4, '-1/4': () => (-5 + 4) / 4 });
number('How many unknown numbers does it have', () => fitted(ode(1, 3, 2), [square, times, one], (x) => 5 * x * x).numbers.length, { 1: () => 1 });
// lesson 3
number('has a particular integral {m:y=k e^(4x)}', () => fitted(ode(1, -5, 6), [expOf(4)], expFunction(12, 4)).numbers[0], { 12: () => 12, '-3': () => 12 / (16 - 20) });
number('has a particular integral {m:y=k e^(-2x)}', () => fitted(ode(1, 2, -3), [expOf(-2)], expFunction(8, -2)).numbers[0], { '8/3': () => 8 / 3, '8/5': () => 8 / (4 + 4 - 3) });
formula('{m:frac(d^2y, dx^2)+2 frac(dy, dx)-8y=-15e^x}', ode(1, 2, -8), expFunction(-15, 1), { '-3e^x': expFunction(-3, 1) });
number('has a particular integral {m:y=P cos x+Q sin x}. Find {m:P}', () => fitted(ode(1, 4, 3), [cosOf(1), sinOf(1)], sinFunction(10, 1)).numbers[0], { 2: () => 2, 0: () => 0 });
formula('+2y=5 cos x}', ode(1, 2, 2), (x) => 5 * Math.cos(x), { 'cos(x)': (x) => Math.cos(x), '2cos(x)+sin(x)': (x) => 2 * Math.cos(x) + Math.sin(x) });
number('Find the value of its particular integral {m:y=k e^x} when', () => fitted(ode(1, 4, 1), [expOf(1)], expFunction(12, 1)).numbers[0] * e, { 32.619: () => 12 * e });
formula('=6+4e^(2x)}', ode(1, -4, 3), (x) => 6 + 4 * exp(2 * x), { '2+4e^(2x)': (x) => 2 + 4 * exp(2 * x) });
// lesson 4
number('has a particular integral {m:y=k x e^(5x)}', () => fitted(ode(1, -7, 10), [timesExp(5)], expFunction(9, 5)).numbers[0], { '-9/2': () => 9 / (5 - 7), 9: () => 9 });
number('has a particular integral {m:y=k x^2 e^(-2x)}', () => fitted(ode(1, 4, 4), [squareExp(-2)], expFunction(14, -2)).numbers[0], { 14: () => 14, 28: () => 2 * 14 });
number('{m:y=k x e^(3x)}. Find its value when', () => fitted(ode(1, -1, -6), [timesExp(3)], expFunction(10, 3)).fn(2), { 806.858: () => fitted(ode(1, -1, -6), [timesExp(3)], expFunction(10, 3)).numbers[0] * exp(6) });
formula('+9y=12 sin 3x}', ode(1, 0, 9), sinFunction(12, 3), { '2xcos(3x)': (x) => 2 * x * Math.cos(3 * x), '-2cos(3x)': (x) => -2 * Math.cos(3 * x) });
number('{m:y=p x^2+q x}. Find {m:q}', () => fitted(ode(1, 4, 0), [square, times], (x) => 8 * x + 6).numbers[1], { '3/2': () => 6 / 4, 2: () => (6 + 2) / 4 });
number('fails for exactly one value', () => rootsOf(ode(1, -4, 3)).roots.filter((root) => root > 1)[0], { 4: () => 4, 1: () => 1 });
number('has a particular integral {m:y=k x}. Find {m:k}', () => fitted(ode(1, -6, 0), [times], () => 18).numbers[0], { 3: () => 3, 18: () => 18 });
// lesson 5
// the constants A and B pair with the exponents in the order the page writes them, so each equation with real roots names its basis
const wholeOne = () => { const eq = ode(1, -4, 3); const particular = fitted(eq, [one], () => 6).fn; return { eq, particular, basis: [expOf(1), expOf(3)] }; };
number('is the general solution of {m:frac(d^2y, dx^2)-4 frac(dy, dx)+3y=6}', () => { const w = wholeOne(); return wholeSolution(w.eq, w.particular, () => 6, 5, 1, w.basis).constants[1]; }, { '-2': () => constantsFor(wholeOne().basis, 5, 1)[1] });
const wholeTwo = () => { const eq = ode(1, 4, 3); const particular = fitted(eq, [cosOf(1), sinOf(1)], sinFunction(10, 1)).fn; return { eq, particular, basis: basisOf(eq) }; };
number('{m:y=A e^(-x)+B e^(-3x)-2cos x+sin x}', () => { const w = wholeTwo(); return wholeSolution(w.eq, w.particular, sinFunction(10, 1), 3, 0).constants[0]; }, { '15/2': () => { const w = wholeTwo(); return constantsFor(w.basis, 3 - w.particular(0), 0)[0]; }, 8: () => { const w = wholeTwo(); return constantsFor(w.basis, 3 - w.particular(0), 0 + derivative(w.particular, 0))[0]; } });
const wholeThree = () => { const eq = ode(1, -3, 2); const particular = fitted(eq, [expOf(3)], expFunction(4, 3)).fn; return { eq, particular, basis: [expOf(1), expOf(2)] }; };
number('{m:y=A e^x+B e^(2x)+2e^(3x)}', () => { const w = wholeThree(); return wholeSolution(w.eq, w.particular, expFunction(4, 3), 1, 7, w.basis).constants[0]; }, { '-5': () => constantsFor(wholeThree().basis, 1, 7)[0], '-7': () => { const w = wholeThree(); return constantsFor(w.basis, 1 - w.particular(0), 7 - 2)[0]; } });
const wholeFour = () => { const eq = ode(1, 5, 6); const particular = fitted(eq, [one], () => 12).fn; return { eq, particular, basis: basisOf(eq) }; };
number('The solution is {m:y=A e^(-2x)+B e^(-3x)+2}', () => { const w = wholeFour(); return wholeSolution(w.eq, w.particular, () => 12, 4, -7).fn(1); }, {
  2.627: () => { const w = wholeFour(); const [constantA, constantB] = constantsFor(w.basis, 4, -7); return constantA * exp(-2) + constantB * exp(-3) + 2; },
  0.014: () => { const w = wholeFour(); const [constantA, constantB] = constantsWith(w.basis, w.particular, 4, -7); return constantA * exp(-2) + constantB * exp(-3); },
});
const wholeFive = () => { const eq = ode(1, 1, -2); const particular = fitted(eq, [timesExp(1)], expFunction(6, 1)).fn; return { eq, particular, basis: basisOf(eq) }; };
number('{m:y=A e^x+B e^(-2x)+2x e^x}', () => { const w = wholeFive(); return wholeSolution(w.eq, w.particular, expFunction(6, 1), 2, 1).constants[1]; }, { '1/3': () => constantsFor(wholeFive().basis, 2, 1)[1] });
const wholeSix = () => { const eq = ode(1, 4, 4); const particular = fitted(eq, [times, one], (x) => 4 * x + 8).fn; return { eq, particular, basis: basisOf(eq) }; };
number('{m:y=(A+B x)e^(-2x)+x+1} is the general solution', () => { const w = wholeSix(); return wholeSolution(w.eq, w.particular, (x) => 4 * x + 8, 3, 2).constants[1]; }, {
  6: () => { const w = wholeSix(); return constantsFor(w.basis, 3 - w.particular(0), 2)[1]; },
  1: () => { const w = wholeSix(); const constantA = constantsWith(w.basis, w.particular, 3, 2)[0]; return 2 - derivative(w.particular, 0) - 0 * constantA; },
});
// flip it
number('{m:y=x+3} is a particular integral', () => lhs(ode(1, 5, 6), (x) => x + 3, 0), { 18: () => 6 * 3, 5: () => 5 * 1 });
number('{m:y=e^(3x)} is a particular integral of {m:frac(d^2y, dx^2)-frac(dy, dx)-2y=h e^(3x)}', () => lhs(ode(1, -1, -2), expOf(3), 0.3) / exp(0.9), { 6: () => 9 - 3, 10: () => 9 + 3 - 2 });
number('{m:y=cos 2x} is a particular integral', () => lhs(ode(1, 3, 2), cosOf(2), Math.PI / 4), { 6: () => 6, 0: () => 0 });
number('{m:y=x^2+1} is a particular integral of {m:frac(d^2y, dx^2)+4 frac(dy, dx)+4y=f(x)}', () => lhs(ode(1, 4, 4), (x) => x * x + 1, 1), { 16: () => 4 * 2 + 4 * 2, 10: () => 2 + 4 * 2 });
number('{m:y=x e^x} is a particular integral', () => lhs(ode(1, -3, 2), timesExp(1), 0.6) / exp(0.6), { 1: () => 1 });
// mixed review
number('-3y=8e^(3x)} has a particular integral', () => fitted(ode(1, -2, -3), [timesExp(3)], expFunction(8, 3)).numbers[0], { 1: () => 8 / (6 + 2), 8: () => 8 });
number('=4x^2} has the trial', () => fitted(ode(1, 3, 2), [square, times, one], (x) => 4 * x * x).numbers[1], { 0: () => 0, 6: () => 6 });
number('-2y=12e^(2x)} has a particular integral', () => fitted(ode(1, 1, -2), [expOf(2)], expFunction(12, 2)).fn(1), { 88.669: () => 12 * exp(2), 14.778: () => (12 / (4 + 2)) * exp(2) });
number('The general solution is {m:y=A e^(2x)+B e^(-2x)+2x e^(2x)}', () => { const eq = ode(1, 0, -4); const particular = fitted(eq, [timesExp(2)], expFunction(8, 2)).fn; return wholeSolution(eq, particular, expFunction(8, 2), 1, 3).constants[0]; }, { '5/4': () => constantsFor(basisOf(ode(1, 0, -4)), 1, 3)[0] });
number('The general solution is {m:y=e^(-x)(A cos 2x+B sin 2x)+2}', () => { const eq = ode(1, 2, 5); const particular = fitted(eq, [one], () => 10).fn; return wholeSolution(eq, particular, () => 10, 3, 1).constants[1]; }, { 2: () => constantsFor(basisOf(ode(1, 2, 5)), 3, 1)[1] });
number('{m:y=k x^2 e^x}', () => fitted(ode(1, -2, 1), [squareExp(1)], expFunction(4, 1)).numbers[0], { 4: () => 4, 8: () => 8 });
number('has the trial {m:y=x(P cos 5x+Q sin 5x)}', () => fitted(ode(1, 0, 25), [timesCos(5), timesSin(5)], sinFunction(20, 5)).numbers[0], { 2: () => 20 / 10, '-4': () => 20 / -5 });
number('is a solution of {m:frac(d^2y, dx^2)-3 frac(dy, dx)+2y=2x+k}', () => lhs(ode(1, -3, 2), (x) => x + 2, 0.3) - 2 * 0.3, { 7: () => 3 + 4, 4: () => 2 * 2 });
// exam style
const wholeExamOne = () => { const eq = ode(1, -7, 10); const particular = fitted(eq, [times, one], (x) => 20 * x + 6).fn; return { eq, particular, basis: [expOf(2), expOf(5)] }; };
roots('Form the auxiliary equation', ode(1, -7, 10), { '-2, -5': [-2, -5] }, 'Exam style');
formula('integral of the equation. Type it', ode(1, -7, 10), (x) => 20 * x + 6, { '2x+3/5': (x) => 2 * x + 3 / 5 }, 'Exam style');
number(['Use your answers to (a) and (b)', 'find {m:A}'], () => { const w = wholeExamOne(); return wholeSolution(w.eq, w.particular, (x) => 20 * x + 6, 3, 10, w.basis).constants[0]; }, { '5/3': () => constantsFor(wholeExamOne().basis, 3, 10)[0] }, 'Exam style');
const wholeExamTwo = () => { const eq = ode(1, -6, 8); const particular = fitted(eq, [timesExp(4)], expFunction(10, 4)).fn; return { eq, particular, basis: [expOf(2), expOf(4)] }; };
roots('Find the roots of the auxiliary equation', ode(1, -6, 8), { '-2, -4': [-2, -4] }, 'Exam style');
number('Use your roots to choose the power', () => fitted(ode(1, -6, 8), [timesExp(4)], expFunction(10, 4)).numbers[0], { '-5': () => 10 / (4 - 6), 10: () => 10 }, 'Exam style');
number(['Use your answers to (a) and (b)', 'find {m:B}'], () => { const w = wholeExamTwo(); return wholeSolution(w.eq, w.particular, expFunction(10, 4), 1, 11, w.basis).constants[1]; }, { '9/2': () => constantsFor(wholeExamTwo().basis, 1, 11)[1] }, 'Exam style');
const wholeExamThree = () => { const eq = ode(1, 5, 6); const particular = fitted(eq, [cosOf(2), sinOf(2)], sinFunction(52, 2)).fn; return { eq, particular, basis: basisOf(eq) }; };
number('Type the value of {m:P} only', () => fitted(ode(1, 5, 6), [cosOf(2), sinOf(2)], sinFunction(52, 2)).numbers[0], { 5: () => -fitted(ode(1, 5, 6), [cosOf(2), sinOf(2)], sinFunction(52, 2)).numbers[0], 1: () => fitted(ode(1, 5, 6), [cosOf(2), sinOf(2)], sinFunction(52, 2)).numbers[1] }, 'Exam style');
number('The general solution is {m:y=A e^(-2x)+B e^(-3x)+P cos 2x+Q sin 2x}, with your values', () => { const w = wholeExamThree(); return wholeSolution(w.eq, w.particular, sinFunction(52, 2), 0, -3).constants[0]; }, { 12: () => { const w = wholeExamThree(); return constantsFor(w.basis, 0 - w.particular(0), -3)[0]; } }, 'Exam style');
number('The auxiliary equation has a repeated root', () => rootsOf(ode(1, 6, 9)).roots[0], { 3: () => 3 }, 'Exam style');
formula('integral. Type it like', ode(1, 6, 9), (x) => 9 * x + 15, { 'x+5/3': (x) => x + 5 / 3 }, 'Exam style');
const wholeExamFour = () => { const eq = ode(1, 6, 9); const particular = fitted(eq, [times, one], (x) => 9 * x + 15).fn; return { eq, particular, basis: basisOf(eq) }; };
number('The general solution is {m:y=(A+B x)e^(m x)+y_p}', () => { const w = wholeExamFour(); return wholeSolution(w.eq, w.particular, (x) => 9 * x + 15, 4, -2).constants[1]; }, {
  7: () => { const w = wholeExamFour(); return constantsFor(w.basis, 4 - w.particular(0), -2)[1]; },
  '-3': () => { const w = wholeExamFour(); return -2 - derivative(w.particular, 0); },
}, 'Exam style');

// ---- multiple choice: the claims each option makes, in the order the page lists them (the correct option first). null = a claim in words only ----
const MC_CHECKS = [];
const mc = (fragments, claims) => MC_CHECKS.push({ fragments: [].concat(fragments), claims });
const fits = (eq, trial, f) => fitTrial(eq, trial, f).residual < 1e-6;
const exampleSum = (first, second) => (x) => first(x) + second(x);
mc('Which is the general solution of {m:frac(d^2y, dx^2)-4y=8}', [
  solves(ode(1, 0, -4), (x) => exp(2 * x) + exp(-2 * x) - 2, () => 8),
  solves(ode(1, 0, -4), (x) => exp(2 * x) + exp(-2 * x) + 2, () => 8),
  solves(ode(1, 0, -4), (x) => exp(2 * x) + exp(-2 * x), () => 8),
]);
mc('Why does a particular integral have no arbitrary constants', [null, null, null]);
mc('Which equation does {m:y_1-y_2} satisfy', (() => {
  const eq = ode(1, 2, 5);
  const firstSolution = fitted(eq, [times, one], (x) => 6 * x).fn;
  const secondSolution = exampleSum(firstSolution, basisOf(eq)[0]);
  const difference = (x) => firstSolution(x) - secondSolution(x);
  return [solves(eq, difference, () => 0), solves(eq, difference, (x) => 6 * x), solves(eq, difference, (x) => 12 * x)];
})());
mc('trial for a particular integral of {m:frac(d^2y, dx^2)+3 frac(dy, dx)+2y=5x^2}', [fits(ode(1, 3, 2), [square, times, one], (x) => 5 * x * x), fits(ode(1, 3, 2), [square], (x) => 5 * x * x), null]);
mc('The right-hand side is {m:6x}. Which trial', [null, null, null]);
mc('Which is a particular integral of {m:frac(d^2y, dx^2)+2 frac(dy, dx)+y=4x}', [
  solves(ode(1, 2, 1), (x) => 4 * x - 8, (x) => 4 * x),
  solves(ode(1, 2, 1), (x) => 4 * x + 8, (x) => 4 * x),
  solves(ode(1, 2, 1), (x) => 4 * x, (x) => 4 * x),
]);
mc('+2y=5 cos 2x}', [fits(ode(1, 3, 2), [cosOf(2), sinOf(2)], (x) => 5 * Math.cos(2 * x)), fits(ode(1, 3, 2), [cosOf(2)], (x) => 5 * Math.cos(2 * x)), fits(ode(1, 3, 2), [cosOf(1), sinOf(1)], (x) => 5 * Math.cos(2 * x))]);
mc('Why does the trial {m:y=k e^(lambda x)} work', [null, null, null]);
mc('=7e^x+3 sin 2x}', (() => {
  const rhs = (x) => 7 * exp(x) + 3 * Math.sin(2 * x);
  const eq = ode(1, 6, 8);
  return [fits(eq, [expOf(1), cosOf(2), sinOf(2)], rhs), fits(eq, [expOf(1), sinOf(2)], rhs), fits(eq, [(x) => exp(x) * Math.cos(2 * x), (x) => exp(x) * Math.sin(2 * x)], rhs)];
})());
mc('+15y=4e^(3x)}', [fits(ode(1, -8, 15), [timesExp(3)], expFunction(4, 3)), fits(ode(1, -8, 15), [expOf(3)], expFunction(4, 3)), fits(ode(1, -8, 15), [squareExp(3)], expFunction(4, 3))]);
mc('{m:frac(d^2y, dx^2)+8 frac(dy, dx)+16y=e^(-4x)}', [fits(ode(1, 8, 16), [squareExp(-4)], expFunction(1, -4)), fits(ode(1, 8, 16), [timesExp(-4)], expFunction(1, -4)), fits(ode(1, 8, 16), [expOf(-4)], expFunction(1, -4))]);
mc('+16y=5 cos 4x}', [fits(ode(1, 0, 16), [timesCos(4), timesSin(4)], (x) => 5 * Math.cos(4 * x)), fits(ode(1, 0, 16), [cosOf(4), sinOf(4)], (x) => 5 * Math.cos(4 * x)), fits(ode(1, 0, 16), [timesCos(4)], (x) => 5 * Math.cos(4 * x))]);
mc('finds {m:A} and {m:B} from the complementary function alone', [null, null, null]);
mc('Which do you differentiate', [null, null, null]);
mc('For {m:y=A e^(-x)+B e^(-2x)+3e^x}', (() => {
  const constantA = 1.3;
  const constantB = 0.7;
  const slope = derivative((x) => constantA * exp(-x) + constantB * exp(-2 * x) + 3 * exp(x), 0);
  return [close(slope, -constantA - 2 * constantB + 3), close(slope, -constantA - 2 * constantB), close(slope, constantA + 2 * constantB + 3)];
})());
mc('{m:y=2x} is a particular integral of {m:frac(d^2y, dx^2)+3 frac(dy, dx)+y=f(x)}', [solves(ode(1, 3, 1), (x) => 2 * x, (x) => 2 * x + 6), solves(ode(1, 3, 1), (x) => 2 * x, (x) => 2 * x), solves(ode(1, 3, 1), (x) => 2 * x, () => 6)]);
mc('Why can {m:y=e^(2x)} not be a particular integral', [Math.abs(lhs(ode(1, 0, -4), expOf(2), 0.3)) < 1e-5 && rootsOf(ode(1, 0, -4)).roots.includes(2), null, null]);
mc('Ana says', [Math.abs(lhs(ode(1, 3, 2), expOf(-1), 0.3)) < 1e-5 && close(fitted(ode(1, 3, 2), [timesExp(-1)], expFunction(6, -1)).numbers[0], 6), null, null]);
mc('Ben says', (() => {
  const eq = ode(1, 5, 6);
  const found = fitted(eq, [cosOf(1), sinOf(1)], sinFunction(5, 1)).numbers;
  const sineAlone = close(lhs(eq, sinOf(1), 0.7), 5 * Math.sin(0.7) + 5 * Math.cos(0.7));
  return [sineAlone && close(found[0], -0.5) && close(found[1], 0.5), null, null];
})());
mc('Cleo says', (() => {
  const eq = ode(1, 6, 5);
  const particular = fitted(eq, [one], () => 10).fn;
  const [constantA, constantB] = wholeSolution(eq, particular, () => 10, 6, 0).constants;
  return [close(constantA, 5) && close(constantB, -1), null, null];
})());
mc('Dan says', [rootsOf(ode(1, -4, 4)).kind === 'repeated' && close(fitted(ode(1, -4, 4), [squareExp(2)], expFunction(6, 2)).numbers[0], 3), fits(ode(1, -4, 4), [expOf(2)], expFunction(6, 2)), null]);
mc('Eve says', [close(fitted(ode(1, 1, -6), [one], () => 12).numbers[0], -2), fits(ode(1, 1, -6), [times], () => 12), null]);
mc('For which equation does the particular integral need a factor', [-2, 2, -3].map((exponent) => !fits(ode(1, 3, 2), [expOf(exponent)], expFunction(5, exponent))));
mc('Which is the general solution of {m:frac(d^2y, dx^2)+9y=18}', [
  solves(ode(1, 0, 9), (x) => Math.cos(3 * x) + Math.sin(3 * x) + 2, () => 18),
  solves(ode(1, 0, 9), (x) => Math.cos(3 * x) + Math.sin(3 * x), () => 18),
  solves(ode(1, 0, 9), (x) => Math.cos(3 * x) + Math.sin(3 * x) + 18, () => 18),
]);

// ---- every particular integral in a worked example ----
const WORKED_PARTICULAR_INTEGRALS = [
  ['checking a particular integral', ode(1, 3, 2), (x) => 2 * x + 5, (x) => x + 1],
  ['real roots', ode(1, -5, 6), () => 12, () => 2],
  ['complex roots', ode(1, 0, 4), expFunction(10, 1), expFunction(2, 1)],
  ['a repeated root', ode(1, 2, 1), () => 8, () => 8],
  ['other choices of the constants', ode(1, -5, 6), () => 12, (x) => exp(2 * x) + 2],
  ['a constant', ode(1, 3, 2), () => 4, () => 2],
  ['a linear right-hand side', ode(1, -5, 6), (x) => 6 * x + 1, (x) => x + 1],
  ['a quadratic right-hand side', ode(1, -3, 2), (x) => 2 * x * x - 4 * x + 1, (x) => x * x + x + 1],
  ['a coefficient in front of the second derivative', ode(2, 1, -3), (x) => 6 * x + 7, (x) => -2 * x - 3],
  ['a missing term still needs a full trial', ode(1, 4, 2), (x) => 2 * x, (x) => x - 2],
  ['the whole general solution (lesson 2)', ode(1, 1, -2), (x) => 4 * x, (x) => -2 * x - 1],
  ['finish it (lesson 2)', ode(1, 5, 6), (x) => 12 * x + 16, (x) => 2 * x + 1],
  ['an exponential', ode(1, -3, 2), expFunction(6, 3), expFunction(3, 3)],
  ['a negative exponent', ode(1, 5, 6), expFunction(4, -1), expFunction(2, -1)],
  ['a sine on the right', ode(1, 3, 2), sinFunction(10, 1), (x) => -3 * Math.cos(x) + Math.sin(x)],
  ['a cosine with 2x', ode(1, -1, -2), (x) => 20 * Math.cos(2 * x), (x) => -3 * Math.cos(2 * x) - Math.sin(2 * x)],
  ['a sum on the right', ode(1, 3, 2), (x) => 4 * x + 6 * exp(x), (x) => 2 * x - 3 + exp(x)],
  ['the general solution (lesson 3)', ode(1, -4, 3), expFunction(16, -1), expFunction(2, -1)],
  ['finish it (lesson 3)', ode(1, 5, 6), expFunction(24, 1), expFunction(2, 1)],
  ['a single root', ode(1, -3, 2), expFunction(6, 2), (x) => 6 * x * exp(2 * x)],
  ['a repeated root (lesson 4)', ode(1, -6, 9), expFunction(10, 3), (x) => 5 * x * x * exp(3 * x)],
  ['a cosine when the CF has a cosine', ode(1, 0, 4), (x) => 8 * Math.cos(2 * x), (x) => 2 * x * Math.sin(2 * x)],
  ['no y term, a constant', ode(1, -3, 0), () => 6, (x) => -2 * x],
  ['no y term, a linear right-hand side', ode(1, 2, 0), (x) => 8 * x + 2, (x) => 2 * x * x - x],
  ['the whole general solution (lesson 4)', ode(1, 2, 1), expFunction(4, -1), (x) => 2 * x * x * exp(-x)],
  ['finish it (lesson 4)', ode(1, -5, 6), expFunction(6, 2), (x) => -6 * x * exp(2 * x)],
  ['flip it, an exponential', ode(1, 3, 2), expFunction(12, 2), expFunction(1, 2)],
  ['flip it, a polynomial', ode(1, 4, 3), (x) => 3 * x * x + 8 * x + 2, square],
  ['flip it, a sine', ode(1, 1, 4), (x) => 2 * Math.cos(2 * x), (x) => Math.sin(2 * x)],
  ['flip it, the part of a general solution that is not the CF', ode(1, 2, 1), (x) => x + 2, times],
];
// ---- every whole solution in a worked example: [name, equation, rhs, particular integral, y(0), y'(0), the solution as printed] ----
const WORKED_WHOLE_SOLUTIONS = [
  ['the whole solution', ode(1, 3, 2), () => 6, () => 3, 5, -3, (x) => exp(-x) + exp(-2 * x) + 3],
  ['an exponential', ode(1, -3, 2), expFunction(6, 3), expFunction(3, 3), 4, 12, (x) => -exp(x) + 2 * exp(2 * x) + 3 * exp(3 * x)],
  ['a sine on the right', ode(1, 3, 2), sinFunction(10, 1), (x) => -3 * Math.cos(x) + Math.sin(x), 0, 1, (x) => 6 * exp(-x) - 3 * exp(-2 * x) - 3 * Math.cos(x) + Math.sin(x)],
  ['a particular integral with a factor x', ode(1, -3, 2), expFunction(6, 2), (x) => 6 * x * exp(2 * x), 1, 9, (x) => -exp(x) + 2 * exp(2 * x) + 6 * x * exp(2 * x)],
  ['a repeated root and a polynomial', ode(1, 2, 1), (x) => 2 * x, (x) => 2 * x - 4, 1, 3, (x) => (5 + 6 * x) * exp(-x) + 2 * x - 4],
  ['finish it (lesson 5)', ode(1, 5, 4), () => 8, () => 2, 3, -7, (x) => -exp(-x) + 2 * exp(-4 * x) + 2],
];

// ================= the tests =================
const keysOf = (question) => question.keys;
const valueOfKey = (key) => compile(key)(0);
const isDecimalKey = (key) => key.includes('.');
const farFromRoundingEdge = (value) => Math.abs(((Math.abs(value) * 1000) % 1) - 0.5) > 0.05;
const numbersIn = (key) => key.match(/\d+\/\d+|\d+(?:\.\d+)?/g) ?? [];
/** Whether a wrong-answer message states every number in the wrong answer (a fraction may be written frac(a, b)). */
const mentionsValue = (message, wrongKey) => numbersIn(wrongKey).every((found) => {
  const fraction = /^(\d+)\/(\d+)$/.exec(found);
  return message.includes(found) || (fraction !== null && message.includes(`frac(${fraction[1]}, ${fraction[2]})`));
});
const numbersTyped = (text) => (text.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number).sort((first, second) => first - second);
const sameList = (first, second) => first.length === second.length && first.every((value, index) => close(value, second[index], 1e-9));
const covered = new Set();
const wrongFor = (question, wrongKey) => question.wrongs.find((wrong) => wrong.values.includes(wrongKey));

test('every typed question has a truth in the table, and the keys are that truth', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    assert.ok(!covered.has(question), `a question is checked twice: ${check.fragments.join(' + ')}`);
    covered.add(question);
    assert.ok(question.keys.length > 0, `${check.fragments[0]}: has keys`);
    const truth = typeof check.truth === 'function' ? check.truth() : check.truth;
    if (check.kind === 'number') {
      for (const key of question.keys) {
        const decimal = isDecimalKey(key);
        assert.ok(close(valueOfKey(key), truth, decimal ? 5e-4 : 1e-5), `${check.fragments[0]}: key ${key} is ${truth}`);
        if (decimal) assert.ok(farFromRoundingEdge(truth), `${check.fragments[0]}: ${truth} is too near a rounding edge`);
      }
    } else if (check.kind === 'roots') {
      const found = rootsOf(truth);
      assert.equal(found.kind, 'real', `${check.fragments[0]}: two real roots`);
      const wanted = [...found.roots].sort((first, second) => first - second);
      for (const key of question.keys) assert.ok(sameList(numbersTyped(key), wanted), `${check.fragments[0]}: key ${key} is the roots ${wanted}`);
    } else {
      assert.equal(question.mode, 'exact', `${check.fragments[0]}: a formula is marked in exact mode`);
      const reference = compile(question.keys[0]);
      for (const key of question.keys) {
        const typedFunction = compile(key);
        assert.ok(solves(truth.equation, typedFunction, truth.rhs), `${check.fragments[0]}: ${key} satisfies the equation`);
        for (const x of POINTS) assert.ok(close(typedFunction(x), reference(x), 1e-9), `${check.fragments[0]}: ${key} is the same function as ${question.keys[0]}`);
      }
    }
  }
  assert.equal(covered.size, typed.length, 'every typed question is in the table');
});

test('every wrong answer is a named slip with its own value, never also a right answer', () => {
  for (const check of CHECKS) {
    const question = findIn(check.within, ...check.fragments);
    const truth = typeof check.truth === 'function' ? check.truth() : check.truth;
    assert.equal(question.wrongs.length, Object.keys(check.slips).length, `${check.fragments[0]}: every wrong-answer message is in the table, and every slip has a message`);
    for (const [wrongKey, slip] of Object.entries(check.slips)) {
      const wrong = wrongFor(question, wrongKey);
      assert.ok(wrong, `${check.fragments[0]}: a message for ${wrongKey}`);
      assert.ok(mentionsValue(wrong.message, wrongKey), `${check.fragments[0]}: the message for ${wrongKey} states its value`);
      assert.ok(wrong.message.length > 40, `${check.fragments[0]}: the message for ${wrongKey} says what went wrong`);
      for (const value of wrong.values) {
        assert.ok(!matches(value, question.keys, question.mode), `${check.fragments[0]}: ${value} is not also a right answer`);
        if (check.kind === 'number') {
          const expected = typeof slip === 'function' ? slip() : slip;
          assert.ok(close(valueOfKey(value), expected, isDecimalKey(value) ? 5e-4 : 1e-5), `${check.fragments[0]}: the slip ${value} is ${expected}`);
          assert.ok(!close(expected, truth, 1e-6), `${check.fragments[0]}: the slip ${value} differs from the truth`);
        } else if (check.kind === 'roots') {
          assert.ok(sameList(numbersTyped(value), [...slip].sort((first, second) => first - second)), `${check.fragments[0]}: the slip ${value} is the roots ${slip}`);
          assert.ok(!sameList(numbersTyped(value), [...rootsOf(truth).roots].sort((first, second) => first - second)), `${check.fragments[0]}: the slip differs from the truth`);
        } else {
          const typedFunction = compile(value);
          for (const x of POINTS) assert.ok(close(typedFunction(x), slip(x), 1e-9), `${check.fragments[0]}: the slip ${value} is the stated function`);
          assert.ok(!solves(truth.equation, slip, truth.rhs), `${check.fragments[0]}: the slip ${wrongKey} does not satisfy the equation`);
        }
      }
    }
  }
});

test('typed answers are accepted in their other written forms', () => {
  assert.ok(matches('x+1', ['x+1', '1+x'], 'exact'));
  assert.ok(matches('1+x', ['x+1', '1+x'], 'exact'));
  assert.ok(matches('5 or 2', ['2, 5', '5, 2', '2 or 5', '5 or 2'], 'value'));
  assert.ok(matches('2x+2', findIn('Exam style', 'integral of the equation. Type it').keys, 'exact'));
  assert.ok(matches('2+2x', findIn('Exam style', 'integral of the equation. Type it').keys, 'exact'));
  assert.ok(!matches('2x+3', findIn('Exam style', 'integral of the equation. Type it').keys, 'exact'));
  assert.ok(matches('-1', findIn('Exam style', 'Use your answers to (a) and (b)', 'find {m:A}').keys, 'value'));
  assert.ok(matches('4.5', ['9/2', '4.5'], 'value'));
});

test('every multiple-choice question has one true option, and every other option is false', () => {
  const seen = new Set();
  for (const check of MC_CHECKS) {
    const question = find(...check.fragments);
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
      assert.ok(!/[{}<>^_=]/.test(option.why) && !/x\^/.test(option.why), `${readableText(question).slice(0, 50)}: the reason is plain text`);
    }
  }
});

test('the first sentence of the proof questions is true: tested with numbers', () => {
  // y1 - y2 satisfies the zero equation
  const eq = ode(2, -3, 5);
  const firstSolution = fitted(eq, [times, one], (x) => 4 * x + 1).fn;
  const secondSolution = (x) => firstSolution(x) + basisOf(eq)[0](x) + 0.5 * basisOf(eq)[1](x);
  assert.ok(solves(eq, (x) => secondSolution(x) - firstSolution(x), () => 0));
  // k x e^(px) gives k (2 a p + b) e^(px) when p is a root
  for (const [a, b, p, k] of [[1, -7, 5, 3], [2, -3, 1.5, -2], [3, 4, -2, 0.7]]) {
    const c = -(a * p * p + b * p);
    const y = (x) => k * x * exp(p * x);
    for (const x of POINTS) assert.ok(close(lhs(ode(a, b, c), y, x), k * (2 * a * p + b) * exp(p * x), 1e-6), `single root ${a}, ${b}, ${p}`);
  }
  // k x^2 e^(px) gives 2 a k e^(px) when p is a repeated root
  for (const [a, p, k] of [[1, 3, 2], [2, -1, 0.5], [3, 0.5, -4]]) {
    const y = (x) => k * x * x * exp(p * x);
    for (const x of POINTS) assert.ok(close(lhs(ode(a, -2 * a * p, a * p * p), y, x), 2 * a * k * exp(p * x), 1e-6), `repeated root ${a}, ${p}`);
  }
  // P cos 2x + Q sin 2x in y'' + 3y' + 2y gives (6Q - 2P) cos 2x - (6P + 2Q) sin 2x
  for (const [P, Q] of [[1, 0], [0, 1], [2, -3], [-1.5, 0.5]]) {
    const y = (x) => P * Math.cos(2 * x) + Q * Math.sin(2 * x);
    for (const x of POINTS) assert.ok(close(lhs(ode(1, 3, 2), y, x), (6 * Q - 2 * P) * Math.cos(2 * x) - (6 * P + 2 * Q) * Math.sin(2 * x), 1e-6), `trig ${P}, ${Q}`);
  }
});

test('every exam-style show-that part is true', () => {
  // Q1(d): y = -e^(2x) + 2e^(5x) + 2x + 2 is the solution and is positive for x >= 0
  const solutionOne = wholeSolution(ode(1, -7, 10), (x) => 2 * x + 2, (x) => 20 * x + 6, 3, 10).fn;
  for (const x of [0, 0.5, 1, 2, 5]) { assert.ok(close(solutionOne(x), -exp(2 * x) + 2 * exp(5 * x) + 2 * x + 2, 1e-9)); assert.ok(solutionOne(x) > 0); }
  // Q2(d): y'' = 68 at x = 0, from the equation and from the solution; and y = 5x e^(4x) satisfies the equation
  const solutionTwo = wholeSolution(ode(1, -6, 8), (x) => 5 * x * exp(4 * x), expFunction(10, 4), 1, 11).fn;
  assert.equal(6 * 11 - 8 * 1 + 10, 68);
  assert.ok(close(secondDerivative(solutionTwo, 0), 68, 1e-5));
  assert.ok(solves(ode(1, -6, 8), (x) => 5 * x * exp(4 * x), expFunction(10, 4)));
  // Q3(a): the trial gives (2P + 10Q) cos 2x + (2Q - 10P) sin 2x
  for (const [P, Q] of [[1, 0], [0, 1], [2, -3]]) {
    for (const x of POINTS) assert.ok(close(lhs(ode(1, 5, 6), (t) => P * Math.cos(2 * t) + Q * Math.sin(2 * t), x), (2 * P + 10 * Q) * Math.cos(2 * x) + (2 * Q - 10 * P) * Math.sin(2 * x), 1e-6));
  }
  // Q3(d): the solution tends to -5 cos 2x + sin 2x, of amplitude sqrt(26)
  const solutionThree = wholeSolution(ode(1, 5, 6), (x) => -5 * Math.cos(2 * x) + Math.sin(2 * x), sinFunction(52, 2), 0, -3).fn;
  const wave = (x) => -5 * Math.cos(2 * x) + Math.sin(2 * x);
  for (const x of [12, 15]) assert.ok(Math.abs(solutionThree(x) - wave(x)) < 1e-9);
  const largest = Math.max(...Array.from({ length: 2000 }, (_, index) => Math.abs(wave(index * 0.01))));
  assert.ok(Math.abs(largest - Math.sqrt(26)) < 1e-3);
  // Q4(d): y - (x + 1) = (3 + 6x) e^(-3x), which tends to 0
  const solutionFour = wholeSolution(ode(1, 6, 9), (x) => x + 1, (x) => 9 * x + 15, 4, -2).fn;
  for (const x of [0, 1, 2]) assert.ok(close(solutionFour(x) - (x + 1), (3 + 6 * x) * exp(-3 * x), 1e-9));
  assert.ok(Math.abs((3 + 6 * 20) * exp(-60)) < 1e-20);
});

test('every particular integral in a worked example satisfies its equation', () => {
  for (const [name, equation, rhs, particular] of WORKED_PARTICULAR_INTEGRALS) assert.ok(solves(equation, particular, rhs), `worked example: ${name}`);
  // a trial with no constant term fails for y'' + 4y' + 2y = 2x
  assert.ok(!fits(ode(1, 4, 2), [times], (x) => 2 * x));
  // y = Q sin x alone cannot match 10 sin x in y'' + 3y' + 2y
  assert.ok(!fits(ode(1, 3, 2), [sinOf(1)], sinFunction(10, 1)));
  // the polynomial and exponential trials of the sum, one at a time
  assert.ok(solves(ode(1, 3, 2), (x) => 2 * x - 3, (x) => 4 * x));
  assert.ok(solves(ode(1, 3, 2), exp, (x) => 6 * exp(x)));
});

test('every whole solution in a worked example meets its starting values and satisfies its equation', () => {
  for (const [name, equation, rhs, particular, y0, v0, printed] of WORKED_WHOLE_SOLUTIONS) {
    const found = wholeSolution(equation, particular, rhs, y0, v0);
    for (const x of POINTS) assert.ok(close(found.fn(x), printed(x), 1e-8), `worked example: ${name}: the printed solution is the solution`);
  }
  // the CF alone misses y(0) = 5 by the value of the particular integral
  const cfAlone = constantsFor(basisOf(ode(1, 3, 2)), 5, -3);
  assert.ok(close(cfAlone[0], 7) && close(cfAlone[1], -2));
  assert.ok(close(cfAlone[0] * 1 + cfAlone[1] * 1 + 3, 8));
  // the worked decimal: y(1) = 3.503
  assert.equal(roundTo3(exp(-1) + exp(-2) + 3), 3.503);
  // the whole general solution of y'' + 2y' + y = 4e^(-x)
  assert.ok(solves(ode(1, 2, 1), (x) => (1.5 + 2.5 * x) * exp(-x) + 2 * x * x * exp(-x), expFunction(4, -1)));
  // the general solution of y'' - 4y' + 3y = 16e^(-x)
  assert.ok(solves(ode(1, -4, 3), (x) => exp(x) + 2 * exp(3 * x) + 2 * exp(-x), expFunction(16, -1)));
});

test('the page has the planned shape: questions, check sets, help and mark schemes', () => {
  assert.equal(choices.length, 24, 'multiple-choice questions');
  assert.equal(written.length, 9, 'written show-that questions');
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table');
  assert.ok(typed.length >= 50, 'typed questions');
  for (const question of QUESTIONS) {
    assert.ok(question.ladderSteps >= 2, `${readableText(question).slice(0, 60)}: a help ladder of at least two steps`);
    assert.ok(question.block.includes('class="solution"'), `${readableText(question).slice(0, 60)}: a solution`);
  }
  for (const question of typed) assert.ok(question.wrongs.length >= 1, `${readableText(question).slice(0, 60)}: at least one wrong-answer message`);
  const lessonSets = [
    'Check your knowledge: complementary function plus particular integral',
    'Check your knowledge: a polynomial on the right-hand side',
    'Check your knowledge: exponential and trigonometric right-hand sides',
    'Check your knowledge: a trial already in the complementary function',
    'Check your knowledge: A and B from starting values',
  ];
  for (const heading of lessonSets) assert.ok(QUESTIONS.filter((question) => question.heading === heading).length >= 8, `${heading}: at least 8 questions`);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: prove it').length, 4);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: flip it').length, 7);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Spot the mistake').length, 5);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Check your knowledge: mixed review').length, 10);
  assert.equal(QUESTIONS.filter((question) => question.heading === 'Exam style').length, 16);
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
  assert.equal(QUESTIONS.filter((question) => question.type === 'show' && question.heading === 'Exam style').length, 5);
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
});

test('the maths shorthand follows the rules', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:((?:[^{}]|\{[^{}]*\})*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 400, 'the page uses the maths shorthand');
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

test('the page builds on second-order-homogeneous and nothing else, and the topic row is in place', () => {
  const firstKeyBox = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  assert.deepEqual([...firstKeyBox.matchAll(/href="([^"]*)"/g)].map((found) => found[1]), ['second-order-homogeneous.html']);
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('second-order-particular', 'Particular integrals', 'diffeq', 2, \['second-order-homogeneous'\]/);
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'second-order-particular.mjs'), 'utf8');
  assert.ok(/^[\x00-\x7f]*$/.test(extras), 'the extras file is plain ASCII');
  assert.match(extras, /particular integral/);
});
