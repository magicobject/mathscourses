// Checks for the Further Pure "Second-order equations: the auxiliary equation" page
// (src/pages/courses/further-pure/second-order-homogeneous.html) that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each equation is written in this file as its three coefficients (a, b, c) exactly as the question prints them, and a claimed
//     solution is tested by substituting it in: a y'' + b y' + c y is measured by central differences at several points;
//   - the roots are found by the quadratic formula written here, and a claimed root is tested by putting it into a m^2 + b m + c;
//   - the constants A and B are found by solving the two starting-value equations numerically (the solution functions are
//     differentiated by a central difference, so the page's own formula for y'(0) is never used), and a value of the solution is
//     found by integrating the equation (fourth-order Runge-Kutta) from the starting values;
//   - each named slip (a lost sign, a derivative left out, a root paired with the wrong constant, a missing division by 2a) is
//     written out here as its own number or function, and must be what the wrong answer in the page says it is; no wrong answer
//     is also a right one, and every message gives the value it produces.
// Every multiple-choice question has exactly one true option, no two options are the same, every claim in "Spot the mistake" is
// true, and the figures are drawn from curves that satisfy their equations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import {
  FIGURES, realRootsStaying, realRootsCrossing, REAL_ROOTS_CROSSING_X, repeatedRootRising, repeatedRootCrossing, REPEATED_ROOT_CROSSING_X,
  complexRootsSolution, complexRootsEnvelope, crossingsSolution, CROSSING_XS,
} from '../src/book/further/figures/second-order-homogeneous.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'second-order-homogeneous.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
const STEP = 1e-5;
const derivative = (fn, x) => (fn(x + STEP) - fn(x - STEP)) / (2 * STEP);
const SECOND_STEP = 1e-3;
const secondDerivative = (fn, x) => (fn(x + SECOND_STEP) - 2 * fn(x) + fn(x - SECOND_STEP)) / (SECOND_STEP * SECOND_STEP);
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
const e = Math.E;
const ode = (a, b, c) => ({ a, b, c });
/** How far a claimed solution y(x) is from satisfying a y'' + b y' + c y = 0 at x, scaled by the size of the terms. */
const missBy = (eq, y, x) => (eq.a * secondDerivative(y, x) + eq.b * derivative(y, x) + eq.c * y(x)) / (1 + Math.abs(eq.a * secondDerivative(y, x)) + Math.abs(eq.b * derivative(y, x)) + Math.abs(eq.c * y(x)));
const POINTS = [0.3, 0.8, 1.2, 1.9];
const solves = (eq, y, points = POINTS) => points.every((x) => Math.abs(missBy(eq, y, x)) < 1e-5);
/** The starting values y(0) and y'(0) of a function. */
const startOf = (y) => ({ y0: y(0), v0: derivative(y, 0) });
const hasStart = (y, y0, v0) => close(y(0), y0, 1e-6) && close(derivative(y, 0), v0, 1e-6);
/** y(to) for a y'' + b y' + c y = 0 with y(0) = y0 and y'(0) = v0, by fourth-order Runge-Kutta in 4000 steps. */
function solveFrom(eq, y0, v0, to) {
  const slope = (y, v) => [v, -(eq.b * v + eq.c * y) / eq.a];
  const steps = 4000;
  const width = to / steps;
  let y = y0;
  let v = v0;
  for (let index = 0; index < steps; index += 1) {
    const [k1y, k1v] = slope(y, v);
    const [k2y, k2v] = slope(y + (width * k1y) / 2, v + (width * k1v) / 2);
    const [k3y, k3v] = slope(y + (width * k2y) / 2, v + (width * k2v) / 2);
    const [k4y, k4v] = slope(y + width * k3y, v + width * k3v);
    y += (width * (k1y + 2 * k2y + 2 * k3y + k4y)) / 6;
    v += (width * (k1v + 2 * k2v + 2 * k3v + k4v)) / 6;
  }
  return y;
}
const solutionFrom = (eq, y0, v0) => (x) => (x === 0 ? y0 : solveFrom(eq, y0, v0, x));
/** The x in [low, high] where a function that changes sign once takes the value zero, by halving the interval. */
function zeroBetween(fn, low, high) {
  let from = low;
  let to = high;
  assert.ok(fn(from) * fn(to) < 0, 'the function changes sign on the interval');
  for (let round = 0; round < 80; round += 1) { const middle = (from + to) / 2; if (fn(from) * fn(middle) <= 0) to = middle; else from = middle; }
  return (from + to) / 2;
}
/** Every zero of a function between `from` and `to`, found by looking for changes of sign on a fine grid. */
function zerosOf(fn, from, to) {
  const found = [];
  const steps = 4000;
  for (let index = 0; index < steps; index += 1) {
    const left = from + ((to - from) * index) / steps;
    const right = from + ((to - from) * (index + 1)) / steps;
    if (fn(left) * fn(right) < 0) found.push(zeroBetween(fn, left, right));
  }
  return found;
}
/** Solves the 2 by 2 system [[p, q], [r, s]] [A, B] = [u, v]. */
function solveTwo([[p, q], [r, s]], [u, v]) {
  const determinant = p * s - q * r;
  assert.ok(Math.abs(determinant) > 1e-9, 'the two equations are independent');
  return [(u * s - q * v) / determinant, (p * v - u * r) / determinant];
}
/** The constants A and B that make A f1 + B f2 start at y(0) = y0, y'(0) = v0 (the derivatives are measured, not read from a formula). */
const constantsFor = ([first, second], y0, v0) => solveTwo([[first(0), second(0)], [derivative(first, 0), derivative(second, 0)]], [y0, v0]);
const combine = ([first, second], [constantA, constantB]) => (x) => constantA * first(x) + constantB * second(x);
/** The discriminant, and the roots of a m^2 + b m + c = 0 as { kind, roots } found by the quadratic formula. */
const discriminantOf = (eq) => eq.b * eq.b - 4 * eq.a * eq.c;
function rootsOf(eq) {
  const discriminant = discriminantOf(eq);
  if (Math.abs(discriminant) < 1e-12) return { kind: 'repeated', roots: [-eq.b / (2 * eq.a)] };
  if (discriminant > 0) return { kind: 'real', roots: [(-eq.b + Math.sqrt(discriminant)) / (2 * eq.a), (-eq.b - Math.sqrt(discriminant)) / (2 * eq.a)] };
  return { kind: 'complex', realPart: -eq.b / (2 * eq.a), imaginaryPart: Math.sqrt(-discriminant) / (2 * eq.a) };
}
/** The two solutions that the roots give, as the page builds them. Each one is checked against the equation before it is used. */
function basisOf(eq) {
  const found = rootsOf(eq);
  let basis;
  if (found.kind === 'real') basis = found.roots.map((root) => (x) => Math.exp(root * x));
  else if (found.kind === 'repeated') basis = [(x) => Math.exp(found.roots[0] * x), (x) => x * Math.exp(found.roots[0] * x)];
  else basis = [(x) => Math.exp(found.realPart * x) * Math.cos(found.imaginaryPart * x), (x) => Math.exp(found.realPart * x) * Math.sin(found.imaginaryPart * x)];
  for (const solution of basis) assert.ok(solves(eq, solution), 'a basis function satisfies the equation');
  return basis;
}
/** The particular solution of an equation with the given starting values, built from its roots and checked against the equation. */
function particularSolution(eq, y0, v0) {
  const solution = combine(basisOf(eq), constantsFor(basisOf(eq), y0, v0));
  assert.ok(solves(eq, solution) && hasStart(solution, y0, v0), 'the particular solution satisfies the equation and its starting values');
  return solution;
}
/** The b and c of y'' + b y' + c y = 0 that two given functions both satisfy (found from measured derivatives at x = 0.5). */
function equationOf(first, second) {
  const x = 0.5;
  const [b, c] = solveTwo([[derivative(first, x), first(x)], [derivative(second, x), second(x)]], [-secondDerivative(first, x), -secondDerivative(second, x)]);
  const found = ode(1, b, c);
  assert.ok(solves(found, first) && solves(found, second), 'the equation found is satisfied by both functions at other points');
  return found;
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

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }): a numerical answer. For a decimal question the truth is rounded to 3 decimal places.
// roots(fragments, equation, { 'first form': [slip roots] }): two roots, typed in either order.
// formula(fragments, equation, start, { 'first form': slip function }): a particular solution, typed as a formula in x.
const CHECKS = [];
const number = (fragments, truth, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth, slips, kind: 'number' });
const roots = (fragments, equation, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth: equation, slips, kind: 'roots' });
const formula = (fragments, equation, start, slips = {}, within = '') => CHECKS.push({ within, fragments: [].concat(fragments), truth: { equation, start }, slips, kind: 'formula' });
const imaginaryPartOf = (eq) => rootsOf(eq).imaginaryPart;
const realPartOf = (eq) => rootsOf(eq).realPart;

// warm-up and recap
roots('Solve {m:m^2+m-20=0}', ode(1, 1, -20), { '5, -4': [5, -4] });
number('discriminant {m:b^2-4a c} of {m:m^2+2m+10}', () => discriminantOf(ode(1, 2, 10)), { 44: () => 4 + 4 * 10, 36: () => 36 });
number('{m:y=4 e^(-2x)}. Find', () => secondDerivative((x) => 4 * Math.exp(-2 * x), 0), { '-8': () => derivative((x) => 4 * Math.exp(-2 * x), 0), 4: () => 4 });
number('{m:m^2+4m+13=0} has roots', () => imaginaryPartOf(ode(1, 4, 13)), { 6: () => 2 * imaginaryPartOf(ode(1, 4, 13)) });
number('Write {m:e^(i frac(pi, 2))}', () => Math.sin(Math.PI / 2), { 0: () => Math.cos(Math.PI / 2) });
number('Find {m:frac(d, dx)(x e^(-x))}', () => derivative((x) => x * Math.exp(-x), 2), { '-0.271': () => 2 * derivative((x) => Math.exp(-x), 2), 0.135: () => Math.exp(-2) });
// lesson 1
number('is {m:m^2+k m+12=0}', () => ode(1, -7, 12).b / ode(1, -7, 12).a, { 7: () => 7 });
roots('Find the roots of the auxiliary equation of {m:frac(d^2y, dx^2)+2 frac(dy, dx)-15y=0}', ode(1, 2, -15), { '5, -3': [5, -3] });
number('larger root of the auxiliary equation of {m:frac(d^2y, dx^2)-frac(dy, dx)-12y=0}', () => Math.max(...rootsOf(ode(1, -1, -12)).roots), { 3: () => Math.max(4 * -1, 3) });
number('general solution of {m:frac(d^2y, dx^2)-16y=0}', () => Math.max(...rootsOf(ode(1, 0, -16)).roots), { 16: () => 16, 8: () => 16 / 2 });
number('one root that is not a whole number', () => rootsOf(ode(2, -5, -3)).roots.find((root) => !Number.isInteger(root)), { '1/2': () => 1 / 2, '-2': () => -2 });
number('larger root of the auxiliary equation of {m:frac(d^2y, dx^2)+4 frac(dy, dx)-3y=0}', () => Math.max(...rootsOf(ode(1, 4, -3)).roots), { 4.646: () => Math.max(...rootsOf(ode(1, -4, -3)).roots), '-4.646': () => Math.min(...rootsOf(ode(1, 4, -3)).roots) });
number('How many arbitrary constants', () => constantsFor(basisOf(ode(1, -5, 6)), 1, 1).length, { 1: () => 1, 3: () => 3 });
// lesson 2
number('{m:frac(d^2y, dx^2)+6 frac(dy, dx)+k y=0} has a repeated root', () => { const k = 36 / 4; assert.equal(rootsOf(ode(1, 6, k)).kind, 'repeated'); return k; }, { 36: () => 36, 3: () => 6 / 2 });
number('repeated root of the auxiliary equation of {m:frac(d^2y, dx^2)+14 frac(dy, dx)+49y=0}', () => rootsOf(ode(1, 14, 49)).roots[0], { 7: () => 7 });
number('repeated root of the auxiliary equation of {m:4 frac(d^2y, dx^2)+12 frac(dy, dx)+9y=0}', () => rootsOf(ode(4, 12, 9)).roots[0], { '3/2': () => 3 / 2, '-3': () => -12 / 4 });
number('general solution of {m:frac(d^2y, dx^2)-12 frac(dy, dx)+36y=0}', () => rootsOf(ode(1, -12, 36)).roots[0], { '-6': () => -6 });
number('{m:y=x e^(2x)}. Find', () => derivative((x) => x * Math.exp(2 * x), 1), { 14.778: () => 1 * 2 * Math.exp(2), 7.389: () => Math.exp(2) });
number('{m:9 frac(d^2y, dx^2)+12 frac(dy, dx)+k y=0} has a repeated root', () => { const k = 144 / (4 * 9); assert.equal(rootsOf(ode(9, 12, k)).kind, 'repeated'); return k; }, { 16: () => 144 / 9 });
// lesson 3
number('+10 frac(dy, dx)+41y=0} are {m:p plusminus q i}', () => realPartOf(ode(1, 10, 41)), { 5: () => 5 });
number('-2 frac(dy, dx)+10y=0}', () => imaginaryPartOf(ode(1, -2, 10)), { 6: () => 2 * imaginaryPartOf(ode(1, -2, 10)) });
number('4 frac(d^2y, dx^2)+4 frac(dy, dx)+17y=0} are', () => realPartOf(ode(4, 4, 17)), { '1/2': () => 1 / 2, '-1': () => -4 / 4 });
number('+16y=0} is {m:y=A cos q x', () => imaginaryPartOf(ode(1, 0, 16)), { 16: () => 16, 8: () => 2 * imaginaryPartOf(ode(1, 0, 16)) });
number('+2 frac(dy, dx)+17y=0} is {m:y=e^(p x)', () => realPartOf(ode(1, 2, 17)) + imaginaryPartOf(ode(1, 2, 17)), { 5: () => 1 + imaginaryPartOf(ode(1, 2, 17)), 7: () => realPartOf(ode(1, 2, 17)) + 2 * imaginaryPartOf(ode(1, 2, 17)) });
number('+frac(dy, dx)+3y=0} are', () => imaginaryPartOf(ode(1, 1, 3)), { 3.317: () => Math.sqrt(11) });
number('{m:e^((2+3i)x)=e^(2x)(cos q x', () => { const x = 0.4; const real = Math.exp(2 * x) * Math.cos(3 * x); const imaginary = Math.exp(2 * x) * Math.sin(3 * x); return Math.atan2(imaginary, real) / x; }, { 5: () => 2 + 3 });
// lesson 4
number('y=A e^x+B e^(4x)}, with', () => constantsFor([(x) => Math.exp(x), (x) => Math.exp(4 * x)], 3, 9)[1], { 1: () => constantsFor([(x) => Math.exp(4 * x), (x) => Math.exp(x)], 3, 9)[1] });
number('y=(A+B x)e^(-3x)}, with', () => constantsFor([(x) => Math.exp(-3 * x), (x) => x * Math.exp(-3 * x)], 4, -5)[1], { '-5': () => -5, '-17': () => constantsFor([(x) => Math.exp(3 * x), (x) => x * Math.exp(3 * x)], 4, -5)[1] });
number('y=e^(-x)(A cos 3x+B sin 3x)}, with', () => constantsFor([(x) => Math.exp(-x) * Math.cos(3 * x), (x) => Math.exp(-x) * Math.sin(3 * x)], 2, 4)[1], { '4/3': () => 4 / 3, '2/3': () => constantsFor([(x) => Math.exp(x) * Math.cos(3 * x), (x) => Math.exp(x) * Math.sin(3 * x)], 2, 4)[1] });
number('-frac(dy, dx)-6y=0}, with', () => particularSolution(ode(1, -1, -6), 5, 0)(1), { 60.527: () => 3 * e ** 3 + 2 * e ** -2 });
formula('+frac(dy, dx)-2y=0}, with', ode(1, 1, -2), { y0: 5, v0: 2 }, { 'e^x+4e^(-2x)': (x) => Math.exp(x) + 4 * Math.exp(-2 * x) });
formula('-4 frac(dy, dx)+4y=0}, with', ode(1, -4, 4), { y0: 3, v0: 7 }, { '(3+13x)e^(2x)': (x) => (3 + 13 * x) * Math.exp(2 * x), '(3+7x)e^(2x)': (x) => (3 + 7 * x) * Math.exp(2 * x) });
formula('frac(d^2y, dx^2)+4y=0}, with', ode(1, 0, 4), { y0: 1, v0: 6 }, { 'cos(2x)+6sin(2x)': (x) => Math.cos(2 * x) + 6 * Math.sin(2 * x) });
// lesson 5
number(['+4 frac(dy, dx)+13y=0} oscillate', 'Find the period'], () => (2 * Math.PI) / imaginaryPartOf(ode(1, 4, 13)), { 1.047: () => (2 * Math.PI) / 6, 3.142: () => (2 * Math.PI) / 2 });
number('crosses the {m:x}-axis, and then crosses it again', () => { const crossings = zerosOf((x) => Math.exp(-x) * Math.sin(6 * x), 0.01, 3); assert.ok(solves(ode(1, 2, 37), (x) => Math.exp(-x) * Math.sin(6 * x))); return crossings[1] - crossings[0]; }, { 1.047: () => (2 * Math.PI) / 6 });
number('By what factor is the height multiplied', () => { const [cosine, sine] = basisOf(ode(4, 4, 65)); const crossings = zerosOf((x) => sine(x), 0.01, 8); const period = 2 * (crossings[1] - crossings[0]); return cosine(0.3 + period) / cosine(0.3); }, { 0.208: () => Math.exp(-1 * (Math.PI / 2)) });
number('{m:y=(2-5x)e^(-3x)} crosses', () => zeroBetween((x) => (2 - 5 * x) * Math.exp(-3 * x), 0, 3), { '5/2': () => 5 / 2, '-2/5': () => -2 / 5 });
number('largest {m:k} for which the solutions oscillate', () => { let largest = 0; for (let k = 1; k <= 30; k += 1) if (discriminantOf(ode(1, k, 25)) < 0) largest = k; return largest; }, { 10: () => 10 });
number('-6 frac(dy, dx)+34y=0} oscillate', () => realPartOf(ode(1, -6, 34)), { '-3': () => -3, 5: () => imaginaryPartOf(ode(1, -6, 34)) });
number('For large {m:x}, which of the two terms', () => { const found = rootsOf(ode(1, 7, 10)).roots; return found.reduce((best, root) => (Math.exp(root * 10) > Math.exp(best * 10) ? root : best)); }, { '-5': () => -5 });
number('The graph shows part of a solution', () => { assert.ok(CROSSING_XS.every((x) => Math.abs(crossingsSolution(x)) < 1e-9)); return Math.PI / (CROSSING_XS[1] - CROSSING_XS[0]); }, { 6: () => (2 * Math.PI) / (CROSSING_XS[1] - CROSSING_XS[0]) });
// flip it
number('{m:y=A e^(2x)+B e^(5x)} is the general solution', () => equationOf((x) => Math.exp(2 * x), (x) => Math.exp(5 * x)).b, { 7: () => 7 });
number('{m:y=A e^(3x)+B e^(-4x)} is the general solution', () => equationOf((x) => Math.exp(3 * x), (x) => Math.exp(-4 * x)).c, { 12: () => 12 });
number('{m:y=(A+B x)e^(-9x)} is the general solution', () => equationOf((x) => Math.exp(-9 * x), (x) => x * Math.exp(-9 * x)).b, { '-18': () => -18, 9: () => 9 });
number('{m:y=e^(-4x)(A cos 2x+B sin 2x)} is the general solution', () => equationOf((x) => Math.exp(-4 * x) * Math.cos(2 * x), (x) => Math.exp(-4 * x) * Math.sin(2 * x)).c, { 12: () => 16 - 4, 4: () => 4 });
number('{m:y=A cos 5x+B sin 5x} is the general solution', () => { const found = equationOf((x) => Math.cos(5 * x), (x) => Math.sin(5 * x)); assert.ok(Math.abs(found.b) < 1e-6); return found.c; }, { 5: () => 5 });
// mixed review
number('larger root of the auxiliary equation of {m:6 frac(d^2y, dx^2)', () => Math.max(...rootsOf(ode(6, 5, 1)).roots), { '-1/2': () => Math.min(...rootsOf(ode(6, 5, 1)).roots), '1/3': () => 1 / 3 });
number('-2 frac(dy, dx)+y=0}, with', () => particularSolution(ode(1, -2, 1), 3, 2)(2), { 51.723: () => 7 * Math.exp(2) });
number('+4 frac(dy, dx)+5y=0}, with', () => constantsFor(basisOf(ode(1, 4, 5)), 3, 1)[1], { '-5': () => constantsFor([(x) => Math.exp(2 * x) * Math.cos(x), (x) => Math.exp(2 * x) * Math.sin(x)], 3, 1)[1] });
number('-frac(dy, dx)-2y=0}, with', () => particularSolution(ode(1, -1, -2), 0, 3)(Math.LN2), { '21/2': () => { const [constantA, constantB] = solveTwo([[1, 1], [2, 1]], [0, 3]); return constantA * Math.exp(2 * Math.LN2) + constantB * Math.exp(-Math.LN2); } });
number('+6 frac(dy, dx)+5y=0}, with', () => { const solution = solutionFrom(ode(1, 6, 5), 0, 4); return zeroBetween((x) => derivative(solution, x), 0.05, 1.5); }, { 0.805: () => Math.log(5) / 2 });
number('{m:16 frac(d^2y, dx^2)-8 frac(dy, dx)+y=0}, with', () => { const solution = solutionFrom(ode(16, -8, 1), 4, -6); return zeroBetween(solution, 0.01, 2); }, { '4/5': () => zeroBetween((x) => (4 - 5 * x) * Math.exp(x / 4), 0, 2) });
formula('+2 frac(dy, dx)+2y=0}, with', ode(1, 2, 2), { y0: 2, v0: -2 }, { 'e^(-x)(2cos(x)-2sin(x))': (x) => Math.exp(-x) * (2 * Math.cos(x) - 2 * Math.sin(x)) });
number('{m:k>0}, has a repeated root', () => { const k = Math.sqrt(4 * 121); assert.equal(rootsOf(ode(1, k, 121)).kind, 'repeated'); return k; }, { 484: () => 4 * 121, 11: () => Math.sqrt(121) });
// exam style
roots('-2 frac(dy, dx)-15y=0}. Find the roots', ode(1, -2, -15), { '3, -5': [3, -5] }, 'Exam style');
number('find the constant that multiplies the exponential that grows', () => constantsFor([(x) => Math.exp(5 * x), (x) => Math.exp(-3 * x)], 4, -8)[0], { '7/2': () => constantsFor([(x) => Math.exp(-3 * x), (x) => Math.exp(5 * x)], 4, -8)[0] }, 'Exam style');
number('Find {m:y} when {m:x=1}', () => particularSolution(ode(1, -2, -15), 4, -8)(1), { 519.471: () => 3.5 * e ** 5 + 0.5 * e ** -3 }, 'Exam style');
roots('9 frac(d^2y, dx^2)-6 frac(dy, dx)+y=0}', ode(9, -6, 1), { '-1/3': [-1 / 3] }, 'Exam style');
number('in the form {m:y=(A+B x)e^(m x)}. Given that', () => constantsFor([(x) => Math.exp(x / 3), (x) => x * Math.exp(x / 3)], 2, 2)[1], { 2: () => 2, '8/3': () => constantsFor([(x) => Math.exp(-x / 3), (x) => x * Math.exp(-x / 3)], 2, 2)[1] }, 'Exam style');
number('where your solution from part (b) crosses', () => zeroBetween((x) => (2 + (4 / 3) * x) * Math.exp(x / 3), -3, 0), { '3/2': () => 3 / 2 }, 'Exam style');
number('-4 frac(dy, dx)+20y=0}. The roots', () => imaginaryPartOf(ode(1, -4, 20)), { 8: () => 2 * imaginaryPartOf(ode(1, -4, 20)) }, 'Exam style');
formula('Given that {m:y=1} and {m:frac(dy, dx)=6}', ode(1, -4, 20), { y0: 1, v0: 6 }, { 'e^(2x)(cos(4x)+6sin(4x))': (x) => Math.exp(2 * x) * (Math.cos(4 * x) + 6 * Math.sin(4 * x)), 'e^(2x)(cos(4x)+(3/2)sin(4x))': (x) => Math.exp(2 * x) * (Math.cos(4 * x) + 1.5 * Math.sin(4 * x)) }, 'Exam style');
number('Find the period of the oscillation', () => (2 * Math.PI) / imaginaryPartOf(ode(1, -4, 20)), { 3.142: () => (2 * Math.PI) / 2 }, 'Exam style');
number('has equal roots. Find', () => { const k = 8; assert.equal(discriminantOf(ode(1, k, 16)), 0); return k; }, { 4: () => Math.sqrt(16) }, 'Exam style');
formula('Use your value of {m:k} from part (a)', ode(1, 8, 16), { y0: 3, v0: -4 }, { '(3-4x)e^(-4x)': (x) => (3 - 4 * x) * Math.exp(-4 * x), '(3-16x)e^(-4x)': (x) => (3 - 16 * x) * Math.exp(-4 * x) }, 'Exam style');
number('x=frac(1, 2)}. Give', () => particularSolution(ode(1, 8, 16), 3, -4)(0.5), { 1.489: () => 11 * Math.exp(-2) }, 'Exam style');

const questionFor = (check) => findIn(check.within, ...check.fragments);
const isDecimal = (question) => /decimal places/.test(readableText(question));
/** The fraction or decimal that a typed key stands for. */
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };
/** The numbers in a typed list such as "-5 or 3" or "3, -5", in the order written. */
const listNumbers = (text) => [...text.matchAll(/-?\d+(?:\.\d+)?(?:\/\d+)?/g)].map((found) => keyNumber(found[0]));
const sameList = (typedRoots, expected) => typedRoots.length === expected.length && [...typedRoots].sort((a, b) => a - b).every((value, index) => close(value, [...expected].sort((a, b) => a - b)[index], 1e-6));
/** Whether a wrong-answer message states the value it produces: the plain number, or its fraction written with frac(). */
function mentionsValue(message, valueText) {
  return listNumbers(valueText).every((value) => {
    const absolute = Math.abs(value);
    const candidates = [String(absolute), absolute.toFixed(3), String(Math.round(absolute * 1000) / 1000)];
    for (let denominator = 2; denominator <= 12; denominator += 1) if (close(absolute * denominator, Math.round(absolute * denominator), 1e-9)) candidates.push(`frac(${Math.round(absolute * denominator)}, ${denominator})`, `${Math.round(absolute * denominator)}/${denominator}`);
    return candidates.some((candidate) => new RegExp(`(^|[^\\d.])${candidate.replace(/[().]/g, '\\$&')}($|[^\\d])`).test(message));
  });
}

test('every typed question has an entry in the table of true answers, and every entry names a question', () => {
  const covered = new Map();
  for (const check of CHECKS) {
    const question = questionFor(check);
    assert.ok(question.type === undefined, `${check.fragments}: a typed question`);
    assert.ok(!covered.has(question), `${check.fragments}: the question is already covered by ${covered.get(question)}`);
    covered.set(question, check.fragments.join(' + '));
  }
  const missing = typed.filter((question) => !covered.has(question)).map((question) => readableText(question).slice(0, 70));
  assert.deepEqual(missing, [], 'typed questions with no recomputed answer');
});

test('every typed answer is the true value, the true roots or the true solution, recomputed from the equation, in each accepted form', () => {
  let numerical = 0;
  let rootQuestions = 0;
  let formulas = 0;
  for (const check of CHECKS) {
    const question = questionFor(check);
    const name = readableText(question).slice(0, 70);
    if (check.kind === 'number') {
      const truth = check.truth();
      assert.ok(Number.isFinite(truth), `${name}: a finite true value`);
      for (const key of question.keys) {
        const keyed = keyNumber(key);
        if (isDecimal(question)) {
          assert.equal(keyed, roundTo3(truth), `${name}: ${key} is the true value rounded to 3 decimal places`);
          assert.ok(Math.abs(Math.abs(truth * 1000 - Math.trunc(truth * 1000)) - 0.5) > 0.05, `${name}: ${truth} is near a rounding edge`);
        } else assert.ok(close(keyed, truth, 1e-4), `${name}: ${key} is ${keyed} but the value is ${truth}`); // 1e-4: some truths are found from central differences
      }
      numerical += 1;
    } else if (check.kind === 'roots') {
      const found = rootsOf(check.truth);
      assert.equal(found.kind, found.roots.length === 2 ? 'real' : 'repeated');
      for (const root of found.roots) assert.ok(close(check.truth.a * root * root + check.truth.b * root + check.truth.c, 0, 1e-9), `${name}: ${root} is a root`);
      for (const key of question.keys) {
        if (found.kind === 'repeated') assert.ok(close(keyNumber(key), found.roots[0], 1e-6), `${name}: ${key}`);
        else assert.ok(sameList(listNumbers(key), found.roots), `${name}: ${key} lists the two roots`);
      }
      // the six ways of writing the roots are all there: either order, with a comma, "or" or "and"
      if (found.kind === 'real') assert.ok(question.keys.length >= 4, `${name}: both orders are accepted`);
      rootQuestions += 1;
    } else {
      const { equation, start } = check.truth;
      for (const key of question.keys) {
        const solution = compile(key);
        assert.ok(solves(equation, solution), `${name}: ${key} satisfies the equation`);
        assert.ok(hasStart(solution, start.y0, start.v0), `${name}: ${key} has the starting values`);
      }
      formulas += 1;
    }
  }
  assert.ok(numerical >= 55 && rootQuestions >= 3 && formulas >= 5, `${numerical} numerical, ${rootQuestions} root and ${formulas} formula answers`);
});

test('every wrong answer is the number, the roots or the formula its named slip gives, none is also a right answer, and every message gives the value it produces', () => {
  let checked = 0;
  const messagesWithoutValue = [];
  for (const check of CHECKS) {
    const question = questionFor(check);
    const name = readableText(question).slice(0, 70);
    const written = question.wrongs.map((wrong) => wrong.values[0]);
    assert.deepEqual([...written].sort(), Object.keys(check.slips).sort(), `${name}: the wrong answers written on the page and the slips worked out here`);
    for (const wrong of question.wrongs) {
      assert.ok(wrong.message.length >= 40, `${name}: ${wrong.values[0]}: the message is too short`);
      for (const value of wrong.values) assert.ok(!matches(value, question.keys, question.mode), `${name}: ${value} is also a right answer`);
      const slip = check.slips[wrong.values[0]];
      if (check.kind === 'number') {
        const slipValue = slip();
        const keyed = keyNumber(wrong.values[0]);
        if (isDecimal(question) || (wrong.values[0].split('.')[1] ?? '').length >= 3) assert.equal(keyed, roundTo3(slipValue), `${name}: ${wrong.values[0]} is what the slip gives, ${slipValue}`);
        else assert.ok(close(keyed, slipValue, 1e-6), `${name}: ${wrong.values[0]} is ${keyed} but the slip gives ${slipValue}`);
        assert.ok(!close(keyed, check.truth(), 1e-6), `${name}: the slip ${wrong.values[0]} is the true value`);
        if (!mentionsValue(wrong.message, wrong.values[0])) messagesWithoutValue.push(`${name}: ${wrong.values[0]}`);
      } else if (check.kind === 'roots') {
        for (const value of wrong.values) assert.ok(sameList(listNumbers(value), slip), `${name}: ${value} is the roots the slip gives`);
        assert.ok(!sameList(slip, rootsOf(check.truth).roots), `${name}: the slip is the true roots`);
        if (!mentionsValue(wrong.message, wrong.values[0])) messagesWithoutValue.push(`${name}: ${wrong.values[0]}`);
      } else {
        for (const value of wrong.values) {
          const wrongFunction = compile(value);
          for (const x of [0.3, 0.9, 1.4]) assert.ok(close(wrongFunction(x), slip(x), 1e-9), `${name}: ${value} at x = ${x}`);
        }
        const { equation, start } = check.truth;
        const slipFunction = compile(wrong.values[0]);
        // a wrong solution fails the starting values (every slip here keeps the equation's own roots, so it still solves the equation)
        assert.ok(!hasStart(slipFunction, start.y0, start.v0), `${name}: ${wrong.values[0]} has the right starting values`);
        assert.ok(question.keys.every((key) => !close(compile(key)(0.7), slipFunction(0.7), 1e-6)), `${name}: ${wrong.values[0]} is the same function as a key`);
        void equation;
      }
      checked += 1;
    }
  }
  assert.deepEqual(messagesWithoutValue, [], 'wrong-answer messages that do not state the value or roots they produce');
  assert.ok(checked >= 75, `${checked} wrong answers checked`);
});

test('every accepted answer is accepted by the checker, in the mode the question names, and a typed example is never an answer', () => {
  const allKeys = new Set(typed.flatMap((question) => question.keys));
  for (const question of typed) {
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
    for (const found of question.text.matchAll(/<span class="typed">([^<]*)<\/span>/g)) {
      assert.ok(!matches(found[1], question.keys, question.mode), `${readableText(question)}: the example ${found[1]} is the answer`);
      assert.ok(!question.wrongs.some((wrong) => wrong.values.includes(found[1])), `${readableText(question)}: the example ${found[1]} is a listed wrong answer`);
      if (question.mode === 'exact') assert.ok(!allKeys.has(found[1]), `the example ${found[1]} is a key elsewhere`);
    }
  }
});

test('the formula questions accept each way of writing the same answer, and refuse the near misses', () => {
  const repeated = find('-4 frac(dy, dx)+4y=0}, with');
  for (const typedAnswer of ['(3+x)e^(2x)', 'e^(2x)(3+x)', '(x+3)e^(2x)', '(3+x)e^2x'.replace('e^2x', 'e^(2x)')]) assert.ok(matches(typedAnswer, repeated.keys, repeated.mode), typedAnswer);
  for (const typedAnswer of ['(3-x)e^(2x)', '(3+x)e^(-2x)', '3+xe^(2x)', '(3+x)e^2x', '(3+7x)e^(2x)']) assert.ok(!matches(typedAnswer, repeated.keys, repeated.mode), typedAnswer);
  const distinct = find('+frac(dy, dx)-2y=0}, with');
  for (const typedAnswer of ['4e^x+e^(-2x)', 'e^(-2x)+4e^x', '4e^(x)+e^(-2x)']) assert.ok(matches(typedAnswer, distinct.keys, distinct.mode), typedAnswer);
  for (const typedAnswer of ['e^x+4e^(-2x)', '4e^x+e^(2x)', '4e^x-e^(-2x)', '5e^x']) assert.ok(!matches(typedAnswer, distinct.keys, distinct.mode), typedAnswer);
  const oscillating = find('frac(d^2y, dx^2)+4y=0}, with');
  for (const typedAnswer of ['cos(2x)+3sin(2x)', '3sin(2x)+cos(2x)']) assert.ok(matches(typedAnswer, oscillating.keys, oscillating.mode), typedAnswer);
  for (const typedAnswer of ['cos(2x)+6sin(2x)', 'cos(2x)-3sin(2x)', 'cos(x)+3sin(x)', 'sin(2x)+3cos(2x)']) assert.ok(!matches(typedAnswer, oscillating.keys, oscillating.mode), typedAnswer);
  const decaying = find('+2 frac(dy, dx)+2y=0}, with');
  for (const typedAnswer of ['2e^(-x)cos(x)', '2cos(x)e^(-x)']) assert.ok(matches(typedAnswer, decaying.keys, decaying.mode), typedAnswer);
  for (const typedAnswer of ['e^(-x)cos(x)', '2e^(x)cos(x)', '2e^(-x)sin(x)', 'e^(-x)(2cos(x)-2sin(x))']) assert.ok(!matches(typedAnswer, decaying.keys, decaying.mode), typedAnswer);
  const exam = findIn('Exam style', 'Given that {m:y=1} and {m:frac(dy, dx)=6}');
  for (const typedAnswer of ['e^(2x)(cos(4x)+sin(4x))', '(sin(4x)+cos(4x))e^(2x)']) assert.ok(matches(typedAnswer, exam.keys, exam.mode), typedAnswer);
  for (const typedAnswer of ['e^(2x)(cos(4x)+6sin(4x))', 'e^(-2x)(cos(4x)+sin(4x))', 'e^(2x)(cos(2x)+sin(2x))']) assert.ok(!matches(typedAnswer, exam.keys, exam.mode), typedAnswer);
  // two roots: either order, any usual word between them, and never a different pair
  const pair = find('Solve {m:m^2+m-20=0}');
  for (const typedAnswer of ['-5 or 4', '4 or -5', '4, -5', '-5 and 4', '-5, 4']) assert.ok(matches(typedAnswer, pair.keys, pair.mode), typedAnswer);
  for (const typedAnswer of ['5 or -4', '-5', '-5 or 5', '4 or 4', '-5 or 4 or 1']) assert.ok(!matches(typedAnswer, pair.keys, pair.mode), typedAnswer);
});

// ---- multiple choice ----
test('the facts the multiple-choice questions rely on are true', () => {
  // lesson 1: the auxiliary equation of 3y'' - 2y' + 7y = 0 is 3m^2 - 2m + 7 (measured from e^(mx)), and an exponential is never zero
  const measured = (a, b, c, m) => (a * secondDerivative((x) => Math.exp(m * x), 0.4) + b * derivative((x) => Math.exp(m * x), 0.4) + c * Math.exp(m * 0.4)) / Math.exp(m * 0.4);
  for (const m of [-1.3, 0.7, 2.2]) {
    assert.ok(close(measured(3, -2, 7, m), 3 * m * m - 2 * m + 7, 1e-5));
    assert.ok(!close(measured(3, -2, 7, m), 3 * m * m + 2 * m + 7, 1e-3));
    assert.ok(!close(measured(3, -2, 7, m), 3 * m * m - 2 * m + 7 * m, 1e-3));
  }
  assert.ok([-40, 0, 40].every((x) => Math.exp(x) > 0) && !close(Math.exp(0.7), 1, 1e-3));
  const fourThree = ode(1, -4, 3);
  assert.ok(solves(fourThree, (x) => Math.exp(x)) && solves(fourThree, (x) => Math.exp(3 * x)));
  assert.ok(!solves(fourThree, (x) => Math.exp(-x)) && !solves(fourThree, (x) => Math.exp(-3 * x)) && !solves(fourThree, (x) => Math.exp(4 * x)));
  // lesson 2: (A + Bx)e^(-4x) solves y'' + 8y' + 16y = 0; A e^(-4x) + B e^(-4x) is a single constant times e^(-4x); e^(4x) does not solve it
  const eight = ode(1, 8, 16);
  for (const [constantA, constantB] of [[1.3, -0.7], [2, 5]]) assert.ok(solves(eight, (x) => (constantA + constantB * x) * Math.exp(-4 * x)));
  assert.ok(!solves(eight, (x) => (1 + 2 * x) * Math.exp(4 * x)));
  assert.ok([0.2, 0.9, 1.6].every((x) => close(1 * Math.exp(-4 * x) + 2 * Math.exp(-4 * x), 3 * Math.exp(-4 * x))));
  const fortyNine = ode(1, -14, 49);
  assert.ok(rootsOf(fortyNine).kind === 'repeated' && close(rootsOf(fortyNine).roots[0], 7) && solves(fortyNine, (x) => x * Math.exp(7 * x)) && solves(fortyNine, (x) => Math.exp(7 * x)));
  assert.ok(solves(fortyNine, (x) => 1.2 * Math.exp(7 * x) + 0.4 * Math.exp(7 * x)) && [0.2, 0.9].every((x) => close(1.2 * Math.exp(7 * x) + 0.4 * Math.exp(7 * x), 1.6 * Math.exp(7 * x))));
  assert.deepEqual([ode(1, 6, 9), ode(1, 6, 8), ode(1, 6, 10)].map(discriminantOf), [0, 4, -4]);
  // lesson 3: the general solution of y'' - 4y' + 8y = 0 has p = 2 and q = 2
  const eightComplex = ode(1, -4, 8);
  assert.ok(close(realPartOf(eightComplex), 2) && close(imaginaryPartOf(eightComplex), 2));
  assert.ok(solves(eightComplex, (x) => Math.exp(2 * x) * (1.4 * Math.cos(2 * x) - 0.6 * Math.sin(2 * x))));
  assert.ok(!solves(eightComplex, (x) => Math.exp(-2 * x) * Math.cos(2 * x)) && !solves(eightComplex, (x) => Math.exp(2 * x) * Math.cos(4 * x)));
  // the real and imaginary parts of e^((p + qi)x) are the two real solutions (p = -1, q = 2)
  const five = ode(1, 2, 5);
  const complexPart = (x) => ({ re: Math.exp(-x) * Math.cos(2 * x), im: Math.exp(-x) * Math.sin(2 * x) });
  assert.ok(solves(five, (x) => complexPart(x).re) && solves(five, (x) => complexPart(x).im));
  assert.ok(close(complexPart(0.6).re ** 2 + complexPart(0.6).im ** 2, Math.exp(-0.6) ** 2, 1e-9));
  assert.deepEqual([ode(1, 4, 5), ode(1, 4, 4), ode(1, 4, 3)].map(discriminantOf), [-4, 0, 4]);
  // lesson 4: y'(0) for (A + Bx)e^(mx) is B + mA (not B, not mB + A), and for e^(px)(A cos qx + B sin qx) it is pA + qB (not qB, not pB + qA)
  for (const [constantA, constantB, m] of [[2, 3, -1.5], [-1, 0.5, 0.7], [2, 3, 6]]) {
    const y = (x) => (constantA + constantB * x) * Math.exp(m * x);
    assert.ok(close(derivative(y, 0), constantB + m * constantA, 1e-6) && !close(derivative(y, 0), constantB, 1e-3) && !close(derivative(y, 0), m * constantB + constantA, 1e-3));
  }
  for (const [constantA, constantB, p, q] of [[2, 3, -1, 2], [1, -2, 0.5, 3], [2, 3, -2, 5]]) {
    const y = (x) => Math.exp(p * x) * (constantA * Math.cos(q * x) + constantB * Math.sin(q * x));
    assert.ok(close(derivative(y, 0), p * constantA + q * constantB, 1e-6) && !close(derivative(y, 0), q * constantB, 1e-3) && !close(derivative(y, 0), p * constantB + q * constantA, 1e-3));
  }
  // two starting values for two constants: with one value, a whole family of solutions remains
  const growth = ode(1, -3, 2);
  const [first, second] = basisOf(growth);
  assert.ok([0.5, 2].every((constantA) => { const constantB = 3 - constantA; return close(combine([first, second], [constantA, constantB])(0), 3, 1e-9); }));
  assert.ok(!close(combine([first, second], [0.5, 2.5])(1), combine([first, second], [2, 1])(1), 1e-3));
  // lesson 5: the first option (y'' - 4y' + 40y, roots 2 +/- 6i) grows, the second (+4y') shrinks, the third (y'' + 40y) stays level
  assert.ok(realPartOf(ode(1, -4, 40)) === 2 && imaginaryPartOf(ode(1, -4, 40)) === 6 && realPartOf(ode(1, 4, 40)) < 0 && realPartOf(ode(1, 0, 40)) === 0 && [ode(1, -4, 40), ode(1, 4, 40), ode(1, 0, 40)].every((eq) => discriminantOf(eq) < 0));
  assert.ok(realPartOf(ode(1, 6, 25)) === -3 && imaginaryPartOf(ode(1, 6, 25)) === 4 && Math.exp(-3 * 50) < 1e-30);
  // (A + Bx)e^(-x) is zero only where A + Bx = 0: one crossing for A = 1, B = -2 (at 1/2), none for x > 0 with A = 1, B = 2
  assert.ok(close(zeroBetween((x) => (1 - 2 * x) * Math.exp(-x), 0, 2), 0.5, 1e-9) && zerosOf((x) => (1 + 2 * x) * Math.exp(-x), 0.01, 20).length === 0);
  // flip it: e^x and e^(-x) solve y'' - y = 0 only; the other two options have other roots
  const flipEquations = [ode(1, 0, -1), ode(1, 0, 1), ode(1, -1, 0)];
  assert.deepEqual(flipEquations.map((eq) => solves(eq, (x) => Math.exp(x)) && solves(eq, (x) => Math.exp(-x))), [true, false, false]);
  assert.deepEqual(flipEquations.map((eq) => discriminantOf(eq)), [4, -4, 1]);
  assert.deepEqual([ode(1, 2, 1), ode(1, 2, 2), ode(1, 2, 0)].map(discriminantOf), [0, -4, 4]);
  // mixed review: y'' + 4y' + 9y = 0 oscillates with p = -2; y'' + 64y = 0 has cos 8x and sin 8x, and y'' - 64y and y'' + 8y do not
  assert.ok(discriminantOf(ode(1, 4, 9)) < 0 && realPartOf(ode(1, 4, 9)) === -2);
  assert.ok(solves(ode(1, 0, 64), (x) => Math.cos(8 * x)) && solves(ode(1, 0, 64), (x) => Math.sin(8 * x)));
  assert.ok(!solves(ode(1, 0, -64), (x) => Math.cos(8 * x)) && !solves(ode(1, 0, 8), (x) => Math.cos(8 * x)));
  // the equation y'' + 100y = 0 has roots +/- 10i and the solution cos 10x; "no real roots" does not mean "no solution"
  assert.ok(rootsOf(ode(1, 0, 100)).kind === 'complex' && solves(ode(1, 0, 100), (x) => Math.cos(10 * x)));
});

const FIRST_MATH = /\{m:([^{}]*)\}/;
test('the multiple-choice questions have one right option, first, and a plain reason for every other, with no maths shorthand in the reasons', () => {
  assert.ok(choices.length >= 22, `${choices.length} multiple-choice questions`);
  for (const question of choices) {
    const name = readableText(question).slice(0, 60);
    assert.equal(question.options.length, 3, `${name}: three options`);
    assert.equal(question.options.filter((option) => option.isCorrect).length, 1, `${name}: one right option`);
    assert.ok(question.options[0].isCorrect, `${name}: the right option is written first (the page shuffles them)`);
    for (const option of question.options.filter((candidate) => !candidate.isCorrect)) {
      assert.ok(option.why && option.why.length >= 40, `${name}: a reason`);
      assert.doesNotMatch(option.why, /[{}<>^_=]|\bx\^|\\/, `${name}: no maths shorthand or symbols in a reason`);
    }
    const options = question.options.map((option) => plain(option.html));
    assert.equal(new Set(options).size, options.length, `${name}: two options read the same`);
    const formulas = question.options.map((option) => FIRST_MATH.exec(option.html)?.[1].replace(/\s+/g, '')).filter(Boolean);
    assert.equal(new Set(formulas).size, formulas.length, `${name}: two options have the same maths`);
  }
});

// ---- spot the mistake ----
test('each spot-the-mistake claim is true: the wrong working fails a check, and the correction passes', () => {
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  for (const name of ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Faye']) assert.equal((spotSection.match(new RegExp(`<b>${name} says:</b>`, 'g')) ?? []).length, 1, name);
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
  // Ana: m^2 + m - 30 has the roots -6 and 5, not -5 and 6 (6 gives 12, -5 gives -10); the correct solution solves y'' + y' - 30y = 0
  const ana = ode(1, 1, -30);
  assert.ok(sameList(rootsOf(ana).roots, [-6, 5]) && 36 + 6 - 30 === 12 && 25 - 5 - 30 === -10 && discriminantOf(ana) === 121);
  assert.ok(solves(ana, (x) => 1.1 * Math.exp(5 * x) - 0.6 * Math.exp(-6 * x)) && !solves(ana, (x) => Math.exp(-5 * x)) && !solves(ana, (x) => Math.exp(6 * x)));
  // Ben: (m + 3)^2 is the one repeated root -3 and A e^(-3x) alone is a family with one constant; m = 3 gives 36; (A + Bx)e^(-3x) is the solution
  const ben = ode(1, 6, 9);
  assert.ok(rootsOf(ben).kind === 'repeated' && close(rootsOf(ben).roots[0], -3) && 9 + 18 + 9 === 36);
  assert.ok(solves(ben, (x) => (0.8 - 1.7 * x) * Math.exp(-3 * x)) && !solves(ben, (x) => Math.exp(3 * x)) && !solves(ben, (x) => x * Math.exp(3 * x)));
  // Cleo: the roots of y'' + 4y' + 29y = 0 are -2 +/- 5i, so p = -2 goes in the exponential and q = 5 in the angle; e^(5x)(cos 2x ...) fails
  const cleo = ode(1, 4, 29);
  assert.ok(close(realPartOf(cleo), -2) && close(imaginaryPartOf(cleo), 5) && discriminantOf(cleo) === -100);
  assert.ok(solves(cleo, (x) => Math.exp(-2 * x) * (0.7 * Math.cos(5 * x) - 1.9 * Math.sin(5 * x))) && !solves(cleo, (x) => Math.exp(5 * x) * Math.cos(2 * x)) && !solves(cleo, (x) => Math.exp(-2 * x) * Math.cos(10 * x)));
  // Dan: (A + Bx)e^(-x) with y(0) = 2, y'(0) = 5 has B = 7, not 5; the corrected y = (2 + 7x)e^(-x) has y'(0) = 5, and (2 + 5x)e^(-x) has y'(0) = 3
  const dan = (constantB) => (x) => (2 + constantB * x) * Math.exp(-x);
  assert.ok(close(constantsFor([(x) => Math.exp(-x), (x) => x * Math.exp(-x)], 2, 5)[1], 7) && close(derivative(dan(7), 0), 5, 1e-6) && close(derivative(dan(5), 0), 3, 1e-6));
  // Eve: y'' + 100y = 0 has the complex roots +/- 10i and the solution cos 10x; there is no real root, and there is a solution
  assert.ok(rootsOf(ode(1, 0, 100)).kind === 'complex' && close(imaginaryPartOf(ode(1, 0, 100)), 10) && solves(ode(1, 0, 100), (x) => 1.3 * Math.cos(10 * x) - 0.4 * Math.sin(10 * x)) && !solves(ode(1, 0, 100), (x) => Math.exp(10 * x)));
  // Faye: at x = 1 with A = B = 1, e + e^2 is 10.107 and 2e^3 is 40.171
  assert.equal(roundTo3(e + e ** 2), 10.107);
  assert.equal(roundTo3(2 * e ** 3), 40.171);
  assert.ok(!close(Math.exp(1.2) + Math.exp(2.4), 2 * Math.exp(3.6), 1e-3) && sameList(rootsOf(ode(1, -3, 2)).roots, [1, 2]));
});

// ---- the results the lessons state ----
test('the roots, solutions and values the lessons work out are right', () => {
  const accept = (eq, y) => assert.ok(solves(eq, y), `a solution of ${eq.a} y'' + ${eq.b} y' + ${eq.c} y`);
  // lesson 1: each worked example's roots and solutions
  const lessonOne = [
    [ode(1, -8, 15), [3, 5]],
    [ode(1, -5, 6), [2, 3]], [ode(1, 1, -6), [2, -3]], [ode(2, -1, -6), [2, -1.5]], [ode(1, 0, -9), [3, -3]], [ode(1, -3, 0), [0, 3]],
    [ode(1, 2, -4), [-1 + Math.sqrt(5), -1 - Math.sqrt(5)]], [ode(1, 3, -10), [2, -5]],
  ];
  for (const [eq, expectedRoots] of lessonOne) {
    assert.ok(sameList(rootsOf(eq).roots, expectedRoots), `${eq.a} ${eq.b} ${eq.c}`);
    for (const root of expectedRoots) accept(eq, (x) => Math.exp(root * x));
    accept(eq, (x) => 1.37 * Math.exp(expectedRoots[0] * x) - 0.8 * Math.exp(expectedRoots[1] * x));
  }
  assert.equal(roundTo3(-1 + Math.sqrt(5)), 1.236);
  assert.equal(roundTo3(-1 - Math.sqrt(5)), -3.236);
  assert.ok(close(derivative((x) => Math.exp(3 * x), 0.5), 3 * Math.exp(1.5)) && close(secondDerivative((x) => Math.exp(3 * x), 0.5), 9 * Math.exp(1.5), 1e-5) && 9 - 15 + 6 === 0);
  accept(ode(1, -3, 0), () => 2.7);
  // lesson 2: repeated roots, the product-rule derivatives, and the value of k that makes the root repeat
  for (const [eq, m] of [[ode(1, -6, 9), 3], [ode(1, 4, 4), -2], [ode(4, -4, 1), 0.5], [ode(1, -10, 25), 5]]) {
    assert.equal(rootsOf(eq).kind, 'repeated');
    assert.ok(close(rootsOf(eq).roots[0], m));
    accept(eq, (x) => Math.exp(m * x));
    accept(eq, (x) => x * Math.exp(m * x));
    accept(eq, (x) => (1.4 - 0.9 * x) * Math.exp(m * x));
  }
  assert.ok([0.4, 1.1].every((x) => close(derivative((t) => t * Math.exp(3 * t), x), (1 + 3 * x) * Math.exp(3 * x), 1e-6) && close(secondDerivative((t) => t * Math.exp(3 * t), x), (6 + 9 * x) * Math.exp(3 * x), 1e-5)));
  assert.ok([0.4, 1.1].every((x) => close(derivative((t) => t * Math.exp(0.7 * t), x), (1 + 0.7 * x) * Math.exp(0.7 * x), 1e-6) && close(secondDerivative((t) => t * Math.exp(0.7 * t), x), (2 * 0.7 + 0.7 ** 2 * x) * Math.exp(0.7 * x), 1e-5)));
  assert.deepEqual([6, -6].map((k) => discriminantOf(ode(1, k, 9))), [0, 0]);
  assert.ok(close(rootsOf(ode(1, 6, 9)).roots[0], -3) && close(rootsOf(ode(1, -6, 9)).roots[0], 3) && 100 - 4 * 25 === 0);
  // lesson 3: complex roots
  const complexExamples = [[ode(1, 2, 5), -1, 2, -16], [ode(1, 0, 9), 0, 3, -36], [ode(4, 8, 13), -1, 1.5, -144], [ode(1, -4, 13), 2, 3, -36], [ode(1, 6, 13), -3, 2, -16]];
  for (const [eq, p, q, expectedDiscriminant] of complexExamples) {
    assert.equal(discriminantOf(eq), expectedDiscriminant);
    assert.ok(close(realPartOf(eq), p) && close(imaginaryPartOf(eq), q));
    accept(eq, (x) => Math.exp(p * x) * Math.cos(q * x));
    accept(eq, (x) => Math.exp(p * x) * Math.sin(q * x));
    accept(eq, (x) => Math.exp(p * x) * (0.9 * Math.cos(q * x) - 1.6 * Math.sin(q * x)));
  }
  // the derivatives written out in the worked check of e^(-x) cos 2x
  const worked = (x) => Math.exp(-x) * Math.cos(2 * x);
  assert.ok([0.3, 1.1].every((x) => close(derivative(worked, x), -Math.exp(-x) * (Math.cos(2 * x) + 2 * Math.sin(2 * x)), 1e-6) && close(secondDerivative(worked, x), Math.exp(-x) * (-3 * Math.cos(2 * x) + 4 * Math.sin(2 * x)), 1e-5)));
  // lesson 4: the particular solutions found from the starting values
  const lessonFour = [
    [ode(1, -3, 2), 3, 5, (x) => Math.exp(x) + 2 * Math.exp(2 * x)],
    [ode(1, 4, 4), 2, -3, (x) => (2 + x) * Math.exp(-2 * x)],
    [ode(1, -2, 5), 3, 7, (x) => Math.exp(x) * (3 * Math.cos(2 * x) + 2 * Math.sin(2 * x))],
    [ode(1, 0, -4), 0, 4, (x) => Math.exp(2 * x) - Math.exp(-2 * x)],
    [ode(1, -6, 8), 5, 14, (x) => 3 * Math.exp(2 * x) + 2 * Math.exp(4 * x)],
  ];
  for (const [eq, y0, v0, solution] of lessonFour) {
    accept(eq, solution);
    assert.ok(hasStart(solution, y0, v0), `${y0}, ${v0}`);
    assert.ok(close(solution(0.9), particularSolution(eq, y0, v0)(0.9), 1e-6) && close(solution(0.9), solveFrom(eq, y0, v0, 0.9), 1e-6));
  }
  assert.equal(roundTo3(e + 2 * e ** 2), 17.496);
  assert.ok(close(derivative((x) => (1.3 + 0.8 * x) * Math.exp(4 * x), 0), 0.8 + 4 * 1.3, 1e-6));
  // lesson 5: shapes
  const lessonFive = ode(1, 3, 2);
  assert.ok(sameList(rootsOf(lessonFive).roots, [-1, -2]));
  accept(lessonFive, realRootsStaying);
  accept(lessonFive, realRootsCrossing);
  assert.ok(close(realRootsStaying(0), 2) && close(realRootsCrossing(0), 2) && zerosOf(realRootsStaying, 0, 30).length === 0);
  assert.ok(zerosOf(realRootsCrossing, 0, 30).length === 1 && close(zerosOf(realRootsCrossing, 0, 30)[0], Math.log(3), 1e-6) && roundTo3(Math.log(3)) === 1.099);
  const repeatedExample = ode(1, 4, 4);
  assert.ok(zerosOf(repeatedRootRising, 0.001, 30).length === 0 && zerosOf(repeatedRootCrossing, 0, 30).length === 1 && close(zerosOf(repeatedRootCrossing, 0, 30)[0], 1 / 3, 1e-6));
  accept(repeatedExample, repeatedRootRising);
  accept(repeatedExample, repeatedRootCrossing);
  assert.ok(close(-1 / 3, zeroBetween((x) => (1 + 3 * x) * Math.exp(-2 * x), -1, 0), 1e-6));
  const complexExample = ode(1, 2, 5);
  assert.ok(close((2 * Math.PI) / 2, Math.PI) && close(Math.PI / 2, zerosOf(complexRootsSolution, 0, 4)[1] - zerosOf(complexRootsSolution, 0, 4)[0], 1e-6) && roundTo3(Math.exp(-Math.PI)) === 0.043);
  assert.ok(close(complexRootsSolution(0.7 + Math.PI) / complexRootsSolution(0.7), Math.exp(-Math.PI), 1e-9));
  accept(ode(1, -2, 5), (x) => Math.exp(x) * Math.cos(2 * x));
  assert.ok(sameList(rootsOf(ode(1, -1, -6)).roots, [3, -2]) && Math.exp(3 * 8) > 1e10 && Math.exp(-2 * 8) < 1e-6);
  accept(ode(1, -1, -6), (x) => Math.exp(-2 * x));
  assert.ok(close(realPartOf(ode(1, -4, 29)), 2) && close(imaginaryPartOf(ode(1, -4, 29)), 5) && discriminantOf(ode(1, -4, 29)) === -100);
  // "if a, b and c are all positive every solution tends to 0": the roots' real parts are negative for sampled values
  for (const [a, b, c] of [[1, 5, 6], [2, 1, 3], [1, 2, 1], [3, 7, 2], [1, 0.1, 9]]) {
    const found = rootsOf(ode(a, b, c));
    assert.ok(found.kind === 'complex' ? found.realPart < 0 : found.roots.every((root) => root < 0), `${a} ${b} ${c}`);
  }
  // the proofs: e^(mx) gives (a m^2 + b m + c)e^(mx); x e^(mx) with b^2 = 4ac; e^(-x) sin 2x; a combination; the formula for p and q
  for (const [a, b, c, m] of [[2, 3, -1, 0.7], [1, -2, 5, -1.1]]) {
    const measuredResidual = a * secondDerivative((x) => Math.exp(m * x), 0.5) + b * derivative((x) => Math.exp(m * x), 0.5) + c * Math.exp(m * 0.5);
    assert.ok(close(measuredResidual, (a * m * m + b * m + c) * Math.exp(m * 0.5), 1e-5));
  }
  for (const [a, b, c] of [[1, 6, 9], [4, -12, 9], [9, 6, 1]]) {
    const m = -b / (2 * a);
    assert.equal(discriminantOf(ode(a, b, c)), 0);
    assert.ok(solves(ode(a, b, c), (x) => x * Math.exp(m * x)));
    for (const x of [0.3, 0.9]) {
      const y = (t) => t * Math.exp(m * t);
      assert.ok(close(derivative(y, x), (1 + m * x) * Math.exp(m * x), 1e-6) && close(secondDerivative(y, x), (2 * m + m * m * x) * Math.exp(m * x), 1e-5));
      assert.ok(close(a * (2 * m + m * m * x) + b * (1 + m * x) + c * x, x * (a * m * m + b * m + c) + (2 * a * m + b), 1e-9) && close(2 * a * m + b, 0, 1e-9));
    }
  }
  assert.ok(solves(ode(1, 1, -6), (x) => 1.3 * Math.exp(2 * x) - 0.7 * Math.exp(-3 * x)));
  const secondSolution = (x) => x * Math.exp(-2 * x); // y' = (1 - 2x)e^(-2x), y'' = (-4 + 4x)e^(-2x), and the bracket sums to 0
  assert.ok(solves(ode(1, 4, 4), secondSolution) && [0.4, 1.3].every((x) => close(derivative(secondSolution, x), (1 - 2 * x) * Math.exp(-2 * x), 1e-6) && close(secondDerivative(secondSolution, x), (-4 + 4 * x) * Math.exp(-2 * x), 1e-5) && close(-4 + 4 * x + 4 * (1 - 2 * x) + 4 * x, 0)));
  // the reasons in lesson 5: the bracket A cos qx + B sin qx is never larger in size than |A| + |B|, and its zeros are pi/q apart
  for (const [constantA, constantB, q] of [[2, -3, 4], [1, 0, 2], [-0.5, 1.5, 3]]) {
    const bracket = (x) => constantA * Math.cos(q * x) + constantB * Math.sin(q * x);
    for (let x = 0; x < 7; x += 0.05) assert.ok(Math.abs(bracket(x)) <= Math.abs(constantA) + Math.abs(constantB) + 1e-12);
    const crossings = zerosOf(bracket, 0.01, 5);
    assert.ok(crossings.length > 2 && crossings.slice(1).every((x, index) => close(x - crossings[index], Math.PI / q, 1e-6)));
  }
  const sine = (x) => Math.exp(-x) * Math.sin(2 * x);
  assert.ok(solves(ode(1, 2, 5), sine) && [0.4, 1.3].every((x) => close(derivative(sine, x), Math.exp(-x) * (2 * Math.cos(2 * x) - Math.sin(2 * x)), 1e-6) && close(secondDerivative(sine, x), Math.exp(-x) * (-4 * Math.cos(2 * x) - 3 * Math.sin(2 * x)), 1e-5)));
  assert.ok(solves(ode(1, 2, 5), (x) => 1.3 * Math.exp(-x) * Math.cos(2 * x) + 0.6 * Math.exp(-x) * Math.sin(2 * x)));
  for (const [a, b, c] of [[1, 1, 3], [2, 3, 5], [4, 4, 17]]) {
    const found = rootsOf(ode(a, b, c));
    assert.ok(close(found.realPart, -b / (2 * a)) && close(found.imaginaryPart, Math.sqrt(4 * a * c - b * b) / (2 * a)) && found.imaginaryPart > 0);
  }
  // flip it: the equations built from the roots
  for (const [eq, roots2] of [[ode(1, -3, -4), [4, -1]], [ode(1, -7, 6), [1, 6]]]) {
    assert.ok(sameList(rootsOf(eq).roots, roots2));
    for (const root of roots2) accept(eq, (x) => Math.exp(root * x));
  }
  accept(ode(1, -8, 16), (x) => (1.2 + 0.5 * x) * Math.exp(4 * x));
  accept(ode(1, 4, 13), (x) => Math.exp(-2 * x) * (0.8 * Math.cos(3 * x) + 1.7 * Math.sin(3 * x)));
  accept(ode(1, -3, 2), (x) => 1.1 * Math.exp(x) - 0.4 * Math.exp(2 * x));
  assert.deepEqual([[1, -3, -4], [1, -7, 6], [1, -8, 16], [1, 4, 13]].map(([, b, c]) => [-b, c]), [[3, -4], [7, 6], [8, 16], [-4, 13]]);
});

test('the exam solutions and the mixed-review values the page states are right', () => {
  // question 1: y'' - 2y' - 15y = 0, y(0) = 4, y'(0) = -8: A = 1/2, B = 7/2, y(1) = 74.381, y positive everywhere
  const questionOne = ode(1, -2, -15);
  const [constantA, constantB] = constantsFor(basisOf(questionOne), 4, -8);
  assert.ok(close(constantA, 0.5) && close(constantB, 3.5) && roundTo3(0.5 * e ** 5 + 3.5 * e ** -3) === 74.381 && roundTo3(3.5 * e ** 5 + 0.5 * e ** -3) === 519.471);
  assert.ok(zerosOf(particularSolution(questionOne, 4, -8), -10, 5).length === 0 && roundTo3(0.5 * e ** 5) === 74.207 && roundTo3(3.5 * e ** -3) === 0.174);
  // question 2: 9y'' - 6y' + y = 0, y(0) = 2, y'(0) = 2: B = 4/3; y crosses at -3/2; y' = (2 + 4x/9)e^(x/3) is positive for x >= 0
  const questionTwo = ode(9, -6, 1);
  const [twoA, twoB] = constantsFor(basisOf(questionTwo), 2, 2);
  assert.ok(close(twoA, 2) && close(twoB, 4 / 3) && close(rootsOf(questionTwo).roots[0], 1 / 3));
  const twoSolution = particularSolution(questionTwo, 2, 2);
  assert.ok(close(zeroBetween(twoSolution, -3, 0), -1.5, 1e-6) && [0, 0.5, 2, 5].every((x) => close(derivative(twoSolution, x), (2 + (4 / 9) * x) * Math.exp(x / 3), 1e-5) && derivative(twoSolution, x) > 0));
  // question 3: y'' - 4y' + 20y = 0, y(0) = 1, y'(0) = 6: roots 2 +/- 4i, A = B = 1, period pi/2, first positive zero 3pi/16
  const questionThree = ode(1, -4, 20);
  assert.ok(close(realPartOf(questionThree), 2) && close(imaginaryPartOf(questionThree), 4) && discriminantOf(questionThree) === -64);
  const [threeA, threeB] = constantsFor(basisOf(questionThree), 1, 6);
  assert.ok(close(threeA, 1) && close(threeB, 1) && roundTo3(Math.PI / 2) === 1.571);
  const threeSolution = particularSolution(questionThree, 1, 6);
  assert.ok(close(zerosOf(threeSolution, 0.001, 3)[0], (3 * Math.PI) / 16, 1e-6) && close(Math.tan((3 * Math.PI) / 4), -1, 1e-9));
  // question 4: y = (3 + 8x)e^(-4x) has y' = (-4 - 32x)e^(-4x), zero only at x = -1/8, where y = 2 sqrt(e)
  const fourSolution = particularSolution(ode(1, 8, 16), 3, -4);
  assert.ok([-0.5, 0, 0.7].every((x) => close(derivative(fourSolution, x), (-4 - 32 * x) * Math.exp(-4 * x), 1e-4)) && close(derivative(fourSolution, -1 / 8), 0, 1e-6) && close(fourSolution(-1 / 8), 2 * Math.sqrt(e), 1e-6));
  // mixed review: y'' - 2y' + y = 0 with (3, 2) is (3 - x)e^x; y'' + 4y' + 5y = 0 gives B = 7; y'' + 6y' + 5y = 0 gives e^(-x) - e^(-5x) with its peak at ln(5)/4
  assert.ok(close(particularSolution(ode(1, -2, 1), 3, 2)(2), Math.exp(2), 1e-6) && roundTo3(Math.exp(2)) === 7.389 && roundTo3(7 * Math.exp(2)) === 51.723);
  assert.ok(close(particularSolution(ode(1, 6, 5), 0, 4)(0.9), Math.exp(-0.9) - Math.exp(-4.5), 1e-6) && roundTo3(Math.log(5) / 4) === 0.402);
  assert.ok(close(particularSolution(ode(16, -8, 1), 4, -6)(0.2), (4 - 1.4) * Math.exp(0.05), 1e-6));
  assert.ok(close(particularSolution(ode(1, -1, -2), 0, 3)(Math.LN2), 3.5, 1e-6));
  assert.ok(close(particularSolution(ode(1, 2, 2), 2, -2)(0.8), 2 * Math.exp(-0.8) * Math.cos(0.8), 1e-6));
});

// ---- the figures ----
test('the figures are drawn from curves that satisfy their equations, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['second-order-homogeneous-complex-roots', 'second-order-homogeneous-crossings', 'second-order-homogeneous-growing', 'second-order-homogeneous-no-real-part', 'second-order-homogeneous-real-roots', 'second-order-homogeneous-repeated-root']);
  const real = ode(1, 3, 2);
  assert.ok(solves(real, realRootsStaying, [0.2, 1, 2.5, 3.8]) && solves(real, realRootsCrossing, [0.2, 1, 2.5, 3.8]));
  assert.ok(close(realRootsStaying(0), 2) && close(realRootsCrossing(0), 2) && close(realRootsCrossing(REAL_ROOTS_CROSSING_X), 0, 1e-9));
  const repeated = ode(1, 4, 4);
  assert.ok(solves(repeated, repeatedRootRising, [0.2, 1, 2.5, 3.8]) && solves(repeated, repeatedRootCrossing, [0.2, 1, 2.5, 3.8]) && close(repeatedRootRising(0), 1) && close(repeatedRootCrossing(REPEATED_ROOT_CROSSING_X), 0, 1e-9));
  const complex = ode(1, 2, 5);
  assert.ok(solves(complex, complexRootsSolution, [0.2, 1, 2.5, 4.4]) && close(complexRootsSolution(0), 1) && [0.3, 1.7, 3.9].every((x) => Math.abs(complexRootsSolution(x)) <= complexRootsEnvelope(x)));
  const crossings = ode(1, 0.8, 9.16);
  assert.ok(solves(crossings, crossingsSolution, [0.2, 1, 2.5, 3.3]) && CROSSING_XS.every((x) => Math.abs(crossingsSolution(x)) < 1e-9));
  assert.deepEqual(CROSSING_XS.map((x) => Math.round(x * 100) / 100), [1.05, 2.09]);
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52
  const pixels = (xmin, xmax, ymin, ymax) => ({
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
    graphX: (pixel) => xmin + ((pixel - 64) / (720 - 64 - 48)) * (xmax - xmin),
  });
  const curvePaths = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const descOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];
  const titleOf = (svg) => /<title[^>]*>([^<]*)<\/title>/.exec(svg)[1];
  /** Every sampled point of every drawn curve lies on one of the given functions, at the given picture scale. */
  const drawnFrom = (svg, scale, functions, expectedPaths) => {
    const paths = curvePaths(svg);
    assert.equal(paths.length, expectedPaths, 'the number of curves drawn');
    for (const path of paths) {
      const inside = path.points.filter(([, pixelY]) => pixelY > 44 && pixelY < 440 - 52);
      assert.ok(inside.length > 30, 'a smooth curve');
      assert.ok(functions.some((fn) => inside.filter((_, index) => index % 12 === 0).every(([pixelX, pixelY]) => Math.abs(pixelY - scale.y(fn(scale.graphX(pixelX)))) < 0.2)), `a curve of class ${path.className} is one of the solutions`);
    }
    return paths;
  };

  const first = FIGURES['second-order-homogeneous-real-roots']();
  assert.match(first, /role="img" aria-labelledby="second-order-homogeneous-real-roots-t second-order-homogeneous-real-roots-d"/);
  const firstScale = pixels(-0.5, 4, -1, 3);
  const firstPaths = drawnFrom(first, firstScale, [realRootsStaying, realRootsCrossing], 2);
  assert.deepEqual(firstPaths.map((path) => path.className).sort(), ['curve', 'curve-b']);
  const firstDots = dots(first);
  assert.equal(firstDots.length, 2);
  assert.ok(firstDots.some(([pixelX, pixelY]) => Math.abs(pixelX - firstScale.x(0)) < 0.01 && Math.abs(pixelY - firstScale.y(2)) < 0.01), 'the dot at (0, 2)');
  assert.ok(firstDots.some(([pixelX, pixelY]) => Math.abs(pixelX - firstScale.x(Math.log(3))) < 0.01 && Math.abs(pixelY - firstScale.y(0)) < 0.01), 'the dot at (1.10, 0)');
  for (const stated of ['solid curve, with A equal to 4 and B equal to minus 2', 'dot at 0, 2', 'crosses the x-axis once', 'stays above it']) assert.ok(descOf(first).includes(stated), stated);

  const second = FIGURES['second-order-homogeneous-repeated-root']();
  const secondScale = pixels(-0.5, 4, -1, 2);
  drawnFrom(second, secondScale, [repeatedRootRising, repeatedRootCrossing], 2);
  const secondDots = dots(second);
  assert.equal(secondDots.length, 2);
  assert.ok(secondDots.some(([pixelX, pixelY]) => Math.abs(pixelX - secondScale.x(1 / 3)) < 0.01 && Math.abs(pixelY - secondScale.y(0)) < 0.01), 'the dot at (0.33, 0)');
  for (const stated of ['A equal to 1 and B equal to 3', 'A equal to 1 and B equal to minus 3', 'dot at 0.33, 0', 'without crossing it']) assert.ok(descOf(second).includes(stated), stated);

  const third = FIGURES['second-order-homogeneous-complex-roots']();
  const thirdScale = pixels(-0.5, 5, -1.5, 1.5);
  const thirdPaths = drawnFrom(third, thirdScale, [complexRootsSolution, complexRootsEnvelope, (x) => -complexRootsEnvelope(x)], 3);
  assert.equal(thirdPaths.filter((path) => path.className === 'curve-c').length, 2, 'two dotted envelope curves');
  assert.equal(dots(third).length, 1);
  for (const stated of ['dotted curves', 'e to the minus x', 'oscillates up and down']) assert.ok(descOf(third).includes(stated), stated);

  // the question figure: the curve and its two dots, and nothing in the title or description gives the answer q = 3
  const fourth = FIGURES['second-order-homogeneous-crossings']();
  const fourthScale = pixels(-0.5, 3.5, -2.2, 2.2);
  drawnFrom(fourth, fourthScale, [crossingsSolution], 1);
  const fourthDots = dots(fourth);
  assert.equal(fourthDots.length, 2);
  CROSSING_XS.forEach((x, index) => assert.ok(Math.abs(fourthDots[index][0] - fourthScale.x(x)) < 0.01 && Math.abs(fourthDots[index][1] - fourthScale.y(0)) < 0.01, `the dot at x = ${x}`));
  const questionWords = `${titleOf(fourth)} ${descOf(fourth)}`;
  assert.match(questionWords, /1\.05/);
  assert.match(questionWords, /2\.09/);
  assert.doesNotMatch(questionWords, /\bq\b|period|frequency|\bthree\b|\bpi\b|equal to 3\b|equals 3\b/i, 'the question figure does not give the answer');

  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
  assert.ok(find('The graph shows part of a solution').block.includes('{fig:second-order-homogeneous-crossings}') && find('The graph shows part of a solution').block.includes('figure class="figure qfig"'), 'the question figure sits inside its question');
});

// ---- structure ----
// {m:e^1.5} is drawn as e^1 (the decimal part is lost), so a decimal power needs brackets: {m:e^(1.5)}
test('every decimal power is in brackets', () => {
  const unbracketed = [...SOURCE.matchAll(/\{md?:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => /\^-?\d+\.\d/.test(text));
  assert.deepEqual(unbracketed, []);
});

test('every question has hints and a worked solution', () => {
  const problems = [];
  for (const question of QUESTIONS) {
    const name = readableText(question).slice(0, 50);
    if (question.ladderSteps < 2) problems.push(`${name}: fewer than two hints`);
    if (!/<div class="solution">/.test(question.block)) problems.push(`${name}: no solution`);
  }
  assert.deepEqual(problems, []);
});

test('every typed question has a wrong-answer message for the common slips, and each message names a slip and gives a value', () => {
  const problems = [];
  for (const question of typed) {
    if (question.wrongs.length < 1) problems.push(`${readableText(question).slice(0, 60)}: no wrong-answer message`);
    for (const wrong of question.wrongs) if (!/\{m:/.test(wrong.html)) problems.push(`${readableText(question).slice(0, 50)}: ${wrong.values[0]}: no working in the message`);
  }
  assert.deepEqual(problems, []);
  assert.ok(typed.reduce((total, question) => total + question.wrongs.length, 0) >= 75);
});

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 85, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the solution back to the equation', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 16, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 60 && choices.length >= 22 && written.length >= 8, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table of recomputed answers');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
  const flipChecks = SOURCE.split('<h2>Check your knowledge: flip it</h2>')[1].split('</section>')[0];
  assert.ok((flipChecks.match(/<div class="q"/g) ?? []).length >= 7, 'a flip-it check set of seven or more');
  // each lesson's check set has typed and multiple-choice questions, at least nine each
  const sets = [...SOURCE.matchAll(/<h2>Check your knowledge: ((?:the auxiliary|a repeated|complex|A and B|the shape)[^<]*)<\/h2>([\s\S]*?)<\/section>/g)];
  assert.equal(sets.length, 5, 'a check set after each of the five lessons');
  for (const [, title, body] of sets) {
    assert.ok((body.match(/<div class="q"/g) ?? []).length >= 9, `${title}: a check set of nine or more`);
    assert.ok((body.match(/data-type="mc"/g) ?? []).length >= 2 && (body.match(/data-answers=/g) ?? []).length >= 5, `${title}: typed and multiple-choice questions`);
  }
});

test('the exam parts and the written proofs carry the right marks, and every mark scheme adds up', () => {
  const problems = [];
  for (const question of [...written, ...typed.filter((candidate) => candidate.marks !== undefined)]) {
    const scheme = /<ul class="markscheme">([\s\S]*?)<\/ul>/.exec(question.block)?.[1] ?? '';
    const marks = (scheme.match(/<b>[MAB]1<\/b>/g) ?? []).length;
    if (marks !== question.marks) problems.push(`${readableText(question).slice(0, 50)}: ${marks} marks in the scheme, ${question.marks} asked`);
    if (!question.text.includes(`[${question.marks} marks]`)) problems.push(`${readableText(question).slice(0, 50)}: the text does not say [${question.marks} marks]`);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const headings = [...examSection.matchAll(/<h3>Question (\d+) \((\d+) marks\)<\/h3>/g)];
  assert.ok(headings.length >= 4, `the owner asks for at least four multi-part exam questions (found ${headings.length})`);
  for (const [, , questionMarks] of headings) assert.ok(Number(questionMarks) >= 8, 'each exam question is worth at least 8 marks');
  for (const part of examSection.split(/(?=<h3>Question)/).slice(1)) {
    const heading = /<h3>Question (\d+) \((\d+) marks\)<\/h3>/.exec(part);
    assert.ok(heading, 'a question heading with its marks');
    const marks = [...part.matchAll(/data-marks="(\d+)"/g)].reduce((total, found) => total + Number(found[1]), 0);
    if (marks !== Number(heading[2])) problems.push(`Question ${heading[1]}: the parts total ${marks}, the heading says ${heading[2]}`);
  }
  assert.deepEqual(problems, []);
});

test('the page says which exam boards need it and what to do about calculators, links nowhere outside the site, and is plain ASCII', () => {
  assert.match(SOURCE, /Which exam boards need this\?<\/b> Further Maths specifications generally include/);
  assert.match(SOURCE, /check your own specification/);
  assert.match(SOURCE, /<b>Calculator or by hand\?<\/b>/);
  assert.deepEqual(SOURCE.match(/href="https?:/g) ?? [], []);
  assert.doesNotMatch(SOURCE, /data-say|<iframe|<script/);
  // eslint-disable-next-line no-control-regex
  assert.doesNotMatch(SOURCE, /[^\x00-\x7f]/, 'only ASCII characters; use entities');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*\{m:/g) ?? []).length, 0, 'no maths shorthand inside an attribute');
  assert.equal((SOURCE.match(/data-[a-z-]+="[^"]*[<>][^"]*"/g) ?? []).length, 0, 'no < or > inside an attribute');
});

test('the owner rules for wording: numerator and denominator, never the top or bottom of a fraction; inverse functions in the sin^-1 style', () => {
  const words = plain(SOURCE.replace(/\{m:[^{}]*\}/g, ' ').replace(/\{md:[^{}]*\}/g, ' '));
  assert.doesNotMatch(words, /\b(?:top|bottom|upstairs|downstairs)\b/i, 'say numerator and denominator');
  assert.match(words, /\bnumerator\b/);
  assert.match(words, /\bdenominator\b/);
  assert.doesNotMatch(SOURCE, /\barc(?:sin|cos|tan|sinh|cosh|tanh)\b|\bar(?:sinh|cosh|tanh)\b/, 'this topic has no inverse functions to name');
  assert.doesNotMatch(words, /\bI think\b|\bmy own\b/i, 'no first-person voice');
  assert.doesNotMatch(words, /\bsimply\b|\bobviously\b|\beasy\b|\bclearly\b/i, 'no false ease');
});

test('the maths shorthand follows the repo rules: an integral with no limits is int(), not-equal only where meant, no tautology, no long lines', () => {
  const shorthand = [...SOURCE.matchAll(/\{md?:([^{}]*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 900, `${shorthand.length} equations`);
  for (const text of shorthand) {
    assert.doesNotMatch(text, /\d!=/, `a factorial drawn as not-equal: ${text}`);
    assert.doesNotMatch(text, /\bint\((?![^()]*\))/, `an unbalanced int(: ${text}`);
    assert.doesNotMatch(text, /\bint\b/, `this page has no integral: ${text}`);
    // a statement of the form "X = X" proves nothing: both sides of an equals sign are the same text
    const sides = text.split('=');
    for (let index = 0; index + 1 < sides.length; index += 1) assert.notEqual(sides[index].trim(), sides[index + 1].trim(), `a tautology: ${text}`);
  }
  assert.deepEqual(shorthand.filter((text) => /!=/.test(text)), ['a!=0'], 'the one deliberate not-equal');
  const tooLong = shorthand.filter((text) => text.length > 110);
  assert.deepEqual(tooLong, [], 'the maths is split so it can wrap at 320px');
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['integrating-factor.html', 'complex-exponential-form.html', '../a-level/quadratics.html']);
  for (const page of ['further-pure/integrating-factor', 'further-pure/complex-exponential-form', 'a-level/quadratics']) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', `${page}.html`), 'utf8').length > 0);
});

test('the five lessons each have a Key idea, a worked example, a "Now you finish it" example and a check set, and the page covers what the task asks', () => {
  const numbers = [...SOURCE.matchAll(/<h2>(\d+)\.\s/g)].map((found) => found[1]);
  assert.deepEqual(numbers, ['1', '2', '3', '4', '5']);
  for (const chunk of SOURCE.split(/(?=<section[ >])/)) {
    const heading = /<h2>(\d+\.\s[\s\S]*?)<\/h2>/.exec(chunk)?.[1];
    if (!heading) continue;
    assert.match(chunk, /class="key"/, `${heading}: Key idea`);
    assert.match(chunk, /class="worked"/, `${heading}: worked example`);
    assert.match(chunk, /class="worked faded"/, `${heading}: faded example`);
  }
  assert.equal([...SOURCE.matchAll(/<h2>(\d+)\.[^<]*<\/h2>[\s\S]*?<h2>Check your knowledge: ([^<]*)<\/h2>/g)].length, 5, 'a check set after each lesson');
  const words = plain(SOURCE);
  for (const word of ['auxiliary equation', 'two different real roots', 'repeated root', 'complex roots', 'general solution', 'particular solution', 'initial conditions', 'product rule', 'discriminant', 'period', 'Euler', 'homogeneous', 'envelope', 'oscillat']) assert.ok(words.toLowerCase().includes(word.toLowerCase()), word);
  assert.ok(SOURCE.includes('(A+B x)e^(m x)') && SOURCE.includes('e^(p x)(A cos q x+B sin q x)') && SOURCE.includes('A e^(m_1 x)+B e^(m_2 x)'), 'the three forms of the general solution');
  assert.ok(SOURCE.includes('href="#s-1-the-auxiliary-equation-with-two-real-r"') && SOURCE.includes('<h2>1. The auxiliary equation with two real roots</h2>'), 'the skip link goes to the first lesson heading');
  assert.ok(SOURCE.includes('href="complex-exponential-form.html"') && /Euler&rsquo;s formula, \{m:e\^\(i theta\)=cos theta\+i sin theta\}/.test(SOURCE), 'the complex case links to Euler\'s formula and uses it');
  assert.ok(/<h3>Worked example: from the complex solution to the real ones<\/h3>/.test(SOURCE), 'a worked example of why complex roots give sines and cosines');
});

test('the page leaves out what the next topics teach: no particular integrals, and no damping or coupled systems', () => {
  const words = plain(SOURCE.replace(/\{md?:[^{}]*\}/g, ' '));
  assert.doesNotMatch(words, /particular integral|complementary function|coupled|resonance|forcing/i, 'the next topics teach these');
  assert.doesNotMatch(words, /critical damping|heavy damping|light damping/i, 'damping is a later topic');
});

test('the topic row, the search words and the figure file all name this topic, and exam-board claims stay general', () => {
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'second-order-homogeneous.mjs'), 'utf8');
  assert.match(extras, /auxiliary equation/);
  assert.doesNotMatch(extras, /[^\x00-\x7f]/); // eslint-disable-line no-control-regex
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('second-order-homogeneous', 'Second-order equations: the auxiliary equation', 'diffeq', 2, \['integrating-factor', 'complex-exponential-form', 'al:quadratics'\]/);
  assert.doesNotMatch(SOURCE, /\b(?:AQA|Edexcel|OCR|MEI)\b/, 'no named exam board: the claim stays general');
  const figures = readFileSync(join(ROOT, 'src', 'book', 'further', 'figures', 'second-order-homogeneous.mjs'), 'utf8');
  assert.doesNotMatch(figures, /[^\x00-\x7f]/); // eslint-disable-line no-control-regex
});

test('the growing and the steady swings are drawn from their solutions', () => {
  const read = (svg, xmin, xmax, ymin, ymax, width, height) => [...svg.matchAll(/<path class="curve" d="([^"]+)"/g)].flatMap((found) => [...found[1].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [
    xmin + ((Number(point[1]) - 20) / (width - 60)) * (xmax - xmin), ymax - ((Number(point[2]) - 48) / (height - 72)) * (ymax - ymin),
  ]));
  const growing = read(FIGURES['second-order-homogeneous-growing'](), -0.3, 3.6, -28, 28, 520, 500);
  const steady = read(FIGURES['second-order-homogeneous-no-real-part'](), -0.4, 4.6, -2, 2.2, 520, 420);
  assert.ok(growing.length > 50 && steady.length > 50);
  for (const [x, y] of growing) assert.ok(Math.abs(y - Math.exp(x) * Math.cos(2 * x)) < 0.3, `growing at x = ${x}`);
  for (const [x, y] of steady) assert.ok(Math.abs(y - Math.cos(3 * x)) < 0.05, `steady at x = ${x}`);
  for (const [id, title] of [['second-order-homogeneous-growing', 'a growing oscillation'], ['second-order-homogeneous-no-real-part', 'no real part']]) {
    assert.ok(SOURCE.indexOf(`<h3>Worked example: ${title}</h3>`) < SOURCE.indexOf(`{fig:${id}}`), `${id} follows its example`);
  }
});
