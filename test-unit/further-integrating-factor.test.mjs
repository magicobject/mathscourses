// Checks for the Further Pure "First-order linear equations" page (src/pages/courses/further-pure/integrating-factor.html)
// that a general test cannot make.
//
// Every typed answer is worked out again here, and never read from the page's own working:
//   - each equation is written in this file as a residual F(x, y, y') = 0, exactly as the question prints it, and put into
//     standard form y' + P y = Q by measuring F (so a Q that was not divided by the coefficient of y' is found out);
//   - a value of the solution is found by integrating the equation numerically (fourth-order Runge-Kutta) from the starting
//     value, never from the formula the page teaches;
//   - a constant such as c, a or b is found by making a claimed solution satisfy the equation, tested by a central difference;
//   - an integrating factor is checked by I'/I = P, and a general solution by substituting it back in for several values of c;
//   - each named slip (a constant added after dividing, a Q that was not divided, a lost sign) is written out here as its own
//     number or function, and must be what the wrong answer in the page says it is, and no wrong answer is also a right one.
// Every multiple-choice formula question has exactly one true option, no two options are the same, every claim in "Spot the
// mistake" is true, and the figures are drawn from curves that satisfy their equations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { matches } from '../public/js/book-answer.mjs';
import { FIGURES, familyCurve, FAMILY_CONSTANTS, infusionCurve, MARKED_TIME } from '../src/book/further/figures/integrating-factor.mjs';
import { withoutPushIt } from './support/further-push-it.mjs';

const ROOT = join(import.meta.dirname, '..');
const SOURCE = withoutPushIt(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'further-pure', 'integrating-factor.html'), 'utf8')); // the optional "Push it!" questions are checked in further-push-it.test.mjs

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
    keys: (read('data-answers') ?? '').split(';').map((entry) => entry.trim()).filter(Boolean),
    wrongs: [...(/<ul class="wrong">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li data-if="([^"]*)">([\s\S]*?)<\/li>/g)].flatMap((found) => decode(found[1]).split(';').map((value) => ({ value: value.trim(), message: plain(found[2]), html: found[2] })).filter((wrong) => wrong.value)),
    text: /<p class="qtext">([\s\S]*?)<\/p>/.exec(block)?.[1] ?? '',
    options: [...(/<ul class="options">([\s\S]*?)<\/ul>/.exec(block)?.[1] ?? '').matchAll(/<li( data-correct| data-why="([^"]*)")?>([\s\S]*?)<\/li>/g)].map((found) => ({ isCorrect: found[1] === ' data-correct', why: found[2], html: found[3] })),
    ladderSteps: (/<ol class="ladder">([\s\S]*?)<\/ol>/.exec(block)?.[1].match(/<li>/g) ?? []).length,
  };
});
const typed = QUESTIONS.filter((question) => question.type === undefined);
const choices = QUESTIONS.filter((question) => question.type === 'mc');
const written = QUESTIONS.filter((question) => question.type === 'show');

/** The question text as the tests read it: no tags, the typed example hidden, and the exam-part prefix "(a) [2 marks]" dropped. */
const readableText = (question) => plain(question.text.replace(/<span class="typed">[^<]*<\/span>/g, 'TYPED')).replace(/^(?:\([a-d]\) )?(?:\[\d+ marks?\] )?/, '');
const find = (...fragments) => {
  const hits = QUESTIONS.filter((question) => fragments.every((fragment) => readableText(question).includes(fragment)));
  assert.equal(hits.length, 1, `exactly one question contains ${fragments.join(' + ')} (found ${hits.length})`);
  return hits[0];
};

// ---- numerical tools: nothing here uses a formula from the page ----
const STEP = 1e-5;
const derivative = (fn, x) => (fn(x + STEP) - fn(x - STEP)) / (2 * STEP);
const close = (a, b, tolerance = 1e-7) => Math.abs(a - b) <= tolerance * (1 + Math.abs(a) + Math.abs(b));
const roundTo3 = (value) => Math.round(value * 1000) / 1000;
/** Simpson's rule with 2000 strips. */
function integrate(fn, from, to) {
  const strips = 2000;
  const width = (to - from) / strips;
  let total = fn(from) + fn(to);
  for (let index = 1; index < strips; index += 1) total += fn(from + index * width) * (index % 2 === 0 ? 2 : 4);
  return (total * width) / 3;
}
/**
 * An equation as printed, written as left side minus right side: residual(x, y, yPrime) is 0 when it holds. It is linear in y
 * and y', so its standard form y' + P y = Q is found by measuring it: a is the coefficient of y', b of y, and the rest is Q.
 */
function standardForm(residual) {
  return {
    coefficient: (x) => residual(x, 0, 1) - residual(x, 0, 0),
    P: (x) => (residual(x, 1, 0) - residual(x, 0, 0)) / (residual(x, 0, 1) - residual(x, 0, 0)),
    Q: (x) => -residual(x, 0, 0) / (residual(x, 0, 1) - residual(x, 0, 0)),
    residual,
  };
}
/** y(to) for y' = Q - P y from y(from) = start, by fourth-order Runge-Kutta in 4000 steps. */
function solveFrom(equation, from, start, to) {
  const slope = (x, y) => equation.Q(x) - equation.P(x) * y;
  const steps = 4000;
  const width = (to - from) / steps;
  let x = from;
  let y = start;
  for (let index = 0; index < steps; index += 1) {
    const k1 = slope(x, y);
    const k2 = slope(x + width / 2, y + (width * k1) / 2);
    const k3 = slope(x + width / 2, y + (width * k2) / 2);
    const k4 = slope(x + width, y + width * k3);
    y += (width * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    x += width;
  }
  return y;
}
/** The solution through (from, start) as a function, so a time or a stationary point can be searched for. */
const solutionFrom = (equation, from, start) => (x) => (x === from ? start : solveFrom(equation, from, start, x));
/** The x in [low, high] where a function that crosses the level once takes it, by halving the interval. */
function crossing(fn, level, low, high) {
  let from = low;
  let to = high;
  const rising = fn(high) > fn(low);
  for (let round = 0; round < 80; round += 1) { const middle = (from + to) / 2; if ((fn(middle) < level) === rising) from = middle; else to = middle; }
  return (from + to) / 2;
}
/** How far a claimed solution y(x) is from satisfying the equation at x, by a central difference. */
const missBy = (equation, y, x) => derivative(y, x) + equation.P(x) * y(x) - equation.Q(x);
const solves = (equation, y, points) => points.every((x) => Math.abs(missBy(equation, y, x)) < 1e-5 * (1 + Math.abs(y(x))));
/** The value of a parameter that makes a claimed solution y(x, parameter) satisfy the equation (it enters in a straight line). */
function parameterThatSolves(equation, makeSolution) {
  const miss = (parameter) => missBy(equation, (x) => makeSolution(x, parameter), 0.7);
  const parameter = -miss(0) / (miss(1) - miss(0));
  assert.ok(solves(equation, (x) => makeSolution(x, parameter), [0.5, 1.1, 1.9, 2.6]), 'the solution found satisfies the equation at other points');
  return parameter;
}
/** The constant c that makes y(x0) = y0 in a general solution that is a straight line in c. */
const constantThatFits = (makeSolution, x0, y0) => (y0 - makeSolution(x0, 0)) / (makeSolution(x0, 1) - makeSolution(x0, 0));
/** The integrating factor exp(integral of P from `start`), so it is 1 at `start`. */
const factorOf = (equation, start) => (x) => Math.exp(integrate(equation.P, start, x));

// ---- a small calculator for typed answers: numbers, x, c, e, ln, sqrt, abs, + - * / ^ and implied multiplication ----
const NAMES = ['sqrt', 'ln', 'abs'];
const FUNCTIONS = { sqrt: Math.sqrt, ln: Math.log, abs: Math.abs };
const CONSTANT_LETTERS = ['c', 'C', 'A'];
const LETTERS = ['x', ...CONSTANT_LETTERS];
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
        const name = NAMES.find((candidate) => remaining.startsWith(candidate));
        if (name) { tokens.push({ kind: 'name', value: name }); remaining = remaining.slice(name.length); } else if (remaining[0] === 'e' || LETTERS.includes(remaining[0])) { tokens.push({ kind: 'name', value: remaining[0] }); remaining = remaining.slice(1); } else throw new Error(`unreadable "${remaining}" in ${source}`);
      }
      at += word[0].length;
      continue;
    }
    if ('+-*/^(),'.includes(rest[0])) { tokens.push({ kind: 'symbol', value: rest[0] }); at += 1; continue; }
    throw new Error(`unreadable "${rest.slice(0, 6)}" in ${source}`);
  }
  return tokens;
}
/** Turns a typed answer into a function (x, c) => number. */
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
    return (vars) => rest.reduce((total, [sign, part]) => (sign === '+' ? total + part(vars) : total - part(vars)), first(vars));
  }
  function term() {
    const first = unary();
    const rest = [];
    for (;;) {
      if (isSymbol('*')) { position += 1; rest.push(['*', unary()]); } else if (isSymbol('/')) { position += 1; rest.push(['/', unary()]); } else if (startsAtom()) rest.push(['*', unary()]);
      else break;
    }
    return (vars) => rest.reduce((total, [sign, part]) => (sign === '*' ? total * part(vars) : total / part(vars)), first(vars));
  }
  function unary() {
    if (isSymbol('-')) { position += 1; const inner = unary(); return (vars) => -inner(vars); }
    const base = atom();
    if (!isSymbol('^')) return base;
    position += 1;
    const exponent = exponentAtom();
    return (vars) => base(vars) ** exponent(vars);
  }
  function exponentAtom() {
    if (isSymbol('-')) { position += 1; const inner = exponentAtom(); return (vars) => -inner(vars); }
    return atom();
  }
  function atom() {
    const token = tokens[position];
    position += 1;
    assert.ok(token, `the expression ends too soon: ${source}`);
    if (token.kind === 'number') return () => token.value;
    if (token.kind === 'symbol' && token.value === '(') { const inner = expression(); expectSymbol(')'); return inner; }
    assert.equal(token.kind, 'name', `unexpected "${token.value}" in ${source}`);
    if (token.value === 'x') return (vars) => vars.x;
    if (CONSTANT_LETTERS.includes(token.value)) return (vars) => vars.c;
    if (token.value === 'e') return () => Math.E;
    const apply = FUNCTIONS[token.value];
    assert.ok(apply, `unknown function ${token.value} in ${source}`);
    expectSymbol('(');
    const argument = expression();
    expectSymbol(')');
    return (vars) => apply(argument(vars));
  }
  const whole = expression();
  assert.equal(position, tokens.length, `unread tokens in ${source}`);
  return whole;
}
const asFunction = (source, constant = 1.37) => { const compiled = compile(source); return (x) => compiled({ x, c: constant }); };
const asFunctionOfXAndC = (source) => { const compiled = compile(source); return (x, c) => compiled({ x, c }); };
const POINTS = [0.6, 0.9, 1.3, 1.8, 2.4];
const CONSTANTS = [1.37, -2.1, 0.4];

// ---- the equations, as printed ----
const e = Math.E;
const EQUATIONS = {
  sevenMinusThreeY: standardForm((x, y, yp) => yp - (7 - 3 * y)),
  minusFourY: standardForm((x, y, yp) => yp - 4 * y - Math.exp(x)),
  sevenOverX: standardForm((x, y, yp) => yp + (7 / x) * y - x),
  minusTwoOverX: standardForm((x, y, yp) => yp - (2 * y) / x - x * x),
  twoYPrime: standardForm((x, y, yp) => 2 * yp + 6 * y - Math.exp(-2 * x)),
  sixY: standardForm((x, y, yp) => yp + 6 * y - x),
  twoYExpX: standardForm((x, y, yp) => yp + 2 * y - Math.exp(x)),
  twoYX: standardForm((x, y, yp) => yp + 2 * y - x),
  fiveYFifteen: standardForm((x, y, yp) => yp + 5 * y - 15),
  twoOverXX: standardForm((x, y, yp) => yp + (2 / x) * y - x),
  yPlusExpMinusTwo: standardForm((x, y, yp) => yp + y - Math.exp(-2 * x)),
  fourYEight: standardForm((x, y, yp) => yp + 4 * y - 8),
  yPlusTwoX: standardForm((x, y, yp) => yp + y - 2 * x),
  fourOverXXCubed: standardForm((x, y, yp) => yp + (4 / x) * y - x ** 3),
  fiveYTen: standardForm((x, y, yp) => yp + 5 * y - 10),
  threeYExpX: standardForm((x, y, yp) => yp + 3 * y - Math.exp(x)),
  xTimesTwoY: standardForm((x, y, yp) => x * yp + 2 * y - 8 * x * x),
  fourYPrime: standardForm((x, y, yp) => 4 * yp + 8 * y - 20 * Math.exp(x)),
  xMinusTwoY: standardForm((x, y, yp) => x * yp - 2 * y - x ** 4),
  minusTwoXY: standardForm((x, y, yp) => yp - 2 * x * y - 4 * x),
  sixMinusThreeYOverX: standardForm((x, y, yp) => yp - (6 - (3 * y) / x)),
  infusionHalf: standardForm((x, y, yp) => yp + 0.5 * y - 4),
  soup: standardForm((t, y, yp) => yp - -0.05 * (y - 20)),
  tank: standardForm((t, y, yp) => yp + y / (200 + t) - 5),
  xTwoSix: standardForm((x, y, yp) => x * yp + 2 * y - 6 * x),
  expDecayTwo: standardForm((x, y, yp) => yp + y - 2 * Math.exp(-x)),
  xMinusThree: standardForm((x, y, yp) => x * yp - 3 * y - x * x),
  threeYNineX: standardForm((x, y, yp) => yp + 3 * y - 9 * x),
  cooling: standardForm((t, y, yp) => yp - -0.1 * (y - 15)),
  twoXY: standardForm((x, y, yp) => yp + 2 * x * y - 4 * x),
  xFourY: standardForm((x, y, yp) => x * yp + 4 * y - 8 * x),
  oneOverXTwo: standardForm((x, y, yp) => yp - y / x - 2 * x * x),
  examOne: standardForm((x, y, yp) => x * yp + 8 * y - 20 * x * x),
  infusionFour: standardForm((t, y, yp) => yp + 0.4 * y - 10),
  examThree: standardForm((x, y, yp) => yp + 2 * y - 3 * Math.exp(-2 * x)),
  examFour: standardForm((x, y, yp) => x * yp + y - Math.log(x)),
};

// ---- the table: every typed question, its true answer, and every named slip ----
// number(fragments, truth, { wrongKey: slip }): a numerical answer. For a decimal question the truth is rounded to 3 decimal places.
// formula(fragments, kind, equation, slips): a formula answer, checked against the equation (never against a formula from the page).
const CHECKS = [];
const number = (fragments, truth, slips = {}) => CHECKS.push({ fragments: [].concat(fragments), truth, slips, kind: 'number' });
/** kind 'solution': a general solution in x and c. 'factor': an integrating factor. 'coefficient': Q(x) or P(x). 'plain': any function of x. */
const formula = (fragments, kind, truth, slips = {}) => CHECKS.push({ fragments: [].concat(fragments), truth, slips, kind });

// warm-up and recap
number('{m:y=(x+3) e^(2x)}. Find', () => derivative((x) => (x + 3) * Math.exp(2 * x), 0), { 1: () => derivative((x) => x + 3, 0) * Math.exp(0), 6: () => (0 + 3) * derivative((x) => Math.exp(2 * x), 0) });
formula('Simplify {m:e^(2 ln x)}', 'plain', () => (x) => Math.exp(2 * Math.log(x)), { '2x': () => (x) => 2 * x, x: () => (x) => x });
number('Work out {m:int(1, e) frac(2, x) dx}', () => integrate((x) => 2 / x, 1, e), { 1: () => integrate((x) => 1 / x, 1, e) });
number('{m:frac(dy, dx)=2y} and {m:y=3} when', () => solveFrom(standardForm((x, y, yp) => yp - 2 * y), 0, 3, Math.LN2), { 6: () => 3 * Math.exp(Math.log(2)) });
number('work out {m:int(0, 1) x e^(-x) dx}', () => integrate((x) => x * Math.exp(-x), 0, 1), { '-0.264': () => integrate((x) => -x * Math.exp(-x), 0, 1) });
number('Find {m:frac(d, dx)(e^(x^2))}', () => derivative((x) => Math.exp(x * x), 1), { 2.718: () => Math.exp(1) });
// lesson 1
number('{m:frac(dy, dx)=7-3y}', () => EQUATIONS.sevenMinusThreeY.P(0.5), { '-3': () => -3 });
number('{m:frac(dy, dx)-4y=e^x}. The integrating factor is', () => Math.log(factorOf(EQUATIONS.minusFourY, 0)(1)), { 4: () => 4 });
number('The integrating factor is {m:x^n}', () => Math.log(factorOf(EQUATIONS.sevenOverX, 1)(2)) / Math.log(2), { '1/7': () => 1 / 7 });
number('Find its value when {m:x=4}', () => factorOf(EQUATIONS.minusTwoOverX, 1)(4), { 16: () => 4 ** 2 });
number('{m:2 frac(dy, dx)+6y=e^(-2x)}', () => EQUATIONS.twoYPrime.P(0.5), { 6: () => 6 });
formula('Find the integrating factor of {m:frac(dy, dx)+6y=x}', 'factor', () => EQUATIONS.sixY, { 'e^6': () => () => Math.exp(6), 'e^(6x+c)': () => (x, c) => Math.exp(6 * x + c) });
// lesson 2
number('Multiplying by {m:e^(2x)} gives', () => parameterThatSolves(EQUATIONS.twoYExpX, (x, a) => a * Math.exp(x)), { 3: () => 3, 1: () => 1 });
number('{m:frac(dy, dx)+2y=x}. The general solution is', () => parameterThatSolves(EQUATIONS.twoYX, (x, b) => 0.5 * x + b), { '1/4': () => 1 / 4, 0: () => 0 });
formula('general solution of {m:frac(dy, dx)+5y=15}', 'solution', () => EQUATIONS.fiveYFifteen, { '3+c': () => (x, c) => 3 + c, '3+ce^(5x)': () => (x, c) => 3 + c * Math.exp(5 * x) });
number('the right-hand side is {m:x^n}', () => Math.log(factorOf(EQUATIONS.twoOverXX, 1)(2) * EQUATIONS.twoOverXX.Q(2)) / Math.log(2), { 1: () => 1, 4: () => 4 });
number('{m:frac(d, dx)(e^(-2x) y)=4e^x}', () => integrate((t) => 4 * Math.exp(t), -30, Math.LN2) * Math.exp(2 * Math.LN2), { 8: () => integrate((t) => 4 * Math.exp(t), -30, Math.LN2), 2: () => integrate((t) => 4 * Math.exp(t), -30, Math.LN2) * Math.exp(-2 * Math.LN2) });
formula('general solution of {m:frac(dy, dx)+y=e^(-2x)}', 'solution', () => EQUATIONS.yPlusExpMinusTwo, { 'e^(-2x)+ce^(-x)': () => (x, c) => Math.exp(-2 * x) + c * Math.exp(-x), '-e^(-2x)+c': () => (x, c) => -Math.exp(-2 * x) + c });
// lesson 3
number('{m:frac(dy, dx)+4y=8}, and {m:y=7}', () => constantThatFits((x, c) => 2 + c * Math.exp(-4 * x), 0, 7), { 9: () => 7 + 2, 7: () => 7 });
number('{m:frac(dy, dx)+y=2x}, and {m:y=1}', () => solveFrom(EQUATIONS.yPlusTwoX, 0, 1, 1), { '-0.368': () => 2 * 1 - 2 + -1 * Math.exp(-1) });
number('with {m:y=1} when {m:x=1}. The general solution is {m:y=frac(x^4, 8)', () => solveFrom(EQUATIONS.fourOverXXCubed, 1, 1, 2), { '23/8': () => 2 + (1 - 1 / 8), '265/128': () => 2 + (1 + 1 / 8) / 16 });
number('{m:frac(dy, dx)+5y=10}. As', () => solveFrom(EQUATIONS.fiveYTen, 0, 7, 30), { 10: () => 10, 0: () => 0 });
number('{m:frac(dy, dx)+3y=e^x}, and {m:y=2}', () => constantThatFits((x, c) => 0.25 * Math.exp(x) + c * Math.exp(-3 * x), 0, 2), { '9/4': () => 2 + 0.25, 2: () => 2 });
// lesson 4
formula('Dividing by {m:x} gives', 'coefficient', () => (x) => EQUATIONS.xTimesTwoY.Q(x), { '8x^2': () => (x) => 8 * x * x, '8x^3': () => (x) => 8 * x ** 3 });
number('{m:4 frac(dy, dx)+8y=20e^x}', () => EQUATIONS.fourYPrime.Q(1) / Math.exp(1), { 20: () => 20 });
formula('general solution of {m:x frac(dy, dx)-2y=x^4}', 'solution', () => EQUATIONS.xMinusTwoY, { 'x^4/2+c': () => (x, c) => x ** 4 / 2 + c, 'x^5/3+cx^2': () => (x, c) => x ** 5 / 3 + c * x * x });
number('{m:frac(dy, dx)-2x y=4x}, and', () => solveFrom(EQUATIONS.minusTwoXY, 0, 5, 1), { 6.155: () => -2 + 3 * e, 11.591: () => -2 + 5 * e });
number('{m:frac(dy, dx)=6-frac(3y, x)}', () => parameterThatSolves(EQUATIONS.sixMinusThreeYOverX, (x, a) => a * x), { 6: () => 6, '-3': () => -3 });
// lesson 5
number('{m:frac(dm, dt)+0.5m=4}, with', () => solveFrom(EQUATIONS.infusionHalf, 0, 0, 40), { 4: () => 4, 2: () => 4 * 0.5 });
number('Find {m:m} when {m:t=2}', () => solveFrom(EQUATIONS.infusionHalf, 0, 0, 2), { 2.943: () => 8 * Math.exp(-1), 7.632: () => 8 - Math.exp(-1) });
number('find the time {m:t} at which {m:m=6}', () => crossing(solutionFrom(EQUATIONS.infusionHalf, 0, 0), 6, 0.1, 20), { 1.386: () => Math.log(4) });
number('A bowl of soup', () => solveFrom(EQUATIONS.soup, 0, 80, 10), { 68.522: () => 20 + 80 * Math.exp(-0.5) });
number('In a tank', () => solveFrom(EQUATIONS.tank, 0, 0, 200), { 500: () => 2.5 * 400 - 500 });
// flip it
number('satisfies {m:frac(dy, dx)+4y=b}', () => { const y = (x, c) => c * Math.exp(-4 * x) + 3; const k = (c, x) => derivative((t) => y(t, c), x) + 4 * y(x, c); assert.ok(close(k(1.37, 0.4), k(-2, 1.1), 1e-6)); return k(1.37, 0.4); }, { 3: () => 3, '-12': () => -12 });
number('The integrating factor of the equation is {m:e^(n x)}', () => { const homogeneous = (x) => Math.exp(-7 * x); return -(Math.log(homogeneous(1)) - Math.log(homogeneous(0))); }, { '-7': () => -7 });
number('{m:e^(5x) frac(dy, dx)+b e^(5x) y=', () => { const y = Math.sin; const x = 0.7; return (derivative((t) => Math.exp(5 * t) * y(t), x) - Math.exp(5 * x) * Math.cos(x)) / (Math.exp(5 * x) * y(x)); }, { 1: () => 1 });
number('{m:x^4 frac(dy, dx)+4x^3 y=', () => { const x = 1.3; const wanted = x ** 4 * Math.cos(x) + 4 * x ** 3 * Math.sin(x); return [1, 2, 3, 4, 5, 6].find((power) => close(derivative((t) => t ** power * Math.sin(t), x), wanted, 1e-6)); }, { 3: () => 3 });
formula('The integrating factor of {m:frac(dy, dx)+P y=Q} is {m:frac(1, x^4)}', 'coefficient', () => (x) => derivative((s) => s ** -4, x) / x ** -4, { '-4/x^5': () => (x) => -4 / x ** 5, '-4ln(x)': () => (x) => -4 * Math.log(x), '4/x': () => (x) => 4 / x });
// mixed review
number('{m:x frac(dy, dx)+2y=6x} for {m:x>0}, with', () => solveFrom(EQUATIONS.xTwoSix, 1, 3, 2), { 5: () => 4 + 1, '19/4': () => 4 + 3 / 4 });
number('{m:frac(dy, dx)+y=2e^(-x)}, and', () => solveFrom(EQUATIONS.expDecayTwo, 0, 3, 1), { 3.104: () => 2 + 3 * Math.exp(-1) });
formula('Find the integrating factor of {m:x frac(dy, dx)-3y=x^2}', 'factor', () => EQUATIONS.xMinusThree, { 'x^3': () => (x) => x ** 3, 'e^(-3x)': () => (x) => Math.exp(-3 * x) });
number('The general solution is {m:y=3x+b+c e^(-3x)}', () => parameterThatSolves(EQUATIONS.threeYNineX, (x, b) => 3 * x + b), { 1: () => 1, '-3': () => -3 });
number('A drink at 80', () => crossing(solutionFrom(EQUATIONS.cooling, 0, 80), 40, 0, 60), { 4.855: () => 10 * Math.log(65 / 40) });
number('{m:frac(dy, dx)+2x y=4x}, and', () => solveFrom(EQUATIONS.twoXY, 0, 4, 1), { 4: () => 2 + 2 });
number('{m:x frac(dy, dx)+4y=8x} for', () => parameterThatSolves(EQUATIONS.xFourY, (x, a) => a * x), { 8: () => 8, 2: () => 8 / 4 });
number('{m:frac(dy, dx)-frac(1, x) y=2x^2} for', () => solveFrom(EQUATIONS.oneOverXTwo, 1, 4, 2), { 11: () => 8 + 3, '23/4': () => 4 + (4 - 1 / 2) / 2 });
// exam style
formula('Write it as {m:frac(dy, dx)+frac(8, x) y=Q}', 'coefficient', () => (x) => EQUATIONS.examOne.Q(x), { '20x^2': () => (x) => 20 * x * x });
formula('Find the general solution. Type it like', 'solution', () => EQUATIONS.examOne, { '2x^2+c': () => (x, c) => 2 * x * x + c });
number('{m:y=258} when {m:x=1}. Find {m:y} when {m:x=2}', () => solveFrom(EQUATIONS.examOne, 1, 258, 2), { 264: () => 8 + 256 });
number('Find {m:m} when {m:t=5}', () => solveFrom(EQUATIONS.infusionFour, 0, 0, 5), { 3.383: () => 25 * Math.exp(-2) });
number('Find the time at which the concentration reaches 10', () => crossing(solutionFrom(EQUATIONS.infusionFour, 0, 0), 10, 0.1, 20), { 0.511: () => Math.log(5 / 3) });
number('Find the value that {m:m} approaches', () => solveFrom(EQUATIONS.infusionFour, 0, 0, 60), { 10: () => 10 });
formula('{m:frac(dy, dx)+2y=3e^(-2x)}. Find the integrating factor', 'factor', () => EQUATIONS.examThree, { 'e^(-2x)': () => (x) => Math.exp(-2 * x) });
number('{m:y=1} when {m:x=0}. Find {m:y} when {m:x=1}', () => solveFrom(EQUATIONS.examThree, 0, 1, 1), { 1.406: () => 3 * Math.exp(-2) + 1 });
number('has a stationary point', () => crossing((x) => EQUATIONS.examThree.Q(x) - EQUATIONS.examThree.P(x) * solveFrom(EQUATIONS.examThree, 0, 1, x), 0, 0.01, 1), { '2/3': () => 2 / 3 });
// exam question 4: x y' + y = ln x, y(1) = 2
formula('{m:x frac(dy, dx)+y=ln x} for {m:x>0}. Write it as', 'factor', () => EQUATIONS.examFour, { 'e^x': () => (x) => Math.exp(x), 'ln(x)': () => (x) => Math.log(x) });
number('{m:y=2} when {m:x=1}. Find {m:c}', () => {
  const claimed = (x, c) => Math.log(x) - 1 + c / x;
  const c = constantThatFits(claimed, 1, 2);
  assert.ok(solves(EQUATIONS.examFour, (x) => claimed(x, c), POINTS), 'the solution with this c satisfies the equation');
  return c;
}, { 1: () => 2 - 1, 2: () => 2 });
number('Find the {m:x}-coordinate of the stationary point of this curve', () => crossing((x) => EQUATIONS.examFour.Q(x) - EQUATIONS.examFour.P(x) * solveFrom(EQUATIONS.examFour, 1, 2, x), 0, 1.01, 8), { '1/3': () => 1 / 3, 2: () => 3 - 1 });

// the reverse question: the rate constant k that takes the pie from 95 to 50 in 10 minutes, found by trying values of k in the printed equation
const pieAfterTenMinutes = (k) => solveFrom(standardForm((t, y, yp) => yp - -k * (y - 20)), 0, 95, 10);
number('A pie at 95', () => crossing(pieAfterTenMinutes, 50, 0.01, 1), { 0.916: () => 10 * crossing(pieAfterTenMinutes, 50, 0.01, 1), 0.064: () => Math.log(95 / 50) / 10 });

const questionFor = (check) => find(...check.fragments);
const isDecimal = (question) => /decimal places/.test(readableText(question));
/** The fraction or decimal that a typed key stands for. */
const keyNumber = (key) => { const found = /^(-?[\d.]+)(?:\/(\d+))?$/.exec(key); assert.ok(found, `not a plain number or fraction: ${key}`); return Number(found[1]) / Number(found[2] ?? 1); };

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

/** The functions of x that a formula check compares, for a given constant. */
const POINTS_AND_CONSTANTS = POINTS.flatMap((x) => CONSTANTS.map((c) => [x, c]));

test('every typed answer is the true value or the true solution, recomputed from the equation, in each accepted form', () => {
  let numerical = 0;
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
          assert.ok(Math.abs(Math.abs(truth * 1000 - Math.trunc(truth * 1000)) - 0.5) > 0.02, `${name}: ${truth} is near a rounding edge`);
        } else assert.ok(close(keyed, truth, 1e-6), `${name}: ${key} is ${keyed} but the value is ${truth}`);
      }
      numerical += 1;
    } else {
      for (const key of question.keys) {
        if (check.kind === 'solution') {
          const equation = check.truth();
          const solution = asFunctionOfXAndC(key);
          for (const c of CONSTANTS) assert.ok(solves(equation, (x) => solution(x, c), POINTS), `${name}: ${key} satisfies the equation when c = ${c}`);
          // a general solution has one free constant: changing c changes the curve, and a different c never gives the same value at a point
          assert.ok(Math.abs(solution(0.5, 1.37) - solution(0.5, -2.1)) > 1e-3 && Math.abs(solution(0.8, 1.37) - solution(0.8, 0.4)) > 1e-3, `${name}: ${key} has a free constant`);
        } else if (check.kind === 'factor') {
          const equation = check.truth();
          const factor = asFunction(key);
          for (const x of POINTS) assert.ok(close(derivative(factor, x) / factor(x), equation.P(x), 1e-6), `${name}: ${key}: I'/I is P at x = ${x}`);
          assert.ok(POINTS.every((x) => factor(x) > 0), `${name}: ${key} is positive`);
        } else {
          const truthFunction = check.truth();
          const keyFunction = asFunction(key);
          for (const x of POINTS) assert.ok(close(keyFunction(x), truthFunction(x), 1e-6), `${name}: ${key} at x = ${x}`);
        }
      }
      formulas += 1;
    }
  }
  assert.ok(numerical >= 44 && formulas >= 11, `${numerical} numerical and ${formulas} formula answers`);
});

test('every wrong answer is the number or formula its named slip gives, and none is also a right answer', () => {
  let checked = 0;
  for (const check of CHECKS) {
    const question = questionFor(check);
    const name = readableText(question).slice(0, 70);
    const written = question.wrongs.map((wrong) => wrong.value);
    assert.deepEqual([...written].sort(), Object.keys(check.slips).sort(), `${name}: the wrong answers written on the page and the slips worked out here`);
    for (const wrong of question.wrongs) {
      assert.ok(!matches(wrong.value, question.keys, question.mode), `${name}: ${wrong.value} is also a right answer`);
      assert.ok(wrong.message.length >= 40, `${name}: ${wrong.value}: the message is too short`);
      if (check.kind === 'number') {
        const slip = check.slips[wrong.value]();
        const keyed = keyNumber(wrong.value);
        if (isDecimal(question) || (wrong.value.split('.')[1] ?? '').length >= 3) assert.equal(keyed, roundTo3(slip), `${name}: ${wrong.value} is what the slip gives, ${slip}`);
        else assert.ok(close(keyed, slip, 1e-6), `${name}: ${wrong.value} is ${keyed} but the slip gives ${slip}`);
      } else {
        const slipFunction = check.slips[wrong.value]();
        const wrongFunction = asFunctionOfXAndC(wrong.value);
        for (const [x, c] of POINTS_AND_CONSTANTS) assert.ok(close(wrongFunction(x, c), slipFunction(x, c), 1e-9), `${name}: ${wrong.value} at x = ${x}, c = ${c}`);
        const keyFunctions = question.keys.map((key) => asFunctionOfXAndC(key));
        assert.ok(keyFunctions.every((keyFunction) => POINTS_AND_CONSTANTS.some(([x, c]) => !close(wrongFunction(x, c), keyFunction(x, c), 1e-6))), `${name}: ${wrong.value} is the same function as a key`);
        // a wrong general solution really fails the equation (a wrong integrating factor does not, because any constant multiple of one works, so it is not tested)
        if (check.kind === 'solution') assert.ok(CONSTANTS.some((c) => !solves(check.truth(), (x) => wrongFunction(x, c), POINTS)), `${name}: ${wrong.value} does not satisfy the equation`);
      }
      checked += 1;
    }
  }
  assert.ok(checked >= 75, `${checked} wrong answers checked`);
});

test('every accepted answer is accepted by the checker, in the mode the question names, and a typed example is never an answer', () => {
  const allKeys = new Set(typed.flatMap((question) => question.keys));
  for (const question of typed) {
    for (const key of question.keys) assert.ok(matches(key, question.keys, question.mode), `${readableText(question)}: ${key}`);
    for (const found of question.text.matchAll(/<span class="typed">([^<]*)<\/span>/g)) {
      assert.ok(!matches(found[1], question.keys, question.mode), `${readableText(question)}: the example ${found[1]} is the answer`);
      assert.ok(!question.wrongs.some((wrong) => wrong.value === found[1]), `${readableText(question)}: the example ${found[1]} is a listed wrong answer`);
      if (question.mode === 'exact') assert.ok(!allKeys.has(found[1]), `the example ${found[1]} is a key elsewhere`);
    }
  }
});

test('the formula questions accept each way of writing the same answer, and refuse the near misses', () => {
  const general = find('general solution of {m:frac(dy, dx)+5y=15}');
  for (const typedAnswer of ['3+ce^(-5x)', 'ce^(-5x)+3', '3+Ce^(-5x)', '3+Ae^(-5x)']) assert.ok(matches(typedAnswer, general.keys, general.mode), typedAnswer);
  for (const typedAnswer of ['3+c', '3+ce^(5x)', '3e^(-5x)+c', '3+ce^-5x']) assert.ok(!matches(typedAnswer, general.keys, general.mode), typedAnswer);
  const factor = find('Find the integrating factor of {m:frac(dy, dx)+6y=x}');
  for (const typedAnswer of ['e^(6x)']) assert.ok(matches(typedAnswer, factor.keys, factor.mode), typedAnswer);
  for (const typedAnswer of ['e^6', 'e^(6x+c)', 'e^(-6x)', 'e^(5x)', '6x']) assert.ok(!matches(typedAnswer, factor.keys, factor.mode), typedAnswer);
  const power = find('Find the integrating factor of {m:x frac(dy, dx)-3y=x^2}');
  for (const typedAnswer of ['x^(-3)', '1/x^3']) assert.ok(matches(typedAnswer, power.keys, power.mode), typedAnswer);
  for (const typedAnswer of ['x^3', 'e^(-3x)', 'x^(-2)']) assert.ok(!matches(typedAnswer, power.keys, power.mode), typedAnswer);
});

test('a message for a wrong number states the value that slip gives, not only the method', () => {
  const problems = [];
  for (const question of typed) {
    for (const wrong of question.wrongs) {
      // a message must contain a number, a fraction or an expression, so the student can see what went wrong
      if (!/\{m:|\d/.test(wrong.html)) problems.push(`${readableText(question).slice(0, 50)}: ${wrong.value}`);
      // and it must say the right answer or the working that gives it, so the next try is better
      if (!/\{m:[^{}]*(=|\+)[^{}]*\}/.test(wrong.html) && !/\{m:[^{}]*\d[^{}]*\}/.test(wrong.html)) problems.push(`${readableText(question).slice(0, 50)}: ${wrong.value}: no working in the message`);
    }
  }
  assert.deepEqual(problems, []);
});

// ---- multiple choice ----
/** Four stages in a chain: the facts the multiple-choice questions rely on, each computed here. */
test('the facts the multiple-choice questions rely on are true', () => {
  // standard form: only the first option has a 1 in front of y' and y on the left
  const forms = [standardForm((x, y, yp) => yp + 3 * y - x), standardForm((x, y, yp) => 2 * yp + 3 * y - x)];
  assert.ok(close(forms[0].coefficient(1), 1) && close(forms[1].coefficient(1), 2), 'the coefficient of y-prime in each option');
  // a constant in the integral of P only multiplies the integrating factor by a number, which cancels: the same particular solution
  const equation = standardForm((x, y, yp) => yp + 2 * y - Math.exp(-x));
  const byFactor = (scale) => { const factor = (x) => scale * Math.exp(2 * x); return (x1) => (factor(0) * 1 + integrate((x) => factor(x) * equation.Q(x), 0, x1)) / factor(x1); };
  assert.ok(close(byFactor(1)(1.5), byFactor(Math.exp(1.7))(1.5)) && close(byFactor(1)(1.5), solveFrom(equation, 0, 1, 1.5), 1e-6));
  assert.ok(close(Math.exp(2 * 0.8 + 1.7), Math.exp(1.7) * Math.exp(2 * 0.8)) && !close(Math.exp(2 * 0.8 + 1.7), Math.exp(2 * 0.8) + 1.7, 1e-3));
  // d/dx(e^(3x) y): the product rule, with y = sin x as a test function: only the first option agrees
  const x = 0.9;
  const exact = derivative((t) => Math.exp(3 * t) * Math.sin(t), x);
  assert.ok(close(exact, Math.exp(3 * x) * Math.cos(x) + 3 * Math.exp(3 * x) * Math.sin(x), 1e-6));
  assert.ok(!close(exact, Math.exp(3 * x) * Math.cos(x) + 3 * Math.sin(x), 1e-3) && !close(exact, 3 * Math.exp(3 * x) * Math.cos(x), 1e-3));
  // the constant in y = 2 + c e^(-2x) is divided by e^(2x): exactly one curve through (0, 5), and c = 1 in 2 + c breaks the equation
  const family = standardForm((t, y, yp) => yp + 2 * y - 4);
  assert.ok(close(constantThatFits((t, c) => 2 + c * Math.exp(-2 * t), 0, 5), 3));
  assert.ok(solves(family, (t) => 2 + 3 * Math.exp(-2 * t), POINTS) && !solves(family, () => 2 + 1, POINTS) && close(missBy(family, () => 3, 1), 2, 1e-6));
  // non-linear: y times y-prime breaks the straight-line rule, and the other two equations keep it
  const isLinear = (residual) => [0.4, 1.3].every((s) => close(residual(1.1, s * 2, s * 3) - residual(1.1, 0, 0), s * (residual(1.1, 2, 3) - residual(1.1, 0, 0)), 1e-9));
  assert.ok(!isLinear((t, y, yp) => y * yp + 3 * y - t) && isLinear((t, y, yp) => t * yp + y - t * t) && isLinear((t, y, yp) => yp - (3 - (2 * y) / t)));
  // x dy/dx + 6y = x^3: the true right-hand side is x^8, and the student's x^9 is not
  const divided = standardForm((t, y, yp) => t * yp + 6 * y - t ** 3);
  assert.ok(close(divided.Q(2), 4) && close(factorOf(divided, 1)(2) * divided.Q(2), 2 ** 8) && !close(factorOf(divided, 1)(2) * divided.Q(2), 2 ** 9));
  // the integrating factor of y' + y/x = x^2 is x (not e^x, not ln x)
  const oneOverX = standardForm((t, y, yp) => yp + y / t - t * t);
  assert.ok(close(factorOf(oneOverX, 1)(3), 3) && !close(factorOf(oneOverX, 1)(3), Math.exp(3), 1e-3) && !close(factorOf(oneOverX, 1)(3), Math.log(3), 1e-3));
  // each option of "which equation has the integrating factor e^(-2x)": only P = -2 gives it
  const options = [standardForm((t, y, yp) => yp - 2 * y - t), standardForm((t, y, yp) => yp + 2 * y - t), standardForm((t, y, yp) => yp - y / 2 - t)];
  assert.deepEqual(options.map((option) => close(factorOf(option, 0)(1.3), Math.exp(-2 * 1.3), 1e-6)), [true, false, false]);
  // dC/dt + 0.1C = 2 levels off at 20 and stays below it; the model keeps rising towards it
  const dose = standardForm((t, y, yp) => yp + 0.1 * y - 2);
  assert.ok(close(solveFrom(dose, 0, 0, 200), 20, 1e-6) && [1, 10, 50, 100].every((time) => solveFrom(dose, 0, 0, time) < 20 && solveFrom(dose, 0, 0, time) > 0));
  assert.ok([5, 30, 90].every((time) => Math.exp(-0.1 * time) > 0 && 1 - Math.exp(-0.1 * time) < 1));
});

const FIRST_MATH = /\{m:([^{}]*)\}/;
test('the multiple-choice questions have one right option, first, and a plain reason for every other, with no maths shorthand in the reasons', () => {
  assert.ok(choices.length >= 18, `${choices.length} multiple-choice questions`);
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
    const formulas = question.options.map((option) => /^\{m:([^{}]*)\}$/.exec(option.html.trim())?.[1]).filter(Boolean);
    assert.equal(new Set(formulas).size, formulas.length, `${name}: two options have the same maths`);
  }
});

// ---- spot the mistake ----
test('each spot-the-mistake claim is true: the wrong working fails a check, and the correction passes', () => {
  const spotSection = SOURCE.split('<h2>Spot the mistake</h2>')[1].split('</section>')[0];
  for (const name of ['Ana', 'Ben', 'Cleo', 'Dan', 'Eve', 'Faye']) assert.equal((spotSection.match(new RegExp(`<b>${name} says:</b>`, 'g')) ?? []).length, 1, name);
  // Ana: y = 4 + c does not solve y' + 5y = 20 (it gives 25 when c = 1); y = 4 + c e^(-5x) does, for every c
  const ana = standardForm((x, y, yp) => yp + 5 * y - 20);
  assert.ok(close(missBy(ana, () => 5, 0.5), 5, 1e-6) && !solves(ana, () => 4 + 1, POINTS) && CONSTANTS.every((c) => solves(ana, (x) => 4 + c * Math.exp(-5 * x), POINTS)));
  assert.ok(close(5 * (4 + 1), 25));
  // Ben: for x y' + 2y = 6x^2 the integrating factor x^2 makes the right side 6x^3, not 6x^4 (found from the solution itself)
  const ben = standardForm((x, y, yp) => x * yp + 2 * y - 6 * x * x);
  const benSolution = solutionFrom(ben, 1, 2);
  const benSlope = derivative((x) => x * x * benSolution(x), 1.6);
  assert.ok(close(benSlope, 6 * 1.6 ** 3, 1e-5) && !close(benSlope, 6 * 1.6 ** 4, 1e-2) && close(ben.Q(1.6), 6 * 1.6));
  // Cleo: P = -3 for y' - 3y = e^x, so I = e^(-3x); with e^(3x) the left side is not the derivative of I y
  const cleo = standardForm((x, y, yp) => yp - 3 * y - Math.exp(x));
  const cleoSolution = solutionFrom(cleo, 0, 1);
  assert.ok(close(cleo.P(1), -3) && close(factorOf(cleo, 0)(1), Math.exp(-3)));
  assert.ok(close(derivative((x) => Math.exp(-3 * x) * cleoSolution(x), 0.8), Math.exp(-3 * 0.8) * Math.exp(0.8), 1e-5) && !close(derivative((x) => Math.exp(3 * x) * cleoSolution(x), 0.8), Math.exp(3 * 0.8) * Math.exp(0.8), 1e-2));
  // Dan: e^(-ln x) is 1/x, which is 0.5 at x = 2, and an exponential is never negative
  assert.ok(close(Math.exp(-Math.log(2)), 0.5) && Math.exp(-Math.log(2)) > 0 && close(-Math.log(2), Math.log(1 / 2)));
  // Eve: e^(2x + k) is e^k e^(2x), and at x = 0, k = 1 it is 2.718 where e^(2x) + k is 2
  assert.ok(close(Math.exp(2 * 0 + 1), 2.718281828, 1e-6) && roundTo3(Math.exp(1)) === 2.718 && close(Math.exp(0) + 1, 2) && close(Math.exp(2 * 0.6 + 1), Math.exp(1) * Math.exp(2 * 0.6)));
  // Faye: e^0 = 1, so 5 = 2 + c and c = 3
  assert.ok(Math.exp(0) === 1 && close(constantThatFits((x, c) => 2 + c * Math.exp(-2 * x), 0, 5), 3));
  assert.equal((spotSection.match(/<div class="q"/g) ?? []).length, 6, 'six spot-the-mistake questions');
});

// ---- the results the lessons state ----
test('the values and the solutions the lessons work out are right', () => {
  const accept = (equation, solution) => assert.ok(solves(equation, solution, POINTS));
  // lesson 1: the integrating factors worked out
  const lessonOne = [
    [standardForm((x, y, yp) => yp + 2 * y - Math.exp(-x)), (x) => Math.exp(2 * x), 0],
    [standardForm((x, y, yp) => yp + (3 / x) * y - x * x), (x) => x ** 3, 1],
    [standardForm((x, y, yp) => yp - y / x - x), (x) => 1 / x, 1],
    [standardForm((x, y, yp) => yp - (3 - 2 * y)), (x) => Math.exp(2 * x), 0],
    [standardForm((x, y, yp) => yp + 2 * x * y - x), (x) => Math.exp(x * x), 0],
    [standardForm((x, y, yp) => yp + (5 / x) * y - x ** 3), (x) => x ** 5, 1],
  ];
  for (const [equation, factor, start] of lessonOne) for (const x of POINTS) assert.ok(close(factorOf(equation, start)(x) * factor(start), factor(x), 1e-6));
  assert.equal(2 ** 5, 32);
  // lesson 2: general solutions
  accept(standardForm((x, y, yp) => yp + 2 * y - 4), (x) => 2 + 1.37 * Math.exp(-2 * x));
  accept(standardForm((x, y, yp) => yp + y - x), (x) => x - 1 + 1.37 * Math.exp(-x));
  accept(standardForm((x, y, yp) => yp + (2 / x) * y - 3 * x), (x) => 0.75 * x * x + 1.37 / (x * x));
  accept(standardForm((x, y, yp) => yp - y - Math.exp(2 * x)), (x) => Math.exp(2 * x) + 1.37 * Math.exp(x));
  accept(standardForm((x, y, yp) => yp + 3 * y - 12), (x) => 4 + 1.37 * Math.exp(-3 * x));
  // lesson 3: particular solutions
  accept(standardForm((x, y, yp) => yp + 2 * y - 4), (x) => 2 + 3 * Math.exp(-2 * x));
  assert.ok(close(2 + 3 * Math.exp(0), 5));
  assert.equal(roundTo3(solveFrom(standardForm((x, y, yp) => yp + y - x), 0, 0, 2)), 1.135);
  accept(standardForm((x, y, yp) => yp + y - x), (x) => x - 1 + Math.exp(-x));
  accept(standardForm((x, y, yp) => yp + (2 / x) * y - 3 * x), (x) => 0.75 * x * x + 1.25 / (x * x));
  assert.ok(close(solveFrom(standardForm((x, y, yp) => yp + (2 / x) * y - 3 * x), 1, 2, 3), 0.75 * 9 + 1.25 / 9, 1e-6));
  accept(standardForm((x, y, yp) => yp - y - Math.exp(2 * x)), (x) => Math.exp(2 * x) + 2 * Math.exp(x));
  assert.ok(close(solveFrom(standardForm((x, y, yp) => yp - y - Math.exp(2 * x)), 0, 3, 1.2), Math.exp(2.4) + 2 * Math.exp(1.2), 1e-6));
  assert.ok(close(solveFrom(standardForm((x, y, yp) => yp + 3 * y - 12), 0, 10, 2), 4 + 6 * Math.exp(-6), 1e-6) && close(solveFrom(standardForm((x, y, yp) => yp + 3 * y - 12), 0, 10, 40), 4, 1e-6));
  // lesson 4
  accept(standardForm((x, y, yp) => x * yp + 3 * y - x * x), (x) => x * x / 5 + 1.37 / x ** 3);
  accept(standardForm((x, y, yp) => 2 * yp + 8 * y - 6 * Math.exp(-2 * x)), (x) => 1.5 * Math.exp(-2 * x) + 1.37 * Math.exp(-4 * x));
  accept(standardForm((x, y, yp) => x * yp - (y + x * x)), (x) => x * x + 1.37 * x);
  accept(standardForm((x, y, yp) => yp - (2 * x * y + x)), (x) => -0.5 + 1.37 * Math.exp(x * x));
  assert.ok(Math.abs(derivative((x) => Math.exp(-x * x), 0.8) - -2 * 0.8 * Math.exp(-0.64)) < 1e-6);
  accept(standardForm((x, y, yp) => x * yp + 5 * y - 4 * x * x), (x) => (4 / 7) * x * x + 1.37 / x ** 5);
  assert.ok(solves(standardForm((x, y, yp) => x * yp + 3 * y - x * x), (x) => x * x / 5 + 1.37 / x ** 3, POINTS));
  // the equation y' + y^2 = x is not first-order linear: it breaks the straight-line rule
  assert.ok(!close((2 * 1.2) ** 2, 2 * 1.2 ** 2));
  // lesson 5
  const tea = standardForm((t, y, yp) => yp - -0.1 * (y - 20));
  assert.ok(close(tea.P(0), 0.1) && close(tea.Q(0), 2));
  accept(tea, (t) => 20 + 70 * Math.exp(-0.1 * t));
  assert.equal(roundTo3(10 * Math.log(7 / 3)), 8.473);
  assert.ok(close(crossing(solutionFrom(tea, 0, 90), 50, 0, 60), 10 * Math.log(7 / 3), 1e-6));
  const infusion = standardForm((t, y, yp) => yp + 0.2 * y - 3);
  accept(infusion, (t) => 15 * (1 - Math.exp(-0.2 * t)));
  assert.equal(roundTo3(solveFrom(infusion, 0, 0, 5)), 9.482);
  assert.ok(close(solveFrom(infusion, 0, 0, 100), 15, 1e-6));
  const tank = standardForm((t, y, yp) => yp - (6 - y / (100 + t)));
  assert.ok(close(tank.P(0), 1 / 100) && close(tank.Q(0), 6));
  accept(tank, (t) => 3 * (100 + t) - 30000 / (100 + t));
  assert.ok(close(solveFrom(tank, 0, 0, 100), 450, 1e-6));
  const cold = standardForm((t, y, yp) => yp - -0.2 * (y - 25));
  assert.ok(close(cold.Q(0), 5) && close(cold.P(0), 0.2));
  accept(cold, (t) => 25 - 20 * Math.exp(-0.2 * t));
  assert.ok(close(solveFrom(cold, 0, 5, 0.0001), 5, 1e-3));
  // the proof: e^(sin x) is an integrating factor for y' + y cos x
  for (const x of [0.4, 1.7]) assert.ok(close(derivative((s) => Math.exp(Math.sin(s)) * s ** 2, x), Math.exp(Math.sin(x)) * (2 * x + x ** 2 * Math.cos(x)), 1e-6));
  // the general argument: d/dx(I y) = I (y' + P y) for a sample P and y; the general solution of y' + k y = a; y = x^2 + c x; a constant multiple of I
  for (const x of [0.5, 1.2, 2.1]) {
    const P = (t) => Math.sin(t) + 2;
    const factor = factorOf({ P }, 0);
    const y = (t) => t * t - Math.cos(t);
    assert.ok(close(derivative((t) => factor(t) * y(t), x), factor(x) * (derivative(y, x) + P(x) * y(x)), 1e-5));
    assert.ok(close(derivative(factor, x), P(x) * factor(x), 1e-5));
  }
  assert.ok(solves(standardForm((x, y, yp) => yp + 0.7 * y - 1.9), (x) => 1.9 / 0.7 + 1.37 * Math.exp(-0.7 * x), POINTS));
  assert.ok(solves(standardForm((x, y, yp) => x * yp - y - x * x), (x) => x * x + 1.37 * x, POINTS) && CONSTANTS.every((c) => solves(standardForm((x, y, yp) => x * yp - y - x * x), (x) => x * x + c * x, POINTS)));
  // exam question 1: I = x^8, I Q = 20x^9, y = 2x^2 + c/x^8, c = 256, y(2) = 9
  const examOne = standardForm((x, y, yp) => x * yp + 8 * y - 20 * x * x);
  assert.ok(close(factorOf(examOne, 1)(3), 3 ** 8, 1e-6) && close(factorOf(examOne, 1)(3) * examOne.Q(3), 20 * 3 ** 9, 1e-6) && solves(examOne, (x) => 2 * x * x + 0.4 / x ** 8, [0.9, 1.3, 1.8, 2.4]) && close(2 * 4 + 256 / 2 ** 8, 9));
  // exam question 3: (3x + c) e^(-2x), with y(0) = 1 giving c = 1 and the stationary point at x = 1/6
  const examThree = standardForm((x, y, yp) => yp + 2 * y - 3 * Math.exp(-2 * x));
  accept(examThree, (x) => (3 * x + 1.37) * Math.exp(-2 * x));
  assert.ok(close(derivative((x) => (3 * x + 1) * Math.exp(-2 * x), 1 / 6), 0, 1e-6) && roundTo3(4 * Math.exp(-2)) === 0.541);
  // exam question 2: m = 25(1 - e^(-0.4t)); m(5) = 21.617; m = 10 at t = 1.277
  const exam2 = standardForm((t, y, yp) => yp + 0.4 * y - 10);
  accept(exam2, (t) => 25 * (1 - Math.exp(-0.4 * t)));
  assert.ok(roundTo3(25 * (1 - Math.exp(-2))) === 21.617 && roundTo3(Math.log(5 / 3) / 0.4) === 1.277);
  // exam question 4: y = ln x - 1 + c/x for every c, the factor is x, int ln x = x ln x - x, and with c = 3 the minimum is at x = 3
  const examFour = standardForm((x, y, yp) => x * yp + y - Math.log(x));
  assert.ok(close(factorOf(examFour, 1)(3), 3) && CONSTANTS.every((c) => solves(examFour, (x) => Math.log(x) - 1 + c / x, POINTS)));
  assert.ok(close(integrate((x) => Math.log(x), 1, 2.6), 2.6 * Math.log(2.6) - 2.6 + 1, 1e-6));
  assert.ok(close(derivative((x) => Math.log(x) - 1 + 3 / x, 3), 0, 1e-6) && close(Math.log(3) - 1 + 3 / 3, Math.log(3)));
  // the worked integrations by parts and the recap values
  assert.ok(close(integrate((x) => x * Math.exp(x), 0, 1.3), 1.3 * Math.exp(1.3) - Math.exp(1.3) + 1, 1e-6));
  assert.ok(close(integrate((x) => x * Math.exp(2 * x), 0, 1.1), 0.5 * 1.1 * Math.exp(2.2) - 0.25 * Math.exp(2.2) + 0.25, 1e-6));
  assert.ok(close(integrate((x) => 9 * x * Math.exp(3 * x), 0, 0.9), 3 * 0.9 * Math.exp(2.7) - Math.exp(2.7) + 1, 1e-6));
  assert.ok(close(integrate((x) => x * Math.exp(-x * x), 0, 1.2), 0.5 * (1 - Math.exp(-1.44)), 1e-6));
});

// ---- the figures ----
test('the figures are drawn from curves that satisfy their equations, with the dots where the page says', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), ['integrating-factor-infusion-graph', 'integrating-factor-solution-family', 'integrating-factor-tank']);
  // every curve drawn is a solution: y' + 2y = 4 for the family, and C' + 0.2C = 3 with C(0) = 0 for the infusion
  const family = standardForm((x, y, yp) => yp + 2 * y - 4);
  for (const constantA of FAMILY_CONSTANTS) assert.ok(solves(family, familyCurve(constantA), [-0.4, 0, 0.5, 1.4, 2.9]), `A = ${constantA}`);
  assert.ok(close(familyCurve(3)(0), 5) && new Set(FAMILY_CONSTANTS).size === FAMILY_CONSTANTS.length);
  const infusion = standardForm((t, y, yp) => yp + 0.2 * y - 3);
  assert.ok(solves(infusion, infusionCurve, [0.5, 3, 8, 20]) && close(infusionCurve(0), 0) && close(infusionCurve(MARKED_TIME), solveFrom(infusion, 0, 0, MARKED_TIME), 1e-6) && roundTo3(infusionCurve(MARKED_TIME)) === 9.482);
  // the picture is 720 by 440 with the margins 64, 48, 44 and 52
  const pixels = (xmin, xmax, ymin, ymax) => ({
    graphY: (pixel) => ymin + ((440 - 44 - 52 + 44 - pixel) / (440 - 44 - 52)) * (ymax - ymin),
    x: (value) => 64 + ((value - xmin) / (xmax - xmin)) * (720 - 64 - 48),
    y: (value) => 44 + (440 - 44 - 52) - ((value - ymin) / (ymax - ymin)) * (440 - 44 - 52),
    graphX: (pixel) => xmin + ((pixel - 64) / (720 - 64 - 48)) * (xmax - xmin),
  });
  const curvePaths = (svg) => [...svg.matchAll(/<path class="(curve[a-z-]*)" d="([^"]+)"/g)].map((found) => ({ className: found[1], points: [...found[2].matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map((point) => [Number(point[1]), Number(point[2])]) }));
  const dots = (svg) => [...svg.matchAll(/<circle class="pt" cx="([\d.]+)" cy="([\d.]+)"/g)].map((found) => [Number(found[1]), Number(found[2])]);
  const descOf = (svg) => /<desc[^>]*>([^<]*)<\/desc>/.exec(svg)[1];

  const first = FIGURES['integrating-factor-solution-family']();
  assert.match(first, /role="img" aria-labelledby="integrating-factor-solution-family-t integrating-factor-solution-family-d"/);
  const a = pixels(-0.5, 3, -3, 8);
  const familyPaths = curvePaths(first);
  assert.equal(familyPaths.length, FAMILY_CONSTANTS.length, 'one path for each constant');
  assert.equal(familyPaths.filter((path) => path.className === 'curve').length, 1, 'one solid curve');
  const matchedConstants = [];
  for (const path of familyPaths) {
    // each path is a curve y = 2 + A e^(-2x) of the family: find the A from a point in the middle of it, then check every point
    const inside = path.points.filter(([, pixelY]) => pixelY > 44 && pixelY < 440 - 52);
    assert.ok(inside.length > 50, 'a smooth curve');
    const [probeX, probeY] = inside[Math.floor(inside.length / 2)];
    const probeConstant = (a.graphY(probeY) - 2) / Math.exp(-2 * a.graphX(probeX));
    const matched = FAMILY_CONSTANTS.find((value) => Math.abs(value - probeConstant) < 0.1);
    assert.notEqual(matched, undefined, `the path is a curve of the family (A = ${probeConstant})`);
    matchedConstants.push(matched);
    assert.equal(path.className === 'curve', matched === 3, 'only the curve through (0, 5) is solid');
    for (const [pixelX, pixelY] of inside.filter((_, index) => index % 12 === 0)) assert.ok(Math.abs(pixelY - a.y(familyCurve(matched)(a.graphX(pixelX)))) < 0.1, `a point of the curve with A = ${matched}`);
  }
  assert.deepEqual([...matchedConstants].sort(), [...FAMILY_CONSTANTS].sort(), 'each constant is drawn once');
  const firstDots = dots(first);
  assert.equal(firstDots.length, 1);
  assert.ok(Math.abs(firstDots[0][0] - a.x(0)) < 0.01 && Math.abs(firstDots[0][1] - a.y(5)) < 0.01, 'the dot at (0, 5)');
  const guideY = /<line class="guide" x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="([\d.]+)"/.exec(first);
  assert.ok(guideY && Math.abs(Number(guideY[1]) - a.y(2)) < 0.05 && Math.abs(Number(guideY[2]) - a.y(2)) < 0.05, 'a dotted line at y = 2');
  for (const stated of ['solid curve is the one with c equal to 3', 'dot at 0, 5', 'y equals 2', 'none crosses it']) assert.ok(descOf(first).includes(stated), stated);

  const second = FIGURES['integrating-factor-infusion-graph']();
  assert.match(second, /role="img" aria-labelledby="integrating-factor-infusion-graph-t integrating-factor-infusion-graph-d"/);
  const b = pixels(-2, 22, -2, 18);
  const infusionPath = curvePaths(second);
  assert.equal(infusionPath.length, 1);
  for (const [pixelX, pixelY] of infusionPath[0].points.filter((_, index) => index % 10 === 0)) assert.ok(Math.abs(pixelY - b.y(infusionCurve(Math.max(b.graphX(pixelX), 0)))) < 0.1, `the infusion curve at t = ${b.graphX(pixelX)}`);
  const secondDots = dots(second);
  assert.equal(secondDots.length, 1);
  assert.ok(Math.abs(secondDots[0][0] - b.x(MARKED_TIME)) < 0.01 && Math.abs(secondDots[0][1] - b.y(infusionCurve(MARKED_TIME))) < 0.01, 'the dot at (5, 9.48)');
  const guideTwo = /<line class="guide" x1="[\d.]+" y1="([\d.]+)"/.exec(second);
  assert.ok(guideTwo && Math.abs(Number(guideTwo[1]) - b.y(15)) < 0.05, 'a dotted line at m = 15');
  for (const stated of ['starts at the origin', 'dot at 5, 9.48', 'without reaching it']) assert.ok(descOf(second).includes(stated), stated);

  for (const id of Object.keys(FIGURES)) assert.equal((SOURCE.match(new RegExp(`\\{fig:${id}\\}`, 'g')) ?? []).length, 1, `the page places ${id} once`);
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

test('the page has the sections and the minimum counts a Further Pure topic needs', () => {
  assert.ok(QUESTIONS.length >= 75, `${QUESTIONS.length} questions`);
  assert.ok((SOURCE.match(/<h2>Check your knowledge:/g) ?? []).length >= 8);
  for (const heading of ['Warm-up: what do you remember?', 'Check your knowledge: prove it', 'Flip it: from the solution back to the equation', 'Spot the mistake', 'Check your knowledge: mixed review', 'Exam style', 'Why it works', 'Common traps', 'I can&hellip;']) {
    assert.ok(SOURCE.includes(`<h2>${heading}</h2>`), heading);
  }
  const examSection = SOURCE.split('<section class="exam-section">')[1].split('</section>')[0];
  const examQuestions = examSection.match(/<div class="q"/g) ?? [];
  assert.ok(examQuestions.length >= 12, `${examQuestions.length} exam-style parts`);
  assert.equal((examSection.match(/<ul class="markscheme">/g) ?? []).length, examQuestions.length, 'every exam part has a mark scheme');
  assert.ok(typed.length >= 55 && choices.length >= 18 && written.length >= 7, `${typed.length} typed, ${choices.length} multiple-choice, ${written.length} written`);
  assert.equal(CHECKS.length, typed.length, 'every typed question is in the table of recomputed answers');
  const mixedSection = SOURCE.split('<h2>Check your knowledge: mixed review</h2>')[1].split('</section>')[0];
  assert.ok((mixedSection.match(/<div class="q"/g) ?? []).length >= 10, 'ten mixed-review questions');
  const flipSection = SOURCE.split('<section class="flip-section">')[1].split('</section>')[0];
  assert.match(flipSection, /class="flip-grid"/);
  assert.equal((SOURCE.match(/class="flip-section"/g) ?? []).length, 1);
  // each lesson's check set has typed and multiple-choice questions, at least seven each
  for (const [, title, body] of SOURCE.matchAll(/<h2>Check your knowledge: ((?:standard form|multiplying|general|equations|modelling)[^<]*)<\/h2>([\s\S]*?)<\/section>/g)) assert.ok((body.match(/<div class="q"/g) ?? []).length >= 7, `${title}: a check set of seven or more`);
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
  assert.equal(headings.length, 4, 'four exam questions');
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
  const words = plain(SOURCE.replace(/\{m:[^{}]*\}/g, ' '));
  assert.doesNotMatch(words, /\b(?:top|bottom|upstairs|downstairs)\b/i, 'say numerator and denominator');
  assert.match(words, /\bnumerator\b/);
  assert.match(words, /\bdenominator\b/);
  assert.doesNotMatch(SOURCE, /\barc(?:sin|cos|tan|sinh|cosh|tanh)\b|\bar(?:sinh|cosh|tanh)\b/, 'this topic has no inverse functions to name');
  assert.doesNotMatch(words, /\bI think\b|\bmy own\b/i, 'no first-person voice');
});

test('the maths shorthand follows the repo rules: an integral with no limits is int(), no factorial drawn as not-equal, no power that starts with infinity', () => {
  const shorthand = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]);
  assert.ok(shorthand.length > 700, `${shorthand.length} equations`);
  for (const text of shorthand) {
    assert.doesNotMatch(text, /\d!=/, `a factorial drawn as not-equal: ${text}`);
    assert.doesNotMatch(text, /[\^_]\(?infinity/, `a power or subscript that starts with infinity: ${text}`);
    for (const integral of text.matchAll(/\bint\(([^()]*)\)/g)) assert.ok(integral[1] === '' || integral[1].includes(','), `an integral with no limits must be written int(): ${text}`);
    assert.doesNotMatch(text, /\bint\((?![^()]*\))/, `an unbalanced int(: ${text}`);
  }
  const notEqual = shorthand.filter((text) => /!=/.test(text));
  assert.deepEqual(notEqual, ['k!=0'], 'the one deliberate not-equal');
});

test('the maths is split so it can wrap at 320px: no single piece of shorthand is a very long line', () => {
  const tooLong = [...SOURCE.matchAll(/\{m:([^{}]*)\}/g)].map((found) => found[1]).filter((text) => text.length > 110);
  assert.deepEqual(tooLong, []);
});

test('the first Key box links the topics the page builds on, and each exists', () => {
  const firstKey = /<div class="key">([\s\S]*?)<\/div>/.exec(SOURCE)[1];
  const links = [...firstKey.matchAll(/href="([^"]+)"/g)].map((found) => found[1]);
  assert.deepEqual(links, ['../a-level/differential-equations.html', '../a-level/differentiation-rules.html', '../a-level/integration-parts.html']);
  for (const page of ['differential-equations', 'differentiation-rules', 'integration-parts']) assert.ok(readFileSync(join(ROOT, 'src', 'pages', 'courses', 'a-level', `${page}.html`), 'utf8').length > 0);
});

test('the five lessons each have a Key idea, a worked example, a "Now you finish it" example and a check set, and the page covers what the topic row lists', () => {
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
  for (const word of ['standard form', 'integrating factor', 'coefficient', 'divide', 'constant', 'general solution', 'particular solution', 'starting value', 'product rule', 'steady value', 'initial condition', 'Newton', 'not linear']) assert.ok(words.toLowerCase().includes(word.toLowerCase()), word);
  assert.ok(/e\^\(ln f\)=f/.test(SOURCE) && /No constant of integration is needed/.test(SOURCE), 'e^(ln f) = f and no constant');
  assert.ok(SOURCE.includes('href="#s-1-standard-form-and-integrating-factor"') && SOURCE.includes('<h2>1. Standard form and integrating factor</h2>'), 'the skip link goes to the first lesson heading');
});

test('the page leaves out what other topics teach: no second-order equations, no separating variables as a method', () => {
  const words = plain(SOURCE.replace(/\{m:[^{}]*\}/g, ' '));
  assert.doesNotMatch(words, /auxiliary|complementary function|particular integral|second-order/i, 'second-order equations are the next topics');
});

test('the topic row, the search words and the figure file all name this topic', () => {
  const extras = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics', 'integrating-factor.mjs'), 'utf8');
  assert.match(extras, /integrating factor/);
  assert.doesNotMatch(extras, /[^\x00-\x7f]/); // eslint-disable-line no-control-regex
  const topics = readFileSync(join(ROOT, 'src', 'book', 'further', 'topics.mjs'), 'utf8');
  assert.match(topics, /t\('integrating-factor', 'First-order linear equations', 'diffeq', 2, \['al:differential-equations', 'al:differentiation-rules', 'al:integration-parts'\]/);
});

test('the tank picture names the flows of the worked example, with one arrow in and one out', () => {
  const svg = FIGURES['integrating-factor-tank']();
  assert.deepEqual([...svg.matchAll(/data-arrow="(\w+)"/g)].map((found) => found[1]), ['in', 'out']);
  for (const words of ['in: 2 litres a minute,', '3 grams of salt a litre', '100 + t litres,', 'S grams of salt', 'out: 1 litre a minute,', 'S/(100 + t) grams a litre']) assert.ok(svg.includes(`>${words}</text>`), words);
  assert.ok(SOURCE.indexOf('<h3>Worked example: a tank whose volume changes</h3>') < SOURCE.indexOf('{fig:integrating-factor-tank}'), 'after the example');
});
